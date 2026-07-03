/**

 * Spart Data pt — LibLib-style: no signup grant; daily login check-in only.

 * Backend New API quota = UI pt (1:1 at PT_PER_USD anchor).

 */



import { MODEL_COST_PT, PLANS_USD, PT_PER_USD } from "./pricing-global";



/** Display & billing: 100 pt = $1 USD (global anchor) */

export const QUOTA_PER_USD = PT_PER_USD;



/** Matches QuotaForNewUser on server — LibLib gives 0 on register */

export const NEW_USER_QUOTA = 0;



/** Daily login grant (~10 standard images at global model cost) */

export const DAILY_BONUS_QUOTA = 40;



export const USAGE_QUOTA = {

  imageStd: MODEL_COST_PT.imageStandard,

  image4k: MODEL_COST_PT.imagePro,

  videoShort: MODEL_COST_PT.videoFast,

  chat1k: MODEL_COST_PT.chat1k,

  loraTrain: MODEL_COST_PT.loraTrain,

} as const;



export const PLAN_QUOTA = {

  creator: PLANS_USD.creator.monthlyPt,

  pro: PLANS_USD.pro.monthlyPt,

  studio: PLANS_USD.studio.monthlyPt,

} as const;



export const NEWCOMER_PERKS = {

  storageGb: 3,

  loraPerMonth: 5,

  memberModelsForever: true,

} as const;



export function yenToQuota(yen: number, yenPerUsd = 150): number {

  return Math.round((yen / yenPerUsd) * QUOTA_PER_USD);

}



export function usdToQuota(usd: number): number {

  return Math.round(usd * QUOTA_PER_USD);

}



export function quotaToUsd(quota: number): number {

  return quota / QUOTA_PER_USD;

}



export function formatQuota(quota: number, locale = "en"): string {

  return quota.toLocaleString(locale);

}



export function formatQuotaPt(quota: number, locale = "en"): string {

  return `${formatQuota(quota, locale)} pt`;

}



/** Creative estimate for marketing copy */

export function approxCreativeImages(pt: number): number {

  return Math.floor(pt / USAGE_QUOTA.imageStd);

}



export function approxVideos(pt: number): number {

  return Math.floor(pt / USAGE_QUOTA.videoShort);

}



export function quotaToDisplayPts(quota: number): number {

  return quota;

}

