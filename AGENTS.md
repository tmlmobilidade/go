# Working in GO

GO is TML and Carris Metropolitana’s platform for planning, operating and analysing public transport. A module owns a domain. Its apps deploy independently. Check the target workspace’s package.json and nearby code before choosing a pattern.

## Every task

Read [GO architecture](.agents/skills/go-architecture/SKILL.md) once per session for module boundaries, package selection and build commands. Keep app code local, share within a module through its packages, and put cross-module contracts in shared packages. Reuse existing TML packages. Never edit generated registries by hand or commit environment secrets.

Follow any nearer AGENTS.md in the target directory. The repository’s skills live in `.agents/skills/<name>/SKILL.md`. Open the relevant files directly if your agent does not discover skills.

## Choose by task

| Work | Guidance |
| --- | --- |
| TypeScript and TSX formatting, including workers, packages and CLI tools | [go-typescript](.agents/skills/go-typescript/SKILL.md) |
| Workspace dependencies, public exports and builds | [go-packages](.agents/skills/go-packages/SKILL.md) |
| Domain entities, Zod schemas, DTOs and list projections | [go-types](.agents/skills/go-types/SKILL.md) |
| MongoDB collections, indexes and ClickHouse queries | [go-database](.agents/skills/go-database/SKILL.md) |
| Background jobs, scheduled tasks, streams and retries | [go-workers](.agents/skills/go-workers/SKILL.md) |
| Logging, timers, metrics and uptime signals | [go-telemetry](.agents/skills/go-telemetry/SKILL.md) |
| Regression tests, fixtures, mocks and verification | [go-testing](.agents/skills/go-testing/SKILL.md) |
| Module API routes and handlers | [go-api](.agents/skills/go-api/SKILL.md) |
| Module frontend views, hooks and translations | [go-frontend](.agents/skills/go-frontend/SKILL.md) and [go-frontend-i18n](.agents/skills/go-frontend-i18n/SKILL.md) for copy |
| GO documentation and Fumadocs implementation | [go-docs-project](.agents/skills/go-docs-project/SKILL.md) and [fumadocs](.agents/skills/fumadocs/SKILL.md) |
| GTFS validation logic and rule pages | [go-gtfs-validations](.agents/skills/go-gtfs-validations/SKILL.md) and [gtfs-rule-documentation](.agents/skills/go-gtfs-rule-documentation/SKILL.md) |
| GitHub issues or commit messages | [github-issues](.agents/skills/github-issues/SKILL.md) or [go-commit](.agents/skills/go-commit/SKILL.md) |

## Explicit workflows

When requested, use [add-module-go](.agents/skills/add-module-go/SKILL.md), [add-route-go](.agents/skills/add-route-go/SKILL.md), [add-component-go](.agents/skills/add-component-go/SKILL.md) or [review-go](.agents/skills/review-go/SKILL.md).

Optional shared TML skills (`tml-context`, `tml-frontend`, `tml-commit`) are available separately via `scribe install tmlmobilidade/tml-skills`. Use the local examples and configuration for GO conventions.
