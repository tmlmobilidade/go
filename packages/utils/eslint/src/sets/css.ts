/* * */

import { Config } from 'stylelint';

/* * */

const cssConfig: Config = {
	extends: [
		'stylelint-config-standard',
		'stylelint-config-recess-order',
	],
	fix: true,
	rules: {
		'comment-empty-line-before': ['always', { ignore: ['after-comment'] }],
		'declaration-block-no-duplicate-properties': true,
		'declaration-block-no-shorthand-property-overrides': true,
		'declaration-empty-line-before': ['never'],
		'function-calc-no-unspaced-operator': true,
		'length-zero-no-unit': true,
		'no-irregular-whitespace': true,
		'rule-empty-line-before': ['always-multi-line', { ignore: ['inside-block', 'after-comment'] }],
		'selector-class-pattern': [
			/^[a-z]+([A-Z][a-z0-9]*)*$/,
			{ message: 'Selector should be written in camelCase.' },
		],
		'selector-id-pattern': [
			/^[a-z]+([A-Z][a-z0-9]*)*$/,
			{ message: 'Selector should be written in camelCase.' },
		],
		'shorthand-property-no-redundant-values': true,
		'unit-allowed-list': ['px', '%', 'fr', 'ms', 'deg', 'vh', 'vw'],
	},
};

/* * */

export default cssConfig;
