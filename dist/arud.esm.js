// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 جمال أيمن (Gamal Ayman)

// Arud (عروض): Arabic prosody. Scan a voweled verse, find the bahr, the feet and the qafiya.
// 1 = mutaharrik (voweled letter), 0 = sakin.

const SUN = 'تثدذرزسشصضطظلن';
const VOW = { '\u064E': 'a', '\u064F': 'u', '\u0650': 'i' };
const TAN = { '\u064B': 'a', '\u064C': 'u', '\u064D': 'i' };
const MARK = /[\u064B-\u065F\u0670]/;
const WORD_SPLIT = /[^\u0621-\u063A\u0640-\u065F\u0670\u0671]+/;
const LETTER = /[\u0621-\u063A\u0641-\u064A\u0671]/;

// words whose long vowel is not written: index of the letter after which a long vowel is pronounced
const WASL_NOUN = /^(?:ابن|ابنة|ابنت|امرؤ|امرئ|امرأ|اسم|اثن|است)/;
const SILENT_ALIF = { هذا: 0, هذي: 0, هذه: 0, هذان: 0, ذلك: 0, ذلكم: 0, لكن: 0, إله: 1, الرحمن: 4, أولئك: 2, هؤلاء: 0 };
// Words written with a letter that the reader leaves out: the waw of أولئك, the alif of مائة and the
// spare waw of عمرو. أولئك is read أُوْلَٰئِكَ, so its long a comes from the dagger alif over the lam.
const SILENT_LETTER = { أولئك: 1, أولئكم: 1, أولئكِ: 1, مائة: 1, عمرو: 3, عمروٍ: 3 };

const clusters = (word) => {
  const out = [];
  for (const ch of word) {
    if (ch === '\u0640') continue;
    if (LETTER.test(ch)) out.push({ c: ch === 'ٱ' ? 'ا' : ch, w: ch === 'ٱ', v: '', t: '', sh: 0, o: 0, dag: 0 });
    else if (out.length) {
      const l = out[out.length - 1];
      if (VOW[ch]) l.v = VOW[ch];
      else if (TAN[ch]) l.t = TAN[ch];
      else if (ch === '\u0651') l.sh = 1;
      else if (ch === '\u0652') l.o = 1;
      else if (ch === '\u0670') l.dag = 1;
    }
  }
  return out;
};

const bare = (l) => !l.v && !l.t && !l.sh && !l.o;
const isArticleAt = (L, i) =>
  L[i] && L[i].c === 'ا' && bare(L[i]) && L[i + 1] && L[i + 1].c === 'ل' && !L[i + 1].v && !L[i + 1].t && L[i + 2];

