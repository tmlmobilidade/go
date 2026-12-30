/* * */

import { rssFeedItem } from '@/components/RSSFeedItem/index.js';
import { rssFeed } from '@/components/RssXML/index.js';
import { type CreateRssFeedOptions, type RssRawItem } from '@/types/index.js';

/* * */

export * from '@/types/index.js';

/* * */

export function createRssFeed(rawItems: RssRawItem[], options: CreateRssFeedOptions): string {
	//

	//
	// A. Create XML items

	const itemsXml = rawItems.map((item) => {
		const publishDate = item.publishDate || item.publish_start_date || item.created_at;
		return rssFeedItem({
			contentHtml: item.contentHtml,
			description: item.summary || item.description || '',
			images: item.images,
			link: item.link || '',
			linkLabel: item.linkLabel,
			publishDate: publishDate ? new Date(publishDate).toUTCString() : undefined,
			title: item.title || '',
		});
	}).join('\n');

	//
	// B. Create and return XML feed

	const now = new Date().toUTCString();
	return rssFeed(itemsXml, {
		channelCopyright: options.copyright,
		channelDescription: options.description,
		channelDocs: 'https://www.rssboard.org/rss-specification',
		channelFeedSelfUrl: options.feedSelfUrl,
		channelGenerator: '@tmlmobilidade/rss',
		channelLanguage: 'pt-pt',
		channelLastBuildDate: now,
		channelLink: options.link,
		channelPubDate: now,
		channelTitle: options.title,
	});

	//
}
