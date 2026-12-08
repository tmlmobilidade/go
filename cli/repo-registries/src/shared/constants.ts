/* * */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Repo-absolute paths and CLI defaults for registry codegen.
 */
export const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

export const MODULES_DIR = path.join(PROJECT_ROOT, 'modules');

export const SHARED_ASSETS_DIR = path.join(PROJECT_ROOT, 'assets');

export const ASSETS_OUTPUT_FILE = path.join(PROJECT_ROOT, 'packages/consts/registries/src/assets.ts');

export const PAGES_OUTPUT_FILE = path.join(PROJECT_ROOT, 'packages/consts/registries/src/pages.ts');

export const API_OUTPUT_FILE = path.join(PROJECT_ROOT, 'packages/consts/registries/src/api.ts');

export const SQL_OUTPUT_FILE = path.join(PROJECT_ROOT, 'packages/utils/sql/src/registry.generated.ts');

export const SKIP_PUBLIC_ENTRIES = new Set(['files', 'shared']);