export const scan = (text, opt) => {
  const force = opt && opt.implied;
  const words = String(text).split(WORD_SPLIT).filter(Boolean);
  const u = [];
  let need = 0, marked = 0;
  const push = (b, ch, x) => u.push(Object.assign({ b, ch }, x));
  const dropWasl = () => {
    const last = u[u.length - 1];
    if (!last) return false;
    if (last.b === 0) { if (last.mad) u.pop(); else last.b = 1; }
    return true;
  };
  // Whether the text is written in the "vowels marked, sukun left out" convention is a property of
  // the text, not of one word: a two-letter word like قُل carries no sukun at all.
  let gN = 0, gM = 0, gSuk = false;
  for (const w of words) {
    if (/\u0652/.test(w)) gSuk = true;
    const L = clusters(w), isM = (x) => x && bare(x) && 'اىوي'.includes(x.c);
    L.forEach((x, k) => { if (k > 0 && !isM(x) && !isM(L[k + 1]) && x.c !== 'ا') { gN++; if (!bare(x)) gM++; } });
  }
  const gImplied = !gSuk && gN > 0 && gM / gN >= 0.5;
  for (const w of words) {
    const L = clusters(w);
    const plain = w.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace('ٱ', 'ا');
    const wordVoweled = MARK.test(w);
    // Common printing convention: vowels are marked and sukun is left out. In such a word an
    // unmarked consonant is sakin, unless a long-vowel letter follows it or it starts the word.
    const isMad = (x) => x && bare(x) && 'اىوي'.includes(x.c);
    let consN = 0, consM = 0;
    L.forEach((x, k) => { if (k > 0 && !isMad(x) && !isMad(L[k + 1]) && !(x.c === 'ا')) { consN++; if (!bare(x)) consM++; } });
    const implied = force !== undefined ? force && wordVoweled : wordVoweled && (gImplied || (consN > 0 && consM / consN >= 0.5));
    if (!L.some((l) => l.dag)) {
      if (plain in SILENT_ALIF) L[SILENT_ALIF[plain]].dag = 1;
      else if (plain.length <= 5 && /لله$/.test(plain)) L[plain.length - 2 < L.length ? L.length - 2 : 0].dag = 1;
    }
    if (plain in SILENT_LETTER && L[SILENT_LETTER[plain]]) L[SILENT_LETTER[plain]].skip = 1;
    for (let i = 0; i < L.length; i++) {
      const l = L[i], p = L[i - 1], c = l.c;
      if (l.skip) continue;
      // hamzat wasl
      // A bare alif carrying kasra is hamzat wasl, and so is the alif of the nouns that always
      // take one (ابن، اسم، امرؤ، امرأة، اثنان ...). Both drop when something precedes them.
      const waslNoun = i <= 1 && WASL_NOUN.test(L.slice(i).map((x) => x.c).join('')) && (i === 0 || 'لبكوف'.includes(L[0].c));
      const waslHere = c === 'ا' && (l.w || waslNoun || (i <= 1 && !l.sh && !l.o && (l.v || l.t) && !l.dag && (i === 0 || 'لبكوف'.includes(L[0].c))) || (bare(l) && (
        (i === 0 && (isArticleAt(L, 0) || wordVoweled)) ||
        (i === 1 && 'وفبكلتس'.includes(L[0].c) && isArticleAt(L, 1)))));
      if (waslHere) {
        // After a prefix inside the same word the vowel is already there; only a word-initial
        // hamzat wasl borrows a vowel from the word before it.
        if (i === 0 && !dropWasl()) push(1, 'ا', { vow: 'i' });
        const lam = L[i + 1], nx = L[i + 2];
        if (lam && lam.c === 'ل' && !lam.v && !lam.t && nx) {
          lam.skip = 1;
          if (nx.sh || SUN.includes(nx.c)) nx.sh = 1;
          else { push(0, 'ل'); marked++; need++; }
        }
        continue;
      }
      if (i > 0 && 'اى'.includes(c) && l.t === 'a') { push(0, 'ن', { tan: 1 }); continue; }
      if (i > 0 && bare(l) && 'اىوي'.includes(c)) {
        const nx0 = L[i + 1];
        const beforeAlif = nx0 && nx0.c === 'ا' && bare(nx0);
        // The alif of waw al-jama'a (بَنَوا، عاهَدوا) is written but not pronounced: the waw is the long
        // vowel and the alif is dropped below. Any other و/ي before a bare alif is a consonant (تَوَاصَل، أَيَا).
        const wawJamaa = c === 'و' && beforeAlif && i + 1 === L.length - 1;
        if (beforeAlif && !wawJamaa) { push(1, c, { vow: 'a', guess: 1 }); continue; }
        if (c === 'ا' && p.c === 'و' && bare(p) && i === L.length - 1 && i >= 2) continue;
        push(0, c, { mad: 1 });
        continue;
      }
      if (c === 'آ') { push(1, 'أ', { vow: 'a' }); push(0, 'ا', { mad: 1 }); need++; marked++; continue; }
      const vow = l.t || l.v;
      need++;
      if (vow || l.o || l.sh) marked++;
      if (l.sh) { push(0, c); push(1, c, { vow: vow || 'a' }); }
      else if (l.o) push(0, c);
      else if (vow) push(1, c, { vow });
      else if (implied && i > 0 && u.length && u[u.length - 1].b === 1 && !(L[i + 1] && ((bare(L[i + 1]) && 'اىوي'.includes(L[i + 1].c)) || ('اى'.includes(L[i + 1].c) && L[i + 1].t === 'a')))) { push(0, c); marked++; }
      else push(1, c, { vow: 'a', guess: 1 });
      if (l.t) push(0, 'ن', { tan: 1 });
      if (l.dag) push(0, 'ا', { mad: 1 });
    }
  }
  const last = u[u.length - 1];
  if (last && last.guess) { last.b = 0; need--; }
  else if (last && last.b === 1) push(0, '', { virtual: 1, mad: 1 });
  return { units: u, bits: u.map((x) => x.b).join(''), voweled: need ? marked / need : 1 };
};

