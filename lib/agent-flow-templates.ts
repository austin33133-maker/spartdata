import type { FlowStep } from "./agent-canvas-flow";

const MODEL_STEP: FlowStep = {
  id: "model",
  title: "需求确认",
  question: "用哪个模型生成？",
  options: [
    {
      id: "seedream",
      label: "Seedream 4.5",
      description: "综合质量最佳，推荐",
      recommended: true,
      meta: { model: "seedream-45" },
    },
    {
      id: "qwen-image",
      label: "Spart Image",
      description: "速度快，适合批量试稿",
      meta: { model: "qwen-image" },
    },
    {
      id: "recommend",
      label: "你来推荐",
      description: "根据风格自动选择",
      meta: { model: "seedream-45" },
    },
  ],
};

/** 电商主图 — 用途/光感/画幅 */
export const ECOM_MAIN_STEPS: FlowStep[] = [
  {
    id: "platform",
    title: "需求确认",
    question: "上架哪个平台？",
    options: [
      { id: "taobao", label: "淘宝 / 天猫", description: "白底 + 场景双主图", recommended: true, meta: { platform: "taobao" } },
      { id: "amazon", label: "亚马逊", description: "纯白底，高细节", meta: { platform: "amazon" } },
      { id: "douyin", label: "抖音商城", description: "高饱和，强对比", meta: { platform: "douyin" } },
      { id: "global", label: "独立站 / 跨境", description: "生活方式场景", meta: { platform: "dtc" } },
    ],
  },
  {
    id: "lighting",
    title: "需求确认",
    question: "主图光感怎么定？",
    options: [
      { id: "studio", label: "棚拍柔光", description: "均匀、干净、适合 3C/美妆", recommended: true, meta: { style: "studio softbox lighting, clean highlights" } },
      { id: "natural", label: "自然窗光", description: "生活感、家居、服饰", meta: { style: "natural window light, lifestyle" } },
      { id: "dramatic", label: "戏剧侧光", description: "质感、食品、酒水", meta: { style: "dramatic side light, rich texture" } },
      { id: "minimal", label: "极简平光", description: "扁平、科技、工具类", meta: { style: "flat minimal lighting, tech product" } },
    ],
  },
  {
    id: "ratio",
    title: "需求确认",
    question: "主图画幅？",
    options: [
      { id: "1:1", label: "1:1 方形", description: "通用主图", recommended: true, meta: { ratio: "1:1" } },
      { id: "3:4", label: "3:4 竖版", description: "详情首屏", meta: { ratio: "3:4" } },
      { id: "4:3", label: "4:3 横版", description: "Banner 位", meta: { ratio: "4:3" } },
    ],
  },
  MODEL_STEP,
];

/** 详情页架构 — 品类/卖点/信任 */
export const ECOM_DETAIL_STEPS: FlowStep[] = [
  {
    id: "category",
    title: "需求确认",
    question: "商品属于哪一类？",
    options: [
      { id: "beauty", label: "美妆护肤", description: "成分、功效、前后对比", recommended: true, meta: { category: "beauty" } },
      { id: "3c", label: "3C 数码", description: "参数、拆解、场景", meta: { category: "3c" } },
      { id: "apparel", label: "服饰鞋包", description: "穿搭、面料、尺码", meta: { category: "apparel" } },
      { id: "food", label: "食品健康", description: "原料、工艺、认证", meta: { category: "food" } },
    ],
  },
  {
    id: "selling",
    title: "需求确认",
    question: "首屏最想打哪个卖点？",
    options: [
      { id: "price", label: "价格 / 套装", description: "大促、组合、限时", recommended: true, meta: { selling: "price bundle offer hero" } },
      { id: "feature", label: "核心功能", description: "一个功能讲透", meta: { selling: "hero feature benefit" } },
      { id: "social", label: "口碑 / 销量", description: "评价、达人、榜单", meta: { selling: "social proof bestseller" } },
      { id: "ingredient", label: "成分 / 材质", description: "专业背书", meta: { selling: "ingredient material craft" } },
    ],
  },
  {
    id: "trust",
    title: "需求确认",
    question: "信任背书放哪？",
    options: [
      { id: "badge", label: "认证徽章", description: "有机、FDA、3C", recommended: true, meta: { trust: "certification badges strip" } },
      { id: "review", label: "用户评价", description: "星级 + 短评", meta: { trust: "customer review quotes" } },
      { id: "expert", label: "专家 / KOL", description: "背书人像 + 引言", meta: { trust: "expert endorsement" } },
      { id: "warranty", label: "售后保障", description: "退换、质保、运费", meta: { trust: "warranty guarantee bar" } },
    ],
  },
  MODEL_STEP,
];

