/* * */

/**
 * Timeouts for the ZPHERES API.
 * */
export const GENERATE_TIMEOUT_MS = 5 * 60_000; // 5 minutes

/**
 * Timeout for the token request.
 * */
export const TOKEN_TIMEOUT_MS = 30_000; // 30 seconds

/**
 * Timeout for the status request.
 * */
export const STATUS_TIMEOUT_MS = 30_000; // 30 seconds

/**
 * A PDF status configuration.
 * */
export interface PDFStatus {
	[key: string]: unknown
	downloadLink?: string
	status: string
}

/**
 * A token response configuration.
 * */
export interface TokenResponse {
	access_token: string
	expires_in: number
}
