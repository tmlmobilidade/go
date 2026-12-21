// Package importgtfs copies GTFS (General Transit Feed Specification) ZIP files
// into a file-backed SQLite database.
// Only recognized GTFS text files are imported. Their headers become columns,
// and values are kept as text without checking the full GTFS specification.
// Call ImportGtfsToDatabase and remove the returned file when it is no longer needed.
package importgtfs