// ---------- meters ----------
// A set is a list of 'bits:name' options for one foot. The first option is the base form.
const set = (s) => s.split(' ').map((t, i) => { const [b, n, p] = t.split(':'); return { b, n, p: p !== undefined ? +p : i ? 0.01 : 0 }; });
const FA1 = '11010:فعولن 1101:فعول';
const MF = '1101010:مفاعيلن 110110:مفاعلن 110101:مفاعيل';
const MU = '1010110:مستفعلن 110110:متفعلن 101110:مفتعلن 11110:فعلتن';
const KA = '1110110:متفاعلن 1010110:مُتْفاعلن';
const FAL = '10110:فاعلن 1110:فعلن';
const KHB = '10110:فاعلن 1110:فعلن 1010:فاعل:0.4 110:فعْلن:0.4';
const FT = '1011010:فاعلاتن 111010:فعلاتن 101101:فاعلات';
const WA = '1101110:مفاعلتن 1101010:مفاعلْتن';
const MFO = '1010101:مفعولات 110101:مَعولات 101101:مفعلات';
const m = (key, name, forms) => ({ key, name, forms: forms.map(([label, s, a]) => ({ label, s: s.map(set), a: a.map(set) })) });

export const meters = [
  m('tawil', 'الطويل', [['تام', [FA1, MF, FA1, '110110:مفاعلن 1101010:مفاعيلن'], [FA1, MF, FA1, '1101010:مفاعيلن 110110:مفاعلن 11010:فعولن']]]),
  m('madid', 'المديد', [['تام', [FT, FAL, '10110:فاعلن 1110:فعلن'], [FT, FAL, '1011010:فاعلاتن 10110:فاعلن 1110:فعلن 101100:فاعلان']]]),
  m('basit', 'البسيط', [
    ['تام', [MU, FAL, MU, '1110:فعلن 10110:فاعلن 1010:فاعل'], [MU, FAL, MU, '1110:فعلن 10110:فاعلن 1010:فاعل 110:فعِلْ']],
    ['مجزوء', [MU, FAL, MU], [MU, FAL, MU + ' 11010:فعولن 10101100:مستفعلان']]]),
  m('wafir', 'الوافر', [['تام', [WA, WA, '11010:فعولن 1101110:مفاعلتن'], [WA, WA, '11010:فعولن 1101110:مفاعلتن 1101:فعول']]]),
  m('kamil', 'الكامل', [
    ['تام', [KA, KA, '1110110:متفاعلن 1010110:مُتْفاعلن 1110:متفا'], [KA, KA, '1110110:متفاعلن 1010110:مُتْفاعلن 1110:متفا 111010:متفاعل']],
    ['مجزوء', [KA, '1110110:متفاعلن 1010110:مُتْفاعلن'], [KA, '1110110:متفاعلن 1010110:مُتْفاعلن 11101100:متفاعلان']]]),
  m('hazaj', 'الهزج', [['مجزوء', ['1101010:مفاعيلن 110101:مفاعيل', '1101010:مفاعيلن'], ['1101010:مفاعيلن 110101:مفاعيل', '1101010:مفاعيلن 11010:فعولن']]]),
  m('rajaz', 'الرجز', [
    ['تام', [MU, MU, MU], [MU, MU, '1010110:مستفعلن 110110:متفعلن 101110:مفتعلن 101010:مستفعل']],
    ['مجزوء', [MU, MU], [MU, MU]]]),
  m('ramal', 'الرمل', [
    ['تام', [FT, FT, '1011010:فاعلاتن 10110:فاعلن 1110:فعلن'], [FT, FT, '1011010:فاعلاتن 10110:فاعلن 1110:فعلن 101100:فاعلان']],
    ['مجزوء', [FT, '1011010:فاعلاتن 10110:فاعلن 1110:فعلن'], [FT, '1011010:فاعلاتن 10110:فاعلن 1110:فعلن 101100:فاعلان']]]),
  m('sari', 'السريع', [['تام', [MU, MU, '10110:فاعلن 1110:فعلن 101010:مفعولن'], [MU, MU, '10110:فاعلن 1110:فعلن 101010:مفعولن']]]),
  m('munsarih', 'المنسرح', [['تام', [MU, MFO, '101110:مفتعلن 1010110:مستفعلن'], [MU, MFO, '101110:مفتعلن 1010110:مستفعلن 1010:مفعولْ']]]),
  m('khafif', 'الخفيف', [
    ['تام', [FT, '1010110:مستفعلن 110110:متفعلن', '1011010:فاعلاتن 111010:فعلاتن 1110:فعلن'], [FT, '1010110:مستفعلن 110110:متفعلن', '1011010:فاعلاتن 111010:فعلاتن 10110:فاعلن 1110:فعلن']],
    ['مجزوء', [FT, '1010110:مستفعلن 110110:متفعلن'], [FT, '1010110:مستفعلن 110110:متفعلن']]]),
  m('mudari', 'المضارع', [['مجزوء', ['1101010:مفاعيلن 110101:مفاعيل', FT], ['1101010:مفاعيلن 110101:مفاعيل', FT]]]),
  m('muqtadab', 'المقتضب', [['مجزوء', [MFO, '101110:مفتعلن'], [MFO, '101110:مفتعلن']]]),
  m('mujtath', 'المجتث', [['مجزوء', ['1010110:مستفعلن 110110:متفعلن', FT], ['1010110:مستفعلن 110110:متفعلن', FT]]]),
  m('mutaqarib', 'المتقارب', [['تام', [FA1, FA1, FA1, '11010:فعولن 1101:فعول 110:فعو'], [FA1, FA1, FA1, '11010:فعولن 110:فعو 1100:فعولْ 10:فَعْ']], ['مجزوء', [FA1, FA1], [FA1, FA1]]]),
  m('mutadarik', 'المتدارك', [['تام', [KHB, KHB, KHB, KHB], [KHB, KHB, KHB, KHB]], ['مجزوء', [KHB, KHB, KHB], [KHB, KHB, KHB]]]),
];

