import assert from 'node:assert/strict';
import test from 'node:test';
import { hasSeptuagintPsalms, upstreamReferences } from '../src/lib/bible/psalm-versions';

const RUSSIAN = 143;
const ENGLISH = 111;

test('Russian Bibles are asked for the psalm by the number they print', () => {
	assert.ok(hasSeptuagintPsalms(RUSSIAN));
	assert.deepEqual(upstreamReferences(RUSSIAN, 'PSA.91'), ['PSA.90']);
	assert.deepEqual(upstreamReferences(RUSSIAN, 'PSA.23'), ['PSA.22']);
	assert.deepEqual(upstreamReferences(RUSSIAN, 'PSA.51.12'), ['PSA.50.12']);
	assert.deepEqual(upstreamReferences(RUSSIAN, 'PSA.91.1-4'), ['PSA.90.1-4']);
});

test('psalms outside the shifted range keep their number', () => {
	for (const chapter of [1, 8, 148, 150]) {
		assert.deepEqual(upstreamReferences(RUSSIAN, `PSA.${chapter}`), [`PSA.${chapter}`]);
	}
});

test('a psalm the Greek splits is read from both halves', () => {
	assert.deepEqual(upstreamReferences(RUSSIAN, 'PSA.116'), ['PSA.114', 'PSA.115']);
	assert.deepEqual(upstreamReferences(RUSSIAN, 'PSA.147'), ['PSA.146', 'PSA.147']);
	assert.deepEqual(upstreamReferences(RUSSIAN, 'PSA.116.9'), ['PSA.114.9']);
	assert.deepEqual(upstreamReferences(RUSSIAN, 'PSA.116.10'), ['PSA.115.1']);
	assert.deepEqual(upstreamReferences(RUSSIAN, 'PSA.147.12'), ['PSA.147.1']);
});

test('other books and other translations are untouched', () => {
	assert.deepEqual(upstreamReferences(RUSSIAN, 'JHN.3.16'), ['JHN.3.16']);
	assert.ok(!hasSeptuagintPsalms(ENGLISH));
	assert.deepEqual(upstreamReferences(ENGLISH, 'PSA.91'), ['PSA.91']);
});
