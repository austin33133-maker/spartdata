export type ModelType = "checkpoint" | "lora" | "workflow" | "video" | "template" | "ai-app";

export interface ModelItem {
  id: string;
  name: string;
  type: ModelType;
  author: string;
  authorId: string;
  cover: string;
  covers?: string[];
  baseModel: string;
  triggerWords?: string;
  description: string;
  usage: string;
  downloads: number;
  likes: number;
  rating: number;
  tags: string[];
  featured?: boolean;
  exclusive?: boolean;
}

export interface WorkItem {
  id: string;
  imageUrl: string;
  /** Placeholder until /showcase/{id}.webp is generated on server */
  fallbackImageUrl?: string;
  title: string;
  author: string;
  authorId: string;
  likes: number;
  modelId: string;
  modelName: string;
  category: string;
  categoryKey: string;
  tags?: string[];
  params: GenerationParams;
}

export interface GenerationParams {
  prompt: string;
  negative: string;
  sampler: string;
  steps: number;
  cfg: number;
  seed: number;
  width: number;
  height: number;
}

export interface VipPlan {
  id: string;
  name: string;
  price: string;
  listPrice?: string;
  perDay?: string;
  discountPct?: number;
  saleBadge?: string;
  period: string;
  credits: string;
  videos: string;
  features: string[];
  highlight?: boolean;
  resultQuote?: string;
}

export interface UserSession {
  id: string;
  username: string;
  email: string;
  /** Raw New API quota — same unit as Console "pt" */
  quota: number;
  /** @deprecated alias for quota */
  credits: number;
  vipTier: string;
  apiKey?: string;
}

export type HomeTab = "models" | "video-effects" | "inspire" | "workflows";

export type GeneratorTab = "image" | "video" | "digital-human" | "motion";
