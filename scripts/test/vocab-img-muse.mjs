// Nạp ảnh Muse (scripts/vocab-img/muse.mjs): tên tệp → khoá kho, bỏ nghĩa đã có ảnh AI / tệp đã chấm, sổ không ghi lượt giám khảo vắng mặt.
import fs from 'fs';
import assert from 'assert/strict';
import { keyIndex, plan, ledgerRows } from '../vocab-img/muse.mjs';

const lex = { "o'clock#adv": {}, 'account number#n': {}, 'cost#n': {}, 'cost#v': {} };
const key = keyIndex(lex);
assert.equal(key('o-clock__adv.png'), "o'clock#adv");
assert.equal(key('account-number__n.png'), 'account number#n');
assert.equal(key('cost__v.PNG'), 'cost#v');
assert.equal(key('nope__n.png'), null);
assert.equal(key('cost__n.txt'), null);
const files = ['account-number__n.png', 'cost__n.png', 'cost__v.png', 'o-clock__adv.png', 'zzz__n.png'].map(file => ({ file, sha: file }));
const p = plan(files, { lex, img: { items: { 'cost#n': { src: { tier: 'ai' } }, 'cost#v': { src: { tier: 'icon' } } } }, ledger: { items: { "o'clock#adv": { sha: 'o-clock__adv.png' } } } });
assert.deepEqual(Object.keys(p.keys), ['account number#n', 'cost#v']);
assert.deepEqual(Object.keys(p.bad), ['zzz__n.png']);
const rows = ledgerRows(p.keys, { 'account number#n': { pass: false, reasons: ['queue: vision judge unavailable'] }, 'cost#v': { pass: false, reasons: ['text: ABC'] } });
assert.deepEqual(rows, { 'cost#v': { file: 'cost__v.png', sha: 'cost__v.png', ok: false, why: 'text: ABC' } });
const wf = fs.readFileSync('.github/workflows/vocab-img-scene.yml', 'utf8'), job = wf.slice(wf.indexOf('\n  muse:'), wf.indexOf('\n  rejudge:'));
for (const s of ['persist-credentials: false', 'muse.mjs plan', 'muse.mjs targets', 'local_judge.py', 'name: vimg-fill-0muse']) assert.ok(job.includes(s), s);
assert.ok(!/BOT_DEPLOY_KEY|MEDIA4_DEPLOY_KEY/.test(job), 'job nạp không giữ khoá đẩy');
const pub = wf.slice(wf.indexOf('\n  fillpub:'), wf.indexOf('\n  labfeat:'));
for (const s of ['needs: [plan, fill, muse]', 'precheck.json', 'muse.mjs report', "&& 'Muse'", "if: github.event.inputs.mode != 'muse'"]) assert.ok(pub.includes(s), s);
console.log('✓ vocab-img-muse');
