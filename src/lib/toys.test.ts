import { describe, expect, it } from "vitest";
import { openers } from "../data/openers";
import { allLessons } from "../data/tracks";
import { partitionFor } from "./kafka-sim";
import { awsCalls, breakServer, commit, compare, decide, deletePod, editFile, hasFile, join, newCluster, newHost, newRepo, policies, removeContainer, repairServer, speedAfter, stageFile, startContainer, writeFile, type Cluster } from "./toys";

const settle = (cluster: Cluster): Cluster => { const next = compare(cluster); return next === cluster ? cluster : settle(next); };

describe("lesson openings", () => {
  it.each(Object.entries(openers))("%s belongs to a lesson and has a possible answer", (id, opener) => {
    expect(allLessons.some((ref) => ref.id === id)).toBe(true);
    expect(opener?.options[opener.answer]).toBeTruthy();
  });
});

describe("cluster", () => {
  it("replaces lost copies on healthy servers", () => {
    const after = settle(breakServer(newCluster, 1));
    expect(after.pods).toHaveLength(3);
    expect(after.pods.every((pod) => pod.server !== 1)).toBe(true);
    expect(settle(deletePod(after, 1)).pods).toHaveLength(3);
  });
  it("waits while no server works, and goes on after a repair", () => {
    const down = settle([0, 1, 2].reduce(breakServer, newCluster));
    expect(down.pods).toHaveLength(0);
    expect(settle(repairServer(down, 2)).pods.map((pod) => pod.server)).toEqual([2, 2, 2]);
  });
  it("follows the wish in both directions", () => {
    expect(settle({ ...newCluster, wish: 6 }).pods).toHaveLength(6);
    expect(settle({ ...newCluster, wish: 1 }).pods).toHaveLength(1);
  });
});

describe("permissions", () => {
  const [download, remove, list] = awsCalls;
  const [read, all, keep] = policies;
  if (!download || !remove || !list || !read || !all || !keep) throw new Error("Missing example");
  it("says no without a rule, yes with one, and lets a deny win", () => {
    expect(decide([], download)).toBe("not mentioned");
    expect(decide([read], download)).toBe("allowed");
    expect(decide([read], remove)).toBe("not mentioned");
    expect(decide([all, keep], remove)).toBe("forbidden");
    expect(decide([all, keep], download)).toBe("allowed");
    expect(decide([all], list)).toBe("not mentioned");
  });
});

describe("joins", () => {
  const show = (rows: ReturnType<typeof join>) => rows.map((row) => `${row.name} ${row.total}`);
  it("matches what a database returns", () => {
    expect(show(join("JOIN", "none"))).toEqual(["Asha 50", "Asha 120", "Chen 80"]);
    expect(show(join("LEFT JOIN", "none"))).toEqual(["Asha 50", "Asha 120", "Ben null", "Chen 80"]);
    expect(show(join("LEFT JOIN", "where"))).toEqual(["Asha 120"]);
    expect(show(join("LEFT JOIN", "on"))).toEqual(["Asha 120", "Ben null", "Chen null"]);
  });
});

describe("git, docker, java and kafka", () => {
  it("commits only what is staged", () => {
    expect(commit(editFile(newRepo, "Price.java")).commits).toHaveLength(0);
    const repo = commit(stageFile(editFile(editFile(newRepo, "Price.java"), "Notes.txt"), "Price.java"));
    expect(repo.commits[0]?.files).toEqual(["Price.java"]);
    expect(repo.commits[0]?.id).toMatch(/^[0-9a-f]{7}$/);
    expect(repo.files.map((file) => file.edited)).toEqual([false, true]);
  });
  it("loses files with a container, but not in a volume", () => {
    const plain = removeContainer(writeFile(startContainer(newHost, false), 1), 1);
    expect(plain.lost).toBe(true);
    const next = startContainer(removeContainer(writeFile(startContainer(newHost, true), 1), 1), true);
    expect(next.containers.map((container) => hasFile(next, container))).toEqual([true]);
  });
  it("gets faster with more calls", () => expect([1, 200, 5000].map(speedAfter)).toEqual(["interpreted", "compiled", "optimised"]));
  it("moves some pizzas, but not all, when a lane is added", () => {
    const moved = [1, 2, 3, 4].map((id) => partitionFor(`pizza-${id}`, 3) !== partitionFor(`pizza-${id}`, 4));
    expect(moved).toContain(true);
    expect(moved).toContain(false);
  });
});
