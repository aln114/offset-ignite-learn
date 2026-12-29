import type { ExerciseSet } from "../types";

export const technicalWriting: ExerciseSet = {
  "writing-details-that-matter": [
    {
      task: "Improve: \"The installation can simply be executed by running the script.\"",
      answer: "\"Run `./install.sh`. After about a minute, you see `Done`.\"",
    },
    {
      task: "Write an entry for fault finding for \"port 8080 is already in use\".",
      answer: "Heading: the message. Cause: another program uses the port. Solution: 1. Find it with `lsof -i :8080`. 2. Stop it, or start with `--port 8081`. 3. Open the page to check.",
    },
    {
      task: "An old page has 200 readers a month and describes version 1, which ends in June. Plan its end.",
      answer: "A notice at the top with the date and a link to version 2, a guide for moving, a mail to known users, a redirect after June, and deletion when hardly anyone comes.",
    },
  ],
  "one-documentation-project-from-start-to-end": [
    {
      task: "Turn \"Our documentation should mention rate limits\" into a wish of a reader.",
      answer: "\"As a developer, I want to know how many pictures I may send in a minute, so that my program does not stop on Saturday.\" Now it is clear that the page must also say what to do when the limit is reached.",
    },
    {
      task: "Which page of the plan would you drop if there were only two weeks?",
      answer: "\"How plates are recognised\". It explains, but nobody is stopped without it. A paragraph on the page about failures can replace it for now.",
    },
    {
      task: "Draw the way of a new colleague on the first day, from \"gets a laptop\" to \"first change is live\", with one difficulty at each step.",
      answer: "For example: laptop (no rights), code (which folder?), start (an old database version), change (which tests?), review (whom to ask?), release (when?). The three worst become pages, or are repaired.",
    },
  ],
  "judging-sorting-and-tidying-pages": [
    {
      task: "Sort these messages: \"Example 2 gives error 400\", \"I want a dark design in the app\", \"The text is bad\", \"A comma is missing\".",
      answer: "The first is about the page, can be repaired and stops people: today. The second goes to the product. For the third, ask back which place and what was expected. The fourth when the page is open.",
    },
    {
      task: "The version 2 address will end in June. Name five places where it has to be said.",
      answer: "At the top of its page, in the reference beside each call, in the answer of the old address (a header or a warning), in the release notes, and in a mail to those who still use it.",
    },
    {
      task: "Check a page of your own in the order: purpose, right, complete, findable, clear. Stop at the first \"no\". What do you do?",
      answer: "Repair that point first. It makes no sense to polish the sentences of a page whose steps are wrong.",
    },
  ],
  "write-for-the-reader": [
    {
      task: "Shorten: \"It should be noted that in the event that the server is not running, it will be necessary to start it.\"",
      answer: "\"If the server is not running, start it.\"",
    },
    {
      task: "Put the answer first: \"We tested three databases. A was slow. B lacked X. So we choose C.\"",
      answer: "\"We choose C. A was slow, and B lacks X.\"",
    },
  ],
  "docs-people-use": [
    {
      task: "Write the headings of a README.",
      answer: "What it is, what you need, start in five minutes, common tasks, help, licence.",
    },
    {
      task: "Give your README to someone and watch in silence. What do you note?",
      answer: "Every place where they stop, ask or guess. Each one is a gap.",
    },
  ],
  "design-docs-and-decisions": [
    {
      task: "Write a decision record in five lines for \"We use PostgreSQL\".",
      answer: "Title and date, situation, decision, reasons and rejected choices, consequences.",
    },
    {
      task: "Which part of a design document do reviewers miss most often?",
      answer: "What was not chosen and why, and how one goes back.",
    },
  ],
  "messages-that-get-answers": [
    {
      task: "Improve: \"Hi, do you have a minute?\"",
      answer: "\"Hi, may I release version 1.4 today at 3 pm? The tests are green. I need your yes by 2 pm.\"",
    },
    {
      task: "Say no to an extra task for this week.",
      answer: "\"This week I am finishing the payment repair. I can start on Monday, or we move the repair. Which is better?\"",
    },
  ],
  "planning-docs-for-real-readers": [
    {
      task: "Name the kind of page: \"How do I reset my password?\", \"All settings\", \"How our cache works\".",
      answer: "Step-by-step guide, reference, concept.",
    },
    {
      task: "Describe one reader of your last document in three lines.",
      answer: "Their goal, what they already know, and in which situation they read.",
    },
  ],
  "examples-pictures-and-upkeep": [
    {
      task: "Write a text description for a diagram: browser to server to database.",
      answer: "\"The browser sends requests to the server. The server reads from the database and answers the browser.\"",
    },
    {
      task: "How do you keep code samples from getting old?",
      answer: "Take them from files that are compiled and tested in the pipeline.",
    },
  ],
};
