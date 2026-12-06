import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Repo-absolute paths and CLI defaults for asset discovery and codegen.
 */
export const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

export const MODULES_DIR = path.join(PROJECT_ROOT, 'modules');

export const SHARED_ASSETS_DIR = path.join(PROJECT_ROOT, 'assets');

export const OUTPUT_FILE = process.argv[2] ?? path.join(PROJECT_ROOT, 'packages-new/consts/registries/src/assets.ts');

export const SKIP_PUBLIC_ENTRIES = new Set(['files', 'shared']);
