#!/usr/bin/env python3
import json, urllib.request
d = json.load(urllib.request.urlopen("http://127.0.0.1:3000/api/status", timeout=5))
data = d.get("data", {})
for k, v in sorted(data.items()):
    if any(x in k.lower() for x in ("email", "mail", "verif", "register", "turnstile")):
        print(f"{k}={v}")
