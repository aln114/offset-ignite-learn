import type { Diagram, DiagramNode } from "../data/diagrams";
import { phoneCaption } from "../data/diagrams/phone-captions";

/** Size of one place on the grid, and of the boxes in it. A phone gets narrower boxes with more room between them. */
interface Grid { cellW: number; cellH: number; boxW: number; boxH: number; letters: number }
const wideGrid: Grid = { cellW: 160, cellH: 90, boxW: 124, boxH: 60, letters: 16 };
/** Height of one line of a name. */
export const LINE = 16;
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

function place(node: DiagramNode, left: number, grid: Grid): PlacedNode {
  const small = ROUND.includes(node.shape);
  const gate = GATE.includes(node.shape);
  const person = node.shape === "person";
  const outside = small || gate || person;
  const lines = node.label ? wrapLabel(node.label, node.shape === "strong" ? Math.min(grid.letters, 16) : grid.letters) : [];
  const w = small ? 34 : gate ? 40 : person ? 30 : grid.boxW;
  const h = small ? 34 : gate ? 40 : person ? 36 : grid.boxH;
  const x = left + node.col * grid.cellW + grid.cellW / 2;
  const y = node.row * grid.cellH + grid.cellH / 2 + 6 - (person ? 8 : 0);
  // Tasks carry their sign in the top corner, so their text sits a little lower.
  const middle = y - (lines.length - 1) * 8 + 5 + (["user", "service", "rule"].includes(node.shape) && lines.length > 1 ? 4 : 0) + (node.shape === "db" ? 6 : 0) - (node.shape === "sub" ? 5 : 0);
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
function route(a: PlacedNode, b: PlacedNode, others: PlacedNode[], { cellW, cellH }: Grid): Points {
  const right = b.x >= a.x ? 1 : -1;
  const down = b.y >= a.y ? 1 : -1;
  const belowText = (node: PlacedNode) => (node.outside && !node.edge ? node.h / 2 + 4 + node.lines.length * LINE : node.h / 2);
  const leave = a.y + down * (down > 0 ? belowText(a) : a.h / 2);
  const arrive = b.y - down * (down < 0 ? belowText(b) : b.h / 2);
  const sideA = a.x + (right * a.w) / 2;
  const sideB = b.x - (right * b.w) / 2;
  if (a.row === b.row) {
    const under = a.y + cellH / 2;
    // A person stands a little higher than a box, but the arrow stays level.
    const level = Math.max(a.y, b.y);
    const straight: Points = [[sideA, level], [sideB, level]];
    const detour: Points = [[a.x, a.y + belowText(a)], [a.x, under], [b.x, under], [b.x, b.y + belowText(b)]];
    return others.some((node) => crosses(straight, node)) ? detour : straight;
  }
  if (a.col === b.col) {
    const straight: Points = [[a.x, leave], [b.x, arrive]];
    const free = (way: Points) => !others.some((node) => crosses(way, node));
    const around = [1, -1].map((side): Points => [[a.x + (side * a.w) / 2, a.y], [a.x + (side * cellW) / 2, a.y], [a.x + (side * cellW) / 2, b.y], [b.x + (side * b.w) / 2, b.y]]);
    return free(straight) ? straight : around.find(free) ?? straight;
  }
  const upFirst: Points = [[a.x, leave], [a.x, b.y], [sideB, b.y]];
  const sideFirst: Points = [[sideA, a.y], [b.x, a.y], [b.x, arrive]];
  const betweenRows = b.y - down * (cellH / 2);
  const betweenCols = b.x - (right * cellW) / 2;
  // A decision leaves up or down. Everything else leaves sideways, and arrives from above or below.
  const ways: Points[] = [
    ...(GATE.includes(a.shape) || a.edge ? [upFirst, sideFirst] : [sideFirst, upFirst]),
    [[a.x, leave], [a.x, betweenRows], [b.x, betweenRows], [b.x, arrive]],
    [[sideA, a.y], [betweenCols, a.y], [betweenCols, b.y], [sideB, b.y]],
  ];
  return ways.find((way) => !others.some((node) => crosses(way, node))) ?? ways[0]!;
}

/** Turns places on a grid into points on the drawing. */
export function layoutDiagram(diagram: Diagram, size: Grid = wideGrid) {
  const left = diagram.lanes ? 32 : 6;
  const grid = { ...size, cellW: diagram.cell ?? size.cellW };
  const nodes = diagram.nodes.map((node) => place(node, left, grid));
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
    const points = route(from, to, others, grid);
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
  const lanes = (diagram.lanes ?? []).map((lane) => ({ title: lane.title, y: lane.from * grid.cellH + 6, h: (lane.to - lane.from + 1) * grid.cellH }));
  return { width: left + cols * grid.cellW + 8, height: rows * grid.cellH + 14, nodes, links, lanes };
}

/** The room for a picture on a phone that is 390 pixels wide. */
export const PHONE_WIDTH = 316;
const phoneGrid = (cols: number): Grid =>
  cols <= 2 ? { cellW: 151, cellH: 98, boxW: 126, boxH: 62, letters: 17 } : { cellW: 100, cellH: 106, boxW: 88, boxH: 66, letters: 12 };

export type Layout = ReturnType<typeof layoutDiagram>;
interface Area { x1: number; x2: number; y1: number; y2: number }
const meet = (a: Area, b: Area) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;

/** Moves the names of arrows to where they fit. Returns false when one has no room. */
function placeLabels(layout: Layout): boolean {
  const boxes: Area[] = layout.nodes.flatMap((node) => {
    const box = { x1: node.x - node.w / 2, x2: node.x + node.w / 2, y1: node.y - node.h / 2, y2: node.y + node.h / 2 };
    const half = Math.max(0, ...node.lines.map((line) => line.length)) * 3.6;
    return node.outside && node.lines.length > 0 ? [box, { x1: node.x - half, x2: node.x + half, y1: node.textY - 11, y2: node.textY + (node.lines.length - 1) * LINE + 3 }] : [box];
  });
  const taken: Area[] = [];
  for (const link of layout.links) {
    if (!link.label) continue;
    const width = link.label.length * 6.9;
    const spots: Pick<PlacedLink, "labelX" | "labelY" | "anchor">[] = [];
    link.points.slice(1).forEach(([x, y], index) => {
      const [px, py] = link.points[index]!;
      const [mx, my] = [(x + px) / 2, (y + py) / 2];
      if (Math.abs(x - px) < 1) for (const dy of [4, -10, 18]) spots.push({ labelX: x + 7, labelY: my + dy, anchor: "start" }, { labelX: x - 7, labelY: my + dy, anchor: "end" });
      // Between two boxes there is little room, so the name stands above or below them.
      else for (const dy of [-6, 16, -36, -40, 44, 48]) spots.push({ labelX: mx, labelY: my + dy, anchor: "middle" });
    });
    const spot = spots.find(({ labelX, labelY, anchor }) => {
      const x1 = anchor === "start" ? labelX : anchor === "end" ? labelX - width : labelX - width / 2;
      const area = { x1, x2: x1 + width, y1: labelY - 11, y2: labelY + 3 };
      const lines = layout.links.some((other) => other !== link && other.points.slice(1).some(([x, y], index) => {
        const [px, py] = other.points[index]!;
        return meet(area, { x1: Math.min(x, px) - 1, x2: Math.max(x, px) + 1, y1: Math.min(y, py) - 1, y2: Math.max(y, py) + 1 });
      }));
      if (area.x1 < 2 || area.x2 > layout.width - 2 || lines || [...boxes, ...taken].some((box) => meet(area, box))) return false;
      taken.push(area);
      return true;
    });
    if (!spot) return false;
    Object.assign(link, spot);
  }
  return true;
}

function fits(diagram: Diagram, layout: Layout): boolean {
  const clear = layout.links.every((link, index) => {
    const ends = [diagram.links[index]?.from, diagram.links[index]?.to];
    return !layout.nodes.some((node) => !ends.includes(node.id) && crosses(link.points, node));
  });
  const readable = layout.nodes.every((node) => node.lines.length <= (node.outside ? 2 : node.h > 60 ? 4 : 3) && node.lines.every((line) => node.outside || line.length * 7.2 <= node.w));
  return clear && readable && placeLabels(layout);
}

/**
 * The same picture from top to bottom, for phones: rows become columns. Null when it is narrow enough already,
 * or when no upright version is easy to read. Pictures with roles stay as they are, because their rows carry a meaning.
 */
export function phoneLayout(diagram: Diagram): Layout | null {
  if (layoutDiagram(diagram).width <= PHONE_WIDTH || diagram.lanes || diagram.nodes.some((node) => node.edge) || phoneCaption(diagram.caption) === null) return null;
  const rows = Math.max(...diagram.nodes.map((node) => node.row));
  const turned = diagram.nodes.map((node) => ({ ...node, col: node.row, row: node.col }));
  const versions = diagram.phone
    ? [diagram.nodes.map((node) => ({ ...node, col: diagram.phone![node.id]?.[0] ?? 0, row: diagram.phone![node.id]?.[1] ?? 0 }))]
    : [turned, turned.map((node) => ({ ...node, col: rows - node.col }))];
  for (const nodes of versions) {
    const cols = Math.max(...nodes.map((node) => node.col)) + 1;
    if (cols > 3) continue;
    const upright: Diagram = { ...diagram, nodes, cell: undefined };
    const layout = layoutDiagram(upright, phoneGrid(cols));
    if (fits(upright, layout)) return layout;
  }
  return null;
}
