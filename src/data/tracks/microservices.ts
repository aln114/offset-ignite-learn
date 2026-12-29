import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { microservicesMore } from "./more/microservices";
import { microservicesDetail } from "./detail/microservices";
import { microservicesFirstDetail } from "./detail/microservices-first";

export const microservices: Track = {
  id: "microservices",
  title: "Microservices",
  description: "When to split a system, and how to keep it working when one of the pieces does not.",
  lessons: [
    ...microservicesFirstDetail,
    {
      slug: "when-to-split-a-service",
      title: "When to split a service",
      summary: "Decide whether a split is worth its cost, and choose boundaries that let teams release independently.",
      level: "advanced",
      minutes: 8,
      body: [
        text("Splitting an application turns method calls into network calls. Those are slower, can fail halfway, and cannot share a database transaction. That price is worth paying only if you get something back."),
        heading("Good reasons"),
        list(
          "Teams block each other's releases.",
          "One part needs to scale very differently from the rest.",
          "One part has stricter security or uptime requirements.",
        ),
        text("A tidier codebase is not on the list. You can have clean modules inside one deployable application, and moving a boundary there is a refactoring instead of a migration."),
        heading("Finding the boundary"),
        text("Follow the business capability, not the technical layer. A `billing` service that owns everything about invoices can change on its own. A `database-access` service has to change whenever anyone does anything."),
        text("Then check data ownership. Each service should be the only one that writes to its tables. Two services sharing a table are one application with a network in the middle."),
        code("A quick test for a proposed split", `
Can billing be released without releasing orders?         should be yes
Can orders accept a purchase while billing is down?       should be yes
Does a typical feature change both services?              should be no`),
        note("If most features need changes in both services, the boundary is in the wrong place. Merging them again is a sound decision, not a defeat."),
      ],
      check: {
        question: "Which is the strongest sign that a service boundary is wrong?",
        options: ["The services use different languages", "Most features require releasing both services together", "One service has more traffic", "Each service has its own database"],
        answer: 1,
        why: "Independent release is the main benefit of splitting. If you never get it, you pay the cost for nothing.",
      },
    },
    {
      slug: "timeouts-retries-and-breakers",
      title: "Timeouts, retries and circuit breakers",
      summary: "Stop one slow dependency from taking down the services that call it, using three patterns in the right order.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("A dependency that fails instantly is easy to live with. A dependency that hangs is dangerous: every caller waits, threads pile up, and soon the caller stops answering too."),
        heading("First, a timeout"),
        text("Every remote call needs a limit. Base it on how long the call normally takes, not on a round number. If 99 percent of calls finish in 200 milliseconds, waiting 30 seconds helps nobody."),
        heading("Second, a careful retry"),
        text("Retry only failures that are likely to pass, such as a dropped connection, and only operations that are safe to repeat. Wait longer after each attempt, and add a random amount so that all callers do not return at the same instant."),
        code("Wait before attempt n", `
long base = 100L << attempt;                              // 200, 400, 800 ms
long wait = ThreadLocalRandom.current().nextLong(base);   // random part of it`),
        text("Retries multiply. If three layers each try three times, one click can become 27 calls to a service that is already struggling. Retry in one layer only."),
        heading("Third, a circuit breaker"),
        text("A breaker watches recent calls and has three states."),
        list(
          "Closed: calls pass through while failures are counted.",
          "Open: too many calls failed, so new ones are refused immediately.",
          "Half-open: after a pause, a few trial calls are allowed. Success closes the breaker and failure opens it again.",
        ),
        code("With Resilience4j", `
@CircuitBreaker(name = "ratings", fallbackMethod = "noRatings")
public Ratings ratingsFor(String productId) { return client.fetch(productId); }

Ratings noRatings(String productId, Throwable cause) { return Ratings.unavailable(); }`),
        text("The fallback sits in the same class, returns the same type, and takes the same arguments plus the exception. The annotation works through a Spring proxy, so it does nothing when a method of the same class makes the call. On Spring Boot 4, add `resilience4j-spring-boot4` and `spring-boot-starter-aspectj`."),
        text("With the default settings, the breaker needs 100 calls before it can open. For a service with little traffic, set `minimumNumberOfCalls` and `slidingWindowSize` lower, or the breaker will hardly ever help."),
        note("A fallback should be honest. Showing \"ratings unavailable\" is fine. Reporting a payment as successful because the payment service is down is not."),
      ],
      check: {
        question: "What does an open circuit breaker do with a new call?",
        options: ["Queues it until the service recovers", "Retries it with a delay", "Refuses it immediately", "Sends it to another region"],
        answer: 2,
        why: "Failing fast protects the caller's threads and gives the struggling service room to recover.",
      },
    },
    {
      slug: "changing-data-across-services",
      title: "Changing data across services",
      summary: "Use sagas and the outbox pattern when one business action must update several services without a shared transaction.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Placing an order may involve three services: orders, stock and payments. Each has its own database, so no single transaction covers all three. You need another way to end up in a sensible state."),
        heading("Sagas"),
        text("A saga is a series of local transactions. If a step fails, earlier steps are undone by new transactions that compensate for them."),
        steps(
          "Orders saves the order as pending.",
          "Stock reserves the items.",
          "Payments declines the card.",
          "Stock releases the reservation, and orders marks the order as cancelled.",
        ),
        text("Compensation is not a rollback. Other people could see the pending order in the meantime, so give in-between states real names such as `PENDING` and design screens that show them."),
        heading("The lost message problem"),
        code("Two systems, no shared transaction", `
orders.save(order);            // succeeds
events.publish(orderPlaced);   // the process crashes here: nobody is told`),
        text("Swapping the two lines only changes the failure: now an event can describe an order that was never saved."),
        heading("The outbox"),
        text("Write the event to an `outbox` table in the same transaction as the order. A separate process reads the table and publishes. If it crashes, it carries on from where it stopped, so an event may be sent twice but is never lost."),
        note("Because duplicates are possible, consumers must cope with them. Store the id of each handled event, and skip any id you have already seen."),
      ],
      check: {
        question: "What does the outbox pattern guarantee?",
        options: ["Each event is delivered exactly once", "A saved change always has its event published eventually", "All services update at the same moment", "Consumers never fail"],
        answer: 1,
        why: "The event is stored with the change, so it cannot be lost. It can still be published more than once.",
      },
    },
    {
      slug: "changing-an-api-safely",
      title: "Changing an API safely",
      summary: "Evolve an API without breaking the services that call it, using additive changes and a gradual removal.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("Services are released at different times. When yours changes, its callers are still running yesterday's code. For a while, old callers and the new API must get along."),
        heading("Usually safe"),
        list(
          "Adding an optional field to a request.",
          "Adding a field to a response, if callers ignore fields they do not know.",
          "Adding a new address.",
        ),
        heading("Usually breaking"),
        list(
          "Removing or renaming a field.",
          "Changing a type, such as a number that becomes text.",
          "Making an optional field required.",
          "Changing the meaning while the name stays the same. This is the worst kind, because nothing reports an error.",
        ),
        heading("Renaming a field in three releases"),
        text("Suppose `name` has to become `fullName`."),
        steps(
          "Return both fields. Accept either in requests.",
          "Move the callers over, one at a time. Measure who still uses the old field.",
          "Remove `name` once nobody has used it for an agreed period.",
        ),
        text("The same pattern works for database columns: add, copy, switch, remove. It takes longer than a single change, but every step can be undone."),
        code("The response in the meantime", `
{
  "id": 81,
  "name": "Mia Chen",
  "fullName": "Mia Chen"
}`),
        heading("When you need a new version"),
        text("If the whole shape changes, offer `/v2` beside `/v1`. Announce an end date for the old one, and keep it running until then. Each version is something to maintain, so save this for changes that cannot be made step by step."),
        note("Contract tests catch problems early. Each caller records what it relies on, and your build checks every change against those records."),
      ],
      check: {
        question: "Which change is most likely to cause silent damage?",
        options: ["Adding an optional field", "Removing a field", "Changing `price` from including tax to excluding it", "Adding a new address"],
        answer: 2,
        why: "Every caller keeps working and shows wrong amounts. A removed field at least fails loudly.",
      },
    },
    {
      slug: "caching-without-stale-surprises",
      title: "Caching without stale surprises",
      summary: "Use a shared cache to take load off your services, and plan for old data, sudden expiry and cache failure.",
      level: "advanced",
      minutes: 9,
      body: [
        text("A cache trades freshness for speed. Before adding one, ask how old this data may be. If the honest answer is \"it may not be old at all\", do not cache it."),
        heading("Cache-aside"),
        text("The most common pattern is simple. Look in the cache. If the value is missing, load it from the database and store it for next time."),
        code("In a Spring service", `
@Cacheable("products")
public Product product(String id) { return repository.load(id); }

@CacheEvict(value = "products", key = "#product.id")
public void update(Product product) { repository.save(product); }`),
        text("These annotations do nothing until you add `@EnableCaching` to a configuration class."),
        text("On an update, remove the cached value and do not replace it. If two updates happen at once, writing values can leave the older one in the cache. Removing it means the next read loads the current one."),
        text("Always set a time to live as well. If an eviction is ever missed, the mistake then repairs itself."),
        heading("Three things that go wrong"),
        list(
          "Stampede: a popular value expires and a thousand requests load it at once. Let one request load it while the others wait, for example with `@Cacheable(sync = true)` within each instance.",
          "Expiring together: values stored at the same moment expire at the same moment. Add a small random amount to each lifetime.",
          "Repeated misses: requests for ids that do not exist always reach the database. Cache the \"not found\" answer for a short time.",
        ),
        heading("Local or shared"),
        text("A cache inside each instance is fastest, but instances can disagree. A shared one, such as Redis, gives every instance the same answer at the cost of a network call."),
        note("Test what happens when the cache is down. If the database cannot carry the full load without it, the cache is no longer an optimisation. It is a part of the system that has to stay up."),
      ],
      check: {
        question: "Why remove a cached value on update instead of overwriting it?",
        options: ["Removing uses less memory", "Two updates at once could leave the older value in the cache", "Caches do not allow overwriting", "It makes reads faster"],
        answer: 1,
        why: "Writes to the cache can arrive in a different order from writes to the database. After a removal, the next read fetches the current value.",
      },
    },
    {
      slug: "choosing-an-api-style-and-framework",
      title: "Choosing an API style and framework",
      summary: "Compare REST, gRPC, GraphQL and events, and pick an API or microservice framework for reasons that will last.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("Two choices shape every new service: how others talk to it, and what it is built with. The first is harder to change later, so begin there."),
        heading("Four API styles"),
        list(
          "REST over HTTP: easy to understand, works everywhere, and can be cached. A good default for public and simple internal APIs.",
          "gRPC: a strict contract, compact messages and streaming. Good for many calls between your own services. Browsers need a proxy.",
          "GraphQL: the client chooses the fields. Good for several apps with different needs. It makes caching, limits and permissions harder.",
          "Events: the sender does not wait and does not know who listens. Good for telling others that something happened, poor for asking a question.",
        ),
        text("Most systems use more than one. A shop might offer REST to its app, use gRPC between two busy services, and publish events when an order is placed."),
        heading("Describe the contract"),
        code("openapi.yaml", `
openapi: 3.1.0
info: { title: Orders, version: "1.0" }
paths:
  /orders/{id}:
    get:
      summary: Read one order
      parameters:
        - { name: id, in: path, required: true, schema: { type: string } }
      responses:
        "200":
          description: The order
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Order" }
        "404": { description: No order with this id }
components:
  schemas:
    Order:
      type: object
      required: [id, status]
      properties:
        id: { type: string }
        status: { type: string, enum: [OPEN, PAID, SHIPPED] }`),
        text("From this file you can create documentation, client code and tests. Agree on it before both sides start to build."),
        heading("Frameworks on the JVM"),
        list(
          "Spring Boot: the largest ecosystem and the easiest to hire for. It covers almost everything.",
          "Quarkus and Micronaut: do more work at build time, so they start quickly and use less memory. Attractive for functions and very small instances.",
          "Spring Boot can also be compiled to a native program with GraalVM, which starts in a fraction of a second. Builds then take longer, and some libraries need extra configuration.",
        ),
        text("Ask what the team knows, whether the libraries you need are supported, and who will maintain the service in three years. Speed in a benchmark is rarely what decides, because most services spend their time waiting for a database."),
        note("Whatever you choose, use the same one for most services. Shared knowledge, shared monitoring and shared fixes are worth more than the perfect tool for each case."),
      ],
      check: {
        question: "Several departments need to know when an order is placed, and more will follow. Which style fits best?",
        options: ["A REST call to each department", "An event", "GraphQL", "A shared database table"],
        answer: 1,
        why: "The order service announces it once. New readers can join later without any change to the sender.",
      },
    },
    ...microservicesMore,
    ...microservicesDetail,
  ],
  questions: [
    { id: "micro-1", question: "How do services find each other when instances come and go?", answer: ["Through service discovery. Instances register themselves or are registered by the platform, and callers look up a name instead of a fixed address.", "On Kubernetes or ECS the platform usually provides this through DNS. A separate registry such as Eureka makes sense mainly when no platform does the job."], followUp: "What happens to callers in the seconds after an instance dies?" },
    { id: "micro-2", question: "What belongs in an API gateway, and what does not?", answer: ["Shared entry concerns belong there: TLS, authentication, rate limits, routing and request ids.", "Business rules do not. Once the gateway knows about discounts or order states, every team has to change it, and it becomes the bottleneck that splitting was meant to remove."], followUp: "How do you stop the gateway from becoming a single point of failure?" },
    { id: "micro-3", question: "What makes an operation idempotent, and why does it matter?", answer: ["Running it twice leaves the same result as running it once. It matters because networks lose replies: a caller that times out cannot know whether the work was done, so it must be safe to ask again.", "For creation, have the caller send an idempotency key. Store the key with the result and return the stored result when the key is seen again."], followUp: "How long should you keep idempotency keys?" },
    { id: "micro-4", question: "How would you investigate a request that is slow across six services?", answer: ["Start with a distributed trace. A trace id passed between services ties their timings together, so you can see which hop used the time.", "Then use that service's metrics to learn whether it is a pattern, and its logs, filtered by the trace id, to learn why. OpenTelemetry is the common way to produce all three."], followUp: "Why do most systems record only a sample of traces?" },
    { id: "micro-5", question: "When would you choose events over a direct call?", answer: ["Choose a direct call when the user is waiting for the answer. Choose an event when you are announcing something that happened and do not need a reply.", "Events let new consumers join without changing the producer, and let the producer keep working while a consumer is down. The price is delay and a flow that is harder to follow."], followUp: "How do you change an event's format without breaking consumers?" },
    { id: "micro-6", question: "What does the CAP theorem actually ask you to decide?", answer: ["When a network split separates copies of your data, you can keep answering with data that may be out of date, or refuse some requests to stay consistent. You cannot do both.", "Without a split there is no such choice, though you still trade speed against consistency. The decision is best made per operation: a product page can be stale, a bank balance check should not be."], followUp: "Which choice would you make for a shopping basket?" },
    { id: "micro-7", question: "Orchestration or choreography: how do you coordinate a saga?", answer: ["With orchestration, one service tells the others what to do and keeps track of the state. With choreography, each service reacts to events and nobody is in charge.", "Choreography is light for two or three steps. Beyond that the flow becomes hard to see, and an orchestrator makes it easier to understand, monitor and repair."], followUp: "How do you find out where a stuck order is in each approach?" },
    { id: "micro-8", question: "How would you move a large application to services step by step?", answer: ["Put a routing layer in front of it, then move one capability at a time to a new service and send its traffic there. The old code shrinks until it can be switched off. This is known as the strangler pattern.", "Begin with something that has clear edges and matters enough to teach you something. Moving the data is harder than moving the code, so plan it first."], followUp: "How do you keep data in step while both versions are running?" },
    { id: "micro-9", question: "What is the bulkhead pattern?", answer: ["It gives each dependency its own limited share of threads or connections, like the sealed sections of a ship. If one dependency hangs, only its share is used up.", "Without it, a slow recommendations service can occupy every thread and stop checkout, which does not even need it."], followUp: "How would you decide on the size of each share?" },
    { id: "micro-10", question: "REST or gRPC between services?", answer: ["REST with JSON is easy to read, easy to debug and works everywhere, including browsers. gRPC uses a strict contract and a compact binary format, supports streaming, and generates clients for you.", "gRPC suits busy internal calls. REST suits public APIs. The number of network calls usually matters more than the format of each."], followUp: "What does a load balancer need to support for gRPC?" },
    { id: "micro-11", question: "How should services prove their identity to each other?", answer: ["Being on the same network is not proof. Use mutual TLS, where both sides show a certificate, or short-lived tokens issued to each service.", "Pass on who the end user is as well, so that the last service in the chain can still check permissions."], followUp: "What does a service mesh do for you here, and what does it cost?" },
    { id: "micro-12", question: "Which status codes should a REST API use, and for what?", answer: ["200 for a result, 201 for something created, 204 for success without content. 400 for invalid input, 401 when the login is missing, 403 when it is not enough, 404 for not found, 409 for a conflict, 429 for too many requests. 5xx means that the fault is on your side.", "Clients decide by these codes whether to retry, so an error hidden behind a 200 causes real problems."], followUp: "Which of these may a client safely retry?" },
    { id: "micro-13", question: "How would you design paging for a large list?", answer: ["Use a cursor: return a value that marks the last item, and let the client send it back. The database continues from there with an index, and new items do not shift the pages.", "Page numbers are easier for people and fine for small lists. On large ones, high page numbers are slow, and items can appear twice or be skipped."], followUp: "What should the cursor contain, and should clients be able to read it?" },
  ],
};
