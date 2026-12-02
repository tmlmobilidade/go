package agency

import (
	"context"
	"database/sql"
	"fmt"

	"github.com/tmlmobilidade/go/packages-golang/gtfs-validator/src/types"
	sqlutils "github.com/tmlmobilidade/go/packages-golang/gtfs-validator/src/utils/sql"
)

/*
# Attributes

  - File: [agency.txt]
  - Presence: Required

# Description

The number of data rows must be at most the configured non-negative integer.
Zero allows an empty table. The rule skips a missing table, which is checked
by agency_file_exists. A count above the maximum produces a file-level finding.

[agency.txt]: https://gtfs.org/documentation/schedule/reference/#agencytxt
*/
func (AgencyChecks) AgenciesMaxEntries(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Read the maximum number of entries
	maximum, ok := config.Integer()
	if !ok || maximum < 0 {
		return false, nil, fmt.Errorf("agencies_max_entries requires a non-negative integer modifier")
	}

	// 2. Count the rows if agency.txt is present
	exists, err := sqlutils.TableExists(ctx, db, agencyTable)
	if err != nil || !exists {
		return err == nil, nil, err
	}
	count, err := sqlutils.CountRows(ctx, db, agencyTable)
	if err != nil {
		return false, nil, err
	}

	// 3. Report the total if it exceeds the maximum
	if count <= maximum {
		return true, nil, nil
	}

	return false, []types.Finding{{
		Description:            fmt.Sprintf("agency.txt exceeds the maximum of %d entries.", maximum),
		DescriptionTranslation: types.NewTranslation("default", map[string]any{"maximum": maximum}),
		Message:                fmt.Sprintf("agency.txt contains %d entries. The maximum is %d.", count, maximum),
		MessageTranslation:     types.NewTranslation("default", map[string]any{"count": count, "maximum": maximum}),
		Severity:               config.Severity,
		FileName:               agencyFile,
	}}, nil
}
