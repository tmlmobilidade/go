package stops

import (
	"context"
	"database/sql"
	"fmt"
	"slices"
	"strings"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	sqlutils "github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/utils/sql"
)

/*
# Attributes

  - File: [stops.txt]
  - Field: stop_name
  - Presence: Required in GTFS v30
  - Type: Text

# Description

Each nonblank stop_name must exactly equal a configured name for the row's
exact stop_id. Compare modifier keys are stop IDs and values are stop names.
Case, accents, Unicode encoding and whitespace are preserved during comparison.
Multiple configured names for an ID are accepted alternatives.
Missing modifiers, tables or columns, blank values, and unknown IDs are skipped.
Presence and ID membership have separate rules.

[stops.txt]: https://go.tmlmobilidade.pt/hub/docs/gtfs/schedule/stops
*/
func (StopContentChecks) StopsNameMatchesDatabase(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Read the configured stop ID and name pairs
	comparisons := config.Compare()
	if comparisons == nil {
		return true, nil, nil
	}
	names := make(map[string][]string, len(comparisons))
	for _, comparison := range comparisons {
		names[comparison.Key] = append(names[comparison.Key], comparison.Value)
	}

	// 2. Skip comparison when required columns or stops.txt are missing
	for _, column := range []string{"stop_id", "stop_name"} {
		exists, err := sqlutils.ColumnExists(ctx, db, "stops", column)
		if err != nil || !exists {
			return err == nil, nil, err
		}
	}

	// 3. Compare supplied names for known stop IDs
	var findings []types.Finding
	err := sqlutils.ForEachRow(ctx, db, "stops", []string{"stop_id", "stop_name"}, func(row int, values map[string]string) error {
		id, value := values["stop_id"], values["stop_name"]
		expected := names[id]
		if strings.TrimSpace(id) == "" || len(expected) == 0 || strings.TrimSpace(value) == "" {
			return nil
		}
		if !slices.Contains(expected, value) {
			findings = append(findings, types.Finding{
				Description:   "The stop_name must equal a database name for the stop_id.",
				Message:       fmt.Sprintf("Stop ID %q has name %q; expected one of %q.", id, value, expected),
				MessageValues: types.StringifyValues(map[string]any{"stop_id": id, "stop_name": value, "expected_names": expected}),
				Severity:      config.Severity,
				FileName:      "stops.txt",
				Field:         "stop_name",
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
