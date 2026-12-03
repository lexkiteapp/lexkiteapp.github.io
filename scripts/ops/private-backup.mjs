// Sao lưu file RIÊNG TƯ chỉ có trên máy chủ dự án (ACCOUNTS.local.md – sổ tài khoản/tên khoá, có email) ra Kho Drive dưới dạng MÃ HOÁ (docs/BACKUP.md §4).
// AES-256-GCM, khoá suy bằng HKDF-SHA256 từ DRIVE_ENC_KEY (info lexkite-private-v1, AAD private:<tên>) – cùng khoá gốc với sao lưu D1, Drive/CI chỉ thấy bản mã.
// File không bao giờ vào git; sổ của nó cũng KHÔNG vào repo (tên file + sha256 bản mã nằm ở ~/.config/lexkite/private-backups.json).
//   NODE_USE_ENV_PROXY=1 node scripts/ops/private-backup.mjs [ACCOUNTS.local.md …]          ← mã hoá + tải 2 bản lên Kho Drive
//   node scripts/ops/private-backup.mjs --decrypt <file.enc.json> [--out <file>]              ← giải mã NGOẠI TUYẾN (cần DRIVE_ENC_KEY hoặc ~/.config/lexkite/drive-enc-key)
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import zlib from 'zlib';
import { arg, sha256File, uploadTwoCopies, loadJson, saveJson } from './lib.mjs';

export const INFO = 'lexkite-private-v1';
const keyRaw = () => {
  const v = (process.env.DRIVE_ENC_KEY || (() => { try { return fs.readFileSync(path.join(os.homedir(), '.config/lexkite/drive-enc-key'), 'utf8'); } catch { return ''; } })()).trim();
  const raw = Buffer.from(v, 'base64'); if (raw.length !== 32) throw new Error('thiếu DRIVE_ENC_KEY (32 byte base64)'); return raw;
};
const derive = raw => Buffer.from(crypto.hkdfSync('sha256', raw, Buffer.alloc(0), Buffer.from(INFO), 32));
/** Mã hoá (thuần với khoá truyền vào): gzip → AES-256-GCM. → { v, alg, name, at, iv, tag, ct } (base64). */
export function seal(buf, name, raw = keyRaw()) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', derive(raw), iv); c.setAAD(Buffer.from('private:' + name));
  const ct = Buffer.concat([c.update(zlib.gzipSync(buf)), c.final()]);
  return { v: 1, alg: 'gzip+AES-256-GCM, HKDF-SHA256(DRIVE_ENC_KEY, info ' + INFO + '), AAD private:<name>', name, at: new Date().toISOString(), iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), ct: ct.toString('base64') };
}
export function open(env, raw = keyRaw()) {
  const d = crypto.createDecipheriv('aes-256-gcm', derive(raw), Buffer.from(env.iv, 'base64')); d.setAAD(Buffer.from('private:' + env.name)); d.setAuthTag(Buffer.from(env.tag, 'base64'));
  return zlib.gunzipSync(Buffer.concat([d.update(Buffer.from(env.ct, 'base64')), d.final()]));
}

async function main() {
  const A = process.argv.slice(2);
  if (A.includes('--decrypt')) {
    const f = A[A.indexOf('--decrypt') + 1], env = JSON.parse(fs.readFileSync(f, 'utf8')), out = arg(A, 'out', env.name);
    fs.writeFileSync(out, open(env), { mode: 0o600 }); console.log(`✓ giải mã → ${out}`); return 0;
  }
  const files = A.filter(a => !a.startsWith('--')); if (!files.length) files.push('ACCOUNTS.local.md');
  const LED = path.join(os.homedir(), '.config/lexkite/private-backups.json'), led = loadJson(LED, { items: [] });
  for (const f of files) {
    const name = path.basename(f), env = seal(fs.readFileSync(f), name);
    if (open(env).compare(fs.readFileSync(f)) !== 0) throw new Error('tự kiểm giải mã lỗi');
    const tmp = path.join(os.tmpdir(), `${name}.${env.at.slice(0, 10).replace(/-/g, '')}.enc.json`); fs.writeFileSync(tmp, JSON.stringify(env), { mode: 0o600 });
    const sha = sha256File(tmp), copies = await uploadTwoCopies(tmp, { name: path.basename(tmp), folder: 'backups/private', sha, assetId: 'backup:private:' + name + ':' + sha.slice(0, 12), mimeType: 'application/json' });
    led.items.unshift({ name: path.basename(tmp), src: name, at: env.at, sha256: sha, size: fs.statSync(tmp).size, copies }); led.items = led.items.slice(0, 30); fs.rmSync(tmp, { force: true });
    console.log(`✓ ${name} → Kho Drive backups/private (${copies.length} bản, bản mã sha256 ${sha.slice(0, 12)}…)`);
  }
  saveJson(LED, led); return 0;
}
if (process.argv[1] && process.argv[1].endsWith(path.join('ops', 'private-backup.mjs'))) main().then(c => process.exit(c)).catch(e => { console.error('✗ ' + e.message); process.exit(1); });
