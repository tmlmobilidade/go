/* * */

import { docsLlms } from '@/lib/source';

/* * */

export const revalidate = false;

/* * */

export const GET = async () => {
	return (await docsLlms.serve('/llms-full.txt')) ?? new Response(null, { status: 404 });
};
