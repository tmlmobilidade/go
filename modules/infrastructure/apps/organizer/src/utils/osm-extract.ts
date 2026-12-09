/* * */

import { type GeoJson2dPosition, GeoJson2dPositionSchema } from '@tmlmobilidade/go-types-geo';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createWriteStream } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { pipeline } from 'node:stream/promises';

/* * */

export interface OsmMember {
	id: string
	role: string
}

export interface OsmTransitObject {
	id: string
	members: OsmMember[]
	position?: GeoJson2dPosition
	tags: Map<string, string>
}

/* * */

// Include platform ways and relations so a stop area with several platforms
// is recognized even when only some of its platforms are mapped as nodes.
const FILTERS = [
	'n/public_transport=stop_position,platform',
	'n/highway=bus_stop',
	'wr/public_transport=platform',
	'r/public_transport=stop_area',
	'r/route=bus',
];

function decodeOpl(value: string) {
	return value.replace(/%([0-9a-f]{1,6})%/gi, (_, codePoint: string) => String.fromCodePoint(Number.parseInt(codePoint, 16)));
}

function parseOpl(line: string): OsmTransitObject {
	// Osmium's Object Per Line format uses T for tags, M for relation members,
	// and x and y for longitude and latitude.
	const [id, ...fields] = line.split(' ');
	const attributes = new Map(fields.map(field => [field[0], field.slice(1)]));
	const tags = new Map<string, string>();
	const members: OsmMember[] = [];

	for (const tag of attributes.get('T')?.split(',') ?? []) {
		const separator = tag.indexOf('=');
		if (separator >= 0) tags.set(decodeOpl(tag.slice(0, separator)), decodeOpl(tag.slice(separator + 1)));
	}

	for (const member of attributes.get('M')?.split(',') ?? []) {
		const separator = member.indexOf('@');
		if (separator >= 0) members.push({ id: member.slice(0, separator), role: decodeOpl(member.slice(separator + 1)) });
	}

	const latitude = attributes.get('y');
	const longitude = attributes.get('x');
	const position = latitude && longitude ? GeoJson2dPositionSchema.parse([Number(longitude), Number(latitude)]) : undefined;

	return {
		id,
		members,
		position,
		tags,
	};
}

/**
 * Streams the transit objects from a local OSM snapshot. The route and stop-area
 * member lists carry the links the matcher needs.
 */
export async function* readOsmTransitObjects(pbfPath: string) {
	// Select only relevant objects and omit the extra objects referenced by them.
	const extractor = spawn('osmium', [
		'tags-filter',
		'--omit-referenced',
		'--output-format=opl,add_metadata=false',
		'--',
		pbfPath,
		...FILTERS,
	], { stdio: ['ignore', 'pipe', 'inherit'] });

	const lines = createInterface({ crlfDelay: Infinity, input: extractor.stdout });
	const exit = once(extractor, 'close');
	// Attach a handler immediately. A missing executable can reject before stdout closes.
	void exit.catch(() => {});

	try {
		for await (const line of lines) {
			if (line) yield parseOpl(line);
		}

		const [code, signal] = await exit;
		if (code !== 0) throw new Error(`Osmium extraction failed (${signal ?? code}).`);
	} finally {
		lines.close();
		if (extractor.exitCode === null && extractor.signalCode === null) extractor.kill();
	}
}

/**
 * Streams the regional extract to a temporary file for Osmium and removes it
 * after the import finishes or fails.
 */
export async function withOsmSnapshot(sourceUrl: string, useSnapshot: (path: string) => Promise<void>) {
	const directory = await mkdtemp(join(tmpdir(), 'go-stop-positions-import-'));
	try {
		const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(45 * 60 * 1000) });
		if (response.status !== 200 || !response.body) throw new Error(`OSM snapshot download failed (HTTP ${response.status}).`);

		const downloadedPath = join(directory, 'regional.osm.pbf');
		await pipeline(response.body, createWriteStream(downloadedPath));
		await useSnapshot(downloadedPath);
	} finally {
		await rm(directory, { force: true, recursive: true });
	}
}
