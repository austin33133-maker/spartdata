/** Spart 主题封面 — 对应 d.design 首页/灵感各品类，每类独立视觉 */

export type SpartThemeId =
  | "ecom"
  | "food"
  | "poster3d"
  | "camp"
  | "beauty"
  | "video"
  | "fashion"
  | "architecture"
  | "interior"
  | "portrait"
  | "cyber"
  | "game"
  | "pet"
  | "beverage"
  | "floral"
  | "tech"
  | "abstract";

export interface SpartThemeMeta {
  id: SpartThemeId;
  label: string;
  chipPrompt: string;
}

export const SPART_THEMES: Record<SpartThemeId, SpartThemeMeta> = {
  ecom: { id: "ecom", label: "商品主图", chipPrompt: "白底电商主图，正面柔光，轻奢质感" },
  food: { id: "food", label: "美食摄影", chipPrompt: "俯拍美食摄影，热气氛围，食欲感" },
  poster3d: { id: "poster3d", label: "3D 卡通海报", chipPrompt: "3D 卡通风格宣传海报，明亮配色" },
  camp: { id: "camp", label: "露营场景", chipPrompt: "户外露营场景，自然光，生活方式" },
  beauty: { id: "beauty", label: "美妆种草", chipPrompt: "小红书风美妆种草，奶油色调手持" },
  video: { id: "video", label: "视频展示", chipPrompt: "产品展示短视频，慢推镜头，电影感" },
  fashion: { id: "fashion", label: "时尚穿搭", chipPrompt: "街拍时尚穿搭，自然光，杂志感" },
  architecture: { id: "architecture", label: "建筑空间", chipPrompt: "现代建筑外观，蓝天，极简线条" },
  interior: { id: "interior", label: "家居场景", chipPrompt: "北欧风客厅，柔光，生活方式" },
  portrait: { id: "portrait", label: "人像写真", chipPrompt: "自然光人像，浅景深，清新" },
  cyber: { id: "cyber", label: "赛博科幻", chipPrompt: "赛博朋克城市夜景，霓虹反射" },
  game: { id: "game", label: "游戏原画", chipPrompt: "奇幻游戏角色，史诗光效" },
  pet: { id: "pet", label: "萌宠摄影", chipPrompt: "宠物特写，柔焦背景，治愈系" },
  beverage: { id: "beverage", label: "饮品静物", chipPrompt: "咖啡茶饮静物，蒸汽，侧光" },
  floral: { id: "floral", label: "花艺季节", chipPrompt: "樱花花艺，春季_campaign，柔粉" },
  tech: { id: "tech", label: "科技产品", chipPrompt: "智能穿戴产品，深色背景，科技光" },
  abstract: { id: "abstract", label: "流体艺术", chipPrompt: "抽象流体渐变，品牌背景" },
};

/** 作品 id → 主题 + 中文展示标题（替换原 d.design/日风 demo 文案） */
export const WORK_THEME_MAP: Record<string, { theme: SpartThemeId; title: string }> = {
  "w-tea": { theme: "beverage", title: "茶饮静物" },
  "w-apple": { theme: "food", title: "美食摄影" },
  "w-fox": { theme: "poster3d", title: "3D 卡通角色" },
  "w-fashion1": { theme: "fashion", title: "街头时尚" },
  "w-fashion2": { theme: "fashion", title: "穿搭画册" },
  "w-product1": { theme: "tech", title: "智能手表主图" },
  "w-product2": { theme: "ecom", title: "耳机商品主图" },
  "w-arch": { theme: "architecture", title: "现代建筑" },
  "w-interior": { theme: "interior", title: "北欧家居" },
  "w-portrait": { theme: "portrait", title: "自然光人像" },
  "w-illust": { theme: "cyber", title: "赛博朋克场景" },
  "w-game": { theme: "game", title: "奇幻游戏原画" },
  "w-food": { theme: "food", title: "美食俯拍" },
  "w-poster": { theme: "poster3d", title: "3D 卡通海报" },
  "w-video-frame": { theme: "video", title: "视频展示" },
  "w-cosmetics": { theme: "beauty", title: "美妆种草" },
  "w-sneaker": { theme: "ecom", title: "球鞋主图" },
  "w-kimono": { theme: "fashion", title: "国风穿搭" },
  "w-abstract": { theme: "abstract", title: "流体艺术" },
  "w-cafe": { theme: "beverage", title: "咖啡馆氛围" },
  "w-pet": { theme: "pet", title: "萌宠摄影" },
  "w-sakura": { theme: "floral", title: "春季花艺" },
  "w-ui": { theme: "tech", title: "UI 界面 Mock" },
  "w-warrior": { theme: "game", title: "史诗奇幻" },
};

