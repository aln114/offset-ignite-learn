import type { Diagram } from ".";

export const observability: Diagram[] = [
  {
    lesson: "logs-metrics-and-traces",
    after: null,
    caption: "Three views of the same system, and the question each one answers.",
    alt: "Your service to Metrics; Your service to Traces; Your service to Logs; Metrics to Is something wrong?; Traces to Where is it slow?; Logs to What happened exactly?",
    nodes: [
      { id: "s", shape: "strong", col: 0, row: 1, label: "Your service" },
      { id: "m", shape: "box", col: 1, row: 0, label: "Metrics" },
      { id: "t", shape: "box", col: 1, row: 1, label: "Traces" },
      { id: "l", shape: "box", col: 1, row: 2, label: "Logs" },
      { id: "a", shape: "soft", col: 2, row: 0, label: "Is something wrong?" },
      { id: "b", shape: "soft", col: 2, row: 1, label: "Where is it slow?" },
      { id: "c", shape: "soft", col: 2, row: 2, label: "What happened exactly?" },
    ],
    links: [
      { from: "s", to: "m" },
      { from: "s", to: "t" },
      { from: "s", to: "l" },
      { from: "m", to: "a" },
      { from: "t", to: "b" },
      { from: "l", to: "c" },
    ],
  },
];
