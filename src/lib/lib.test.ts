import { describe, expect, it } from "vitest";
import { allLessons, planWeeks, tracks } from "../data/tracks";
import { animations } from "../data/animations";
import { anchor } from "./anchor";
import { call, endPause, newBreaker } from "./breaker";
import { assign, murmur2, partitionFor } from "./kafka-sim";
import { fixedShuffle } from "./shuffle";
import { emptyProgress, parseProgress, setNote, setRating, setRead, streak } from "./progress";

const bytes = (value: string) => new TextEncoder().encode(value);

describe("kafka simulation", () => {
  it.each([
    // Expected values from Apache Kafka's own UtilsTest.
    ["21", -973932308],
    ["foobar", -790332482],
    ["a-little-bit-long-string", -985981536],
    ["a-little-bit-longer-string", -1486304829],
    ["lkjh234lh9fiuh90y23oiuhsafujhadof229phr9h19h89h8", -58897971],
  ])("hashes %s like Kafka", (key, hash) => expect(murmur2(bytes(key))).toBe(hash));

  it("keeps partitions in range, including non-ASCII keys", () => {
    for (const key of ["a", "naïve", "注文-1", "x".repeat(40)]) {
      const partition = partitionFor(key, 6);
      expect(partition).toBeGreaterThanOrEqual(0);
      expect(partition).toBeLessThan(6);
    }
  });

  it("gives each partition to one consumer and leaves extras idle", () => {
    expect(assign(5, 2)).toEqual([[0, 1, 2], [3, 4]]);
    expect(assign(2, 4)).toEqual([[0], [1], [], []]);
  });
});

describe("circuit breaker", () => {
  const run = (results: boolean[]) => results.reduce(call, newBreaker);
  it("opens after three failures in five calls and then refuses", () => {
    const open = run([true, false, false, false]);
    expect(open.state).toBe("open");
    expect(call(open, true).history.at(-1)).toBe("refused");
  });
  it("forgets failures that leave the window", () => {
    expect(run([false, false, true, true, true, false]).state).toBe("closed");
  });
  it("closes after good trial calls and reopens after a bad one", () => {
    const half = endPause(run([false, false, false]));
    expect(call(call(half, true), true).state).toBe("closed");
    expect(call(call(half, true), false).state).toBe("open");
  });
});

describe("progress", () => {
  const today = new Date(2026, 2, 1);
  it("survives damaged saved data", () => {
    for (const raw of [null, "", "{", "[]", "null", '{"read":5,"notes":[],"ratings":{"a":"great"}}']) {
      expect(parseProgress(raw)).toEqual(emptyProgress);
    }
  });
  it("round-trips valid data", () => {
    const saved = setNote(setRating(setRead(emptyProgress, "a", true, today), "q", "solid", today), "a", "hi");
    expect(parseProgress(JSON.stringify(saved))).toEqual(saved);
    expect(saved.days).toEqual(["2026-03-01"]);
    expect(setNote(saved, "a", "  ").notes).toEqual({});
    expect(setRead(saved, "a", false, today).read).toEqual([]);
  });
  it("counts streaks across a month end and allows a quiet today", () => {
    expect(streak(["2026-02-27", "2026-02-28", "2026-03-01"], today)).toBe(3);
    expect(streak(["2026-02-27", "2026-02-28"], today)).toBe(2);
    expect(streak(["2026-02-27"], today)).toBe(0);
  });
});

