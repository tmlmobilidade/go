/**
 * Uptime Kuma Push URLs by module and app folder name.
 * Telemetry only sends from `prd`; empty / missing entries no-op.
 */

export const UPTIME_REGISTRY = Object.freeze({

	apex: {
		'pcgi-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/5sc6hQrKBYBLABRrWDppa8Nk1TXhgTxq',
		'pcgi-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/wZtXY56qiY8LUHOIGc9Zd9lZD7EH1zPk',
		'raw-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/YJsqnmVjOtx0gu0eCEeobSzF8LZ5OxxK',
		'raw-sync-banking-taps': 'https://uptime.go.tmlmobilidade.pt/api/push/4duuykDmOaiZ4njvvHGuDo4ZTkI4MM8E',
		'raw-sync-inspection-decisions': 'https://uptime.go.tmlmobilidade.pt/api/push/eFUBxsn65bTW4ObWMuPwKLNfGycMMqUf',
		'raw-sync-inspections': 'https://uptime.go.tmlmobilidade.pt/api/push/vXeJWN4iMUpCj2ulGYZngEQID4O4Zya4',
		'raw-sync-locations': 'https://uptime.go.tmlmobilidade.pt/api/push/3SFaDm47YNMe8BjG1Qf0t1RNon5sj6ke',
		'raw-sync-refunds': 'https://uptime.go.tmlmobilidade.pt/api/push/P6fjOyICJ5jIDMTtazVWxrQi1HrAJH3o',
		'raw-sync-sales': 'https://uptime.go.tmlmobilidade.pt/api/push/CeGwAUaCTGsgnMOq0hwAowNAKS8EWb3i',
		'raw-sync-validations': 'https://uptime.go.tmlmobilidade.pt/api/push/cS460nypPBFD4TTyXWcTkVRLrXaVCDeK',
	},

	tracker: {
		'es-crtm-aisa-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/COh8VbaUPk4J29sN1WDmfWj5QFPdjkMw',
		'es-crtm-aisa-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/3UF8dbpdMBFeoXPYEcqq0poJt0PIml7l',
		'es-crtm-la-veloz-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/a3vlv1JuAbubcn7UoQS0OMPKxQvN6iK4',
		'es-crtm-la-veloz-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/o9hAr0DX2Vq50N0JEmgwvTiut6vH2PdN',
		'pt-cimat-flaviamobil-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/d14D5GO8ysutNeqrCSzpIm2AxfxewVgb',
		'pt-cimat-flaviamobil-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/VtB6yI19hqPUNzImX8DM0GY1HpNaNCR9',
		'pt-cimbal-aba-rawdb-stream': '',
		'pt-cimbal-aba-rawdb-sync': '',
		'pt-cimra-cira-busway-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/QGB2Nl5b2ohvl4gzNB5sqWFYxpomDoRf',
		'pt-cimra-cira-busway-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/bXedKfNTVH44LyfdWcyTQStoYttiQypv',
		'pt-cimrc-sit-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/j4oiOaWwJFqiySVRNyhsv859DGx2BMWW',
		'pt-cimrc-sit-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/bGSGBpqa5GMXiZfjTixDwwhVxYc0qweP',
		'pt-cimts-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/J1vFTByLxYolPKD64OGgvHR6QHlqm7Y5',
		'pt-cimts-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/cEeSGv7q6lheJwQajUMcEquU82WgU3aS',
		'pt-tml-ccfl-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/U4eaNZnnw4vxmmUnY3MCPS7JBvx5NPjT',
		'pt-tml-ccfl-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/ghSqszwlvnWoM5yaG6QqI0OKaGqVylJh',
		'pt-tml-cm-alsa-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/QBD5iw7kagv1zzlqIGxGmUlLWLY2OKZl',
		'pt-tml-cm-alsa-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/5dH0qN4TNpCbVhCBUHf8g4IAc3aryf3I',
		'pt-tml-cm-rl-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/xah8BtqjScDD0S7RtX0He6zuCA1pVeEy',
		'pt-tml-cm-rl-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/rApcbohhmAdfqSZja865sLM0UYULDGwE',
		'pt-tml-cm-tst-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/bH1AMd5MkpMQXcuGHK6wrYSrq8Qcxujb',
		'pt-tml-cm-tst-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/4MkBhCmAO22U5dDBQPQSMn0sIncCD7Ir',
		'pt-tml-cm-va-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/7fT65uT6Dpqh9Pt6Bfz7SMaz1oVj3F6K',
		'pt-tml-cm-va-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/2egt9uY0UxIj7ZC9YHfmKPnYiqARD8KR',
		'pt-tml-cp-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/vFSCP06Pbzgm54vN0qh7axKTH9lQLYc3',
		'pt-tml-cp-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/GTqcnWCMEaS7XPPK8Z8Fzui9uFaalS44',
		'pt-tml-fertagus-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/v1Ez6JHGfPQUU2UpVJyedKcBBMpRgBU2',
		'pt-tml-fertagus-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/2tAS0utdSZIkirlS64KWPiCGlPaZK1QI',
		'pt-tml-ml-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/HzDEu3tomNrSbeb4xteZ2MbSXtXLclTv',
		'pt-tml-ml-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/BVFsaUoUNJEG8udcetWCiSKx8zdDsoOF',
		'pt-tml-mobi-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/tyGMvGZrnGRJ3GzG25FP4daPcpzQMbaf',
		'pt-tml-mobi-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/iuEFx578dLtBolxqE4klZipzHYpSTK1X',
		'pt-tml-tcb-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/0cHrBFAmog9ONMRX9atBnijiKXAOtdQU',
		'pt-tml-tcb-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/M3Wa0CVOHWDb5A4rcvQdhBGNbFAllZ9o',
		'pt-tml-ttsl-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/3Tm8iByaH337mq7XwQje2VEUkzLpH2P6',
		'pt-tml-ttsl-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/zWCFYnbecUJxAtU2xgk9rUJ2TrYwEGB0',
		'pt-tmp-unir-ut1-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/EznIZFx42gGFZtsWrFsbdXmZ6a3qMkMb',
		'pt-tmp-unir-ut1-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/JN2VDF07RcInSikGEnbmpzYboaXc3lLa',
		'pt-tmp-unir-ut2-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/ppJcH2OdB4wiglqPKlxETeuWG4APEXYd',
		'pt-tmp-unir-ut2-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/35ECL8Lck85PmoQq5Y5f0dBGtaSGNzuB',
		'pt-tmp-unir-ut3-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/F01wK7K4zleHqfVHT2wBLeKJdoB9iv1Y',
		'pt-tmp-unir-ut3-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/H68GfYPhWw2Gvkd3C9JNkQQGONSuTiuN',
		'pt-tmp-unir-ut4-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/gvAbI8WGkmzYBfVMbRSLTmoD1ius5c2l',
		'pt-tmp-unir-ut4-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/hOjBv9hzyx0cMFcwckK21j7ZVBz92JSl',
		'pt-tmp-unir-ut5-rawdb-stream': 'https://uptime.go.tmlmobilidade.pt/api/push/Hqhv8uhUQYbCDY40JDfFFai2MxXoQfjq',
		'pt-tmp-unir-ut5-rawdb-sync': 'https://uptime.go.tmlmobilidade.pt/api/push/l3ND56SFNlNC4covECJSXLPSy4SRUuXQ',
	},

} as const);

export type UptimeModule = keyof typeof UPTIME_REGISTRY;
export type UptimeApp<Mod extends UptimeModule = UptimeModule> = keyof typeof UPTIME_REGISTRY[Mod];
