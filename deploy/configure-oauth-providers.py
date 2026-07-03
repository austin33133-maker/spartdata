#!/usr/bin/env python3
"""Upsert JP OAuth providers (LINE · Google · Apple · Yahoo) in New API MySQL."""
from __future__ import annotations

import json
import os
import subprocess
import sys
import time

import pymysql

REDIRECT_BASE = os.environ.get("OAUTH_REDIRECT_BASE", "https://www.spartdata.com/oauth")

PROVIDERS = [
    {
        "slug": "line",
        "name": "LINE",
        "icon": "line",
        "authorization_endpoint": "https://access.line.me/oauth2/v2.1/authorize",
        "token_endpoint": "https://api.line.me/oauth2/v2.1/token",
        "user_info_endpoint": "https://api.line.me/oauth2/v2.1/userinfo",
        "scopes": "openid profile email",
        "user_id_field": "sub",
        "username_field": "name",
        "display_name_field": "name",
        "email_field": "email",
        "auth_style": 1,
        "env_id": "OAUTH_LINE_CLIENT_ID",
        "env_secret": "OAUTH_LINE_CLIENT_SECRET",
    },
    {
        "slug": "google",
        "name": "Google",
        "icon": "google",
        "authorization_endpoint": "https://accounts.google.com/o/oauth2/v2/auth",
        "token_endpoint": "https://oauth2.googleapis.com/token",
        "user_info_endpoint": "https://openidconnect.googleapis.com/v1/userinfo",
        "scopes": "openid profile email",
        "user_id_field": "sub",
        "username_field": "email",
        "display_name_field": "name",
        "email_field": "email",
        "auth_style": 0,
        "env_id": "OAUTH_GOOGLE_CLIENT_ID",
        "env_secret": "OAUTH_GOOGLE_CLIENT_SECRET",
    },
    {
        "slug": "apple",
        "name": "Apple",
        "icon": "apple",
        "authorization_endpoint": "https://appleid.apple.com/auth/authorize",
        "token_endpoint": "https://appleid.apple.com/auth/token",
        "user_info_endpoint": "",
        "scopes": "name email",
        "user_id_field": "sub",
        "username_field": "email",
        "display_name_field": "name",
        "email_field": "email",
        "auth_style": 1,
        "env_id": "OAUTH_APPLE_CLIENT_ID",
        "env_secret": "OAUTH_APPLE_CLIENT_SECRET",
    },
    {
        "slug": "yahoo",
        "name": "Yahoo! JAPAN",
        "icon": "yahoo",
        "authorization_endpoint": "https://auth.login.yahoo.co.jp/yconnect/v2/authorization",
        "token_endpoint": "https://auth.login.yahoo.co.jp/yconnect/v2/token",
        "user_info_endpoint": "https://userinfo.yahooapis.jp/yconnect/v2/attribute",
        "scopes": "openid profile email",
        "user_id_field": "sub",
        "username_field": "email",
        "display_name_field": "nickname",
        "email_field": "email",
        "auth_style": 0,
        "env_id": "OAUTH_YAHOO_CLIENT_ID",
        "env_secret": "OAUTH_YAHOO_CLIENT_SECRET",
    },
]


def load_env() -> None:
    for path in ("/tmp/oauth-keys.env", "/opt/spartdata-newapi/oauth-keys.env"):
        if os.path.isfile(path):
            for line in open(path, encoding="utf-8"):
                line = line.strip()
                if line and "=" in line and not line.startswith("#"):
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())


def connect() -> pymysql.connections.Connection:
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
    else:
        port = int(port_str.split("?")[0])
    return pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        database=database.split("?")[0],
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )


