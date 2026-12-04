'use client';

/* * */

import { useFetchSearch } from 'fumadocs-core/search/client/fetch';
import { SearchDialog, SearchDialogClose, SearchDialogContent, SearchDialogHeader, SearchDialogIcon, SearchDialogInput, SearchDialogList, SearchDialogOverlay, type SharedProps } from 'fumadocs-ui/components/dialog/search';
import { useI18n } from 'fumadocs-ui/contexts/i18n';

/* * */

export default function DefaultSearchDialog(props: SharedProps) {
	const { locale } = useI18n();
	const client = useFetchSearch({
		api: `${process.env.NEXT_PUBLIC_BASE_PATH}/api/search`,
		locale,
	});

	return (
		<SearchDialog
			data={client.data}
			error={client.error}
			isLoading={client.isLoading}
			onSearchChange={client.onSearchChange}
			search={client.search}
			{...props}
		>
			<SearchDialogOverlay />
			<SearchDialogContent>
				<SearchDialogHeader>
					<SearchDialogIcon />
					<SearchDialogInput />
					<SearchDialogClose />
				</SearchDialogHeader>
				<SearchDialogList />
			</SearchDialogContent>
		</SearchDialog>
	);
}
