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

export const unsuccessfulGtfsValidationSubject = 'Validação GTFS com erros';

/* * */

export interface UnsuccessfulGtfsValidationTemplateProps extends EmailLocalizationProps {
	firstName: string
	gtfsValidationId: string
	gtfsValidationUrl: string
	totalErrors: number
	totalWarnings: number
}

/* * */

export default function UnsuccessfulGtfsValidationTemplate({ firstName, gtfsValidationId, gtfsValidationUrl, i18n, totalErrors = 0, totalWarnings = 0 }: UnsuccessfulGtfsValidationTemplateProps) {
	const t = emailTranslations(i18n);
	return (
		<Wrapper i18n={i18n} previewMessage={t.failurePreview}>
			<Greeting text={`${firstName},`} />
			{(totalErrors === 1 || totalErrors > 1) && (
				<Paragraph>
					<Translation text={totalErrors === 1 ? t.failureErrorOne : t.failureErrorMany} values={{
						count: <Span color="danger" weight="bold">{totalErrors} {totalErrors === 1 ? t.errorOne : t.errorMany}</Span>,
					}} />
				</Paragraph>
			)}
			{(totalWarnings === 1 || totalWarnings > 1) && (
				<Paragraph>
					<Translation text={totalWarnings === 1 ? t.failureWarningOne : t.failureWarningMany} values={{
						count: <Span color="warning" weight="bold">{totalWarnings} {totalWarnings === 1 ? t.warningOne : t.warningMany}</Span>,
					}} />
				</Paragraph>
			)}
			<Paragraph>
				<Translation text={t.validationHelp} values={{
					link: <Anchor href="https://go.tmlmobilidade.pt/hub/docs" text={t.documentation} />,
				}} />
			</Paragraph>
			<Paragraph bold size="md">{t.validationBlock}</Paragraph>
			<MainButton href={gtfsValidationUrl} label={t.validationSummary} />
			<DebugCode label={t.validationId} value={gtfsValidationId} />
		</Wrapper>
	);
};

/* * */

UnsuccessfulGtfsValidationTemplate.PreviewProps = {
	firstName: 'Josué',
	gtfsValidationId: 'TUH16N',
	gtfsValidationUrl: 'https://go.tmlmobilidade.pt/gtfs-validations/TUH16N',
	totalErrors: 2,
	totalWarnings: 2,
} satisfies UnsuccessfulGtfsValidationTemplateProps;

/* * */

export const renderUnsuccessfulGtfsValidationTemplate = async (props: UnsuccessfulGtfsValidationTemplateProps) => {
	return await render(<UnsuccessfulGtfsValidationTemplate {...props} />);
};

/* * */

export const sendUnsuccessfulGtfsValidationEmail = async ({ data, i18n, to }: SendEmailProps<UnsuccessfulGtfsValidationTemplateProps>) => {
	await emailProvider.send({
		html: await renderUnsuccessfulGtfsValidationTemplate({ ...data, i18n }),
		subject: emailTranslations(i18n).failureSubject,
		to: to,
	});
};
