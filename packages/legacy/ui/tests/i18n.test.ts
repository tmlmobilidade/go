import { strict as assert } from 'node:assert';
import { it } from 'node:test';

import { createI18nInstance } from '../src/i18n/config';

/* * */

it('switches component translations with the app and isolates provider instances', async () => {
	const instance = createI18nInstance({ pt: { selects: { title: 'App' } } });
	const other = createI18nInstance();
	const key = 'ui-components:selects.Select.placeholder';

	assert.equal(instance.t(key), 'Selecione uma opção...');
	assert.equal(instance.getResource('pt', 'selects', 'title'), 'App');
	assert.equal(instance.hasResourceBundle('pt', 'shared'), true);

	await instance.changeLanguage('en');
	assert.equal(instance.t(key), 'Select an option...');
	assert.equal(instance.t('ui-components:tags.IdTag.copy'), 'Click to copy');

	await instance.changeLanguage('es');
	assert.equal(instance.t(key), 'Seleccione una opción...');
	assert.equal(other.t(key), 'Selecione uma opção...');
	assert.equal(other.hasResourceBundle('pt', 'selects'), false);
});
