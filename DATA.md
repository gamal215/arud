# Test data provenance

Verses in `test/` are used only as inputs to check the scanner, with their bahr as a label.

| File | Verses | Where from | Author named |
| --- | --- | --- | --- |
| `test/verses.mjs`, `test/heldout.mjs` | 35 | typed from memory, classical lines | mostly |
| `test/bohoor.mjs` | 52 | bohoor.net, voweling as printed there | 9 named in the `poet` field (classical poets, plus Ahmad Shawqi, d. 1932), 43 not yet identified (`poet: null`) |
| `test/mizan.mjs`, `test/thin.mjs` | 25 | mizanalarab.com, ميزان الذهب chapters, voweling as printed there | not identified; many are anonymous teaching lines |
| `test/verify.mjs` | 10 | mizanalarab.com/meter/<n>, one famous verse per bahr, voweling as printed there | all 10 named (ذو الإصبع العدواني، النابغة الذبياني، أوس بن حجر، الحارث بن عباد، ابن القصار، ابن عبد ربه، أبو الفتح البستي، إبراهيم بن هرمة، أبو الحسن الحصري، الحطيئة) |

Classical poetry is public domain. The voweling (tashkeel) and any lines composed by the sites' own authors may not be. If you are a rights holder and want a line removed, open an issue and it will be replaced. Verses with no named author are on the list to be replaced with attributed public-domain verses. The verification set was added to answer that for the thinnest bohur: every verse in it is a known classical line with its poet.
