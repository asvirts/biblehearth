import type { ChapterCommentary } from '../lib/commentary/api';
import { attributionLine } from '../lib/commentary/sources';
import { bookSlugFromUsfm } from '../lib/bible/usfm';

type Props = {
	entry: ChapterCommentary;
	bookUsfm: string;
	chapterId: string;
	reference: string;
	expanded?: boolean;
};

export default function CommentarySourceBlock(props: Props) {
	const { entry, bookUsfm, chapterId, reference, expanded = false } = props;
	const { source, introduction, notes } = entry;
	const bookSlug = bookSlugFromUsfm(bookUsfm);
	const noteCount = notes.length;
	return (
		<>
			<section className="commentary-source" id={`notes-${source.id}`}>
				<h3>
					{source.name} on {reference}
				</h3>
				<p className="source-byline">{source.byline}</p>
				<p className="source-about">{source.about}</p>

				{source.readingNote ? (
					<p className="source-reading-note">
						<strong>Before you start:</strong> {source.readingNote}
					</p>
				) : null}

				<details className="commentary-body" open={expanded}>
					<summary>
						{noteCount
							? `${introduction ? 'Chapter overview and ' : ''}${noteCount} ${noteCount === 1 ? 'note' : 'notes'} on ${reference}`
							: `Chapter overview of ${reference}`}
					</summary>

					{introduction ? (
						<div className="commentary-intro">
							<h4>What this chapter is doing</h4>
							{introduction.map((paragraph, i) => (
								<p key={i} dangerouslySetInnerHTML={{ __html: paragraph }} />
							))}
						</div>
					) : null}

					{notes.map((note, i) => (
						<div key={i} className="commentary-note">
							<h4>
								{note.verse > 0 ? (
									<a href={`/verse/${bookSlug}/${chapterId}/${note.verse}`}>Verse {note.verse}</a>
								) : (
									'On this chapter'
								)}
							</h4>
							{note.paragraphs.map((paragraph, i) => (
								<p key={i} dangerouslySetInnerHTML={{ __html: paragraph }} />
							))}
						</div>
					))}
				</details>

				<p className="commentary-attribution">
					{attributionLine(source)}{' '}
					<a href={source.license.url} rel="license nofollow noopener" target="_blank">
						{source.license.name}
						<span className="sr-only"> (opens in a new tab)</span>
					</a>
					{' · '}
					<a href={source.homepage} rel="nofollow noopener" target="_blank">
						Read {source.name} at the source
						<span className="sr-only"> (opens in a new tab)</span>
					</a>
				</p>
			</section>
		</>
	);
}
