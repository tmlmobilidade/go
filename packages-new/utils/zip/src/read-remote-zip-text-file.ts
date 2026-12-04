/* * */

import { Readable } from 'node:stream';
import { text } from 'node:stream/consumers';
import yauzl from 'yauzl';

/* * */

class HttpZipReader extends yauzl.RandomAccessReader {
	private tail?: Buffer;

	constructor(private readonly url: string, private readonly size: number) {
		super();
	}

	// eslint-disable-next-line @typescript-eslint/naming-convention -- yauzl requires this method name.
	override _readStreamForRange(start: number, end: number): Readable {
		return Readable.from([this.readRange(start, end)]);
	}

	private async readRange(start: number, end: number): Promise<Buffer> {
		// The initial ZIP trailer read usually contains the entire central directory.
		if (this.tail && start >= this.size - this.tail.length) {
			const offset = this.size - this.tail.length;
			return this.tail.subarray(start - offset, end - offset);
		}

		const response = await fetch(this.url, { headers: { Range: `bytes=${start}-${end - 1}` } });
		if (response.status !== 206 && !(response.status === 200 && start === 0 && end === this.size)) {
			await response.body?.cancel();
			throw new Error(`Could not read the requested ZIP range (HTTP ${response.status}).`);
		}

		const bytes = Buffer.from(await response.arrayBuffer());
		if (end === this.size && !this.tail) this.tail = bytes;
		return bytes;
	}
}

/**
 * Read one text entry from a remote ZIP without downloading unrelated entries.
 */
export async function readRemoteZipTextFile(url: string, size: number, fileName: string): Promise<string> {
	const archive = await yauzl.fromRandomAccessReaderPromise(new HttpZipReader(url, size), size);
	try {
		for await (const entry of archive.eachEntry()) {
			if (entry.fileName === fileName) return await text(await archive.openReadStreamPromise(entry));
		}
		throw new Error(`File ${fileName} was not found in the ZIP archive.`);
	} finally {
		archive.close();
	}
}
