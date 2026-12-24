// 🛡️ Cổng QA nội dung – kiểm các luật lõi (scripts/content-qa/lib.mjs) + cổng chạy thật trên repo đỏ khi gặp lỗi CỨNG.
// Chạy: node scripts/test/content-qa.mjs
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
import { pairOk, agree, trIssues, spot, cefrOver, ipaDoubleStress, viHomographs, viDup, verbDefOk, ipaOptR, ipaWeakCitation, usPrefixI, VI } from '../content-qa/lib.mjs';
import { normUK, arpaToIpa } from '../lexicon/ipa.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
// ✗/✓
ok(pairOk('It depends of the situation.', 'It depends on the situation.', 'on'), '✗/✓ hợp lệ');
ok(!pairOk('It depends on it.', 'It depends on it.') && !pairOk('', 'x') && !pairOk('a b', 'A  B'), '✗/✓: giống nhau / rỗng → loại');
ok(pairOk('It is cheap, however it is risky.', 'It is cheap; however, it is risky.'), '✗/✓: sửa dấu câu vẫn hợp lệ');
ok(!pairOk('I go to home.', 'I went home.', 'to'), '✗/✓: câu đúng phải chứa cụm đích');
// kiểm định 25/10/2026: lớp lỗi từ vựng
ok(ipaDoubleStress('halfway', '/ˈhæfˈweɪ/') && !ipaDoubleStress('halfway', '/ˌhæfˈweɪ/') && !ipaDoubleStress('take off', '/ˈteɪk ˈɒf/'), 'IPA: từ đơn 2 ˈ → lỗi; cụm được phép');
ok(viHomographs('to, lớn').join() === 'to' && !viHomographs('lớn, to lớn').length && !viHomographs('in (ấn), in ra', 'print').length, 'nghĩa vi trùng chữ tiếng Anh (to) → lỗi');
// biên/ngưỡng của lớp kiểm lõi (kiểm đột biến 22/12): mỗi dòng dưới đây khoá một chỗ hở đã thử phá mà test cũ không thấy
ok(VI.test('đ') && VI.test('Đường') && VI.test('ạ') && !VI.test('d') && !VI.test('école'), 'VI: có đ/ạ → tiếng Việt, d/é thường không');
for (const w of ['to', 'do', 'in', 'on', 'at', 'an', 'me', 'men', 'ban', 'pin', 'con', 'the', 'a', 'bar', 'photo', 'logic', 'framework']) ok(viHomographs(w).join() === w && viHomographs(w.toUpperCase()).join() === w, `nghĩa vi "${w}" trùng chữ tiếng Anh → lỗi`);
ok(!viHomographs('to', 'to').length && !viHomographs('Bar', 'bar').length && viHomographs('bar', 'foo').join() === 'bar', 'nghĩa vi trùng chính từ đầu mục (to/to) thì được');
ok(ipaOptR('/ˈnʌmbə(r)/') && !ipaOptR('/ˈnʌmbə/'), 'IPA Anh (r) tuỳ chọn → lỗi');
ok(ipaWeakCitation('in', '/ən/') && ipaWeakCitation('I', '/ə/') && !ipaWeakCitation('in', '/ɪn/') && !ipaWeakCitation('the', '/ðə/') && !ipaWeakCitation('in the end', '/ən/'), 'hư từ đầu mục dạng yếu → lỗi');
for (const [w, f] of [['in', 'ən'], ['i', 'ə'], ['do', 'də'], ['there', 'ðə'], ['there', 'ðər'], ['could', 'kəd'], ['should', 'ʃəd'], ['would', 'wəd'], ['must', 'məst'], ['that', 'ðət'], ['can', 'kən'], ['was', 'wəz'], ['were', 'wə'], ['were', 'wər'], ['have', 'həv'], ['have', 'əv'], ['has', 'həz'], ['had', 'həd'], ['them', 'ðəm'], ['us', 'əs'], ['am', 'əm'], ['are', 'ə'], ['are', 'ər'], ['at', 'ət'], ['for', 'fə'], ['for', 'fər'], ['from', 'frəm'], ['of', 'əv'], ['to', 'tə'], ['and', 'ən'], ['and', 'ənd'], ['but', 'bət'], ['as', 'əz'], ['than', 'ðən'], ['or', 'ə'], ['or', 'ər'], ['some', 'səm'], ['does', 'dəz'], ['shall', 'ʃəl'], ['an', 'ən'], ['your', 'jə'], ['you', 'jə']]) ok(ipaWeakCitation(w, '/' + f + '/') && ipaWeakCitation(w.toUpperCase(), f) && !ipaWeakCitation(w, '/xyz/'), `hư từ "${w}" dạng yếu /${f}/ → lỗi`);
ok(ipaWeakCitation('  and ', '/ən/') && ipaWeakCitation('in', '/ən /') && ipaWeakCitation('\tof\n', '/əv/') && !ipaWeakCitation('', '/ən/') && !ipaWeakCitation('in', ''), 'hư từ: khoảng trắng quanh từ/IPA vẫn bắt; rỗng thì không');
ok(usPrefixI('/rɪˈpɔːt/', '/riˈpɔːrt/') && !usPrefixI('/rɪˈpɔːt/', '/rɪˈpɔːrt/') && !usPrefixI('/riˈækt/', '/riˈækt/'), 'IPA Mỹ tiền tố /i/ ≠ Anh /ɪ/ → lỗi');
ok(usPrefixI('/bɪˈlɒŋ/', '/biˈlɔːŋ/') && usPrefixI('/dɪˈlaɪt/', '/diˈlaɪt/') && usPrefixI('/prɪˈpeə/', '/priˈper/') && !usPrefixI('/bɪˈlɒŋ/', '/bɪˈlɔːŋ/') && !usPrefixI('/tɪˈlɒŋ/', '/tiˈlɔːŋ/'), 'IPA Mỹ tiền tố b-/d-/pr- /i/ ≠ Anh /ɪ/ → lỗi; t- không thuộc luật');
ok(viDup('địa điểm tổ chức; địa điểm (tổ chức)') && !viDup('bài tập; nhiệm vụ'), 'nghĩa vi lặp khúc → lỗi');
ok(!verbDefOk('large brown animal with fur') && verbDefOk('to accept something unpleasant') && verbDefOk('(of animals) to sleep') && verbDefOk('used to express the future'), 'động từ phải có định nghĩa động từ');
ok(normUK('/sɪnts/', 'since') === '/sɪns/' && normUK('/ˈhwɪspə/', 'whisper') === '/ˈwɪspə/' && normUK('/streŋkθ/', 'strength') === '/streŋθ/' && normUK('/ɪŋˈkredɪbl/', 'incredible') === '/ɪnˈkredɪbl/' && normUK('/eɪ stəʊnz θrəʊ/', "a stone's throw") === '/ə stəʊnz θrəʊ/', 'IPA Anh: bỏ t/k chen, hw, ŋ đồng hoá, dạng mạnh hư từ giữa cụm');
ok(arpaToIpa('HH AE1 F W EY1') === 'hæfˈweɪ' && arpaToIpa('S AH1 M W AH1 T', 0) === 'ˈsʌmwʌt' && arpaToIpa('EH0 N EY1 B AH0 L') === 'ɪˈneɪbl', 'CMU → IPA Mỹ: 1 trọng âm chính theo ô Anh; EH0 đầu từ = ɪ');
// 2 giám khảo
ok(agree({ j: { 'gemini:gemini-3.6-flash': 5, 'llama:llama-3.3-70b': 4 } }).ok, '2 họ mô hình cùng ≥ 4, lệch ≤ 1 → đạt');
ok(!agree({ j: { 'gemini:a': 5, 'gemini:b': 5 } }).ok, 'cùng họ Gemini 2 lần ≠ độc lập → hàng duyệt');
ok(!agree({ j: { 'gemini:a': 5, 'llama:b': 3 } }).ok && !agree({ j: { 'gemini:a': 5 } }).ok && !agree(undefined).ok, 'có điểm < 4 / chỉ 1 giám khảo / không có → hàng duyệt');
const GO = 'gpt-oss:gpt-oss-120b', GO2 = 'gpt-oss:gpt-oss-20b', LL = 'llama:llama-3.3-70b-instruct-fp8-fast', GE = 'gemini:gemini-3.6-flash';
ok(!agree({ j: { [GE]: 4, [LL]: 3 } }).ok && agree({ j: { [GE]: 4, [LL]: 4 } }).ok && !agree({ j: { [GE]: 5, [LL]: 3 } }).ok, 'giám khảo: 4+3 → rớt (điểm < 4); 4+4 → đạt');
ok(!agree({ j: { [LL]: 5 } }).ok && !agree({ j: { [GE]: 5 } }).ok && !agree({ j: { [GO]: 5, [GO]: 5 } }).ok, 'giám khảo: một giám khảo đủ chuẩn → rớt');
ok(!agree({ j: { [GE]: 5, 'foo:bar': 5 } }).ok && !agree({ j: { [LL]: 5, 'llama:llama-guard-3-8b': 5 } }).ok && agree({ j: { [GE]: 5, [LL]: 5, 'foo:bar': 5 } }).ok, 'giám khảo mô hình nhỏ/lạ không được tính là giám khảo thứ hai');
ok(agree({ j: { [GO]: 5, [GO2]: 5 } }).ok && !agree({ j: { [GO]: 5, [GO2.replace('20b', '120b')]: 5 } }).ok, 'cặp gpt-oss 120b + 20b được tính là hai giám khảo');
// dịch
ok(trIssues('Score {n} points in [on] time', 'Đạt {n} điểm', 'es').length >= 2, 'dịch: lẫn tiếng Việt + mất ô [đáp án] bị bắt');
ok(trIssues('You have {n} words', 'Tienes palabras', 'es').includes('mất/thừa biến {x}'), 'dịch: mất biến {n}');
ok(trIssues('The meeting starts at 9 and ends at 11.', 'The meeting starts at 9 and ends at 11.', 'ja').some(x => /chữ viết|chưa dịch/.test(x)), 'dịch: ja chép nguyên tiếng Anh → bắt');
ok(!trIssues('The meeting starts at 9.', '会議は９時に始まります。', 'ja').length, 'dịch: ja đúng chữ viết, số toàn chiều rộng vẫn khớp');
ok(trIssues('Good answer here', 'Buena respuesta', 'es', { bt: 0.6 }).includes('dịch ngược < 0.8'), 'dịch: dịch ngược < 0.8 → loại');
ok(trIssues('Page 5 of 9', 'Página 5 de 8', 'es').includes('số không khớp') && !trIssues('Page 5 of 9', 'Página 5 de 9', 'es').includes('số không khớp') && !trIssues('Page 5 of 9', 'Página 9 de 5', 'es').length, 'dịch: số lệch → bắt; cùng số khác thứ tự thì được');
ok(trIssues('Hello', 'abcdefgh', 'zh').includes('sai chữ viết bản địa') && !trIssues('Hello', 'abcdefg', 'zh').includes('sai chữ viết bản địa'), 'dịch zh: 8 chữ Latin → sai chữ viết; 7 chữ thì chưa xét');
ok(trIssues('Hello', '会议会议ab' + 'cdef', 'zh').includes('sai chữ viết bản địa') && !trIssues('Hello', '会议会议会abcd', 'zh').includes('sai chữ viết bản địa') && !trIssues('Hello', '会议会议会议会议', 'zh').length, 'dịch zh: Han 4/10 → sai; 5/9 ≥ 50% → qua');
ok(!trIssues('Hello', '会议会议abcd', 'zh').includes('sai chữ viết bản địa') && trIssues('Hello', '会议会abcdef', 'zh').includes('sai chữ viết bản địa'), 'dịch zh: đúng 50% Han (4/8) qua, dưới (3/9) bắt');
ok(trIssues('abcdefghij abcdefghij abcd', 'abcdefghij abcdefghij abcd', 'es').includes('chưa dịch (giống bản gốc)') && !trIssues('abcdefghij abcdefghij abc', 'abcdefghij abcdefghij abc', 'es').length && !trIssues('abcdefghij abcdefghij abcd', 'abcdefghij abcdefghij abcd', 'en').length, 'dịch: bản chép lại dài 26 ký tự → bắt; 25 hoặc lang en thì không');
// kiểm mẫu ≥ 5%, sai > 2% → loại lô
ok(spot({ n: 200, checked: Array.from({ length: 10 }, () => ({ ok: true })) }).ok, 'lô 200 mục, soát 10 (5%), 0 sai → đạt');
ok(!spot({ n: 200, checked: Array.from({ length: 9 }, () => ({ ok: true })) }).ok, 'lô soát < 5% → chưa đạt');
ok(!spot({ n: 100, checked: [...Array.from({ length: 9 }, () => ({ ok: true })), { ok: false }] }).ok, 'sai 1/10 = 10% > 2% → loại lô');
ok(spot({ n: 210, checked: Array.from({ length: 10 }, () => ({ ok: true })) }).ok === false && spot({ n: 210, checked: Array.from({ length: 11 }, () => ({ ok: true })) }).ok && spot({ n: 1, checked: [{ ok: true }] }).ok && !spot({ n: 1, checked: [] }).ok, 'kiểm mẫu làm tròn LÊN: 210 mục cần 11 (không phải 10); tối thiểu 1');
// CEFR
const lex = new Map([['ubiquitous', 'C2'], ['coffee', 'A1']]);
ok(cefrOver('Coffee is ubiquitous.', 'A2', lex).join() === 'ubiquitous' && !cefrOver('Coffee please', 'A1', lex).length, 'CEFR: từ C2 trong bài A2 bị đánh dấu');
const lex2 = new Map([['hostel', 'B1'], ['tenure', 'B2'], ['coffee', 'A1']]);
ok(cefrOver('hostel', 'A2', lex2).length === 0 && cefrOver('tenure', 'A2', lex2).join() === 'tenure' && cefrOver('tenure', 'B1', lex2).length === 0 && cefrOver('tenure', 'A1', lex2).join() === 'tenure', 'CEFR: hơn 1 bậc thì được, hơn 2 bậc (B2 trong bài A2) bị đánh dấu');
ok(!cefrOver('Coffee is ubiquitous.', 'Z9', lex).length && !cefrOver('Coffee is ubiquitous.', undefined, lex).length && !cefrOver('Coffee is ubiquitous.', 'C1', lex).length && cefrOver('Coffee is ubiquitous.', 'B2', lex).join() === 'ubiquitous', 'CEFR: cấp bài không hợp lệ → bỏ qua; C2 trong bài C1 (1 bậc) qua, trong B2 bị đánh dấu');
// cổng chạy thật: repo hiện tại xanh; thêm thư mục nội dung chưa đăng ký / lô thiếu kiểm mẫu → đỏ (chạy trên bản sao tạm)
const run = cwd => { try { execFileSync('node', [path.join(cwd, 'scripts/content-qa/gate.mjs')], { cwd, stdio: 'pipe' }); return ''; } catch (e) { return String(e.stdout) + String(e.stderr); } };
ok(run(process.cwd()) === '', 'cổng QA xanh trên repo hiện tại');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cqa-'));
try {
  for (const d of ['scripts', 'content', 'package.json', 'functions/api/report.js']) fs.cpSync(d, path.join(tmp, d), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'web'), { recursive: true }); fs.cpSync('web/js', path.join(tmp, 'web/js'), { recursive: true }); fs.cpSync('web/i18n', path.join(tmp, 'web/i18n'), { recursive: true }); fs.cpSync('web/cpack', path.join(tmp, 'web/cpack'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'content/idioms-new'));
  fs.mkdirSync(path.join(tmp, 'content/qa/batches'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'content/qa/batches/t1.json'), JSON.stringify({ id: 't1', source: 'usage', n: 300, checked: [{ id: 'a', ok: true }], status: 'shipped' }));
  const out = run(tmp);
  ok(/content\/idioms-new chưa có/.test(out), 'thư mục nội dung mới chưa đăng ký → đỏ');
  ok(/t1\.json: kiểm mẫu 1\/15/.test(out), 'lô thiếu kiểm mẫu 5% mà chưa "rejected" → đỏ');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(fails ? `✗ content-qa test: ${fails}/${n} lỗi` : `✓ content-qa test: ${n} kiểm tra`); process.exit(fails ? 1 : 0);
