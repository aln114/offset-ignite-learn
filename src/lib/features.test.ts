import { describe, expect, it } from "vitest";
import { cheatSheets } from "../data/cheat-sheets";
import { stops, stories } from "../data/flow";
import { glossary } from "../data/glossary";
import { paths } from "../data/paths";
import { projectSteps } from "../data/project";
import { allLessons, tracks } from "../data/tracks";
import type { BoardLesson } from "./board-types";
import { pickQuestions, summarize } from "./mock";
import { findAssets, findFonts } from "./offline";
import { dayKey, emptyProgress, longestStreak, mergeProgress, parseBackup, parseProgress, setChecked, setNote, setRating, setRead, toBackup, type Progress } from "./progress";
import { reportHref } from "./report";
import { dueChecks, dueQuestions, finishDate, lessonOrder, weekPlan } from "./schedule";

const lesson = (id: string, minutes = 10): BoardLesson => ({ id, href: `/learn/${id}`, title: id, minutes, level: "beginner" });
const wednesday = new Date(2026, 11, 23, 9);
const day = (date: number) => new Date(2026, 11, date, 9);

describe("reviews", () => {
  it("brings questions back after 2, 7 and 30 days", () => {
    let progress = setRating(emptyProgress, "a", "shaky", day(1));
    progress = setRating(progress, "b", "okay", day(1));
    progress = setRating(progress, "c", "solid", day(1));
    expect(dueQuestions(progress, day(2))).toEqual([]);
    expect(dueQuestions(progress, day(3))).toEqual(["a"]);
    expect(dueQuestions(progress, day(8))).toEqual(["a", "b"]);
    expect(dueQuestions(progress, day(31))).toEqual(["a", "b", "c"]);
  });
  it("starts the wait again when a question is rated again", () => {
    const progress = setRating(setRating(emptyProgress, "a", "shaky", day(1)), "a", "shaky", day(5));
    expect(dueQuestions(progress, day(6))).toEqual([]);
  });
  it("shows shaky questions that were rated before dates were saved", () => {
    expect(dueQuestions({ ...emptyProgress, ratings: { a: "shaky", b: "solid" } }, day(1))).toEqual(["a"]);
  });
  it("keeps a missed check until it is right on a later day", () => {
    const missed = setChecked(emptyProgress, "x", false, day(1));
    expect(setChecked(missed, "x", true, day(1)).missedOn).toEqual({ x: "2026-12-01" });
    expect(dueChecks(missed, day(2))).toEqual([]);
    expect(dueChecks(missed, day(3))).toEqual(["x"]);
    expect(setChecked(missed, "x", true, day(3)).missedOn).toEqual({});
  });
});

