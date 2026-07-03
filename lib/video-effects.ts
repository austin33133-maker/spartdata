import type { ModelItem } from "./types";
import { MODEL_COST_PT } from "./pricing-global";

export interface VideoEffectPreset {
  id: string;
  name: string;
  prompt: string;
  model: string;
  duration: number;
  aspect_ratio: string;
  cost: number;
  tags: string[];
  category: VideoEffectCategory;
}

export type VideoEffectCategory =
  | "all"
  | "ecommerce"
  | "fashion"
  | "festival"
  | "cinematic"
  | "portrait"
  | "product";

export const EFFECT_CATEGORIES: { id: VideoEffectCategory; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "ecommerce", label: "电商" },
  { id: "fashion", label: "时尚" },
  { id: "festival", label: "节日" },
  { id: "cinematic", label: "影视" },
  { id: "portrait", label: "人像" },
  { id: "product", label: "产品" },
];

/** Map legacy effect costs (~95–140 pt) to global USD anchor (~50–70 pt). */
function scaledVideoCost(legacy: number): number {
  return Math.min(
    MODEL_COST_PT.videoPremium,
    Math.max(MODEL_COST_PT.videoFast, Math.round((legacy * 0.55) / 2) * 2)
  );
}

const PRESETS: VideoEffectPreset[] = [
  {
    id: "effect-sakura",
    name: "樱花季特效",
    prompt: "Cherry blossom petals falling, soft pink atmosphere, seasonal marketing, cinematic",
    model: "seedance-2",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 120,
    tags: ["季节"],
    category: "festival",
  },
  {
    id: "effect-firework",
    name: "烟花粒子特效",
    prompt: "Fireworks particle burst at night, golden sparks, celebration, slow motion",
    model: "kling-3",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 110,
    tags: ["节日"],
    category: "festival",
  },
  {
    id: "fx-product-spin",
    name: "360° 产品旋转",
    prompt: "360 product spin on pedestal, studio lighting, e-commerce hero",
    model: "seedance-2",
    duration: 5,
    aspect_ratio: "1:1",
    cost: 115,
    tags: ["电商"],
    category: "product",
  },
  {
    id: "fx-bullet-time",
    name: "子弹时间",
    prompt: "Bullet time camera orbit, dramatic slow motion, action hero",
    model: "kling-3",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 130,
    tags: ["影视"],
    category: "cinematic",
  },
  {
    id: "fx-rain-control",
    name: "雨控特效",
    prompt: "Rain droplets frozen mid-air, moody cinematic FX, noir atmosphere",
    model: "hailuo-2",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 105,
    tags: ["影视"],
    category: "cinematic",
  },
  {
    id: "fx-desert-wipe",
    name: "沙漠转场",
    prompt: "Desert sand transition wipe, epic landscape reveal, golden hour",
    model: "vidu-q2",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 100,
    tags: ["转场"],
    category: "cinematic",
  },
  {
    id: "fx-bloom-reveal",
    name: "光晕揭示",
    prompt: "Product bloom reveal with light rays, luxury ad, premium feel",
    model: "seedance-2",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 120,
    tags: ["产品"],
    category: "product",
  },
  {
    id: "fx-fashion-sweep",
    name: "时尚光扫",
    prompt: "Fashion runway light sweep, glossy editorial motion, haute couture",
    model: "kling-3",
    duration: 5,
    aspect_ratio: "9:16",
    cost: 125,
    tags: ["时尚"],
    category: "fashion",
  },
  {
    id: "fx-room-renovation",
    name: "空间改造",
    prompt: "Room renovation timelapse transition, interior design before-after",
    model: "hailuo-2",
    duration: 8,
    aspect_ratio: "16:9",
    cost: 140,
    tags: ["电商"],
    category: "ecommerce",
  },
  {
    id: "fx-kaleidoscope",
    name: "万花筒",
    prompt: "Kaleidoscope mirror symmetry effect, psychedelic motion graphics",
    model: "vidu-q2",
    duration: 5,
    aspect_ratio: "1:1",
    cost: 95,
    tags: ["玩法"],
    category: "festival",
  },
  {
    id: "fx-ceo-walk",
    name: "CEO 入场",
    prompt: "Corporate CEO entrance walk, cinematic push-in, professional",
    model: "kling-3",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 110,
    tags: ["商务"],
    category: "cinematic",
  },
  {
    id: "fx-ice-splash",
    name: "冰饮飞溅",
    prompt: "Iced beverage splash macro, refreshing product ad, cold mist",
    model: "seedance-2",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 115,
    tags: ["产品"],
    category: "product",
  },
  {
    id: "fx-live2d",
    name: "Live2D 微动",
    prompt: "Live2D subtle motion portrait, anime marketing, gentle breathing",
    model: "hailuo-2",
    duration: 5,
    aspect_ratio: "9:16",
    cost: 100,
    tags: ["人像"],
    category: "portrait",
  },
  {
    id: "fx-pop-out",
    name: "3D 破屏",
    prompt: "3D pop-out product from screen, playful ad FX, AR style",
    model: "vidu-q2",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 105,
    tags: ["电商"],
    category: "ecommerce",
  },
  {
    id: "fx-dolly-zoom",
    name: "希区柯克变焦",
    prompt: "Dolly zoom vertigo effect, thriller movie style, dramatic",
    model: "kling-3",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 130,
    tags: ["影视"],
    category: "cinematic",
  },
  {
    id: "fx-lip-gloss",
    name: "唇釉特写",
    prompt: "Beauty lip gloss macro shimmer, cosmetic ad, soft focus bokeh",
    model: "seedance-2",
    duration: 5,
    aspect_ratio: "9:16",
    cost: 118,
    tags: ["美妆"],
    category: "fashion",
  },
  {
    id: "fx-sneaker-drop",
    name: "球鞋落地",
    prompt: "Sneaker drop slow motion, dust particles, streetwear hype",
    model: "kling-3",
    duration: 5,
    aspect_ratio: "9:16",
    cost: 122,
    tags: ["潮流"],
    category: "fashion",
  },
  {
    id: "fx-neon-city",
    name: "霓虹都市",
    prompt: "Neon cyberpunk city flythrough, rain reflections, blade runner mood",
    model: "hailuo-2",
    duration: 8,
    aspect_ratio: "16:9",
    cost: 135,
    tags: ["影视"],
    category: "cinematic",
  },
  {
    id: "fx-pet-portrait",
    name: "萌宠写真",
    prompt: "Cute pet portrait gentle motion, warm studio, emotional ad",
    model: "vidu-q2",
    duration: 5,
    aspect_ratio: "1:1",
    cost: 98,
    tags: ["人像"],
    category: "portrait",
  },
  {
    id: "fx-unbox",
    name: "开箱仪式感",
    prompt: "Premium unboxing reveal, ribbon pull, gift box opening, luxury",
    model: "seedance-2",
    duration: 5,
    aspect_ratio: "16:9",
    cost: 112,
    tags: ["电商"],
    category: "ecommerce",
  },
];

