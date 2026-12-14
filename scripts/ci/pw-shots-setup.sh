#!/usr/bin/env bash
# Cài Playwright 1.50.1 + Chromium cho workflow chụp ảnh (đặt ở script để YAML không có cài gói ad-hoc).
set -euo pipefail
npm i --no-save --no-audit --no-fund playwright@1.50.1
bash scripts/ci/pw-install.sh --with-deps chromium
