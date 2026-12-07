package types

import (
	"fmt"
)

// StringifyValues preserves identifiers as strings and formats numeric values without a locale.
func StringifyValues(values map[string]any) map[string]string {
	if len(values) == 0 {
		return nil
	}
	formatted := make(map[string]string, len(values))
	for name, value := range values {
		formatted[name] = fmt.Sprint(value)
	}
	return formatted
}

// Summary is the exported validation report. Totals count each reported rule once at its highest severity.
type Summary struct {
	Results []RuleResult `json:"results"`
	Totals  Totals       `json:"totals"`
}

type Totals struct {
	Errors   int `json:"errors"`
	Warnings int `json:"warnings"`
	Infos    int `json:"infos"`
}

// RuleResult groups sampled findings for one rule.
type RuleResult struct {
	Description       string            `json:"description"`
	DescriptionValues map[string]string `json:"description_values,omitempty"`
	Messages          []Message         `json:"messages"`
	RuleID            string            `json:"rule_id"`
	Severity          Severities        `json:"severity"`
	TotalRows         int               `json:"total_rows"` // Distinct affected rows across all files before sampling.
}

// Message contains the rule's diagnostic text and sampled CSV line numbers.
type Message struct {
	Message       string            `json:"message"`
	Rows          []int             `json:"rows"`
	MessageValues map[string]string `json:"message_values,omitempty"`
}
