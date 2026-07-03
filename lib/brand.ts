import {
  NEW_USER_QUOTA,
  DAILY_BONUS_QUOTA,
  QUOTA_PER_USD,
  formatQuotaPt,
} from "./quota";

export const BRAND = {
  name: "Spart Data",
  product: "Forge Studio",
  signupQuota: NEW_USER_QUOTA,
  dailyBonusQuota: DAILY_BONUS_QUOTA,
  quotaPerUsd: QUOTA_PER_USD,

  colors: {
    ink: "#0B1220",
    slate: "#64748B",
    accent: "#F37021",
    accentAlt: "#FF7700",
    gold: "#C9A227",
    surface: "#FFFFFF",
    border: "#EBECEF",
  },
} as const;

export { formatQuotaPt as formatPt, NEW_USER_QUOTA, DAILY_BONUS_QUOTA, QUOTA_PER_USD } from "./quota";
