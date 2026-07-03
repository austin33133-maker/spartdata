from pathlib import Path

nginx = Path(__file__).resolve().parents[1] / "deploy" / "nginx-spartdata-web.conf"
text = nginx.read_text(encoding="utf-8", errors="replace")
old = """# AI showcase gallery assets (public/showcase/*.png|.mp4)
location ^~ /showcase/ {
    proxy_pass http://127.0.0.1:3002;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    expires 30d;
    add_header Cache-Control "public, max-age=2592000, stale-while-revalidate=86400";
    add_header Accept-Ranges bytes always;
}"""
new = """# AI showcase gallery assets (public/showcase/*.png|.mp4) — direct disk, avoids standalone drift
location ^~ /showcase/ {
    alias /opt/spartdata-web/public/showcase/;
    expires 7d;
    add_header Cache-Control "public, max-age=604800, stale-while-revalidate=86400" always;
    add_header Accept-Ranges bytes always;
    access_log off;
}"""
if old not in text:
    raise SystemExit("nginx showcase block not found")
nginx.write_text(text.replace(old, new), encoding="utf-8")
print("nginx showcase -> direct alias")
