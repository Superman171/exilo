"use client";

import { useMemo } from "react";
import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  calculateVNetUtilization,
  getNics,
  getNsgs,
  getSubnets,
  getVms,
  getVNets,
  parseCidr,
  type SimulationState
} from "@exilo/simulation-engine";
import { Cpu, Layers, Network, Shield } from "lucide-react";

type ResourceNodeData = {
  id: string;
  label: string;
  sublabel: string;
  meta: string;
  selected: boolean;
  accent: "blue" | "cyan" | "amber" | "emerald";
  onSelect: (id: string) => void;
};

function InfraNode({ data }: NodeProps<Node<ResourceNodeData>>) {
  const accentStyles = {
    blue: "border-blue-300 bg-blue-50 text-blue-800 shadow-sm dark:border-blue-500/70 dark:bg-blue-950/40 dark:text-blue-200 dark:shadow-none",
    cyan: "border-cyan-300 bg-cyan-50 text-cyan-800 shadow-sm dark:border-cyan-500/60 dark:bg-slate-900/95 dark:text-cyan-200 dark:shadow-none",
    amber: "border-amber-300 bg-amber-50 text-amber-800 shadow-sm dark:border-amber-500/60 dark:bg-amber-950/35 dark:text-amber-200 dark:shadow-none",
    emerald: "border-emerald-300 bg-emerald-50 text-emerald-800 shadow-sm dark:border-emerald-500/60 dark:bg-emerald-950/35 dark:text-emerald-200 dark:shadow-none"
  };

  const Icon =
    data.accent === "blue"
      ? Network
      : data.accent === "cyan"
        ? Layers
        : data.accent === "amber"
          ? Shield
          : Cpu;

  return (
    <div
      onClick={() => data.onSelect(data.id)}
      className={`min-w-[220px] cursor-pointer rounded-lg border px-3.5 py-2.5 font-mono transition-colors duration-150 ${
        accentStyles[data.accent]
      } ${
        data.selected
          ? "ring-2 ring-blue-500 dark:ring-white/80"
          : "hover:border-slate-500 dark:hover:border-white/50"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!border-white !bg-slate-400 dark:!border-slate-900 dark:!bg-slate-500"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-900 dark:text-white">
          <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span className="truncate">{data.label}</span>
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
      </div>
      <div className="mt-1 text-xs font-medium tabular-nums opacity-95">{data.sublabel}</div>
      <div className="mt-1 border-t border-black/10 pt-1 text-xs tabular-nums text-slate-600 dark:border-white/10 dark:text-slate-400">
        {data.meta}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!border-white !bg-slate-400 dark:!border-slate-900 dark:!bg-slate-500"
      />
    </div>
  );
}

const nodeTypes = { infra: InfraNode };

export function TopologyCanvas({
  state,
  selectedId,
  onSelect
}: {
  state: SimulationState;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const { nodes, edges } = useMemo(() => {
    const builtNodes: Node<ResourceNodeData>[] = [];
    const builtEdges: Edge[] = [];

    const vnets = getVNets(state);
    const subnets = getSubnets(state);
    const nsgs = getNsgs(state);
    const nics = getNics(state);
    const vms = getVms(state);

    let nextVnetLeft = 300;
    const yOffset = 30;
    const NODE_STEP = 260;
    const VNET_GAP = 80;

    vnets.forEach((vnet) => {
      const vnetSubs = subnets.filter((s) => s.properties.vnetId === vnet.id);
      const util = calculateVNetUtilization(
        vnet.properties.addressPrefix,
        vnetSubs.map((s) => s.properties.addressPrefix)
      );

      const subnetWidths = vnetSubs.map((sub) => {
        const vmCount = vms.filter((vm) => {
          const nic = nics.find((n) => n.id === vm.properties.nicId);
          return nic?.properties.subnetId === sub.id;
        }).length;
        return Math.max(1, vmCount) * NODE_STEP;
      });
      const totalVnetWidth = Math.max(
        NODE_STEP,
        subnetWidths.reduce((sum, w) => sum + w, 0)
      );
      const vnetX = nextVnetLeft + (totalVnetWidth - NODE_STEP) / 2;

      builtNodes.push({
        id: vnet.id,
        type: "infra",
        position: { x: vnetX, y: yOffset },
        data: {
          id: vnet.id,
          label: vnet.name,
          sublabel: vnet.properties.addressPrefix,
          meta: `VNet · ${util.utilizationPercent}% used (${vnetSubs.length} subnet${vnetSubs.length === 1 ? "" : "s"})`,
          selected: selectedId === vnet.id,
          accent: "blue",
          onSelect
        }
      });

      let cursorX = nextVnetLeft;
      vnetSubs.forEach((sub, si) => {
        const parsed = parseCidr(sub.properties.addressPrefix);
        const usable = parsed.ok ? parsed.value.usableAzureAddresses : 0;
        const subWidth = subnetWidths[si];
        const subX = cursorX + (subWidth - NODE_STEP) / 2;
        const subY = yOffset + 150;
        builtNodes.push({
          id: sub.id,
          type: "infra",
          position: { x: subX, y: subY },
          data: {
            id: sub.id,
            label: sub.name,
            sublabel: sub.properties.addressPrefix,
            meta: `Subnet · ${usable} usable IPs`,
            selected: selectedId === sub.id,
            accent: "cyan",
            onSelect
          }
        });
        builtEdges.push({
          id: `e-${vnet.id}-${sub.id}`,
          source: vnet.id,
          target: sub.id,
          style: { stroke: "#3b82f6", strokeWidth: 1.5 },
          animated: false
        });

        if (sub.properties.nsgId) {
          builtEdges.push({
            id: `e-${sub.properties.nsgId}-${sub.id}`,
            source: sub.properties.nsgId,
            target: sub.id,
            label: "filters",
            labelStyle: { fill: "var(--warning)", fontSize: 12, fontFamily: "var(--font-mono), monospace" },
            labelBgStyle: { fill: "var(--canvas-surface)", fillOpacity: 0.95 },
            style: { stroke: "#f59e0b", strokeWidth: 1.5, strokeDasharray: "4 3" },
            animated: true
          });
        }

        const attachedVms = vms.filter((vm) => {
          const nic = nics.find((n) => n.id === vm.properties.nicId);
          return nic?.properties.subnetId === sub.id;
        });

        attachedVms.forEach((vm, mi) => {
          const nic = nics.find((n) => n.id === vm.properties.nicId);
          builtNodes.push({
            id: vm.id,
            type: "infra",
            position: { x: cursorX + mi * NODE_STEP, y: subY + 155 },
            data: {
              id: vm.id,
              label: vm.name,
              sublabel: nic?.properties.privateIpAddress ?? "no IP",
              meta: `VM · ${vm.properties.vmSize} (${vm.properties.powerState})`,
              selected: selectedId === vm.id,
              accent: "emerald",
              onSelect
            }
          });
          builtEdges.push({
            id: `e-${sub.id}-${vm.id}`,
            source: sub.id,
            target: vm.id,
            style: { stroke: "#10b981", strokeWidth: 1.5 }
          });
        });

        cursorX += subWidth;
      });

      nextVnetLeft += totalVnetWidth + VNET_GAP;
    });

    nsgs.forEach((nsg, ni) => {
      builtNodes.push({
        id: nsg.id,
        type: "infra",
        position: { x: 20, y: 120 + ni * 140 },
        data: {
          id: nsg.id,
          label: nsg.name,
          sublabel: `${nsg.properties.rules.length} custom ${nsg.properties.rules.length === 1 ? "rule" : "rules"}`,
          meta: `NSG · ${nsg.properties.associatedSubnetIds.length} ${nsg.properties.associatedSubnetIds.length === 1 ? "subnet" : "subnets"}`,
          selected: selectedId === nsg.id,
          accent: "amber",
          onSelect
        }
      });
    });

    return { nodes: builtNodes, edges: builtEdges };
  }, [state, selectedId, onSelect]);

  if (nodes.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-canvas px-6 text-center">
        <Network className="mb-3 h-8 w-8 text-slate-500" strokeWidth={1.5} />
        <p className="font-mono text-xs text-slate-300">Empty topology canvas</p>
        <p className="mt-1 max-w-xs text-xs text-slate-400">
          Create a Virtual Network in the left panel or use the simulated Azure CLI below to render the live architecture.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.28 }}
        proOptions={{ hideAttribution: true }}
        onPaneClick={() => onSelect("")}
      >
        <Background color="var(--canvas-grid)" gap={22} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
