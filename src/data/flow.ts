import { code, heading, list, note, text } from "./blocks";
import type { Block } from "./types";

export interface Stop {
  id: string;
  title: string;
  /** One line for lists and the page description. */
  summary: string;
  body: Block[];
  /** Lesson that goes deeper, as `track/slug`. */
  lesson: string;
}

export const stops: Stop[] = [
  {
    id: "browser", title: "The browser", lesson: "linux/how-a-request-crosses-the-network",
    summary: "A click becomes an HTTP request with an address, headers and a body.",
    body: [
      text("A shopper clicks \"Place order\". JavaScript on the page collects the basket and sends it to the server. What leaves the browser is plain text with a fixed form: a method, a path, some headers and a body."),
      code("The request", `
POST /orders HTTP/1.1
Host: api.shop.example
Authorization: Bearer eyJhbGciOi...
Idempotency-Key: 7f1c9a52-3b1e-4c55-9d0e-1a2b3c4d5e6f
Content-Type: application/json

{"productId": "P-17", "quantity": 2}`),
      text("The method is `POST` because the request creates something. The `Idempotency-Key` is a random value made by the page for this one order. If the network drops and the page sends the order again, the server sees the same key and does not create a second order."),
      heading("What can go wrong"),
      list("The page and the API have different addresses, and the server does not allow this. The browser then hides the answer, which is called a CORS error.", "The shopper clicks twice. Disable the button, and use the key as a safety net.", "The page trusts its own checks. Anyone can send a request without the page, so the server must check everything again."),
    ],
  },
  {
    id: "dns", title: "Finding the address", lesson: "linux/finding-a-network-fault",
    summary: "DNS turns the name api.shop.example into an IP address.",
    body: [
      text("Computers reach each other by number, not by name. Before anything else, the browser needs the IP address behind `api.shop.example`. It asks the Domain Name System, or DNS, which works like a phone book spread over many servers."),
      text("The answer is usually close by. The browser, the operating system and the internet provider all remember recent answers. Only when nobody knows does the question travel: first to a root server, then to the servers for the ending, and finally to the one that is responsible for the name."),
      code("Ask it yourself", `
nslookup api.shop.example`),
      heading("What can go wrong"),
      list("The name was changed, but old answers live on until their time runs out. That time is called the TTL. Lower it a day before you move a server.", "The name is missing in an internal network. Inside Kubernetes, for example, services have names of their own."),
      note("If a site is \"down\" for one person only, a stale DNS answer is a good first guess."),
    ],
  },
  {
    id: "connection", title: "A safe connection", lesson: "linux/how-a-request-crosses-the-network",
    summary: "TCP opens the line, and TLS makes sure that nobody else can read or change what is sent.",
    body: [
      text("Now the browser opens a connection. TCP needs one trip there and back to agree that both sides are listening. It also numbers every piece of data, so that lost pieces are sent again and everything arrives in order."),
      text("Then TLS adds the lock. The server shows a certificate that proves it really is `api.shop.example`. Both sides agree on a secret key, and from here on everything is encrypted. With TLS 1.3, this takes one more trip."),
      code("See the certificate dates", `
curl -vI https://api.shop.example 2>&1 | grep -i "expire date"`),
      text("The distance matters more than your code here. If a trip takes 40 milliseconds, two trips cost 80 before the first byte of the order is sent. That is why browsers keep connections open and use them again."),
      heading("What can go wrong"),
      list("The certificate has expired. It is one of the most common causes of a full outage, and one of the easiest to prevent with an alert.", "A firewall drops the packets silently, so the browser waits until it gives up. A refused connection fails at once, while a dropped one hangs."),
    ],
  },
  {
    id: "edge", title: "The edge: CDN and firewall", lesson: "aws/networks-and-security-groups",
    summary: "The first machine that answers is close to the shopper, serves copies of files, and turns attackers away.",
    body: [
      text("The address from DNS often belongs to a content delivery network, or CDN. It has machines in many cities. Pictures, scripts and styles are answered from there, and never reach your servers."),
      text("An order is different. It is new every time, so it cannot be answered from a copy, and the CDN passes it on. A web application firewall usually sits in the same place. It blocks known attack patterns and addresses that send far too many requests."),
      code("How your server tells the CDN what may be copied", `
Cache-Control: public, max-age=31536000, immutable   # app.3f9c2b.js, the name changes with the content
Cache-Control: no-store                              # answers that belong to one person`),
      heading("What can go wrong"),
      list("A personal page is marked as public, and one customer sees the data of another. This has happened to large companies.", "The firewall blocks a real customer. Log what it blocks, and look at it.", "The real servers can also be reached directly, so attackers simply go around the firewall."),
    ],
  },
  {
    id: "balancer", title: "The load balancer", lesson: "kubernetes/deploying-a-service",
    summary: "It spreads requests over several copies of the application and leaves out the sick ones.",
    body: [
      text("One copy of an application is not enough. It could crash, and it has to stop when you release a new version. So there are several, and a load balancer in front that picks one for each request."),
      text("It asks every copy regularly whether it can work. That question is called a health check. A copy that does not answer gets no more requests until it recovers."),
      code("A health check in Spring Boot", `
GET /actuator/health/readiness

{"status": "UP"}`),
      heading("What can go wrong"),
      list("The application keeps the shopper's basket in its own memory. The next request goes to another copy, and the basket is empty. Keep such data in a database or cache that all copies share.", "The health check also tests the database. When the database is slow, every copy looks sick at the same moment, and the whole site goes away."),
    ],
  },
  {
    id: "gateway", title: "The API gateway", lesson: "secure-coding/access-and-identity",
    summary: "One front door for all services: it checks who is calling and where the request should go.",
    body: [
      text("A shop has many services: orders, products, customers. The outside world should not need to know that. The gateway is the one public entrance. It looks at the path and forwards `/orders` to the order service."),
      text("On the way it does jobs that every service would need otherwise. It checks the login token and limits how many requests a caller may send. It also gives the request an id that all later logs will carry."),
      code("Without a valid token, the journey ends here", `
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="invalid_token"`),
      text("401 means \"I do not know who you are\". 403 means \"I know who you are, and you may not do this\"."),
      heading("What can go wrong"),
      list("The services behind the gateway trust every request because \"the gateway has checked it\". Each service should still check what this customer may do.", "Business rules slip into the gateway. Then every team has to change the same place."),
    ],
  },
  {
    id: "spring-boot", title: "Inside Spring Boot", lesson: "spring-boot/the-life-of-a-request",
    summary: "Filters, controller, validation and service: how the application takes the order in.",
    body: [
      text("The order arrives at the application. A web server inside it, usually Tomcat, gives the request to a thread. Then it passes several layers, each with one job."),
      list("Filters see every request first. Security is a filter.", "The `DispatcherServlet` finds the controller method that fits the path.", "The JSON becomes a Java object, and its rules are checked.", "The controller calls the service, where the business rules live."),
      code("OrderController.java", `
@PostMapping("/orders")
@ResponseStatus(HttpStatus.CREATED)
OrderView place(@Valid @RequestBody NewOrder order,
                @RequestHeader("Idempotency-Key") UUID key) {
    return orders.place(order, key);
}

record NewOrder(@NotBlank String productId, @Min(1) @Max(20) int quantity) {}`),
      text("If the quantity is 0, the method is never called. Spring answers with status 400, and nothing further back has to do any work."),
      heading("What can go wrong"),
      list("`@Valid` is missing. The rules are written down, but nobody checks them.", "All threads wait for something slow. New requests queue up, and even the health check no longer answers."),
    ],
  },
  {
    id: "cache", title: "A look in the cache", lesson: "microservices/caching-without-stale-surprises",
    summary: "The product is read from fast memory, so the database has less to do.",
    body: [
      text("To accept the order, the service needs the product. Thousands of requests ask for the same few products, and they rarely change. So a copy is kept in a cache such as Redis, which answers from memory in about a millisecond."),
      text("The service looks there first. If the product is there, that is a hit. If not, it is a miss: the service reads the database, puts a copy into the cache, and carries on."),
      code("ProductCatalog.java", `
@Cacheable(cacheNames = "products", key = "#id")
public Product find(String id) {
    return repository.findById(id).orElseThrow(() -> new UnknownProductException(id));
}`),
      heading("What can go wrong"),
      list("The price has changed, but the cache still has the old one. Give every entry an end date, and remove it when the product changes.", "A popular entry runs out, and a thousand requests ask the database at the same second.", "The cache is down. The site should then be slower, not broken."),
      note("Never decide about money from a cached value alone. Read the final price from the database when you save the order."),
    ],
  },
  {
    id: "stock", title: "Asking another service", lesson: "microservices/timeouts-retries-and-breakers",
    summary: "The order service asks the stock service, and protects itself in case there is no answer.",
    body: [
      text("Are there two left? Another service knows. The call looks like a method call in the code, but it goes over the network, and the network can fail in ways a method cannot. The most dangerous one is silence."),
      text("Three protections belong to every such call. A timeout says how long you are willing to wait. A retry tries again, but only when repeating does no harm. A circuit breaker stops calling for a while when most calls fail."),
      code("StockClient.java", `
@CircuitBreaker(name = "stock")
public boolean reserve(String productId, int quantity, UUID orderKey) {
    return client.post().uri("/reservations")
        .body(new Reservation(productId, quantity, orderKey))
        .retrieve()
        .body(ReservationResult.class)
        .accepted();
}`),
      heading("What can go wrong"),
      list("There is no timeout. One slow service holds all threads of its callers, and the problem spreads through the whole system.", "Three layers each retry three times. One click becomes 27 calls to a service that is already struggling."),
    ],
  },
  {
    id: "database", title: "Saving the order", lesson: "spring-boot/transactions-that-actually-roll-back",
    summary: "The order and its event are written together, or not at all.",
    body: [
      text("Opening a database connection is slow, so the application keeps a few open and lends them out. This is the connection pool. In Spring Boot it is HikariCP, with ten connections unless you change it."),
      text("The service starts a transaction and writes two rows: the order, and a note that says \"tell the others about this order\". Both are saved together. If anything fails in between, both disappear."),
      code("OrderService.java", `
@Transactional
public OrderView place(NewOrder request, UUID key) {
    Order order = orders.save(Order.of(request, key));
    outbox.save(OutboxEvent.orderPlaced(order));
    return OrderView.of(order);
}`),
      text("Why not send the message to Kafka right here? Because the database and Kafka cannot be saved in one step. If one of them failed, the shop would have an order that nobody ships, or a parcel without an order. The table for these notes is called an outbox."),
      heading("What can go wrong"),
      list("The transaction stays open during a slow network call. Ten such requests use up the pool, and everyone else waits.", "The same order arrives twice. A unique rule on the idempotency key makes the second one fail safely."),
    ],
  },
  {
    id: "response", title: "The answer", lesson: "observability/logs-metrics-and-traces",
    summary: "The result travels back through every layer, and a trace shows where the time went.",
    body: [
      text("The order is saved, so the shopper can be told. The object becomes JSON and goes back through the gateway, the load balancer and the edge to the browser."),
      code("The response", `
HTTP/1.1 201 Created
Location: /orders/5021
Content-Type: application/json
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01

{"id": 5021, "status": "PLACED"}`),
      text("The status says a lot: 201 means that something was created, and `Location` says where to find it. 4xx means that the caller should change something. 5xx means that the server has a problem."),
      text("Each service wrote down how long it worked, under the same trace id. A tracing tool puts these pieces together into one picture. When somebody says \"ordering is slow\", you look at the picture and see which stop is to blame."),
      heading("What can go wrong"),
      list("Errors are answered with status 200 and an error text inside. Monitoring then sees a healthy system.", "The error message contains a stack trace or SQL. Log it, and give the caller an id to quote instead."),
    ],
  },
  {
    id: "kafka", title: "Telling the others", lesson: "kafka/producing-without-losing-records",
    summary: "After the answer has gone out, the event is sent to Kafka, where other services can read it.",
    body: [
      text("The shopper already sees \"Thank you\". Behind the scenes, a small job reads the outbox table and sends each new note to Kafka. Then it marks the note as sent."),
      text("Kafka writes the event at the end of a log and keeps it for days. The order service does not know who reads it. That is the point: a new service can start listening tomorrow, and nobody has to change the order service."),
      code("The event", `
topic: orders      key: 5021

{"type": "OrderPlaced", "orderId": 5021, "productId": "P-17", "quantity": 2}`),
      text("The key is the order number. Events with the same key go to the same partition, so everything about one order stays in the right sequence."),
      heading("What can go wrong"),
      list("Kafka is not reachable. The notes wait in the outbox, and are sent later. No order is lost.", "The job sends the event and crashes before it marks the note. The event is sent twice, so readers must be able to cope with that."),
    ],
  },
  {
    id: "workers", title: "Work in the background", lesson: "kafka/consumer-groups-and-offsets",
    summary: "Email, warehouse and statistics each read the event at their own speed.",
    body: [
      text("Three services listen to the topic. One sends the email, one tells the warehouse, and one counts sales. Each is its own consumer group, so each gets every event."),
      code("OrderMailer.java", `
@KafkaListener(topics = "orders", groupId = "mailer")
public void on(OrderPlaced event) {
    if (!sentMails.markNew(event.orderId())) return;   // seen before
    mail.sendConfirmation(event.orderId());
}`),
      text("If the email service is down for an hour, the shopper can still order. The events wait, and the service continues at the place where it stopped. That place is called the offset."),
      heading("What can go wrong"),
      list("An event is delivered twice, and the customer gets two emails. Remember what you have already handled.", "One broken event fails again and again and blocks all events behind it. After a few attempts, move it to a separate topic and look at it later.", "The readers are slower than the writers. Watch the distance between them, which is called lag."),
    ],
  },
];

