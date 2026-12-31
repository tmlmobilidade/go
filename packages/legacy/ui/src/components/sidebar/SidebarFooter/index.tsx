'use client';

import { EnvironmentTag } from '@tmlmobilidade/go-ui-components';

import styles from './styles.module.css';

import { Spacer } from '../../layout/Spacer';
import { useSidebarContext } from '../Sidebar.context';
import { SidebarExtractions } from '../SidebarExtractions';
import { SidebarNews } from '../SidebarNews';
import { SidebarNotifications } from '../SidebarNotifications';
import { SidebarOptions } from '../SidebarOptions';

/* * */

export function SidebarFooter() {
	//

	//
	// A. Setup variables

	const sidebarContext = useSidebarContext();

	//
	// B. Render components

	return (
		<div className={styles.footer}>
			<SidebarExtractions />
			{sidebarContext.presentation.visual_mode !== 'collapsed' && <SidebarNews />}
			{sidebarContext.presentation.visual_mode !== 'collapsed' && <SidebarNotifications />}
			{sidebarContext.presentation.visual_mode !== 'collapsed' && <SidebarOptions />}
			{sidebarContext.presentation.visual_mode !== 'collapsed' && <Spacer />}
			{sidebarContext.presentation.visual_mode !== 'collapsed' && <EnvironmentTag />}
		</div>
	);
}
