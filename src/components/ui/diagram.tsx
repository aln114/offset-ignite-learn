import { layoutDiagram, type PlacedNode } from "@/lib/diagram";
import type { Diagram } from "@/data/diagrams";

const outline = { stroke: "var(--ink)", strokeWidth: 1.5, fill: "var(--sheet)" };

/** The small sign inside a round event. */
function EventSign({ shape, x, y }: { shape: string; x: number; y: number }) {
  const line = { fill: "none", stroke: "var(--ink)", strokeWidth: 1.5 };
  if (shape === "timer" || shape === "reminder") return <path d={`M${x} ${y - 8}V${y}l6 4`} {...line} />;
  if (shape === "message") return <path d={`M${x - 9} ${y - 6}h18v12h-18zl9 7l9 -7`} {...line} />;
  if (shape === "error") return <path d={`M${x - 8} ${y + 7}l5 -13l5 8l5 -10`} {...line} />;
  if (shape === "signal") return <path d={`M${x} ${y - 8}l8 13h-16z`} {...line} />;
  if (shape === "undo") return <path d={`M${x} ${y - 6}l-8 6l8 6zM${x + 8} ${y - 6}l-8 6l8 6z`} {...line} />;
  return null;
}

function Shape({ node }: { node: PlacedNode }) {
  const { shape, x, y, w, h } = node;
  const left = x - w / 2;
  const top = y - h / 2;
  switch (shape) {
    case "start": return <circle cx={x} cy={y} r={w / 2} {...outline} />;
    case "end": return <circle cx={x} cy={y} r={w / 2} {...outline} strokeWidth={4} />;
    case "timer": case "message": case "error": case "signal": case "undo":
      return <><circle cx={x} cy={y} r={w / 2} {...outline} /><circle cx={x} cy={y} r={w / 2 - 3.5} {...outline} /><EventSign shape={shape} x={x} y={y} /></>;
    case "reminder":
      return <><circle cx={x} cy={y} r={w / 2} {...outline} strokeDasharray="4 3" /><circle cx={x} cy={y} r={w / 2 - 3.5} {...outline} strokeDasharray="4 3" /><EventSign shape={shape} x={x} y={y} /></>;
    case "event":
      return (
        <>
          <path d={`M${x} ${top}L${left + w} ${y}L${x} ${top + h}L${left} ${y}z`} {...outline} />
          <g fill="none" stroke="var(--ink)" strokeWidth={1.2}><circle cx={x} cy={y} r={10} /><circle cx={x} cy={y} r={7.5} /><path d={`M${x} ${y - 4.5}l4.3 3.1l-1.6 5h-5.4l-1.6 -5z`} /></g>
        </>
      );
    case "xor": case "and": case "or":
      return (
        <>
          <path d={`M${x} ${top}L${left + w} ${y}L${x} ${top + h}L${left} ${y}z`} {...outline} />
          {shape === "or" ? <circle cx={x} cy={y} r={8} fill="none" stroke="var(--ink)" strokeWidth={2.5} />
            : <path d={shape === "and" ? `M${x - 9} ${y}h18M${x} ${y - 9}v18` : `M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12`} stroke="var(--ink)" strokeWidth={2.5} />}
        </>
      );
    case "db": return <><path d={`M${left} ${top + 8}v${h - 16}a${w / 2} 8 0 0 0 ${w} 0v${16 - h}`} {...outline} /><ellipse cx={x} cy={top + 8} rx={w / 2} ry={8} {...outline} /></>;
    case "person": return <><circle cx={x} cy={top + 9} r={8} {...outline} /><path d={`M${x - 15} ${top + 36}a15 15 0 0 1 30 0z`} {...outline} /></>;
    case "strong": return <rect x={left} y={top} width={w} height={h} rx={8} fill="var(--track)" stroke="var(--track)" strokeWidth={1.5} />;
    case "soft": return <rect x={left} y={top} width={w} height={h} rx={8} {...outline} strokeDasharray="5 4" />;
    default:
      return (
        <>
          <rect x={left} y={top} width={w} height={h} rx={shape === "box" ? 3 : 9} {...outline} />
          {shape === "user" && <g fill="none" stroke="var(--soft)" strokeWidth={1.3}><circle cx={left + 11} cy={top + 8.5} r={3} /><path d={`M${left + 5} ${top + 18}a6 6 0 0 1 12 0`} /></g>}
          {shape === "service" && <g fill="none" stroke="var(--soft)" strokeWidth={1.6}><circle cx={left + 11} cy={top + 11} r={4} /><path d={`M${left + 11} ${top + 4}v14M${left + 4} ${top + 11}h14M${left + 6} ${top + 6}l10 10M${left + 16} ${top + 6}l-10 10`} strokeWidth={0.9} /></g>}
          {shape === "rule" && <path d={`M${left + 5} ${top + 5}h13v11h-13zM${left + 5} ${top + 9}h13M${left + 10} ${top + 9}v7`} fill="none" stroke="var(--soft)" strokeWidth={1.3} />}
          {shape === "sub" && <path d={`M${x - 6} ${top + h - 13}h12v12h-12zM${x - 3.5} ${top + h - 7}h7M${x} ${top + h - 10.5}v7`} fill="none" stroke="var(--soft)" strokeWidth={1.3} />}
        </>
      );
  }
}

/** A still picture made of boxes and arrows. It follows the light and dark theme and scrolls sideways on a narrow screen. */
export function DiagramFigure({ diagram }: { diagram: Diagram }) {
  const { width, height, nodes, links, lanes } = layoutDiagram(diagram);
  return (
    <figure className="my-6">
      <div className="overflow-x-auto rounded-lg border border-line bg-page" tabIndex={0} role="group" aria-label={`Diagram: ${diagram.caption}`}>
        <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={diagram.alt} className="mx-auto block max-w-none" fontSize={13}>
          {lanes.map((lane) => (
            <g key={lane.title}>
              <rect x={6} y={lane.y} width={width - 12} height={lane.h} fill="none" stroke="var(--field)" />
              <path d={`M32 ${lane.y}v${lane.h}`} stroke="var(--field)" />
              <text transform={`translate(23 ${lane.y + lane.h / 2}) rotate(-90)`} textAnchor="middle" fill="var(--ink)" fontWeight={700}>{lane.title}</text>
            </g>
          ))}
          {links.map((link, index) => (
            <g key={index}>
              <polyline points={link.points.map((point) => point.join()).join(" ")} fill="none" stroke="var(--soft)" strokeWidth={1.5} strokeDasharray={link.dashed ? "5 4" : undefined} />
              <path d={link.arrow} fill="var(--soft)" />
            </g>
          ))}
          {nodes.map((node) => (
            <g key={node.id}>
              <Shape node={node} />
              <text textAnchor={node.edge ? "start" : "middle"} fill={node.shape === "strong" ? "#fff" : "var(--ink)"} stroke={node.outside ? "var(--page)" : undefined} strokeWidth={node.outside ? 4 : undefined} paintOrder="stroke">
                {node.lines.map((line, index) => <tspan key={index} x={node.textX} y={node.textY + index * 15}>{line}</tspan>)}
              </text>
            </g>
          ))}
          {links.map((link, index) => link.label && (
            <text key={index} x={link.labelX} y={link.labelY} textAnchor={link.anchor} fontSize={12} fill="var(--ink)" stroke="var(--page)" strokeWidth={4} paintOrder="stroke">{link.label}</text>
          ))}
        </svg>
      </div>
      <figcaption className="mt-2 text-sm text-soft">{diagram.caption}</figcaption>
    </figure>
  );
}