export type Outcome = "ok" | "short" | "failed" | "waiting";

export interface Hop {
  stop: string;
  /** What happens at this stop in this story. */
  text: string;
  /** Example time in milliseconds, or null when nobody is waiting for it. */
  ms: number | null;
  outcome: Outcome;
}

export interface Story { id: string; title: string; question: string; hops: Hop[]; ending: string }

const travel: Hop[] = [
  { stop: "browser", text: "The page sends POST /orders with the basket, the login token and a fresh idempotency key.", ms: 1, outcome: "ok" },
  { stop: "dns", text: "Nobody nearby knows the name yet, so the question goes out to the DNS servers.", ms: 25, outcome: "ok" },
  { stop: "connection", text: "One trip for TCP and one for TLS. The certificate is valid.", ms: 40, outcome: "ok" },
  { stop: "edge", text: "The firewall finds nothing suspicious. An order cannot be answered from a copy, so it is passed on.", ms: 3, outcome: "ok" },
  { stop: "balancer", text: "Three copies of the application are healthy. The request goes to the second one.", ms: 1, outcome: "ok" },
];
const gateway: Hop = { stop: "gateway", text: "The token is valid, and /orders belongs to the order service.", ms: 4, outcome: "ok" };
const accepted: Hop = { stop: "spring-boot", text: "The JSON becomes a Java object. Product and quantity pass the checks.", ms: 5, outcome: "ok" };
const miss: Hop = { stop: "cache", text: "P-17 is not in the cache. It is read from the database, and a copy is kept for next time.", ms: 9, outcome: "ok" };
const reserved: Hop = { stop: "stock", text: "The stock service reserves two pieces.", ms: 20, outcome: "ok" };
const saved: Hop = { stop: "database", text: "The order and its outbox note are saved in one transaction.", ms: 8, outcome: "ok" };
const created: Hop = { stop: "response", text: "201 Created. The shopper sees \"Thank you, order 5021\".", ms: 20, outcome: "ok" };
const sent: Hop = { stop: "kafka", text: "The outbox job sends OrderPlaced to the topic. The shopper no longer waits.", ms: null, outcome: "ok" };
const handled: Hop = { stop: "workers", text: "The email goes out, the warehouse prints a label, and the sales count goes up.", ms: null, outcome: "ok" };

