package stoptimes

import (
	"context"
	"database/sql"
	"fmt"
	"strings"

	"github.com/tmlmobilidade/go/packages-golang/gtfs-validator/src/types"
	sqlutils "github.com/tmlmobilidade/go/packages-golang/gtfs-validator/src/utils/sql"
)

/*
# Attributes

  - File: [stop_times.txt]
  - Field: stop_headsign
  - Presence: Optional
  - Type: Text

# Description

Reports a nonblank stop_headsign that exactly matches the stop_name of the
stop referenced by that row's stop_id. IDs and names are compared with case
and whitespace preserved. Skips missing or ambiguous stop references and
missing or blank headsigns or stop names.

[stop_times.txt]: https://gtfs.org/documentation/schedule/reference/#stop_timestxt
*/
func (StopTimesChecks) StopTimesStopHeadsignNotEqualsStopName(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Check that the columns needed for the comparison exist
	for _, field := range []struct{ table, column string }{
		{"stop_times", "stop_headsign"},
		{"stop_times", "stop_id"},
		{"stops", "stop_id"},
		{"stops", "stop_name"},
	} {
		exists, err := sqlutils.ColumnExists(ctx, db, field.table, field.column)
		if err != nil || !exists {
			return err == nil, nil, err
		}
	}

	// 2. Index stop names by ID, marking duplicate IDs as ambiguous
	namesByID := make(map[string]string)
	err := sqlutils.ForEachRow(ctx, db, "stops", []string{"stop_id", "stop_name"}, func(_ int, values map[string]string) error {
		id, name := values["stop_id"], values["stop_name"]
		if strings.TrimSpace(id) == "" {
			return nil
		}
		if _, duplicate := namesByID[id]; duplicate {
			name = ""
		}
		namesByID[id] = name
		return nil
	})
	if err != nil {
		return false, nil, err
	}

	// 3. Report headsigns that match the name of their referenced stop
	var findings []types.Finding
	err = sqlutils.ForEachRow(ctx, db, "stop_times", []string{"stop_id", "stop_headsign"}, func(row int, values map[string]string) error {
		id, headsign := values["stop_id"], values["stop_headsign"]
		if headsign == namesByID[id] && strings.TrimSpace(headsign) != "" {
			findings = append(findings, types.Finding{
				Description:            "The stop headsign must differ from the referenced stop name.",
				DescriptionTranslation: types.NewTranslation("default", nil),
				Message:                fmt.Sprintf("The stop_headsign %q matches the stop_name of stop_id %q.", headsign, id),
				MessageTranslation:     types.NewTranslation("default", map[string]any{"stop_headsign": headsign, "stop_id": id}),
				Severity:               config.Severity,
				FileName:               "stop_times.txt",
				Field:                  "stop_headsign",
				Rows:                   []int{row},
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