def upsert_provider(cur: pymysql.cursors.DictCursor, spec: dict) -> dict:
    client_id = os.environ.get(spec["env_id"], "").strip()
    client_secret = os.environ.get(spec["env_secret"], "").strip()
    enabled = 1 if client_id and client_secret else 0

    cur.execute("SELECT id, client_id, enabled FROM custom_oauth_providers WHERE slug = %s", (spec["slug"],))
    row = cur.fetchone()
    now = time.strftime("%Y-%m-%d %H:%M:%S")

    fields = {
        "name": spec["name"],
        "icon": spec["icon"],
        "enabled": enabled,
        "client_id": client_id,
        "client_secret": client_secret,
        "authorization_endpoint": spec["authorization_endpoint"],
        "token_endpoint": spec["token_endpoint"],
        "user_info_endpoint": spec["user_info_endpoint"],
        "scopes": spec["scopes"],
        "user_id_field": spec["user_id_field"],
        "username_field": spec["username_field"],
        "display_name_field": spec["display_name_field"],
        "email_field": spec["email_field"],
        "well_known": None,
        "auth_style": spec["auth_style"],
        "updated_at": now,
    }

    if row:
        cur.execute(
            """
            UPDATE custom_oauth_providers SET
              name=%(name)s, icon=%(icon)s, enabled=%(enabled)s,
              client_id=%(client_id)s, client_secret=%(client_secret)s,
              authorization_endpoint=%(authorization_endpoint)s,
              token_endpoint=%(token_endpoint)s,
              user_info_endpoint=%(user_info_endpoint)s,
              scopes=%(scopes)s,
              user_id_field=%(user_id_field)s, username_field=%(username_field)s,
              display_name_field=%(display_name_field)s, email_field=%(email_field)s,
              well_known=%(well_known)s, auth_style=%(auth_style)s, updated_at=%(updated_at)s
            WHERE slug=%(slug)s
            """,
            {**fields, "slug": spec["slug"]},
        )
        provider_id = row["id"]
    else:
        cur.execute(
            """
            INSERT INTO custom_oauth_providers (
              name, slug, icon, enabled, client_id, client_secret,
              authorization_endpoint, token_endpoint, user_info_endpoint,
              scopes, user_id_field, username_field, display_name_field, email_field,
              well_known, auth_style, created_at, updated_at
            ) VALUES (
              %(name)s, %(slug)s, %(icon)s, %(enabled)s, %(client_id)s, %(client_secret)s,
              %(authorization_endpoint)s, %(token_endpoint)s, %(user_info_endpoint)s,
              %(scopes)s, %(user_id_field)s, %(username_field)s, %(display_name_field)s, %(email_field)s,
              %(well_known)s, %(auth_style)s, %(created_at)s, %(updated_at)s
            )
            """,
            {**fields, "slug": spec["slug"], "created_at": now},
        )
        provider_id = cur.lastrowid

    return {
        "id": int(provider_id),
        "slug": spec["slug"],
        "enabled": bool(enabled),
        "has_credentials": bool(client_id and client_secret),
        "redirect_uri": f"{REDIRECT_BASE}/{spec['slug']}",
    }


def reload_oauth_registry() -> None:
    subprocess.run(["sudo", "docker", "restart", "spartdata-newapi"], check=True, timeout=120)


def main() -> int:
    load_env()
    conn = connect()
    results = []
    try:
        with conn.cursor() as cur:
            for spec in PROVIDERS:
                results.append(upsert_provider(cur, spec))
            conn.commit()
    finally:
        conn.close()

    reload_oauth_registry()
    print(json.dumps({"ok": True, "providers": results, "redirect_base": REDIRECT_BASE}, ensure_ascii=False, indent=2))
    enabled = [p["slug"] for p in results if p["enabled"]]
    if not enabled:
        print(
            "\nNOTE: No providers enabled — add keys to /tmp/oauth-keys.env and re-run.",
            file=sys.stderr,
        )
        print(
            "  OAUTH_LINE_CLIENT_ID / OAUTH_LINE_CLIENT_SECRET",
            file=sys.stderr,
        )
        print(
            "  OAUTH_GOOGLE_CLIENT_ID / OAUTH_GOOGLE_CLIENT_SECRET",
            file=sys.stderr,
        )
        print(
            "  OAUTH_APPLE_CLIENT_ID / OAUTH_APPLE_CLIENT_SECRET",
            file=sys.stderr,
        )
        print(
            "  OAUTH_YAHOO_CLIENT_ID / OAUTH_YAHOO_CLIENT_SECRET",
            file=sys.stderr,
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
