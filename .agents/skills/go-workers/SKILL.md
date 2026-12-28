---
name: go-workers
description: Build or change GO background apps, scheduled tasks, backfills, queue consumers, streams and coordinator workers. Use for scheduling, concurrency, retries, checkpoints and shutdown.
---

# GO workers

Start with the app’s package.json and src/index.ts. Trace one work item from acquisition through the final write and acknowledgement. Keep startup and scheduling in the entry point, with independently callable units under src/tasks. Use [go-architecture](../go-architecture/SKILL.md) for new deployables.

## Choose a lifecycle

| Job | Pattern |
| --- | --- |
| Periodic maintenance | Follow [operation organizer](../../../modules/operation/apps/organizer/src/index.ts). `await runOnInterval(main, { intervalMs })` starts immediately and schedules the next run after completion. Await every task that must finish before the next run. |
| Finite backfill | Use `performInChunks(data, operation, chunkSize)` for sequential array batches or [performInTimeChunks](../../../packages/utils/exec/src/batch/perform-in-time-chunks.ts) for timestamp windows. Specify the end, ordering and boundary semantics when replay must be reproducible. |
| Leased work | Compare [core extractions](../../../modules/core/apps/extractions-worker/src/index.ts). Start the heartbeat after claiming work. Handle heartbeat failures inside the callback and call `stop()` in `finally`. A stopped heartbeat may still have an in-flight call. |
| Long-lived stream | Use the transport’s subscription and reconnect lifecycle. Follow [SIGA shutdown](../../../modules/tracker/apps/pt-imt-siga-ws-stream/src/index.ts) for signal handling. Stop intake, drain pending work and close connections once. |

Import lifecycle and batch helpers from `@tmlmobilidade/go-utils-exec`. [runOnInterval](../../../packages/utils/exec/src/lifecycle/run-on-interval.ts) schedules in `finally`, even with `throwOnError`. Awaiting it covers the first invocation. Plan cancellation separately if the process must drain.

## Failure and replay

- Use [runWithConcurrency](../../../packages/utils/exec/src/lifecycle/run-with-concurrency.ts) with a positive integer limit sized to downstream capacity. Inspect each settled result by input index. A resolved batch can contain rejected items.
- Decide how duplicates are detected before retrying. Keep retries bounded, back off on temporary failures and surface permanent errors. Use a stable key or conditional write when more than one replica can claim the same work.
- Advance a checkpoint or acknowledge a message only after the required writes succeed. Preserve any gap left by a failed item. Report counts and duration through [go-telemetry](../go-telemetry/SKILL.md).
- Test a single task with empty input, partial failure, replay and shutdown during work. Prefer a finite harness. Check the environment before launching dev scripts, which can load staging credentials.
