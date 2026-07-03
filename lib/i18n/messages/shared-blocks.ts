import type { Translation } from "../types";

/** Shared LibLib-style newcomer copy — imported by all locales */
export const sharedBenefits: Translation["benefits"] = {
  images: "~{count} creative images",
  videos: "~{count} short videos",
  storage: "{gb}GB cloud storage",
  models: "Premium models free trial",
};

export const sharedExitIntent: Translation["exitIntent"] = {
  title: "Really leaving?",
  subtitle: "New users get {daily} pt every day after login ~",
  cta: "Log in & claim pt",
  later: "Maybe later",
};

export const sharedWelcome: Translation["welcome"] = {
  badge: "Welcome",
  title: "Welcome back, {name}!",
  subtitle: "Daily {daily} pt refreshed · Premium models & cloud storage unlocked",
  cta: "Start creating",
  later: "Explore first",
};

export const sharedApps: Translation["apps"] = {
  imageProcessing: "Image tools",
  commerce: "E-commerce",
  upscale: "HD Upscale",
  upscaleDesc: "Flux-powered upscale",
  removeBg: "Remove background",
  removeBgDesc: "Clean cutout",
  inpaint: "Inpaint / edit",
  inpaintDesc: "Local redraw with prompt",
  expand: "Outpaint",
  expandDesc: "Smart expand canvas",
  lineart: "Line art extract",
  lineartDesc: "Sketch extraction",
  swapBg: "Swap background",
  swapBgDesc: "Product background replace",
  productRefine: "Product refine",
  productRefineDesc: "E-commerce retouch",
  uploadHint: "Upload image",
  uploadRequired: "Please upload an image first",
  promptRequired: "Please enter an edit prompt",
  scale: "Upscale factor",
  inpaintPlaceholder: "Describe what to change…",
  generate: "Generate",
  costPt: "{cost} pt",
  history: "History",
  filterAll: "All",
  filterImage: "Images",
  emptyHistory: "No results yet",
  comingSoon: "Coming soon",
  failed: "Generation failed",
  pendingMapping: "Check API model mapping in Console",
};

export const sharedNewcomer: Translation["newcomer"] = {
  title: "Newcomer experience pack",
  claimed: "Pack claimed",
  dailyTitle: "Daily free {daily} pt",
  remaining: "Remaining: {balance} pt",
  nextClaim: "Next claim: tomorrow 00:00 (UTC)",
  useNow: "Use now",
  loraTitle: "5 free LoRA trainings / month",
  loraRemaining: "Remaining: {count}",
  loraReset: "Resets: 1st of each month",
  memberModels: "Member models free trial",
  storageTitle: "{gb}GB cloud storage",
  forever: "Valid: forever",
};
