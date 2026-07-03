#!/usr/bin/env python3
import json
import urllib.request

status = json.load(urllib.request.urlopen("http://127.0.0.1:3000/api/status", timeout=5))
print("checkin_enabled:", status["data"].get("checkin_enabled"))
