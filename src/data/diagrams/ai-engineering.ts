import type { Diagram } from ".";

export const aiEngineering: Diagram[] = [
  {
    lesson: "retrieval-in-depth",
    after: "Both together",
    caption: "Prepared documents above, a question below.",
    alt: "Documents to Cut into pieces; Cut into pieces to Vectors and words; Vectors and words to Index; Index to Best pieces; Best pieces to Model answers; Question to Model answers",
    nodes: [
      { id: "d", shape: "db", col: 0, row: 0, label: "Documents" },
      { id: "c", shape: "box", col: 1, row: 0, label: "Cut into pieces" },
      { id: "e", shape: "box", col: 2, row: 0, label: "Vectors and words" },
      { id: "i", shape: "db", col: 3, row: 0, label: "Index" },
      { id: "q", shape: "person", col: 0, row: 1, label: "Question" },
      { id: "s", shape: "box", col: 3, row: 1, label: "Best pieces" },
      { id: "m", shape: "strong", col: 2, row: 1, label: "Model answers" },
    ],
    links: [
      { from: "d", to: "c" },
      { from: "c", to: "e" },
      { from: "e", to: "i" },
      { from: "i", to: "s" },
      { from: "s", to: "m" },
      { from: "q", to: "m" },
    ],
  },
  {
    lesson: "agents-and-memory",
    after: "The loop",
    caption: "An agent repeats: think, act, look, until it can answer. A limit and a person keep it safe.",
    alt: "Goal to Model plans a step; Model plans a step to Program runs the tool; Program runs the tool to Result goes back; Result goes back to Model plans a step; Program runs the tool to Person approves risky ones",
    nodes: [
      { id: "g", shape: "box", col: 0, row: 0, label: "Goal" },
      { id: "t", shape: "strong", col: 1, row: 0, label: "Model plans a step" },
      { id: "x", shape: "service", col: 2, row: 0, label: "Program runs the tool" },
      { id: "r", shape: "soft", col: 1, row: 1, label: "Result goes back" },
      { id: "p", shape: "user", col: 3, row: 0, label: "Person approves risky ones" },
    ],
    links: [
      { from: "g", to: "t" },
      { from: "t", to: "x" },
      { from: "x", to: "r" },
      { from: "r", to: "t" },
      { from: "x", to: "p", dashed: true },
    ],
  },
];
