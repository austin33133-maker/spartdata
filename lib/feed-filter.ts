import { getShowcaseEntryById } from "./showcase";
import type { HomeFeedTabId } from "./spart-themes";
import type { FeedCardItem } from "@/components/studio/StudioFeedCard";

export function matchesFeedTab(tab: HomeFeedTabId, item: FeedCardItem): boolean {
  if (tab === "featured") return true;
  const entry = getShowcaseEntryById(item.id);
  const key = (item.categoryKey || entry?.categoryKey || "").toLowerCase();
  const tags = entry?.tags?.join(" ") || "";

  if (tab === "marketing") {
    return /photo|product|ecom|food|graphic/.test(key) || /营销|商品|美食/.test(tags + item.title);
  }
  if (tab === "poster") {
    return /graphic|anime|poster/.test(key) || /海报|3D|卡通/.test(tags + item.title);
  }
  if (tab === "video") {
    return key.includes("video") || item.id.includes("video") || /视频/.test(item.title);
  }
  if (tab === "activity") {
    return entry?.featured === true || /大赛|活动|大促|竞赛|campaign/i.test(tags);
  }
  return true;
}

export function matchesFeedChip(chip: string, item: FeedCardItem): boolean {
  if (chip === "全部") return true;
  const entry = getShowcaseEntryById(item.id);
  const hay = `${item.title} ${item.categoryKey || ""} ${entry?.category || ""} ${entry?.tags?.join(" ") || ""}`;
  const map: Record<string, RegExp> = {
    电商营销: /电商|商品|主图|product|ecom/i,
    创意建筑: /建筑|空间|arch|interior/i,
    热点节日: /节日|花|floral|sakura|热点/i,
    视频生成: /视频|video/i,
    时令节气: /春|夏|秋|冬|季节|floral/i,
    "ICON&LOGO": /logo|icon|UI|界面/i,
    字体设计: /海报|graphic|字体/i,
    "IP 设计": /IP|角色|卡通|anime|game|poster/i,
    文旅宣传: /文旅|宣传|建筑|camp/i,
    创意人物: /人像|portrait|人物|fashion/i,
    艺术风格: /艺术|abstract|流体|illustration/i,
    商务科技: /科技|tech|智能|商务/i,
    宠物动物: /宠物|pet|动物/i,
  };
  return map[chip]?.test(hay) ?? hay.includes(chip);
}

export function filterFeedItems(
  items: FeedCardItem[],
  opts: { tab: HomeFeedTabId; chip: string; search: string }
): FeedCardItem[] {
  const q = opts.search.trim().toLowerCase();
  return items.filter((item) => {
    if (q && !item.title.toLowerCase().includes(q)) return false;
    if (!matchesFeedTab(opts.tab, item)) return false;
    if (!matchesFeedChip(opts.chip, item)) return false;
    return true;
  });
}

export function sortFeedItems(
  items: FeedCardItem[],
  sort: string,
  labels: { recommend: string; newest: string; hottest: string }
): FeedCardItem[] {
  const list = [...items];
  if (sort === labels.newest) {
    return list.reverse();
  }
  if (sort === labels.hottest) {
    return list.sort((a, b) => {
      const la = getShowcaseEntryById(a.id)?.likes ?? 0;
      const lb = getShowcaseEntryById(b.id)?.likes ?? 0;
      return lb - la;
    });
  }
  return list;
}
