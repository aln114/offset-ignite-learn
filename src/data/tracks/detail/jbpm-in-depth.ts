import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const jbpmInDepthLessons: Lesson[] = [
  {
    slug: "a-version-6-demo-on-your-machine",
    title: "A version 6 demo on your machine",
    summary: "Install, start, clean and repair the old demo server, and move it from its small test database to your own.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Many companies still run version 6. To repair such a system you need one to play with. This lesson shows its installer. For new work, use the current version from the first lessons."),
      heading("What the installer does"),
      text("It is a folder with an Ant script. You need a JDK and Ant. Check both first:"),
      code("Before you begin", `
java -version
ant -version`),
      code("The commands, run inside the installer folder", `
ant install.demo              download and set up everything
ant start.demo                start database, server and Eclipse
ant stop.demo                 stop them
ant clean.demo                throw everything away, also your own changes
ant install.demo.noeclipse    only the web tools (start.demo.noeclipse starts them)
ant install.demo.eclipse      only Eclipse (start.demo.eclipse starts it)
ant install.dashboard.into.jboss    add the program for reports`),
      text("`install.demo` downloads a server, a database and Eclipse, so it takes long. The script prints the file it is loading. If you wonder whether it hangs, look into the `lib` folder and see whether the file still grows."),
      text("After the start, open `http://localhost:8080/jbpm-console`. The first page needs a minute or two."),
      heading("Who can log in"),
      text("The demo has ready users. The password is the same as the name."),
      list(
        "`krisv` and `admin`: administrator and analyst.",
        "`john`: analyst, in the task groups Accounting and PM.",
        "`mary` and `katy`: analysts, group HR.",
        "`jack`: analyst, group IT.",
        "`sales-rep`: analyst, group sales.",
      ),
      text("Names, passwords and roles lie in `users.properties` and `roles.properties`, two readable text files. That is fine for a demo and never for a real server. There, let the application server ask a directory or a database."),
      heading("First tour in ten minutes"),
      steps(
        "Open the authoring page and choose the sample project with the evaluation process.",
        "Look at the process: a person judges their own work, then HR and the project manager do so at the same time.",
        "Open the project editor and press \"Build and deploy\".",
        "Under process definitions, start an instance and enter an employee's name and a reason.",
        "Open the task list, do the first task, log in as `mary` and as `john` for the other two.",
        "Open the instance, look at the picture with the way taken, then at the dashboard.",
      ),
      text("With `-Dorg.kie.demo=false` in the start command, the samples are left out. The workbench is then empty, and you create an organisational unit, a repository and a project first, in this order."),
      heading("Your own database"),
      text("The demo uses H2, a small database. Three kinds of data go into it: the running state, the history and the tasks. To use MySQL:"),
      steps(
        "Create a database and a user, for example `jbpm`.",
        "In `build.properties`, put `#` before the H2 lines and remove it before the MySQL lines. They name the driver and where to load it.",
        "In `db/jbpm-persistence-JPA2.xml`, change the dialect. It tells Hibernate how this database speaks SQL.",
        "In every `standalone*.xml`, change address, user, password and driver of the data source. Its name stays `java:jboss/datasources/jbpmDS`.",
        "Run `ant stop.demo`, `ant clean.demo`, `ant install.demo` and `ant start.demo`.",
      ),
      code("The two changes", `
<property name="hibernate.dialect" value="org.hibernate.dialect.MySQLDialect"/>

<datasource jndi-name="java:jboss/datasources/jbpmDS" pool-name="MySQLDS" enabled="true">
  <connection-url>jdbc:mysql://localhost:3306/jbpm</connection-url>
  <driver>mysql</driver>
  <security><user-name>jbpm</user-name><password>...</password></security>
</datasource>`),
      text("For PostgreSQL and others, you also describe the driver: a `module.xml` with the name of the module and the JAR, and an entry under `<drivers>` with the same module name and the class for distributed transactions. The three names must match: the module, the driver entry and the prefix in `build.properties`."),
      heading("Who creates the tables?"),
      text("In the demo, Hibernate creates them by itself. A database administrator will not like that in production. The folder `db/ddl-scripts` has scripts for DB2, Derby, H2, HSQLDB, MySQL, Oracle, PostgreSQL and SQL Server. Run them yourself, add indexes, and turn the automatic creation off. A second script for Quartz is needed only if timers are stored through Quartz."),
      heading("When it does not work"),
      list(
        "The install stopped in the middle: a half-loaded file may lie in `lib`. Delete it and install again.",
        "The page does not open: is another program using port 8080, or does a firewall block it? Then read `standalone/log/server.log`.",
        "Changes have no effect: the installer copies files. After a change, install again.",
        "Is a second server still running from before?",
      ),
      note("`clean.demo` cannot be undone. Your drawings, forms and data in the demo are gone after it. Clone the Git repository first if you want to keep something."),
    ],
    check: {
      question: "The console does not open after ten minutes. Where do you look first?",
      options: ["In the process definition", "In the server log and at port 8080", "In the dashboard", "In the Maven repository"],
      answer: 1,
      why: "Most often the port is taken or the start failed. The log says which.",
    },
  },
  {
    slug: "a-hiring-process-from-start-to-finish",
    title: "A hiring process from start to finish",
    summary: "Follow one example from the first drawing to the last task, with groups, forms, deployment and what each person sees.",
    level: "beginner",
    minutes: 9,
    body: [
      text("The best way to understand a process engine is one case in full. Our company looks for a developer."),
      heading("The story"),
      steps(
        "Somebody from HR talks to the candidate and writes down name, age, email and a score.",
        "Somebody from IT holds a technical interview and notes skills and a score.",
        "Accounting makes an offer with a salary.",
        "The system sends the offer by email.",
        "HR and the candidate meet and sign.",
        "The system announces the new colleague.",
      ),
      text("Four steps are done by people, so they are user tasks. Two are done by a program, so they are service tasks."),
      heading("Groups instead of names"),
      text("If the task says \"Katy\", the work waits when she is on holiday. So the task names a group: HR, IT or Accounting. Everybody in the group sees it. The first to claim it owns it, and it vanishes from the lists of the others."),
      heading("The data"),
      text("The process keeps `name`, `age`, `mail`, `hr_score`, `tech_score`, `skills` and `offering`. A task does not see them all by itself. For each task you say what goes in and what comes out:"),
      code("The first task", `
in:   name       -> in_name
out:  out_age    -> age
      out_mail   -> mail
      out_score  -> hr_score`),
      text("The prefixes `in_` and `out_` are only a habit. They help you see on which side a value is. The task gets a copy. If the process variable changes later, the open task does not notice."),
      heading("Every step has a form"),
      text("Two kinds of form exist. The start form asks for what is needed to begin, here the candidate's name. A task form shows the inputs and has fields for the outputs. Forms are found by name: the task's name with `-taskform` at the end. The tool can generate a first version, and you make it nice."),
      heading("Build and deploy"),
      text("\"Build and deploy\" in the project editor packs everything into a JAR, puts it into the Maven repository, and starts it. The list of deployments shows it as `org.jbpm:human-resources:1.0`. Without further settings, it uses the standard rule base and session, and one session for all."),
      heading("Running it"),
      steps(
        "HR starts an instance and types the name.",
        "Katy logs in, sees \"HR interview\", claims it, starts it, fills in the form and completes it.",
        "The engine writes her results into the process, follows the arrow and creates the next task for IT.",
        "Jack finds it in his list. Katy does not see it.",
        "After the offer, the mail step runs alone. Nobody clicks anything.",
      ),
      text("In the instance's details you see the picture with the active step in another colour, the log with times, and the current values of all variables."),
      heading("What is missing for real life"),
      text("This process has only the good path. Ask what can go wrong: The candidate is not suitable. They refuse the offer. Nobody claims the task for a week. The mail server is down. For each, add an exclusive gateway, a timer, or an error path. You learned these in the lessons on events and gateways."),
      note("Start with the good path, let the people from HR click through it, and only then add the other paths. They will tell you about cases that you never thought of."),
    ],
    check: {
      question: "Two people in the group HR open their lists at the same time. What happens?",
      options: ["Each gets their own copy of the task", "Both see one task, and whoever claims it first owns it", "The task goes to the one with the lower number", "The process fails"],
      answer: 1,
      why: "Group tasks are shared until somebody claims them.",
    },
  },
  {
    slug: "sessions-listeners-and-loggers-in-detail",
    title: "Sessions, listeners and loggers in detail",
    summary: "What each call on a version 6 session really does, in which order events come, and how to write logs that survive a crash.",
    level: "advanced",
    minutes: 10,
    body: [
      text("A session has few methods, and each has a small surprise."),
      heading("Starting"),
      list(
        "`startProcess(id)` and `startProcess(id, parameters)`: the id is the one in the process definition, and not the file name. The parameters fill the process variables of the same names.",
        "`createProcessInstance(id, parameters)` prepares an instance without starting it. `startProcessInstance(number)` starts it later. In between you can remember its number or put it into the session as a fact for rules.",
        "`startProcess` comes back when the instance can do nothing more by itself, so at the first waiting point or at the end. A script that takes ten seconds holds your caller for ten seconds.",
      ),
      heading("Signals"),
      code("To one or to all", `
session.signalEvent("paid", amount, instanceId);   // only this instance
session.signalEvent("shopClosed", null);           // every instance that listens for it`),
      text("The first form is quick. The second must find all who listen, so it costs more, and with one session for each instance it does not reach instances of other sessions. An instance that is not waiting for the signal ignores it. Signals are not kept for later."),
      heading("Looking at instances"),
      text("`getProcessInstance(number)` gives an instance only while it is active. Afterwards it gives `null`, because the engine deletes finished ones. `getProcessInstances()` shows only those loaded in this session at this moment. It is not a list of all running cases. Ask the history tables for that."),
      text("`abortProcessInstance(number)` ends one early. For a number that does not exist, you get an `IllegalArgumentException`."),
      heading("Events come in pairs"),
      text("A `ProcessEventListener` has a before and an after for: process started, process completed, node entered, node left, and variable changed."),
      code("What you see for start -> script -> end", `
before process started
  before node entered: start
    before node left: start
      before node entered: script
        ...
      after node entered: script
    after node left: start
  after node entered: start
after process started`),
      text("Each step runs inside the one before, like boxes in boxes. So the \"after\" lines come in the opposite order, and \"after process started\" may come after the process has ended. If you want to know when something happened, use the \"before\" events."),
      text("Two more surprises: a catching event that waits shows up as \"left\" when it goes off, and a throwing event as \"entered\"."),
      heading("Loggers"),
      text("The engine brings three loggers that write all events:"),
      list(
        "Console logger: to the screen. For learning only.",
        "File logger: collects in memory and writes when you close it. A crash loses everything.",
        "Threaded file logger: writes every so many milliseconds. Use it for debugging.",
      ),
      code("Always close it", `
KieRuntimeLogger logger = services.getLoggers()
        .newThreadedFileLogger(session, "log/orders", 1000);
try {
    session.startProcess("order");
} finally {
    logger.close();
}`),
      text("Eclipse can open such a file as a tree in its audit view. For production, do not use these files but the history in the database."),
      heading("Your own key"),
      text("A correlation key needs persistence, since it lives in its own table. It can have one part, such as an order number, or several, such as customer and year. No two active instances may have the same key. After the end of an instance, the key is free again."),
      heading("One thread"),
      text("The engine moves through an instance with the thread of the caller. Two branches after a parallel gateway are done one after the other. This keeps your scripts simple, because no two run at once. For slow work, a handler should hand it over and return at once. The result comes later through `completeWorkItem`."),
      note("Do not start a thread inside a script and forget it. If the server stops, nobody knows about the work. A job in the database survives."),
    ],
    check: {
      question: "You want to know at what time each step began. Which event do you use?",
      options: ["Before node entered", "After node entered", "After process started", "After process completed"],
      answer: 0,
      why: "The \"after\" of a step may come only when all following steps have run.",
    },
  },
  {
    slug: "build-a-runtime-manager-step-by-step",
    title: "Build a runtime manager step by step",
    summary: "Choose among three strategies with their real costs, fill the environment, and register handlers and listeners in every possible way.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A `RuntimeManager` creates sessions and task services, connects both and cleans up. You say once how it should be, and it does the rest."),
      heading("The three strategies"),
      list(
        "Singleton: one session, kept for ever. Its number is written to a file, so that after a restart the same session comes back. All calls stand in a queue. Facts of all cases lie together, so a rule may see the facts of another case. Good for a small application.",
        "Per request: a new session for each call, thrown away afterwards. Nothing is shared and nothing waits, so it grows well. But facts are gone after each call, and a signal to all reaches no one.",
        "Per process instance: each instance has its own session with its own facts, and it always comes back to it. Good with rules and timers. It costs a row and some memory for each instance.",
      ),
      text("For the first strategy, the folder of the number file is taken from `jbpm.data.dir`, or else from the server's data folder, or else from the temporary folder. The last is dangerous, because it may be emptied."),
      heading("Ask with the right context"),
      list(
        "`EmptyContext.get()`: singleton and per request.",
        "`ProcessInstanceIdContext.get()`: a new instance, per process instance.",
        "`ProcessInstanceIdContext.get(id)`: an existing one.",
        "`CorrelationKeyContext.get(key)`: an existing one by your own key.",
      ),
      text("With the wrong context, the last strategy gives a session that does not belong to your instance, and the engine reports an error."),
      code("From nothing to a running process", `
RuntimeEnvironment env = RuntimeEnvironmentBuilder.Factory.get()
        .newDefaultBuilder()
        .entityManagerFactory(emf)
        .userGroupCallback(callback)
        .addAsset(ResourceFactory.newClassPathResource("repair.bpmn2"), ResourceType.BPMN2)
        .get();

RuntimeManager manager = RuntimeManagerFactory.Factory.get()
        .newPerProcessInstanceRuntimeManager(env, "repairs");

RuntimeEngine engine = manager.getRuntimeEngine(ProcessInstanceIdContext.get());
try {
    KieSession session = engine.getKieSession();
    session.startProcess("repair");
} finally {
    manager.disposeRuntimeEngine(engine);
}`),
      text("Never call `dispose` on the session yourself. In a transaction of a server, the engine is given back automatically at its end. Call `manager.close()` only when the application stops."),
      heading("Which builder?"),
      list(
        "`newDefaultBuilder()`: with everything below, state in the database.",
        "`newDefaultInMemoryBuilder()`: the same without a database for the state. For tests.",
        "`newDefaultBuilder(group, artifact, version)` or with a `ReleaseId`: takes the processes from a KJAR. You may add names of the rule base and the session.",
        "`newClasspathKmoduleDefaultBuilder()`: takes `kmodule.xml` from your own classpath.",
        "`newEmptyBuilder()`: nothing prepared.",
      ),
      text("The default brings four things: the persistence unit `org.jbpm.persistence.jpa`, the handler for user tasks, the listener that writes history, and a listener that fires rules when a rule task is reached."),
      text("Further methods set a ready `KieBase`, a class loader, a scheduler for timers, entries for the environment and settings for the session."),
      heading("Handlers and listeners"),
      text("Each new session needs them again. So you do not register them on a session, but give the environment a factory:"),
      code("Add your own, keep the defaults", `
class RepairItems extends DefaultRegisterableItemsFactory {
    @Override
    public Map<String, WorkItemHandler> getWorkItemHandlers(RuntimeEngine engine) {
        Map<String, WorkItemHandler> all = super.getWorkItemHandlers(engine);
        all.put("OrderPart", new OrderPartHandler());
        return all;
    }
}`),
      text("Forgetting `super` is a classic mistake: user tasks then have no handler. The factory has four methods: handlers, process listeners, listeners for rule firing, and listeners for facts. Return new objects each time, or two sessions will share one and disturb each other."),
      text("Four ready factories build on each other: a simple one that takes class names, the default one, one that reads `kmodule.xml`, and one for CDI."),
      heading("Without a factory"),
      text("Simple handlers can be named in a file, for every session of the application:"),
      code("META-INF/drools.session.conf and META-INF/CustomWorkItemHandlers.conf", `
drools.workItemHandlers = CustomWorkItemHandlers.conf

[
  "Log": new org.jbpm.process.instance.impl.demo.SystemOutWorkItemHandler(),
  "Rest": new org.jbpm.process.workitem.rest.RESTWorkItemHandler()
]`),
      text("In a web application, both lie in `WEB-INF/classes/META-INF`."),
      note("Decide on the strategy before the first real case runs. Changing it later, with open instances, means that sessions and instances no longer fit."),
    ],
    check: {
      question: "Your rules use facts that were collected days ago for the same case. Which strategy fits?",
      options: ["Singleton, because it is simple", "Per request", "Per process instance", "None"],
      answer: 2,
      why: "Only its own session keeps the facts of just this case.",
    },
  },
  {
    slug: "services-versions-and-engine-settings",
    title: "Services, versions and engine settings",
    summary: "Use the ready-made services of version 6, run two versions of a process side by side, and know every system setting.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Writing the plumbing around a runtime manager is always the same. So there is a layer of services that does it."),
      heading("Five services"),
      list(
        "Deployment service: `deploy`, `undeploy`, `activate`, `deactivate`, and is it deployed? A deactivated version accepts no new cases, but the open ones go on.",
        "Definition service: tells what a process contains: its tasks and who may do them, variables, service tasks, subprocesses. Good for building screens.",
        "Process service: start, signal, abort, read and set variables, look at and complete work items.",
        "Runtime data service: lists of definitions, instances, their history and tasks. It reads from its own index and the history, so it does not load sessions.",
        "User task service: everything for tasks, with due dates, priority, comments and files.",
      ),
      text("Lists take a `QueryContext` with the first row, the number of rows, and the order. Task lists can also take a filter with dates and states."),
      code("Second page, twenty rows, newest first", `
QueryContext page = new QueryContext(20, 20, "startDate", false);
Collection<ProcessInstanceDesc> active =
        data.getProcessInstances(List.of(ProcessInstance.STATE_ACTIVE), null, page);`),
      text("The parts are Maven modules: `jbpm-services-api` with the interfaces, `jbpm-kie-services` with plain Java code, `jbpm-services-cdi` and `jbpm-services-ejb-api`, `-impl`, `-client` for the frameworks, and one for running jobs."),
      heading("Two versions at the same time"),
      text("A KJAR with version 1.0 has 300 open cases. You fix the process and deploy 1.1. Both now run next to each other. Old cases end with 1.0, and new ones use what you name."),
      code("Always the newest", `
processService.startProcess("com.shop:orders:LATEST", "order");`),
      text("The word `LATEST` in the place of the version takes the newest one deployed. Only versions with the same group and artifact are compared, and the process id must be the same in all. It also works in the REST address. When no case uses 1.0 any more, undeploy it. The service refuses while cases are open."),
      heading("Many servers"),
      text("A synchroniser writes deployments into a table and reads it every few seconds, three by default. So a KJAR deployed on one server also starts on the others, and after a restart all come back."),
      heading("The settings"),
      text("You give them to the Java virtual machine as `-Dname=value`."),
      list(
        "`jbpm.ut.jndi.lookup`: another name for the server's transaction, if the usual `java:comp/UserTransaction` is missing.",
        "`jbpm.enable.multi.con`: allow several arrows into or out of an activity. Default false.",
        "`jbpm.business.calendar.properties`: where the file with working hours lies.",
        "`jbpm.overdue.timer.delay`: after a restart, wait this many milliseconds before timers that are too late go off. Default 2000.",
        "`jbpm.process.name.comparator`: your own class that decides which version is newer when you start by name.",
        "`jbpm.loop.level.disabled`: turn counting of loops off. Default true.",
        "`org.kie.mail.session`: name of the mail session for reminders. Default `mail/jbpmMailSession`.",
        "`jbpm.usergroup.callback.properties`, `jbpm.user.info.properties`, `jbpm.user.group.mapping`: files for users, their data and roles.",
        "`org.jbpm.ht.user.separator`: the sign between several people of a task. Default is a comma. Change it if names contain commas, as in LDAP.",
        "`org.quartz.properties`: file for Quartz. If it is set, timers are kept by Quartz.",
        "`jbpm.data.dir`: folder for the engine's own files.",
        "`org.kie.executor.disabled`, `org.kie.executor.pool.size` (1), `org.kie.executor.retry.count` (3), `org.kie.executor.interval` (3 seconds): the job service.",
      ),
      heading("Working hours"),
      text("With a business calendar, a timer of \"2 days\" counts only working time."),
      code("jbpm.business.calendar.properties", `
business.days.per.week=5
business.hours.per.day=8
business.start.hour=9
business.end.hour=17
business.holidays=2027-01-01,2027-12-24:2027-12-26
business.holiday.date.format=yyyy-MM-dd`),
      text("A task created on Friday at 16:00 with a limit of two hours is then due on Monday at 10:00."),
      note("Write down which settings a server has, and why. A forgotten `-D` is the most frequent reason why a process works on one server and not on another."),
    ],
    check: {
      question: "You deployed 1.1. What happens to cases that began with 1.0?",
      options: ["They jump to 1.1", "They go on with 1.0 until they end", "They are aborted", "They wait"],
      answer: 1,
      why: "The version is stored with the case. Moving a case needs an explicit migration.",
    },
  },
  {
    slug: "every-property-of-every-activity",
    title: "Every property of every activity",
    summary: "A reference for version 6: what you can set on processes, tasks, subprocesses and events, and what happens if you forget it.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Click on a shape, and a list of properties opens. Here is what each means."),
      heading("The process itself"),
      list(
        "Id: unique, used in `startProcess`. Never change it for a running system.",
        "Name and version: for people. Package: a grouping, like in Java.",
        "Ad hoc: true allows parts without arrows.",
        "Executable: must be true, or the engine only stores the picture.",
        "Variables with name and type, imports of your classes, and globals.",
      ),
      heading("Script task"),
      text("Script and language (Java or MVEL). It has one arrow in and one out. It runs at once, in the caller's thread. An error in it undoes the whole call. So use scripts for a line or two on variables, and never for a database or a web service."),
      heading("Service task and other work"),
      text("Parameter mapping, result mapping, entry and exit scripts, and \"wait for completion\". If you do not wait, the results cannot be mapped, because the process has gone on."),
      heading("User task"),
      list(
        "Task name: the technical name, also for finding the form. Name: the text in the picture.",
        "Actors and groups, separated by commas. `#{manager}` takes a variable.",
        "Comment and content: what the person reads. Priority: a number, and 0 is the highest.",
        "Skippable: may somebody leave it out? Created by, locale.",
        "Notifications and reassignment: what happens when it is not started or not completed in time.",
        "Data inputs, data outputs and assignments.",
      ),
      text("If neither actor nor group is set, only administrators can hand the task to someone."),
      heading("Calling another process"),
      list(
        "Called element: the id of the other process.",
        "Wait for completion: true means the parent stops here until the child has ended.",
        "Independent: true means that the child goes on if the parent is aborted. False means it ends together with the parent, and this is possible only if you wait.",
        "Mappings in both directions. Results need waiting.",
      ),
      text("If the child is aborted and not independent, the parent is aborted too."),
      heading("Rule task"),
      text("Only one important field: the rule flow group. When the task is reached, the group becomes active. It ends when no rule of the group can fire any more. If no rule fits, it ends at once."),
      heading("Embedded and repeated subprocess"),
      text("An embedded one may have its own variables, and what is inside sees the outer ones too. It needs one start event and at least one end."),
      text("For a repeated one you set:"),
      list(
        "Collection: the variable with the list. An empty list counts as done.",
        "Item variable: name for the current entry inside.",
        "Output collection and output variable: gather results in the same way.",
        "Completion condition: a rule in MVEL that ends the rest early, for example after the second \"yes\".",
      ),
      code("Two approvals are enough", `
votes.size() >= 2`),
      text("In a version 6 engine, the entries run one after another if they need no waiting, and with user tasks all are open at the same time."),
      heading("Start events"),
      list(
        "None: started by a call. Message and signal: started when the event arrives. Timer: started by the clock, but only while the engine is running and a session exists.",
        "An event subprocess starts with an error, signal, timer, message, escalation or compensation. \"Interrupting\" decides whether the main path stops.",
      ),
      heading("End events"),
      list(
        "None: this path has ended. The process ends when no path is left.",
        "Terminate: everything ends at once.",
        "Error: throws an error with a code. If nothing catches it, the process is aborted.",
        "Signal, message, escalation, compensation: throw it, then end this path.",
      ),
      heading("Intermediate events"),
      text("Catching ones wait for a signal, message, timer or condition. If your signal has data, name the variable that shall receive it. Throwing ones send and go on at once."),
      text("A condition event waits for a rule about facts, so it only works if the facts are in the session."),
      heading("On the edge of an activity"),
      text("Error, escalation, timer, signal, message, condition and compensation. A script task is never caught by a timer on its edge, since it is already done before the clock can look. Put slow work into a service task with a separate worker."),
      note("Set names on everything, also on gateways and arrows. In the history you see only these names, and \"Gateway 7\" helps nobody at three in the morning."),
    ],
    check: {
      question: "A process calls another with \"wait for completion\" off, and expects its result. What does it get?",
      options: ["The result as soon as it is ready", "Nothing, because it has gone on", "An error at deployment", "The result of the last run"],
      answer: 1,
      why: "Results can only be mapped if the parent waits.",
    },
  },
  {
    slug: "conditions-timers-and-variables-exactly",
    title: "Conditions, timers and variables exactly",
    summary: "How gateways choose, how each timer format is read, what a script can reach, and typical mistakes with variables.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Small details here cause most of the long searches for errors."),
      heading("Which arrow is taken?"),
      text("Exclusive gateway: each arrow has a condition and a priority. The engine tries the lowest number first and takes the first that is true. If none is true, there is an error, and the call is undone. So mark one arrow as the default."),
      text("Inclusive gateway: all true arrows are taken. Parallel gateway: all arrows, and conditions are ignored."),
      text("Joining:"),
      list(
        "Exclusive: lets each arrival through. If two paths arrive, everything behind runs twice.",
        "Parallel: waits for one arrival on every incoming arrow. If one path was never taken, it waits for ever.",
        "Inclusive: waits for all paths that are still on the way.",
      ),
      text("So a parallel split is joined by a parallel gateway, and an exclusive split by an exclusive one. Mixed pairs are the classic mistake."),
      heading("Two languages for conditions"),
      code("The same question twice", `
return amount > 1000 && !customer.isBlocked();     // Java: needs return
return amount > 1000 && !customer.blocked;         // MVEL: shorter access to fields`),
      text("A condition may also be a rule. Then it looks at facts in the session and not at variables, and it is true if at least one fact fits:"),
      code("Is there an adult applicant among the facts?", `
Person( age >= 18 )`),
      text("To look at the variables of just this case, use the special variable for the instance. It works only if the instance itself was inserted as a fact:"),
      code("A variable inside a rule condition", `
processInstance : WorkflowProcessInstance()
Person( name == ( processInstance.getVariable("name") ) )`),
      text("After a change of a variable, update the instance in the session too, or the rules see the old value."),
      heading("Timer formats"),
      steps(
        "Plain time: `2h`, `1d3h30m`, `500` for milliseconds. Units are `d`, `h`, `m`, `s`, `ms`.",
        "With a period: `10m###1h` is first after 10 minutes and then each hour.",
        "ISO: `PT15M` once; `2027-03-01T09:00:00+01:00` at one moment; `R5/PT1S` five times with a pause of one second; `R/P1D` without end.",
        "Cron, if the timer's language is set to cron: `0 0 8 ? * MON-FRI`, weekdays at eight.",
        "`#{limit}`: the text of a variable, which again has one of these forms.",
      ),
      text("A repeating timer on an edge goes on until the activity ends. A repeating timer in the normal path starts the rest of the process again at each tick, which is rarely wanted. Then the case ends only if it is terminated."),
      text("Timers live with the session. In memory, they are gone after a restart. With persistence they are stored, and in a cluster only Quartz with its own tables makes sure that one server fires each timer once."),
      heading("What a script can reach"),
      text("Variables by name, globals by name, your imports, and `kcontext`:"),
      code("Reading and writing", `
String who = (String) kcontext.getVariable("employee");
kcontext.setVariable("approved", true);
long number = kcontext.getProcessInstance().getId();
String step = kcontext.getNodeInstance().getNodeName();
kcontext.getKieRuntime().signalEvent("checked", number);`),
      text("Changing the local name is not enough: `approved = true;` alters only a copy inside the script. Use `setVariable`."),
      heading("Variables"),
      list(
        "Reading one that was never declared gives `null`. Writing one that was not declared reports an error message and stores nothing useful.",
        "A variable in a subprocess hides one of the same name outside.",
        "From outside: `((WorkflowProcessInstance) instance).setVariable(\"a\", 1)`. With persistence, the change is stored only inside a call of the engine or a transaction. Better use the process service.",
        "Types must be serialisable when there is a database.",
      ),
      heading("Globals"),
      text("A global is set on the session: `session.setGlobal(\"mail\", mailService)`. It is declared in the process with name and type. All cases of this session share it. It is not stored, so set it again after every restart, before the first call. Keep services there and never the data of a case."),
      heading("Rules that start steps"),
      text("Give the ad-hoc part or the process a session with facts, and use rules to decide what is next. When a variable that rules look at changes, the rules must be fired: `session.fireAllRules()`. The default runtime manager does it at rule tasks only."),
      note("If a process \"does nothing\", look for the last node in the history that was entered and not left. Most often it is a parallel join waiting for a path that was never taken."),
    ],
    check: {
      question: "Two of three exclusive paths lead into a parallel join. What happens?",
      options: ["The process goes on after the first", "It waits for ever", "An error at once", "It runs twice"],
      answer: 1,
      why: "Only one path is taken, and the parallel join waits for all.",
    },
  },
  {
    slug: "process-xml-and-the-java-builder",
    title: "Process XML and the Java builder",
    summary: "Read a process file by hand, repair it in an editor, and create a process in Java code.",
    level: "advanced",
    minutes: 9,
    body: [
      text("The picture is only a view. The truth is an XML file. When a tool refuses to open a file, you will be glad to read it."),
      heading("The smallest process"),
      code("hello.bpmn2", `
<?xml version="1.0" encoding="UTF-8"?>
<definitions id="Definition" targetNamespace="http://example.org/hello"
    typeLanguage="http://www.java.com/javaTypes"
    expressionLanguage="http://www.mvel.org/2.0"
    xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
    xmlns:tns="http://www.jboss.org/drools">

  <process id="com.example.hello" name="Hello" isExecutable="true"
           tns:packageName="com.example">
    <startEvent id="s" name="Start"/>
    <scriptTask id="greet" name="Greet">
      <script>System.out.println("Hello");</script>
    </scriptTask>
    <endEvent id="e" name="End">
      <terminateEventDefinition/>
    </endEvent>
    <sequenceFlow id="f1" sourceRef="s" targetRef="greet"/>
    <sequenceFlow id="f2" sourceRef="greet" targetRef="e"/>
  </process>
</definitions>`),
      text("Below `</process>` usually follows a second part, `<bpmndi:BPMNDiagram>`, with a `BPMNShape` for each node and a `BPMNEdge` for each arrow: position, width and height. The engine does not need it. If only this part is broken, the process runs but cannot be drawn."),
      heading("Things you will meet"),
      list(
        "`<itemDefinition id=\"_name\" structureRef=\"String\"/>` gives a type a name, and `<property id=\"name\" itemSubjectRef=\"_name\"/>` declares a variable of it.",
        "`<ioSpecification>` with `<dataInputAssociation>` and `<dataOutputAssociation>`: the mapping of a task. It is long, and nearly every mapping error is a wrong `sourceRef` or `targetRef` here.",
        "`<conditionExpression>` inside a `<sequenceFlow>`: the condition of an arrow, with its language.",
        "`<potentialOwner>` with `<resourceAssignmentExpression>`: the people of a user task.",
        "`<boundaryEvent attachedToRef=\"...\" cancelActivity=\"false\">`: an event on an edge that does not interrupt.",
        "`<multiInstanceLoopCharacteristics>`: once for each entry.",
        "`tns:taskName=\"Email\"` on a `<task>`: which handler is used.",
      ),
      code("A condition, an event and an owner", `
<sequenceFlow id="f3" sourceRef="gate" targetRef="big" tns:priority="1">
  <conditionExpression xsi:type="tFormalExpression"
      language="http://www.java.com/java">return amount &gt; 1000;</conditionExpression>
</sequenceFlow>

<boundaryEvent id="late" attachedToRef="review" cancelActivity="false">
  <timerEventDefinition><timeCycle>R/P1D</timeCycle></timerEventDefinition>
</boundaryEvent>`),
      text("In XML, `<` and `&` must be written as `&lt;` and `&amp;`, or put the text into `<![CDATA[ ... ]]>`. A condition with `<` that worked in your head fails here."),
      heading("Comparing two versions"),
      text("Tools change the order and the numbers when they save, so a normal comparison shows hundreds of lines. Compare only the `<process>` part, or look at the pictures side by side. Keep changes small and commit after each."),
      heading("A process in Java"),
      text("Sometimes a program must create processes, for example from a table of steps. A builder writes them down in the same three parts: head, nodes, connections."),
      code("Built by code", `
RuleFlowProcessFactory f = RuleFlowProcessFactory.createProcess("com.example.greeting");
f.name("Greeting").version("1.0").packageName("com.example")
 .startNode(1).name("Start").done()
 .actionNode(2).name("Greet").action(Dialect.JAVA, "System.out.println(\\"Hello\\");").done()
 .endNode(3).name("End").done()
 .connection(1, 2)
 .connection(2, 3);
RuleFlowProcess process = f.validate().getProcess();
String xml = XmlBPMNProcessDumper.INSTANCE.dump(process);`),
      text("Each node method returns a small builder of its own, and `done()` leads back. `validate()` finds loose ends. The last line turns it into the XML you know."),
      text("The classes belong to the inside of the engine and may change in each version. A drawn process can be read by the business, and a built one cannot. So this is an exception and not the normal way."),
      note("Before you edit a file by hand, commit it. After the change, open it in the drawing tool once. It will tell you about most mistakes."),
    ],
    check: {
      question: "The file runs in the engine, but the drawing is empty. Which part is missing?",
      options: ["`<process>`", "`<bpmndi:BPMNDiagram>`", "`<definitions>`", "`<sequenceFlow>`"],
      answer: 1,
      why: "Positions are kept separately from the logic.",
    },
  },
  {
    slug: "test-a-process-like-code",
    title: "Test a process like code",
    summary: "Write tests for processes with the ready base class: paths, tasks, fake services, timers and database.",
    level: "advanced",
    minutes: 10,
    body: [
      text("A process changes often, and nobody sees at once what broke. A test clicks through it in a second."),
      heading("The base class"),
      text("The module `jbpm-test` has `JbpmJUnitBaseTestCase`. It creates managers and engines, cleans up after each test and has its own checks."),
      code("A path with two people", `
public class RepairTest extends JbpmJUnitBaseTestCase {

    public RepairTest() {
        super(true, true);     // set up a data source, store the state
    }

    @Test
    public void repairIsDone() {
        RuntimeManager manager = createRuntimeManager(
                Strategy.PROCESS_INSTANCE, "repairs", "repair.bpmn2");
        RuntimeEngine engine = getRuntimeEngine(ProcessInstanceIdContext.get());
        KieSession session = engine.getKieSession();
        TaskService tasks = engine.getTaskService();

        ProcessInstance p = session.startProcess("repair");
        assertProcessInstanceActive(p.getId(), session);
        assertNodeTriggered(p.getId(), "Start", "Look at bicycle");

        TaskSummary t = tasks.getTasksAssignedAsPotentialOwner("john", "en-UK").get(0);
        tasks.start(t.getId(), "john");
        tasks.complete(t.getId(), "john", Map.of("price", 40));

        assertNodeTriggered(p.getId(), "Repair");
        manager.disposeRuntimeEngine(engine);
    }
}`),
      text("We ran both tests of this page with version 7.74.1 on Java 11, and they pass. On Java 21 this old engine does not start, because Java has removed a class that it needs."),
      heading("What the constructor means"),
      list(
        "`super()`: no data source, all in memory. For processes without user tasks.",
        "`super(true, false)`: tasks in a small database, process state in memory.",
        "`super(true, true)`: both stored. Slower, and closest to real life.",
        "A third text names another persistence unit.",
      ),
      text("`setUp` and `tearDown` run before and after each test. They start the H2 database, delete the history, and close managers. If you write your own, call `super` in them."),
      heading("Checks you can use"),
      list(
        "State: `assertProcessInstanceActive`, `...Completed`, `...Aborted`.",
        "Path: `assertNodeTriggered(id, names...)` for nodes that were passed, `assertNodeActive` for where it waits now.",
        "Content: `assertProcessVarExists`, `assertNodeExists`, `assertProcessNameEquals`, `assertVersionEquals`.",
      ),
      text("Read values with `getVariableValue(\"price\", p.getId(), session)`."),
      heading("Fake services"),
      text("A test must not send real mails. The `TestWorkItemHandler` takes the work and keeps it, and you look at it:"),
      code("Catch the mail", `
TestWorkItemHandler mail = getTestWorkItemHandler();
session.getWorkItemManager().registerWorkItemHandler("Email", mail);
ProcessInstance p = session.startProcess("repair-done");

WorkItem item = mail.getWorkItem();
assertNotNull(item);
assertEquals("ravi@example.org", item.getParameter("To"));

session.getWorkItemManager().completeWorkItem(item.getId(), null);
assertProcessInstanceCompleted(p.getId(), session);`),
      text("The process waits after the mail, because the fake says nothing by itself. This is useful: you decide when and how it goes on. Call `abortWorkItem` instead to test the failure path. `getWorkItems()` gives all if there were several."),
      heading("Timers"),
      text("Do not wait three days. Three ways:"),
      list(
        "Put the time into a variable, such as `#{limit}`, and give `1s` in the test.",
        "Use a pseudo clock for the session and move it forward: `clock.advanceTime(3, TimeUnit.DAYS)`. This works with timers of a session in memory.",
        "For real short times, wait with a latch that a listener counts down, and not with `sleep`.",
      ),
      heading("Which tests are worth it?"),
      steps(
        "One for each path that the business can name: approved, refused, too late, cancelled.",
        "One for each gateway border: exactly 1000 and one more.",
        "One with a restart: dispose the manager, create it again, and go on. It finds variables that cannot be stored.",
        "One for each handler alone, without a process.",
      ),
      text("Test decisions as tables of their own, not through the process."),
      note("Tests by node names break when somebody renames a step. That is good and annoying. Agree that names are part of the contract, or check states and values instead."),
    ],
    check: {
      question: "A test completes, but in production the same process fails with \"not serializable\". Why did the test not find it?",
      options: ["It ran in memory, so nothing was stored", "Tests ignore variables", "The node names were wrong", "H2 is slower"],
      answer: 0,
      why: "Only with persistence is a variable turned into bytes.",
    },
  },
  {
    slug: "task-rights-and-data-in-detail",
    title: "Task rights and data in detail",
    summary: "Who may do what in which state, how data gets in and out of a task, and the exact way of a task from creation to its end.",
    level: "advanced",
    minutes: 11,
    body: [
      text("You know the states of a task. Here is the full table and the calls behind it."),
      heading("The way of a task"),
      steps(
        "Created. If exactly one person is possible, it goes on to Reserved. With several or a group, it becomes Ready. If nobody was named, it stays Created until an administrator nominates someone or activates it.",
        "`claim`: Ready to Reserved. `release`: back to Ready.",
        "`start`: Reserved to InProgress. From Ready, `start` claims at the same time. `stop`: back to Reserved.",
        "`complete` with results: Completed. `fail` with a reason: Failed.",
        "`delegate`: from Ready, Reserved or InProgress to Reserved for the other person. `forward`: to Ready or Reserved for the other, and you lose your place in the list.",
        "`suspend` keeps the state in mind, and `resume` goes back to exactly this one.",
        "`skip`: Obsolete, only for tasks that allow it. `exit`: Exited, used when the process ends.",
        "A mistake that cannot be repaired: Error.",
      ),
      text("Completed, Failed, Error, Exited and Obsolete are the end. The process goes on in all of these cases, so check the outcome when it matters."),
      heading("Who may"),
      text("The roles are: initiator (began it), stakeholder (interested), potential owner (may), actual owner (does), administrator."),
      list(
        "`claim`: potential owner, stakeholder, administrator.",
        "`start`: the same three and the actual owner.",
        "`stop`, `complete`, `fail`: actual owner, stakeholder, administrator.",
        "`activate`: initiator, stakeholder, administrator.",
        "`delegate`, `forward`, `nominate`, `release`, `suspend`, `resume`, `skip`: all five roles.",
        "`remove`: only the administrator.",
        "Reading: everybody with a role in this task.",
      ),
      text("If you call without the right, you get a `PermissionDeniedException`. In details, versions differ, so test the two or three rules that matter to you."),
      text("Administrators are the user `Administrator` and the group `Administrators`, unless the process names others. Make sure that they exist in your user system."),
      heading("Calls in Java"),
      text("Nearly every method takes the number of the task and the user:"),
      code("From list to result", `
List<TaskSummary> open = tasks.getTasksAssignedAsPotentialOwner("mina", "en-UK");
long id = open.get(0).getId();

tasks.claim(id, "mina");
tasks.start(id, "mina");
Map<String, Object> input = ((InternalTaskService) tasks).getTaskContent(id);
tasks.complete(id, "mina", Map.of("out_score", 8));`),
      text("Other lists: `getTasksOwned(user, language)`, `getTasksAssignedAsBusinessAdministrator`, `getTasksByStatusByProcessInstanceId`, `getTasksByProcessInstanceId`. `claimNextAvailable(user, language)` takes the next free one, which is good for a call centre."),
      text("The language is the one of the task's texts. If it does not match, the list may be empty. Use the same everywhere, such as `en-UK`."),
      text("The user you pass is believed. The engine does not check a password. So your application must take the name from the login and never from a field of the request."),
      heading("Data"),
      list(
        "The task gets a copy of the inputs when it is created. Later changes in the process do not reach it.",
        "Results are a map from output names to values. Only names that you mapped arrive in the process. A typing mistake is silently lost, which is the most frequent error with tasks.",
        "`addContent` saves a draft. The next person sees it after a release.",
        "`Skippable`, `Priority`, `Comment`, `GroupId`, `ActorId`, `TaskName` and `NotStartedNotify` are also inputs with fixed names. You see them in the XML.",
        "`ActorId` comes back as a result: who really did it. Map it to a variable if a later step must be done by the same person or by another.",
      ),
      heading("The connection to the process"),
      text("The engine creates a task through a handler for \"Human Task\" and waits. When the task ends, a listener completes the work item. The runtime manager connects both. If you build a session by hand, you must register the handler yourself, and if you forget the connection, tasks end while the process stands still."),
      heading("Several people one after the other"),
      text("\"The same person as before\": use `#{approver}` as the actor, filled from `ActorId` of the earlier task. \"Somebody else than before\": map the earlier `ActorId` to the input `ExcludedOwnerId`."),
      note("Show only buttons that the state and the role allow, but still expect the error. Between showing the page and pressing the button, a colleague may have claimed the task."),
    ],
    check: {
      question: "`complete` works, but the process variable stays empty. What is the most likely reason?",
      options: ["The database is full", "The name in the result map does not match the output of the task", "The task was skipped", "The user has no rights"],
      answer: 1,
      why: "Unknown names are ignored without an error.",
    },
  },
  {
    slug: "the-engine-tables-and-useful-queries",
    title: "The engine's tables and useful queries",
    summary: "What each table of a version 6 engine means, and ready SQL for the questions that people ask.",
    level: "advanced",
    minutes: 11,
    body: [
      text("You will look into the database sooner or later. Read, but do not write."),
      heading("Tables for the present"),
      list(
        "`ProcessInstanceInfo`: one row for each active case, with id, process, state, start, last read and last change. The state itself is a block of bytes that only the engine can read. When a case ends, its row is deleted.",
        "`EventTypes`: which signals each case is waiting for. `signalEvent` searches here.",
        "`SessionInfo`: one row for each session, with facts and timers as bytes.",
        "`WorkItemInfo`: work that was handed to a handler and has not come back.",
        "`CorrelationKeyInfo` and `CorrelationPropertyInfo`: your own keys and their parts.",
        "`ContextMappingInfo`: which session belongs to which case. Used with one session for each instance.",
        "`Task`, `PeopleAssignments_PotOwners`, `Content`, `Attachment`, `task_comment`, `Deadline`: the tasks.",
        "`RequestInfo` and `ErrorInfo`: background jobs and their errors.",
      ),
      text("`OPTLOCK` in many tables is the version number for optimistic locking."),
      heading("Tables for the past"),
      list(
        "`ProcessInstanceLog`: `processInstanceId`, `processId`, `processName`, `processVersion`, `status`, `start_date`, `end_date`, `duration` in milliseconds, `user_identity` (who began it), `parentProcessInstanceId`, `outcome` (error code), `externalId` (deployment).",
        "`NodeInstanceLog`: `nodeName`, `nodeType`, `nodeInstanceId`, `log_date`, `type` (0 entered, 1 left), `connection` (the arrow used), `workItemId`.",
        "`VariableInstanceLog`: `variableId`, `value`, `oldValue`, `log_date`. Values are cut to a certain length, 255 by default.",
        "`AuditTaskImpl`, `TaskEvent`, `BAMTaskSummary`: the history of tasks.",
      ),
      text("Status numbers: 0 pending, 1 active, 2 completed, 3 aborted, 4 suspended."),
      heading("Questions and answers"),
      code("Where are the open cases waiting?", `
select n.nodename, count(*) as cases
from nodeinstancelog n
join processinstancelog p on p.processinstanceid = n.processinstanceid
where p.status = 1 and n.type = 0
  and not exists (select 1 from nodeinstancelog x
                  where x.processinstanceid = n.processinstanceid
                    and x.nodeinstanceid = n.nodeinstanceid and x.type = 1)
group by n.nodename
order by cases desc;`),
      code("How long does each step take on average?", `
select a.nodename, avg(timestampdiff(second, a.log_date, b.log_date)) as seconds
from nodeinstancelog a
join nodeinstancelog b on b.processinstanceid = a.processinstanceid
                      and b.nodeinstanceid = a.nodeinstanceid and b.type = 1
where a.type = 0
group by a.nodename order by seconds desc;`),
      code("All cases of customer 4711", `
select processinstanceid, log_date from variableinstancelog
where variableid = 'customerId' and value = '4711';`),
      text("`timestampdiff` is MySQL. Other databases subtract dates in their own way."),
      heading("Reading the history in Java"),
      code("The audit service", `
AuditService audit = engine.getAuditService();
for (NodeInstanceLog n : audit.findNodeInstances(caseId))
    System.out.println(n.getDate() + " " + n.getNodeName() + (n.getType() == 0 ? " in" : " out"));`),
      text("There are also `findActiveProcessInstances(process)`, `findSubProcessInstances(id)`, `findVariableInstances(id, name)` and `findVariableInstancesByNameAndValue(name, value, onlyActive)`."),
      heading("Writing the history"),
      text("A listener does it: `AuditLoggerFactory.newJPAInstance(...)`. It uses the engine's transaction, so history and state always fit together. If writing takes too long, send it by messages:"),
      code("Send the history to a queue", `
Map<String, Object> props = new HashMap<>();
props.put("jbpm.audit.jms.transacted", true);
props.put("jbpm.audit.jms.connection.factory", factory);
props.put("jbpm.audit.jms.queue", queue);
session.addEventListener(
        AuditLoggerFactory.newInstance(Type.JMS, session, props));`),
      text("With `transacted` set to true, a message is sent only if the engine's work succeeds. Another program reads the queue and writes the rows."),
      text("You can add your own listener that writes only what your reports need into a table of your own. This keeps reports quick and independent of the engine's tables."),
      heading("Keep it small"),
      text("The history grows with every step. Decide how long you must keep it, then delete finished cases regularly with the clean-up command of the job service. Add indexes for your own questions, above all on `processInstanceId` in all three tables."),
      note("Never change `ProcessInstanceInfo` by hand. The bytes, the session and the tasks belong together, and a deleted row leaves tasks that nobody can complete."),
    ],
    check: {
      question: "A case has ended. Where do you still find it?",
      options: ["In `ProcessInstanceInfo`", "In `ProcessInstanceLog`", "In `EventTypes`", "Nowhere"],
      answer: 1,
      why: "The present is deleted at the end, and the past stays.",
    },
  },
  {
    slug: "transactions-in-the-engine-exactly",
    title: "Transactions in the engine exactly",
    summary: "Connect the engine to JTA, a container or Spring, and see what is stored in which moment.",
    level: "advanced",
    minutes: 9,
    body: [
      text("\"The task is completed, but the order is not saved.\" Such errors come from borders of transactions that nobody drew."),
      heading("The rule"),
      text("Every call to the engine is one transaction if you do nothing: start, signal, complete a task. The engine works until all paths wait, then it saves. If you have begun a transaction before, the engine joins it, and nothing is final until you commit."),
      code("Two calls, one decision", `
UserTransaction ut = InitialContext.doLookup("java:comp/UserTransaction");
ut.begin();
try {
    orders.save(order);
    session.startProcess("delivery", Map.of("orderId", order.getId()));
    ut.commit();
} catch (Exception e) {
    ut.rollback();
    throw e;
}`),
      text("After a rollback, throw the session away and get a new one. The object in memory may still have the state that was just undone."),
      heading("Which manager?"),
      text("Outside of Spring, version 6 supports only JTA, the standard for transactions in Java servers. In a server you have it. In a plain program or a test, take a library such as Bitronix or Narayana and make it known through JNDI:"),
      code("jndi.properties for tests", `
java.naming.factory.initial=bitronix.tm.jndi.BitronixInitialContextFactory`),
      text("With Spring, a local transaction with one database is also possible."),
      heading("What you must configure"),
      steps(
        "A data source with a name.",
        "`persistence.xml` with the unit `org.jbpm.persistence.jpa`, the data source, the dialect and the list of the engine's classes.",
        "The environment: entity manager factory and transaction manager.",
      ),
      text("Without a runtime manager, a stored session was created with `JPAKnowledgeService.newStatefulKnowledgeSession(base, config, env)` and found again with `loadStatefulKnowledgeSession(number, ...)`. You meet this in old code. For tests, `JBPMHelper` sets up a small database."),
      heading("In a container"),
      text("With container-managed transactions, the server begins and ends them around your methods. The engine must not try to do it too. So two pieces are replaced:"),
      code("For container-managed transactions", `
env.set(EnvironmentName.TRANSACTION_MANAGER,
        new ContainerManagedTransactionManager());
// and to give a session back:
session.execute(new ContainerManagedTransactionDisposeCommand());`),
      text("Do not swallow an exception of the engine in your method. The container must see it, or it commits half a result."),
      heading("Closing at the right time"),
      text("Disposing a session inside a transaction that is not finished leads to errors at the commit, because the engine wants to write once more. The runtime manager waits for the end of the transaction. If you do it by hand, register a synchronisation, or dispose after the commit."),
      heading("Optimistic or pessimistic"),
      text("Normally, rows carry a version number. If two calls change the same case, the later one gets an `OptimisticLockException`. Catch it outside, begin anew with a fresh session, and try two or three times."),
      text("If many calls hit the same case all the time, you can lock the rows:"),
      code("Lock when reading", `
env.set(EnvironmentName.USE_PESSIMISTIC_LOCKING, true);`),
      text("Then the second call waits. Keep transactions short, or everybody waits."),
      heading("A deadlock"),
      text("If a database locks whole tables or pages instead of rows, two calls may wait for each other: one has the case and wants the session, the other the reverse. Use a database with row locks, and turn them on where it is an option. If you still see it, make sure that your own tables are always changed in the same order."),
      note("Draw the line in the process. A step marked as asynchronous ends the transaction before it. Put this mark right after a person's work, so that a later error never destroys what somebody typed."),
    ],
    check: {
      question: "Your code saved an order and started a process in one transaction. The process script fails. What is in the database?",
      options: ["The order without the process", "Neither", "Both", "The process without the order"],
      answer: 1,
      why: "Both belong to one transaction, so both are undone.",
    },
  },
  {
    slug: "run-and-secure-the-old-workbench",
    title: "Run and secure the old workbench",
    summary: "Install the web application of version 6, know its folders and settings, give people roles, and run it on two servers.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The workbench is a web application in one WAR file. Somebody has to install it, save its data and decide who may do what."),
      heading("Install"),
      text("Take the WAR for your server: one is made for JBoss and WildFly, and one for Tomcat and Jetty. They differ only in the libraries that the server already has. For any other server, begin with the Tomcat one and adapt it."),
      heading("Where the work lies"),
      text("All drawings, forms and rules are Git repositories in the folder `.niogit`. Without a setting, it is created in the folder from which you started the server. If somebody starts it from another folder, everything seems to be gone. So set it:"),
      code("Settings that every server should have", `
-Dorg.uberfire.nio.git.dir=/srv/workbench
-Dorg.uberfire.metadata.index.dir=/srv/workbench
-Dorg.guvnor.m2repo.dir=/srv/workbench/maven`),
      text("The second is the search index, which can be built again. The third is the built-in Maven repository. Save the first and the third every day."),
      heading("Doors for Git"),
      list(
        "`org.uberfire.nio.git.daemon.enabled`, `.host`, `.port`: the plain Git protocol, port 9418. It has no login, so turn it off outside of a demo.",
        "`org.uberfire.nio.git.ssh.enabled`, `.host`, `.port`: SSH, port 8001, with the users of the workbench.",
        "`org.uberfire.nio.git.ssh.cert.dir`: folder of the server's key.",
      ),
      text("The host is `localhost` by default. Then nobody can clone from another computer."),
      text("More settings: `org.uberfire.domain` is the security domain, `org.uberfire.secure.key` is the password for stored passwords (change the default), and `org.kie.demo=false` leaves out the samples."),
      heading("People and roles"),
      text("The server checks the login. On WildFly, add someone with `bin/add-user.sh`, type \"Application User\", and give a role. No restart is needed."),
      list(
        "`admin`: everything, with users and repositories.",
        "`developer`: models, rules, forms, building and deploying, but cannot clone repositories.",
        "`analyst`: models too, but cannot deploy and does not see the repository management.",
        "`user`: works with tasks and processes.",
        "`manager`: only dashboards.",
      ),
      text("Some buttons can be allowed for each role in `workbench-policy.properties`: saving, deleting, copying, renaming and building a project."),
      heading("The command line tool"),
      text("Who may see which repository is not set in the web pages but with `kie-config-cli`:"),
      code("Only the shop team sees the shop repository", `
./kie-config-cli.sh                  # asks for ssh://localhost/system and a login
list-repo
create-org-unit
create-repo
add-repo-org-unit
add-role-repo                        # asks for the repository and the roles
push-changes
exit`),
      text("For each `add` there is a `remove`, for roles on units, repositories and projects, and for deployments. `list-org-units` and `list-deployment` show what is there."),
      text("Online, the tool works on a copy and publishes it with `push-changes` or `exit`. `discard` leaves without publishing. `./kie-config-cli.sh offline` works directly on the folder while the server is stopped, and nothing can be discarded."),
      text("A user sees a repository if one of their roles is allowed for it, or for its organisational unit."),
      heading("Two servers"),
      text("If one dies, the other goes on. Both need the same Git data, so two helpers keep them equal: ZooKeeper remembers who is there, and Helix leads the group."),
      steps(
        "Start ZooKeeper. Its file `zoo.cfg` names the data folder and port 2181.",
        "Tell Helix about the group:",
      ),
      code("Once for the whole group", `
./helix-admin.sh --zkSvr localhost:2181 --addCluster kie-cluster
./helix-admin.sh --zkSvr localhost:2181 --addNode kie-cluster nodeOne:12345
./helix-admin.sh --zkSvr localhost:2181 --addNode kie-cluster nodeTwo:12346
./helix-admin.sh --zkSvr localhost:2181 --addResource kie-cluster vfs-repo 1 LeaderStandby AUTO_REBALANCE
./helix-admin.sh --zkSvr localhost:2181 --rebalance kie-cluster vfs-repo 2
./run-helix-controller.sh --zkSvr localhost:2181 --cluster kie-cluster`),
      steps(
        "Start each server with its own values:",
      ),
      code("Server one", `
-Dorg.uberfire.cluster.id=kie-cluster
-Dorg.uberfire.cluster.zk=localhost:2181
-Dorg.uberfire.cluster.local.id=nodeOne_12345
-Dorg.uberfire.cluster.vfs.lock=vfs-repo
-Dorg.uberfire.nio.git.dir=/srv/nodeOne
-Dorg.uberfire.nio.git.daemon.port=9418`),
      text("`nodeOne:12345` looks like a host and a port, but it is only a name. In the server's setting, the colon becomes an underscore. On one computer, each server needs its own Git folder and its own ports."),
      text("The running processes need no such helper. Their state lies in the shared database. Timers need Quartz with its tables there, or both servers fire the same timer."),
      note("ZooKeeper should run on three computers. With one, you have only moved the single point that can fail."),
    ],
    check: {
      question: "After a restart, all projects are gone, but the disk has not changed. What is the first guess?",
      options: ["The users were deleted", "The server was started from another folder, and `.niogit` is looked for there", "Maven is offline", "The database is empty"],
      answer: 1,
      why: "Without the setting, the place depends on the start folder.",
    },
  },
  {
    slug: "projects-and-releases-in-the-workbench",
    title: "Projects and releases in the workbench",
    summary: "Move through units, repositories and projects, edit safely together, and bring a change from development to release.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Think of three boxes in each other. A department is an organisational unit. It owns repositories. A repository contains projects. A project contains the things you draw: processes, rules, forms and data."),
      code("Example of a structure", `
Insurance (unit)
  car-insurance (repository)
    contracts (project)     processes, decision tables, data objects
    claims (project)
Human resources (unit)
  hr (repository)
    hiring (project)`),
      heading("The parts of the screen"),
      list(
        "A perspective is a whole page for one job, such as authoring or tasks. Inside are panels, which you can move by their title and make larger.",
        "The project explorer has two views. The project view groups by kind, such as \"Business processes\" and \"Forms\". The repository view shows the real files with `src/main/resources` and `pom.xml`. The gear switches between them, and between links and folders. It can also download a project or a repository as a ZIP.",
        "The message panel shows errors of the last build with file, line and column.",
      ),
      heading("Working on a file"),
      text("Each editor has several tabs: the editor, an overview with description, versions and comments, the source, and settings such as imports. The buttons are save, delete, rename, copy, validate and versions."),
      list(
        "Every save is a commit and asks for a note. Old versions can be opened and restored.",
        "\"Validate\" checks the present state without saving.",
        "Before a data object is renamed or deleted, newer versions show where it is used. Older ones do not ask, so search first.",
        "The search finds names and content.",
      ),
      text("If a colleague saves the same file while you edit, you see a warning. \"Re-open\" loads their version, and your changes are lost. \"Ignore\" lets you go on. When you save, you are asked again, and \"Force save\" replaces their work. Talk first."),
      heading("The project editor"),
      text("It edits three files with forms:"),
      list(
        "`pom.xml`: group, artifact, version and dependencies on other JARs.",
        "`kmodule.xml`: rule bases and sessions, which is the default, whether equal objects count as the same, and whether time matters for events.",
        "`project.imports`: classes that you want to use in rules.",
      ),
      text("\"Build and deploy\" builds a KJAR, puts it into the internal Maven repository and starts it on the engine."),
      text("The artifact page shows this Maven repository. You can upload a JAR there. If it has no `pom.xml` inside, you are asked for group, artifact and version."),
      heading("Managed repositories"),
      text("In a normal repository everybody changes `master`. A managed one has a way for changes, and this way is itself a set of processes."),
      steps(
        "Configure: creates the branches `dev-1.0.0` and `release-1.0.0`. The version comes from the project.",
        "Work on the dev branch.",
        "Promote: choose commits, somebody from the group `kiemgmt` looks at them, and they are copied to the release branch. If they find something, a task with a remark goes back.",
        "Build: builds from a branch and can deploy at once.",
        "Release: fixes the version, builds, and raises the number for the next work.",
      ),
      text("\"Single project\" has one project in the repository. \"Multi\" has several that always get the same version."),
      heading("From outside by REST"),
      text("The same can be done by a script. All calls start a job and return its number at once:"),
      code("Clone, build, ask", `
POST /rest/repositories            {"name":"shop","requestType":"clone","gitURL":"https://git.example.org/shop"}
POST /rest/organizationalunits/insurance/repositories/shop
POST /rest/repositories/shop/projects          {"name":"orders"}
POST /rest/repositories/shop/projects/orders/maven/compile     also: test, install, deploy
GET  /rest/jobs/1377770574783-27               -> {"status":"SUCCESS", ...}`),
      text("States are ACCEPTED, SUCCESS, FAIL, BAD_REQUEST, DENIED, RESOURCE_NOT_EXIST, DUPLICATE_RESOURCE, SERVER_ERROR and GONE. The last means that the number is unknown, for example because the job was long ago. `DELETE /jobs/{id}` removes a job only if it has not begun."),
      heading("In your own page"),
      text("The address `...?standalone=true&path=...` shows just one file without the menus, and `perspective=...` shows one page. So you can put the drawing tool into your own portal. Give either a path or a perspective."),
      note("Deleting a repository in the workbench deletes the folder on the server. Clone it to another place first."),
    ],
    check: {
      question: "You saved with \"Force save\". What happened to your colleague's version?",
      options: ["It was joined with yours", "Yours is now the newest, and theirs is only in the version list", "It is lost for ever", "They got a copy"],
      answer: 1,
      why: "Every save is a commit, so the old state can still be restored by hand.",
    },
  },
  {
    slug: "data-objects-for-processes-and-rules",
    title: "Data objects for processes and rules",
    summary: "Build your own data types in the browser, read the Java class behind them, and use a JAR with types from elsewhere.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("A purchase has a customer, a date and several lines. Ten loose variables would be a mess. One object with a clear type is better."),
      heading("Create one"),
      text("Give a name and a package, then add fields:"),
      list(
        "A simple type such as `String`, `Integer`, `BigDecimal`, `Date` or `Boolean`, or a Java primitive such as `int`.",
        "Another data object: an order has a header.",
        "With the box \"List\": an order has many lines.",
      ),
      text("A label is the friendly name that people see in forms and rule editors. A parent class can be chosen, so that a private and a business customer share fields."),
      code("What the tool writes", `
@org.kie.api.definition.type.Label("Purchase order")
public class PurchaseOrder implements java.io.Serializable {
    static final long serialVersionUID = 1L;

    @org.kie.api.definition.type.Position(0)
    private String description;

    @org.kie.api.definition.type.Position(1)
    private java.util.List<OrderLine> lines;

    public PurchaseOrder() { }
    public PurchaseOrder(String description, java.util.List<OrderLine> lines) { ... }
    // get and set methods
}`),
      text("It is a normal Java class. The source tab lets you edit it, and the form view then shows your change. What the tool does not understand, it leaves alone."),
      heading("Settings for a field"),
      list(
        "Equals: this field belongs to the identity. The tool writes `@Key`, `equals`, `hashCode` and one more constructor. For an order this is the order number.",
        "Position: the place in short rule patterns, such as `PurchaseOrder(\"Paper\", $lines;)`.",
      ),
      text("Constructors: one is empty, one has all fields, one has those with a position, and one has the keys. If two would have the same types in the same order, only one is written."),
      heading("Settings for the object"),
      list(
        "Role \"event\": the object happened at a time. With \"timestamp\" and \"duration\" you name the fields for when and how long. \"Expires\" such as `2d` or `1h30m` says when rules may forget it.",
        "Property reactive: a rule looks again only if a field that it uses has changed. This avoids endless loops.",
        "Type safe: check field names already when building.",
        "Remotable: the class may travel through REST and JMS. The tool adds the needed annotations.",
      ),
      heading("Types from a JAR"),
      text("The company already has a class `Customer` in a library. Add the JAR as a dependency in the project editor, either by group, artifact and version, or by uploading it first. Its classes then appear in the type list with `-ext-` in front. You can use them as field types or as a parent, but not edit them."),
      text("Change the library in its own project, raise its version, and then the number in the dependency."),
      heading("Good habits"),
      list(
        "Use `BigDecimal` for money.",
        "Keep objects for processes small. Store the number of a customer and not their whole history.",
        "When a class changes, old cases still have the old form in the database. Adding a field is mostly fine if `serialVersionUID` stays. Renaming or changing a type breaks open cases.",
      ),
      note("Do not rename a field because it looks nicer. Forms, rules, conditions and stored cases use the name."),
    ],
    check: {
      question: "Which setting makes two order objects with the same number equal?",
      options: ["Position", "Equals (key)", "Remotable", "Label"],
      answer: 1,
      why: "Key fields are used in `equals` and `hashCode`.",
    },
  },
  {
    slug: "checking-and-simulating-a-drawing",
    title: "Checking and simulating a drawing",
    summary: "Use the drawing tool's less known buttons, find mistakes before a start, and try a process with a hundred imaginary cases.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A drawing tool can do more than boxes. The most useful part is hidden behind small icons."),
      heading("Drawing faster"),
      list(
        "Click on a shape, and small symbols appear beside it: the next task, a gateway, an arrow, an end. Click one, and it is placed and connected.",
        "The wrench changes the kind: a plain task becomes a user task without being drawn again.",
        "Double-click to name it.",
        "Bend points on an arrow let you lead it around other shapes. Add and remove them with two buttons.",
        "Align and group shapes, bring one to the front, lock some so that nobody moves them by mistake, and choose a colour theme.",
        "The dictionary is a list of the words of your business. When you name a task, it suggests them, so that \"client\" and \"customer\" do not both appear. It can be filled from a document.",
      ),
      heading("Safety nets"),
      list(
        "Local history keeps pictures of your work in the browser at an interval that you choose. After a crash you can restore one. It belongs to this browser only.",
        "Autosave saves to the server. Remember that every save is a commit.",
        "\"Sources\" shows BPMN, JSON or SVG. PDF and PNG are good for a meeting. You can also copy a small piece of HTML that shows the picture in another page.",
        "Import takes a BPMN file and either adds it to the drawing or replaces it. Very old processes in the language jPDL can be converted, but check every step afterwards.",
      ),
      heading("Finding mistakes"),
      text("Start the validation, and wrong shapes get a red border. Click one to read what is missing, or open the list of all issues. More than a hundred rules are checked, such as:"),
      list(
        "no start or no end, or a node without a way out,",
        "a user task without a task name,",
        "a script without a script, a gateway condition that is empty,",
        "a timer without a time.",
      ),
      text("A clean result means that the file is well formed. It does not mean that the business is right. A person must read it."),
      heading("Paths"),
      text("\"Process paths\" colours every possible way from start to end. Two uses: show the business one way after another, and count them for your test plan."),
      heading("Simulation"),
      text("You play a hundred cases without waiting. For each shape you set:"),
      list(
        "User task: processing time with a distribution, cost for an hour, number of people, working hours.",
        "Service task: time and its distribution.",
        "Arrows after an exclusive gateway: a probability each. Together they must be 100%.",
        "The process: currency and time unit.",
      ),
      text("Distributions: uniform between a smallest and a largest value; normal around an average with a deviation; Poisson for arrivals that are independent."),
      text("Then you choose how many cases and the pause between them, for example 100 cases, one every 50 minutes."),
      heading("Reading the result"),
      list(
        "The whole process: the shortest, longest and average time, and how many cases took each path.",
        "A task: working time and waiting time. A long wait means too few people.",
        "A person's task also shows how busy the people are and what it costs.",
        "The time line plays the run step by step.",
      ),
      code("An example", `
Review: 30 min work, 2 people, a case every 10 min
-> work arrives: 6 cases x 30 min = 180 min of work each hour
-> 2 people do 120 min each hour
-> the queue grows by 60 min of work every hour, without end`),
      text("With three people, work and capacity are equal. In real life, times vary, so a queue still grows. You need four, or a shorter review."),
      note("The result is only as good as your numbers. Take times and probabilities from the history of the old process, not from hope."),
    ],
    check: {
      question: "A task is 95% busy in the simulation. What does this tell you?",
      options: ["Everything is perfect", "Even small variations will make long queues", "The task is not needed", "The simulation is wrong"],
      answer: 1,
      why: "Near full load, waiting time grows quickly.",
    },
  },
  {
    slug: "forms-from-first-field-to-formula",
    title: "Forms from first field to formula",
    summary: "Build forms in the older form tool: data origins, field types, layout, formulas, lists of objects and choices.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A person sees only the form. If it is bad, the best process does not help."),
      heading("Which form belongs to what"),
      text("By name. `CreateOrder-taskform` belongs to the task with the task name `CreateOrder`. `shop.purchase-taskform` belongs to the start of the process with the id `shop.purchase`. The drawing tool can generate all forms with one button. Generating again overwrites your changes in the simple editor, while the graphical one merges them."),
      heading("Data origins"),
      text("A form is connected to data by origins. Each has a name, an input id and an output id:"),
      code("For the task \"Create order\"", `
id: po      input: po_in      output: po_out      type: PurchaseOrder`),
      text("`po_in` is an input of the task and `po_out` an output. If only the input is set, you can show but not save. If the output is missing, the user types and nothing arrives."),
      text("Types are a data object, a Java class, or a basic type."),
      heading("Add fields"),
      list(
        "By origin: choose `po`, and its fields appear. They are connected already.",
        "By type: take a field from the palette. You must fill in the two bindings yourself, such as `po/description`.",
      ),
      text("Field types: short text, long text, rich text, email, whole numbers in four sizes, decimal numbers in three, check box, date with and without time, document, link, simple subform and multiple subform. HTML text and lines are only for looks."),
      heading("Properties of a field"),
      text("Label, required, read only, help text, message for errors, size, longest input, style, and for some a pattern. A pattern is a regular expression for texts and a number format for decimals. \"Group with previous\" puts the field beside the one before."),
      text("For the whole form, you choose how fields stand: in the order you put them, one below the other, or by your own HTML:"),
      code("Own layout", `
<table>
  <tr><td>$label{po_customer}</td><td>$field{po_customer}</td></tr>
</table>`),
      heading("Formulas"),
      text("A formula begins with `=`. Fields of the form are in curly braces, and the rest is Java:"),
      code("From simple to useful", `
=new java.util.Date()                             default value: today
={line_unitPrice}*{line_amount}                   price of a line
={sum(po_lines/line_total)}                       total of all lines
="Order for " + {po_header/header_customer}       a text from a field in a subform`),
      text("The default formula is used once, when the form opens. The other is worked out again after each change. Make calculated fields read only. And calculate again on the server, because what arrives from a browser can be changed."),
      heading("Choices"),
      text("\"Range\" turns a text field into a list. The part before the comma is stored, and the part after it is shown:"),
      code("A list", `
{approved,Approve;rejected,Reject;change,Ask for changes}`),
      text("A formula can also build it from data."),
      heading("Objects inside objects"),
      text("An order has a header, so use a simple subform:"),
      steps(
        "Make a form `OrderHeader` with an origin of type header.",
        "In the order form, choose the field `header`, type \"simple subform\", and select `OrderHeader` as the default form.",
      ),
      text("Until you do this, you read \"There is no default form\"."),
      text("An order has many lines, so use a multiple subform. It shows a table with buttons to add, edit and delete:"),
      list(
        "Default form for editing one line. If you want, another for looking at it and one that decides the columns of the table.",
        "Texts of the buttons, and whether adding, editing, deleting and looking are allowed.",
        "\"Expanded\" shows table and entry together. \"Data entry in table\" lets people type directly in the rows.",
      ),
      note("Keep forms short. Ask only what the next step needs. A field that nobody reads later is a reason for wrong entries."),
    ],
    check: {
      question: "A user fills in the form and completes the task, but the variable is empty. What do you check first?",
      options: ["The style", "The output id of the data origin and the mapping of the task", "The pattern", "The label"],
      answer: 1,
      why: "Without an output, the value has no way back.",
    },
  },
  {
    slug: "files-own-fields-and-forms-in-your-page",
    title: "Files, own fields and forms in your page",
    summary: "Let people upload documents, write a new kind of field, and show the engine's forms inside your own website.",
    level: "advanced",
    minutes: 10,
    body: [
      text("Sooner or later somebody says: \"And here they should upload the invoice.\""),
      heading("Documents"),
      steps(
        "Process variable `invoice` of type `org.jbpm.document.Document`.",
        "Map it to the task's input and output.",
        "The generated form has a file field. After the upload, it shows name, size and a link.",
        "Tell the engine how to store it, by a marshalling strategy in the deployment descriptor.",
      ),
      code("How the engine stores the file", `
<marshalling-strategy>
  <resolver>mvel</resolver>
  <identifier>new org.jbpm.document.marshalling.DocumentMarshallingStrategy()</identifier>
</marshalling-strategy>`),
      text("The one that is included writes into a folder of the server. That is for trying out. For production, write your own that talks to your document store. A strategy has few methods:"),
      list(
        "`accept(object)`: is this mine?",
        "`marshal`: save the file and return only a small key, which goes into the engine's database.",
        "`unmarshal`: use the key to get the object back.",
      ),
      text("So the database stays small, and the file is in the right place. The same idea works for any large object, for example a customer that lives in a table of its own."),
      text("Always check uploads on the server: size, real type, a new name that you choose, and never a folder from which programs can be run."),
      heading("A field type of your own"),
      text("You want stars instead of a number. Write a class that implements `CustomFieldType` with four methods:"),
      code("Five stars", `
public class StarsField implements CustomFieldType {
    public String getDescription(Locale locale) { return "Stars"; }

    public String getShowHTML(Object value, String fieldName, String namespace,
                              boolean required, boolean readonly, String... params) {
        int n = value == null ? 0 : (Integer) value;
        return "*****".substring(0, Math.min(n, 5));
    }

    public String getInputHTML(Object value, String fieldName, String namespace,
                               boolean required, boolean readonly, String... params) {
        return "<input type='number' min='0' max='5' name='" + fieldName + "' value='"
                + (value == null ? "" : (Integer) value) + "'>";
    }

    public Object getValue(Map request, Map files, String fieldName, String namespace,
                           Object previous, boolean required, boolean readonly, String... params) {
        String[] sent = (String[]) request.get(fieldName);
        return sent == null || sent[0].isEmpty() ? previous : Integer.valueOf(sent[0]);
    }
}`),
      text("Put the class into a JAR on the server's classpath. In the form tool, change the field's type to \"custom field\" and choose \"Stars\". Five free parameters can be given for each field, and arrive in `params`."),
      text("The value must have the type of the field. If you show texts that people typed, change `<`, `>`, `&` and quotes into safe codes, or somebody can bring a script into your page."),
      heading("Forms in your own page"),
      text("The workbench has a small JavaScript file, `jbpm-forms-rest-integration.js`. It loads a form into a part of your page and sends commands:"),
      code("Show the start form, then start", `
const forms = new jBPMFormsAPI();

forms.showStartProcessForm("https://bpm.example.org/kie-wb/",
    "org.shop:orders:1.0", "shop.purchase", "formBox",
    () => { document.getElementById("send").hidden = false; },
    (error) => { document.getElementById("message").textContent = "Cannot load: " + error; });

document.getElementById("send").addEventListener("click", () =>
    forms.startProcess("formBox",
        (answer) => { document.getElementById("message").textContent = "Started"; },
        (error) => { document.getElementById("message").textContent = "Failed: " + error; }));`),
      text("Parameters: address of the workbench, deployment, process, id of the box, what to do on success, what to do on failure."),
      text("For tasks: `showTaskForm(address, taskId, box, ok, bad)`, then `claimTask`, `startTask`, `releaseTask`, `saveTask` and `completeTask`, each with box, ok and bad. `clearContainer(box)` empties the box."),
      text("The person must be logged in to the workbench too, so you need one login for both."),
      note("Many teams build their own forms with their normal web tools and talk to the engine by REST. Then you have full freedom, and the engine can be replaced later."),
    ],
    check: {
      question: "Why does a document strategy store only a key in the engine's database?",
      options: ["Keys look better", "The state of a case is written after every step, and a large file would make this slow", "Files cannot be stored", "To hide the file"],
      answer: 1,
      why: "The bytes of the state should stay small.",
    },
  },
  {
    slug: "deployment-descriptors-in-detail",
    title: "Deployment descriptors in detail",
    summary: "Every entry of the version 6 deployment file, how the levels are merged, and how objects are created from text.",
    level: "advanced",
    minutes: 10,
    body: [
      text("How shall this package run? One XML file answers: `META-INF/kie-deployment-descriptor.xml` in the KJAR. If it is missing, the server's defaults are used."),
      heading("All entries"),
      list(
        "`persistence-unit` and `audit-persistence-unit`: where state and history go. Default `org.jbpm.domain`.",
        "`persistence-mode`: `JPA` or `NONE`.",
        "`audit-mode`: `JPA`, `JMS` or `NONE`.",
        "`runtime-strategy`: `SINGLETON`, `PER_REQUEST` or `PER_PROCESS_INSTANCE`.",
        "`marshalling-strategies`: how special variables are stored.",
        "`event-listeners` and `task-event-listeners`.",
        "`work-item-handlers`, `globals`, `environment-entries`, `configurations`: each with a name.",
        "`required-roles`: who may use it.",
        "`remoteable-classes`: classes that may travel through REST and JMS.",
      ),
      code("A real example", `
<deployment-descriptor xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <runtime-strategy>PER_PROCESS_INSTANCE</runtime-strategy>
  <audit-mode>JMS</audit-mode>
  <work-item-handlers>
    <work-item-handler>
      <resolver>mvel</resolver>
      <identifier>new org.shop.StockHandler(runtimeManager)</identifier>
      <name>Stock</name>
    </work-item-handler>
  </work-item-handlers>
  <required-roles>
    <required-role>view:clerk</required-role>
    <required-role>execute:shop-manager</required-role>
  </required-roles>
</deployment-descriptor>`),
      text("You may leave out what you do not change."),
      heading("From text to an object"),
      text("A handler or a listener is an object, and the file has only text. A resolver makes one from the other:"),
      list(
        "`reflection`: the identifier is a class name. Parameters are listed one by one.",
        "`mvel`: the identifier is an expression, as above. Short, and mostly the best.",
        "`spring`: the identifier is the name of a bean. Only inside a Spring application.",
      ),
      text("Five names are always there: `entityManagerFactory`, `runtimeManager`, `kieSession`, `taskService` and `executorService`."),
      code("The same with reflection", `
<work-item-handler>
  <resolver>reflection</resolver>
  <identifier>org.shop.StockHandler</identifier>
  <parameters>
    <parameter xsi:type="xs:string" xmlns:xs="http://www.w3.org/2001/XMLSchema">runtimeManager</parameter>
  </parameters>
  <name>Stock</name>
</work-item-handler>`),
      heading("Four levels"),
      steps(
        "The server's file. Name your own with `-Dorg.kie.deployment.desc.location=file:/srv/descriptor.xml`. It must be complete.",
        "Files in KJARs that yours depends on.",
        "The file in your KJAR.",
        "What is given while deploying, by the web page or REST.",
      ),
      text("They are merged from top to bottom. For each step, the upper one is called master, and the lower one slave. The mode decides:"),
      list(
        "`MERGE_COLLECTIONS` (default): single values of the lower win if they are not empty, and lists are joined.",
        "`OVERRIDE_EMPTY`: all that is not empty in the lower wins, also lists.",
        "`OVERRIDE_ALL`: only the lower counts. So it must be complete.",
        "`KEEP_ALL`: only the upper counts. With this, an administrator can forbid changes.",
      ),
      code("Example with the default mode", `
server:  strategy SINGLETON          listeners [Metrics]
KJAR:    strategy PER_REQUEST        listeners [Audit]
result:  strategy PER_REQUEST        listeners [Metrics, Audit]`),
      heading("Roles"),
      text("Without a prefix, a role is needed for everything. `view:` is for seeing definitions and instances, `execute:` for starting, signalling and aborting, and `all:` for both. People without the role do not see the process in the lists."),
      heading("Classes for remote use"),
      text("If \"auto\" is on, classes with the needed annotations are found by themselves: those in the KJAR and in its direct dependencies marked as remotable. Otherwise list them."),
      note("After a change, build a new version. A running deployment keeps the settings it began with, and cases with another session strategy cannot be moved."),
    ],
    check: {
      question: "The server says `SINGLETON`, the KJAR says nothing, and somebody gives `PER_REQUEST` while deploying. What is used?",
      options: ["`SINGLETON`", "`PER_REQUEST`", "`PER_PROCESS_INSTANCE`", "An error"],
      answer: 1,
      why: "The last level has a value that is not empty, so it wins in the default mode.",
    },
  },
  {
    slug: "dashboards-from-the-process-history",
    title: "Dashboards from the process history",
    summary: "Use the ready dashboard, build your own from SQL, and read the numbers without fooling yourself.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("\"How many cases are open? Why does it take so long?\" A dashboard answers without a developer."),
      heading("The ready one"),
      text("It has a page about processes and one about tasks. On the left you filter by status, version, person and dates. Click on a piece of a chart, and all others show only this part. Click on the number of instances, and you see the list."),
      text("Behind it are two tables: `ProcessInstanceLog` with one row for a case and `BAMTaskSummary` with one row for a task (`taskid`, `taskname`, `status`, `createddate`, `startdate`, `enddate`, `processinstanceid`, `userid`, `duration`)."),
      text("About fifteen questions are prepared: number of cases in total, by process, status, version, person, start day and end day, and duration as shortest, average and longest. The same exists for tasks."),
      heading("Your own page"),
      steps(
        "External connection: where are the data? Take the server's data source or another database.",
        "Data provider: an SQL query or a CSV file. Give each column a readable name.",
        "Key figure: choose a provider, what is on the axis, what is counted or added up, and the kind of chart.",
        "Page: put figures and a filter on it.",
      ),
      text("Pages can be exported and imported as a file, so keep that file in Git."),
      heading("Filters inside SQL"),
      text("The tool puts the filter into your query at a marked place:"),
      code("Tasks for each person", `
select ts.userid, count(ts.taskid) as tasks, avg(ts.duration) as duration
from bamtasksummary ts
left join processinstancelog ps on ts.processinstanceid = ps.processinstanceid
where ts.userid is not null
  and {sql_condition, optional, ps.processname, processname}
  and {sql_condition, optional, ts.createddate, createddate}
group by ts.userid`),
      text("The parts of the mark are: the word, `optional`, the column in the database, and the name of the filter. If nothing is chosen, an optional condition is left out. Without `optional`, the query runs only when the filter has a value."),
      text("The join is a left join, because tasks that people created by hand belong to no process."),
      heading("Numbers that mislead"),
      list(
        "The average hides a lot. Nine cases in one day and one in 91 days give an average of ten. Show the middle value (median) and the slowest tenth too.",
        "\"Average of completed cases\" leaves out the ones that are still stuck. Show the age of the open ones beside it.",
        "Few cases for a person do not mean lazy. Perhaps they get the hard ones. Do not use such charts to judge people, and in many countries you must ask the workers' council before you show them.",
        "A count without a time range always grows and says nothing. Choose a period.",
      ),
      heading("Which numbers help?"),
      list(
        "Arrivals and completions for each week. If more arrive than end, the pile grows.",
        "Waiting time of each task from created to started, and working time from started to ended.",
        "How many cases took the path \"ask again\".",
        "How many are over their due date today.",
      ),
      code("Waiting and working time", `
select taskname,
       avg(timestampdiff(minute, createddate, startdate)) as waiting,
       avg(timestampdiff(minute, startdate, enddate))     as working
from bamtasksummary where enddate is not null group by taskname;`),
      note("Heavy reports on the engine's own database slow down the cases. Copy the history at night, or send it to a second database."),
    ],
    check: {
      question: "The dashboard shows a good average, but customers complain. What do you look at next?",
      options: ["The colours", "The slowest cases and the age of open cases", "The number of versions", "The server's memory"],
      answer: 1,
      why: "The average of finished cases hides both.",
    },
  },
  {
    slug: "the-rest-interface-of-version-6",
    title: "The REST interface of version 6",
    summary: "All addresses for processes, tasks, history and deployments, with the small rules about types, paging and errors.",
    level: "advanced",
    minutes: 12,
    body: [
      text("You maintain a program that talks to a version 6 server. This is the list you need. All addresses begin with `https://server/jbpm-console/rest`. For `business-central` or `kie-wb`, only this part of the name differs."),
      heading("Processes"),
      text("`{d}` is the deployment, such as `org.shop:orders:1.0`."),
      code("Runtime", `
POST /runtime/{d}/process/{processId}/start?map_customer=mina&map_amount=40i
POST /runtime/{d}/process/{processId}/startform          address of the start form
GET  /runtime/{d}/process/instance/{id}                  only while it is active
POST /runtime/{d}/process/instance/{id}/abort
POST /runtime/{d}/process/instance/{id}/signal?signal=paid&event=40
GET  /runtime/{d}/process/instance/{id}/variable/{name}
POST /runtime/{d}/signal?signal=shopClosed               all cases
GET  /runtime/{d}/workitem/{id}
POST /runtime/{d}/workitem/{id}/complete?map_result=ok   also: abort
POST /runtime/{d}/withvars/process/{processId}/start     the answer contains the variables`),
      text("With `withvars` you can also read and signal an instance."),
      heading("Types in an address"),
      text("An address has only text. So a number at the end tells the type: `40` and `40l` are `Long`, and `40i` is `Integer`. Everything else is a text. If a condition compares with an `Integer` and you sent `40`, it fails. `map_` in front of a name puts a value into the map of parameters. It works for starting, completing work items and tasks, and failing tasks."),
      heading("Tasks"),
      code("The user is the one who logs in", `
GET  /task/query?potentialOwner=mina&status=Ready&status=Reserved
GET  /task/{id}            GET /task/{id}/content        GET /task/{id}/showTaskForm
POST /task/{id}/claim      start  stop  release  suspend  resume  skip  exit  activate
POST /task/{id}/complete?map_approved=true
POST /task/{id}/fail
POST /task/{id}/delegate?targetId=ravi                   also: forward
POST /task/{id}/nominate?user=ravi&group=IT
POST /task/{id}/claimnextavailable?language=en-UK`),
      text("Rules of `/task/query`:"),
      list(
        "The same parameter twice means \"or\": both states are fine.",
        "Different parameters mean \"and\". With `union=true`, they mean \"or\".",
        "State names may be in small or capital letters, but user names must be exact. `Mina` is not `mina`.",
        "Other parameters: `workItemId`, `taskId`, `businessAdministrator`, `taskOwner`, `processInstanceId`, `language`.",
      ),
      text("You see only tasks in which you have a role."),
      heading("History"),
      code("Works also for cases that have ended", `
GET  /history/instances
GET  /history/instance/{id}            /child   /node   /node/{nodeId}   /variable   /variable/{name}
GET  /history/process/{processId}
GET  /history/variable/{name}          /value/{value}   /instances   /value/{value}/instances
POST /history/clear                    deletes the whole history!`),
      text("So \"which cases have customer 4711\" is `/history/variable/customerId/value/4711/instances`."),
      heading("Deployments"),
      text("`GET /deployment` lists them. `GET /deployment/{d}` shows one with its state. `POST /deployment/{d}/deploy?strategy=PER_REQUEST&mergemode=OVERRIDE_EMPTY` starts one, and `/undeploy` removes it. A descriptor can be sent as XML in the body."),
      text("Both return 202, which means \"accepted\" and not \"done\". Ask with GET until the state is `DEPLOYED` or `DEPLOY_FAILED`. The settings cannot be changed later. Undeploying fails while cases are open."),
      text("The name has three to five parts: group, artifact, version, and if you want, rule base and session."),
      heading("Paging"),
      text("`page` and `pageSize`, or short `p` and `s`. The first page is 1, and ten entries are the default. If you give both the long and the short name, the long one counts. Page 0 or below gives all, or an error, depending on the version, so do not use it."),
      heading("JSON or XML"),
      text("XML is the default. For JSON, send `Accept: application/json`."),
      heading("With one session for each instance"),
      text("Calls without the number of the case in the address, such as those for work items, need it as `runtimeProcInstId=77`."),
      heading("Your own classes"),
      text("To send an object, it must have XML annotations with a name, a constructor without parameters, and be part of the KJAR. Task calls do not name a deployment, so add `deploymentId=org.shop:orders:1.0`."),
      heading("Many commands at once"),
      text("`POST /runtime/{d}/execute` and `/task/execute` take XML with a list of commands, such as start, signal, complete. The Java client uses them inside. By hand, prefer the simple addresses."),
      note("The call for the instance gives code 400 after the case has ended. This is not a fault of your program. Ask the history then."),
    ],
    check: {
      question: "You start with `map_amount=100`, and a Java script fails to turn the value into an `Integer`. What do you change?",
      options: ["`map_amount=100i`", "`map_amount=100l`", "`amount=100`", "`map_amount=\"100\"`"],
      answer: 0,
      why: "Without a letter, a number becomes a `Long`.",
    },
  },
  {
    slug: "java-and-queue-clients-for-version-6",
    title: "Java and queue clients for version 6",
    summary: "Use the engine from another program as if it were local, over HTTP or over message queues, and know the limits.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Instead of writing addresses, a Java program can use the same interfaces as inside the engine. The client sends each call to the server and waits for the answer."),
      heading("Over HTTP"),
      code("The library kie-services-client", `
RemoteRestRuntimeFactory factory = new RemoteRestRuntimeFactory(
        "org.shop:orders:1.0", new URL("https://bpm.example.org/jbpm-console/"), user, password);
RemoteRuntimeEngine engine = factory.newRuntimeEngine();

KieSession session = engine.getKieSession();
ProcessInstance p = session.startProcess("order", Map.of("customer", "mina"));

TaskService tasks = engine.getTaskService();
AuditService history = engine.getAuditService();`),
      text("Other constructors take a longest waiting time in seconds, or a switch for login by form, which Tomcat needs."),
      text("Later versions of the library build it step by step, with `RemoteRestRuntimeEngineFactory.newBuilder().addUrl(...)...`. Look at the version that you have."),
      heading("What is different from local"),
      list(
        "Every call is a request over the network. Ten getters are ten requests.",
        "Nothing is shared. The session object keeps no state, so there is nothing to dispose.",
        "The returned instance is a copy to read. Changing it changes nothing on the server.",
        "Only a part of the methods exists. Others throw `UnsupportedOperationException`. You get start with parameters or a key, signal, abort, read an instance, facts count, globals, fire rules, complete and abort work items, all task actions, and the lists of the audit service.",
        "Errors on the server arrive as a `RuntimeException`. The reason is only in the text.",
        "There is no common transaction. Your database may commit although the call failed, and the other way round.",
      ),
      text("Your own classes must be known on both sides. Give them to the factory before the first call: `factory.addExtraJaxbClasses(Set.of(Order.class))`."),
      heading("Over queues"),
      text("The server has three queues: `KIE.SESSION` for processes, `KIE.TASK` for tasks, and `KIE.RESPONSE` for answers. The two for requests do the same. They are separate only so that many task calls do not block process calls."),
      code("Three ways to tell the factory where they are", `
new RemoteJmsRuntimeEngineFactory(deployment, serverUrl, user, password);          // JBoss, WildFly
new RemoteJmsRuntimeEngineFactory(deployment, initialContext, user, password, 5);  // from JNDI
new RemoteJmsRuntimeEngineFactory(deployment, connectionFactory,
        sessionQueue, taskQueue, responseQueue, user, password, 5);                // direct`),
      text("After that, all looks the same. The 5 is the longest wait for an answer in seconds. If it is over, the command may still be done later. So do not simply send it again."),
      heading("By hand, for special cases"),
      text("A message is a `BytesMessage` with XML in it:"),
      steps(
        "Create a request with the deployment and one or more commands.",
        "Set a correlation id, so that you find your answer.",
        "Set the property for the kind of serialisation, and the deployment id if your own classes are inside.",
        "Send it, then read from the response queue with a selector for your id.",
        "The answers come in one message. Each has the index of its command, or is an error.",
      ),
      text("Two things are not possible over queues: managing deployments and reading a variable of your own class."),
      heading("Which one?"),
      list(
        "A screen that waits for an answer: HTTP.",
        "Another system that must not lose a start, even if the engine is down: a queue.",
        "In the same application: use the engine directly.",
      ),
      text("For version 7, use the KIE Server client from the earlier lesson. This one no longer exists there."),
      note("Put all calls into one class of your own, such as `OrderProcess.start(order)`. When the server is replaced, you change only this class."),
    ],
    check: {
      question: "The queue client reports a timeout after 5 seconds. Was the process started?",
      options: ["No, never", "It may have been, or may start later", "Yes, always", "Only with REST"],
      answer: 1,
      why: "The message is still in the queue, and only the waiting ended.",
    },
  },
  {
    slug: "ide-git-and-maven-for-process-projects",
    title: "IDE, Git and Maven for process projects",
    summary: "Bring a project from the browser to your computer, edit it in Eclipse, send it back, and let versions update themselves.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("An analyst draws in the browser. You write Java on your computer. Both must work on the same project. Git connects the two."),
      heading("Get the project"),
      text("The workbench is also a Git server:"),
      code("From the server to your computer", `
git clone ssh://mina@localhost:8001/shop
cd shop/orders
mvn clean install`),
      text("Use the login of the workbench. A project from here is a normal Maven project, so any IDE can open it."),
      heading("Work together"),
      code("The daily round", `
git fetch origin
git merge origin/master        # take the drawings of the colleague
# ... edit, test ...
git add . && git commit -m "Check stock before payment"
git push origin master`),
      text("After the push, the browser shows your change. If two people change the same drawing at once, Git finds a conflict inside XML with thousands of coordinates. Joining it by hand is hard. So agree who edits which drawing, and split large ones into subprocesses."),
      heading("Eclipse"),
      text("The plugin for version 6 adds:"),
      list(
        "A wizard for a new project, empty or with a sample process and a test.",
        "\"Convert to jBPM project\" for one that exists.",
        "A runtime: a folder with the JARs. You choose it in the settings. The runtime made by the plugin has only the smallest set. For persistence or tasks, add more JARs, or use Maven, which is better.",
        "An editor for BPMN. Use the newer BPMN modeller. The first one knows less.",
        "Import of ready service nodes from a service repository.",
      ),
      heading("Looking inside while debugging"),
      text("Start \"Debug as Drools application\" and stop at a breakpoint in Java code or in a script. You cannot set one on a shape. Then these views help, if you have the session in a variable and it is selected:"),
      list(
        "Process instances: which run, and the current step in the drawing.",
        "Audit: a log file of all events, written by a file logger, that you open afterwards.",
        "Working memory: the facts. Agenda: rules that wait. Globals: shared objects.",
      ),
      text("In a test with a database, the list may stay empty, because the engine puts the cases away after each step. For debugging, turn persistence off in the test's constructor."),
      heading("Maven without guessing"),
      text("All parts must have the same version. A BOM, a list of versions that fit, does this:"),
      code("pom.xml for version 6", `
<dependencyManagement><dependencies><dependency>
  <groupId>org.jbpm</groupId><artifactId>jbpm-bom</artifactId>
  <version>\${jbpm.version}</version><type>pom</type><scope>import</scope>
</dependency></dependencies></dependencyManagement>
<dependencies>
  <dependency><groupId>org.jbpm</groupId><artifactId>jbpm-kie-services</artifactId></dependency>
  <dependency><groupId>org.jbpm</groupId><artifactId>jbpm-test</artifactId><scope>test</scope></dependency>
</dependencies>`),
      text("The file `src/main/resources/META-INF/kmodule.xml` makes the JAR a KJAR. Even an empty one is enough: `<kmodule xmlns=\"http://jboss.org/kie/6.0.0/kmodule\"/>`. Then there is one rule base with everything, and one normal session."),
      heading("New versions without a restart"),
      text("With `kie-ci` on the classpath, a program can load a KJAR from a Maven repository, and look for newer ones:"),
      code("A scanner", `
ReleaseId id = services.newReleaseId("org.shop", "rules", "[1.0,2.0)");
KieContainer container = services.newKieContainer(id);
KieScanner scanner = services.newKieScanner(container);
scanner.start(10_000L);     // every 10 seconds; or scanner.scanNow()`),
      text("It works only with a version that can change: a `-SNAPSHOT`, a range, or `LATEST`. A fixed `1.0.0` never changes. `container.updateToVersion(newId)` changes it when you say so."),
      text("For rules this is useful. For processes it is dangerous, because open cases would suddenly go on with another drawing. Install new process versions beside the old ones."),
      note("In production, avoid a scanner with a snapshot. Nobody can then say which rules were valid yesterday."),
    ],
    check: {
      question: "Why does a scanner on `org.shop:rules:1.0.0` never find anything?",
      options: ["The time is too short", "A released fixed version does not change", "The JAR is too big", "Rules cannot be loaded"],
      answer: 1,
      why: "Only a range, `LATEST` or a snapshot can point to something new.",
    },
  },
  {
    slug: "the-engine-in-spring-cdi-ejb-and-osgi",
    title: "The engine in Spring, CDI, EJB and OSGi",
    summary: "Put the version 6 engine into your own application, choose between one manager and a full server, and pass on the user.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Every framework answers the same four questions: who makes the engine, who opens the transaction, who is the user, and where do handlers come from?"),
      heading("First decision"),
      text("Do you need to add processes while the program runs?"),
      list(
        "No: one fixed runtime manager. Little to set up.",
        "Yes: the services (`DeploymentService`, `ProcessService`, `UserTaskService`, `RuntimeDataService`, `DefinitionService`). Then your program is a small process server.",
      ),
      heading("Spring with one manager"),
      code("The three important beans", `
<bean id="environment" class="org.kie.spring.factorybeans.RuntimeEnvironmentFactoryBean">
  <property name="type" value="DEFAULT"/>
  <property name="entityManagerFactory" ref="emf"/>
  <property name="transactionManager" ref="txManager"/>
  <property name="assets"><map>
    <entry key-ref="orderProcess"><util:constant static-field="org.kie.api.io.ResourceType.BPMN2"/></entry>
  </map></property>
</bean>
<bean id="manager" class="org.kie.spring.factorybeans.RuntimeManagerFactoryBean" destroy-method="close">
  <property name="identifier" value="orders"/>
  <property name="type" value="PER_PROCESS_INSTANCE"/>
  <property name="runtimeEnvironment" ref="environment"/>
</bean>`),
      text("Types of the environment: `DEFAULT`, `EMPTY`, `DEFAULT_IN_MEMORY`, `DEFAULT_KJAR` (from a Maven repository) and `DEFAULT_KJAR_CL` (from the classpath). Each needs its assets: a rule base, a list of files, or a KJAR."),
      text("The identifier is required and must be unique. Without a type you get `SINGLETON`."),
      text("The transaction manager must be Spring's. There are four pairings: JTA or a local database transaction, each with a factory of entity managers or one shared entity manager. Local transactions work only together with Spring, and only with one database."),
      heading("Spring with services"),
      text("Each service is a bean that gets the others. You write one class yourself, the identity provider. It tells the engine who is logged in:"),
      code("Read the user from Spring Security", `
public class SpringIdentity implements IdentityProvider {
    private Authentication user() { return SecurityContextHolder.getContext().getAuthentication(); }

    public String getName() { return user() == null ? "system" : user().getName(); }

    public List<String> getRoles() {
        return user() == null ? List.of()
                : user().getAuthorities().stream().map(GrantedAuthority::getAuthority).toList();
    }

    public boolean hasRole(String role) { return getRoles().contains(role); }
}`),
      text("Do not return `false` for every role, as short samples do. Then nobody could see a process that needs one."),
      heading("CDI"),
      text("Beans find each other by type and by small marks."),
      list(
        "The five services can be injected directly.",
        "You write producer methods for what the engine needs: `EntityManagerFactory`, `UserGroupCallback`, `UserInfo`, `IdentityProvider`.",
        "Handlers come from a bean that implements `WorkItemHandlerProducer`, and listeners from `EventListenerProducer` with a mark `@Process`, `@Agenda` or `@WorkingMemory`. Return new objects each time.",
        "Deployments can be observed:",
      ),
      code("React to a deployment", `
public void added(@Observes @Deploy DeploymentEvent event) {
    log.info("Ready: " + event.getDeploymentId());
}
public void removed(@Observes @Undeploy DeploymentEvent event) { /* tidy up */ }`),
      text("A `RuntimeManager` can also be injected with `@Singleton`, `@PerRequest` or `@PerProcessInstance`. But then there is only one for the whole application. Otherwise use the services."),
      heading("EJB"),
      text("The services exist as ready EJBs with a local and a remote interface, such as `ProcessServiceEJBLocal`."),
      list(
        "The container opens and ends the transactions.",
        "The user is the caller of the EJB. EJB can answer \"has this role?\" but cannot list all roles, so `getRoles` is empty. Without security, everybody is `anonymous`.",
        "Where users and groups come from is set with `-Dorg.jbpm.ht.callback=` and one of `mvel` (for tests), `ldap`, `db`, `jaas`, `props` or `custom`. For names and mail addresses, `-Dorg.jbpm.ht.userinfo=` with `ldap`, `db`, `props` or `custom`.",
        "Every three seconds, each server looks whether another has deployed something, and does the same.",
        "From another program, use the remote interface. Objects of your own classes are sent in packed form (`RemoteMap`, `RemoteObject`), because the EJB does not know them. Runtime managers cannot be fetched remotely.",
      ),
      heading("OSGi"),
      text("In OSGi, a program is made of bundles that say what they need. The engine's JARs are bundles, and there is a file of features for Apache Karaf that installs them. If a class is not found, a package is missing in the import list, or the wrong class loader reads your model."),
      note("In every framework, errors must reach the one who opened the transaction. If you catch an engine error and go on, half of the work may be stored."),
    ],
    check: {
      question: "New processes must be added by an administrator while the program runs. What do you use?",
      options: ["One runtime manager", "The services with deployments", "Only the task service", "A scanner on a fixed version"],
      answer: 1,
      why: "The deployment service makes and removes a manager for each package.",
    },
  },
  {
    slug: "background-jobs-and-parallel-work",
    title: "Background jobs and parallel work",
    summary: "Why parallel branches are not parallel threads, how to run slow work in the background, retry it and repeat it.",
    level: "advanced",
    minutes: 11,
    body: [
      text("You draw a parallel gateway with three web calls of ten seconds. How long does it take? In the engine, thirty seconds, not ten."),
      heading("Parallel in the drawing is not parallel in the computer"),
      text("A case is always moved by one thread. At a parallel gateway, the engine starts the first branch, goes on until it must wait, then the second. Several threads on one case would need locks everywhere."),
      text("So nothing in a case may be slow. A `Thread.sleep` in a script stops the whole call. A handler that waits for an answer does too, and the transaction stays open with it."),
      text("The way out: a handler that only gives the work away and returns. A human task is the best example. It writes a task and is done. The answer comes days later."),
      heading("The executor"),
      text("You could start your own thread in the handler. But then nobody tries again after an error, nothing is recorded, and after a restart the work is lost. The executor solves this. It writes jobs into a table, and a group of threads takes them from there."),
      code("A job", `
public class SendInvoice implements Command {
    @Override
    public ExecutionResults execute(CommandContext ctx) throws Exception {
        String order = (String) ctx.getData("orderId");
        String number = new InvoiceService().send(order);
        ExecutionResults results = new ExecutionResults();
        results.setData("invoiceNumber", number);
        return results;
    }
}`),
      text("Rules: a constructor without parameters, all data must be `Serializable`, and an exception means \"failed, try again\". A job may run twice, so sending twice must do no harm."),
      text("The job knows nothing about the engine. Started from a case, the context also holds `workItem`, `processInstanceId` and `deploymentId`. `businessKey` names the caller, and `callbacks` names classes that are told the result."),
      heading("From a drawing"),
      steps(
        "Take a task and set its task name to `async`.",
        "Add an input `CommandClass` with the full name of your class.",
        "Map the other inputs and outputs.",
      ),
      text("The handler `AsyncWorkItemHandler` is registered under this name in the workbench. The case waits, and the job's end completes the item. For a node of your own, register the handler with a fixed command: then the drawing does not need the class name."),
      text("With three such tasks behind a parallel gateway and at least three executor threads, the calls really run at the same time."),
      heading("Settings"),
      list(
        "`org.kie.executor.pool.size`: threads. In version 6 the default is one, so raise it.",
        "`org.kie.executor.interval` and `org.kie.executor.timeunit`: how often it looks, by default every 3 seconds.",
        "`org.kie.executor.retry.count`: how many retries.",
        "`org.kie.executor.disabled=true`: this server runs no jobs.",
      ),
      text("For one job: `ctx.setData(\"Retries\", 0)` turns retries off."),
      text("In a group of servers, any of them may take a job. If it must be this one, for example because of a local file, set `ctx.setData(\"Owner\", ExecutorService.EXECUTOR_ID)`. If this server is down, the job waits."),
      text("The jobs page of the workbench shows all jobs with state and error, and lets you create and cancel one."),
      heading("Again and again"),
      text("A job that also implements `Reoccurring` gives its next time after each run:"),
      code("Every night", `
public class NightlyReport implements Command, Reoccurring {
    public ExecutionResults execute(CommandContext ctx) { /* ... */ return new ExecutionResults(); }

    public Date getScheduleTime() {
        LocalDateTime next = LocalDate.now().plusDays(1).atTime(2, 0);
        return Date.from(next.atZone(ZoneId.systemDefault()).toInstant());
    }
}`),
      text("`null` means \"not again\", and the time must be in the future. One such job is ready: `org.jbpm.executor.commands.LogCleanupCommand` deletes old history. Give it the age and the interval, or the history grows for ever."),
      heading("Deadlock"),
      text("Two threads with two sessions end their cases at the same moment. One has locked the table of instances and wants the table of sessions. The other has them the other way round. Both wait for ever."),
      text("With locks on rows, each only locks its own rows, and this does not happen. So use a database that locks rows, and check that it is turned on. If it still happens, the database ends one of them, and your program should try the call again."),
      note("Think of the order: the executor sees the job only after the transaction of the case has been committed. If the case rolls back, there is no job."),
    ],
    check: {
      question: "Three handlers behind a parallel gateway each wait 10 seconds for a web service. How long does the call take?",
      options: ["10 seconds", "About 30 seconds", "3 seconds", "1 second"],
      answer: 1,
      why: "One thread runs the branches one after another.",
    },
  },
];