export function resolveWorkTheme(workId: string, categoryKey?: string): SpartThemeId {
  if (WORK_THEME_MAP[workId]) return WORK_THEME_MAP[workId].theme;
  const key = (categoryKey || "").toLowerCase();
  if (key.includes("photo") || key.includes("product")) return "ecom";
  if (key.includes("food")) return "food";
  if (key.includes("anime") || key.includes("game")) return "poster3d";
  if (key.includes("video")) return "video";
  if (key.includes("graphic")) return "poster3d";
  return "abstract";
}

export function resolveWorkTitle(workId: string, fallback: string): string {
  return WORK_THEME_MAP[workId]?.title ?? fallback;
}

export const HOME_QUICK_THEMES = [
  SPART_THEMES.ecom,
  SPART_THEMES.food,
  SPART_THEMES.poster3d,
  SPART_THEMES.camp,
  SPART_THEMES.beauty,
  SPART_THEMES.video,
] as const;

export const HOME_FEED_TABS = [
  { id: "featured", label: "精选" },
  { id: "marketing", label: "营销专辑" },
  { id: "poster", label: "商业海报" },
  { id: "video", label: "视频特效" },
  { id: "activity", label: "大赛活动" },
] as const;

export type HomeFeedTabId = (typeof HOME_FEED_TABS)[number]["id"];

export const HOME_FILTER_CHIPS = [
  "全部",
  "电商营销",
  "创意建筑",
  "热点节日",
  "视频生成",
  "时令节气",
  "ICON&LOGO",
  "字体设计",
  "IP 设计",
  "文旅宣传",
  "创意人物",
  "艺术风格",
  "商务科技",
  "宠物动物",
] as const;

/** Spart Luxe 精选区 — 左轮播 + 右三卡 */
export const HOME_FEATURED_HERO = {
  slides: [
    {
      id: "w-game",
      categoryKey: "game",
      title: "AAA 级概念视觉 · 一键生成",
      href: "/skills",
    },
    {
      id: "w-video-frame",
      categoryKey: "video",
      title: "奢侈品影片静帧 · Agent 创作",
      href: "/canvas",
    },
  ],
  sideCards: [
    {
      id: "w-food",
      categoryKey: "food",
      title: "米其林级美食商业摄影",
      href: "/inspiration/w-food",
      cta: "查看案例",
    },
    {
      id: "w-pet",
      categoryKey: "pet",
      title: "宠物奢侈品 Campaign",
      href: "/inspiration/w-pet",
      cta: "查看案例",
    },
    {
      id: "w-sakura",
      categoryKey: "floral",
      title: "春季奢侈品牌 KV",
      href: "/inspiration/w-sakura",
      cta: "查看更多",
    },
  ],
} as const;

export const HOME_ANNOUNCEMENT = {
  label: "HappyHorse 1.1 首发上线",
  href: "/ai-tool/video-generator?modelid=happyhorse-1.1",
} as const;

export const HOME_HOME_BANNERS = [
  {
    id: "w-game",
    categoryKey: "game",
    title: "Spart Agent",
    subtitle: "顶级商业视觉 · MindMarket",
    badge: "NEW",
    href: "/canvas",
    overlay: "linear-gradient(135deg, rgba(15,23,42,0.72) 0%, rgba(243,112,33,0.18) 100%)",
  },
  {
    id: "w-video-frame",
    categoryKey: "video",
    title: "奢侈品影片",
    subtitle: "电影级静帧 · 一键生成",
    href: "/canvas?mode=video",
    overlay: "linear-gradient(135deg, rgba(30,27,75,0.65) 0%, rgba(243,112,33,0.22) 100%)",
  },
  {
    id: "w-food",
    categoryKey: "food",
    title: "米其林美食视觉",
    subtitle: "高端餐饮 Campaign",
    href: "/inspiration/w-food",
    overlay: "linear-gradient(180deg, rgba(243,112,33,0.25) 0%, rgba(15,23,42,0.55) 100%)",
  },
  {
    id: "w-pet",
    categoryKey: "pet",
    title: "宠物奢侈品",
    subtitle: "Campaign 级大片",
    href: "/inspiration/w-pet",
    overlay: "linear-gradient(135deg, rgba(255,247,237,0.35) 0%, rgba(15,23,42,0.5) 100%)",
  },
] as const;

