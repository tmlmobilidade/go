---
name: go-types
description: Design or change GO Zod schemas, persisted entities, create and update DTOs, references, enums and list projections shared by APIs, workers and frontends. Use go-typescript for formatting alone.
---

# GO domain contracts

Trace the value from input to storage and back to the consumer. Start with [Agency](../../../packages/types/core/src/agencies/agency.ts) and its [list projection](../../../modules/core/packages/types/src/agencies/list/agencies-list-item.ts).

## Place the contract

- Put domain entities and their writable shapes in `packages/types/<domain>/src`. Reuse shared primitives from `@tmlmobilidade/go-types-shared`. Extend `BaseDocumentSchema` for documents that follow that storage contract.
- Put a projection or filter shared only by a module’s API and frontend in `modules/<module>/packages/types/src/<feature>`. Keep local implementation types local.
- Define `XSchema` and infer `X` with `z.infer<typeof XSchema>`. Use `z.input` where a caller supplies values before coercion, defaults or transforms. For enums reuse existing values and the domain’s schema so runtime and static options agree.

## Derive writable and readable shapes

1. Decide who owns each field, including IDs, timestamps and authorship. Derive `CreateXSchema` from the writable fields. Match the actual handler’s ownership of ID generation and audit fields.
2. For a patch, remove immutable fields and apply [partialWithoutDefaults](../../../packages/types/shared/src/utils/partial-without-defaults.ts) from go-types-shared. Omitted fields must stay absent even when creation supplies defaults. This helper wraps top-level fields. Check nested objects separately for replacement versus merge behavior.
3. Export `CreateXDto` and `UpdateXDto` from their schemas. Validate at the input boundary and use the parsed value. Check that callers cannot supply protected fields through a later spread of raw input.
4. Derive `XReferenceSchema` or a list schema with `.pick()`. Add computed fields such as normalized search keys in a projection transform. Explicitly select fields exposed to clients.

## Verify the change

Export through the feature and package barrels. Build the package and check affected forms, handlers and [database writes](../go-database/SKILL.md). Test a historic record, defaulted creation, a one-field patch, invalid input and the actual serialized projection. Check missing, null and empty values independently. For a newly required field, establish how old records become readable before enforcing it.
