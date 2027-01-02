// Nạp các sổ bot (lib.mjs › BOT_LEDGERS) từ nhánh `bot-state` vào cây làm việc TRƯỚC khi script sao lưu đọc/ghi chúng (19/12, ROADMAP-17-12 #5b).
// Sổ giờ nằm ở bot-state, bản trong main chỉ là hạt giống cũ; không nạp thì script thấy sổ lỗi thời (mất "lần cuối", ghi đè tiến độ). Sau `ledger-push --branch` cây bị đưa về commit ban đầu
// → chạy lại lệnh này nếu bước sau (vd. diễn tập khôi phục d1-restore) cần sổ mới nhất.
//   node scripts/ops/ledger-sync.mjs        (cần `git fetch` được origin; chưa có nhánh/sổ → giữ bản trong cây)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { isMain } from '../lib/is-main.mjs';
import { BOT_LEDGERS, BOT_STATE } from './lib.mjs';

/** Chép từng sổ có trên `ref` vào cây (root). Trả danh sách đã nạp. git(...args) → stdout, ném lỗi khi không có. */
export function syncLedgers({ ref = 'refs/remotes/origin/' + BOT_STATE, root = '.', files = BOT_LEDGERS, show = (r, f) => execFileSync('git', ['show', `${r}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }) } = {}) {
  const got = [];
  for (const f of files) {
    let txt; try { txt = show(ref, f); JSON.parse(txt); } catch { continue; }   // không có / hỏng → giữ hạt giống trong cây
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), txt); got.push(f);
  }
  return got;
}
if (isMain(import.meta.url)) {
  try { execFileSync('git', ['fetch', '-q', 'origin', `+refs/heads/${BOT_STATE}:refs/remotes/origin/${BOT_STATE}`], { stdio: 'ignore' }); } catch { console.log('chưa có nhánh bot-state – dùng sổ trong cây'); }
  console.log('nạp từ bot-state:', syncLedgers().join(', ') || '(không có)');
}
