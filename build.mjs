// Copyright 2026 جمال أيمن (Gamal Ayman). SPDX-License-Identifier: Apache-2.0
import { build } from 'esbuild';
import fs from 'fs';
const banner = { js: '/* SPDX-License-Identifier: Apache-2.0 */\n/* Copyright 2026 جمال أيمن (Gamal Ayman) */' };
await build({ entryPoints: ['src/index.js'], outfile: 'dist/arud.min.js', bundle: true, minify: true, format: 'iife', globalName: 'Arud', target: 'es2018', banner });
await build({ entryPoints: ['src/index.js'], outfile: 'dist/arud.esm.min.js', minify: true, format: 'esm', target: 'es2018', banner });
fs.copyFileSync('src/index.js', 'dist/arud.esm.js');
for (const f of ['arud.min.js','arud.esm.min.js']) console.log(f, fs.statSync('dist/'+f).size,'bytes');
