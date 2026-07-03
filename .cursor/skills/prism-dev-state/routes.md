# Spart Data + common dev routes

## Local (LOCAL)

```
http://localhost:3000/
http://localhost:3000/generate
http://localhost:3000/ai-tool/image-generator
http://localhost:3000/console
http://localhost:3000/docs
http://localhost:3000/me/settings
http://localhost:3000/gallery
http://localhost:3000/workflow
```

## Production (PROD — read-only)

```
https://www.spartdata.com/
https://www.spartdata.com/v1
```

## Test flows

1. Home loads → 4 tabs visible
2. `/generate` → WebUI panel
3. `/console` → model selector
4. `/me/settings` → SENSITIVE, user only

## Port defaults

| Stack | Port |
|-------|------|
| Next.js (this repo) | 3000 |
| Vite | 5173 |
| Webpack dev | 8080 |

If port differs, ask user once; do not guess PROD.
