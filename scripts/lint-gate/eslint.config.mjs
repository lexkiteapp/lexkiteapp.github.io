// Cổng rà soát mã (docs/METHODS.md): CHỈ luật bắt lỗi thật, không luật định dạng. Chạy qua scripts/lint-gate/run.mjs.
// `globals` cài ở thư mục riêng của CI (LINT_DEPS), không vào package.json của app.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const globals = createRequire(path.join(path.resolve(process.env.LINT_DEPS || '.'), 'package.json'))('globals');

// web/js + extension là script cổ điển dùng chung global giữa các file (App, Core, t, UI…): gom mọi tên khai báo cấp cao nhất
// và mọi `window.X =` / `self.X =` / `root.X =` để no-undef chỉ báo tên KHÔNG file nào tạo ra.
const shared = {}, esm = [], inPage = []; // esm: .js dùng import/export; inPage: script gửi hàm vào trang (page.evaluate) nên thấy global của app
function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { if (!/^(vendor|app|i18n|node_modules)$/.test(e.name)) scan(f); continue; }
    if (!f.endsWith('.js')) continue;
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/^(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/gm)) shared[m[1]] = 'writable';
    if (/^(?:import|export)\s/m.test(src)) esm.push(f);
    for (const m of src.matchAll(/\b(?:window|self|root|globalThis|global|g|G|w)\.([A-Za-z_$][\w$]*)\s*(?:\|\|)?=(?!=)/g)) shared[m[1]] = 'writable';
  }
}
for (const d of ['web/js', 'web/cpack', 'extension']) if (fs.existsSync(d)) scan(d);
(function pages(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules') pages(f); } else if (/\.(m?js|cjs)$/.test(f)) {
      const src = fs.readFileSync(f, 'utf8');
      if (/\.(evaluate|addInitScript|waitForFunction|\$\$?eval)\(/.test(src)) inPage.push(f);
      if (f.endsWith('.js') && /^(?:import|export)\s/m.test(src)) esm.push(f);
    }
  }
})('scripts');

export const RULES = Object.fromEntries([
  'no-undef', 'no-dupe-keys', 'no-dupe-args', 'no-dupe-class-members', 'no-duplicate-case', 'no-dupe-else-if', 'no-unreachable',
  'no-const-assign', 'no-func-assign', 'no-import-assign', 'no-class-assign', 'no-this-before-super', 'constructor-super',
  'use-isnan', 'valid-typeof', 'no-self-assign', 'no-unsafe-negation', 'no-unsafe-optional-chaining', 'no-compare-neg-zero',
  'for-direction', 'getter-return', 'no-setter-return', 'no-obj-calls',
].map(r => [r, 'error']));
RULES['no-unused-vars'] = ['error', { args: 'none', caughtErrors: 'none', vars: 'all' }];

const lang = (sourceType, ...sets) => ({ ecmaVersion: 'latest', sourceType, globals: Object.assign({}, ...sets) });
export default [
  { ignores: ['**/node_modules/**', '**/vendor/**', '**/*.min.js', '**/*.min.cjs', 'extension/app/**', 'web/cpack/**', 'web/packs/**', 'web/js/i18n/**', 'i18n/**', 'content/**', 'brand/**', 'native/**', 'mobile/**', 'dist*/**', 'out/**'] },
  { linterOptions: { reportUnusedDisableDirectives: 'off' } },
  { files: ['**/*.{js,cjs}'], languageOptions: lang('script', globals.node, globals.browser), rules: RULES },
  { files: ['**/*.mjs'], languageOptions: lang('module', globals.node, globals.browser), rules: RULES }, // browser: callback page.evaluate()
  // script trình duyệt: global dùng chung; biến cấp cao nhất được file khác dùng nên chỉ xét biến cục bộ
  { files: ['web/**/*.js', 'extension/**/*.js'], languageOptions: lang('script', globals.browser, globals.serviceworker, globals.webextensions, { module: 'readonly', firebase: 'readonly', Capacitor: 'readonly', MetaAttr: 'readonly' }, shared), rules: { ...RULES, 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', vars: 'local' }] } },
  { files: ['functions/**/*.js', 'workers/**/*.{js,mjs}'], languageOptions: lang('module', globals.serviceworker, globals.node, { FixedLengthStream: 'readonly' }), rules: RULES },
  ...(inPage.length ? [{ files: inPage, languageOptions: { globals: shared } }] : []),
  ...(esm.length ? [{ files: esm, languageOptions: { sourceType: 'module' } }] : []),
];
