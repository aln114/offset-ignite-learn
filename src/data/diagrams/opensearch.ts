import type { Diagram } from ".";

export const opensearch: Diagram[] = [
  {
    lesson: "the-mathematics-of-search",
    after: "Words as directions",
    caption: "A hybrid search asks in two ways and joins the results.",
    alt: "Question to Search by words; Question to Search by meaning; Search by words to Join the scores; Search by meaning to Join the scores; Join the scores to Results",
    nodes: [
      { id: "q", shape: "box", col: 0, row: 0, label: "Question" },
      { id: "w", shape: "box", col: 1, row: 0, label: "Search by words" },
      { id: "v", shape: "box", col: 1, row: 1, label: "Search by meaning" },
      { id: "j", shape: "box", col: 2, row: 0, label: "Join the scores" },
      { id: "r", shape: "strong", col: 3, row: 0, label: "Results" },
    ],
    links: [
      { from: "q", to: "w" },
      { from: "q", to: "v" },
      { from: "w", to: "j" },
      { from: "v", to: "j" },
      { from: "j", to: "r" },
    ],
  },
];
