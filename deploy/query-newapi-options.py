#!/usr/bin/env python3
import json, subprocess, pymysql, sys
out=subprocess.check_output(['sudo','docker','exec','spartdata-newapi','printenv','SQL_DSN'], text=True).strip()
creds, rest = out.split('@',1)
user, password = creds.split(':',1)
host_port, database = rest.replace('tcp(','').split(')/',1)
conn=pymysql.connect(host='127.0.0.1',port=3307,user=user,password=password,database=database.split('?')[0],charset='utf8mb4',cursorclass=pymysql.cursors.DictCursor)
with conn.cursor() as cur:
    if len(sys.argv) > 1 and sys.argv[1] == 'server-address':
        cur.execute("SELECT value FROM options WHERE `key` = 'ServerAddress'")
        row = cur.fetchone()
        print(row['value'] if row else '')
    else:
        cur.execute("SELECT `key`, value FROM options WHERE `key` IN ('ServerAddress','SystemName')")
        print(json.dumps(cur.fetchall(), ensure_ascii=False))
conn.close()
