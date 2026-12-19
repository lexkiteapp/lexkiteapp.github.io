/* DET luyện tập – "Read and Select" (tự soạn, không chép đề thật): chọn mọi từ là TỪ TIẾNG ANH THẬT; từ giả viết giống tiếng Anh nhưng không có nghĩa.
 * { w, real: 1|0, lv: 1..5 } – lv = độ khó (từ thật: độ hiếm; từ giả: độ "giống thật"). Chọn câu kế theo năng lực (web/js/det.js). */
(function (g) {
  const R = (lv, s) => s.split(' ').map(w => ({ w, real: 1, lv })), F = (lv, s) => s.split(' ').map(w => ({ w, real: 0, lv }));
  g.DET_RS = [
    ...R(1, 'house water happy market travel window friend simple garden kitchen'),
    ...R(2, 'borrow careful journey healthy ticket quarter honest improve neighbour crowded'),
    ...R(3, 'achieve benefit challenge reliable observe approach release consume enormous revenue'),
    ...R(4, 'ambiguous inevitable reluctant subtle mitigate coherent scrutiny volatile plausible tangible'),
    ...R(5, 'ubiquitous ephemeral obfuscate recalcitrant perfunctory laconic ineffable sycophant pernicious quixotic'),
    ...F(1, 'plorend trastic vennow glarbing snorrid'),
    ...F(2, 'quenfly dravish mortlap frenzule bondrick'),
    ...F(3, 'crelpish thrandle sundrave pomblet kressing'),
    ...F(4, 'ouldmark treffin jandrel wolkish brimpet'),
    ...F(5, 'stravine glomber fantrick merulent vostrial'),
  ];
})(typeof self !== 'undefined' ? self : this);
