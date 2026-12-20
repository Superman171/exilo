import { notFound } from "next/navigation";
import { LABS } from "@skillforge/shared";
import { SimulatorWorkspace } from "@/components/SimulatorWorkspace";

export default async function LabWorkspacePage({
  params
}: {
  params: Promise<{ labId: string }>;
}) {
  const { labId } = await params;
  const lab = LABS.find((l) => l.id === labId);
  if (!lab) notFound();

  return (
    <SimulatorWorkspace
      storageKey={`lab-${lab.id}`}
      title={lab.title}
      presetId={lab.presetId}
      lab={lab}
      exitHref="/labs"
    />
  );
}
