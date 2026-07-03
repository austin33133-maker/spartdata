#!/usr/bin/env bash
set -e
# Query studio111 and token status in New API MySQL
sudo docker exec new-api-mysql mysql -uroot -pnewapi new_api -e "
SELECT id, username, quota FROM users WHERE username IN ('studio111', 'studio01', 'halou001') ORDER BY id DESC LIMIT 5;
SELECT t.id, t.user_id, t.name, t.status, LEFT(t.\`key\`, 24) AS key_prefix
FROM tokens t
JOIN users u ON u.id = t.user_id
WHERE u.username IN ('studio111', 'studio01', 'halou001');
SELECT key, value FROM options WHERE key IN ('QuotaForNewUser', 'AutomaticEnableToken');
"
