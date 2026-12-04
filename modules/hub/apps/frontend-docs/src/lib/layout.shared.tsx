/* * */

import { GoLogo } from '@/components/brand/GoLogo';
import { PAGE_ROUTES } from '@tmlmobilidade/consts';
import { Button } from '@tmlmobilidade/ui';
import { type BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

import { getCurrentEnvironment } from './environment';

/* * */

export const goUrl = getCurrentEnvironment() === 'development' ? 'http://localhost:51000/core/login' : '/core/login';

/* * */

export function baseOptions(): BaseLayoutProps {
	return {
		githubUrl: 'https://github.com/tmlmobilidade',
		links: [
			{
				active: 'nested-url',
				on: 'nav',
				text: 'Documentação',
				url: '/',
			},
			{
				children: <Button href={PAGE_ROUTES.core.LOGIN_LIST} label="Login" />,
				on: 'nav',
				type: 'custom',
			},
		],
		nav: {
			title: <GoLogo />,
			url: '/',
		},
		themeSwitch: {
			mode: 'light-dark-system',
		},
	};
}
