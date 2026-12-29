import type { Track } from "../types";
import { processModellingLessons } from "./detail/process-modelling";

export const processModelling: Track = {
  id: "process-modelling",
  title: "Process modelling in practice",
  description: "Draw how work really flows: tokens and gateways, events, pools, decision tables, workshops, and the way from a sketch to a running process.",
  lessons: processModellingLessons,
  questions: [
    { id: "process-modelling-1", question: "A parallel split is joined by an exclusive gateway. What happens?", answer: ["Every token passes the join at once, so the steps behind it run once for each branch.", "Use a parallel join, which waits for all branches and makes one token again."], followUp: "And what if an exclusive split is joined by a parallel gateway?" },
    { id: "process-modelling-2", question: "When do you use an error event, and when a gateway after the task?", answer: ["A gateway, if the task was finished and its result is only unwelcome, such as bad credit.", "An error event, if the task could not be finished at all, such as an unknown customer number."], followUp: "How do you catch errors that nobody thought of?" },
    { id: "process-modelling-3", question: "What is the difference between a message, a signal and an escalation?", answer: ["A message goes to one receiver in another pool. A signal can be heard by everybody.", "An escalation goes from a subprocess to its caller, and the subprocess may go on working."], followUp: "Why not use a message between a subprocess and its caller?" },
    { id: "process-modelling-4", question: "When does a partner need a separate pool instead of a lane?", answer: ["When nobody conducts both, for example a customer, or when the two have different numbers of cases, such as one job and forty applications.", "Then they are connected only by messages."], followUp: "How do you show a partner whose process you do not know?" },
    { id: "process-modelling-5", question: "Why should business rules not be drawn with gateways?", answer: ["Each new condition adds gateways and lines, and the same rule is drawn again in other processes.", "Put the rule into a decision table, call it from one business rule task, and let one gateway read the result."], followUp: "Which hit policy do you take for a rule with exceptions?" },
    { id: "process-modelling-6", question: "How can a process miss a message, and what do you do about it?", answer: ["It listens only while a token stands on the event. If an earlier task is still open, the message comes too early.", "Wait in a parallel branch, or use an engine that keeps early messages, and handle those that nobody fetches."], followUp: "What if the same message arrives twice?" },
    { id: "process-modelling-7", question: "How do you lead the first meeting about a process?", answer: ["Go from start to end in one go, at most eight steps, only the normal case, as it is today.", "Write exceptions, weak points and ideas on lists and treat them later. Use cards, not a computer."], followUp: "How do you find the causes of a weak point?" },
    { id: "process-modelling-8", question: "Should one process drawing cover several microservices?", answer: ["For understanding, yes, once in a workshop. For running, no, because nobody would own it, and each change needs all teams.", "Each service has its own process, and they are joined by messages or calls."], followUp: "Where does the engine run then?" },
  ],
};
