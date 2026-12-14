package stoptimes

import (
	"context"
	"database/sql"
	"strconv"
	"strings"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	sqlutils "github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/utils/sql"
)

/*
# Attributes

  - File: [stop_times.txt]
  - Field: pickup_type, drop_off_type
  - Presence: Optional
  - Type: Enum

# Description

A stop time cannot set both pickup_type and drop_off_type to 1 (no pickup and
no drop-off available), because passengers can neither board nor alight there.
Rows where either field is missing, blank, malformed, or any value other than 1
pass this check. Invalid individual enum codes are handled separately.

[stop_times.txt]: https://go.tmlmobilidade.pt/hub/docs/gtfs/schedule/stop-times
*/
func (StopTimesChecks) StopTimesPickupTypeDropOffTypeServiceable(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Check that the columns needed for the combination check exist
	for _, column := range []string{"pickup_type", "drop_off_type"} {
		exists, err := sqlutils.ColumnExists(ctx, db, "stop_times", column)
		if err != nil || !exists {
			return err == nil, nil, err
		}
	}

	// 2. Report rows where both pickup_type and drop_off_type are 1
	var findings []types.Finding
	err := sqlutils.ForEachRow(ctx, db, "stop_times", []string{"pickup_type", "drop_off_type"}, func(row int, values map[string]string) error {
		pickupCode, pickupErr := strconv.Atoi(strings.TrimSpace(values["pickup_type"]))
		if pickupErr != nil || pickupCode != 1 {
			return nil
		}
		dropOffCode, dropOffErr := strconv.Atoi(strings.TrimSpace(values["drop_off_type"]))
		if dropOffErr != nil || dropOffCode != 1 {
			return nil
		}
		findings = append(findings, types.Finding{
			Description: "A stop time must allow either boarding or alighting.",
			Message:     "Both pickup_type and drop_off_type are 1, so passengers can neither board nor alight at this stop time.",
			Severity:    config.Severity,
			FileName:    "stop_times.txt",
			Field:       "pickup_type, drop_off_type",
			Rows:        []int{row},
		})
		return nil
	})
	if err != nil {
		return false, nil, err
	}

	// 3. Return the findings
	return len(findings) == 0, findings, nil
}
