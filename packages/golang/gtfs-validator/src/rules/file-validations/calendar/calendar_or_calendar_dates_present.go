package calendar

import (
	"context"
	"database/sql"
	"fmt"

	"github.com/tmlmobilidade/go/packages/golang/gtfs-validator/src/types"
)

/*
# Attributes

  - Files: [calendar.txt] and [calendar_dates.txt]
  - Presence: At least one is required
  - Type: File

# Description

Checks the feed archive for either calendar file. Reports one feed-level finding
when both files are absent.

[calendar.txt]: https://gtfs.org/documentation/schedule/reference/#calendartxt
[calendar_dates.txt]: https://gtfs.org/documentation/schedule/reference/#calendar_datestxt
*/
func (CalendarChecks) CalendarOrCalendarDatesPresent(ctx context.Context, db *sql.DB, config types.Rule) (bool, []types.Finding, error) {

	//
	// 1. Check the filenames recorded during import
	var present bool
	err := db.QueryRowContext(ctx, `SELECT EXISTS (
		SELECT 1 FROM gtfs_archive_files WHERE name IN ('calendar.txt', 'calendar_dates.txt')
	)`).Scan(&present)
	if err != nil {
		return false, nil, fmt.Errorf("check GTFS calendar files: %w", err)
	}
	if present {
		return true, nil, nil
	}

	//
	// 2. Report the missing calendar files
	return false, []types.Finding{{
		Description: "The feed must include calendar.txt or calendar_dates.txt.",
		Message:     "Both calendar.txt and calendar_dates.txt are missing.",
		Severity:    config.Severity,
	}}, nil
}
