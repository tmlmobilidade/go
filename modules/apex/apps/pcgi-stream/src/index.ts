/* * */

import { processPcgiTransactionEntity } from '@/task.js';
import { pcgiFileManager } from '@tmlmobilidade/go-interfaces-pcgi-file-manager';
import { pushUptime } from '@tmlmobilidade/go-utils-telemetry';

/* * */

(async function init() {
	//

	void pushUptime('apex', 'pcgi-stream', { status: 'up' });

	//
	// Watch for changes to the PCGI File Manager Transaction Entity
	// collection and process the documents immediately.

	const pcgiTransactionEntitiesCollection = await pcgiFileManager.fileManagement.transactionEntity.getCollection();
	const pcgiTransactionEntitiesChangeStream = pcgiTransactionEntitiesCollection.watch();
	pcgiTransactionEntitiesChangeStream.on('change', async (change) => {
		try {
			await processPcgiTransactionEntity(change);
			void pushUptime('apex', 'pcgi-stream', { status: 'up' });
		} catch (err) {
			void pushUptime('apex', 'pcgi-stream', { msg: 'stream failed', status: 'down' });
			throw err;
		}
	});

	//
})();