const EXTRA_CATALOG: Array<{
  name: string;
  prompt: string;
  category: VideoEffectCategory;
  tags: string[];
}> = [
  { name: "黄金粒子爆发", prompt: "Golden particle burst explosion, luxury brand reveal, slow motion sparkle", category: "festival", tags: ["节日"] },
  { name: "圣诞飘雪", prompt: "Christmas snow falling overlay, warm holiday marketing, cozy atmosphere", category: "festival", tags: ["节日"] },
  { name: "春节红包雨", prompt: "Red envelope rain celebration, Chinese New Year festive motion graphics", category: "festival", tags: ["节日"] },
  { name: "万圣节迷雾", prompt: "Halloween fog creep, spooky orange lighting, horror mood transition", category: "festival", tags: ["节日"] },
  { name: "情人节心跳", prompt: "Valentine heartbeat pulse glow, romantic pink bokeh, love letter reveal", category: "festival", tags: ["节日"] },
  { name: "双11倒计时", prompt: "Shopping festival countdown energy burst, flash sale hype motion", category: "ecommerce", tags: ["电商"] },
  { name: "直播贴片动效", prompt: "Live stream overlay motion graphics, dynamic lower third, streamer intro", category: "ecommerce", tags: ["电商"] },
  { name: "价格标签弹出", prompt: "Price tag pop-up animation, discount reveal, e-commerce promo", category: "ecommerce", tags: ["电商"] },
  { name: "购物车飞入", prompt: "Shopping cart fly-in animation, add-to-cart celebration, retail ad", category: "ecommerce", tags: ["电商"] },
  { name: "限时秒杀", prompt: "Flash sale lightning strike transition, urgent countdown energy", category: "ecommerce", tags: ["电商"] },
  { name: "T台走秀", prompt: "Fashion runway walk, spotlight sweep, haute couture editorial", category: "fashion", tags: ["时尚"] },
  { name: "面料飘动", prompt: "Fabric flowing in wind, silk texture motion, luxury textile ad", category: "fashion", tags: ["时尚"] },
  { name: "珠宝闪光", prompt: "Jewelry sparkle macro, diamond light refraction, luxury close-up", category: "fashion", tags: ["时尚"] },
  { name: "手表机械", prompt: "Watch mechanism macro rotation, precision engineering, luxury timepiece", category: "fashion", tags: ["时尚"] },
  { name: "香水喷雾", prompt: "Perfume mist spray reveal, elegant fragrance ad, soft golden light", category: "fashion", tags: ["美妆"] },
  { name: "汽车漂移", prompt: "Sports car drift smoke trail, cinematic automotive ad, dynamic camera", category: "cinematic", tags: ["影视"] },
  { name: "太空穿越", prompt: "Hyperspace warp tunnel, sci-fi star streak, epic space travel", category: "cinematic", tags: ["影视"] },
  { name: "水下慢镜", prompt: "Underwater slow motion bubbles, dreamy aquatic portrait, caustic light", category: "cinematic", tags: ["影视"] },
  { name: "胶片颗粒", prompt: "Vintage film grain flicker, retro 35mm aesthetic, nostalgic mood", category: "cinematic", tags: ["影视"] },
  { name: "故障艺术", prompt: "Glitch art datamosh transition, cyberpunk digital distortion FX", category: "cinematic", tags: ["玩法"] },
  { name: "水墨晕染", prompt: "Chinese ink wash spreading animation, traditional art motion, elegant", category: "cinematic", tags: ["国风"] },
  { name: "漫画分镜", prompt: "Comic panel transition, manga speed lines, dynamic action frames", category: "cinematic", tags: ["玩法"] },
  { name: "瞳孔缩放", prompt: "Extreme eye macro dolly in, emotional portrait reveal, thriller mood", category: "portrait", tags: ["人像"] },
  { name: "发丝飘动", prompt: "Hair flowing in breeze, beauty portrait gentle motion, soft backlight", category: "portrait", tags: ["人像"] },
  { name: "微笑定格", prompt: "Portrait smile freeze frame with subtle motion, warm lifestyle ad", category: "portrait", tags: ["人像"] },
  { name: "婴儿纪实", prompt: "Baby documentary gentle motion, warm family moment, soft natural light", category: "portrait", tags: ["人像"] },
  { name: "健身力量", prompt: "Fitness athlete power motion, sweat droplets slow-mo, sports ad", category: "portrait", tags: ["运动"] },
  { name: "咖啡拉花", prompt: "Latte art pour macro, coffee shop ambiance, steam rising", category: "product", tags: ["产品"] },
  { name: "美食蒸汽", prompt: "Hot food steam rising macro, appetizing restaurant ad, warm tones", category: "product", tags: ["产品"] },
  { name: "手机旋转展示", prompt: "Smartphone 360 spin showcase, tech product hero, clean studio", category: "product", tags: ["产品"] },
  { name: "化妆品涂抹", prompt: "Cosmetic cream application macro, skincare product demo, dewy skin", category: "product", tags: ["美妆"] },
  { name: "家具组装", prompt: "Furniture assembly timelapse style, interior product reveal", category: "product", tags: ["产品"] },
  { name: "书籍翻页", prompt: "Book page flip animation, publishing promo, paper texture motion", category: "product", tags: ["产品"] },
  { name: "Logo 粒子汇聚", prompt: "Logo particle assembly animation, brand identity reveal, clean motion", category: "ecommerce", tags: ["品牌"] },
  { name: "地图缩放", prompt: "Map zoom transition to location pin, travel app promo style", category: "cinematic", tags: ["转场"] },
];

