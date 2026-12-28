# Where to start in GO

Start with the behavior being changed. A domain can provide data to many apps without owning how they display it. Open the appropriate guide for source files, invariants and focused checks. Commands in the guides run from the repo root.

| Change | Open | Also check |
| --- | --- | --- |
| Agency settings, identity, roles, extractions | [Core](../../modules/core/AGENTS.md) | Permission catalog, organization scope and enabled Hub services |
| Stop records, coordinates, names and speech | [Infrastructure](../../modules/infrastructure/AGENTS.md) | Offer path references and simplified stop data |
| Editable lines, routes, patterns, fares and zones | [Offer](../../modules/offer/AGENTS.md) | Infrastructure stop IDs and export consumers |
| Holidays and annotations | [Dates](../../modules/dates/AGENTS.md) | Existing and proposed agency scopes |
| Plans, GTFS validation jobs, rides, acceptances and alerts | [Operation](../../modules/operation/AGENTS.md) | Validator, plan attachments, Tracker events and Apex transactions |
| Operator feeds, raw positions and simplified vehicle events | [Tracker](../../modules/tracker/AGENTS.md) | Ride matching and reprocessing |
| Ticketing transactions, validations and banking taps | [Apex](../../modules/apex/AGENTS.md) | Source versions, ride analyses and demand queries |
| Metric SQL, dashboard filters and refreshes | [Performance](../../modules/performance/AGENTS.md) | Publication ranges, timezones and response compatibility |
| Public feeds, ETA, organization API, customer apps and docs | [Hub](../../modules/hub/AGENTS.md) | Publishing workers, cache scope and public contracts |

For a shared library, check [package ownership](../skills/go-packages/SKILL.md) and search for imports by the manifest name. Shared schemas live under packages/types and can serve several modules. [The glossary](glossary.md) connects terms to contracts. [Data flows](data-flow.md) connects the writers to their readers.
