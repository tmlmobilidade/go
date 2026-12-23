---
name: go-typescript
description: Write, format or review GO TypeScript and TSX. Use for workers, CLI scripts, utilities, schemas, clients, providers and module packages, and as the shared formatting baseline for API and frontend files.
---

# TypeScript in GO

Check a sibling with the same role and the workspace ESLint config. For a sectioned Node helper, see [run-on-interval.ts](../../../packages/utils/exec/src/lifecycle/run-on-interval.ts). For handler structure use [go-api](../go-api/SKILL.md). For React sections and component layout use [go-frontend](../go-frontend/SKILL.md).

## File layout

- Use kebab-case for ordinary source files, camelCase for functions and local variables, PascalCase for types, schemas and classes, and UPPER_SNAKE_CASE for module constants. Preserve stored fields and wire names such as `agency_id`.
- In sectioned Node files, start with `/* * */`. Use the same separator on its own line with a blank line on each side between major groups such as imports, options, constants and implementation. Keep directives first. Small barrels and single declarations can stay compact.
- Group workspace and external imports together, then a blank line before relative imports. Use inline `type` for type-only bindings. Include `.js` on local Node ESM imports. Follow the frontend resolver in Next.js. Preserve execution order for bootstrap imports.
- Prefer named exports. Keep JSDoc attached to the declaration and describe the contract, units or non-obvious behavior. Re-export public symbols through the package barrel.
- Use tabs, single quotes for ordinary strings, statement semicolons and trailing commas in multiline literals and calls. Let workspace ESLint order imports and object keys. Preserve meaningful order in pipelines and side effects.

## Function bodies

Open a sectioned function with an indented `//` and a blank line. Introduce each substantial step with `//` followed by a short comment on the next line, then a blank line before the code. Use descriptive steps for ordinary TypeScript. Reserve lettered React sections for components and hooks. Keep a short helper simple.

```ts
/* * */

/**
 * Returns unique, non-empty agency IDs in first-seen order.
 */
export function collectAgencyIds(ids: string[]): string[] {
	//

	//
	// Normalize IDs before checking for duplicates

	const normalizedIds = ids.map(id => id.trim()).filter(Boolean);

	return [...new Set(normalizedIds)];
}
```

## Check the edit

Use the workspace’s lint script from its directory after checking what it runs. For a focused pass, run `npx eslint src/path/to/file.ts` there and inspect any fixes. Run the workspace type check if lint omits it. Keep formatting changes scoped to the task. The shared rules live in [go-utils-eslint](../../../packages/utils/eslint/src/sets/common.ts).
