#!/usr/bin/env bash
set -euo pipefail
APP=/opt/spartdata-web
ARCHIVE="${1:-/tmp/spartdata-web.tgz}"

echo "==> Extract to $APP"
sudo mkdir -p "$APP"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
tar -xzf "$ARCHIVE" -C "$STAGE"
SYNC_SRC="$STAGE"
if [ -f "$STAGE/spartdata-web/package.json" ]; then
  SYNC_SRC="$STAGE/spartdata-web"
fi
if [ ! -f "$SYNC_SRC/package.json" ]; then
  echo "ERROR: package.json not found in archive �?aborting" >&2
  exit 1
fi
# Rsync into app dir �?deletes stale orphans; keeps env, assets, node_modules
sudo rsync -a --delete \
  --exclude '.data' \
  --exclude '.env.local' \
  --exclude '.env.admin-login' \
  --exclude '.env.production' \
  --exclude 'node_modules' \
  --exclude '.next' \
  --filter 'P .env.local' \
  --filter 'P .env.admin-login' \
  --filter 'P .env.production' \
  --filter 'P .data/' \
  "$SYNC_SRC/" "$APP/"
rm -rf "$STAGE"
trap - EXIT
sudo chown -R ubuntu:ubuntu "$APP"
# Re-exec after rsync so this run uses the freshly synced deploy scripts.
if [ "${SPART_REMOTE_INSTALL_SYNCED:-}" != "1" ]; then
  export SPART_REMOTE_INSTALL_SYNCED=1
  exec bash "$APP/deploy/remote-install-web.sh" "$ARCHIVE"
fi


if grep -q 'videoFirstWorks' "$APP/lib/works.ts" 2>/dev/null; then
  echo "ERROR: lib/works.ts still stale after sync �?aborting" >&2
  exit 1
fi
if ! grep -q 'seedCheckpointModels' "$APP/lib/catalog-seed.ts" 2>/dev/null; then
  echo "ERROR: lib/catalog-seed.ts missing seedCheckpointModels �?aborting" >&2
  exit 1
fi
if [ -f "$APP/lib/works-core.ts" ] || [ -f "$APP/lib/works-sort.ts" ]; then
  echo "ERROR: orphan works-*.ts survived sync �?aborting" >&2
  exit 1
fi

echo "==> Install & build"
cd "$APP"
rm -f lib/liblib-parity.ts lib/model-copy.ts lib/works-core.ts lib/works-sort.ts
pm2 stop spartdata-web 2>/dev/null || true
rm -rf .next node_modules/.cache
npm install

if [ -f deploy/verify-i18n.mjs ]; then
  echo "==> Verify i18n / types"
  node deploy/verify-i18n.mjs
fi

npm run build

BUILD_ID="$(cat .next/BUILD_ID 2>/dev/null || true)"
if [ -z "$BUILD_ID" ]; then
  echo "ERROR: .next/BUILD_ID missing after build �?aborting" >&2
  exit 1
fi
PAGE_CHUNK="$(ls .next/static/chunks/app/page-*.js 2>/dev/null | head -1 || true)"
if [ -z "$PAGE_CHUNK" ]; then
  echo "ERROR: homepage client chunk missing after build �?aborting" >&2
  exit 1
fi
echo "==> Build OK: BUILD_ID=$BUILD_ID $(basename "$PAGE_CHUNK")"

if [ -d .next/standalone ]; then
  echo "==> Prepare standalone bundle"
  sed -i 's/\r$//' deploy/fix-standalone-static.sh 2>/dev/null || true
  bash deploy/fix-standalone-static.sh "$APP"
  if [ ! -f .next/standalone/server.js ]; then
    echo "ERROR: standalone server.js missing �?aborting" >&2
    exit 1
  fi
fi

echo "==> Ensure asset storage"
mkdir -p "$APP/.data/assets"
chown -R ubuntu:ubuntu "$APP/.data"

echo "==> Restart PM2"
pm2 delete spartdata-web 2>/dev/null || true
pm2 start ecosystem.config.js --only spartdata-web --update-env
pm2 save

sleep 3
if [ -f deploy/post-deploy-smoke.sh ]; then
  echo "==> Post-deploy smoke (localhost)"
  sed -i 's/\r$//' deploy/post-deploy-smoke.sh
  bash deploy/post-deploy-smoke.sh "$APP" 3002 "http://127.0.0.1:3002"
fi

if [ -f deploy/purge-cloudflare-cache.sh ]; then
  echo "==> Purge Cloudflare HTML cache (optional)"
  sed -i 's/\r$//' deploy/purge-cloudflare-cache.sh
  bash deploy/purge-cloudflare-cache.sh "$APP" || echo "WARN: Cloudflare purge skipped or failed"
fi

if [ -f deploy/showcase-run.sh ]; then
  echo "==> Generate showcase assets (best effort)"
  sed -i 's/\r$//' deploy/showcase-run.sh deploy/generate-showcase-assets.py 2>/dev/null || true
  SHOWCASE_LIMIT="${SHOWCASE_LIMIT:-0}" bash deploy/showcase-run.sh "$APP" || true
  if [ -d "$APP/public/showcase" ] && [ -d "$APP/.next/standalone/public" ]; then
    mkdir -p "$APP/.next/standalone/public/showcase"
    cp -r "$APP/public/showcase/"* "$APP/.next/standalone/public/showcase/" 2>/dev/null || true
  fi
fi

if [ -f deploy/migrate-auth-to-studio.sh ]; then
  echo "==> Migrate /login /signup to Studio auth modal"
  sed -i 's/\r$//' deploy/migrate-auth-to-studio.sh
  bash deploy/migrate-auth-to-studio.sh
fi

