package agency

import (
	"context"
	"database/sql"
	"fmt"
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

Each supplied timezone must be a valid IANA timezone name. Blank and missing
values are handled by agency_timezone_exists.

[agency.txt]: https://gtfs.org/schedule/reference/#agencytxt
*/
func (AgencyChecks) AgencyTimezoneValid(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Validate each supplied timezone
	var findings []types.Finding

	err := fields.ForEachValue(ctx, db, agencyTable, timezoneColumn, func(row int, value string) {
		value = strings.TrimSpace(value)
		if !validators.ValidateTimezone(value) {
			findings = append(findings, types.Finding{
				DescriptionTranslation: types.NewTranslation("default", nil),
				MessageTranslation:     types.NewTranslation("default", map[string]any{"value": value}),
				Description:            "Agency timezones must be valid IANA timezone names.",
				Severity:               config.Severity,
				Message:                fmt.Sprintf("Invalid IANA timezone %q.", value),
				FileName:               agencyFile,
				Field:                  timezoneColumn,
				Rows:                   []int{row},
			})
		}
	})

	// 2. Return the findings
	if err != nil {
		return false, nil, err
	}

	return len(findings) == 0, findings, nil
}
