/* * */

/**
 * Represents an item in a select dropdown, including optional metadata
 * such as description, keywords, and sorting label.
 */
export interface SelectDataItem {
	checked?: boolean
	description?: string
	disabled?: boolean
	keywords?: string
	label: string
	sortLabel?: string
	value: string
};
