import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const technicalWritingMore: Lesson[] = [
  {
    slug: "planning-docs-for-real-readers",
    title: "Planning docs for real readers",
    summary: "Find out who reads and what they need, choose the right kind of page, and write a first draft without getting stuck.",
    level: "beginner",
    minutes: 8,
    body: [
      text("You know your software too well. That makes it hard to see what a newcomer lacks. So good documentation begins with other people."),
      heading("Who is reading?"),
      list(
        "What do they want to get done? Few people want to read. They want to send their first message.",
        "What do they know already, and which words do they use?",
        "What stops them today? Look at support tickets, search terms and questions in chat.",
      ),
      text("Talk to five readers, or watch one try. Then write down in a sentence who the page is for. A friction log helps as well: do the task yourself from zero, and note every moment in which you hesitate."),
      code("A friction log", `
Goal: send the first message with our API
1. Found the start page. Fine.
2. "Create a token" - where? Took 6 minutes. The menu is called "Access".
3. Copied the example. Error 401. The message does not say why.`),
      heading("Which kind of page?"),
      list(
        "Getting started: one quick success, in minutes.",
        "Tutorial: learn by building something, step by step.",
        "How-to guide: solve one particular problem.",
        "Explanation: how it works and why it is like that.",
        "Reference: complete and exact, for looking things up.",
        "Troubleshooting: the error message, the cause and the remedy.",
        "Release notes: what changed, and what the reader has to do.",
      ),
      text("Do not mix them. Someone in the middle of a repair does not want a history lesson."),
      heading("The outline"),
      steps(
        "Write the goal as a title: \"Send your first message\".",
        "State what is needed beforehand.",
        "List the steps as headings.",
        "Add what the reader sees after each step.",
        "End with what they can do next.",
      ),
      text("Show the outline to someone before you write. Changing five lines is easier than changing five pages."),
      heading("The first draft"),
      text("Write badly at first and quickly. Begin with the easiest part. If you are stuck, tell a colleague what you want to say, and write that down. Leave gaps and mark them. Correct later, with rested eyes."),
      heading("Editing in passes"),
      list(
        "Is it right? Do every step on a clean machine.",
        "Is it complete? Does anything rely on knowledge that the reader does not have?",
        "Is it in the right order?",
        "Is it short and clear?",
      ),
      note("When you review someone else's text, say what works, name the place and suggest something concrete. \"Unclear\" helps nobody. \"I did not know which token is meant here\" does."),
    ],
    check: {
      question: "A reader wants to look up the exact name of a parameter. Which kind of page fits?",
      options: ["Tutorial", "Explanation", "Reference", "Getting started"],
      answer: 2,
      why: "A reference is complete, exact and built for looking things up.",
    },
  },
  {
    slug: "examples-pictures-and-upkeep",
    title: "Examples, pictures and upkeep",
    summary: "Add code samples that run and pictures that explain, then publish, measure, organise and retire pages.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Many readers skip the text and copy the example. So the example must be the best part of the page. A page is also never finished, since the software goes on changing."),
      heading("Code samples"),
      list(
        "Explain in one sentence before it what it does.",
        "Make it small, complete and in the usual style of the language.",
        "Mark clearly what the reader must replace, such as `YOUR_TOKEN`.",
        "Show the expected result.",
        "Never show an insecure shortcut, because it will be copied into production.",
        "Test samples automatically. Keep them in files that your build runs, and pull them into the page.",
      ),
      heading("Pictures"),
      text("Use one when it explains quicker than words: how parts fit together, or where to click. One picture, one idea. Label the parts, and do not rely on colour alone. Write an alternative text for people who cannot see it. Screenshots grow old quickly, so show only the important area. Videos are hard to search and to update, so do not put anything only there."),
      heading("Publishing"),
      steps(
        "Decide who has the last word on it.",
        "Check links, samples and names.",
        "Publish together with the feature, not a week later.",
        "Tell people where they already are: in the chat, in the program, in the release notes.",
      ),
      text("If documentation lives beside the code and goes through the same reviews, it is updated more often."),
      heading("Listening"),
      text("Give each page a way to report a problem. Sort what comes in: is it valid, can it be repaired, how important is it? Answer, even if only with \"thank you, done\". A question that arrives three times belongs on a page."),
      heading("Is it good?"),
      list(
        "Does it do its job? Fewer tickets on this topic, or more people who finish the first steps.",
        "Is it well made? Right, clear, complete, easy to find.",
        "Page views alone say little. Many visits may mean that people love it or that they are lost.",
      ),
      text("Look at several signs together, and note the starting value before you change something."),
      heading("Order"),
      list(
        "In a sequence, for things learned one after another.",
        "In a tree, for most sites. Not more than three levels deep.",
        "As a web of links, for wikis. Easy to grow and easy to get lost in.",
      ),
      text("Choose names from the reader's world and not from your organisation chart. Give each important topic a start page that leads on. Test it: ask someone to find three things."),
      heading("Upkeep and farewell"),
      text("Give every page an owner and a date for the next check. Let a tool look for dead links. When something is retired, say so at the top of the page, name the replacement and the last day, and keep a redirect afterwards. A wrong page is worse than none."),
      note("Put \"documentation updated\" on the list of things that must be true before a feature is done."),
    ],
    check: {
      question: "A help page suddenly has twice as many views. What does that tell you?",
      options: ["It is excellent", "Not much without other signs", "It is wrong", "It should be deleted"],
      answer: 1,
      why: "A new error in the product could send people there. Look at tickets and searches as well.",
    },
  },
];
