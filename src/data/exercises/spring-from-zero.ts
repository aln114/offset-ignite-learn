import type { ExerciseSet } from "../types";

export const springFromZero: ExerciseSet = {
  "spring-why-a-framework": [
    {
      task: "Sort these tasks of a ticket shop into its real subject and plumbing: price for children, writing a log, checking that a seat is free, undoing a half-stored sale.",
      answer: "The price for children and the free seat are the real subject, because they exist only in a ticket shop. Writing a log and undoing half-stored work are plumbing, because nearly every program needs them.",
    },
    {
      task: "A colleague wants Spring for a script that deletes old files once a week. What do you ask?",
      answer: "Ask which part of Spring the script would use. It has no web requests, no database and only a handful of objects. A plain Java program or a shell script is shorter and starts faster.",
    },
    {
      task: "You open a project and see `import javax.persistence.Entity`. What does that tell you?",
      answer: "The project was written before Spring 6, because newer versions use package names that begin with `jakarta`. Expect other old names too, and check the version in `pom.xml` before you copy new examples into it.",
    },
  ],
  "first-spring-project-by-hand": [
    {
      task: "Add a bean of type `String` with the text `Fresh bread` and print it.",
      answer: "Write a third method in the configuration class. Then ask by type.",
      code: `
@Bean
String greeting() {
  return "Fresh bread";
}
// in main:
System.out.println(context.getBean(String.class));`,
    },
    {
      task: "A bean method is `@Bean(\"big\") Oven oldOven()`. Which name do you use in `getBean`?",
      answer: "Use `big`. A name inside the annotation replaces the method name, so `oldOven` leads to an error that no such bean exists.",
    },
    {
      task: "Your `main` method runs `new Oven(\"test\")` and later asks the context for an oven. The configuration is empty. What happens?",
      answer: "Spring throws `NoSuchBeanDefinitionException`. The oven that you created with `new` lives outside the context, and Spring cannot know it.",
    },
  ],
  "letting-spring-find-your-classes": [
    {
      task: "The configuration is in `com.example.config`, the oven in `com.example.kitchen`. A plain `@ComponentScan` does not find the oven. Why, and what are two repairs?",
      answer: "The scan covers only `com.example.config` and the packages below it. Either move the configuration up to `com.example`, or name the other place with `basePackageClasses = Oven.class`.",
    },
    {
      task: "A colleague writes the daily report to disk in a `@PreDestroy` method. What can go wrong?",
      answer: "The method does not run when the process is killed, when the power fails or when the context is never closed. The report is then lost. It should be written by a planned job or after each order.",
    },
    {
      task: "Print the oven temperature in the constructor of the example. Which value appears, and why?",
      answer: "It prints 0. The field is set only in `heat()`, and Spring calls this method after the constructor has finished.",
    },
  ],
  "wiring-beans-together": [
    {
      task: "Turn `FieldBaker` into a class with constructor injection.",
      answer: "Remove `@Autowired`, make the field final and add a constructor.",
      code: `
@Component
class FieldBaker {
  private final Oven oven;
  FieldBaker(Oven oven) { this.oven = oven; }
}`,
    },
    {
      task: "`OrderDesk` needs `Invoices`, and `Invoices` needs `OrderDesk` only to look up a customer address. How do you break the circle?",
      answer: "Create a third class, for example `Addresses`, that only looks up addresses. `OrderDesk` and `Invoices` both receive it. `Invoices` then no longer needs `OrderDesk`.",
    },
    {
      task: "Spring reports \"expected at least 1 bean\" for `PriceList`. The class exists and compiles. Name two likely causes.",
      answer: "The class has no mark such as `@Component` and no `@Bean` method. Or it is marked, but its package is not covered by the scan. A third cause is that `PriceList` is an interface and the class that implements it is not a bean.",
    },
  ],
  "several-beans-of-one-type": [
    {
      task: "Customers can choose \"mail\" or \"sms\" in their profile. Write a method that picks the right notifier at run time.",
      answer: "Inject a map and use bean names as keys. The beans here are named `mail` and `sms` with `@Component(\"mail\")` and `@Component(\"sms\")`.",
      code: `
void tell(String wish, String customer, String text) {
  Notifier n = notifiers.get(wish);
  if (n == null) {
    throw new IllegalArgumentException("Unknown way: " + wish);
  }
  n.tell(customer, text);
}`,
    },
    {
      task: "After a colleague cleaned up some names, customers get mail instead of text messages. There is no error. What do you look for?",
      answer: "Look for a constructor or bean method where only the parameter name chose the bean. The new name matches another bean. Add a `@Qualifier`, so that the next clean-up has no effect.",
    },
    {
      task: "When is `@Primary` better than a qualifier at every place?",
      answer: "When nearly all places want the same bean and only a few want another. The favourite covers the normal case, and the few exceptions carry a qualifier.",
    },
  ],
  "designing-with-interfaces": [
    {
      task: "The owner wants the kitchen to receive orders by a printer instead of on the console. Which files change?",
      answer: "You add a new class, for example `PrinterKitchenBoard implements KitchenBoard`, and mark it. You remove the mark from `ConsoleKitchenBoard` or delete the class. `OrderService` does not change.",
    },
    {
      task: "Someone puts `@Service` on the interface `OrderStore` and on no class. What happens at the start?",
      answer: "Spring cannot create an object from an interface, so there is no bean of the type `OrderStore`. The start fails with an `UnsatisfiedDependencyException` for `OrderService`. The mark belongs on the implementing class.",
    },
    {
      task: "Write a test version of `KitchenBoard` that remembers the last order. Why is it useful?",
      answer: "It lets you check that `place` really informs the kitchen, without a printer.",
      code: `
class RememberingBoard implements KitchenBoard {
  BreadOrder last;
  @Override
  public void show(BreadOrder order) { last = order; }
}`,
    },
  ],
  "one-object-or-many": [
    {
      task: "Repair the class `Counter`, so that the test always gives 800,000.",
      answer: "Use a number type that adds one in a single step that cannot be interrupted.",
      code: `
@Component
class Counter {
  private final AtomicInteger sold = new AtomicInteger();
  void sell() { sold.incrementAndGet(); }
  int sold() { return sold.get(); }
}`,
    },
    {
      task: "The service from the question needs the customer name in three private methods. How do you do it without the field?",
      answer: "Pass the name as a parameter to each of the three methods. If there are many values, create one small record for the call and pass that along.",
    },
    {
      task: "`Archive` is marked with `@Lazy`, but it is still created at the start. What is the likely cause?",
      answer: "An ordinary singleton has `Archive` in its constructor. To build that bean at the start, Spring needs the archive at the start too.",
    },
  ],
  "your-first-aspect": [
    {
      task: "Write an advice that prints how many milliseconds a method took, even when the method throws an exception.",
      answer: "Measure the time in a `finally` block.",
      code: `
@Around("execution(* com.example.OrderService.*(..))")
Object time(ProceedingJoinPoint call) throws Throwable {
  long start = System.nanoTime();
  try {
    return call.proceed();
  } finally {
    long ms = (System.nanoTime() - start) / 1_000_000;
    System.out.println(call.getSignature().getName() + ": " + ms + " ms");
  }
}`,
    },
    {
      task: "After a new aspect was added, `order` returns `null` for every customer. Bread is still baked. What is wrong?",
      answer: "The advice calls `proceed()`, because the bread is baked. But it does not return the result. It is probably declared `void`, or it returns `null`.",
    },
    {
      task: "The log aspect prints all arguments. Why is this risky for a method `login(String name, String password)`?",
      answer: "The password would appear in the log, where many people can read it. Leave such methods out of the pointcut, or print only selected values.",
    },
  ],
  "aspects-with-marks-and-order": [
    {
      task: "You need a check that stops a method when the shop is closed. Which kind of advice is the simplest?",
      answer: "`@Before`. If the shop is closed, the advice throws an exception, and the method does not run. If it is open, the advice simply ends.",
    },
    {
      task: "You forgot `@Retention(RetentionPolicy.RUNTIME)` on your annotation. What do you notice?",
      answer: "The program compiles and starts, but the aspect never runs for the marked methods. At run time the mark no longer exists.",
    },
    {
      task: "Aspect A measures time, aspect B checks rights. You want to measure the check as well. Which numbers do you give in `@Order`?",
      answer: "A must be outside, so it gets the smaller number, for example `@Order(1)` for A and `@Order(2)` for B.",
    },
  ],
  "from-spring-to-spring-boot": [
    {
      task: "A class `PriceList` with `@Service` is in the package `com.shared`. The main class is in `com.example.bakery`. Is it found?",
      answer: "No. The scan starts in `com.example.bakery`. Move the class below that package, or add the other package to the scan, or create the object with a `@Bean` method.",
    },
    {
      task: "Port 8080 is already in use on your computer. Start the packed program on port 8181 without changing a file.",
      answer: "Give the setting on the command line.",
      code: `
java -jar target/bakery-1.0-SNAPSHOT.jar --server.port=8181`,
    },
    {
      task: "A colleague adds `<version>` to a Spring dependency in a Boot project, because another project does so. What do you say?",
      answer: "Remove it. The Boot parent already chooses a version that fits the others. A version of your own can mix parts that were never tested together, and it stays old when you update Boot.",
    },
  ],
  "pages-from-the-server": [
    {
      task: "Write a method for the address `/search?text=rye&max=5`, in which `max` may be missing and is 10 then.",
      answer: "Both values are request parameters.",
      code: `
@GetMapping("/search")
String search(@RequestParam String text,
              @RequestParam(defaultValue = "10") int max, Model model) {
  model.addAttribute("breads", service.search(text, max));
  return "breads";
}`,
    },
    {
      task: "A link on a page points to `/breads/rye/delete` and deletes the bread by `GET`. What can go wrong?",
      answer: "Browsers, search engines and link checkers may open links without a person asking for it, and each visit would delete something. Use a small form with `method=\"post\"`.",
    },
    {
      task: "The visitor sees the status 500, and the log says `Error resolving template [Good morning]`. What happened?",
      answer: "A `@Controller` method returned the text \"Good morning\", and Spring looked for a template with this name. If the text itself should be the answer, the method needs `@ResponseBody`. A later lesson explains it.",
    },
  ],
  "remembering-a-visitor": [
    {
      task: "A controller stores the search words of the current request in a `@SessionScope` bean. The visitor has two tabs open. What can go wrong?",
      answer: "Both tabs share the session, so the words of one tab overwrite those of the other. The second page then shows wrong results. Data of one request belongs in a parameter, a local variable or a `@RequestScope` bean.",
    },
    {
      task: "Write a session bean for a shopping cart that holds bread names.",
      answer: "Use a list that several threads may change.",
      code: `
@Component
@SessionScope
class Cart {
  private final List<String> breads = new CopyOnWriteArrayList<>();
  void add(String bread) { breads.add(bread); }
  List<String> breads() { return List.copyOf(breads); }
}`,
    },
    {
      task: "After each new version of the program, all visitors have to log in again. Why, and is it a mistake?",
      answer: "The sessions were in the memory of the old process and vanished with it. It is normal behaviour. If it disturbs, sessions can be stored outside the program, for example in a database.",
    },
  ],
  "a-rest-api-by-hand": [
    {
      task: "Add a method that deletes an order. It should answer with the status 204, which means \"done, nothing to show\".",
      answer: "Return a `ResponseEntity` without a body.",
      code: `
@DeleteMapping("/{id}")
ResponseEntity<Void> delete(@PathVariable long id) {
  book.delete(id);
  return ResponseEntity.noContent().build();
}`,
    },
    {
      task: "curl reports the status 415 for your order. What did you probably forget?",
      answer: "The header `Content-Type: application/json`. Without it, curl declares the body as form data, and the method expects JSON.",
    },
    {
      task: "A method in a class with `@Controller` returns the text \"Good morning\". The visitor sees an error 500. Give two repairs.",
      answer: "Put `@ResponseBody` on the method, or change the class to `@RestController`. In both cases the text becomes the answer and no template is searched.",
    },
  ],
  "calling-another-service-step-by-step": [
    {
      task: "Write a method for the interface `MillService` that reads a delivery with `GET /deliveries/{number}`.",
      answer: "Use the matching annotation for `GET` and a path variable.",
      code: `
@GetExchange("/deliveries/{number}")
Delivery find(@PathVariable String number);`,
    },
    {
      task: "An order of flour ends with a cut after two seconds. A colleague adds a loop that tries three times. What do you ask?",
      answer: "Ask what happens when the first order did arrive and only the answer was lost. The mill could deliver three times. A repeat is safe only when the mill recognises the same `Request-Id` and carries it out once.",
    },
    {
      task: "You find `new RestTemplate()` in an old class that works. Do you have to replace it today?",
      answer: "It still works in Spring 7, but it is marked for removal in a later version. Plan the change, do not add new uses, and give this one a time limit if it has none.",
    },
  ],
  "sql-from-spring": [
    {
      task: "Write a method that returns all shops with less than a given amount of flour.",
      answer: "Use a place holder and the same mapper.",
      code: `
List<Stock> below(BigDecimal limit) {
  return jdbc.query(
      "SELECT id, shop, kilos FROM stock WHERE kilos < ? ORDER BY shop",
      toStock, limit);
}`,
    },
    {
      task: "You move from H2 to PostgreSQL, and the program says that the table `stock` does not exist. `schema.sql` is there. Why?",
      answer: "Boot runs this file by itself only for databases inside the program. Set `spring.sql.init.mode=always`, or better, use a tool such as Flyway.",
    },
    {
      task: "A colleague writes `new BigDecimal(0.8)` for the price. What do you change?",
      answer: "Write `new BigDecimal(\"0.8\")`. The number `0.8` as a `double` is already slightly wrong, and `BigDecimal` would keep this error exactly.",
    },
  ],
  "two-databases-one-program": [
    {
      task: "Write the transaction manager for the archive.",
      answer: "Use the manager for plain JDBC and hand in the right data source. If you do this, define one for the shop as well, because Boot then no longer creates its own.",
      code: `
@Bean
JdbcTransactionManager archiveTx(@Qualifier("archiveData") DataSource data) {
  return new JdbcTransactionManager(data);
}`,
    },
    {
      task: "A new archive class shows sales of today, although the archive holds only old years. What is your first suspicion?",
      answer: "The constructor asks for a `JdbcTemplate` without a qualifier and gets the primary one, the shop. Add `@Qualifier(\"archiveJdbc\")`.",
    },
    {
      task: "Someone suggests an own data source bean, only to set the pool size to 5. What do you answer?",
      answer: "One line in the settings does it: `spring.datasource.hikari.maximum-pool-size=5`. Own beans mean more code to maintain, and they switch off help from Boot.",
    },
  ],
  "all-or-nothing-with-transactions": [
    {
      task: "Repair case C, but keep the log line.",
      answer: "Throw the exception again after the log line.",
      code: `
} catch (IllegalStateException e) {
  log.warn("Transfer failed", e);
  throw e;
}`,
    },
    {
      task: "`importAll()` has no mark and calls `this.move(...)` for each line of a file. `move` has `@Transactional`. A line fails in the middle of `move`. What is in the database?",
      answer: "The first change of this line stays. The call with `this` does not pass the proxy, so there was no transaction. Put `move` into another bean, or mark `importAll()` if the whole file should count as one step.",
    },
    {
      task: "A shop has 10 pieces of cake left. Two customers order 8 each at the same time. Write one SQL command that cannot sell too many.",
      answer: "Put the check into the change and look at the number of changed rows. If it is 0, the order is refused.",
      code: `
UPDATE cake SET pieces = pieces - 8 WHERE id = 1 AND pieces >= 8`,
    },
  ],
  "repositories-without-code": [
    {
      task: "Write a method name that finds all shops with more than a given amount, sorted by name.",
      answer: "Build it from the field names and the known words.",
      code: `
List<Stock> findByKilosGreaterThanOrderByShop(BigDecimal limit);`,
    },
    {
      task: "The program no longer starts after someone renamed the field `shop` to `branch`. What is the cause?",
      answer: "The method `findByShop` refers to a field that no longer exists. Rename it to `findByBranch`. The column in the table must also be called `branch`, or the field needs `@Column(\"shop\")`.",
    },
    {
      task: "You want a repository for bills in which nobody can delete. How do you begin?",
      answer: "Extend `Repository` and declare only the wanted methods.",
      code: `
interface BillRepository extends Repository<Bill, Integer> {
  Optional<Bill> findById(Integer id);
  Bill save(Bill bill);
}`,
    },
  ],
  "unit-tests-with-mocks": [
    {
      task: "Write the test for the case that the shop has exactly the wanted amount.",
      answer: "It should succeed.",
      code: `
@Test
void movesTheLastFlour() {
  when(store.kilosOf("North")).thenReturn(new BigDecimal("30"));

  transfer.move("North", "South", new BigDecimal("30"));

  verify(store).change("North", new BigDecimal("-30"));
}`,
    },
    {
      task: "A test fails with a `NullPointerException` in the line `store.kilosOf(from).compareTo(kilos)`. What is the likely cause?",
      answer: "The mock was not taught an answer for this shop, so `kilosOf` returned `null`. Perhaps the `when` line uses another shop name than the call.",
    },
    {
      task: "Add a rule that refuses amounts of zero or less, and name the test for it.",
      answer: "At the start of `move`, check the sign and throw an exception. A good test name is `refusesAnAmountThatIsNotPositive`.",
      code: `
if (kilos.signum() <= 0) {
  throw new IllegalArgumentException("Amount must be positive");
}`,
    },
  ],
  "tests-with-the-context": [
    {
      task: "Write a test that sends an order with an empty bread name and expects the status 400.",
      answer: "Send the JSON text with `post` and check the status. Also check that the service was not called.",
      code: `
@Test
void refusesAnEmptyName() throws Exception {
  mvc.perform(post("/api/orders")
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\\"bread\\":\\"\\",\\"pieces\\":3}"))
      .andExpect(status().isBadRequest());
  verifyNoInteractions(book);
}`,
    },
    {
      task: "A project moves to Boot 4, and `@MockBean` is no longer found. What do you do?",
      answer: "Replace it with `@MockitoBean` and change the import. It belongs on fields of the test class.",
    },
    {
      task: "The tests take nine minutes. Every class has `@SpringBootTest` and its own set of `@MockitoBean` fields. Name two improvements.",
      answer: "Turn tests of pure rules into unit tests without Spring. For the rest, use a few common setups, so that Spring can use a started context again.",
    },
  ],
};
