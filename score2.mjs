// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 جمال أيمن (Gamal Ayman)

import { analyze } from './src/index.js';
import { mizan } from './test/mizan.mjs';
let ok = 0, amb = 0, none = 0; const miss = [];
for (const r of mizan) {
  const a = analyze(r.verse);
  const good = a.key === r.key;
  if (good) ok++; else miss.push(r.key + '/' + r.form + ' -> ' + (a.key || 'null') + ' (closest ' + a.closest + ', conf ' + a.confidence + ')');
  if (a.ambiguous) amb++;
  if (!a.matched) none++;
}
console.log('mizan (added after tuning, not held out) ' + ok + '/' + mizan.length, '| ambiguous', amb, '| refused', none);
for (const m of miss) console.log('  XX', m);
