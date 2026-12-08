/* * */

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';

import styles from './styles.module.css';

/* * */

export function LandingHeaderLogo() {
	return (
		<a className={styles.logo} href={PAGE_REGISTRY.core.BASE}>
			<p className={styles.text}>GO</p>
			<div className={styles.liveIcon}>
				<div className={styles.ripple} />
				<div className={styles.dot} />
			</div>
		</a>
	);
}
