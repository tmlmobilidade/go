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

	apex: {

		// STREAM
		'pcgi-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/5sc6hQrKBYBLABRrWDppa8Nk1TXhgTxq?status=up&msg=OK&ping='),
		'raw-stream': forApp('https://uptime.go.tmlmobilidade.pt/api/push/YJsqnmVjOtx0gu0eCEeobSzF8LZ5OxxK?status=up&msg=OK&ping='),

		// SYNC
		'pcgi-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/wZtXY56qiY8LUHOIGc9Zd9lZD7EH1zPk?status=up&msg=OK&ping='),
		'raw-sync-banking-taps': forApp('https://uptime.go.tmlmobilidade.pt/api/push/4duuykDmOaiZ4njvvHGuDo4ZTkI4MM8E?status=up&msg=OK&ping='),
		'raw-sync-inspection-decisions': forApp('https://uptime.go.tmlmobilidade.pt/api/push/eFUBxsn65bTW4ObWMuPwKLNfGycMMqUf?status=up&msg=OK&ping='),
		'raw-sync-inspections': forApp('https://uptime.go.tmlmobilidade.pt/api/push/vXeJWN4iMUpCj2ulGYZngEQID4O4Zya4?status=up&msg=OK&ping='),
		'raw-sync-locations': forApp('https://uptime.go.tmlmobilidade.pt/api/push/3SFaDm47YNMe8BjG1Qf0t1RNon5sj6ke?status=up&msg=OK&ping='),
		'raw-sync-refunds': forApp('https://uptime.go.tmlmobilidade.pt/api/push/P6fjOyICJ5jIDMTtazVWxrQi1HrAJH3o?status=up&msg=OK&ping='),
		'raw-sync-sales': forApp('https://uptime.go.tmlmobilidade.pt/api/push/CeGwAUaCTGsgnMOq0hwAowNAKS8EWb3i?status=up&msg=OK&ping='),
		'raw-sync-validations': forApp('https://uptime.go.tmlmobilidade.pt/api/push/cS460nypPBFD4TTyXWcTkVRLrXaVCDeK?status=up&msg=OK&ping='),

	},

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
		'es-crtm-aisa-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/3UF8dbpdMBFeoXPYEcqq0poJt0PIml7l?status=up&msg=OK&ping='),
		'es-crtm-la-veloz-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/o9hAr0DX2Vq50N0JEmgwvTiut6vH2PdN?status=up&msg=OK&ping='),
		'pt-cimat-flaviamobil-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/VtB6yI19hqPUNzImX8DM0GY1HpNaNCR9?status=up&msg=OK&ping='),
		'pt-cimra-cira-busway-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/bXedKfNTVH44LyfdWcyTQStoYttiQypv?status=up&msg=OK&ping='),
		'pt-cimrc-sit-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/bGSGBpqa5GMXiZfjTixDwwhVxYc0qweP?status=up&msg=OK&ping='),
		'pt-cimts-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/cEeSGv7q6lheJwQajUMcEquU82WgU3aS?status=up&msg=OK&ping='),
		'pt-tml-ccfl-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/ghSqszwlvnWoM5yaG6QqI0OKaGqVylJh?status=up&msg=OK&ping='),
		'pt-tml-cm-alsa-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/5dH0qN4TNpCbVhCBUHf8g4IAc3aryf3I?status=up&msg=OK&ping='),
		'pt-tml-cm-rl-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/rApcbohhmAdfqSZja865sLM0UYULDGwE?status=up&msg=OK&ping='),
		'pt-tml-cm-tst-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/4MkBhCmAO22U5dDBQPQSMn0sIncCD7Ir?status=up&msg=OK&ping='),
		'pt-tml-cm-va-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/2egt9uY0UxIj7ZC9YHfmKPnYiqARD8KR?status=up&msg=OK&ping='),
		'pt-tml-cp-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/GTqcnWCMEaS7XPPK8Z8Fzui9uFaalS44?status=up&msg=OK&ping='),
		'pt-tml-fertagus-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/2tAS0utdSZIkirlS64KWPiCGlPaZK1QI?status=up&msg=OK&ping='),
		'pt-tml-ml-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/BVFsaUoUNJEG8udcetWCiSKx8zdDsoOF?status=up&msg=OK&ping='),
		'pt-tml-mobi-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/iuEFx578dLtBolxqE4klZipzHYpSTK1X?status=up&msg=OK&ping='),
		'pt-tml-tcb-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/M3Wa0CVOHWDb5A4rcvQdhBGNbFAllZ9o?status=up&msg=OK&ping='),
		'pt-tml-ttsl-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/zWCFYnbecUJxAtU2xgk9rUJ2TrYwEGB0?status=up&msg=OK&ping='),
		'pt-tmp-unir-ut1-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/JN2VDF07RcInSikGEnbmpzYboaXc3lLa?status=up&msg=OK&ping='),
		'pt-tmp-unir-ut2-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/35ECL8Lck85PmoQq5Y5f0dBGtaSGNzuB?status=up&msg=OK&ping='),
		'pt-tmp-unir-ut3-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/H68GfYPhWw2Gvkd3C9JNkQQGONSuTiuN?status=up&msg=OK&ping='),
		'pt-tmp-unir-ut4-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/hOjBv9hzyx0cMFcwckK21j7ZVBz92JSl?status=up&msg=OK&ping='),
		'pt-tmp-unir-ut5-rawdb-sync': forApp('https://uptime.go.tmlmobilidade.pt/api/push/l3ND56SFNlNC4covECJSXLPSy4SRUuXQ?status=up&msg=OK&ping='),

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
	// Only dedicated `prd`. Local `dev` and PR previews (`pr-123`, …) stay off —
	if (currentEnvironment !== 'prd') {
		return '' as UptimeConfigGroup[Prop];
	}

	const configGroupForEnvironment = appObject[currentEnvironment];
	const propertyValue = configGroupForEnvironment[property];

	if (propertyValue === undefined) {
		throw new Error(`[@telemetry/uptime] Property "${String(property)}" for "${String(module)}/${String(app)}" in environment "${currentEnvironment}" not found. Available properties: ${Object.keys(configGroupForEnvironment).join(', ')}`);
	}

	return propertyValue;
}
