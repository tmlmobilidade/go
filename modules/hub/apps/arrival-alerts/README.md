# Hub arrival alerts worker

The worker matches recurring subscriptions against native ClickHouse ETAs and delivers signed webhooks. The [Hub API reference](../frontend-docs/content/docs/api/v1/arrival-alerts.mdx) defines the client contract.

## Staging setup

1. Apply `mv-sync-curr-vehicle-events.sql` and `mv-predict-trip-stop-etas.sql` from [the ETA bootstrap directory](../../sql/eta/bootstrap) to the staging ETA database. Apply `migrate-2026-12-dated-arrivals.sql` during a maintenance window and let the ETA loader rebuild the derived stop snaps. Wait for fresh rows with populated `ride_id` and `pattern_id`.
2. Deploy the Hub API and the `hub-arrival-alerts` worker. The worker needs the Hub ETA LabDB connection and a GoDB replica-set connection with read/write access to the Hub collections and permission to create delivery indexes. It serves no HTTP routes.
3. Set `HUB_ARRIVAL_ALERT_CLIENTS` on the Hub API using the secret deployment mechanism. The value is a JSON array with one object per credential. Each object has a stable `client_id`, a lowercase hex `token_sha256`, `agency_ids` and `webhook_origins` with the approved public HTTPS origins. Use a random 32-byte bearer token and provide it separately to the client. A client can rotate its token by adding a second credential with the same client ID and removing the first after the client switches.
4. Provision the client's signing credentials in GoDB. Insert a document into `hub.arrival-webhook-destinations` with a generated UUID as `_id`, the matching `client_id`, the current Unix time in milliseconds as `created_at`, and a `signing_secret` generated from 32 random bytes encoded in hexadecimal. Share the signing secret with the client's server operator through the secret deployment mechanism. Existing records can retain their `url` for older subscriptions. For client configurations without `webhook_origins`, Hub uses the origin of that stored URL as the approval for new subscriptions.
5. Leave `HUB_ARRIVAL_ALERT_MATCH_INTERVAL_MS` at 15000 and `HUB_ARRIVAL_ALERT_MAX_GPS_AGE_MS` at 90000 for the initial walkthrough. For a dated ride to be eligible, its GPS observation must fall between 20 minutes before the scheduled start and two hours after the scheduled end. If several rides with the same agency and source trip ID cover that observation, Hub skips it.

## Staging walkthrough

1. Set up a test HTTPS receiver on an approved public origin. Verify the raw-body signature and store each accepted event ID once. Configure it to return HTTP 503 after recording the first request for a test event, then HTTP 204 when that ID arrives again.
2. With the test client and signing secret provisioned, create a subscription for a known native ETA agency, a published pattern and stop with active service, the current local arrival window, a lead time of a few minutes, and the HTTPS receiver URL in `webhook_url`.
3. Observe the source GPS timestamp, prediction refresh timestamp, and match timestamp for the qualifying ride. Check how often upcoming predictions cross the 90-second age cutoff, and whether the 15-second polling interval leaves enough lead time under actual feed conditions.
4. Check for a single delivery record for the subscription and dated ride, and the same event ID on both signed requests. Confirm the receiver recorded the event once and the delivery is marked `delivered`. Worker logs report match counts, attempt outcomes and expiry counts.
5. For a recovery check, restart the worker after a delivery has been claimed. If the receiver did accept the request but the worker could not record the result, the receiver may see the same event ID again once the 30-second claim expires. For an expiry check, keep returning HTTP 503 through the captured arrival and confirm the worker stops sending.
6. Delete the staging subscription after verification.
