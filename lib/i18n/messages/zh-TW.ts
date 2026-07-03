import type { Translation } from "../types";
import { zhCN } from "./zh-CN";

/** Traditional Chinese */
export const zhTW: Translation = {
  ...zhCN,
  brand: {
    ...zhCN.brand,
    headline: "創作，更精緻的體驗",
    subhead: "圖像 · 影片 · 工作流 · API — 一個帳號全部搞定",
  },
  nav: {
    ...zhCN.nav,
    home: "首頁",
    imageGen: "圖片生成",
    videoGen: "影片生成",
    profile: "個人中心",
    login: "登入",
    register: "註冊",
  },
  home: {
    ...zhCN.home,
    tabs: { ...zhCN.home.tabs, inspire: "靈感發現", "video-effects": "影片特效" },
    promptModes: { image: "圖片", video: "影片", avatar: "數位人", motion: "動作模仿" },
  },
  hero: { ...zhCN.hero, studioSub: "圖片 · 影片 · 工作流 — 雲端即開即用" },
  inspire: { ...zhCN.inspire, remix: "一鍵同款" },
  filters: {
    ...zhCN.filters,
    models: ["全部", "本週精選", "推薦模型", "攝影", "電商", "動漫遊戲", "插畫", "平面", "建築室內", "創意"],
    videoEffects: ["全部", "精選", "電商", "時尚", "攝影", "動漫", "3D", "季節活動"],
    inspire: ["全部", "電商", "時尚", "攝影", "動漫遊戲", "插畫", "平面", "建築"],
  },
  auth: {
    ...zhCN.auth,
    loginTitle: "登入 Spart Data",
    submitLogin: "登入",
    submitRegister: "註冊",
    noAccount: "沒有帳號？",
    hasAccount: "已有帳號？",
  },
  common: { loading: "載入中…" },
};
