/* * */

import { type AlertsComposeRequest, AlertsComposeRequestSchema } from '@tmlmobilidade/go-operation-pckg-types';
import { hasPermissionResource } from '@tmlmobilidade/go-types-permissions';
import { Inline, Label, Section, Surface } from '@tmlmobilidade/go-ui-components';
import { Divider, LoadingThinking, StandardFormController, Switch, Text, TextInput, useDebouncedValue, useMePermissions, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useAlertsComposeData } from '../../../shared/use-alerts-compose-data';
import { useAlertsCreateFormContext } from '../../AlertsCreateForm.context';

/* * */

export function AlertCreateStepSummaryAi() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { data: mePermissions } = useMePermissions();

	const { form } = useAlertsCreateFormContext();

	const agencyIdValue = useStandardFormWatch({ control: form.control, name: 'agency_id' });
	const autoTextsValue = useStandardFormWatch({ control: form.control, name: 'auto_texts' });
	const titleValue = useStandardFormWatch({ control: form.control, name: 'title' });
	const descriptionValue = useStandardFormWatch({ control: form.control, name: 'description' });
	const activePeriodEndDateValue = useStandardFormWatch({ control: form.control, name: 'active_period_end_date' });
	const activePeriodStartDateValue = useStandardFormWatch({ control: form.control, name: 'active_period_start_date' });
	const causeValue = useStandardFormWatch({ control: form.control, name: 'cause' });
	const effectValue = useStandardFormWatch({ control: form.control, name: 'effect' });
	const referenceTypeValue = useStandardFormWatch({ control: form.control, name: 'reference_type' });
	const referencesValue = useStandardFormWatch({ control: form.control, name: 'references' });
	const userInstructionsValue = useStandardFormWatch({ control: form.control, name: 'user_instructions' });

	const [debouncedUserInstructions] = useDebouncedValue(userInstructionsValue, 1_000, { leading: false });

	//
	// B. Transform data

	const requestBody = useMemo<AlertsComposeRequest | null>(() => {
		const parseResult = AlertsComposeRequestSchema.safeParse({
			active_period_end_date: activePeriodEndDateValue,
			active_period_start_date: activePeriodStartDateValue,
			agency_id: agencyIdValue,
			cause: causeValue,
			effect: effectValue,
			reference_type: referenceTypeValue,
			references: referencesValue,
			user_instructions: debouncedUserInstructions,
		});
		if (!parseResult.success) return null;
		return parseResult.data;
	}, [agencyIdValue, activePeriodEndDateValue, activePeriodStartDateValue, causeValue, effectValue, referenceTypeValue, referencesValue, debouncedUserInstructions]);

	const { data: composeData, isLoading: isLoadingComposeData, isValidating: isValidatingComposeData } = useAlertsComposeData(requestBody);

	//
	// B. Transform data

	const hasPermissionToCreate = useMemo(() => {
		const permissionForAgencyId = hasPermissionResource(mePermissions, {
			requiredPermission: { action: 'create', scope: 'alerts' },
			requiredValue: agencyIdValue,
			resourceKey: 'agency_ids',
		});
		const permissionForReferenceType = hasPermissionResource(mePermissions, {
			requiredPermission: { action: 'create', scope: 'alerts' },
			requiredValue: referenceTypeValue,
			resourceKey: 'reference_types',
		});
		return permissionForAgencyId && permissionForReferenceType;
	}, [agencyIdValue, mePermissions, referenceTypeValue]);

	const hasPermissionToUpdateTexts = useMemo(() =>	{
		const permissionForAgencyId = hasPermissionResource(mePermissions, {
			requiredPermission: { action: 'update_texts', scope: 'alerts' },
			requiredValue: agencyIdValue,
			resourceKey: 'agency_ids',
		});
		const permissionForReferenceType = hasPermissionResource(mePermissions, {
			requiredPermission: { action: 'update_texts', scope: 'alerts' },
			requiredValue: referenceTypeValue,
			resourceKey: 'reference_types',
		});
		return permissionForAgencyId && permissionForReferenceType;
	}, [agencyIdValue, mePermissions, referenceTypeValue]);

	const isProposalAccepted = useMemo(() => {
		const isSameTitle = composeData?.pt?.title === titleValue;
		const isSameDescription = composeData?.pt?.description === descriptionValue;
		return isSameTitle && isSameDescription;
	}, [composeData?.pt?.description, composeData?.pt?.title, descriptionValue, titleValue]);

	//
	// C. Handle actions

	const handleAcceptProposal = () => {
		if (!composeData?.pt?.title) return;
		if (!composeData?.pt?.description) return;
		form.setValue('title', composeData?.pt?.title);
		form.setValue('description', composeData?.pt?.description);
	};

	//
	// D. Render components

	if (!hasPermissionToCreate && !hasPermissionToUpdateTexts) {
		return null;
	}

	return (
		<Section gap="md">
			<Surface variant="bordered" withBackground>

				<Section gap="md">
					{(hasPermissionToCreate || hasPermissionToUpdateTexts) && (
						<StandardFormController
							control={form.control}
							name="auto_texts"
							render={({ field }) => (
								<Switch
									checked={field.value}
									disabled={!hasPermissionToUpdateTexts}
									label={t('alerts:create.summary.auto_texts.label')}
									onChange={e => field.onChange(e.currentTarget.checked)}
								/>
							)}
						/>
					)}
					{(autoTextsValue && hasPermissionToCreate) && (
						<StandardFormController
							control={form.control}
							name="user_instructions"
							render={({ field }) => (
								<TextInput
									label={t('alerts:create.summary.user_instructions.label')}
									loading={isLoadingComposeData}
									onBlur={field.onBlur}
									onChange={e => field.onChange(e.currentTarget.value)}
									placeholder={t('alerts:create.summary.user_instructions.placeholder')}
									value={field.value ?? ''}
									w="100%"
								/>
							)}
						/>
					)}
				</Section>

				{(autoTextsValue && hasPermissionToCreate) && (
					<>

						<Divider lineStyle="dashed" />

						<Section>

							{composeData && (
								<Section gap="sm" padding="none">
									<Label size="md" variant="muted" caps>{t('alerts:create.summary.generate_text.title')}</Label>
									<Text weight="semibold">{composeData.pt?.title}</Text>
									<Text>{composeData.pt?.description}</Text>
									{!isProposalAccepted && <Inline onClick={handleAcceptProposal} dotted>{t('alerts:create.summary.generate_text.accept_proposal')}</Inline>}
								</Section>
							)}

							<LoadingThinking
								size="md"
								text={t('alerts:create.summary.generate_text.loading')}
								visible={isLoadingComposeData || isValidatingComposeData}
							/>

						</Section>

					</>
				)}

			</Surface>
		</Section>
	);
}
