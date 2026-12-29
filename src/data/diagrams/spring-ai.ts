import type { Diagram } from ".";

export const springAi: Diagram[] = [
  {
    lesson: "answers-from-your-documents",
    after: "Answering a question",
    caption: "The question first goes to your documents, and only then to the model.",
    alt: "Question to Search the store; Search the store to Vector store; Search the store to Question and pieces; Question and pieces to Model; Model to Answer with source",
    nodes: [
      { id: "q", shape: "person", col: 0, row: 0, label: "Question" },
      { id: "s", shape: "box", col: 1, row: 0, label: "Search the store" },
      { id: "v", shape: "db", col: 1, row: 1, label: "Vector store" },
      { id: "p", shape: "box", col: 2, row: 0, label: "Question and pieces" },
      { id: "m", shape: "strong", col: 3, row: 0, label: "Model" },
      { id: "a", shape: "soft", col: 3, row: 1, label: "Answer with source" },
    ],
    links: [
      { from: "q", to: "s" },
      { from: "s", to: "v" },
      { from: "s", to: "p" },
      { from: "p", to: "m" },
      { from: "m", to: "a" },
    ],
  },
];
