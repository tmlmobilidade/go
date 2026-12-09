/* * */

import { FastifyService, sendErrorApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';

import { changePasswordHandler } from './handlers/change-password.js';
import { loginHandler } from './handlers/login.js';
import { logoutHandler } from './handlers/logout.js';
import { sendPasswordResetEmailHandler } from './handlers/send-password-reset-email.js';

/* * */

const NAMESPACE = '/auth';

/* * */

const server = FastifyService.getInstance().server;

server.register(
	(instance, opts, next) => {
		//

		instance.addHook('onRequest', async (request, reply) => {
			// Skip trusted origin check if request method is GET, HEAD, or OPTIONS
			if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return;
			// Retrieve the core module frontend URL
			const coreFrontendUrl = getModuleConfig('core', 'frontend_url');
			if (!coreFrontendUrl) {
				return sendErrorApiResponse(reply, {
					error: 'Core module frontend URL is not configured',
					status_code: '500',
				});
			}
			// Check if request origin matches the trusted origin
			const trustedOrigin = new URL(coreFrontendUrl).origin;
			if (request.headers.origin !== trustedOrigin) {
				return sendErrorApiResponse(reply, {
					error: 'Untrusted request origin',
					status_code: '403',
				});
			}
		});

		instance.post('/login', loginHandler);

		instance.post('/logout', logoutHandler);

		instance.post('/send-password-reset-email', sendPasswordResetEmailHandler);

		instance.post('/change-password', changePasswordHandler);

		next();
	},
	{ prefix: NAMESPACE },
);
