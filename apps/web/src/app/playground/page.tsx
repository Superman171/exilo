import { SimulatorWorkspace } from "@/components/SimulatorWorkspace";

export default function PlaygroundPage() {
  return (
    <SimulatorWorkspace
      storageKey="playground"
      title="Open Networking Simulation Playground"
      presetId="production-vnet-start"
      exitHref="/dashboard"
    />
  );
}
