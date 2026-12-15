#!/usr/bin/env bash
# Tạo repo PRIVATE tạm lexkite-muse-staging = trạm trung chuyển cho bản thu Muse gốc (~4,5 GB): Mac push nhánh muse-in/* vào ĐÂY (không phải repo chính – object git ở lại đến gc),
# CI (audio-v3.yml, muse_branches) fetch bằng deploy key CHỈ ĐỌC (secret MUSE_STAGING_KEY). Xong đợt: xoá nhánh; xoá cả repo cần owner. Chạy lại an toàn (bỏ qua bước đã có).
# Dùng (owner, Terminal của chính mình): GH_TOKEN=$(gh auth token --user lexkiteapp) bash scripts/muse/open-staging.sh   — không in khoá.
set -euo pipefail
OWNER=lexkiteapp; NAME=lexkite-muse-staging; MAIN=lexkiteapp/lexkiteapp.github.io
: "${GH_TOKEN:?cần GH_TOKEN của tài khoản lexkiteapp}"
api() { curl -sS -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" "$@"; }
code() { curl -sS -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $GH_TOKEN" "$@"; }
if [ "$(code "https://api.github.com/repos/$OWNER/$NAME")" != 200 ]; then
  api -X POST https://api.github.com/user/repos -d "{\"name\":\"$NAME\",\"description\":\"Trạm trung chuyển tạm bản thu Muse (private, xoá sau khi nạp)\",\"private\":true,\"has_issues\":false,\"has_wiki\":false,\"has_projects\":false,\"auto_init\":false}" >/dev/null
  echo "✓ tạo $NAME (private)"
fi
if [ "$(api "https://api.github.com/repos/$OWNER/$NAME" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("private"))')" != True ]; then echo "✗ $NAME không private – dừng"; exit 1; fi
if gh secret list --repo "$MAIN" 2>/dev/null | grep -q '^MUSE_STAGING_KEY'; then echo "✓ secret MUSE_STAGING_KEY đã có (không đổi)"; exit 0; fi
W="$(mktemp -d "${TMPDIR:-/tmp}/staging.XXXXXX")"; trap 'rm -rf "$W"' EXIT
ssh-keygen -q -t ed25519 -N '' -C "ci-read-$NAME" -f "$W/k"
api -X POST "https://api.github.com/repos/$OWNER/$NAME/keys" -d "$(python3 -c "import json,sys;print(json.dumps({'title':'ci-read-only','key':open(sys.argv[1]).read().strip(),'read_only':True}))" "$W/k.pub")" >/dev/null
gh secret set MUSE_STAGING_KEY --repo "$MAIN" < "$W/k" >/dev/null
echo "✓ deploy key CHỈ ĐỌC + secret MUSE_STAGING_KEY (khoá riêng chỉ nằm trong secret, đã xoá khỏi máy)"
