package stoptimes

import (
	"cmp"
	"context"
	"database/sql"
	"fmt"
	"maps"
	"slices"
	"strconv"
	"strings"

	"github.com/tmlmobilidade/go/packages-golang/gtfs-validator/src/types"
	sqlutils "github.com/tmlmobilidade/go/packages-golang/gtfs-validator/src/utils/sql"
)

/*
# Attributes

  - File: [stop_times.txt]
  - Field: stop_id
  - Presence: Conditionally Required
  - Type: Foreign Key referencing stops.stop_id

# Description

Within each trip, adjacent rows in numeric stop_sequence order must have
different stop IDs. Gaps in stop_sequence and non-adjacent repeats are
allowed. Blank stop IDs keep their position but do not participate in the
comparison. This check skips rows without a trip ID and trips whose stop
order is ambiguous because a sequence is missing, invalid, or repeated.

[stop_times.txt]: https://gtfs.org/documentation/schedule/reference/#stop_timestxt
*/
func (StopTimesChecks) StopTimesNoConsecutiveStops(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Check that the columns needed for the comparison exist
	for _, column := range []string{"trip_id", "stop_sequence", "stop_id"} {
		exists, err := sqlutils.ColumnExists(ctx, db, "stop_times", column)
		if err != nil || !exists {
			return err == nil, nil, err
		}
	}

	// 2. Group stop times by trip ID and read their numeric sequences
	type tripStop struct {
		row      int
		sequence int64
		stopID   string
	}
	stopsByTrip := make(map[string][]tripStop)
	tripsWithInvalidSequence := make(map[string]bool)
	err := sqlutils.ForEachRow(ctx, db, "stop_times", []string{"trip_id", "stop_sequence", "stop_id"}, func(row int, values map[string]string) error {
		tripID := values["trip_id"]
		if strings.TrimSpace(tripID) == "" {
			return nil
		}
		sequence, err := strconv.ParseInt(strings.TrimSpace(values["stop_sequence"]), 10, 64)
		if err != nil || sequence < 0 {
			tripsWithInvalidSequence[tripID] = true
			return nil
		}
		stopsByTrip[tripID] = append(stopsByTrip[tripID], tripStop{row: row, sequence: sequence, stopID: values["stop_id"]})
		return nil
	})
	if err != nil {
		return false, nil, err
	}

	// 3. Report adjacent matches in trips with a defined stop order
	var findings []types.Finding
tripLoop:
	for _, tripID := range slices.Sorted(maps.Keys(stopsByTrip)) {
		if err := ctx.Err(); err != nil {
			return false, nil, err
		}
		if tripsWithInvalidSequence[tripID] {
			continue
		}
		stops := stopsByTrip[tripID]
		slices.SortFunc(stops, func(a, b tripStop) int {
			return cmp.Compare(a.sequence, b.sequence)
		})
		for i := 1; i < len(stops); i++ {
			if stops[i-1].sequence == stops[i].sequence {
				continue tripLoop
			}
		}

		for i := 1; i < len(stops); i++ {
			previous, current := stops[i-1], stops[i]
			if current.stopID != previous.stopID || strings.TrimSpace(current.stopID) == "" {
				continue
			}
			findings = append(findings, types.Finding{
				Description:            "Consecutive stop times within a trip must use different stop IDs.",
				DescriptionTranslation: types.NewTranslation("default", nil),
				Message:                fmt.Sprintf("Trip %q repeats stop_id %q at adjacent stop_sequence values %d and %d.", tripID, current.stopID, previous.sequence, current.sequence),
				MessageTranslation:     types.NewTranslation("default", map[string]any{"trip_id": tripID, "stop_id": current.stopID, "previous_sequence": previous.sequence, "current_sequence": current.sequence}),
				Severity:               config.Severity,
				FileName:               "stop_times.txt",
				Field:                  "stop_id",
				Rows:                   []int{previous.row, current.row},
			})
		}
	}

	// 4. Return the findings
	return len(findings) == 0, findings, nil
}