if [ -f deploy/migrate-console-to-studio.sh ]; then
  echo "==> Migrate /console/chat to Studio"
  sed -i 's/\r$//' deploy/migrate-console-to-studio.sh
  bash deploy/migrate-console-to-studio.sh
fi

if [ -f deploy/activate-studio-homepage.sh ]; then
  echo "==> Activate studio homepage at /"
  sed -i 's/\r$//' deploy/activate-studio-homepage.sh
  bash deploy/activate-studio-homepage.sh
fi

if [ -f deploy/inject-dashboard-dock.sh ]; then
  echo "==> Inject creation dock into New API /dashboard"
  sed -i 's/\r$//' deploy/inject-dashboard-dock.sh
  bash deploy/inject-dashboard-dock.sh || true
fi

if [ -f deploy/migrate-legacy-midplatform-to-studio.sh ]; then
  echo "==> Redirect legacy ops/founder pages to Studio /admin"
  sed -i 's/\r$//' deploy/migrate-legacy-midplatform-to-studio.sh
  bash deploy/migrate-legacy-midplatform-to-studio.sh
fi

if [ -f deploy/migrate-unify-midplatform-auth.sh ]; then
  echo "==> Remove nginx Basic Auth from midplatform HTML"
  sed -i 's/\r$//' deploy/migrate-unify-midplatform-auth.sh
  bash deploy/migrate-unify-midplatform-auth.sh || true
fi

if [ -f deploy/patch-auth-gate.sh ]; then
  echo "==> Patch auth-gate for New API admin"
  sed -i 's/\r$//' deploy/patch-auth-gate.sh
  bash deploy/patch-auth-gate.sh
fi

if [ -f deploy/patch-hermes-newapi-admin.sh ]; then
  echo "==> Patch hermes founder API for New API admin"
  sed -i 's/\r$//' deploy/patch-hermes-newapi-admin.sh
  bash deploy/patch-hermes-newapi-admin.sh || true
fi

if [ -f deploy/harden-production.sh ]; then
  echo "==> Launch hardening (rate limit, backup, quota)"
  sed -i 's/\r$//' deploy/harden-production.sh
  bash deploy/harden-production.sh "$APP"
fi

if [ -f deploy/phase2-run.sh ]; then
  echo "==> Phase 2 (MySQL, archive, load test)"
  sed -i 's/\r$//' deploy/phase2-run.sh deploy/phase2-*.sh deploy/phase2/*.yml 2>/dev/null || true
  bash deploy/phase2-run.sh "$APP"
fi

if [ -f deploy/phase3-run.sh ]; then
  echo "==> Phase 3 (backup, tune, audit, capacity test)"
  sed -i 's/\r$//' deploy/phase3-*.sh deploy/phase3-*.py 2>/dev/null || true
  bash deploy/phase3-run.sh "$APP" || true
fi

if [ -f deploy/risk-hardening-run.sh ]; then
  echo "==> Risk hardening (nginx, redis, signup, monitor)"
  sed -i 's/\r$//' deploy/risk-*.sh deploy/migrate-risk-*.sh deploy/monitor-*.sh deploy/redis-*.py 2>/dev/null || true
  bash deploy/risk-hardening-run.sh "$APP" || true
fi

if [ -f deploy/fix-launch-blockers.sh ]; then
  echo "==> Launch blockers (dashboard gate, SEO/legal nginx)"
  sed -i 's/\r$//' deploy/fix-launch-blockers.sh
  bash deploy/fix-launch-blockers.sh
fi

if [ -f deploy/fix-admin-cockpit-nginx.sh ]; then
  echo "==> Admin/cockpit nginx (dashboard prefix + preheat stub)"
  sed -i 's/\r$//' deploy/fix-admin-cockpit-nginx.sh
  sudo bash deploy/fix-admin-cockpit-nginx.sh || true
fi

if [ -f deploy/spart-qa.sh ]; then
  sed -i 's/\r$//' deploy/spart-qa.sh
fi

if [ -f deploy/enable-cockpit-nginx.sh ]; then
  echo "==> Enable /cockpit NewAPI-Tool proxy"
  sed -i 's/\r$//' deploy/enable-cockpit-nginx.sh
  sudo bash deploy/enable-cockpit-nginx.sh || true
fi

if [ -f deploy/sync-cockpit-secret.sh ]; then
  echo "==> Sync cockpit auto-login secret"
  sed -i 's/\r$//' deploy/sync-cockpit-secret.sh
  sudo bash deploy/sync-cockpit-secret.sh || true
fi

if [ -f deploy/fix-newapi-unified-account.sh ]; then
  echo "==> New API unified account (console proxy + session bridge assets)"
  sed -i 's/\r$//' deploy/fix-newapi-unified-account.sh
  sudo bash deploy/fix-newapi-unified-account.sh "$APP" || true
fi

if [ -f deploy/patch-newapi-console-shell-nginx.sh ]; then
  echo "==> New API console shell inject"
  sed -i 's/\r$//' deploy/patch-newapi-console-shell-nginx.sh
  sudo bash deploy/patch-newapi-console-shell-nginx.sh || true
fi

if [ -f deploy/remove-admin-login-secret.sh ]; then
  echo "==> Remove legacy passwordless admin secret"
  sed -i 's/\r$//' deploy/remove-admin-login-secret.sh
  bash deploy/remove-admin-login-secret.sh || true
fi


if [ -f scripts/post-deploy-stabilize.sh ]; then
  echo "==> Final stabilize (nginx + showcase)"
  sed -i 's/\r$//' scripts/post-deploy-stabilize.sh
  bash scripts/post-deploy-stabilize.sh "$APP"
fi

echo "==> Done. Check https://www.spartdata.com/admin"
