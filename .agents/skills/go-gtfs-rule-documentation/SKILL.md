---
name: gtfs-rule-documentation
description: Create or update Portuguese GTFS validation rule pages when rules are added, changed, removed, or explicitly requested for documentation.
---

# GTFS rule documentation

Create and maintain one MDX page per validator rule in GO Hub Docs. Treat the requested rule IDs or supplied diff as the complete scope.

## Locate the source and page

From the GO repository root, read the rule implementation under `packages/golang/gtfs-validator/src/rules/`, its helpers and focused tests. The default target is `modules/hub/apps/frontend-docs/content/docs/gtfs/validation-rules/<rule_id>.mdx`. Use paths supplied by the user when available. Read the current page and `meta.json` before editing. Find the rule's active ID from its source and confirm that it resolves through the validator's rule registry.

For a change request, use the supplied base, head, or patch to identify affected rules, including indirect behavior changes from shared helpers. If the change scope cannot be established, ask for the missing revision or rule IDs while continuing independent research. For removed or renamed rules, check references and existing URLs before changing pages. Preserve old URLs when a page moves unless migration is requested.

**Done:** every in-scope rule ID has a target page and a disposition: create, update, no change, or unresolved.

## Establish what the rule does

Trace the rule method and relevant helpers. Read focused tests for accepted values, reported values, row locations, grouping, thresholds, missing data and configuration behavior. Check the applicable GTFS Schedule reference for field names, types and definitions. Use the local TML specification for extension fields. Describe the code's observable behavior, including unimplemented placeholders, skips and meaningful edge cases.

Distinguish configured severity from the condition a rule checks. Read `src/types/rule.go`, `src/rules/run-validations.go` and the report service when severity, dependencies or report outcomes affect the page. Follow `depends_on` and `modifiers` only as implemented. Do not infer a rule's behavior from its suffix alone. In particular, `_exists` can mean file presence, field presence or a foreign-key check.

**Done:** each documented pass, finding, skip and configuration-dependent outcome is traceable to code or a focused test.

## Write or update the page

Choose the matching template from `templates/` and use it as the page skeleton. Each rule family has one template, so rules in the same family share the same section order and example-table columns. The nine templates cover file presence, field presence, value validity, foreign-key references, uniqueness, field comparisons, limits, group consistency/order, and external-data matching. When a rule combines behaviors, choose the template that best matches the problem it reports and keep the family layout consistent.

Replace every placeholder and authoring comment with verified rule-specific content. Remove optional sections that do not apply. Save the finished page as `<rule_id>.mdx` in the docs checkout, not in the skill's templates folder.

Use European Portuguese for feed producers and transport professionals. Prefer short, concrete language. Use `ficheiro`, `campo`, `preenchimento` and `paragem`. Put rule IDs, filenames, fields, configuration keys and literal values in backticks.

Every page has YAML frontmatter with the exact rule ID as the title and a one-sentence description, followed by these sections in this order:

1. `## Propriedades da regra` — a Markdown table with `Rule ID`, affected `Ficheiro(s)`, `Campo(s)` when applicable, `Tipo de dado` when applicable, configured `Severidade` and `Dependências` or `Modificador` only when applicable. Do not include `Presença no GTFS` or `Unidade verificada`. For configurable properties, refer to them as configured values and link to the corresponding section of `/reference/gtfs/validation-rules` using `#severidades` or `#modificadores`. Do not put a particular configured value in the properties table.
2. A short field description and verified link to the relevant GTFS Schedule page when a field is checked.
3. `## Como funciona` — explain what the rule checks, how configuration changes the result, what it reports and what it skips. Use an ordered decision table when there are meaningful branches. Distinguish a passing result, a reported problem and a skipped check.
4. `## Como se relacionam` only when joins or grouping keys need explanation.
5. `## Exemplos` — show a passing case, a reported case and any edge case that changes the outcome. State the assumed configuration in prose or in a table column.
6. `## Como corrigir` — connect each reported problem to the file, field or rows to fix.

Keep the template structure and example-table columns fixed within each family. Read an existing page in the same family when available, then adapt only its rule-specific content.

For an unimplemented rule, state plainly that it is unimplemented and explain its current observable behavior. Keep claims about recommendations or profiles distinct from behavior enforced by the code. Omit optional properties and sections when they do not apply.

**Done:** the page describes the current implementation and follows the shared layout of its family.

## Check the result

Check frontmatter, exact rule ID in both filename and properties, table shape, internal and Schedule links, and consistency between examples and fixes. Compile changed MDX with the docs checkout's installed tooling when available. Run `git diff --check` in the docs checkout and inspect added pages as well as tracked diffs. Change navigation or release notes only when the request includes them.

Report pages created or updated, rules left unchanged, unresolved mappings and checks that could not run. Do not publish or commit unless requested.

**Done:** all scoped pages and links are checked, and any unverified item is named in the handoff.
