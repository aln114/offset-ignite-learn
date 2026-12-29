import type { Diagram } from ".";

export const n8n: Diagram[] = [
  {
    lesson: "what-n8n-does",
    after: "Nodes and connections",
    caption: "A workflow: something starts it, each node does one step and hands items on.",
    alt: "Every morning to Fetch news; Fetch news to Anything new?; Anything new? to Write a summary (yes); Anything new? to Stop (no); Write a summary to Send mail",
    nodes: [
      { id: "t", shape: "timer", col: 0, row: 0, label: "Every morning" },
      { id: "a", shape: "service", col: 1, row: 0, label: "Fetch news" },
      { id: "b", shape: "xor", col: 2, row: 0, label: "Anything new?" },
      { id: "c", shape: "service", col: 3, row: 0, label: "Write a summary" },
      { id: "d", shape: "service", col: 3, row: 1, label: "Send mail" },
      { id: "e", shape: "end", col: 2, row: 1, label: "Stop" },
    ],
    links: [
      { from: "t", to: "a" },
      { from: "a", to: "b" },
      { from: "b", to: "c", label: "yes" },
      { from: "b", to: "e", label: "no" },
      { from: "c", to: "d" },
    ],
  },
];
