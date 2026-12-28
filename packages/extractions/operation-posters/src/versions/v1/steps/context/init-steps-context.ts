/* * */

import { initOperationPostersV1Step1Context } from './init-step-1-context.js';
import { initOperationPostersV1Step2Context } from './init-step-2-context.js';
import { initOperationPostersV1Step3Context } from './init-step-3-context.js';
import { type OperationPostersV1Context } from './type.js';

/**
 * Initializes the context for the GTFS export process.
 * @returns The initialized context for the GTFS export process.
 */
export function initOperationPostersV1StepsContext(): OperationPostersV1Context {
	//

	//
	// Initiate each individual step context for the extraction process.

	const step1Context = initOperationPostersV1Step1Context();
	const step2Context = initOperationPostersV1Step2Context();
	const step3Context = initOperationPostersV1Step3Context();

	//
	// Return the initialized context.

	return {
		step_1: step1Context,
		step_2: step2Context,
		step_3: step3Context,
	};
}
