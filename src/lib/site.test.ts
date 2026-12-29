import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { courseFamilies } from "../data/courses";
import { sectionOf, sections } from "../data/menu";
import { ranWith, ranWithLabel } from "../data/ran-with";
import { trackGroups } from "../data/tracks";
import { boardPaths, firstRoundOf, scheduleData } from "./board";
import { emptyProgress, hasStarted, setNote, setRead } from "./progress";
import { fromLink, toLink } from "./transfer";

describe("courses", () => {
  it("puts every track on one card of its own group", () => {
    expect(Object.keys(courseFamilies)).toEqual(trackGroups.map((group) => group.id));
    for (const group of trackGroups) {
      const onCards = courseFamilies[group.id]!.flatMap((family) => family.levels.map((level) => level.track));
      expect([...onCards].sort(), group.id).toEqual(group.tracks.map((track) => track.id).sort());
    }
  });
  it("gives every track a colour", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    for (const track of trackGroups.flatMap((group) => group.tracks)) expect(css, track.id).toContain(`[data-track="${track.id}"]`);
  });
  it("names the tools only for courses with code", () => {
    const known = trackGroups.flatMap((group) => group.tracks);
    for (const id of Object.keys(ranWith)) {
      expect(known.find((track) => track.id === id)?.lessons.some((lesson) => lesson.body.some((block) => block.type === "code")), id).toBe(true);
    }
    expect(ranWithLabel("java-good-habits")).toBe("Code run with Java 21");
    expect(ranWithLabel("linux")).toBeNull();
  });
});

describe("menu", () => {
  it("has five parts, and knows where a page belongs", () => {
    expect(sections).toHaveLength(5);
    const part = (path: string) => sectionOf(path)?.label;
    expect([part("/"), part("/plan"), part("/learn/java/x"), part("/paths/backend"), part("/projects/book-list"), part("/project/one"), part("/interview/mock"), part("/notes"), part("/about")])
      .toEqual(["Today", "Today", "Learn", "Learn", "Practise", "Practise", "Interview", "Reference", undefined]);
  });
});

describe("first round", () => {
  it("ends where the second round begins", () => {
    const [road] = boardPaths;
    expect(firstRoundOf(road!)).toHaveLength(10);
    expect(road!.steps[10]?.round).toBeDefined();
    expect(scheduleData.paths[0]?.stages.flatMap((stage) => stage.lessonIds)).toEqual(scheduleData.paths[0]?.lessonIds.slice(0, 87));
  });
  it("sends only returning learners to their own home page", () => {
    expect(hasStarted(emptyProgress)).toBe(false);
    expect(hasStarted({ ...emptyProgress, read: ["start/a"] })).toBe(true);
    expect(hasStarted({ ...emptyProgress, path: "backend" })).toBe(true);
  });
});

describe("progress in a link", () => {
  const page = "https://example.org/your-data";
  const hashOf = (link: string | null) => new URL(link!).hash;
  it("arrives as it left", async () => {
    const progress = setNote(setRead(emptyProgress, "start/a", true, new Date(2026, 11, 1)), "start/a", "Größe → 5 + 5/2");
    expect(await fromLink(hashOf(await toLink(progress, page)))).toEqual(progress);
  });
  it("holds every lesson of the first round in a short link", async () => {
    const progress = scheduleData.lessons.slice(0, 87).reduce((all, lesson) => setRead(all, lesson.id, true, new Date(2026, 11, 1)), emptyProgress);
    expect((await toLink(progress, page))!.length).toBeLessThan(6_000);
  });
  it("refuses damaged links, other data and very long notes", async () => {
    const good = hashOf(await toLink(emptyProgress, page));
    for (const hash of ["", "#move", "#progress=", "#progress=%%%", good.slice(0, -8)]) expect(await fromLink(hash), hash).toBeNull();
    const noise = Array.from({ length: 90_000 }, (_, index) => String.fromCharCode(33 + ((index * index * 7919) % 90 + index * 31) % 90)).join("");
    expect((await toLink({ ...emptyProgress, notes: { a: noise } }, page)) ?? "").not.toMatch(/.{60001}/);
  });
});
