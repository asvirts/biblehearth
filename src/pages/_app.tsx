import type { AppProps } from 'next/app';
import Head from 'next/head';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/react';
import { FooterDataContext } from '../components/FooterContext';
import type { PageEnvelope } from '../lib/page/envelope';
import '../styles/global.css';
import '../styles/scripture.css';

const EEA_UK_CH_REGIONS = [
	'AT',
	'BE',
	'BG',
	'HR',
	'CY',
	'CZ',
	'DK',
	'EE',
	'FI',
	'FR',
	'DE',
	'GR',
	'HU',
	'IS',
	'IE',
	'IT',
	'LV',
	'LI',
	'LT',
	'LU',
	'MT',
	'NL',
	'NO',
	'PL',
	'PT',
	'RO',
	'SK',
	'SI',
	'ES',
	'SE',
	'GB',
	'CH',
];

// Runs Consent Mode v2 default BEFORE loading gtag/js so EEA/UK/CH visitors and
// browsers sending Global Privacy Control or Do Not Track stay cookieless.
const GA4_AND_CONSENT_INIT = `(function(){var d=window.dataLayer=window.dataLayer||[];function gtag(){d.push(arguments)}window.gtag=gtag;var optOut=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';var denied={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};if(optOut){gtag('consent','default',denied);}else{gtag('consent','default',Object.assign({},denied,{region:${JSON.stringify(EEA_UK_CH_REGIONS)}}));gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});}gtag('js',new Date());gtag('config','G-E46EVPHNWB');var s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id=G-E46EVPHNWB';document.head.appendChild(s);})();`;

const CLARITY_INIT = `(function(c,l,a,r,i,t,y){if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1')return;c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script','y5ds69hyge');`;

export default function App({ Component, pageProps }: AppProps<Partial<PageEnvelope>>) {
	return (
		<FooterDataContext.Provider value={pageProps.footer || { topics: [], answers: [] }}>
			<Head>
				<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
			</Head>
			<Component {...pageProps} />
			<Script id="google-analytics" strategy="afterInteractive">
				{GA4_AND_CONSENT_INIT}
			</Script>
			<Script
				src="https://analytics.ahrefs.com/analytics.js"
				data-key="Ow9f9XAzFN0a0KPkYNrfKw"
				strategy="afterInteractive"
			/>
			<Script id="microsoft-clarity-init" strategy="afterInteractive">
				{CLARITY_INIT}
			</Script>
			<Analytics />
		</FooterDataContext.Provider>
	);
}
