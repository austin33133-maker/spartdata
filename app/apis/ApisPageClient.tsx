"use client";

import Link from "next/link";
import { PlatformShell, ApiKeyPanel } from "@/components/platform";
import { SITE } from "@/lib/data";
import { useAuth } from "@/lib/auth-context";
import { openAuthModal } from "@/lib/auth-modal-context";

export default function ApisPageClient() {
  const { isLoggedIn } = useAuth();

  return (
    <PlatformShell showCreationDock={false}>
      <div className="studio-canvas">
        <div className="studio-canvas-inner max-w-4xl">
          <p className="text-[12px] font-medium text-slate-400">Spart Data × New API</p>
          <h1 className="mt-2 text-[28px] font-bold text-ink">开发者 API</h1>
          <p className="mt-2 text-[15px] text-slate-600">
            OpenAI 兼容 /v1 · 图像 / 视频 / 对话 · Studio 与 API 共用积分
          </p>

          <div className="mt-8 rounded-[16px] border border-[#ebebeb] bg-white p-6">
            <ApiKeyPanel />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/docs" className="studio-chip">
              接口文档
            </Link>
            <Link href="/me/billing" className="studio-chip">
              用量与账单
            </Link>
            <a href="mailto:contact@spartdata.com" className="studio-chip">
              联系商务
            </a>
            {!isLoggedIn && (
              <button type="button" onClick={() => openAuthModal("login")} className="studio-billing-cta">
                登录获取 Key
              </button>
            )}
          </div>

          <div className="mt-10 overflow-hidden rounded-[16px] border border-[#ebebeb] bg-white">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f7f8fa] text-left text-slate-500">
                <tr>
                  <th className="p-4" />
                  <th className="p-4 font-medium">Image</th>
                  <th className="p-4 font-medium">Video</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Provider", "BFL · ByteDance · Alibaba", "Kuaishou · ByteDance"],
                  ["Endpoint", "POST /v1/images/generations", "POST /v1/videos/generations"],
                  ["Billing", "Per-call pt", "Per-call pt"],
                ].map(([label, a, b]) => (
                  <tr key={label} className="border-t border-[#f0f0f0]">
                    <td className="p-4 font-medium text-slate-400">{label}</td>
                    <td className="p-4 text-slate-600">{a}</td>
                    <td className="p-4 text-slate-600">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <pre className="mt-8 overflow-x-auto rounded-[12px] bg-[#1a1a1a] p-4 text-[12px] text-green-400">
            {`curl ${SITE.apiBase}/chat/completions \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{"model":"gpt-4o","messages":[{"role":"user","content":"Hello"}]}'`}
          </pre>
        </div>
      </div>
    </PlatformShell>
  );
}
