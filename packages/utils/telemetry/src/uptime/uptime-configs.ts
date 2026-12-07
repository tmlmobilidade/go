/* * */

import { type Environment, getCurrentEnvironment } from '@tmlmobilidade/go-types-shared';

/* * */

export type UptimeConfigGroup = {
	push_url: string
};

function forApp(pushUrl: string): Record<Environment, UptimeConfigGroup> {
	return {
		dev: { push_url: '' },
		prd: { push_url: pushUrl },
		stg: { push_url: pushUrl },
	};
}

/* * */

export const UPTIME_CONFIGS = {

	// RAWDB-STREAM
	'es-crtm-aisa-rawdb-stream': forApp(''),
	'es-crtm-la-veloz-rawdb-stream': forApp(''),
	'pt-cimat-flaviamobil-rawdb-stream': forApp(''),
	'pt-cimra-cira-busway-rawdb-stream': forApp(''),
	'pt-cimrc-sit-rawdb-stream': forApp(''),
	'pt-cimts-rawdb-stream': forApp(''),
	'pt-tml-ccfl-rawdb-stream': forApp(''),
	'pt-tml-cm-alsa-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/QBD5iw7kagv1zzlqIGxGmUlLWLY2OKZl?status=up&msg=OK&ping='),
	'pt-tml-cm-rl-rawdb-stream': forApp(''),
	'pt-tml-cm-tst-rawdb-stream': forApp(''),
	'pt-tml-cm-va-rawdb-stream': forApp(''),
	'pt-tml-cp-rawdb-stream': forApp(''),
	'pt-tml-fertagus-rawdb-stream': forApp(''),
	'pt-tml-ml-rawdb-stream': forApp(''),
	'pt-tml-mobi-rawdb-stream': forApp(''),
	'pt-tml-tcb-rawdb-stream': forApp(''),
	'pt-tml-ttsl-rawdb-stream': forApp(''),
	'pt-tmp-unir-ut1-rawdb-stream': forApp(''),
	'pt-tmp-unir-ut2-rawdb-stream': forApp(''),
	'pt-tmp-unir-ut3-rawdb-stream': forApp(''),
	'pt-tmp-unir-ut4-rawdb-stream': forApp(''),
	'pt-tmp-unir-ut5-rawdb-stream': forApp(''),

	// RAWDB-SYNC
	'es-crtm-aisa-rawdb-sync': forApp(''),
	'es-crtm-la-veloz-rawdb-sync': forApp(''),
	'pt-cimat-flaviamobil-rawdb-sync': forApp(''),
	'pt-cimra-cira-busway-rawdb-sync': forApp(''),
	'pt-cimrc-sit-rawdb-sync': forApp(''),
	'pt-cimts-rawdb-sync': forApp(''),
	'pt-tml-ccfl-rawdb-sync': forApp(''),
	'pt-tml-cm-alsa-rawdb-sync': forApp(''),
	'pt-tml-cm-rl-rawdb-sync': forApp(''),
	'pt-tml-cm-tst-rawdb-sync': forApp(''),
	'pt-tml-cm-va-rawdb-sync': forApp(''),
	'pt-tml-cp-rawdb-sync': forApp(''),
	'pt-tml-fertagus-rawdb-sync': forApp(''),
	'pt-tml-ml-rawdb-sync': forApp(''),
	'pt-tml-mobi-rawdb-sync': forApp(''),
	'pt-tml-tcb-rawdb-sync': forApp(''),
	'pt-tml-ttsl-rawdb-sync': forApp(''),
	'pt-tmp-unir-ut1-rawdb-sync': forApp(''),
	'pt-tmp-unir-ut2-rawdb-sync': forApp(''),
	'pt-tmp-unir-ut3-rawdb-sync': forApp(''),
	'pt-tmp-unir-ut4-rawdb-sync': forApp(''),
	'pt-tmp-unir-ut5-rawdb-sync': forApp(''),

} as const satisfies Record<string, Record<Environment, UptimeConfigGroup>>;

/**
 * Retrieves a property from the Uptime Kuma config for a tracker app and environment.
 * @param app Tracker app id (folder name), e.g. `pt-tml-cm-alsa-rawdb-stream`.
 * @param property Config property to read (e.g. `push_url`).
 * @param environment Optional environment override; defaults to current ENVIRONMENT.
 */
export function getUptimeConfig<Prop extends keyof UptimeConfigGroup>(
	app: keyof typeof UPTIME_CONFIGS,
	property: Prop,
	environment?: Environment,
): UptimeConfigGroup[Prop] {
	const appObject = UPTIME_CONFIGS[app];
	if (!appObject) {
		throw new Error(`[@telemetry/uptime] Uptime config for "${String(app)}" not found. Available apps: ${Object.keys(UPTIME_CONFIGS).join(', ')}`);
	}

	const currentEnvironment = environment || getCurrentEnvironment();
	const configGroupForEnvironment = appObject[currentEnvironment] || appObject.stg;
	const propertyValue = configGroupForEnvironment[property];

	if (propertyValue === undefined) {
		throw new Error(`[@telemetry/uptime] Property "${String(property)}" for app "${String(app)}" in environment "${currentEnvironment}" not found. Available properties: ${Object.keys(configGroupForEnvironment).join(', ')}`);
	}

	return propertyValue;
}
