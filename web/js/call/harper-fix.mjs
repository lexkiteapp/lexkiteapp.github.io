// Harper (Apache-2.0, harper.js 3.2.0) sửa ngữ pháp tiếng Anh trên máy – MỘT nguồn cho worker (web/js/call/harper-worker.js) và bộ đo (scripts/feedback/eval.mjs, engine 'harper').
// Chỉ nhận loại lỗi ngữ pháp: bỏ chính tả/viết hoa/dấu câu (bản chữ ASR toàn chữ thường, tên riêng → báo nhầm). Đo trên gec-set: precision 1,0 · editP 0,973 · recall 0,264 (luật Call một mình: 0,20).
export const HARPER_V = '3.2.0';
export const KINDS = new Set(['Agreement', 'Grammar', 'Usage', 'WordChoice', 'Redundancy']);
/** Áp lần lượt gợi ý đầu của từng lỗi (tối đa 5 vòng) → câu đã sửa, hoặc null khi không có gì để sửa. */
export async function fixText(linter, text) {
  let t = String(text || ''), n = 0;
  for (let k = 0; k < 5; k++) {
    const f = (await linter.lint(t)).find(z => KINDS.has(z.lint_kind()) && z.suggestions().length);
    if (!f) break;
    t = await linter.applySuggestion(t, f, f.suggestions()[0]); n++;
  }
  return n ? t : null;
}
