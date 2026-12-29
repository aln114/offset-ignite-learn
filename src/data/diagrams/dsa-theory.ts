import type { Diagram } from ".";

export const dsaTheory: Diagram[] = [
  {
    lesson: "flows-and-matching",
    after: "Look for a free path, again and again",
    caption: "Pipes from S to T. The numbers say how much fits. At most 5 get through, because only 3 + 2 can arrive at T.",
    alt: "S to A (4); S to B (3); A to T (3); B to T (2)",
    nodes: [
      { id: "s", shape: "strong", col: 0, row: 0, label: "S" },
      { id: "a", shape: "box", col: 2, row: 0, label: "A" },
      { id: "b", shape: "box", col: 0, row: 2, label: "B" },
      { id: "t", shape: "strong", col: 2, row: 2, label: "T" },
    ],
    links: [
      { from: "s", to: "a", label: "4" },
      { from: "s", to: "b", label: "3" },
      { from: "a", to: "t", label: "3" },
      { from: "b", to: "t", label: "2" },
    ],
  },
];
