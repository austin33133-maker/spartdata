# Spart Data — Japan Market Compliance Workflow (2026-07-03)

One-shot remediation for legal entity, tokushoho, i18n, IA, trust pages, security headers, pricing/checkout copy, and pt expiry scaffolding.

## Step 0 — Placeholders (NOT filled in this run)

| Placeholder | Status | Notes |
|-------------|--------|-------|
| `LEGAL_ENTITY_EN` | **Missing** | Set on production via env; pages use disclosure fallback |
| `LEGAL_ENTITY_JA` | **Missing** | Falls back to `LEGAL_ENTITY_EN` |
| `CR_NUMBER` | **Missing** | `/company` shows disclosure text |
| `LEGAL_REPRESENTATIVE` | **Missing** | Tokushoho uses 請求があれば遅滞なく開示 |
| `LEGAL_ADDRESS_JA` | **Missing** | Tokushoho uses 請求があれば遅滞なく開示 |
| `LEGAL_PHONE` | **Missing** | Shows email fallback |
| `SUPPORT_EMAIL` | Default `contact@spartdata.com` | |
| `LEGAL_INVOICE_NUMBER` | **Fixed default** | 適格請求書…準備中文案 |
| `LEGAL_PT_EXPIRY` | **Fixed** | 購入日から180日 |

**Skipped until env is set:** exact entity name on legal pages, real phone/address/representative on `/tokushoho` and `/company`.

Configure via `.env.production.example` keys on the server before legal sign-off.

---

## Module 1 — Legal entity unification

**Files:** `lib/legal-config.ts`, `.env.production.example`, `components/layout/Header.tsx`, `components/studio/StudioSiteFooter.tsx`, `app/about/page.tsx`, `app/cases/page.tsx`

**Changes:**
- Removed SpartDate / Shenzhen Yipinhui / 050-1234-5678 from codebase
- Single HK operator via env; optional dev subcontractor only in privacy policy (`LEGAL_DEV_CONTRACTOR_JA`)

**Acceptance:**
| Check | Local | Production (pre-deploy) |
|-------|-------|-------------------------|
| `grep -ri spartdate\|yipinhui\|億品恵\|宝安区` in ts/tsx/js/json/md/html | **PASS (0 hits)** | N/A until deploy |
| Three legal docs use `LEGAL_ENTITY_EN` | **Partial** — fallback until env set | |

---

## Module 2 — Tokushoho (`/tokushoho`)

**Files:** `app/tokushoho/page.tsx`

**Changes:** 販売業者, 電話, 所在地, 運営責任者 from `legal-config`; added ポイント有効期限, ポイント払い戻し, 引渡時期; Stripe card payment; no Shenzhen address.

**Acceptance:** New fields render; no placeholder phone — **PASS locally**; production still old page until deploy.

---

## Module 3 — Terms & Privacy

**Files:** `app/terms/page.tsx`, `app/privacy/page.tsx`, `lib/ai-data-processors.ts`

**Changes:** pt expiry `LEGAL.ptExpiry`; enumerated refunds (removed 原則として返金不可); APPI 域外適用; AI processors by country; PPC link; 最終改定日.

**Acceptance:** **PASS locally** (grep confirms no 原則として返金不可 in terms).

---

## Module 4 — i18n (ja-first)

**Files:** `lib/i18n/registry.ts`, `lib/site-metadata.ts`, `app/page.tsx`, `app/manifest.ts`, `lib/i18n/messages/ja.ts`, `components/studio/studio-nav.ts`, `StudioIconRail.tsx`, `StudioHomeSsrShell.tsx`, `StudioHomeWelcome.tsx`, `scripts/verify-ja-locale.mjs`, `scripts/compare-i18n-keys.mjs`, `.github/workflows/verify-ja-locale.yml`, `package.json`

**Changes:**
- Default locale: non-zh Accept-Language → `ja`
- JP meta description (no 图片·视频·灵感·一键生成)
- Nav keys English ids; rail labels from i18n
- CI: `npm run verify:ja-locale`

**Remaining:** Some billing/membership panels still Chinese when locale=zh-CN; logged-in-only routes not in CI path list.

**Acceptance:**
| Check | Local | Production |
|-------|-------|------------|
| ja meta description | **PASS** (site-metadata) | **FAIL** — still old Chinese meta until deploy |
| No banned strings on public routes | Run `npm run verify:ja-locale` after `npm start` | Not verified |

---

## Module 5 — Information architecture

**Files:** `next.config.mjs`, `components/studio/studio-nav.ts`, `lib/i18n/messages/ja.ts` (headline)

**Changes:** Redirects `/gallery`, `/inspiration`, `/skills` → `/`; `/workflows` → `/ai-tool/apps`; `/pricing-api` → `/pricing`; nav trimmed to Home / Image gen / Agent / API; JP value prop copy.

**Remaining:** Homepage still shows inspiration feed/masonry (real showcase data); not removed per “two lines only” — feed uses production showcase assets.

---

## Module 6 — Trust infrastructure

