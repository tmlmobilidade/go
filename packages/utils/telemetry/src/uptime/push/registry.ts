/* * */

import { type NormalizedEnvironment } from '@tmlmobilidade/go-consts-environment';

/**
 * Type representing the structure of the Uptime Monitor Push registry.
 */
export type UptimeMonitorPushRegistry = Record<string, Record<string, Partial<Record<Exclude<NormalizedEnvironment, 'dev'>, null | string>>>>;

/**
 * Uptime Kuma Push URLs by module and app folder name.
 * Each module contains apps identified by their folder names, mapping to their respective Uptime Kuma Push URLs.
 * This registry is used by the telemetry system to send heartbeat signals to the appropriate Uptime Kuma monitors.
 * It is a manual registry that must be kept up-to-date.
 */
export const UptimeMonitorPushRegistryValues = Object.freeze({

	apex: {
		'pcgi-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/5sc6hQrKBYBLABRrWDppa8Nk1TXhgTxq',
			stg: null,
		},
		'pcgi-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/wZtXY56qiY8LUHOIGc9Zd9lZD7EH1zPk',
			stg: null,
		},
		'raw-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/YJsqnmVjOtx0gu0eCEeobSzF8LZ5OxxK',
			stg: null,
		},
		'raw-sync-banking-taps': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/4duuykDmOaiZ4njvvHGuDo4ZTkI4MM8E',
			stg: null,
		},
		'raw-sync-inspection-decisions': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/eFUBxsn65bTW4ObWMuPwKLNfGycMMqUf',
			stg: null,
		},
		'raw-sync-inspections': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/vXeJWN4iMUpCj2ulGYZngEQID4O4Zya4',
			stg: null,
		},
		'raw-sync-locations': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/3SFaDm47YNMe8BjG1Qf0t1RNon5sj6ke',
			stg: null,
		},
		'raw-sync-refunds': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/P6fjOyICJ5jIDMTtazVWxrQi1HrAJH3o',
			stg: null,
		},
		'raw-sync-sales': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/CeGwAUaCTGsgnMOq0hwAowNAKS8EWb3i',
			stg: null,
		},
		'raw-sync-validations': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/cS460nypPBFD4TTyXWcTkVRLrXaVCDeK',
			stg: null,
		},
	},

	tracker: {
		'es-crtm-aisa-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/COh8VbaUPk4J29sN1WDmfWj5QFPdjkMw',
			stg: null,
		},
		'es-crtm-aisa-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/3UF8dbpdMBFeoXPYEcqq0poJt0PIml7l',
			stg: null,
		},
		'es-crtm-la-veloz-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/a3vlv1JuAbubcn7UoQS0OMPKxQvN6iK4',
			stg: null,
		},
		'es-crtm-la-veloz-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/o9hAr0DX2Vq50N0JEmgwvTiut6vH2PdN',
			stg: null,
		},
		'pt-cimat-flaviamobil-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/d14D5GO8ysutNeqrCSzpIm2AxfxewVgb',
			stg: null,
		},
		'pt-cimat-flaviamobil-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/VtB6yI19hqPUNzImX8DM0GY1HpNaNCR9',
			stg: null,
		},
		'pt-cimbal-aba-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/CVooPN59qfgCioqt6IwNw6rpQXZOBcWH',
			stg: null,
		},
		'pt-cimbal-aba-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/ALQ9KZs2DKm1dhS3vCn9gytKOIuXT9Ra',
			stg: null,
		},
		'pt-cimra-cira-busway-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/QGB2Nl5b2ohvl4gzNB5sqWFYxpomDoRf',
			stg: null,
		},
		'pt-cimra-cira-busway-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/bXedKfNTVH44LyfdWcyTQStoYttiQypv',
			stg: null,
		},
		'pt-cimrc-sit-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/j4oiOaWwJFqiySVRNyhsv859DGx2BMWW',
			stg: null,
		},
		'pt-cimrc-sit-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/bGSGBpqa5GMXiZfjTixDwwhVxYc0qweP',
			stg: null,
		},
		'pt-cimts-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/J1vFTByLxYolPKD64OGgvHR6QHlqm7Y5',
			stg: null,
		},
		'pt-cimts-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/cEeSGv7q6lheJwQajUMcEquU82WgU3aS',
			stg: null,
		},
		'pt-imt-siga-cam-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/KbzAdnEoov8AFlGZ9rKvmCZIhyCWzdsv',
			stg: null,
		},
		'pt-imt-siga-cam-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/Z8swB5YucAyInR5IJsIEuKum2cqBxgWh',
			stg: null,
		},
		'pt-imt-siga-hf-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/G3xSXlC45Ap3zoiLRNy3f5WhfmTGHTkU',
			stg: null,
		},
		'pt-imt-siga-hf-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/oT0FrVzO07tyPt7tpwKDKaJQTucRThMO',
			stg: null,
		},
		'pt-imt-siga-rodoeste-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/A40SnO0efA0WRAWKZqpAXLpYYFYt1l0j',
			stg: null,
		},
		'pt-imt-siga-rodoeste-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/VKAdyVsKprJOChaw08QpxPq2vo6PX82a',
			stg: null,
		},
		'pt-imt-siga-ws-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/OkXZDVv4E8tXSYDyQ1ddHrCjGp4gEvuV',
			stg: null,
		},
		'pt-tml-ccfl-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/U4eaNZnnw4vxmmUnY3MCPS7JBvx5NPjT',
			stg: null,
		},
		'pt-tml-ccfl-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/ghSqszwlvnWoM5yaG6QqI0OKaGqVylJh',
			stg: null,
		},
		'pt-tml-cm-alsa-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/QBD5iw7kagv1zzlqIGxGmUlLWLY2OKZl',
			stg: null,
		},
		'pt-tml-cm-alsa-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/5dH0qN4TNpCbVhCBUHf8g4IAc3aryf3I',
			stg: null,
		},
		'pt-tml-cm-rl-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/xah8BtqjScDD0S7RtX0He6zuCA1pVeEy',
			stg: null,
		},
		'pt-tml-cm-rl-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/rApcbohhmAdfqSZja865sLM0UYULDGwE',
			stg: null,
		},
		'pt-tml-cm-tst-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/bH1AMd5MkpMQXcuGHK6wrYSrq8Qcxujb',
			stg: null,
		},
		'pt-tml-cm-tst-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/4MkBhCmAO22U5dDBQPQSMn0sIncCD7Ir',
			stg: null,
		},
		'pt-tml-cm-va-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/7fT65uT6Dpqh9Pt6Bfz7SMaz1oVj3F6K',
			stg: null,
		},
		'pt-tml-cm-va-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/2egt9uY0UxIj7ZC9YHfmKPnYiqARD8KR',
			stg: null,
		},
		'pt-tml-cp-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/vFSCP06Pbzgm54vN0qh7axKTH9lQLYc3',
			stg: null,
		},
		'pt-tml-cp-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/GTqcnWCMEaS7XPPK8Z8Fzui9uFaalS44',
			stg: null,
		},
		'pt-tml-fertagus-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/v1Ez6JHGfPQUU2UpVJyedKcBBMpRgBU2',
			stg: null,
		},
		'pt-tml-fertagus-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/2tAS0utdSZIkirlS64KWPiCGlPaZK1QI',
			stg: null,
		},
		'pt-tml-ml-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/HzDEu3tomNrSbeb4xteZ2MbSXtXLclTv',
			stg: null,
		},
		'pt-tml-ml-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/BVFsaUoUNJEG8udcetWCiSKx8zdDsoOF',
			stg: null,
		},
		'pt-tml-mobi-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/tyGMvGZrnGRJ3GzG25FP4daPcpzQMbaf',
			stg: null,
		},
		'pt-tml-mobi-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/iuEFx578dLtBolxqE4klZipzHYpSTK1X',
			stg: null,
		},
		'pt-tml-tcb-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/0cHrBFAmog9ONMRX9atBnijiKXAOtdQU',
			stg: null,
		},
		'pt-tml-tcb-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/M3Wa0CVOHWDb5A4rcvQdhBGNbFAllZ9o',
			stg: null,
		},
		'pt-tml-ttsl-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/3Tm8iByaH337mq7XwQje2VEUkzLpH2P6',
			stg: null,
		},
		'pt-tml-ttsl-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/zWCFYnbecUJxAtU2xgk9rUJ2TrYwEGB0',
			stg: null,
		},
		'pt-tmp-unir-ut1-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/EznIZFx42gGFZtsWrFsbdXmZ6a3qMkMb',
			stg: null,
		},
		'pt-tmp-unir-ut1-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/JN2VDF07RcInSikGEnbmpzYboaXc3lLa',
			stg: null,
		},
		'pt-tmp-unir-ut2-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/ppJcH2OdB4wiglqPKlxETeuWG4APEXYd',
			stg: null,
		},
		'pt-tmp-unir-ut2-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/35ECL8Lck85PmoQq5Y5f0dBGtaSGNzuB',
			stg: null,
		},
		'pt-tmp-unir-ut3-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/F01wK7K4zleHqfVHT2wBLeKJdoB9iv1Y',
			stg: null,
		},
		'pt-tmp-unir-ut3-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/H68GfYPhWw2Gvkd3C9JNkQQGONSuTiuN',
			stg: null,
		},
		'pt-tmp-unir-ut4-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/gvAbI8WGkmzYBfVMbRSLTmoD1ius5c2l',
			stg: null,
		},
		'pt-tmp-unir-ut4-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/hOjBv9hzyx0cMFcwckK21j7ZVBz92JSl',
			stg: null,
		},
		'pt-tmp-unir-ut5-rawdb-stream': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/Hqhv8uhUQYbCDY40JDfFFai2MxXoQfjq',
			stg: null,
		},
		'pt-tmp-unir-ut5-rawdb-sync': {
			prd: 'https://uptime.go.tmlmobilidade.pt/api/push/l3ND56SFNlNC4covECJSXLPSy4SRUuXQ',
			stg: null,
		},
	},

} as const satisfies UptimeMonitorPushRegistry);
