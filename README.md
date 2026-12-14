# Arud (عروض)

![Experimental Arabic prosody (arud) in JavaScript: scan a voweled verse, find the bahr and its feet, report the qafiya. No dependencies. — نسخة تجريبية](assets/screenshot.png)

[العربية](README.ar.md)

> Part of a set of small, dependency-free Arabic tools: **[أدوات عربية](https://gamal215.github.io/arabic-tools/)**.

> **Experimental.** A first working version, still being improved. On 26 voweled verses it had never seen it names the right bahr 20 times, and on 24 further verses it has never seen it gets 20. Treat its answer as a suggestion to check, not as authority. This file says exactly where it fails and why.

Arabic prosody in JavaScript. Give it a voweled verse and it scans the letters into mutaharrik/sakin, matches the 16 bohur with their usual zihafat and 'ilal, names the feet, shows where the meter breaks, and reports the qafiya. No dependencies. About 15.6 KB minified (about 4.5 KB gzipped). Works in the browser and in Node.

```js
import { analyze } from './arud.esm.js';

const r = analyze('قِفَا نَبْكِ مِنْ ذِكْرَى حَبِيبٍ وَمَنْزِلِ *** بِسِقْطِ اللِّوَى بَيْنَ الدَّخُولِ فَحَوْمَلِ');
r.meter;       // "الطويل"
r.form;        // "تام"
r.confidence;  // 0.95
r.halves[0].feet.map((f) => f.name); // ["فعولن", "مفاعيلن", "فعولن", "مفاعلن"]
r.qafiya;      // { text: "حومل", rawi: "ل", vowel: "جر", type: "مطلقة", wasl: "إشباع", ... }
```

There is no npm package. Use the files in `dist/` straight from this repo: download `dist/arud.esm.js` for `import`, or `dist/arud.min.js` for a script tag (`<script src="arud.min.js"></script>`, then `Arud.analyze(...)`).

## What it does

- Scans the written verse by the Khalil rules: sukun, tanween, shadda, long vowels, hamzat wasl (including the dropped alif of الـ, the silent lam before sun letters and the sakin lam of the moon letters, and the prefixes بالـ والـ), unwritten alifs (هذا, ذلك, لكن, الله, الرحمن, هذي ...), and the extra sakin at the end of each half.
- Fills in the sukun the writer left out. Texts that mark the vowels but not the sukuns (most of the web) would otherwise read every closed syllable as open. When at least half of the consonants that can carry a mark are marked, an unmarked consonant is read as sakin if the unit before it is mutaharrik and no long vowel or alif-tanween follows. With little or no tashkeel this is switched off and the result stays a guess.
- Matches each half against all 16 bohur, with the common zihafat and 'ilal in the last foot of the sadr (arud) and of the 'ajz (darb) handled separately.
- Returns the best bahr, the next two candidates, a confidence, and the feet with the letters inside each one.
- Reports mismatches and the letters where the verse leaves the pattern.
- Reports the qafiya: its text, the rawi, the rawi's vowel, mutlaqa or muqayyada, and the wasl.

## Honest limits

- It needs tashkeel. The ratio of voweled letters is returned as `voweled`. Below 85% the confidence is cut and a warning is set. Below 50% the result is a guess and confidence is capped at 0.3.
- Confidence is not a probability. It comes from how many edits separate the verse from the closest pattern, and how far ahead of the second bahr it is. Kamil and Rajaz, and Sari' and Rajaz, can share patterns, so close results are flagged `ambiguous: true` with the alternatives in `candidates`.
- Prose, or a verse that fits nothing, returns `matched: false` and `meter: null`. The nearest name is in `closest`.
- Scanning is by the letters you write. It does not know which words drop or add a long vowel beyond a short list. A wrong or missing vowel mark gives wrong bits.
- The qafiya `text` follows the formal rule (last two sakins and the vowel before the first). A pronoun ha at the end is read as wasl, which is right for words like يعانيها and wrong for a word whose root ends in ha.
- The meter tables were written from the standard descriptions of each bahr, then backed with copied verses for all 16 (see below). The verses are copied from two websites, not checked against a printed diwan, and the older 35 verses were typed from memory. A table that no verse happens to exercise can still be wrong.
- Some bohur genuinely share a pattern and no scanner can separate them from the letters alone. These are listed under Known overlaps.
- The majzu' forms are handled where they are common (Basit, Kamil, Rajaz, Ramal, Khafif, Hazaj, Mudari', Muqtadab, Mujtath, Mutadarik, Mutaqarib). A rare form that is not in the tables comes out as its closest relative, not as unknown.