**Files:** `app/company/page.tsx`, `components/studio/StudioSiteFooter.tsx`, `app/sitemap.ts`

**Changes:** `/company` 会社概要; footer links 利用規約 | プライバシー | 特定商取引法 | 会社概要 | お問い合わせ; AGPL source link.

**Acceptance:** `/company` **PASS locally** (build); production **404** until deploy.

---

## Module 7 — Security headers

**Files:** `lib/security-headers.ts`, `middleware.ts`

**Changes:** Removed `http:` from CSP `img-src`; documented `unsafe-eval` (Next.js runtime).

### Ops — nginx duplicate headers (NOT in repo — apply on server)

Remove duplicate headers from nginx so only Next.js middleware sets them:

```nginx
# In /etc/nginx/sites-enabled/spartdata-web (or equivalent)
# REMOVE or comment out these add_header lines in the Next.js proxy location:
#   add_header Permissions-Policy ...;
#   add_header Referrer-Policy ...;
#   add_header X-Frame-Options ...;
#   add_header X-Content-Type-Options ...;
# Keep Strict-Transport-Security at nginx OR Next.js — not both (currently Next.js only in prod).
```

**Production curl (2026-07-03, pre-deploy):**
```
Permissions-Policy: (duplicate ×2, different values)
Referrer-Policy: (duplicate ×2)
X-Frame-Options: (duplicate ×2)
CSP img-src still contains http: (old build + nginx)
```

**Cookies:** `spart_uid` and proxied New API cookies — HttpOnly + SameSite=Lax + Secure in production (`lib/studio-auth-proxy.ts`).

---

## Module 8 — Pricing & checkout compliance

**Files:** `app/pricing/page.tsx`, `components/billing/TokushohoCheckoutConsent.tsx`, `components/billing/StripeCheckoutButton.tsx`, `app/api/studio/billing/checkout/route.ts`, `components/billing/PaymentQrPanel.tsx`

**Changes:** pt expiry + 法人のお客様へ on pricing; checkout checkbox required; API rejects without `tokushohoConsent`; QR panel JP labels.

**Remaining:** New API native top-up (non-Stripe) has no consent gate — document for product follow-up.

---

## Module 9 — pt expiry backend

**Files:** `lib/pt-expiry.ts`, `lib/pt-lots-server.ts`, `app/api/studio/billing/pt-lots/route.ts`, `app/api/studio/billing/stripe/webhook/route.ts`, `scripts/expire-pt-lots.mjs`, `components/billing/PtLotsPanel.tsx`, `components/billing/StudioBillingPage.tsx`

**Changes:**
- 180-day lots with FIFO deduct
- Stripe webhook grants lot on checkout/payment_intent
- Cron script `npm run expire:pt-lots`
- Billing UI shows batch expiry

**Not implemented (requires New API + email infra):**
- FIFO deduction against New API quota on generation
- 14-day expiry reminder emails (Japanese)
- Legacy user migration announcement + grant from launch date
- Webhook → New API pt credit (lots are local `.data/pt-lots/` only)

---

## Manual follow-up (lawyer / tax / ops)

1. **Set production env** — all Step 0 placeholders on server + PM2 ecosystem
2. **Deploy** this branch to `13.193.221.236` via `deploy/deploy.ps1`
3. **nginx** — remove duplicate security headers (snippet above)
4. **資金決済法** — counsel confirm 180-day prepaid exemption for HK entity
5. **適格請求書** — 納税管理人 / 登録申請
6. **Stripe webhook** — point Dashboard to `/api/studio/billing/stripe/webhook`, set `STRIPE_WEBHOOK_SECRET`
7. **Cron** — daily `npm run expire:pt-lots` on app server

---

## Local self-check results (2026-07-03)

### 1. Entity grep (Module 1)

```powershell
rg -i "spartdate|yipinhui|億品恵|宝安区" --glob "*.{ts,tsx,js,jsx,json,md,html}"
# Result: 0 matches — PASS
```

### 2. ja homepage meta (Module 4)

```powershell
# Local (after npm run build): lib/site-metadata.ts + app/page.tsx → Japanese description
# Production curl (pre-deploy): still "图片 · 视频 · 灵感 · 一键生成" — FAIL until deploy
curl.exe -s -H "Accept-Language: ja" https://www.spartdata.com/ | findstr "description"
```

### 3. `/company` and `/tokushoho` fields (Modules 2 & 6)

```powershell
# Local: npm run build — routes generated (67 pages)
# Production: /company → 404; /tokushoho → old Shenzhen content — deploy required
curl.exe -sI https://www.spartdata.com/company
curl.exe -s https://www.spartdata.com/tokushoho | findstr "050-1234"
```

### 4. Security headers (Module 7)

```powershell
curl.exe -sI https://www.spartdata.com/ | findstr /i "permissions-policy referrer-policy x-frame-options"
# Duplicate headers observed — nginx ops required + redeploy
```

### 5. Build

```
npm run build — PASS (Next.js 14.2.35, 67 static pages)
```

---

## Git commits (modules 1–9)

See `git log --oneline -9` for English messages per module.
