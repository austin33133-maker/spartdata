#!/usr/bin/env python3
import os, pymysql, urllib.parse, urllib.request
env_file = "/opt/spartdata-newapi/.env.mysql"
for line in open(env_file, encoding="utf-8"):
    line = line.strip()
    if line and "=" in line and not line.startswith("#"):
        k, v = line.split("=", 1)
        os.environ.setdefault(k, v)
conn = pymysql.connect(host="127.0.0.1", port=3307, user=os.environ["MYSQL_USER"], password=os.environ["MYSQL_PASSWORD"], database=os.environ["MYSQL_DATABASE"], charset="utf8mb4")
cur = conn.cursor()
cur.execute("SELECT `key`, value FROM options WHERE `key` LIKE '%Turnstile%' OR `key`='EmailVerificationEnabled'")
for row in cur.fetchall():
    print(row)
conn.close()
email = "test@gmail.com"
url = "http://127.0.0.1:3000/api/verification?" + urllib.parse.urlencode({"email": email})
print("GET", url)
print(urllib.request.urlopen(url, timeout=5).read().decode()[:200])
