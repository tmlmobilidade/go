package stoptimes

import (
	"context"
	"database/sql"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/utils/fields"
)

/*
# Attributes

  - File: [stop_times.txt]
  - Field: stop_sequence
  - Presence: Required
  - Type: Non-negative integer

# Description

Requires the stop_sequence column and a nonblank value on each row.
A missing table is handled by the file presence rule. Forbidden severity rejects supplied values.

[stop_times.txt]: https://gtfs.org/documentation/schedule/reference/#stop_timestxt
*/
func (StopTimesChecks) StopTimesStopSequenceExists(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Reject supplied values when the field is forbidden
	if config.Severity == types.SEVERITY_FORBIDDEN {
		return fields.CheckForbiddenValues(ctx, db, config, "stop_times", "stop_sequence")
	}

	// 2. Check column and value presence
	return fields.CheckPresence(ctx, db, config, "stop_times", "stop_sequence", true)
}
