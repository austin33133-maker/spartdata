"use client";

import { HOME_CATEGORY_TEMPLATES, type HomeCategoryId } from "@/lib/spart-themes";
import { requestComposeFocus } from "@/lib/compose-modes";
import { useStudioBrowseContext } from "@/lib/studio-browse-context";
import { cn } from "@/lib/utils";

/** d.design 式模板卡片 — 选中分类后展开三列推荐任务 */
export function StudioTemplateCards({
  categoryId,
  open,
}: {
  categoryId: HomeCategoryId | null;
  open: boolean;
}) {
  const browse = useStudioBrowseContext();
  if (!categoryId) return null;

  const templates = HOME_CATEGORY_TEMPLATES[categoryId];

  return (
    <div
      className={cn("studio-dd-template-panel", open && "studio-dd-template-panel-open")}
      aria-hidden={!open}
    >
      <div className="studio-dd-template-panel-inner">
        <div className="studio-dd-template-grid">
          {templates.map((item) => (
            <button
              key={item.title}
              type="button"
              className="studio-dd-template-card"
              tabIndex={open ? 0 : -1}
              onClick={() => {
                browse?.compose.setPrompt(item.prompt);
                browse?.compose.setComposeMode(item.mode);
                requestComposeFocus(item.mode, item.prompt);
              }}
            >
              <p className="studio-dd-template-title">{item.title}</p>
              <p className="studio-dd-template-sub">{item.subtitle}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
