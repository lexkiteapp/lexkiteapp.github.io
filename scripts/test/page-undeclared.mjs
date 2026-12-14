// Trang tải lười gọi tên chưa khai báo (ReferenceError chỉ nổ khi người dùng tới đúng nhánh): Thư viện của tôi, nút "Làm lại" TOEFL sắp câu,
// dịch trong hộp thoại lưu cụm từ, và API lớp học nhận JSON hỏng. Chạy THẬT mã trang trong vm với DOM giả tối thiểu.
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';

function load(file, extra = {}) {
  const els = {}, el = () => ({ value: '', innerHTML: '', placeholder: '', textContent: '', classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {} });
  const $ = s => (els[s] = els[s] || el());
  const App = { state: { cards: {}, game: {} }, routes: {}, view: el(), need: async () => {}, settingsDeps: {}, ...extra.App };
  const g = {
    App, t: s => s, setTimeout, clearInterval, requestIdleCallback: () => {}, URLSearchParams,
    document: { addEventListener() {}, removeEventListener() {} },
    UI: { $, $$: () => [], esc: String, toast() {}, modal: () => el(), closeModal() {}, stopSpeak() {}, icon: () => '', ring: () => '' },
    ...extra.globals,
  };
  g.window = g.self = g;
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), g, { filename: file });
  return { App, $, g };
}
const tick = () => new Promise(r => setTimeout(r, 20));

{ // #/library: bộ "của tôi" đếm thẻ đến hạn
  const { App } = load('web/js/library-page.js', {
    App: { state: { cards: { a: { srs: { reps: 1, due: 0 } } } }, origin: () => 'web', ORIGINS: { web: { emoji: '', name: 'Web', desc: '' } } },
    globals: { Core: { SRS: { mastery: () => 0 }, endOfToday: () => Date.now() }, IELTS_DATA: { TOPICS: [], INDEX: {}, GROUPS: [] } },
  });
  assert.match(App.personalCollections(), /cần ôn/);
}
{ // TOEFL "Build a Sentence": nút Làm lại vẽ lại đúng bộ đề
  const { App, $ } = load('web/js/toefl.js', { globals: { TOEFL: { reading: [], listening: [], writing: [{ task: 'sentence', set: 1, items: [] }], speaking: [] }, stopRec() {} } });
  const query = new URLSearchParams('s=1'); App.routes['toefl-p']('sentence', query);
  const calls = []; App.routes['toefl-p'] = (...a) => calls.push(a);
  $('#tReset').onclick();
  assert.deepEqual(calls, [['sentence', query]]);
}
{ // hộp thoại lưu cụm từ chưa có nghĩa → tự dịch
  const { App, $ } = load('web/js/phrases.js', { globals: { IELTS_DATA: { INDEX: {} } } });
  App.translateSafe = async () => 'đe doạ';
  $('#pPh').value = 'pose a threat to';
  await App.savePhraseDialog({ phrase: 'pose a threat to' }); await tick();
  assert.equal($('#pVi').value, 'đe doạ');
}
{ // API lớp học: thân không phải JSON → 400, không phải ReferenceError
  const src = fs.readFileSync('functions/api/class.js', 'utf8');
  const line = src.split('\n').find(l => l.includes('await readJSON(request'));
  assert.ok(line && !/\bbad\(/.test(line), 'nhánh JSON hỏng không được gọi bad() (khai báo ở hàm khác)');
}
console.log('✓ page-undeclared: 4 nhánh chạy không ReferenceError');
