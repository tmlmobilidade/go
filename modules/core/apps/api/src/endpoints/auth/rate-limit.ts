/* * */

import { type FastifyReply } from '@tmlmobilidade/go-clients-fastify';
import { cacheDb, type CacheDbKey } from '@tmlmobilidade/go-interfaces-cachedb';
import { createHash } from 'node:crypto';

/* * */

export type AuthRateLimitOperation = 'login' | 'recovery' | 'reset';

export interface AuthRateLimitError {
	error: string
	status_code: '429' | '503'
}

export interface AuthRateLimitDependencies {
	incrementRateLimit: (key: CacheDbKey, ttl: number) => Promise<number>
}

const rateLimitConfiguration: Record<AuthRateLimitOperation, { ipLimit: number, subjectLimit: number, windowSeconds: number }> = {
	login: { ipLimit: 100, subjectLimit: 10, windowSeconds: 15 * 60 },
	recovery: { ipLimit: 20, subjectLimit: 3, windowSeconds: 15 * 60 },
	reset: { ipLimit: 30, subjectLimit: 5, windowSeconds: 15 * 60 },
};

const authRateLimitDependencies: AuthRateLimitDependencies = {
	incrementRateLimit: (key, ttl) => cacheDb.incrementWithExpiry(key, ttl),
};

/* * */

export function hashRateLimitIdentifier(value: string): string {
	return createHash('sha256').update(value).digest('hex');
}

export function normalizeEmail(email: string): string {
	return email.trim().toLowerCase();
}

/**
 * Applies shared Redis counters to an authentication operation.
 */
export async function enforceAuthRateLimit(
	operation: AuthRateLimitOperation,
	ipAddress: string,
	subject: string,
	reply: FastifyReply<unknown>,
	dependencies = authRateLimitDependencies,
): Promise<AuthRateLimitError | null> {
	//

	const configuration = rateLimitConfiguration[operation];

	try {
		const ipCount = await dependencies.incrementRateLimit(
			`auth:v1:${operation}:ip:${hashRateLimitIdentifier(ipAddress)}`,
			configuration.windowSeconds,
		);

		const subjectCount = await dependencies.incrementRateLimit(
			`auth:v1:${operation}:subject:${hashRateLimitIdentifier(subject)}`,
			configuration.windowSeconds,
		);

		if (ipCount > configuration.ipLimit || subjectCount > configuration.subjectLimit) {
			reply.header('retry-after', configuration.windowSeconds.toString());
			return { error: 'Too many authentication attempts. Please try again later.', status_code: '429' };
		}

		return null;
	} catch {
		return { error: 'Authentication is temporarily unavailable.', status_code: '503' };
	}
}
