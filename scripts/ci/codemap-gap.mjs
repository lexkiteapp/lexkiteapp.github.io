// codemap #5b (19/12): mỗi lần main đổi mã thì workflow codemap commit lại bản đồ → 58 commit bot/95 giờ (≈ 1/3 commit bot trên main, mỗi commit làm PR thành "tụt main").
// Giãn cách: sự kiện push chỉ sinh lại khi lần commit codemap trước đã ≥ GAP_MIN phút; lịch (cron hằng ngày) + chạy tay thì luôn sinh. Bản đồ trễ ≤ 4 giờ khi mã đang đổi, ≤ 1 ngày khi mã vừa đứng.
//   LAST=<ISO lần commit codemap.json gần nhất> EVENT=push node scripts/ci/codemap-gap.mjs   → in "skip=1|0" (ghi vào $GITHUB_OUTPUT nếu có)
import fs from 'node:fs';
import { isMain } from '../lib/is-main.mjs';
export const GAP_MIN = 240;
/** Thuần: có nên BỎ QUA lượt này không. Không rõ lần trước (null/hỏng) → KHÔNG bỏ qua (an toàn: vẫn sinh). */
export const shouldSkip = (event, lastIso, now = Date.now(), gap = GAP_MIN) => {
  if (event !== 'push') return false;
  const t = Date.parse(lastIso || ''); return Number.isFinite(t) && now - t >= 0 && now - t < gap * 60e3;
};
if (isMain(import.meta.url)) {
  const skip = shouldSkip(process.env.EVENT, process.env.LAST) ? 1 : 0;
  console.log(`codemap gap: event=${process.env.EVENT} last=${process.env.LAST || '?'} → skip=${skip}`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `skip=${skip}\n`);
}
