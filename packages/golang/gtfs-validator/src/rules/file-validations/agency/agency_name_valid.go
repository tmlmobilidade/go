package agency

import (
	"context"
	"database/sql"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/utils/fields"
)

// AgencyNameValid checks supplied names against the configured string.
//
// # Attributes
//   - File: agency.txt
//   - Field: agency_name
//   - Presence: Required
//   - Type: Text
//   - Reference: https://gtfs.org/documentation/schedule/reference/#agencytxt
//
// # Description
// Nonblank names must exactly match the configured string. Existing options
// modifiers retain their list matching behavior. Without a modifier, any name
// is accepted.
func (AgencyChecks) AgencyNameValid(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Read the expected name or apply a legacy options modifier
	expected, ok := config.StringValue()
	if !ok {
		return fields.CheckOptions(ctx, db, config, agencyTable, nameColumn)
	}

	//
	// 2. Compare each supplied name with the expected name
	return fields.CheckValues(ctx, db, config, agencyTable, nameColumn,
		"The agency_name field does not match the configured name.", func(value string) bool {
			return value == expected
		})
}
