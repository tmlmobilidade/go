/* * */

import { getStopIdOptions } from '@/dynamic-options/stops_id_matches_database.js';
import { type GtfsValidationRule } from '@tmlmobilidade/go-types-gtfs-validator';

/* * */

/**
 * A map of rule IDs to functions that return the dynamic options for the rule.
 */
const optionsByRule: Partial<Record<GtfsValidationRule['rule_id'], (agencyId: string) => Promise<string[]>>> = {
	stops_id_matches_database: getStopIdOptions,
};

/**
 * Apply dynamic options to the rules.
 * @param agencyId - The ID of the agency.
 * @param rules - The rules to apply the dynamic options to.
 * @returns A promise that resolves when the dynamic options are applied.
 */
export async function applyDynamicOptions(agencyId: string, rules: readonly GtfsValidationRule[]) {
	//

	//
	// Apply the dynamic options to the rules.
	for (const rule of rules) {
		const getOptions = optionsByRule[rule.rule_id];
		if (!getOptions || rule.severity === 'ignore') continue;

		rule.modifiers = { type: 'options', values: await getOptions(agencyId) };
	}
}
