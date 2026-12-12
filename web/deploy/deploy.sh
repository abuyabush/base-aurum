#!/usr/bin/env bash
# Build the static export and rsync it to the production server.
# Usage (from anywhere):
#   DEPLOY_HOST=<server-ip> DEPLOY_USER=<ssh-user> web/deploy/deploy.sh
# DEPLOY_DIR defaults to the nginx root in nginx.conf.example.
set -euo pipefail

: "${DEPLOY_HOST:?Set DEPLOY_HOST to the server's IP or hostname}"
: "${DEPLOY_USER:?Set DEPLOY_USER to the SSH user on the server}"
REMOTE_DIR="${DEPLOY_DIR:-/var/www/baseaurum.com/current}"

cd "$(dirname "$0")/.."   # web/

echo "==> Building static export"
npm run build

echo "==> Syncing web/out/ to ${DEPLOY_USER}@${DEPLOY_HOST}:${REMOTE_DIR}"
rsync -az --delete \
  out/ "${DEPLOY_USER}@${DEPLOY_HOST}:${REMOTE_DIR}/"

echo "==> Done. Live at https://www.baseaurum.com"
