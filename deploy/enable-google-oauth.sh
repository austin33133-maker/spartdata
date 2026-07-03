#!/usr/bin/env bash
# Enable Google one-click login (New API custom OAuth).
# 1) Create OAuth client in Google Cloud Console (Web application)
# 2) Fill /opt/spartdata-newapi/oauth-keys.env (see oauth-keys.env.example)
# 3) Run: bash deploy/enable-google-oauth.sh
set -euo pipefail

APP="${APP:-/opt/spartdata-web}"
KEYS="${OAUTH_KEYS_FILE:-/opt/spartdata-newapi/oauth-keys.env}"
EXAMPLE="$APP/deploy/oauth-keys.env.example"

if [[ ! -f "$KEYS" ]]; then
  echo "==> Create $KEYS with at least:"
  echo "    OAUTH_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com"
  echo "    OAUTH_GOOGLE_CLIENT_SECRET=your-client-secret"
  echo ""
  echo "Google Cloud redirect URIs (add BOTH):"
  echo "  https://www.spartdata.com/oauth/google"
  echo "  https://spartdata.com/oauth/google"
  echo ""
  echo "Authorized JavaScript origins:"
  echo "  https://www.spartdata.com"
  echo "  https://spartdata.com"
  if [[ -f "$EXAMPLE" ]]; then
    sudo mkdir -p "$(dirname "$KEYS")"
    sudo cp "$EXAMPLE" "$KEYS"
    sudo chmod 600 "$KEYS"
    echo "==> Template copied to $KEYS — edit it, then re-run this script."
  fi
  exit 1
fi

if ! grep -q '^OAUTH_GOOGLE_CLIENT_ID=.\+' "$KEYS" || ! grep -q '^OAUTH_GOOGLE_CLIENT_SECRET=.\+' "$KEYS"; then
  echo "ERROR: Set OAUTH_GOOGLE_CLIENT_ID and OAUTH_GOOGLE_CLIENT_SECRET in $KEYS"
  exit 1
fi

echo "==> Upsert Google OAuth provider in New API MySQL"
sudo cp "$KEYS" /tmp/oauth-keys.env
python3 "$APP/deploy/configure-oauth-providers.py"

echo "==> Verify Studio exposes Google button"
curl -s http://127.0.0.1:3002/api/studio/auth/oauth/config | python3 -c "
import json,sys
d=json.load(sys.stdin)
ps=d.get('data',{}).get('providers',[])
google=[p for p in ps if p.get('id')=='google' or p.get('slug')=='google']
print('google_providers=', len(google))
if not google:
    raise SystemExit('Google still not visible — check keys and restart new-api')
print('OK — Google login enabled')
"
