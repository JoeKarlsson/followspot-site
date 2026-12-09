import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARAGRAPHS, buildPlan, demoSteps, norm, scriptWords, wordAt } from '../src/lib/demo-plan.mjs';

const words = scriptWords(PARAGRAPHS);
const plan = buildPlan(words, demoSteps(words), 330);
const positions = plan.filter((t) => t.to !== undefined).map((t) => t.to);

test('the highlight only ever moves forward and ends on the last word', () => {
	for (let i = 1; i < positions.length; i++) assert.ok(positions[i] > positions[i - 1], `moved back at tick ${i}`);
	assert.equal(positions.at(-1), words.length - 1);
});

test('an ad-lib and a pause never move the highlight', () => {
	assert.ok(plan.some((t) => t.hit === false));
	assert.ok(plan.some((t) => t.quiet));
	for (const t of plan.filter((t) => t.hit === false || t.quiet)) assert.equal(t.to, undefined);
});

test('a skip needs a second matching word before it jumps, and every word it lands on is the word said', () => {
	const skip = plan.filter((t) => t.note?.startsWith('Skipped'));
	assert.equal(skip[0].to, undefined);
	for (const t of skip.slice(1)) assert.equal(norm(words[t.to]), t.say);
	assert.ok(skip[1].to - positions[positions.indexOf(skip[1].to) - 1] > 1, 'the skip jumps over words');
});

test('every read step reads at least one word, so no step silently plays nothing', () => {
	for (const s of demoSteps(words).filter((s) => s.read)) assert.ok(s.read[0] <= s.read[1], `read ${s.read} is empty`);
});

test('a step naming a word that is not in the script fails loudly', () => {
	assert.throws(() => wordAt(words, 'teleprompter'), /No script word/);
});
