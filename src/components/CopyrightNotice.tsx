import type { BibleVersion } from '@youversion/platform-core';
import { stringsForLang } from '../lib/i18n/strings';

type Props = {
	lang?: string;
	version: Pick<BibleVersion, 'copyright' | 'info' | 'publisher_url' | 'title'>;
};

export default function CopyrightNotice(props: Props) {
	const { version, lang } = props;
	const notice =
		version.copyright ||
		version.info ||
		`${version.title} copyright information is provided by the publisher.`;
	return (
		<>
			<footer className="copyright">
				<p>{notice}</p>
				{version.publisher_url ? (
					<p>
						<a href={version.publisher_url} rel="noopener noreferrer">
							{stringsForLang(lang).reader.publisherInfo(version.title)}
						</a>
					</p>
				) : null}
			</footer>
		</>
	);
}
