#!/bin/bash
# Allow New API role=100 admins to access founder/admin midplatform APIs.
set -e
TARGET="/var/www/spart/server/founder-endpoints.js"
MARKER="newapi-admin-bridge"

if [ ! -f "$TARGET" ]; then
  echo "WARN: $TARGET not found; skip"
  exit 0
fi

if grep -q "$MARKER" "$TARGET"; then
  echo "==> Hermes founder New API bridge already applied"
  exit 0
fi

python3 << 'PY'
from pathlib import Path

path = Path("/var/www/spart/server/founder-endpoints.js")
text = path.read_text(encoding="utf-8")
marker = "newapi-admin-bridge"

inject = """
const http = require('http');

function checkNewApiAdmin(req) {
  return new Promise(function (resolve) {
    var opts = {
      hostname: '127.0.0.1',
      port: 3000,
      path: '/api/user/self',
      method: 'GET',
      headers: { cookie: req.headers.cookie || '' },
    };
    var r = http.request(opts, function (res) {
      var body = '';
      res.on('data', function (c) { body += c; });
      res.on('end', function () {
        try {
          var j = JSON.parse(body);
          resolve(j.data && j.data.role === 100);
        } catch (_) {
          resolve(false);
        }
      });
    });
    r.on('error', function () { resolve(false); });
    r.end();
  });
}
"""

old = "function requireFounder(sessions) {\n  return function (req, res, next) {\n    const email = sessionEmail(req, sessions);\n    if (!email || !roles.isFounder(email)) {\n      return res.status(403).json({ error: 'founder_only' });\n    }\n    req.founderEmail = email;\n    next();\n  };\n}"

new = """function requireFounder(sessions) {
  return async function (req, res, next) {
    const email = sessionEmail(req, sessions);
    if (email && roles.isFounder(email)) {
      req.founderEmail = email;
      return next();
    }
    if (await checkNewApiAdmin(req)) {
      req.founderEmail = 'newapi-admin';
      return next();
    }
    return res.status(403).json({ error: 'founder_only' });
  };
}"""

if old not in text:
    print("WARN: requireFounder block not found; skip")
    raise SystemExit(0)

if "function checkNewApiAdmin" not in text:
    text = text.replace("'use strict';\n", "'use strict';\n" + inject + "\n", 1)

text = text.replace(old, new, 1)
path.write_text(text, encoding="utf-8")
print("==> Patched founder-endpoints.js for New API admin")
PY

# Restart hermes if managed by www-data PM2
if sudo -u www-data pm2 list 2>/dev/null | grep -q spart-hermes; then
  sudo -u www-data pm2 restart spart-hermes || true
elif systemctl is-active spart-hermes.service >/dev/null 2>&1; then
  sudo systemctl restart spart-hermes.service || true
else
  echo "WARN: hermes process not managed; patch saved — restart manually if needed"
fi

echo "==> Done: founder APIs accept New API admin session"
