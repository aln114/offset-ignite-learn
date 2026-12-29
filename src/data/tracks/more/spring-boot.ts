import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const springMore: Lesson[] = [
  {
    slug: "the-context-and-bean-scopes",
    title: "The context and bean scopes",
    summary: "Learn what a bean and the context are, how Spring picks between several beans, and how long each one lives.",
    level: "beginner",
    minutes: 9,
    body: [
      text("A framework is code that calls your code. Spring creates your objects, connects them and adds abilities such as transactions. It can do this only for the objects it knows."),
      heading("Beans and the context"),
      text("The context is the place where Spring keeps the objects it manages. Each of those objects is a bean. This arrangement, in which the framework builds and connects things, is called inversion of control."),
      code("Two ways to add a bean", `
@Service                                   // found by scanning your packages
class PriceService { }

@Configuration
class ClockConfig {
    @Bean Clock clock() { return Clock.systemUTC(); }  // for classes you did not write
}`),
      text("`@Component` is the general mark. `@Service`, `@Repository` and `@Controller` mean the same with a hint about the role. Scanning starts at the package of your main class, so a class outside it is not found."),
      heading("Depend on an interface"),
      text("If `OrderService` asks for a `Notifier`, it does not care whether an email or a text message goes out. Spring looks for a bean of that type. With two candidates, it stops with an error unless you help."),
      list(
        "`@Primary` marks the usual choice.",
        "`@Qualifier(\"sms\")` asks for one by name.",
        "Injecting `List<Notifier>` gives you all of them.",
      ),
      heading("How long a bean lives"),
      list(
        "Singleton, the default: one object per bean name in the context. It is created at start-up, so mistakes appear early.",
        "Prototype: a new object every time someone asks for one. Spring does not call its destroy method.",
        "Request: one object for each web request.",
        "Session: one object for each user session. It takes memory on the server, and several servers must share it.",
        "Application: one object for the whole web application.",
      ),
      text("Many requests use a singleton at the same time. Do not keep the data of one request in its fields. Immutable fields and other singletons are fine."),
      text("A prototype injected into a singleton is created once and stays. Inject an `ObjectProvider<Report>` and call `getObject()` whenever you need a new one."),
      heading("Start and stop"),
      text("`@PostConstruct` marks a method that runs after the dependencies are in place, and `@PreDestroy` one that runs at shutdown. `@Lazy` delays creation until first use, which also delays any error."),
      heading("Two beans that need each other"),
      text("If A needs B and B needs A in their constructors, neither can be built, and Spring Boot refuses to start. The cure is usually a third class that holds what both need."),
      note("Older projects describe beans in XML files. The ideas are the same: a `bean` element replaces the annotation."),
    ],
    check: {
      question: "Why should a singleton service not keep the current user in a field?",
      options: ["Fields are slow", "All requests share the same object", "Spring forbids fields", "It would be null after a restart"],
      answer: 1,
      why: "Two requests at the same time would overwrite each other's user.",
    },
  },
  {
    slug: "aspects-around-your-methods",
    title: "Aspects around your methods",
    summary: "Add logging, timing or checks to many methods at once, and understand the proxy that makes it possible.",
    level: "advanced",
    minutes: 7,
    body: [
      text("Some code has nothing to do with the business but appears everywhere, such as logging and security checks. An aspect keeps it in one place and applies it to many methods."),
      heading("Four words"),
      list(
        "Aspect: the extra code and the rule for where it applies.",
        "Advice: when it runs, for example before, after or around the method.",
        "Pointcut: the rule that selects methods.",
        "Join point: the event that is caught. In Spring this is always a method call.",
      ),
      code("Time every method that carries a mark", `
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Timed { }

@Aspect
@Component
class TimingAspect {
    private static final Logger log = LoggerFactory.getLogger(TimingAspect.class);

    @Around("@annotation(com.example.shop.Timed)")
    Object time(ProceedingJoinPoint call) throws Throwable {
        long start = System.nanoTime();
        try {
            return call.proceed();               // run the real method
        } finally {
            log.info("{} took {} us", call.getSignature().toShortString(),
                    (System.nanoTime() - start) / 1000);
        }
    }
}`),
      text("The project needs the Spring Boot starter for AOP, which stands for aspect-oriented programming. A pointcut such as `execution(* com.example.shop.service.*.*(..))` selects by package and name instead. A mark on the method is easier to notice for the next reader."),
      heading("Kinds of advice"),
      list(
        "`@Before` runs first and can stop the call only by throwing.",
        "`@AfterReturning` and `@AfterThrowing` run after success or failure.",
        "`@After` runs in both cases.",
        "`@Around` can do everything: change arguments, change the result or skip the call. Use the simplest one that does the job.",
      ),
      heading("The proxy"),
      text("Spring gives other beans a proxy, an object that looks like yours and runs the aspect before passing the call on. This explains the limits:"),
      list(
        "Only calls from outside the bean pass through the proxy. A method that calls another method of the same object skips it.",
        "Private and final methods cannot be caught.",
        "The object must be a bean. `new PriceService()` gives you no aspects.",
      ),
      heading("Order"),
      text("If several aspects match, `@Order(1)` runs outside `@Order(2)`. The outer one starts first and ends last. Put security outside logging if refused calls should not be logged, and the other way round if they should."),
      note("`@Transactional`, `@Cacheable` and `@PreAuthorize` are aspects that somebody already wrote. If one of them seems to be ignored, think of the proxy first."),
    ],
    check: {
      question: "Method `a()` calls `this.b()`, and `b` has an aspect. What happens?",
      options: ["The aspect runs", "The aspect does not run", "Spring throws an exception", "It runs twice"],
      answer: 1,
      why: "The inner call goes straight to the object and never passes the proxy.",
    },
  },
  {
    slug: "web-endpoints-step-by-step",
    title: "Web endpoints step by step",
    summary: "Follow an HTTP request into a controller, read its parts, answer with the right status and render simple pages.",
    level: "beginner",
    minutes: 9,
    body: [
      text("HTTP is the language between a browser and a server. The client sends a request, and the server sends a response. A web framework spares you the details, but you should recognise the parts."),
      heading("A request and a response"),
      code("What travels over the network", `
POST /orders?notify=true HTTP/1.1
Host: shop.example
Content-Type: application/json

{"product": "tea", "quantity": 2}

HTTP/1.1 201 Created
Location: /orders/42`),
      list(
        "The method says what you want: `GET` reads, `POST` creates, `PUT` replaces, `PATCH` changes a part, `DELETE` removes.",
        "The path names the thing, and the query after `?` adds options.",
        "Headers describe the message, and the body carries the data.",
        "The status tells the result: 2xx worked, 3xx look elsewhere, 4xx the client made a mistake, 5xx the server did.",
      ),
      heading("Inside Spring"),
      text("A web server such as Tomcat runs inside your application. It passes each request to one entrance, the dispatcher servlet. This looks up which controller method fits, calls it and turns the result into a response."),
      code("Reading each part", `
@RestController
@RequestMapping("/orders")
class OrderController {
    private final OrderService orders;
    OrderController(OrderService orders) { this.orders = orders; }

    @GetMapping("/{id}")
    Order one(@PathVariable long id) { return orders.find(id); }

    @GetMapping
    List<Order> search(@RequestParam(defaultValue = "NEW") String status) {
        return orders.withStatus(status);
    }

    @PostMapping
    ResponseEntity<Order> create(@Valid @RequestBody NewOrder body) {
        Order saved = orders.create(body);
        return ResponseEntity.created(URI.create("/orders/" + saved.id())).body(saved);
    }
}
record NewOrder(@NotBlank String product, @Positive int quantity) { }`),
      text("`@RestController` sends the returned object as JSON. JSON is text made of names and values: objects in curly brackets and lists in square ones. `@Valid` checks the rules on the record and answers 400 if they are broken. It needs the validation starter."),
      heading("Pages made on the server"),
      text("With `@Controller`, a method returns the name of a template instead. A template engine such as Thymeleaf fills in the values you put into the `Model`. A form sends its fields with `POST`. After saving, answer with `redirect:/orders`, so that reloading the page does not send the form again."),
      text("Browser and server can also remember a visitor. The server keeps a session and gives the browser its id in a cookie. Keep little in it, and change the id at login."),
      note("`GET` must not change anything. Browsers, crawlers and link previews call such addresses without asking anyone."),
    ],
    check: {
      question: "A client sends an order without a product name. Which status family fits?",
      options: ["2xx", "3xx", "4xx", "5xx"],
      answer: 2,
      why: "The request itself is wrong, so the client has to change it. 400 is the usual answer.",
    },
  },
  {
    slug: "calling-other-services",
    title: "Calling other services",
    summary: "Send requests from your service with RestClient, declarative interfaces or WebClient, with time limits and error handling.",
    level: "intermediate",
    minutes: 7,
    body: [
      text("One service often needs another for prices, payments or messages. The call is easy to write. The work lies in what happens when the other side is slow or says no."),
      heading("RestClient"),
      code("A client with time limits", `
@Configuration
class PaymentClientConfig {
    @Bean
    RestClient paymentClient(RestClient.Builder builder) {
        var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
        var factory = new JdkClientHttpRequestFactory(http);
        factory.setReadTimeout(Duration.ofSeconds(3));
        return builder.baseUrl("https://payments.example").requestFactory(factory).build();
    }
}`),
      code("Using it", `
Receipt receipt = paymentClient.post()
        .uri("/payments")
        .header("Idempotency-Key", orderId)
        .body(new PaymentRequest(orderId, cents))
        .retrieve()
        .onStatus(HttpStatusCode::is4xxClientError, (request, response) -> {
            throw new PaymentRejected(orderId);
        })
        .body(Receipt.class);`),
      heading("Other clients you will meet"),
      list(
        "An interface client: you write an interface with `@PostExchange(\"/payments\")`, and Spring creates the code.",
        "OpenFeign: the same idea from the Spring Cloud family, common in existing projects.",
        "`RestTemplate`: the older class. It works, but new code should use `RestClient`.",
        "`WebClient`: for reactive programs, in which no thread waits for an answer. It is worth its extra difficulty when the whole application is built that way.",
      ),
      code("The interface form", `
interface PaymentApi {
    @PostExchange("/payments")
    Receipt pay(@RequestBody PaymentRequest request);
}`),
      heading("Before you call it done"),
      steps(
        "Set a connect and a read time limit. Without them, a silent partner can hold all your threads.",
        "Decide what a 4xx and a 5xx mean for your own caller. Do not pass strange errors straight through.",
        "Retry only calls that are safe to repeat, or send a key that lets the other side recognise a repeat.",
        "Do not call another service inside a database transaction. The connection stays busy while you wait.",
        "Test against a fake server, including slow and broken answers.",
      ),
      note("Pass the trace id along, so that one request can be followed through all services. Clients made from the builder that Spring injects do this once tracing is set up."),
    ],
    check: {
      question: "Why is a read timeout necessary?",
      options: ["It compresses the answer", "A partner that never answers would hold your threads", "HTTP requires it", "It encrypts the call"],
      answer: 1,
      why: "Waiting threads add up until your own service stops answering as well.",
    },
  },
  {
    slug: "data-sources-and-repositories",
    title: "Data sources and repositories",
    summary: "Understand connection pools, run SQL with JdbcClient, let Spring Data write repositories, and set transaction rules.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("Opening a database connection takes time, so applications keep a few open and share them. The data source is the object that hands them out."),
      heading("The pool"),
      code("application.yml", `
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/shop
    username: shop
    password: \${DB_PASSWORD}
    hikari:
      maximum-pool-size: 10
      connection-timeout: 3000`),
      text("HikariCP is the pool that Spring Boot uses. When all connections are busy, the next request waits up to the limit and then fails. More connections are not always better, because the database has only so many processors. Start with ten and measure."),
      heading("Plain SQL"),
      code("JdbcClient", `
List<Order> open = jdbc.sql("""
        SELECT id, status, total FROM orders WHERE customer_id = :customer
        """)
        .param("customer", customerId)
        .query(Order.class)
        .list();`),
      text("The value travels separately from the SQL, which prevents injection. `JdbcTemplate` is the older class for the same job, with question marks for values and a `RowMapper` that turns a row into an object."),
      heading("Spring Data"),
      text("Spring Data creates the code from an interface. It can read a query from the method's name, or take one that you write."),
      code("A repository without an implementation", `
interface OrderRepository extends ListCrudRepository<Order, Long> {
    List<Order> findByStatusOrderByCreatedAtDesc(String status);

    @Query("SELECT * FROM orders WHERE total > :limit")
    List<Order> expensive(BigDecimal limit);
}`),
      text("Spring Data JDBC maps rows to simple objects and has few surprises. Spring Data JPA uses Hibernate, which tracks changes and loads related objects. It does more for you, and you have more to learn. The `@Query` above is in the JDBC form."),
      heading("Transactions"),
      text("A transaction makes several changes succeed or fail together. The four promises are known as ACID: all or nothing, rules stay true, parallel work does not mix, and finished work survives a crash."),
      list(
        "`@Transactional` begins when the method is called and commits when it returns.",
        "An unchecked exception rolls back. A checked one does not, unless you set `rollbackFor`.",
        "An exception that you catch and swallow inside the method does not roll back.",
        "Propagation decides what happens if a transaction is already running. `REQUIRED` joins it, and `REQUIRES_NEW` pauses it and opens a separate one, which needs a second connection.",
        "`readOnly = true` tells the database and Hibernate that nothing will change.",
      ),
      note("Put `@Transactional` on service methods, where one business action begins and ends. A controller is too early, and a repository is too late."),
    ],
    check: {
      question: "What does `REQUIRES_NEW` do when a transaction is already open?",
      options: ["Joins it", "Throws an error", "Pauses it and opens a separate one", "Commits it"],
      answer: 2,
      why: "The inner work commits or rolls back by itself. It also needs a second connection from the pool.",
    },
  },
];