describe("study plan", () => {
  const order = Array.from({ length: 12 }, (_, index) => lesson(`l${index + 1}`));
  it("runs from Monday to Sunday and fills only today and later", () => {
    const week = weekPlan(order, order, emptyProgress, wednesday);
    expect(week.map((item) => item.key)).toEqual(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]);
    expect(week.map((item) => item.todo.length)).toEqual([0, 0, 2, 2, 2, 2, 2]);
  });
  it("treats Sunday as the last day of its week", () => {
    expect(weekPlan(order, order, emptyProgress, day(27))[0]?.key).toBe("2026-12-21");
  });
  it("counts what was read today towards the goal", () => {
    const today = weekPlan(order, order, setRead(emptyProgress, "l1", true, wednesday), wednesday)[2];
    expect(today?.done.map(({ id }) => id)).toEqual(["l1"]);
    expect(today?.todo.map(({ id }) => id)).toEqual(["l2"]);
  });
  it("leaves weekends free when asked to", () => {
    const week = weekPlan(order, order, { ...emptyProgress, weekends: false }, wednesday);
    expect(week.slice(5).every((item) => item.rest && item.todo.length === 0)).toBe(true);
  });
  it("still plans a lesson that is longer than the goal", () => {
    expect(weekPlan([lesson("long", 30)], [], { ...emptyProgress, goal: 10 }, wednesday)[2]?.todo).toHaveLength(1);
  });
  it("finds the finish date, skipping weekends if they are free", () => {
    const end = (progress: Progress) => { const date = finishDate(order, progress, wednesday); return date && dayKey(date); };
    expect(end(emptyProgress)).toBe("2026-12-28");
    expect(end({ ...emptyProgress, weekends: false })).toBe("2026-12-30");
    expect(finishDate([], emptyProgress, wednesday)).toBeNull();
  });
  it("follows the chosen path, and the full course when the path is unknown", () => {
    const data = { lessons: order, paths: [{ id: "p", lessonIds: ["l3", "l1"] }] };
    expect(lessonOrder(data, "p").map(({ id }) => id)).toEqual(["l3", "l1"]);
    expect(lessonOrder(data, "gone")).toHaveLength(12);
  });
  it("finds the longest streak", () => expect(longestStreak(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-20"])).toBe(3));
});

describe("backup", () => {
  const here = setNote(setRating(setRead(emptyProgress, "a", true, day(1)), "q", "shaky", day(1)), "a", "mine");
  const other = setNote(setRating(setRead(emptyProgress, "b", true, day(2)), "q", "solid", day(2)), "a", "theirs");
  it("survives a round trip", () => expect(parseBackup(toBackup(here))).toEqual(here));
  it("refuses other files", () => {
    for (const text of ["", "[]", "{}", '{"app":"offset-study-site"}', '{"app":"other","progress":{}}']) expect(parseBackup(text)).toBeNull();
  });
  it("adds without removing, and keeps the newer rating", () => {
    const merged = mergeProgress(here, other);
    expect(merged.read).toEqual(["a", "b"]);
    expect(merged.ratings.q).toBe("solid");
    expect(merged.notes.a).toBe("mine\n\ntheirs");
    expect(mergeProgress(merged, other)).toEqual(merged);
    expect(mergeProgress(other, here).ratings.q).toBe("solid");
  });
  it("replaces invalid settings with the defaults", () => {
    const parsed = parseProgress('{"goal":7,"weekends":"no","path":5,"readOn":{"a":"yesterday"},"steps":"x"}');
    expect(parsed).toEqual(emptyProgress);
  });
});

describe("mock interview", () => {
  const topics = [{ id: "a", title: "A", questionIds: ["a1", "a2", "a3"] }, { id: "b", title: "B", questionIds: ["b1"] }, { id: "c", title: "C", questionIds: ["c1", "c2"] }];
  it("spreads questions over the topics and never repeats one", () => {
    expect(new Set(pickQuestions(topics, 3).map((id) => id[0])).size).toBe(3);
    expect(new Set(pickQuestions(topics, 50)).size).toBe(6);
  });
  it("lists the weakest topic first", () => {
    const result = summarize(topics, { a1: "solid", b1: "shaky", c1: "okay" });
    expect(result.map(({ topicId, weak }) => [topicId, weak])).toEqual([["b", true], ["c", false], ["a", false]]);
  });
});

describe("report link", () => {
  it("is hidden without a usable address", () => {
    for (const target of ["", "nobody", "javascript:alert(1)", "http://example.com", "a@b.co?bcc=x@y.co"]) expect(reportHref(target, "T", "U")).toBeNull();
  });
  it("supports email and forms", () => {
    expect(reportHref("help@example.com", "A & B", "https://x.test/a")).toContain("mailto:help@example.com?subject=Mistake%20in%3A%20A%20%26%20B");
    expect(reportHref("https://example.com/form", "T", "U")).toBe("https://example.com/form");
  });
});

describe("offline copy", () => {
  it("finds the files a page needs", () => {
    expect(findAssets('<script src="/_next/static/chunks/a-1.js"></script>"/_next/static/chunks/b.css" /_next/static/chunks/a-1.js')).toEqual(["/_next/static/chunks/a-1.js", "/_next/static/chunks/b.css"]);
    expect(findFonts("src:url(../media/x.woff2)", "/_next/static/chunks/b.css")).toEqual(["/_next/static/media/x.woff2"]);
  });
});

describe("linked content", () => {
  const ids = new Set(allLessons.map((ref) => ref.id));
  const isLesson = (id: string) => expect(ids.has(id), id).toBe(true);
  it("has paths that point to real lessons, each at most once", () => {
    for (const path of paths) {
      const found = path.steps.flatMap((step) => step.items.flatMap((item) => (tracks.some((track) => track.id === item) ? allLessons.filter((ref) => ref.track.id === item).map((ref) => ref.id) : [item])));
      found.forEach(isLesson);
      expect(new Set(found).size, path.id).toBe(found.length);
    }
  });
  it("links glossary, request flow and project to real lessons", () => {
    glossary.forEach((entry) => isLesson(entry.lesson));
    stops.forEach((stop) => isLesson(stop.lesson));
    projectSteps.forEach((step) => step.lessons.forEach(isLesson));
  });
  it("uses known stops in every story, in the order of the system", () => {
    const order = stops.map((stop) => stop.id);
    for (const story of stories) {
      const positions = story.hops.map((hop) => order.indexOf(hop.stop));
      expect(positions.every((position) => position >= 0), story.id).toBe(true);
      expect(positions, story.id).toEqual([...positions].sort((a, b) => a - b));
    }
  });
  it("has unique glossary terms and a full cheat sheet for every track", () => {
    expect(new Set(glossary.map((entry) => entry.term.toLowerCase())).size).toBe(glossary.length);
    for (const track of tracks) expect(cheatSheets[track.id].sections.length, track.id).toBeGreaterThanOrEqual(3);
  });
  it("closes every inline code mark in the new content", () => {
    const strings = JSON.stringify([glossary, cheatSheets, stories, [...stops, ...projectSteps].map((item) => [item.summary, item.body.filter((block) => block.type !== "code")]), projectSteps.map((step) => step.done)], null, 1).split("\n");
    for (const line of strings) expect(line.split("`").length % 2, line).toBe(1);
  });
  it("keeps summaries within search result length", () => {
    for (const item of [...stops, ...projectSteps]) expect(item.summary.length, item.title).toBeLessThanOrEqual(160);
  });
});
