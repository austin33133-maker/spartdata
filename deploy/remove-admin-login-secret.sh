#!/usr/bin/env bash
# Remove legacy passwordless admin bootstrap secret from production.
set -euo pipefail

ENV="/opt/spartdata-web/.env.local"
SECRET="/opt/spartdata-web/.env.admin-login"

if [ -f "$SECRET" ]; then
  sudo rm -f "$SECRET"
  echo "OK: removed $SECRET"
fi

if [ -f "$ENV" ]; then
  sed -i '/^NEWAPI_ADMIN_USERNAME=/d' "$ENV" 2>/dev/null || true
  sed -i '/^NEWAPI_ADMIN_PASSWORD=/d' "$ENV" 2>/dev/null || true
  echo "OK: stripped NEWAPI_ADMIN_* from .env.local"
fi

echo "Admin access: login as allowlisted admin → /admin → /console/channel"
