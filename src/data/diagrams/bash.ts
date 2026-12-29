import type { Diagram } from ".";

export const bash: Diagram[] = [
  {
    lesson: "pipes-expansion-and-quoting",
    after: "Three channels",
    caption: "A pipe joins the output of one program with the input of the next. Errors go their own way.",
    alt: "cat log.txt to grep ERROR; grep ERROR to sort; sort to Screen or file; grep ERROR to Errors (channel 2)",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "cat log.txt" },
      { id: "b", shape: "box", col: 1, row: 0, label: "grep ERROR" },
      { id: "c", shape: "box", col: 2, row: 0, label: "sort" },
      { id: "d", shape: "strong", col: 3, row: 0, label: "Screen or file" },
      { id: "e", shape: "soft", col: 2, row: 1, label: "Errors (channel 2)" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
      { from: "b", to: "e", dashed: true },
    ],
  },
];
