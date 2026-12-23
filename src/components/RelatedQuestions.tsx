import type { AnswerRef } from '../lib/answers';
import type { Locale } from '../lib/i18n/locales';
import { answerPath } from '../lib/paths';

type Props = {
	heading: string;
	answers: readonly AnswerRef[];
	locale?: Locale;
};

export default function RelatedQuestions(props: Props) {
	const { heading, answers, locale } = props;
	return (
		<>
			{answers.length ? (
				<section className="chapter-topics">
					<h2>{heading}</h2>
					<ul className="topic-links">
						{answers.map((answer) => (
							<li key={answer.slug}>
								<a href={answerPath(answer.slug, locale)}>{answer.question}</a>
							</li>
						))}
					</ul>
				</section>
			) : null}
		</>
	);
}
