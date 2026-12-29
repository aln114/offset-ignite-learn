import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const microservicesDetail: Lesson[] = [
  {
    slug: "sagas-in-detail",
    title: "Sagas in detail",
    summary: "Choose who conducts a saga, handle missing isolation with countermeasures, and send messages reliably.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A saga is a chain of local transactions. Each service commits its own step, and if a later one fails, earlier ones are undone by opposite steps. Take a hotel booking: reserve a room, charge the card, give loyalty points."),
      heading("Three kinds of step"),
      list(
        "Steps that can be undone: they come first, each with its opposite.",
        "The turning point: once it has succeeded, the saga will finish. Here, that is the charge.",
        "Steps that can be repeated until they succeed: they come last.",
      ),
      text("Put risky things that cannot be undone, such as an email, as late as possible."),
      heading("Who conducts?"),
      list(
        "By events: each service reacts to what others announce. Nothing central, but nobody sees the whole, and circles of dependencies appear easily. Good for two or three steps.",
        "By an orchestrator: one part sends commands and waits for replies. It is a small state machine: \"waiting for room\", \"waiting for payment\". Easy to follow. Keep business rules in the services, and only the order in the orchestrator.",
      ),
      heading("No isolation"),
      text("Other sagas see the steps in between. So three things can go wrong: one saga overwrites the change of another, one reads something that is later undone, and one reads twice and gets different values."),
      list(
        "Semantic lock: mark the record as \"pending\". Others wait, refuse or come back later.",
        "Steps in any order: write `add 5` and not `set to 25`.",
        "Pessimistic order: arrange steps so that a wrong early view does the least harm.",
        "Read again: check before writing whether the value is still the same, and start over if not.",
        "Version file: note operations that arrive in the wrong order, and carry them out in the right one.",
        "By value: small amounts through a saga, very large ones through a real distributed transaction.",
      ),
      code("The pending state", `
APPROVAL_PENDING -> APPROVED
APPROVAL_PENDING -> REJECTED
APPROVED -> CANCEL_PENDING -> CANCELLED or back to APPROVED`),
      heading("Messages that do not get lost"),
      list(
        "Outbox table: the message is saved in the same transaction as the data.",
        "A relay reads the table regularly, or it follows the database's own log. The second way is quicker and needs more technology.",
        "The receiver stores the ids of messages it has handled, in the same transaction as its work.",
        "To keep order with several receivers, give all messages for one booking the same key.",
      ),
      note("Answer the user before the saga ends: \"We have received your booking\". Then let the page ask for the state or receive it."),
    ],
    check: {
      question: "Which step should come after the turning point?",
      options: ["One that often fails for business reasons", "One that can be repeated until it works", "One that must be undone", "None"],
      answer: 1,
      why: "After the turning point there is no way back, so the rest must be certain to succeed.",
    },
  },
  {
    slug: "business-logic-with-aggregates",
    title: "Business logic with aggregates",
    summary: "Choose between scripts and objects, draw the borders of aggregates, and announce what happened as events.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Inside a service, the rules need a home. Two styles are common."),
      heading("Script or model"),
      list(
        "A transaction script is one method per request that does everything: read, check, write. It is good for simple things.",
        "A domain model puts rules into objects that hold the data. It is better when rules grow and influence each other.",
      ),
      heading("Aggregates"),
      text("An aggregate is a group of objects that is loaded, changed and saved as one, such as an order with its lines. It has one root."),
      list(
        "Others refer only to the root, so the root can guard its rules: \"the total is never below the minimum\".",
        "Refer to other aggregates by id and not by object.",
        "One transaction changes one aggregate. If more must change, use events or a saga.",
        "Keep aggregates small. Large ones make people wait for each other.",
      ),
      text("Around them you will find entities, which have an identity, value objects, which have only a value, factories, which create them, repositories, which store them, and services for rules that belong to no single object."),
      heading("Events"),
      text("When something important happens, the aggregate says so: `BookingConfirmed`. The name is in the past tense. Include an id, the time, and data that receivers would otherwise have to ask for."),
      code("State change and event together", `
record BookingConfirmed(BookingId id, RoomId room, LocalDate from, LocalDate to) { }

List<Object> confirm() {
    if (state != State.PENDING) throw new IllegalStateException("not pending: " + state);
    state = State.CONFIRMED;
    return List.of(new BookingConfirmed(id, room, from, to));
}`),
      text("The service saves the aggregate and writes the events to the outbox in the same transaction."),
      heading("Finding events"),
      text("Put the people who know the business in front of a long wall. They write everything that happens on notes, in order of time. Then add what triggers each event, and group them around the things they belong to. This workshop is called event storming. It shows gaps and different meanings of words within a day."),
      heading("Inside and outside"),
      text("Keep rules in the middle and technology at the edge. Ports are interfaces that the middle needs or offers, and adapters connect them to a database, a queue or the web. Then you can test the middle without any of them."),
    ],
    check: {
      question: "How many aggregates should one transaction change?",
      options: ["One", "Two", "All that are involved", "It does not matter"],
      answer: 0,
      why: "With one, aggregates can later live in different services or databases. The rest follows through events.",
    },
  },
  {
    slug: "event-sourcing-and-cqrs",
    title: "Event sourcing and separate views",
    summary: "Store what happened instead of the present state, and answer difficult questions from copies made for reading.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A bank does not store only your balance. It stores every movement, and the balance follows. Event sourcing does the same for any aggregate."),
      heading("How it works"),
      list(
        "Load: read all events of this aggregate and apply them in order.",
        "Change: check the rule, then produce new events, without changing anything yet.",
        "Save: append them, with the expected number of the last event. If someone else was faster, the save fails, and you try again.",
      ),
      code("Two halves of one change", `
List<Event> withdraw(long cents) {                       // decide
    if (balance < cents) throw new IllegalStateException("not enough");
    return List.of(new Withdrawn(cents));
}
void apply(Event event) {                                // only record
    switch (event) {
        case Deposited d -> balance += d.cents();
        case Withdrawn w -> balance -= w.cents();
    }
}`),
      heading("Good and difficult"),
      list(
        "You have a complete history for free and can look at any past day.",
        "Events are published reliably, because they are the data.",
        "It is unfamiliar, and old events stay for ever. If their form changes, convert old ones while reading.",
        "Finding \"all accounts below zero\" is hard, because no table contains the balance.",
        "Deleting personal data contradicts the idea. Encrypt each person's data with a key of its own, and throw the key away.",
      ),
      text("For long histories, store a snapshot from time to time and apply only what came after."),
      heading("Questions across services"),
      text("\"Show my orders with their delivery state\" needs data from three services."),
      list(
        "API composition: one part asks all of them and joins the answers. Simple, and the first choice. Ask in parallel, and decide what to show if one is silent. It is bad for sorting and filtering large amounts.",
        "Separate views, CQRS: one side handles changes. Another listens to events and keeps a table that looks exactly like the page. It may use a different database, for example a search engine.",
      ),
      heading("The price of a view"),
      list(
        "It is a little behind. After saving, a user may not see the change yet. Return a version, and let the page wait for it, or update the page itself.",
        "Events can arrive twice. Store the number of the last one handled along with the row.",
        "You must be able to build it anew from old events.",
      ),
      note("Use both only where they pay. Most services are fine with ordinary tables."),
    ],
    check: {
      question: "Why do you save with the number of the last event you saw?",
      options: ["To sort", "To notice that someone else changed it in the meantime", "To save space", "To encrypt"],
      answer: 1,
      why: "If the store already holds a higher number, your decision was based on an old state.",
    },
  },
  {
    slug: "outer-apis-and-production-readiness",
    title: "Outer APIs and production readiness",
    summary: "Design the entrance for phones and partners, test each part alone, and give every service the same operating basics.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Clients outside your data centre have a slow, unsafe line and are updated late. They should not have to know your services."),
      heading("The gateway"),
      list(
        "It is the only entrance. It routes, checks who is asking, limits requests, caches and translates protocols.",
        "It can answer one request by asking several services at once.",
        "One gateway for each kind of client, called backend for frontend, lets the phone team and the web team work separately.",
        "It must be available and fast. Use a ready-made product or a framework that does not block a thread while waiting.",
        "GraphQL is another way: clients say which fields they need. Load related data in bundles, or one query becomes hundreds.",
      ),
      heading("Testing in layers"),
      list(
        "Unit: rules without technology. Real helper objects or fakes, as it fits.",
        "Integration: one adapter with the real thing, such as the repository with a database in a container.",
        "Contract: the consumer writes examples, and the provider's build checks them. The same works for messages.",
        "Component: the whole service through its interface, while its neighbours are replaced. Write the scenario in words: \"Given a customer without credit, when they order, then the order is refused\".",
        "End to end: a handful of journeys through everything.",
      ),
      code("The shape of a scenario", `
Given   a room that is free on 3 May
When    a guest books it for 3 May
Then    the booking is confirmed
And     the room is no longer offered for that day`),
      heading("The same basics in each service"),
      list(
        "Settings come from outside. Push gives them at the start, and pull asks a settings server, which can also change them later.",
        "A health address, used by the platform.",
        "Logs to standard output, collected centrally.",
        "Metrics, traces and reports of unexpected errors.",
        "An audit log: who did what.",
        "Who is calling: the gateway passes a signed token on.",
      ),
      text("Build this once as a chassis, a framework that services use, or as a template to start from. A service mesh takes over part of it outside your code."),
      heading("Ways to run it"),
      list(
        "Packages for one language, such as a JAR on a server: quick, but services disturb each other.",
        "Virtual machines: well separated, slow and heavy.",
        "Containers with an orchestrator: the usual choice today.",
        "Functions: no servers to look after, and paid per call. The first call can be slow, and long tasks do not fit.",
      ),
      text("Separate deploying from releasing: the new version already runs in production, and only then receives visitors, step by step."),
      note("When you replace a monolith, begin with new features as services, then move out parts that change often. An anti-corruption layer translates between the old model and the new one, so that old ideas do not leak."),
    ],
    check: {
      question: "What does a component test replace?",
      options: ["The database of the service", "The other services around the one being tested", "The rules", "Nothing"],
      answer: 1,
      why: "The service itself runs whole, through its real interface. Its neighbours are simulated.",
    },
  },
  {
    slug: "contracts-teams-and-ownership",
    title: "Contracts, teams and ownership",
    summary: "APIs that guide the caller, readers that tolerate change, and how teams share code and responsibility.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Technology is the easier half of microservices. The harder half is who may change what."),
      heading("APIs that guide"),
      text("In a hypermedia API, the answer contains links to what is possible next."),
      code("The client follows names, not addresses", `
{ "id": 71, "state": "open",
  "_links": { "self": {"href": "/orders/71"}, "cancel": {"href": "/orders/71/cancellation"} } }`),
      text("If there is no `cancel` link, the order cannot be cancelled. The client does not need to know the rule. It costs more calls and care, so many teams use it only in part."),
      heading("Tolerant readers"),
      text("Read only the fields you need, ignore the others, and do not depend on their order. Then the sender may add things. Be strict in what you send and generous in what you accept, but refuse what is wrong and not only unknown."),
      text("Two ways to break a contract: the structure changes (a field is gone), or the meaning changes (`price` now includes tax). A schema and a tool in the pipeline find the first. Only tests and talking find the second."),
      heading("Asking again cheaply"),
      text("`ETag: \"v7\"` names a version of the answer. The client asks later with `If-None-Match: \"v7\"` and gets `304 Not Modified` without content. For changes, `If-Match: \"v7\"` refuses with 412 if somebody else was quicker. `Cache-Control: max-age=60` allows no question at all for a minute."),
      text("Put caches as close to the data's owner as you can, and use few of them. Stacked caches make it hard to say how old an answer is."),
      heading("Where does the code live?"),
      list(
        "One repository for each service: clear borders, but changes across services need several steps.",
        "One for each team: a good middle.",
        "One for everything (monorepo): changes across services in one commit, and a need for strong tools that build only what changed. Several very large companies do this with teams just for it.",
      ),
      text("One giant repository with one giant build for all services is the worst of both: everybody waits for everybody."),
      heading("Who owns it?"),
      list(
        "Strong ownership: a team decides alone about its service, from idea to operation. This is what makes microservices quick.",
        "Collective ownership: everybody may change everything. It fits a small group with common habits.",
        "Core team and guests: others send changes, and the owners review them, as in open source. Good for rare needs, tiring if it happens every day.",
      ),
      text("Teams of about five to ten people along the business, not along the technology. A platform team offers tools as a product, and a small group helps others to learn. Conway's law says that systems look like the communication of the people who make them. So change both together."),
      text("Knowledge travels through guilds: people with the same craft from different teams meet regularly."),
      heading("Reviews"),
      text("Quick reviews matter more than perfect ones. Pair programming is a review while you write. A review by someone outside the team slows you down and, according to large surveys, does not make releases safer."),
      heading("Looking after quality from above"),
      text("Fitness functions are tests for the architecture: \"no service calls another's database\", \"95% of answers under 200 ms\". They run in the pipeline and warn early."),
    ],
    check: {
      question: "A provider adds a field to its answer, and your service crashes. Who should change?",
      options: ["The provider must remove it", "You, because a reader should ignore unknown fields", "Nobody", "The gateway"],
      answer: 1,
      why: "Adding an optional field is a safe change, and clients must be ready for it.",
    },
  },
  {
    slug: "three-ways-to-grow",
    title: "Three ways to grow: copies, parts and tasks",
    summary: "Use the picture of a cube to see when to copy a program, when to divide its data and when to divide its work.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("The rental has too much traffic. \"We must scale\" can mean three different things. Picture a cube with three edges. Your program starts in one corner and can move along each edge."),
      heading("Edge 1: more copies"),
      text("Start the same program several times, and let a load balancer spread the requests. Every copy can do everything."),
      text("It helps against many requests, and it keeps you running if one copy dies. It does not help if the data is too large for one database, or if the code is too large for one head."),
      heading("Edge 2: divide the data"),
      text("Again every copy runs the same code, but each looks after only some of the customers. A router reads something in the request, such as the customer number, and sends it to the right copy."),
      code("Who serves whom", `
router reads the customer number
number % 3 = 0  →  copy 0 with its own data
number % 3 = 1  →  copy 1 with its own data
number % 3 = 2  →  copy 2 with its own data`),
      text("It helps when data and writing grow. Each copy needs less memory, and a fault hits one third of the customers. In return, questions about all customers become difficult, and moving customers between copies needs care."),
      heading("Edge 3: divide the tasks"),
      text("Bookings, workshop and payments become programs of their own, each with its own data. This is the microservice edge. It is the only one that makes the code smaller for each team. The other two add power and leave the program as it is."),
      heading("Combining"),
      text("The edges do not exclude each other. Bookings run in ten copies. The workshop needs one. The list of rides is also divided by city. Each service chooses for itself, and that is one of the gains of dividing the tasks."),
      note("The size of a service has no right number of lines or weeks. It should have one clear responsibility that a small team can hold in its head."),
      heading("A border that holds"),
      text("In one program, a package border is a polite request. Under pressure, somebody reaches past it. A service can only be reached through its API, so the border survives bad weeks. The same is true of the data: if no one else can read your tables, you may change them on Tuesday without asking."),
      text("\"Its own database\" does not mean its own expensive server. A schema with its own user on a shared server is a fine beginning."),
    ],
    check: {
      question: "Many customers write at the same time, and the one database cannot keep up. The code is fine. Which edge?",
      options: ["More copies of the program", "Divide the data", "Divide the tasks", "None"],
      answer: 1,
      why: "More copies would all write to the same database. Dividing by customer spreads the writing.",
    },
  },
  {
    slug: "a-map-of-the-patterns",
    title: "A map of microservice patterns",
    summary: "Read patterns with their price tag, and find for every problem of a divided system the usual answers and what follows from each.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("A pattern is a proven answer to a problem that keeps coming back, in a certain situation. The last words matter. What suits a company with a thousand services may ruin one with three."),
      heading("How to read a pattern"),
      list(
        "Situation: where does it apply?",
        "Forces: what pulls in different directions? Quick code is often hard to read. You cannot please every force.",
        "Solution.",
        "What follows: the gains, the losses, and the new problems it creates.",
        "Relatives: which pattern makes this one necessary, which must come after it, which could replace it, and which is a special form of it?",
      ),
      text("\"What follows\" is the honest part. A page about a technology without losses is advertising."),
      heading("One decision pulls in others"),
      text("Give every service its own database, and two questions appear at once: how do I change data in two services, and how do I ask about both? Each answer brings the next question. This is why patterns come as a map."),
      heading("Divide"),
      text("By business ability (what the company does: rent out, repair, charge) or by the sub-areas of the domain model. Both usually lead to similar borders."),
      heading("Talk"),
      code("Five groups of questions", `
Style       ask and wait (REST, gRPC), or send a message?
Finding     where does the other service live right now?
Failure     what if it does not answer?        → circuit breaker, time limit
Reliable    how do data and message stay equal? → outbox
Outside     how do phone and browser come in?   → gateway, one per kind of client`),
      list(
        "Finding has two halves. Who asks the register of addresses: the caller itself, or a router in between? And who writes into it: the service itself at its start, or the platform? In Kubernetes, the platform does both, so your code does neither.",
        "Outbox: the service writes the message into a table in the same transaction as its data. A second program sends it. That program either asks the table again and again, or reads the log of the database. Asking is simple and a bit slower. Reading the log is fast and needs a special tool.",
      ),
      heading("Change and ask"),
      list(
        "Change over several services: a saga, a chain of small transactions with steps back. Its messages are events, built from the aggregates of the domain. Event sourcing keeps the events themselves as the data.",
        "Ask over several services: one caller collects the pieces and joins them (simple, good for small amounts), or a separate view is kept up to date by events (more work, good for searching and large lists).",
      ),
      heading("Run"),
      code("From old to new", `
several services on one machine   cheap, but they disturb each other
one virtual machine for each      well separated, slow to start
one container for each            light, quick, the usual choice today
serverless                        upload code only; the provider starts it when needed`),
      text("Whatever you choose, put a platform on top where a team can release by itself. A hundred services cannot be copied by hand."),
      heading("See"),
      text("One request now visits six services. Six habits let you follow it:"),
      list(
        "Health check: an address that says whether the service can work.",
        "Collected logs: all in one place, with search.",
        "Tracing: a number that travels with the request.",
        "Exception tracking: equal errors counted once and given to somebody.",
        "Measurements: counters and current values.",
        "Audit log: who did what.",
      ),
      heading("Test"),
      list(
        "Alone, with its neighbours replaced: a component test.",
        "The caller writes down what it expects, and the provider checks this with every build.",
        "Only a handful of tests run through everything, because they are slow and break easily.",
      ),
      heading("The same for all"),
      text("Settings from outside, health, logs, tracing, finding others: nobody should build these a second time. Put them into a common base, often called a chassis, and start each new service from it. A service mesh moves some of it out of the code altogether."),
      heading("Who are you?"),
      text("The gateway checks the login and passes on a signed token with the user and the roles. Each service checks the token itself and decides what this user may do."),
    ],
    check: {
      question: "A service saves an order and then sends \"order placed\". It crashes between the two. Which pattern closes this gap?",
      options: ["Circuit breaker", "Gateway", "Outbox", "Health check"],
      answer: 2,
      why: "Data and message are written in one transaction, and a second program sends what stands in the table, if necessary twice.",
    },
  },
  {
    slug: "fast-teams-and-the-people-in-them",
    title: "Fast teams, and the people in them",
    summary: "Architecture, teams and way of working belong together. Measure the result with four numbers, and give people time to let go.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A company divides its program into services and keeps everything else: one release day, one test department, one big meeting. Nothing becomes faster. Three things have to fit together:"),
      list(
        "Architecture: parts that can be released alone.",
        "Organisation: small teams, each responsible for a few parts from the idea to the night call.",
        "Way of working: small changes, tested and released by machine all the time.",
      ),
      text("Each one makes the others possible. Take one away, and the other two are mostly cost."),
      heading("Why small teams"),
      text("In a group of n people, there are n(n - 1)/2 pairs who may have to talk."),
      code("Pairs", `
 5 people    10 pairs
 8 people    28 pairs
20 people   190 pairs`),
      text("So one large team becomes a team of teams, with up to eight or twelve people each. A team has everybody it needs, including testing and operations, and a goal in the language of the business: \"Booking a bicycle takes less than a minute.\""),
      text("Programs tend to look like the organisation that builds them. Three departments for screen, logic and database produce three layers. If you want parts by business area, first build teams by business area."),
      text("If a team grows too large, divide it, and its services with it."),
      heading("Four numbers"),
      code("How well do we deliver?", `
how often           how often does a change reach users?
how long            from "checked in" to "running": hours or weeks?
how often it fails  what share of releases causes trouble?
how fast repaired   how long until it works again?`),
      text("The first two measure speed, the last two safety. Good teams are better at all four, because small changes are both quicker and less dangerous. Watch them together: whoever only counts releases will get many useless ones."),
      note("Measure a team against its own past and not against another team. A number that decides about a bonus soon stops being true."),
      heading("Not the older kind of services"),
      text("Companies divided software into services long before. The older style and the newer one differ in four ways."),
      code("Older service architectures and microservices", `
              older                          microservices
pipes         clever: a central bus with     simple: HTTP or a broker;
              rules and conversions          the brains are in the services
data          one model for the company,     one model and one store
              shared databases               for each service
size          a few large systems            many small programs
purpose       connect systems that exist     release parts independently`),
      text("Rules in the pipe are dangerous, because soon nobody knows where a decision is made, and every team waits for the team that owns the bus."),
      heading("People"),
      text("A plan can be right and still fail, because people do not change on the day of the announcement. Three phases follow each other:"),
      steps(
        "Letting go. Something ends: the old team, being the expert for the big database, a familiar way of working. People are annoyed or sad. Name what is lost and what stays. Do not argue it away.",
        "In between. The old rules are gone, and the new ones are not yet habits. There is confusion, and also room for ideas. Give short goals, much information and quick help.",
        "The new beginning. The first results show. People see their part in it. Celebrate, and let those who are further on help others.",
      ),
      text("Everyone passes through at their own speed. Managers often forget this, since they started months earlier."),
      note("We decide quickly by feeling and then find reasons. In a dispute over technology, write down situation, gains and losses of each choice. This turns \"I like it\" into something one can discuss."),
    ],
    check: {
      question: "A team releases once a quarter, and every release brings trouble. What would the four numbers suggest?",
      options: ["Release even less often and test longer", "Make the changes smaller and release more often", "Add more people", "Stop measuring"],
      answer: 1,
      why: "Small changes are easier to check and to undo. Rare, large ones collect risk.",
    },
  },
];
