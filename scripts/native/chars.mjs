/* Sổ nhân vật thật của web (web/js/characters.js + lớp ảnh web/cpack/teacher/photo.js) cho các sandbox chạy mã web: tên giáo viên trong chuỗi web lấy từ Chars.name
 * (Emma/James như web đang chạy) và bản đồ tư thế → biểu cảm cho app native (TeacherPhoto sinh ra). Rig 2D (gen-teach.mjs) vẫn đọc thẳng characters.js. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), sb = { localStorage: { getItem: k => (k === 'lk.tphoto' ? '1' : null), setItem() {} }, location: { search: '', hash: '' }, navigator: {} }; sb.self = sb; vm.createContext(sb);
for (const f of ['web/js/characters.js', 'web/cpack/teacher/photo.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sb, { filename: f });
export const CHARS = sb.Chars;
const PHOTO_MAX = 96 * 1024;
/** Giáo viên ảnh cho native: { who: { name, flat, w, h, poses: { pose: expr } } } + tệp (khổ 640, đúng byte của web) */
export function teacherPhotos() {
  const T = sb.TPhoto, raw = vm.createContext({}); raw.self = raw; vm.runInContext(fs.readFileSync(path.join(ROOT, 'web/js/characters.js'), 'utf8'), raw);
  const people = {}, files = [];
  for (const who of ['ama', 'carlos']) {
    const id = T.role(who), [, w, h] = /width="(\d+)" height="(\d+)"/.exec(T.img(id, 'neutral')), poses = {};
    for (const p of [...new Set([...raw.Chars.poses, ...raw.Chars.stills(who)])].sort()) poses[p] = T.ex(id, T.expr(p));
    const [, side, x] = new RegExp(`${id}:(\\d+)x\\d+\\+(\\d+)\\+0`).exec(fs.readFileSync(path.join(ROOT, 'scripts/teach/photo-avatar.sh'), 'utf8')); // khung đầu + vai, cùng ảnh đại diện web
    people[who] = { id, name: CHARS.name(who), flat: raw.Chars.name(who), w: +w, h: +h, crop: [+(x / 640).toFixed(4), +(side / 640).toFixed(4)], poses };
    for (const e of [...new Set(T.EXPR.map(x => T.ex(id, x)))]) {
      const bytes = fs.readFileSync(path.join(ROOT, 'web', T.url(id, e, 640))); if (bytes.length > PHOTO_MAX) throw new Error(`ảnh giáo viên ${id}/${e} ${bytes.length} B > ${PHOTO_MAX}`);
      files.push({ rel: `teach/photo/${id}/${e}.webp`, bytes });
    }
  }
  return { people, files };
}
