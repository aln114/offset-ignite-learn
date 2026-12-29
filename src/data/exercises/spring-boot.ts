import type { ExerciseSet } from "../types";

export const springBoot: ExerciseSet = {
  "containers-scopes-and-extension-points": [
    {
      task: "Print each bean's name when it is ready. Which interface, and in which method?",
      answer: "`BeanPostProcessor`, `postProcessAfterInitialization(Object bean, String name)`. Return the bean at the end.",
    },
    {
      task: "Two `PaymentClient` beans exist, `fast` and `cheap`. Give the first to `Checkout` and both to `Report`.",
      answer: "`Checkout(@Qualifier(\"fast\") PaymentClient c)` and `Report(Map<String, PaymentClient> all)`.",
    },
    {
      task: "Why is a counter field `private int visits` in a `@Service` wrong?",
      answer: "All requests share one object. Two threads can lose a count, and with several servers each has its own number. Use the database or a metric.",
    },
  ],
  "data-access-and-integration-in-detail": [
    {
      task: "The audit entry should be saved even when the order fails. How?",
      answer: "Write it in another bean with `REQUIRES_NEW`. It has its own connection, so the pool must be large enough for two per request.",
    },
    {
      task: "Name a derived method: books by a given author name, newest first, only the first five.",
      answer: "`findTop5ByAuthorOrderByPublishedDesc(String author)`.",
    },
    {
      task: "What do you test when a job runs at 3 a.m. on four servers?",
      answer: "That it takes effect only once: with a lock, and with steps that may be repeated. Also what happens if the owner of the lock dies.",
    },
  ],
  "web-and-security-in-detail": [
    {
      task: "Write a record for a new user with name (2 to 40 letters), email, and age from 18.",
      answer: "`record NewUser(@Size(min = 2, max = 40) @NotBlank String name, @Email @NotBlank String email, @Min(18) int age) {}`.",
    },
    {
      task: "Why redirect after saving a form?",
      answer: "Reloading the page would otherwise send the form a second time. After a redirect, it only loads the result page again.",
    },
    {
      task: "User A changes the address `/docs/17` to `/docs/18` and sees B's document. Which rule is missing?",
      answer: "A check of the owner: in the query (`findByIdAndOwner`), or with `@PreAuthorize`. Being logged in is not enough.",
    },
  ],
  "scopes-events-and-older-spring": [
    {
      task: "Where do you keep: a basket before login, the number of open pages of all users, the time at which this request began?",
      answer: "Session scope (or the browser), application scope, request scope.",
    },
    {
      task: "Turn the XML of this lesson into Java configuration.",
      answer: "Each `bean` becomes a method, or the classes get `@Service` and `@Repository`.",
      code: `
@Configuration
class AppConfig {
    @Bean CourseDao courseDao(DataSource ds) { return new JdbcCourseDao(ds); }
    @Bean CourseService courseService(CourseDao dao) {
        var s = new CourseServiceImpl();
        s.setCourseDao(dao);
        s.setMaxStudents(20);
        return s;
    }
}`,
    },
  ],
  "beans-and-injection": [
    {
      task: "Write a `Clock` as a bean, and inject it into a service. Why is this good for tests?",
      answer: "`@Bean Clock clock() { return Clock.systemUTC(); }`. In a test, `Clock.fixed(...)` sets the time.",
    },
    {
      task: "Your class is not found as a bean, although it has `@Service`. What is a frequent reason?",
      answer: "It lies in a package outside the one with the main class, so it is not scanned.",
    },
  ],
  "the-life-of-a-request": [
    {
      task: "Turn a `BookNotFound` exception into 404 with a clear text, in one place for all controllers.",
      answer: "A class with `@RestControllerAdvice` and `@ExceptionHandler(BookNotFound.class)` that returns a `ProblemDetail` with status 404.",
    },
    {
      task: "Where do these belong: counting the time of all requests, checking a price rule, reading the JSON?",
      answer: "A filter or interceptor, the service, and Spring's converter before the controller.",
    },
  ],
  "transactions-that-actually-roll-back": [
    {
      task: "A `@Transactional` method throws `IOException`. Are the changes kept?",
      answer: "Yes, because it is a checked exception. Use `rollbackFor = IOException.class`.",
    },
    {
      task: "How can you prove in a test that an error undoes everything?",
      answer: "Call the service so that the second step fails, then count the rows from the first step. Expect zero, and do not put `@Transactional` on the test itself.",
    },
  ],
  "working-with-spring-data-jpa": [
    {
      task: "You load 50 orders and then print each customer's name: 51 queries. What is it called, and what helps?",
      answer: "The N+1 problem. Load both together with `join fetch` or an entity graph, or select only what you need.",
    },
    {
      task: "You change a loaded object and never call `save`. Is the change stored?",
      answer: "Inside a transaction yes, because JPA compares at the end.",
    },
  ],
  "securing-an-api": [
    {
      task: "Write in words the rules for: reading for all, writing for logged-in users, deleting for admins.",
      answer: "`GET` permit all, `DELETE` needs the role ADMIN, any other request needs a login. In exactly this order, from special to general.",
    },
    {
      task: "`GET /orders/8` returns another user's order. What should the answer be, and where is the check?",
      answer: "404 or 403. In the service or the query, comparing the owner with the logged-in user.",
    },
  ],
  "testing-at-the-right-level": [
    {
      task: "Choose the kind of test: a discount rule, the JSON of an endpoint, a query you wrote, a whole order.",
      answer: "Unit test, `@WebMvcTest`, `@DataJpaTest` with a real database in a container, `@SpringBootTest`.",
    },
    {
      task: "Your suite takes 20 minutes because each test starts Spring. What do you change first?",
      answer: "Turn rule tests into plain unit tests, and let the rest share the same configuration, so that the context is reused.",
    },
  ],
  "the-context-and-bean-scopes": [
    {
      task: "A singleton has a field `List<String> cart`. What goes wrong with two users?",
      answer: "Both share the same list. Keep it in the session, in the database or in a request.",
    },
    {
      task: "Print a line at the start and the end of a bean's life.",
      answer: "Methods with `@PostConstruct` and `@PreDestroy`. The second only runs if the context is closed properly.",
    },
  ],
  "aspects-around-your-methods": [
    {
      task: "Write an aspect that measures all methods with your annotation `@Timed`.",
      answer: "`@Around(\"@annotation(Timed)\")`, note `System.nanoTime()`, `return jp.proceed()` inside `try`, and log in `finally`.",
    },
    {
      task: "The aspect does not run when a method calls another in the same class. Why?",
      answer: "The call goes to `this` and not to the proxy.",
    },
  ],
  "web-endpoints-step-by-step": [
    {
      task: "Which status for: created, nothing found, wrong input, not logged in, no content?",
      answer: "201, 404, 400, 401, 204.",
    },
    {
      task: "Test `POST /books` with `curl`, once right and once with broken JSON.",
      answer: "`curl -i -X POST localhost:8080/books -H 'Content-Type: application/json' -d '{\"title\":\"Tea\"}'`. Expect 201, and 400 for the broken one.",
    },
  ],
  "calling-other-services": [
    {
      task: "A neighbour service sometimes needs 30 seconds. Which two settings do you add first?",
      answer: "A time limit for connecting (for example 1 s) and one for reading (for example 3 s). Then decide what you answer when it fails.",
    },
    {
      task: "What do you test when your program calls another service?",
      answer: "A good answer, an error 500, a slow one, and unexpected content, all with a fake server.",
    },
  ],
  "data-sources-and-repositories": [
    {
      task: "The pool has 10 connections, and each request holds one for 100 ms. How many requests per second are possible?",
      answer: "10 / 0.1 = 100.",
    },
    {
      task: "Name the method for \"books with a price below x, sorted by title\".",
      answer: "`findByPriceLessThanOrderByTitle(BigDecimal x)`.",
    },
  ],
};
