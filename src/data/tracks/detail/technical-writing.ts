import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const technicalWritingDetail: Lesson[] = [
  {
    slug: "writing-details-that-matter",
    title: "Writing details that matter",
    summary: "Study your readers, plan with an outline, write examples that run, measure use and look after pages until their end.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Good documents come from many small habits."),
      heading("Know the reader"),
      text("You know too much: that is the problem. Words that are clear to you are not to others."),
      list(
        "Describe goals, needs, knowledge and the place in which they read. Make a short portrait of a typical reader.",
        "Collect: support tickets, search words, questions in chat. Talk to five people. Ask \"what did you do then?\" and not \"would you like...?\".",
        "Write down the way: finds it, tries it, uses it, has problems. Where does it hurt? Mark each step.",
        "A friction log: follow the product as a newcomer, and note every hesitation, good and bad.",
      ),
      text("Test an idea with the smallest useful document."),
      heading("Plan"),
      list(
        "Kinds: comment in code, README, first steps, concept, step-by-step guide, lesson, reference, terms, fault finding, changes. Each answers one kind of question. Do not mix.",
        "Title: the goal of the reader. A first paragraph says what they get and what they need beforehand.",
        "Give one main task to each page. The outline follows the reader's way, not the program's parts.",
        "Fault finding: the message exactly as it appears, the cause, the solution.",
        "Changes: what is new, what breaks, what must I do, until when.",
      ),
      heading("Write"),
      text("A first draft may be bad. Set a time, begin in the middle if the beginning is hard, and leave gaps marked. If you are stuck, explain it to somebody aloud."),
      list(
        "Headings say something. Paragraphs up to five sentences. Lists of the same shape. Warnings before the step, and few of them.",
        "Steps begin with a verb, contain one action, and say what one should see.",
        "Say \"you\", present tense, active. One word for one thing. No \"simply\", no jokes that must be translated.",
        "Link text says where it leads, and never \"here\".",
      ),
      heading("Edit in rounds"),
      text("Is it right (try it)? Is it complete? Is the order right? Is it clear and short? Then language. Let it rest for a day. Ask a reviewer for something definite: \"Do the steps work on Windows?\" Give feedback on the text and not the writer, and say what is good."),
      heading("Examples and pictures"),
      list(
        "Code: short, complete, runs as it is, with a result, without real passwords, tested by a machine. Explain why, not what each line says. Placeholders clearly marked.",
        "Pictures: only if they say more than a sentence. One idea each, words in place of colours alone, a text description. Screenshots get old quickly.",
        "Types of diagrams: boxes for parts, lanes for order over time, arrows for processes.",
        "Film: only for movement, short, with text beside it.",
      ),
      heading("Publish and listen"),
      text("Decide who approves, and publish code and pages together. Announce it where readers are. Feedback: a question at the end of each page, tickets, talks. Sort it: is it a fault, is it important for many, can it be done? Answer."),
      text("Measure with care: views tell little. Better: do people reach the goal, how long until the first success, how many ask support? Two questions: is the form good (clear, findable, correct), and does it work (goal reached)?"),
      heading("Order and age"),
      text("Three shapes: a line for lessons, a tree for topics, a net for references. Usually a mixture: a start page with the most frequent goals, a few groups, and search. Try it out: let people sort cards."),
      text("Each page has an owner and a date. A change in code needs one in the text in the same request. Check links by machine. When something ends, say so on the page, name the successor and the date, redirect, then delete."),
    ],
    check: {
      question: "Which question to a user teaches you most?",
      options: ["Would you like better documents?", "What did you do the last time it did not work?", "Do you like our page?", "Is it clear?"],
      answer: 1,
      why: "People report what happened far more exactly than what they would do.",
    },
  },
  {
    slug: "one-documentation-project-from-start-to-end",
    title: "One documentation project, start to end",
    summary: "Follow a small team from \"nobody understands our API\" to a plan with readers, pages, owners and dates.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A team of five has built a service that reads the number plates of cars in a car park. In four weeks, other companies will use it. The first tester needed two days to send one picture. The developers cannot understand it: \"It is only one call.\""),
      text("That sentence is the problem. Whoever knows something can hardly imagine not knowing it. It is called the curse of knowledge, and good will does not lift it. Only looking at real people does."),
      heading("Two goals, one page"),
      text("The company wants customers to pay. The reader wants the barrier to open. Write down both, and then write for the reader. If they reach their goal, the company reaches its own."),
      heading("Week 1: find out who reads"),
      text("Begin with what is there: mails, notes from the tester, design papers, tickets. Then make a list of what you believe about the readers, and check it with five people."),
      code("What we thought and what we found", `
we thought                         we found
experienced developers             half are electricians who write small scripts
they know what a token is          three of five asked
they want accuracy tables          they want to see one plate, now`),
      text("Put the result in a form that everybody remembers:"),
      list(
        "A portrait. \"Rosa installs barriers. She can change a Python script and has never written one. She reads in the van, on the phone.\"",
        "Wishes in one sentence. \"As an installer, I want to test one picture, so that I can show the customer that it works.\"",
        "The way of the reader, with the difficulties:",
      ),
      code("Rosa's way", `
finds us     → registers     → first picture → connects barrier → a plate is misread
searches       needs a key     which format?   which address?     whom to ask?
"easy to find" "where is it?"  "it works!"     "hm"               "help"`),
      text("Every question on this way is a page or a sentence on a page. It also shows faults of the product: if three people cannot find the key, move the button instead of describing it."),
      heading("Week 2: the plan"),
      code("The plan", `
page                       for whom   answers                      who    until
Read your first plate      Rosa       how do I see that it works?  Jon    7 March
Connect a barrier          Rosa       which steps, in what order?  Mei    12 March
How plates are recognised  planners   why are some misread?        Jon    14 March
Reference                  developers every field, every error     tool   14 March
When something fails       all        message, cause, remedy       Mei    18 March
Words we use               all        plate, zone, confidence      Jon    18 March`),
      text("Under each page stand its headings, and nothing more. Show this to Rosa. Changing a line costs nothing now."),
      text("Not everything can be done in four weeks. The first and the fifth page come first, because without them nobody gets anywhere."),
      heading("Week 3: write and check"),
      text("Write one sort of page always in the same form. A template saves thinking, and readers know where to look. Most of them do not read but skim: the first lines, then down the left edge, with a glance to the right here and there. So the important things stand at the top and at the beginning of each heading, paragraph and list item."),
      text("Check in several rounds, each with one question: right, complete, order, clear, short. If two reviewers want opposite things, ask what helps Rosa, and decide."),
      note("A good remark about a text has two halves: what is unclear, and a suggestion. \"Step 3 is unclear\" stops the writer. \"In step 3, say that the key is the long text from the mail\" helps."),
      heading("Week 4: publish"),
      text("Agree beforehand:"),
      list(
        "Who gives the last yes, and what would stop it? A wrong step that destroys data does. A typing error does not.",
        "Where will it be? Where the reader already looks.",
        "Who tells whom, and where?",
        "When is the next look at it? Put it in the calendar now.",
      ),
      text("Do every step once more on an empty machine. Then let it go. No text is finished on the first day, and readers will show you what is missing."),
    ],
    check: {
      question: "Three of five testers cannot find the key they need. What is the best first step?",
      options: ["Describe the way to it in more detail", "Ask whether the button can be moved or renamed, and describe it until then", "Write that it is easy to find", "Make a video"],
      answer: 1,
      why: "The best page is the one nobody needs. Documentation shows weak places in the product.",
    },
  },
  {
    slug: "judging-sorting-and-tidying-pages",
    title: "Judging, sorting and tidying pages",
    summary: "Decide whether a page is good, what to repair first, and how to give a hundred grown pages an order again.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("After two years, the car park service has 140 pages. Some are good, some old, and nobody can say which."),
      heading("Two kinds of quality"),
      text("Does it do its work?"),
      list(
        "Can readers get to it and understand it? Think of language, eyesight, screen readers and slow lines.",
        "Does it say what it is for, and does it keep to that?",
        "Can it be found, from a search engine as well as inside?",
        "Is it right?",
        "Is everything there that is needed for the goal?",
      ),
      text("Is it well made? Clear, short, and the same in words, form and style."),
      text("The first kind counts more and is harder to measure. A beautiful page with a wrong address is a bad page. If you can improve only one thing, make it right."),
      heading("Which number answers which question?"),
      code("Question first, number second", `
Do newcomers succeed?            time from registering to the first good answer
Does this page solve it?         people who write to support after reading it
Can it be found?                 searches without a click, searches repeated
Do they stay on it?              leaving at once: found it, or gave up?
Do they like it?                 "Was this helpful?" with a free field`),
      text("A number alone can mislead. People click \"not helpful\" when they are angry about the error and not about the page. So read some of the comments beside it, and compare with last month."),
      heading("Sorting what comes in"),
      code("Three questions for every message", `
Is it about the documentation?   no → pass it to product or support, and say so
Can something be done?           no → ask back: which page, which step, what did you see?
How important is it?             wrong and harmful: today
                                 many are stopped:  this week
                                 a detail:          when the page is opened anyway`),
      text("Then answer. Tell the person when it is done, and thank them in the release notes if they agree. People who were heard write again."),
      text("With many customers, a small circle of eight or ten helps: they see new pages first and tell you what they would have needed."),
      heading("Looking through 140 pages"),
      steps(
        "Make a list with address, purpose, last change, owner and visits.",
        "Read each page quickly, and write one word: keep, repair, join, delete.",
        "Note what is missing: questions that keep coming and have no page.",
        "Write each remaining page on a card, and let three readers sort the cards into groups and name them. Their names are better than yours.",
        "Draw the new tree, with few levels. Try it: \"Where would you look for wrong plates?\"",
        "Move the pages, forward the old addresses, and note why you decided this way.",
      ),
      text("Avoid showing one text in five places automatically. The search then finds five equal pages, and the reader wonders which one is meant. Put it in one place and link to it."),
      heading("Start pages and signposts"),
      text("A page for a topic should be readable in half a minute: who is right here, the three or four most common goals, a link to everything else. No history and no advertising. Do not make a start page that only leads to the next start page."),
      text("Signposts tell readers where they are: the path at the top, the menu at the side, \"before this\" and \"after this\" at the bottom, and small boxes for warnings and hints. Too many boxes, and nobody sees them."),
      heading("Staying fresh"),
      list(
        "Before each change of the product, ask: which readers will notice it, and on which pages? Do this when planning and not after the release.",
        "Each page has an owner, by name or role. \"The team\" is nobody.",
        "Let machines do the dull part: dead links, spelling, forbidden words, a style check, the reference made from the code, a mail after six months without a look.",
      ),
      code("The head of a page", `
---
title: Connect a barrier
owner: integration-team
reviewed: 2026-03-12
review-again-after: 6 months
---`),
      list(
        "Praise it. If only new functions count at the end of the year, nobody will care for pages.",
      ),
      heading("Taking things away"),
      text("\"Deprecated\" means: it still works, but do not begin with it, and it will go. Say this wherever somebody could begin: on the page, in the reference, as a warning in the program, in the release notes. Include the replacement, a guide for moving and a date."),
      text("Delete a page when hardly anyone needs it, after a notice in good time. Old pages are not harmless, because the search finds them."),
    ],
    check: {
      question: "60% of the visitors leave a page after ten seconds. Is it bad?",
      options: ["Yes, always", "No, never", "It depends: they may have found the answer at once or given up", "It is too long"],
      answer: 2,
      why: "Look at a second sign, such as searches or tickets right after the visit.",
    },
  },
];
