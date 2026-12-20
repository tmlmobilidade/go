/* * */

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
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

export const planApprovedSubject = 'Plano Aprovado';

/* * */

export interface PlanApprovedTemplateProps extends EmailLocalizationProps {
	createdBy: string
	endDate: OperationalDateInt
	firstName: string
	planId: string
	planUrl: string
	startDate: OperationalDateInt
}

/* * */

export default function PlanApprovedTemplate({ createdBy, endDate, firstName, i18n, planId, planUrl, startDate }: PlanApprovedTemplateProps) {
	const t = emailTranslations(i18n);
	return (
		<Wrapper i18n={i18n} previewMessage={t.approvedPreview}>
			<Greeting text={`${firstName},`} />
			<Paragraph>
				<Translation text={t.approvedBody} values={{
					creator: <Span weight="bold">{createdBy}</Span>,
					plan: <Span weight="bold">{planId}</Span>,
				}} />
			</Paragraph>
			<Paragraph>
				<Span spaceAfter spaceBefore weight="bold">{t.start}</Span>
				{Dates.fromOperationalDateInt(startDate, 'Europe/Lisbon').toLocaleString('short')}
			</Paragraph>
			<Paragraph>
				<Span spaceAfter spaceBefore weight="bold">{t.end}</Span>
				{Dates.fromOperationalDateInt(endDate, 'Europe/Lisbon').toLocaleString('short')}
			</Paragraph>
			<MainButton href={planUrl} label={t.planDetails} />
			<DebugCode label={t.planId} value={planId} />
		</Wrapper>
	);
};

/* * */

PlanApprovedTemplate.PreviewProps = {
	createdBy: 'Maria Adelaide',
	endDate: 20260131 as OperationalDateInt,
	firstName: 'Josué',
	planId: 'YUA81A',
	planUrl: PAGE_REGISTRY.operation.PLANS_DETAIL('YUA81A'),
	startDate: 20250101 as OperationalDateInt,
} satisfies PlanApprovedTemplateProps;

/* * */

export const renderPlanApprovedTemplate = async (props: PlanApprovedTemplateProps) => {
	return await render(<PlanApprovedTemplate {...props} />);
};

/* * */

export const sendPlanApprovedEmail = async ({ data, i18n, to }: SendEmailProps<PlanApprovedTemplateProps>) => {
	await emailProvider.send({
		html: await renderPlanApprovedTemplate({ ...data, i18n }),
		subject: emailTranslations(i18n).approvedSubject,
		to: to,
	});
};
