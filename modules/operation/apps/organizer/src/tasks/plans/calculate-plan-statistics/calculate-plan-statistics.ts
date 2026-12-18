/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { setPlanStatus } from '@tmlmobilidade/go-operation-pckg-utils';
import { type Plan, type PlanStatistics, PlanStatisticsSchema } from '@tmlmobilidade/go-types-operation';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { calculateGtfsStatistics } from './steps/calculate-gtfs-statistics.js';
import { calculatePlanCost } from './steps/calculate-plan-cost.js';
import { importPlanGtfs } from './steps/import-plan-gtfs.js';

/* * */

/**
 * Resolves the estimated cost of a plan from its total VKM and the agency's price per kilometer.
 * @param totalVkms The total vehicle kilometers of the plan.
 * @param pricePerKm The agency's price per kilometer, as stored in its financials.
 * @returns The plan cost and the rate used, or a status explaining why the cost is not available.
 * @throws An error if the total VKM is not a finite, nonnegative number.
 */
function resolvePlanCost(totalVkms: number, pricePerKm: unknown): Pick<PlanStatistics, 'plan_cost' | 'price_per_km'> {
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
		const amount = calculatePlanCost(totalVkms, rate);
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

/* * */

/**
 * Imports the normalized GTFS of a plan and calculates its trips, lines and VKM.
 * The import is limited to the plan's active dates, so all statistics refer to the same period.
 * @param fileId The ID of the normalized GTFS attachment.
 * @param startDate The first active date of the plan.
 * @param endDate The last active date of the plan.
 * @returns The statistics calculated from the GTFS.
 */
async function calculateStatisticsFromFile(fileId: string, startDate: Plan['active_from'], endDate: Plan['active_until']) {
	//

	const gtfs = await importPlanGtfs(fileId, startDate, endDate);

	try {
		return calculateGtfsStatistics(gtfs);
	} finally {
		// Close the connection to release the in-memory database.
		gtfs._db.databaseInstance.close();
	}
}

/* * */

/**
 * This task calculates the statistics shown for each plan: number of trips, number of lines,
 * vehicle kilometers (VKM) and estimated cost. It runs after the plan has been normalized,
 * using the normalized GTFS attachment, and only for plans whose current hash has not been processed yet.
 */
export async function calculatePlanStatisticsTask() {
	//

	//
	// Fetch the plans that are ready for statistics. A plan is ready when the organizer
	// has normalized its current hash and the statistics have not yet been calculated for that hash.

	const allPlans = await goDb.operation.plans.findMany({
		'$expr': {
			$and: [
				{ $eq: ['$hash', '$apps.organizer.last_hash'] },
				{ $ne: ['$hash', { $ifNull: ['$apps.plans_statistics.last_hash', null] }] },
			],
		},
		'apps.organizer.status': 'complete',
		'attachments.operation_gtfs_normalized': { $ne: null },
	});

	Logger.info({ message: `Found ${allPlans.length} plans pending statistics.` });

	//
	// Process plans sequentially so only one GTFS import runs at a time.

	for (const [index, planData] of allPlans.entries()) {
		//

		const fileId = planData.attachments.operation_gtfs_normalized;

		if (!fileId) {
			Logger.warning({ attributes: { plan_id: planData._id }, message: 'Skip processing: No operation GTFS normalized found.' });
			continue;
		}

		try {
			//

			//
			// Mark the plan as processing so the frontend shows that statistics are being calculated.

			await setPlanStatus(planData._id, 'plans_statistics', 'processing');

			//
			// Import the normalized GTFS and calculate the trips, lines and VKM.

			Logger.info({ message: `[${allPlans.length - index}/${allPlans.length}] Processing plan ${planData._id}` });

			const gtfsStatistics = await calculateStatisticsFromFile(fileId, planData.active_from, planData.active_until);

			// The plan has no trips with service in its active period, so all statistics are zero.
			if (!gtfsStatistics.trip_count) {
				Logger.warning({ attributes: { plan_id: planData._id }, message: 'Plan has no trips with service in its active period.' });
			}

			//
			// Calculate the estimated cost with the agency's current price per kilometer.

			const agencyData = await goDb.core.agencies.findById(planData.agency_id, { projection: { 'financials.price_per_km': 1 } });

			const statistics: PlanStatistics = {
				...gtfsStatistics,
				...resolvePlanCost(gtfsStatistics.vkm_count, agencyData?.financials?.price_per_km),
			};

			//
			// Save the statistics only while the plan still matches the imported source.
			// If the plan or its GTFS changed during the calculation, the results are outdated
			// and must not be saved. The plan will be picked up again with its new hash.

			const plansCollection = await goDb.operation.plans.getCollection();

			const updateResult = await plansCollection.updateOne(
				{
					'_id': planData._id,
					'apps.organizer.last_hash': planData.hash,
					'apps.organizer.status': 'complete',
					'attachments.operation_gtfs_normalized': fileId,
					'hash': planData.hash,
				},
				{
					$set: {
						'apps.plans_statistics.message': null,
						'apps.plans_statistics.statistics': PlanStatisticsSchema.parse(statistics),
					},
				},
			);

			if (!updateResult.matchedCount) {
				throw new Error(`Source changed while processing statistics for plan "${planData._id}".`);
			}

			//
			// Store the processed hash so this plan is not selected again until it changes.

			await setPlanStatus(planData._id, 'plans_statistics', 'complete', planData.hash);

			//
			// Log a summary of the calculated statistics.

			const cost = statistics.plan_cost;
			const costLabel = cost.status === 'ready'
				? new Intl.NumberFormat('pt-PT', { currency: 'EUR', style: 'currency' }).format(cost.amount)
				: cost.status;

			const vkmLabel = new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(statistics.vkm_count);

			Logger.success(`Calculated statistics for plan "${planData._id}". Trips: ${statistics.trip_count}. Lines: ${statistics.line_count}. VKM: ${vkmLabel} km. Estimated cost: ${costLabel}.`);

			//
		} catch (error) {
			Logger.error({ error, message: `Error processing plan "${planData._id}".` });
			// Store the hash so the plan stays in error until its hash changes or it is manually reprocessed.
			await setPlanStatus(planData._id, 'plans_statistics', 'error', planData.hash);
		}
	}
}
