import { notFound } from "next/navigation";
import { LABS } from "@exilo/shared";
import { SimulatorWorkspace } from "@/components/SimulatorWorkspace";

export function generateStaticParams() {
  return LABS.map((l) => ({ challengeId: l.id }));
}

export default async function ChallengeWorkspacePage({
  params
}: {
  params: Promise<{ challengeId: string }>;
}) {
  const { challengeId } = await params;
  const lab = LABS.find((l) => l.id === challengeId);
  if (!lab) notFound();

  return (
    <SimulatorWorkspace
      storageKey={`challenge-${lab.id}`}
      title={lab.title}
      presetId={lab.presetId}
      lab={lab}
      exitHref="/challenges"
    />
  );
}
