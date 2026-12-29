import type { Diagram } from ".";

export const start: Diagram[] = [
  {
    lesson: "what-a-program-is",
    after: "From text to action",
    caption: "From your text to something that happens.",
    alt: "You write text to A compiler translates; A compiler translates to The processor runs steps; The processor runs steps to Something happens",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "You write text" },
      { id: "b", shape: "box", col: 1, row: 0, label: "A compiler translates" },
      { id: "c", shape: "box", col: 2, row: 0, label: "The processor runs steps" },
      { id: "d", shape: "strong", col: 3, row: 0, label: "Something happens" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
    ],
  },
  {
    lesson: "what-a-program-is",
    after: "The parts of a computer",
    caption: "Data travels from the disk to the memory and on to the processor.",
    alt: "Disk: keeps, slow to Memory: quick, forgets; Memory: quick, forgets to Processor: calculates; Keyboard, network to Memory: quick, forgets; Processor: calculates to Screen",
    nodes: [
      { id: "d", shape: "db", col: 0, row: 0, label: "Disk: keeps, slow" },
      { id: "m", shape: "box", col: 1, row: 0, label: "Memory: quick, forgets" },
      { id: "p", shape: "strong", col: 2, row: 0, label: "Processor: calculates" },
      { id: "i", shape: "soft", col: 1, row: 1, label: "Keyboard, network" },
      { id: "o", shape: "soft", col: 2, row: 1, label: "Screen" },
    ],
    links: [
      { from: "d", to: "m" },
      { from: "m", to: "p" },
      { from: "i", to: "m" },
      { from: "p", to: "o" },
    ],
  },
  {
    lesson: "how-the-web-works",
    after: "Client and server",
    caption: "What happens between a tap and a page.",
    alt: "You to Browser; Browser to DNS: name to number; Browser to Server; Server to Database",
    nodes: [
      { id: "u", shape: "person", col: 0, row: 0, label: "You" },
      { id: "b", shape: "box", col: 1, row: 0, label: "Browser" },
      { id: "n", shape: "soft", col: 1, row: 1, label: "DNS: name to number" },
      { id: "s", shape: "strong", col: 2, row: 0, label: "Server" },
      { id: "d", shape: "db", col: 3, row: 0, label: "Database" },
    ],
    links: [
      { from: "u", to: "b" },
      { from: "b", to: "n", dashed: true },
      { from: "b", to: "s" },
      { from: "s", to: "d" },
    ],
  },
  {
    lesson: "how-to-learn-this-course",
    after: "Three rounds",
    caption: "The road through the course. You can stop after any stage and already do something useful.",
    alt: "First programs to Java, Git, SQL; Java, Git, SQL to Web services; Web services to Many services, cloud; Many services, cloud to Design and expert topics",
    nodes: [
      { id: "a", shape: "strong", col: 0, row: 0, label: "First programs" },
      { id: "b", shape: "box", col: 1, row: 0, label: "Java, Git, SQL" },
      { id: "c", shape: "box", col: 2, row: 0, label: "Web services" },
      { id: "d", shape: "box", col: 2, row: 1, label: "Many services, cloud" },
      { id: "e", shape: "box", col: 1, row: 1, label: "Design and expert topics" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
      { from: "d", to: "e" },
    ],
  },
];
