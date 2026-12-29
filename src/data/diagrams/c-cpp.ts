import type { Diagram } from ".";

export const cCpp: Diagram[] = [
  {
    lesson: "memory-by-hand",
    after: "Stack and heap",
    caption: "A local pointer on the stack leads to memory on the heap. The pointer vanishes by itself, the memory does not.",
    alt: "main: list to Heap: node 1; add: value, node to Heap: node 2; Heap: node 1 to Heap: node 2",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "main: list" },
      { id: "b", shape: "box", col: 0, row: 1, label: "add: value, node" },
      { id: "h", shape: "strong", col: 2, row: 0, label: "Heap: node 1" },
      { id: "i", shape: "strong", col: 2, row: 1, label: "Heap: node 2" },
    ],
    links: [
      { from: "a", to: "h" },
      { from: "b", to: "i" },
      { from: "h", to: "i" },
    ],
  },
  {
    lesson: "building-larger-programs",
    after: "Several files",
    caption: "Each source file is compiled for itself. The linker joins the parts.",
    alt: "main.c to main.o; shapes.c to shapes.o; main.o to Linker; shapes.o to Linker; Linker to Program; shapes.h to shapes.c",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "main.c" },
      { id: "b", shape: "box", col: 0, row: 1, label: "shapes.c" },
      { id: "h", shape: "soft", col: 0, row: 2, label: "shapes.h" },
      { id: "c", shape: "box", col: 1, row: 0, label: "main.o" },
      { id: "d", shape: "box", col: 1, row: 1, label: "shapes.o" },
      { id: "l", shape: "box", col: 2, row: 0, label: "Linker" },
      { id: "p", shape: "strong", col: 3, row: 0, label: "Program" },
    ],
    links: [
      { from: "a", to: "c" },
      { from: "b", to: "d" },
      { from: "c", to: "l" },
      { from: "d", to: "l" },
      { from: "l", to: "p" },
      { from: "h", to: "b", dashed: true },
    ],
  },
];
