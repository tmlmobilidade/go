/* * */

import { render } from 'react-email';

import { Anchor } from '../../components/Anchor/index.js';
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

export const sucessfulGtfsValidationSubject = 'Validação GTFS realizada com sucesso';

/* * */

export interface SucessfulGtfsValidationTemplateProps extends EmailLocalizationProps {
	firstName: string
	gtfsValidationId: string
	gtfsValidationUrl: string
	totalWarnings?: number
}

/* * */

export default function SucessfulGtfsValidationTemplate({ firstName, gtfsValidationId, gtfsValidationUrl, i18n, totalWarnings = 0 }: SucessfulGtfsValidationTemplateProps) {
	const t = emailTranslations(i18n);
	return (
		<Wrapper i18n={i18n} previewMessage={t.successSubject}>
			<Greeting text={`${firstName},`} />
			<Paragraph bold color="success">{t.successBody}</Paragraph>
			{(totalWarnings === 1 || totalWarnings > 1) && (
				<Paragraph>
					<Translation text={totalWarnings === 1 ? t.successWarningOne : t.successWarningMany} values={{
						count: <Span color="warning" weight="bold">{totalWarnings} {totalWarnings === 1 ? t.warningOne : t.warningMany}</Span>,
					}} />
				</Paragraph>
			)}
			<Paragraph>
				<Translation text={t.validationHelp} values={{
					link: <Anchor href="https://go.tmlmobilidade.pt/hub/docs" text={t.documentation} />,
				}} />
			</Paragraph>
			<Paragraph>{t.validationApprove}</Paragraph>
			<MainButton href={gtfsValidationUrl} label={t.validationSummary} />
			<DebugCode label={t.validationId} value={gtfsValidationId} />
		</Wrapper>
	);
};

/* * */

SucessfulGtfsValidationTemplate.PreviewProps = {
	firstName: 'Josué',
	gtfsValidationId: 'TUH16N',
	gtfsValidationUrl: 'https://go.tmlmobilidade.pt/gtfs-validations/TUH16N',
	totalWarnings: 0,
} satisfies SucessfulGtfsValidationTemplateProps;

/* * */

export const renderSucessfulGtfsValidationTemplate = async (props: SucessfulGtfsValidationTemplateProps) => {
	return await render(<SucessfulGtfsValidationTemplate {...props} />);
};

/* * */

export const sendSucessfulGtfsValidationEmail = async ({ data, i18n, to }: SendEmailProps<SucessfulGtfsValidationTemplateProps>) => {
	await emailProvider.send({
		html: await renderSucessfulGtfsValidationTemplate({ ...data, i18n }),
		subject: emailTranslations(i18n).successSubject,
		to: to,
	});
};
