// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 جمال أيمن (Gamal Ayman)

// Extra voweled verses for المضارع and المقتضب from the ميزان الذهب chapters on mizanalarab.com.
// Added after the tables were tuned, so scores here are NOT held out.
const P = 'https://mizanalarab.com/bab/1300037', Q = 'https://mizanalarab.com/bab/1300039';
export const thin = [
 ['mudari', 'مجزوء', 'أَرَى لِلصِّبَا وَدَاعًا *** وَمَا يَذْكُرُ اجْتِمَاعَا', P],
 ['mudari', 'مجزوء', 'كَأَنْ لَمْ يَكُنْ جَدِيرًا *** بِحِفْظِ الَّذِي أَضَاعَا', P],
 ['mudari', 'مجزوء', 'وَلَمْ يُصِبْنَا سُرُورًا *** وَلَمْ يُلْهِنَا سَمَاعَا', P],
 ['mudari', 'مجزوء', 'فَجَدِّدْ وِصَالَ صَبٍّ *** مَتَى تَعْصِهِ أَطَاعَا', P],
 ['mudari', 'مجزوء', 'وَإِنْ تَدْنُ مِنْهُ شِبْرًا *** يُقَرِّبْكَ مِنْهُ بَاعَا', P],
 ['muqtadab', 'مجزوء', 'أَمْ أَرَاكِ قَاتِلَتِي *** بِالدَّلَالِ وَالْغَنَجِ', Q],
 ['muqtadab', 'مجزوء', 'مَنْ لِحُسْنِ وَجْهِكِ مِنْ *** سُوءِ فِعْلِكِ السَّمِجِ', Q],
 ['muqtadab', 'مجزوء', 'عَاذِلَيَّ حَسْبُكُمَا *** قَدْ غَرِقْتُ فِي لُجَجِ', Q],
 ['muqtadab', 'مجزوء', 'هَلْ عَلَيَّ وَيْحَكُمَا *** إِنْ عَشِقْتُ مِنْ حَرَجِ', Q],
].map(([key, form, verse, src]) => ({ key, form, verse, src }));
