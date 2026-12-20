/* * */

import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { render } from 'react-email';

import { Paragraph } from '../../components/Paragraph/index.js';
import { Span } from '../../components/Span/index.js';
import { Wrapper } from '../../components/Wrapper/index.js';
import { emailProvider } from '../../email.provider.js';
import { emailTranslations } from '../../i18n.js';
import { type EmailLocalizationProps, type SendEmailProps } from '../../types.js';

/* * */

export const failedBackupSubject = '🚨 Erro de Sistema';

/* * */

export interface SystemErrorTemplateProps extends EmailLocalizationProps {
	errorMessage?: string
	serviceName: string
	timestamp: UnixMilliseconds
}

/* * */

export default function SystemErrorTemplate({ errorMessage, i18n, serviceName, timestamp }: SystemErrorTemplateProps) {
	const t = emailTranslations(i18n);
	return (
		<Wrapper i18n={i18n} previewMessage={t.systemPreview}>
			<Paragraph bold color="danger">{t.systemError}</Paragraph>
			<Paragraph bold size="md">
				{t.service}
				<Span spaceBefore weight="normal">{serviceName}</Span>
			</Paragraph>
			<Paragraph bold size="md">
				{t.message}
				<Span spaceBefore weight="normal">{errorMessage ?? 'N/A'}</Span>
			</Paragraph>
			<Paragraph bold size="md">
				{t.timestamp}
				<Span spaceBefore weight="normal">{Dates.fromUnixMilliseconds(timestamp).toFormat('yyyy-MM-dd HH:mm:ss')}</Span>
			</Paragraph>
		</Wrapper>
	);
};

/* * */

SystemErrorTemplate.PreviewProps = {
	errorMessage: 'Conexão com a base de dados falhou após 3 tentativas',
	serviceName: 'MongoDB - Produção',
	timestamp: 1772279176000 as UnixMilliseconds,
} satisfies SystemErrorTemplateProps;

/* * */

export const renderSystemErrorTemplate = async (props: SystemErrorTemplateProps) => {
	return await render(<SystemErrorTemplate {...props} />);
};

/* * */

export const sendSystemErrorEmail = async ({ data, i18n, to }: SendEmailProps<SystemErrorTemplateProps>) => {
	await emailProvider.send({
		html: await renderSystemErrorTemplate({ ...data, i18n }),
		subject: emailTranslations(i18n).systemSubject,
		to: to,
	});
};
