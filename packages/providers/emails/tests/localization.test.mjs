import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import * as emails from '../dist/index.js';

const validation = { firstName: 'Ana', gtfsValidationId: 'VAL123', gtfsValidationUrl: 'https://example.com/validation', totalErrors: 2, totalWarnings: 2 };
const cases = [
	['sendPasswordChangedEmail', { firstName: 'Ana' }, 'passwordChangedSubject', 'passwordChangedPreview', 'passwordChangedSubject'],
	['sendResetPasswordEmail', { firstName: 'Ana', resetPasswordUrl: 'https://example.com/reset' }, 'resetSubject', 'resetPreview', 'resetPasswordSubject'],
	['sendWelcomeEmail', { firstName: 'Ana', resetPasswordUrl: 'https://example.com/reset' }, 'welcomeSubject', 'welcomePreview', 'welcomeSubject'],
	['sendNewApexFileNotificationEmail', { agencyName: 'Agency', planId: 'PLAN123', startDate: 20260101 }, 'apexSubject', 'apexPreview', 'newApexFileNotificationSubject'],
	['sendPlanApprovalRequestEmail', { ...validation, agencyName: 'Agency', endDate: 20260131, requestedBy: 'Maria', startDate: 20260101 }, 'approvalSubject', 'approvalSubject', 'planApprovalRequestSubject'],
	['sendPlanApprovedEmail', { createdBy: 'Maria', endDate: 20260131, firstName: 'Ana', planId: 'PLAN123', planUrl: 'https://example.com/plan', startDate: 20260101 }, 'approvedSubject', 'approvedPreview', 'planApprovedSubject'],
	['sendSucessfulGtfsValidationEmail', validation, 'successSubject', 'successSubject', 'sucessfulGtfsValidationSubject'],
	['sendUnsuccessfulGtfsValidationEmail', validation, 'failureSubject', 'failurePreview', 'unsuccessfulGtfsValidationSubject'],
	['sendExecutiveSummaryEmail', validation, 'successSubject', 'successSubject', 'executiveSummarySubject'],
	['sendGenericNotificationEmail', { body: 'Dynamic body', notificationId: 'NOT123', notificationUrl: 'https://example.com/notification', title: 'Dynamic title' }, 'notificationSubject', 'notificationPreview', 'genericNotificationSubject'],
	['sendSystemErrorEmail', { errorMessage: 'Dynamic error', serviceName: 'Service', timestamp: 1772279176000 }, 'systemSubject', 'systemPreview', 'failedBackupSubject'],
];

const locales = Object.fromEntries(await Promise.all(['pt', 'en', 'es'].map(async language => [
	language,
	JSON.parse(await readFile(new URL(`../dist/locales/${language}.json`, import.meta.url), 'utf8')),
])));

test('catalogs share keys and interpolation placeholders', () => {
	const base = locales.pt;
	for (const language of ['en', 'es']) {
		assert.deepEqual(Object.keys(locales[language]).sort(), Object.keys(base).sort());
		for (const key of Object.keys(base)) {
			const placeholders = text => (text.match(/\{[a-zA-Z]+\}/g) ?? []).sort();
			assert.deepEqual(placeholders(locales[language][key]), placeholders(base[key]), `${language}.${key}`);
		}
	}
});

test('language resolution handles invalid preferences', () => {
	for (const value of [undefined, null, {}, 1, 'fr', 'en-US', '']) assert.equal(emails.resolveEmailLanguage(value), 'pt');
	for (const value of ['pt', 'en', 'es', 'EN']) assert.equal(emails.resolveEmailLanguage(value), value.toLowerCase());
});

test('all send functions localize subjects, previews and disclaimers and default to Portuguese', async () => {
	let sent;
	const original = emails.EmailProvider.getInstance;
	emails.EmailProvider.getInstance = async () => ({ send: async mail => { sent = mail; } });
	try {
		for (const [name, data, subject, preview, constant] of cases) {
			assert.equal(emails[constant], locales.pt[subject]);
			for (const [input, language] of [['pt', 'pt'], ['en', 'en'], ['es', 'es'], [undefined, 'pt'], ['invalid', 'pt']]) {
				const attachments = [{ filename: 'test.txt', content: 'test' }];
				await emails[name]({ attachments, data, i18n: input, to: 'recipient@example.com' });
				assert.equal(sent.subject, locales[language][subject], `${name} ${input}`);
				assert.match(sent.html, new RegExp(`<html[^>]*lang="${language}"`), name);
				assert.ok(sent.html.includes(locales[language][preview]), `${name} preview ${input}`);
				assert.ok(sent.html.includes(locales[language].disclaimer.slice(0, 40)), `${name} disclaimer ${input}`);
				assert.ok(sent.html.includes('recipient@example.com') === false);
				if (name === 'sendNewApexFileNotificationEmail') assert.deepEqual(sent.attachments, attachments);
			}
		}
	} finally {
		emails.EmailProvider.getInstance = original;
	}
});

test('rendering preserves dynamic content, escapes it and handles singular and plural counts', async () => {
	const html = await emails.renderWelcomeTemplate({ firstName: '<Ana>', i18n: 'en', resetPasswordUrl: 'https://example.com/reset' });
	assert.ok(html.includes('&lt;Ana&gt;'));
	assert.ok(html.includes('https://example.com/reset'));
	for (const [language, singular, plural] of [['pt', 'aviso', 'avisos'], ['en', 'warning', 'warnings'], ['es', 'aviso', 'avisos']]) {
		const one = await emails.renderUnsuccessfulGtfsValidationTemplate({ ...validation, i18n: language, totalErrors: 1, totalWarnings: 1 });
		const many = await emails.renderUnsuccessfulGtfsValidationTemplate({ ...validation, i18n: language, totalErrors: 2, totalWarnings: 2 });
		const zero = await emails.renderUnsuccessfulGtfsValidationTemplate({ ...validation, i18n: language, totalErrors: 0, totalWarnings: 0 });
		assert.ok(one.replaceAll('<!-- -->', '').includes(`1 ${singular}`), language);
		assert.ok(many.replaceAll('<!-- -->', '').includes(`2 ${plural}`), language);
		assert.ok(!zero.replaceAll('<!-- -->', '').includes(`0 ${plural}`), language);
	}
});
