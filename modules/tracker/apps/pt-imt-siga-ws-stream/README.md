# IMT SIGA WebSocket tracker

The worker connects to SAE's STOMP-over-WebSocket broker and subscribes to vehicle-state and vehicle-telemetry streams for all three operators. Each incoming STOMP message is stored immediately as its own raw event; its source object is preserved under `payload.vehicle_state` or `payload.vehicle_telemetry`, with the other sub-object set to `null`.

The worker sends the configured username and password as STOMP `login` and `passcode` headers over WSS. This is distinct from the browser's OIDC login; the browser's broker authentication headers are not the user's OIDC access token. Do not put credentials in source control; configure them as runtime secrets.

Required environment variables:

- `PT_IMT_SIGA_SAE_WS_URL` — STOMP WebSocket broker URL, for example `wss://bilhetica.tiim.pt/ws2`.
- `PT_IMT_SIGA_SAE_WS_USERNAME`
- `PT_IMT_SIGA_SAE_WS_PASSWORD`

Operator ID `1` (HF), `2` (CAM), and `3` (RODOESTE) messages are stored separately in `vehicle-events.pt-imt-siga-hf`, `vehicle-events.pt-imt-siga-cam`, and `vehicle-events.pt-imt-siga-rodoeste`.

The tracker sends the username and password in the STOMP `CONNECT` frame. Raw events retain provider fields such as driver, trip, position, doors, and vehicle state without simplification. The nested schemas allow unlisted provider fields so newly added source data remains stored.
