/** Clock time as HH:mm, or undefined when the value is empty or not a time. */
export function normalizeDepartureTime(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value.trim());
	if (!match) return undefined;
	const hours = Number(match[1]);
	const minutes = Number(match[2]);
	if (hours > 23 || minutes > 59) return undefined;
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
