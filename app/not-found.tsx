import Link from "next/link";
import { PlatformShell } from "@/components/platform";
import { StudioSiteFooter } from "@/components/studio/StudioSiteFooter";

export default function NotFound() {
  return (
    <PlatformShell showCreationDock={false} showPromoModal={false}>
      <div className="studio-canvas">
        <div className="studio-canvas-inner mx-auto flex max-w-lg flex-col items-center px-6 py-24 text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">404</p>
          <h1 className="mt-2 text-2xl font-bold text-ink">ページが見つかりません</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            リンクが古いか、ページが移動した可能性があります。ホームから創作を始めてください。
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn-primary px-5 py-2.5 text-sm">
              ホームへ
            </Link>
            <Link href="/inspiration" className="btn-secondary px-5 py-2.5 text-sm">
              インスピレーション
            </Link>
            <Link href="/apis" className="btn-secondary px-5 py-2.5 text-sm">
              API ドキュメント
            </Link>
          </div>
          <StudioSiteFooter className="w-full text-left" />
        </div>
      </div>
    </PlatformShell>
  );
}
