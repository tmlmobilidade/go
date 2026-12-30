'use client';

import { IconFileTypePdf } from '@tabler/icons-react';
import { hasPermission } from '@tmlmobilidade/go-types-permissions';
import { ToolbarActions, useMePermissions } from '@tmlmobilidade/ui';
import { type ToolbarActionsItemType } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { openPostersExtractModal } from '../../extract/posters/PostersExtract.modal';

/* * */

export function PlansListHeaderMenu() {
	//

	const { data: mePermissions } = useMePermissions();
	const { t } = useTranslation();

	const menuActions = useMemo(() => {
		const actions: ToolbarActionsItemType[] = [];
		if (hasPermission(mePermissions, { action: 'generate_pdf_posters', scope: 'plans' })) {
			actions.push({
				icon: <IconFileTypePdf />,
				label: t('default:plans.list.PlansListHeaderMenu.extractPDFs'),
				onClick: openPostersExtractModal,
			});
		}
		return actions;
	}, [mePermissions, t]);

	return (
		<ToolbarActions groups={[{ actions: menuActions }]} />
	);
}
