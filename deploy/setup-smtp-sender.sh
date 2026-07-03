#!/usr/bin/env bash
# Set outbound SMTP sender (Gmail) for registration verification codes.
# Usage: bash deploy/setup-smtp-sender.sh spartdata@gmail.com
# Then add Google App Password to /opt/spartdata-newapi/smtp.env (SMTPToken=...)
# and run: python3 deploy/configure-smtp-mysql.py
set -euo pipefail

EMAIL="${1:-spartdata@gmail.com}"
DEST="${SMTP_ENV_FILE:-/opt/spartdata-newapi/smtp.env}"

sudo mkdir -p "$(dirname "$DEST")"
sudo tee "$DEST" > /dev/null <<EOF
# Outbound mail for Spart Data registration codes
SMTPServer=smtp.gmail.com
SMTPPort=587
SMTPAccount=${EMAIL}
SMTPFrom=${EMAIL}
SMTPToken=
SMTPSSLEnabled=true
EOF
sudo chmod 600 "$DEST"
sudo chown ubuntu:ubuntu "$DEST" 2>/dev/null || true

echo "==> Wrote ${DEST} (sender: ${EMAIL})"
echo "==> Add Google App Password to SMTPToken= in that file, then:"
echo "    python3 /opt/spartdata-web/deploy/configure-smtp-mysql.py"
