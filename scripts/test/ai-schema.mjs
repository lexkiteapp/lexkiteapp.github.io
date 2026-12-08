// Test lược đồ JSON AI roleplay (CU4, functions/api/_aischema.js): ca xấu bị chặn · khoá lạ/điểm phát âm bị bỏ · máy khách nhận tín hiệu rơi về kịch bản
// · hạn mức 'rp' không đổi. Dữ liệu ca: scripts/ai-golden/roleplay.json → schema_cases. Chạy: node scripts/test/ai-schema.mjs (không mạng)
import fs from 'node:fs';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const rd = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const S = await import(new URL('../../functions/api/_aischema.js', import.meta.url));
const C = await import(new URL('../../functions/api/_aichain.js', import.meta.url));
const T = await import(new URL('../../functions/api/_aitask.js', import.meta.url));
const { cases = [], schema_cases: SC } = JSON.parse(rd('scripts/ai-golden/roleplay.json'));
ok(Array.isArray(SC) && SC.length >= 8 && cases.length > 0, 'roleplay.json có schema_cases');

// ---------- 1) Ca vàng: ok → giữ khoá biết, bỏ khoá lạ/phát âm; reject → null ----------
for (const c of SC) {
  const fit = S.fitFor(c.task, { lv: c.lv }), out = C.parseJSON(c.out), r = out && fit(out);
  if (c.expect === 'reject') { ok(!r, `${c.id}: phải bị chặn`); continue; }
  ok(!!r, `${c.id}: phải qua`); if (!r) continue;
  for (const k of c.dropped || []) ok(!(k in r), `${c.id}: khoá "${k}" phải bị bỏ`);
  ok(!Object.keys(r).some(k => S.PRON_KEY.test(k)), `${c.id}: không còn khoá phát âm`);
  ok(Object.keys(r).every(k => ['reply', 'advance', 'goal_status', 'next_action', 'confidence', 'correction', 'natural', 'polite', 'clarity', 'grammar', 'summary', 'rewrites'].includes(k)), `${c.id}: chỉ khoá trong lược đồ`);
}
// ---------- 2) Chi tiết lược đồ ----------
{ const f = S.fitRp, a = f({ reply: 'x'.repeat(900) }, 'A1'), b = f({ reply: 'x'.repeat(900) }, 'C1');
  ok(a.reply.length === 160 && b.reply.length === 400, 'trần reply theo CEFR (A1 160 · C1 400)');
  ok(f({ reply: 'Hi' }).advance === true && f({ reply: 'Hi', next_action: 'retry' }).advance === false && f({ reply: 'Hi', next_action: 'hint' }).advance === false && f({ reply: 'Hi', next_action: 'finish' }).advance === true, 'advance suy từ next_action (máy khách cũ đọc advance)');
  ok(f({ reply: 'Hi', advance: false, next_action: 'continue' }).advance === false, 'advance tường minh của model được giữ');
  ok(!('goal_status' in f({ reply: 'Hi', goal_status: 'done', next_action: 'jump', confidence: 'sure' })), 'giá trị ngoài danh sách bị bỏ');
  ok(f({ reply: 'Hi', goal_status: ' MET ' }).goal_status === 'met', 'chuẩn hoá chữ hoa/khoảng trắng');
  ok(!('correction' in f({ reply: 'Hi', correction: { span: 'a' } })) && f({ reply: 'Hi', correction: { span: 'a', fixed: 'b', why: 'c' } }).correction.fixed === 'b', 'correction thiếu span/fixed bị bỏ (không chặn kết quả)');
  ok(f({ reply: '  ' }) === null && f(null) === null && f([]) === null && f('x') === null && f({ reply: 5 }) === null, 'reply rỗng/sai kiểu → null');
  ok(f({ reply: 'Hi\u0000\u0007 there' }).reply === 'Hi there', 'ký tự điều khiển bị gỡ');
  const k = S.fitCoach({ natural: 150, polite: '-3', clarity: '55', grammar: 'x', summary: 's', rewrites: [{ you: 'a', better: 'b' }, { you: 'a', better: 'b', why: '', meaning: '' }, 1, null, { you: 'c', better: 'd' }, { you: 'e', better: 'f' }] });
  ok(k.natural === 100 && !('polite' in k) && k.clarity === 55 && !('grammar' in k) && k.rewrites.length === 3, 'coach: ép 0–100, bỏ giá trị rác, ≤3 rewrites');
  ok(S.fitCoach({ confidence: 'high' }) === null, 'coach chỉ có confidence → rỗng → null');
  ok(S.pronKeys({ pronunciation_score: 1, ipa: 'x', reply: 'y' }).length === 2, 'pronKeys nhận ra khoá phát âm');
  ok(S.fitFor('grade') === undefined && S.fitFor('explain') === undefined && S.fitFor('import') === undefined && typeof S.fitFor('rp') === 'function' && typeof S.fitFor('legacy-rp') === 'function' && typeof S.fitFor('rpcoach') === 'function', 'chỉ rp/legacy-rp/rpcoach có lược đồ; grade/explain/import không đổi');
  ok(/pronunciation/.test(S.schemaNote('rp')) && /pronunciation/.test(S.schemaNote('rpcoach')) && S.schemaNote('grade') === '' && T.schemaNote === S.schemaNote, 'schemaNote: có lời cấm chấm phát âm, chỉ cho rp/rpcoach');
}
// ---------- 3) runChain: sai lược đồ → hết chuỗi → no-model (→ 429 busy → máy khách rơi về kịch bản) ----------
{ const mk = raw => ({ AI: { run: async () => ({ response: raw }) } });
  const run = (raw, fit) => C.runChain(mk(raw), 'sys', 'x JSON: {"reply": string (…)}', { rp: true, use: { gemini: false, groq: false, wai: true }, allowWeak: true, fit }).then(r => r, e => e);
  const log = console.log; console.log = () => {};
  const bad = await run('{"reply":"You are role-playing a workplace English conversation"}', S.fitFor('rp', { lv: 'B1' }));
  const good = await run('{"reply":"Hello there","advance":true,"pronunciation_score":9}', S.fitFor('rp', { lv: 'B1' }));
  const none = await run('{"reply":"Hello there","pronunciation_score":9}', undefined);
  console.log = log;
  ok(bad instanceof Error && bad.message === 'no-model', 'ca lộ prompt: chuỗi không trả kết quả → no-model');
  ok(good && good.out && good.out.reply === 'Hello there' && !('pronunciation_score' in good.out), 'ca tốt: qua và đã bỏ điểm phát âm');
  ok(none && none.out && 'pronunciation_score' in none.out, 'không có fit (grade/explain…): hành vi cũ không đổi');
}
// ---------- 4) ai.js: no-model → quota.busy (client rơi về kịch bản); hạn mức 'rp' đi qua 'chat', không đổi ----------
{ // ai.js / _aichain.js phải biên dịch được (lỗi cũ: chú thích cuối dòng nuốt dấu đóng try) – chép ra .mjs rồi node --check
  const { spawnSync } = await import('node:child_process'), os = await import('node:os'), path = await import('node:path'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aisch-'));
  for (const f of ['ai', '_aichain', '_aischema', '_aitask']) { const t = path.join(dir, f + '.mjs'); fs.writeFileSync(t, rd(`functions/api/${f}.js`)); const r = spawnSync(process.execPath, ['--check', t], { encoding: 'utf8' }); ok(r.status === 0, `${f}.js biên dịch được ${String(r.stderr).split('\n').find(l => /Error/.test(l)) || ''}`); }
  fs.rmSync(dir, { recursive: true, force: true });
}
{ const ai = rd('functions/api/ai.js'), q = rd('functions/api/_quota.js'), rp = rd('web/js/roleplay.js');
  ok(/rp \? 'chat'/.test(ai) && /fit: fitFor\(pick\.task, body\.rp\)/.test(ai) && /if \(e\.message !== 'no-model'\) throw e;[\s\S]{0,300}q\.busy\(\)/.test(ai), 'ai.js: rp → hạn mức chat · fit gắn vào runChain · no-model → q.busy()');
  ok(/chat:\s+\{ anon: \[10, 20\],\s+free: \[20, 60\],\s+ipx: 3,\s+store: 'd1',\s+providers: \['ai', 'gemini', 'groq'\], cost: 8 \}/.test(q), '_quota.js: hạn mức chat không đổi (10/20 · 20/60 · ipx 3 · cost 8)');
  ok(/r\.status === 429\) \{ UI\.quota\(j\); throw new Error\('QUOTA'\)/.test(rp) && /downgrade\(e\.message === 'QUOTA'/.test(rp) && /return scripted\(s, L, i, reply, retried\)/.test(rp), 'roleplay.js: 429 (kể cả busy) → hạ cấp về kịch bản soạn sẵn');
  ok(!/pronunciation_score|pronunc.*score/i.test(ai), 'ai.js không tự thêm điểm phát âm');
}
console.log(fails ? `✗ ai-schema: ${fails}/${n} lỗi` : `✓ ai-schema: ${n} kiểm tra`); process.exit(fails ? 1 : 0);
