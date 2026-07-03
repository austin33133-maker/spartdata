"use client";



import { useMemo, useState } from "react";

import Image from "next/image";

import { useRouter } from "next/navigation";

import { ArrowUp, ChevronDown, Sparkles } from "lucide-react";

import type { WorkItem } from "@/lib/types";

import {

  isVideoWork,

  navigateSameStyle,

  navigateToAgent,

  workShowcaseRefUrl,

} from "@/lib/feed-card-actions";

import { cn } from "@/lib/utils";



const STYLE_CHIPS = ["海岛度假风", "清新花漾风", "复古胶片", "商业海报", "3D 卡通"];



/**

 * d.design 作品详情底部创作条

 * - 发送 (↑) → 链路 A 一键同款（改 prompt 后直接生成）

 * - Agent 按钮 → 链路 B 发送至 Agent（分步引导 + 画布）

 */

export function StudioWorkDetailCompose({ work }: { work: WorkItem }) {

  const router = useRouter();

  const [prompt, setPrompt] = useState(work.params.prompt);

  const [busy, setBusy] = useState(false);

  const refUrl = workShowcaseRefUrl(work.id);



  const chips = useMemo(() => {

    const fromTags = (work.tags ?? []).slice(0, 3);

    return [...fromTags, ...STYLE_CHIPS].slice(0, 5);

  }, [work.tags]);



  /** 链路 A — 一键同款：生成器 autostart */

  const submitSameStyle = async () => {

    const q = prompt.trim();

    if (!q || busy) return;

    setBusy(true);

    try {

      await navigateSameStyle(router, work, { prompt: q });

    } finally {

      setBusy(false);

    }

  };



  /** 链路 B — 发送至 Agent */

  const sendToAgent = () => {

    const q = prompt.trim() || work.params.prompt;

    void navigateToAgent(router, work, "work", { prompt: q });

  };



  return (

    <div className="studio-work-compose">

      <div className="mb-2 flex flex-wrap gap-2">

        {chips.map((chip) => (

          <button

            key={chip}

            type="button"

            className="studio-feed-chip"

            onClick={() => setPrompt(`${work.params.prompt}，${chip}风格`)}

          >

            {chip}

          </button>

        ))}

        <button

          type="button"

          className="studio-feed-chip studio-feed-chip-active"

          onClick={() => void navigateSameStyle(router, work, { prompt: prompt.trim() || work.params.prompt })}

        >

          一键同款

        </button>

        <button type="button" className="studio-feed-chip" onClick={sendToAgent}>

          <Sparkles className="mr-1 inline h-3 w-3 text-hermes" />

          发送至 Agent

        </button>

      </div>



      <div className="studio-work-compose-card">

        <div className="flex gap-3 px-3 pt-3">

          <div className="studio-work-compose-ref" title="参考图（一键同款）">

            <Image src={refUrl} alt="" width={56} height={72} unoptimized className="h-full w-full object-cover" />

          </div>

          <textarea

            value={prompt}

            onChange={(e) => setPrompt(e.target.value)}

            rows={3}

            className="studio-work-compose-input min-h-[72px] flex-1 px-0 py-0"

            placeholder="描述你想生成的画面…"

            onKeyDown={(e) => {

              if (e.key === "Enter" && !e.shiftKey) {

                e.preventDefault();

                void submitSameStyle();

              }

            }}

          />

        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#f0f0f0] px-3 py-2">

          <div className="flex items-center gap-1">

            <button

              type="button"

              className="studio-home-compose-agent"

              onClick={sendToAgent}

              title="链路 B · 分步 Agent 引导"

            >

              <Sparkles className="h-3.5 w-3.5 text-hermes" />

              Agent

              <ChevronDown className="h-3 w-3 opacity-50" />

            </button>

            <span className="studio-work-compose-model">{work.modelName}</span>

          </div>

          <button

            type="button"

            onClick={() => void submitSameStyle()}

            disabled={!prompt.trim() || busy}

            className={cn("studio-send-btn", prompt.trim() && !busy && "studio-send-btn-ready")}

            aria-label="一键同款生成"

            title="链路 A · 直接生成"

          >

            <ArrowUp className="h-4 w-4" />

          </button>

        </div>

      </div>

    </div>

  );

}


