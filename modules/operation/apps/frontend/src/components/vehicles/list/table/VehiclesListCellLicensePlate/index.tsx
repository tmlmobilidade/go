/* * */

import { formatLicensePlate } from '@/utils/formatLicencePlate';
import { Tag } from '@tmlmobilidade/go-ui-components';

/* * */

export function VehiclesListCellLicensePlate({ value }: { value: string }) {
	return <Tag label={formatLicensePlate(value)} />;
}
