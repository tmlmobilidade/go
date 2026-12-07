package calendardates

import (
	"context"
	"database/sql"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/utils/fields"
)

/*
# Attributes

  - File: [calendar_dates.txt]
  - Field: period
  - Presence: Required in GO GTFS v29 and v29-ext
  - Type: Text

# Description

Requires the period column and a nonblank value on each row.
A missing table is handled by the file presence rule. Forbidden severity rejects supplied values.

[calendar_dates.txt]: https://go.tmlmobilidade.pt/reference/gtfs/schedule/calendar-dates
*/
func (CalendarDatesChecks) CalendarDatesPeriodExists(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Reject supplied values when the field is forbidden
	if config.Severity == types.SEVERITY_FORBIDDEN {
		return fields.CheckForbiddenValues(ctx, db, config, "calendar_dates", "period")
	}

	// 2. Check column and value presence
	return fields.CheckPresence(ctx, db, config, "calendar_dates", "period", true)
}