const VIDEO_MODELS = ["seedance-2", "kling-3", "hailuo-2", "vidu-q2"];

const GENERATED_PRESETS: VideoEffectPreset[] = EXTRA_CATALOG.map((item, i) => ({
  id: `fx-gen-${i + 1}`,
  name: item.name,
  prompt: item.prompt,
  model: VIDEO_MODELS[i % VIDEO_MODELS.length],
  duration: i % 4 === 0 ? 8 : 5,
  aspect_ratio: (["16:9", "9:16", "1:1"] as const)[i % 3],
  cost: 50 + (i % 6) * 4,
  tags: item.tags,
  category: item.category,
}));

const SCALED_PRESETS: VideoEffectPreset[] = PRESETS.map((p) => ({
  ...p,
  cost: scaledVideoCost(p.cost),
}));

const ALL_PRESETS: VideoEffectPreset[] = [...SCALED_PRESETS, ...GENERATED_PRESETS];

const PRESET_MAP = Object.fromEntries(ALL_PRESETS.map((p) => [p.id, p]));

const TEMPLATE_PROMPTS = [
  "360 product spin on pedestal, studio lighting, e-commerce hero shot",
  "Bullet time camera orbit around subject, dramatic slow motion",
  "Rain droplets frozen mid-air, moody cinematic FX",
  "Desert sand transition wipe, epic landscape reveal",
  "Product bloom reveal with light rays, luxury ad style",
  "Fashion runway light sweep, glossy editorial motion",
  "Room renovation timelapse style transition, before-after feel",
  "Kaleidoscope mirror symmetry effect, psychedelic motion",
  "CEO entrance walk, corporate cinematic push-in",
  "Iced beverage splash macro, refreshing product ad",
  "Fireworks celebration overlay, festive particles",
  "Live2D style subtle motion portrait, anime marketing",
  "3D pop-out product from screen, playful ad FX",
  "Dolly zoom vertigo effect, thriller movie style",
];

