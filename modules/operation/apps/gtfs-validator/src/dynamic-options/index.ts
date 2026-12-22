/* * */

import { getStopIdOptions } from '@/dynamic-options/stops_id_matches_database.js';
import { getStopLatComparisons } from '@/dynamic-options/stops_lat_matches_database.js';
import { getStopLonComparisons } from '@/dynamic-options/stops_lon_matches_database.js';
import { getStopNameComparisons } from '@/dynamic-options/stops_name_matches_database.js';
import { type GtfsValidationRule, type GtfsValidationRuleModifier } from '@tmlmobilidade/go-types-gtfs-validator';

/* * */

/**
 * A map of rule IDs to functions that return the dynamic options for the rule.
 */
const optionsByRule: Partial<Record<GtfsValidationRule['rule_id'], (agencyId: string) => Promise<GtfsValidationRuleModifier>>> = {
	stops_id_matches_database: async agencyId => ({ type: 'options', values: await getStopIdOptions(agencyId) }),
	stops_lat_matches_database: async agencyId => ({ type: 'compare', values: await getStopLatComparisons(agencyId) }),
	stops_lon_matches_database: async agencyId => ({ type: 'compare', values: await getStopLonComparisons(agencyId) }),
	stops_name_matches_database: async agencyId => ({ type: 'compare', values: await getStopNameComparisons(agencyId) }),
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
		const getOptions = Object.hasOwn(optionsByRule, rule.rule_id) ? optionsByRule[rule.rule_id] : undefined;
		if (!getOptions || rule.severity === 'ignore') continue;

		rule.modifiers = await getOptions(agencyId);
	}
}
