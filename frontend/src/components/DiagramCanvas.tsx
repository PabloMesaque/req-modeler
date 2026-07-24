import dagre from "dagre";
import { useMemo } from "react";
import ReactFlow, {
  Background,
  Controls,
  type Edge,
  MarkerType,
  type Node,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";

import type { DiagramaData } from "@/types";

const NODE_WIDTH = 200;
const NODE_HEIGHT = 56;

const TIPO_STYLE: Record<string, { background: string; border: string; color: string }> = {
  sistema: { background: "#f5f3ff", border: "#7c3aed", color: "#5b21b6" },
  tabela: { background: "#eff6ff", border: "#2563eb", color: "#1e40af" },
  indicador: { background: "#ecfdf5", border: "#059669", color: "#065f46" },
};

const STATUS_COLOR: Record<string, string> = {
  Rascunho: "#94a3b8",
  "Em Análise": "#d97706",
  Validado: "#059669",
  Rejeitado: "#dc2626",
};

function layout(nodes: Node[], edges: Edge[]) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "LR", nodesep: 40, ranksep: 90 });

  nodes.forEach((n) => g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT }));
  edges.forEach((e) => g.setEdge(e.source, e.target));

  dagre.layout(g);

  return nodes.map((n) => {
    const pos = g.node(n.id);
    return {
      ...n,
      position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    };
  });
}

interface Props {
  data: DiagramaData;
  onNodeClick?: (nodeId: string) => void;
}

export function DiagramCanvas({ data, onNodeClick }: Props) {
  const { nodes, edges } = useMemo(() => {
    const rawNodes: Node[] = data.nodes.map((n) => {
      const style = TIPO_STYLE[n.tipo];
      const borderColor = n.tipo === "indicador" && n.status ? STATUS_COLOR[n.status] ?? style.border : style.border;
      return {
        id: n.id,
        data: { label: n.label, tipo: n.tipo },
        position: { x: 0, y: 0 },
        style: {
          background: style.background,
          border: `2px solid ${borderColor}`,
          color: style.color,
          borderRadius: 8,
          padding: 8,
          fontSize: 12,
          width: NODE_WIDTH,
        },
      };
    });

    const rawEdges: Edge[] = data.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: e.tipo === "dependencia",
      style: {
        stroke: e.tipo === "dependencia" ? "#dc2626" : "#94a3b8",
        strokeDasharray: e.tipo === "dependencia" ? "4 2" : undefined,
      },
      markerEnd: { type: MarkerType.ArrowClosed },
    }));

    return { nodes: layout(rawNodes, rawEdges), edges: rawEdges };
  }, [data]);

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodeClick={(_, node) => onNodeClick?.(node.id)}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
