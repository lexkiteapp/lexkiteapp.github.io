/* /api/*: header bảo mật (HSTS, nosniff, XFO, Referrer-Policy) cho mọi phản hồi API – functions/api/_sechdr.js. Test: scripts/test/functions-headers.mjs */
import { withSecurityHeaders } from './_sechdr.js';

export async function onRequest(ctx) {
  return withSecurityHeaders(await ctx.next());
}
