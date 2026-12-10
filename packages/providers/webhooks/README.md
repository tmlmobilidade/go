# GO webhooks provider

Modules use shared schemas from `@tmlmobilidade/go-types-webhooks` and this provider to create subscriptions and deliver Standard Webhooks events.

## Add a subscription type

Extend `CreateWebhookSubscriptionSchema` with the module's validated rule fields. Extend `WebhookSubscriptionSchema` with those same fields for public responses. Add the private fields from `StoredWebhookSubscriptionSchema` for storage.

The module authenticates the bearer key with a `WebhookCredentialResolver`, then calls `hasWebhookPermission` with the account, its GO scope/action and resource restriction. Use `createWebhookSubscription(account._id, request.webhook_url)` to generate the ID, ownership, active state and private signing secret. Save the subscription through the module's GoDB collection. Return `publicWebhookSubscription(subscription)` plus `signing_secret` only in the creation response, with `Cache-Control: no-store`.

List, get and state updates return `publicWebhookSubscription(subscription)`. Validate ownership and current resource access before every operation. Each module supplies its own API routes and GoDB collections. The Hub arrival-alert implementation is a complete example.

## Publish and deliver

Extend `WebhookEventSchema` with a literal event type and a typed `data` schema. The envelope contains `id`, `type`, `created_at` in Unix milliseconds, `subscription_id`, and `data`.

Call `createWebhookDelivery(subscription, event, expiresAt)` to capture an event with its callback, per-subscription secret and deadline. `recordWebhookDeliveries` inserts new event IDs inside a MongoDB transaction and invokes the module's active-subscription write in that transaction. The collection's unique `_id` retains deduplication history.

Call `deliverWebhookBatch(collection, canDeliver)` from the module worker. The authorization callback resolves current service-account permissions before each attempt. Returning false ends delivery. An authorization lookup failure leaves the claim recoverable. The provider handles four senders, leased claims, timeouts, retries and expiry. A paused or deleted subscription can still have queued events delivered because each delivery captures its own callback and secret.

## Signatures

`signWebhook` generates Standard Webhooks v1 headers. The signed message is `event_id.timestamp.raw_body`. Secrets are 32 random bytes, encoded in Base64 and prefixed with `whsec_`.

The receiver calls `verifyWebhook(rawBody, headers, signingSecret)` before parsing JSON. It checks signatures in constant time and applies a five-minute timestamp tolerance. Use `webhook-id` to deduplicate accepted events. The delivery event and ID stay fixed across retries, while the timestamp and signature change.

## Mock service-account resolver

Until GO has service-account and API-key management, `createMockWebhookCredentialResolver(readConfig)` resolves an injected JSON configuration with these fields.

- `service_accounts` holds `_id`, `name`, `active` and GO `permissions`.
- `api_keys` holds `service_account_id`, `active` and `key_hash`, the lowercase hexadecimal SHA-256 digest of a bearer key.

There is no built-in bearer key. Generate a development key, hash it and pass the configuration through the deployment secret mechanism. Hub API and worker both read `WEBHOOK_MOCK_CREDENTIALS`. Replacing the resolver later does not change subscription or event contracts.
