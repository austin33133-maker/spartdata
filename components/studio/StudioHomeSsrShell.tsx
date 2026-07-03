import { getShowcaseEntries, resolveShowcaseImageSrc } from "@/lib/showcase";

/** Server-rendered homepage shell — real showcase thumbs paint before client JS. */
export function StudioHomeSsrShell() {
  const railItems = ["home", "create", "agent", "assets", "api"];
  const preview = getShowcaseEntries().slice(0, 24);

  return (
    <div id="studio-ssr-shell" className="studio-app studio-ssr-shell" aria-hidden="true">
      <aside className="studio-rail hidden lg:flex">
        <div className="studio-rail-logo">
          <div className="studio-ssr-bone h-9 w-9 rounded-md" />
        </div>
        <nav className="studio-rail-nav">
          {railItems.map((label) => (
            <div key={label} className="studio-rail-btn pointer-events-none">
              <div className="studio-ssr-bone h-[18px] w-[18px] rounded-md" />
              <span className="studio-rail-label studio-ssr-bone mt-1 h-2 w-8 rounded" />
            </div>
          ))}
        </nav>
        <div className="studio-rail-footer">
          <div className="studio-rail-btn pointer-events-none">
            <div className="studio-ssr-bone h-[18px] w-[18px] rounded-md" />
          </div>
        </div>
      </aside>

      <div className="studio-main">
        <header className="studio-header">
          <div className="studio-ssr-bone h-9 w-9 rounded-lg lg:hidden" />
          <div className="hidden items-center gap-2 lg:flex">
            <div className="studio-ssr-bone h-4 w-24 rounded" />
            <div className="studio-ssr-bone h-4 w-16 rounded" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="studio-ssr-bone hidden h-8 w-24 rounded-full md:block" />
            <div className="studio-ssr-bone h-8 w-14 rounded-full" />
            <div className="studio-ssr-bone h-8 w-16 rounded-lg" />
          </div>
        </header>

        <main className="studio-content">
          <div className="studio-canvas studio-home">
            <div className="studio-canvas-inner mx-auto max-w-[1200px] px-4 pb-16 pt-6">
              <div className="mb-8 space-y-3 text-center">
                <div className="studio-ssr-bone mx-auto h-4 w-40 rounded" />
                <div className="studio-ssr-bone mx-auto h-8 w-[min(520px,90%)] rounded-lg" />
                <div className="studio-ssr-bone mx-auto h-4 w-64 rounded" />
              </div>

              <div className="studio-ssr-bone mx-auto mb-8 h-[132px] w-full max-w-[920px] rounded-lg" />

              <div className="studio-ssr-masonry">
                {preview.map((entry) => {
                  const ratio =
                    entry.params?.width && entry.params?.height
                      ? entry.params.width / entry.params.height
                      : 1;
                  return (
                    <div
                      key={entry.id}
                      className="studio-ssr-masonry-item overflow-hidden rounded-md bg-white ring-1 ring-[var(--border)]"
                      style={{ aspectRatio: ratio > 0 ? ratio : 1 }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveShowcaseImageSrc(entry.id)}
                        alt={entry.title}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
