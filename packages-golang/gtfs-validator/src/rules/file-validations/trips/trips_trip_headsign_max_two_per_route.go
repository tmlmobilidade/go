package trips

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

  - File: [trips.txt]
  - Field: trip_headsign
  - Presence: Optional
  - Type: Text

# Description

Text that appears on signage identifying the trip's destination to riders.
This field is recommended for all services with headsign text displayed on the vehicle which may be used to distinguish amongst trips in a route.

If the headsign changes during a trip, values for `trip_headsign` may be overridden by defining values in `stop_times.stop_headsign` for specific `stop_time`s along the trip.

Validation: Each route may have at most two distinct nonblank trip_headsign values.
Findings include the source rows containing those values.

[trips.txt]: https://gtfs.org/schedule/reference/#tripstxt
*/
func (TripsChecks) TripsTripHeadsignMaxTwoPerRoute(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Check if the trips table exists
	const column = "trip_headsign"
	exists, err := sqlutils.TableExists(ctx, db, tripsTable)
	if err != nil || !exists {
		return err == nil, nil, err
	}

	// 2. Group distinct values and source rows by route
	type group struct {
		values map[string]bool
		rows   []int
	}
	groups := make(map[string]*group)
	var order []string
	err = sqlutils.ForEachRow(ctx, db, tripsTable, []string{"route_id", column}, func(row int, values map[string]string) error {
		route, value := values["route_id"], values[column]
		if strings.TrimSpace(route) == "" || strings.TrimSpace(value) == "" {
			return nil
		}
		if groups[route] == nil {
			groups[route] = &group{values: make(map[string]bool)}
			order = append(order, route)
		}
		groups[route].values[value] = true
		groups[route].rows = append(groups[route].rows, row)
		return nil
	})
	if err != nil {
		return false, nil, err
	}

	// 3. Report routes with more than two distinct values
	var findings []types.Finding
	for _, route := range order {
		g := groups[route]
		if len(g.values) > 2 {
			findings = append(findings, types.Finding{
				Description:            "A route must have at most two distinct " + column + " values.",
				DescriptionTranslation: types.NewTranslation("default", map[string]any{"field": column}),
				Message:                fmt.Sprintf("Route %q has %d distinct %s values.", route, len(g.values), column),
				MessageTranslation:     types.NewTranslation("default", map[string]any{"route_id": route, "count": len(g.values), "field": column}),
				Severity:               config.Severity,
				FileName:               tripsFile,
				Field:                  column,
				Rows:                   g.rows,
			})
		}
	}

	// 4. Return the findings
	return len(findings) == 0, findings, nil
}
