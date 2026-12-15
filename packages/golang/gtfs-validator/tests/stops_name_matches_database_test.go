package gtfsvalidator_test

import (
	"slices"
	"strings"
	"testing"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/rules"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
)

func TestStopsNameMatchesDatabase(t *testing.T) {
	const table = "CREATE TABLE stops (stop_id TEXT, stop_name TEXT);"
	pairs := types.RuleCompareModifier{{Key: "001", Value: "Praça Central"}, {Key: "B2", Value: "Estação"}}
	for _, test := range []struct {
		name     string
		setup    string
		modifier types.RuleModifier
		rows     []int
	}{
		{name: "matching names", setup: table + " INSERT INTO stops VALUES ('001', 'Praça Central'), ('B2', 'Estação');", modifier: pairs},
		{name: "case accents whitespace and source rows", setup: table + " INSERT INTO stops VALUES ('001', 'praça Central'), ('001', 'Praça Central'), ('001', 'Praca Central'), ('001', ' Praça Central'), ('001', 'Praça Central '), ('001', 'Praça  Central');", modifier: pairs, rows: []int{0, 2, 3, 4, 5}},
		{name: "Unicode is not normalized", setup: table + " INSERT INTO stops VALUES ('B2', 'Estação');", modifier: pairs, rows: []int{0}},
		{name: "blank values", setup: table + " INSERT INTO stops VALUES ('001', ''), ('001', '  '), ('001', NULL), ('', 'Other'), ('  ', 'Other'), (NULL, 'Other');", modifier: pairs},
		{name: "unknown and exact IDs", setup: table + " INSERT INTO stops VALUES ('unknown', 'Other'), ('1', 'Other'), ('b2', 'Other'), (' 001', 'Other');", modifier: pairs},
		{name: "missing modifier", setup: table + " INSERT INTO stops VALUES ('001', 'Other');"},
		{name: "wrong modifier type", setup: table + " INSERT INTO stops VALUES ('001', 'Other');", modifier: types.RuleOptionsModifier{"001"}},
		{name: "empty comparisons", setup: table + " INSERT INTO stops VALUES ('001', 'Other');", modifier: types.RuleCompareModifier{}},
		{name: "missing name column", setup: "CREATE TABLE stops (stop_id TEXT); INSERT INTO stops VALUES ('001');", modifier: pairs},
		{name: "missing ID column", setup: "CREATE TABLE stops (stop_name TEXT); INSERT INTO stops VALUES ('Other');", modifier: pairs},
		{name: "missing table", setup: "CREATE TABLE routes (route_id TEXT);", modifier: pairs},
		{name: "multiple reference names", setup: table + " INSERT INTO stops VALUES ('001', 'Central'), ('001', 'Praça Central'), ('001', 'Other');", modifier: types.RuleCompareModifier{{Key: "001", Value: "Central"}, {Key: "001", Value: "Praça Central"}}, rows: []int{2}},
		{name: "reference whitespace preserved", setup: table + " INSERT INTO stops VALUES ('001', ' Central '), ('001', 'Central');", modifier: types.RuleCompareModifier{{Key: "001", Value: " Central "}}, rows: []int{1}},
	} {
		t.Run(test.name, func(t *testing.T) {
			config := types.Rule{RuleID: "stops_name_matches_database", Severity: types.SEVERITY_WARNING, Modifiers: test.modifier}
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
				if finding.FileName != "stops.txt" || finding.Field != "stop_name" || finding.Severity != config.Severity ||
					!slices.Equal(finding.Rows, []int{test.rows[i]}) || finding.Description == "" ||
					!strings.Contains(finding.Message, finding.MessageValues["stop_id"]) || finding.MessageValues["expected_names"] == "" {
					t.Errorf("unexpected finding for row %d: %+v", test.rows[i], finding)
				}
			}
		})
	}
}
