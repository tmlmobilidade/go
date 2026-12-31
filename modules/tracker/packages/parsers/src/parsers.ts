/* * */

import { type RawVehicleEvent, type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';

import { parseRawVehicleEventEsCrtmAisaV1 } from './es/crtm/aisa/v1.js';
import { parseRawVehicleEventEsCrtmLaVelozV1 } from './es/crtm/la-veloz/v1.js';
import { parseRawVehicleEventPtCimatFlaviamobilV1 } from './pt/cimat/flaviamobil/v1.js';
import { parseRawVehicleEventPtCimbalV1 } from './pt/cimbal/v1.js';
import { parseRawVehicleEventPtCimraCiraBuswayV1 } from './pt/cimra/cira/busway/v1.js';
import { parseRawVehicleEventPtCimrcSitV1 } from './pt/cimrc/sit/v1.js';
import { parseRawVehicleEventPtCimtsV1 } from './pt/cimts/v1.js';
import { parseRawVehicleEventPtImtSigaCamV1 } from './pt/imt/siga/cam/v1.js';
import { parseRawVehicleEventPtImtSigaHfV1 } from './pt/imt/siga/hf/v1.js';
import { parseRawVehicleEventPtImtSigaRodoesteV1 } from './pt/imt/siga/rodoeste/v1.js';
import { parseRawVehicleEventPtTmlCcflV1 } from './pt/tml/ccfl/v1.js';
import { parseRawVehicleEventPtTmlCmAlsaV1 } from './pt/tml/cm/alsa/v1.js';
import { parseRawVehicleEventPtTmlCmRlV1 } from './pt/tml/cm/rl/v1.js';
import { parseRawVehicleEventPtTmlCmTstV1 } from './pt/tml/cm/tst/v1.js';
import { parseRawVehicleEventPtTmlCmTstV2 } from './pt/tml/cm/tst/v2.js';
import { parseRawVehicleEventPtTmlCmVaV1 } from './pt/tml/cm/va/v1.js';
import { parseRawVehicleEventPtTmlCpV1 } from './pt/tml/cp/v1.js';
import { parseRawVehicleEventPtTmlFertagusV1 } from './pt/tml/fertagus/v1.js';
import { parseRawVehicleEventPtTmlMlV1 } from './pt/tml/ml/v1.js';
import { parseRawVehicleEventPtTmlMobiV1 } from './pt/tml/mobi/v1.js';
import { parseRawVehicleEventPtTmlTcbV1 } from './pt/tml/tcb/v1.js';
import { parseRawVehicleEventPtTmlTtslV1 } from './pt/tml/ttsl/v1.js';
import { parseRawVehicleEventPtTmpUnirUt1V1 } from './pt/tmp/unir/ut1/v1.js';
import { parseRawVehicleEventPtTmpUnirUt2V1 } from './pt/tmp/unir/ut2/v1.js';
import { parseRawVehicleEventPtTmpUnirUt3V1 } from './pt/tmp/unir/ut3/v1.js';
import { parseRawVehicleEventPtTmpUnirUt4V1 } from './pt/tmp/unir/ut4/v1.js';
import { parseRawVehicleEventPtTmpUnirUt5V1 } from './pt/tmp/unir/ut5/v1.js';
import { parseRawVehicleEventPtTmpUnirUt6V1 } from './pt/tmp/unir/ut6/v1.js';

/* * */

type ParserMapType = {
	[Version in RawVehicleEvent['version']]: (vehicleEvent: Extract<RawVehicleEvent, { version: Version }>) => Promise<null | SimplifiedVehicleEvent>;
};

export const PARSER_MAP: ParserMapType = {
	'es-crtm-aisa-v1': parseRawVehicleEventEsCrtmAisaV1,
	'es-crtm-la-veloz-v1': parseRawVehicleEventEsCrtmLaVelozV1,
	'pt-cimat-flaviamobil-v1': parseRawVehicleEventPtCimatFlaviamobilV1,
	'pt-cimbal-v1': parseRawVehicleEventPtCimbalV1,
	'pt-cimra-cira-busway-v1': parseRawVehicleEventPtCimraCiraBuswayV1,
	'pt-cimrc-sit-v1': parseRawVehicleEventPtCimrcSitV1,
	'pt-cimts-v1': parseRawVehicleEventPtCimtsV1,
	'pt-imt-siga-cam-v1': parseRawVehicleEventPtImtSigaCamV1,
	'pt-imt-siga-hf-v1': parseRawVehicleEventPtImtSigaHfV1,
	'pt-imt-siga-rodoeste-v1': parseRawVehicleEventPtImtSigaRodoesteV1,
	'pt-tml-ccfl-v1': parseRawVehicleEventPtTmlCcflV1,
	'pt-tml-cm-alsa-v1': parseRawVehicleEventPtTmlCmAlsaV1,
	'pt-tml-cm-rl-v1': parseRawVehicleEventPtTmlCmRlV1,
	'pt-tml-cm-tst-v1': parseRawVehicleEventPtTmlCmTstV1,
	'pt-tml-cm-tst-v2': parseRawVehicleEventPtTmlCmTstV2,
	'pt-tml-cm-va-v1': parseRawVehicleEventPtTmlCmVaV1,
	'pt-tml-cp-v1': parseRawVehicleEventPtTmlCpV1,
	'pt-tml-fertagus-v1': parseRawVehicleEventPtTmlFertagusV1,
	'pt-tml-ml-v1': parseRawVehicleEventPtTmlMlV1,
	'pt-tml-mobi-v1': parseRawVehicleEventPtTmlMobiV1,
	'pt-tml-tcb-v1': parseRawVehicleEventPtTmlTcbV1,
	'pt-tml-ttsl-v1': parseRawVehicleEventPtTmlTtslV1,
	'pt-tmp-unir-ut1-v1': parseRawVehicleEventPtTmpUnirUt1V1,
	'pt-tmp-unir-ut2-v1': parseRawVehicleEventPtTmpUnirUt2V1,
	'pt-tmp-unir-ut3-v1': parseRawVehicleEventPtTmpUnirUt3V1,
	'pt-tmp-unir-ut4-v1': parseRawVehicleEventPtTmpUnirUt4V1,
	'pt-tmp-unir-ut5-v1': parseRawVehicleEventPtTmpUnirUt5V1,
	'pt-tmp-unir-ut6-v1': parseRawVehicleEventPtTmpUnirUt6V1,
};

/**
 * Dispatch an event to the parser for its version.
 */
export async function parseRawVehicleEvent<Version extends RawVehicleEvent['version']>(vehicleEvent: Extract<RawVehicleEvent, { version: Version }>): Promise<null | SimplifiedVehicleEvent> {
	const parser = PARSER_MAP[vehicleEvent.version];
	if (!parser) throw new Error(`No parser found for version ${vehicleEvent.version}. Skipping document with _id "${vehicleEvent._id}"...`);
	return await parser(vehicleEvent);
}
