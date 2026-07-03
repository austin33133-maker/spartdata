#!/bin/bash
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT key, value FROM options WHERE key LIKE 'console%';"
echo "---ServerAddress---"
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT value FROM options WHERE key='ServerAddress';"
