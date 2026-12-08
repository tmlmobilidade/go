/* * */

import { AuthenticatedRedirect } from '@/components/auth/AuthenticatedRedirect';
import { LoginForm } from '@/components/auth/LoginForm';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { cookies } from 'next/headers';

/* * */

export default async function Page() {
	//

	//
	// A. Setup variables

	const sessionCookies = await cookies();
	const sessionToken = sessionCookies.get('session_token');

	//
	// B. Handle actions

	if (sessionToken.value) {
		try {
			// Check if the user is authenticated by making a request
			// to the /me/user endpoint. This will fail if the user is not authenticated.
			const response = await fetch(API_REGISTRY.core.ME_LIST_ME_USER, {
				cache: 'no-store',
				headers: {
					Cookie: `session_token=${encodeURIComponent(sessionToken.value)}`,
				},
				signal: AbortSignal.timeout(5_000),
			});
			// If the request is successful, the user is authenticated,
			// so we can redirect to the authenticated page.
			if (response.ok) {
				const result = await response.json() as { data?: unknown };
				if (result.data) return <AuthenticatedRedirect />;
			}
		} catch {
			// If the request fails, for any reason, the user is not authenticated,
			// so we can show the login form.
		}
	}

	return <LoginForm />;
}
