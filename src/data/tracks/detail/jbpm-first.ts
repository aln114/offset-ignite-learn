import { code, heading, list, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const jbpmFirstDetail: Lesson[] = [
  {
    slug: "your-first-process-from-zero",
    title: "Your first process, from zero",
    summary: "Holiday requests as a process: from a story on paper to a drawing, data, forms, rules and a test run.",
    level: "beginner",
    minutes: 13,
    body: [
      text("Forget the software for a moment. Ravi wants a week off. What happens in a company?"),
      heading("The story"),
      text("Ravi fills in a request. His manager says yes or no. If yes, the staff office writes the days down. In any case, Ravi gets a message. If the manager does not react for three days, somebody reminds them."),
      text("A process is such a story that happens again and again. One request by Ravi is an instance of it."),
      heading("Ask six questions"),
      steps(
        "What starts it? Ravi's request.",
        "Who takes part? Employee, manager, staff office, and the computer.",
        "What are the steps? Decide, write down, tell.",
        "Where are decisions? Approved or not. Enough days left or not.",
        "What does it need to know? Name, first day, last day, days left, the decision, the reason.",
        "When is it finished? Written down and told, or refused and told.",
      ),
      heading("Draw it"),
      text("Every symbol has one meaning: a thin circle starts, a box with round corners is work, a diamond decides, a thick circle ends."),
      heading("Data"),
      text("Give every fact a name and a type."),
      code("Process variables", `
employee   String
from, to   java.time.LocalDate
daysLeft   Integer
approved   Boolean
reason     String`),
      text("A task gets copies of some variables (input) and gives some back (output). The task \"Decide\" receives `employee`, `from`, `to` and `daysLeft`, and returns `approved` and `reason`."),
      heading("Who does what"),
      list(
        "\"Decide\" is a user task for the group `managers`. It waits until a person finishes it.",
        "\"Check days\" is a rule or a script. It needs no person.",
        "\"Write days down\" is a service task that calls another program.",
        "\"Tell Ravi\" is a service task that sends a mail.",
        "A timer on the edge of \"Decide\" sends the reminder after `P3D`, three days, without stopping the task.",
      ),
      heading("The condition"),
      text("The line to \"Write days down\" has the condition `approved == true`. The other line is the default, marked with a small stroke, so the process can never get stuck."),
      heading("Try it"),
      code("Start and finish it over HTTP (names as in your model)", `
curl -X POST localhost:8080/holiday -H 'Content-Type: application/json' \\
     -d '{"employee":"ravi","from":"2026-05-04","to":"2026-05-08","daysLeft":12}'
curl 'localhost:8080/usertasks/instance?user=mina&group=managers'`),
      text("The lessons on Spring Boot and on tasks show the exact addresses for your version."),
      text("Test four stories: approved, refused, too few days, and no answer for three days."),
      heading("Then make it better"),
      text("Look at a hundred finished instances. Where do they wait longest? Often not at the work, but at a person who does not know that something is waiting."),
    ],
    check: {
      question: "Which symbol fits \"the manager says yes or no\"?",
      options: ["Only a diamond", "Only a thick circle", "A user task, followed by a diamond", "A timer"],
      answer: 2,
      why: "The person works in the task. The diamond only reads the result and chooses the way.",
    },
  },
];