export const stories: Story[] = [
  {
    id: "works", title: "Everything works", question: "A first visit, and nothing goes wrong.",
    hops: [...travel, gateway, accepted, miss, reserved, saved, created, sent, handled],
    ending: "Look at where the time went. Almost half of it was spent before your code even started.",
  },
  {
    id: "again", title: "The second order", question: "The same shopper orders again a minute later. What is faster now?",
    hops: [
      { ...travel[0]!, text: "The page sends a second order, with a new idempotency key." },
      { stop: "dns", text: "The browser still remembers the address.", ms: 0, outcome: "short" },
      { stop: "connection", text: "The connection is still open and is used again.", ms: 0, outcome: "short" },
      travel[3]!, travel[4]!, gateway, accepted,
      { stop: "cache", text: "P-17 is in the cache now. The database is not asked.", ms: 1, outcome: "short" },
      reserved, saved, created, sent, handled,
    ],
    ending: "The work is the same, but the preparations are gone. Reusing things is often the cheapest way to become faster.",
  },
  {
    id: "invalid", title: "A wrong quantity", question: "Somebody sends an order for 0 pieces without using the page.",
    hops: [
      ...travel, gateway,
      { stop: "spring-boot", text: "The rule says at least 1. The controller method is not called.", ms: 3, outcome: "failed" },
      { stop: "response", text: "400 Bad Request, with a sentence that says which field is wrong.", ms: 20, outcome: "failed" },
    ],
    ending: "The error was found early, so the cache, the stock service and the database had no work with it.",
  },
  {
    id: "expired", title: "An expired login", question: "The shopper left the page open overnight.",
    hops: [
      ...travel,
      { stop: "gateway", text: "The token ran out at midnight. The request is not forwarded.", ms: 2, outcome: "failed" },
      { stop: "response", text: "401 Unauthorized. The page gets a new token or asks the shopper to log in, and sends the order again.", ms: 20, outcome: "failed" },
    ],
    ending: "The order service never saw this request. If you search for it in the logs of that service, you will find nothing.",
  },
  {
    id: "stock-down", title: "The stock service is down", question: "Most calls to it have failed in the last minute.",
    hops: [
      ...travel, gateway, accepted, miss,
      { stop: "stock", text: "The circuit breaker is open. It refuses at once, without a call and without waiting.", ms: 0, outcome: "failed" },
      { stop: "response", text: "503 Service Unavailable, with a friendly message and the advice to try again in a minute.", ms: 20, outcome: "failed" },
    ],
    ending: "Without the breaker, every shopper would wait for the timeout, and the waiting threads would soon stop the whole order service.",
  },
  {
    id: "pool", title: "No free connection", question: "A slow report is using all ten database connections.",
    hops: [
      ...travel, gateway, accepted,
      { stop: "cache", text: "P-17 is in the cache, so this part works.", ms: 1, outcome: "short" },
      reserved,
      { stop: "database", text: "All connections are lent out. The request waits for two seconds, which is the limit set here, and gives up.", ms: 2000, outcome: "failed" },
      { stop: "response", text: "503 Service Unavailable. The reservation in the stock service must be released again.", ms: 20, outcome: "failed" },
    ],
    ending: "The database itself may be bored. Check the pool before you buy a bigger server, and give long reports a pool of their own.",
  },
  {
    id: "kafka-down", title: "Kafka is down", question: "The order is saved, but the event cannot be sent.",
    hops: [
      ...travel, gateway, accepted, miss, reserved, saved, created,
      { stop: "kafka", text: "The outbox job cannot reach Kafka. The note stays in the table, and the job tries again later.", ms: null, outcome: "waiting" },
      { stop: "workers", text: "No email yet. It goes out as soon as Kafka is back.", ms: null, outcome: "waiting" },
    ],
    ending: "The shopper noticed nothing. That is what the outbox is for.",
  },
];
