import type { ExerciseSet } from "../types";

export const springInPractice: ExerciseSet = {
  "the-harbour-project-and-its-parts": [
    {
      task: "A class `rental.Prices` with `@Component` is not found. The main class is `harbour.HarbourApplication`. Why, and what is the simplest cure?",
      answer: "Spring searches the package of the main class and those below it. `rental` lies beside `harbour`. Move the class to `harbour.rental`.",
    },
    {
      task: "Which library asked for Tomcat in your project? How do you find out?",
      answer: "Run `mvn dependency:tree` and look for `tomcat`. The line above it, further to the left, is the one that asked. It is `spring-boot-starter-tomcat`, which came with `spring-boot-starter-webmvc`.",
    },
    {
      task: "Why does the parent entry carry a version, but the starters do not?",
      answer: "The parent holds a list of versions that were chosen to fit together. If you write your own version at a starter, you leave this tested set.",
    },
  ],
  "text-becomes-objects": [
    {
      task: "Write the converter that turns `90m`, `2h` or `1d` into a `Duration`. What does your test need besides good values?",
      answer: "Split off the last letter, read the number before it and choose `Duration.ofMinutes`, `ofHours` or `ofDays`. Test an unknown letter, an empty text and a number that is missing. Each must throw an `IllegalArgumentException`, which becomes a 400.",
    },
    {
      task: "`/search?people=many` gives 400. Which exception is behind it, and why not the other one?",
      answer: "`MethodArgumentNotValidException`, because `people` is a field inside the bound object `Search`. For a single `@RequestParam` it would be `MethodArgumentTypeMismatchException`.",
    },
    {
      task: "Why is `Integer` a better choice than `int` for an optional number in a form?",
      answer: "The user may leave the field empty. `Integer` can hold `null` for \"not given\". An `int` can not say this difference, and 0 would be a lie.",
    },
  ],
  "rules-for-incoming-data": [
    {
      task: "The rules inside `Guest` are ignored, although the list is filled with nonsense. What is missing?",
      answer: "`@Valid` at the list in the outer form. Without it, the check stops at the list itself.",
    },
    {
      task: "Write a rule that a phone number may be empty, but if it is given, it has 6 to 15 digits, with an optional plus in front. Which existing annotation is enough?",
      answer: "`@Pattern(regexp = \"|\\\\+?[0-9]{6,15}\")`. The part before the first `|` is empty, so an empty text is allowed. `null` is accepted anyway.",
    },
    {
      task: "Your method with `@Valid` is never called when the form is wrong. The page shows a bare error 400. Name the likely reason.",
      answer: "`BindingResult` is missing or does not stand directly behind the checked object. Only with it does Spring hand the errors to you.",
    },
  ],
  "a-form-in-several-steps": [
    {
      task: "Add a \"cancel\" button. What must the method do?",
      answer: "Accept a POST to `/course/cancel`, call `status.setComplete()` and redirect to the start page. Nothing is saved, and the half-filled object is gone.",
    },
    {
      task: "A user reports that the form already contains the data of a colleague who used the same computer. What was forgotten?",
      answer: "The object was not removed from the session after the end, so `setComplete()` is missing on some path, probably on \"cancel\". A logout that ends the session would help too.",
    },
    {
      task: "Which place for the answers would you choose for a tax form that takes a week?",
      answer: "A draft in the database, bound to the account. A session ends after a while without activity and also when the server restarts, unless sessions are stored outside.",
    },
  ],
  "files-in-and-files-out": [
    {
      task: "What goes wrong if you store the photos under their original names?",
      answer: "Two people send `IMG_0001.jpg`, and the second replaces the first. A name with `../` may leave the folder. Use your own random name.",
    },
    {
      task: "Bookkeeping says that the sum in the exported sheet is 0. What did the program probably write?",
      answer: "It wrote the amounts as text, for example with `toString()`. `SUM` ignores texts. Pass a number to `setCellValue`.",
    },
    {
      task: "A client sends `Accept: application/pdf` to `/trips`. What is the answer, and what would you need to change that?",
      answer: "406. You would add a method with `produces = \"application/pdf\"` that creates the file with a PDF library.",
    },
  ],
  "what-every-page-needs": [
    {
      task: "Your interceptor keeps the start time in a field. What do you see under load?",
      answer: "Wrong times. Many requests share the one object and overwrite the field of each other. Use a request attribute.",
    },
    {
      task: "The German page shows the text for \"goodbye\" in English. No error is logged. Why?",
      answer: "The key is missing in `messages_de.properties`, so the base file answered. A test that compares the keys of both files finds this.",
    },
    {
      task: "Write a message for the number of guests: none, exactly one, or a count.",
      answer: "`guests={0,choice,0#no guests|1#one guest|1<{0} guests}`. The sign `#` means \"from this number on\", and `<` means \"greater than\".",
    },
  ],
  "settings-outside-the-code": [
    {
      task: "The program uses the old mail address, although you changed `application.properties` beside the jar. Name two places to look.",
      answer: "An environment variable `HARBOUR_CONTACT_MAIL` or an argument in the start script beats the file. Also check that the program is started in the folder where the file lies, because \"beside\" means the current folder.",
    },
    {
      task: "Turn the settings of a crane into a type: a maximum load of 5 tons, a pause of 30 seconds, and a list of names of allowed drivers.",
      answer: "One record is enough.",
      code: `
@Validated
@ConfigurationProperties("crane")
public record CraneSettings(@Min(1) int maxTons, @NotNull Duration pause,
                            @NotEmpty List<String> drivers) {}`,
    },
    {
      task: "A colleague encrypts the database password and puts the key into the same Git repository, \"in another file\". What do you answer?",
      answer: "Whoever can read one file can read the other, so nothing is gained. The key must reach the program on another way, for example as a mounted secret.",
    },
  ],
  "small-expressions-with-spel": [
    {
      task: "Write an expression for the names of all boats with fewer than 5 places, in a list `#boats`.",
      answer: "`#boats.?[places < 5].![name]`. First the filter, then one property from each hit.",
    },
    {
      task: "A cache key `\"#boat\"` is always `null` in one project, but works in another. What do you suspect?",
      answer: "The first project compiles without `-parameters`, so the name `boat` is not known at run time. Switch the option on in the build. `#p0` or `#a0`, the parameter by position, works without it.",
    },
    {
      task: "A settings page lets an administrator type a price formula, which the program evaluates with SpEL. Is it fine, because only administrators see it?",
      answer: "No. A stolen administrator account would then own the whole server and not only the prices. Offer fixed formulas with fields for the numbers.",
    },
  ],
  "news-inside-the-program": [
    {
      task: "The cleaning service throws an exception, and suddenly boats can not be returned any more. Give two ways out.",
      answer: "Make the listener wait for the commit, so that its error can not roll back the return. Or catch and log the error inside the listener. Which one is right depends on whether the return is valid without the cleaning entry.",
    },
    {
      task: "Sort these into event or direct call: calculate the price of the trip; inform the statistics; check whether the boat belongs to the harbour.",
      answer: "The price and the check are needed for the result, so they are direct calls. The statistics are a reaction that the return does not depend on, so an event fits.",
    },
    {
      task: "Why is `BoatReturned(Boat boat)` with a JPA entity a poor idea for a listener in the background?",
      answer: "The entity belongs to the persistence context of the first thread. Lazy fields can not be loaded any more, and both threads could change the same object. Send the id and the values you need.",
    },
  ],
  "work-for-later": [
    {
      task: "Write the cron text for \"at 7:30 on Monday and Thursday\".",
      answer: "`0 30 7 * * MON,THU`.",
    },
    {
      task: "A method with `@Async` and `void` fails now and then, and customers miss their photos. How do you notice and repair this?",
      answer: "Spring logs an error for each case, so watch the log. Catch the exception in the method and note the failed photo in a table that a timer works through again. Or return a `CompletableFuture`, if a caller really waits.",
    },
    {
      task: "A job every 60 seconds with `fixedRate` sometimes needs 90 seconds. What happens, and which setting is calmer?",
      answer: "The runs do not overlap in one thread, but the next one starts immediately, without a pause. `fixedDelay` always leaves the pause after the end.",
    },
  ],
  "letters-from-the-program": [
    {
      task: "The office wants the same letter in the language of the guest. Which two places change?",
      answer: "Give the language to the template with `new Context(locale)`, so that `#{...}` texts are chosen. Read the subject from the `MessageSource` with the same language. In a timer there is no request, so store the language with the booking.",
    },
    {
      task: "Once a week the whole site hangs for minutes, always in threads that send mail. What is missing?",
      answer: "The three time limits for connecting, reading and writing. Sending should also move to the background, away from the request.",
    },
    {
      task: "Write down what a test for the letter should check besides the subject.",
      answer: "The receiver, the name of the boat in both the text and the HTML part, the presence of the attachment, and that a name with `<` arrives escaped.",
    },
  ],
  "jpa-relations-step-by-step": [
    {
      task: "Deleting a boat fails with an error of the foreign key from the table `trip`. Trips must be kept for the tax office. Is `cascade = REMOVE` the answer?",
      answer: "No, it would delete the trips. Mark the boat as retired instead of deleting it, and leave retired boats out of the lists.",
    },
    {
      task: "A form changes only the name of a boat. After saving, the number of places is 0. What happened?",
      answer: "An object was built from the form with an id and a name, and `save` merged it. The missing fields were copied too. Load the boat in the transaction and change only the name.",
    },
    {
      task: "Which side is the owner between a customer and their bookings, and where does `mappedBy` stand?",
      answer: "The booking owns it, with `@ManyToOne Customer customer`. If the customer has a list, it carries `mappedBy = \"customer\"`.",
    },
  ],
  "jpa-reads-bulk-changes-and-locks": [
    {
      task: "An overview with 50 boats sends 51 questions to the database. Name two cures from this lesson.",
      answer: "An `@EntityGraph` for the neighbour that the page reads, or a query that returns a record with exactly the needed fields. The second is the leaner one.",
    },
    {
      task: "Two clerks edit the same boat, and the field `@Version` exists. Still the first change disappears without an error. What was forgotten?",
      answer: "The version did not travel through the form. The program loaded the newest row, copied the old form values into it and saved. Send the version along and compare it.",
    },
    {
      task: "You sort a paged list by price only, and customers report boats that appear twice. Explain.",
      answer: "Many boats have the same price, and the database may return equal rows in any order. Sort by price and then by id.",
    },
  ],
  "jdbc-beyond-the-basics": [
    {
      task: "An export with `stream()` still fills the memory. Name two likely reasons.",
      answer: "The fetch size is missing, or the method runs without a transaction, so that the driver of PostgreSQL loads the complete result first. A third one: the code collects the stream into a list again.",
    },
    {
      task: "Which of these errors deserves a second attempt: duplicate key, no lock available, wrong SQL?",
      answer: "Only the missing lock. The other two give the same result every time.",
    },
    {
      task: "You import 100,000 rows, and one of them is broken. The office wants all good rows in and a list of the bad ones. How do you proceed?",
      answer: "Check the rows in Java first and set the bad ones aside with a reason. Then write the good ones in batches. If a batch still fails, repeat this one row by row, each in its own transaction.",
    },
  ],
  "transactions-that-meet": [
    {
      task: "Every failed login must be written into a table, even if the surrounding work is rolled back. Which propagation do you choose, and what do you watch?",
      answer: "`REQUIRES_NEW`, in a method of another bean, because a call in the same class would not pass the proxy. Watch the size of the connection pool, since each such call holds two connections.",
    },
    {
      task: "An import of 200 rows should skip broken rows and keep the good ones, but all good rows must be saved together or not at all. Which setting fits, with plain JDBC?",
      answer: "`NESTED` for each row. A broken row goes back to its savepoint. If the import as a whole fails, everything disappears.",
    },
    {
      task: "A yearly report shows a total that does not equal the sum of its lines. Nobody has made a mistake in the calculation. Explain.",
      answer: "The total and the lines were asked one after the other with `READ_COMMITTED`, and a booking came in between. Use `REPEATABLE_READ` for the report, so that all questions see the same state.",
    },
  ],
  "answers-kept-for-a-while": [
    {
      task: "A new boat does not appear for ten minutes after somebody looked for it in vain. Why, and what is the cure?",
      answer: "The result \"not found\" was stored. Add `unless = \"#result == null\"`. For an `Optional`, Spring unwraps it, and the same expression works.",
    },
    {
      task: "You have three copies of the program, and after a price change customers see old and new prices in turn. Explain.",
      answer: "The evict emptied the cache of only one copy. Use a shared cache such as Redis, a short age, or a message to all copies.",
    },
    {
      task: "Which of these would you cache: the list of countries, the free berths for tonight, a report that takes 20 seconds and may be a day old?",
      answer: "The countries and the report. The free berths change all the time, and an old answer leads to double bookings.",
    },
  ],
  "aspects-with-precision": [
    {
      task: "Write a pointcut for all public methods in `harbour.berth` and below, but not in the bean `berthReport`.",
      answer: "`execution(public * harbour.berth..*.*(..)) && !bean(berthReport)`.",
    },
    {
      task: "An around advice returns nothing useful, and callers of `price()` suddenly get `null`. What is wrong?",
      answer: "The advice calls `proceed()` but does not return the value. Its result type must be `Object`, and it must return what `proceed()` gives.",
    },
    {
      task: "Why does the slow report not see a call `this.fill(...)` inside `FuelService`?",
      answer: "The call goes from the object to itself and does not pass the proxy. Move the method into another bean if it must be watched.",
    },
  ],
  "the-security-filter-chain": [
    {
      task: "A POST from your own HTML form gets 403, although the user has all rights. What do you check?",
      answer: "Whether the form contains the CSRF token. Use `th:action` instead of a plain `action`, or add the hidden field yourself. Do not switch the protection off.",
    },
    {
      task: "You want everything below `/actuator/` to be open for the role `OPS` only, with a login in the header. Describe the chain in words.",
      answer: "An own chain with a `securityMatcher` for this path and a small order number, the rule `anyRequest().hasRole(\"OPS\")`, `httpBasic`, and no sessions.",
    },
    {
      task: "`hasRole(\"ROLE_ADMIN\")` stands in a draft. What is wrong?",
      answer: "The prefix would be doubled. Current versions refuse this text when the program starts. Write `hasRole(\"ADMIN\")`.",
    },
  ],
  "passwords-sessions-remember-me": [
    {
      task: "A colleague writes `encoder.encode(typed).equals(stored)`. What happens at the login?",
      answer: "It always fails, because each call of `encode` uses a new salt. Use `encoder.matches(typed, stored)`.",
    },
    {
      task: "After the start, each login fails with a text about a missing password encoding prefix. What do the entries look like, and what do you do?",
      answer: "They have no `{...}` in front. Find out with which method they were made and add its name to every row, for example `{bcrypt}`. Do not guess `{noop}`, unless they really are plain text.",
    },
    {
      task: "Which of these actions should ask a remembered visitor for the password: read the weather, change the mail address, order again to a new address?",
      answer: "Changing the mail address, because it opens the way to \"forgot password\", and an order to a new address. Reading the weather does not need it.",
    },
  ],
  "rules-on-methods": [
    {
      task: "Write the rule \"a skipper may see a repair only if it belongs to one of their boats\". Where do you put it?",
      answer: "In a rule bean, for example `@repairRules.maySee(authentication, #id)`, because it needs the database. For lists, use a query with the owner instead.",
    },
    {
      task: "`@PostAuthorize` stands at a method that deletes a trip and returns it. What is wrong?",
      answer: "The trip is deleted before the check. The refusal comes too late, unless a surrounding transaction is rolled back. Check before, with `@PreAuthorize` and a rule bean.",
    },
    {
      task: "A test with `@WithMockUser` is green although `@EnableMethodSecurity` is missing. Which test would have found it?",
      answer: "A test that expects the refusal. Without the switch, everybody gets in, and only the refusal test turns red.",
    },
  ],
  "login-through-someone-else": [
    {
      task: "After the login at the provider, an error page there says \"redirect_uri mismatch\". What do you compare?",
      answer: "The registered address and the one in the first redirect, letter by letter: scheme, host, port, path. Behind a proxy, `http` instead of `https` is the usual difference.",
    },
    {
      task: "Everybody can log in with a public provider. How do you let only members of the club in?",
      answer: "Give known members a role in the mapper, looked up by issuer and subject. Then demand this role with `anyRequest().hasRole(\"MEMBER\")` instead of `authenticated()`.",
    },
    {
      task: "Why is the mail address a poor key for the user table?",
      answer: "It can change and can be given to another person later. Then the new owner would get the old account. `sub` together with the issuer stays the same.",
    },
  ],
  "remote-calls-through-an-interface": [
    {
      task: "The other team renames the field `free` to `available`. Your program starts, but every call to `one` fails with \"Cannot map `null` into type `boolean`\". Explain.",
      answer: "The unknown field `available` is ignored, and `free` is missing in your record. For a simple type, the JSON reader refuses the gap. Ask for a period with both fields, or for a new version. A test against a real answer of the other side finds it early.",
    },
    {
      task: "Which calls may a client repeat by itself after a time limit: `one`, `all`, `reserve`?",
      answer: "`one` and `all`, because reading changes nothing. `reserve` only if a key lets the server recognise the repetition.",
    },
    {
      task: "Where would you put the translation of a 409, \"berth is taken\", into an exception `BerthTaken`?",
      answer: "In the status handler of the `RestClient` or in the thin class in front. The rest of the program sees only `BerthTaken`.",
    },
  ],
  "queues-and-topics-with-jms": [
    {
      task: "The listener writes a mail to the customer. Then an exception follows, and the message is delivered ten times. What does the customer see, and what do you change?",
      answer: "Up to ten mails. Do the parts that can fail first, note the number of the message in the same transaction, and send the mail only if this number is new.",
    },
    {
      task: "A new colleague starts a listener for the topic `weather` and gets nothing, although no error appears. What do you check first?",
      answer: "The listener probably uses the normal factory and waits at a queue named `weather`. It needs `containerFactory = \"topics\"`.",
    },
    {
      task: "Why should the property `type` say `repair` and not `harbour.workshop.Repair`?",
      answer: "The class name is an inner detail. With a neutral name you may move or rename the class, and programs in other languages can use the message.",
    },
  ],
  "rabbitmq-listeners-and-the-choice": [
    {
      task: "The office wants to hear about everything that concerns boats, also about new kinds of events. Which binding do you choose for its queue?",
      answer: "`boat.*` for keys with exactly two words. If deeper keys such as `boat.repair.done` may come, use `boat.#`, which stands for any number of words.",
    },
    {
      task: "You add a dead letter address to an existing queue in the code. At the start, the log shows that the broker refuses the declaration. Why, and what now?",
      answer: "Settings of an existing queue are fixed. Create a queue with a new name, bind it, let the old one run empty, and delete the old one. Or set the address at the broker with a policy.",
    },
    {
      task: "A shop wants to rebuild its statistics of the last 30 days after a bug. Which of the systems makes this easy, and under which condition?",
      answer: "Kafka, if messages are kept for at least 30 days. A new group reads from the beginning. In a queue, finished messages are gone.",
    },
  ],
  "looking-into-a-running-program": [
    {
      task: "Your monitoring calls `/actuator/health` on the normal port and gets 404 since yesterday. Yesterday somebody added `management.server.port`. What do you do?",
      answer: "Point the monitoring to the new port. The endpoints have moved there completely. Check also that the network allows the monitoring to reach it.",
    },
    {
      task: "A colleague adds the tag `customer` with the mail address to the counter. Give two reasons against it.",
      answer: "Each customer creates a new series, so the memory grows without end. And personal data lands in the monitoring, where it does not belong.",
    },
    {
      task: "You changed a limit by JMX on Saturday. On Monday, the old value is back. Why?",
      answer: "The change was only in the memory of the process, and it was restarted. A lasting change belongs into the configuration.",
    },
  ],
  "old-spring-and-its-replacements": [
    {
      task: "A project on Spring 5.3 has 300 XML beans, JSP pages, and `javax.servlet` everywhere. The boss wants Boot 4 \"without XML\" in one step. What do you propose?",
      answer: "Tests first. Then Boot 2.7, 3.5 and 4, each with a release, while the XML is loaded with `@ImportResource`. The step to 3 changes `javax` to `jakarta`. The XML then goes bean by bean, and the pages one after another.",
    },
    {
      task: "In the XML stands `<prop key=\"get*\">PROPAGATION_REQUIRED,readOnly</prop>` and `<prop key=\"save*\">PROPAGATION_REQUIRED</prop>`. What happens with a method `deleteBoat`, and what do you write when moving?",
      answer: "No pattern fits, so it runs without a transaction from this proxy. Find out whether this was intended. Usually `@Transactional` at the method is right. Note it as a change of behaviour.",
    },
    {
      task: "After the step to Spring 7, a method with `@PostConstruct` is not called any more. No error appears. What is the reason?",
      answer: "The import is still `javax.annotation.PostConstruct`. Spring 7 ignores it. Change it to `jakarta.annotation.PostConstruct`, and search the whole project for `javax.annotation`.",
    },
  ],
};
