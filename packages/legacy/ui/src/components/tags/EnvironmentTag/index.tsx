/* * */

import { getCurrentEnvironment } from '@tmlmobilidade/go-types-shared';

import { Tag } from '../Tag';

/* * */

export function EnvironmentTag() {
	//

	//
	// A. Setup variables

	const currentEnvironment = getCurrentEnvironment();

	//
	// B. Render components

	if (currentEnvironment === 'prd') {
		return <Tag label="prd" variant="primary" filled />;
	}

	if (currentEnvironment === 'dev') {
		return <Tag label="dev" variant="success" filled />;
	}

	return <Tag label={currentEnvironment} variant="warning" />;

	//
}
