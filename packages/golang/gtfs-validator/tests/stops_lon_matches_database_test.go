package gtfsvalidator_test

import (
	"slices"
	"strings"
	"testing"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/rules"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
)

func TestStopsLonMatchesDatabase(t *testing.T) {
	const table = "CREATE TABLE stops (stop_id TEXT, stop_lon TEXT);"
	pairs := types.RuleCompareModifier{{Key: "001", Value: "-9.1"}, {Key: "B2", Value: "-180"}, {Key: "N", Value: "180"}, {Key: "Z", Value: "0"}}
	for _, test := range []struct {
		name     string
		setup    string
		modifier types.RuleModifier
		rows     []int
	}{
		{name: "numeric formatting and boundaries", setup: table + " INSERT INTO stops VALUES ('001', '-9.1000'), ('001', ' -9.1e0 '), ('B2', '-180'), ('N', '180'), ('Z', '-0');", modifier: pairs},
		{name: "no tolerance and source rows", setup: table + " INSERT INTO stops VALUES ('001', '-9.100001'), ('001', '-9.1'), ('B2', '-179.999999');", modifier: pairs, rows: []int{0, 2}},
		{name: "opposite meridian signs remain distinct", setup: table + " INSERT INTO stops VALUES ('N', '-180'), ('B2', '180');", modifier: pairs, rows: []int{0, 1}},
		{name: "blank values", setup: table + " INSERT INTO stops VALUES ('001', ''), ('001', '  '), ('001', NULL), ('', '12'), ('  ', '12'), (NULL, '12');", modifier: pairs},
		{name: "unknown and exact IDs", setup: table + " INSERT INTO stops VALUES ('unknown', '12'), ('1', '12'), ('b2', '12'), (' 001', '12');", modifier: pairs},
		{name: "invalid feed longitudes handled separately", setup: table + " INSERT INTO stops VALUES ('001', 'NaN'), ('001', 'Inf'), ('001', 'bad'), ('001', '181'), ('001', '-181'), ('001', '0x1p0');", modifier: pairs},
		{name: "missing modifier", setup: table + " INSERT INTO stops VALUES ('001', '12');"},
		{name: "wrong modifier type", setup: table + " INSERT INTO stops VALUES ('001', '12');", modifier: types.RuleOptionsModifier{"001"}},
		{name: "empty comparisons", setup: table + " INSERT INTO stops VALUES ('001', '12');", modifier: types.RuleCompareModifier{}},
		{name: "missing longitude column", setup: "CREATE TABLE stops (stop_id TEXT); INSERT INTO stops VALUES ('001');", modifier: pairs},
		{name: "missing ID column", setup: "CREATE TABLE stops (stop_lon TEXT); INSERT INTO stops VALUES ('12');", modifier: pairs},
		{name: "missing table", setup: "CREATE TABLE routes (route_id TEXT);", modifier: pairs},
		{name: "multiple reference longitudes", setup: table + " INSERT INTO stops VALUES ('001', '-9.1'), ('001', '-9.2'), ('001', '-9.3');", modifier: types.RuleCompareModifier{{Key: "001", Value: "-9.1"}, {Key: "001", Value: "-9.2"}}, rows: []int{2}},
	} {
		t.Run(test.name, func(t *testing.T) {
			config := types.Rule{RuleID: "stops_lon_matches_database", Severity: types.SEVERITY_WARNING, Modifiers: test.modifier}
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
				if finding.FileName != "stops.txt" || finding.Field != "stop_lon" || finding.Severity != config.Severity ||
					!slices.Equal(finding.Rows, []int{test.rows[i]}) || finding.Description == "" ||
					!strings.Contains(finding.Message, finding.MessageValues["stop_id"]) || finding.MessageValues["expected_longitudes"] == "" {
					t.Errorf("unexpected finding for row %d: %+v", test.rows[i], finding)
				}
			}
		})
	}
}

func TestStopsLonMatchesDatabaseInvalidReference(t *testing.T) {
	for _, value := range []string{"", "bad", "NaN", "Inf", "181", "-181"} {
		t.Run(value, func(t *testing.T) {
			graph, err := rules.NewValidationGraph([]types.Rule{{RuleID: "stops_lon_matches_database", Severity: types.SEVERITY_ERROR, Modifiers: types.RuleCompareModifier{{Key: "001", Value: value}}}})
			if err != nil {
				t.Fatal(err)
			}
			results, err := graph.Execute(t.Context(), openSQLTestDatabase(t, "CREATE TABLE stops (stop_id TEXT, stop_lon TEXT);"), 1)
			if err == nil || len(results) != 1 || results[0].Status != types.Errored || len(results[0].Value) != 0 {
				t.Fatalf("got %+v, %v; want configuration error without feed findings", results, err)
			}
		})
	}
}
