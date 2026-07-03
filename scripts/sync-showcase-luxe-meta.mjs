#!/usr/bin/env node
/** Sync showcase.json titles/authors to Spart Luxe Chinese metadata. */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const path = join(root, "data", "showcase.json");

const meta = {
  "w-tea": { title: "高端茶饮静物", author: "Spart Studio" },
  "w-apple": { title: "米其林美食俯拍", author: "Spart Studio" },
  "w-fox": { title: "潮玩 IP 主视觉", author: "Spart Lab" },
  "w-fashion1": { title: "Vogue 级街拍", author: "Lens Collective" },
  "w-fashion2": { title: "奢侈品 Lookbook", author: "Atelier Form" },
  "w-product1": { title: "智能手表 Hero", author: "Product Craft" },
  "w-product2": { title: "耳机奢侈品主图", author: "Product Craft" },
  "w-arch": { title: "现代建筑大片", author: "Arch Vision" },
  "w-interior": { title: "AD 封面级客厅", author: "Space Edit" },
  "w-portrait": { title: "杂志封面人像", author: "Portrait Co" },
  "w-illust": { title: "赛博电影概念", author: "Future Frame" },
  "w-game": { title: "AAA 游戏 Key Art", author: "Game Forge" },
  "w-food": { title: "高端餐饮主视觉", author: "Spart Studio" },
  "w-poster": { title: "4A 品牌 Launch KV", author: "Brand Atelier" },
  "w-video-frame": { title: "奢侈品影片静帧", author: "Spart Official" },
  "w-cosmetics": { title: "高端美妆 Campaign", author: "Beauty Luxe" },
  "w-sneaker": { title: "限量球鞋 Hero", author: "Sneaker Luxe" },
  "w-kimono": { title: "高定国风时装", author: "East Atelier" },
  "w-abstract": { title: "画廊级流体艺术", author: "Art Lab" },
  "w-cafe": { title: "精品咖啡 Editorial", author: "Lifestyle Co" },
  "w-pet": { title: "宠物奢侈品大片", author: "Pet Luxe" },
  "w-sakura": { title: "春季奢侈 Campaign", author: "Spart Official" },
  "w-ui": { title: "顶级 SaaS UI Mock", author: "Product Design" },
  "w-warrior": { title: "史诗奇幻海报", author: "Concept Forge" },
};

const data = JSON.parse(readFileSync(path, "utf8"));
for (const item of data.items ?? []) {
  const m = meta[item.id];
  if (!m) continue;
  item.title = m.title;
  item.author = m.author;
}
writeFileSync(path, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log(`Updated ${Object.keys(meta).length} showcase entries`);
