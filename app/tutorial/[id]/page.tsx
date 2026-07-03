import { Header, Footer } from "@/components/layout";
import Link from "next/link";

const TUTORIALS: Record<string, { title: string; content: string[] }> = {
  "1": {
    title: "Lib 基础教学（一）：AI 绘画入门",
    content: [
      "搜索 Spart Data 进入站内首页，在左侧栏中点击「在线生图」进入 WebUI 操作界面。",
      "同样可以在左侧栏看到「在线工作流（ComfyUI）」与「高级版生图」。",
      "信息输入区第一行是 CHECKPOINT 大模型和 VAE 模型两个下拉框。",
      "Checkpoint 就像服装店，选择不同风格模型来装扮你的图片。",
      "返回首页有 10 万+ 模型，找到 checkpoint 模型点击「立即生图」即可自动加载。",
      "模型下方是文生图、图生图等功能 Tab，本课主要讲解文生图。",
    ],
  },
  "2": {
    title: "模型广场抄作业",
    content: [
      "在模型广场优先选择收藏量大于 5000 且 30 天内更新的 Checkpoint。",
      "在「发现灵感」区找到心仪作品，复制完整提示词和参数。",
      "粘贴到在线生图界面，一键生成，快速理解提示词语法。",
    ],
  },
  "3": {
    title: "工作流复用进阶",
    content: [
      "在「工作流」板块找到高质量 ComfyUI 节点流程。",
      "直接导入研究节点连接，掌握复杂图像合成技巧。",
      "也可自己搭建工作流并发布到 Spart 社区分享。",
    ],
  },
};

export default function TutorialPage({ params }: { params: { id: string } }) {
  const tutorial = TUTORIALS[params.id] || TUTORIALS["1"];

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <article className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold">{tutorial.title}</h1>
        <div className="mt-8 space-y-4 text-gray-700 leading-relaxed">
          {tutorial.content.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-8 flex gap-4">
          <Link href="/generate" className="rounded-lg bg-hermes px-6 py-2 text-white">
            开始在线生图
          </Link>
          <Link href="/tutorial/2" className="rounded-lg border px-6 py-2">
            下一课
          </Link>
        </div>
      </article>
      <Footer />
    </div>
  );
}
