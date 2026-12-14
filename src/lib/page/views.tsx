import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import type { PageKind } from './routes';

/**
 * Each page kind is code-split via `next/dynamic` (with SSR enabled by default)
 * so visiting one route never downloads the markup and helpers of the other 19 views.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const views: Record<PageKind, ComponentType<any>> = {
	Home: dynamic(() => import('../../views/editorial/Home').then((m) => m.Home)),
	LocalizedHub: dynamic(() =>
		import('../../views/editorial/LocalizedHub').then((m) => m.LocalizedHub),
	),
	Study: dynamic(() => import('../../views/editorial/Study').then((m) => m.Study)),
	TopicsIndex: dynamic(() =>
		import('../../views/editorial/TopicsIndex').then((m) => m.TopicsIndex),
	),
	TopicDetail: dynamic(() =>
		import('../../views/editorial/TopicDetail').then((m) => m.TopicDetail),
	),
	AnswersIndex: dynamic(() =>
		import('../../views/editorial/AnswersIndex').then((m) => m.AnswersIndex),
	),
	AnswerDetail: dynamic(() =>
		import('../../views/editorial/AnswerDetail').then((m) => m.AnswerDetail),
	),
	About: dynamic(() => import('../../views/editorial/About').then((m) => m.About)),
	Contact: dynamic(() => import('../../views/editorial/Contact').then((m) => m.Contact)),
	Privacy: dynamic(() => import('../../views/editorial/Privacy').then((m) => m.Privacy)),
	Attributions: dynamic(() =>
		import('../../views/editorial/Attributions').then((m) => m.Attributions),
	),
	StudyBook: dynamic(() =>
		import('../../views/readers/study-book').then((m) => m.renderStudyBook),
	),
	StudyChapter: dynamic(() =>
		import('../../views/readers/study-chapter').then((m) => m.renderStudyChapter),
	),
	Version: dynamic(() => import('../../views/readers/version').then((m) => m.renderVersion)),
	VersionBook: dynamic(() =>
		import('../../views/readers/version-book').then((m) => m.renderVersionBook),
	),
	VersionChapter: dynamic(() =>
		import('../../views/readers/version-chapter').then((m) => m.renderVersionChapter),
	),
	VersionVerse: dynamic(() =>
		import('../../views/readers/version-verse').then((m) => m.renderVersionVerse),
	),
	VerseHub: dynamic(() => import('../../views/readers/verse-hub').then((m) => m.renderVerseHub)),
	VerseOfTheDay: dynamic(() =>
		import('../../views/readers/verse-of-the-day').then((m) => m.renderVerseOfTheDay),
	),
	Versions: dynamic(() => import('../../views/readers/versions').then((m) => m.renderVersions)),
	NotFound: dynamic(() => import('../../views/readers/not-found').then((m) => m.renderNotFound)),
};
