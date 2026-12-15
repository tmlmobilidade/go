/* * */

import { z } from 'zod';

/**
 * `StringOrNumberAsStringSchema` is a Zod schema that accepts a string or a number,
 * but always converts the value to a string. Use it when you need to validate a string
 * that can be either a string or a number, but need to store it or return it as a string.
 */
export const StringOrNumberAsStringSchema = z.union([z.string(), z.number().transform(String)]);

/**
 * `StringOrNumberAsNumberSchema` is a Zod schema that accepts a string or a number,
 * but always converts the value to a number. Use it when you need to validate a string
 * that can be either a string or a number, but need to store it or return it as a number.
 * Careful as not all strings can be converted to numbers.
 */
export const StringOrNumberAsNumberSchema = z.union([z.number(), z.string().transform(Number)]);
