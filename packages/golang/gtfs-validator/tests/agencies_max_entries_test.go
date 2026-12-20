package gtfsvalidator_test

import (
	"strings"
	"testing"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/rules"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
)

func TestAgenciesMaxEntries(t *testing.T) {
	const empty = "CREATE TABLE agency (agency_id TEXT);"
	const populated = empty + " INSERT INTO agency VALUES ('same'), ('same'), (NULL);"
	for _, test := range []struct {
		name     string
		setup    string
		modifier types.RuleModifier
		finding  bool
		badLimit bool
	}{
		{name: "below maximum", setup: populated, modifier: types.RuleIntegerModifier(4)},
		{name: "at maximum", setup: populated, modifier: types.RuleIntegerModifier(3)},
		{name: "above maximum counts every data row", setup: populated, modifier: types.RuleIntegerModifier(2), finding: true},
		{name: "empty table with zero maximum", setup: empty, modifier: types.RuleIntegerModifier(0)},
		{name: "missing table", setup: "CREATE TABLE routes (route_id TEXT);", modifier: types.RuleIntegerModifier(0)},
		{name: "missing modifier", setup: empty, badLimit: true},
		{name: "negative maximum", setup: empty, modifier: types.RuleIntegerModifier(-1), badLimit: true},
		{name: "wrong modifier", setup: empty, modifier: types.RuleOptionsModifier{"2"}, badLimit: true},
	} {
		t.Run(test.name, func(t *testing.T) {
			config := types.Rule{RuleID: "agencies_max_entries", Severity: types.SEVERITY_WARNING, Modifiers: test.modifier}
			graph, err := rules.NewValidationGraph([]types.Rule{config})
			if err != nil {
				t.Fatal(err)
			}
			results, err := graph.Execute(t.Context(), openSQLTestDatabase(t, test.setup), 1)
			if test.badLimit {
				if err == nil || !strings.Contains(err.Error(), "requires a non-negative integer modifier") {
					t.Fatalf("got %v, want invalid modifier error", err)
				}
				return
			}
			if err != nil {
				t.Fatal(err)
			}
			result := results[0]
			if !test.finding {
				if result.Status != types.Passed || len(result.Value) != 0 {
					t.Fatalf("expected a pass, got %+v", result)
				}
				return
			}
			if result.Status != types.Failed || len(result.Value) != 1 {
				t.Fatalf("expected one finding, got %+v", result)
			}
			finding := result.Value[0]
			if finding.FileName != "agency.txt" || finding.Severity != config.Severity || len(finding.Rows) != 0 ||
				finding.Description != "agency.txt exceeds the maximum of 2 entries." ||
				finding.Message != "agency.txt contains 3 entries. The maximum is 2." {
				t.Fatalf("unexpected finding: %+v", finding)
			}
		})
	}
}
