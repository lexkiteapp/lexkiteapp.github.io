// #3076: trang localhost trong CI gọi https://lexkite.com/api/* → Pages Functions thật (≈ 13k lượt/ngày). Bọc trình duyệt Playwright:
// mọi context trả rỗng cho /api prod. Trang tĩnh, packs/, media giữ nguyên (khác no-prod.mjs). Mock riêng của test đăng ký sau nên được ưu tiên.
import { PROD_API } from '../../media/origin.mjs';
const head = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS' };
export async function blockApi(ctx) {
  await ctx.route(PROD_API, r => (r.request().method() === 'OPTIONS' ? r.fulfill({ status: 204, headers: head }) : r.fulfill({ status: 200, headers: head, contentType: 'application/json', body: '{}' })));
  return ctx;
}
export function apiOffline(browser) {
  if (!browser) return browser; // test tự bỏ qua khi không mở được trình duyệt
  const make = browser.newContext.bind(browser);
  browser.newContext = async o => blockApi(await make(o));
  browser.newPage = async o => { const ctx = await browser.newContext(o), page = await ctx.newPage(); page.on('close', () => ctx.close().catch(() => {})); return page; };
  return browser;
}
