import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Repo-absolute paths and CLI defaults for route discovery and codegen.
 */
export const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

export const MODULES_DIR = path.join(PROJECT_ROOT, 'modules');

export const PAGES_OUTPUT_FILE = path.join(PROJECT_ROOT, 'packages-new/consts/registries/src/pages.ts');

export const API_OUTPUT_FILE = path.join(PROJECT_ROOT, 'packages-new/consts/registries/src/api.ts');
