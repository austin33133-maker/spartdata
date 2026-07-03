#!/usr/bin/env bash
# Launch blockers: dashboard auth gate, Studio SEO/legal routes, apex consistency.
set -euo pipefail

SPART="/etc/nginx/sites-enabled/spart"
WEB_CONF="/opt/spartdata-web/deploy/nginx-spartdata-web.conf"
MARKER="# spartdata-launch-blockers-v1"

if [ ! -f "$SPART" ]; then
  echo "WARN: $SPART not found"
  exit 0
fi

if grep -q "$MARKER" "$SPART" 2>/dev/null; then
  echo "==> Launch blockers nginx already applied"
else
  sudo cp "$SPART" "${SPART}.bak-launch-$(date +%Y%m%d-%H%M%S)"

  python3 <<'PY'
from pathlib import Path

SPART = Path("/etc/nginx/sites-enabled/spart")
text = SPART.read_text(encoding="utf-8", errors="ignore")
marker = "# spartdata-launch-blockers-v1"

gate_block = f"""    location = /_internal/dashboard-auth-check {{
        {marker}
        internal;
        proxy_pass http://127.0.0.1:3002/api/studio/auth/dashboard-gate;
        proxy_pass_request_body off;
        proxy_set_header Content-Length "";
        proxy_set_header Cookie $http_cookie;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }}

    location @dashboard_login {{
        return 302 https://www.spartdata.com/login?next=$request_uri;
    }}

"""

open_marker = "# spart-admin-open-dashboard-v1"
if open_marker in text:
    print("==> Dashboard open for /admin — skipping auth_request gate")
elif marker not in text:
    anchor = "    location ^~ /dashboard/ {"
    if anchor not in text:
        raise SystemExit("dashboard location block not found")
    text = text.replace(anchor, gate_block + anchor, 1)

    old_dash = """    location ^~ /dashboard/ {
        # spartdata-pure-newapi-dashboard — no sub_filter / shell injection
        proxy_pass http://127.0.0.1:3000;"""

    new_dash = """    location ^~ /dashboard/ {
        # spartdata-pure-newapi-dashboard — no sub_filter / shell injection
        auth_request /_internal/dashboard-auth-check;
        error_page 401 = @dashboard_login;
        proxy_pass http://127.0.0.1:3000;"""

    if old_dash in text:
        text = text.replace(old_dash, new_dash, 1)
    else:
        # Fallback: inject auth_request after opening brace
        text = text.replace(
            "    location ^~ /dashboard/ {\n        proxy_pass http://127.0.0.1:3000;",
            """    location ^~ /dashboard/ {
        auth_request /_internal/dashboard-auth-check;
        error_page 401 = @dashboard_login;
        proxy_pass http://127.0.0.1:3000;""",
            1,
        )

    SPART.write_text(text, encoding="utf-8")
    print("==> Patched dashboard auth_request gate")
else:
    print("==> Dashboard gate marker present")
PY
fi

# Ensure Studio nginx include has SEO/legal routes (idempotent append to live snippet)
SNIPPET="/etc/nginx/snippets/spartdata-web.conf"
if [ ! -f "$SNIPPET" ] && [ -f "$WEB_CONF" ]; then
  SNIPPET="$WEB_CONF"
fi

if [ -f "$SNIPPET" ] && ! grep -q "spartdata-seo-studio" "$SNIPPET" 2>/dev/null; then
  sudo cp "$SNIPPET" "${SNIPPET}.bak-seo-$(date +%Y%m%d-%H%M%S)"
  sudo tee -a "$SNIPPET" >/dev/null <<'NGINX'

# spartdata-seo-studio — Next.js robots/sitemap/legal (override static /var/www/spart)
location = /robots.txt {
    proxy_pass http://127.0.0.1:3002/robots.txt;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    add_header Cache-Control "public, max-age=3600";
}

location = /sitemap.xml {
    proxy_pass http://127.0.0.1:3002/sitemap.xml;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    add_header Cache-Control "public, max-age=3600";
}

location = /privacy {
    proxy_pass http://127.0.0.1:3002/privacy;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

location = /terms {
    proxy_pass http://127.0.0.1:3002/terms;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
NGINX
  echo "==> Appended SEO/legal routes to $SNIPPET"
fi

# Move accidental nginx backups out of sites-enabled (breaks nginx -t)
for bak in /etc/nginx/sites-enabled/spart.bak-*; do
  [ -e "$bak" ] || continue
  sudo mkdir -p /tmp/nginx-backups
  sudo mv "$bak" /tmp/nginx-backups/
  echo "==> Moved $bak out of sites-enabled"
done

echo "==> Test & reload nginx"
sudo nginx -t
sudo systemctl reload nginx
echo "==> Launch blockers nginx applied"
