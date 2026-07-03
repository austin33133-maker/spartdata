#!/usr/bin/env python3
import json, urllib.request, time
time.sleep(3)
status = json.load(urllib.request.urlopen("http://127.0.0.1:3000/api/status", timeout=10))
d = status.get("data", {})
print("email_verification=", d.get("email_verification"))
cfg = json.load(urllib.request.urlopen("http://127.0.0.1:3002/api/studio/auth/register-config", timeout=10))
print("studio_register_config=", cfg)
try:
    r = urllib.request.urlopen("http://127.0.0.1:3000/api/verification?email=test@gmail.com", timeout=15)
    print("verification_test=", r.read().decode()[:200])
except Exception as e:
    print("verification_test_error=", e)
