/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { locationsProvider } from '@tmlmobilidade/go-providers-locations';
import { SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';

/* * */

/** Fields written by the CM import that no longer exist in SchoolSchema. */
const REMOVED_FIELDS = ['coordinates', 'is_active', 'locality', 'parish_name', 'municipality_id', 'municipality_name', 'district_id', 'district_name', 'region_id', 'region_name'] as const;

/** OperationalDateInt values have 8 digits; anything larger is Unix milliseconds. */
const MAX_OPERATIONAL_DATE_INT = 99_999_999;

/* * */

/**
 * Converts a Unix milliseconds timestamp to an OperationalDateInt (yyyyMMdd).
 * The CM import stored dates as midnight UTC, so the date is read in UTC.
 * @param value The Unix milliseconds timestamp
 * @returns The date as an OperationalDateInt
 */
function toOperationalDateInt(value: number): number {
	return Number(new Date(value).toISOString().slice(0, 10).replaceAll('-', ''));
}

/* * */

/**
 * Migrates every school document to the current SchoolSchema.
 * @param options.dryRun Resolve and validate without writing changes
 */
export async function migrateSchoolsTask({ dryRun }: { dryRun: boolean }) {
	//

	const timer = new Timer();
	const counts = { failed: 0, migrated: 0, skipped: 0 };

	Logger.title(`${dryRun ? 'Previewing' : 'Running'} schools migration`);

	// The documents do not match SchoolSchema yet, so read them through the raw driver collection.
	const schoolsCollection = await goDb.infrastructure.schools.getCollection();
	const schools = await schoolsCollection.find({}).toArray() as unknown as Record<string, unknown>[];

	Logger.info(`Found ${schools.length} schools.`);

	for (const school of schools) {
		//

		const label = `School ${String(school._id)} (${String(school.name)})`;

		//
		// Read the coordinates, from the old tuple or the new fields

		const coordinates = Array.isArray(school.coordinates) ? school.coordinates as number[] : null;
		const latitude = typeof school.latitude === 'number' ? school.latitude : coordinates?.[0];
		const longitude = typeof school.longitude === 'number' ? school.longitude : coordinates?.[1];

		if (typeof latitude !== 'number' || typeof longitude !== 'number') {
			Logger.info(`${label}: skipped; it has no coordinates.`);
			counts.skipped++;
			continue;
		}

		//
		// Resolve the location and convert the validation date

		const location = await locationsProvider.findLocationByGeo(latitude, longitude);

		const validationDate = typeof school.validation_date === 'number' && school.validation_date > MAX_OPERATIONAL_DATE_INT
			? toOperationalDateInt(school.validation_date)
			: school.validation_date ?? null;

		//
		// Validate the migrated document against SchoolSchema

		const keptFields = Object.fromEntries(Object.entries(school).filter(([field]) => !(REMOVED_FIELDS as readonly string[]).includes(field)));
		const migratedSchool = { ...keptFields, latitude, location, longitude, validation_date: validationDate };

		const validated = SchoolSchema.safeParse(migratedSchool);

		if (!validated.success) {
			Logger.info(`${label}: does not match SchoolSchema after migration: ${validated.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; ')}`);
			counts.failed++;
			continue;
		}

		//
		// Write the changes

		if (!dryRun) {
			await schoolsCollection.updateOne(
				{ _id: school._id as string },
				{
					$set: {
						latitude: validated.data.latitude,
						location: validated.data.location,
						longitude: validated.data.longitude,
						validation_date: validated.data.validation_date,
					},
					$unset: Object.fromEntries(REMOVED_FIELDS.map(field => [field, ''])),
				},
			);
		}

		counts.migrated++;
	}

	Logger.info({
		attributes: { ...counts, dry_run: dryRun, elapsed_ms: timer.getMs() },
		message: `${dryRun ? 'Previewed' : 'Completed'} in ${timer.get()}: ${dryRun ? 'would migrate' : 'migrated'} ${counts.migrated}, skipped ${counts.skipped} without coordinates, ${counts.failed} not matching SchoolSchema.`,
	});
}
