import type { Track } from "../types";
import { jbpmInDepthLessons } from "./detail/jbpm-in-depth";

export const jbpmInDepth: Track = {
  id: "jbpm-in-depth",
  title: "jBPM in depth",
  description: "The classic version 6 from the inside: every setting, the engine's tables and transactions, forms, deployments, REST, clients and background jobs.",
  lessons: jbpmInDepthLessons,
  questions: [
    { id: "jbpm-in-depth-1", question: "Which runtime strategies exist, and when do you use each?", answer: ["Singleton: one session for all, simple, but calls wait for each other. Per request: a new session for each call, fast, without shared facts. Per process instance: one session for each case, so rules see only its facts.", "Most applications begin with per process instance, or per request if no rules need the facts later."], followUp: "What do timers need in each strategy?" },
    { id: "jbpm-in-depth-2", question: "A parallel gateway has three slow web calls. Do they run at the same time?", answer: ["No. One thread moves a case, so the branches run one after another.", "Hand the calls to the executor as jobs. Then the branches wait at once, and the jobs run in several threads."], followUp: "Why does the engine not use several threads for one case?" },
    { id: "jbpm-in-depth-3", question: "How are deployment descriptors merged?", answer: ["Server, dependent KJARs, your KJAR, and what is given while deploying, in this order.", "By default, a single value of the later level wins and lists are joined. Other modes keep all, replace all, or replace all that is not empty."], followUp: "How does an administrator forbid changes?" },
    { id: "jbpm-in-depth-4", question: "What is the difference between the engine's state tables and its history tables?", answer: ["State tables hold only running cases, partly as bytes, and rows disappear at the end.", "History tables have one readable row for each case, step and value, and they stay. Use them for reports, and clean them regularly."], followUp: "Which table shows tasks for a dashboard?" },
    { id: "jbpm-in-depth-5", question: "Where does a transaction of the engine begin and end?", answer: ["Without your own, each call is one transaction, from one wait state to the next.", "With a JTA or Spring transaction around it, your tables and the engine's change together. Dispose of the engine only after it has ended."], followUp: "What goes wrong if an exception is swallowed inside a container?" },
    { id: "jbpm-in-depth-6", question: "How do you test a process?", answer: ["Start it in a unit test with the engine in memory, replace services by test handlers, and check which nodes were reached and how it ended.", "Cover every way through the drawing, all reasons for errors and the timers."], followUp: "How do you test a timer of three days?" },
    { id: "jbpm-in-depth-7", question: "A remote client gets a timeout when starting a process. May it try again?", answer: ["Not blindly. The process may have started, or the message may still be in the queue.", "Start with a correlation key from your own order number, and look it up before a second try."], followUp: "Why can the client not share a transaction with the server?" },
    { id: "jbpm-in-depth-8", question: "How does a value get from a process variable into a form and back?", answer: ["The task maps the variable to an input, and the form's data origin reads this input.", "After completion, the form's output is mapped back to the variable. Without the output, the change is lost."], followUp: "Why calculate a total again on the server?" },
  ],
};
