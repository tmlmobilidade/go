---
name: go-telemetry
description: Instrument GO Node services, CLI tools and workers with go-utils-telemetry. Use for structured logs, error reporting, timings, Prometheus metrics and uptime signals.
---

# GO operational telemetry

Import from `@tmlmobilidade/go-utils-telemetry`. Check [the public exports](../../../packages/utils/telemetry/src/index.ts) and existing instrumentation at the entry point. Keep monitoring and process control separate.

## Logs and timings

- Use `Logger.info` for meaningful transitions, `progress` for periodic batch updates, `success` after verified completion, `warning` for degraded operation and `error` or `critical` for failures. Aggregate high-volume loops.
- Every level accepts a string, Error or [structured entry](../../../packages/utils/telemetry/src/logger/types/entry.ts). Supply a short message and structured attributes for counts, durations and safe identifiers. Attach the original Error when safe so the stack survives. Narrow unknown thrown values before passing them as `error`.
- In dev, attributes are hidden. Keep the message understandable alone. The [structured renderer](../../../packages/utils/telemetry/src/logger/render/structured.ts) emits JSON lines with exception details. Exclude credentials, monitor URLs, personal data and raw payloads from messages, attributes and errors.
- Create a `Timer` at the start of the operation. Use `get()` for human text, `getMs()` for numeric milliseconds and `getSeconds()` for seconds. Passing true resets the timer after reading. Keep a separate timer for the entire run if measuring phases.

For a completed batch with a timer and processed count in scope, use a record like this.

```ts
Logger.success({
	attributes: { duration_ms: timer.getMs(), processed },
	message: 'Finished synchronizing rides.',
});
```

Log a failure where the decision to retry, skip or stop is made. Preserve the error for callers that need it. `Logger.terminate` prints a completion banner. It neither stops a process nor flushes pending work.

## Metrics and health

- Use [createMetricsRegistry](../../../packages/utils/telemetry/src/metrics/create-registry.ts) once per service or reuse its existing registry. Use counters for accumulated events, gauges for current state and histograms for durations. Choose bounded labels such as outcome or route template. Keep record IDs out of labels.
- Check for existing Fastify hooks before adding [registerPrometheusMetrics](../../../packages/utils/telemetry/src/metrics/register-on-fastify.ts). It defaults to `/metrics` and HTTP instrumentation. Confirm units, access and scrape configuration before exposing a new endpoint.
- [UptimeMonitor.push](../../../packages/utils/telemetry/src/uptime/push/push.ts) uses configured production monitors. Tie signals to actual health transitions. Mock the monitor during tests. A coordinator lease heartbeat belongs to [go-workers](../go-workers/SKILL.md).

Verify representative success and failure records, severity, duration units and redaction. Check that retries do not double-count successful work and that repeated tasks reuse metric registrations.
