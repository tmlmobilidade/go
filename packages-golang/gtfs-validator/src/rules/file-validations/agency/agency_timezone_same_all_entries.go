package agency

import (
	"context"
	"database/sql"
	"strings"

	"github.com/tmlmobilidade/go/packages-golang/gtfs-validator/src/types"
	"github.com/tmlmobilidade/go/packages-golang/gtfs-validator/src/utils/fields"
	"github.com/tmlmobilidade/go/packages-golang/gtfs-validator/src/utils/validators"
)

/*
# Attributes

  - File: [agency.txt]
  - Field: agency_timezone
  - Presence: Required
  - Type: Timezone

# Description

All valid timezone names must match after trimming whitespace. Missing, blank,
and invalid values are handled by the presence and validity rules. If the valid
names differ, the finding includes all rows with valid timezone names.

[agency.txt]: https://gtfs.org/schedule/reference/#agencytxt
*/
func (AgencyChecks) AgencyTimezoneSameAllEntries(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Collect valid timezone names and their source rows
	timezones := make(map[string]struct{})
	var validRows []int
	err := fields.ForEachValue(ctx, db, agencyTable, timezoneColumn, func(row int, value string) {
		value = strings.TrimSpace(value)
		if validators.ValidateTimezone(value) {
			timezones[value] = struct{}{}
			validRows = append(validRows, row)
		}
	})
	if err != nil {
		return false, nil, err
	}

	// 2. Report inconsistent timezones across agencies
	if len(timezones) <= 1 {
		return true, nil, nil
	}

	const message = "All agencies in the feed must use the same timezone."
	return false, []types.Finding{{
		DescriptionTranslation: types.NewTranslation("default", nil),
		MessageTranslation:     types.NewTranslation("default", nil),
		Description:            message,
		Severity:               config.Severity,
		Message:                message,
		FileName:               agencyFile,
		Field:                  timezoneColumn,
		Rows:                   validRows,
	}}, nil
}
