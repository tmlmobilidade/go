package stoptimes

import (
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
  - Field: drop_off_type
  - Presence: Conditionally Forbidden
  - Type: Enum

# Description

Each trip must have at least the configured number of stop times that allow
alighting. The integer modifier defaults to 1 when omitted. Zero passes every
trip. Only code 1 is excluded from the count. Missing or blank values count as
the default code 0. The enum rule checks malformed values separately. Rows
without a trip ID are skipped.

[stop_times.txt]: https://gtfs.org/documentation/schedule/reference/#stop_timestxt
*/
func (StopTimesChecks) StopTimesDropOffTypeMinimumExitable(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Read the minimum number of stops
	minimum := 1
	if config.Modifiers != nil {
		value, ok := config.Integer()
		if !ok || value < 0 {
			return false, nil, fmt.Errorf("stop_times_drop_off_type_minimum_exitable requires a non-negative integer modifier")
		}
		minimum = value
	}
	if minimum == 0 {
		return true, nil, nil
	}

	// 2. Count qualifying stops for each trip
	exists, err := sqlutils.ColumnExists(ctx, db, "stop_times", "trip_id")
	if err != nil || !exists {
		return err == nil, nil, err
	}

	type tripStops struct {
		count int
		rows  []int
	}
	trips := make(map[string]*tripStops)
	err = sqlutils.ForEachRow(ctx, db, "stop_times", []string{"trip_id", "drop_off_type"}, func(row int, values map[string]string) error {
		tripID := values["trip_id"]
		if strings.TrimSpace(tripID) == "" {
			return nil
		}
		trip := trips[tripID]
		if trip == nil {
			trip = &tripStops{}
			trips[tripID] = trip
		}
		if trip.count >= minimum {
			return nil
		}

		trip.rows = append(trip.rows, row)
		code, err := strconv.Atoi(strings.TrimSpace(values["drop_off_type"]))
		if err != nil || code != 1 {
			trip.count++
			if trip.count == minimum {
				trip.rows = nil
			}
		}
		return nil
	})
	if err != nil {
		return false, nil, err
	}

	// 3. Report trips below the minimum with their source rows
	var findings []types.Finding
	for _, tripID := range slices.Sorted(maps.Keys(trips)) {
		if err := ctx.Err(); err != nil {
			return false, nil, err
		}
		trip := trips[tripID]
		if trip.count < minimum {
			findings = append(findings, types.Finding{
				Description:            "Each trip must have the minimum number of exitable stops.",
				DescriptionTranslation: types.NewTranslation("default", nil),
				Message:                fmt.Sprintf("Trip %q has %d exitable stops and requires at least %d.", tripID, trip.count, minimum),
				MessageTranslation:     types.NewTranslation("default", map[string]any{"trip_id": tripID, "count": trip.count, "minimum": minimum}),
				Severity:               config.Severity,
				FileName:               "stop_times.txt",
				Field:                  "drop_off_type",
				Rows:                   trip.rows,
			})
		}
	}

	// 4. Return the findings
	return len(findings) == 0, findings, nil
}