const product = (sets) => {
  let acc = [{ feet: [], pen: 0 }];
  for (const s of sets) acc = acc.flatMap((a) => s.map((o, i) => ({ feet: a.feet.concat(o), pen: a.pen + o.p })));
  return acc;
};

const align = (a, b) => {
  const n = a.length, k = b.length, d = [];
  for (let i = 0; i <= n; i++) { d[i] = [i]; }
  for (let j = 1; j <= k; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= k; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d;
};

// distance of scanned bits to a pattern and, per pattern position, the scanned index it lines up with
const fit = (bits, pat) => {
  const d = align(bits, pat);
  let i = bits.length, j = pat.length;
  const pos = new Array(pat.length + 1).fill(0);
  const bad = [];
  pos[j] = i;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (bits[i - 1] === pat[j - 1] ? 0 : 1)) {
      if (bits[i - 1] !== pat[j - 1]) bad.push(i - 1);
      i--; j--; pos[j] = i;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { bad.push(i - 1); i--; }
    else { j--; pos[j] = i; }
  }
  return { dist: d[bits.length][pat.length], pos, bad: bad.reverse() };
};

const bestFor = (bits, combos) => {
  let best = null;
  for (const c of combos) {
    const pat = c.feet.map((f) => f.b).join('');
    const d = align(bits, pat)[bits.length][pat.length] + c.pen;
    if (!best || d < best.d) best = { d, c, pat };
  }
  return best;
};

const combosOf = (form, part) => form.cache[part] || (form.cache[part] = product(part === 's' ? form.s : form.a));
meters.forEach((mt) => mt.forms.forEach((f) => { f.cache = {}; }));

const SEP = /\s*(?:\*{3}|…|\.{3}|\||\t)\s*/;
export const splitVerse = (text) => {
  const t = String(text).trim();
  if (SEP.test(t)) return t.split(SEP).filter(Boolean).slice(0, 2);
  const lines = t.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  return lines.slice(0, 2);
};

const hemistich = (sc, form, part, which) => {
  const b = bestFor(sc.bits, combosOf(form, which));
  const f = fit(sc.bits, b.pat);
  let at = 0;
  const feet = b.c.feet.map((ft) => {
    const from = f.pos[at] || 0, to = f.pos[at + ft.b.length];
    at += ft.b.length;
    const slice = sc.bits.slice(from, to);
    const dd = align(slice, ft.b);
    return { name: ft.n, pattern: ft.b, text: sc.units.slice(from, to).map((x) => x.ch).join(''), d: dd[slice.length][ft.b.length] };
  });
  const breaks = f.bad.map((i) => sc.units[Math.min(i, sc.units.length - 1)]).filter(Boolean).map((x) => x.ch).filter(Boolean);
  return { d: b.d, int: f.dist, feet, breaks };
};

