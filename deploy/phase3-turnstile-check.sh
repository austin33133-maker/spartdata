#!/bin/bash
# Check / prompt Turnstile configuration for Cloudflare bot protection.
set -euo pipefail
ENV="/opt/spartdata-web/.env.local"
EXAMPLE="/opt/spartdata-web/deploy/phase3-turnstile.env.example"

cat > "$EXAMPLE" << 'EOF'
# Cloudflare Turnstile — paste keys from https://dash.cloudflare.com → Turnstile
NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4AAAAAAA...
TURNSTILE_SECRET_KEY=0x4AAAAAAA...
EOF

has_site=false
has_secret=false
if [ -f "$ENV" ]; then
  grep -q '^NEXT_PUBLIC_TURNSTILE_SITE_KEY=.\+' "$ENV" 2>/dev/null && has_site=true
  grep -q '^TURNSTILE_SECRET_KEY=.\+' "$ENV" 2>/dev/null && has_secret=true
fi

if $has_site && $has_secret; then
  echo "==> Turnstile keys present in $ENV"
  exit 0
fi

echo "==> Turnstile NOT configured"
echo "    1. Cloudflare Dashboard → Turnstile → Add site (www.spartdata.com)"
echo "    2. Append to $ENV:"
echo "       NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site-key>"
echo "       TURNSTILE_SECRET_KEY=<secret-key>"
echo "    3. pm2 restart spartdata-web --update-env"
echo "    Template: $EXAMPLE"
exit 0
