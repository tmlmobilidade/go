'use client';

import { API_REGISTRY, PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Changelog, type CreateChangelogDto, CreateChangelogSchema } from '@tmlmobilidade/go-types-core';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { fetchApiData, keepUrlParams, type StandardFormContextValue, useHandleAction, useMePermissions, useStandardForm, useStandardFormCapabilities } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { useChangelogListData } from '../list/use-changelog-list-data';
import { closeChangelogCreateModal } from './ChangelogCreate.modal';

/* * */

const ChangelogCreateFormContext = createContext<StandardFormContextValue<CreateChangelogDto> | undefined>(undefined);

/* * */

export function useChangelogCreateFormContext() {
	//

	const value = useContext(ChangelogCreateFormContext);
	if (!value) throw new Error('useChangelogCreateFormContext must be used within its provider');

	return value;
}

/* * */

export function ChangelogCreateFormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const router = useRouter();
	const { data: mePermissions } = useMePermissions();
	const { mutate } = useChangelogListData();
	const catalog = PermissionCatalog.all.changelogs;
	const canCreate = PermissionCatalog.hasPermission(mePermissions ?? [], catalog.scope, catalog.actions.update);

	//
	// B. Set up the draft form

	const { form, isDirty, isValid, unblock } = useStandardForm<CreateChangelogDto, typeof CreateChangelogSchema>({
		defaultValues: { items: [], scope: { type: 'platform' }, summary: '', title: '' },
		schema: CreateChangelogSchema,
	});

	//
	// C. Create and open the new draft

	const { action: handleCreate, isLoading: isCreating } = useHandleAction({
		fetchFn: () =>
			fetchApiData<Changelog>({
				body: CreateChangelogSchema.parse(form.getValues()),
				method: 'POST',
				url: API_REGISTRY.core.CHANGELOGS_LIST,
			}),
		onSuccess: (response) => {
			if (!response.data) return;
			form.reset();
			unblock();
			closeChangelogCreateModal();
			mutate();
			router.push(keepUrlParams(PAGE_REGISTRY.core.DEV_CHANGELOGS_DETAIL(response.data._id)));
		},
	});
	const capabilities = useStandardFormCapabilities({ create: { hasPermission: canCreate, isCreating: isCreating }, form: { isDirty, isValid } });

	//
	// D. Expose form state

	const value = useMemo(
		() => ({
			actions: { create: () => form.handleSubmit(() => handleCreate())() },
			capabilities,
			form,
			isDirty,
			isValid,
			status: { isCreating: isCreating },
			unblock,
		}),
		[capabilities, handleCreate, isCreating, form, isDirty, isValid, unblock],
	);

	return <ChangelogCreateFormContext.Provider value={value}>{children}</ChangelogCreateFormContext.Provider>;
}
