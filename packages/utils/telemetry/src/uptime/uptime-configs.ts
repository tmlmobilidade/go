/* * */

import { type EnvironmentValue, getEnvironmentValue, type NormalizedEnvironment } from '@tmlmobilidade/go-consts-environment';

/* * */

export type UptimeConfigGroup = {
	push_url: string
};

function forApp(pushUrl: string): Record<NormalizedEnvironment, UptimeConfigGroup> {
	return {
		dev: { push_url: '' },
		prd: { push_url: pushUrl },
		stg: { push_url: pushUrl },
	};
}

/* * */

export const UPTIME_CONFIGS = {

	apex: {},

	tracker: {

		// RAWDB-STREAM
		'es-crtm-aisa-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/COh8VbaUPk4J29sN1WDmfWj5QFPdjkMw'),
		'es-crtm-la-veloz-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/a3vlv1JuAbubcn7UoQS0OMPKxQvN6iK4'),
		'pt-cimat-flaviamobil-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/d14D5GO8ysutNeqrCSzpIm2AxfxewVgb'),
		'pt-cimra-cira-busway-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/QGB2Nl5b2ohvl4gzNB5sqWFYxpomDoRf'),
		'pt-cimrc-sit-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/j4oiOaWwJFqiySVRNyhsv859DGx2BMWW'),
		'pt-cimts-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/J1vFTByLxYolPKD64OGgvHR6QHlqm7Y5'),
		'pt-tml-ccfl-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/U4eaNZnnw4vxmmUnY3MCPS7JBvx5NPjT'),
		'pt-tml-cm-alsa-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/QBD5iw7kagv1zzlqIGxGmUlLWLY2OKZl'),
		'pt-tml-cm-rl-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/xah8BtqjScDD0S7RtX0He6zuCA1pVeEy'),
		'pt-tml-cm-tst-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/bH1AMd5MkpMQXcuGHK6wrYSrq8Qcxujb'),
		'pt-tml-cm-va-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/7fT65uT6Dpqh9Pt6Bfz7SMaz1oVj3F6K'),
		'pt-tml-cp-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/vFSCP06Pbzgm54vN0qh7axKTH9lQLYc3'),
		'pt-tml-fertagus-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/v1Ez6JHGfPQUU2UpVJyedKcBBMpRgBU2'),
		'pt-tml-ml-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/HzDEu3tomNrSbeb4xteZ2MbSXtXLclTv'),
		'pt-tml-mobi-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/tyGMvGZrnGRJ3GzG25FP4daPcpzQMbaf'),
		'pt-tml-tcb-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/0cHrBFAmog9ONMRX9atBnijiKXAOtdQU'),
		'pt-tml-ttsl-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/3Tm8iByaH337mq7XwQje2VEUkzLpH2P6'),
		'pt-tmp-unir-ut1-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/EznIZFx42gGFZtsWrFsbdXmZ6a3qMkMb'),
		'pt-tmp-unir-ut2-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/ppJcH2OdB4wiglqPKlxETeuWG4APEXYd'),
		'pt-tmp-unir-ut3-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/F01wK7K4zleHqfVHT2wBLeKJdoB9iv1Y'),
		'pt-tmp-unir-ut4-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/gvAbI8WGkmzYBfVMbRSLTmoD1ius5c2l'),
		'pt-tmp-unir-ut5-rawdb-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/Hqhv8uhUQYbCDY40JDfFFai2MxXoQfjq'),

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

	},

} as const satisfies Record<string, Record<string, Record<NormalizedEnvironment, UptimeConfigGroup>>>;

export type UptimeModule = keyof typeof UPTIME_CONFIGS;
export type UptimeApp<Mod extends UptimeModule = UptimeModule> = keyof typeof UPTIME_CONFIGS[Mod];

/**
 * Retrieves a property from the Uptime Kuma config for a module app and environment.
 * @param module GO module id (e.g. `tracker`).
 * @param app App id (folder name), e.g. `pt-tml-cm-alsa-rawdb-stream`.
 * @param property Config property to read (e.g. `push_url`).
 * @param environment Optional environment override; defaults to current ENVIRONMENT.
 */
export function getUptimeConfig<
	Mod extends UptimeModule,
	App extends UptimeApp<Mod>,
	Prop extends keyof UptimeConfigGroup,
>(
	module: Mod,
	app: App,
	property: Prop,
	environment?: EnvironmentValue | NormalizedEnvironment,
): UptimeConfigGroup[Prop] {
	const moduleObject = UPTIME_CONFIGS[module];
	if (!moduleObject) {
		throw new Error(`[@telemetry/uptime] Uptime config for module "${String(module)}" not found. Available modules: ${Object.keys(UPTIME_CONFIGS).join(', ')}`);
	}

	const appObject = moduleObject[app as keyof typeof moduleObject] as Record<NormalizedEnvironment, UptimeConfigGroup> | undefined;
	if (!appObject) {
		throw new Error(`[@telemetry/uptime] Uptime config for "${String(module)}/${String(app)}" not found. Available apps: ${Object.keys(moduleObject).join(', ')}`);
	}

	const currentEnvironment = environment || getEnvironmentValue();
	const configGroupForEnvironment = appObject[currentEnvironment as NormalizedEnvironment] || appObject.stg;
	const propertyValue = configGroupForEnvironment[property];

	if (propertyValue === undefined) {
		throw new Error(`[@telemetry/uptime] Property "${String(property)}" for "${String(module)}/${String(app)}" in environment "${currentEnvironment}" not found. Available properties: ${Object.keys(configGroupForEnvironment).join(', ')}`);
	}

	return propertyValue;
}
