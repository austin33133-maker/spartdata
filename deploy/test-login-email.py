#!/usr/bin/env python3
import json
import subprocess
import pymysql

conn = pymysql.connect(host="127.0.0.1", port=3307, user="spartapi", password="YXKQFu31FNCPOLN73EMuOWWm", database="spartdata_newapi")
cur = conn.cursor()
cur.execute("SELECT username, email FROM users WHERE email != '' LIMIT 3")
rows = cur.fetchall()
conn.close()
for u, e in rows:
    body = json.dumps({"username": e, "password": "wrong"})
    out = subprocess.check_output([
        "curl", "-s", "-X", "POST", "http://127.0.0.1:3000/api/user/login",
        "-H", "Content-Type: application/json", "-d", body,
    ], text=True)
    print("email login", e[:30], "=>", out[:120])
