/* * */

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { Link, Section, Text } from 'react-email';

import { emailTranslations } from '../../i18n.js';
import styles from './styles.js';

/* * */

export function Disclaimer({ i18n }: { i18n?: unknown }) {
	return (
		<Section style={styles.section}>
			<Text style={styles.text}>
				{emailTranslations(i18n).disclaimer}
				{' '}
				<Link href={PAGE_REGISTRY.root.BASE} style={styles.link}>{PAGE_REGISTRY.root.BASE}</Link>
			</Text>
		</Section>
	);
};
