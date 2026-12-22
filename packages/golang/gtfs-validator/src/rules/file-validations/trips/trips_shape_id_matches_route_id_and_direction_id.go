package trips

import (
	"context"
	"database/sql"
	"fmt"
	"strconv"
	"strings"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
	sqlutils "github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/utils/sql"
)

/*
# Attributes

  - File: [trips.txt]
  - Field: shape_id
  - Presence: Conditionally Required
  - Type: Foreign Key referencing shapes.shape_id

# Description

The shape_id must equal route_id followed by an underscore and direction_id.
Direction IDs are parsed as integers after trimming whitespace; only 0 and 1 are compared.
Route and shape IDs are compared exactly, without trimming whitespace.
Missing route or shape IDs and missing or invalid direction IDs are handled by their field checks.
Missing tables or columns are skipped. This rule does not check references in shapes.txt.

[trips.txt]: https://gtfs.org/schedule/reference/#tripstxt
*/
func (TripsChecks) TripsShapeIDMatchesRouteIDAndDirectionID(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Check if the trips table exists
	exists, err := sqlutils.TableExists(ctx, db, tripsTable)
	if err != nil || !exists {
		return err == nil, nil, err
	}

	// 2. For each trip, compare the shape_id with <route_id>_<direction_id>
	var findings []types.Finding
	err = sqlutils.ForEachRow(ctx, db, tripsTable, []string{"route_id", "shape_id", "direction_id"}, func(row int, values map[string]string) error {
		route := values["route_id"]
		shape := values["shape_id"]
		direction, err := strconv.Atoi(strings.TrimSpace(values["direction_id"]))
		if strings.TrimSpace(route) == "" || strings.TrimSpace(shape) == "" || err != nil || direction < 0 || direction > 1 {
			return nil
		}
		expected := route + "_" + strconv.Itoa(direction)
		if shape != expected {
			findings = append(findings, types.Finding{
				Description:   "The shape_id must equal route_id followed by an underscore and direction_id.",
				Message:       fmt.Sprintf("Shape ID %q must equal %q.", shape, expected),
				MessageValues: types.StringifyValues(map[string]any{"shape_id": shape, "expected_shape_id": expected}),
				Severity:      config.Severity,
				FileName:      tripsFile,
				Field:         "shape_id",
				Rows:          []int{row},
			})
		}
		return nil
	})

	// 3. Return the findings
	if err != nil {
		return false, nil, err
	}

	return len(findings) == 0, findings, nil
}
