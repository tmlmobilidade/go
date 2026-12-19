/* * */

/**
 * Type representing the structure of the Uptime Monitor Push registry.
 */
export type UptimeMonitorPushRegistry = Record<string, Record<string, null | string>>;

/**
 * Uptime Kuma Push URLs by module and app folder name.
 * Each module contains apps identified by their folder names, mapping to their respective Uptime Kuma Push URLs.
 * This registry is used by the telemetry system to send heartbeat signals to the appropriate Uptime Kuma monitors.
 * It is a manual registry that must be kept up-to-date.
 */
export const UptimeMonitorPushRegistryValues = Object.freeze({

	apex: {
		'pcgi-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/F8utubFBuu8OAKVhGv707VCHcMUgW0Dm',
		'pcgi-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/D13APau3LO2DRdvcAK9I7y8i9hVWP0T8',
		'raw-stream-banking-taps': 'https://uptime.go.tmlmobilidade.pt/api/push/n74H9Ee5oMsJdaZt0IpKyI9KZdRICqbd',
		'raw-stream-inspection-decisions': 'https://uptime.go.tmlmobilidade.pt/api/push/fVKjtq0ORx16gIabsGJrlKMLOPibFkwU',
		'raw-stream-inspections': 'https://uptime.go.tmlmobilidade.pt/api/push/czFD5Hjj1FPdWeGDK771Pc6H7T9eLmvh',
		'raw-stream-locations': 'https://uptime.go.tmlmobilidade.pt/api/push/7oj3dIzc6VhrK0ny5kA7td8WjzQLQHin',
		'raw-stream-refunds': 'https://uptime.go.tmlmobilidade.pt/api/push/96gaEHUhf6RHzcAXUEF8M7HANtKwveDH',
		'raw-stream-sales': 'https://uptime.go.tmlmobilidade.pt/api/push/V8UcBmIN82ysRhZdR9WA0WWuTcHyF1V4',
		'raw-stream-validations': 'https://uptime.go.tmlmobilidade.pt/api/push/icIpMeY611JavSwjKBRIN9Eq2M93BH8F',
		'raw-sync-banking-taps': 'https://uptime.go.tmlmobilidade.pt/api/push/D1pvZTYDz75KBZA38NKyruP4B6oYTCMD',
		'raw-sync-inspection-decisions': 'https://uptime.go.tmlmobilidade.pt/api/push/0AUjdqDBqiSwyTB3lgQz80k2w1bUsOvo',
		'raw-sync-inspections': 'https://uptime.go.tmlmobilidade.pt/api/push/9SM2bkEZtWiyng0Do825xlHxXswTKdYe',
		'raw-sync-locations': 'https://uptime.go.tmlmobilidade.pt/api/push/HlYqLgcXb09UW6TkvxEdkBuz7xiyyUSK',
		'raw-sync-refunds': 'https://uptime.go.tmlmobilidade.pt/api/push/zwtbgA17ukBACDqPNAScN7SK8hEXSdup',
		'raw-sync-sales': 'https://uptime.go.tmlmobilidade.pt/api/push/YVGxvgbEVnqzBWplpTJFRf0cFF1alaxD',
		'raw-sync-validations': 'https://uptime.go.tmlmobilidade.pt/api/push/Ez2z9Hozd5vUErmb0zZ3NrMtDTwHLPMI',
	},

	tracker: {
		'es-crtm-aisa-rawdb-stream': null,
		'es-crtm-aisa-rawdb-sync': null,
		'es-crtm-la-veloz-rawdb-stream': null,
		'es-crtm-la-veloz-rawdb-sync': null,
		'pt-cimat-flaviamobil-rawdb-stream': null,
		'pt-cimat-flaviamobil-rawdb-sync': null,
		'pt-cimbal-aba-rawdb-stream': null,
		'pt-cimbal-aba-rawdb-sync': null,
		'pt-cimra-cira-busway-rawdb-stream': null,
		'pt-cimra-cira-busway-rawdb-sync': null,
		'pt-cimrc-sit-rawdb-stream': null,
		'pt-cimrc-sit-rawdb-sync': null,
		'pt-cimts-rawdb-stream': null,
		'pt-cimts-rawdb-sync': null,
		'pt-imt-siga-cam-rawdb-stream': null,
		'pt-imt-siga-cam-rawdb-sync': null,
		'pt-imt-siga-hf-rawdb-stream': null,
		'pt-imt-siga-hf-rawdb-sync': null,
		'pt-imt-siga-rodoeste-rawdb-stream': null,
		'pt-imt-siga-rodoeste-rawdb-sync': null,
		'pt-imt-siga-ws-stream': null,
		'pt-tml-ccfl-rawdb-stream': null,
		'pt-tml-ccfl-rawdb-sync': null,
		'pt-tml-cm-alsa-rawdb-stream': null,
		'pt-tml-cm-alsa-rawdb-sync': null,
		'pt-tml-cm-rl-rawdb-stream': null,
		'pt-tml-cm-rl-rawdb-sync': null,
		'pt-tml-cm-tst-rawdb-stream': null,
		'pt-tml-cm-tst-rawdb-sync': null,
		'pt-tml-cm-va-rawdb-stream': null,
		'pt-tml-cm-va-rawdb-sync': null,
		'pt-tml-cp-rawdb-stream': null,
		'pt-tml-cp-rawdb-sync': null,
		'pt-tml-fertagus-rawdb-stream': null,
		'pt-tml-fertagus-rawdb-sync': null,
		'pt-tml-ml-rawdb-stream': null,
		'pt-tml-ml-rawdb-sync': null,
		'pt-tml-mobi-rawdb-stream': null,
		'pt-tml-mobi-rawdb-sync': null,
		'pt-tml-tcb-rawdb-stream': null,
		'pt-tml-tcb-rawdb-sync': null,
		'pt-tml-ttsl-rawdb-stream': null,
		'pt-tml-ttsl-rawdb-sync': null,
		'pt-tmp-unir-ut1-rawdb-stream': null,
		'pt-tmp-unir-ut1-rawdb-sync': null,
		'pt-tmp-unir-ut2-rawdb-stream': null,
		'pt-tmp-unir-ut2-rawdb-sync': null,
		'pt-tmp-unir-ut3-rawdb-stream': null,
		'pt-tmp-unir-ut3-rawdb-sync': null,
		'pt-tmp-unir-ut4-rawdb-stream': null,
		'pt-tmp-unir-ut4-rawdb-sync': null,
		'pt-tmp-unir-ut5-rawdb-stream': null,
		'pt-tmp-unir-ut5-rawdb-sync': null,
	},

} as const satisfies UptimeMonitorPushRegistry);
