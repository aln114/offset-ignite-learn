import { describe, expect, it } from "vitest";
import { cheatSheets } from "../data/cheat-sheets";
import { stops, stories } from "../data/flow";
import { glossary } from "../data/glossary";
import { javaFile, javaTasks } from "../data/java-practice";
import { paths } from "../data/paths";
import { projectSteps } from "../data/project";
import { projectFor, smallProjects } from "../data/projects";
import { allLessons, tracks } from "../data/tracks";
import { boardPaths, placesOf } from "./board";
import type { BoardLesson } from "./board-types";
import { pickQuestions, summarize } from "./mock";
import { findAssets, findFonts } from "./offline";
import { dayKey, emptyProgress, longestStreak, mergeProgress, parseBackup, parseProgress, answerCheck, setChecked, setNote, setRating, setRead, setTested, toBackup, type Progress } from "./progress";
import { reportHref } from "./report";
import { dueChecks, dueLessons, dueQuestions, finishDate, lessonOrder, weekPlan } from "./schedule";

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

describe("lesson reviews", () => {
  const read = setRead(emptyProgress, "a", true, day(1));
  it("brings a read lesson back after a day, a week and a month", () => {
    expect(dueLessons(read, day(1))).toEqual([]);
    expect(dueLessons(read, day(2))).toEqual(["a"]);
    const once = answerCheck(read, "a", true, day(2));
    expect(dueLessons(once, day(8))).toEqual([]);
    expect(dueLessons(once, day(9))).toEqual(["a"]);
    const twice = answerCheck(once, "a", true, day(9));
    expect(dueLessons(twice, new Date(2027, 0, 7))).toEqual([]);
    expect(dueLessons(twice, new Date(2027, 0, 8))).toEqual(["a"]);
    expect(dueLessons(answerCheck(twice, "a", true, new Date(2027, 0, 8)), new Date(2028, 0, 1))).toEqual([]);
  });
  it("starts again after a wrong answer, and counts only the first answer of a day", () => {
    const wrong = answerCheck(answerCheck(read, "a", true, day(2)), "a", false, day(9));
    expect(wrong.recalled).toEqual({ a: 0 });
    expect(answerCheck(wrong, "a", true, day(9)).recalled).toEqual({ a: 0 });
    expect(dueLessons(wrong, day(10))).toEqual(["a"]);
  });
  it("does not count an answer before the review is due", () => expect(answerCheck(read, "a", true, day(1)).recalled).toEqual({}));
  it("puts the longest overdue lesson first, and lists a missed one once", () => {
    const both = answerCheck(setRead(read, "b", true, day(3)), "a", false, day(4));
    expect(dueLessons(setChecked(both, "c", false, day(3)), day(6))).toEqual(["b", "a", "c"]);
  });
  it("forgets reviews when a lesson is marked as unread", () => expect(setRead(answerCheck(read, "a", true, day(2)), "a", false, day(3)).recalled).toEqual({}));
  it("keeps the best test result, also from a backup", () => {
    const tested = setTested(setTested(emptyProgress, "s", 90, day(1)), "s", 60, day(2));
    expect(tested.tests).toEqual({ s: 90 });
    expect(mergeProgress(setTested(emptyProgress, "s", 70, day(1)), tested).tests).toEqual({ s: 90 });
    expect(parseProgress('{"tests":{"s":101},"recalled":{"a":9,"b":2}}')).toEqual({ ...emptyProgress, recalled: { b: 2 } });
  });
  it("takes the newer review from a backup", () => {
    const newer = answerCheck(read, "a", true, day(2));
    expect(mergeProgress(read, newer).recalled).toEqual({ a: 1 });
    expect(mergeProgress(newer, read).recalled).toEqual({ a: 1 });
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
    const named = [...tracks.map((track) => track.id as string), ...ids];
    for (const path of paths) path.steps.flatMap((step) => step.items).forEach((item) => expect(named, path.id).toContain(item));
    for (const path of boardPaths) {
      const found = path.steps.flatMap((step) => step.lessons.map((item) => item.id));
      expect(new Set(found).size, path.id).toBe(found.length);
      for (const step of path.steps) expect(step.lessons.length, `${path.id}: ${step.title}`).toBeGreaterThan(0);
    }
  });
  it("holds every lesson in the first path, with an easy first round", () => {
    const steps = boardPaths[0]?.steps ?? [];
    expect(steps.flatMap((step) => step.lessons.map((item) => item.id)).sort()).toEqual([...ids].sort());
    const second = steps.findIndex((step, index) => index > 0 && step.round);
    const essentials = steps.slice(0, second).flatMap((step) => step.lessons);
    expect(essentials.length).toBeLessThan(110);
    expect(essentials.filter((item) => item.level === "advanced")).toEqual([]);
  });
  it("leads from each lesson to the next one of the path", () => {
    for (const path of boardPaths) {
      const lessons = path.steps.flatMap((step) => step.lessons);
      lessons.forEach((item, index) => expect(placesOf(item.id)[path.id]?.next?.href ?? null, item.id).toBe(lessons[index + 1]?.href ?? null));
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
  it("ends every stage of the first path with a project of its own", () => {
    const wanted = (paths[0]?.steps ?? []).map((step) => step.project);
    wanted.forEach((slug) => expect(projectFor(slug), slug).not.toBeNull());
    expect(wanted.filter((slug) => slug !== "order-system")).toEqual(smallProjects.map((project) => project.slug));
    // Both kinds are ticked in the same saved list.
    const slugs = [...smallProjects, ...projectSteps].map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
  it("closes every inline code mark in the small projects", () => {
    for (const project of smallProjects) {
      const prose = [...project.body, ...(project.solution ?? [])].filter((block) => block.type !== "code");
      for (const line of JSON.stringify([prose, project.summary, project.done], null, 1).split("\n")) expect(line.split("`").length % 2, line).toBe(1);
      expect(project.done.length, project.slug).toBeGreaterThanOrEqual(3);
    }
  });
  it("keeps summaries within search result length", () => {
    for (const item of [...stops, ...projectSteps, ...smallProjects]) expect(item.summary.length, item.title).toBeLessThanOrEqual(160);
  });
});

describe("Java exercises", () => {
  it.each(javaTasks.map((task) => [task.id, task] as const))("%s is complete", (id, task) => {
    expect(id).toMatch(/^java-[a-z-]+$/);
    expect(allLessons.some((ref) => ref.id === task.lesson), task.lesson).toBe(true);
    expect(task.checks.filter((line) => line.startsWith("check(")).length).toBeGreaterThanOrEqual(2);
    expect(task.solution).not.toBe(task.start);
    for (const line of [task.task, task.hint]) expect(line.split("`").length % 2, line).toBe(1);
    // Java reads the class name from the file name when it is compiled.
    expect(javaFile(task)).toContain(`public class ${task.file} {`);
  });
  it("has unique ids and files, from easy to hard", () => {
    expect(new Set(javaTasks.map((task) => task.id)).size).toBe(javaTasks.length);
    expect(new Set(javaTasks.map((task) => task.file)).size).toBe(javaTasks.length);
    const levels = javaTasks.map((task) => ["easy", "medium", "hard"].indexOf(task.level));
    expect(levels).toEqual([...levels].sort());
  });
});
