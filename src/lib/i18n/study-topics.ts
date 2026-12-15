import { hasLocalizedHubs, hubPath } from './navigation';

// The IDs are shared with the English topic collection. Local indexes group
// published studies by subject without implying a translated article exists.
const labels: Record<string, { pt: string; es: string }> = {
	addiction: { pt: 'Vícios', es: 'Adicciones' },
	anger: { pt: 'Ira', es: 'Ira' },
	anxiety: { pt: 'Ansiedade', es: 'Ansiedad' },
	'death-of-a-loved-one': { pt: 'Perda de um ente querido', es: 'Pérdida de un ser querido' },
	depression: { pt: 'Depressão', es: 'Depresión' },
	doubt: { pt: 'Dúvida', es: 'Duda' },
	easter: { pt: 'Páscoa', es: 'Pascua' },
	faith: { pt: 'Fé', es: 'Fe' },
	family: { pt: 'Família', es: 'Familia' },
	fear: { pt: 'Medo', es: 'Miedo' },
	forgiveness: { pt: 'Perdão', es: 'Perdón' },
	friendship: { pt: 'Amizade', es: 'Amistad' },
	gratitude: { pt: 'Gratidão', es: 'Gratitud' },
	grief: { pt: 'Luto', es: 'Duelo' },
	healing: { pt: 'Cura', es: 'Sanidad' },
	heartbreak: { pt: 'Coração partido', es: 'Desamor' },
	hope: { pt: 'Esperança', es: 'Esperanza' },
	jealousy: { pt: 'Inveja e ciúme', es: 'Envidia y celos' },
	loneliness: { pt: 'Solidão', es: 'Soledad' },
	love: { pt: 'Amor', es: 'Amor' },
	marriage: { pt: 'Casamento', es: 'Matrimonio' },
	money: { pt: 'Dinheiro', es: 'Dinero' },
	'new-home': { pt: 'Casa nova', es: 'Hogar nuevo' },
	'new-year': { pt: 'Ano novo', es: 'Año nuevo' },
	overthinking: { pt: 'Pensamentos acelerados', es: 'Pensar demasiado' },
	parenting: { pt: 'Criação dos filhos', es: 'Crianza de los hijos' },
	patience: { pt: 'Paciência', es: 'Paciencia' },
	peace: { pt: 'Paz', es: 'Paz' },
	prayer: { pt: 'Oração', es: 'Oración' },
	protection: { pt: 'Proteção', es: 'Protección' },
	'self-worth': { pt: 'Valor próprio', es: 'Valor propio' },
	sleep: { pt: 'Sono', es: 'Sueño' },
	strength: { pt: 'Força', es: 'Fortaleza' },
	'strength-in-hard-times': { pt: 'Força em tempos difíceis', es: 'Fortaleza en tiempos difíciles' },
	surgery: { pt: 'Cirurgia', es: 'Cirugía' },
	temptation: { pt: 'Tentação', es: 'Tentación' },
	trust: { pt: 'Confiança', es: 'Confianza' },
	wisdom: { pt: 'Sabedoria', es: 'Sabiduría' },
	work: { pt: 'Trabalho', es: 'Trabajo' },
};

export function studyTopics(lang: string, refs: readonly { id: string }[]) {
	if (!hasLocalizedHubs(lang)) return [];
	return refs.flatMap(({ id }) => {
		const title = labels[id]?.[lang];
		return title ? [{ slug: id, title, href: `${hubPath(lang, '/topics')}#${id}` }] : [];
	});
}