## Accuracy on real verses

The sets are kept apart on purpose. Only the last two columns of the table matter for trust: whether a rule was ever adjusted while looking at that verse.

| Set | Verses | Right bahr | What it is |
| --- | --- | --- | --- |
| Tuning set (`test/verses.mjs`) | 21 | 21 | typed from memory; rules were fixed while looking at it |
| Held-out set (`test/heldout.mjs`) | 14 | 13 | added after tuning, never used to adjust rules |
| Bohoor set, dev half (`test/bohoor.mjs`) | 26 | 26 | copied from bohoor.net (see DATA.md); used to diagnose this round |
| Bohoor set, test half (`test/bohoor.mjs`) | 26 | 20 | copied from bohoor.net (see DATA.md); not looked at while changing rules |
| Mizan set (`test/mizan.mjs`) | 16 | 15 | copied from mizanalarab.com; added after the tuning, so not held out |
| Thin-meter set (`test/thin.mjs`) | 9 | 9 | more المضارع and المقتضب verses from the same source; also not held out |
| Verification set (`test/verify.mjs`) | 10 | 7 | one famous verse per bahr, poet named, copied from mizanalarab.com/meter; collected after the last round of fixes and never used to change a rule |

Only the sets that no rule was fitted to are an honest estimate: the bohoor test half (20 of 26, 77%), the held-out set (13 of 14) and the verification set (7 of 10). Together, 50 verses never used to adjust a rule: 40 right, 80%. The dev half is 26 of 26 because that is the half the fixes came from, and the tuning set is 21 of 21 for the same reason.

Coverage per bahr, all seven sets together. "Never tuned on" counts only the verses from the bohoor test half, the held-out set and the verification set, the ones no rule was fitted to:

| Bahr | Verses | Right | Never tuned on | Right |
| --- | --- | --- | --- | --- |
| الطويل | 11 | 11 | 6 | 6 |
| المديد | 7 | 6 | 2 | 2 |
| البسيط | 11 | 11 | 4 | 4 |
| الوافر | 8 | 7 | 3 | 2 |
| الكامل | 12 | 12 | 5 | 5 |
| الهزج | 4 | 3 | 2 | 1 |
| الرجز | 8 | 5 | 5 | 2 |
| الرمل | 7 | 7 | 4 | 4 |
| السريع | 5 | 5 | 1 | 1 |
| المنسرح | 5 | 4 | 2 | 1 |
| الخفيف | 9 | 8 | 5 | 4 |
| المضارع | 9 | 8 | 1 | 0 |
| المقتضب | 8 | 8 | 2 | 2 |
| المجتث | 5 | 4 | 2 | 1 |
| المتقارب | 7 | 6 | 4 | 3 |
| المتدارك | 6 | 6 | 2 | 2 |
| **Total** | **122** | **111** | **50** | **40** |

Every bahr now has verses behind it, but three are still thin on verses that were never tuned on: المضارع (1), السريع (1) and المنسرح (1). الرجز is the worst measured bahr: 2 of 5 independent verses, because a rajaz with a fully intact مستفعلن reads exactly like a سريع (see Known overlaps).

### Verses that still fail

Bohoor test half (6 of 26):

- الخفيف مجزوء: عتبُ ما للخيالِ ... -> الرمل, confidence 0.3. Only 43% of its letters carry a mark.
- الرجز: ما أقطعَ الآجالَ للآمالِ ... -> السريع, 0.48. Sari' and Rajaz share مستفعلن مستفعلن.
- الرجز: قد جبرَ الدينُ الإلهُ فجبر ... -> refused, 0.12. As copied the line scans 17 bits against 21 for a full rajaz, so the copy is probably a word short.
- المتقارب مجزوء: قفي وقفةً تعلمي ... -> المتدارك, 0.6. Its two halves scan 13 and 12 bits, so they cannot carry the same number of feet.
- المنسرح: كم من حنينٍ إليكَ مجلوبِ ... -> البسيط مجزوء, 0.5.
- الوافر مجزوء: كما لا ينقضي الأربُ ... -> الهزج, 0.4. The two are the same bits.

Verification set (3 of 10):

- الهزج: عذير الحي من عدوان ... -> refused. The line is copied without tashkeel (11% of its letters marked) and the engine will not guess.
- المضارع: أنا في يمنى يديها ... -> الرمل, 0.3. 44% tashkeel.
- المجتث: إذا ملكٌ لم يكن ذا هبة ... -> المتقارب, 0.4. 50% tashkeel.

