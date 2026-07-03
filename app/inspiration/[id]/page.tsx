import { notFound } from "next/navigation";
import { PlatformShell } from "@/components/platform";
import { WorkAgentStudio } from "@/components/gallery/WorkAgentStudio";
import { getWorkById } from "@/lib/work-resolver";

export default function InspirationWorkPage({
  params,
}: {
  params: { id: string };
}) {
  const work = getWorkById(params.id);
  if (!work) notFound();

  return (
    <PlatformShell showCompose={false} showHeader={false}>
      <WorkAgentStudio work={work} />
    </PlatformShell>
  );
}
