// net-retry.sh + NET_RETRY_EXTRA (21/12): lỗi tải Gradle (plugin/artifact) được thử lại; lỗi khác thoát ngay với mã gốc; native-android.yml dùng cho cả 3 lệnh gradle.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert/strict';
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-')), cnt = path.join(d, 'n'), flaky = path.join(d, 'flaky.sh');
// giả "gradle": lần 1 in lỗi tải, lần 2 xong (mode ok) · hoặc luôn lỗi test (mode test)
fs.writeFileSync(flaky, `#!/bin/bash\nn=$(cat ${cnt} 2>/dev/null || echo 0); echo $((n+1)) > ${cnt}\nif [ "$1" = test ]; then echo "FAILED: SnapshotTest differs"; exit 1; fi\n[ "$n" -ge 1 ] && { echo ok; exit 0; }\necho "Could not GET 'https://plugins.gradle.org/m2/io/github/takahirom/roborazzi/1.46.1/x.pom'. Read timed out"; exit 1\n`, { mode: 0o755 });
const run = (arg, extra) => { fs.writeFileSync(cnt, '0'); const env = { ...process.env, NET_RETRY_SLEEPS: '0 0', ...(extra ? { NET_RETRY_EXTRA: 'Could not (GET|HEAD|download)|Read timed out' } : {}) }; const r = spawnSync('bash', ['scripts/ci/net-retry.sh', flaky, arg], { env, encoding: 'utf8' }); return { rc: r.status, n: +fs.readFileSync(cnt, 'utf8') }; };
assert.deepEqual(run('build', true), { rc: 0, n: 2 }, 'lỗi tải Gradle + EXTRA → thử lại rồi xanh');
assert.equal(run('build', false).rc, 1, 'không có EXTRA → mẫu Gradle không được thử lại (hành vi cũ giữ nguyên)');
assert.deepEqual(run('test', true), { rc: 1, n: 1 }, 'lỗi test/ảnh lệch → đỏ ngay, KHÔNG thử lại');
const wf = fs.readFileSync('.github/workflows/native-android.yml', 'utf8');
assert.equal((wf.match(/net-retry\.sh gradle /g) || []).length, 3, 'cả 3 lệnh gradle (record, verify, assemble) qua net-retry');
assert.ok(!/^\s*(run: )?gradle --no-daemon/m.test(wf), 'không còn lệnh gradle trần');
fs.rmSync(d, { recursive: true, force: true }); console.log('✓ net-retry-extra: 4 kiểm');
