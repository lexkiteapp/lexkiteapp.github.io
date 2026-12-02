#!/usr/bin/env node
// Tài khoản Cloudflare TRẢ PHÍ không bao giờ lọt vào Workers AI (02/12: $8,28 neuron trên tài khoản chính) – kể cả khi nằm trong secret CF_POOL / CF_ACCOUNT_2 và CF_ACCOUNT_1 để trống.
import fs from 'fs';
import { PAID_ACCOUNTS, isPaidAccount, assertFreeAccount } from '../lib/cf-paid-deny.mjs';
import { poolAccounts } from '../lib/cf-pool.mjs';
let n = 0; const ok = (c, m) => { if (!c) { console.error('✗ ' + m); process.exit(1); } n++; };
const MAIN = 'e34e14b7ab35eaf2b3d9d84fcce011f7', FREE1 = 'a'.repeat(32), FREE2 = 'b'.repeat(32);
ok(PAID_ACCOUNTS.has(MAIN) && isPaidAccount(MAIN.toUpperCase()), 'tài khoản chính nằm trong denylist (không phân biệt hoa/thường)');
let threw = false; try { assertFreeAccount(MAIN); } catch (e) { threw = !/tok|Bearer/i.test(e.message); } ok(threw, 'assertFreeAccount chặn tài khoản trả phí');
ok(assertFreeAccount(FREE1) === FREE1, 'tài khoản miễn phí đi qua');
const raw = `${FREE1}:t1\n${MAIN}:t2\n${FREE2}:t3`;
const a = poolAccounts({ CF_POOL: raw, VIMG_POOL_SKIP: '0' });   // CF_ACCOUNT_1 TRỐNG: vẫn phải loại tài khoản chính
ok(a.length === 2 && !a.some(x => isPaidAccount(x.acct)), 'poolAccounts loại tài khoản chính khi CF_ACCOUNT_1 trống');
const b = poolAccounts({ CF_POOL: `${FREE1}:t1`, CF_ACCOUNT_2: MAIN, CF_AI_TOKEN_2: 'x', VIMG_POOL_SKIP: '0' });
ok(b.length === 1 && b[0].acct === FREE1, 'CF_ACCOUNT_2 = tài khoản chính cũng bị loại');
// mọi nơi gọi …/ai/run/ trong scripts phải qua pool hoặc assertFreeAccount (không tự ghép tài khoản từ env)
const files = ['scripts/vocab-img/cf-direct.mjs', 'scripts/vocab-img/gen.mjs', 'scripts/video/library.mjs'];
for (const f of files) { const s = fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8'); ok(/assertFreeAccount\(/.test(s), f + ' gọi assertFreeAccount trước ai/run'); }
const gen = fs.readFileSync(new URL('../vocab-img/gen.mjs', import.meta.url), 'utf8');
ok(/id: 'main', max: 0, ok: \(\) => false/.test(gen), 'gen.mjs: nhà cung cấp «main» tắt cứng');
for (const w of fs.readdirSync(new URL('../../.github/workflows/', import.meta.url))) { const s = fs.readFileSync(new URL('../../.github/workflows/' + w, import.meta.url), 'utf8'); ok(!/^\s*VIMG_MAX_MAIN:\s*'?[1-9]/m.test(s) && !/^\s*CF_AI_TOKEN_1:/m.test(s), w + ': không bật nhà cung cấp tài khoản chính'); }
console.log(`✓ cf-paid-deny: ${n} kiểm`);
