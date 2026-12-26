/* * */

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { render } from 'react-email';

import { Anchor } from '../../components/Anchor/index.js';
import { Greeting } from '../../components/Greeting/index.js';
import { Paragraph } from '../../components/Paragraph/index.js';
import { Span } from '../../components/Span/index.js';
import { Wrapper } from '../../components/Wrapper/index.js';
import { emailProvider } from '../../email.provider.js';
import { emailTranslations, Translation } from '../../i18n.js';
import { type EmailLocalizationProps, type SendEmailProps } from '../../types.js';

/* * */

export const newApexFileNotificationSubject = 'Novo ficheiro de configuração APEX';

/* * */

export interface NewApexFileNotificationTemplateProps extends EmailLocalizationProps {
	agencyName: string
	planId: string
	startDate: OperationalDateInt
}

/* * */

export default function NewApexFileNotificationTemplate({ agencyName, i18n, planId, startDate }: NewApexFileNotificationTemplateProps) {
	const t = emailTranslations(i18n);
	return (
		<Wrapper i18n={i18n} previewMessage={t.apexPreview}>
			<Greeting text={`${t.hello} 👋`} />
			<Paragraph>
				<Translation text={t.apexBody} values={{
					agency: <Span weight="bold">{agencyName}</Span>,
					date: <Span weight="bold">{Dates.fromOperationalDateInt(startDate, 'Europe/Lisbon').toLocaleString('short')}</Span>,
					plan: <Anchor href={PAGE_REGISTRY.operation.PLANS_DETAIL(planId)} text={planId} />,
				}} />
			</Paragraph>
			<Paragraph bold color="success">{t.apexAttached}</Paragraph>
			<Paragraph>{t.apexContact}</Paragraph>
		</Wrapper>
	);
};

/* * */

NewApexFileNotificationTemplate.PreviewProps = {
	agencyName: 'Operador 1',
	planId: 'ABC56',
	startDate: 20260101 as OperationalDateInt,
} satisfies NewApexFileNotificationTemplateProps;

/* * */

export const renderNewApexFileNotificationTemplate = async (props: NewApexFileNotificationTemplateProps) => {
	return await render(<NewApexFileNotificationTemplate {...props} />);
};

/* * */

export const sendNewApexFileNotificationEmail = async ({ attachments, data, i18n, to }: SendEmailProps<NewApexFileNotificationTemplateProps>) => {
	await emailProvider.send({
		attachments: attachments,
		html: await renderNewApexFileNotificationTemplate({ ...data, i18n }),
		subject: emailTranslations(i18n).apexSubject,
		to: to,
	});
};
