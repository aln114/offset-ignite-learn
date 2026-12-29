import type { Diagram } from ".";

export const systemDesign: Diagram[] = [
  {
    lesson: "the-whole-picture",
    after: "One order, from start to end",
    caption: "The parts of a large website together.",
    alt: "User to Load balancer; User to CDN: files; Load balancer to Servers; Servers to Cache; Servers to Database; Servers to Queue; Queue to Workers",
    nodes: [
      { id: "u", shape: "person", col: 0, row: 0, label: "User" },
      { id: "c", shape: "soft", col: 0, row: 1, label: "CDN: files" },
      { id: "l", shape: "box", col: 1, row: 0, label: "Load balancer" },
      { id: "a", shape: "strong", col: 2, row: 0, label: "Servers" },
      { id: "k", shape: "box", col: 3, row: 0, label: "Cache" },
      { id: "d", shape: "db", col: 3, row: 1, label: "Database" },
      { id: "q", shape: "box", col: 2, row: 1, label: "Queue" },
      { id: "w", shape: "service", col: 1, row: 1, label: "Workers" },
    ],
    links: [
      { from: "u", to: "l" },
      { from: "u", to: "c", dashed: true },
      { from: "l", to: "a" },
      { from: "a", to: "k" },
      { from: "a", to: "d" },
      { from: "a", to: "q" },
      { from: "q", to: "w" },
    ],
  },
];
