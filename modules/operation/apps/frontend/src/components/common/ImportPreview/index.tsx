import { useVehiclesImportContext } from '@/components/vehicles/import/VehiclesImport.context'; import { translateFormValue } from '@/utils/translateFormValue'; import { Divider, Grid } from '@tmlmobilidade/ui';
import { Label, Section, ValueDisplay } from '@tmlmobilidade/go-ui-components';

/* * */

export function ImportPreview() {
	const { data } = useVehiclesImportContext();

	if (!data.importPreview || data.importPreview.length === 0) {
		return null;
	}

	// Number of vehicles to be created (provided by backend counters)
	const createdCount = data.counters.created;
	const updatedCount = data.counters.updated;

	// Show only UPDATE entries in the preview
	const updatesPreview = data.importPreview.filter(
		item => item.mode === 'UPDATE',
	);

	return (
		<Section gap="md">
			{/* Initial summary information */}

			<Label>Será criado {createdCount} veículo(s)</Label>
			<Label>Será atualizado {updatedCount} veículo(s)</Label>

			{updatesPreview.map((item, index) => {
				const vehicleId = item.vehicle._id ?? 'Unknown ID';
				const licensePlate = item.vehicle.license_plate ?? 'Unknown Plate';

				const changesEntries = item.changes
					? Object.entries(item.changes).filter(
						([key]) => key !== 'is_locked',
					)
					: [];

				return (
					<Section key={index}>
						<Grid columns="abc" gap="lg">
							<ValueDisplay
								label="Modo"
								value="Atualizar"
							/>

							<ValueDisplay
								label="Veículo"
								value={`#ID ${vehicleId} (${licensePlate})`}
							/>

							{changesEntries.length > 0 ? (changesEntries.map(([key, value]) => (
								<ValueDisplay
									key={key}
									label={key}
									value={(
										<>
											<span style={{ color: 'red' }}>
												Atual: {translateFormValue(key, value.oldValue)}
											</span>
											{' '} → {' '}
											<span style={{ color: 'green' }}>
												Novo: {translateFormValue(key, value.newValue)}
											</span>
										</>
									)}
								/>

							))
							) : (
								<ValueDisplay
									label="Alterações"
									value="Sem alterações"
								/>
							)}
						</Grid>
					</Section>

				);
			})}
			<Divider />
		</Section>

	);
}
