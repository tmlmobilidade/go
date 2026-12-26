/* * */

import { render } from 'react-email';

import { Greeting } from '../../components/Greeting/index.js';
import { Paragraph } from '../../components/Paragraph/index.js';
import { Wrapper } from '../../components/Wrapper/index.js';
import { emailProvider } from '../../email.provider.js';
import { emailTranslations } from '../../i18n.js';
import { type EmailLocalizationProps, type SendEmailProps } from '../../types.js';

/* * */

export const passwordChangedSubject = 'A tua palavra-passe foi alterada';

/* * */

export interface PasswordChangedTemplateProps extends EmailLocalizationProps {
	firstName: string
}

/* * */

export default function PasswordChangedTemplate({ firstName, i18n }: PasswordChangedTemplateProps) {
	const t = emailTranslations(i18n);
	return (
		<Wrapper i18n={i18n} previewMessage={t.passwordChangedPreview}>
			<Greeting text={`${t.hello} ${firstName},`} />
			<Paragraph>{t.passwordChangedBody}</Paragraph>
			<Paragraph>{t.passwordChangedIgnore}</Paragraph>
			<Paragraph bold color="danger">{t.passwordChangedWarning}</Paragraph>
		</Wrapper>
	);
};

/* * */

PasswordChangedTemplate.PreviewProps = {
	firstName: 'Josué',
} satisfies PasswordChangedTemplateProps;

/* * */

export const renderPasswordChangedTemplate = async (props: PasswordChangedTemplateProps) => {
	return await render(<PasswordChangedTemplate {...props} />);
};

/* * */

export const sendPasswordChangedEmail = async ({ data, i18n, to }: SendEmailProps<PasswordChangedTemplateProps>) => {
	await emailProvider.send({
		html: await renderPasswordChangedTemplate({ ...data, i18n }),
		subject: emailTranslations(i18n).passwordChangedSubject,
		to: to,
	});
};
