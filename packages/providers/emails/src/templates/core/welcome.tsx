/* * */

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { render } from 'react-email';

import { Anchor } from '../../components/Anchor/index.js';
import { Greeting } from '../../components/Greeting/index.js';
import { MainButton } from '../../components/MainButton/index.js';
import { Paragraph } from '../../components/Paragraph/index.js';
import { Wrapper } from '../../components/Wrapper/index.js';
import { emailProvider } from '../../email.provider.js';
import { emailTranslations, Translation } from '../../i18n.js';
import { type EmailLocalizationProps, type SendEmailProps } from '../../types.js';

/* * */

export const welcomeSubject = 'O GO dá-te as boas-vindas!';

/* * */

export interface WelcomeTemplateProps extends EmailLocalizationProps {
	firstName: string
	resetPasswordUrl: string
}

/* * */

export default function WelcomeTemplate({ firstName, i18n, resetPasswordUrl }: WelcomeTemplateProps) {
	const t = emailTranslations(i18n);
	return (
		<Wrapper i18n={i18n} previewMessage={t.welcomePreview}>
			<Greeting text={`${t.hello} ${firstName} 👋`} />
			<Paragraph>{t.welcomeGreeting}</Paragraph>
			<Paragraph>{t.welcomePlatform}</Paragraph>
			<Paragraph>
				<Translation text={t.welcomeHome} values={{ link: <Anchor href={PAGE_REGISTRY.root.BASE} text={t.welcomeHomeLink} /> }} />
			</Paragraph>
			<Paragraph>{t.welcomeContact}</Paragraph>
			<MainButton href={resetPasswordUrl} label={t.setPassword} />
			<Paragraph>{t.welcomeStart}</Paragraph>
		</Wrapper>
	);
};

/* * */

WelcomeTemplate.PreviewProps = {
	firstName: 'Josué',
	resetPasswordUrl: PAGE_REGISTRY.core.RESET_PASSWORD_LIST,
} satisfies WelcomeTemplateProps;

/* * */

export const renderWelcomeTemplate = async (props: WelcomeTemplateProps) => {
	return await render(<WelcomeTemplate {...props} />);
};

/* * */

export const sendWelcomeEmail = async ({ data, i18n, to }: SendEmailProps<WelcomeTemplateProps>) => {
	await emailProvider.send({
		html: await renderWelcomeTemplate({ ...data, i18n }),
		subject: emailTranslations(i18n).welcomeSubject,
		to: to,
	});
};
