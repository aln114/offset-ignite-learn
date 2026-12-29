import type { Diagram } from ".";

export const technicalWriting: Diagram[] = [
  {
    lesson: "judging-sorting-and-tidying-pages",
    after: "Sorting what comes in",
    caption: "Three questions, always in this order.",
    alt: "Message to About the pages?; About the pages? to Clear enough? (yes); Clear enough? to Set a priority (yes); About the pages? to Pass it on (no); Clear enough? to Ask back (no); Set a priority to Repair and thank",
    nodes: [
      { id: "m", shape: "message", col: 0, row: 0, label: "Message" },
      { id: "a", shape: "xor", col: 1, row: 0, label: "About the pages?" },
      { id: "b", shape: "xor", col: 2, row: 0, label: "Clear enough?" },
      { id: "c", shape: "box", col: 3, row: 0, label: "Set a priority" },
      { id: "p", shape: "box", col: 1, row: 1, label: "Pass it on" },
      { id: "q", shape: "box", col: 2, row: 1, label: "Ask back" },
      { id: "r", shape: "strong", col: 3, row: 1, label: "Repair and thank" },
    ],
    links: [
      { from: "m", to: "a" },
      { from: "a", to: "b", label: "yes" },
      { from: "b", to: "c", label: "yes" },
      { from: "a", to: "p", label: "no" },
      { from: "b", to: "q", label: "no" },
      { from: "c", to: "r" },
    ],
  },
];
