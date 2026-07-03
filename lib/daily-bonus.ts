import { scopedStorageKey, STORAGE_BASE } from "./user-scoped-storage";

function dailyClaimKey() {
  return scopedStorageKey(STORAGE_BASE.dailyClaim);
}

function dailyBalanceKey() {
  return scopedStorageKey(STORAGE_BASE.dailyBalance);
}

export function getDailyBonusBalance(): number {
  if (typeof window === "undefined") return 0;
  return Number(localStorage.getItem(dailyBalanceKey()) || "0");
}

export function claimDailyBonus(amount: number): { claimed: boolean; balance: number } {
  if (typeof window === "undefined") return { claimed: false, balance: 0 };
  const today = new Date().toISOString().slice(0, 10);
  const last = localStorage.getItem(dailyClaimKey());
  if (last === today) return { claimed: false, balance: getDailyBonusBalance() };
  const balance = getDailyBonusBalance() + amount;
  localStorage.setItem(dailyClaimKey(), today);
  localStorage.setItem(dailyBalanceKey(), String(balance));
  return { claimed: true, balance };
}

export function canClaimDailyBonus(): boolean {
  if (typeof window === "undefined") return false;
  const today = new Date().toISOString().slice(0, 10);
  return localStorage.getItem(dailyClaimKey()) !== today;
}