/** 品牌策略 — 人群/调性/视觉关键词 */
export const BRAND_STRATEGY_STEPS: FlowStep[] = [
  {
    id: "audience",
    title: "策略梳理",
    question: "核心目标人群？",
    options: [
      { id: "genz", label: "Z 世代", description: "18–28，社媒原生", recommended: true, meta: { audience: "Gen Z, social-first" } },
      { id: "pro", label: "都市白领", description: "28–40，效率与品质", meta: { audience: "urban professionals" } },
      { id: "family", label: "家庭用户", description: "安全、实用、性价比", meta: { audience: "family households" } },
      { id: "luxury", label: "高端客群", description: "稀缺、工艺、身份", meta: { audience: "luxury aspirational" } },
    ],
  },
  {
    id: "tone",
    title: "策略梳理",
    question: "品牌调性偏向？",
    options: [
      { id: "minimal", label: "极简克制", description: "留白、高级、冷静", recommended: true, meta: { tone: "minimal refined calm" } },
      { id: "playful", label: "年轻 playful", description: "高饱和、表情、梗", meta: { tone: "playful energetic bold" } },
      { id: "craft", label: "工艺匠心", description: "材质、手工、时间感", meta: { tone: "artisan craft heritage" } },
      { id: "tech", label: "科技未来", description: "渐变、线条、数据感", meta: { tone: "futuristic tech gradient" } },
    ],
  },
  {
    id: "visual",
    title: "策略梳理",
    question: "视觉关键词（可多选倾向）",
    options: [
      { id: "mono", label: "单色 + 大留白", description: "Logo 友好", recommended: true, meta: { visual: "monochrome generous whitespace" } },
      { id: "photo", label: "写实摄影", description: "产品/人物叙事", meta: { visual: "photoreal editorial" } },
      { id: "illust", label: "插画 IP", description: "角色、表情包", meta: { visual: "illustration mascot IP" } },
      { id: "type", label: "字体驱动", description: "标题字即识别", meta: { visual: "typography-led identity" } },
    ],
  },
  MODEL_STEP,
];

/** 品牌全案 — 渠道/KV 类型/画幅 */
export const BRAND_VISUAL_STEPS: FlowStep[] = [
  {
    id: "channel",
    title: "需求确认",
    question: "这次主视觉服务哪个渠道？",
    options: [
      { id: "launch", label: "新品发布", description: "官网 + 社媒同步", recommended: true, meta: { channel: "product launch KV" } },
      { id: "retail", label: "线下零售", description: "橱窗、海报、物料", meta: { channel: "retail POS materials" } },
      { id: "campaign", label: "品牌战役", description: "全渠道统一主 KV", meta: { channel: "brand campaign master KV" } },
      { id: "season", label: "季节限定", description: "节日/联名/限定色", meta: { channel: "seasonal limited edition" } },
    ],
  },
  {
    id: "hero",
    title: "需求确认",
    question: "主 KV 构图偏好？",
    options: [
      { id: "product", label: "产品居中", description: "单品 hero shot", recommended: true, meta: { hero: "centered product hero" } },
      { id: "lifestyle", label: "场景叙事", description: "人物 + 环境", meta: { hero: "lifestyle narrative scene" } },
      { id: "abstract", label: "抽象图形", description: "色块、线条、纹理", meta: { hero: "abstract graphic shapes" } },
      { id: "type", label: "大字报", description: "标题字主导", meta: { hero: "typography dominant poster" } },
    ],
  },
  {
    id: "ratio",
    title: "需求确认",
    question: "主 KV 画幅？",
    options: [
      { id: "16:9", label: "16:9 横版", description: "官网 Banner", recommended: true, meta: { ratio: "16:9" } },
      { id: "9:16", label: "9:16 竖版", description: "开屏 / Story", meta: { ratio: "9:16" } },
      { id: "1:1", label: "1:1 方形", description: "社媒通投", meta: { ratio: "1:1" } },
    ],
  },
  MODEL_STEP,
];

