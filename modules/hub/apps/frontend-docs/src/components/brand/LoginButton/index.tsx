/* * */

import { goUrl } from '@/lib/layout.shared';
import { cookies } from 'next/headers';

import styles from './styles.module.css';

/* * */

export async function LoginButton() {
	const cookieStore = await cookies();
	const hasSessionToken = Boolean(cookieStore.get('session_token'));
	const label = hasSessionToken ? 'Entrar' : 'Login';

	return (
		<a
			className={styles.container}
			href={goUrl}
			rel="noopener noreferrer"
		>
			{label}
		</a>
	);
}