export function listVideoEffects(category: VideoEffectCategory = "all"): VideoEffectPreset[] {
  if (category === "all") return ALL_PRESETS;
  return ALL_PRESETS.filter((p) => p.category === category);
}

export function getVideoEffectById(id: string): VideoEffectPreset | undefined {
  return PRESET_MAP[id];
}

export function resolveVideoEffect(model: ModelItem | null | undefined, effectId?: string | null): VideoEffectPreset {
  const id = effectId || model?.id || "effect-custom";
  if (PRESET_MAP[id]) return PRESET_MAP[id];

  const seedMatch = /^fx-seed-(\d+)$/.exec(id);
  const idx = seedMatch ? Number(seedMatch[1]) : 0;
  const name = model?.name || `Video FX ${id}`;

  return {
    id,
    name,
    prompt: model?.description
      ? `${model.description}. Cinematic motion, professional VFX, 1080p, smooth camera.`
      : TEMPLATE_PROMPTS[idx % TEMPLATE_PROMPTS.length],
    model: mapBaseModelToId(model?.baseModel || "", idx),
    duration: 5,
    aspect_ratio: "16:9",
    cost: MODEL_COST_PT.videoFast + (idx % 4) * 5,
    tags: model?.tags || ["视频特效"],
    category: "cinematic",
  };
}

function mapBaseModelToId(base: string, idx: number): string {
  const lower = base.toLowerCase();
  if (lower.includes("seedance")) return "seedance-2";
  if (lower.includes("kling") || lower.includes("可灵")) return "kling-3";
  if (lower.includes("hailuo") || lower.includes("海螺")) return "hailuo-2";
  if (lower.includes("vidu")) return "vidu-q2";
  return VIDEO_MODELS[idx % VIDEO_MODELS.length];
}

export const FEATURED_VIDEO_EFFECTS = ALL_PRESETS.slice(0, 6);

export const CATEGORY_GRADIENTS: Record<Exclude<VideoEffectCategory, "all">, string> = {
  ecommerce: "from-blue-900 via-indigo-900 to-violet-900",
  fashion: "from-rose-900 via-pink-900 to-fuchsia-900",
  festival: "from-amber-800 via-orange-900 to-red-900",
  cinematic: "from-slate-900 via-zinc-900 to-neutral-900",
  portrait: "from-teal-900 via-cyan-900 to-sky-900",
  product: "from-emerald-900 via-green-900 to-lime-900",
};

export function effectCoverGradient(category: VideoEffectCategory): string {
  if (category === "all") return "from-[#1a1d24] to-[#2a3140]";
  return CATEGORY_GRADIENTS[category];
}
