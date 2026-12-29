import { describe, expect, it } from "vitest";
import { boardPaths, firstRoundOf, placesOf, stagesAround } from "./board";
import { emptyProgress } from "./progress";
import { isBuilt, isClosed, openProject, skipped } from "./schedule";

const path = boardPaths[0]!;
const [first] = firstRoundOf(path);

describe("the stage around a lesson", () => {
  it("holds the lessons of the reader's stage", () => {
    const stage = stagesAround(first!.lessons[1]!.id)[path.id]!;
    expect(stage).toMatchObject({ title: first!.title, number: 1, href: `/paths/${path.id}/${first!.id}` });
    expect(stage.lessons.map((lesson) => lesson.id)).toEqual(first!.lessons.map((lesson) => lesson.id));
  });
  it("is missing for a lesson that the path does not have", () => expect(stagesAround("no/lesson")).toEqual({}));
  it("ends where the last lesson leads to the stage", () => expect(placesOf(first!.lessons.at(-1)!.id)[path.id]?.stage).toBeTruthy());
});

describe("a project that is out of the way", () => {
  const project = { slug: "p", steps: ["p1", "p2"] };
  const after = (steps: string[]) => { const progress = { ...emptyProgress, steps }; return [isBuilt(progress, project), isClosed(progress, project)]; };
  it("is built when every step is ticked", () => { expect(after(["p1"])).toEqual([false, false]); expect(after(["p1", "p2"])).toEqual([true, true]); });
  it("can be skipped, which does not build it", () => expect(after([skipped("p")])).toEqual([false, true]));
});

describe("the open project", () => {
  const project = { slug: "p", title: "P", href: "/p", time: "2 hours", steps: ["p"] };
  const stages = [{ title: "One", lessonIds: ["a", "b"], project }, { title: "Two", lessonIds: ["c"], project: null }];
  it("waits until every lesson of the stage is read", () => expect(openProject(stages, { ...emptyProgress, read: ["a"] })).toBeNull());
  it("stays after the stage", () => expect(openProject(stages, { ...emptyProgress, read: ["a", "b"] })).toMatchObject({ slug: "p", stage: "One" }));
  it("goes when it is built", () => expect(openProject(stages, { ...emptyProgress, read: ["a", "b"], steps: ["p"] })).toBeNull());
  it("goes when it is skipped", () => expect(openProject(stages, { ...emptyProgress, read: ["a", "b"], steps: [skipped("p")] })).toBeNull());
  it("stays while the lessons of the next stage are read", () => expect(openProject(stages, { ...emptyProgress, read: ["a", "b", "x"] })).toMatchObject({ slug: "p" }));
  it("stays when a later stage without a project is finished", () => expect(openProject(stages, { ...emptyProgress, read: ["a", "b", "c"] })).toMatchObject({ slug: "p" }));
});

it("says for every stage of the first round what the learner can do afterwards", () => {
  for (const step of firstRoundOf(path)) expect(step.can, step.title).toMatch(/^You can now .+\.$/);
});
