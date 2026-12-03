package types

// Finding is a diagnostic produced by a rule. Rows are zero-based input rows.
type Finding struct {
	Description       string // Generic description used by the report group.
	DescriptionValues map[string]string
	Severity          Severities
	Message           string
	MessageValues     map[string]string
	FileName          string
	Field             string
	Rows              []int
}
