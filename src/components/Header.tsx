import { stringsForLang } from '../lib/i18n/strings';
import { hubPath } from '../lib/i18n/navigation';

type Props = {
	path?: string;
	activeNav?: 'study' | 'topics' | 'answers' | 'versions';
	lang?: string;
};

export default function Header({ path = '/', activeNav, lang = 'en' }: Props) {
	const t = stringsForLang(lang);
	const sections = ['study', 'topics', 'answers', 'versions'] as const;
	return (
		<>
			<header className="site-header">
				<div className="wrap header-inner">
					<a className="wordmark" href={hubPath(lang)}>
						<svg
							className="wordmark-mark"
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 64 64"
							width="36"
							height="36"
							aria-hidden="true"
							focusable="false"
						>
							<rect width="64" height="64" rx="14" fill="#F7F1E8" />
							<rect x="13" y="10" width="38" height="44" rx="6" fill="#2C2416" />
							<path
								fill="#F7F1E8"
								d="M21.5 48V27c0-7 4.4-11.5 10.5-11.5S42.5 20 42.5 27v21H21.5z"
							/>
							<path
								fill="#B54A2C"
								d="M24 38.5c0-6.5 5.2-10.2 8-16.5 2.8 6.3 8 10 8 16.5a8 8 0 1 1-16 0z"
							/>
							<path
								fill="#E8B45A"
								d="M28.2 39.2c0-3.6 2.6-5.6 3.8-9 1.2 3.4 3.8 5.4 3.8 9a3.8 3.8 0 1 1-7.6 0z"
							/>
						</svg>
						BibleHearth
					</a>
					<nav className="nav" aria-label={t.nav.primary}>
						{sections.map((section) => {
							const href = hubPath(lang, `/${section}`);
							const current = activeNav === section || path === href || path.startsWith(`${href}/`);
							return (
								<a key={section} href={href} aria-current={current ? 'page' : undefined}>
									{t.nav[section]}
								</a>
							);
						})}
					</nav>
				</div>
			</header>
		</>
	);
}