/** 活动海报 — 大促类型/风格/画幅 */
export const POSTER_KV_STEPS: FlowStep[] = [
  {
    id: "campaign",
    title: "需求确认",
    question: "活动类型？",
    options: [
      { id: "sale", label: "大促打折", description: "618 / 双11 / 黑五", recommended: true, meta: { campaign: "mega sale discount" } },
      { id: "launch", label: "新品首发", description: "倒计时、预约", meta: { campaign: "product launch countdown" } },
      { id: "holiday", label: "节日营销", description: "春节、圣诞、情人节", meta: { campaign: "holiday seasonal" } },
      { id: "brand", label: "品牌主张", description: " slogan、价值观", meta: { campaign: "brand manifesto" } },
    ],
  },
  {
    id: "style",
    title: "需求确认",
    question: "视觉风格？",
    options: [
      { id: "bold", label: "高对比冲击", description: "大标题 + 强色块", recommended: true, meta: { style: "bold high contrast typography" } },
      { id: "premium", label: "轻奢质感", description: "金属、丝绒、暗色", meta: { style: "premium luxury texture" } },
      { id: "guochao", label: "国潮国风", description: "传统元素现代表达", meta: { style: "modern Chinese aesthetic" } },
      { id: "retro", label: "复古胶片", description: "颗粒、暖色、怀旧", meta: { style: "retro film grain warm" } },
    ],
  },
  {
    id: "ratio",
    title: "需求确认",
    question: "海报画幅？",
    options: [
      { id: "3:4", label: "3:4 竖版", description: "门店 / 电梯", recommended: true, meta: { ratio: "3:4" } },
      { id: "16:9", label: "16:9 横版", description: "线上 Banner", meta: { ratio: "16:9" } },
      { id: "1:1", label: "1:1 方形", description: "社媒通投", meta: { ratio: "1:1" } },
    ],
  },
  MODEL_STEP,
];

/** 小红书 — 笔记类型/色调/画幅 */
export const XIAOHONGSHU_STEPS: FlowStep[] = [
  {
    id: "note",
    title: "需求确认",
    question: "笔记类型？",
    options: [
      { id: "review", label: "好物测评", description: "对比、清单、优缺点", recommended: true, meta: { note: "honest product review" } },
      { id: "tutorial", label: "教程攻略", description: "步骤、前后对比", meta: { note: "how-to tutorial steps" } },
      { id: "vlog", label: "日常 vlog", description: "手持、自然、真实", meta: { note: "daily vlog authentic" } },
      { id: "unbox", label: "开箱", description: "仪式感、细节特写", meta: { note: "unboxing reveal" } },
    ],
  },
  {
    id: "tone",
    title: "需求确认",
    question: "封面色调？",
    options: [
      { id: "cream", label: "奶油治愈", description: "低饱和、温柔", recommended: true, meta: { tone: "cream soft pastel xiaohongshu" } },
      { id: "pop", label: "高饱和 pop", description: "吸睛、年轻", meta: { tone: "vivid pop color block" } },
      { id: "film", label: "胶片复古", description: "颗粒、暖黄", meta: { tone: "film grain nostalgic" } },
      { id: "clean", label: "极简白系", description: "干净、专业", meta: { tone: "clean white minimal" } },
    ],
  },
  {
    id: "ratio",
    title: "需求确认",
    question: "画幅比例？",
    options: [
      { id: "3:4", label: "3:4 竖版", description: "封面默认", recommended: true, meta: { ratio: "3:4" } },
      { id: "1:1", label: "1:1 方形", description: "九宫格单格", meta: { ratio: "1:1" } },
    ],
  },
  MODEL_STEP,
];

