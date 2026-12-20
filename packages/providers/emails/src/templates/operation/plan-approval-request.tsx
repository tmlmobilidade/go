/* * */

import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { render } from 'react-email';

import { DebugCode } from '../../components/DebugCode/index.js';
import { Greeting } from '../../components/Greeting/index.js';
import { MainButton } from '../../components/MainButton/index.js';
import { Paragraph } from '../../components/Paragraph/index.js';
import { Span } from '../../components/Span/index.js';
import { Wrapper } from '../../components/Wrapper/index.js';
import { emailProvider } from '../../email.provider.js';
import { emailTranslations, Translation } from '../../i18n.js';
import { type EmailLocalizationProps, type SendEmailProps } from '../../types.js';

/* * */

export const planApprovalRequestSubject = 'Pedido de aprovação de plano';

/* * */

export interface PlanApprovalRequestTemplateProps extends EmailLocalizationProps {
	agencyName: string
	endDate: OperationalDateInt
	firstName: string
	gtfsValidationId: string
	gtfsValidationUrl: string
	requestedBy: string
	startDate: OperationalDateInt
}

/* * */

export default function PlanApprovalRequestTemplate({ agencyName, endDate, firstName, gtfsValidationId, gtfsValidationUrl, i18n, requestedBy, startDate }: PlanApprovalRequestTemplateProps) {
	const t = emailTranslations(i18n);
	return (
		<Wrapper i18n={i18n} previewMessage={t.approvalSubject}>
			<Greeting text={`${firstName},`} />
			<Paragraph>
				<Translation text={t.approvalBody} values={{ requester: <Span weight="bold">{requestedBy}</Span> }} />
			</Paragraph>
			<Paragraph>
				<Span spaceAfter spaceBefore weight="bold">{t.operator}</Span>
				{agencyName}
			</Paragraph>
			<Paragraph>
				<Span spaceAfter spaceBefore weight="bold">{t.start}</Span>
				{Dates.fromOperationalDateInt(startDate, 'Europe/Lisbon').toLocaleString('short')}
			</Paragraph>
			<Paragraph>
				<Span spaceAfter spaceBefore weight="bold">{t.end}</Span>
				{Dates.fromOperationalDateInt(endDate, 'Europe/Lisbon').toLocaleString('short')}
			</Paragraph>
			<MainButton href={gtfsValidationUrl} label={t.validationDetails} />
			<DebugCode label={t.validationId} value={gtfsValidationId} />
		</Wrapper>
	);
};

/* * */

PlanApprovalRequestTemplate.PreviewProps = {
	agencyName: 'Viação Alvorada',
	endDate: 20250131 as OperationalDateInt,
	firstName: 'Josué',
	gtfsValidationId: 'ABC123',
	gtfsValidationUrl: 'https://www.tmlmobilidade.pt/validations/ABC123',
	requestedBy: 'Maria Adelaide',
	startDate: 20250101 as OperationalDateInt,
} satisfies PlanApprovalRequestTemplateProps;

/* * */

export const renderPlanApprovalRequestTemplate = async (props: PlanApprovalRequestTemplateProps) => {
	return await render(<PlanApprovalRequestTemplate {...props} />);
};

/* * */

export const sendPlanApprovalRequestEmail = async ({ data, i18n, to }: SendEmailProps<PlanApprovalRequestTemplateProps>) => {
	await emailProvider.send({
		html: await renderPlanApprovalRequestTemplate({ ...data, i18n }),
		subject: emailTranslations(i18n).approvalSubject,
		to: to,
	});
};
