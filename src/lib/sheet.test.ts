import { describe, expect, it } from "vitest";
import { fullSheets } from "../data/sheets";
import { tracks } from "../data/tracks";
import { anchor } from "./anchor";
import { crosses, layoutDiagram } from "./diagram";
import { readSheet } from "./read-sheet";
import { describePicture, parseSheet } from "./sheet";

describe("reading a sheet", () => {
  it("understands every kind of line", () => {
    const sheet = parseSheet("Hello\n\n## One\n\nls -a :: all files\n~ A `word` :: meaning\n\n| A | B |\n| 1 | 2 |\n| 3 | 4 |\n\n- x\n- y\n\n> careful\n\n```bash Try it\nls -a :: b\n```\n\n::: cells | Two cells\na = 1 2* . ; L@0\n:::\n\n::: graph | One edge\na 0,0 5\nb 1,1 7* \"goal\"\na > b : 3\n:::\n");
    expect(sheet.intro).toEqual(["Hello"]);
    const [rows, table, list, note, code, cells, graph] = sheet.sections[0]!.blocks;
    expect(rows).toEqual({ type: "rows", rows: [{ left: "`ls -a`", right: "all files" }, { left: "A `word`", right: "meaning" }] });
    expect(table).toEqual({ type: "table", head: ["A", "B"], rows: [["1", "2"], ["3", "4"]] });
    expect(list).toEqual({ type: "list", ordered: false, items: ["x", "y"] });
    expect(note).toEqual({ type: "note", text: "careful" });
    expect(code).toEqual({ type: "code", language: "bash", label: "Try it", code: "ls -a :: b" });
    expect(cells?.type === "picture" && describePicture(cells.picture)).toBe("a: 1, 2, empty");
    expect(graph?.type === "picture" && describePicture(graph.picture)).toBe("5 to 7 (3)");
  });
  it("says what is wrong", () => {
    expect(() => parseSheet("## A\n```java\nx")).toThrow("never closed");
    expect(() => parseSheet("## A\n::: flow | B\nnonsense\n:::")).toThrow("nonsense");
  });
});

describe.each(fullSheets.map((sheet) => [sheet.id, sheet] as const))("the %s sheet", (id, info) => {
  const sheet = readSheet(id);
  const blocks = sheet.sections.flatMap((section) => section.blocks.map((block) => ({ block, where: section.title })));

  it("has an introduction, sections with different names, and courses that exist", () => {
    expect(sheet.intro.length).toBeGreaterThan(0);
    const names = sheet.sections.map((section) => anchor(section.title));
    expect(new Set(names).size).toBe(names.length);
    for (const section of sheet.sections) expect(section.blocks.length, section.title).toBeGreaterThan(0);
    for (const track of info.tracks) expect(tracks.some((item) => item.id === track), track).toBe(true);
  });

  it("closes every code mark and fills every table", () => {
    const check = (text: string) => expect(text.split("`").length % 2, text).toBe(1);
    sheet.intro.forEach(check);
    for (const { block } of blocks) {
      if (block.type === "rows") block.rows.forEach((row) => { check(row.left); check(row.right); });
      else if (block.type === "list") block.items.forEach(check);
      else if (block.type === "table") for (const row of block.rows) { row.forEach(check); expect(row.length, row.join()).toBe(block.head.length); }
      else if (block.type === "text" || block.type === "note" || block.type === "heading") check(block.text);
      else if (block.type === "code") expect(block.code.trim().length, block.label).toBeGreaterThan(0);
    }
  });

  it("has pictures in which everything has its place", () => {
    const problems: string[] = [];
    for (const { block } of blocks) {
      if (block.type !== "picture") continue;
      const { picture } = block;
      if (picture.kind === "cells") {
        for (const row of picture.rows) for (const sign of row.under) if (!(sign.at >= 0 && sign.at < row.cells.length)) problems.push(`${picture.caption}: ${sign.text}`);
        continue;
      }
      const ids = picture.kind === "flow" ? picture.diagram.nodes.map((node) => node.id) : picture.nodes.map((node) => node.id);
      const ends = picture.kind === "flow" ? picture.diagram.links : picture.edges;
      if (new Set(ids).size !== ids.length) problems.push(`${picture.caption}: a part twice`);
      for (const end of ends) for (const name of [end.from, end.to]) if (!ids.includes(name)) problems.push(`${picture.caption}: no part ${name}`);
      if (picture.kind === "graph") {
        picture.nodes.forEach((a, index) => picture.nodes.slice(index + 1).forEach((b) => { if (a.y === b.y && Math.abs(a.x - b.x) * 74 < Math.max(38, (a.label.length + b.label.length) * 4.4 + 16)) problems.push(`${picture.caption}: ${a.label} on ${b.label}`); }));
        continue;
      }
      const { nodes, links } = layoutDiagram(picture.diagram);
      if (new Set(nodes.map((node) => `${node.col}/${node.row}`)).size !== nodes.length) problems.push(`${picture.caption}: two parts in one place`);
      for (const node of nodes) if (node.lines.length > 3 || node.lines.some((line) => line.length > 17)) problems.push(`${picture.caption}: no room for ${node.label}`);
      links.forEach((link, index) => {
        const own = [picture.diagram.links[index]!.from, picture.diagram.links[index]!.to];
        for (const node of nodes) if (!own.includes(node.id) && crosses(link.points, node)) problems.push(`${picture.caption}: ${own.join(" to ")} crosses ${node.id}`);
        const [[x1, y1], [x2, y2]] = [link.points[0]!, link.points[1]!];
        if (link.label && y1 === y2 && link.label.length * 6 > Math.abs(x2 - x1)) problems.push(`${picture.caption}: no room for "${link.label}"`);
      });
    }
    expect(problems).toEqual([]);
  });
});
