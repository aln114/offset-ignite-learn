import type { ExerciseSet } from "../types";

export const microservices: ExerciseSet = {
  "sagas-in-detail": [
    {
      task: "Order the steps of a trip and mark their kinds: send tickets, reserve flight, charge card, reserve hotel.",
      answer: "Reserve flight and hotel (can be undone), charge the card (turning point), send tickets (repeatable).",
    },
    {
      task: "Two sagas change the same booking at once: a cancellation and a new date. How do you prevent a mess?",
      answer: "Set the state to `CANCEL_PENDING` or `CHANGE_PENDING` at the start. The second saga sees it and refuses with a clear message or tries again later.",
    },
    {
      task: "The same \"charge card\" command arrives twice. What must the payment service do?",
      answer: "Look up the message id or booking id. If it was handled, send the stored answer again without charging.",
    },
  ],
  "business-logic-with-aggregates": [
    {
      task: "A `Playlist` has a limit of 100 songs. Which object checks it, and why?",
      answer: "The playlist as the root. If others could add to its list directly, nobody could guarantee the limit.",
    },
    {
      task: "Should `Customer` hold a list of all their `Order` objects?",
      answer: "Better not. The list grows without end, and each new order would lock the customer. Let the order hold the customer's id, and ask the repository for orders.",
    },
  ],
  "event-sourcing-and-cqrs": [
    {
      task: "An account has the events +100, -30, +50. A snapshot was made after the second. What is stored in it, and what is read when loading?",
      answer: "The snapshot holds 70 and \"event 2\". Loading reads it and only the third event, and gives 120.",
    },
    {
      task: "A page shows the ten customers with the highest turnover, from order and customer data in two services. Composition or a view?",
      answer: "A view. Composition would have to load all orders to find the highest. The view adds up on each event and only needs a sorted read.",
    },
  ],
  "outer-apis-and-production-readiness": [
    {
      task: "A phone page needs data from four services, 200 ms each. What does the gateway improve?",
      answer: "The phone makes one call over the slow line, and the gateway makes four at the same time inside the data centre. The page takes about 200 ms plus one trip, not four trips.",
    },
    {
      task: "One of the four services is down. What should the gateway return?",
      answer: "The page with that part missing or taken from a cache, if it is not essential. If it is essential, a clear error, quickly, thanks to a time limit and a circuit breaker.",
    },
    {
      task: "List what you would put into a template for new services.",
      answer: "Build and pipeline, health address, structured logs with a trace id, metrics, settings from outside, token check, time limits for calls, and one example test of each kind.",
    },
  ],
  "contracts-teams-and-ownership": [
    {
      task: "Write the two requests for \"change the address, but only if nobody else did\".",
      answer: "First `GET /customers/5`, which answers with `ETag: \"a3\"`. Then `PUT /customers/5` with `If-Match: \"a3\"`. The answer 412 means: read again.",
    },
    {
      task: "Your service needs a small change in another team's service, and they have no time for three weeks. What are your options?",
      answer: "Offer the change yourself as a pull request, work around it for now with a note to remove it, or ask whether the border between the services is right if this happens often.",
    },
  ],
  "three-ways-to-grow": [
    {
      task: "Which edge? (a) On sunny days, ten times more visitors look at the same pages. (b) Two teams keep breaking each other's code. (c) 900 million rides no longer fit on one server.",
      answer: "(a) copies, (b) tasks, (c) data.",
    },
    {
      task: "A company divides customers by the first letter of their name into three parts. What will go wrong?",
      answer: "Letters are not equally common, so one part gets much more. A calculated value of the customer number spreads evenly.",
    },
    {
      task: "The ten copies of the booking service keep each visitor's basket in memory. What happens, and what is the repair?",
      answer: "The next request may reach another copy, where the basket is empty. Keep it in a shared store or in the browser, so that every copy is equal.",
    },
  ],
  "a-map-of-the-patterns": [
    {
      task: "Describe \"cache\" in the form of a pattern: situation, forces, solution, gains, losses, new problem.",
      answer: "Situation: the same data is read far more often than changed. Forces: speed against freshness. Solution: keep a copy nearby. Gains: quicker, less load. Losses: memory, and old values. New problem: when is the copy thrown away?",
    },
    {
      task: "What must follow after deciding on \"its own database for each service\"? Name two needs and one pattern for each.",
      answer: "Changing data together: saga. Asking about data together: collecting by a caller, or a separate view.",
    },
    {
      task: "A page shows a booking with the customer's name and the bicycle type. Collect the pieces, or build a view? And for \"all bookings in June by customers from Bonn, sorted by price\"?",
      answer: "The first: collect, since it is three small calls. The second: a view, because otherwise you would fetch thousands of bookings and customers to sort them in memory.",
    },
  ],
  "fast-teams-and-the-people-in-them": [
    {
      task: "How many pairs are there in one team of 24, and how many inside four teams of 6?",
      answer: "24 × 23 / 2 = 276. Four teams have 4 × 15 = 60, plus a few contacts between the teams.",
    },
    {
      task: "The person who looked after the company-wide data model for 15 years is against the change. Which phase is it, and what do you do?",
      answer: "Letting go. Talk about what is lost, and value it. Their knowledge is needed: which team should own which word and rule? Offer that task honestly, and not as a consolation.",
    },
    {
      task: "Two teams share one service, and each release needs both to agree. Which principle is broken, and what are two ways out?",
      answer: "One service should have one owner. Divide it along the two interests, or give it to one team and let the other send requests or changes for review.",
    },
  ],
  "signs-of-an-overgrown-monolith": [
    {
      task: "A start-up with three developers plans twelve services \"to be ready for growth\". What do you advise?",
      answer: "One program with clear modules. The first years are about finding out what customers want, so everything will move several times. Moving a border inside one program is easy, and between services it is hard.",
    },
    {
      task: "Sort into \"one program can solve it\" and \"dividing helps\": slow tests; a module that needs a special graphics card; no clear borders; one team wants to release daily, another monthly.",
      answer: "One program: slow tests, borders. Dividing: special hardware, different release rhythms.",
    },
    {
      task: "Draw the circle of slow releases for your own project. Where could you cut it most cheaply?",
      answer: "Often at the tests: a fast, reliable set makes small releases possible, and small releases make faults easy to find.",
    },
  ],
  "when-to-split-a-service": [
    {
      task: "Three developers build an unproven idea and plan twelve services. What do you advise?",
      answer: "Begin with one well-divided program. Split when a real reason appears, such as separate teams or very different load.",
    },
    {
      task: "Two services must always be released together. What does this tell you?",
      answer: "The border is wrong. Join them or move the shared part to one side.",
    },
  ],
  "timeouts-retries-and-breakers": [
    {
      task: "A call may last 2 seconds and is tried 3 times with pauses of 1 and 2 seconds. How long does the user wait at worst?",
      answer: "3 x 2 + 1 + 2 = 9 seconds.",
    },
    {
      task: "Which calls may you repeat without more work: read a price, charge a card, set an address?",
      answer: "Reading and setting. Charging only with a number that the receiver recognises.",
    },
  ],
  "changing-data-across-services": [
    {
      task: "The program saves the order and then crashes before sending the message. How does an outbox help?",
      answer: "The message is saved in the same transaction and sent later by a separate step, perhaps twice, but never lost.",
    },
    {
      task: "Write the opposite steps for: reserve stock, charge card, create delivery.",
      answer: "Release stock, refund, cancel delivery. They run in reverse order.",
    },
  ],
  "changing-an-api-safely": [
    {
      task: "Safe or breaking: new optional field in the answer, renamed field, new required parameter, removed value of a list?",
      answer: "Safe, if clients ignore unknown fields; breaking; breaking; breaking for those who send it.",
    },
    {
      task: "Plan the renaming of `name` to `fullName` over three releases.",
      answer: "1. Return both and accept both. 2. Move all clients, and watch who still uses the old one. 3. Remove `name`.",
    },
  ],
  "caching-without-stale-surprises": [
    {
      task: "A price is cached for 10 minutes. A customer sees an old price after a change. Name two solutions.",
      answer: "Delete the entry on each change, or a shorter time. The final price must be read fresh when ordering anyway.",
    },
    {
      task: "5,000 requests come in the second when a popular entry ends. What helps?",
      answer: "Only one loads it while others wait or receive the old one. Mix a little chance into the times.",
    },
  ],
  "choosing-an-api-style-and-framework": [
    {
      task: "Choose: public API for unknown partners; quick calls between your own services; a phone page with changing needs.",
      answer: "REST, gRPC, GraphQL.",
    },
    {
      task: "Write an address and method for: cancel order 7.",
      answer: "`POST /orders/7/cancellation`, or `PATCH /orders/7` with the new status. `GET /cancelOrder?id=7` is wrong, because reading must not change anything.",
    },
  ],
  "coupling-and-boundaries": [
    {
      task: "Service A reads B's tables directly. Which coupling is this, and what is better?",
      answer: "Coupling through the content: the worst. B offers an interface or events.",
    },
    {
      task: "\"Product\" means price and picture for the shop, and weight and size for the warehouse. One service or two?",
      answer: "Two views in two contexts, joined only by the product number.",
    },
  ],
  "splitting-a-monolith": [
    {
      task: "Which part would you take out first: the core calculation used everywhere, or sending emails?",
      answer: "Emails. Few connections and little risk, and you learn the way.",
    },
    {
      task: "Describe the strangler pattern in three steps for the address `/invoices`.",
      answer: "Put a proxy in front, build the new service, and lead `/invoices` to it. If it fails, lead back.",
    },
  ],
  "styles-of-communication": [
    {
      task: "Order service: \"check credit\" and \"tell the warehouse\". Which waits for an answer and which does not?",
      answer: "The first waits, because the decision needs it. The second can be an event.",
    },
    {
      task: "An event says only `orderId: 7`. What is the drawback, and what is the drawback of putting everything in?",
      answer: "All receivers must ask back. With everything inside, it is large, and everyone depends on its form.",
    },
  ],
  "testing-many-services": [
    {
      task: "300 end-to-end tests fail at random twice a day. What do you do?",
      answer: "Keep a handful of the most important journeys, move the rest down to service and contract tests, and repair or remove the unreliable ones.",
    },
    {
      task: "What stands in a contract between the shop (consumer) and the price service?",
      answer: "Example request, expected status and the fields that the shop really uses, with their types.",
    },
  ],
  "security-between-services": [
    {
      task: "The shop calls the invoice service for the user Asha. Which two identities should be checked?",
      answer: "That the caller really is the shop, and that Asha may see this invoice.",
    },
    {
      task: "A password stands in a Git repository. What do you do, in order?",
      answer: "Change the password, check who used it, move it to a secret store, then clean up history.",
    },
  ],
  "scaling-and-staying-up": [
    {
      task: "Name the direction of scaling: larger machine; copies; by customer; by function.",
      answer: "Vertical, horizontal duplication, data partitioning, functional decomposition.",
    },
    {
      task: "The recommendation service is down. What does the product page show?",
      answer: "Everything else, and in this place a fixed list or nothing. Never an error page.",
    },
  ],
  "screens-teams-and-architecture": [
    {
      task: "One team builds screens, one services, one the database. Each small wish needs all three. What would you change?",
      answer: "Teams for a part of the business, with all skills in each.",
    },
    {
      task: "Write three questions for an architecture review.",
      answer: "What breaks if this part fails? Who can change it alone? How do we notice that it works?",
    },
  ],
};
