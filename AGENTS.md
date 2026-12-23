# Working in GO

GO helps TML and Carris Metropolitana plan public transport, operate scheduled service and analyse performance. This is a monorepo of independently deployed apps. Check the target package.json, a nearby example and the nearest AGENTS.md before editing. Nested frontend instructions include version-specific Next.js guidance.

## Every task

Read [go-architecture](.agents/skills/go-architecture/SKILL.md) and [engineering rules](.agents/rules/code-quality.md) once per session. Keep code with its owner. Apps can consume their module’s packages and shared libraries. Share contracts across modules through packages, data interfaces or APIs. Never commit secrets or hand-edit generated registries.

Use the [module map](.agents/context/modules.md) to find owners, the [glossary](.agents/context/glossary.md) for domain terms and [data flows](.agents/context/data-flow.md) to trace producers and consumers. Check current code when examples disagree.

## Choose a workflow

For [features](.agents/workflows/feature.md), [bug fixes](.agents/workflows/bugfix.md) or [refactoring](.agents/workflows/refactor.md), follow the relevant workflow in proportion to the change. A local edit needs a focused check. For changes across workspaces, identify the affected contracts and verification steps before coding. For read-only questions or reviews, inspect the relevant evidence and report findings.

## Load only relevant skills

Open the linked files directly if your agent does not discover skills.

| Work | Guidance |
| --- | --- |
| TypeScript and TSX formatting | [go-typescript](.agents/skills/go-typescript/SKILL.md) |
| Workspace dependencies, public exports and builds | [go-packages](.agents/skills/go-packages/SKILL.md) |
| Domain entities, Zod schemas, DTOs and list projections | [go-types](.agents/skills/go-types/SKILL.md) |
| MongoDB collections, indexes and ClickHouse queries | [go-database](.agents/skills/go-database/SKILL.md) |
| Background jobs, scheduled tasks, streams and retries | [go-workers](.agents/skills/go-workers/SKILL.md) |
| Logging, timers, metrics and uptime signals | [go-telemetry](.agents/skills/go-telemetry/SKILL.md) |
| Regression tests, fixtures, mocks and verification | [go-testing](.agents/skills/go-testing/SKILL.md) |
| Module API routes and handlers | [go-api](.agents/skills/go-api/SKILL.md) |
| Views, hooks and translations | [go-frontend](.agents/skills/go-frontend/SKILL.md) and [go-frontend-i18n](.agents/skills/go-frontend-i18n/SKILL.md) |
| Standalone Hub Docs tools and Fumadocs | [go-docs-project](.agents/skills/go-docs-project/SKILL.md) and [fumadocs](.agents/skills/fumadocs/SKILL.md) |
| GTFS validation logic and rule pages | [go-gtfs-validations](.agents/skills/go-gtfs-validations/SKILL.md) and [gtfs-rule-documentation](.agents/skills/go-gtfs-rule-documentation/SKILL.md) |
| GitHub issues or commit messages | [github-issues](.agents/skills/github-issues/SKILL.md) or [go-commit](.agents/skills/go-commit/SKILL.md) |

Optional shared TML skills (`tml-context`, `tml-frontend`, `tml-commit`) are available separately via `scribe install tmlmobilidade/tml-skills`.

## Before delivery

Apply the [Definition of Done](.agents/rules/definition-of-done.md) to changes. Run `npm run repo:check` from the root for architecture, agent guidance and checker tests. Verify affected behavior separately. Report what changed, what passed and any remaining gaps.
