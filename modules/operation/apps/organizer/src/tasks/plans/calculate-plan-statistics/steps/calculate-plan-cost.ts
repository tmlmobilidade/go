/* * */

import { type PlanStatistics } from '@tmlmobilidade/go-types-operation';

/* * */

/**
 * Calculates the estimated cost of a plan from its total VKM and the agency's price per kilometer.
 * @param totalVkms The total vehicle kilometers of the plan.
 * @param pricePerKm The agency's price per kilometer, as stored in its financials.
 * @returns The plan cost and the rate used, or a status explaining why the cost is not available.
 * @throws An error if the total VKM is not a finite, nonnegative number.
 */
export function calculatePlanCost(totalVkms: number, pricePerKm: unknown): Pick<PlanStatistics, 'plan_cost' | 'price_per_km'> {
	//

	//
	// The VKM comes from our own calculation,
	// so an invalid value here is an error in the task.

	if (!Number.isFinite(totalVkms) || totalVkms < 0) {
		throw new Error('Cannot calculate plan cost: total VKM must be finite and nonnegative.');
	}

	//
	// The agency has no price per kilometer configured.

	if (pricePerKm == null || (typeof pricePerKm === 'string' && !pricePerKm.trim())) {
		return {
			plan_cost: { amount: null, status: 'missing_configuration' },
			price_per_km: null,
		};
	}

	//
	// The price can be stored as a number or as a numeric string.
	// Calculate the cost only when it is a finite, nonnegative number.

	const rate = typeof pricePerKm === 'string' ? Number(pricePerKm) : pricePerKm;
	if (typeof rate === 'number' && Number.isFinite(rate) && rate >= 0) {
		const amount = totalVkms * rate;
		if (Number.isFinite(amount)) {
			return {
				plan_cost: { amount, status: 'ready' },
				price_per_km: rate,
			};
		}
	}

	//
	// Any other value is a configuration the task cannot use.

	return {
		plan_cost: { amount: null, status: 'invalid_configuration' },
		price_per_km: null,
	};
}
