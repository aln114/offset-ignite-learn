import type { Diagram } from ".";

export const ciCd: Diagram[] = [
  {
    lesson: "a-pipeline-from-git",
    after: "Put the quick checks first",
    caption: "Cheap checks come first. The same package goes through all later stages.",
    alt: "Push to Build, unit tests; Build, unit tests to Package once; Package once to Test environment; Test environment to Approve; Approve to Production",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "Push" },
      { id: "b", shape: "box", col: 1, row: 0, label: "Build, unit tests" },
      { id: "c", shape: "box", col: 2, row: 0, label: "Package once" },
      { id: "d", shape: "box", col: 2, row: 1, label: "Test environment" },
      { id: "e", shape: "user", col: 1, row: 1, label: "Approve" },
      { id: "f", shape: "strong", col: 0, row: 1, label: "Production" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
      { from: "d", to: "e" },
      { from: "e", to: "f" },
    ],
  },
  {
    lesson: "build-once-and-release",
    after: "Ways to release",
    caption: "A canary release: a few users first, then all.",
    alt: "Users to Load balancer; Load balancer to Old version (95%); Load balancer to New version (5%); New version to Watch errors and time",
    nodes: [
      { id: "u", shape: "person", col: 0, row: 0, label: "Users" },
      { id: "l", shape: "box", col: 1, row: 0, label: "Load balancer" },
      { id: "a", shape: "box", col: 2, row: 0, label: "Old version" },
      { id: "b", shape: "strong", col: 2, row: 1, label: "New version" },
      { id: "m", shape: "soft", col: 3, row: 1, label: "Watch errors and time" },
    ],
    links: [
      { from: "u", to: "l" },
      { from: "l", to: "a", label: "95%" },
      { from: "l", to: "b", label: "5%" },
      { from: "b", to: "m" },
    ],
  },
];
