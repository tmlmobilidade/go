# Engineering rules

## Design for the current requirement

- Trace a real caller and look for a sibling implementation before adding a helper, package or dependency. Keep a single owner for each business rule. Share a contract when consumers need the same semantics, even if their presentation differs.
- Keep orchestration at the edges. Give an operation one responsibility, use domain names and return early for invalid states. Remove forwarding layers, speculative options and unused paths introduced by the change.
- Follow the [dependency direction](../skills/go-architecture/SKILL.md) and [TypeScript conventions](../skills/go-typescript/SKILL.md). Use public workspace exports. Check runtime and browser compatibility before promoting code into a shared package.
- Keep edits scoped. Explain unusual constraints, units and decisions in comments. Preserve existing user changes and unrelated formatting.

## Protect contracts and access

- Parse external data at the boundary, use the parsed value and infer types from the schema. Narrow unknown values. Resolve unsafe casts, `any`, suppressed checks and invalid states at their source.
- Distinguish an omitted patch field from null, empty and defaulted values. Check persisted records and existing consumers before changing a schema. Plan compatibility for apps deployed at different times.
- Enforce actions and resource scope on the server. Check both persisted and proposed ownership when reassigning resources. Apply access filters before counting or paging. Never rely on a hidden button for authorization.
- Keep credentials, personal data and raw payloads out of logs, fixtures and commits. Inspect scripts before running them. Many dev commands load staging configuration and some lint scripts apply fixes.

## Bound work and failures

- Project only needed fields, page or stream growing datasets and batch related reads. Size concurrency for downstream capacity. Handle partial failure before marking work complete.
- Give retries a limit and make replay safe. Preserve the original error for the caller. Include enough safe context to diagnose the failure. Close owned resources on every exit path.
- Use the existing date helpers and explicit timezone and units. Check service-day boundaries, agency scope and late arrivals where applicable.
