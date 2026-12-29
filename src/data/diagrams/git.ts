import type { Diagram } from ".";

export const git: Diagram[] = [
  {
    lesson: "what-git-stores",
    after: "Three places for your changes",
    caption: "A change walks from your folder to the next commit, and then to other people.",
    alt: "Your files to Staging area; Staging area to Local commits; Local commits to Server; git add to Your files; git commit to Staging area; git push to Local commits",
    nodes: [
      { id: "w", shape: "box", col: 0, row: 0, label: "Your files" },
      { id: "i", shape: "box", col: 1, row: 0, label: "Staging area" },
      { id: "c", shape: "strong", col: 2, row: 0, label: "Local commits" },
      { id: "r", shape: "db", col: 3, row: 0, label: "Server" },
      { id: "a", shape: "soft", col: 0, row: 1, label: "git add" },
      { id: "b", shape: "soft", col: 1, row: 1, label: "git commit" },
      { id: "d", shape: "soft", col: 2, row: 1, label: "git push" },
    ],
    links: [
      { from: "w", to: "i" },
      { from: "i", to: "c" },
      { from: "c", to: "r" },
      { from: "a", to: "w", dashed: true },
      { from: "b", to: "i", dashed: true },
      { from: "d", to: "c", dashed: true },
    ],
  },
  {
    lesson: "merge-rebase-and-conflicts",
    after: "Merge keeps both histories",
    caption: "Time runs to the right. The merge commit has two parents.",
    alt: "A to B; B to C (main); A to D; D to E (feature); C (main) to M: merge; E (feature) to M: merge",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "A" },
      { id: "b", shape: "box", col: 1, row: 0, label: "B" },
      { id: "c", shape: "box", col: 2, row: 0, label: "C (main)" },
      { id: "d", shape: "box", col: 1, row: 1, label: "D" },
      { id: "e", shape: "box", col: 2, row: 1, label: "E (feature)" },
      { id: "m", shape: "strong", col: 3, row: 0, label: "M: merge" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "a", to: "d" },
      { from: "d", to: "e" },
      { from: "c", to: "m" },
      { from: "e", to: "m" },
    ],
  },
  {
    lesson: "undoing-mistakes",
    after: "Committed, not pushed",
    caption: "Choose by asking who has already seen the change.",
    alt: "Committed? to git restore (no); Committed? to Pushed? (yes); Pushed? to reset or --amend (no); Pushed? to git revert (yes)",
    nodes: [
      { id: "q", shape: "xor", col: 0, row: 0, label: "Committed?" },
      { id: "a", shape: "strong", col: 2, row: 0, label: "git restore" },
      { id: "r", shape: "xor", col: 0, row: 1, label: "Pushed?" },
      { id: "b", shape: "strong", col: 2, row: 1, label: "reset or --amend" },
      { id: "c", shape: "strong", col: 0, row: 2, label: "git revert" },
    ],
    links: [
      { from: "q", to: "a", label: "no" },
      { from: "q", to: "r", label: "yes" },
      { from: "r", to: "b", label: "no" },
      { from: "r", to: "c", label: "yes" },
    ],
  },
];
