import type { Diagram } from ".";

export const softwareDesign: Diagram[] = [
  {
    lesson: "three-signs-of-complexity",
    after: "Two causes behind the three signs",
    caption: "Two causes lead to three signs. Both of them add to what you must know.",
    alt: "Dependency to Many places to change; Dependency to Much to know; Obscurity to Much to know; Obscurity to Nasty surprise",
    nodes: [
      { id: "a", shape: "rule", col: 0, row: 0, label: "Dependency" },
      { id: "b", shape: "rule", col: 0, row: 2, label: "Obscurity" },
      { id: "c", shape: "box", col: 1, row: 0, label: "Many places to change" },
      { id: "d", shape: "box", col: 1, row: 1, label: "Much to know" },
      { id: "e", shape: "error", col: 1, row: 2, label: "Nasty surprise" },
    ],
    links: [
      { from: "a", to: "c" },
      { from: "a", to: "d" },
      { from: "b", to: "d" },
      { from: "b", to: "e" },
    ],
  },
  {
    lesson: "special-code-up-or-down",
    after: "Push up: the rule of the house",
    caption: "Wishes of the house stay at the top, and details of a device stay in its driver. The middle knows neither.",
    alt: "Rule of the house to Lock: allow from, to; Lock: allow from, to to Driver: minutes; Lock: allow from, to to Driver: seconds; Driver: minutes to Lock of maker one; Driver: seconds to Lock of maker two",
    nodes: [
      { id: "a", shape: "user", col: 0, row: 1, label: "Rule of the house" },
      { id: "b", shape: "strong", col: 1, row: 1, label: "Lock: allow from, to" },
      { id: "c", shape: "service", col: 2, row: 0, label: "Driver: minutes" },
      { id: "d", shape: "service", col: 2, row: 2, label: "Driver: seconds" },
      { id: "e", shape: "box", col: 3, row: 0, label: "Lock of maker one" },
      { id: "f", shape: "box", col: 3, row: 2, label: "Lock of maker two" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "b", to: "d" },
      { from: "c", to: "e" },
      { from: "d", to: "f" },
    ],
  },
  {
    lesson: "build-an-undo-that-knows-nothing",
    after: "Three jobs, three places",
    caption: "The plan hands over steps, and the screen says where a group ends. The journal knows neither seats nor tables.",
    alt: "Screen: the rule to Plan: the details (seat); Plan: the details to Journal: the mechanism (step); Screen: the rule to Journal: the mechanism (end)",
    nodes: [
      { id: "a", shape: "user", col: 0, row: 0, label: "Screen: the rule" },
      { id: "b", shape: "box", col: 0, row: 1, label: "Plan: the details" },
      { id: "c", shape: "strong", col: 2, row: 1, label: "Journal: the mechanism" },
    ],
    links: [
      { from: "a", to: "b", label: "seat" },
      { from: "b", to: "c", label: "step" },
      { from: "a", to: "c", label: "end" },
    ],
  },
  {
    lesson: "comments-that-save-reading",
    after: "First let the code say what it can",
    caption: "First try the code. What is left goes to the place where its reader looks.",
    alt: "Something to explain to Can code say it?; Can code say it? to Type, name or check (yes); Can code say it? to Who needs it? (no); Who needs it? to Comment above the method (user); Who needs it? to Comment in the body (dev)",
    nodes: [
      { id: "a", shape: "start", col: 0, row: 0, label: "Something to explain" },
      { id: "b", shape: "xor", col: 1, row: 0, label: "Can code say it?" },
      { id: "c", shape: "strong", col: 2, row: 0, label: "Type, name or check" },
      { id: "d", shape: "xor", col: 1, row: 1, label: "Who needs it?" },
      { id: "e", shape: "box", col: 2, row: 1, label: "Comment above the method" },
      { id: "f", shape: "box", col: 1, row: 2, label: "Comment in the body" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c", label: "yes" },
      { from: "b", to: "d", label: "no" },
      { from: "d", to: "e", label: "user" },
      { from: "d", to: "f", label: "dev" },
    ],
  },
  {
    lesson: "decide-what-matters",
    after: "Look for leverage",
    caption: "One rule that is always true answers many questions at once.",
    alt: "Sorted, and no two overlap to Check only two neighbours; Sorted, and no two overlap to Print the day in one walk; Sorted, and no two overlap to Gaps are the free times",
    nodes: [
      { id: "a", shape: "strong", col: 0, row: 1, label: "Sorted, and no two overlap" },
      { id: "b", shape: "box", col: 1, row: 0, label: "Check only two neighbours" },
      { id: "c", shape: "box", col: 1, row: 1, label: "Print the day in one walk" },
      { id: "d", shape: "box", col: 1, row: 2, label: "Gaps are the free times" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "a", to: "c" },
      { from: "a", to: "d" },
    ],
  },
];
