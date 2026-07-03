"use client";

import { useRouter } from "next/navigation";
import { BookOpen, Sparkles } from "lucide-react";
import { ShowcaseMedia } from "@/components/platform/ShowcaseMedia";
import {
  AGENT_SKILL_CATEGORIES,
  AGENT_SKILL_COUNT,
  getAgentSkillsByCategory,
} from "@/lib/agent-skills-catalog";
import { canvasEntryUrl } from "@/lib/agent-canvas-flow";
import { useTranslations } from "@/lib/i18n";

/** Spart Agent Skills 市场 — 四大品类 · 原创专家 Skill */
export function StudioSkillsPage() {
  const router = useRouter();
  const { t } = useTranslations();

  return (
    <div className="studio-canvas">
      <div className="studio-canvas-inner max-w-[960px]">
        <div className="mb-8 text-center">
          <span className="studio-agent-badge mb-3 inline-flex">
            <BookOpen className="h-3.5 w-3.5" />
            {t.skillsPage.badge}
          </span>
          <h1 className="text-[26px] font-semibold text-ink md:text-[30px]">
            {t.skillsPage.title.replace("{count}", String(AGENT_SKILL_COUNT))}
          </h1>
          <p className="mt-2 text-[14px] text-slate-500">{t.skillsPage.subhead}</p>
        </div>

        <div className="space-y-10">
          {AGENT_SKILL_CATEGORIES.map((cat) => {
            const skills = getAgentSkillsByCategory(cat.id);
            if (skills.length === 0) return null;
            return (
              <section key={cat.id}>
                <div className="mb-4">
                  <h2 className="text-[18px] font-semibold text-ink">{cat.label}</h2>
                  <p className="mt-0.5 text-[13px] text-slate-500">{cat.description}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {skills.map((skill) => (
                    <button
                      key={skill.id}
                      type="button"
                      className="studio-skill-card group text-left"
                      onClick={() =>
                        router.push(
                          canvasEntryUrl(skill.prompt, "image", { skill: skill.id, from: "skill" })
                        )
                      }
                    >
                      <div className="studio-skill-card-media">
                        <ShowcaseMedia seed={skill.seed} alt={skill.title} fill />
                      </div>
                      <div className="studio-skill-card-body">
                        <span className="studio-skill-card-tag">{skill.category}</span>
                        <h3 className="mt-1 text-[15px] font-semibold text-ink">{skill.title}</h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
                          {skill.description}
                        </p>
                        <span className="studio-skill-card-cta mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-hermes">
                          <Sparkles className="h-3.5 w-3.5" />
                          {t.skillsPage.cta}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