export const HOME_QUICK_ACTIONS = [
  {
    id: "brand",
    label: "品牌设计",
    seed: "w-poster",
    prompt: SPART_THEMES.poster3d.chipPrompt,
    mode: "image" as const,
    tone: "from-[#fff7ed] via-[#ffedd5] to-[#fdba74]",
  },
  {
    id: "ecom",
    label: "电商营销",
    seed: "w-product2",
    prompt: SPART_THEMES.ecom.chipPrompt,
    mode: "image" as const,
    tone: "from-[#fafafa] via-[#f5f5f4] to-[#e7e5e4]",
  },
  {
    id: "poster",
    label: "海报设计",
    seed: "w-fashion1",
    prompt: "商业海报，大标题排版，视觉冲击，品牌主视觉",
    mode: "image" as const,
    tone: "from-[#faf5ff] via-[#f3e8ff] to-[#ddd6fe]",
  },
  {
    id: "music",
    label: "音乐制作",
    seed: "w-video-frame",
    prompt: "音乐视觉，节奏感，专辑封面，动态光效",
    mode: "video" as const,
    tone: "from-[#ecfdf5] via-[#d1fae5] to-[#6ee7b7]",
  },
] as const;

export type HomeCategoryId = (typeof HOME_QUICK_ACTIONS)[number]["id"];

export const HOME_CATEGORY_TEMPLATES: Record<
  HomeCategoryId,
  { title: string; subtitle: string; prompt: string; mode: "image" | "video" | "agent" }[]
> = {
  brand: [
    {
      title: "Coffee brand Logo design",
      subtitle: "Healthy light food style, for urban white-collar workers",
      prompt: "咖啡品牌 Logo，轻食健康风，都市白领，简约高级",
      mode: "agent",
    },
    {
      title: "Pet supplies brand full-case design",
      subtitle: "Mid-to-high-end brand, warm and healing style",
      prompt: "宠物用品品牌全套视觉，中高端，温暖治愈风格",
      mode: "image",
    },
    {
      title: "IP image upgrade",
      subtitle: "Trendy play x Pop Mart style",
      prompt: "IP 形象升级，潮玩盲盒风格，3D 渲染",
      mode: "image",
    },
  ],
  ecom: [
    {
      title: "家居品牌详情页设计",
      subtitle: "北欧简约，生活方式场景",
      prompt: "家居品牌电商详情页，北欧简约，生活方式场景图",
      mode: "image",
    },
    {
      title: "洗地机亚马逊套图",
      subtitle: "白底主图 + 场景图，符合亚马逊规范",
      prompt: "根据上传的洗地机商品图，结合产品核心卖点，设计一套符合亚马逊平台规范的主图套图",
      mode: "agent",
    },
    {
      title: "服装模特试穿",
      subtitle: "电商上身图，自然光棚拍",
      prompt: "服装模特试穿图，电商上身展示，自然光棚拍",
      mode: "image",
    },
  ],
  poster: [
    {
      title: "品牌故事长图",
      subtitle: "适配公众号/小红书传播",
      prompt: "品牌故事长图，竖版排版，适合公众号和小红书",
      mode: "image",
    },
    {
      title: "大促营销海报",
      subtitle: "618 大促主题，电商促销风格",
      prompt: "618 大促营销海报，电商促销风格，强视觉冲击",
      mode: "image",
    },
    {
      title: "数码产品新品发布海报",
      subtitle: "智能耳机，科技未来感",
      prompt: "数码新品发布海报，智能耳机，科技未来感光效",
      mode: "image",
    },
  ],
  music: [
    {
      title: "品牌定制字体设计",
      subtitle: "中文字体定制，国潮风格",
      prompt: "品牌定制中文字体，国潮风格，标题展示",
      mode: "image",
    },
    {
      title: "小红书种草笔记",
      subtitle: "一键生成封面图、配图及种草文案",
      prompt: "小红书种草笔记封面与配图，奶油色调，生活方式",
      mode: "agent",
    },
    {
      title: "原创音乐制作",
      subtitle: "为游戏定制专属主题曲",
      prompt: "游戏主题曲视觉封面，史诗感，动态粒子",
      mode: "video",
    },
  ],
};

const MODEL_THEME_ROTATION: SpartThemeId[] = [
  "ecom",
  "portrait",
  "poster3d",
  "fashion",
  "architecture",
  "game",
  "beauty",
  "tech",
  "food",
  "abstract",
];

export function resolveModelTheme(modelId: string, type?: string, category?: string): SpartThemeId {
  if (type === "video") return "video";
  const key = (category || "").toLowerCase();
  if (key.includes("anime") || key.includes("illustration")) return "poster3d";
  if (key.includes("photo") || key.includes("realistic")) return "portrait";
  if (key.includes("product")) return "ecom";
  if (key.includes("game")) return "game";
  let hash = 0;
  for (let i = 0; i < modelId.length; i++) {
    hash = (hash + modelId.charCodeAt(i)) % MODEL_THEME_ROTATION.length;
  }
  return MODEL_THEME_ROTATION[hash] ?? "abstract";
}
