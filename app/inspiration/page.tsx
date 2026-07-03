import { PlatformShell } from "@/components/platform";
import { StudioInspireFeed } from "@/components/studio/StudioInspireFeed";

export default function InspirationPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  return (
    <PlatformShell>
      <StudioInspireFeed searchQuery={searchParams.q ?? ""} />
    </PlatformShell>
  );
}
