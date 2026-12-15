package gtfsvalidator_test

import (
	"slices"
	"testing"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/rules"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
)

func TestStopsIDMatchesDatabase(t *testing.T) {
	const stopsTable = "CREATE TABLE stops (stop_id TEXT);"
	matchingIDs := types.RuleOptionsModifier{"001", "B2"}
	for _, test := range []struct {
		name     string
		setup    string
		modifier types.RuleModifier
		rows     []int
	}{
		{name: "matching IDs", setup: stopsTable + " INSERT INTO stops VALUES ('001'), ('B2');", modifier: matchingIDs},
		{name: "mismatching IDs report each row", setup: stopsTable + " INSERT INTO stops VALUES ('1'), ('001'), ('b2');", modifier: matchingIDs, rows: []int{0, 2}},
		{name: "blank IDs", setup: stopsTable + " INSERT INTO stops VALUES (''), ('  '), (NULL);", modifier: matchingIDs},
		{name: "missing modifier", setup: stopsTable + " INSERT INTO stops VALUES ('unknown');"},
		{name: "empty options", setup: stopsTable + " INSERT INTO stops VALUES (''), ('unknown');", modifier: types.RuleOptionsModifier{}, rows: []int{1}},
		{name: "literal all_options ID", setup: stopsTable + " INSERT INTO stops VALUES ('all_options'), ('unknown');", modifier: types.RuleOptionsModifier{"all_options"}, rows: []int{1}},
		{name: "missing column", setup: "CREATE TABLE stops (stop_name TEXT); INSERT INTO stops VALUES ('Stop');", modifier: matchingIDs},
		{name: "missing table", setup: "CREATE TABLE routes (route_id TEXT);", modifier: matchingIDs},
	} {
		t.Run(test.name, func(t *testing.T) {
			config := types.Rule{RuleID: "stops_id_matches_database", Severity: types.SEVERITY_WARNING, Modifiers: test.modifier}
			graph, err := rules.NewValidationGraph([]types.Rule{config})
			if err != nil {
				t.Fatal(err)
			}
			results, err := graph.Execute(t.Context(), openSQLTestDatabase(t, test.setup), 1)
			if err != nil {
				t.Fatal(err)
			}
			result := results[0]
			wantStatus := types.Passed
			if len(test.rows) > 0 {
				wantStatus = types.Failed
			}
			if result.Status != wantStatus || len(result.Value) != len(test.rows) {
				t.Fatalf("got %+v, want %s with findings on rows %v", result, wantStatus, test.rows)
			}
			for i, finding := range result.Value {
				if finding.FileName != "stops.txt" || finding.Field != "stop_id" || finding.Severity != config.Severity ||
					!slices.Equal(finding.Rows, []int{test.rows[i]}) {
					t.Errorf("unexpected finding for row %d: %+v", test.rows[i], finding)
				}
			}
		})
	}
}
