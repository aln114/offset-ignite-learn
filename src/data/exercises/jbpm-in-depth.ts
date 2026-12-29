import type { ExerciseSet } from "../types";

export const jbpmInDepth: ExerciseSet = {
  "a-version-6-demo-on-your-machine": [
    {
      task: "You changed only the dialect to MySQL, and the server still writes into H2. Why?",
      answer: "The dialect says how to speak and not to whom. The address, user and driver are in the data source of the server's configuration file.",
    },
    {
      task: "Put these in order: create tables with the script, create user, install demo, start demo, change data source.",
      answer: "Create the user, create the tables, change the data source, install, start. The install step copies your changes, so it comes after them.",
    },
  ],
  "a-hiring-process-from-start-to-finish": [
    {
      task: "Add a decision: with an HR score below 5, the process ends with a friendly refusal. Which elements do you add, and where?",
      answer: "An exclusive gateway after the HR interview. One arrow with the condition `hr_score < 5` leads to a mail task and an end. The other, as the default, leads to the technical interview.",
    },
    {
      task: "The technical interviewer needs the HR score, but the form shows an empty field. What was forgotten?",
      answer: "The input mapping. The process has `hr_score`, but it is not mapped to an input of this task.",
    },
    {
      task: "Which parts of this process can change without a programmer, and which cannot?",
      answer: "Order of steps, groups, forms and conditions can be changed in the tools. A new kind of service, such as a different mail system, needs a handler in code.",
    },
  ],
  "sessions-listeners-and-loggers-in-detail": [
    {
      task: "A colleague counts running cases with `session.getProcessInstances().size()` and gets 0, but the task list is full. Explain.",
      answer: "The method shows only instances loaded in this session right now. The others are in the database. Count rows with status 1 in the process instance log.",
    },
    {
      task: "When is `createProcessInstance` better than `startProcess`?",
      answer: "When something must happen with the instance before the first step, for example inserting it as a fact so that rules can see it, or saving its number in your own table.",
    },
    {
      task: "The file logger's file is empty after the server crashed. What do you change?",
      answer: "Use the threaded file logger with a short interval, or better the history in the database.",
    },
  ],
  "build-a-runtime-manager-step-by-step": [
    {
      task: "After a move to a new server, a singleton application began with a new session, and timers were lost. What was probably not moved?",
      answer: "The file with the session's number. It lies in `jbpm.data.dir` or, worse, in the temporary folder. Set the property and move the folder too.",
    },
    {
      task: "Your own handler works, but user tasks no longer appear in any list. What is the mistake?",
      answer: "The factory returns only your own handlers. Start with the map of `super.getWorkItemHandlers(engine)`.",
    },
    {
      task: "Which context do you use to finish a task of instance 77 with one session for each instance?",
      answer: "`ProcessInstanceIdContext.get(77L)`. The empty form would create a new session.",
    },
  ],
  "services-versions-and-engine-settings": [
    {
      task: "How do you make sure that nobody starts new cases with 1.0, without disturbing the open ones?",
      answer: "Call `deactivate` for the deployment 1.0, and undeploy it when its last case has ended.",
    },
    {
      task: "After a restart, hundreds of overdue timers go off while the application is still loading, and handlers fail. Which setting helps?",
      answer: "`jbpm.overdue.timer.delay` with a larger value, such as 60000.",
    },
    {
      task: "The people in LDAP are called `cn=Asha,ou=IT`. The engine makes two people of it. Why, and what do you do?",
      answer: "The comma separates people by default. Set `org.jbpm.ht.user.separator` to another sign, such as a semicolon, and write lists with it.",
    },
  ],
  "every-property-of-every-activity": [
    {
      task: "The parent case was aborted, but the child's tasks are still in the lists. Which property causes this?",
      answer: "Independent is true. Set it to false and wait for completion, if both shall end together.",
    },
    {
      task: "Five people get the same question, and three answers are enough. Which settings do you use?",
      answer: "A repeated subprocess or task over the list of five, results gathered in `answers`, and the completion condition `answers.size() >= 3`.",
    },
    {
      task: "An error end event with code `NoStock` ends the process as aborted. The business wanted a reminder instead. What do you add?",
      answer: "An error event on the edge of the surrounding subprocess, or an event subprocess with an error start, both with the code `NoStock`, leading to the reminder.",
    },
  ],
  "conditions-timers-and-variables-exactly": [
    {
      task: "Write a timer for \"every weekday at 18:30\" as cron and one for \"three times, a day apart\" as ISO.",
      answer: "Cron: `0 30 18 ? * MON-FRI`. ISO: `R3/P1D`.",
    },
    {
      task: "In a script, `total = total + 5;` seems to have no effect. Correct it.",
      answer: "Write the result back into the process.",
      code: `
kcontext.setVariable("total", total + 5);`,
    },
    {
      task: "After an upgrade and restart, scripts fail with a null pointer at `mail.send(...)`. `mail` is a global. Why?",
      answer: "Globals are not stored. The start code must call `setGlobal` again before any timer or signal wakes a case.",
    },
  ],
  "process-xml-and-the-java-builder": [
    {
      task: "Why does this fail to load: `<conditionExpression>return age < 18;</conditionExpression>`?",
      answer: "`<` begins a tag in XML. Write `&lt;` or use CDATA.",
      code: `
<conditionExpression xsi:type="tFormalExpression"><![CDATA[return age < 18;]]></conditionExpression>`,
    },
    {
      task: "Change the smallest process so that it waits for a signal `go` before the greeting. Which parts do you add?",
      answer: "A `<signal id=\"go\"/>` before the process, an `<intermediateCatchEvent>` with `<signalEventDefinition signalRef=\"go\"/>`, and one more arrow: start to event, event to script.",
    },
  ],
  "test-a-process-like-code": [
    {
      task: "Write the test steps for: if the mail fails, the process goes to \"Call customer\".",
      answer: "Register the test handler for \"Email\", start, then abort the work item and check that the step was reached.",
      code: `
session.getWorkItemManager().abortWorkItem(mail.getWorkItem().getId());
assertNodeTriggered(p.getId(), "Call customer");`,
    },
    {
      task: "How do you test with one session for each instance that the state is really read back from the database?",
      answer: "After the start, dispose the engine, ask for a new one with `ProcessInstanceIdContext.get(p.getId())`, and go on with its session and task service.",
    },
  ],
  "task-rights-and-data-in-detail": [
    {
      task: "Asha has started a task and falls ill. Name two ways to bring it to Ravi, and who can do it.",
      answer: "An administrator can delegate it to Ravi, or release it so that the group sees it again and Ravi claims it.",
    },
    {
      task: "The task list of a user is empty although tasks exist. Name three things to check.",
      answer: "Is the user in the group according to the callback? Does the language fit? Is the task in a state that the query asks for, and not already claimed by another?",
    },
    {
      task: "Two people must approve, and they must not be the same. How do you model this?",
      answer: "Two user tasks. The first maps the output `ActorId` to `firstApprover`. The second has `ExcludedOwnerId` mapped from `firstApprover`.",
    },
  ],
  "the-engine-tables-and-useful-queries": [
    {
      task: "Write a query for the number of cases that each user began this year.",
      answer: "Group the instance log by `user_identity`.",
      code: `
select user_identity, count(*) from processinstancelog
where start_date >= '2026-01-01' group by user_identity order by 2 desc;`,
    },
    {
      task: "Which row pattern in `NodeInstanceLog` shows a step where a case is stuck?",
      answer: "A row of type 0 for a `nodeInstanceId` with no row of type 1 for the same one.",
    },
    {
      task: "A long text in a variable is cut in the history, but complete in the process. Is this a mistake?",
      answer: "No. The history stores only the first characters. If you need the whole value, raise the limit together with the column's length, or store it in a table of your own.",
    },
  ],
  "transactions-in-the-engine-exactly": [
    {
      task: "Two people complete two parallel tasks of the same case in the same second. One gets an error. What should your code do?",
      answer: "Catch the optimistic lock error, take a new session, read the task again and repeat the call. The work of both is then kept.",
    },
    {
      task: "A handler calls a web service, then a later step fails and everything is undone. Was the web service call undone?",
      answer: "No. Only the database is. Make the call repeatable with a key, or put it into an asynchronous step after a safe point.",
    },
  ],
  "run-and-secure-the-old-workbench": [
    {
      task: "The accounting team must see only its own repository. Which commands do you use?",
      answer: "Create an organisational unit for it, `add-repo-org-unit`, then `add-role-org-unit` with a role that only this team has. Give the role to the people in the server. At the end `push-changes`.",
    },
    {
      task: "Cloning works on the server itself, but not from your laptop. Which two settings do you check?",
      answer: "`org.uberfire.nio.git.ssh.host`, which must not be `localhost`, and the port 8001, also in the firewall.",
    },
  ],
  "projects-and-releases-in-the-workbench": [
    {
      task: "A script must build `orders` and stop if tests fail. Describe the calls.",
      answer: "POST to `maven/test`, read the job id, then GET the job until it is no longer ACCEPTED. Go on only with SUCCESS.",
    },
    {
      task: "Which way does a small correction take from development to the running system in a managed repository?",
      answer: "Commit on the dev branch, promote it, approval by the management group, then release from the release branch, which builds and deploys.",
    },
  ],
  "data-objects-for-processes-and-rules": [
    {
      task: "Design the objects for a library loan: a reader borrows several books on one day.",
      answer: "`Loan` with `id` (key), `reader` of type `Reader`, `date`, and `items` as a list of `LoanItem`. `LoanItem` has `title`, `dueDate` and `returned`.",
    },
    {
      task: "A REST client gets an error that `Loan` is unknown, although it works inside the engine. Which box was forgotten?",
      answer: "Remotable, and then building and deploying again.",
    },
  ],
  "checking-and-simulating-a-drawing": [
    {
      task: "Exits of a gateway are \"approved\" 70%, \"refused\" 20%, \"ask again\" 5%. What is wrong, and what do you do?",
      answer: "The sum is 95%. Look into the history for the missing part or correct the numbers, so that they make 100%.",
    },
    {
      task: "A case arrives every 15 minutes, and checking takes 40 minutes on average. How many people are needed at least?",
      answer: "Work of 160 minutes arrives each hour. Two people do 120 and three do 180. So at least three, with a load of about 89%.",
    },
  ],
  "forms-from-first-field-to-formula": [
    {
      task: "Write the formulas for a line with 19% tax and for the sum of all lines.",
      answer: "The first belongs to the field in the line's form, the second to the order form.",
      code: `
={line_net}*1.19
={sum(po_lines/line_gross)}`,
    },
    {
      task: "Show the choices \"Mr\", \"Ms\" and \"no answer\", stored as `m`, `f` and `x`.",
      answer: "As a range of a short text field:",
      code: `
{m,Mr;f,Ms;x,no answer}`,
    },
    {
      task: "You need a table of guests with name and age. List the forms and fields.",
      answer: "A form `Guest` with `name` and `age`, a main form with the field `guests` as a multiple subform, and `Guest` as its default form.",
    },
  ],
  "files-own-fields-and-forms-in-your-page": [
    {
      task: "What may happen if `getShowHTML` returns a comment exactly as a customer typed it?",
      answer: "The customer can type a script, and it runs in the browser of the clerk. Change the special signs into safe codes first.",
    },
    {
      task: "Which calls does your page make so that a person claims, saves a draft and later finishes a task?",
      answer: "`showTaskForm`, `claimTask`, `startTask`, `saveTask`; later `showTaskForm` again and `completeTask`.",
    },
  ],
  "deployment-descriptors-in-detail": [
    {
      task: "An administrator wants to be sure that no project turns the history off. How?",
      answer: "Set the history in the server's file and deploy with the mode `KEEP_ALL`.",
    },
    {
      task: "Write the entry for a global `mail` that is made by the class `org.shop.Mailer` without parameters.",
      answer: "Use the shortest resolver.",
      code: `
<globals><global>
  <resolver>mvel</resolver>
  <identifier>new org.shop.Mailer()</identifier>
  <name>mail</name>
</global></globals>`,
    },
  ],
  "dashboards-from-the-process-history": [
    {
      task: "Why does this query leave out tasks that were created by hand: `from bamtasksummary ts join processinstancelog ps on ...`?",
      answer: "A normal join needs a partner in both tables, and such tasks have no case. Use a left join.",
    },
    {
      task: "Write a query for the number of cases completed each day in the last 30 days.",
      answer: "Status 2 is completed.",
      code: `
select cast(end_date as date) as day, count(*) as cases
from processinstancelog
where status = 2 and end_date >= current_date - interval '30' day
group by cast(end_date as date) order by day;`,
    },
  ],
  "the-rest-interface-of-version-6": [
    {
      task: "Write the call for \"tasks that Mina may take or has taken, for case 201\".",
      answer: "One owner, one case, and two states:",
      code: `
GET /task/query?potentialOwner=mina&processInstanceId=201&status=Ready&status=Reserved`,
    },
    {
      task: "Your script deploys and at once starts a process. Sometimes the start fails with \"not found\". Why, and how do you correct it?",
      answer: "Deploying goes on in the background after 202. Ask for the deployment until it is `DEPLOYED`, with a pause and an upper limit, then start.",
    },
    {
      task: "Which call shows all steps that case 88 has taken, although it ended last week?",
      answer: "`GET /history/instance/88/node`.",
    },
  ],
  "java-and-queue-clients-for-version-6": [
    {
      task: "How do you make a repeated start harmless?",
      answer: "Start with a correlation key made from the order number. A second start with the same key is refused while the first is active, and the history shows whether it has already ended.",
    },
    {
      task: "A program reads 500 instances one by one and is slow. What do you propose?",
      answer: "Ask once for a list, for example with the audit service or the task query, or read the history database directly for reports.",
    },
  ],
  "ide-git-and-maven-for-process-projects": [
    {
      task: "You cannot see your colleague's new task in the drawing, although it is in the browser. Which commands help?",
      answer: "`git fetch origin`, then `git merge origin/master`, then refresh the project in the IDE.",
    },
    {
      task: "Your test works alone, but the program reports `NoSuchMethodError`. What is likely, and how do you avoid it?",
      answer: "Two versions of the engine's parts are mixed. Import the BOM and remove single version numbers. Check with `mvn dependency:tree`.",
    },
  ],
  "the-engine-in-spring-cdi-ejb-and-osgi": [
    {
      task: "After login everybody appears as `anonymous` in the history. Where do you look in an EJB application?",
      answer: "The EJB is not secured, or the web part does not pass on the login. Set the security domain and the roles, or provide your own identity provider.",
    },
    {
      task: "Two managers were created with the identifier `orders`. What happens, and what do you change?",
      answer: "The second is refused, because the identifier must be unique. Take one manager for all, or give each a name of its own, such as `orders-1.1`.",
    },
  ],
  "background-jobs-and-parallel-work": [
    {
      task: "Why is `new Thread(() -> send(order)).start()` in a handler not good enough?",
      answer: "No retry, no record, nothing after a restart, and it may begin before the transaction is committed. A job in the executor has all of this.",
    },
    {
      task: "Rewrite `SendInvoice` so that a second run does not send again.",
      answer: "Ask first whether an invoice for this order exists, and return its number. Even better, the invoice table has a unique order number.",
      code: `
String known = invoices.numberFor(order);
String number = known != null ? known : invoices.send(order);`,
    },
  ],
};
