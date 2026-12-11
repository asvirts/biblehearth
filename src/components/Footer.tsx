import { ABOUT_PATH, CONTACT_PATH, PRIVACY_PATH } from '../lib/site';
import { useFooterData } from './FooterContext';

const FOOTER_COPY = {
	en: {
		aria: 'Footer',
		read: 'Read',
		versions: 'Bible versions',
		votd: 'Verse of the day',
		studies: 'Chapter studies',
		languages: 'Languages',
		topics: 'Topics',
		allTopics: 'All topics',
		answers: 'Answers',
		allAnswers: 'All questions',
		site: 'This site',
		about: 'About BibleHearth',
		contact: 'Contact',
		attributions: 'Attributions',
		privacy: 'Privacy',
	},
	es: {
		aria: 'Pie de página',
		read: 'Leer',
		versions: 'Versiones de la Biblia',
		votd: 'Versículo del día',
		studies: 'Estudios por capítulo',
		languages: 'Idiomas',
		topics: 'Temas',
		allTopics: 'Todos los temas',
		answers: 'Respuestas',
		allAnswers: 'Todas las preguntas',
		site: 'Este sitio',
		about: 'Acerca de BibleHearth',
		contact: 'Contacto',
		attributions: 'Atribuciones',
		privacy: 'Privacidad',
	},
	pt: {
		aria: 'Rodapé',
		read: 'Ler',
		versions: 'Versões da Bíblia',
		votd: 'Versículo do dia',
		studies: 'Estudos por capítulo',
		languages: 'Idiomas',
		topics: 'Temas',
		allTopics: 'Todos os temas',
		answers: 'Respostas',
		allAnswers: 'Todas as perguntas',
		site: 'Este site',
		about: 'Sobre o BibleHearth',
		contact: 'Contato',
		attributions: 'Atribuições',
		privacy: 'Privacidade',
	},
} as const;

export default function Footer({ lang = 'en' }: { lang?: string }) {
	const { topics, answers } = useFooterData();
	const baseLang = lang.toLowerCase().split('-')[0] as keyof typeof FOOTER_COPY;
	const copy = FOOTER_COPY[baseLang] ?? FOOTER_COPY.en;
	return (
		<>
			<footer className="site-footer">
				<div className="wrap">
					<nav className="footer-nav" aria-label={copy.aria}>
						<div className="footer-col">
							<h2>{copy.read}</h2>
							<ul>
								<li>
									<a href="/versions">{copy.versions}</a>
								</li>
								<li>
									<a href="/verse-of-the-day">{copy.votd}</a>
								</li>
								<li>
									<a href="/study">{copy.studies}</a>
								</li>
							</ul>
						</div>
						<div className="footer-col">
							<h2>{copy.languages}</h2>
							<ul>
								<li>
									<a href="/study" hrefLang="en">
										English
									</a>
								</li>
								<li>
									<a href="/es/salmo" hrefLang="es">
										Español (Salmo)
									</a>
								</li>
								<li>
									<a href="/pt/salmo" hrefLang="pt">
										Português (Salmo)
									</a>
								</li>
							</ul>
						</div>
						<div className="footer-col">
							<h2>{copy.topics}</h2>
							<ul>
								{topics.slice(0, 5).map((topic) => (
									<li key={topic.id}>
										<a href={`/topics/${topic.id}`}>{topic.data.title}</a>
									</li>
								))}
								<li>
									<a href="/topics">{copy.allTopics}</a>
								</li>
							</ul>
						</div>
						<div className="footer-col">
							<h2>{copy.answers}</h2>
							<ul>
								{answers.slice(0, 5).map((answer) => (
									<li key={answer.id}>
										<a href={`/answers/${answer.id}`}>{answer.data.label}</a>
									</li>
								))}
								<li>
									<a href="/answers">{copy.allAnswers}</a>
								</li>
							</ul>
						</div>
						<div className="footer-col">
							<h2>{copy.site}</h2>
							<ul>
								<li>
									<a href={ABOUT_PATH}>{copy.about}</a>
								</li>
								<li>
									<a href={CONTACT_PATH}>{copy.contact}</a>
								</li>
								<li>
									<a href="/attributions">{copy.attributions}</a>
								</li>
								<li>
									<a href={PRIVACY_PATH}>{copy.privacy}</a>
								</li>
							</ul>
						</div>
					</nav>
					<p>
						{baseLang === 'es' ? (
							<>
								BibleHearth muestra Escrituras con licencia de la Plataforma YouVersion junto con el
								aviso de derechos de autor de cada editorial. Ver{' '}
								<a href="/attributions">atribuciones y licencias</a>.
							</>
						) : baseLang === 'pt' ? (
							<>
								O BibleHearth exibe Escrituras licenciadas pela Plataforma YouVersion junto com o
								aviso de direitos autorais exigido por cada editora. Veja{' '}
								<a href="/attributions">atribuições e licenças</a>.
							</>
						) : (
							<>
								BibleHearth displays licensed Scripture from the YouVersion Platform, with the
								publisher's required copyright notice on every reader page. Topic lists are selected
								by BibleHearth with help from two public-domain indexes: Nave's Topical Bible (1897)
								and Torrey's New Topical Textbook (1897). Commentary pages include Tyndale Open Study
								Notes under CC BY-SA 4.0, plus the public-domain works of Matthew Henry (1706) and
								Jamieson-Fausset-Brown (1871). See <a href="/attributions">attributions</a> for
								details.
							</>
						)}
					</p>
				</div>
			</footer>
		</>
	);
}
