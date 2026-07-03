#!/usr/bin/env python3
import json
import os
import subprocess
import sys

import pymysql


def connect():
    host = os.environ.get("MYSQL_HOST", "127.0.0.1")
    port = int(os.environ.get("MYSQL_PORT", "3307"))
    user = os.environ.get("MYSQL_USER", "spartapi")
    password = os.environ.get("MYSQL_PASSWORD", "")
    database = os.environ.get("MYSQL_DATABASE", "spartdata_newapi")
    if not password:
        out = subprocess.check_output(
            ["sudo", "docker", "exec", "spartdata-newapi", "printenv", "SQL_DSN"],
            text=True,
        ).strip()
        creds, rest = out.split("@", 1)
        user, password = creds.split(":", 1)
        host_port, database = rest.replace("tcp(", "").split(")/", 1)
        host, port_str = host_port.split(":")
        if host == "mysql":
            host = "127.0.0.1"
            port = 3307
    return pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        database=database.split("?")[0],
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )


def main():
    conn = connect()
    try:
        with conn.cursor() as cur:
            cur.execute("SHOW TABLES LIKE '%oauth%'")
            print("tables:", cur.fetchall())
            cur.execute("SHOW TABLES LIKE 'custom_oauth_providers'")
            if cur.fetchone():
                cur.execute("DESCRIBE custom_oauth_providers")
                print("schema:", json.dumps(cur.fetchall(), default=str))
                cur.execute("SELECT id, slug, name, enabled, client_id FROM custom_oauth_providers")
                print("rows:", json.dumps(cur.fetchall(), default=str))
    finally:
        conn.close()


if __name__ == "__main__":
    main()
