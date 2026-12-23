# Refactor safely

1. State the simplification and the behavior to preserve. Identify public imports, data shapes, permissions, errors, side effects, ordering and performance constraints that callers rely on.
2. Establish a baseline with existing tests or a small characterization fixture. Compare representative input and output, including empty and invalid data. For performance claims use the same workload before and after.
3. Move one responsibility at a time. Respect [workspace boundaries](../skills/go-architecture/SKILL.md). Keep behavior changes explicit and separate. Migrate references, exports, mocks and consumers together when possible.
4. Search for users before removing old paths. Preserve compatibility for external consumers. Remove displaced code and unused dependencies once callers have moved.
5. Re-run the baseline, check the consuming workspace and inspect the net result for simpler control flow and fewer dependencies. Apply the [Definition of Done](../rules/definition-of-done.md).
