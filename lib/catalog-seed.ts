import type { ModelItem, WorkItem } from "./types";
import { getShowcaseCoverPaths, getShowcaseEntries } from "./showcase";

const COVERS = getShowcaseCoverPaths(20);

const AUTHORS = [
  { name: "Spart Official", id: "official" },
  { name: "热点推荐官", id: "official" },
  { name: "Dave", id: "user-dave" },
  { name: "YOUS", id: "user-yous" },
  { name: "野猪A6", id: "user-a6" },
  { name: "爱做饭的设计", id: "user-cook" },
  { name: "DynamicWang", id: "user-dw" },
  { name: "麦橘MERJIC", id: "user-maju" },
  { name: "北洛", id: "user-beiluo" },
  { name: "哩布视频", id: "libtv" },
];

const BASE_MODELS = ["F.1", "XL", "Qwen-Image", "Seedream 4.5", "Flux.2 Pro", "ERNIE-Image"];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

export function seedCheckpointModels(startId: number, count: number): ModelItem[] {
  return Array.from({ length: count }, (_, i) => {
    const n = startId + i;
    const author = pick(AUTHORS, i);
    return {
      id: `ck-seed-${n}`,
      name: `Checkpoint Pro ${n}`,
      type: "checkpoint" as const,
      author: author.name,
      authorId: author.id,
      cover: pick(COVERS, i),
      baseModel: pick(BASE_MODELS, i),
      description: "High-quality image model for e-commerce, photo, and creative workflows.",
      usage: `${(n * 1.3).toFixed(1)}k`,
      downloads: 500 + n * 137,
      likes: 80 + n * 11,
      rating: 4.5 + (i % 5) * 0.1,
      tags: pick(
        [
          ["图片", "电商"],
          ["摄影写真", "图片"],
          ["动漫游戏", "LoRA"],
          ["风格插画", "图片"],
          ["平面设计", "图片"],
        ],
        i
      ),
      featured: i % 7 === 0,
      exclusive: i % 11 === 0,
    };
  });
}

export function seedLoraModels(startId: number, count: number): ModelItem[] {
  return Array.from({ length: count }, (_, i) => {
    const n = startId + i;
    const author = pick(AUTHORS, i + 3);
    return {
      id: `lora-seed-${n}`,
      name: `LoRA Style Pack ${n}`,
      type: "lora" as const,
      author: author.name,
      authorId: author.id,
      cover: pick(COVERS, i + 5),
      baseModel: pick(BASE_MODELS, i + 1),
      triggerWords: "style, detailed, high quality",
      description: "Style LoRA for consistent character and product visuals.",
      usage: `${(n * 0.8).toFixed(1)}k`,
      downloads: 200 + n * 89,
      likes: 40 + n * 7,
      rating: 4.4 + (i % 6) * 0.1,
      tags: ["LoRA", pick(["动漫游戏", "电商营销", "风格插画"], i)],
      exclusive: i % 9 === 0,
    };
  });
}

export function seedTemplateModels(startId: number, count: number): ModelItem[] {
  return Array.from({ length: count }, (_, i) => {
    const n = startId + i;
    const author = pick(AUTHORS, i + 2);
    return {
      id: `tpl-seed-${n}`,
      name: `Smart Template V2 · Pack ${n}`,
      type: "template" as const,
      author: author.name,
      authorId: author.id,
      cover: pick(COVERS, i + 8),
      baseModel: pick(["Seedream 4.5", "Seedream 4.0", "Flux.2 Pro", "Qwen-Image"], i),
      description: "One-click template for e-commerce and social campaigns.",
      usage: `${n * 2}k`,
      downloads: 50 + n * 23,
      likes: 20 + n * 5,
      rating: 4.6,
      tags: ["模板", "电商营销"],
      featured: i % 8 === 0,
    };
  });
}

