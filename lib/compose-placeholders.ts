/** d.design-style compose hints — Agent static hint + rotating image/video examples. */

export const COMPOSE_HINT_PREFIX = "一句话生成创意，如：";

export const VIDEO_COMPOSE_HINT_PREFIX = "上传图片开启创作：";

/** d.design Agent placeholder — typed char-by-char, no delete cycle */
export const AGENT_COMPOSE_STATIC =
  "可以向我提问或布置设计任务，输入 @ 使用skill";

export const AGENT_COMPOSE_EXAMPLES = [
  "帮我做一套电商主图，轻奢护肤品牌白底棚拍",
  "设计夏日促销海报，清爽蓝色调+Cool 字体",
  "3D IP 角色概念图，圆润可爱适合盲盒",
  "建筑创意可视化，黄昏玻璃幕墙反射",
  "产品展示短视频分镜，15 秒节奏感",
  "国潮品牌 KV，传统纹样+现代排版",
] as const;

export const IMAGE_COMPOSE_EXAMPLES = [
  "3D卡通风格城市轻露营派对宣传海报",
  "白底电商主图，轻奢护肤品正面柔光+微倒影",
  "亚马逊风美食摄影，俯拍构图+热气氛围",
  "日系极简服装平铺，自然窗光与浅景深",
  "3C 数码 Hero 图，深色背景+轮廓高光",
  "跨境 DTC 露营装备场景，户外自然光",
] as const;

export const VIDEO_COMPOSE_EXAMPLES = [
  "建筑缓缓长出绿色青苔，开出粉色花朵，飘落的花瓣",
  "建筑缓缓升起，航拍推进电影感",
  "商品 360° 旋转展示，棚拍柔光",
  "美妆上脸慢动作，浅景深电影感",
  "食品开箱短视频，俯拍+动态蒸汽",
  "服装走秀 9:16 竖屏，街拍自然光",
] as const;

export const TEXT_COMPOSE_EXAMPLES = [
  "写一段小红书种草文案，语气亲切有网感",
  "生成电商详情页卖点 bullet，突出性价比",
  "品牌 Slogan 三个备选，偏年轻潮流",
  "活动海报主标题 + 副标题，夏日清凉主题",
] as const;

export function composeExamplesForMode(
  mode: "image" | "video" | "text" | "agent"
): readonly string[] {
  if (mode === "agent") return AGENT_COMPOSE_EXAMPLES;
  if (mode === "video") return VIDEO_COMPOSE_EXAMPLES;
  if (mode === "text") return TEXT_COMPOSE_EXAMPLES;
  return IMAGE_COMPOSE_EXAMPLES;
}

export function agentComposePlaceholderPhrases(): readonly string[] {
  return [AGENT_COMPOSE_STATIC];
}

export function fullComposePhrase(
  example: string,
  mode?: "image" | "video" | "text" | "agent"
): string {
  const prefix =
    mode === "video"
      ? VIDEO_COMPOSE_HINT_PREFIX
      : mode === "agent"
        ? ""
        : COMPOSE_HINT_PREFIX;
  return `${prefix}${example}`;
}

export function stripComposeHintPrefix(phrase: string): string {
  let rest = phrase
    .replace(/^一句话生成创意，如：/, "")
    .replace(/^上传图片开启创作：/, "");
  if (rest.startsWith(AGENT_COMPOSE_STATIC)) {
    rest = rest.slice(AGENT_COMPOSE_STATIC.length);
  }
  return rest;
}
