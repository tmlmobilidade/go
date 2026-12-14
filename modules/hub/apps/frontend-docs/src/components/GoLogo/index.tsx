/* * */

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';

import styles from './styles.module.css';

/* * */

export function GoLogo() {
	return (
		<a className={styles.container} href={PAGE_REGISTRY.root.BASE}>
			<p className={styles.text}>GO</p>
			<div className={styles.liveIcon}>
				<div className={styles.ripple} />
				<div className={styles.dot} />
			</div>
		</a>
	);
}
