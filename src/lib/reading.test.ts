import { describe, expect, it } from "vitest";
import { glossary } from "../data/glossary";
import { exerciseLessonIds, exercisesFor } from "../data/exercises";
import { allLessons } from "../data/tracks";
import { guessLanguage, highlight } from "./highlight";
import { findTerms } from "./terms";

describe("code colours", () => {
  it("never changes the code of a lesson", () => {
    for (const { id, lesson } of allLessons)
      for (const block of lesson.body)
        if (block.type === "code") expect(highlight(block.code).map((token) => token.text).join(""), `${id}: ${block.label}`).toBe(block.code);
  });
  it("tells languages apart and leaves other text plain", () => {
    expect(guessLanguage("select name\nfrom people")).toBe("sql");
    expect(guessLanguage("int a = f(1);")).toBe("java");
    expect(guessLanguage("git status -s")).toBe("shell");
    expect(guessLanguage("two boxes and an arrow")).toBeNull();
  });
  it("does not take an address for a comment", () => {
    const tokens = highlight('call("https://example.com"); // done');
    expect(tokens.filter(({ kind }) => kind === "comment").map(({ text }) => text)).toEqual(["// done"]);
  });
});

describe("words to tap", () => {
  const terms = [
    { term: "Cache", meaning: "A quick copy.", lesson: "a/one" },
    { term: "TLS", meaning: "Encryption on the way.", lesson: "a/one" },
    { term: "Topic", meaning: "A stream.", lesson: "kafka/one" },
  ];
  const find = (text: string, id = "b/two") => [...findTerms([{ type: "text", text }], terms, id).values()].flat().map(({ words, at }) => [words, at]);
  it("finds the first mention, also as a plural", () => expect(find("Two caches and a cache")).toEqual([["caches", 4]]));
  it("skips code and parts of words", () => expect(find("`cache` and cached and tls")).toEqual([]));
  it("skips words that the lesson explains itself", () => expect(find("A cache", "a/one")).toEqual([]));
  it("explains everyday words only in their own track", () => {
    expect(find("A topic")).toEqual([]);
    expect(find("A topic", "kafka/two")).toEqual([["topic", 2]]);
  });
  it("leaves the verb set alone outside maths", () => {
    const set = glossary.filter(({ term }) => term === "Set");
    expect(set.length).toBeGreaterThan(0);
    const found = (id: string) => [...findTerms([{ type: "text", text: "This sets the total" }], set, id).values()].flat();
    expect(found("start/values-and-variables")).toEqual([]);
  });
  it("marks each word once in a lesson", () => {
    for (const { id, lesson } of allLessons) {
      const words = [...findTerms(lesson.body, glossary, id).values()].flat().map(({ term }) => term.term);
      expect(new Set(words).size, id).toBe(words.length);
    }
  });
});

describe("exercises", () => {
  it("belong to real lessons", () => {
    const ids = new Set(allLessons.map(({ id }) => id));
    expect(exerciseLessonIds.filter((id) => !ids.has(id))).toEqual([]);
  });
  it("exist for every lesson, with an answer and closed code marks", () => {
    for (const { id, track, lesson } of allLessons) {
      const exercises = exercisesFor(track.id, lesson.slug);
      expect(exercises.length, id).toBeGreaterThan(0);
      for (const { task, answer } of exercises)
        for (const text of [task, answer]) {
          expect(text.trim(), id).not.toBe("");
          expect(text.split("`").length % 2, `${id}: ${text}`).toBe(1);
        }
    }
  });
});
