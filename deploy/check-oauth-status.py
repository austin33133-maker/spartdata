#!/usr/bin/env python3
import json, urllib.request
status = json.load(urllib.request.urlopen("http://127.0.0.1:3000/api/status"))
providers = status.get("data", {}).get("custom_oauth_providers", [])
for p in providers:
    slug = p.get("slug")
    print(f"{slug}: enabled={p.get('enabled')} has_client_id={bool(p.get('client_id'))}")
config = json.load(urllib.request.urlopen("http://127.0.0.1:3002/api/studio/auth/oauth/config"))
print("studio_config:", json.dumps(config, ensure_ascii=False)[:500])
