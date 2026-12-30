/* * */

import { type SeenStatus } from '@tmlmobilidade/go-types-shared';
import { Indicator } from '@tmlmobilidade/go-ui-components';

/* * */

interface Props {
	value?: SeenStatus
}

/* * */

export function SeenStatusTag({ value }: Props) {
	//

	if (value === 'unseen') {
		return <Indicator variant="muted" />;
	}

	if (value === 'seen') {
		return <Indicator variant="primary" filled />;
	}

	if (value === 'gone') {
		return <Indicator variant="muted" filled />;
	}

	//
}
