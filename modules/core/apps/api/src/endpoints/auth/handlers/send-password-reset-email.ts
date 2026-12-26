/* * */

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type AuthSendPasswordResetEmailRequest, AuthSendPasswordResetEmailRequestSchema } from '@tmlmobilidade/go-core-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { hashAuthToken } from '@tmlmobilidade/go-providers-auth';
import { resolveEmailLanguage, sendResetPasswordEmail } from '@tmlmobilidade/go-providers-emails';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { generateRandomToken } from '@tmlmobilidade/strings';

/**
 * Send an email to the user with a password reset link.
 */
export async function sendPasswordResetEmailHandler(request: FastifyRequest<{ Body: AuthSendPasswordResetEmailRequest }>, reply: FastifyReply<void>) {
	//

	//
	// Validate the request body

	const validatedRequest = AuthSendPasswordResetEmailRequestSchema.safeParse(request.body);

	if (!validatedRequest.success) {
		return sendErrorApiResponse(reply, {
			error: validatedRequest.error.message,
			status_code: '400',
		});
	}

	//
	// Search user by the email provided in the request body

	const foundUser = await goDb.core.users.findOne({ email: { $eq: validatedRequest.data.email } });

	if (!foundUser) {
		return sendErrorApiResponse(reply, {
			error: `User not found with email ${request.body.email}`,
			status_code: '404',
		});
	}

	//
	// Generate a random token for password reset and create a new
	// verification token entry in the database with an expiration time of 1 hour

	const randomToken = generateRandomToken();

	await goDb.core.verificationTokens.insertOne({
		expires_at: Dates.now('utc').plus({ hours: 1 }).unix_milliseconds,
		token: hashAuthToken(randomToken),
		user_id: foundUser._id,
	});

	//
	// Send the password reset email to the user

	await sendResetPasswordEmail({
		data: {
			firstName: foundUser.first_name,
			resetPasswordUrl: `${PAGE_REGISTRY.core.CHANGE_PASSWORD_LIST}?token=${randomToken}&email=${encodeURIComponent(foundUser.email)}`,
		},
		i18n: resolveEmailLanguage(foundUser.preferences?.ui?.active_locale),
		to: request.body.email,
	});

	//
	// Send a success response

	return sendSuccessApiResponse(reply, undefined);
}
