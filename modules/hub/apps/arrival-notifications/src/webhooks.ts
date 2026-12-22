/* * */

import ipaddr from 'ipaddr.js';
import { lookup } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';

/* * */

/**
 * Posts an unsigned notification to a public HTTP or HTTPS endpoint.
 * The first response determines the result, including redirects.
 */
export async function postNotification(callbackUrl: string, body: string): Promise<number> {
	//

	//
	// Public subscriptions must not grant access to the worker's private network

	const url = new URL(callbackUrl);

	if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Invalid callback URL');

	//
	// Allow only the example receiver to use loopback during local development

	const localReceiver = process.env.NODE_ENV === 'development' && url.href === 'http://localhost:52101/notifications';
	const hostname = url.hostname.replace(/^\[|\]$/g, '');
	const { address, family } = localReceiver ? { address: '127.0.0.1', family: 4 } : await lookup(hostname);

	if (!localReceiver && ipaddr.parse(address).range() !== 'unicast') throw new Error('Callback requires a public address');

	//
	// Pin the validated IP address to avoid a second DNS lookup.
	// Keep the original host name for the Host header and TLS verification.

	const request = url.protocol === 'https:' ? httpsRequest : httpRequest;

	return new Promise((resolve, reject) => {
		const req = request(url, {
			agent: false,
			family,
			headers: { 'content-type': 'application/json' },
			lookup: (_host, _options, callback) => callback(null, address, family),
			method: 'POST',
			signal: AbortSignal.timeout(5_000),
		}, (response) => {
			resolve(response.statusCode ?? 0);
			response.destroy();
		});

		req.on('error', reject);
		req.end(body);
	});

	//
}
