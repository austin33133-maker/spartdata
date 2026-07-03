#!/usr/bin/env python3
import json
import subprocess
import pymysql
import os

def connect():
    out = subprocess.check_output(
        ["sudo", "docker", "exec", "spartdata-newapi", "printenv", "SQL_DSN"], text=True
    ).strip()
    creds, rest = out.split("@", 1)
    user, password = creds.split(":", 1)
    host_port, database = rest.replace("tcp(", "").split(")/", 1)
    host, port_str = host_port.split(":")
    host = "127.0.0.1" if host == "mysql" else host
    port = 3307 if host == "127.0.0.1" else int(port_str.split("?")[0])
    return pymysql.connect(
        host=host, port=port, user=user, password=password,
        database=database.split("?")[0], charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )

conn = connect()
with conn.cursor() as cur:
    cur.execute("SELECT * FROM custom_oauth_providers")
    print("providers:", json.dumps(cur.fetchall(), default=str))
    cur.execute("SELECT `key`, LEFT(value,120) v FROM options WHERE `key` LIKE '%oauth%' OR `key` LIKE '%OAuth%' OR `key` LIKE '%GitHub%' OR `key` LIKE '%OIDC%'")
    print("options:", json.dumps(cur.fetchall(), default=str))
conn.close()
