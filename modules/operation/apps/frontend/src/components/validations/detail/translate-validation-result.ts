import { type i18n } from 'i18next';

/* * */

export function translateValidationResult(
	i18n: i18n,
	kind: 'description' | 'message',
	ruleId: string | undefined,
	values: Record<string, string> | undefined,
	fallback: string,
): string {
	const locale = i18n.resolvedLanguage;
	if (!locale || !ruleId) return fallback;

	const namespace = 'gtfs_validations_rules';
	const key = `${ruleId}.${kind}`;
	const template: unknown = i18n.getResource(locale, namespace, key);
	if (typeof template !== 'string' || !template) return fallback;

	const text = i18n.t(`${namespace}:${key}`, '', { lng: locale, replace: values });
	// ICU returns the raw template when interpolation fails.
	if (text === template && /[{}]/.test(template)) return fallback;
	return text || fallback;
}
