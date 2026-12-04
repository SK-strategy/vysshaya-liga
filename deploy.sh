#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

HOST="${DEPLOY_HOST:-root@138.16.183.89}"
KEY="${DEPLOY_KEY:-$HOME/.ssh/oknalog_deploy}"
PORT="${DEPLOY_PORT:-22}"
REMOTE_DIR="/var/www/personalcoach.pro"

SSH=(ssh -i "$KEY" -p "$PORT" -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=10 "$HOST")

"${SSH[@]}" "test -d /opt/ok-nalog && test ! -L '$REMOTE_DIR' && mkdir -p '$REMOTE_DIR'"

rsync -az --delete-delay \
  -e "ssh -i '$KEY' -p '$PORT' -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=10" \
  --exclude='.git/' \
  --exclude='.github/' \
  --exclude='.DS_Store' \
  --exclude='AGENTS.md' \
  --exclude='deploy.sh' \
  --exclude='deploy/' \
  ./ "$HOST:$REMOTE_DIR/"

"${SSH[@]}" "find '$REMOTE_DIR' -type d -exec chmod 755 {} + && find '$REMOTE_DIR' -type f -exec chmod 644 {} + && test -s '$REMOTE_DIR/index.html' && test -s '$REMOTE_DIR/prompts.html' && test -s '$REMOTE_DIR/tg-analytics.html'"

printf 'Deployed to %s:%s\n' "$HOST" "$REMOTE_DIR"
