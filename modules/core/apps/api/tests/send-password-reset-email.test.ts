import assert from 'node:assert/strict';
import { after, mock, test } from 'node:test';

let preference: unknown;
let resolvedPreference: unknown;
let sentEmail: { i18n?: string, to: string } | undefined;

mock.module('@tmlmobilidade/go-consts-registries', { namedExports: { PAGE_REGISTRY: { core: { CHANGE_PASSWORD_LIST: '/change-password' } } } });
mock.module('@tmlmobilidade/go-clients-fastify', { namedExports: {
	sendErrorApiResponse: () => { throw new Error('Unexpected error response'); },
	sendSuccessApiResponse: () => undefined,
} });
mock.module('@tmlmobilidade/go-core-pckg-types', { namedExports: { AuthSendPasswordResetEmailRequestSchema: {
	safeParse: (data: unknown) => ({ data, success: true }),
} } });
mock.module('@tmlmobilidade/go-interfaces-godb', { namedExports: { goDb: { core: {
	users: { findOne: async () => ({ _id: 'user-id', email: 'user@example.com', first_name: 'User', preferences: preference }) },
	verificationTokens: { insertOne: async () => undefined },
} } } });
mock.module('@tmlmobilidade/go-providers-auth', { namedExports: { hashAuthToken: (token: string) => token } });
mock.module('@tmlmobilidade/go-providers-emails', { namedExports: {
	resolveEmailLanguage: (value: unknown) => { resolvedPreference = value; return 'en'; },
	sendResetPasswordEmail: async (options: { i18n?: string, to: string }) => { sentEmail = options; },
} });
mock.module('@tmlmobilidade/go-utils-dates', { namedExports: { Dates: {
	now: () => ({ plus: () => ({ unix_milliseconds: 1 }) }),
} } });
mock.module('@tmlmobilidade/strings', { namedExports: { generateRandomToken: () => 'test-token' } });

after(() => mock.restoreAll());

test('password reset emails use the recipient’s saved locale', async () => {
	const { sendPasswordResetEmailHandler } = await import('../src/endpoints/auth/handlers/send-password-reset-email.js');

	for (const value of ['en', 'es', 'unsupported', undefined]) {
		preference = value === undefined ? null : { ui: { active_locale: value } };
		resolvedPreference = null;
		sentEmail = undefined;

		await sendPasswordResetEmailHandler({ body: { email: 'user@example.com' } } as never, {} as never);

		assert.equal(resolvedPreference, value);
		assert.equal(sentEmail?.i18n, 'en');
		assert.equal(sentEmail?.to, 'user@example.com');
	}
});
