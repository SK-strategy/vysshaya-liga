#!/usr/bin/env bash
set -euo pipefail

REPO_DIR=/opt/personalcoach.pro/repo
REMOTE_DIR=/var/www/personalcoach.pro
STATE_DIR=/var/lib/personalcoach.pro
export GIT_SSH_COMMAND="ssh -i /root/.ssh/personalcoach_github_deploy -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"

mkdir -p "$STATE_DIR" "$REMOTE_DIR"
git -C "$REPO_DIR" fetch --prune origin main
commit="$(git -C "$REPO_DIR" rev-parse origin/main)"
previous="$(cat "$STATE_DIR/commit" 2>/dev/null || true)"

if [ "$previous" = "$commit" ] && [ -s "$REMOTE_DIR/index.html" ]; then
  exit 0
fi

git -C "$REPO_DIR" reset --hard "$commit"
git -C "$REPO_DIR" clean -fdx
rsync -az --delete \
  --exclude='.git/' \
  --exclude='.github/' \
  --exclude='.DS_Store' \
  --exclude='AGENTS.md' \
  --exclude='deploy.sh' \
  --exclude='deploy/' \
  "$REPO_DIR/" "$REMOTE_DIR/"
find "$REMOTE_DIR" -type d -exec chmod 755 {} +
find "$REMOTE_DIR" -type f -exec chmod 644 {} +
test -s "$REMOTE_DIR/index.html"
test -s "$REMOTE_DIR/prompts.html"
test -s "$REMOTE_DIR/tg-analytics.html"
printf '%s\n' "$commit" > "$STATE_DIR/commit.tmp"
mv "$STATE_DIR/commit.tmp" "$STATE_DIR/commit"
printf '%s deployed %s\n' "$(date -Is)" "$commit"
