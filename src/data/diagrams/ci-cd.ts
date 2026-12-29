import type { Diagram } from ".";

export const ciCd: Diagram[] = [
  {
    lesson: "your-service-on-the-internet",
    after: "A server that stays",
    caption: "One push, and a few minutes later everybody sees the new version.",
    alt: "You push to GitHub; GitHub to Platform builds the image; Platform builds the image to Your service runs; A phone, anywhere to Your service runs",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "You push" },
      { id: "b", shape: "box", col: 1, row: 0, label: "GitHub" },
      { id: "c", shape: "box", col: 2, row: 0, label: "Platform builds the image" },
      { id: "d", shape: "strong", col: 2, row: 1, label: "Your service runs" },
      { id: "e", shape: "box", col: 1, row: 1, label: "A phone, anywhere" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
      { from: "e", to: "d" },
    ],
  },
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
