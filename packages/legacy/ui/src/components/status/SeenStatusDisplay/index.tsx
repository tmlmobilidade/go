/* * */

/* * */
import { type SeenStatus } from '@tmlmobilidade/go-types-shared';
import { Indicator } from '@tmlmobilidade/go-ui-components';

/* * */

interface SeenStatusDisplayProps {
	status?: null | SeenStatus
	tooltip?: null | string
}

/* * */

export function SeenStatusDisplay({ status, tooltip }: SeenStatusDisplayProps) {
	//

	if (status === 'unseen') {
		return <Indicator tooltip={tooltip} variant="muted" />;
	}

	if (status === 'seen') {
		return <Indicator tooltip={tooltip} variant="primary" filled />;
	}

	if (status === 'gone') {
		return <Indicator tooltip={tooltip} variant="muted" filled />;
	}

	return null;

	//
}
