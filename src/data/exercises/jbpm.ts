import type { ExerciseSet } from "../types";

export const jbpm: ExerciseSet = {
  "older-engine-api-in-depth": [
    {
      task: "Which session strategy fits a process with a timer of three days and rules that need earlier facts?",
      answer: "Per process instance. Its session, with facts and timers, is found again by the instance number.",
    },
    {
      task: "Write a listener that prints how long each process took.",
      answer: "In `beforeProcessStarted`, store the time under the instance id. In `afterProcessCompleted`, take it out, subtract and print. For long processes, read start and end from the history tables, because the memory is lost on a restart.",
    },
  ],
  "every-activity-event-and-timer": [
    {
      task: "A reminder should go out every day while a task is open, without disturbing the task. What do you draw?",
      answer: "A non-interrupting timer on the edge of the user task with `R/P1D`, leading to a mail task. It stops by itself when the task ends.",
    },
    {
      task: "Explain the difference between a terminating end and an ordinary one with two parallel branches.",
      answer: "With an ordinary end in one branch, the other goes on, and the process ends after the last. With a terminating end, everything stops at once, including open tasks.",
    },
    {
      task: "A subprocess needs `customerId` and returns `score`. What must you set?",
      answer: "Input: the parent's `customerId` to the child's variable. Output: the child's `score` to a variable of the parent. The child must declare both.",
    },
  ],
  "the-life-of-a-human-task": [
    {
      task: "Asha is ill and has five claimed tasks. What does the team lead do?",
      answer: "As business administrator, release them, so that the group sees them again, or delegate them to one person.",
    },
    {
      task: "\"Whoever wrote the request may not approve it.\" Where does this rule belong?",
      answer: "In the user task as excluded owner, with the starter's name as a variable. Hiding a button is not enough.",
    },
    {
      task: "List which buttons to show to the actual owner in state Reserved.",
      answer: "Start, release, delegate, forward, and skip if allowed. Complete comes after start.",
    },
  ],
  "storing-state-history-and-transactions": [
    {
      task: "How can you make sure that a failed later step does not undo the user's completed task?",
      answer: "Put a safe point between them, for example by marking the next step as asynchronous. The task is saved, and the job service carries on in a new transaction.",
    },
    {
      task: "Find instances that have been active for more than 30 days.",
      answer: "Select from the instance log where the status is 1 and the start is older than 30 days, then look in the node log for the node that was entered and not left.",
    },
  ],
  "jobs-errors-and-flexible-cases": [
    {
      task: "Describe the order of compensation for: reserve a room, reserve a car, charge the card. The charge fails.",
      answer: "The charge did not complete, so nothing is undone there. First cancel the car, then the room.",
    },
    {
      task: "A service is down every night for ten minutes. Which settings help?",
      answer: "An asynchronous task with enough retries and pauses that together last longer than ten minutes, plus a report when all have failed.",
    },
    {
      task: "Write the plan for a unit test of a process with a user task and a mail task.",
      answer: "Register a fake mail handler that stores what it receives. Start the process, assert that it is active and waits at the user task, complete it as the right user, then assert that the process has ended and the fake got one mail with the right address.",
    },
  ],
  "the-older-web-console": [
    {
      task: "You take over a version 6 server. List five things to look at first.",
      answer: "The repositories (clone them), the deployed versions with their descriptors, custom handlers and forms, database size with history, and the list of failed jobs. Then note who has administrator rights.",
    },
    {
      task: "Where do you change the session strategy of just one deployment?",
      answer: "In its own deployment descriptor, or in the settings given while deploying. The server's file is the default for all.",
    },
  ],
  "bpmn-symbols-in-full": [
    {
      task: "Model in words: \"We ask five suppliers. As soon as three have answered, or after a week, we decide.\"",
      answer: "A parallel multi-instance task \"Get an offer\" with the completion condition \"3 answers\", and an interrupting timer of 7 days on its edge. Both paths lead to \"Choose a supplier\".",
    },
    {
      task: "Signal, message, error or escalation? The fire alarm rings for all departments. A payment for order 12 arrives. The product no longer exists, so the subprocess must stop. The deadline is close, and a manager should know.",
      answer: "Signal, message, error, escalation.",
    },
  ],
  "talking-to-the-engine-from-outside": [
    {
      task: "Write the calls with which `mina` finds, takes and finishes task 12 in container `holiday`.",
      answer: "Add login and `Content-Type` as usual.",
      code: `
GET /queries/tasks/instances/pot-owners?user=mina
PUT /containers/holiday/tasks/12/states/claimed
PUT /containers/holiday/tasks/12/states/started
PUT /containers/holiday/tasks/12/states/completed      {"approved": true}`,
    },
    {
      task: "An order and its process must be stored together. What do you use?",
      answer: "The engine inside the same Spring application with the same transaction manager and database, or a message through an outbox.",
    },
  ],
  "finding-and-improving-processes": [
    {
      task: "Three checks pass 95%, 90% and 80% of the cases the first time. Calculate the first pass yield.",
      answer: "0.95 * 0.9 * 0.8 = 68.4%.",
    },
    {
      task: "Name three questions for an interview about \"handling complaints\".",
      answer: "\"Show me the last one you worked on.\" \"Where do you wait for others?\" \"What do you do if information is missing?\"",
    },
  ],
  "rules-forms-and-reports-in-the-older-suite": [
    {
      task: "Write a rule: customers older than 65 get a discount of 10%.",
      answer: "The second condition keeps the rule from firing again.",
      code: `
rule "Discount from 65"
when
    $c : Customer( age > 65, discount != 10 )
then
    modify( $c ) { setDiscount( 10 ) };
end`,
    },
    {
      task: "You rename the field `amount` of a class to `total`. What happens to running processes?",
      answer: "Their stored data may no longer be readable, or the value is empty. Add `total` as a new field, fill it from `amount`, and remove the old one when no old instance runs.",
    },
  ],
  "build-your-own-service-node": [
    {
      task: "Write a handler for tests that sends nothing but remembers all receivers.",
      answer: "It must still complete the item:",
      code: `
public class RememberHandler implements WorkItemHandler {
    public final List<String> receivers = new ArrayList<>();
    public void executeWorkItem(WorkItem item, WorkItemManager manager) {
        receivers.add((String) item.getParameter("To"));
        manager.completeWorkItem(item.getId(), Map.of());
    }
    public void abortWorkItem(WorkItem item, WorkItemManager manager) { }
}`,
    },
    {
      task: "Design a node \"Check credit\": name, parameters and results.",
      answer: "Name `CreditCheck`; parameters `CustomerId` (String) and `Amount` (Float or an object type for money); results `Allowed` (Boolean) and `Reason` (String).",
    },
  ],
  "when-a-step-fails-in-the-engine": [
    {
      task: "Sort into technical and business: the card is refused; the bank's server does not answer; the order has no lines; the disk is full.",
      answer: "Business: card refused, order without lines (or better: checked before the start). Technical: server and disk.",
    },
    {
      task: "A flight is booked, then the hotel says no. Draw the way back in words.",
      answer: "\"Book flight\" has a compensation event on its border, connected with \"Cancel flight\". After \"Book hotel\", a gateway leads on \"no\" to a compensation event. It starts \"Cancel flight\". Then the case ends with \"Trip not possible\".",
    },
  ],
  "from-strict-process-to-open-case": [
    {
      task: "Which form fits: a) opening a bank account, b) investigating a fraud, c) planning a wedding with fixed payments?",
      answer: "a) A strict process. b) Pieces and rules. c) A process with a free part, and a strict piece for payments.",
    },
    {
      task: "Name three things that an empty case in the engine gives you and that an email thread does not.",
      answer: "A clear owner and state for each task, dates with reminders, and a complete record that can be searched and counted.",
    },
  ],
  "your-first-process-from-zero": [
    {
      task: "Draw the process \"return a parcel\" on paper: request, label, parcel arrives, check, money back or refuse.",
      answer: "Start with the request. Service task \"send label\". An intermediate message event \"parcel arrived\", with a timer of 30 days as the other way out. User task \"check goods\". A diamond \"in order?\". Yes: \"pay back\". No: \"send back\". Then tell the customer, and end.",
    },
    {
      task: "Which variables does it need?",
      answer: "`orderId`, `customer`, `reason`, `arrivedOn`, `inOrder`, `amount`.",
    },
    {
      task: "What is wrong with a box named \"Manager\"?",
      answer: "It names a person, not work. Write a verb and an object, \"Decide on request\", and put the person into the lane.",
    },
  ],
  "what-jbpm-is-for": [
    {
      task: "Engine or simple code: sort a list; approve a loan with four people over days; send a password mail?",
      answer: "Code, engine, code or a simple queue.",
    },
    {
      task: "Name three questions that an engine can answer and ordinary code cannot easily.",
      answer: "Where is case 17 now? How long do cases wait for approval? Who decided?",
    },
  ],
  "reading-a-bpmn-diagram": [
    {
      task: "Describe in words: start, \"Check request\", a diamond \"Complete?\", yes to \"Approve\", no to \"Ask customer\" and back.",
      answer: "A request is checked. If something is missing, the customer is asked, and it is checked again. Otherwise it is approved.",
    },
    {
      task: "Draw on paper how a parcel is returned, with one task for a person and one for a system.",
      answer: "For example: parcel arrived, \"Check goods\" (person), diamond \"Fine?\", \"Refund money\" (system) or \"Send back\", end.",
    },
  ],
  "a-process-service-on-spring-boot": [
    {
      task: "A process `orders` has a variable `item`. Which call starts it?",
      answer: "`POST /orders` with `{\"item\":\"pen\"}`. The answer contains the instance's id.",
    },
    {
      task: "Which open instances are there, and how do you cancel one?",
      answer: "`GET /orders` and `DELETE /orders/{id}`.",
    },
  ],
  "tasks-for-people": [
    {
      task: "Two people open the same task. What prevents double work?",
      answer: "Claiming: after one has it, the other gets an error.",
    },
    {
      task: "Write the condition for \"the same person may not approve twice\" in words.",
      answer: "The person of the first approval is an excluded owner of the second task.",
    },
  ],
  "processes-that-run-for-weeks": [
    {
      task: "A process waits 14 days, and the server restarts on day 3. What must be stored?",
      answer: "The instance's state, open tasks and the timer. All three need a database.",
    },
    {
      task: "You change a process while 200 cases run. Name two ways.",
      answer: "Old cases finish on the old version, or you move them with a plan that maps old steps to new ones.",
    },
  ],
  "jbpm-7-in-java-code": [
    {
      task: "Which strategy: a web service with short processes without rules?",
      answer: "Per request. It scales and needs no memory between calls.",
    },
    {
      task: "Your handler does not call `completeWorkItem`. What do you see?",
      answer: "The process stays at this task for ever.",
    },
  ],
  "jbpm-7-kie-server": [
    {
      task: "Give the parts of the Maven name `com.shop:orders:1.2.0`. Why does the server need them?",
      answer: "Group, artifact, version. It loads exactly this KJAR.",
    },
    {
      task: "How do you run version 1.2.0 and 1.3.0 side by side?",
      answer: "As two containers with a common alias. New cases go to the newer one, and old ones finish.",
    },
  ],
  "from-jbpm-7-to-10": [
    {
      task: "Make a list of what you check in an old project before moving.",
      answer: "Process files, own handlers, rules, forms, the way tasks are used, open cases, reports on history tables, and rights.",
    },
    {
      task: "3,000 cases are still running. What do you plan?",
      answer: "Let both versions run, start new cases in the new one, and let the old ones finish.",
    },
  ],
  "events-gateways-and-subprocesses": [
    {
      task: "\"Wait for payment, but at most 7 days.\" Which gateway?",
      answer: "An event-based one with a message \"paid\" and a timer of 7 days.",
    },
    {
      task: "Exclusive, parallel or inclusive: \"Pack, and also gift-wrap if wished, and also insure if above 100\"?",
      answer: "Inclusive: one or several ways, depending on conditions.",
    },
  ],
  "models-people-understand": [
    {
      task: "Improve the names: \"Processing\", \"Data\", \"Check\".",
      answer: "Verb and object: \"Pack goods\", \"Enter address\", \"Check credit\".",
    },
    {
      task: "Who belongs in pools and who in lanes: customer, sales, warehouse?",
      answer: "The customer in a pool of their own, and sales and warehouse as lanes in the company's pool.",
    },
  ],
  "decisions-with-dmn": [
    {
      task: "Make a table: students pay 5, over-65s 6, others 10, children under 6 nothing.",
      answer: "Four rows with inputs age and student. With the policy \"first\", put the free one on top. With \"unique\", conditions must not overlap.",
    },
    {
      task: "Two rows fit, and the policy is \"unique\". What happens?",
      answer: "An error. Good, because the table has a contradiction.",
    },
  ],
};
