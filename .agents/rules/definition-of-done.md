# Definition of Done

Apply the items relevant to the change. A missing or skipped check is a verification gap.

- **Behavior** — Verify the requested outcome and one meaningful failure or boundary case. Cover a fixed bug with a regression case where feasible. For UI work exercise the changed interaction, accessibility, translations and visible states.
- **Integration** — Check public exports, validation, permissions, stored data compatibility and affected consumers. When pages or routes change, run `npm run repo:registries` from the root and inspect the resulting keys. Rebuild changed dist dependencies before checking consumers.
- **Verification** — Inspect the workspace scripts. Run focused [tests](../skills/go-testing/SKILL.md), lint and type checks for changed code, plus the relevant build for entry points or packaging. Use isolated fixtures for jobs and writes. Confirm that tests actually ran.
- **Repository** — Run `npm run repo:check` and `git diff --check`. Review staged, unstaged and new files for accidental churn, secrets, generated output and obsolete code. Update guidance when boundaries or commands change.
- **Delivery** — Summarize the result, checks and any unverified behavior, migration steps or pre-existing failures. Distinguish observed results from expectations.

## Repository checks

Use Node 24 (current patch) or newer with root dev dependencies installed. These checks also run in [CI](../../.github/workflows/repo-check.yml).

| Command | Scope |
| --- | --- |
| `npm run repo:check:skills` | Skill metadata, root discovery, module guides and local Markdown links |
| `npm run repo:check:architecture` | Workspace dependency declarations and static JS/TS import edges, including literal dynamic imports and re-exports |
| `npm run repo:check` | Both checks and the checkers’ regression tests |

The architecture check scans npm workspaces under modules, packages and cli. It resolves workspace names, relative paths and the local `@/` alias. It detects workspace cycles, imports of other apps, private module dependencies, direct access to restricted libraries and imports across workspace paths. Computed imports, custom resolver aliases, Go packages and cycles inside one workspace require separate review.

[Existing exceptions](../scripts/architecture-baseline.txt) identify the rule, file and import. Remove a matching line when retiring a dependency. Investigate new edges against [GO architecture](../skills/go-architecture/SKILL.md) instead of regenerating the baseline.