describe("content", () => {
  it("has unique ids and valid answers", () => {
    const ids = [...allLessons.map((ref) => ref.id), ...tracks.flatMap((t) => t.questions.map((q) => q.id))];
    expect(new Set(ids).size).toBe(ids.length);
    for (const { lesson } of allLessons) expect(lesson.check.options[lesson.check.answer]).toBeDefined();
  });
  it("plans every track exactly once, in parts of a sensible length", () => {
    expect(planWeeks.flat().map((track) => track.id).sort()).toEqual(tracks.map((track) => track.id).sort());
    for (const week of planWeeks) {
      const minutes = week.flatMap((track) => track.lessons).reduce((total, lesson) => total + lesson.minutes, 0);
      expect(minutes, week.map((track) => track.id).join()).toBeLessThanOrEqual(150);
    }
  });
  it("closes every inline code mark", () => {
    const strings = JSON.stringify(tracks.map((t) => [t.questions, t.lessons.map((l) => [l.check, l.body.filter((b) => b.type !== "code")])]), null, 1).split("\n");
    for (const line of strings) expect(line.split("`").length % 2, line).toBe(1);
  });
  it("gives every heading on a page its own link target", () => {
    for (const { lesson } of allLessons) {
      const ids = lesson.body.flatMap((block) => (block.type === "heading" ? [anchor(block.text)] : []));
      expect(new Set([...ids, "practice", "check-yourself", "your-notes"]).size, lesson.slug).toBe(ids.length + 3);
    }
  });
  it("keeps meta descriptions within search result length", () => {
    for (const { lesson } of allLessons) expect(lesson.summary.length, lesson.slug).toBeLessThanOrEqual(160);
  });
});

describe("quick check order", () => {
  it("keeps every answer, is stable, and spreads the right one over all places", () => {
    const places = [0, 0, 0, 0];
    for (const { id, lesson } of allLessons) {
      const order = fixedShuffle(lesson.check.options.length, id);
      expect([...order].sort()).toEqual(order.map((_, index) => index));
      expect(fixedShuffle(lesson.check.options.length, id)).toEqual(order);
      const place = order.indexOf(lesson.check.answer);
      places[place] = (places[place] ?? 0) + 1;
    }
    for (const count of places) expect(count, places.join()).toBeGreaterThan(allLessons.length * 0.15);
  });
});

describe("animations", () => {
  it("uses each one in exactly one lesson", () => {
    const used = allLessons.flatMap(({ lesson }) => lesson.body.flatMap((block) => (block.type === "animation" ? [block.id] : [])));
    expect(used.sort()).toEqual(Object.keys(animations).sort());
  });
  it("ends with the right result", () => {
    const last = (id: "insertion-sort" | "merge-sort") => animations[id].kind === "rows" ? animations[id].frames.at(-1)?.rows[0]?.items.map((item) => item.value).join("") : "";
    expect(last("insertion-sort")).toBe("12345");
    expect(last("merge-sort")).toBe("12345678");
    const say = (id: keyof typeof animations) => animations[id].frames.at(-1)?.say;
    expect(say("sliding-window")).toContain("has 5 trees");
    expect(say("best-stretch")).toContain("sum 5");
    expect(say("tree-walk")).toContain("1, 3, 6, 8, 10, 14");
    expect(say("islands")).toContain("3 islands");
  });
  it("only names nodes that exist, and never shows one item twice", () => {
    for (const [id, animation] of Object.entries(animations)) {
      for (const frame of animation.frames) {
        expect(frame.say.length, id).toBeGreaterThan(10);
        if ("rows" in frame) { const ids = frame.rows.flatMap((row) => row.items.map((item) => item.id)); expect(new Set(ids).size, id).toBe(ids.length); }
        if (animation.kind === "graph" && "nodes" in frame) {
          const known = animation.nodes.map((node) => node.id);
          for (const name of [...Object.keys(frame.nodes), ...(frame.at ? [frame.at] : []), ...(frame.edges ?? animation.edges).flatMap(([a, b]) => [a, b])]) expect(known, id).toContain(name);
        }
      }
    }
  });
});

describe("practice problems", () => {
  it("gives a problem the same name and level everywhere", () => {
    const seen = new Map<string, string>();
    for (const { lesson } of allLessons) {
      expect(new Set(lesson.practice?.map((problem) => problem.slug)).size).toBe(lesson.practice?.length ?? 0);
      for (const { slug, name, level } of lesson.practice ?? []) {
        expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        expect(seen.get(slug) ?? `${name}, ${level}`, slug).toBe(`${name}, ${level}`);
        seen.set(slug, `${name}, ${level}`);
      }
    }
  });
});
