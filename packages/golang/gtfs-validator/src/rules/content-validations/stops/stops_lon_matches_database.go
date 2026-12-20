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
  - Field: stop_lon
  - Presence: Required in GTFS v30
  - Type: Longitude

# Description

Each valid, supplied stop_lon must numerically equal a configured longitude for
the row's exact stop_id. Compare modifier keys are stop IDs and values are longitudes.
There is no tolerance; alternative numeric formatting does not affect equality.
Multiple configured longitudes for an ID are accepted alternatives.
Missing modifiers, tables or columns, blank values, unknown IDs, and invalid feed
longitudes are skipped. Presence, ID membership and longitude validity have separate rules.
Invalid configured longitudes return an error.

[stops.txt]: https://go.tmlmobilidade.pt/hub/docs/gtfs/schedule/stops
*/
func (StopContentChecks) StopsLonMatchesDatabase(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Read the configured stop ID and longitude pairs
	comparisons := config.Compare()
	if comparisons == nil {
		return true, nil, nil
	}
	longitudes := make(map[string][]float64, len(comparisons))
	for _, comparison := range comparisons {
		if !validators.ValidateDecimal(comparison.Value, -180, 180) {
			return false, nil, fmt.Errorf("invalid database longitude %q for stop ID %q", comparison.Value, comparison.Key)
		}
		longitude, _ := strconv.ParseFloat(strings.TrimSpace(comparison.Value), 64)
		longitudes[comparison.Key] = append(longitudes[comparison.Key], longitude)
	}

	// 2. Skip comparison when required columns or stops.txt are missing
	for _, column := range []string{"stop_id", "stop_lon"} {
		exists, err := sqlutils.ColumnExists(ctx, db, "stops", column)
		if err != nil || !exists {
			return err == nil, nil, err
		}
	}

	// 3. Compare valid longitudes for known stop IDs
	var findings []types.Finding
	err := sqlutils.ForEachRow(ctx, db, "stops", []string{"stop_id", "stop_lon"}, func(row int, values map[string]string) error {
		id, value := values["stop_id"], values["stop_lon"]
		expected := longitudes[id]
		if strings.TrimSpace(id) == "" || len(expected) == 0 || !validators.ValidateDecimal(value, -180, 180) {
			return nil
		}
		longitude, _ := strconv.ParseFloat(strings.TrimSpace(value), 64)
		if !slices.Contains(expected, longitude) {
			findings = append(findings, types.Finding{
				Description:   "The stop_lon must equal a database longitude for the stop_id.",
				Message:       fmt.Sprintf("Stop ID %q has longitude %q; expected one of %v.", id, value, expected),
				MessageValues: types.StringifyValues(map[string]any{"stop_id": id, "stop_lon": value, "expected_longitudes": expected}),
				Severity:      config.Severity,
				FileName:      "stops.txt",
				Field:         "stop_lon",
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
