#!/usr/bin/env node
// Self-test for the harness pure functions (no network, no bank reads).
// Run: node scripts/selftest.mjs
import assert from 'node:assert';
import { packQuestions, parseAiReply, compareVerdict } from './run-check.mjs';

const q = (id, key) => ({ id, question: 'Q?', options: ['a', 'b', 'c', 'd'], storedKey: key, explanation: 'E.' });

// Strict rule: pass ONLY on agree + sound explanation.
assert.equal(compareVerdict(q('X', 'B'), { answerLetter: 'B', explanationSound: true }).status, 'passed');
assert.equal(compareVerdict(q('X', 'B'), { answerLetter: 'B', explanationSound: false }).status, 'failed', 'agree + unsound explanation must FAIL');
assert.equal(compareVerdict(q('X', 'B'), { answerLetter: 'C', explanationSound: true }).status, 'failed', 'disagree must FAIL even with sound explanation');
assert.equal(compareVerdict(q('X', 'B'), { answerLetter: 'Z', explanationSound: true }).status, 'unparsed', 'non A-D letter is unparsed, never passed');
assert.equal(compareVerdict(q('X', 'B'), {}).status, 'unparsed');

// Reply parsing: fenced JSON, bare JSON, prose-wrapped JSON, garbage,
// and MULTIPLE separate arrays (one per question — B005/B007, 30 Nov 2026).
assert.deepEqual(parseAiReply('```json\n[{"id":"A","answerLetter":"B","explanationSound":true}]\n```'), [{ id: 'A', answerLetter: 'B', explanationSound: true }]);
assert.deepEqual(parseAiReply('Here you go: [{"id":"A","answerLetter":"C","explanationSound":false}] done.'), [{ id: 'A', answerLetter: 'C', explanationSound: false }]);
assert.deepEqual(
  parseAiReply('[{"id":"A","answerLetter":"B","explanationSound":true}] [{"id":"B","answerLetter":"C","explanationSound":false}]'),
  [{ id: 'A', answerLetter: 'B', explanationSound: true }, { id: 'B', answerLetter: 'C', explanationSound: false }],
);
assert.equal(parseAiReply('I cannot answer that.'), null);
assert.equal(parseAiReply(''), null);
assert.equal(parseAiReply('[{"id":"A",]'), null, 'unbalanced brackets stay unparsed, never guessed');

// Packing respects the 2000-char proxy limit (harness caps at 1900).
const many = Array.from({ length: 50 }, (_, i) => q(`Q${i}`, 'A'));
const packs = packQuestions(many);
assert.ok(packs.length > 1, '50 questions must split into several requests');
assert.equal(packs.flat().length, 50);
for (const p of packs) assert.ok(p.length >= 1);

console.log('selftest: all assertions passed.');
