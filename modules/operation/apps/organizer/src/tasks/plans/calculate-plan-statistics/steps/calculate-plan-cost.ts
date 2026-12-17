/* * */

/**
 * Estimates the cost of a plan by multiplying its total VKM by the agency's price per kilometer.
 * The inputs are validated by the caller, so this function only does the calculation.
 * @param totalVkms The total vehicle kilometers of the plan.
 * @param pricePerKm The agency's price per kilometer, in EUR.
 * @returns The estimated cost of the plan, in EUR.
 */
export function calculatePlanCost(totalVkms: number, pricePerKm: number): number {
	return totalVkms * pricePerKm;
}
