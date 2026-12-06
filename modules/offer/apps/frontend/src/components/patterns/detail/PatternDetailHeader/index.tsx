'use client';

import { OfferBreadcrumbs } from '@/components/common/OfferBreadcrumbs';
import { usePatternDetailContext } from '@/components/patterns/detail/PatternDetail.context';
import { PatternDetailHistory } from '@/components/patterns/detail/PatternDetailHistory';
import { IconUpload } from '@tabler/icons-react';
import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { Button, CloseButton, DeleteButton, keepUrlParams, LockButton, Toolbar } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

/* * */

export function PatternDetailHeader() {
	//

	//
	// A. Setup variables

	const router = useRouter();
	const { t } = useTranslation();
	const patternDetailContext = usePatternDetailContext();

	//
	// B. Handle actions

	const handleGoBack = () => {
		router.push(keepUrlParams(PAGE_REGISTRY.offer.ROUTE_DETAIL(patternDetailContext.data.pattern.line_id, patternDetailContext.data.pattern.route_id)));
	};

	//
	// C. Render components

	return (
		<Toolbar>

			<CloseButton onClick={handleGoBack} type="back" />

			<div style={{ width: '100%' }}>
				<OfferBreadcrumbs
					items={{
						lineId: patternDetailContext.data.pattern.line_id,
						patternId: patternDetailContext.data.pattern._id,
						routeId: patternDetailContext.data.pattern.route_id,
					}}
				/>
			</div>

			<PatternDetailHistory />

			<LockButton
				isDisabled={!patternDetailContext.capabilities.lockEnabled}
				isLocked={patternDetailContext.data.pattern.is_locked || !!patternDetailContext.inheritedLock}
				onClick={patternDetailContext.actions.lock}
				tooltip={patternDetailContext.inheritedLock === 'line' ? t('default:networkLocks.line') : patternDetailContext.inheritedLock === 'route' ? t('default:networkLocks.route') : undefined}
			/>

			<Button
				disabled={!patternDetailContext.capabilities.updateEnabled}
				icon={<IconUpload size={28} />}
				label={t('patterns:detail.PatternDetailHeader.save')}
				loading={patternDetailContext.status.isUpdating}
				onClick={patternDetailContext.actions.update}
				variant="primary"
			/>

			<DeleteButton
				confirmMessage={t('patterns:detail.PatternDetailHeader.delete_pattern_message')}
				confirmTitle={t('patterns:detail.PatternDetailHeader.delete_pattern')}
				isDisabled={!patternDetailContext.capabilities.deleteEnabled}
				onDelete={patternDetailContext.actions.delete}
				showConfirmation
			/>

		</Toolbar>
	);

	//
}
