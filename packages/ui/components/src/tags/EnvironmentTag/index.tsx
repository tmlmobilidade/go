/* * */

import { getEnvironmentValue } from '@tmlmobilidade/go-consts-environment';

import { Tag } from '../Tag';

/* * */

export function EnvironmentTag() {
	//

	//
	// A. Setup variables

	const environmentValue = getEnvironmentValue();

	//
	// B. Render components

	if (environmentValue === 'prd') {
		return <Tag label="prd" variant="primary" filled />;
	}

	if (environmentValue === 'dev') {
		return <Tag label="dev" variant="success" filled />;
	}

	return <Tag label={environmentValue} variant="warning" />;

	//
}
