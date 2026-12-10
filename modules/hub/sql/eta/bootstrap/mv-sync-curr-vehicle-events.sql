-- Live vehicle positions and snapper MV.
-- Depends: eta.curr_rides, eta.hist_shape_nodes; source operation.simplified_vehicle_events.

CREATE TABLE IF NOT EXISTS eta.curr_vehicle_events
(
    _id String,
    agency_id String,
    trip_id String,
    vehicle_id String,
    hashed_shape_id String,
    node_index UInt32,
    latitude Float64,
    longitude Float64,
    speed Nullable(Int64),
    bearing Nullable(Int64),
    created_at Int64,
    received_at Int64
)
ENGINE = ReplacingMergeTree()
ORDER BY (created_at, vehicle_id, trip_id, _id)
-- The ETA view only looks 30 minutes back; keep a small margin and let the
-- engine age rows out instead of deleting them by mutation every cycle.
TTL toDateTime(intDiv(created_at, 1000), 'UTC') + INTERVAL 2 HOUR;

ALTER TABLE eta.curr_vehicle_events ADD COLUMN IF NOT EXISTS ride_id String;

-- An observation's operational day can differ from the GTFS service date.
-- Use absolute schedule bounds with room for early tracking and late running.
CREATE OR REPLACE VIEW eta.live_ride_windows AS
SELECT
    _id AS ride_id,
    agency_id,
    trip_id,
    hashed_shape_id,
    start_time_scheduled - 20 * 60 * 1000 AS window_start,
    end_time_scheduled + 2 * 60 * 60 * 1000 AS window_end
FROM eta.curr_rides FINAL;

-- Snaps each ingested vehicle event to the closest shape node of its trip's
-- shape (trip -> shape from curr_rides).
--
-- Refreshable (batched) instead of insert-triggered: the tracker streams flush
-- ~6 small inserts/s and an insert-triggered MV would rebuild the join hash
-- tables on each one. 15 s keeps the batch cheap and still well inside the
-- 30 s cadence of the ETA view that consumes this table.
--
-- The snap uses the same geohash-6 bucketing as the historical build: a ping is
-- compared only with nodes of its shape inside the cells its ±0.001° bbox
-- touches (~30 candidates instead of ~700 per shape). Pings more than ~110 m
-- from their shape therefore get no node and are not ingested; they were never
-- usable for an ETA anyway.
--
-- Each refresh takes events received after the newest one already snapped,
-- minus a 60 s overlap (the tracker streams insert independently, so an event
-- can land after a newer one was already processed). The overlap is deduped on
-- _id. The 10-minute floor bounds the catch-up work after a bootstrap or a
-- refresh outage.
CREATE OR REPLACE MATERIALIZED VIEW eta.mv_curr_vehicle_events
REFRESH EVERY 15 SECOND APPEND TO eta.curr_vehicle_events AS
WITH
    0.001 AS bbox_deg,
    since AS (
        SELECT greatest(max(received_at), toUnixTimestamp64Milli(now64(3)) - 10 * 60 * 1000) - 60 * 1000 AS ms
        FROM eta.curr_vehicle_events
    ),
    fresh_events AS (
        SELECT
            _id,
            agency_id,
            trip_id,
            vehicle_id,
            latitude,
            longitude,
            speed,
            bearing,
            created_at,
            received_at
        FROM operation.simplified_vehicle_events
        -- operational_date is only for partition pruning.
        WHERE operational_date >= toYYYYMMDD(today() - 1)
          AND received_at > (SELECT ms FROM since)
          AND _id NOT IN (SELECT _id FROM eta.curr_vehicle_events WHERE received_at > (SELECT ms FROM since))
    ),
    dated_rides AS (
        SELECT
            s._id AS event_id,
            any(d.ride_id) AS ride_id,
            any(d.hashed_shape_id) AS hashed_shape_id
        FROM fresh_events AS s
        INNER JOIN eta.live_ride_windows AS d
            ON s.agency_id = d.agency_id AND s.trip_id = d.trip_id
        WHERE s.created_at BETWEEN d.window_start AND d.window_end
        GROUP BY s._id
        HAVING uniqExact(d.ride_id) = 1
    ),
    positioned_events AS (
        SELECT
            s.*,
            d.ride_id AS ride_id,
            d.hashed_shape_id AS hashed_shape_id,
            arrayJoin(
                geohashesInBox(
                    toFloat32(s.longitude - bbox_deg),
                    toFloat32(s.latitude  - bbox_deg),
                    toFloat32(s.longitude + bbox_deg),
                    toFloat32(s.latitude  + bbox_deg),
                    6
                )
            ) AS cell
        FROM fresh_events AS s
        INNER JOIN dated_rides AS d ON s._id = d.event_id
    ),
    prior_progress AS (
        SELECT ride_id, vehicle_id, hashed_shape_id, max(node_index) AS furthest_node
        FROM eta.curr_vehicle_events
        WHERE ride_id IN (SELECT ride_id FROM dated_rides)
        GROUP BY ride_id, vehicle_id, hashed_shape_id
    )
SELECT
    s._id AS _id,
    s.agency_id AS agency_id,
    s.trip_id AS trip_id,
    s.vehicle_id AS vehicle_id,
    s.hashed_shape_id AS hashed_shape_id,
    -- Within GPS tolerance, prefer the nearest forward node along the ride.
    -- A later visit on an overlapping segment must not snap back to its first visit.
    argMin(n.node_index, tuple(
        greatest(greatCircleDistance(s.longitude, s.latitude, n.longitude, n.latitude) - 15, 0),
        n.node_index < p.furthest_node,
        abs(toInt64(n.node_index) - p.furthest_node),
        greatCircleDistance(s.longitude, s.latitude, n.longitude, n.latitude),
        n.node_index
    )) AS node_index,
    s.latitude AS latitude,
    s.longitude AS longitude,
    s.speed AS speed,
    s.bearing AS bearing,
    s.created_at AS created_at,
    s.received_at AS received_at,
    s.ride_id AS ride_id
FROM positioned_events AS s
INNER JOIN eta.hist_shape_nodes AS n
    ON  s.hashed_shape_id = n.hashed_shape_id
    AND s.cell            = n.geohash
    AND n.latitude  BETWEEN s.latitude  - bbox_deg AND s.latitude  + bbox_deg
    AND n.longitude BETWEEN s.longitude - bbox_deg AND s.longitude + bbox_deg
LEFT JOIN prior_progress AS p
    ON s.ride_id = p.ride_id AND s.vehicle_id = p.vehicle_id AND s.hashed_shape_id = p.hashed_shape_id
GROUP BY
    s._id,
    s.agency_id,
    s.trip_id,
    s.vehicle_id,
    s.hashed_shape_id,
    s.ride_id,
    s.latitude,
    s.longitude,
    s.speed,
    s.bearing,
    s.created_at,
    s.received_at;
