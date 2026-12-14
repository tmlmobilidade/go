package gtfsvalidator_test

import (
	"encoding/json"
	"fmt"
	"reflect"
	"strings"
	"testing"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/rules"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
)

func TestStopTimesMinimumStops(t *testing.T) {
	for _, field := range []struct {
		name string
		rule string
	}{
		{"pickup_type", "stop_times_pickup_type_minimum_boardable"},
		{"drop_off_type", "stop_times_drop_off_type_minimum_exitable"},
	} {
		t.Run(field.name, func(t *testing.T) {
			setup := fmt.Sprintf(`CREATE TABLE stop_times (trip_id TEXT, %s TEXT);
				INSERT INTO stop_times VALUES ('a', '1'), ('b', '2'), ('a', '0'),
					('b', '3'), ('a', ' 01 '), ('c', NULL), ('d', ' '),
					('e', 'bad'), ('e', '4'), ('f', '1'), (' ', '1'), (NULL, '1');`, field.name)
			for _, test := range []struct {
				name     string
				setup    string
				modifier types.RuleModifier
				rows     [][]int
			}{
				{name: "default", setup: setup, rows: [][]int{{9}}},
				{name: "configured", setup: setup, modifier: types.RuleIntegerModifier(2), rows: [][]int{{0, 2, 4}, {5}, {6}, {9}}},
				{name: "zero", setup: setup, modifier: types.RuleIntegerModifier(0)},
				{name: "absent optional column", setup: "CREATE TABLE stop_times (trip_id TEXT); INSERT INTO stop_times VALUES ('a'), ('a'), ('b');", modifier: types.RuleIntegerModifier(2), rows: [][]int{{2}}},
				{name: "absent trip ID column", setup: "CREATE TABLE stop_times (other TEXT); INSERT INTO stop_times VALUES ('1');"},
				{name: "absent table", setup: "CREATE TABLE trips (trip_id TEXT);"},
			} {
				t.Run(test.name, func(t *testing.T) {
					config := types.Rule{RuleID: field.rule, Severity: types.SEVERITY_WARNING, Modifiers: test.modifier}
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
					var rows [][]int
					for _, finding := range result.Value {
						if finding.FileName != "stop_times.txt" || finding.Field != field.name || finding.Severity != config.Severity {
							t.Errorf("unexpected finding: %+v", finding)
						}
						rows = append(rows, finding.Rows)
					}
					if result.Status != wantStatus || !reflect.DeepEqual(rows, test.rows) {
						t.Errorf("got %s with rows %v, want %s with rows %v", result.Status, rows, wantStatus, test.rows)
					}
				})
			}
		})
	}
}

func TestStopTimesMinimumStopsRejectsInvalidModifier(t *testing.T) {
	for _, modifier := range []types.RuleModifier{types.RuleOptionsModifier{"2"}, types.RuleIntegerModifier(-1)} {
		graph, err := rules.NewValidationGraph([]types.Rule{{
			RuleID: "stop_times_pickup_type_minimum_boardable", Severity: types.SEVERITY_ERROR, Modifiers: modifier,
		}})
		if err != nil {
			t.Fatal(err)
		}
		db := openSQLTestDatabase(t, "CREATE TABLE stop_times (trip_id TEXT, pickup_type TEXT);")
		if _, err := graph.Execute(t.Context(), db, 1); err == nil || !strings.Contains(err.Error(), "requires a non-negative integer modifier") {
			t.Errorf("modifier %v: got %v, want configuration error", modifier, err)
		}
	}
}

func TestRuleIntegerModifierJSON(t *testing.T) {
	for _, want := range []int{0, 2} {
		input := fmt.Sprintf(`{"rule_id":"stop_times_pickup_type_minimum_boardable","severity":"error","modifiers":{"type":"integer","value":%d}}`, want)
		var config types.Rule
		if err := json.Unmarshal([]byte(input), &config); err != nil {
			t.Fatal(err)
		}
		if got, ok := config.Clone().Integer(); !ok || got != want {
			t.Fatalf("got %d, %t, want %d, true", got, ok, want)
		}
		output, err := json.Marshal(config)
		if err != nil || string(output) != input {
			t.Errorf("got %s, %v, want %s", output, err, input)
		}
	}

	for _, modifier := range []string{
		`{"type":"integer"}`,
		`{"type":"integer","value":null}`,
		`{"type":"integer","value":-1}`,
		`{"type":"integer","value":1.5}`,
		`{"type":"integer","value":"2"}`,
		`{"type":"integer","value":[2]}`,
		`{"type":"integer","value":2,"values":[]}`,
		`{"type":"options","values":[],"value":2}`,
	} {
		var config types.Rule
		if err := json.Unmarshal([]byte(`{"modifiers":`+modifier+`}`), &config); err == nil {
			t.Errorf("accepted malformed modifier %s", modifier)
		}
	}
}
