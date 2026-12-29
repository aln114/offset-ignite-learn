import { describe, expect, it } from "vitest";
import { diagrams } from "../data/diagrams";
import { tracks } from "../data/tracks";
import { crosses, layoutDiagram, wrapLabel } from "./diagram";

const all = Object.entries(diagrams).flatMap(([track, list]) => list.map((diagram) => ({ name: `${track}/${diagram.lesson}: ${diagram.caption}`, track, diagram })));

describe("diagrams", () => {
  it("wraps labels at spaces", () => expect(wrapLabel("Check the whole order", 12)).toEqual(["Check the", "whole order"]));

  it("stand in a real section of a real lesson, each once", () => {
    for (const { name, track, diagram } of all) {
      const lesson = tracks.find((item) => item.id === track)?.lessons.find((item) => item.slug === diagram.lesson);
      expect(lesson, name).toBeDefined();
      if (diagram.after !== null) expect(lesson!.body.some((block) => block.type === "heading" && block.text === diagram.after), `${name} after ${diagram.after}`).toBe(true);
    }
    expect(new Set(all.map(({ name }) => name)).size).toBe(all.length);
  });

  it("have one part in each place, with room for its name", () => {
    for (const { name, diagram } of all) {
      const places = diagram.nodes.filter((node) => !node.edge).map((node) => `${node.col}/${node.row}`);
      expect(new Set(places).size, name).toBe(places.length);
      expect(new Set(diagram.nodes.map((node) => node.id)).size, name).toBe(diagram.nodes.length);
      for (const node of layoutDiagram(diagram).nodes) {
        expect(node.lines.length, `${name}: ${node.label}`).toBeLessThanOrEqual(node.outside ? 2 : 3);
        for (const line of node.lines) expect(line.length, `${name}: ${line}`).toBeLessThanOrEqual(17);
      }
    }
  });

  it("have arrows that join two parts and cross no third one", () => {
    const problems: string[] = [];
    for (const { name, diagram } of all) {
      const { nodes, links } = layoutDiagram(diagram);
      diagram.links.forEach((link, index) => {
        const ends = [link.from, link.to];
        const missing = ends.filter((id) => !nodes.some((node) => node.id === id));
        if (missing.length > 0) return problems.push(`${name}: no part ${missing}`);
        const { points } = links[index]!;
        const [[x1, y1], [x2, y2]] = [points[0]!, points[1]!];
        for (const node of nodes) {
          if (ends.includes(node.id) || nodes.some((item) => item.edge === node.id && ends.includes(item.id))) continue;
          if (crosses(points, node)) problems.push(`${name}: ${ends.join(" to ")} crosses ${node.id}`);
        }
        if (link.label && y1 === y2 && link.label.length * 6 > Math.abs(x2 - x1)) problems.push(`${name}: no room for "${link.label}"`);
      });
    }
    expect(problems).toEqual([]);
  });
});
