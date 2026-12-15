#!/usr/bin/env bash
# Mở kho media audio mới (docs/STORAGE.md §Mở kho mới): repo public trống + Pages legacy main/ + deploy key → secret MEDIA<N>_DEPLOY_KEY.
# Dùng: GH_TOKEN=$(gh auth token --user lexkiteapp) bash scripts/media/open-repo.sh <số> (vd. 3 → lexkite-media-3). Chạy lại an toàn (bỏ qua bước đã có). Không in khoá.
set -euo pipefail
N="${1:?số kho}"; OWNER=lexkiteapp; NAME="lexkite-media-$N"; MAIN=lexkiteapp/lexkiteapp.github.io
: "${GH_TOKEN:?cần GH_TOKEN của tài khoản lexkiteapp}"
api() { curl -sS -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" "$@"; }
code() { curl -sS -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $GH_TOKEN" "$@"; }
if [ "$(code "https://api.github.com/repos/$OWNER/$NAME")" != 200 ]; then
  api -X POST https://api.github.com/user/repos -d "{\"name\":\"$NAME\",\"description\":\"LexKite media #$N (audio, bất biến theo băm)\",\"private\":false,\"has_issues\":false,\"has_wiki\":false,\"has_projects\":false,\"auto_init\":false}" >/dev/null
  echo "✓ tạo $NAME"
fi
W="$(mktemp -d "${TMPDIR:-/tmp}/openrepo.XXXXXX")"; trap 'rm -rf "$W"' EXIT
ssh-keygen -q -t ed25519 -N '' -C "deploy-$NAME" -f "$W/k"
git -C "$W" init -q -b main repo && cd "$W/repo"
touch .nojekyll; printf 'User-agent: *\nDisallow: /\n' > robots.txt
printf '<!doctype html><meta charset=utf-8><meta http-equiv=refresh content="0;url=https://lexkite.com/"><title>LexKite</title>\n' > index.html; cp index.html 404.html
git add -A && git -c user.name=lexkite-bot -c user.email=bot@lexkite.com commit -qm "init media repo [CF-Pages-Skip]"
git push -q "https://x-access-token:$GH_TOKEN@github.com/$OWNER/$NAME.git" main:main
echo "✓ đẩy tệp khởi tạo"
api -X POST "https://api.github.com/repos/$OWNER/$NAME/pages" -d '{"build_type":"legacy","source":{"branch":"main","path":"/"}}' >/dev/null || true
python3 - "$W/k.pub" "$W/body.json" <<'PY'
import json,sys
json.dump({'title':'ci-deploy','key':open(sys.argv[1]).read().strip(),'read_only':False},open(sys.argv[2],'w'))
PY
api -X POST "https://api.github.com/repos/$OWNER/$NAME/keys" -d @"$W/body.json" >/dev/null
gh secret set "MEDIA${N}_DEPLOY_KEY" --repo "$MAIN" < "$W/k" >/dev/null
echo "✓ deploy key + secret MEDIA${N}_DEPLOY_KEY (khoá riêng chỉ nằm trong secret, đã xoá khỏi máy)"
