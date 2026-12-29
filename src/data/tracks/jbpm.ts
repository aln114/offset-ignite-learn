import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { jbpmMore } from "./more/jbpm";
import { jbpmDetail } from "./detail/jbpm";
import { jbpmFirstDetail } from "./detail/jbpm-first";

export const jbpm: Track = {
  id: "jbpm",
  title: "jBPM and workflows",
  description: "Business processes as diagrams that run: BPMN, a process service on Spring Boot, tasks for people, and work that takes weeks.",
  lessons: [
    {
      slug: "what-jbpm-is-for",
      title: "What jBPM is for",
      summary: "See which problems a workflow engine solves, when plain code is enough, and which jBPM version a guide is about.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Think of a loan request. It is checked, a manager approves it, the customer signs, and the money is paid. This can take three weeks. Somebody goes on holiday, a service is down, and on day ten the customer asks where things stand."),
        text("You could store a status column and write a scheduled job for every delay. After a year, the real process is spread over ten classes, and nobody can say what it is. A workflow engine keeps it in one place. You draw the process, and the engine runs the drawing."),
        heading("What the engine does for you"),
        list(
          "It remembers where each request stands, also after a restart.",
          "It waits: for a person, a message or a date.",
          "It shows what happened, in which order, and who did it.",
        ),
        text("jBPM is such an engine for Java, with an open-source licence. The drawing follows BPMN 2.0, a standard notation that business people can read as well."),
        heading("Two generations"),
        text("Search for jBPM and you will find two rather different products. Check which one a guide describes before you follow it."),
        code("How to tell them apart", `
jBPM 7 and earlier     KIE Server runs the processes, Business Central is the web editor
                       processes are deployed as packages called KJARs
Apache KIE 10          a library inside your own service, built with Kogito
                       processes are compiled together with your code`),
        text("The project moved to the Apache Software Foundation in 2023, as part of Apache KIE, which also contains the rule engine Drools. Version 10.2.0 came out in April 2026. The project is still in Apache's incubator, which means that Apache has not yet given it full status. Many companies still run jBPM 7, so you may meet both. The next lessons use version 10, and the last three cover version 7."),
        heading("When not to use it"),
        text("An engine is one more thing to learn, run and upgrade. If the work finishes within one request, write a method. If two services only need to react to each other, an event is enough. Use an engine when a process takes a long time, involves people, and changes often."),
        note("jBPM is not the only choice. Flowable and Camunda also run BPMN. Temporal solves a similar problem with ordinary code and no diagram. Compare licences and support as well as features."),
      ],
      check: {
        question: "Which task is the best fit for a workflow engine?",
        options: ["Adding tax to a price", "An insurance claim that needs three people and takes weeks", "Reading a product from a database", "Sending one email after a purchase"],
        answer: 1,
        why: "It takes long, involves people and has to survive restarts. The others are finished in one short step.",
      },
    },
    ...jbpmFirstDetail,
    {
      slug: "reading-a-bpmn-diagram",
      title: "Reading a BPMN diagram",
      summary: "Learn the few BPMN symbols that cover most processes: events, tasks, gateways and the timers attached to them.",
      level: "beginner",
      minutes: 9,
      body: [
        text("BPMN has more than a hundred symbols. You need about ten. They fall into three families, and the shape tells you which one you are looking at."),
        list(
          "Circles are events: something happens. A thin circle starts the process, and a thick one ends it.",
          "Rounded rectangles are tasks: something is done.",
          "Diamonds are gateways: the path divides or comes together.",
        ),
        heading("Kinds of task"),
        list(
          "User task: a person has to do something, and the process waits.",
          "Service task: your Java code is called.",
          "Script task: a few lines of code inside the diagram. Keep these tiny, because they are hard to test.",
          "Business rule task: a decision is made by rules or a decision table.",
        ),
        heading("Kinds of gateway"),
        text("An exclusive gateway, marked with an X, follows exactly one path. A parallel gateway, marked with a plus sign, follows all of them, and its partner further on waits until every path has arrived."),
        text("Do not mix them up. If you split with an X and join with a plus, the join waits for a path that was never started, and the process hangs for ever."),
        heading("What the file looks like"),
        text("A diagram is saved as XML. You normally draw it in an editor, but you will see the XML in code reviews. This part sends small orders on and asks a manager about large ones."),
        code("A piece of order.bpmn2", `
<bpmn2:exclusiveGateway id="checkAmount" gatewayDirection="Diverging" default="small"/>

<bpmn2:sequenceFlow id="small" sourceRef="checkAmount" targetRef="shipOrder"/>

<bpmn2:sequenceFlow id="large" sourceRef="checkAmount" targetRef="approveOrder">
  <bpmn2:conditionExpression xsi:type="bpmn2:tFormalExpression"
      language="http://www.java.com/java"><![CDATA[return amount > 1000;]]></bpmn2:conditionExpression>
</bpmn2:sequenceFlow>`),
        text("Always set a default path. Without one, a request that matches no condition stops with an error."),
        heading("Events on the edge of a task"),
        text("An event can sit on the border of a task. A timer there means \"if this is not done in two days\". An error event there means \"if this fails\". The path that leaves it can remind someone, or send the task to another person. That is how a diagram shows what happens when things go wrong."),
        note("Draw what the business does, not every technical step. If a diagram no longer fits on one screen, move a part of it into a sub-process."),
      ],
      check: {
        question: "A process splits at an exclusive gateway and joins at a parallel one. What happens?",
        options: ["It runs twice as fast", "The join waits for ever for a path that never started", "The process skips the join", "Both paths run"],
        answer: 1,
        why: "The exclusive gateway starts one path only, while the parallel join waits for all of them.",
      },
    },
    {
      slug: "a-process-service-on-spring-boot",
      title: "A process service on Spring Boot",
      summary: "Add jBPM to a Spring Boot service, let the build turn a BPMN file into REST endpoints, and start a process.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("In Apache KIE 10, a process is part of your service. You put the BPMN file beside your code, and the build generates Java classes and REST endpoints from it. There is no separate server to deploy to."),
        note("Check the versions first. Apache KIE 10.2.0 is built for Spring Boot 3.5, not for Spring Boot 4. If your other services already use version 4, give the process service a project of its own."),
        code("The important parts of pom.xml", `
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.kie.kogito</groupId>
      <artifactId>kogito-spring-boot-bom</artifactId>
      <version>10.2.0</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>

<dependencies>
  <dependency>
    <groupId>org.jbpm</groupId>
    <artifactId>jbpm-spring-boot-starter</artifactId>
  </dependency>
</dependencies>

<build>
  <plugins>
    <plugin>
      <groupId>org.kie.kogito</groupId>
      <artifactId>kogito-maven-plugin</artifactId>
      <version>10.2.0</version>
      <executions>
        <execution>
          <goals><goal>generateModel</goal></goals>
        </execution>
      </executions>
    </plugin>
  </plugins>
</build>`),
        text("These parts go into a normal Spring Boot project, beside the Spring Boot parent and plugin. The Kogito plugin does the real work. If you forget it, the endpoints for your process do not exist."),
        code("OrdersApplication.java", `
@SpringBootApplication(scanBasePackages = {"shop", "org.kie.kogito"})
public class OrdersApplication {
    public static void main(String[] args) {
        SpringApplication.run(OrdersApplication.class, args);
    }
}`),
        text("The package list matters. Spring normally looks only in your own package, here `shop`, but the build also generates classes in `org.kie.kogito`. Without that entry, the application stops at startup and says that a bean of type `org.kie.kogito.app.Application` could not be found."),
        heading("From file to endpoint"),
        steps(
          "Save the diagram as `src/main/resources/orders.bpmn2`, and give the process the id `orders`.",
          "Define its variables, for example `customer` as text and `amount` as a number.",
          "Run `mvn clean compile spring-boot:run`.",
        ),
        text("The process id becomes the address, and the variables become the JSON."),
        code("Working with the process", `
# start one
curl -X POST http://localhost:8080/orders \\
  -H "Content-Type: application/json" \\
  -d '{"customer": "C-1042", "amount": 1500}'

# list the ones still running
curl http://localhost:8080/orders

# look at one, or cancel it
curl http://localhost:8080/orders/{id}
curl -X DELETE http://localhost:8080/orders/{id}`),
        text("The answer to the first call contains the id of this one run, called a process instance. A finished instance disappears from the list. That surprises people who test a process without any waiting step: it is already done when they look."),
        heading("Calling your own code"),
        text("A service task names a class and a method. The class is an ordinary Spring component, so you can test it without any process."),
        code("StockService.java", `
@Component
public class StockService {
    private final StockRepository stock;

    public StockService(StockRepository stock) { this.stock = stock; }

    public boolean reserve(String productCode, int quantity) {
        return stock.reserve(productCode, quantity);
    }
}`),
        note("Older guides use the starter `kogito-processes-spring-boot-starter`. In version 10 its place is taken by `jbpm-spring-boot-starter`, in the group `org.jbpm`."),
      ],
      check: {
        question: "The service starts, but `POST /orders` answers 404. What do you check first?",
        options: ["The database password", "Whether the Kogito Maven plugin runs in the build and the process id is `orders`", "The size of the heap", "The version of curl"],
        answer: 1,
        why: "The endpoints are generated during the build, from the process id. Without the plugin there is nothing to call.",
      },
    },
    {
      slug: "tasks-for-people",
      title: "Tasks for people",
      summary: "Give work to a group, let one person claim and complete it, and make sure that users cannot pretend to be someone else.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("A user task stops the process until a person has decided. In the diagram you say who may do it, usually with a group such as `managers`. A group is better than a name, because people go on holiday."),
        heading("Claim, then complete"),
        text("Everyone in the group sees the task. The first person to claim it owns it, and anyone else who tries to finish it is refused. The owner then completes it and sends the result. Completing a task that nobody has claimed fails."),
        code("The life of one task", `
# what can Priya, a manager, work on?
curl "http://localhost:8080/usertasks/instance?user=priya&group=managers"

# take the task
curl -X POST "http://localhost:8080/usertasks/instance/{taskId}/transition?user=priya&group=managers" \\
  -H "Content-Type: application/json" \\
  -d '{"transitionId": "claim"}'

# finish it, with the decision
curl -X POST "http://localhost:8080/usertasks/instance/{taskId}/transition?user=priya&group=managers" \\
  -H "Content-Type: application/json" \\
  -d '{"transitionId": "complete", "data": {"approved": true}}'`),
        text("The value `approved` is an output of the task. In the diagram you connect it to a process variable, and the next gateway can use it. If a result seems to vanish, this connection is usually missing."),
        text("Not sure what is allowed at the moment? A `GET` to the same `transition` address lists the possible steps."),
        heading("The user in the address is not a login"),
        text("Look at the calls again. Anyone can write `user=priya`. By default, the service believes it. That is handy for learning and dangerous everywhere else."),
        code("application.properties", `
# use the logged-in user, not the one in the address
kogito.security.auth.enabled=true`),
        text("Add Spring Security as well, so that there is a logged-in user to look at. A second setting, `kogito.security.auth.impersonation.allowed-for-roles`, names the roles that may still act for others. Leave it empty unless you have a real need."),
        heading("Two people must agree"),
        text("Payments often need approval from two different people. A user task can tell you who completed it, in an output called `ActorId`. Save that in a process variable, and pass it to the second task as the input `ExcludedOwnerId`. The engine then refuses the first person."),
        text("Do this in the process and not only on the screen, because a screen can be bypassed."),
        note("Older examples complete a task with an address such as `/approvals/{id}/firstLineApproval/{taskId}`. In version 10, use `/usertasks/instance`."),
      ],
      check: {
        question: "Your task service has no security settings. What can a caller do?",
        options: ["Nothing without a password", "Act as any user by changing the `user` parameter", "Only read tasks", "Only complete their own tasks"],
        answer: 1,
        why: "By default the user and group in the address are trusted. The service must be told to use the logged-in identity.",
      },
    },
    {
      slug: "processes-that-run-for-weeks",
      title: "Processes that run for weeks",
      summary: "Keep processes safe through restarts, timers, failed calls and new versions of the diagram.",
      level: "advanced",
      minutes: 10,
      body: [
        text("A demo process ends in seconds. A real one is still running when you deploy next week. That changes what you have to think about."),
        heading("Save the state"),
        text("Without a persistence add-on, running processes live in memory, and a restart loses them all. Add the add-on for your database before the first real user arrives."),
        code("Extra dependencies", `
<dependency>
  <groupId>org.kie</groupId>
  <artifactId>kie-addons-springboot-persistence-jdbc</artifactId>
</dependency>
<dependency>
  <groupId>org.jbpm</groupId>
  <artifactId>jbpm-addons-springboot-usertask-storage-jpa</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>
<dependency>
  <groupId>org.postgresql</groupId>
  <artifactId>postgresql</artifactId>
</dependency>`),
        code("application.properties", `
kogito.persistence.type=jdbc
kie.flyway.enabled=true
spring.flyway.enabled=false
spring.datasource.url=jdbc:postgresql://localhost:5432/orders
spring.datasource.username=orders
spring.datasource.password=\${ORDERS_DB_PASSWORD}`),
        text("`kie.flyway.enabled` lets the engine create its own tables. Spring Boot's own Flyway is switched off here, because it stops at startup when it finds tables that it did not create."),
        heading("Do not lose the task list"),
        text("Look at the second dependency. Processes and user tasks are stored separately. With the first add-on alone, the order is still there after a restart, but the manager's task is gone, and nobody can continue."),
        text("The second add-on fixes that. Add its package to the list from the earlier lesson, otherwise it is ignored without a warning."),
        code("OrdersApplication.java", `
@SpringBootApplication(scanBasePackages = {"shop", "org.kie.kogito", "org.jbpm.usertask.jpa"})`),
        text("Then prove it: start an order, stop the service, start it again, and complete the task."),
        heading("Timers need a memory too"),
        text("\"Remind the manager after two days\" works only if something still knows about it in two days. Timers are handled by a jobs service. It can run inside your service, with the `kogito-addons-springboot-embedded-jobs` add-on, or as a separate one. In both cases, make sure that it stores its jobs in a database. Otherwise a restart forgets every reminder."),
        heading("When a step fails"),
        text("Suppose that the payment service is down. For errors you expect, draw the answer: an error event on the edge of the task, leading to a retry or to a person. For errors you did not expect, the instance stops in an error state and waits for help."),
        text("With a database, a failed step also undoes the work since the last waiting point. Say that a manager approves and the payment then fails. The process goes back to the approval, and after a retry the manager has to approve again. If that is not acceptable, put a waiting point, such as a short timer, between the two."),
        code("Repairing a stopped process", `
# with the kie-addons-springboot-process-management add-on
curl -X POST http://localhost:8080/management/processes/orders/instances/{id}/retrigger   # try the step again
curl -X POST http://localhost:8080/management/processes/orders/instances/{id}/skip        # continue without it`),
        text("Trying again means that your code may run twice for the same order. Make each service task safe to repeat, for example by sending the order number as an idempotency key with a payment. And protect the `/management` addresses, because they can skip an approval."),
        heading("Changing a running process"),
        text("You add a second approval to the diagram. What happens to the 300 requests that are already halfway? Do not edit the old diagram and hope. Decide on one of these."),
        list(
          "Let them finish: keep the old version running beside the new one until its last instance is done.",
          "Move them: write a migration plan that says which step in the old version matches which step in the new one. Try it on a copy of the data first.",
        ),
        note("Count your running instances for each version, and set an alert for instances in error. A process that waits quietly for a repair looks exactly like one that waits for a person."),
      ],
      check: {
        question: "A process waits two days before sending a reminder. After a restart, no reminder is sent. What is the most likely cause?",
        options: ["The BPMN file is too large", "The timer was kept only in memory", "Reminders need a parallel gateway", "The process id changed colour"],
        answer: 1,
        why: "The process state and the timers are stored separately. If the jobs are not saved in a database, a restart loses them.",
      },
    },
    {
      slug: "jbpm-7-in-java-code",
      title: "jBPM 7: the engine in Java",
      summary: "Start a process, complete a task and call your own code with the jBPM 7 API, and choose the right session strategy.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("Version 7 is still in use at many companies. The diagrams are the same BPMN, but you talk to the engine in a different way: through Java objects and not through generated endpoints. This lesson follows the official jBPM 7.20 documentation, and the code was run with 7.74.1.Final on Java 8."),
        heading("Three objects to know"),
        list(
          "`KieSession` runs processes. You start one with it and send signals to it.",
          "`TaskService` handles the work of people: find, claim, start and complete tasks.",
          "`RuntimeManager` creates the other two for you and cleans them up.",
        ),
        code("Starting a process", `
RuntimeEngine engine = manager.getRuntimeEngine(ProcessInstanceIdContext.get());
KieSession session = engine.getKieSession();

Map<String, Object> variables = new HashMap<>();
variables.put("customer", "C-1042");
variables.put("amount", 1500);

ProcessInstance order = session.startProcess("orders", variables);
long id = order.getId();

manager.disposeRuntimeEngine(engine);`),
        text("Always give the engine back with `disposeRuntimeEngine`, also when something fails. Forgetting it is a classic memory leak in jBPM 7 applications."),
        heading("One session or many?"),
        text("The manager can hand out sessions in three ways. This is a favourite interview question."),
        list(
          "Singleton: everyone shares one session. Simple, but requests run one after the other.",
          "Per request: each request gets a new session. Fast, but nothing stays in the session between two requests.",
          "Per process instance: each process keeps its own session until it ends. A good choice when rules and processes work on the same data.",
        ),
        text("With the last one, you must say which process you mean. Pass its id when you come back."),
        code("Completing a task later", `
RuntimeEngine engine = manager.getRuntimeEngine(ProcessInstanceIdContext.get(id));
TaskService tasks = engine.getTaskService();

List<TaskSummary> open = tasks.getTasksAssignedAsPotentialOwner("john", "en-UK");
long taskId = open.get(0).getId();

tasks.claim(taskId, "john");
tasks.start(taskId, "john");
tasks.complete(taskId, "john", Collections.singletonMap("approved", true));

manager.disposeRuntimeEngine(engine);`),
        text("Notice the extra step: in version 7 a claimed task is started before it is completed. Its status goes from Ready to Reserved, InProgress and Completed."),
        heading("Calling your own code"),
        text("Version 7 calls a step that you program yourself a work item. You write a handler and register it under the name used in the diagram."),
        code("ReserveStockHandler.java", `
public class ReserveStockHandler implements WorkItemHandler {

    @Override
    public void executeWorkItem(WorkItem item, WorkItemManager manager) {
        String customer = (String) item.getParameter("customer");
        String reservation = "R-" + customer;   // call your stock service here
        manager.completeWorkItem(item.getId(), Collections.singletonMap("reservation", reservation));
    }

    @Override
    public void abortWorkItem(WorkItem item, WorkItemManager manager) {
        // undo the reservation if the process is cancelled
    }
}`),
        text("The process moves on only when `completeWorkItem` is called. If a process hangs at one of your steps, look there first. You can also call it much later, for example when an answer arrives by message."),
        note("For tests, extend `JbpmJUnitBaseTestCase` from the `jbpm-test` library. It starts an in-memory database and offers checks such as `assertNodeTriggered`. Get the engine from the test's own `getRuntimeEngine` method, because the checks do not work with one taken directly from the manager."),
      ],
      check: {
        question: "A jBPM 7 process never gets past your own step, and there is no error. What is the most likely reason?",
        options: ["The handler never calls `completeWorkItem`", "The diagram has too many colours", "The customer has no email address", "The session is a singleton"],
        answer: 0,
        why: "The engine waits until the handler reports that the work item is complete.",
      },
    },
    {
      slug: "jbpm-7-kie-server",
      title: "jBPM 7: KIE Server",
      summary: "Understand KJARs, containers and Business Central, and use the KIE Server REST API to run a process.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("In version 7 most teams do not put the engine into their own application. They run a server for it, called KIE Server, and send it packages of processes."),
        heading("The parts"),
        list(
          "KJAR: an ordinary Maven JAR that contains processes, rules, forms and data classes.",
          "KIE Server: loads KJARs, runs the processes, and offers a REST API.",
          "Container: one loaded KJAR inside the server. This has nothing to do with Docker.",
          "Business Central: a web application for drawing processes, building KJARs and watching them run.",
        ),
        heading("What is inside a KJAR"),
        text("One small file turns a normal JAR into a KJAR: `kmodule.xml` in the `META-INF` folder. It can be almost empty. A second file, the deployment descriptor, holds the technical choices."),
        code("META-INF/kie-deployment-descriptor.xml", `
<deployment-descriptor xsi:schemaLocation="http://www.jboss.org/jbpm deployment-descriptor.xsd"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <persistence-unit>org.jbpm.domain</persistence-unit>
  <audit-persistence-unit>org.jbpm.domain</audit-persistence-unit>
  <audit-mode>JPA</audit-mode>
  <persistence-mode>JPA</persistence-mode>
  <runtime-strategy>PER_PROCESS_INSTANCE</runtime-strategy>
</deployment-descriptor>`),
        text("Check `runtime-strategy` in any project you take over. The default is `SINGLETON`, which handles requests one at a time. That is often why a system becomes slow when more users arrive."),
        heading("Running a process over REST"),
        code("The usual calls", `
SERVER=http://localhost:8080/kie-server/services/rest/server

# load version 1.0.0 of the KJAR as a container
curl -u "$KIE_USER" -X PUT "$SERVER/containers/orders_1.0.0" \\
  -H "Content-Type: application/json" \\
  -d '{"container-id": "orders_1.0.0",
       "release-id": {"group-id": "shop", "artifact-id": "orders", "version": "1.0.0"}}'

# start a process; the answer is its number
curl -u "$KIE_USER" -X POST "$SERVER/containers/orders_1.0.0/processes/orders/instances" \\
  -H "Content-Type: application/json" \\
  -d '{"customer": "C-1042", "amount": 1500}'

# complete task 7; auto-progress also claims and starts it
curl -u "$KIE_USER" -X PUT "$SERVER/containers/orders_1.0.0/tasks/7/states/completed?auto-progress=true" \\
  -H "Content-Type: application/json" \\
  -d '{"approved": true}'`),
        text("With only a user name in `KIE_USER`, curl asks for the password, so it does not end up in your command history. The account needs the role `kie-server`."),
        heading("Two versions side by side"),
        text("The version number in the container name is a habit worth keeping. Version 1.1.0 becomes a second container. New orders start there, while old ones finish in the first. When none are left, remove the old container."),
        text("If you cannot wait, version 7 can move running instances. You give it a map from old steps to new steps, and a step can only be mapped to one of the same type, for example a user task to a user task."),
        note("KIE Server and Business Central are not part of Apache KIE 10. The KIE Server calls in this lesson follow the documentation and were not run for this site."),
      ],
      check: {
        question: "What is a container in KIE Server?",
        options: ["A Docker image", "A KJAR that the server has loaded", "A database table", "A group of users"],
        answer: 1,
        why: "The word is older than its use for Docker here. It means one deployed version of a KJAR.",
      },
    },
    {
      slug: "from-jbpm-7-to-10",
      title: "From jBPM 7 to version 10",
      summary: "Compare both generations side by side, and plan a move that does not lose running processes.",
      level: "advanced",
      minutes: 7,
      body: [
        text("Moving from version 7 to 10 is not a change of version number in the build file. The engine now lives inside your service, and several old parts have no direct replacement."),
        code("Where things went", `
jBPM 7                          Apache KIE 10
KJAR on KIE Server              your own Spring Boot or Quarkus service
KieSession.startProcess         POST /orders, or the generated Java classes
RuntimeManager strategies       not needed, the service manages this
WorkItemHandler                 a service task that calls a Spring component
Business Central editor         BPMN editor in VS Code or KIE Sandbox
.../containers/x/tasks/7        /usertasks/instance/{taskId}/transition
number as process id            text id (UUID)`),
        heading("What you can keep"),
        text("The diagrams are BPMN in both versions, so most of them can be opened again. Your own Java code inside the handlers can be kept too, if you move it into ordinary classes first. Do that before anything else. It is useful even if you never migrate."),
        heading("A careful order"),
        steps(
          "List all processes: how many instances each has, and how long they run.",
          "Move the logic out of scripts and handlers into plain classes with tests.",
          "Rebuild one small, short process on version 10 and put it into production.",
          "Send new requests to the new service, and let the old server finish its own.",
          "Switch the old server off when its last instance has ended.",
        ),
        text("The important step is the fourth. The tables of the two versions differ, so do not plan to copy running instances from one database into the other."),
        heading("Is version 10 the right goal?"),
        text("Since a move means rebuilding anyway, compare the alternatives first. Some companies pay a vendor for a supported edition and stay longer on what they have. Others choose another engine. Look at the licence, at who fixes security problems, and at how many people in your team know the tool."),
        note("Older tutorials, including the official 7.20 documentation, are still good for BPMN itself and for understanding existing systems. For setup and Java code, always use the pages for your version."),
      ],
      check: {
        question: "What is the safest way to handle running processes during the move?",
        options: ["Copy the old tables into the new database", "Let them finish on the old server while new requests go to the new service", "Cancel them and ask customers to start again", "Run both engines on the same tables"],
        answer: 1,
        why: "The two versions store their state differently. Letting the old ones finish needs no conversion.",
      },
    },
    ...jbpmMore,
    ...jbpmDetail,
  ],
  questions: [
    { id: "jbpm-1", question: "What is jBPM, and what does a workflow engine add to a Java application?", answer: ["jBPM is an open-source engine for Java that runs business processes drawn in BPMN. It remembers where each case stands, waits for people, messages and dates, and records what happened.", "Without it, that logic ends up in status columns and scheduled jobs across the code. The price is one more component to learn and operate, so it pays off for long processes that involve people."], followUp: "Which process in your last project would have suited an engine, and which would not?" },
    { id: "jbpm-2", question: "How does jBPM 7 differ from jBPM in Apache KIE 10?", answer: ["In jBPM 7, processes are packaged as KJARs and usually run on KIE Server, with Business Central as the web editor.", "In version 10, the engine is a library inside your own service, built with Kogito on Quarkus or Spring Boot. The BPMN file is compiled with your code. There is no KIE Server any more, so moving is a rebuild and not a simple upgrade."], followUp: "How would you plan the move of a large jBPM 7 system?" },
    { id: "jbpm-3", question: "What is the difference between an exclusive, a parallel and an inclusive gateway?", answer: ["Exclusive follows one path. Parallel follows all paths and waits for all of them at the join. Inclusive follows every path whose condition is true, and its join waits for those.", "Split and join should be of the same kind. A parallel join after an exclusive split waits for a path that never started."], followUp: "How would you find a process that is stuck at a join?" },
    { id: "jbpm-4", question: "What is the difference between a process definition and a process instance?", answer: ["The definition is the diagram, like a class. An instance is one run of it with its own variables, like an object.", "One definition can have thousands of instances at the same time, each at a different step. That is why changing a definition needs care."], followUp: "Where are the variables of an instance stored?" },
    { id: "jbpm-5", question: "How do user tasks work?", answer: ["The process reaches the task and waits. People in the assigned group can see it, one of them claims it, and then completes it with data that flows back into the process variables.", "Security matters here. The engine must take the user from the login and not from a parameter in the request, otherwise anyone can approve in someone else's name."], followUp: "How would you make sure that two different people approve a payment?" },
    { id: "jbpm-6", question: "How do you change a process while instances of it are still running?", answer: ["Give the changed diagram a new version. Then either let the old instances finish on the old version, or migrate them with a plan that maps old steps to new ones.", "Finishing is safer and suits short processes. Migration is needed when a process runs for months or when the old version breaks a new rule. Test it on a copy of real data."], followUp: "What would you do if a law changes tomorrow and 5,000 instances are running?" },
    { id: "jbpm-7", question: "A service task fails. How should the process react?", answer: ["Separate expected from unexpected failures. A declined card is a normal result with its own path in the diagram. A timeout can be retried a few times and then go to a person.", "For the unexpected, the instance stays in an error state until someone tries again or skips the step. Because steps can run twice, they must be safe to repeat."], followUp: "What does a repeatable payment call look like?" },
    { id: "jbpm-8", question: "How does compensation in BPMN relate to the saga pattern?", answer: ["A long process cannot hold one database transaction open. If a late step fails, the earlier ones must be undone by new actions, such as a refund. BPMN can show such an action beside the step it undoes.", "That is a saga with a central coordinator. The advantage of the engine is that everyone can see the undo steps in the diagram, and the state is stored for you."], followUp: "Which actions cannot be undone, and where would you place them in the process?" },
    { id: "jbpm-9", question: "When would you use rules or a decision table instead of gateways?", answer: ["When the decision has many conditions or changes more often than the process. Ten gateways in a row are hard to read, while a table with ten rows is not.", "Put the decision into a DMN table or into Drools rules, and call it from one business rule task. The process then shows that a decision is made, and the table shows how."], followUp: "Who should be allowed to change such a table, and how is a change tested?" },
    { id: "jbpm-11", question: "Explain the three RuntimeManager strategies in jBPM 7.", answer: ["Singleton shares one KieSession, so requests are handled one after another. Per request creates a new session each time, which scales well but keeps nothing between requests. Per process instance ties one session to one process until it ends.", "The setting is `runtime-strategy` in the deployment descriptor, and the default is singleton. For most systems with many users, one of the other two is the better choice."], followUp: "Which strategy do you need if rules must remember facts during the whole process?" },
    { id: "jbpm-12", question: "What is a WorkItemHandler?", answer: ["It is the class in jBPM 7 that carries out a custom step. The engine calls `executeWorkItem`, and the process waits until `completeWorkItem` is called with the results.", "Because the two calls are separate, the handler can answer at once or hours later. `abortWorkItem` is called when the process is cancelled, and it should stop or undo the work."], followUp: "What happens if the service behind the handler is down?" },
    { id: "jbpm-10", question: "How do you test a business process?", answer: ["Test service classes and decision tables alone, with ordinary unit tests. Then start the whole service with a test database, start an instance through its REST endpoint, complete the tasks, and check the path and the final variables.", "Cover each path once, including rejection and timeouts. Use very short timers in tests, and restart the service in the middle at least once to prove that the state survives."], followUp: "How would you test a timer of 30 days?" },
  ],
};
