import type { Diagram } from ".";

export const aws: Diagram[] = [
  {
    lesson: "networks-and-security-groups",
    after: "Public and private",
    caption: "Only the load balancer can be reached from outside.",
    alt: "Internet to Load balancer (public); Load balancer (public) to Service (private); Service (private) to Database (private); Service (private) to NAT: only outwards",
    nodes: [
      { id: "i", shape: "person", col: 0, row: 0, label: "Internet" },
      { id: "l", shape: "box", col: 1, row: 0, label: "Load balancer (public)" },
      { id: "a", shape: "strong", col: 2, row: 0, label: "Service (private)" },
      { id: "d", shape: "db", col: 3, row: 0, label: "Database (private)" },
      { id: "n", shape: "box", col: 1, row: 1, label: "NAT: only outwards" },
    ],
    links: [
      { from: "i", to: "l" },
      { from: "l", to: "a" },
      { from: "a", to: "d" },
      { from: "a", to: "n", dashed: true },
    ],
  },
];
