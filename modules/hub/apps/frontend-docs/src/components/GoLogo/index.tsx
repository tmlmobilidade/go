/* * */

import { PAGE_ROUTES } from '@tmlmobilidade/consts';

import styles from './styles.module.css';

/* * */

export function GoLogo() {
	return (
		<a className={styles.container} href={PAGE_ROUTES.root.BASE}>
			<p className={styles.text}>GO</p>
			<div className={styles.liveIcon}>
				<div className={styles.ripple} />
				<div className={styles.dot} />
			</div>
		</a>
	);
}
