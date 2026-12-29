import type { Diagram } from ".";

export const dataSystems: Diagram[] = [
  {
    lesson: "how-databases-store-data",
    after: "Sorted files: the LSM tree",
    caption: "Writes are quick because they only add. The sorting happens later in the background.",
    alt: "Write to Memtable, sorted; Write to Log, for a crash; Memtable, sorted to New file on disk (full); New file on disk to Merged files; Read: newest first to New file on disk",
    nodes: [
      { id: "w", shape: "box", col: 0, row: 0, label: "Write" },
      { id: "l", shape: "db", col: 1, row: 1, label: "Log, for a crash" },
      { id: "m", shape: "strong", col: 1, row: 0, label: "Memtable, sorted" },
      { id: "s", shape: "box", col: 2, row: 0, label: "New file on disk" },
      { id: "c", shape: "box", col: 3, row: 0, label: "Merged files" },
      { id: "r", shape: "box", col: 2, row: 1, label: "Read: newest first" },
    ],
    links: [
      { from: "w", to: "m" },
      { from: "w", to: "l" },
      { from: "m", to: "s", label: "full" },
      { from: "s", to: "c" },
      { from: "r", to: "s", dashed: true },
    ],
  },
  {
    lesson: "keeping-copies",
    after: "One leader",
    caption: "All writes go to the leader. Reading from a follower may show older data.",
    alt: "Writer to Leader; Leader to Follower 1; Leader to Follower 2; Reader to Follower 1",
    nodes: [
      { id: "c", shape: "person", col: 0, row: 0, label: "Writer" },
      { id: "l", shape: "strong", col: 1, row: 0, label: "Leader" },
      { id: "f", shape: "box", col: 2, row: 0, label: "Follower 1" },
      { id: "g", shape: "box", col: 2, row: 1, label: "Follower 2" },
      { id: "r", shape: "person", col: 3, row: 0, label: "Reader" },
    ],
    links: [
      { from: "c", to: "l" },
      { from: "l", to: "f" },
      { from: "l", to: "g" },
      { from: "r", to: "f" },
    ],
  },
  {
    lesson: "clocks-failures-and-agreement",
    after: "Two-phase commit",
    caption: "First everybody promises, then the coordinator decides. If it falls silent in between, the others must wait.",
    alt: "Coordinator to 1. Ready? 2. Commit!; 1. Ready? 2. Commit! to Database A; 1. Ready? 2. Commit! to Database B",
    nodes: [
      { id: "k", shape: "strong", col: 0, row: 1, label: "Coordinator" },
      { id: "a", shape: "box", col: 2, row: 0, label: "Database A" },
      { id: "b", shape: "box", col: 2, row: 2, label: "Database B" },
      { id: "d", shape: "soft", col: 1, row: 1, label: "1. Ready? 2. Commit!" },
    ],
    links: [
      { from: "k", to: "d" },
      { from: "d", to: "a" },
      { from: "d", to: "b" },
    ],
  },
];
