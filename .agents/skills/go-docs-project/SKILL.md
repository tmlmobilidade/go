---
name: go-docs-project
description: Build or update a standalone experimental tool for the Ferramentas (Tools) section of GO Hub Docs, keep its readable npm project in the user's backup-projects folder, and prepare its single HTML asset and Portuguese MDX page for a selected GO checkout. Use for projects like GTFS-RT Viewer and GTFS Planner.
---

# Standalone GO Docs tools

## Locate the source and publication target

Choose a short generic name that describes the data or task and what the tool does, such as **GTFS Planner** or **GTFS-RT Viewer**. Avoid invented brands, operator names and internal codenames. Use the same name in the header, browser title and README, with a natural Portuguese equivalent in the MDX. Derive one lowercase kebab-case slug for the project folder, asset directory and MDX filename. Keep established names and paths when they already follow this pattern.

- Keep editable source outside the GO repository in the user's chosen project directory, typically `~/TML/backup-projects/<slug>/`. Inspect the existing project before creating or replacing files. For an update, start with the readable source. Preserve existing work and review any differences between the docs copy and the backup.
- Check `git worktree list`, the target branch and `git status --short`. Follow the user's chosen checkout. If none was specified, prefer the checkout containing the existing Ferramentas pages. Resolve any ambiguity before writing.
- Let `DOCS` be `<checkout>/modules/hub/apps/frontend-docs`. Inspect its `AGENTS.md`, base path, tool pages and navigation. Use `content/docs/tools/gtfs-rt-viewer.mdx` and the viewer's source in the adjacent backup directory as references. GTFS Planner also demonstrates exporting both files.

## Build a portable project

Keep readable source, styles, assets, tests, notices, build script, a short README, `.gitignore`, `.nvmrc`, a private `package.json` and a project-local `package-lock.json` together. Generate the lockfile with npm in the standalone directory. Ignore `node_modules/` and `dist/`. Document the supported Node version, typically 24, and local test, build and export commands.

- Install and build with the project's own tools. Avoid GO workspaces, internal packages, parent dependencies, local file references outside the project, shared configs, absolute developer paths and symlinks to other projects. Copy the necessary permitted assets, schemas, types, licences and fonts locally.
- Make `npm run build` emit one movable `dist/index.html`. Bundle and inline JavaScript, CSS, workers, icons, fonts, logos and any required schemas or fixtures. Preserve notices. Use callback replacements for injected bundles so dollar signs survive. Check for accidental closing script tags.
- Support both a direct file open and static HTTPS hosting. Keep local files local. Choose fictional demo data, approved public data or a useful empty state. Inspect embedded data, including compressed payloads. Exclude private schedules, credentials, personal identifiers and local exports from public files. Explain any intentional network requests, CORS limits and browser persistence.
- Use only the network capabilities the tool needs. Give a clear local fallback when a remote feed is optional.

## Give each tool a main icon

Choose a distinct symbol for the tool's function, such as a bus for scheduling or a pulse for live data. Keep one square, self-contained SVG in `assets/tool-icon.svg` with a simple high-contrast design in GO colours. Check that it reads at 16 and 32 pixels.

Embed the same SVG as a data URL in the header next to the tool name and as the favicon in `<head>` using `<link rel="icon" type="image/svg+xml" sizes="any" href="…">`. Generate both from the same asset at build time or let the header read the favicon URL. Use an empty image alt attribute beside the visible name. Keep the icon visible on narrow screens in both themes. The tool must work offline without a separate favicon file or a change to the GO Docs site icon.

## Provide Portuguese, English and Spanish

Every new or updated standalone tool must include European Portuguese (pt-PT), English (en) and Spanish (es). Bundle the translations locally. Add an accessible language selector to the header, use a supported browser language initially, and remember explicit choices under a tool-specific storage key when available. The selector must work without storage. Set the document language and preserve loaded files, filters and selections when switching.

Translate controls, accessible labels, guides, charts, tables, feedback, validation errors and human-readable export headings. Format displayed numbers and dates for the selected locale. Preserve identifiers, source data, GTFS field names and machine-readable JSON keys. Check all three languages on desktop and mobile, including long labels, empty results and errors.

## Require light and dark themes

Use the viewer's header, typography and theme switch as a reference. Check the current Ocean colours in `packages/ui/styles/src/colors/themes/ocean.css` and the system palette in `packages/ui/styles/src/colors/colors.css`. Embed the values locally. The current light and dark primary colours are `#005ADC` and `#2864B9`, with hover colours `#0041A0` and `#1E4B96`. The dark page uses `#1E1E28`, panels `#282832`, and light blue foreground accents such as `#90BFFF`.

Every tool must ship with light and dark themes, including tools without maps. Apply the system preference before first paint, provide a keyboard-accessible sun/moon switch with an accessible label and state, and remember explicit choices under a tool-specific storage key when available. Both modes must work without storage. Test both on desktop and mobile, including charts, controls, focus, tooltips, dialogs and error states.

### Maps

