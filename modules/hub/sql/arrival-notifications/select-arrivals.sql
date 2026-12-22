-- Upcoming arrivals for active subscriptions, ordered so the worker can
-- take the first matching prediction for each pattern and stop.
--
--   pattern_ids   Qualified pattern IDs in [agency_id]shape_id format
--   stop_ids      Stop IDs requested across all subscriptions
--   max_age_ms    Maximum age of both the GPS fix and the prediction refresh

WITH toUnixTimestamp64Milli(now64(3)) AS clock_ms
SELECT
    r._id AS ride_id,
    e.agency_id AS agency_id,
    concat('[', e.agency_id, ']', r.shape_id) AS pattern_id,
    concat('[', e.plan_id, '][', e.agency_id, ']', e.trip_id) AS trip_id,
    e.vehicle_id AS vehicle_id,
    e.stop_id AS stop_id,
    e.stop_sequence AS stop_sequence,
    e.current_node_index AS current_node_index,
    e.stop_node_index AS stop_node_index,
    e.position_created_at AS position_created_at,
    e.refreshed_at AS refreshed_at,
    e.eta_at AS eta_at
FROM eta.pred_trip_stop_etas AS e FINAL
-- Match the dated ride using the same agency, plan, trip and shape.
INNER JOIN eta.curr_rides AS r FINAL
    ON r.agency_id = e.agency_id
   AND r.plan_id = e.plan_id
   AND r.trip_id = e.trip_id
   AND r.hashed_shape_id = e.hashed_shape_id
   AND r.hashed_trip_id = e.hashed_trip_id
WHERE e.stop_id IN {stop_ids:Array(String)}
  AND concat('[', e.agency_id, ']', r.shape_id) IN {pattern_ids:Array(String)}
  AND e.position_created_at BETWEEN clock_ms - {max_age_ms:Int64} AND clock_ms
  AND e.refreshed_at BETWEEN clock_ms - {max_age_ms:Int64} AND clock_ms
  AND e.eta_at > clock_ms
  AND e.stop_node_index > e.current_node_index
ORDER BY e.eta_at, r._id, e.stop_sequence, e.position_created_at DESC
