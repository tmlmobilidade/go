/* * */

import { render } from 'react-email';

import { Greeting } from '../../components/Greeting/index.js';
import { MainButton } from '../../components/MainButton/index.js';
import { Paragraph } from '../../components/Paragraph/index.js';
import { Wrapper } from '../../components/Wrapper/index.js';
import { emailProvider } from '../../email.provider.js';
import { emailTranslations } from '../../i18n.js';
import { type EmailLocalizationProps, type SendEmailProps } from '../../types.js';

/* * */

export const resetPasswordSubject = 'Recuperação de palavra-passe';

/* * */

export interface ResetPasswordTemplateProps extends EmailLocalizationProps {
	firstName: string
	resetPasswordUrl: string
}

/* * */

export default function ResetPasswordTemplate({ firstName, i18n, resetPasswordUrl }: ResetPasswordTemplateProps) {
	const t = emailTranslations(i18n);
	return (
		<Wrapper i18n={i18n} previewMessage={t.resetPreview}>
			<Greeting text={`${t.hello} ${firstName} 👋`} />
			<Paragraph>{t.resetRequest}</Paragraph>
			<Paragraph>{t.resetInstructions}</Paragraph>
			<MainButton href={resetPasswordUrl} label={t.setPassword} />
			<Paragraph bold color="danger">{t.resetIgnore}</Paragraph>
			<Paragraph>{t.resetSecurity}</Paragraph>
			<Paragraph>{t.resetHelp}</Paragraph>
		</Wrapper>
	);
};

/* * */

ResetPasswordTemplate.PreviewProps = {
	firstName: 'Josué',
	resetPasswordUrl: 'https://www.tmlmobilidade.pt/reset-password',
} satisfies ResetPasswordTemplateProps;

/* * */

export const renderResetPasswordTemplate = async (props: ResetPasswordTemplateProps) => {
	return await render(<ResetPasswordTemplate {...props} />);
};

/* * */

export const sendResetPasswordEmail = async ({ data, i18n, to }: SendEmailProps<ResetPasswordTemplateProps>) => {
	await emailProvider.send({
		html: await renderResetPasswordTemplate({ ...data, i18n }),
		subject: emailTranslations(i18n).resetSubject,
		to: to,
	});
};
