---
name: go-packages
description: Create, split or change GO npm workspaces, public exports, dependencies, package builds and consumer resolution. Covers shared libraries and module-local packages.
---

# GO workspace packages

Use [go-architecture](../go-architecture/SKILL.md) to decide ownership. Check existing exports before adding a workspace. A helper used by a single app can stay inside it.

| Consumers | Directory and package name | Example |
| --- | --- | --- |
| Apps of one module | `modules/<module>/packages/<name>` → `@tmlmobilidade/go-<module>-pckg-<name>` | [Core types](../../../modules/core/packages/types/package.json) |
| Several modules or shared libraries | `packages/<kind>/<name>` → `@tmlmobilidade/go-<kind>-<name>` | [Execution helpers](../../../packages/utils/exec/package.json) |

## Wire the package

1. Mirror a sibling with the same runtime and distribution model. Check [workspace globs](../../../package.json), unique name, license, version, private or publish settings and scripts. Keep shared dependencies independent of apps and module-local packages.
2. For compiled TypeScript libraries follow [this tsconfig](../../../packages/utils/exec/tsconfig.json). Use the lib preset, src root and dist output. Match the build’s alias resolution and verify both main and types targets. For source-exporting UI or configuration workspaces follow their own exports and consumer tooling.
3. Group named exports in feature indexes and expose them through src/index.ts. Use .js specifiers for compiled ESM. If package.json has an exports map, check both runtime and declaration paths. Consumers import the package or a declared subpath. Check new barrel edges for cycles and Node-only code leaking into browser bundles.
4. Declare direct dependencies in each consuming manifest. Internal workspace versions generally use `"*"`. Keep runtime imports in dependencies and build tools in devDependencies. Check peer requirements for shared UI libraries and dependencies referenced by exported declarations.
5. Refresh npm workspace links when manifests change. Follow the repository’s lockfile policy and review dependency churn. Check CI discovery for new published packages. Publishing is a separate release action.

## Verify from a consumer

- Confirm npm resolves the intended workspace with `npm pkg get name --workspace=<path>` using its real relative path.
- From the root run `npx turbo run build --filter=<package-name>` with the full package name. [Turbo](../../../turbo.json) builds dependencies first. A package-only build does not verify its consumers.
- Inspect emitted JS and declarations for the new symbol. Build or type-check a consuming workspace through its public import and run relevant [tests](../go-testing/SKILL.md). For packaging changes inspect the distribution file list before release.
