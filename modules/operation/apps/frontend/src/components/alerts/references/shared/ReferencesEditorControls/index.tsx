'use client';

import { AlertReferenceTypeValues } from '@tmlmobilidade/go-types-operation';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Section } from '@tmlmobilidade/go-ui-components';
import { Divider, Grid, SegmentedControl, useMeContext } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useReferencesEditorContext } from '../../shared/ReferencesEditor.context';

/* * */

export function ReferencesEditorControls() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const meContext = useMeContext();
	const referencesEditorContext = useReferencesEditorContext();

	//
	// B. Transform data

	const availableReferenceTypeOptions = AlertReferenceTypeValues
		.filter(value => referencesEditorContext.data.enabled_reference_types.includes(value))
		.filter(value => meContext.actions.hasPermissionResource({
			action: PermissionCatalog.all.alerts.actions.create,
			resource_key: 'reference_types',
			scope: PermissionCatalog.all.alerts.scope,
			value: value,
		}))
		.map(value => ({ label: t(`shared:alerts.reference_types.${value}.title`), value }));

	//
	// C. Render components

	if (!availableReferenceTypeOptions.length) {
		return null;
	}

	return (
		<>

			<Section>
				<Grid gap="md">
					<SegmentedControl
						data={availableReferenceTypeOptions}
						onChange={referencesEditorContext.actions.changeReferenceType}
						readOnly={referencesEditorContext.flags.isReadonly}
						value={referencesEditorContext.data.selected_reference_type ?? undefined}
						fullWidth
					/>
				</Grid>
			</Section>

			<Divider lineStyle="dashed" />

		</>
	);
}
