import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const observabilityDetail: Lesson[] = [
  {
    slug: "budgets-alerts-and-toil-in-numbers",
    title: "Budgets, alerts and toil in numbers",
    summary: "Calculate error budgets and burn rates, write rules for alerts, and measure routine work.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Reliability becomes manageable when it has numbers that everyone accepts."),
      heading("The budget"),
      code("How much may fail?", `
goal 99.9 %, 30 days     43.2 minutes of outage, or 1 of 1,000 requests
goal 99.99 %             4.3 minutes
100 million requests, goal 99.95 %   50,000 may fail`),
      text("More nines cost about ten times as much each, and users with a weak phone line see no difference. Ask what an outage costs, and what one more nine is worth."),
      list(
        "SLI: a measurement, good events divided by all. SLO: the goal. SLA: a contract with consequences, looser than the goal.",
        "Measure close to the user: at the balancer or in the browser. For slow answers, use percentiles, never averages.",
        "Agree beforehand what happens when the budget is empty: only repairs are released, no features. If much is always left, go faster or test riskier things.",
        "If something is much better than promised, others start to rely on it. A planned short pause shows this.",
      ),
      heading("Alarms by speed"),
      text("Burn rate is how fast you use the budget. At 1, it lasts exactly for the period."),
      code("A common set for 30 days", `
2 % of the budget in 1 hour     rate 14.4   wake somebody
5 % in 6 hours                  rate 6      wake somebody
10 % in 3 days                  rate 1      a ticket`),
      text("Check a second, short window as well (one twelfth of the long one), so the alarm stops soon after the repair. With very little traffic, one error is already too much. Add artificial requests or join several services."),
      text("You can also look ahead: \"at this speed, the budget is empty in four hours\". Use a recent window that is not too short compared with the forecast."),
      heading("Rules"),
      code("Collected values and a rule", `
groups:
  - name: shop
    rules:
      - record: job:errors:ratio5m
        expr: sum by (job) (rate(http_requests_total{code=~"5.."}[5m])) / sum by (job) (rate(http_requests_total[5m]))
      - alert: BurningFast
        expr: job:errors:ratio1h > 14.4 * 0.001 and job:errors:ratio5m > 14.4 * 0.001
        labels: { severity: page }`),
      text("The second rule needs `ratio1h` recorded in the same way. Counters only grow and start at zero after a restart, which `rate` handles. Each alarm must be urgent, important, need a person, and be new. Look at symptoms (\"users see errors\") first and causes second. An outside probe sees what inside measurements miss."),
      heading("Toil"),
      text("Work by hand, repeated, that could be automated, without lasting value, and growing with the service. Limit it to half of the time. Count it in tickets and hours. Remove it: do away with the need, offer self-service, then automate."),
      text("Automation grows in steps: nothing, a script on one person's computer, a shared one, one that comes with the system, and a system that needs none. The more it can do, the more damage a mistake does, so add limits: \"never more than 5 % at once\". Keep practising by hand."),
      heading("On call"),
      text("At most a quarter of the time, two incidents per shift at most, and enough people: about eight at one place or six at each of two. Too quiet is not good either, because skills fade. Pay it or give time back."),
    ],
    check: {
      question: "The goal is 99.9 %. Right now, 1 % of requests fail. What is the burn rate?",
      options: ["1", "10", "0.1", "100"],
      answer: 1,
      why: "1 % divided by the allowed 0.1 %. The monthly budget is gone in 3 days.",
    },
  },
  {
    slug: "load-consensus-and-jobs-at-scale",
    title: "Load, agreement and jobs at scale",
    summary: "Balance traffic in several stages, choose which servers talk, protect them, and run schedules safely across machines.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Large systems use simple ideas on several levels."),
      heading("Choosing a place"),
      list(
        "By DNS: answers with an address close to the user. Not exact, since resolvers stand in between and keep answers.",
        "By address: the same address is announced in many places, or a balancer spreads connections by a hash, so that a connection stays with its server.",
        "In the data centre: turns, fewest open requests, or weights that the servers report themselves. \"Fewest open\" has a trap: a broken server that answers errors at once looks attractive.",
      ),
      text("If 1,000 clients each connect to 1,000 servers, health checks alone cost a lot. Give each client a subset. Shuffle the servers once per round and hand them out in equal parts, so that all get the same number."),
      heading("Too much"),
      list(
        "Requests cost different amounts, so measure capacity in processor time and not in requests per second.",
        "Give each customer a limit. Clients hold back themselves: with probability `max(0, (requests - 2 * accepts) / (requests + 1))` they refuse locally.",
        "Mark importance: must not fail, important, can wait, can be dropped. Pass the mark on.",
        "Retry at most three times and not above 10 % of all calls. Retry on one level only, and not at all if everything is overloaded.",
        "Short queues, newest first when overloaded. Pass on the deadline, and stop work nobody waits for.",
        "Cold caches: warm up slowly after a restart.",
      ),
      text("Test until it breaks, and see whether it recovers by itself when load falls."),
      heading("Agreeing"),
      text("Choosing a leader, locks, shared settings and work queues need real agreement, not \"ping and hope\". Five copies allow maintenance and a failure at once. Distances cost: each decision needs a majority, so place them carefully. Reading can be quicker with leases. Watch: number of members, who leads, how often it changes, and how far copies lag."),
      heading("Schedules on many machines"),
      text("\"Every night at 2\" on one machine is lost if it is off. On many, one leader notes start and end in an agreed log before it acts. Is it worse to skip or to run twice? Reports may be skipped, payments must not run twice. Not all at midnight: let the system choose the minute (`?` or `H`)."),
      heading("Pipelines for data"),
      text("Regular large runs work until one takes longer than its interval. Then they catch up and overload everything. A leader that hands out small pieces with a lease and a number, and accepts each result once, works all the time. State freshness as a goal: \"99 % of data within 10 minutes\"."),
      heading("Data must not vanish"),
      text("Three layers: deleted things are only marked for some weeks; copies that lie elsewhere; and regular checks that compare data with itself. Copies in several places are no backup, because an error spreads to all. Nobody wants backups. People want to restore, so practise it and measure the time."),
      heading("Shipping"),
      text("Reproducible builds, everything from source, one package for each version, small additions picked onto a release branch, and settings versioned just like code. Being boring is good: less code, fewer kinds of tools, no \"might need it\"."),
      note("\"At the edge\" checklists before a launch: load expected, single points of failure, dependencies, way back, who is called, and gradual opening."),
    ],
    check: {
      question: "A server returns errors in 1 ms, and the balancer sends to the one with the fewest open requests. What happens?",
      options: ["It gets less traffic", "It gets the most traffic", "Nothing", "It is removed at once"],
      answer: 1,
      why: "It always looks free. Count recent errors as load, too.",
    },
  },
  {
    slug: "events-traces-and-sampling-in-detail",
    title: "Events, traces and sampling in detail",
    summary: "Record traces yourself, sample without losing the picture, and introduce it in a team, in pipelines and with AI.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You ask new questions of a running system without changing it. That needs rich data and good habits."),
      heading("A trace by hand"),
      text("Each piece of work has a trace number, its own number, the parent's number, a name, a start and a duration. Passed on in a header:"),
      code("The standard header", `
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
             version  trace number             parent span      sampled`),
      code("With OpenTelemetry in Java", `
Span span = tracer.spanBuilder("reserve seat").startSpan();
try (Scope s = span.makeCurrent()) {
    span.setAttribute("customer.plan", plan);
    span.setAttribute("seats.count", count);
    return seats.reserve(count);
} catch (RuntimeException e) {
    span.recordException(e);
    span.setStatus(StatusCode.ERROR);
    throw e;
} finally {
    span.end();
}`),
      text("Begin with the automatic agent, then add your business values. A collector receives, changes and forwards data, so that you can change the vendor later. Follow the agreed names, such as `http.response.status_code`."),
      heading("What to put in"),
      text("Who (customer, plan, region), what (function, amounts), where (version, machine, build number), how long, result. Hundreds of fields in one event are fine. Many different values, such as customer numbers, are the point, and exactly what makes classic metrics expensive. No secrets."),
      heading("Asking"),
      text("Compare the slow ones with the rest over all fields. The field that differs most gives the next question. Start from what is known, form a guess, test it, repeat. This works without years of experience with the system."),
      text("Storage by columns in time slices makes it possible to filter by any field without preparing it. Data goes from memory to cheap storage. Values should be there seconds after they were made."),
      heading("Sampling"),
      list(
        "Constant: 1 of 100. Each kept event says `sample_rate: 100` and counts as 100.",
        "By key: all errors, 1 of 1,000 of the good ones, more for small customers.",
        "Dynamic: a target per second, the rate adjusts to traffic.",
        "At the head: decided at the start by the trace number, so all services agree. At the tail: decided at the end, when you know whether it was slow. This needs memory in the collector.",
      ),
      code("Correct sums", `
kept: 3 errors (rate 1), 5 good ones (rate 1000)
true number: 3 + 5000, error share 0.06 %`),
      heading("Everywhere"),
      list(
        "Pipelines: each build is a trace and each step a span. You see which step grew slower.",
        "Browser: loading, reaction to input (INP), moving of the page (CLS), errors, session. Phones: start time, crashes, versions that live for years, and sending when there is network.",
        "Machines: classic metrics remain good for those who run them. Your own code wants events.",
        "AI features: record question, version of the prompt, model, tokens, time, tools used, and what the user did with the answer. The same question gives different answers, so watch goals on real traffic and build tests from bad cases.",
        "Speed: record a profile and link it with the trace.",
      ),
      heading("Bringing it in"),
      text("Start with the biggest pain, not with the easiest service. One success, then the next team. Build yourself, buy, or run open source: count the salaries too. Reasons that convince: less searching, fewer calls at night, people who stay. A sign of success: people look at production right after a release, unasked."),
      text("How mature are you? Ask about recovery, quality of code, complexity, speed of release, and knowledge of users. Improve one."),
    ],
    check: {
      question: "You keep 1 of 50 good requests and all errors. What must each event carry?",
      options: ["A colour", "Its sample rate", "The name of the engineer", "Nothing"],
      answer: 1,
      why: "Without it, nobody can calculate true numbers.",
    },
  },
  {
    slug: "storage-ai-agents-and-culture",
    title: "Storage, AI agents and culture",
    summary: "Look into a column store for events, use agents for searching faults, and decide what to build, buy or stop.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Tools change quickly. The ideas behind them last longer."),
      heading("Inside a column store"),
      text("ClickHouse and similar databases keep events in a family of tables called MergeTree. New data arrives in sorted parts, and larger ones are made from them in the background."),
      list(
        "The sort key decides what is quick. Put service and time first. A sparse index notes only every 8,192nd row, a so-called granule, and skips whole blocks.",
        "A skip index notes the smallest and largest value or a Bloom filter for each block.",
        "Often used fields from a map of attributes get columns of their own (materialising).",
        "Materialised views keep sums. An `ASOF JOIN` joins each row with the last earlier one of another table.",
        "Old parts move to object storage. Reading and storing machines can grow separately.",
      ),
      text("One store for events, logs and traces avoids jumping between three tools. Figures for charts can be calculated from it when needed."),
      heading("Agents"),
      text("A program with a language model can form a guess, ask the data, read the answer and go on: the same loop that a person follows. It needs quick answers, wide events and names that explain themselves (semantic conventions)."),
      list(
        "Give it reading rights, limits for cost and steps, and a record of what it asked.",
        "A fixed frame around it: fixed steps before and after, the model only between. This makes results repeatable.",
        "Keep a list of terms and connections of your system, an ontology, so that it knows what \"checkout\" means.",
        "Check it with old incidents whose cause is known. Such tests are called evals.",
        "When agents write code, much more is changed. So quick feedback from production is more important, not less. Decide which code is durable and needs care, and which is thrown away.",
      ),
      heading("Below your code"),
      text("eBPF runs small checked programs in the kernel. It sees calls and network traffic without a change in the application, but it does not know your business."),
      heading("Money"),
      list(
        "Four questions: does it make us different, and can we do it well? Different and good: build. Not different: buy. Neither: does it need to exist at all?",
        "Pay for each event, for each machine, or for a fixed amount? Guess growth for two years. Try out with your own data and one real problem.",
        "An investment helps you earn or prevents loss. Count: minutes of outage, hours of searching, people who leave.",
        "Leaving a vendor is easier with open formats.",
      ),
      heading("People"),
      list(
        "If all time goes into putting out fires, nothing gets better. Reserve time, even a little. Then less burns, and more time is free. The loop turns the other way.",
        "Do not celebrate heroes who save the night. Ask why it was needed, and praise quiet weeks.",
        "An alarm that is ignored three times is changed or deleted.",
        "Make it easy: ready libraries, good examples, somebody to ask in each team.",
      ),
    ],
    check: {
      question: "Why does a column store read less for \"average time by region\"?",
      options: ["It has more memory", "It reads only the two columns it needs and skips blocks", "It keeps only averages", "It reads the newest row"],
      answer: 1,
      why: "Other fields lie in other files and are not touched.",
    },
  },
  {
    slug: "balancing-and-shedding-in-detail",
    title: "Balancing and shedding load in detail",
    summary: "How requests find a healthy server, and how a full system says no in the right way, from the inside of large platforms.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A simple load balancer works until servers differ, get ill, or fill up. Then the details count."),
      heading("First step: names"),
      text("DNS can give different answers to different users, but it does not know where the user is, only the resolver. Answers are kept, so a change is slow. A virtual address with a network load balancer behind it reacts at once. It chooses a server by hashing the connection, so that all packets of one connection arrive at the same place."),
      heading("Lame duck"),
      text("A server has three states: healthy, refusing, and lame duck. In the third, it still answers but asks clients to send nothing new. For a stop:"),
      steps(
        "The scheduler sends TERM.",
        "The server tells its clients that it is a lame duck.",
        "Running requests finish, usually within 10 to 150 seconds.",
        "The server ends, or is ended.",
      ),
      text("Users see no error at all."),
      heading("Not everybody talks to everybody"),
      text("With 1,000 clients and 1,000 servers, a million open connections cost memory for nothing. Each client uses a subset, for example 20. If each chooses at random, some servers get far too much. Better: divide clients into rounds. In each round, shuffle the list of servers with the same seed, and give each client its own piece. Then every server gets the same number."),
      heading("Which one gets the next request?"),
      list(
        "Round robin: in turn. Differences of a factor two are common, because requests and machines differ.",
        "Least loaded: few open requests. Danger: a sick server that answers with errors at once looks very free and attracts everything.",
        "Weighted round robin: servers report their use and errors with every answer, and clients adjust the weights. This evens out best.",
      ),
      heading("Saying no"),
      text("Rejecting also costs time. If a server is so full that it only rejects, clients should stop asking."),
      code("Throttling in the client, from the last two minutes", `
chance to reject locally = max(0, (requests - K * accepts) / (requests + 1))      K = 2`),
      text("If half of the requests are accepted, nothing happens. If fewer are, the client refuses a part itself."),
      text("Give each request an importance: critical plus, critical, may fail in part, may fail completely. A full server drops the last first. Pass the importance on to all calls behind it."),
      text("Limits for each customer are better counted in processor time than in requests, because one request can cost a thousand times as much as another."),
      heading("Retries"),
      list(
        "At most three attempts for each request, and retries at most 10% of all requests of a client.",
        "Retry only at one level. Three levels with three retries each make up to 64 requests out of one.",
        "\"Overloaded, do not retry\" should be its own answer.",
      ),
      heading("Deadlines travel"),
      text("If the user waits 10 seconds and the first service needed 7, the next may use at most 3. Pass on the end time, not a new period. Stop work whose result nobody waits for. Check before each expensive step."),
      heading("Queues"),
      text("A long queue only makes every answer late. With a steady load, a queue of half the number of threads or less is enough. Under stress, serve the newest first, or throw away what has waited too long."),
      heading("After a fall"),
      text("A system that broke at 11,000 requests per second may not recover at 10,000, because caches are empty and retries come on top. Reduce the load to a small part, let caches fill, and increase slowly. Test this before you need it: load a server until it breaks, and see whether it comes back by itself."),
    ],
    check: {
      question: "A server returns errors within 1 ms. Which strategy sends it more and more requests?",
      options: ["Round robin", "Least loaded", "Weighted by errors", "Subsets"],
      answer: 1,
      why: "It always has the fewest open requests. Count errors as load.",
    },
  },
  {
    slug: "from-first-look-to-flame-graph",
    title: "From the first look to the flame graph",
    summary: "A repeatable way to find unknown causes, profiles of running programs, real users' browsers, and launches without fear.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Charts tell you that something is wrong. This lesson is about finding out why."),
      heading("A loop for investigation"),
      steps(
        "What made you look? A complaint, an alarm, a strange line.",
        "Is it real? Look at the chart and mark the strange part.",
        "Compare the marked part with the rest over all dimensions: version, region, customer, device, endpoint.",
        "The largest difference is your next clue. Filter by it, or group by it, and begin again.",
      ),
      code("What the comparison may show", `
dimension          strange part    the rest
app.version 8.4.1       98%           11%
region eu-west          52%           49%
payment.type card       97%           60%       -> version 8.4.1 and cards`),
      text("You need no knowledge of the system for this, only events with many fields. A machine can do step 3, and an AI agent can suggest and test ideas. The decision stays with a person who sees the evidence."),
      heading("Context that travels"),
      text("A trace header, `traceparent`, carries the number of the trace, the number of the caller, and whether it is kept. Baggage carries your own small values, such as the customer's plan, through all services. Everybody on the way can read it, so put no secrets in it."),
      text("A message queue breaks the line. Put the context into the message, and use a link rather than a parent if one job handles many messages."),
      heading("Profiles"),
      text("A profile says in which functions the time goes. A sampling profiler looks at the stack about 100 times a second, which costs little enough for production."),
      code("Reading a flame graph", `
|              handleRequest  100%               |
|   parseJson 15%  |        price 70%            |
                   | loadRules 55%  | round 15%  |`),
      text("Width is share of time, height is only depth of calls. The order from left to right has no meaning. Look for wide flat tops. For Java: `async-profiler`, or the built-in Flight Recorder with `jcmd <pid> JFR.start duration=60s filename=rec.jfr`. For Go `pprof`. A profile of waiting time shows locks and network, which a CPU profile hides."),
      heading("The user's side"),
      text("The server says 80 ms, and the user waits 6 seconds. Measure in the browser or app:"),
      list(
        "LCP: when the largest part is visible. Good: up to 2.5 s.",
        "INP: how quickly the page reacts to a tap. Good: up to 200 ms.",
        "CLS: how much the page jumps. Good: up to 0.1.",
      ),
      text("Look at the 75th percentile, separately for phones and computers. Phones are offline at times, so apps collect events and send them later, with the time of the event and of sending. Old versions stay in use for years, so the version belongs in each event. Synthetic checks from outside also work at night, when no user is there."),
      heading("Before a launch"),
      text("A production readiness review asks: what does it depend on, what happens when each part fails, how is it watched, how much can it take, how do we go back? The earlier the operations people take part, the cheaper the answers."),
      list(
        "Dark launch: the new code runs with real traffic, but nobody sees the result.",
        "Canary: a small share gets the new version. Compare it with an equally large group on the old one, not with the past.",
        "A switch turns it off without a new release.",
      ),
      heading("Plan by need"),
      text("Do not ask for \"50 machines in Paris\". Say \"I need this many requests per second, in three regions, and one may fail\". A program can then find the cheapest plan and change it when prices change."),
    ],
    check: {
      question: "In a flame graph, what does a wide box at the top mean?",
      options: ["Many calls below it", "The program spends much time in this function itself", "It was called first", "An error"],
      answer: 1,
      why: "Nothing lies above it, so the time is its own.",
    },
  },
  {
    slug: "teams-reviews-and-classic-failures",
    title: "Teams, reviews and classic failures",
    summary: "How reliability teams work with developers, and the patterns that bring systems down again and again.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Tools alone do not make a system reliable. Habits do."),
      heading("A reliability team"),
      text("Such a team runs services with the methods of software. Half of the time at most goes into tickets and handwork (toil). The rest removes the causes. If there is more, work goes back to the developers."),
      text("Three forms: a team that takes over ready services after a review, people who sit with the developers for some months, and a team that builds a common platform. A service is taken over only when it has targets, alarms, instructions and room to grow, and it can be given back."),
      text("A new member learns step by step: read old reports, draw the system, follow an experienced person on call, then lead while the other watches. Practise with invented disasters."),
      heading("The budget for errors"),
      text("With a target of 99.9% in 30 days, 43 minutes may fail. While something is left, release quickly. When it is used up, work on stability. Then developers and operators want the same thing."),
      heading("Large scheduled systems"),
      text("A scheduler places jobs on thousands of machines and starts them again elsewhere when one dies. Kubernetes grew from such experience. A small lock service with an odd number of copies says who is the leader. For jobs by the clock, decide for each: may it be left out, or may it run twice? For most, leaving out is less bad."),
      heading("Classic failures"),
      list(
        "Integration point: every call to outside will one day hang. Set a timeout.",
        "Chain reaction: one server dies, and the others get its load and die too.",
        "Cascading failure: a slow service below blocks all threads above.",
        "Thundering herd, or dogpile: a thousand clients do the same at the same second, after a restart or when a cache entry ends. Add chance to all times.",
        "Self-denial: your own newsletter sends everybody to one link at nine o'clock. Tell the operators, use a static page first, and send in waves.",
        "Unbounded result: a query without a limit returned ten rows in tests and ten million in real life.",
        "Unbalanced capacity: 3,000 front threads and 75 behind.",
        "Blocked threads: a lock around a slow call.",
        "Slow answers: worse than none, because the caller waits.",
        "Users: some come as robots, some with thousands of sessions.",
      ),
      heading("Patterns against them"),
      text("Timeout, circuit breaker, bulkhead, steady state (logs and data are cleaned by themselves), fail fast, handshake (\"I am full\"), let it crash and restart a small part, shed load, back pressure, and a governor that slows down automatic actions before they delete everything."),
      text("A test harness is an evil partner for tests: it accepts a connection and never answers, sends one byte every ten seconds, or sends nonsense."),
      heading("Break it on purpose"),
      text("Chaos experiments: state what \"normal\" is in numbers, guess what will happen, stop one machine or slow one line for a small group, and compare. Begin in the test system, with an off switch."),
      heading("Buy or build?"),
      text("Count the people, not only the price: building your own means running it for years. A middle way is open instruments (OpenTelemetry), so that you can change the seller. Costs grow with events, so sample wisely and delete what nobody asks for."),
      text("Observability debt is the work you put off: missing trace context, unclear names, alarms that nobody believes. Pay a little of it with each change."),
    ],
    check: {
      question: "At midnight, all cache entries end at once and the database falls. What helps?",
      options: ["A larger cache", "Different lifetimes with some chance, and only one request that refills each entry", "A longer timeout", "More threads"],
      answer: 1,
      why: "Everybody asks at the same moment. Spread the moments, and join equal requests.",
    },
  },
];
