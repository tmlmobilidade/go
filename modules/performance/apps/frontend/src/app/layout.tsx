/* * */

import pjson from '#/package.json';
import { AgenciesContextProvider } from '@/contexts/Agencies.context';
import { DatesContextProvider } from '@/contexts/Dates.context';
import { HomeContextProvider } from '@/contexts/Home.context';
import { LocaleContextProvider } from '@/contexts/Locale.context';
import { NetworkContextProvider } from '@/contexts/Network.context';
import { ThemeProviders } from '@/providers/theme-providers';
import { getPageMetadata } from '@tmlmobilidade/go-ui-utils';
import { AppProvider, AppWrapper, BaseProvider } from '@tmlmobilidade/ui';
import { type PropsWithChildren } from 'react';

/* * */

export const metadata = getPageMetadata();

/* * */

export default async function RootLayout({ children }: PropsWithChildren) {
	return (
		<BaseProvider version={pjson.version}>
			<AppProvider>
				<AppWrapper>
					<ThemeProviders>
						<LocaleContextProvider>
							<NetworkContextProvider>
								<AgenciesContextProvider>
									<DatesContextProvider>
										<HomeContextProvider>
											{children}
										</HomeContextProvider>
									</DatesContextProvider>
								</AgenciesContextProvider>
							</NetworkContextProvider>
						</LocaleContextProvider>
					</ThemeProviders>
				</AppWrapper>
			</AppProvider>
		</BaseProvider>
	);
}
