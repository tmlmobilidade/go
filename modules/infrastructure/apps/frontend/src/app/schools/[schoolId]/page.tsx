/* * */

import { SchoolsDetail } from '@/components/schools/detail/SchoolsDetail';
import { SchoolsDetailFormContextProvider } from '@/components/schools/detail/SchoolsDetailForm.context';

/* * */

export default async function Page() {
	return (
		<SchoolsDetailFormContextProvider>
			<SchoolsDetail />
		</SchoolsDetailFormContextProvider>
	);
}
