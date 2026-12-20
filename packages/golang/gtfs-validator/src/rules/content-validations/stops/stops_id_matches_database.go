package stops

import (
	"context"
	"database/sql"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/utils/fields"
)

/*
# Attributes

  - File: [stops.txt]
  - Field: stop_id
  - Presence: Required in GTFS v30
  - Type: Unique ID

# Description

Each nonblank stop_id must exactly match one of the configured database stop IDs.
The rule skips the check when the options modifier, stops.txt, or the stop_id column is missing.
An explicitly empty options list rejects every nonblank stop_id.

[stops.txt]: https://go.tmlmobilidade.pt/hub/docs/gtfs/schedule/stops
*/
func (StopContentChecks) StopsIDMatchesDatabase(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Skip comparison when no database stop IDs are configured
	options := config.Options()
	if options == nil {
		return true, nil, nil
	}

	// 2. Compare each supplied stop ID against the database IDs
	stopIDs := make(map[string]struct{}, len(options))
	for _, id := range options {
		stopIDs[id] = struct{}{}
	}
	return fields.CheckValues(ctx, db, config, "stops", "stop_id", "Each stop_id must exist in the agency's stop database.", func(value string) bool {
		_, exists := stopIDs[value]
		return exists
	})
}
