package gtfsvalidator_test

import (
	"os"
	"path/filepath"
	"testing"

	validator "github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src"
	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	importgtfs "github.com/tmlmobilidade/go/packages/golang/import-gtfs/src"
)

func TestCalendarOrCalendarDatesPresent(t *testing.T) {
	const ruleID = "calendar_or_calendar_dates_present"
	const calendar = "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nweekday,1,1,1,1,1,0,0,20261201,20261231\n"
	const calendarDates = "service_id,date,exception_type\nweekday,20261225,1\n"

	for _, test := range []struct {
		name        string
		files       map[string]string
		wantFinding bool
	}{
		{name: "neither file", wantFinding: true},
		{name: "calendar only", files: map[string]string{"calendar.txt": calendar}},
		{name: "calendar dates only", files: map[string]string{"calendar_dates.txt": calendarDates}},
		{name: "both files", files: map[string]string{"calendar.txt": calendar, "calendar_dates.txt": calendarDates}},
		{name: "empty calendar only", files: map[string]string{"calendar.txt": ""}},
		{name: "empty calendar dates only", files: map[string]string{"calendar_dates.txt": ""}},
		{name: "directory with a calendar filename", files: map[string]string{"calendar.txt/": ""}, wantFinding: true},
	} {
		t.Run(test.name, func(t *testing.T) {
			path := filepath.Join(t.TempDir(), "feed.zip")
			if err := os.WriteFile(path, archive(t, test.files), 0600); err != nil {
				t.Fatal(err)
			}

			report, err := validator.GtfsValidator(t.Context(), validator.Options{
				Source: importgtfs.ImportGtfsConfigSource{Path: path},
				Rules:  []types.Rule{{RuleID: ruleID, Severity: types.SEVERITY_ERROR}},
			})
			if err != nil {
				t.Fatal(err)
			}
			if !test.wantFinding {
				if len(report.Results) != 0 {
					t.Fatalf("expected no findings, got %+v", report)
				}
				return
			}
			if report.Totals.Errors != 1 || len(report.Results) != 1 {
				t.Fatalf("expected one error, got %+v", report)
			}
			result := report.Results[0]
			if result.RuleID != ruleID || result.TotalRows != 0 || len(result.Messages) != 1 {
				t.Fatalf("expected one feed-level finding from %s, got %+v", ruleID, result)
			}
			message := result.Messages[0]
			if len(message.Rows) != 0 || message.Message != "Both calendar.txt and calendar_dates.txt are missing." {
				t.Fatalf("unexpected finding message: %+v", message)
			}
		})
	}
}
