import type { PageContext } from '../../lib/page/types';
import { READER_CACHE_CONTROL, setCacheControl } from '../../lib/http';

export async function loadPrivacy(context: PageContext) {
	setCacheControl(context.response, READER_CACHE_CONTROL);

	/*
	 * The date this policy last changed, kept by hand.
	 * Change it when the list of processors or consent behavior below changes.
	 */
	const UPDATED = new Date('2026-12-11T00:00:00Z');
	const updatedLabel = UPDATED.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		timeZone: 'UTC',
	});

	const title = 'Privacy Policy · What BibleHearth Measures';
	const description =
		'Learn what BibleHearth measures, which analytics services receive visit data, how Google Consent Mode v2 and GPC/DNT are honored, and how to block them.';

	const processors = [
		{
			name: 'Vercel',
			role: 'Hosting, and Web Analytics',
			collects:
				'Every request to this site passes through Vercel, which serves the pages and keeps ordinary server logs. Its Web Analytics records the page, the referrer, approximate location from the request, and the browser, operating system and device type.',
			cookies:
				'None. Vercel uses a hash of the incoming request to identify a visit and discards it after 24 hours.',
			policy: 'https://vercel.com/legal/privacy-notice',
			policyLabel: 'vercel.com/legal/privacy-notice',
		},
		{
			name: 'Google Analytics 4',
			role: 'Traffic measurement',
			collects:
				'Page views, referrers, approximate location, and browser and device information, used to see which pages are read and how people arrive.',
			cookies:
				'BibleHearth configures Google Consent Mode v2 with analytics_storage denied by default for visitors in the European Economic Area, the United Kingdom, and Switzerland, and for any browser sending Global Privacy Control (GPC) or Do Not Track (DNT). Ad storage and personalization are denied everywhere. Where analytics storage is granted outside those regions, GA4 sets first-party cookies named _ga and _ga_ followed by a property identifier.',
			policy: 'https://policies.google.com/privacy',
			policyLabel: 'policies.google.com/privacy',
		},
		{
			name: 'Microsoft Clarity',
			role: 'Session replay and heatmaps',
			collects:
				'Records pointer movement, clicks, scrolling, and where a reader stopped. This shows whether people reach the end of a chapter study or leave partway through. Clarity is skipped completely when your browser sends Global Privacy Control (GPC) or Do Not Track (DNT).',
			cookies:
				'Sets cookies named _clck and _clsk when loaded. Clarity applies its own consent mode by default to visitors in the European Economic Area, the United Kingdom, and Switzerland, setting no cookie for those readers unless the site passes a consent signal; BibleHearth passes none.',
			policy: 'https://www.microsoft.com/en-us/privacy/privacystatement',
			policyLabel: 'Microsoft Privacy Statement',
		},
		{
			name: 'Ahrefs Web Analytics',
			role: 'Traffic measurement',
			collects:
				'Page views and referrers, used alongside the search data the same account reports on.',
			cookies: 'None, according to Ahrefs, which describes the script as cookie-free.',
			policy: 'https://ahrefs.com/legal/privacy-policy',
			policyLabel: 'ahrefs.com/legal/privacy-policy',
		},
	] as const;

	return { site: context.site.toString(), UPDATED, updatedLabel, title, description, processors };
}
