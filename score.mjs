// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 جمال أيمن (Gamal Ayman)

import { analyze, scan } from './src/index.js';
import { bohoor } from './test/bohoor.mjs';
const verbose = process.argv[2] === 'dev';
const agg = {};
for (const set of ['dev', 'test']) {
  let ok = 0, n = 0; const miss = [];
  for (const r of bohoor.filter((x) => x.set === set)) {
    const a = analyze(r.verse); n++;
    const good = a.key === r.key; if (good) ok++; else miss.push(r.key + '->' + a.key);
    if (verbose && set === 'dev') console.log(good ? 'OK' : 'XX', r.key, r.form, '->', a.key, a.form, a.confidence, 'vow', a.voweled, a.candidates.map((c) => c.key + c.distance).join(' '), '|', a.halves.map((h) => h.bits).join('/'));
  }
  console.log(set, ok + '/' + n, set === 'test' ? '(misses hidden)' : miss.join(' '));
}
