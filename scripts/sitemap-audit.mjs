#!/usr/bin/env node

import { readdir } from 'node:fs/promises';
import process from 'node:process';

const target = new URL(process.argv[2] ?? 'http://localhost:3000');

// Determine expected briefed locales from src/content/chapters (root = 'en', subdirs = locale codes).
const chapterEntries = await readdir(new URL('../src/content/chapters', import.meta.url), {
	withFileTypes: true,
});
const expectedLocales = new Set();
if (chapterEntries.some((entry) => entry.isFile() && entry.name.endsWith('.md'))) {
	expectedLocales.add('en');
}
for (const entry of chapterEntries) {
	if (entry.isDirectory()) {
		const files = await readdir(
			new URL(`../src/content/chapters/${entry.name}`, import.meta.url),
		);
		if (files.some((file) => file.endsWith('.md'))) {
			expectedLocales.add(entry.name);
		}
	}
}

const response = await fetch(new URL('/sitemap.xml', target));
if (!response.ok) {
	console.error(`${response.url} returned ${response.status}`);
	process.exit(1);
}

const xml = await response.text();
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
	(match) => new URL(unescapeXml(match[1].trim())).pathname,
);
const localePaths = paths.filter((path) => path.startsWith('/sitemap-locale/'));
const expected = [...expectedLocales].sort().map((code) => `/sitemap-locale/${code}.xml`);
const actualSet = new Set(localePaths);
const expectedSet = new Set(expected);
const missing = expected.filter((path) => !actualSet.has(path));
const unexpected = localePaths.filter((path) => !expectedSet.has(path));
const duplicates = localePaths.filter((path, index) => localePaths.indexOf(path) !== index);

if (missing.length > 0 || unexpected.length > 0 || duplicates.length > 0) {
	console.error(
		JSON.stringify(
			{
				briefedLocales: expected.length,
				localeSitemaps: localePaths.length,
				missing,
				unexpected,
				duplicates: [...new Set(duplicates)],
			},
			null,
			2,
		),
	);
	process.exit(1);
}

console.log(`${localePaths.length}/${expected.length} briefed locales are in the sitemap index.`);

function unescapeXml(value) {
	return value
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&quot;', '"')
		.replaceAll('&apos;', "'")
		.replaceAll('&amp;', '&');
}
