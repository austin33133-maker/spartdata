# Social proof content

Edit `data/social-proof.json` to swap in **real customer quotes**, roles, and metrics.

## Structure

- `platforms` — marketplace names (label is “Works for”, not “Official partner”)
- `metrics` — verifiable product facts (`value` + localized `label`)
- `testimonials` — `quote` and `role` per locale (`en`, `ja`, `zh-CN`, `zh-TW`)

After editing, redeploy Studio (`npm run build` + pm2 restart).
