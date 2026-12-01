// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 جمال أيمن (Gamal Ayman)

import { analyze } from './src/index.js';
import { thin } from './test/thin.mjs';
let ok = 0; const miss = [];
for (const r of thin) {
  const a = analyze(r.verse);
  if (a.key === r.key) ok++; else miss.push(r.key + '/' + r.form + ' -> ' + (a.key || 'null') + ' closest ' + a.closest + ' ' + a.confidence + ' | ' + r.verse);
}
console.log('thin ' + ok + '/' + thin.length);
for (const m of miss) console.log('  XX', m);
