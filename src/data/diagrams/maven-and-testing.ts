import type { Diagram } from ".";

export const mavenAndTesting: Diagram[] = [
  {
    lesson: "libraries-and-versions",
    after: "An address with three parts",
    caption: "Maven looks on your computer first. Only what is missing there comes from the web.",
    alt: "pom.xml to Maven; Maven to Your .m2 folder (first); Maven to Maven Central (if missing); Maven to Compiler",
    nodes: [
      { id: "p", shape: "start", col: 0, row: 0, label: "pom.xml" },
      { id: "m", shape: "strong", col: 1, row: 0, label: "Maven" },
      { id: "l", shape: "db", col: 2, row: 0, label: "Your .m2 folder" },
      { id: "c", shape: "db", col: 2, row: 1, label: "Maven Central" },
      { id: "j", shape: "end", col: 1, row: 1, label: "Compiler" },
    ],
    links: [
      { from: "p", to: "m" },
      { from: "m", to: "l", label: "first" },
      { from: "m", to: "c", label: "if missing" },
      { from: "m", to: "j" },
    ],
  },
  {
    lesson: "write-the-test-first",
    after: "Three steps in a circle",
    caption: "One round takes a few minutes. Each round adds one small thing.",
    alt: "Red: test fails to Green: it passes; Green: it passes to Tidy up; Tidy up to Red: test fails (next wish)",
    nodes: [
      { id: "r", shape: "error", col: 0, row: 0, label: "Red: test fails" },
      { id: "g", shape: "end", col: 1, row: 0, label: "Green: it passes" },
      { id: "t", shape: "box", col: 1, row: 1, label: "Tidy up" },
    ],
    links: [
      { from: "r", to: "g" },
      { from: "g", to: "t" },
      { from: "t", to: "r", label: "next wish" },
    ],
  },
  {
    lesson: "builds-in-a-team",
    after: "Phases: a fixed order",
    caption: "Name one phase, and Maven runs everything before it as well.",
    alt: "compile to test; test to package; package to verify; test to Build stops (a test fails)",
    nodes: [
      { id: "c", shape: "start", col: 0, row: 0, label: "compile" },
      { id: "t", shape: "strong", col: 1, row: 0, label: "test" },
      { id: "p", shape: "box", col: 2, row: 0, label: "package" },
      { id: "v", shape: "end", col: 3, row: 0, label: "verify" },
      { id: "x", shape: "error", col: 1, row: 1, label: "Build stops" },
    ],
    links: [
      { from: "c", to: "t" },
      { from: "t", to: "p" },
      { from: "p", to: "v" },
      { from: "t", to: "x", label: "a test fails" },
    ],
  },
];
