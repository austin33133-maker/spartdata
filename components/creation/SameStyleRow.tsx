"use client";

import Link from "next/link";
import Image from "next/image";
import { WORKS } from "@/lib/works";
import { useTranslations } from "@/lib/i18n";

export function SameStyleRow() {
  const { t } = useTranslations();
  const items = WORKS.slice(0, 8);

  return (
    <section className="mt-16">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink">{t.creation.sameStyle}</h2>
        <Link href="/inspiration" className="text-sm text-hermes hover:underline">
          {t.creation.seeMore}
        </Link>
      </div>
      <div className="hide-scrollbar flex gap-3 overflow-x-auto pb-2">
        {items.map((work) => (
          <Link
            key={work.id}
            href={`/ai-tool/image-generator?prompt=${encodeURIComponent(work.params.prompt)}&modelid=${work.modelId}`}
            className="group relative w-[140px] shrink-0 overflow-hidden rounded-2xl bg-white shadow-premium"
          >
            <div className="relative aspect-[3/4]">
              <Image src={work.imageUrl} alt={work.title} fill className="object-cover" sizes="140px" />
              <span className="absolute left-2 top-2 rounded-md bg-black/50 px-1.5 py-0.5 text-[9px] text-white">
                {work.modelName}
              </span>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                <p className="line-clamp-2 text-[10px] font-medium text-white">{work.title}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
