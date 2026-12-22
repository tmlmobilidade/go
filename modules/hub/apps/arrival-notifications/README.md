# Arrival notifications

Every 15 seconds after the previous run completes, the worker loads unclaimed active
subscriptions. It reads native `eta.pred_trip_stop_etas`
predictions from ClickHouse for the requested stops and qualified patterns. The join
to `eta.curr_rides` supplies the dated ride ID and pattern shape. Only agencies with
native ETA enabled participate. There is no scheduled fallback.

## Matching

- Match the exact `[agency_id]shape_id` and GO stop ID. The stop must be ahead of the
  vehicle. Reject missing or past arrivals and GPS fixes or view refreshes older than
  90 seconds. The SQL result is ordered by predicted arrival, with ride ID and stop
  sequence breaking ties. The first qualifying arrival wins.
- Check the predicted arrival in the agency's time zone (default Europe/Lisbon).
  Monday is 1 and Sunday is 7. The window includes its start and excludes its end.
  A weekday 09:03 prediction can trigger at 08:58 for a 09:00–10:00 window.
- `lead_time_seconds` compares the time remaining at evaluation with the threshold.
  `distance_meters` compares the remaining route distance using the ETA loader's 25 m
  shape node spacing. This is approximate because positions and stops snap to nodes
  and the last segment can be shorter. Both thresholds include equality.

MongoDB atomically reserves `last_triggered_at` on a matching, unchanged subscription
before the POST. Multiple workers can run concurrently with synchronized clocks.
One attempt is allowed per subscription per UTC calendar day, regardless of how many
trips qualify. An HTTP failure or crash after reservation consumes that attempt.

## Webhooks

Registration and delivery require no authentication or signing key. The worker sends
an unsigned JSON POST to the subscription's public HTTP or HTTPS callback URL.
It rejects embedded credentials and non-public addresses and does not follow
redirects. The dev script also permits the example receiver at
`http://localhost:52101/notifications`. Requests time out after five seconds.

The POST carries `type` (`arrival.notification`), `subscription_id`, a stable
`event_id` formed from the subscription and dated ride IDs, the UTC millisecond
`timestamp`, subscription criteria in `data`, and the matching `arrival`. The latter
includes the ride, qualified trip, vehicle and pattern, stop ID and sequence,
`eta_at` and `position_created_at` in Unix milliseconds, `eta_seconds` and
`distance_meters`.

## Test with Postman

1. Build with `npm run build:hub:arrival-notifications`. Run the Hub API and worker
   against the same test MongoDB and an environment with native ClickHouse ETAs.
2. Start the API with `npm run dev:hub:api`. In another terminal run
   `npm run receiver --workspace=@tmlmobilidade/go-hub-arrival-notifications`.
3. Start the worker from the repository root with
   `npm run dev:hub:arrival-notifications`.
   The dev commands load staging settings. Use a dedicated test destination.
4. Import `examples/arrival-subscriptions.postman_collection.json`. Set `pattern_id`
   and `stop_id` to an active pair. The example pair is not guaranteed to have a
   live bus. Set `start` and `end` in the agency's local time.
5. Send request **1a** or **1b** once. Each creates an independent subscription.
   Run **2** after a qualifying arrival. The receiver holds the last 100 callbacks
   in memory. The remaining requests manage the most recently created subscription.
   Delete each test subscription when done.

## Manage subscriptions

The collection also includes list, get, pause/resume, validation, and delete requests.
All endpoints are public, under `/v1/arrival-subscriptions`:

- `GET /` returns subscription overviews (without criteria); an empty collection returns 404.
- `GET /:id` returns full subscription details.
- `PATCH /:id` accepts any nonempty combination of `callback_url`, `data`, and `status`.
  When supplied, `data` replaces the full criteria object. IDs, timestamps and the daily
  reservation cannot be edited. Pausing and resuming does not reset the daily limit.
- `DELETE /:id` removes the subscription and returns a success response with null data.

Missing IDs return 404. Deleting or pausing a subscription prevents future worker claims;
a callback already claimed by a worker may still be sent.
