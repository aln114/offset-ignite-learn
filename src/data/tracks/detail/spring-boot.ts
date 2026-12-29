import { code, heading, list, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const springBootDetail: Lesson[] = [
  {
    slug: "containers-scopes-and-extension-points",
    title: "Inside the container",
    summary: "Use scopes for the web, hook into a bean's life, choose between candidates, and read old XML projects.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Spring Boot does much by itself. These are the levers underneath."),
      heading("Ways to register"),
      text("`@Bean` methods, `@Component` and its relatives with scanning, or by code with `registerBean`. In old projects, XML:"),
      code("Old and new", `
<bean id="mailer" class="shop.Mailer" init-method="open" destroy-method="close">
  <constructor-arg value="smtp.example.com"/>
  <property name="retries" value="3"/>
</bean>

@Bean(initMethod = "open", destroyMethod = "close")
Mailer mailer() {
    var mailer = new Mailer("smtp.example.com");
    mailer.setRetries(3);
    return mailer;
}`),
      text("Old XML could also find partners by name or type (`autowire`), let definitions inherit from a parent, and replace methods. A `BeanFactory` creates late, an `ApplicationContext` at the start and with messages, events and resources. Mix both worlds with `@ImportResource`."),
      heading("Two candidates"),
      text("`@Primary`, `@Qualifier(\"fast\")`, the parameter's name, or `List<Rule>` and `Map<String, Rule>` for all. `ObjectProvider<T>` asks later or perhaps. `@Order` sorts the list."),
      heading("A life"),
      text("Create, set, `BeanNameAware` and others, before-initialisation, `@PostConstruct`, `afterPropertiesSet`, `initMethod`, after-initialisation (here proxies appear), use, `@PreDestroy`."),
      list(
        "A `BeanPostProcessor` sees every bean. A `BeanFactoryPostProcessor` changes definitions before any is created, for example filling in `${...}`.",
        "A `FactoryBean` is a bean whose job is to make another.",
        "Events: `publisher.publishEvent(new OrderPlaced(id))` and `@EventListener`, or `@TransactionalEventListener` after the commit.",
        "`MessageSource` for texts in several languages.",
      ),
      heading("Scopes"),
      list(
        "`singleton` once in a context: must hold no data of a user. `prototype` new for each request, and Spring does not call its end.",
        "For the web: `@RequestScope` for one request, `@SessionScope` for one visitor, `@ApplicationScope` for all.",
      ),
      code("A login for one request, a user for a session", `
@Component @SessionScope
class CurrentUser { private String name; /* get, set */ }

@Component @RequestScope
class LoginAttempt {
    private final CurrentUser user;
    LoginAttempt(CurrentUser user) { this.user = user; }
    boolean login(String name, String password) { /* check; then user.setName(name) */ return true; }
}`),
      text("Spring puts a proxy into longer-lived beans, which finds the right object at each call. A `prototype` inside a `singleton` is fetched only once. Use `ObjectProvider.getObject()`. With several servers, sessions need a shared store. Often a token is better."),
      heading("Settings"),
      text("`@Value(\"${shop.limit:10}\")` for one, `@ConfigurationProperties` with a record for many, `@Validated` checks. `@Profile(\"test\")` and `@ConditionalOnProperty` decide whether a bean exists. The expression language calculates: `@Value(\"#{prices.base * 1.2}\")`."),
    ],
    check: {
      question: "A session bean is given to a singleton. How does each visitor get their own?",
      options: ["The singleton is created again", "Spring gives it a proxy that looks up the right object at each call", "It cannot work", "By a static field"],
      answer: 1,
      why: "The proxy stays the same, and behind it the object of the present session answers.",
    },
  },
  {
    slug: "data-access-and-integration-in-detail",
    title: "Data, messages, mail and schedules",
    summary: "Work with JdbcTemplate, repositories and transactions in detail, and connect queues, mail, schedules and remote services.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Spring has one style for all of these: a template that opens, repeats, translates errors and closes."),
      heading("Plain SQL"),
      code("JdbcClient and batches", `
List<Book> books = jdbc.sql("select id, title from book where price < :max")
        .param("max", 20).query(Book.class).list();

var key = new GeneratedKeyHolder();
jdbc.sql("insert into book (title) values (?)").param(title).update(key);

template.batchUpdate("insert into tag (book_id, name) values (?, ?)", tags, 100,
        (ps, tag) -> { ps.setLong(1, id); ps.setString(2, tag); });`),
      text("Errors become a `DataAccessException` without having to be caught: duplicate key, lock, syntax. `DataSource` settings: `maximum-pool-size`, `connection-timeout`, `max-lifetime`. Two databases need two `DataSource` beans with one `@Primary`."),
      heading("Repositories"),
      list(
        "Spring Data JDBC: simple, no hidden loading, each save writes the whole aggregate. JPA: keeps track of changes, loads later, and has more surprises.",
        "Names become queries: `findByTitleContainingAndPriceLessThanOrderByTitle`. `@Query` for others, `@Modifying` for changes. `Pageable`, `Slice`, projections with a record.",
        "`@Version` guards against two people changing at once.",
      ),
      heading("Transactions"),
      list(
        "`propagation`: `REQUIRED` joins, `REQUIRES_NEW` is separate, `NESTED` uses a savepoint, `SUPPORTS`, `NOT_SUPPORTED`, `MANDATORY`, `NEVER`.",
        "`isolation`, `timeout`, `readOnly`, `rollbackFor`. Unchecked exceptions undo, checked ones do not.",
        "`TransactionTemplate` for a part of a method. Only public calls from outside go through the proxy. Threads you start are not part of it.",
      ),
      heading("Messages, mail, time"),
      code("Four small examples", `
jms.convertAndSend("orders", order);

@JmsListener(destination = "orders")
void receive(Order order) { ... }

@Scheduled(cron = "0 0 3 * * *", zone = "Asia/Kolkata")
void clean() { ... }

@Async
CompletableFuture<Report> build() { ... }`),
      text("The cron here has six fields, beginning with seconds. With several servers, each runs it, so use a shared lock or Quartz with a database. `@Async` needs `@EnableAsync` and a pool with limits. Mail: `JavaMailSender`, with `MimeMessageHelper` for attachments, and never send inside a database transaction."),
      heading("Calling others"),
      list(
        "`RestClient` today, `RestTemplate` in old code, `WebClient` for reactive or streaming.",
        "Interfaces: `@HttpExchange` in Spring, or OpenFeign from Spring Cloud. Both make a client out of an interface.",
      ),
      code("An interface becomes a client", `
@HttpExchange("/rates")
interface RateClient {
    @GetExchange("/{currency}")
    Rate rate(@PathVariable String currency);
}`),
      text("Always set time limits. Old projects had remote calls with RMI, Hessian, Burlap, HTTP invoker or SOAP, and resources by JNDI from an application server (`java:comp/env/jdbc/shop`). Replace them by HTTP or messages when you touch them."),
    ],
    check: {
      question: "Method A in a class calls its own method B with `@Transactional(propagation = REQUIRES_NEW)`. What happens?",
      options: ["A new transaction starts", "Nothing special, because the call does not pass the proxy", "An error at the start", "Both are undone"],
      answer: 1,
      why: "Move B into another bean or use `TransactionTemplate`.",
    },
  },
  {
    slug: "web-and-security-in-detail",
    title: "Web pages and security in detail",
    summary: "Handle forms, files and errors, follow the filter chain, and write rules for addresses, methods and objects.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A request passes many stations before your method runs."),
      heading("Input"),
      list(
        "`@PathVariable`, `@RequestParam(defaultValue = \"0\")`, `@RequestHeader`, `@CookieValue`, `@RequestBody`, `@ModelAttribute` for forms, `MultipartFile` for files.",
        "`@Valid` with `@NotBlank`, `@Size`, `@Email`, `@Positive`. In a form, `BindingResult` follows directly after it. In an API, a `MethodArgumentNotValidException` becomes 400. Write your own rule with an annotation and a `ConstraintValidator`.",
        "Own types: a `Converter<String, BookId>`.",
      ),
      heading("Output"),
      text("`ResponseEntity` for status and headers, records as JSON, `ProblemDetail` for errors, `StreamingResponseBody` for large files. For pages, a controller returns a name, and a template such as Thymeleaf fills it. Older projects use JSP, FreeMarker or Velocity, and Tiles for layout. After a successful form, redirect, so that reloading does not send again. `RedirectAttributes.addFlashAttribute` carries a message across."),
      text("Around it: `HandlerInterceptor` before and after controllers, `Filter` around everything, `LocaleResolver` for language."),
      heading("The chain"),
      text("Security is a row of filters before your controllers."),
      code("A complete example", `
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http
        .securityMatcher("/api/**")
        .authorizeHttpRequests(a -> a
            .requestMatchers(HttpMethod.GET, "/api/books/**").permitAll()
            .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(c -> c.disable())      // only because no cookies are used
        .build();
}`),
      list(
        "Rules are read from top to bottom, and the first that fits counts.",
        "Authentication: a manager asks providers, which use a `UserDetailsService` and a `PasswordEncoder`. The result lies in the `SecurityContext` of the thread.",
        "`401` means who are you, `403` not allowed. An entry point answers the first, an access-denied handler the second.",
        "Session: change its number at login, limit how many. \"Remember me\" through a signed or stored token. Logout deletes session and cookie.",
        "`hasRole(\"ADMIN\")` looks for `ROLE_ADMIN`, `hasAuthority` takes it as it is.",
        "Older versions let several \"voters\" decide: one yes is enough, the majority, or all. Today a single `AuthorizationManager` does.",
      ),
      heading("In methods"),
      code("Rules at the object", `
@PreAuthorize("#owner == authentication.name or hasRole('ADMIN')")
List<Doc> docsOf(String owner) { ... }

@PostAuthorize("returnObject.owner == authentication.name")
Doc load(long id) { ... }`),
      text("`@EnableMethodSecurity` switches it on. `@PostAuthorize` runs the method first, so do not use it for changes."),
      text("In tests: `@WithMockUser(roles = \"ADMIN\")`, `mvc.perform(post(\"/x\").with(csrf()))`. Test the refused cases as well."),
    ],
    check: {
      question: "`anyRequest().permitAll()` stands before `requestMatchers(\"/admin/**\").hasRole(\"ADMIN\")`. What happens?",
      options: ["The more exact rule wins", "Spring refuses to start, because nothing may follow `anyRequest`", "Admin pages are protected", "Only a warning"],
      answer: 1,
      why: "The order matters, and here Spring notices the mistake. With two overlapping patterns, it would stay silent.",
    },
  },
  {
    slug: "scopes-events-and-older-spring",
    title: "Web scopes, events and the older Spring world",
    summary: "Keep data for one request or one session, tell other beans that something happened, and read old Spring projects.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Many companies run Spring applications that are fifteen years old. This lesson lets you read them."),
      heading("Three web scopes"),
      code("One object for each request, session, or for the whole application", `
@Component @RequestScope      class LoginAttempt { String name; }
@Component @SessionScope      class Basket { List<Long> items = new ArrayList<>(); }
@Component @ApplicationScope  class LoginCounter { final AtomicLong count = new AtomicLong(); }`),
      text("Spring injects a proxy, so a single controller always reaches the right object. Session data costs memory, is lost at a restart unless it is stored elsewhere, and must be reachable from every copy of your service. Two tabs of the same user can change it at the same time. Application scope is shared by all users, so it needs thread-safe types."),
      heading("Events"),
      code("Tell others without knowing them", `
record OrderPaid(long orderId) {}

publisher.publishEvent(new OrderPaid(id));                 // ApplicationEventPublisher

@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
void sendMail(OrderPaid event) { ... }`),
      text("A normal `@EventListener` runs at once in the same thread. The transactional one waits until the data is really stored. If the program stops in between, the mail is lost, so important messages need an outbox."),
      heading("Two kinds of proxy"),
      text("If a class implements an interface, Spring can use a JDK proxy for it. Otherwise it makes a subclass with CGLIB. Spring Boot uses CGLIB by default. A subclass cannot override `final` or `private` methods, so advice has no effect there."),
      heading("XML configuration"),
      code("The same beans, written as before 2007", `
<bean id="courseService" class="app.CourseServiceImpl">
  <property name="courseDao" ref="courseDao"/>
  <property name="maxStudents" value="20"/>
</bean>
<bean id="courseDao" class="app.JdbcCourseDao" autowire="constructor"/>`),
      text("`property` calls a setter, `constructor-arg` a constructor. A property editor turned text into other types, and today converters do that. `BeanPostProcessor` may change each bean after it is made, and `BeanFactoryPostProcessor` changes the definitions before. Placeholders such as `${db.url}` come from the second. Such files can be loaded with `@ImportResource` while you move to Java step by step."),
      heading("Names you will meet"),
      list(
        "`ProxyFactoryBean`, `ProxyNameMatchMethodPointcut`: AOP before annotations.",
        "`TransactionProxyFactoryBean`: declared transactions, now `@Transactional`.",
        "`HibernateTemplate`, JDO, iBATIS (today MyBatis): ways to the database. Now mostly Spring Data.",
        "`SimpleFormController`, `MultiActionController`, wizard controllers: web controllers as classes. Now `@Controller`.",
        "JSP with the tag library JSTL, Velocity, FreeMarker, Tiles for page frames: views. Now often Thymeleaf or a separate frontend.",
        "Struts, WebWork, Tapestry, JSF: other web frameworks that Spring could be joined with.",
        "RMI, Hessian, Burlap, HTTP invoker: calling objects on other machines. Removed or no longer advised, partly because of unsafe serialization. Now REST, gRPC or messages.",
        "EJB: business objects inside an application server. Spring began as a lighter answer to it.",
        "Acegi: the security library that became Spring Security. Its chain of filters and its voters live on in new names.",
        "Quartz: jobs by calendar, still used when `@Scheduled` is not enough, for example with several copies of a service.",
      ),
      heading("Moving to today"),
      steps(
        "Write tests around what matters.",
        "Update in steps: last 4.x, then 5, then 6. Spring Boot 3 needs Java 17, and `javax.*` became `jakarta.*`.",
        "Replace XML file by file.",
        "Take out dead libraries one by one.",
      ),
    ],
    check: {
      question: "A listener sends a mail after an order. Why use `AFTER_COMMIT`?",
      options: ["It is faster", "If the transaction is undone, no mail goes out", "Mails need a transaction", "To run it twice"],
      answer: 1,
      why: "Without it, the customer could get a mail about an order that does not exist.",
    },
  },
];
