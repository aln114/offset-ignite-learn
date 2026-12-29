import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const jbpmDetail: Lesson[] = [
  {
    slug: "older-engine-api-in-depth",
    title: "The older engine API in depth",
    summary: "Start processes by a business key, listen to every step, choose a session strategy and use the ready-made services.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Many companies still run versions 6 and 7. This lesson shows the Java side of version 6 in detail. Names in newer versions differ, so check your version before you copy."),
      heading("The basic objects"),
      list(
        "`KieBase` holds the process definitions. It is expensive to build and shared by all.",
        "`KieSession` is the conversation with the engine: start processes, send signals, register helpers.",
        "`ProcessInstance` is one running case.",
      ),
      code("Start, signal, stop", `
ProcessInstance p = session.startProcess("vacation", Map.of("employee", "asha", "days", 5));
session.signalEvent("documentsArrived", data, p.getId());   // one instance
session.signalEvent("officeClosed", data);                  // everyone who listens
session.abortProcessInstance(p.getId());`),
      heading("Your own key"),
      text("Nobody remembers instance number 48213. A correlation key ties an instance to something from the business, such as an order number. It may have several parts, and no two active instances may share one."),
      code("Find it again", `
CorrelationKey key = keyFactory.newCorrelationKey("order-7001");
aware.startProcess("delivery", key, params);
ProcessInstance p = aware.getProcessInstance(key);`),
      heading("Listening"),
      text("A `ProcessEventListener` is called before and after: start and end of a process, entering and leaving a node, and a variable's change. The \"after\" of the first event can come later than the events of nodes inside, because they run within it. To build a log, write to a file as you go or at intervals. Collecting it all in memory loses everything in a crash."),
      heading("Threads"),
      text("The engine works through one instance with a single thread. A parallel gateway means \"in any order\" and not \"at the same time\". If a step waits ten seconds for another system, all others wait too. Hand long work to the job service, or let your handler start it elsewhere and report the end later."),
      heading("One session or many?"),
      text("A `RuntimeManager` gives you the right session and task service."),
      list(
        "Singleton: one session for all. Simple, but calls wait in line.",
        "Per request: a new one for each call. Scales well, but remembers no facts or timers in between.",
        "Per process instance: each instance keeps its own session. Good with rules and timers.",
      ),
      code("The usual frame", `
RuntimeEngine engine = manager.getRuntimeEngine(ProcessInstanceIdContext.get(instanceId));
try {
    engine.getKieSession().signalEvent("approved", null, instanceId);
} finally {
    manager.disposeRuntimeEngine(engine);
}`),
      text("For a new instance, use the empty context, because it has no number yet. Handlers and listeners belong in the environment, so that each new session gets them."),
      heading("Ready-made services"),
      text("Above the engine there is a layer that hides these details: a deployment service for packages, a definition service that tells what a process needs, a process service to start and signal, a query service for lists, and a user task service. They can be used from any framework."),
    ],
    check: {
      question: "Two branches after a parallel gateway call slow services directly. How long does it take?",
      options: ["As long as the slower one", "As long as both together", "No time", "It fails"],
      answer: 1,
      why: "One thread works through both. Only asynchronous work runs side by side.",
    },
  },
  {
    slug: "every-activity-event-and-timer",
    title: "Every activity, event and timer",
    summary: "Look up what each BPMN element does when it runs, how data gets in and out, and how to write any timer.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("This is a reference for the parts you can put into a process."),
      heading("Activities"),
      list(
        "Script task: a few lines of Java. Never wait here, and catch your own errors. To set a variable, call `kcontext.setVariable(name, value)`.",
        "Service task: calls something through a handler.",
        "User task: a person decides.",
        "Business rule task: runs one group of rules and goes on when none is left to run.",
        "Send and receive task: a message out, or waiting for one.",
        "Manual task: done outside; the engine does not follow it.",
        "Embedded subprocess: a group with its own borders. It ends when no branch is active, or at once with a terminating end event.",
        "Reusable subprocess (call activity): another process by its id. You may wait for it or not, and decide whether it ends together with the parent.",
        "Multi-instance: once for each entry in a list.",
        "Ad-hoc subprocess: steps without a fixed order. It is complete when a condition holds.",
        "Event subprocess: starts when an event occurs while its parent is running.",
      ),
      heading("Events"),
      list(
        "Start: none, message, timer, signal, conditional, or error inside an event subprocess.",
        "Intermediate catching: signal, timer, message, conditional.",
        "Intermediate throwing: signal, message, escalation, compensation.",
        "On the edge: the same and also error. Interrupting ones end the activity, and the others start a second path beside it.",
        "End: none, terminate, error, escalation, signal, message, compensation.",
      ),
      text("A terminating end stops the whole instance, and an ordinary end only its own branch."),
      heading("Gateways"),
      list(
        "Exclusive: the first condition that is true. If none is true and there is no default, the engine reports an error.",
        "Inclusive: all that are true. Parallel: all.",
        "Event-based: whichever event comes first wins.",
      ),
      heading("Timers"),
      code("Ways to write a time", `
500                     milliseconds; also 10s, 5m, 3h, 1d
10m###1h                first after 10 minutes, then each hour
P3D   PT2H30M           three days; two and a half hours
R/PT1H   R5/PT10M       every hour for ever; five times, ten minutes apart
2027-03-01T09:00:00Z    one moment
0 0/15 * * * ?          a cron expression: every 15 minutes
#{waitingTime}          the value of a process variable`),
      text("Give the time zone. A timer that repeats needs an end, or it goes on until its activity ends."),
      heading("Data"),
      text("Every process, subprocess and task may have variables. A task sees only what you map to it: process variable to task input, and task result back to a process variable. `#{name}` puts a value into a text, for example into an email address. Global values are shared by everything in a session, so use them for services and not for data of one case."),
      note("On entry and on exit of a node, you can run a small script. Use it rarely, because the picture does not show it."),
    ],
    check: {
      question: "Which timer runs exactly five times, ten minutes apart?",
      options: ["`PT10M`", "`R/PT10M`", "`R5/PT10M`", "`5###10m`"],
      answer: 2,
      why: "R is for repeat, the number says how often, and PT10M is the pause.",
    },
  },
  {
    slug: "the-life-of-a-human-task",
    title: "The life of a human task",
    summary: "Follow a task through all its states, know who may do what, and handle deadlines, delegation and comments.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A task for people is a little process of its own."),
      heading("States"),
      code("From new to finished", `
Created -> Ready -> Reserved -> InProgress -> Completed
                                           -> Failed
any open state -> Suspended -> back
Ready or Reserved -> Obsolete (skipped)
                  -> Exited (the process no longer needs it)
nobody could be given it -> Error`),
      list(
        "Several possible people or a group: the task is Ready until somebody claims it.",
        "Exactly one person: it is Reserved for them at once.",
      ),
      heading("Actions"),
      list(
        "`claim` and `release`: take it, give it back to all.",
        "`start`, `stop`, `complete`, `fail`.",
        "`delegate`: someone else shall do it. `forward`: the same, and I am no longer a possible owner.",
        "`skip`: only if the task allows it.",
        "`suspend` and `resume`.",
        "`nominate`: an administrator names possible owners for a task that has none.",
      ),
      heading("Who may do what"),
      list(
        "Possible owners may claim, and the actual owner may work on it and finish it.",
        "Business administrators may nearly always act, for example release a task of someone who is ill.",
        "Stakeholders are interested in the result, and the starter began the case.",
        "Excluded owners must not take it. Use this for the rule that nobody approves their own request.",
      ),
      text("A call that the state or the role does not allow ends in an error, so show only the buttons that are possible."),
      heading("Where people come from"),
      text("The engine does not store people. A callback answers three questions: does this user exist, does this group exist, which groups does a user belong to? It may ask a directory or a database. An unknown name puts the task into the error state or leaves it to the administrators."),
      heading("Data, comments, deadlines"),
      text("Inputs are what the person sees. The result goes back as a map when they finish. Comments and files stay with the task. Drafts can be saved without finishing."),
      text("A deadline can remind (send a message) or reassign (give it to others), and it can count \"not started\" or \"not completed\". The mail text may contain values from the task."),
      note("If the process is cancelled, its open tasks end by themselves. Do not delete them in the database."),
    ],
    check: {
      question: "A task has two possible owners and nobody has claimed it. What is its state?",
      options: ["Reserved", "Ready", "InProgress", "Created for ever"],
      answer: 1,
      why: "Ready means that it may be claimed. Reserved comes after that.",
    },
  },
  {
    slug: "storing-state-history-and-transactions",
    title: "State, history and transactions",
    summary: "Know what is stored and when, read the history tables, and decide what happens in one transaction.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A process that runs for weeks must survive a restart."),
      heading("What is stored"),
      text("The engine turns the state of an instance into bytes and writes them in one row, together with the session and work items. It does so at safe points: when a call to the engine has finished everything it could do and all branches wait. If something fails before that, everything goes back to the last safe point."),
      text("So these calls are the units: start, signal, complete a work item, a timer going off."),
      list(
        "Only the present state is there. History is written separately.",
        "Variables should be small and serializable. Better store an id than a whole document. Other storage plug-ins can keep an object in its own table.",
        "Rows have version numbers. If two calls change the same instance at once, one gets an optimistic lock error and must try again.",
      ),
      heading("History"),
      text("Three tables tell the past:"),
      list(
        "One row per process instance: definition, start, end, state, who started it, parent, outcome.",
        "One row for entering a node and one for leaving it.",
        "One row for each change of a variable.",
      ),
      code("How long do instances take?", `
select processid, avg(end_date - start_date) as average, count(*)
from processinstancelog
where status = 2          -- completed
group by processid;`),
      text("States are numbers: 0 pending, 1 active, 2 completed, 3 aborted, 4 suspended. The history can also be sent to a queue and written later, so the process does not wait. Clean it regularly, because it only grows."),
      heading("Transactions"),
      text("Without anything else, each call is a transaction of its own. If your code begins one, the engine joins, and your own table and the process are saved together or not at all."),
      code("All or nothing", `
@Transactional
void placeOrder(Order order) {
    orders.save(order);
    processService.startProcess(DEPLOYMENT, "delivery", Map.of("orderId", order.id()));
}`),
      text("In an application server, the container can be in charge. Then tell the engine so, or it will try to end a transaction that does not belong to it."),
      text("A call to a web service cannot be undone by a rollback. Make it repeatable, or plan a compensation."),
      note("Locking in the database instead of version numbers is possible. Choose it when many calls hit the same instance, and expect waiting."),
    ],
    check: {
      question: "A script fails in the third step, right after a task was completed. What does the engine keep?",
      options: ["Everything up to the third step", "The state before the task was completed", "Nothing at all", "Only variables"],
      answer: 1,
      why: "The whole call from completing the task to the next waiting point is one unit.",
    },
  },
  {
    slug: "jobs-errors-and-flexible-cases",
    title: "Jobs, errors and flexible cases",
    summary: "Run work in the background, tell technical from business errors, and model work without a fixed order.",
    level: "advanced",
    minutes: 10,
    body: [
      text("The straight path is the easy part. These tools handle the rest."),
      heading("The job service"),
      text("Jobs are stored in a table and carried out by background threads. So they survive a restart."),
      list(
        "A command gets a context with parameters and returns results.",
        "If it fails, it is tried again, three times by default, and then marked as an error. An administrator can look at the reason and start it again.",
        "Settings: number of threads, retries and how often to look for work.",
        "A job can plan its next run, for example to clean the history each night.",
      ),
      code("A command", `
public class SendInvoice implements Command {
    public ExecutionResults execute(CommandContext ctx) {
        String orderId = (String) ctx.getData("orderId");
        // send it; this must be safe to repeat
        ExecutionResults results = new ExecutionResults();
        results.setData("sent", true);
        return results;
    }
}`),
      text("With an asynchronous handler, a service task becomes a job without a change in the picture. The process waits until the job reports back."),
      heading("Two kinds of error"),
      list(
        "Technical: a server does not answer, the disk is full. The business does not care how. Retry, and then tell an administrator.",
        "Business: the customer has no credit. This belongs in the picture as an error event with its own path.",
      ),
      text("Three places to react: in the handler (catch it, and signal an event), with an error event on the edge or an event subprocess, or in a listener for everything that remained. An error thrown in a script and caught nowhere undoes the whole call."),
      text("An escalation is milder than an error: something needs attention, and the work may go on. Compensation undoes completed steps by calling the activity connected to each, last one first."),
      heading("Your own kinds of task"),
      text("Describe a task with a name, an icon, inputs and results, and register a handler under the same name. Teams can offer them in a common catalogue. Several are ready-made: email, REST, web service, log, file copy, command line, archive and data transformation."),
      code("The handler", `
public void executeWorkItem(WorkItem item, WorkItemManager manager) {
    String to = (String) item.getParameter("To");
    manager.completeWorkItem(item.getId(), Map.of("messageId", mail.send(to)));
}`),
      text("A handler that ends without `completeWorkItem` leaves the process waiting. That is right if the answer comes later, and otherwise a frequent mistake."),
      heading("Work without a fixed order"),
      text("A hospital case does not follow a line. Mix: a fixed frame, an ad-hoc part with steps that people start when needed, rules that suggest or start steps, and events for surprises. Put changing decisions into rules, so that the picture stays simple. Ask: who should know the next step, the process or the person?"),
      note("Test each path as a unit: start the process with fake handlers, then check which nodes were passed, whether it ended and which values the variables have."),
    ],
    check: {
      question: "The credit check says \"not enough credit\". What should the model do?",
      options: ["Retry three times", "Follow a business path drawn in the process", "Write a stack trace", "Stop the server"],
      answer: 1,
      why: "The answer is correct and expected. The business decides what happens next.",
    },
  },
  {
    slug: "the-older-web-console",
    title: "The older web console and its tools",
    summary: "Find your way through repositories, designer, forms, dashboards, remote access and deployment of a version 6 installation.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Version 6 comes with a large web application in which a team can draw, test, publish and watch processes."),
      heading("Where things are kept"),
      list(
        "Organisational units own repositories. A repository is a Git repository, so you can clone it. It contains projects, and each has packages with files.",
        "Files have versions, comments, tags and a history. Two people editing at the same time are warned.",
        "Roles, such as administrator, developer, analyst, user and manager, decide what somebody sees. Rights can also be set for each unit, repository and project.",
        "The project editor sets the Maven name and version, dependencies, bases and sessions.",
        "\"Build and deploy\" makes a KJAR, stores it in the Maven repository and starts it.",
        "Managed repositories have a development and a release branch. Promoting changes and publishing a version are themselves processes with approval.",
      ),
      heading("Drawing and forms"),
      list(
        "The data modeller creates Java classes with fields and annotations, without code.",
        "The designer checks the drawing, shows errors, imports and exports, saves local copies, and can simulate: how many cases, how long each step takes, what it costs, and where people wait.",
        "The form tool makes a form from the variables of a task. You can arrange fields, add rules and formulas, put one form or a table of them inside another, and accept files. A form maps each field to an input and an output.",
      ),
      heading("Working and watching"),
      list(
        "Lists show definitions, instances, tasks and jobs. Instances can be signalled or aborted, and the picture shows the way taken.",
        "Task lists have a calendar, comments and delegation. A user may add a task outside any process.",
        "Dashboards show numbers over time from the history tables. You can build your own from queries: a source, key figures, charts and filters.",
      ),
      heading("From outside"),
      list(
        "REST: start, signal, complete tasks, read the history. A Java client hides the addresses.",
        "JMS: the same commands through queues, which allows transactions.",
        "Your own classes in parameters need the name of the deployment, so that the server can find them.",
        "Calls run as the user who logs in. Do not switch that off.",
      ),
      heading("Settings for each deployment"),
      text("A file named `kie-deployment-descriptor.xml` in `META-INF` holds: session strategy, persistence, kind of history, handlers, listeners, storage plug-ins and required roles. There is one for the server, one in the KJAR and one given while deploying, and they are merged according to a chosen mode."),
      heading("Fitting into your world"),
      text("The engine can be embedded with plain Java, CDI, Spring, EJB or OSGi, and is added through Maven. An Eclipse plug-in offers an editor, a project wizard and views for running instances and history. For high availability, several servers share a database, and a coordinating service keeps their Git repositories the same."),
      note("These tools changed a lot. Version 7 split the console from the KIE Server, and today people draw in VS Code or on the web. Use this lesson to understand an old installation and not to start a new one."),
    ],
    check: {
      question: "What does \"build and deploy\" produce?",
      options: ["A picture", "A KJAR with a Maven name and version", "A database", "A user group"],
      answer: 1,
      why: "The package can be installed on other servers under exactly this version.",
    },
  },
  {
    slug: "bpmn-symbols-in-full",
    title: "BPMN symbols in full",
    summary: "Read message flows between companies, all event types, loops, transactions, choreographies and case diagrams.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("You know the common symbols. In diagrams from other companies you will meet the rest."),
      heading("Collaboration"),
      list(
        "A pool is one participant with its own process. A closed pool hides what happens inside.",
        "The sequence flow, a solid line, stays inside a pool. The message flow, a dashed line, goes between pools.",
        "Each pool has its own instances. Say how a message finds the right one, for example by an order number.",
        "Two pools that wait for each other's message can block for ever. Add a timer.",
      ),
      text("A conversation diagram shows only who talks to whom. A choreography diagram shows the order of exchanges without a central part. Each box is a message between two partners."),
      heading("Data and notes"),
      text("A sheet of paper is a data object, a cylinder a data store that lasts. Dotted lines connect them. They explain, but do not control the order. A bracket is a comment, and a dashed frame groups things."),
      heading("Markers on a task"),
      list(
        "A curved arrow: repeat until a condition is met. Three vertical lines: many at the same time. Three horizontal lines: one after the other.",
        "A tilde: ad hoc. A plus: a subprocess. Two arrows pointing left: compensation. A thick border: calls something defined elsewhere.",
      ),
      heading("More events"),
      list(
        "Link: jumps to another place in the same process. Useful on large pages.",
        "Cancel: only in a transaction, which has a double border. It undoes completed steps and then goes on along the cancel path.",
        "Multiple: one of several. Parallel multiple: all of them.",
        "Conditional: when something becomes true.",
        "Signal is like a radio, everybody can hear it. A message is like a letter to one. An error always ends its scope. An escalation need not.",
      ),
      text("Thin circle: start. Double circle: in the middle. Thick circle: end. A dashed circle does not interrupt. A filled symbol throws, an empty one catches."),
      heading("Complex decisions"),
      text("Three out of five offers are enough? A complex gateway or a multi-instance task with a completion condition says that. Explain it in words beside it. A conditional flow, with a small diamond at its beginning, leaves a task without a gateway. Avoid it if readers are not experts."),
      heading("Work without a line: CMMN"),
      text("A second notation describes cases. A folder contains tasks that may be done. Stages group them, milestones mark a result, and small diamonds on the edge are entry and exit conditions: \"when the report is there and the doctor agrees\". A dashed border means that people may add it. Use BPMN when the process knows the way, CMMN when people do, and DMN for rules. They can call each other."),
      heading("A good picture"),
      text("Left to right, one main path, no crossing lines, tasks as \"verb and object\", gateways as questions, results at the arrows. More than about ten elements? Use subprocesses."),
      note("Show the picture to someone who was not there. If they can tell the story, it is good."),
    ],
    check: {
      question: "Which line may cross the border between two pools?",
      options: ["Sequence flow", "Message flow", "Both", "None"],
      answer: 1,
      why: "Different participants are not controlled by each other. They only send messages.",
    },
  },
  {
    slug: "talking-to-the-engine-from-outside",
    title: "Talking to the engine from outside",
    summary: "REST, messages and Java clients for jBPM 6 and 7, with deployment, security and Spring, and when to choose each.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Other programs start processes, finish tasks and ask about the state. There are several doors."),
      heading("Three doors"),
      list(
        "REST: every language can use it. Good for screens and simple calls.",
        "JMS messages: the call waits in a queue if the engine is down, and can belong to a transaction.",
        "The Java client: hides both behind Java interfaces.",
      ),
      heading("REST in version 7 (KIE Server)"),
      code("The most used addresses, below /kie-server/services/rest/server", `
GET  /containers                                              what is deployed?
PUT  /containers/{id}                                         deploy a KJAR
POST /containers/{id}/processes/{process}/instances           start, body = variables
GET  /queries/processes/instances?status=1                    active instances
GET  /queries/tasks/instances/pot-owners?user=mina            tasks mina may take
PUT  /containers/{id}/tasks/{task}/states/claimed             take it
PUT  /containers/{id}/tasks/{task}/states/completed?auto-progress=true     finish, body = result
POST /containers/{id}/processes/instances/{pid}/signal/{name} send a signal
DELETE /containers/{id}/processes/instances/{pid}             abort`),
      text("In version 6, similar calls lay below `/jbpm-console/rest`: `/runtime/{deployment}/process/{id}/start`, `/task/query`, `/task/{id}/claim`, `/history/instances`. Variables were passed as `map_name=value`."),
      text("State numbers: 0 pending, 1 active, 2 completed, 3 aborted, 4 suspended. Use `page` and `pageSize` with lists."),
      heading("Java client"),
      code("KIE Server client", `
KieServicesConfiguration conf = KieServicesFactory.newRestConfiguration(url, user, password);
conf.setMarshallingFormat(MarshallingFormat.JSON);
KieServicesClient client = KieServicesFactory.newKieServicesClient(conf);

ProcessServicesClient processes = client.getServicesClient(ProcessServicesClient.class);
Long id = processes.startProcess("holiday_1.0.0", "holiday", Map.of("employee", "ravi"));

UserTaskServicesClient tasks = client.getServicesClient(UserTaskServicesClient.class);
for (TaskSummary t : tasks.findTasksAssignedAsPotentialOwner("mina", 0, 10))
    tasks.completeAutoProgress("holiday_1.0.0", t.getId(), "mina", Map.of("approved", true));`),
      text("Your own classes in variables must be known to both sides, and to the client through `conf.addExtraClasses(...)`."),
      heading("Messages"),
      text("Requests go to the queue `KIE.SERVER.REQUEST`, and answers come back on `KIE.SERVER.RESPONSE` with a correlation number. If the client sends within a transaction, the start happens only when the transaction succeeds. Expect a message twice: use a business key and check whether an instance with it exists."),
      heading("Deployment"),
      text("A deployment is named group, artifact and version, such as `app:holiday:1.0.0`. It has a strategy: one session for all (`SINGLETON`), one for each request (`PER_REQUEST`), one for each instance (`PER_PROCESS_INSTANCE`). `kie-deployment-descriptor.xml` holds this, handlers, listeners and roles. Running instances stay with their version. An alias lets clients call \"holiday\" without a number."),
      heading("Who are you?"),
      text("The login of the HTTP request should be the acting user. The setting that lets a client name another user is only for trusted systems. Groups come from a user group callback: a file, a database or LDAP. The engine asks it for each task."),
      heading("Inside your own Spring application"),
      code("The engine as a library (version 7 starter)", `
<dependency>
  <groupId>org.kie</groupId>
  <artifactId>kie-server-spring-boot-starter</artifactId>
</dependency>`),
      text("You then inject `ProcessService`, `UserTaskService`, `RuntimeDataService` and `DeploymentService`. They take part in `@Transactional`: starting the process and saving your order happen together or not at all."),
      heading("Doing work outside"),
      text("A step \"call this web service\" is a work item handler. A service repository offers ready handlers for mail, REST, Git and more, with a definition for the palette. Apache Camel can connect the engine with a hundred other systems."),
      text("Long calls belong into an async handler: the job is stored, a worker does it, and failed ones are tried again."),
      note("Versions 8 and later work differently: each process gets its own REST addresses. See the lesson on version 10."),
    ],
    check: {
      question: "The engine is down for five minutes. Which door loses no requests without extra work?",
      options: ["REST", "Messages in a queue", "The web console", "A direct Java call"],
      answer: 1,
      why: "The queue keeps them until the engine is back.",
    },
  },
  {
    slug: "finding-and-improving-processes",
    title: "Finding and improving processes",
    summary: "Interview people, compare notations, measure where time is lost, and choose the right amount of software.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A perfect engine with a bad process makes mistakes faster. So first understand the work."),
      heading("Finding out what really happens"),
      list(
        "Talk to the people who do the work, not only to their managers. Watch a real case.",
        "Ask for the last case that went wrong. Exceptions are where the money is.",
        "Write down who, what, with which tool, how long, how often.",
        "Draw first the way when all goes well. Add exceptions one by one.",
        "Show the drawing to everybody, and let them walk through it with a pencil.",
      ),
      heading("Two drawings"),
      text("The strategic one has at most about ten steps, fits on a page and leaves out exceptions. The operational one is exact: every role with its own view, every wait and every mistake. One big pool for the whole company looks tidy, but each participant sees and controls only their own part."),
      heading("Where is the time lost?"),
      code("Measure instances", `
lead time          from start to end                     9 days
working time       hands on the case                     40 minutes
waiting            the rest                              nearly all
first pass yield   cases without a loop back             62%`),
      text("With these numbers, a quicker form saves little, but fewer loops back and shorter waiting save days. Several checks in a row multiply: with 90%, 80% and 85% passing the first time, only 61% go through without a loop."),
      text("Ask of every step: does the customer need it? Can it happen at the same time as another? Can a rule decide the simple cases? Can we ask for everything once?"),
      heading("Dashboards"),
      text("A business activity monitor shows open instances, waiting tasks for each group, and time for each step. It reads the history tables, so it does not disturb the engine. Choose few numbers, and one owner for each. Simulation plays a thousand invented cases through the model and shows where queues grow, if your estimates are good."),
      heading("Other notations"),
      list(
        "EPC (event-driven process chain): events and functions in turn, joined by \"and\", \"or\", \"xor\". Common in older German and SAP projects. An event before each function makes them long.",
        "UML activity diagram: familiar to developers, similar to BPMN, but few events and no exchange between companies.",
        "Flow chart: simple steps for one program.",
        "CMMN: cases without a fixed order. DMN: decisions.",
      ),
      heading("How much software?"),
      list(
        "No engine: few cases, simple steps. A checklist is fine.",
        "Low-code tools: quick for small forms. Danger: business logic hides in clicks that nobody can test or compare.",
        "A model for developers: the drawing is code in Git, with tests, and special steps are written in Java.",
        "A full suite with a web designer: when experts maintain rules themselves, with a clear way to production.",
      ),
      text("The dream that experts draw and no developer is needed has rarely come true. The drawing's true value is that both sides look at the same picture."),
      heading("Bringing it to people"),
      text("Begin with one process that hurts, is not the most critical, and can show success in three months. Agree on a short style guide: names, colours, size. Train a few people well, and let them help the others. A picture that is not used in daily work is out of date after a year."),
    ],
    check: {
      question: "A case takes 9 days, and the work on it 40 minutes. What do you attack first?",
      options: ["The typing speed", "The waiting between the steps", "The colour of the form", "The server"],
      answer: 1,
      why: "Even if the work took no time at all, the customer would still wait 9 days.",
    },
  },
  {
    slug: "rules-forms-and-reports-in-the-older-suite",
    title: "Rules, forms and reports in the older suite",
    summary: "What surrounds the engine in version 6 and 7: rules in DRL, MVEL expressions, data models, forms, dashboards and planning.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The older suite is more than an engine. A project there may contain all of these parts."),
      heading("Rules"),
      code("A rule in DRL", `
package shop
import shop.Order

rule "Large order needs a check"
    ruleflow-group "checks"
    salience 10
when
    $o : Order( total > 1000, !checked )
then
    modify( $o ) { setNeedsCheck( true ) };
end`),
      text("`when` looks for facts in working memory, `then` acts. A rule fires for every match. `modify` tells the engine that a fact changed, so other rules may fire. A rule that changes its own condition can run in a circle. `no-loop` stops only the direct case. `salience` gives an order, but good rules do not need one."),
      text("A rule task in the process starts the group `checks`. Facts must be put into the session first, and the session must be the same one."),
      heading("Expressions"),
      text("Conditions and scripts can be written in Java or in MVEL, a short expression language. In MVEL, `order.customer.name` calls the getters. `#{employee}` in a task's name or owner is replaced when the task is made. Keep scripts to one line, and put more into a class with tests."),
      heading("Data model"),
      text("The data modeler makes simple Java classes with fields, relations and annotations. You can also bring a JAR with your own classes. Classes that are stored inside a running process must stay readable: new fields are fine, removed or renamed ones break old instances."),
      heading("Forms"),
      text("A form belongs to the start of a process or to a task. It is made from the variables and has fields, rows, formulas (`= {price} * {count}`), checks and forms inside forms for lists. For real applications, most teams build their own screens and use only the API."),
      heading("Who is allowed?"),
      text("Roles such as `admin`, `developer`, `analyst`, `user` and `manager` decide what somebody sees in the console. Groups for tasks are a different thing. The login comes from the server, a file or LDAP."),
      heading("Reports"),
      text("The engine writes history tables: `ProcessInstanceLog`, `NodeInstanceLog`, `VariableInstanceLog`, `AuditTaskImpl`. Dashboards read them."),
      code("Average hours per process", `
select processid, count(*), avg(extract(epoch from (end_date - start_date)) / 3600) as hours
from processinstancelog
where status = 2 and start_date > now() - interval '30 days'
group by processid`),
      text("The columns differ slightly between versions, so look at your own table first. The tables grow without an end, so plan a cleaning job."),
      heading("Two people, one instance"),
      text("Each row has a version number (`OPTLOCK`). If two threads change the same instance, one gets an `OptimisticLockException`. An interceptor tries again. Often the cause is a wrong strategy: use one session for each process instance."),
      heading("Work items from a shop"),
      text("A handler has a definition with name, parameters, results and icon, and a Java class. A repository offers finished ones. A handler must call `completeWorkItem` or `abortWorkItem`, or the process waits for ever."),
      heading("Planning"),
      text("OptaPlanner, now continued as Timefold, searches for good plans, such as shifts or routes. You give hard rules, which must hold, and soft ones, which should. It improves a first plan until the time is over. The best result is not guaranteed."),
    ],
    check: {
      question: "A process hangs after a service step although the work was done. What is the likely cause?",
      options: ["The rule has no `salience`", "The handler never called `completeWorkItem`", "The form has no title", "The dashboard is off"],
      answer: 1,
      why: "The engine waits for this call. For slow work, a callback or an async command makes it later.",
    },
  },
  {
    slug: "build-your-own-service-node",
    title: "Build your own service node",
    summary: "Add a shape such as \"Send notification\" to the palette, write the code behind it, and share it with other teams.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("\"Service task, class so-and-so, operation x, parameter y\" is not what an analyst wants to see. \"Send notification\" with the fields From, To and Text is. You can add such a shape."),
      heading("What and how"),
      list(
        "The definition says what: a name, parameters, results, an icon. No code.",
        "The handler says how: a Java class that does the work. It keeps no data of a case.",
      ),
      text("So a test can use another handler for the same drawing."),
      heading("The definition"),
      code("src/main/resources/META-INF/Shop.wid", `
import org.drools.core.process.core.datatype.impl.type.StringDataType;
[
  [
    "name" : "Notification",
    "parameters" : [
      "From" : new StringDataType(),
      "To" : new StringDataType(),
      "Message" : new StringDataType(),
      "Priority" : new StringDataType()
    ],
    "results" : [ "MessageId" : new StringDataType() ],
    "displayName" : "Notification",
    "icon" : "icons/notification.gif"
  ]
]`),
      text("The icon has 16 x 16 points, GIF or PNG. In the workbench, put the definition into the project. In Eclipse, also name the file in `META-INF/drools.rulebase.conf`:"),
      code("Keep the normal nodes too", `
drools.workDefinitions = Shop.wid WorkDefinitions.conf`),
      text("Without the second name, only your own nodes remain in the palette."),
      text("In the drawing's file, the shape is a task with a name for the handler: `<task name=\"Tell the customer\" tns:taskName=\"Notification\">`."),
      heading("Connect the data"),
      text("In the drawing, map a variable to each parameter, such as `customerMail` to `To`, and the result `MessageId` to a variable. \"Wait for completion\" says whether the case waits until the handler reports back."),
      heading("The handler"),
      code("Three steps", `
public class NotificationHandler implements WorkItemHandler {
    private final MailGateway mail;
    public NotificationHandler(MailGateway mail) { this.mail = mail; }

    @Override
    public void executeWorkItem(WorkItem item, WorkItemManager manager) {
        String to = (String) item.getParameter("To");                       // 1 read
        String text = (String) item.getParameter("Message");
        String id = mail.send(to, text);                                    // 2 do
        manager.completeWorkItem(item.getId(), Map.of("MessageId", id));    // 3 report
    }

    @Override
    public void abortWorkItem(WorkItem item, WorkItemManager manager) {
        manager.abortWorkItem(item.getId());
    }
}`),
      text("If you forget step 3, the case waits for ever."),
      code("Register it before the start", `
session.getWorkItemManager().registerWorkItemHandler("Notification", new NotificationHandler(mail));`),
      text("On a server, do this in the deployment descriptor. If no handler has this name, you get \"Could not find work item handler for Notification\"."),
      text("The engine waits while `executeWorkItem` runs. If the work takes more than a moment, give it to a job or a queue, and complete the item later from there with the id."),
      heading("Opening and closing"),
      text("A handler with a connection can implement:"),
      list(
        "`Closeable`: it is closed together with its session.",
        "`Cacheable`: the runtime manager keeps it and uses it again. Then it must repair itself. If a connection is broken and cannot be renewed, it must remove itself from the cache.",
      ),
      heading("Ready ones"),
      text("Handlers for service, send and receive tasks are there, and also for email, files, archives, running a command, FTP, REST and web services. Look there first."),
      heading("Share it"),
      text("A service repository is a folder on a web server or a disk:"),
      code("Layout", `
repository/
  index.conf                 one folder name on each line
  Notification/
    Notification.wid         older: Notification.conf
    notification.gif
    index.html               what it does and its parameters
    lib/notification.jar`),
      text("The definition gets a few more entries: `category`, `defaultHandler`, `documentation` and `dependencies`. In the drawing tool or in Eclipse, enter the address, choose the service, and definition, icon and JARs are copied. Eclipse can register the default handler too."),
      note("Import only from places that you trust. A service brings code that runs inside your engine."),
    ],
    check: {
      question: "A case stands still in the node \"Notification\", and there is no error. What is the most likely reason?",
      options: ["The icon is missing", "The handler never called `completeWorkItem`", "The parameter names are in English", "The case is finished"],
      answer: 1,
      why: "Without the report, the engine believes that the work goes on.",
    },
  },
  {
    slug: "when-a-step-fails-in-the-engine",
    title: "When a step fails in the engine",
    summary: "Tell technical from business exceptions, wrap handlers so that a drawing can react, and read the engine's error object.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A service is down at 3 a.m. Shall the case die, wait, try again or go another way? You must decide this before it happens."),
      heading("Two kinds"),
      list(
        "Technical: the network, a null value, a full disk. The customer does not care about the reason.",
        "Business: the address does not exist, the goods are sold out, the applicant is under 18. The business has a rule for it.",
      ),
      text("Draw the business ones. They are part of the process, everybody can see them, and you can count them. They are likely where you work with outside partners, where input cannot be fully checked, and where law or company policy sets limits. Handle the technical ones in code or in one common place, or the drawing becomes a net of error arrows."),
      heading("Scripts are the weak place"),
      text("If a script, an entry or an exit action throws, the call that moved the case fails with a `WorkflowRuntimeException`. The case cannot be repaired inside the engine. With a transaction, all goes back to the last stored state."),
      text("So a script should only work with variables. No database, no web service. Those belong in a handler."),
      code("Find out what happened", `
try {
    session.startProcess("order", params);
} catch (WorkflowRuntimeException e) {
    log.error("case " + e.getProcessInstanceId() + " of " + e.getProcessId()
            + " at " + e.getNodeName() + " (" + e.getNodeId() + "), variables "
            + e.getVariables(), e.getCause());
}`),
      text("The case with this number may not exist in the database, for example when the start itself failed. Variables can contain private data, so think before you write them into a log."),
      heading("Handlers: tell the drawing"),
      text("Wrap your handler, and an exception becomes an event in the case:"),
      code("A decorator around the real handler", `
SignallingTaskHandlerDecorator safe =
        new SignallingTaskHandlerDecorator(new StockHandler(client), "Error-stock");
safe.setWorkItemExceptionParameterName("problem");
session.getWorkItemManager().registerWorkItemHandler("Stock", safe);`),
      text("In the drawing, an event subprocess begins with an error event that has the code `stock`. It gets the work item, and in its parameter `problem` is the exception."),
      text("The name of the event is a trap:"),
      list(
        "For an error: `Error-` and the code.",
        "For a signal: just the name of the signal.",
      ),
      text("`LoggingTaskHandlerDecorator` only writes a log entry and lets the case go on. Use it when a step may fail without harm."),
      heading("Error or signal?"),
      list(
        "After an error event, the case is interrupted. The subprocess runs, and then the case ends as aborted.",
        "After a signal, the subprocess runs, and the case can go on.",
      ),
      text("If the service may be back in ten minutes, use a signal or a job with retries. If the case has no sense any more, use an error."),
      heading("Write your own"),
      code("Order matters", `
public void executeWorkItem(WorkItem item, WorkItemManager manager) {
    try {
        manager.completeWorkItem(item.getId(), Map.of("Left", client.stock(item.getParameter("Article"))));
    } catch (IOException e) {
        session.signalEvent("stockDown", e.getMessage(), item.getProcessInstanceId());   // first
        manager.abortWorkItem(item.getId());                                             // then
    }
}`),
      text("First the signal, then complete or abort. These two continue the case, and it may then already have ended, so that the signal reaches nobody."),
      text("Three questions for every handler:"),
      steps(
        "Do you catch the right exceptions, not more and not fewer?",
        "Is the item completed or aborted afterwards, or will something try again?",
        "Is a log entry enough, or must a person or another system know?",
      ),
      heading("What BPMN offers"),
      list(
        "An error end event throws, and an error event on the border of a subprocess catches. It can carry data.",
        "An escalation informs without ending.",
        "Compensation: a task has a partner that undoes it, such as \"book\" and \"cancel booking\". A compensation event starts the partners of all completed tasks. Mark the partner as \"for compensation\"; it stands outside of the normal flow.",
      ),
      note("Never catch an exception and complete the item as if all was good. The case then goes on with a lie."),
    ],
    check: {
      question: "A service is called by a handler with a decorator and the text `stock`. The error start event with the code `stock` never reacts. Why?",
      options: ["The handler is too fast", "For an error, the name must be `Error-stock`", "Error events are not supported", "The case is a subprocess"],
      answer: 1,
      why: "Without the front part, the engine looks for a signal called `stock`.",
    },
  },
  {
    slug: "from-strict-process-to-open-case",
    title: "From strict process to open case",
    summary: "Three steps from a fixed flow to work that people arrange themselves, with a health plan and a support desk as examples.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A machine that makes screws always does the same. A doctor does not. Many jobs lie between the two."),
      heading("Why one large drawing fails"),
      text("Take a patient with high blood pressure. You could draw every possible exam, every return and every exception. The drawing would have hundreds of arrows, and next week a doctor needs one more. People with special knowledge do not want to be led by hand. But the firm still needs to know what was done, who did it and what is late."),
      heading("Step 1: a free part inside a process"),
      code("A care plan", `
start -> measure blood pressure -> decide the treatment
      -> [ free part:  give medicine | talk about food | repeat the measurement | ask a specialist ]
      -> final talk -> end`),
      text("Beginning and end are fixed. The middle is an ad-hoc subprocess. The nurse starts what is needed, some of it twice, some never, and may add a task that nobody planned. A condition says when the middle is done: pressure is normal for three visits."),
      heading("Step 2: only pieces"),
      text("A help desk for internet problems has no line from start to end. It has a box of small processes: \"test the line\", \"send a technician\", \"replace the router\", \"call back\". Each has its own start. The person at the desk chooses. Rules can start one on their own: if three neighbours report the same, open \"area failure\"."),
      heading("Step 3: no drawing at all"),
      text("You start an empty case and add only tasks while working:"),
      code("Everything while it runs", `
long id = session.startProcess("emptyCase", Map.of("customer", "Mina")).getId();
DynamicUtils.addDynamicWorkItem(session.getProcessInstance(id), session, "Human Task",
        Map.of("TaskName", "Call the customer", "ActorId", "ravi"));`),
      text("Even then the engine gives you something: task lists, dates, reminders, forms, and a full record of who did what. That is what separates it from a chat group."),
      heading("How to choose"),
      list(
        "Same way in more than about four of five cases: a normal process.",
        "The same goal, but a varying way: a process with a free part.",
        "Every case is different: pieces and rules.",
      ),
      text("Do not choose for the whole firm. Even a free case has strict pieces. A payment always needs two signatures."),
      text("Look at the record after some months. If people do the same three things in the same order in most cases, draw them as a process."),
      heading("How version 6 grew"),
      text("Older projects mention these names and versions:"),
      list(
        "6.0: the browser tools were rewritten, with Git behind them. Processes are delivered as KJARs through Maven. The runtime manager came, and a remote interface.",
        "6.1: more in the drawing tool and the forms, better handling of repositories.",
        "6.2: a public set of services for your own applications, deployment descriptors, asynchronous continuation, jobs that repeat, managed repositories.",
      ),
      text("The family: Drools for rules, jBPM for processes, OptaPlanner for planning such as shifts and routes. UberFire is the frame of the web pages. The common programming interface is called KIE."),
      note("Free does not mean without rules. Decide which tasks must be done before a case may be closed, and let the engine check it."),
    ],
    check: {
      question: "In a free part, a nurse never starts \"ask a specialist\". What happens?",
      options: ["The case is stuck", "Nothing; the part ends when its condition is true", "The engine starts it at the end", "An error"],
      answer: 1,
      why: "Tasks in an ad-hoc subprocess are offers, unless they are marked to start by themselves.",
    },
  },
];
