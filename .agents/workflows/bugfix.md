# Fix a bug

1. Capture expected and actual behavior, the smallest triggering input and the affected environment. Preserve relevant IDs, dates and sequence in sanitized fixtures.
2. Reproduce in isolation. Follow the [data flow](../context/data-flow.md) to the first incorrect value. Check the producer, transformation, storage, cache and consumer as needed. Separate the root cause from downstream symptoms.
3. Add a [regression test](../skills/go-testing/SKILL.md) that fails for the expected reason when practical. If reproduction depends on unavailable data, document the evidence and test the nearest controllable boundary.
4. Fix the cause at its owner. Check other callers of the same path. Avoid unrelated cleanup and fallback values that hide invalid data. Separate any repair of existing data from the code fix.
5. Repeat the reproducer, test a neighboring valid case and run the affected suite. Check the [Definition of Done](../rules/definition-of-done.md) and report any uncertainty about the root cause or existing records.
