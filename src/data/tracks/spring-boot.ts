import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { springMore } from "./more/spring-boot";
import { springBootDetail } from "./detail/spring-boot";

export const springBoot: Track = {
  id: "spring-boot",
  title: "Spring Boot",
  description: "Beans, web requests and database transactions: the three ideas behind most Spring Boot services.",
  lessons: [
    {
      slug: "beans-and-injection",
      title: "Beans and dependency injection",
      summary: "Understand what a bean is, how Spring wires objects together, and why constructor injection is the safest default.",
      level: "beginner",
      minutes: 8,
      body: [
        text("In a plain Java program, each class creates the objects it needs. In a Spring program, a container creates the objects and hands them to whoever asks. An object managed this way is called a bean."),
        code("InvoiceService.java", `
@Service
class InvoiceService {
    private final InvoiceRepository invoices;
    private final Clock clock;

    InvoiceService(InvoiceRepository invoices, Clock clock) {
        this.invoices = invoices;
        this.clock = clock;
    }
}`),
        text("Spring sees `@Service`, finds the constructor, looks for a bean of each parameter type, and builds the service. With a single constructor you do not even need `@Autowired`."),
        heading("Why the constructor"),
        list(
          "Fields can be `final`, so the object is complete from the moment it exists.",
          "Missing dependencies stop the application at startup, not halfway through a request.",
          "Tests can call the constructor directly with a fixed clock and a fake repository. No container is needed.",
        ),
        heading("Beans you do not own"),
        text("You cannot add `@Service` to a class from a library. Declare it in a configuration class instead."),
        code("TimeConfig.java", `
@Configuration
class TimeConfig {
    @Bean
    Clock clock() { return Clock.systemUTC(); }
}`),
        heading("Where auto-configuration fits"),
        text("Spring Boot ships with many configuration classes that switch on only under certain conditions, such as a library being on the classpath. Most step back if you define your own bean of the same type. That is why adding a database driver and a URL is enough to get a connection pool."),
        note("Beans are singletons by default, so one instance serves every request at once. Never keep data about the current request in a bean's field."),
      ],
      check: {
        question: "A service stores the current user in a private field. What will go wrong?",
        options: ["Spring will refuse to start", "Requests running at the same time will see each other's user", "The field will be reset before each request", "Nothing, because each request gets a new service"],
        answer: 1,
        why: "A singleton bean is shared by every request, so its fields are shared too.",
      },
    },
    {
      slug: "the-life-of-a-request",
      title: "The life of a web request",
      summary: "Trace an HTTP request through filters, controller, validation and error handling in a Spring Boot service.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Knowing the order in which things happen to a request answers most debugging questions, such as why a controller was never reached."),
        steps(
          "The embedded server accepts the connection and assigns a thread.",
          "Filters run. Security checks live here, so a rejected request never reaches your code.",
          "The dispatcher servlet matches the path and method to a controller method.",
          "The JSON body is converted to a Java object and validated.",
          "Your method runs, and its return value is converted back to JSON.",
        ),
        code("BookingController.java", `
record BookingRequest(@NotBlank String guest, @Min(1) @Max(8) int seats) { }

@RestController
@RequestMapping("/bookings")
class BookingController {
    private final BookingService bookings;

    BookingController(BookingService bookings) { this.bookings = bookings; }

    @PostMapping
    ResponseEntity<Booking> create(@Valid @RequestBody BookingRequest request) {
        Booking saved = bookings.create(request);
        return ResponseEntity.created(URI.create("/bookings/" + saved.id())).body(saved);
    }
}`),
        text("If `seats` is 20, validation fails before `create` runs and Spring answers with status 400. The controller stays free of checks."),
        heading("One place for errors"),
        text("A class marked `@RestControllerAdvice` turns exceptions into responses for every controller. `ProblemDetail` gives those responses a standard shape."),
        code("ErrorHandler.java", `
@RestControllerAdvice
class ErrorHandler {
    @ExceptionHandler(BookingNotFound.class)
    ProblemDetail notFound(BookingNotFound e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }
}`),
        note("Accept and return dedicated request and response types, not database entities. Otherwise a new column can leak to callers, and callers can set fields you never meant to expose."),
      ],
      check: {
        question: "A request with no login token gets a 401 and your controller's log line never appears. Where was it stopped?",
        options: ["In JSON conversion", "In the exception handler", "In the security filter chain", "In the repository"],
        answer: 2,
        why: "Security runs as filters, which come before the dispatcher servlet chooses a controller.",
      },
    },
    {
      slug: "transactions-that-actually-roll-back",
      title: "Transactions that roll back",
      summary: "See what @Transactional really does, and the two common mistakes that make it silently do nothing.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("A transaction groups database changes so that either all of them happen or none do. In Spring you ask for one with `@Transactional`."),
        code("TransferService.java", `
@Transactional
public void transfer(long from, long to, BigDecimal amount) {
    accounts.withdraw(from, amount);
    accounts.deposit(to, amount);   // if this throws, the withdrawal is undone
}`),
        heading("It works through a wrapper"),
        text("Spring does not change your method. It places a proxy around the bean. Callers talk to the proxy, which opens a transaction, calls your method, and then commits or rolls back. Both common mistakes come from forgetting that wrapper."),
        heading("Mistake one: calling yourself"),
        code("The annotation is ignored here", `
public void runBatch(List<Transfer> batch) {
    batch.forEach(t -> transferOne(t));  // plain call on this, skips the proxy
}

@Transactional
public void transferOne(Transfer t) { }`),
        text("The call never leaves the object, so the proxy never sees it. Move `transferOne` to another bean, or put the annotation on `runBatch` if the whole batch should succeed or fail together."),
        heading("Mistake two: checked exceptions"),
        text("By default Spring rolls back for unchecked exceptions and errors, but commits when a checked exception is thrown. If a checked exception should undo the work, say so with `@Transactional(rollbackFor = PaymentException.class)`."),
        note("Do not call other services over the network inside a transaction. The database connection stays occupied while you wait, and a rollback cannot take back a request you already sent."),
      ],
      check: {
        question: "A @Transactional method throws a checked IOException. What happens by default?",
        options: ["The transaction commits", "The transaction rolls back", "The application stops", "Spring retries the method"],
        answer: 0,
        why: "Only unchecked exceptions and errors trigger a rollback unless you set rollbackFor.",
      },
    },
    {
      slug: "working-with-spring-data-jpa",
      title: "Working with Spring Data JPA",
      summary: "Learn what an entity's managed state means, how repositories build queries, and how to avoid loading too much.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("JPA maps rows to objects. Spring Data JPA goes a step further and writes the common queries for you, based on an interface."),
        code("Booking.java", `
@Entity
class Booking {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String guest;
    private LocalDate day;

    @ManyToOne(fetch = FetchType.LAZY)
    private Venue venue;

    protected Booking() { }              // JPA needs this constructor

    void moveTo(LocalDate newDay) { this.day = newDay; }
}`),
        code("BookingRepository.java", `
interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByDayOrderByGuest(LocalDate day);
}`),
        text("Spring reads the method name and builds the query. It checks the name at startup, so a misspelled property stops the application early. When names become long, write the query yourself with `@Query`."),
        heading("Changes save themselves"),
        text("Inside a transaction, an entity you load is managed: JPA keeps a copy of its original state and compares the two at commit. Any difference becomes an update."),
        code("No call to save is needed", `
@Transactional
public void postpone(long id, LocalDate newDay) {
    Booking booking = bookings.findById(id).orElseThrow();
    booking.moveTo(newDay);
}`),
        text("This also explains accidental updates. If you change a managed entity just to display it, that change is saved as well."),
        heading("Load what you need"),
        text("A lazy relationship is fetched when you first touch it. In a loop over 50 bookings, that means up to 50 extra queries for their venues. Say in advance that you need them."),
        code("One query for both", `
@Query("select b from Booking b join fetch b.venue where b.day = :day")
List<Booking> findWithVenue(LocalDate day);`),
        text("Touching a lazy relationship after the transaction has ended throws `LazyInitializationException`. The cure is to fetch the data earlier, not to make everything eager."),
        note("Never let Hibernate change a production schema with `ddl-auto=update`. Use Flyway or Liquibase, so that each change is a reviewed file that runs once."),
      ],
      check: {
        question: "In a transaction, you load an entity and change a field but never call save. What happens?",
        options: ["Nothing is stored", "The change is written when the transaction commits", "An exception is thrown", "The change is stored only in the cache"],
        answer: 1,
        why: "A managed entity is compared with its original state at commit, and any difference is written.",
      },
    },
    {
      slug: "securing-an-api",
      title: "Securing an API",
      summary: "Configure Spring Security for a token-based API, and tell apart checking who someone is from what they may do.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("Two questions are easy to mix up. Authentication asks who you are, and failing it gives status 401. Authorisation asks whether you are allowed to do this, and failing it gives 403."),
        text("Once Spring Security is on the classpath, every address is protected until you say otherwise. You describe the rules in a filter chain."),
        code("SecurityConfig.java", `
@Configuration
@EnableMethodSecurity
class SecurityConfig {
    @Bean
    SecurityFilterChain api(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(rules -> rules
                .requestMatchers("/health").permitAll()
                .requestMatchers(HttpMethod.GET, "/venues/**").permitAll()
                .requestMatchers("/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .oauth2ResourceServer(server -> server.jwt(Customizer.withDefaults()))
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .csrf(csrf -> csrf.disable())
            .build();
    }
}`),
        text("Rules are checked from top to bottom, and the first match wins. Put specific rules first and end with `anyRequest().authenticated()`, so that a forgotten address stays closed."),
        heading("About turning off CSRF"),
        text("CSRF attacks work because a browser attaches cookies by itself. An API that reads a token from the `Authorization` header is not open to that, so the protection can go. If your login relies on a cookie, keep it on."),
        heading("The check most often forgotten"),
        text("The rules above confirm that someone is logged in. They do not confirm that booking 81 belongs to them. Without that check, anyone can change the number in the address and read other people's bookings."),
        code("Ownership belongs in the query", `
Booking booking = bookings.findByIdAndOwner(id, currentUser)
    .orElseThrow(() -> new BookingNotFound(id));`),
        text("Answer 404 instead of 403 here. A 403 would reveal that the booking exists."),
        note("Store passwords only as a slow, salted hash, such as bcrypt through Spring's `PasswordEncoder`. Better still, leave passwords to an identity provider."),
      ],
      check: {
        question: "A logged-in user changes the id in the address and sees someone else's order. What is missing?",
        options: ["A stronger password rule", "CSRF protection", "A check that the order belongs to the user", "A longer token"],
        answer: 2,
        why: "The user is authenticated, but nothing verifies that this particular order is theirs.",
      },
    },
    {
      slug: "testing-at-the-right-level",
      title: "Testing at the right level",
      summary: "Choose between unit, slice and full application tests, so that your suite is quick and still finds real problems.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("A test is worth having if it fails when something is broken and stays quiet when it is not. The level you choose decides both."),
        heading("Unit tests: rules and calculations"),
        text("If a class gets everything through its constructor, you can test it without Spring. These tests run in milliseconds, so write many of them."),
        code("PriceTest.java", `
class PriceTest {
    @Test
    void groupsOfSixOrMoreGetTenPercentOff() {
        assertEquals(5400, Price.forSeats(6, 1000));
    }

    @Test
    void smallerGroupsPayFullPrice() {
        assertEquals(5000, Price.forSeats(5, 1000));
    }
}`),
        text("Test both sides of a limit. Most mistakes live at 5 and 6, not at 100."),
        heading("Slice tests: one layer"),
        text("`@WebMvcTest` starts only the web layer. It checks addresses, validation, JSON and status codes, with the service replaced by a mock."),
        code("BookingControllerTest.java", `
@WebMvcTest(BookingController.class)
class BookingControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean BookingService bookings;

    @Test
    void rejectsZeroSeats() throws Exception {
        mvc.perform(post("/bookings")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\\"guest\\": \\"Mia\\", \\"seats\\": 0}"))
            .andExpect(status().isBadRequest());
    }
}`),
        text("If the application uses Spring Security, its rules apply here too, and this test gets 403 instead of 400. Then write `post(\"/bookings\").with(jwt())`. The method comes from `spring-security-test` and gives the request a logged-in user with a token."),
        heading("Full tests: do the parts fit?"),
        text("`@SpringBootTest` starts everything. Use it for a few important journeys, with the same database you run in production. Testcontainers starts one in a container, and `@ServiceConnection` tells Spring where it is."),
        text("An in-memory database is quicker, but it accepts SQL that yours rejects, and the other way round. A test that passes on the wrong database proves little."),
        note("Mock what you own and what is slow or unpredictable. If a test needs six mocks, the class is doing too much, and the test is telling you so."),
      ],
      check: {
        question: "A query works in tests with an in-memory database but fails in production. What would have caught it?",
        options: ["More unit tests with mocks", "A test against the real database engine in a container", "A controller slice test", "Higher code coverage"],
        answer: 1,
        why: "Databases differ in SQL and behaviour. Only the same engine shows how your query will act in production.",
      },
    },
    ...springMore,
    ...springBootDetail,
  ],
  questions: [
    { id: "spring-1", question: "How does Spring Boot decide which auto-configuration to apply?", answer: ["Each auto-configuration class carries conditions: a class is present, a property is set, or a bean is missing. Boot evaluates them at startup and applies the ones that match.", "The missing-bean condition is why your own bean wins. To see what was decided, start the application with `--debug` and read the conditions report."], followUp: "How would you switch off one specific auto-configuration?" },
    { id: "spring-2", question: "What causes the N+1 query problem in JPA, and how do you fix it?", answer: ["You load a list with one query, then touch a lazy relationship on each item, which triggers one more query per item. A page of 50 orders becomes 51 queries.", "Fetch what you need up front with a join fetch or an entity graph, or select straight into a small projection. Turn on SQL logging in tests so the extra queries are visible."], followUp: "Why is making every relationship eager a poor fix?" },
    { id: "spring-3", question: "What is the difference between a filter and an interceptor?", answer: ["A filter belongs to the servlet container and sees every request before Spring MVC chooses a handler. An interceptor belongs to Spring MVC and knows which controller method is about to run.", "Use filters for concerns that apply to everything, such as security or request ids. Use interceptors when the decision depends on the handler."], followUp: "Where would you put request logging that must include rejected logins?" },
    { id: "spring-4", question: "How would you manage settings that differ between environments?", answer: ["Keep defaults in `application.yml` and override them with environment variables or profile files. Bind related settings to a `@ConfigurationProperties` record so they are typed and validated at startup.", "Secrets should never be in the repository. Inject them at runtime from a secret store."], followUp: "Which wins: an environment variable or a value in `application.yml`?" },
    { id: "spring-5", question: "Which kind of test would you write for a controller?", answer: ["A slice test with `@WebMvcTest` loads the web layer only, so it is quick and still checks routing, validation and JSON. Dependencies are replaced with mocks.", "Keep a few `@SpringBootTest` tests with a real database, for example through Testcontainers, to prove that the parts fit together."], followUp: "What can a slice test never catch?" },
    { id: "spring-6", question: "How does stateless login with JWT work, and what is its weak point?", answer: ["The server signs a token holding the user's identity and an expiry time. Each request carries it, and any instance can verify the signature without a shared session.", "The weak point is revocation. A stolen token works until it expires, so keep access tokens short-lived and use a refresh token that the server can cancel."], followUp: "Where should a browser application store the token?" },
    { id: "spring-7", question: "What do `REQUIRED` and `REQUIRES_NEW` mean for transactions?", answer: ["`REQUIRED` is the default. It joins the current transaction, or starts one if there is none. `REQUIRES_NEW` pauses the current one and runs in its own.", "Use the second when something must be saved even if the main work fails, such as an audit entry. It needs a second database connection while the first one waits, so heavy use can exhaust the pool."], followUp: "If a `REQUIRED` method fails and you catch the exception outside it, can the outer transaction still commit?" },
    { id: "spring-8", question: "What is the difference between `@Component`, `@Service`, `@Repository` and `@Controller`?", answer: ["All four mark a class as a bean to be found by scanning. The names tell readers which role it plays.", "Two of them do more. `@Repository` turns database-specific exceptions into Spring's own, and `@Controller` marks a class whose methods handle web requests."], followUp: "What does `@RestController` add to `@Controller`?" },
    { id: "spring-9", question: "What happens when two beans depend on each other?", answer: ["With constructor injection, neither can be created first, and Spring Boot stops at startup with an explanation of the loop.", "Treat it as a design hint. Usually both need a third thing, so move that into its own bean. `@Lazy` hides the problem more than it solves it."], followUp: "How could an event remove one side of the dependency?" },
    { id: "spring-10", question: "What does `@Async` do, and what can go wrong?", answer: ["It runs the method on another thread and returns to the caller at once. It needs `@EnableAsync` and, like transactions, works only when called from another bean.", "Exceptions in a method that returns nothing do not reach the caller. Unfinished work is lost if the process stops, so use a queue for anything important."], followUp: "Is the caller's transaction available inside the method?" },
    { id: "spring-11", question: "What should a health check report?", answer: ["Separate two questions. Liveness asks whether the process is stuck and needs a restart. Readiness asks whether it can take traffic now. Spring Boot Actuator offers both.", "Do not include the database in liveness. If the database goes down, restarting every instance adds a second problem to the first."], followUp: "Should readiness fail when an optional dependency is unavailable?" },
  ],
};
