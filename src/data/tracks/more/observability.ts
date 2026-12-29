import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const observabilityMore: Lesson[] = [
  {
    slug: "wide-events-and-unknown-problems",
    title: "Wide events and unknown problems",
    summary: "Tell monitoring from observability, record one rich event for each request, and find causes by comparing groups.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("Monitoring answers questions you thought of beforehand: is the disk full? Observability means that you can ask new questions about a running system without releasing new code: why is it slow only for Android users in Chennai since Tuesday?"),
      heading("Why single numbers are not enough"),
      text("A metric such as \"average time\" has forgotten who was slow. Dashboards show the last problem well and the next one badly. In a system of many services, most problems are new ones."),
      heading("One event for each request"),
      text("Collect everything you know about a request in one event, and write it at the end. Fifty or two hundred fields are fine."),
      code("One request, one event", `
{
  "time": "2026-03-01T10:15:02Z", "service": "checkout", "version": "1.42.0",
  "trace_id": "4bf9...", "duration_ms": 1840, "status": 500,
  "user_id": "u-8123", "plan": "gold", "region": "ap-south-1",
  "device": "android", "basket_items": 14, "coupon": "SPRING",
  "db_calls": 31, "cache_hit": false, "payment_provider": "north"
}`),
      text("Fields with very many different values, such as a user id, are the most valuable for finding a cause. They have high cardinality. Classic metrics systems cannot afford them, and event stores are built for them."),
      heading("Traces are linked events"),
      text("A trace shows the path of one request. Each step is a span with a start, a duration, its own id and the id of its parent. OpenTelemetry is the common standard. Automatic instrumentation covers web and database calls, and you add what matters to the business."),
      code("Add your own facts", `
Span span = Span.current();
span.setAttribute("shop.basket_items", basket.size());
span.setAttribute("shop.plan", customer.plan());`),
      text("The context travels between services in a header named `traceparent`. Queues need it too, or the trace ends there."),
      heading("Search by comparing"),
      steps(
        "Start with what is wrong: requests over two seconds.",
        "Confirm it in the data, and see when it began.",
        "Compare the bad group with all others, field by field. Which values stand out?",
        "Limit the view to that value, and repeat.",
      ),
      text("This loop starts from facts and not from a guess, so it also works for someone who does not know the system by heart. Some tools do the comparing for you."),
      heading("While you write code"),
      text("Before you finish a feature, ask how you will know that it works in production. Add those fields. After the release, look at real requests, while the change is still fresh in your mind."),
      note("Choose field names once and use them everywhere. If one team writes `userId` and another `customer.id`, nobody can follow a customer through the system. OpenTelemetry has agreed names for common things."),
    ],
    check: {
      question: "Which field helps most to find out who is affected by a problem?",
      options: ["The average duration", "The user id", "The number of servers", "The log level"],
      answer: 1,
      why: "A field with many different values lets you split the traffic finely and compare groups.",
    },
  },
  {
    slug: "keeping-telemetry-affordable",
    title: "Keeping telemetry affordable",
    summary: "Sample without losing the interesting cases, shape data in a pipeline, and decide whether to build or buy.",
    level: "advanced",
    minutes: 8,
    body: [
      text("Telemetry is the data a system sends about itself. If you keep all of it, it can cost more than the system. Most requests are alike, so you do not need every one."),
      heading("Sampling"),
      list(
        "Constant: keep 1 of 100. Simple, but rare errors vanish.",
        "By traffic: keep a larger share when it is quiet and a smaller one when it is busy.",
        "By key: keep all errors, many of the slow ones, and few of the ordinary ones.",
        "Head sampling decides at the start of a trace. It is cheap, but does not know yet how the request will end.",
        "Tail sampling waits for the whole trace and then decides. It catches errors, but must hold everything in memory for a while.",
      ),
      text("Store the rate with each event. An event kept at 1 of 100 counts as 100, and totals stay right."),
      code("Decide by outcome, and remember the rate", `
int rate = status >= 500 ? 1 : durationMs > 1000 ? 5 : 200;
if (ThreadLocalRandom.current().nextInt(rate) == 0) {
    event.put("sample_rate", rate);
    send(event);
}`),
      text("In a trace, all services must decide alike, or you get pieces. Derive the decision from the trace id, or pass it on in the header."),
      heading("A pipeline in the middle"),
      text("A collector receives data from all services, changes it and passes it on. There you can remove personal data, add the region, sample, buffer when the storage is down, and send to two places while you change products. Watch the collector itself, too."),
      heading("How such storage works"),
      text("Event stores keep each field in its own column. A question about two fields reads only those, and similar values in a column compress very well. Data is cut into pieces by time, so \"the last hour\" touches few of them. Many machines scan in parallel, without an index prepared for each question."),
      heading("Other places to look"),
      list(
        "Pipelines: record builds as traces, with steps as spans. You see at once which step grew slow and which tests are unreliable.",
        "Browsers and apps: measure what people feel, such as the time until the main content appears. Versions stay in use for months, and devices go offline, so events arrive late.",
        "Speed: profiles show which functions use the processor. Combined with traces, you know for which customers it matters.",
        "AI features: record the model, the prompt version, tokens, cost, duration and whether the user was satisfied. The same input can give another answer, so tests alone say little.",
      ),
      heading("Build, buy or open source"),
      text("Free software is not free to run. Count servers, on-call time and the people who maintain it. Buying costs money and creates dependence. Sending data in the OpenTelemetry format keeps the choice open. Judge a vendor by how quickly your people find answers, and check the contract for what happens when the volume grows."),
      note("The benefit shows in fewer hours of searching, fewer long incidents and calmer nights. Write those down before you ask for a larger budget."),
    ],
    check: {
      question: "An event was kept with a rate of 1 in 200. How should it count in a total?",
      options: ["As 1", "As 200", "Not at all", "As 0.005"],
      answer: 1,
      why: "It stands for about 200 similar events, so weighting it keeps the total right.",
    },
  },
  {
    slug: "overload-and-cascading-failures",
    title: "Overload and cascading failures",
    summary: "Balance load well, refuse work politely, and stop one overloaded part from pulling down the others.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Every system has a limit. What matters is how it behaves just beyond it: does it serve as many as it can, or does it collapse and serve nobody?"),
      heading("How a cascade starts"),
      steps(
        "One of ten servers fails. The other nine get its share.",
        "They become slower. Requests pile up and use memory.",
        "One more fails, and the rest get even more.",
        "Clients try again, which doubles the traffic.",
        "Servers that restart are flooded before they are warm, and fail again.",
      ),
      heading("Refuse in time"),
      list(
        "Limit how many requests run at once, and keep queues short. A long queue only makes everybody wait for answers that they no longer want.",
        "Answer 503 quickly when full. A refusal costs little, and a timeout costs a lot.",
        "Give requests a rank: payments before recommendations.",
        "Offer less instead of nothing, such as results from the cache. Practise this path, because code that is rarely used is often broken.",
        "Set limits for each customer, so that one cannot use everything.",
      ),
      heading("Retry with care"),
      text("Three layers that each try three times turn one request into 27. Retry in one layer only. Wait longer each time, with some randomness. Allow a retry budget: at most ten percent of traffic may be repeats. If the answer says \"overloaded\", do not retry at once."),
      text("Pass a deadline along. If the user waits two seconds and 1.8 have passed, the third service should not start a one-second task."),
      heading("Spreading the load"),
      list(
        "Between places: DNS sends users to a nearby region, slowly and roughly, because answers are remembered. A shared address (anycast) and a balancer at the edge react faster.",
        "Inside a place: round robin ignores that requests differ in cost. Fewest open requests is better. Best is when servers report how busy they are.",
        "A trap: a server that fails very quickly looks idle and attracts even more traffic. Count errors as load.",
        "With thousands of servers, let each client talk to a subset.",
      ),
      heading("Getting out"),
      text("If it has happened: add capacity if you can, stop health checks from killing slow servers, let in only a small part of the traffic, wait until the caches are warm, and then open slowly. Switch off jobs that can wait."),
      heading("Find the limit first"),
      text("Load-test until it breaks, and then further. Watch how it recovers when the load falls. Plan enough spare servers that you can lose one during an update and another by accident at the same time."),
      note("Do not call between equals in a circle, such as server A asking B while B asks A. Under load, both wait for each other and nothing moves."),
    ],
    check: {
      question: "Three layers each make up to three attempts. How many calls can one request cause at the bottom?",
      options: ["3", "9", "27", "6"],
      answer: 2,
      why: "The attempts multiply: 3 times 3 times 3.",
    },
  },
  {
    slug: "data-you-can-trust",
    title: "Data you can trust",
    summary: "Protect data against bugs and mistakes, run scheduled jobs and pipelines reliably, and agree on shared state.",
    level: "advanced",
    minutes: 8,
    body: [
      text("Users forgive an hour offline sooner than lost photos. Most data is lost through bugs and mistakes and not through broken disks. Copies do not help there, because the mistake is copied too."),
      heading("Three layers of protection"),
      steps(
        "Soft delete: mark data as deleted and really remove it weeks later. This covers mistakes by users and many by developers.",
        "Backups with tested restores: recent ones close by for speed, older ones on cheap storage, one where the application has no rights to delete.",
        "Early detection: checks that run daily and compare. Do all orders have a customer? Do the totals agree? Damage found after a day is easy to repair, and after three months nearly impossible.",
      ),
      text("A backup is worth only as much as the restore that follows. Practise restores automatically, and know two numbers: how much data you may lose and how long it takes."),
      heading("Jobs on a schedule"),
      text("On one machine, cron is enough. For a whole system, ask which is worse for each job: being skipped or being run twice. Sending a newsletter twice is bad. Cleaning up twice does no harm. Record that a job began and that it ended, and raise an alarm when the end is missing."),
      text("Do not start everything at midnight. Spread jobs over the hour, or you create your own rush."),
      heading("Pipelines for data"),
      list(
        "Work that comes in periodic batches is simple, until one run takes longer than the gap to the next.",
        "Small steps with checkpoints lose little when something fails.",
        "Every worker should take tasks for a limited time. If it dies, the task returns to the list.",
        "Write results under a new name and switch at the end. Then nobody reads half a result.",
        "Tell the users how fresh the data is.",
      ),
      heading("Who is in charge?"),
      text("When several copies must agree on a leader, a lock or a setting, home-made solutions with heartbeats fail in rare cases, and you get two leaders. Consensus algorithms such as Raft solve this, as long as a majority can talk to each other. With five members, two may fail. Use a tested product, such as etcd or ZooKeeper, and place the members in different failure zones. Far apart means slower, because every decision needs a round trip."),
      heading("Automation"),
      text("Good automation does the same thing in the same way, at any hour. It can also delete a thousand servers in a minute. Limit how much one run may change, log every step, and let a person confirm unusual sizes. The best systems need no automation because they look after themselves."),
      note("Simplicity is a form of reliability. Every line that you delete can no longer fail. Say no to a feature that nobody uses."),
    ],
    check: {
      question: "Why do replicas not replace a backup?",
      options: ["They are slower", "A mistaken deletion is copied to them", "They need more network", "They are read-only"],
      answer: 1,
      why: "Replicas protect against broken machines, not against wrong commands or bugs.",
    },
  },
  {
    slug: "launches-teams-and-learning",
    title: "Launches, teams and learning",
    summary: "Use a launch checklist, train people for on-call, divide work between feature and reliability teams, and keep improving.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Reliability is not only technology. It depends on how a team prepares, how it shares work and what it learns."),
      heading("How reliable should it be?"),
      text("One hundred percent is the wrong goal for nearly everything. People reach you through phones and networks that fail more often. Each further nine costs a lot. This table shows how little time is left."),
      code("Allowed downtime", `
availability   per year       per 30 days
99 %           3.65 days      7.2 hours
99.9 %         8.8 hours      43 minutes
99.95 %        4.4 hours      22 minutes
99.99 %        53 minutes     4.3 minutes`),
      heading("Before a launch"),
      list(
        "How many users in the first hour, and at the peak? What if it is ten times more?",
        "What happens when each neighbour is slow or gone?",
        "Can you turn it off without a release?",
        "Will it be opened step by step: staff, one percent, ten percent, everyone?",
        "Which numbers say that it is going well, and who watches them?",
        "Do support staff know about it?",
        "Will apps on phones all call at the same second, for example at midnight? Add randomness.",
      ),
      heading("Learning to be on call"),
      steps(
        "Explain how the system fits together, and let the new person draw it.",
        "Read old incident reports together.",
        "Play one through at the table: someone plays the system, and the other asks what they would look at.",
        "Break something on purpose in a test environment.",
        "Sit beside an experienced person, then swap the roles.",
        "Go on call with a second person who can be reached.",
      ),
      heading("Questions all day"),
      text("Tickets and messages tear the day apart. Give one person per week the duty of answering, so the others can concentrate. Count the kinds of questions, and remove the most frequent cause."),
      heading("Feature teams and reliability teams"),
      text("A reliability team takes on a service only when it is ready: monitoring, documentation, a sensible number of alerts. If operational work takes more than half of its time, some of it goes back to the feature team. The error budget settles arguments about speed, because both sides agreed on it beforehand."),
      text("Another way is to offer ready-made parts: logging, limits and health checks in one library. Teams that use it get much for free."),
      heading("Learning as a whole"),
      list(
        "A system has loops. More pages lead to tired people, tired people to more mistakes, and mistakes to more pages. Look for the place where the loop can be broken.",
        "Collect incident reports where everybody can search them, and look for patterns once a quarter.",
        "Introduce new tools with one team and one real pain. Success there persuades better than an order.",
        "Aviation and medicine use checklists, drills and reports without blame. Software can do the same.",
      ),
    ],
    check: {
      question: "Roughly how much downtime does 99.9 percent allow in 30 days?",
      options: ["4 minutes", "43 minutes", "7 hours", "None"],
      answer: 1,
      why: "30 days have 43,200 minutes, and a thousandth of that is about 43.",
    },
  },
];
