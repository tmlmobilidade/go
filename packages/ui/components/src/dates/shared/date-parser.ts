import { CalendarDateSchema, OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { getCompactMonthOptions, getCompactWeekdayOptions } from '@tmlmobilidade/go-utils-dates';

/* * */

export const operationalDatesSchema = OperationalDateIntSchema.array();

export function parseOperationalDate(date: string) {
	const result = OperationalDateIntSchema.safeParse(date);
	return result.success ? result.data : null;
}

/* * */

export function createDateParser(locale: string) {
	const months = getCompactMonthOptions(locale);
	const weekdays = getCompactWeekdayOptions(locale);

	// Mantine supplies calendar dates without a timezone. Keep the weekday independent of the browser zone.
	function format(date: string) {
		const [year, month, day] = date.split('-');
		const weekday = new Date(date).getUTCDay();
		return `${weekdays[(weekday + 6) % 7].label}, ${day} ${months[Number(month) - 1].label} ${year}`;
	}

	function parse(input: string) {
		const text = input.trim();
		const numeric = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
		if (numeric) {
			const [, day, month, year] = numeric;
			return CalendarDateSchema.safeParse(`${year}-${month}-${day}`).data ?? null;
		}

		const match = /^([^,]+), (\d{2}) (\S+) (\d{4})$/.exec(text);
		if (!match) return null;
		const [, , day, label, year] = match;
		const month = months.find(item => item.label.toLowerCase() === label.toLowerCase());
		if (!month) return null;

		const date = CalendarDateSchema.safeParse(`${year}-${String(month.value).padStart(2, '0')}-${day}`).data;
		if (!date || format(date).toLowerCase() !== text.toLowerCase()) return null;
		return date;
	}

	return { format, parse };
}