Mizan set (1 of 16):

- المديد مجزوء: يا هلالًا فوق جيدِ غزالٍ ... -> الخفيف, 0.35. This may be a transcription error on my side; the line has more syllables than مجزوء المديد allows.

### Known overlaps

- الكامل and الرجز share 1010110 (متفاعلن = مستفعلن when the taf'ilah is hidden). This is why the Alfiyya line goes to Sari'.
- السريع and الرجز share مستفعلن مستفعلن.
- المجتث, مجزوء الكامل, مجزوء الرمل and مجزوء السريع can produce the same bits.
- المتدارك with خبن and الخفيف مجزوء share فاعلاتن-like feet; a two-foot متدارك scan cannot be told from a مجزوء خفيف.
- المضارع and المقتضب differ in the order of مفعولات and the short foot, and a short verse can read either way.

### Fixed in this round (0.3.0)

- A bare و before a word-final bare alif is waw al-jama'a: بَنَوا and عاهَدوا now end 110 and 10110, not 111 and 10111. Before, the waw was read as a guessed short vowel and the half came out a bit long.
- Words written with a letter the reader drops: the و of أولئك, the ا of مائة and the spare و of عمرو. أُولَئِكَ now scans 11011 (its long a comes from the dagger alif over the lam), مِائَة 111, عَمْرٌو 1010.
- A verification set of 10 verses with named poets, one per bahr, from mizanalarab.com/meter. Nothing was tuned on it; it exists so the score has an outside check.

### Fixed in the previous round

Scanning: hamzat wasl after a prefix no longer steals a vowel from the word before it (قُلْ لِابْنِ was being read as قُلِ لِّابْنِ); the alif of ابن، اسم، امرؤ، امرأة، اثنان and the اِ of اِفْتَعَلَ/اِسْتَفْعَلَ read as hamzat wasl; sun-letter assimilation after الـ even where the lam is not marked; the moon-letter lam read as sakin; بالـ والـ prefixes; bare و and ي before a bare alif read as consonants; هذي added to the silent-alif words.

Conventions: the sukun that a text leaves out is judged per text rather than per word, so a two-letter word like قُل is read as qul; when the tashkeel is thin the engine also tries the other reading (every unmarked consonant mutaharrik) and keeps whichever one fits a bahr.

Tables: خبن of مستفعلن corrected to 110110; a last-foot option for الخفيف; مجزوء forms added for الخفيف, البسيط, المتقارب and المتدارك; المتدارك foot options widened (10110, 1110, 1010, 110) with the three-letter feet penalised so a four-letter reading wins when both fit.

## API

| Function | What it does |
| --- | --- |
| `analyze(verse)` | Full result. `verse` is a string with halves split by `***`, `\|`, `...`, `…` or a tab, or two lines, or one half, or `[sadr, ajz]`. Each of `candidates` carries `sadr` and `ajz` with the foot names and `broken`, the feet that did not hold and by how many edits |
| `scan(text, opt)` | `{ bits, units, voweled }`. `bits` is a string of 1 (mutaharrik) and 0 (sakin). `opt.implied` forces the missing-sukun reading on or off |
| `qafiya(units)` | Qafiya from scanned units |
| `splitVerse(text)` | Split into halves |
| `meters` | The 16 meter definitions |

## Demo

Open `demo/index.html`, paste a verse, tap the button.

## Develop

```
npm install
npm test
npm run score:bohoor   # the 52-verse bohoor set, dev and test halves
npm run score:mizan    # the 16-verse mizan set
npm run score:thin     # the 9 extra المضارع and المقتضب verses
```

## Test data

Where each test verse came from, and which have a named poet, is in `DATA.md`. 43 of the 52 bohoor verses and all 25 mizan/thin verses have no identified author yet, and are due to be replaced.

## License

Apache-2.0. Copyright 2026 جمال أيمن (Gamal Ayman). See `LICENSE` and `NOTICE`.

You can use it, change it and ship it inside closed products. Keep the copyright notice and the `NOTICE` file, and say what you changed.

To cite it, `CITATION.cff` is in the repository root.

## الخطوط (الإصدار 0.2.0)

العرض التجريبي فيه منتقي خط: أميري، أميري قرآن، نوتو نسخ، أو خط النظام. الخطوط مجمّعة في `fonts/` فتعمل دون اتصال، وتحت SIL Open Font License 1.1 (انظر `NOTICE` و`fonts/OFL.txt`). الاختيار يُحفظ في المتصفح فقط. لا تغيير في الشيفرة أو النتائج.