If the tool includes a map, use GO Maps styles for the basemap. Follow the viewer's `src/position-map.tsx`. Bundle the map library and CSS locally. Keep the style URLs independent of GO source packages.

| Active theme | GO Maps style |
| --- | --- |
| Light | `https://maps.go.tmlmobilidade.pt/styles/default/style.json` |
| Dark | `https://maps.go.tmlmobilidade.pt/styles/dark/style.json` |

Apply the matching style on first load and every theme switch. Preserve the viewport, filters and selection. Reattach custom sources and layers when a new style loads. Keep attribution visible and overlays legible. Test both style requests, a theme change with data loaded, and the fallback if the map service is unavailable. Explain the network dependency and any location data disclosed by tile requests.

### Footer

Reuse the **Powered by GO / TML** footer in the viewer's `src/viewer.tsx` and `src/viewer.css` or the standalone adaptation in GTFS Planner's `src/index.html` and `src/credits.css`. Copy both TML SVG variants into the new project. Match the pulsing GO dot, reduced-motion fallback, theme-specific TML logo and trademark, external arrows and stacked mobile layout. Scope header navigation separately. Link GO and **GO Platform** to `https://go.tmlmobilidade.pt/`, TML to `https://tmlmobilidade.pt`, and **Documentation** to `https://go.tmlmobilidade.pt/hub/docs`. Use safe new-tab links.

## Prepare the two GO files

Author `docs/<slug>.mdx` with Portuguese (Portugal) title and description frontmatter, an early link and short steps using actual interface labels. Include a useful example and relevant limits. Use the Portuguese control names and mention the language selector. Use the actual slug in this link.

```mdx
<a href="/hub/docs/assets/tools/<slug>/index.html" target="_blank" rel="noopener noreferrer">Abrir o …</a>
```

Make `npm run build:docs -- /path/to/checkout` an explicit local export. Require the checkout argument, confirm the expected docs app exists, rebuild locally, and copy these two files.

| Standalone project | Destination under `DOCS` |
| --- | --- |
| `dist/index.html` | `public/assets/tools/<slug>/index.html` |
| `docs/<slug>.mdx` | `content/docs/tools/<slug>.mdx` |

Keep source code, lockfiles, dependencies and raw inputs in the standalone folder. Create the two `tools` directories if needed. The sidebar in `content/docs/meta.json` should contain `"---Ferramentas---"` followed by `"...tools"` exactly once. Add the pair if missing and preserve `Projetos` for other content. When moving a tool, update its exporter, tests, README, MDX and inbound links. Verify the old paths are no longer used.

## Verify the handoff

1. Run `npm ci`, tests, any configured lint checks and `npm run build` outside GO. Open the HTML directly. Exercise the primary interaction, failure or empty state, all three languages and both themes. Verify that only intended runtime requests occur.
2. Verify that the header and tab share the generic name and main icon in the built HTML. Compare the decoded favicon to the source SVG, check that the header image loads, and confirm there is no external icon request.
3. Run the explicit export. Compare each pair with `cmp` and review the target checkout's status. Preserve unrelated files.
4. Build the docs app from `DOCS` with `npm run build`. Verify the page appears under **Ferramentas**, `/hub/docs/tools/<slug>` renders and its link opens the exact single-file application under `/hub/docs/assets/tools/<slug>/index.html`. Check for missing assets and doubled base paths.

## Final step — review security before release

Perform these checks for every new or updated tool, including the final HTML served by the docs. Keep checks defensive and within the project.

- **Dependencies.** Run `npm audit` against the standalone lockfile, including development packages. Distinguish runtime findings using `npm audit --omit=dev`. Check separately bundled libraries, map engines, decoders and workers against their upstream advisories. Review fixes before updating and avoid forced upgrades.
- **Untrusted inputs.** Trace imported files, remote feeds, query strings and map labels to their outputs. Validate formats, types and size limits, including decompressed data. Render untrusted values as text, escape HTML and attributes where needed, and protect spreadsheet exports against formula injection. Exercise malformed or oversized input with local fixtures.
- **Network and storage.** Inspect live requests, URL scheme and credential handling, redirects, timeouts, worker permissions, browser storage and external links. Prefer HTTPS, omit credentials for public feeds, and restrict resource origins to what the tool needs. Confirm that local files stay local and any map or feed requests are intentional.
- **Published files.** Inspect the generated HTML, decoded fixtures, MDX and release diff for secrets, tokens, private data, local paths, unintended source maps or external scripts. Check the icon SVG for scripts, event handlers and external references before embedding it. Review content security restrictions and document any necessary exceptions. Check new-tab links use `rel="noopener noreferrer"`.
- **Resolve and report.** Fix confirmed issues within scope, rebuild, re-export, and repeat affected checks. Report the source folder, exported paths, checks performed, outstanding findings and any coverage gaps. A scanner reporting zero known issues cannot guarantee security. Leave release readiness unconfirmed for unresolved material risks or failed checks. Commit, push or release only when requested.
