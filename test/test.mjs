// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 جمال أيمن (Gamal Ayman)

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import { scan, analyze, splitVerse, meters } from '../src/index.js';
import { verses } from './verses.mjs';
import { heldout } from './heldout.mjs';
import { thin } from './thin.mjs';
import { verify } from './verify.mjs';

test('scan: basic rules', () => {
  assert.equal(scan('كَتَبَ').bits, '1110');       // three voweled letters + final virtual sakin
  assert.equal(scan('كِتَابٌ').bits, '11010');     // madd letter, tanween nun
  assert.equal(scan('مُحَمَّدٌ').bits, '110110');  // shadda gives 0 then 1
  assert.equal(scan('قَدْ').bits, '10');           // sukun
});
test('scan: hamzat wasl drops after a vowel and shortens a madd', () => {
  assert.equal(scan('فِي الْبَيْتِ').bits, '101010');
  assert.equal(scan('مِنْ الْبَيْتِ').bits, '1101010');
});
test('scan: sun letter lam is silent and the next letter doubles', () => {
  const s = scan('وَالشَّمْسُ');
  assert.deepEqual(s.units.slice(0, 4).map((u) => u.ch + u.b), ['و1', 'ش0', 'ش1', 'م0']);
});
test('scan: unwritten alif in هذا and الله', () => {
  assert.equal(scan('هَذَا').bits, '1010');
  assert.equal(scan('لِلَّهِ').bits, '101010');
});
test('scan: waw al-jamaa is a long vowel and its alif is silent', () => {
  assert.equal(scan('بَنَوا').bits, '110');
  assert.equal(scan('عَاهَدُوا').bits, '10110');
});
test('scan: letters written but not read', () => {
  assert.equal(scan('أُولَئِكَ').bits, '110110');  // the waw is silent, the long a is over the lam
  assert.equal(scan('مِائَة').bits, '110');        // the alif is silent
  assert.equal(scan('عَمْرٌو').bits, '1010');      // the spare waw is silent
});
test('scan: waw and ya before a bare alif inside a word stay consonants', () => {
  assert.equal(scan('تَوَاصَلَ').bits, '110110');
  assert.equal(scan('أَيَا').bits, '110');
});
test('splitVerse', () => {
  assert.deepEqual(splitVerse('أ *** ب'), ['أ', 'ب']);
  assert.deepEqual(splitVerse('أ\nب'), ['أ', 'ب']);
});
test('sixteen meters are defined', () => assert.equal(meters.length, 16));

const run = (set) => set.map(([k, , v]) => analyze(v).key === k);
test('tuning set: bahr', () => {
  const r = run(verses);
  assert.equal(r.filter(Boolean).length, verses.length);
});
test('held-out set: bahr (at least 12 of 14)', () => {
  const r = run(heldout);
  assert.ok(r.filter(Boolean).length >= 12, r.join());
});
test('verification set: bahr (at least 6 of 10)', () => {
  const r = verify.map(([k, , v]) => analyze(v).key === k);
  assert.ok(r.filter(Boolean).length >= 6, r.join());
});
test('rawi on the tuning set', () => {
  verses.forEach(([, , v, rawi]) => assert.equal(analyze(v).qafiya.rawi, rawi, v));
});
test('prose is not claimed as verse', () => {
  const r = analyze('ذَهَبْتُ إِلَى الْمَدْرَسَةِ فِي الصَّبَاحِ الْبَاكِرِ *** وَقَرَأْتُ الدَّرْسَ مَعَ الْأَصْدِقَاءِ');
  assert.equal(r.matched, false);
  assert.ok(r.confidence < 0.3);
});
test('no tashkeel lowers confidence and warns', () => {
  const r = analyze('قفا نبك من ذكرى حبيب ومنزل *** بسقط اللوى بين الدخول فحومل');
  assert.ok(r.confidence <= 0.3 && r.warning);
});
test('a broken verse reports where it breaks', () => {
  const r = analyze('قِفَا نَبْكِ مِنْ ذِكْرَى حَبِيبٍ وَمَنْزِلِ *** بِسِقْطِ اللِّوَى بَيْنَ الدَّخُولِ فَحَوْمَلٍ وَزِيَادَةٌ');
  assert.ok(r.halves[1].mismatches > 0);
});
test('browser bundle exposes global', () => {
  const code = fs.readFileSync(new URL('../dist/arud.min.js', import.meta.url), 'utf8');
  const g = new Function(code + ';return Arud;')();
  assert.equal(g.analyze(verses[0][2]).key, 'tawil');
});
test('each candidate says which foot broke', () => {
  const r = analyze('قِفَا نَبْكِ مِنْ ذِكْرَى حَبِيبٍ وَمَنْزِلِ *** بِسِقْطِ اللِّوَى بَيْنَ الدَّخُولِ فَحَوْمَلِ');
  const top = r.candidates[0], next = r.candidates[1];
  assert.deepEqual(top.sadr.broken, []);
  assert.ok(next.sadr.broken.length + next.ajz.broken.length > 0);
  assert.ok(next.sadr.broken.concat(next.ajz.broken).every((b) => typeof b.foot === 'string' && b.edits > 0));
});
test('thin meters: المضارع and المقتضب', () => {
  const bad = thin.filter((r) => analyze(r.verse).key !== r.key).map((r) => r.verse);
  assert.equal(bad.length, 0, bad.join(' | '));
});
