import type { Diagram, DiagramNode } from "../data/diagrams";

/** Cells in a row, such as an array, a table of partial results or a queue. */
export interface CellsPicture { kind: "cells"; caption: string; rows: { label: string; cells: { text: string; mark: "" | "strong" | "soft"; hidden?: boolean }[]; under: { at: number; text: string }[] }[] }
/** Round parts joined by straight lines, such as a tree or a graph. Places are on a grid. */
export interface GraphPicture { kind: "graph"; caption: string; nodes: { id: string; x: number; y: number; label: string; mark: "" | "strong" | "soft"; beside?: string }[]; edges: { from: string; to: string; arrow: boolean; strong: boolean; dashed: boolean; label?: string }[] }
export type Picture = { kind: "flow"; caption: string; diagram: Diagram } | CellsPicture | GraphPicture;

export type SheetBlock =
  | { type: "heading" | "text" | "note"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "rows"; rows: { left: string; right: string }[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "code"; language: string; label: string; code: string }
  | { type: "picture"; picture: Picture };
export interface SheetSection { title: string; blocks: SheetBlock[] }
export interface ParsedSheet { intro: string[]; sections: SheetSection[] }

const shapes = ["box", "strong", "soft", "db", "person", "start", "end", "xor"] as const;
const marked = (word: string): { text: string; mark: "" | "strong" | "soft" } =>
  word.length > 1 && word.endsWith("*") ? { text: word.slice(0, -1), mark: "strong" } : word.length > 1 && word.endsWith("~") ? { text: word.slice(0, -1), mark: "soft" } : { text: word, mark: "" };
/** `_` stands for a space, and `.` alone for an empty cell. A `/` alone is a place without a cell. */
const plain = (word: string) => (word === "." ? "" : word.replaceAll("_", " "));

function flow(lines: string[], caption: string): Picture {
  const nodes: DiagramNode[] = [];
  const links: Diagram["links"] = [];
  for (const line of lines) {
    const link = /^(\S+) (>|\.\.>) (\S+)(?: : (.+))?$/.exec(line);
    const node = /^(\S+) (\d+),(\d+) (\S+) (.+)$/.exec(line);
    if (link) links.push({ from: link[1]!, to: link[3]!, ...(link[4] && { label: link[4] }), ...(link[2] === "..>" && { dashed: true }) });
    else if (node && (shapes as readonly string[]).includes(node[4]!)) nodes.push({ id: node[1]!, col: Number(node[2]), row: Number(node[3]), shape: node[4] as DiagramNode["shape"], label: node[5]! });
    else throw new Error(`Cannot read "${line}" in the picture "${caption}"`);
  }
  const name = (id: string) => nodes.find((node) => node.id === id)?.label ?? id;
  const row = (id: string) => nodes.find((node) => node.id === id)?.row;
  const cell = Math.max(150, ...links.map((link) => (link.label && row(link.from) === row(link.to) ? 124 + link.label.length * 6.6 : 0)));
  const alt = links.length ? links.map((link) => `${name(link.from)} to ${name(link.to)}${link.label ? ` (${link.label})` : ""}`).join("; ") : nodes.map((node) => node.label).join("; ");
  return { kind: "flow", caption, diagram: { lesson: "", after: null, caption, alt, cell, nodes, links } };
}

function cells(lines: string[], caption: string): Picture {
  return {
    kind: "cells", caption,
    rows: lines.map((line) => {
      const match = /^([^=]*?) ?= (.+?)(?: ; (.+))?$/.exec(line);
      if (!match) throw new Error(`Cannot read "${line}" in the picture "${caption}"`);
      return {
        label: match[1]!,
        cells: match[2]!.split(" ").map((word) => (word === "/" ? { text: "", mark: "" as const, hidden: true } : { ...marked(word), text: plain(marked(word).text) })),
        under: (match[3]?.split(" ") ?? []).map((word) => ({ at: Number(word.split("@")[1]), text: plain(word.split("@")[0]!) })),
      };
    }),
  };
}

function graph(lines: string[], caption: string): Picture {
  const nodes: GraphPicture["nodes"] = [];
  const edges: GraphPicture["edges"] = [];
  for (const line of lines) {
    const node = /^(\S+) ([\d.]+),([\d.]+) (\S+)(?: "(.+)")?$/.exec(line);
    const edge = /^(\S+) (-|>|=|=>|\.\.) (\S+)(?: : (.+))?$/.exec(line);
    if (node) nodes.push({ id: node[1]!, x: Number(node[2]), y: Number(node[3]), label: plain(marked(node[4]!).text), mark: marked(node[4]!).mark, ...(node[5] && { beside: node[5] }) });
    else if (edge) edges.push({ from: edge[1]!, to: edge[3]!, arrow: edge[2]!.includes(">"), strong: edge[2]!.includes("="), dashed: edge[2] === "..", ...(edge[4] && { label: edge[4] }) });
    else throw new Error(`Cannot read "${line}" in the picture "${caption}"`);
  }
  return { kind: "graph", caption, nodes, edges };
}

const pictures = { flow, cells, graph };

/** Words for people who cannot see the picture. */
export function describePicture(picture: Picture): string {
  if (picture.kind === "flow") return picture.diagram.alt;
  if (picture.kind === "cells") return picture.rows.map((row) => `${row.label ? `${row.label}: ` : ""}${row.cells.filter((cell) => !cell.hidden).map((cell) => cell.text || "empty").join(", ")}`).join(". ");
  const name = (id: string) => picture.nodes.find((node) => node.id === id)?.label ?? id;
  return picture.edges.map((edge) => `${name(edge.from)} ${edge.arrow ? "to" : "and"} ${name(edge.to)}${edge.label ? ` (${edge.label})` : ""}`).join("; ") || picture.nodes.map((node) => node.label).join(", ");
}

/**
 * Reads a file from `src/content/sheets`. The format is small on purpose:
 * `## Section`, `### Smaller heading`, `left :: right` for a line of the sheet, `- item`, `1. item`,
 * `| a | b |` for a table, `> note`, code between ``` marks and pictures between `:::` marks.
 */
export function parseSheet(source: string): ParsedSheet {
  const lines = source.replaceAll("\r", "").split("\n");
  const sheet: ParsedSheet = { intro: [], sections: [] };
  let open: string[] | null = null;
  const blocks = () => sheet.sections.at(-1)?.blocks;
  const add = (block: SheetBlock) => {
    const list = blocks();
    if (!list) throw new Error(`"${JSON.stringify(block).slice(0, 80)}" stands before the first section`);
    list.push(block);
  };
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]!;
    if (line.startsWith("```") || line.startsWith(":::")) {
      const fence = line.slice(0, 3);
      open = null;
      const inside: string[] = [];
      for (index += 1; index < lines.length && lines[index] !== fence; index += 1) inside.push(lines[index]!);
      if (index === lines.length) throw new Error(`"${line}" is never closed`);
      const info = line.slice(3).trim();
      if (fence === "```") add({ type: "code", language: info.split(" ")[0]!, label: info.split(" ").slice(1).join(" ") || info, code: inside.join("\n") });
      else {
        const [kind, caption] = info.split(" | ");
        const read = pictures[kind as keyof typeof pictures];
        if (!read || !caption) throw new Error(`Cannot read the picture "${info}"`);
        add({ type: "picture", picture: read(inside.filter(Boolean), caption) });
      }
    } else if (line.trim() === "") open = null;
    else if (line.startsWith("## ")) { sheet.sections.push({ title: line.slice(3), blocks: [] }); open = null; }
    else if (line.startsWith("### ")) { add({ type: "heading", text: line.slice(4) }); open = null; }
    else if (line.startsWith("> ")) add({ type: "note", text: line.slice(2) });
    else if (line.startsWith("| ")) {
      const row = line.slice(1).replace(/\|\s*$/, "").split(/ \|(?= )/).map((cell) => cell.trim());
      const last = blocks()?.at(-1);
      if (last?.type === "table" && open === last.rows[0]) last.rows.push(row);
      else if (last?.type === "table" && open === last.head) { last.rows.push(row); open = row; }
      else { add({ type: "table", head: row, rows: [] }); open = row; }
    } else if (line.includes(" :: ")) {
      const at = line.indexOf(" :: ");
      const [left, right] = [line.slice(0, at), line.slice(at + 4)];
      const row = { left: left.startsWith("~ ") ? left.slice(2) : left.includes("`") ? left : `\`${left}\``, right };
      const last = blocks()?.at(-1);
      if (last?.type === "rows") last.rows.push(row);
      else add({ type: "rows", rows: [row] });
      open = null;
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = !line.startsWith("- ");
      const item = line.replace(/^(- |\d+\. )/, "");
      const last = blocks()?.at(-1);
      if (last?.type === "list" && last.ordered === ordered) last.items.push(item);
      else add({ type: "list", ordered, items: [item] });
    } else if (sheet.sections.length === 0) sheet.intro.push(line);
    else add({ type: "text", text: line });
  }
  return sheet;
}
