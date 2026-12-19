// #14 ROADMAP-17-12: "Tuần này bạn nhớ chắc N từ" (stats-page.js keptWords): thẻ ôn ≤ 7 ngày & độ nhớ FSRS hiện ≥ 90 %; cờ tắt khẩn cfg wkkept=0; đủ 14 bản dịch.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync('web/js/stats-page.js', 'utf8'), DAY = 864e5, NOW = Date.UTC(2026, 11, 19, 9);
const m = /const keptWords = [^\n]+/.exec(src); assert.ok(m, 'có keptWords');
const SRS = { retention: (s, now) => (s.r != null ? s.r : null) };
const kept = new Function('SRS', 'DAY', m[0] + '; return keptWords;')(SRS, DAY);
const c = (r, ago, reps = 3) => ({ srs: { r, last: NOW - ago * DAY, reps } });
assert.equal(kept({ a: c(0.95, 1), b: c(0.9, 6.9), c: c(0.89, 1), d: c(0.99, 8), e: c(0.95, 1, 0), f: { srs: { last: null } }, g: null }, NOW), 2, 'chỉ thẻ ôn ≤ 7 ngày, reps>0, nhớ ≥ 90 %');
assert.equal(kept({}, NOW) + kept(null, NOW), 0);
const mem = {}; const g = { localStorage: { getItem: k => (k in mem ? mem[k] : null) } };
const on = new Function('localStorage', m ? /const keptOn = [^\n]+/.exec(src)[0] + '; return keptOn;' : '')(g.localStorage);
assert.equal(on(), true, 'mặc định bật'); mem['lk.cfg'] = JSON.stringify({ v: { wkkept: '0' } }); assert.equal(on(), false, 'cfg wkkept=0 tắt'); mem['lk.wkkept'] = '1'; assert.equal(on(), true, 'ép bật');
assert.match(src, /keptOn\(\) && \(kept = keptWords\(state\.cards\)\) > 0/, 'nối dây ở weekSummary (không hiện số 0)');
for (const l of ['es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr']) { const s = fs.readFileSync(`i18n/ui/${l}/lazyui.js`, 'utf8'); assert.ok(s.includes('"Tuần này bạn nhớ chắc {n} từ":"') && /Tuần này bạn nhớ chắc \{n\} từ":"[^"]*\{n\}/.test(s), l + ' thiếu/ mất biến'); }
assert.ok(fs.readFileSync('web/js/i18n/en/lazyui.js', 'utf8').includes('Tuần này bạn nhớ chắc {n} từ'));
console.log('✓ week-kept');
// "Tuần này bạn đã nói N lượt" (spokenSince): cộng days[k].spoken từ thứ Hai; cờ tắt khẩn cfg wkspoken=0
{
  const grab = re => { const m = re.exec(src); assert.ok(m, 'thiếu ' + re); return m[0]; };
  const tk = d => d.toISOString().slice(0, 10);
  const f = new Function('todayKey', 'DAY', 'localStorage', grab(/const spokenOn = [^\n]+/) + '\n' + grab(/const spokenSince = [^\n]+/) + '; return { spokenOn, spokenSince };');
  const m2 = {}, ls = { getItem: k => (k in m2 ? m2[k] : null) }, F = f(tk, DAY, ls);
  const D = { [tk(new Date(NOW))]: { spoken: 3 }, [tk(new Date(NOW - DAY))]: { spoken: 4 }, [tk(new Date(NOW - 2 * DAY))]: { spoken: 10 }, x: {} };
  assert.equal(F.spokenSince(D, NOW, 2), 7, 'chỉ n ngày gần nhất'); assert.equal(F.spokenSince(D, NOW, 1), 3); assert.equal(F.spokenSince(null, NOW, 7), 0);
  assert.equal(F.spokenOn(), true); m2['lk.cfg'] = JSON.stringify({ v: { wkspoken: '0' } }); assert.equal(F.spokenOn(), false); m2['lk.wkspoken'] = '1'; assert.equal(F.spokenOn(), true);
  assert.match(src, /spokenOn\(\) && \(spk = spokenSince\(D, Date\.now\(\), dow \+ 1\)\) > 0/, 'nối dây, ẩn khi 0');
  for (const l of ['es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr']) assert.ok(/"Tuần này bạn đã nói \{n\} lượt":"[^"]*\{n\}/.test(fs.readFileSync(`i18n/ui/${l}/lazyui.js`, 'utf8')), l + ' thiếu/mất biến');
  console.log('✓ week-spoken');
}
