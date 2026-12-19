#!/usr/bin/env bash
# Sync pure source to a remote Linux build host and deploy to Cloudflare Workers.
# Reads private host/domain/database settings from local gitignored `.deploy.env`.

set -euo pipefail

SRC_DIR="$(cd "$(dirname "$0")/.." && pwd)"
if [[ -f "${SRC_DIR}/.deploy.env" ]]; then
  # shellcheck disable=SC1091
  source "${SRC_DIR}/.deploy.env"
fi

VPS_HOST="${VPS_HOST:-}"
SUB_PREFIX="${SUB_PREFIX:-chat1999}"
BASE_DOMAIN="${BASE_DOMAIN:-}"
WORKER_NAME="${WORKER_NAME:-chat1999}"
D1_DATABASE_NAME="${D1_DATABASE_NAME:-chat1999-db}"
D1_DATABASE_ID="${D1_DATABASE_ID:-}"
REMOTE_DIR="${REMOTE_DIR:-/opt/chat1999}"
REMOTE_SECRETS_ENV="${REMOTE_SECRETS_ENV:-}"
REMOTE_PROXY_SH="${REMOTE_PROXY_SH:-}"
REMOTE_WRANGLER_BIN="${REMOTE_WRANGLER_BIN:-npx wrangler}"

if [[ -z "${VPS_HOST}" ]]; then
  echo "Error: VPS_HOST is not set. Copy .deploy.env.example to .deploy.env and fill in your host." >&2
  exit 1
fi

SSH_OPTS="-o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null"

echo "[1/2] Syncing pure source to ${VPS_HOST}:${REMOTE_DIR} ..."
rsync -az --delete \
  --exclude 'config_pub' \
  --exclude '.deploy.env' \
  --exclude '.dev.vars' \
  --exclude '.env*' \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude '.wrangler' \
  --exclude '.DS_Store' \
  -e "ssh ${SSH_OPTS}" \
  "${SRC_DIR}/" "${VPS_HOST}:${REMOTE_DIR}/"

if [[ "${1:-deploy}" == "deploy" ]]; then
  echo "[2/2] Triggering Cloudflare deployment on remote build host ..."
  DOMAIN_ARG=""
  if [[ -n "${BASE_DOMAIN}" ]]; then
    DOMAIN_ARG="--domain ${SUB_PREFIX}.${BASE_DOMAIN}"
  fi

  ssh ${SSH_OPTS} "${VPS_HOST}" "
    set -euo pipefail
    if [[ -n '${REMOTE_PROXY_SH}' && -f '${REMOTE_PROXY_SH}' ]]; then
      source '${REMOTE_PROXY_SH}' 2>/dev/null || true
      unset all_proxy ALL_PROXY
      export NODE_USE_ENV_PROXY=1
    fi
    if [[ -n '${REMOTE_SECRETS_ENV}' && -f '${REMOTE_SECRETS_ENV}' ]]; then
      set -a
      source '${REMOTE_SECRETS_ENV}'
      set +a
    fi
    cd '${REMOTE_DIR}'
    sed -i 's/^name = .*/name = \"${WORKER_NAME}\"/' wrangler.toml
    sed -i 's/^database_name = .*/database_name = \"${D1_DATABASE_NAME}\"/' wrangler.toml
    if [[ -n '${D1_DATABASE_ID}' ]]; then
      sed -i 's/^database_id = .*/database_id = \"${D1_DATABASE_ID}\"/' wrangler.toml
    fi
    for attempt in 1 2 3; do
      if ${REMOTE_WRANGLER_BIN} deploy ${DOMAIN_ARG}; then
        break
      fi
      echo 'Retrying deploy in 2s...'
      sleep 2
    done
  "
fi
