import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { incidentsMore } from "./more/incidents";
import { incidentsDetail } from "./detail/incidents";

export const incidents: Track = {
  id: "incidents",
  title: "RCA and agile",
  description: "Handle an incident calmly, find its root causes without blame, announce changes, survive release day, and plan work in small steps that reach users.",
  lessons: [
    {
      slug: "during-an-incident",
      title: "During an incident",
      summary: "Stop the damage before you look for the cause, share clear roles, and keep everyone informed.",
      level: "beginner",
      minutes: 7,
      body: [
        text("In an incident, the first aim is to help users, not to understand the fault. If going back to yesterday's version fixes it, do that now. The investigation can wait an hour."),
        steps(
          "Confirm that it is real, and estimate who is affected.",
          "Declare the incident. One call too many is cheaper than one too late.",
          "Limit the damage: roll back, switch off a feature, move traffic, add capacity.",
          "Check from the user's side that it is over.",
          "Then keep the evidence and plan the review.",
        ),
        heading("Roles"),
        list(
          "The incident lead decides and keeps the overview. This person does not type commands.",
          "One or more people work on the fault and say what they are about to do before they do it.",
          "One person writes updates for everyone else.",
        ),
        text("In a small team one person may hold two roles. Still say out loud who leads. Without that, five people try five things at once, and nobody knows which one helped."),
        heading("Updates people can use"),
        code("Every 30 minutes, even if nothing is new", `
14:30  Checkout is failing for about 1 in 5 customers since 14:05.
       Browsing and existing orders work.
       We have stopped today's release and are going back to the last version.
       Next update at 15:00.`),
        text("Say what users notice, what still works, what you are doing, and when you will write again. Leave guesses about the cause out until you know."),
        heading("Keep a timeline"),
        text("Write down times and actions in the shared channel as they happen. Afterwards, nobody will remember whether the restart came before or after the errors stopped."),
        note("Severity levels save discussion. Define them by effect, for example \"most customers cannot order\", and attach what each level means: who is called, and how often you report."),
      ],
      check: {
        question: "A release 20 minutes ago probably caused the failure. What comes first?",
        options: ["Find the faulty line", "Roll back, then investigate", "Wait for more data", "Write the report"],
        answer: 1,
        why: "Going back ends the harm quickly. The faulty version can be examined afterwards without pressure.",
      },
    },
    {
      slug: "finding-the-root-cause",
      title: "Finding the root cause",
      summary: "Run a root cause analysis that looks for conditions and not culprits, and ends in changes that really happen.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("Root cause analysis, or RCA, asks why something could happen, so that it does not happen again. The name suggests a single cause. In real systems, several conditions usually had to come together."),
        heading("Start with facts"),
        text("Build the timeline from logs, metrics and the chat before anyone explains anything. Note when the fault began, when it was noticed and when it ended. A long gap between the first two is a finding of its own."),
        heading("Ask why, more than once"),
        code("Five whys, for a real kind of outage", `
Checkout failed for 40 minutes.
Why?  The database refused new connections.
Why?  A new report opened 200 of them and never closed them.
Why?  The code did not use the shared connection pool.
Why?  The team did not know that a limit existed.
Why?  The limit is written nowhere, and no alert shows how close we are.`),
        text("\"Five\" is only a guide. Stop when you reach something you can change. Follow more than one branch, too: ask why it broke, why nobody noticed sooner, and why recovery took so long."),
        heading("Without blame"),
        text("\"Someone made a mistake\" is where the analysis starts. The person did what seemed sensible with what they knew. Ask what made it seem sensible, and why the system allowed one slip to reach customers. If people fear punishment, they hide details, and you lose the information you need."),
        heading("Actions that happen"),
        list(
          "Give each one an owner and a date, and put it in the normal list of work.",
          "Prefer changes to the system over promises. \"Be more careful\" is not an action. \"The pipeline rejects connections outside the pool\" is.",
          "Choose three that matter instead of fifteen that will be forgotten.",
        ),
        code("A report that people will read", `
Summary        what happened, in three sentences
Effect         who was affected, how badly, for how long
Timeline       times and facts
Causes         the conditions that came together
What helped    keep doing this
Actions        what, who, by when`),
        note("Correlation is easy to find in hindsight. Before you name a cause, test it: can you reproduce the fault, and does it go away when you remove that one condition?"),
      ],
      check: {
        question: "Which action from a review is most likely to prevent a repeat?",
        options: ["Remind everyone to be careful", "A pipeline check that rejects the unsafe setting", "Send the engineer to training", "Write a longer checklist"],
        answer: 1,
        why: "It works every time and does not depend on anyone's memory or attention.",
      },
    },
    {
      slug: "agile-that-ships",
      title: "Agile that ships",
      summary: "Understand what Scrum and Kanban are for, write small stories, and use meetings to change something.",
      level: "beginner",
      minutes: 8,
      body: [
        text("The idea behind agile is simple. You cannot know everything at the start, so deliver something small, see what happens, and adjust. The meetings and boards exist to support that. When they do not, change them."),
        heading("Scrum and Kanban"),
        list(
          "Scrum works in sprints of up to four weeks. The team sets a goal, builds something usable, shows it, and then discusses how it worked together.",
          "Kanban has no sprints. Work flows across a board, and each column has a limit on how many items it may hold.",
        ),
        text("Scrum suits product work that benefits from a regular rhythm. Kanban suits support and operations, where new tasks arrive every day. Many teams mix the two."),
        heading("Stories small enough to finish"),
        code("A story with a clear end", `
As a customer, I want to see whether an item is in stock,
so that I do not order something I cannot get.

Done when
  - the product page shows "In stock" or "Sold out"
  - the value is never older than one minute
  - the page still works if the stock service is down`),
        text("Divide work by what a user can do, not by layer. \"Build the database part\" cannot be shown to anyone. \"Show stock for one shop\" is small and real."),
        heading("Limit what is in progress"),
        text("Ten things started and none finished help nobody. When a column is full, help to finish something before you start something new. The average time per item goes down, even though individuals feel less busy."),
        heading("Estimates and speed"),
        text("Estimates are for finding misunderstandings and planning roughly. If one person says 2 and another says 13, talk about why. Never compare the points of two teams, and never set them as a target, because the numbers will rise and the work will not."),
        note("End every retrospective with one change that the team will try, and begin the next one by asking whether it helped. A retrospective without that is a complaint session."),
      ],
      check: {
        question: "Work piles up in the review column. What does Kanban suggest?",
        options: ["Start more tasks", "Stop starting new work and help with reviews", "Remove the review column", "Hold a longer daily meeting"],
        answer: 1,
        why: "The full column shows where work is stuck. More new tasks would only make the queue longer.",
      },
    },
    ...incidentsMore,
    ...incidentsDetail,
  ],
  questions: [
    { id: "rca-1", question: "Tell me about an incident you handled. What makes a good answer?", answer: ["Describe the effect on users, what you personally did, how you decided, and what changed afterwards. Give numbers, such as how long it lasted and how quickly you noticed.", "Be honest about what went wrong, including your own part. Interviewers want to see that you put users first and learn without blaming others."], followUp: "What would you do differently today?" },
    { id: "rca-2", question: "What do MTTD and MTTR measure?", answer: ["Mean time to detect is how long a fault exists before you know. Mean time to restore, or repair, is how long it takes until users are well again.", "They point to different work: better alerts for the first, easier rollbacks and runbooks for the second. Averages of a few incidents move a lot, so also look at each case."], followUp: "Which of the two would you improve first, and why?" },
    { id: "rca-3", question: "What is the difference between mitigation and resolution?", answer: ["Mitigation ends the harm, for example by rolling back or switching off a feature. Resolution removes the cause.", "Mitigate first. Then record the open cause as proper work with an owner, or the temporary fix will quietly become permanent."], followUp: "How do you keep temporary fixes from piling up?" },
    { id: "rca-4", question: "What are the events in Scrum, and what is each for?", answer: ["Sprint planning sets a goal and picks the work. The daily scrum adjusts the plan for the next day. The review shows the result to those who asked for it. The retrospective improves how the team works.", "All of them sit inside the sprint itself. If one leads to no decision, find out why before you cancel it."], followUp: "What does the product owner decide, and what does the team decide?" },
    { id: "rca-5", question: "A deadline is fixed, and the work will not fit. What do you do?", answer: ["Say so early, with facts. Then change the scope: find the smallest version that still solves the main problem, and offer clear options to whoever decides.", "Adding people late usually slows the team down, and cutting tests moves the cost to the weeks after the release."], followUp: "How do you tell a stakeholder that their feature is not in the first version?" },
    { id: "rca-6", question: "Who should do what during a serious incident?", answer: ["One person leads and keeps the overview. That person does not repair anything. Others investigate, and one person writes updates for users and management.", "In a small team, one person may hold two roles, but the lead should be named aloud. Without one, people work on the same idea or change things at the same time."], followUp: "How do you hand over the lead after several hours?" },
    { id: "rca-7", question: "What does blameless mean? Does it mean that nobody is responsible?", answer: ["No. It means asking how the system allowed the mistake, because people act sensibly given what they know. Naming a culprit ends the search too early and teaches others to stay silent.", "Responsibility remains: the team owns the actions and has to complete them. Deliberate harm is a different matter and does not belong in this process."], followUp: "How do you react when someone in the meeting starts to blame a colleague?" },
    { id: "rca-8", question: "What is the difference between Scrum and Kanban?", answer: ["Scrum works in fixed periods with a goal, set roles and set meetings. Kanban is a steady flow: work is pulled when there is room, and the number of open items is limited.", "Scrum suits product work that can be planned for two weeks. Kanban suits work that arrives without warning, such as support or operations. Many teams mix them."], followUp: "What does a limit on work in progress show you about a team?" },
    { id: "rca-9", question: "How would you introduce a change process in a team that hates forms?", answer: ["Start with three facts on a card: who, what, and one sentence. Put the cards on a calendar that all can see. Add a field only when somebody needs it for a decision.", "Approve routine changes in advance, discuss only the fragile ones, and let the owner of every other change ask those affected. Close each card, because the ones that were not done show what blocks the team."], followUp: "How much of this can a pipeline do by itself?" },
    { id: "rca-10", question: "One colleague is needed for every task and every repair. What do you do?", answer: ["Protect their time first: one door for requests, and a small group that tries before asking. The expert explains, others type, and a page is written.", "Limit how many open tasks need that person. Then spread the knowledge in pairs and with scripts. Ask what they would like to do with the time they win."], followUp: "Why does hiring people not help at once?" },
    { id: "rca-11", question: "What do you check before you say yes to a release?", answer: ["The package that was tested is the one released, the load was tested with realistic data, the change of the database was rehearsed and timed, and the way back is known, including the moment after which it closes.", "Everything that shares a part, such as a database, was tested too. Someone watches, and one named person may stop it."], followUp: "How do you explain to a manager that waiting is cheaper?" },
    { id: "rca-12", question: "What is separation of duties, and how does a pipeline help with it?", answer: ["No single person can write, approve and release a change alone, so an error or a fraud needs at least two people to stay hidden.", "A required review and a pipeline that is the only way to the live system give you this, and the history is the proof for an auditor."], followUp: "How do you handle emergencies in which someone needs direct access?" },
  ],
};
