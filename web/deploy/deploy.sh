#!/usr/bin/env bash
# Build the static export and publish it as a new release on the server.
# Nothing on the server is deleted: the version that was live is kept and can
# be switched back (see "Undo" in deploy/README.md).
#
# Usage (from anywhere):
#   DEPLOY_HOST=<server-ip> DEPLOY_USER=<ssh-user> web/deploy/deploy.sh
#
# DEPLOY_ROOT defaults to /var/www/baseaurum.com. nginx serves
# $DEPLOY_ROOT/current, which becomes a link to one folder in releases/.
set -euo pipefail

: "${DEPLOY_HOST:?Set DEPLOY_HOST to the server IP or hostname}"
: "${DEPLOY_USER:?Set DEPLOY_USER to the SSH user on the server}"
ROOT="${DEPLOY_ROOT:-/var/www/baseaurum.com}"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
SERVER="${DEPLOY_USER}@${DEPLOY_HOST}"

# The paths go into remote commands, so allow plain absolute paths only.
[[ "$ROOT" =~ ^/[A-Za-z0-9._/-]+$ ]] || { echo "DEPLOY_ROOT must be a plain absolute path" >&2; exit 1; }

cd "$(dirname "$0")/.."   # web/

echo "==> Building"
npm run build
for page in index about services process opportunity insights contact 404; do
  [ -s "out/$page.html" ] || { echo "Build is missing $page.html; nothing was uploaded" >&2; exit 1; }
done
COUNT="$(find out -type f | wc -l | tr -d ' ')"

echo "==> Uploading $COUNT files to $SERVER:$ROOT/releases/$STAMP (the live site is untouched)"
tar -C out -czf - . | ssh "$SERVER" "set -e; mkdir -p '$ROOT/releases/$STAMP'; tar -C '$ROOT/releases/$STAMP' -xzf -"

echo "==> Checking the upload, then switching"
ssh "$SERVER" bash -s -- "$ROOT" "$STAMP" "$COUNT" <<'REMOTE'
set -euo pipefail
root="$1"; stamp="$2"; want="$3"
cd "$root"
got="$(find "releases/$stamp" -type f | wc -l | tr -d ' ')"
[ "$got" = "$want" ] || { echo "Expected $want files, found $got. The live site was not changed." >&2; exit 1; }

# Make the new link first: if the server refuses, the live site stays as it is.
rm -f current.new
ln -s "releases/$stamp" current.new

if [ -L current ]; then
  before="$(readlink current)"
elif [ -d current ]; then
  # First release-style deploy: keep the whole old folder as a release.
  before="releases/before-$stamp"
  mv current "$before"
else
  before=""
fi

if ! mv -T current.new current; then
  if [ ! -e current ] && [ -d "$before" ]; then mv "$before" current; fi
  echo "Could not switch. The old site was put back." >&2
  exit 1
fi
echo "Live now:  releases/$stamp"
[ -z "$before" ] || echo "Undo with: cd $root && ln -sfn $before current"
REMOTE

echo "==> Done. Check https://www.baseaurum.com using the list in deploy/README.md"
