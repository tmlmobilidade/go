/* * */

import { type PropsWithChildren } from 'react';
import { Body, Container, Font, Head, Html, Preview, Section } from 'react-email';

import { resolveEmailLanguage } from '../../i18n.js';
import { fontWeight } from '../../styles/font.js';
import { CoverLogo } from '../CoverLogo/index.js';
import { Disclaimer } from '../Disclaimer/index.js';
import styles from './styles.js';

/* * */

interface WrapperProps {
	i18n?: unknown
	previewMessage: string
}

/* * */

export function Wrapper({ children, i18n, previewMessage }: PropsWithChildren<WrapperProps>) {
	return (
		<Html lang={resolveEmailLanguage(i18n)}>
			<Head>
				<Font
					fallbackFontFamily="Verdana"
					fontFamily="Work Sans"
					fontStyle="normal"
					fontWeight={fontWeight.normal}
					webFont={{ format: 'woff2', url: 'https://storage.carrismetropolitana.pt/static/test/work-sans-regular.woff2' }}
				/>
				<Font
					fallbackFontFamily="Verdana"
					fontFamily="Work Sans"
					fontStyle="normal"
					fontWeight={fontWeight.bold}
					webFont={{ format: 'woff2', url: 'https://storage.carrismetropolitana.pt/static/test/work-sans-regular.woff2' }}
				/>
				<Font
					fallbackFontFamily="Verdana"
					fontFamily="Work Sans"
					fontStyle="italic"
					fontWeight={fontWeight.normal}
					webFont={{ format: 'woff2', url: 'https://storage.carrismetropolitana.pt/static/test/work-sans-italic.woff2' }}
				/>
				<Font
					fallbackFontFamily="Verdana"
					fontFamily="Work Sans"
					fontStyle="italic"
					fontWeight={fontWeight.bold}
					webFont={{ format: 'woff2', url: 'https://storage.carrismetropolitana.pt/static/test/work-sans-italic.woff2' }}
				/>
			</Head>
			<Body style={styles.body}>
				<Preview>{previewMessage}</Preview>
				<Container style={styles.container}>
					<CoverLogo />
					<Section style={styles.content}>
						{children}
					</Section>
					<Disclaimer i18n={i18n} />
				</Container>
			</Body>
		</Html>
	);
};
