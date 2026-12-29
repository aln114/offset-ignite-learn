import type { CellsPicture, GraphPicture, Picture } from "@/lib/sheet";
import { describePicture } from "@/lib/sheet";
import { DiagramFigure } from "./diagram";

const paint = (mark: "" | "strong" | "soft") =>
  mark === "strong" ? { fill: "var(--ink)", stroke: "var(--ink)" } : { fill: mark === "soft" ? "none" : "var(--page)", stroke: "var(--field)", strokeDasharray: mark === "soft" ? "5 4" : undefined };
const ink = (mark: string) => (mark === "strong" ? "var(--sheet)" : "var(--ink)");

function Frame({ picture, width, height, children }: { picture: Picture; width: number; height: number; children: React.ReactNode }) {
  return (
    <figure className="my-4 min-w-0">
      <div className="overflow-x-auto rounded-2xl border border-line bg-sheet py-2" tabIndex={0} role="group" aria-label={`Picture: ${picture.caption}`}>
        <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={describePicture(picture)} className="mx-auto block max-w-none" fontSize={14}>{children}</svg>
      </div>
      <figcaption className="mt-2 text-sm text-soft">{picture.caption}</figcaption>
    </figure>
  );
}

const CELL = 36;

function Cells({ picture }: { picture: CellsPicture }) {
  const labels = Math.max(...picture.rows.map((row) => row.label.length)) * 7.6 + (picture.rows.some((row) => row.label) ? 26 : 14);
  const sizes = picture.rows.map((row) => Math.max(CELL, ...row.cells.map((cell) => cell.text.length * 8.4 + 14)));
  // Rows with the same number of cells stand exactly below each other.
  const size = (index: number) => Math.max(...sizes.filter((_, other) => picture.rows[other]!.cells.length === picture.rows[index]!.cells.length));
  const tops: number[] = [];
  const bottom = picture.rows.reduce((y, row) => { tops.push(y); return y + CELL + (row.under.length ? 26 : 8); }, 14);
  const width = Math.max(...picture.rows.map((row, index) => labels + row.cells.length * size(index))) + 16;
  return (
    <Frame picture={picture} width={width} height={bottom + 6}>
      {picture.rows.map((row, index) => (
        <g key={index}>
          {row.label && <text x={12} y={tops[index]! + 23} fill="var(--soft)" fontSize={13}>{row.label}</text>}
          {row.cells.map((cell, place) => cell.hidden ? null : (
            <g key={place}>
              <rect x={labels + place * size(index)} y={tops[index]} width={size(index)} height={CELL} strokeWidth={1.5} {...paint(cell.mark)} />
              <text x={labels + (place + 0.5) * size(index)} y={tops[index]! + 23} textAnchor="middle" fill={ink(cell.mark)}>{cell.text}</text>
            </g>
          ))}
          {row.under.map((sign, place) => <text key={place} x={labels + (sign.at + 0.5) * size(index)} y={tops[index]! + CELL + 17} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink)">{sign.text}</text>)}
        </g>
      ))}
    </Frame>
  );
}

const STEP_X = 74;
const STEP_Y = 66;

function Graph({ picture }: { picture: GraphPicture }) {
  const half = (label: string) => Math.max(19, label.length * 4.4 + 8);
  const place = new Map(picture.nodes.map((node) => [node.id, { x: node.x * STEP_X + 46, y: node.y * STEP_Y + 42, w: half(node.label) }]));
  const width = Math.max(...picture.nodes.map((node) => place.get(node.id)!.x + half(node.label) + (node.beside ? node.beside.length * 7.2 + 8 : 0))) + 20;
  const height = Math.max(...picture.nodes.map((node) => place.get(node.id)!.y)) + 34;
  return (
    <Frame picture={picture} width={width} height={height}>
      {picture.edges.map((edge, index) => {
        const [a, b] = [place.get(edge.from)!, place.get(edge.to)!];
        const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const [ux, uy] = [(b.x - a.x) / length, (b.y - a.y) / length];
        // Where the line leaves a part that is wider than high.
        const edgeOf = (w: number) => 1 / Math.max(Math.abs(ux) / w, Math.abs(uy) / 19);
        const [sx, sy, ex, ey] = [a.x + ux * edgeOf(a.w), a.y + uy * edgeOf(a.w), b.x - ux * edgeOf(b.w), b.y - uy * edgeOf(b.w)];
        return (
          <g key={index}>
            <path d={`M${sx} ${sy}L${ex} ${ey}`} stroke={edge.strong ? "var(--ink)" : "var(--soft)"} strokeWidth={edge.strong ? 4 : 1.5} strokeDasharray={edge.dashed ? "5 4" : undefined} />
            {edge.arrow && <path d={`M${ex} ${ey}L${ex - 10 * ux + 5 * uy} ${ey - 10 * uy - 5 * ux}L${ex - 10 * ux - 5 * uy} ${ey - 10 * uy + 5 * ux}z`} fill={edge.strong ? "var(--ink)" : "var(--soft)"} />}
          </g>
        );
      })}
      {picture.nodes.map((node) => {
        const { x, y, w } = place.get(node.id)!;
        // A line that goes on to the right would run through the name, so it stands above then.
        const above = picture.edges.some((edge) => [[edge.from, edge.to], [edge.to, edge.from]].some(([one, two]) => one === node.id && place.get(two!)!.y === y && place.get(two!)!.x > x));
        return (
          <g key={node.id}>
            <rect x={x - w} y={y - 19} width={w * 2} height={38} rx={19} strokeWidth={1.5} {...paint(node.mark)} />
            <text x={x} y={y + 5} textAnchor="middle" fill={ink(node.mark)}>{node.label}</text>
            {node.beside && <text x={above ? x : x + w + 6} y={above ? y - 25 : y + 4} textAnchor={above ? "middle" : "start"} fontSize={12} fill="var(--soft)">{node.beside}</text>}
          </g>
        );
      })}
      {picture.edges.map((edge, index) => {
        if (!edge.label) return null;
        const [a, b] = [place.get(edge.from)!, place.get(edge.to)!];
        return <text key={index} x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)" stroke="var(--sheet)" strokeWidth={5} paintOrder="stroke">{edge.label}</text>;
      })}
    </Frame>
  );
}

/** A still picture from a cheat sheet. It follows the light and dark theme. */
export function PictureView({ picture }: { picture: Picture }) {
  if (picture.kind === "flow") return <DiagramFigure diagram={picture.diagram} />;
  return picture.kind === "cells" ? <Cells picture={picture} /> : <Graph picture={picture} />;
}