// ---------- qafiya ----------
const CASE = { u: 'رفع', i: 'جر', a: 'نصب' };
export const qafiya = (units) => {
  const u = units;
  if (!u.length) return null;
  const sak = [];
  u.forEach((x, i) => { if (x.b === 0) sak.push(i); });
  const s1 = sak[sak.length - 1], s2 = sak.length > 1 ? sak[sak.length - 2] : 0;
  const start = Math.max(s2 - 1, 0);
  let k = u.length - 1, wasl = null;
  const last = u[k];
  if (last.virtual) { wasl = 'إشباع'; k--; }
  else if (last.tan) { wasl = 'تنوين'; k--; }
  else if (last.mad && k > 0 && u[k - 1].b === 1) { wasl = last.ch; k--; }
  if (wasl && wasl !== 'تنوين' && /^ه/.test(u[k].ch) && k > 0 && u[k].b === 1) { wasl = u[k].ch; k--; }
  const r = u[k];
  const prev = u[k - 1];
  return {
    text: u.slice(start).filter((x) => !x.virtual).map((x) => x.ch).join(''),
    rawi: r.ch,
    vowel: r.vow ? CASE[r.vow] : null,
    type: wasl ? 'مطلقة' : 'مقيدة',
    wasl,
    ridf: !!(prev && prev.mad && prev.b === 0),
    s1,
  };
};

// Which feet of a candidate do not hold, so a wrong answer shows where it went wrong.
const brief = (p) => ({ feet: p.feet.map((f) => f.name), edits: p.int, broken: p.feet.filter((f) => f.d).map((f) => ({ foot: f.name, edits: f.d })) });

const confOf = (d) => (d < 0.5 ? 0.95 : d < 1.5 ? 0.75 : d < 2.5 ? 0.55 : d < 3.5 ? 0.35 : 0.15);

/**
 * analyze(verse): verse is one string with the two halves split by *** | ... … or a tab,
 * or two lines, or a single half.
 */
const rankAll = (scans) => {
  const ranked = [];
  for (const mt of meters)
    for (const form of mt.forms) {
      let parts;
      if (scans.length >= 2) parts = [hemistich(scans[0], form, 'sadr', 's'), hemistich(scans[1], form, 'ajz', 'a')];
      else {
        const a = hemistich(scans[0], form, 'sadr', 's'), b = hemistich(scans[0], form, 'ajz', 'a');
        parts = [a.d <= b.d ? a : b];
      }
      ranked.push({ meter: mt.name, key: mt.key, form: form.label, d: parts.reduce((s, p) => s + p.d, 0), parts });
    }
  ranked.sort((a, b) => a.d - b.d);
  return ranked;
};

export const analyze = (verse) => {
  const halves = Array.isArray(verse) ? verse : splitVerse(verse);
  let scans = halves.map(scan);
  let vow = scans.length ? Math.min(...scans.map((s) => s.voweled)) : 0;
  let ranked = rankAll(scans);
  // Thin tashkeel: the sukun the writer left out is a guess, so try the other reading too and keep
  // whichever one actually fits a bahr. The reading as written wins ties.
  if (vow < 0.85) {
    for (const force of [false, true]) {
      const alt = halves.map((h) => scan(h, { implied: force }));
      if (alt.map((x) => x.bits).join() === scans.map((x) => x.bits).join()) continue;
      const r2 = rankAll(alt);
      if (r2[0].d < ranked[0].d - 0.001) { scans = alt; ranked = r2; vow = Math.min(...alt.map((x) => x.voweled)); }
    }
  }
  const seen = new Set(), cands = [];
  for (const r of ranked) if (!seen.has(r.key)) { seen.add(r.key); cands.push(r); }
  const top = cands[0], second = cands[1];
  let conf = confOf(top.d);
  const gap = Math.floor(second.d + 0.0001) - Math.floor(top.d + 0.0001);
  const ambiguous = gap < 2;
  if (gap < 1) conf = Math.min(conf, 0.5);
  else if (gap < 2) conf = Math.min(conf, 0.6);
  if (scans.length < 2) conf *= 0.85;
  if (vow < 0.5) conf = Math.min(conf, 0.3);
  else if (vow < 0.85) conf *= 0.8;
  const matched = conf >= 0.2;
  return {
    matched,
    meter: matched ? top.meter : null, key: matched ? top.key : null, form: matched ? top.form : null,
    closest: top.meter,
    confidence: Math.round(conf * 100) / 100,
    ambiguous,
    voweled: Math.round(vow * 100) / 100,
    warning: vow < 0.5 ? 'التشكيل ناقص، والنتيجة تخمين' : vow < 0.85 ? 'التشكيل جزئي' : null,
    halves: top.parts.map((p, i) => ({ bits: scans[i].bits, feet: p.feet, mismatches: p.int, breaks: p.breaks })),
    candidates: cands.slice(0, 3).map((c) => ({ meter: c.meter, key: c.key, form: c.form, distance: Math.round(c.d), sadr: brief(c.parts[0]), ajz: c.parts[1] ? brief(c.parts[1]) : null })),
    qafiya: scans.length ? qafiya(scans[scans.length - 1].units) : null,
  };
};
