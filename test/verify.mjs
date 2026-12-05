// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 جمال أيمن (Gamal Ayman)

// Verification set: one famous verse per bahr, with the poet named, copied from ميزان العرب
// (mizanalarab.com/meter/<n>). Collected after the last round of fixes and never used to change a
// rule, so the score on this set is an honest estimate. The site's الهزج line split the word عدوان
// across the two halves; it is rejoined here. The السريع page had no example verse.
const M = (id) => 'https://mizanalarab.com/meter/' + id;
export const verify = [
  ['basit', 'تام', 'مَن يَفعَلِ الخَيرَ لا يَعدَم جَوازِيَهُ *** لا يَذهَبُ العُرفُ بَينَ اللَهِ وَالناسِ', M(3), 'الحطيئة'],
  ['hazaj', 'مجزوء', 'عذير الحي من عدوان *** كانوا حية الأرض', M(6), 'ذو الإصبع العدواني'],
  ['rajaz', 'تام', 'نَفسُ عِصامٍ سَوَّدَت عِصاما *** وَعَلَّمَتهُ الكَرَّ وَالإِقداما', M(7), 'النابغة الذبياني'],
  ['munsarih', 'تام', 'أَيَّتُها النَفسُ أَجمِلي جَزَعا *** إِنَّ الَّذي تَحذَرينَ قَد وَقَعا', M(10), 'أوس بن حجر'],
  ['khafif', 'تام', 'قَرِّبا مَربَطَ النَعامَةِ مِنّي *** لَقِحَت حَربُ وائِلٍ عَن حِيالِ', M(11), 'الحارث بن عباد'],
  ['mudari', 'مجزوء', 'أنا فِي يُمْنى يَديها *** وَهْيَ فِي يُسْرَى يَدَيَّهْ', M(12), 'ابن القصار'],
  ['muqtadab', 'مجزوء', 'هَلْ عَلَيَّ وَيْحَكُما *** إنْ لَهَوْتُ مِنْ حَرَجِ', M(13), 'ابن عبد ربه'],
  ['mujtath', 'مجزوء', 'إذا مِلكٌ لم يكُنْ ذا هِبَةْ *** فدعْهُ فدَولَتُهُ ذاهِبهْ', M(14), 'أبو الفتح البستي'],
  ['mutaqarib', 'تام', 'كَتارِكَةٍ بَيضَها بِالعَراءِ *** وَمُلبِسَةٍ بَيض أُخرى جَناحا', M(15), 'إبراهيم بن هرمة'],
  ['mutadarik', 'تام', 'يا ليلُ الصبُّ متى غدُه *** أقيامُ السَّاعةِ مَوْعِدُهُ', M(16), 'أبو الحسن الحصري'],
];
