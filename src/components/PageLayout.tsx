import Head from 'next/head';
import { SITE_ORIGIN } from '../../site.config.mjs';
import type { PageProps } from '../lib/page/types';
import { absoluteMediaUrl, absoluteUrl } from '../lib/urls';
import { stringsForLang } from '../lib/i18n/strings';
import { hubAlternates, LANGUAGE_NAMES, STUDY_LANGUAGES } from '../lib/i18n/navigation';
import {
	DEFAULT_OG_IMAGE,
	OG_IMAGE_HEIGHT,
	OG_IMAGE_WIDTH,
	graphJsonLd,
	ogLocaleFor,
} from '../lib/seo';
import Header from './Header';
import Footer from './Footer';
import { useFooterData, type FooterData } from './FooterContext';
import Analytics from './Analytics';

const site = new URL(SITE_ORIGIN);
const dateString = (value: Date | string): string =>
	value instanceof Date ? value.toISOString() : new Date(value).toISOString();

/** Reuse page data for HTML metadata; verification strings are already public. */
export function pageMetadataElements(
	{
		title,
		description,
		canonicalPath,
		noindex,
		markdown,
		lang = 'en',
		alternates = hubAlternates(canonicalPath),
		image = DEFAULT_OG_IMAGE,
		imageWidth,
		imageHeight,
		imageAlt,
		prev,
		next,
		ogType = 'website',
		publishedTime,
		modifiedTime,
		jsonLd,
	}: PageProps,
	verification: FooterData['verification'] = {},
) {
	const t = stringsForLang(lang);
	const resolvedAlt = imageAlt ?? t.ogImageAlt;
	const canonical = canonicalPath ? absoluteUrl(site, canonicalPath) : undefined;
	const ogImage = absoluteMediaUrl(site, image);
	const resolvedWidth = imageWidth ?? (image === DEFAULT_OG_IMAGE ? OG_IMAGE_WIDTH : undefined);
	const resolvedHeight = imageHeight ?? (image === DEFAULT_OG_IMAGE ? OG_IMAGE_HEIGHT : undefined);
	const documents = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
	const unifiedSchema = graphJsonLd(site, documents);
	const english = alternates.find((entry) => entry.hreflang === 'en');
	const ogLocale = ogLocaleFor(lang);
	const ogLocaleAlternates = [
		...new Set(
			alternates.map((entry) => ogLocaleFor(entry.hreflang)).filter((code) => code !== ogLocale),
		),
	];
	return (
		<>
			<title>{title}</title>
			<meta name="description" content={description} />
			<meta name="theme-color" content="#f7f1e8" />
			<link rel="icon" href="/favicon.ico?v=2" sizes="32x32" />
			<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
			<link rel="icon" type="image/png" href="/favicon.png?v=2" sizes="32x32" />
			<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
			{verification?.bing ? <meta name="msvalidate.01" content={verification.bing} /> : null}
			{verification?.google ? (
				<meta name="google-site-verification" content={verification.google} />
			) : null}
			<meta
				name="robots"
				content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}
			/>
			{canonical ? <link rel="canonical" href={canonical} /> : null}
			{alternates.map((entry) => (
				<link
					key={entry.hreflang}
					rel="alternate"
					hrefLang={entry.hreflang}
					href={absoluteUrl(site, entry.href)}
				/>
			))}
			{english ? (
				<link rel="alternate" hrefLang="x-default" href={absoluteUrl(site, english.href)} />
			) : null}
			{prev ? <link rel="prev" href={absoluteUrl(site, prev)} /> : null}
			{next ? <link rel="next" href={absoluteUrl(site, next)} /> : null}
			{markdown && canonical ? (
				<link rel="alternate" type="text/markdown" href={`${canonical}.md`} />
			) : null}
			<link rel="describedby" href={absoluteUrl(site, '/llms.txt')} />
			<meta property="og:title" content={title} />
			<meta property="og:description" content={description} />
			{canonical ? <meta property="og:url" content={canonical} /> : null}
			<meta property="og:type" content={ogType} />
			{ogType === 'article' && publishedTime ? (
				<meta property="article:published_time" content={dateString(publishedTime)} />
			) : null}
			{ogType === 'article' && modifiedTime ? (
				<meta property="article:modified_time" content={dateString(modifiedTime)} />
			) : null}
			<meta property="og:site_name" content="BibleHearth" />
			<meta property="og:locale" content={ogLocale} />
			{ogLocaleAlternates.map((alt) => (
				<meta key={alt} property="og:locale:alternate" content={alt} />
			))}
			<meta property="og:image" content={ogImage} />
			{resolvedWidth ? <meta property="og:image:width" content={String(resolvedWidth)} /> : null}
			{resolvedHeight ? <meta property="og:image:height" content={String(resolvedHeight)} /> : null}
			<meta property="og:image:alt" content={resolvedAlt} />
			<meta name="twitter:card" content="summary_large_image" />
			<meta name="twitter:title" content={title} />
			<meta name="twitter:description" content={description} />
			<meta name="twitter:image" content={ogImage} />
			<meta name="twitter:image:alt" content={resolvedAlt} />
			{unifiedSchema ? (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(unifiedSchema).replaceAll('<', '\\u003c'),
					}}
				/>
			) : null}
		</>
	);
}

export function LanguageLinks({
	lang = 'en',
	alternates = [],
}: Pick<PageProps, 'lang' | 'alternates'>) {
	const paths = new Map(alternates.map(({ hreflang, href }) => [hreflang, href]));
	const languages = STUDY_LANGUAGES.filter((code) => paths.has(code));
	if (!paths.has(lang) || languages.length < 2) return null;
	return (
		<nav className="wrap language-links" aria-label={stringsForLang(lang).nav.languages}>
			{languages.map((code) =>
				code === lang ? (
					<span key={code} aria-current="page">
						{LANGUAGE_NAMES[code]}
					</span>
				) : (
					<a key={code} lang={code} hrefLang={code} href={paths.get(code)}>
						{LANGUAGE_NAMES[code]}
					</a>
				),
			)}
		</nav>
	);
}

export default function PageLayout(props: PageProps) {
	const { verification } = useFooterData();
	const t = stringsForLang(props.lang);
	const alternates = props.alternates ?? hubAlternates(props.canonicalPath);
	return (
		<>
			<Head>{pageMetadataElements({ ...props, alternates }, verification)}</Head>
			<a className="skip-link" href="#content">
				{t.skipToContent}
			</a>
			<Header path={props.canonicalPath} activeNav={props.activeNav} lang={props.lang} />
			<LanguageLinks lang={props.lang} alternates={alternates} />
			<main id="content" className="wrap page">
				{props.children}
			</main>
			<Footer lang={props.lang} />
			<Analytics />
		</>
	);
}
