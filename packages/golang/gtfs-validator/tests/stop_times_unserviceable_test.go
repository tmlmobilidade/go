package gtfsvalidator_test

import (
	"os"
	"path/filepath"
	"reflect"
	"testing"

	validator "github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/rules"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	importgtfs "github.com/tmlmobilidade/go/packages/golang/import-gtfs/src"
)

func TestStopTimesPickupTypeDropOffTypeServiceable(t *testing.T) {
	const ruleID = "stop_times_pickup_type_drop_off_type_serviceable"

	for _, test := range []struct {
		name  string
		setup string
		rows  [][]int
	}{
		{
			name: "flags only rows where both pickup_type and drop_off_type are 1",
			setup: `CREATE TABLE stop_times (pickup_type TEXT, drop_off_type TEXT);
				INSERT INTO stop_times VALUES
					('1', '1'),
					('1', '0'),
					('0', '1'),
					('0', '0'),
					('1', '2'),
					('3', '1'),
					(' 1 ', '01'),
					('1', NULL),
					(NULL, '1'),
					('1', ''),
					(' ', '1'),
					('', ''),
					(NULL, NULL),
					('1', 'bad'),
					('bad', '1');`,
			rows: [][]int{{0}, {6}},
		},
		{
			name: "passes when all rows allow boarding or alighting",
			setup: `CREATE TABLE stop_times (pickup_type TEXT, drop_off_type TEXT);
				INSERT INTO stop_times VALUES ('0', '0'), ('0', '1'), ('1', '0'), ('2', '3'), (NULL, '1'), ('1', ' ');`,
		},
		{
			name:  "passes when pickup_type column is missing",
			setup: "CREATE TABLE stop_times (drop_off_type TEXT); INSERT INTO stop_times VALUES ('1');",
		},
		{
			name:  "passes when drop_off_type column is missing",
			setup: "CREATE TABLE stop_times (pickup_type TEXT); INSERT INTO stop_times VALUES ('1');",
		},
		{
			name:  "passes when stop_times table is missing",
			setup: "CREATE TABLE trips (trip_id TEXT);",
		},
	} {
		t.Run(test.name, func(t *testing.T) {
			config := types.Rule{RuleID: ruleID, Severity: types.SEVERITY_ERROR}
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
			var gotRows [][]int
			for _, finding := range result.Value {
				if finding.FileName != "stop_times.txt" || finding.Field != "pickup_type, drop_off_type" || finding.Severity != config.Severity {
					t.Errorf("unexpected finding: %+v", finding)
				}
				gotRows = append(gotRows, finding.Rows)
			}
			if result.Status != wantStatus || !reflect.DeepEqual(gotRows, test.rows) {
				t.Fatalf("got %s with rows %v, want %s with rows %v", result.Status, gotRows, wantStatus, test.rows)
			}
		})
	}
}

func TestStopTimesPickupTypeDropOffTypeServiceableThroughFeedArchive(t *testing.T) {
	path := filepath.Join(t.TempDir(), "feed.zip")
	files := map[string]string{
		"stop_times.txt": "trip_id,stop_sequence,pickup_type,drop_off_type\nt1,1,0,1\nt1,2,1,1\nt1,3,1,0\nt1,4,1,\nt1,5,1,1\n",
	}
	if err := os.WriteFile(path, archive(t, files), 0600); err != nil {
		t.Fatal(err)
	}

	const ruleID = "stop_times_pickup_type_drop_off_type_serviceable"
	report, err := validator.GtfsValidator(t.Context(), validator.Options{
		Source: importgtfs.ImportGtfsConfigSource{Path: path},
		Rules: []types.Rule{
			{RuleID: "stop_times_file_exists", Severity: types.SEVERITY_IGNORE},
			{RuleID: ruleID, Severity: types.SEVERITY_ERROR, DependsOn: []string{"stop_times_file_exists"}},
			{RuleID: "stop_times_pickup_type_valid", Severity: types.SEVERITY_ERROR, DependsOn: []string{"stop_times_file_exists"}},
			{RuleID: "stop_times_drop_off_type_valid", Severity: types.SEVERITY_ERROR, DependsOn: []string{"stop_times_file_exists"}},
		},
	})
	if err != nil {
		t.Fatal(err)
	}

	if report.Totals.Errors != 1 || len(report.Results) != 1 {
		t.Fatalf("unexpected report: %+v", report)
	}
	result := report.Results[0]
	if result.RuleID != ruleID || result.TotalRows != 2 {
		t.Fatalf("unexpected result: %+v", result)
	}
	// CSV lines: header is line 1; row index 1 -> line 3, row index 4 -> line 6.
	if len(result.Messages) != 1 || !reflect.DeepEqual(result.Messages[0].Rows, []int{3, 6}) {
		t.Fatalf("unexpected messages: %+v", result.Messages)
	}
}
