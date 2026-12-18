'use client';

import namespaceAlertsEn from '@/i18n/namespaces/alerts/en.json' with { type: 'json' };
import namespaceAlertsEs from '@/i18n/namespaces/alerts/es.json' with { type: 'json' };
import namespaceAlertsPt from '@/i18n/namespaces/alerts/pt.json' with { type: 'json' };
import namespaceCausesEn from '@/i18n/namespaces/causes/en.json' with { type: 'json' };
import namespaceCausesEs from '@/i18n/namespaces/causes/es.json' with { type: 'json' };
import namespaceCausesPt from '@/i18n/namespaces/causes/pt.json' with { type: 'json' };
import namespaceDefaultEn from '@/i18n/namespaces/default/en.json' with { type: 'json' };
import namespaceDefaultEs from '@/i18n/namespaces/default/es.json' with { type: 'json' };
import namespaceDefaultPt from '@/i18n/namespaces/default/pt.json' with { type: 'json' };
import namespaceEffectsEn from '@/i18n/namespaces/effects/en.json' with { type: 'json' };
import namespaceEffectsEs from '@/i18n/namespaces/effects/es.json' with { type: 'json' };
import namespaceEffectsPt from '@/i18n/namespaces/effects/pt.json' with { type: 'json' };
import namespaceGtfsValidationsRulesEn from '@/i18n/namespaces/gtfs-validations-rules/en.json' with { type: 'json' };
import namespaceGtfsValidationsRulesEs from '@/i18n/namespaces/gtfs-validations-rules/es.json' with { type: 'json' };
import namespaceGtfsValidationsRulesPt from '@/i18n/namespaces/gtfs-validations-rules/pt.json' with { type: 'json' };
import namespaceGtfsValidationsEn from '@/i18n/namespaces/gtfs-validations/en.json' with { type: 'json' };
import namespaceGtfsValidationsEs from '@/i18n/namespaces/gtfs-validations/es.json' with { type: 'json' };
import namespaceGtfsValidationsPt from '@/i18n/namespaces/gtfs-validations/pt.json' with { type: 'json' };
import namespaceReferenceTypesEn from '@/i18n/namespaces/reference-types/en.json' with { type: 'json' };
import namespaceReferenceTypesEs from '@/i18n/namespaces/reference-types/es.json' with { type: 'json' };
import namespaceReferenceTypesPt from '@/i18n/namespaces/reference-types/pt.json' with { type: 'json' };
import namespaceAnalysisEn from '@/i18n/namespaces/ride-analysis/en.json' with { type: 'json' };
import namespaceAnalysisEs from '@/i18n/namespaces/ride-analysis/es.json' with { type: 'json' };
import namespaceAnalysisPt from '@/i18n/namespaces/ride-analysis/pt.json' with { type: 'json' };
import namespaceStatusEn from '@/i18n/namespaces/ride-status/en.json' with { type: 'json' };
import namespaceStatusEs from '@/i18n/namespaces/ride-status/es.json' with { type: 'json' };
import namespaceStatusPt from '@/i18n/namespaces/ride-status/pt.json' with { type: 'json' };
import namespaceVehicleEnumsEn from '@/i18n/namespaces/vehicle-enums/en.json' with { type: 'json' };
import namespaceVehicleEnumsEs from '@/i18n/namespaces/vehicle-enums/es.json' with { type: 'json' };
import namespaceVehicleEnumsPt from '@/i18n/namespaces/vehicle-enums/pt.json' with { type: 'json' };
import namespaceVehiclesEn from '@/i18n/namespaces/vehicles/en.json' with { type: 'json' };
import namespaceVehiclesEs from '@/i18n/namespaces/vehicles/es.json' with { type: 'json' };
import namespaceVehiclesPt from '@/i18n/namespaces/vehicles/pt.json' with { type: 'json' };
import { i18nResourceKeysEnShared, i18nResourceKeysEsShared, i18nResourceKeysPtShared } from '@tmlmobilidade/ui';

/**
 * Resource keys for i18n translations in Portuguese.
 * These keys map to the respective translation files
 * for each language and namespace. They are the glue that
 * connects the i18n system to the actual translation strings.
 * Don't forget to import shared keys from the UI package.
 */
export const i18nResourceKeysPt = {
	...i18nResourceKeysPtShared,
	'alerts': namespaceAlertsPt,
	'causes': namespaceCausesPt,
	'default': namespaceDefaultPt,
	'effects': namespaceEffectsPt,
	'gtfs_validations': namespaceGtfsValidationsPt,
	'gtfs_validations_rules': namespaceGtfsValidationsRulesPt,
	'reference_types': namespaceReferenceTypesPt,
	'ride_analysis': namespaceAnalysisPt,
	'ride_status': namespaceStatusPt,
	'vehicle-enums': namespaceVehicleEnumsPt,
	'vehicles': namespaceVehiclesPt,
} as const;

/**
 * Resource keys for i18n translations in Spanish.
 */
export const i18nResourceKeysEs = {
	...i18nResourceKeysEsShared,
	'alerts': namespaceAlertsEs,
	'causes': namespaceCausesEs,
	'default': namespaceDefaultEs,
	'effects': namespaceEffectsEs,
	'gtfs_validations': namespaceGtfsValidationsEs,
	'gtfs_validations_rules': namespaceGtfsValidationsRulesEs,
	'reference_types': namespaceReferenceTypesEs,
	'ride_analysis': namespaceAnalysisEs,
	'ride_status': namespaceStatusEs,
	'vehicle-enums': namespaceVehicleEnumsEs,
	'vehicles': namespaceVehiclesEs,
} as const;

/**
 * Resource keys for i18n translations in English.
 */
export const i18nResourceKeysEn = {
	...i18nResourceKeysEnShared,
	'alerts': namespaceAlertsEn,
	'causes': namespaceCausesEn,
	'default': namespaceDefaultEn,
	'effects': namespaceEffectsEn,
	'gtfs_validations': namespaceGtfsValidationsEn,
	'gtfs_validations_rules': namespaceGtfsValidationsRulesEn,
	'reference_types': namespaceReferenceTypesEn,
	'ride_analysis': namespaceAnalysisEn,
	'ride_status': namespaceStatusEn,
	'vehicle-enums': namespaceVehicleEnumsEn,
	'vehicles': namespaceVehiclesEn,
} as const;
