import { MePageClient } from "@/components/me/MePageClient";

export default function MePage({ params }: { params: { tab: string } }) {
  return <MePageClient tab={params.tab} />;
}
