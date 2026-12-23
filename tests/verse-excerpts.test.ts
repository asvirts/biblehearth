import assert from 'node:assert/strict';
import test from 'node:test';
import { sliceVerse, sliceVerses } from '../src/lib/bible/verses';

const mark = (verse: number) =>
	`<span class="yv-v" v="${verse}"></span><span class="yv-vlbl">${verse}</span>`;

const chapter = `<div><div class="p">${mark(1)}Pierwszy. ${mark(2)}Bądź dzielny, <span class="add">a on</span> umocni<span class="yv-n f"><span class="fr">27:2</span> <span class="ft">Lub: <span class="fqa">wesprze</span></span></span> twoje serce.</div><div class="s1 yv-h">Nagłówek</div><div class="q1">${mark(3)}Trzeci</div><div class="q2">i dalej.</div><div class="p">${mark(4)}Czwarty.</div></div>`;

test('an excerpt keeps the space the chapter prints after a marked word', () => {
	assert.equal(
		sliceVerses(chapter, '2', '2'),
		`<div><div class="p">${mark(2)}Bądź dzielny, <span class="add">a on</span> umocni twoje serce.</div></div>`,
	);
});

test('a range runs through its last verse, without headings or footnotes', () => {
	assert.equal(
		sliceVerses(chapter, '2', '3'),
		`<div><div class="p">${mark(2)}Bądź dzielny, <span class="add">a on</span> umocni twoje serce.</div><div class="q1">${mark(3)}Trzeci</div><div class="q2">i dalej.</div></div>`,
	);
});

test('a range is refused when either end has no marker or the ends are reversed', () => {
	assert.equal(sliceVerses(chapter, '3', '5'), null);
	assert.equal(sliceVerses(chapter, '0', '2'), null);
	assert.equal(sliceVerses(chapter, '3', '2'), null);
});

test('a single verse page still carries its footnotes', () => {
	assert.match(sliceVerse(chapter, '2') ?? '', /class="yv-n f"/);
});
