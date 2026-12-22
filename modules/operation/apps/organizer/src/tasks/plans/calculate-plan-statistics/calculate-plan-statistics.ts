/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { setPlanStatus } from '@tmlmobilidade/go-operation-pckg-utils';
import { type PlanStatistics, PlanStatisticsSchema } from '@tmlmobilidade/go-types-operation';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { calculateGtfsStatistics } from './steps/calculate-gtfs-statistics.js';
import { calculatePlanCost } from './steps/calculate-plan-cost.js';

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

			const gtfsStatistics = await calculateGtfsStatistics(fileId, planData.active_from, planData.active_until);

			// The plan has no trips with service in its active period, so all statistics are zero.
			if (!gtfsStatistics.trip_count) {
				Logger.warning({ attributes: { plan_id: planData._id }, message: 'Plan has no trips with service in its active period.' });
			}

			//
			// Calculate the estimated cost with the agency's current price per kilometer.

			const agencyData = await goDb.core.agencies.findById(planData.agency_id, { projection: { 'financials.price_per_km': 1 } });

			const statistics: PlanStatistics = {
				...gtfsStatistics,
				...calculatePlanCost(gtfsStatistics.vkm_count, agencyData?.financials?.price_per_km),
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
