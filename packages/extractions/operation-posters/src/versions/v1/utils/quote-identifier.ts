/* * */

/**
 * Quote an identifier for use in a SQL statement.
 * @param name - The identifier to quote.
 * @returns The quoted identifier.
 */
export function quoteIdentifier(name: string): string {
	//

	//
	// Quote the identifier

	return `"${name.replaceAll('"', '""')}"`;
}
