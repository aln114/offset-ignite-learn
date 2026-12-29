import { code, heading, list, note, text } from "../blocks";
import type { Track } from "../types";
import { technicalWritingMore } from "./more/technical-writing";
import { technicalWritingDetail } from "./detail/technical-writing";

export const technicalWriting: Track = {
  id: "technical-writing",
  title: "Technical writing",
  description: "Write instructions, READMEs and design documents that busy people can follow and trust.",
  lessons: [
    {
      slug: "write-for-the-reader",
      title: "Write for the reader",
      summary: "Decide who is reading and what they need to do, put the answer first, and cut whatever does not help.",
      level: "beginner",
      minutes: 7,
      body: [
        text("Technical writing has one test: can the reader now do what they came to do? Before you begin, finish this sentence: \"After reading this, someone who knows X can do Y.\" If you cannot, you are not ready to write."),
        heading("Answer first"),
        text("People read from the top and stop as soon as they can. Put the conclusion, the request or the command in the first lines. Background comes later, for those who want it."),
        code("The same message, twice", `
Before
  We have been looking at the performance of the export for some time.
  After several tests with different settings, we found that...

After
  Please approve a larger database for the export by Thursday.
  It cuts the run from 6 hours to 50 minutes and costs 80 dollars a month.
  Test results are below.`),
        heading("Sentences that work"),
        list(
          "One idea per sentence. If you need a second breath, split it.",
          "Say who does what. \"The server deletes the file\" is better than \"the file is deleted\".",
          "Use the same word for the same thing. If it is a \"job\" once, do not call it a \"task\" later.",
          "Write numbers and names. \"Fast\" and \"soon\" mean something different to everyone.",
          "Explain an abbreviation the first time, or avoid it.",
        ),
        heading("Make it easy to scan"),
        text("Use headings that say something: \"Restore from a backup\", not \"Miscellaneous\". Use numbered steps for a sequence and bullets for a set. Use a table to compare things. Keep paragraphs short."),
        heading("Edit in two passes"),
        text("First check that the content is right, complete and in a useful order. Then cut words. Words such as \"simply\", \"just\" and \"obviously\" help nobody and annoy the person who is stuck. Finally, read it aloud. You will hear where it stumbles."),
        note("Give the text to someone from your target group and watch them use it without helping. Each question they ask shows you a gap."),
      ],
      check: {
        question: "Where does the main request belong in a message to a busy manager?",
        options: ["At the end, after the reasons", "In the first lines", "In an attachment", "In the middle"],
        answer: 1,
        why: "Many readers stop early. If the request comes first, they can act even if they read nothing else.",
      },
    },
    {
      slug: "docs-people-use",
      title: "Docs people use",
      summary: "Choose the right kind of document, write a README that gets someone started, and keep it true.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Documentation often fails because it tries to do several jobs at once. A widely used model, called Diátaxis, separates four kinds."),
        list(
          "Tutorial: a guided first experience for a beginner. It must work every time.",
          "How-to guide: the steps for one task, for someone who knows the basics.",
          "Reference: complete facts to look up, such as every setting.",
          "Explanation: background and reasons.",
        ),
        text("A beginner lost in a reference and an expert stuck in a tutorial have the same problem: they are in the wrong kind of document."),
        heading("A README that gets people started"),
        code("README.md", `
# Orders

Accepts and tracks customer orders. Owned by the Checkout team (#team-checkout).

## Run it locally

You need Java 25 and Docker.

    docker compose up -d db
    ./mvnw spring-boot:run

Open http://localhost:8080/health. You should see "UP".

## If something goes wrong

"Port 5432 is already in use": another database is running. Stop it, or
change the port in compose.yaml.

## More

- How to release: docs/release.md
- Why we use events: docs/decisions/0004-events.md`),
        text("It says what this is, who to ask, how to run it, and how to see that it worked. That last part is often missing, and it is what the reader most wants to know."),
        heading("Steps someone can follow"),
        list(
          "Start with what the reader needs, before step one.",
          "Put one action in each step, and say what they should see afterwards.",
          "Put a warning before the dangerous step. Nobody reads backwards.",
          "Make commands safe to copy. Mark clearly what has to be replaced.",
        ),
        heading("Keep it true"),
        text("A wrong page is worse than a missing one. Store documents next to the code, change both in the same pull request, and generate what can be generated. Delete pages that nobody maintains."),
        note("Follow your own instructions on a clean machine now and then. New team members are ideal for this: ask them to correct the README on their first day."),
      ],
      check: {
        question: "Someone needs to rotate a certificate and knows the system well. Which kind of document helps?",
        options: ["A tutorial", "A how-to guide", "An explanation of certificates", "A project history"],
        answer: 1,
        why: "They have one specific task and need the steps, without an introduction to the topic.",
      },
    },
    {
      slug: "design-docs-and-decisions",
      title: "Design docs and decisions",
      summary: "Get useful feedback before you build, and record decisions so that the reasons are still there next year.",
      level: "intermediate",
      minutes: 7,
      body: [
        text("A design document exists to find problems while they are cheap. It is worth writing when the work takes more than a week or two, affects other teams, or is hard to undo."),
        code("A structure for two pages", `
Problem        Who has it, how do we know, what happens if we do nothing?
Goals          Results we can check. Also: what this will not solve.
Proposal       How it works, with one diagram.
Alternatives   What else we considered, and why not.
Risks          What could go wrong, and how we would notice.
Plan           Steps, each useful by itself. How do we go back?
Open points    Questions for you, by name.`),
        text("The alternatives are the part reviewers value most. They show that you made a choice. If you cannot name a drawback of your proposal, you have not looked long enough."),
        text("Ask for the feedback you need: \"Dana, is the load estimate realistic?\" gets an answer. \"Any thoughts?\" gets silence. Set a date after which you will go ahead."),
        heading("Decision records"),
        text("An architecture decision record, or ADR, is one page about one decision. It stays in the repository, numbered and dated."),
        code("docs/decisions/0004-events.md", `
# 4. Publish order events through Kafka

Date: 2026-03-01      Status: accepted

Context
  Three teams need to know about new orders. Today we call each of them,
  and checkout fails when one of them is down.

Decision
  We publish an event for each order. Teams read it when they are ready.

Consequences
  + Checkout no longer depends on other teams being available.
  - Data in other systems is a few seconds behind.
  - We have to run Kafka and learn it.`),
        text("Do not edit an old record when the decision changes. Write a new one and mark the old one as replaced. The history of your reasons is the point."),
        heading("Diagrams"),
        text("Give each diagram one question to answer, such as \"which services does an order pass through?\" Label every arrow with what flows along it. If you store diagrams as text, for example with Mermaid, they can be reviewed and changed like code."),
        note("Writing is thinking. If a section is hard to write, the idea behind it is probably not clear yet, and you have just found that out for the price of an hour."),
      ],
      check: {
        question: "A decision recorded two years ago no longer applies. What do you do with its record?",
        options: ["Delete it", "Rewrite it", "Add a new record and mark the old one as replaced", "Leave everything as it is"],
        answer: 2,
        why: "Readers then see both the current decision and why it once was different.",
      },
    },
    {
      slug: "messages-that-get-answers",
      title: "Messages that get answers",
      summary: "Write chat messages, tickets and handovers that people can act on without asking you three questions first.",
      level: "beginner",
      minutes: 7,
      body: [
        text("Most technical writing is not documentation. It is the message in a team channel, the ticket and the note to a colleague who takes over. These decide how quickly you get help."),
        heading("Ask the whole question at once"),
        text("\"Hi, do you have a minute?\" makes the other person wait for the real question. Put everything they need into the first message."),
        code("A question that can be answered in one reply", `
Since 09:40, the orders service in test returns 503 for about half the requests.

What I see:   "connection pool exhausted" in the log
Changed:      version 1.8.2 was deployed at 09:35
Tried:        a restart, which helped for five minutes

Did anything change in the test database this morning?
I will roll back to 1.8.1 at 10:30 if we have no better idea.`),
        list(
          "Copy error messages as text, not as a picture. People can then search for them.",
          "Say what you already tried, so that nobody repeats it.",
          "End with one clear question, and say what you will do in the meantime.",
        ),
        heading("Tickets that survive the holidays"),
        text("A ticket may be picked up months later by someone else. Describe the problem and why it matters, how to know that it is solved, and where to start looking. Leave the solution open unless there is a reason for one."),
        code("From a wish to a ticket", `
Before   Improve search

After    Search misses products when the customer types an accent
         "café" finds 12 products, "cafe" finds none. About 4 percent of
         searches are affected (see the dashboard for March).
         Done when both spellings return the same products.
         Start in ProductSearch.normalise().`),
        heading("Handing work over"),
        text("Tell the next person where things stand, what is still open, what surprised you and whom to ask. The surprises matter most, because nothing else records them."),
        heading("Saying no, or not yet"),
        text("Give the answer first, then the reason, then an option. \"We cannot do this by Friday, because the payment provider needs a week to approve the change. We could release it without refunds on Friday and add them later.\""),
        note("Before you send a message that a group will read, check it once as a reader who knows nothing about your morning. Replace \"it\" and \"this\" with the name of the thing."),
      ],
      check: {
        question: "Which part of a request for help saves the most back and forth?",
        options: ["A friendly greeting sent on its own", "What you saw, what changed and what you tried", "A screenshot of the whole desktop", "Mentioning everyone in the channel"],
        answer: 1,
        why: "Those are the first three things a helper would ask. With them in the first message, the reply can be an answer.",
      },
    },
    ...technicalWritingMore,
    ...technicalWritingDetail,
  ],
  questions: [
    { id: "write-1", question: "How would you explain a technical problem to someone without a technical background?", answer: ["Start with the effect on them or their customers, then what you recommend, and only as much of the cause as they need to decide. Leave out names of systems they do not know.", "A comparison can help if it is accurate. Check that you were understood by asking what they will do next, not \"is that clear?\""], followUp: "Can you explain what a cache is, in three sentences, to a shop owner?" },
    { id: "write-2", question: "How do you keep documentation up to date?", answer: ["Keep it close to the code, make it part of the definition of done, and give each page an owner. Generate references from the code where possible.", "Write less. Ten correct pages help more than a hundred of which half are wrong."], followUp: "How would you find pages that are out of date?" },
    { id: "write-3", question: "What makes a good bug report?", answer: ["The steps to reproduce it, what you expected, and what happened, with the exact message, version and time. Add how many people it affects.", "Keep facts apart from guesses. \"The page shows error 502\" is a fact. \"The server is overloaded\" is a guess and can send people in the wrong direction."], followUp: "What do you write if you cannot reproduce the bug?" },
    { id: "write-4", question: "When should you write a comment in code?", answer: ["When the reason is not visible: a workaround for a fault elsewhere, a legal rule, a surprising limit. Say why, and link to the source.", "If a comment explains what the code does, try a better name or a small method first. Comments are not tested, so they become wrong without anyone noticing."], followUp: "What belongs in the public documentation of a method?" },
    { id: "write-5", question: "How do you document an API for other teams?", answer: ["Provide a machine-readable reference, such as OpenAPI, plus a short guide with a first successful call, authentication, errors, limits and how you announce changes.", "Every example should run as written. Test the examples in the pipeline so that they stay correct."], followUp: "What would you put on the first page?" },
    { id: "write-6", question: "How do you write a good commit message?", answer: ["Say in the first line what the change does, in about 50 characters. Below it, explain why it was needed and what you considered. The code already shows how.", "Imagine someone who finds the line in two years with `git blame`. \"Fix bug\" does not help them. \"Reject refunds above the order total\" does."], followUp: "What belongs in the pull request and not in the commit message?" },
    { id: "write-7", question: "How would you start documentation for a project that has none?", answer: ["Ask the last person who joined what cost them the most time, and write that first. Usually it is how to start the project, how to release it and what to do when it breaks.", "Let each new colleague follow the pages and correct them on the way. Do not begin with a complete description of the architecture, which few will read."], followUp: "How do you find out which pages are used?" },
    { id: "write-8", question: "How do you give feedback on someone else's text?", answer: ["Begin with whether it reaches its goal and whether the order makes sense. Comments about commas are wasted on a paragraph that should go.", "Describe the effect on you as a reader: \"I did not understand who has to act.\" Offer a suggestion, separate faults from taste, and say what already works."], followUp: "How do you react when a reviewer rewrites your text completely?" },
  ],
};
