/**
 * In GO, the current environment can be either be `dev`, `prd`
 * or the preview environment identifier (e.g. `pr-123`).
 * This type represents the actual environment value.
 */
export type EnvironmentValue = 'dev' | 'prd' | string;

/**
 * The normalized environment type, which represents the three possible stages of development.
 * - `dev` is used for local development environments.
 * - `stg` is used for preview environments.
 * - `prd` is reserved for the live production environment.
 */
export type NormalizedEnvironment = 'dev' | 'prd' | 'stg';
