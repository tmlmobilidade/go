/**
 * Converts kebab-case (or mixed) text to SCREAMING_SNAKE_CASE.
 */
export function toSnakeCase(value: string): string {
	return value.replace(/-/g, '_').toUpperCase();
}
