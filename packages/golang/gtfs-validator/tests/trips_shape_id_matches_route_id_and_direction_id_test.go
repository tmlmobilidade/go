package gtfsvalidator_test

import (
	"reflect"
	"testing"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/rules"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
)

func TestTripsShapeIDMatchesRouteIDAndDirectionID(t *testing.T) {
	const schema = "CREATE TABLE trips (route_id TEXT, direction_id TEXT, shape_id TEXT);"
	for _, test := range []struct {
		name     string
		setup    string
		rows     [][]any
		severity types.Severities
		want     map[int][2]string // Source row to actual and expected shape IDs.
	}{
		{name: "direction one", rows: [][]any{{"1001_0", "1", "1001_0_1"}}},
		{name: "direction zero", rows: [][]any{{"1001_0", "0", "1001_0_0"}}},
		{name: "normalized directions", rows: [][]any{{"1001_0", " 01 ", "1001_0_1"}, {"1001_0", "+0", "1001_0_0"}}},
		{name: "wrong route", rows: [][]any{{"1001_0", "1", "1002_0_1"}}, want: map[int][2]string{0: {"1002_0_1", "1001_0_1"}}},
		{name: "wrong direction", rows: [][]any{{"1001_0", "1", "1001_0_0"}}, want: map[int][2]string{0: {"1001_0_0", "1001_0_1"}}},
		{name: "extra prefix", rows: [][]any{{"1001_0", "1", "extra_1001_0_1"}}, want: map[int][2]string{0: {"extra_1001_0_1", "1001_0_1"}}},
		{name: "shape whitespace is significant", rows: [][]any{{"1001_0", "1", "1001_0_1 "}}, want: map[int][2]string{0: {"1001_0_1 ", "1001_0_1"}}},
		{name: "route whitespace is significant", rows: [][]any{{" 1001_0", "1", "1001_0_1"}}, want: map[int][2]string{0: {"1001_0_1", " 1001_0_1"}}},
		{name: "route case is significant", rows: [][]any{{"Route", "1", "route_1"}}, want: map[int][2]string{0: {"route_1", "Route_1"}}},
		{name: "missing route values", rows: [][]any{{nil, "1", "wrong"}, {"", "1", "wrong"}, {" \t", "1", "wrong"}}},
		{name: "missing shape values", rows: [][]any{{"1001_0", "1", nil}, {"1001_0", "1", ""}, {"1001_0", "1", " \t"}}},
		{name: "missing directions", rows: [][]any{{"1001_0", nil, "wrong"}, {"1001_0", "", "wrong"}, {"1001_0", " \t", "wrong"}}},
		{name: "invalid directions", rows: [][]any{{"1001_0", "2", "wrong"}, {"1001_0", "-1", "wrong"}, {"1001_0", "1.0", "wrong"}, {"1001_0", "one", "wrong"}}},
		{name: "missing table", setup: "CREATE TABLE routes (route_id TEXT);"},
		{name: "missing route column", setup: "CREATE TABLE trips (direction_id TEXT, shape_id TEXT); INSERT INTO trips VALUES ('1', 'wrong');"},
		{name: "missing direction column", setup: "CREATE TABLE trips (route_id TEXT, shape_id TEXT); INSERT INTO trips VALUES ('1001_0', 'wrong');"},
		{name: "missing shape column", setup: "CREATE TABLE trips (route_id TEXT, direction_id TEXT); INSERT INTO trips VALUES ('1001_0', '1');"},
		{name: "empty table"},
		{name: "ignored rule", severity: types.SEVERITY_IGNORE, rows: [][]any{{"1001_0", "1", "wrong"}}},
		{
			name: "each mismatch retains its source row", severity: types.SEVERITY_ERROR,
			rows: [][]any{{"1001_0", "1", "1001_0_1"}, {nil, "1", "wrong"}, {"1001_0", "1", "1002_0_1"}, {"1001_0", "0", "1001_0_1"}},
			want: map[int][2]string{2: {"1002_0_1", "1001_0_1"}, 3: {"1001_0_1", "1001_0_0"}},
		},
	} {
		t.Run(test.name, func(t *testing.T) {
			setup := test.setup
			if setup == "" {
				setup = schema
			}
			db := openSQLTestDatabase(t, setup)
			for _, row := range test.rows {
				if _, err := db.ExecContext(t.Context(), "INSERT INTO trips VALUES (?, ?, ?)", row...); err != nil {
					t.Fatal(err)
				}
			}
			severity := test.severity
			if severity == "" {
				severity = types.SEVERITY_WARNING
			}
			config := types.Rule{RuleID: "trips_shape_id_matches_route_id_and_direction_id", Severity: severity}
			graph, err := rules.NewValidationGraph([]types.Rule{config})
			if err != nil {
				t.Fatal(err)
			}
			results, err := graph.Execute(t.Context(), db, 1)
			if err != nil {
				t.Fatal(err)
			}
			result := results[0]
			status := types.Passed
			if severity == types.SEVERITY_IGNORE {
				status = types.Skipped
			} else if len(test.want) > 0 {
				status = types.Failed
			}
			if result.Status != status || len(result.Value) != len(test.want) {
				t.Fatalf("expected status %v with %d findings, got %+v", status, len(test.want), result)
			}
			seen := make(map[int]bool)
			for _, finding := range result.Value {
				if len(finding.Rows) != 1 {
					t.Fatalf("expected one source row, got %+v", finding)
				}
				row := finding.Rows[0]
				want, ok := test.want[row]
				if !ok || seen[row] {
					t.Fatalf("unexpected or duplicate row in finding: %+v", finding)
				}
				seen[row] = true
				expected := types.Finding{
					Description:   "The shape_id must equal route_id followed by an underscore and direction_id.",
					Message:       "Shape ID \"" + want[0] + "\" must equal \"" + want[1] + "\".",
					MessageValues: map[string]string{"shape_id": want[0], "expected_shape_id": want[1]},
					Severity:      severity, FileName: "trips.txt", Field: "shape_id", Rows: []int{row},
				}
				if !reflect.DeepEqual(finding, expected) {
					t.Errorf("unexpected finding: got %+v, want %+v", finding, expected)
				}
			}
		})
	}
}