export function seedVideoEffects(startId: number, count: number): ModelItem[] {
  const names = [
    "360° product spin",
    "Bullet time",
    "Rain control FX",
    "Desert scene transition",
    "Product bloom reveal",
    "Fashion light sweep",
    "Full-room renovation",
    "Kaleidoscope mirror",
    "CEO entrance",
    "Iced product splash",
    "Fireworks burst",
    "Live 2D motion",
    "3D pop-out product",
    "Cinematic dolly zoom",
  ];
  return Array.from({ length: count }, (_, i) => {
    const n = startId + i;
    const author = pick(AUTHORS, i + 4);
    return {
      id: `fx-seed-${n}`,
      name: pick(names, i) + ` ${n}`,
      type: "video" as const,
      author: author.name,
      authorId: author.id,
      cover: pick(COVERS, i + 3),
      covers: [pick(COVERS, i + 3), pick(COVERS, i + 6)],
      baseModel: pick(["可灵 2.5", "Vidu Q2", "通义万相 2.2", "海螺 2.3", "Seedance 2.0"], i),
      description: "Ready-to-use video effect template for marketing and short drama.",
      usage: `${(n * 0.5 + 1).toFixed(1)}k`,
      downloads: 0,
      likes: 30 + n * 13,
      rating: 4.5 + (i % 4) * 0.1,
      tags: pick(
        [
          ["视频特效", "电商"],
          ["视频特效", "短剧"],
          ["镜头控制", "视频特效"],
          ["特效玩法", "视频特效"],
        ],
        i
      ),
      featured: i % 6 === 0,
    };
  });
}

export function seedWorkflows(startId: number, count: number): ModelItem[] {
  const aiApps = [
    "Flux HD upscale",
    "One-click remove BG",
    "E-commerce relight fusion",
    "Product retouch Pro",
    "Face swap HD",
    "Tile upscale repair",
  ];
  return Array.from({ length: count }, (_, i) => {
    const n = startId + i;
    const isApp = i % 3 !== 2;
    const author = pick(AUTHORS, i + 1);
    return {
      id: isApp ? `app-seed-${n}` : `wf-seed-${n}`,
      name: isApp ? `${pick(aiApps, i)} · ${n}` : `Comfy workflow pack ${n}`,
      type: isApp ? ("ai-app" as const) : ("workflow" as const),
      author: author.name,
      authorId: author.id,
      cover: pick(COVERS, i + 2),
      baseModel: isApp ? "AI应用" : "ComfyUI",
      description: isApp
        ? "Online AI app — upload and generate in one click."
        : "Modular ComfyUI workflow with sample outputs.",
      usage: `${(n * 2.1).toFixed(1)}k`,
      downloads: 100 + n * 45,
      likes: 15 + n * 8,
      rating: 4.7,
      tags: pick(
        [
          ["高清放大", "AI应用"],
          ["抠图", "AI应用"],
          ["电商营销", "工作流"],
          ["换脸换装", "AI应用"],
          ["视频", "工作流"],
        ],
        i
      ),
      featured: i % 10 === 0,
    };
  });
}

export function seedWorks(base: WorkItem[], targetCount: number): WorkItem[] {
  if (base.length >= targetCount) return base;
  const titles = [
    "Butterfly fragrance",
    "Neon city night",
    "Minimal product hero",
    "Anime portrait study",
    "Architectural mood",
    "Fashion editorial",
    "3D plush character",
    "Seasonal campaign",
  ];
  const extra: WorkItem[] = [];
  for (let i = base.length; i < targetCount; i++) {
    const author = pick(AUTHORS, i);
    const showcaseRef = pick(getShowcaseEntries(), i);
    extra.push({
      id: `w-seed-${i}`,
      imageUrl: pick(COVERS, i),
      fallbackImageUrl: showcaseRef.fallbackImageUrl,
      title: pick(titles, i),
      author: author.name,
      authorId: author.id,
      likes: 10 + (i * 17) % 500,
      modelId: `ck-seed-${(i % 40) + 1}`,
      modelName: pick(BASE_MODELS, i),
      category: pick(["电商", "摄影", "动漫", "插画", "建筑"], i),
      categoryKey: pick(["ecommerce", "photo", "anime", "illustration", "architecture"], i),
      tags: ["灵感", "推荐"],
      params: {
        prompt: "cinematic lighting, ultra detailed, 8k",
        negative: "blur, watermark",
        sampler: "DPM++ 2M Karras",
        steps: 28,
        cfg: 7,
        seed: 100000 + i,
        width: 768,
        height: 1024,
      },
    });
  }
  return [...base, ...extra];
}