/** 建筑可视化 — 类型/氛围/画幅 */
export const ARCH_VIZ_STEPS: FlowStep[] = [
  {
    id: "building",
    title: "需求确认",
    question: "建筑类型？",
    options: [
      { id: "residential", label: "住宅 / 别墅", description: "生活感、景观", recommended: true, meta: { building: "residential villa" } },
      { id: "commercial", label: "商业综合体", description: "体量、玻璃、夜景", meta: { building: "commercial mixed-use tower" } },
      { id: "cultural", label: "文化地标", description: "雕塑感、公共性", meta: { building: "cultural landmark architecture" } },
      { id: "interior", label: "室内空间", description: "材质、灯光、家具", meta: { building: "interior architectural space" } },
    ],
  },
  {
    id: "atmosphere",
    title: "需求确认",
    question: "氛围与光线？",
    options: [
      { id: "daylight", label: "蓝天自然光", description: "杂志级外立面", recommended: true, meta: { atmosphere: "clear blue sky natural daylight" } },
      { id: "golden", label: "黄金时刻", description: "暖色、长影", meta: { atmosphere: "golden hour warm shadows" } },
      { id: "overcast", label: "阴天柔光", description: "北欧、极简", meta: { atmosphere: "overcast soft diffuse light" } },
      { id: "night", label: "夜景灯光", description: "内透、城市背景", meta: { atmosphere: "night interior glow cityscape" } },
    ],
  },
  {
    id: "ratio",
    title: "需求确认",
    question: "出图画幅？",
    options: [
      { id: "16:9", label: "16:9 横版", description: "汇报 / 官网", recommended: true, meta: { ratio: "16:9" } },
      { id: "3:4", label: "3:4 竖版", description: "社媒", meta: { ratio: "3:4" } },
      { id: "21:9", label: "21:9 超宽", description: "沉浸式横幅", meta: { ratio: "21:9" } },
    ],
  },
  MODEL_STEP,
];

const VIDEO_MODEL_STEP: FlowStep = {
  id: "model",
  title: "需求确认",
  question: "视频模型？",
  options: [
    { id: "happyhorse-1.1", label: "HappyHorse 1.1", description: "旗舰视频，运动更稳", recommended: true, meta: { model: "happyhorse-1.1" } },
    { id: "seedance", label: "Seedance 2.0", description: "综合质量最佳", meta: { model: "seedance-2" } },
    { id: "happyhorse-1.0", label: "HappyHorse 1.0", description: "高性价比试稿", meta: { model: "happyhorse-1.0" } },
  ],
};

/** 产品展示短片 */
export const VIDEO_PRODUCT_STEPS: FlowStep[] = [
  {
    id: "usage",
    title: "需求确认",
    question: "短片用途？",
    options: [
      { id: "loop", label: "循环背景", description: "官网 / 展会屏幕", recommended: true, meta: { usage: "seamless loop background" } },
      { id: "social", label: "社媒短视频", description: "15–30 秒", meta: { usage: "social short ad" } },
      { id: "detail", label: "详情页嵌入", description: "功能演示", meta: { usage: "product detail embed" } },
    ],
  },
  {
    id: "motion",
    title: "需求确认",
    question: "镜头运动？",
    options: [
      { id: "slow", label: "慢推慢拉", description: "稳定高级", recommended: true, meta: { motion: "slow cinematic push in" } },
      { id: "orbit", label: "环绕 orbit", description: "360° 产品展示", meta: { motion: "smooth orbit around product" } },
      { id: "macro", label: "微距特写", description: "材质、细节", meta: { motion: "macro detail reveal" } },
    ],
  },
  {
    id: "ratio",
    title: "需求确认",
    question: "画幅比例？",
    options: [
      { id: "16:9", label: "16:9 横版", description: "官网 / YouTube", recommended: true, meta: { ratio: "16:9" } },
      { id: "9:16", label: "9:16 竖屏", description: "Reels / 抖音", meta: { ratio: "9:16" } },
      { id: "1:1", label: "1:1 方形", description: "社媒通投", meta: { ratio: "1:1" } },
    ],
  },
  VIDEO_MODEL_STEP,
];

export const FLOW_STEP_TEMPLATES = {
  "ecom-main": ECOM_MAIN_STEPS,
  "ecom-detail": ECOM_DETAIL_STEPS,
  "brand-strategy": BRAND_STRATEGY_STEPS,
  "brand-visual": BRAND_VISUAL_STEPS,
  "poster-kv": POSTER_KV_STEPS,
  "xiaohongshu": XIAOHONGSHU_STEPS,
  "arch-viz": ARCH_VIZ_STEPS,
  "video-product": VIDEO_PRODUCT_STEPS,
} as const;

export type FlowStepTemplateId = keyof typeof FLOW_STEP_TEMPLATES;
