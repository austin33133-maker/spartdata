#!/usr/bin/env python3
"""One-shot: set SMTPToken in smtp.env and run configure-smtp-mysql."""
from __future__ import annotations

import os
import subprocess
import sys

TOKEN = sys.argv[1].replace(" ", "").strip() if len(sys.argv) > 1 else ""
if len(TOKEN) < 10:
    raise SystemExit("usage: apply-smtp-token.py <app-password>")

path = "/opt/spartdata-newapi/smtp.env"
lines = []
if os.path.isfile(path):
    for line in open(path, encoding="utf-8"):
        if line.startswith("SMTPToken="):
            lines.append(f"SMTPToken={TOKEN}\n")
        else:
            lines.append(line)
else:
    email = "spartdata@gmail.com"
    lines = [
        f"SMTPServer=smtp.gmail.com\n",
        f"SMTPPort=587\n",
        f"SMTPAccount={email}\n",
        f"SMTPFrom={email}\n",
        f"SMTPToken={TOKEN}\n",
        f"SMTPSSLEnabled=true\n",
    ]

with open("/tmp/smtp.env.new", "w", encoding="utf-8") as f:
    f.writelines(lines)
subprocess.run(["sudo", "cp", "/tmp/smtp.env.new", path], check=True)
subprocess.run(["sudo", "chmod", "600", path], check=True)
os.remove("/tmp/smtp.env.new")

script = "/opt/spartdata-web/deploy/configure-smtp-mysql.py"
if not os.path.isfile(script):
    script = "/tmp/configure-smtp-mysql.py"
subprocess.run(["python3", script], check=True)
