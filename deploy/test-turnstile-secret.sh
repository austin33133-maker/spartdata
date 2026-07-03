#!/usr/bin/env bash
set -e
ENV=/opt/spartdata-web/.env.local
SEC=$(grep '^TURNSTILE_SECRET_KEY=' "$ENV" | cut -d= -f2- | tr -d '\r')
SITE=$(grep '^TURNSTILE_SITE_KEY=' "$ENV" | cut -d= -f2- | tr -d '\r')
echo "SITE_LEN=${#SITE} SEC_LEN=${#SEC}"
echo "SITE_PREFIX=${SITE:0:18}"
echo "SEC_PREFIX=${SEC:0:18}"
curl -s -X POST "https://challenges.cloudflare.com/turnstile/v0/siteverify" \
  --data-urlencode "secret=$SEC" \
  --data-urlencode "response=invalid-test-token"
echo
