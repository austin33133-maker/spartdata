import { SITE } from "@/lib/data";
import Link from "next/link";
import { StudioLegalFrame } from "@/components/studio/StudioLegalFrame";

export default function DocsPage() {
  return (
    <StudioLegalFrame>
      <h1 className="text-2xl font-bold text-ink">Spart Data API Docs</h1>
      <p className="text-slate-600">Spart Data Gateway — OpenAI 兼容 REST API</p>
      <h2 className="mt-8 text-lg font-semibold">Base URL</h2>
      <pre className="rounded-lg bg-[#1a1a1a] p-4 text-green-400">{SITE.apiBase}</pre>
      <h2 className="mt-6 text-lg font-semibold">Authentication</h2>
      <p>Authorization: Bearer YOUR_API_KEY</p>
      <h2 className="mt-6 text-lg font-semibold">GET /v1/models</h2>
      <pre className="overflow-x-auto rounded-lg bg-[#1a1a1a] p-4 text-[13px] text-green-400">{`curl ${SITE.apiBase}/models \\
  -H "Authorization: Bearer YOUR_API_KEY"`}</pre>
      <Link href="/me/settings" className="mt-6 inline-flex text-hermes hover:underline">
        获取 API Key →
      </Link>
    </StudioLegalFrame>
  );
}
