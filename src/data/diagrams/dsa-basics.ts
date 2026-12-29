import type { Diagram } from ".";

export const dsaBasics: Diagram[] = [
  {
    lesson: "what-dsa-means",
    after: "How to learn it here",
    caption: "The order of the topics. Later ones use the earlier ones.",
    alt: "Steps, arrays, words to Sorting, hashing; Sorting, hashing to Patterns, lists, stacks; Patterns, lists, stacks to Trees and heaps; Trees and heaps to Graphs; Graphs to Dynamic programming; Dynamic programming to Expert tools",
    nodes: [
      { id: "a", shape: "strong", col: 0, row: 0, label: "Steps, arrays, words" },
      { id: "b", shape: "box", col: 1, row: 0, label: "Sorting, hashing" },
      { id: "c", shape: "box", col: 2, row: 0, label: "Patterns, lists, stacks" },
      { id: "d", shape: "box", col: 3, row: 0, label: "Trees and heaps" },
      { id: "e", shape: "box", col: 3, row: 1, label: "Graphs" },
      { id: "f", shape: "box", col: 2, row: 1, label: "Dynamic programming" },
      { id: "g", shape: "box", col: 1, row: 1, label: "Expert tools" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
      { from: "d", to: "e" },
      { from: "e", to: "f" },
      { from: "f", to: "g" },
    ],
  },
  {
    lesson: "places-in-memory",
    after: "Scattered: the linked list",
    caption: "A chain in memory. The friends stand anywhere. Each note names the next place.",
    alt: "Mia at 17 to Omar at 52 (\"go to 52\"); Omar at 52 to Lea at 31 (\"go to 31\"); Lea at 31 to Jon at 08 (\"go to 08\")",
    nodes: [
      { id: "m", shape: "strong", col: 0, row: 0, label: "Mia at 17" },
      { id: "o", shape: "box", col: 1, row: 1, label: "Omar at 52" },
      { id: "l", shape: "box", col: 2, row: 0, label: "Lea at 31" },
      { id: "j", shape: "box", col: 3, row: 1, label: "Jon at 08" },
    ],
    links: [
      { from: "m", to: "o", label: "\"go to 52\"" },
      { from: "o", to: "l", label: "\"go to 31\"" },
      { from: "l", to: "j", label: "\"go to 08\"" },
    ],
  },
];
