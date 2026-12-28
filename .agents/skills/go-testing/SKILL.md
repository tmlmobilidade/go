---
name: go-testing
description: Write, select or run GO regression tests, fixtures and mocks. Use for workspace test discovery, Node and TypeScript tests, Go package tests and verification plans.
---

# Testing GO changes

## Find the real test target

Open the affected workspace’s package.json, inspect the test command and confirm its glob matches files on disk. Check nearby tests and CI before picking a runner. Some workspaces declare scripts without a tests directory. There is no root test script covering every workspace.

| Target | Starting point |
| --- | --- |
| Pure TypeScript logic | [Validation tests](../../../packages/utils/validation/tests/validation.test.ts) use `node:test`, `node:assert/strict` and local source imports. From the root run `npm test --workspace=@tmlmobilidade/go-utils-validation` for this package. |
| Worker or API with external dependencies | [Agency cache test](../../../modules/hub/apps/publish-eta/tests/agency-cache.test.ts) replaces database interfaces before importing the task. Use the workspace’s module-mock flags. |
| Frontend | [Holiday permissions](../../../modules/dates/apps/frontend/tests/holidays-permissions.test.ts) illustrates isolated logic. For interactive changes exercise the affected view and keyboard path. Check for an existing browser suite in that app. |
| Go library or CLI | Run `go test ./...` from the relevant go.mod directory after checking integration requirements. For the validator use [go-gtfs-validations](../go-gtfs-validations/SKILL.md) for graph fixtures and public rule IDs. |

## Build a regression case

1. Reproduce the observable failure with the smallest deterministic fixture. For a bug fix, confirm it fails for the expected reason before changing behavior when feasible.
2. Keep imports consistent with sibling tests. For `mock.module`, register named exports before dynamic import of the subject. Restore mocks during teardown. Reset mutable fakes between cases and account for cached modules.
3. Control time, IDs, retries and external calls. Use synthetic data. Import a task or handler directly when its entry point starts a server, opens a connection or schedules recurring work.
4. Assert the public result and important side effects. Include a negative case, such as a denied write that never reaches storage, a missing patch field or a failed batch item that remains retryable.

## Run and report

For a focused run from a workspace using tsx, try `node --import tsx --test tests/example.test.ts` with the real file path and any additional flags from its script. Run the containing suite next. Rebuild changed [dist dependencies](../go-packages/SKILL.md) if the test uses package imports.

Check the number of tests actually executed, failures and skips. Report the commands and any uncovered behavior. If no runnable suite exists, state which focused checks, type checks or manual paths were exercised.
