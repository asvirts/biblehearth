import { hasLocalizedHubs, hubPath } from './navigation';

// The IDs are shared with the English topic collection. Local indexes group
// published studies by subject without implying a translated article exists.
const labels: Record<string, { pt: string; es: string }> = {
	anxiety: { pt: 'Ansiedade', es: 'Ansiedad' },
	depression: { pt: 'Depressão', es: 'Depresión' },
	faith: { pt: 'Fé', es: 'Fe' },
	family: { pt: 'Família', es: 'Familia' },
	fear: { pt: 'Medo', es: 'Miedo' },
	forgiveness: { pt: 'Perdão', es: 'Perdón' },
	friendship: { pt: 'Amizade', es: 'Amistad' },
	gratitude: { pt: 'Gratidão', es: 'Gratitud' },
	grief: { pt: 'Luto', es: 'Duelo' },
	healing: { pt: 'Cura', es: 'Sanidad' },
	hope: { pt: 'Esperança', es: 'Esperanza' },
	loneliness: { pt: 'Solidão', es: 'Soledad' },
	love: { pt: 'Amor', es: 'Amor' },
	marriage: { pt: 'Casamento', es: 'Matrimonio' },
	money: { pt: 'Dinheiro', es: 'Dinero' },
	parenting: { pt: 'Criação dos filhos', es: 'Crianza de los hijos' },
	patience: { pt: 'Paciência', es: 'Paciencia' },
	peace: { pt: 'Paz', es: 'Paz' },
	prayer: { pt: 'Oração', es: 'Oración' },
	protection: { pt: 'Proteção', es: 'Protección' },
	strength: { pt: 'Força', es: 'Fortaleza' },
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
