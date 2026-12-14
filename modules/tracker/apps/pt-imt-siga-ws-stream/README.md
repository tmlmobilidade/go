# IMT SIGA WebSocket tracker

The worker connects to SAE's STOMP-over-WebSocket broker and subscribes to vehicle-state and vehicle-telemetry streams for all three operators. It keeps the latest message from each stream in memory per operator and vehicle, then stores a RawDB event when both are available and either message changes. Each stored event preserves both provider objects under `payload.vehicle_state` and `payload.vehicle_telemetry`.

The worker sends the configured username and password as STOMP `login` and `passcode` headers over WSS. This is distinct from the browser's OIDC login; the browser's broker authentication headers are not the user's OIDC access token. Do not put credentials in source control; configure them as runtime secrets.

Required environment variables:

- `PT_IMT_SIGA_SAE_WS_URL` — STOMP WebSocket broker URL, for example `wss://bilhetica.tiim.pt/ws2`.
- `PT_IMT_SIGA_SAE_WS_USERNAME`
- `PT_IMT_SIGA_SAE_WS_PASSWORD`

Operator ID `1` (HF), `2` (CAM), and `3` (RODOESTE) messages are stored separately in `vehicle-events.pt-imt-siga-hf`, `vehicle-events.pt-imt-siga-cam`, and `vehicle-events.pt-imt-siga-rodoeste`.

The tracker sends the username and password in the STOMP `CONNECT` frame. Raw events retain provider fields such as driver, trip, position, doors, and vehicle state without simplification. The nested schemas allow unlisted provider fields so newly added source data remains stored.

The in-memory message cache is cleared when the worker restarts; it waits until it receives both streams for a vehicle again before storing another event.
