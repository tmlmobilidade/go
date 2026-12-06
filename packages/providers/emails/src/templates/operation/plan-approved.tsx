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
import { type SendEmailProps } from '../../types.js';

/* * */

export const planApprovedSubject = 'Plano Aprovado';

/* * */

export interface PlanApprovedTemplateProps {
	createdBy: string
	endDate: OperationalDateInt
	firstName: string
	planId: string
	planUrl: string
	startDate: OperationalDateInt
}

/* * */

export default function PlanApprovedTemplate({ createdBy, endDate, firstName, planId, planUrl, startDate }: PlanApprovedTemplateProps) {
	return (
		<Wrapper previewMessage="Plano aprovado com sucesso">
			<Greeting text={`${firstName},`} />
			<Paragraph>
				O plano
				<Span spaceAfter spaceBefore weight="bold">{planId}</Span>
				foi aprovado  por
				<Span spaceAfter spaceBefore weight="bold">{createdBy}</Span>
				e está agora em processamento.
			</Paragraph>
			<Paragraph>
				<Span spaceAfter spaceBefore weight="bold">Início: </Span>
				{Dates.fromOperationalDateInt(startDate, 'Europe/Lisbon').toLocaleString('short')}
			</Paragraph>
			<Paragraph>
				<Span spaceAfter spaceBefore weight="bold">Fim: </Span>
				{Dates.fromOperationalDateInt(endDate, 'Europe/Lisbon').toLocaleString('short')}
			</Paragraph>
			<MainButton href={planUrl} label="Ver detalhes do plano" />
			<DebugCode label="Plan ID" value={planId} />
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

export const sendPlanApprovedEmail = async ({ data, to }: SendEmailProps<PlanApprovedTemplateProps>) => {
	await emailProvider.send({
		html: await renderPlanApprovedTemplate(data),
		subject: planApprovedSubject,
		to: to,
	});
};
