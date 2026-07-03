/**
 * Legal entity & Japan-market compliance placeholders.
 * Set on production via env — see .env.production.example (Step 0).
 * Do NOT hardcode company names; missing values use disclosure fallbacks only.
 */

export const PT_EXPIRY_DAYS = 180;

export const LEGAL = {
  brandName: "Spart Data",
  entityEn: process.env.LEGAL_ENTITY_EN?.trim() ?? "",
  entityJa:
    process.env.LEGAL_ENTITY_JA?.trim() ??
    process.env.LEGAL_ENTITY_EN?.trim() ??
    "",
  crNumber: process.env.CR_NUMBER?.trim() ?? "",
  representative: process.env.LEGAL_REPRESENTATIVE?.trim() ?? "",
  addressJa: process.env.LEGAL_ADDRESS_JA?.trim() ?? "",
  phone: process.env.LEGAL_PHONE?.trim() ?? "",
  email:
    process.env.SUPPORT_EMAIL?.trim() ??
    process.env.LEGAL_EMAIL?.trim() ??
    "contact@spartdata.com",
  invoiceNumber:
    process.env.LEGAL_INVOICE_NUMBER?.trim() ??
    "適格請求書発行事業者として登録申請準備中です(海外事業者のため納税管理人経由で対応予定)",
  ptExpiry: process.env.LEGAL_PT_EXPIRY?.trim() ?? "購入日から180日",
  ptExpiryDays: PT_EXPIRY_DAYS,
  lastUpdated: "2026年7月3日",
  dataRegion: "AWS 東京リージョン（ap-northeast-1）",
  /** Optional — privacy policy subcontractor only; set LEGAL_DEV_CONTRACTOR_JA on server */
  devContractorJa: process.env.LEGAL_DEV_CONTRACTOR_JA?.trim() ?? "",
  newApiAgpl: "Powered by new-api (AGPLv3)",
  newApiSourceUrl:
    process.env.NEWAPI_FORK_SOURCE_URL?.trim() ??
    "https://github.com/Calcium-Ion/new-api",
} as const;

/** @deprecated use LEGAL.entityEn */
export function legalCompanyName(): string {
  return legalEntityEnDisplay();
}

export function legalEntityEnDisplay(): string {
  return LEGAL.entityEn || "（法人名は特定商取引法表記に記載のとおり）";
}

export function legalEntityJaDisplay(): string {
  if (LEGAL.entityJa) return `${LEGAL.entityJa}（香港法人）`;
  return legalEntityEnDisplay();
}

export function legalPhoneDisplay(): string {
  if (LEGAL.phone) return LEGAL.phone;
  return `${LEGAL.email}（メールにてお問い合わせください）`;
}

export function legalRepresentativeDisplay(): string {
  if (LEGAL.representative) return LEGAL.representative;
  return "請求があれば遅滞なく開示";
}

export function legalAddressDisplay(): string {
  if (LEGAL.addressJa) return LEGAL.addressJa;
  return "請求があれば遅滞なく開示（香港法人）";
}

export function isLegalEntityConfigured(): boolean {
  return Boolean(LEGAL.entityEn && LEGAL.addressJa && LEGAL.phone && LEGAL.representative);
}
