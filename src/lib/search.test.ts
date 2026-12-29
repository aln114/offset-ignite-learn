import { describe, expect, it } from "vitest";
import { searchItems, suggestQuery, type SearchItem } from "./search";

const item = (title: string, kind: SearchItem["kind"], detail = "", first?: true): SearchItem => ({ title, kind, detail, href: `/${title}`, first });
const titles = (items: SearchItem[], query: string) => searchItems(items, query).map((found) => found.title);

describe("search", () => {
  it("shows lessons of the first round before other lessons", () =>
    expect(titles([item("Advanced loops", "Lesson"), item("Loops", "Lesson", "", true)], "loops")[0]).toBe("Loops"));

  it("still puts a title before a mere mention, even when the mention is in the first round", () =>
    expect(titles([item("Values", "Lesson", "also loops", true), item("Advanced loops", "Lesson")], "loops")[0]).toBe("Advanced loops"));

  it("answers a question with the word from the glossary", () =>
    expect(titles([item("What is an API gateway?", "Question"), item("Design an API", "Lesson", "", true), item("API", "Word", "A set of rules")], "What is an API?")[0]).toBe("API"));

  it("finds something for a question without a glossary word", () =>
    expect(titles([item("Loops", "Lesson")], "what are loops?")).toEqual(["Loops"]));

  it("keeps a search for the question words themselves", () =>
    expect(titles([item("What is", "Page")], "what is")).toEqual(["What is"]));

  it.each([["databse", "database"], ["databaes", "database"], ["datebase", "database"], ["databasee", "database"], ["what is a databse", "database"]])("suggests a word for %s", (typed, meant) =>
    expect(suggestQuery([item("Your first database", "Lesson")], typed)).toBe(meant));

  it("suggests nothing for a word that exists or for a very different one", () => {
    const items = [item("Your first database", "Lesson")];
    expect(suggestQuery(items, "database")).toBeNull();
    expect(suggestQuery(items, "dinosaur")).toBeNull();
    expect(suggestQuery(items, "yo")).toBeNull();
  });

  it("prefers the more common of two close words", () =>
    expect(suggestQuery([item("Coke", "Page"), item("Code", "Lesson"), item("More code", "Lesson")], "cose")).toBe("code"));
});
