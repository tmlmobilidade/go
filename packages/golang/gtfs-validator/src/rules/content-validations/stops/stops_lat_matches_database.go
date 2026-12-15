package stops

import (
	"context"
	"database/sql"
	"fmt"
	"slices"
	"strconv"
	"strings"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	sqlutils "github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/utils/sql"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/utils/validators"
)

/*
# Attributes

  - File: [stops.txt]
  - Field: stop_lat
  - Presence: Required in GTFS v30
  - Type: Latitude

# Description

Each valid, supplied stop_lat must numerically equal a configured latitude for
the row's exact stop_id. Compare modifier keys are stop IDs and values are latitudes.
There is no tolerance; alternative numeric formatting does not affect equality.
Multiple configured latitudes for an ID are accepted alternatives.
Missing modifiers, tables or columns, blank values, unknown IDs, and invalid feed
latitudes are skipped. Presence, ID membership and latitude validity have separate rules.
Invalid configured latitudes return an error.

[stops.txt]: https://go.tmlmobilidade.pt/hub/docs/gtfs/schedule/stops
*/
func (StopContentChecks) StopsLatMatchesDatabase(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Read the configured stop ID and latitude pairs
	comparisons := config.Compare()
	if comparisons == nil {
		return true, nil, nil
	}
	latitudes := make(map[string][]float64, len(comparisons))
	for _, comparison := range comparisons {
		if !validators.ValidateDecimal(comparison.Value, -90, 90) {
			return false, nil, fmt.Errorf("invalid database latitude %q for stop ID %q", comparison.Value, comparison.Key)
		}
		latitude, _ := strconv.ParseFloat(strings.TrimSpace(comparison.Value), 64)
		latitudes[comparison.Key] = append(latitudes[comparison.Key], latitude)
	}

	// 2. Skip comparison when required columns or stops.txt are missing
	for _, column := range []string{"stop_id", "stop_lat"} {
		exists, err := sqlutils.ColumnExists(ctx, db, "stops", column)
		if err != nil || !exists {
			return err == nil, nil, err
		}
	}

	// 3. Compare valid latitudes for known stop IDs
	var findings []types.Finding
	err := sqlutils.ForEachRow(ctx, db, "stops", []string{"stop_id", "stop_lat"}, func(row int, values map[string]string) error {
		id, value := values["stop_id"], values["stop_lat"]
		expected := latitudes[id]
		if strings.TrimSpace(id) == "" || len(expected) == 0 || !validators.ValidateDecimal(value, -90, 90) {
			return nil
		}
		latitude, _ := strconv.ParseFloat(strings.TrimSpace(value), 64)
		if !slices.Contains(expected, latitude) {
			findings = append(findings, types.Finding{
				Description:   "The stop_lat must equal a database latitude for the stop_id.",
				Message:       fmt.Sprintf("Stop ID %q has latitude %q; expected one of %v.", id, value, expected),
				MessageValues: types.StringifyValues(map[string]any{"stop_id": id, "stop_lat": value, "expected_latitudes": expected}),
				Severity:      config.Severity,
				FileName:      "stops.txt",
				Field:         "stop_lat",
				Rows:          []int{row},
			})
		}
		return nil
	})

	// 4. Return the findings
	if err != nil {
		return false, nil, err
	}

	return len(findings) == 0, findings, nil
}
