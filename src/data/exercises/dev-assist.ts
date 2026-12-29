import type { ExerciseSet } from "../types";

export const devAssist: ExerciseSet = {
  "what-coding-assistants-do": [
    {
      task: "Hand over or keep: write tests for a clear function; decide on a data model; rename in 40 files?",
      answer: "Hand over, keep and discuss, hand over with tests.",
    },
    {
      task: "Ask an assistant about your library's newest version, and check the answer in the official documents. What do you notice?",
      answer: "It may be outdated or invented. Facts that change need a source.",
    },
  ],
  "working-well-with-an-assistant": [
    {
      task: "Improve the request \"make login better\".",
      answer: "Name the goal, the file, the limits, an example and how to check: \"After 5 wrong attempts in 10 minutes answer 429. Add a test.\"",
    },
    {
      task: "Write three lines that an assistant should always know about your project.",
      answer: "For example how to run tests, which style is used, and what must never be touched.",
    },
  ],
  "staying-responsible": [
    {
      task: "The assistant suggests an unknown library. What do you check?",
      answer: "Does it exist, who maintains it, licence, last release, known weaknesses. Names can be invented and then misused.",
    },
    {
      task: "Which of these may you paste: a stack trace with customer names; a public error message; a password?",
      answer: "Only the second without thinking. Remove names from the first. Never the third.",
    },
  ],
};
