import type { Diagram, DiagramNode } from "../data/diagrams";

const CELL_W = 150;
const CELL_H = 86;
const ROUND = ["start", "end", "timer", "message", "error", "signal", "undo", "reminder"];
const GATE = ["xor", "and", "or", "event"];

export interface PlacedNode extends DiagramNode { x: number; y: number; w: number; h: number; lines: string[]; textX: number; textY: number; outside: boolean }
export interface PlacedLink { points: Points; arrow: string; dashed: boolean; label?: string; labelX: number; labelY: number; anchor: "start" | "middle" | "end" }

/** Breaks a label into lines of about `max` letters, at spaces only. */
export function wrapLabel(label: string, max: number): string[] {
  const lines: string[] = [];
  for (const word of label.split(" ")) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

function place(node: DiagramNode, left: number, cell: number): PlacedNode {
  const small = ROUND.includes(node.shape);
  const gate = GATE.includes(node.shape);
  const person = node.shape === "person";
  const outside = small || gate || person;
  const lines = node.label ? wrapLabel(node.label, 16) : [];
  const w = small ? 34 : gate ? 40 : person ? 30 : 116;
  const h = small ? 34 : gate ? 40 : person ? 36 : 56;
  const x = left + node.col * cell + cell / 2;
  const y = node.row * CELL_H + CELL_H / 2 + 6 - (person ? 8 : 0);
  // Tasks carry their sign in the top corner, so their text sits a little lower.
  const middle = y - (lines.length - 1) * 7.5 + 4.5 + (["user", "service", "rule"].includes(node.shape) && lines.length > 1 ? 4 : 0) + (node.shape === "db" ? 6 : 0) - (node.shape === "sub" ? 5 : 0);
  return { ...node, x, y, w, h, lines, outside, textX: x, textY: outside ? y + h / 2 + 14 : middle };
}

type Points = [number, number][];

/** True if a line runs through the shape. */
export const crosses = (points: Points, node: PlacedNode) =>
  points.slice(1).some(([x, y], index) => {
    const [px, py] = points[index]!;
    return Math.max(px, x) > node.x - node.w / 2 && Math.min(px, x) < node.x + node.w / 2 && Math.max(py, y) > node.y - node.h / 2 && Math.min(py, y) < node.y + node.h / 2;
  });

/** Tries simple ways from `a` to `b` with at most two bends, and takes the first that crosses nothing. */
function route(a: PlacedNode, b: PlacedNode, others: PlacedNode[], cell: number): Points {
  const right = b.x >= a.x ? 1 : -1;
  const down = b.y >= a.y ? 1 : -1;
  const belowText = (node: PlacedNode) => (node.outside && !node.edge ? node.h / 2 + 4 + node.lines.length * 15 : node.h / 2);
  const leave = a.y + down * (down > 0 ? belowText(a) : a.h / 2);
  const arrive = b.y - down * (down < 0 ? belowText(b) : b.h / 2);
  const sideA = a.x + (right * a.w) / 2;
  const sideB = b.x - (right * b.w) / 2;
  if (a.row === b.row) {
    const under = a.y + CELL_H / 2;
    // A person stands a little higher than a box, but the arrow stays level.
    const level = Math.max(a.y, b.y);
    const straight: Points = [[sideA, level], [sideB, level]];
    const detour: Points = [[a.x, a.y + belowText(a)], [a.x, under], [b.x, under], [b.x, b.y + belowText(b)]];
    return others.some((node) => crosses(straight, node)) ? detour : straight;
  }
  if (a.col === b.col) return [[a.x, leave], [b.x, arrive]];
  const upFirst: Points = [[a.x, leave], [a.x, b.y], [sideB, b.y]];
  const sideFirst: Points = [[sideA, a.y], [b.x, a.y], [b.x, arrive]];
  const betweenRows = b.y - down * (CELL_H / 2);
  const betweenCols = b.x - (right * cell) / 2;
  // A decision leaves up or down. Everything else leaves sideways, and arrives from above or below.
  const ways: Points[] = [
    ...(GATE.includes(a.shape) || a.edge ? [upFirst, sideFirst] : [sideFirst, upFirst]),
    [[a.x, leave], [a.x, betweenRows], [b.x, betweenRows], [b.x, arrive]],
    [[sideA, a.y], [betweenCols, a.y], [betweenCols, b.y], [sideB, b.y]],
  ];
  return ways.find((way) => !others.some((node) => crosses(way, node))) ?? ways[0]!;
}

/** Turns places on a grid into points on the drawing. */
export function layoutDiagram(diagram: Diagram) {
  const left = diagram.lanes ? 32 : 6;
  const cell = diagram.cell ?? CELL_W;
  const nodes = diagram.nodes.map((node) => place(node, left, cell));
  const byId = new Map(nodes.map((node) => [node.id, node]));
  // An event on the edge of a task sits on its lower border, with its name to the right.
  for (const node of nodes) {
    const host = node.edge ? byId.get(node.edge) : undefined;
    if (host) Object.assign(node, { x: host.x + 30, y: host.y + host.h / 2, w: 28, h: 28, col: host.col + 0.01, row: host.row + 0.01, textX: host.x + 50, textY: host.y + host.h / 2 + 15 });
  }
  const cols = Math.max(...diagram.nodes.map((node) => node.col)) + 1;
  const rows = Math.max(...diagram.nodes.map((node) => node.row), ...(diagram.lanes ?? []).map((lane) => lane.to)) + 1;
  const links: PlacedLink[] = diagram.links.map((link) => {
    const [from, to] = [byId.get(link.from)!, byId.get(link.to)!];
    // The task below an event on its edge is not in the way of the event's own arrow.
    const others = nodes.filter((node) => node !== from && node !== to && node.id !== from.edge && node.id !== to.edge);
    const points = route(from, to, others, cell);
    const [px, py] = points.at(-2)!;
    const [ex, ey] = points.at(-1)!;
    const length = Math.hypot(ex - px, ey - py) || 1;
    const [ux, uy] = [(ex - px) / length, (ey - py) / length];
    const arrow = `M${ex} ${ey}L${ex - 9 * ux + 4.5 * uy} ${ey - 9 * uy - 4.5 * ux}L${ex - 9 * ux - 4.5 * uy} ${ey - 9 * uy + 4.5 * ux}z`;
    const [sx, sy] = points[0]!;
    const [tx, ty] = points[1]!;
    const upright = Math.abs(sx - tx) < 1;
    return {
      points, arrow, dashed: link.dashed === true, label: link.label,
      labelX: upright ? sx + 6 : (sx + tx) / 2, labelY: upright ? (sy + ty) / 2 + 4 : sy - 6, anchor: upright ? "start" : "middle",
    };
  });
  const lanes = (diagram.lanes ?? []).map((lane) => ({ title: lane.title, y: lane.from * CELL_H + 6, h: (lane.to - lane.from + 1) * CELL_H }));
  return { width: left + cols * cell + 8, height: rows * CELL_H + 14, nodes, links, lanes };
}
