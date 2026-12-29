import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const springInPracticeLessons: Lesson[] = [
  {
    slug: "the-harbour-project-and-its-parts",
    title: "The harbour project and its parts",
    summary: "Set up the example project, learn which starter brings which ability, and find out what is really on board.",
    level: "beginner",
    minutes: 9,
    body: [
      text("This course follows one small program: the office of a harbour that rents out boats. Each lesson adds one ability, such as a form, a letter by mail or a login. You need Java 21 and Maven, the tool that fetches libraries and builds the program. You should have seen a class, an interface and one `@Component` before."),
      text("The examples were run with Spring Boot 4.2 and Spring Framework 7.1."),
      heading("Two names that people mix up"),
      text("Spring Framework is the toolbox. Its heart is the container: a program part that creates your objects, connects them and hands them out. Such an object is called a bean."),
      text("Spring Boot is the ready-made start. It looks at which libraries are present and configures them with sensible defaults. You change only what does not fit."),
      text("Around them stand sister projects with their own version numbers: Spring Security for logins, Spring Data for databases, Spring AMQP and Spring Kafka for messages. Boot chooses versions of all of them that fit together. This is why you write no version numbers for them yourself."),
      heading("The smallest start"),
      code("pom.xml, the important part", `
<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>4.2.1</version>
</parent>
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>
</dependencies>`),
      code("HarbourApplication.java", `
@SpringBootApplication
public class HarbourApplication {
    public static void main(String[] args) {
        SpringApplication.run(HarbourApplication.class, args);
    }
}`),
      text("You can also let the web page Spring Initializr create this skeleton. It asks for names and starters and gives you a zip file."),
      heading("Starters: one line for one ability"),
      text("A starter is a dependency without code of its own. It only pulls in a group of libraries that belong together. These are the ones of this course:"),
      list(
        "`webmvc`: web pages and web interfaces, with the server Tomcat inside.",
        "`thymeleaf`: HTML pages filled on the server.",
        "`validation`: rules such as \"must not be empty\".",
        "`data-jpa` and `jdbc`: database tables, as objects or with plain SQL.",
        "`aspectj`: extra work around many methods at once.",
        "`cache` and `mail`: kept answers and letters.",
        "`security` and `security-oauth2-client`: logins.",
        "`artemis`, `rabbitmq` and `kafka`: messages between programs.",
        "`actuator`: a look into the running program.",
      ),
      text("All of them begin with `spring-boot-starter-`. Most have a partner that ends in `-test`, for example `spring-boot-starter-webmvc-test`. Give it `<scope>test</scope>`, so that it never travels with the finished program."),
      note("Names have changed. Older projects use `spring-boot-starter-web`. It still exists in 4.2, but it is marked as deprecated, which means: works today, may go tomorrow. The new name is `spring-boot-starter-webmvc`."),
      heading("What is really on board?"),
      text("A starter brings friends, and they bring friends too. Two commands show the truth:"),
      code("Look before you guess", `
mvn dependency:tree                     # every library and who asked for it
java -jar target/harbour-1.0.jar --debug  # which automatic settings were applied, and why`),
      text("The second command prints a long report. Search it for the word of your problem, for instance `Mail`. Under \"Positive matches\" you find what was switched on. Under \"Negative matches\" you find what was not, together with the missing condition."),
      text("A typical case: you wrote the mail settings, but there is no mail sender. The report says that a class was not found. So the starter is missing, not the setting."),
      heading("Where things live"),
      text("Put the main class in the top package, for example `harbour`. Spring searches this package and everything below it for components. A class in a package beside it stays invisible, without any message."),
      text("Below that, group by subject and not by kind: `harbour.booking`, `harbour.repair`, `harbour.weather`. When a rule for bookings changes, all files to touch are neighbours."),
      text("The folder `src/main/resources` holds what is not Java:"),
      list(
        "`application.properties`: the settings.",
        "`templates`: the pages.",
        "`static`: pictures and style sheets that are sent as they are.",
        "`messages.properties`: texts in several languages.",
      ),
      heading("How to use the lessons"),
      text("They build on each other only loosely. The first ones are about the web and need no database. Then come settings, events, timers and mail. After them follow the database, caching, aspects, security, messages and monitoring. The last lesson is about old projects."),
      text("Type the examples in and break them on purpose. An error that you caused yourself is the cheapest teacher."),
    ],
    check: {
      question: "You added the settings for mail to `application.properties`, but no mail sender bean exists. What do you check first?",
      options: ["Whether the harbour has internet", "Whether the main class is `public`", "Whether the starter for mail is among the dependencies", "Whether the port number is even"],
      answer: 2,
      why: "Boot configures only what is on board. The report from `--debug` names the missing class.",
    },
  },
  {
    slug: "text-becomes-objects",
    title: "Text becomes objects",
    summary: "Turn the text of a web request into numbers, dates and your own types, and decide which fields a stranger may fill.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Everything that arrives over the web is text. The address `/berths/B-12` contains no berth, only letters and signs. Your Java code wants a real object. Spring does this work between the request and your method, and it does it in two steps."),
      list(
        "Conversion: one text becomes one value, for example `\"3\"` becomes the number 3.",
        "Binding: many values with names are put into one object, for example a whole form.",
      ),
      heading("A type of your own"),
      text("A berth is a parking place for a boat. It has a pier, which is a letter, and a number. A record can hold both. Records are small Java classes for data."),
      code("BerthNumber.java", `
public record BerthNumber(char pier, int place) {
    public static BerthNumber parse(String text) {
        var t = text.strip().toUpperCase();
        if (!t.matches("[A-F]-[0-9]{1,3}")) {
            throw new IllegalArgumentException("not a berth: " + text);
        }
        return new BerthNumber(t.charAt(0), Integer.parseInt(t.substring(2)));
    }
}`),
      text("Now tell Spring that text can become a `BerthNumber`:"),
      code("BerthConverter.java", `
@Component
public class BerthConverter implements Converter<String, BerthNumber> {
    @Override
    public BerthNumber convert(String source) {
        return BerthNumber.parse(source);
    }
}`),
      text("Boot finds the converter and uses it everywhere in the web part. The controller becomes short:"),
      code("The method asks for what it wants", `
@GetMapping("/berths/{berth}")
String berth(@PathVariable BerthNumber berth) {
    return "pier " + berth.pier() + ", place " + berth.place();
}`),
      text("A request for `/berths/b-12` answers `pier B, place 12`. A request for `/berths/12b` answers with the status 400, which means \"your request is wrong\". The method never ran. You wrote no check for it in the controller."),
      note("A converter must be safe for many requests at the same time. Keep no changing fields in it."),
      heading("A whole object from a query"),
      text("If a method has a parameter of your own class without any mark, Spring binds the request values by name:"),
      code("Binding a search", `
enum Size { SMALL, LARGE }
record Search(BerthNumber berth, @DateTimeFormat(iso = ISO.DATE) LocalDate day,
              Size size, List<String> extras, Integer people) {}

@GetMapping("/search")
String search(Search s) { return s.toString(); }`),
      text("With `/search?berth=C-4&day=2027-07-01&size=SMALL&extras=sail,vest&people=3` all five parts are filled. The comma list becomes a `List`. Four details surprise beginners:"),
      list(
        "The name of an enum value must match exactly. In our test, `size=small` was refused with 400.",
        "`people=` with nothing behind it gives `null` for an `Integer`. With the small type `int` there is no `null`, so prefer `Integer` for optional numbers.",
        "A missing parameter also gives `null`. Binding does not complain about missing things. Rules for that come in the next lesson.",
        "Dates need a format. `day=1.7.2027` was refused, because we asked for the ISO form, year first.",
      ),
      heading("Formats for people"),
      text("`@DateTimeFormat` belongs to one field. If all dates of your program look the same, write it once in `application.properties`:"),
      code("application.properties", `
spring.mvc.format.date=iso`),
      text("This also works in the other direction. When a date is written into a form field, it goes through the same format. Without the line, our test page showed the date as `5/10/30`. A browser field of type `date` accepts only `2030-05-10`, so it stayed empty, and the user had to choose the day again."),
      text("A `Formatter` is the bigger brother of a converter. It knows both directions, text to object and object to text, and it gets the language of the user. Use it when a German and an American should see different texts for the same value."),
      text("Older projects use a `PropertyEditor` for this job. That is a class from the early days of Java which keeps a value inside itself. So one object must never serve two requests. If you meet one, write a converter instead."),
      heading("Empty text or nothing?"),
      text("An empty text field in a form arrives as `\"\"` and not as `null`. Many people also type a space by accident. One method in the controller cleans every text before it is bound:"),
      code("Trim, and turn empty into null", `
@InitBinder
void prepare(WebDataBinder binder) {
    binder.registerCustomEditor(String.class, new StringTrimmerEditor(true));
}`),
      text("We sent the boat name ` Gull ` with spaces and an empty note. Without the method, we got ` Gull ` and an empty text. With it, we got `Gull` and `null`. In a class with `@ControllerAdvice`, the same method works for all controllers. It does not touch JSON, which goes another way."),
      heading("Too much binding is a hole"),
      text("Look at this class with setters and at the method below it:"),
      code("Dangerous", `
class Boat {
    private String name;
    private int price = 40;
    // getters and setters for both
}

@PostMapping("/rename")
String rename(Boat boat) { return boat.getName() + " costs " + boat.getPrice(); }`),
      text("The page shows only one field, the name. But anybody can send more than the page shows. In our test, `name=Gull&price=1` gave `Gull costs 1`. The stranger has set the price. This mistake is called mass assignment."),
      text("The cure is a small type with exactly the fields that this one form may change:"),
      code("Safe", `
record Rename(String name) {}

@PostMapping("/rename")
String rename(Rename form) { ... }`),
      text("The same request now changes only the name. There is no place where the price could go. So never bind a request straight into an object that is stored in the database."),
      note("The page is not a fence. It is a suggestion. Everything that your classes can receive, somebody will send one day."),
      heading("Which error comes when?"),
      text("If one value in the path or a single parameter fails, the error is a `MethodArgumentTypeMismatchException`. If a field inside a bound object fails, it is a `MethodArgumentNotValidException`. Both end as 400. The difference matters when you write your own error answers, because the second one can tell you the name of the field."),
    ],
    check: {
      question: "A form object has setters for `name` and `admin`. The page shows only `name`. What can happen?",
      options: ["Somebody sends `admin=true` as well, and Spring sets it", "Spring refuses fields that are not on the page", "Nothing, because `admin` is not visible in the browser", "The program does not start"],
      answer: 0,
      why: "Spring does not know your page. It fills whatever the object accepts. Use a type that has only the allowed fields.",
    },
  },
  {
    slug: "rules-for-incoming-data",
    title: "Rules for incoming data",
    summary: "Check forms and web interfaces with annotations, write a rule across two fields, and give errors that people understand.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Conversion makes sure that a date is a date. It does not know that a trip can not end before it starts. Such rules are called validation. In Java there is a standard for it, Jakarta Validation. You write the rule as an annotation at the field, and a library checks it. The starter `spring-boot-starter-validation` brings it."),
      heading("Rules at the fields"),
      code("The form and its rules", `
public record Guest(@NotBlank String name, @Min(4) @Max(99) int age) {}

public record BookingForm(
    @NotBlank @Size(max = 40) String skipper,
    @NotNull @FutureOrPresent LocalDate from,
    @NotNull LocalDate to,
    @NotEmpty @Valid List<Guest> guests) {}`),
      text("Three rules sound alike and are not:"),
      list(
        "`@NotNull`: something is there, but it may be an empty text.",
        "`@NotEmpty`: a text or list with at least one element. A single space is enough.",
        "`@NotBlank`: a text with at least one character that is not a space. For names you want this one.",
      ),
      text("Almost every other rule accepts `null`. `@Min(4)` on an `Integer` lets a missing value pass. If the value is needed, add `@NotNull`."),
      text("`@Valid` at the list means: look into each guest too. Without it, the rules inside `Guest` are never read, and nobody tells you."),
      heading("The form page"),
      code("Check, then decide", `
@PostMapping("/bookings")
String save(@Valid @ModelAttribute("form") BookingForm form, BindingResult errors,
            RedirectAttributes flash) {
    if (isBlocked(form.skipper())) {
        errors.rejectValue("skipper", "skipper.blocked", "Please call the office.");
    }
    if (errors.hasErrors()) {
        return "booking";
    }
    // save it here
    flash.addFlashAttribute("note", "Booked for " + form.skipper());
    return "redirect:/bookings/new";
}`),
      text("`BindingResult` collects what went wrong. It must stand directly behind the checked object. If it stands elsewhere or is missing, Spring does not call your method at all and answers 400."),
      text("Rules that need the database, such as \"this skipper is blocked\", do not fit into an annotation. Add them by hand with `rejectValue`. Its three parts are the field, a code and a text."),
      text("On success the method answers with a redirect. The browser then loads a new page with GET, and pressing \"reload\" does not book twice. The note survives exactly this one jump, because flash attributes wait in the session until the next request. If you return the page directly after a POST, as old code often does, a reload sends the form again."),
      code("booking.html, one field", `
<form method="post" th:action="@{/bookings}" th:object="\${form}">
  <input th:field="*{skipper}">
  <em th:errors="*{skipper}"></em>
</form>`),
      text("`th:field` writes the name, the id and the last value, even a wrong one. The user sees what they typed and can repair it."),
      heading("Texts for people"),
      text("\"must not be blank\" helps no one. For each error, Spring looks for a text in `messages.properties` under several codes, from the most exact to the most general:"),
      code("messages.properties", `
NotBlank.form.skipper=Please give the name of the skipper.
typeMismatch.java.time.LocalDate=Please write the day as 2027-05-31.
booking.period=The end must be after the start.`),
      text("The first code means: rule `NotBlank`, object `form`, field `skipper`. The second catches every date that could not be read. Without it, the page shows a long sentence with Java class names in it."),
      text("There is one trap with records. If one value can not be converted, the record can not be built, and the other rules do not run. The user sees the date problem first and the empty guest list only in the next round. In our test it was exactly so."),
      heading("A rule across two fields"),
      text("\"The end is after the start\" needs both dates, so the rule belongs at the whole type:"),
      code("An annotation and its checker", `
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = EndAfterStartValidator.class)
public @interface EndAfterStart {
    String message() default "{booking.period}";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}

class EndAfterStartValidator implements ConstraintValidator<EndAfterStart, BookingForm> {
    @Override
    public boolean isValid(BookingForm form, ConstraintValidatorContext context) {
        if (form.from() == null || form.to() == null || form.to().isAfter(form.from())) {
            return true;
        }
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(
                context.getDefaultConstraintMessageTemplate())
            .addPropertyNode("to").addConstraintViolation();
        return false;
    }
}`),
      text("The checker returns `true` when a date is missing. That is the job of `@NotNull`, and two messages for one mistake only confuse. The last lines hang the error on the field `to`. Without them, it belongs to the whole object, and a page that shows only field errors stays silent."),
      text("The three methods in the annotation are required by the standard, even if you never use the last two."),
      text("Sometimes a rule needs many fields and other beans. Then a class that implements Spring's own interface `Validator` is handier. `supports` says for which type it is meant, and `validate` reports with `errors.rejectValue`. Add it in an `@InitBinder` method with `binder.addValidators(...)`. It then runs together with the annotations."),
      heading("JSON and single parameters"),
      text("For JSON the same rules work with `@Valid @RequestBody BookingForm form`. Rules may also stand directly at a parameter: `@RequestParam @Min(1) @Max(7) int days`."),
      text("With `spring.mvc.problemdetails.enabled=true` a broken rule gives this answer:"),
      code("What the client sees", `
{"detail":"Invalid request content.","status":400,"title":"Bad Request"}`),
      text("It does not say which field. If your clients need it, write an exception handler that adds a list of field names and texts. Do not send the rejected value back. It could be a password."),
      heading("Rules in the inner layers"),
      text("A service can be called from a timer or from a message, where no controller checks anything. Put `@Validated` on the class, and Spring checks the parameters of each call from outside:"),
      code("Guard a service", `
@Service
@Validated
public class Prices {
    public int forHours(@Positive int hours, @NotBlank String boat) { return hours * 18; }
}`),
      text("A bad call ends in a `ConstraintViolationException` with a text such as `forHours.hours: must be greater than 0`. Here the caller is your own code, so this is a bug report and not a message for a user."),
      note("Validation answers \"is this well formed?\" It never answers \"may this person do it?\" That is the job of security, later in the course."),
    ],
    check: {
      question: "A form has `@Min(18) Integer age` and the user leaves the field empty. What happens?",
      options: ["The rule reports an error, because nothing is less than 18", "The age becomes 18", "The program ends with a `NullPointerException`", "No error, because the rule accepts `null`"],
      answer: 3,
      why: "Nearly all rules skip `null`. Add `@NotNull` when the value is required.",
    },
  },
  {
    slug: "a-form-in-several-steps",
    title: "A form in several steps",
    summary: "Lead a user through three pages, check each step on its own, and make sure that nobody can skip one.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("The harbour offers a sailing course. The sign-up asks for the person, then for experience at sea, then shows a summary. One long page would frighten people. Three short ones are friendlier. Such a guided chain is called a wizard."),
      text("The web forgets everything between two requests. So the central question is: where do the answers of step 1 wait while the user fills in step 2?"),
      heading("Three places to keep the answers"),
      list(
        "In hidden fields of the page. Simple, but the user can change them, so you must check all of them again.",
        "In the session. This is memory on the server that belongs to one browser. Simple and out of reach for the user, but it is lost when the session ends.",
        "In the database, as a draft. More work, but the user can continue tomorrow on another device.",
      ),
      text("For a form of five minutes the session is right. For an insurance claim with twenty documents, take the draft."),
      heading("Rules in groups"),
      text("In step 1 the experience is still empty, and that is no mistake. So the rules must know which step they belong to. Jakarta Validation has groups for this. A group is an empty interface used as a label."),
      code("The object behind all steps", `
interface Person {}
interface Skill {}

public static class Signup implements Serializable {
    @NotBlank(groups = Person.class) private String name;
    @NotBlank(groups = Person.class) @Email(groups = Person.class) private String mail;
    @NotNull(groups = Skill.class) @Min(value = 0, groups = Skill.class)
    private Integer hoursAtSea;
    // getters and setters
}`),
      text("This time it is a class with setters and not a record. A record is always created complete. Here the object is filled bit by bit."),
      heading("The controller"),
      code("WizardController.java", `
@Controller
@RequestMapping("/course")
@SessionAttributes("signup")
public class WizardController {

    @ModelAttribute("signup")
    Signup signup() { return new Signup(); }

    @GetMapping
    String start(Model model) {
        model.addAttribute("signup", new Signup());
        return "redirect:/course/person";
    }

    @GetMapping("/{step:person|skill|check}")
    String show(@PathVariable String step, @ModelAttribute("signup") Signup s) {
        return "course-" + step;
    }

    @PostMapping("/person")
    String person(@Validated(Person.class) @ModelAttribute("signup") Signup s,
                  BindingResult errors) {
        return errors.hasErrors() ? "course-person" : "redirect:/course/skill";
    }
    // the step "skill" looks the same with its own group
}`),
      text("Read it slowly, because several small tools work together:"),
      list(
        "`@SessionAttributes(\"signup\")` says: keep the model object with this name in the session between requests.",
        "The method with `@ModelAttribute` creates a fresh object, but only if the session has none yet. If you leave it out, a visitor who opens step 2 from a bookmark gets an error, because the expected object does not exist.",
        "`@Validated(Person.class)` checks only the rules with this label. `@Valid` can not choose a group.",
        "The path accepts only the three listed words. Without this list, a stranger could ask for any template that starts with `course-`.",
      ),
      text("Each step ends with a redirect. So the \"back\" button of the browser works, and a reload sends nothing twice."),
      heading("The last step trusts nobody"),
      text("The address `/course/finish` is known to everyone who reads the page source. Somebody may call it at once and skip all steps. So the last step checks everything again:"),
      code("Finish", `
@PostMapping("/finish")
String finish(@ModelAttribute(name = "signup", binding = false) Signup s,
              SessionStatus status) {
    var errors = new BeanPropertyBindingResult(s, "signup");
    validator.validate(s, errors, Person.class);
    if (errors.hasErrors()) return "redirect:/course/person";
    validator.validate(s, errors, Skill.class);
    if (errors.hasErrors()) return "redirect:/course/skill";
    courses.save(s);
    status.setComplete();
    return "redirect:/course/done";
}`),
      text("`validator` is a `SmartValidator`, which Spring gives you through the constructor. `binding = false` means that this request must not change the object. Otherwise a last sneaky parameter could still slip in after the summary was shown."),
      text("`status.setComplete()` removes the object from the session. If you forget it, the next sign-up in the same browser starts with the old data."),
      text("We ran the whole path. Calling `/finish` too early led back to `/course/person`. A second click on \"finish\" after success also led there, because a new, empty object had been created. Nothing was saved twice."),
      note("Two clicks in the same moment can still both arrive before the first is done. If a double booking would be costly, add a rule in the database as well, for example a unique constraint on course and mail address."),
      heading("Two tabs, one session"),
      text("A session belongs to the browser and not to the tab. If the user starts the wizard in two tabs, both write into the same object. For a sign-up this is acceptable. For two different bookings side by side it is not."),
      text("Then give every run its own number, put it into the address, for example `/course/7f3a/person`, and keep the drafts in a map or table under this number. Check that the draft belongs to the person who is logged in."),
      heading("When the path has many branches"),
      text("Some dialogues have branches, side trips and pages that lead back into the middle. For these there is a separate project, Spring Web Flow. You describe the states and the transitions between them, and it guards the order. Version 4 exists for Spring Framework 7. Most teams do not need it. Reach for it only when your controller is full of questions such as \"where did this user come from?\""),
      text("In old code you may find a class that extends `AbstractWizardFormController`, with buttons called `_target2`, `_finish` and `_cancel`. It is the ancestor of this lesson and was removed long ago. The names of the buttons decided which page came next. Such a wizard checked the pages one by one, so a hand-made request with `_finish` could jump over checks, unless the author had thought of it."),
    ],
    check: {
      question: "Why does the last step validate all groups again, although each page was checked already?",
      options: ["Because the session changes data by itself", "Because groups can be used only twice", "Because a user can call the last address without visiting the other pages", "Because the browser deletes the fields"],
      answer: 2,
      why: "The order of the pages exists only in the browser. The server must assume that any request can come at any time.",
    },
  },
  {
    slug: "files-in-and-files-out",
    title: "Files in and files out",
    summary: "Accept a photo without trusting its name, send files back safely, and offer the same list as JSON, CSV and spreadsheet.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Skippers send photos of damage. The office wants the list of trips as a table. Both are files, but the danger lies on the way in, so we start there."),
      heading("Receive a photo"),
      text("A browser sends files in a special form called multipart: one request with several parts, each with its own name and type. Spring gives you a part as a `MultipartFile`."),
      code("Three checks and a new name", `
@PostMapping("/photos")
@ResponseStatus(HttpStatus.CREATED)
Stored upload(@RequestParam MultipartFile photo) throws IOException {
    var kind = kindOf(photo);                      // throws if it is no picture
    var id = UUID.randomUUID() + "." + kind;       // our own name
    Files.createDirectories(store);
    photo.transferTo(store.resolve(id));
    return new Stored(id, photo.getOriginalFilename(), photo.getSize());
}`),
      text("The form in the page needs `enctype=\"multipart/form-data\"`. Without it, only the name of the file arrives."),
      text("Why a new name? `getOriginalFilename()` is a text that the sender chose. It may be `../../start.sh`, and then `resolve` would leave your folder. It may also equal the name of an older photo and replace it. Keep the old name as a text for display only."),
      heading("What is it really?"),
      text("The type in the request, `photo.getContentType()`, also comes from the sender. The ending of the name proves nothing either. Look at the first bytes instead. Many formats begin with a fixed mark:"),
      code("Look into the file", `
private static final Map<String, byte[]> MARKS = Map.of(
    "png", new byte[] {(byte) 0x89, 'P', 'N', 'G'},
    "jpg", new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF});

private String kindOf(MultipartFile file) throws IOException {
    try (var in = file.getInputStream()) {
        var head = in.readNBytes(4);
        for (var e : MARKS.entrySet()) {
            var m = e.getValue();
            if (head.length >= m.length && Arrays.equals(m, Arrays.copyOf(head, m.length))) {
                return e.getKey();
            }
        }
    }
    throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "only PNG and JPEG");
}`),
      text("A text file with the name `evil.png` and the type `image/png` was refused with 415 in our test. This check is a first gate and not a full proof. If the pictures are shown to others, read them with an image library and write them out again. That drops hidden extras such as the place where the photo was taken."),
      heading("Limits"),
      text("Boot allows 1 MB for one file and 10 MB for a whole request. Change it on purpose:"),
      code("application.properties", `
spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=20MB`),
      text("A larger file gets the status 413 before your method runs. If a proxy such as nginx stands in front of your program, it has its own limit, and the smaller one wins."),
      text("Files should not lie inside the program folder. When the program runs in a container, that disk vanishes with it. Use a mounted folder or an object store, and keep only the id and the owner in the database."),
      heading("Send a file back"),
      code("Download", `
@GetMapping("/photos/{id}")
ResponseEntity<Resource> download(@PathVariable String id) {
    if (!id.matches("[0-9a-f-]{36}\\\\.(png|jpg)")) {
        return ResponseEntity.notFound().build();
    }
    var file = store.resolve(id);
    if (!Files.exists(file)) return ResponseEntity.notFound().build();
    var name = ContentDisposition.attachment()
        .filename("photo.png", StandardCharsets.UTF_8).build();
    return ResponseEntity.ok()
        .contentType(id.endsWith("png") ? MediaType.IMAGE_PNG : MediaType.IMAGE_JPEG)
        .header(HttpHeaders.CONTENT_DISPOSITION, name.toString())
        .header("X-Content-Type-Options", "nosniff")
        .body(new FileSystemResource(file));
}`),
      list(
        "The id must have the exact form that we create ourselves. So no path tricks can come in.",
        "`attachment` tells the browser to save the file and not to open it inside your site.",
        "`nosniff` forbids the browser to guess another type. Otherwise a \"picture\" could be run as a script.",
        "`FileSystemResource` sends the file piece by piece. A byte array would hold the whole file in memory for each reader.",
      ),
      text("The class `ContentDisposition` also solves names with special letters. It writes the name twice, once in plain letters and once in UTF-8."),
      note("Still missing here: the question whether this person may see this photo. A long random id is hard to guess, but it is not a permission. Check the owner."),
      heading("One list, several forms"),
      text("The office asks for JSON, the bookkeeper for a table. The client says what it wants in the header `Accept`, and Spring picks the method whose `produces` fits. This is called content negotiation."),
      code("Same address, two answers", `
@GetMapping(path = "/trips", produces = "application/json")
List<Trip> json() { return trips.all(); }

@GetMapping(path = "/trips", produces = "text/csv")
ResponseEntity<String> csv() {
    var out = new StringBuilder("boat;guests;euros\\r\\n");
    for (var t : trips.all()) {
        out.append(cell(t.boat())).append(';').append(t.guests())
           .append(';').append(t.euros()).append("\\r\\n");
    }
    return ResponseEntity.ok()
        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=trips.csv")
        .body(out.toString());
}`),
      text("A client that asks for `application/xml` gets 406, \"I have nothing in this form\". A link in a page can not set the header, so many programs also offer a second address such as `/trips.csv`."),
      text("CSV looks harmless, but a cell that begins with `=` is a formula for a spreadsheet program. A guest could name the boat `=1+1`, or something worse. Quote each text and defuse such beginnings:"),
      code("One safe cell", `
static String cell(String text) {
    var safe = text.matches("(?s)[=+\\\\-@\\\\t\\\\r].*") ? "'" + text : text;
    return '"' + safe.replace("\\"", "\\"\\"") + '"';
}`),
      heading("A real spreadsheet"),
      text("For an `.xlsx` file, use the library Apache POI (`poi-ooxml`) and return the bytes:"),
      code("A sheet with a sum", `
try (var book = new XSSFWorkbook(); var out = new ByteArrayOutputStream()) {
    var sheet = book.createSheet("Trips");
    int n = 0;
    for (var t : trips.all()) {
        var row = sheet.createRow(n++);
        row.createCell(0).setCellValue(t.boat());
        row.createCell(1).setCellValue(t.euros());
    }
    sheet.createRow(n).createCell(1).setCellFormula("SUM(B1:B" + n + ")");
    book.write(out);
    return out.toByteArray();
}`),
      text("Write numbers as numbers and not as text, otherwise the sum is 0. For many thousand rows there is `SXSSFWorkbook`, which keeps only a window of rows in memory."),
      text("Old projects extend special view classes for this, with names such as `AbstractXlsView` or `AbstractPdfView`. They are deprecated since Spring Framework 7.0. A plain method that returns bytes replaces them."),
    ],
    check: {
      question: "A user uploads `report.png`. Which fact can you rely on?",
      options: ["The ending `.png`, because the browser sets it", "Only on what you find in the bytes yourself", "The content type in the request", "The size in the file name"],
      answer: 1,
      why: "Name and type are texts from the sender. Only your own look into the content counts, and even that is just a first gate.",
    },
  },
  {
    slug: "what-every-page-needs",
    title: "What every page needs",
    summary: "Give all pages a common header, the right language, a time measurement and friendly errors without repeating code.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Every page of the harbour shows how many boats are free. Every page should speak the language of the visitor. Every page needs a decent error text. If you write this into each controller, you will forget it in the tenth."),
      heading("Values for all pages"),
      text("A class with `@ControllerAdvice` helps other controllers. A method with `@ModelAttribute` in it runs before each of their methods and puts a value into the model, which is the set of data for the page."),
      code("The number in the header", `
@ControllerAdvice(annotations = Controller.class)
class PageHeader {
    private final Boats boats;
    PageHeader(Boats boats) { this.boats = boats; }

    @ModelAttribute("openBoats")
    int openBoats() { return boats.countFree(); }
}`),
      text("All templates can now use `${openBoats}`. The part in brackets chooses the helpers' area by an annotation. Be careful, though: `@RestController` contains `@Controller`, so web interfaces for programs are included as well. A second database question for each request is a price you should know. If only some controllers need the value, name their package instead."),
      text("The shape of the page itself, with header and footer, belongs into the template. In Thymeleaf you write a fragment once and insert it with `th:replace`. Older projects used a separate layout tool, Tiles. Support for it was removed in Spring Framework 6.0."),
      heading("Before and after each request"),
      text("A `HandlerInterceptor` stands around the controller, a bit like an aspect for web requests:"),
      code("A stopwatch", `
class Stopwatch implements HandlerInterceptor {
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response,
                             Object handler) {
        request.setAttribute("startedAt", System.nanoTime());
        return true;
    }
    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                                Object handler, Exception ex) {
        long ms = (System.nanoTime() - (long) request.getAttribute("startedAt")) / 1_000_000;
        log.info("{} {} took {} ms", response.getStatus(), request.getRequestURI(), ms);
    }
}

@Configuration
class WebSetup implements WebMvcConfigurer {
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new Stopwatch()).excludePathPatterns("/css/**");
    }
}`),
      text("There are three moments:"),
      list(
        "`preHandle` runs before the method. If it returns `false`, the request ends here.",
        "`postHandle` runs after the method, but only if it did not throw. It can still change the model.",
        "`afterCompletion` runs at the very end, also after an error. Clean up here.",
      ),
      text("The start time is kept in the request and not in a field. One interceptor object serves all visitors at once, and a field would mix their times."),
      text("In our test, an error that a handler method had turned into a page arrived in `afterCompletion` with `ex` equal to `null`. The error counts as solved. So look at the status, not at the exception."),
      note("Do not build your login with an interceptor. The rules of Spring Security run earlier, as filters, and also cover requests that never reach a controller."),
      heading("Languages"),
      text("Texts live in files, one per language: `messages.properties` as the base and `messages_de.properties` for German."),
      code("The same key in two files", `
# messages.properties
menu.hello=Welcome to the harbour
# messages_de.properties
menu.hello=Willkommen im Hafen`),
      text("In a template you write `th:text=\"#{menu.hello}\"`. If a key is missing in the German file, the base file answers."),
      text("Which language is it? By default Spring reads the header `Accept-Language`, which the browser sends. To let people choose, keep the choice in a cookie:"),
      code("A choice that lasts", `
@Bean
LocaleResolver localeResolver() {
    var resolver = new CookieLocaleResolver("lang");
    resolver.setCookieMaxAge(Duration.ofDays(365));
    resolver.setDefaultLocale(Locale.ENGLISH);
    return resolver;
}
// and in addInterceptors:
var change = new LocaleChangeInterceptor();
change.setParamName("lang");
registry.addInterceptor(change);`),
      text("A link with `?lang=de` now switches the language and sets the cookie. The bean must have exactly the name `localeResolver`, because Spring looks for it by name."),
      text("There is a trap when the base file is English and there is no `messages_en.properties`. For an English visitor, Spring first tries the language of the server machine. We set the machine to German, and the visitor read \"Willkommen\". Switch this off with `spring.messages.fallback-to-system-locale=false`. Then the base file answers."),
      heading("One, none, many"),
      text("\"1 boats are free\" looks careless. The message format can choose:"),
      code("Plural and date in one text", `
boats.free={0,choice,0#No boat is|1#One boat is|1<{0} boats are} free on {1,date,long}.`),
      text("With the values 0, 1 and 7 we got \"No boat is free on March 17, 2030.\", \"One boat is free …\" and \"7 boats are free …\". In Java you ask for such a text through a `MessageSource`, which Spring injects:"),
      code("From Java", `
texts.getMessage("boats.free", new Object[] {count, date}, locale)`),
      text("A small trap: in texts with values, the single quote has a special meaning. Write it twice, `don''t`, or the values are not filled in."),
      text("Languages with more than two plural forms, such as Polish, need more than this format offers. Then use a library like ICU4J."),
      heading("Errors with a face"),
      code("An error that belongs to this program", `
@ExceptionHandler(BoatGone.class)
@ResponseStatus(HttpStatus.GONE)
String gone(BoatGone e, Model model) {
    model.addAttribute("boat", e.getMessage());
    return "gone";
}`),
      text("In one controller it works for that controller, in a `@ControllerAdvice` for all. The status matters. An error page with status 200 tells search engines and monitoring that all is well."),
      text("Everything that nobody handles ends at a page called `error`. Put `error.html` into `templates`, or `error/404.html` and `error/5xx.html` for single cases. Do not show the text of an unknown exception. It may contain table names or addresses. Show a number that is also in the log."),
      text("One surprise: values from the `@ModelAttribute` helper are not in the model of such an error page. In our test, the place of `openBoats` stayed empty. So an error page must not depend on them. Keep it simple and let it work even when half of the program is broken."),
    ],
    check: {
      question: "A page is rendered by an `@ExceptionHandler`. Which data can the template use safely?",
      options: ["Everything that the failed controller method had put into the model", "All values from `@ControllerAdvice`", "The values of the last successful page", "Only what the handler itself puts into the model"],
      answer: 3,
      why: "The error page gets a new model. Neither the values of the failed method nor the common ones are there.",
    },
  },
  {
    slug: "settings-outside-the-code",
    title: "Settings outside the code",
    summary: "Bind settings to a checked type, know which source wins, use profiles with care, and keep secrets out of files.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("The same program runs on your laptop, on a test machine and in the real harbour. Only the settings differ: addresses, passwords, limits. So they must live outside the code. The rule of thumb: build once, configure many times."),
      heading("One type for your settings"),
      text("Single values with `@Value(\"${...}\")` get scattered over the program. Collect what belongs together in one record:"),
      code("HarbourSettings.java", `
@Validated
@ConfigurationProperties("harbour")
public record HarbourSettings(
    @NotBlank String name,
    Duration opening,
    @DefaultValue("1MB") DataSize maxPhoto,
    @DefaultValue("30") @Min(1) int places,
    @Valid @NotNull Contact contact,
    Map<String, Integer> prices) {
    public record Contact(@NotBlank @Email String mail, String phone) {}
}`),
      code("application.properties", `
harbour.name=North Quay
harbour.opening=6h
harbour.max-photo=5MB
harbour.contact.mail=office@example.org
harbour.prices.canoe=12
harbour.prices.sail-boat=40`),
      text("Put `@ConfigurationPropertiesScan` on the main class. Then any bean can ask for `HarbourSettings` in its constructor."),
      text("Boot converts for you: `6h` or `90m` becomes a `Duration`, `5MB` a `DataSize`. Names are matched loosely. `max-photo` in the file, `maxPhoto` in Java and `HARBOUR_MAXPHOTO` as an environment variable are the same setting."),
      heading("Fail at the start, not at night"),
      text("The rules are checked while the program starts. We started it with two bad values, and it refused with a clear report:"),
      code("What Boot printed", `
Binding to target harbour.HarbourSettings failed:

    Property: harbour.places
    Value: "0"
    Origin: "harbour.places" from property source "commandLineArgs"
    Reason: must be greater than or equal to 1`),
      text("The line \"Origin\" is gold. It tells you where the value came from. What Boot does not report is a misspelled name. `harbour.palces=9` is silently ignored, and the default stays. So give important settings no default. Then `@NotNull` catches the spelling mistake."),
      heading("Who wins?"),
      text("The same setting may stand in several places. The later one in this list wins:"),
      steps(
        "defaults in the code",
        "`application.properties` inside the jar",
        "the file for the active profile inside the jar",
        "`application.properties` beside the jar or in a folder `config` there",
        "the file for the active profile outside the jar",
        "environment variables",
        "arguments at the command line, such as `--harbour.name=South Quay`",
      ),
      text("Tests can put their own values on top of everything. If you remember one sentence, take this one: the closer to the start command, the stronger."),
      heading("Profiles"),
      text("A profile is a name for a situation, for example `demo`. With `--spring.profiles.active=demo` the file `application-demo.properties` is read as well, and beans can depend on it:"),
      code("Beans that exist only sometimes", `
@Bean
@Profile("demo")
BoatSource sampleBoats() { ... }

@Bean
@Profile("!demo")
BoatSource realBoats() { ... }`),
      text("Expressions such as `!prod & !demo` work too. But profiles have a dark side. With five of them that can be combined, nobody has ever tested all the mixtures. Two habits help:"),
      list(
        "Use profiles for a few big differences, not for each value. An address is a setting, not a profile.",
        "Never let the safe behaviour depend on a profile that somebody must remember. If \"prod\" switches security on, one forgotten word leaves the door open.",
      ),
      text("For a single yes-or-no question, `@ConditionalOnProperty` at a bean is clearer than a profile."),
      heading("Other files and folders"),
      text("`spring.config.import` reads more places:"),
      code("application.properties", `
spring.config.import=optional:file:./local.properties,configtree:/run/secrets/`),
      text("`optional:` means that the file may be missing. Without this word the program stops, and it says so clearly."),
      text("`configtree:` reads a folder in which each file is one setting. The file name is the key, the content is the value. Docker and Kubernetes hand over secrets in exactly this form. A file `/run/secrets/spring.datasource.password` needs no further code."),
      text("A list that belongs to the program itself, such as `boats.txt` in `src/main/resources`, is read as a `Resource`:"),
      code("A file from inside the program", `
@Value("classpath:boats.txt")
Resource list;

List<String> names() throws IOException {
    return list.getContentAsString(StandardCharsets.UTF_8).lines().toList();
}`),
      text("Do not call `list.getFile()`. It worked in our test and failed in the finished jar with a `FileNotFoundException`, because inside a jar there is no separate file on the disk. Read the content or a stream instead."),
      heading("Secrets"),
      text("A password in `application.properties` is copied to every laptop, into the history of Git and into each jar. Removing it later does not help, because the history remembers. Better, from simple to strong:"),
      list(
        "Environment variables. No file, but they can show up in process lists, crash reports and logs.",
        "Mounted files with `configtree:`. Readable only for this one program.",
        "A secret store, such as Vault or the store of your cloud. It can change passwords regularly and records who read them.",
      ),
      text("Sometimes you see encrypted values such as `ENC(...)` in the file. A library, often Jasypt, decrypts them at the start. This hides the values from curious eyes in the repository. But the key must come from somewhere, and it must not lie beside the file. So you still need one of the ways above for the key. Encryption moves the problem and makes it smaller, but it does not remove it."),
      text("If you must encrypt a value of your own, for example a token of a customer in the database, Spring Security has a small box for it:"),
      code("Two directions, one key", `
var box = Encryptors.delux(passphrase, salt);   // salt: hex text, from KeyGenerators
String hidden = box.encrypt("customer-token");
String clear = box.decrypt(hidden);`),
      text("Encrypting the same text twice gave two different results in our test. That is intended, because equal secrets should not look equal. Do not use this for passwords of users. Those are never decrypted, only compared, as a later lesson shows."),
      note("Print settings at the start if you like, but never the whole object without thinking. A record writes all its fields in `toString()`, the secret ones too."),
    ],
    check: {
      question: "The file in the jar says `harbour.places=30`, the environment has `HARBOUR_PLACES=40`, and the start command contains `--harbour.places=50`. Which value is used?",
      options: ["30, because the file belongs to the program", "40, because the environment is safest", "50, because the command line is stronger than the other two", "None, because Boot stops when values contradict each other"],
      answer: 2,
      why: "Contradictions are normal and wanted. The order of the sources decides, and arguments beat the environment.",
    },
  },
  {
    slug: "small-expressions-with-spel",
    title: "Small expressions with SpEL",
    summary: "Read and write the short expressions inside Spring annotations, and know why user text must never become one.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("In Spring annotations you will meet strange texts such as `\"#event.hours > 5\"` or `\"hasRole('OFFICE')\"`. They are written in SpEL, the Spring Expression Language. It is a small language for questions that fit into one line. Later lessons use it for events, caching and permissions, so it is worth ten minutes."),
      heading("Two signs that look alike"),
      list(
        "`${harbour.name}` is a placeholder. Spring replaces it by a setting. It can not calculate.",
        "`#{...}` is an expression. Spring calculates it.",
      ),
      code("Both in one place", `
@Value("\${harbour.places}")
int places;                             // the setting

@Value("#{harbourClock.hour < 12 ? 'morning' : 'afternoon'}")
String partOfDay;                       // asks the bean named harbourClock

@Value("\${harbour.motto:no motto yet}")
String motto;                           // the text behind the colon is the default`),
      text("A `@Value` is calculated once, when the bean is created. `partOfDay` above stays \"morning\" forever if the program starts in the morning. This is a common mistake. What changes over time belongs into a method."),
      text("In annotations such as `@Cacheable(key = \"...\")` or `@PreAuthorize(\"...\")` the whole text is an expression already, so there you write no `#{ }` around it."),
      heading("The grammar on one page"),
      text("We evaluated all of these with a list `#boats` of three boats: Gull with 4 places and a sail, Otter with 2, Seal with 6."),
      code("Expression and result", `
#boats[0].extras[0].toUpperCase()         = SAIL
#boats[1]?.name + ' ' + (#boats[1].places * 2)  = Otter 4
#min > 2 ? 'big' : 'small'                = big
null ?: 'none'                            = none
'B-12' matches '[A-F]-\\d+'                = true
#boats.?[places > #min].![name]           = [Gull, Seal]
#boats.^[places > 1].name                 = Gull
#boats.![places].contains(6)              = true`),
      list(
        "A property is written without `get`: `name` calls `getName()`, or `name()` of a record.",
        "`#word` is a variable. Which ones exist depends on the place. For a method with parameters, they are the parameter names.",
        "`?.` is the careful dot. If the left side is `null`, the result is `null` and not an error.",
        "`?:` gives a second choice when the left side is `null`.",
        "`.?[ ]` filters a list, `.![ ]` takes one property out of each element, and `.^[ ]` finds the first match.",
        "`@name` stands for the bean with that name, for example `@tripRules.mayCancel(#id)`.",
        "`T(java.time.LocalDate).now()` reaches static methods.",
      ),
      text("Names of parameters exist at run time only if the compiler keeps them, with the option `-parameters`. The parent of Boot sets it. In a build without it, `#hours` is `null`, and a rule can go wrong without any error."),
      heading("When is it too much?"),
      text("An expression is a text. The compiler does not check it, the editor often does not rename it, and an error appears only when the line runs. So keep to one question per expression. If you need `and` twice, write a method in a bean and call it with `@`. It has a name, a type and a test."),
      code("From clever to clear", `
// before
@PreAuthorize("hasRole('OFFICE') or (#trip.skipper == authentication.name"
    + " and #trip.day > T(java.time.LocalDate).now())")
// after
@PreAuthorize("@tripRules.mayChange(authentication, #trip)")`),
      heading("Never feed it with user text"),
      text("SpEL can call methods and reach classes. That is harmless while you write the expressions yourself. It becomes a wide open door when a text from outside is evaluated, because then a stranger decides which code runs on your server. This has led to serious holes in real products."),
      text("A typical wish is: \"users should write their own filter for the list\". Do not hand the text to the full language. If you really need a few comparisons, use the restricted context:"),
      code("Only reading, no classes", `
var context = SimpleEvaluationContext.forReadOnlyDataBinding().build();
var filter = parser.parseExpression(text);
Object result = filter.getValue(context, boat);`),
      text("Here an attempt to reach a class failed with `EL1005E: Type cannot be found 'java.lang.System'`. Without this context, the full language is active. Better still is no language at all: offer fields to choose from and build the filter in Java."),
      text("The same care is needed when you glue texts together. `\"#name == '\" + input + \"'\"` has the same weakness as SQL built from pieces. Set a variable instead: `context.setVariable(\"input\", input)`."),
      note("A quick search for `parseExpression(` in an old project is a good investment. Look at each place and ask where the text comes from."),
      heading("Try one alone"),
      text("You can run expressions in a test without starting Spring. This is the best way to find out why a rule does not match:"),
      code("A laboratory of four lines", `
var parser = new SpelExpressionParser();
var context = new StandardEvaluationContext();
context.setVariable("hours", 7);
System.out.println(parser.parseExpression("#hours > 5").getValue(context, Boolean.class));`),
    ],
    check: {
      question: "`@Value(\"#{harbourClock.hour}\")` is set on a field of a normal bean. When does the value change?",
      options: ["Never, because it is calculated once when the bean is created", "Every hour", "At each web request", "When the clock bean sends an event"],
      answer: 0,
      why: "Fields are filled at creation. For the current hour, inject the clock and ask it in a method.",
    },
  },
  {
    slug: "news-inside-the-program",
    title: "News inside the program",
    summary: "Let one part announce what happened and others react, in the right order and only after the data is really saved.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A boat comes back. It must be cleaned, the engine may need a check, the guest gets a letter, and the statistics grow. If the method that takes the boat back calls all four services, it knows too much. Next month a fifth is added."),
      text("An event turns this around. The method says \"a boat was returned\", and whoever cares listens."),
      heading("Say it and hear it"),
      code("The news, the speaker and a listener", `
public record BoatReturned(String boat, int hours) {}

@Service
public class Returns {
    private final ApplicationEventPublisher events;
    Returns(ApplicationEventPublisher events) { this.events = events; }

    @Transactional
    public void giveBack(String boat, int hours) {
        // save the return
        events.publishEvent(new BoatReturned(boat, hours));
    }
}

@Component
class Cleaning {
    @EventListener
    void clean(BoatReturned event) { ... }
}`),
      text("The type of the parameter decides what a listener hears. No base class and no registration is needed. Name an event in the past tense, because it reports a fact. \"CleanBoat\" would be an order to somebody."),
      text("Old code has listeners that implement `ApplicationListener` and events that extend `ApplicationEvent`. Both still work."),
      heading("It is a normal call"),
      text("This is the most important fact and the one that surprises most: `publishEvent` calls all listeners one after the other, in the same thread, before it returns. So:"),
      list(
        "The speaker waits until all listeners are done.",
        "An exception in a listener flies back to the speaker. The transaction is rolled back, and the boat is not returned, only because the cleaning list was full.",
        "The listeners take part in the same transaction.",
      ),
      text("`@Order(1)` and `@Order(2)` fix the sequence. A condition filters: `@EventListener(condition = \"#event.hours > 5\")`. If you need many orders and conditions, the parts depend on each other after all. Then a plain method with four calls is more honest."),
      heading("After the commit"),
      text("A letter must not leave before the data is safe. If the transaction fails at the end, you can not take the letter back. For this there is a second kind of listener:"),
      code("Wait for the commit", `
@TransactionalEventListener
void sendLetter(BoatReturned event) { ... }

@TransactionalEventListener(phase = TransactionPhase.AFTER_ROLLBACK)
void tellTheOffice(BoatReturned event) { ... }`),
      text("We ran a return of the boat Gull with all kinds of listeners. This is the output, with the thread in brackets:"),
      code("What happened, in order", `
saving Gull [main]
clean Gull [main]
check engine Gull [main]
end of method [main]
async Gull [task-1]
mail after commit Gull [main]`),
      text("The first two listeners ran inside the method. The letter waited until the transaction was finished. When we let the method fail, the letter was not sent, and \"rolled back\" came instead."),
      heading("Three traps after the commit"),
      text("First: without a transaction, such a listener is not called at all, and nobody warns you. In our test the plain listener ran and the letter was missing. If `@Transactional` is forgotten at the speaker, letters silently stop. The setting `fallbackExecution = true` makes the listener run anyway."),
      text("Second: the old transaction is over. If the listener wants to write into the database, it needs its own:"),
      code("A new transaction for the listener", `
@TransactionalEventListener
@Transactional(propagation = Propagation.REQUIRES_NEW)
public void writeJournal(BoatReturned event) { ... }`),
      text("With a plain `@Transactional` the program does not even start. Spring refuses with a message that names `REQUIRES_NEW` as the way out."),
      text("Third: if the program dies exactly between the commit and the letter, the letter is lost. For a newsletter this is fine. For an invoice it is not."),
      heading("When news must not get lost"),
      text("Write a row \"letter to send\" into a table, in the same transaction as the return. A timer reads the table, sends, and marks the row as done. If the program dies, the row is still there. This pattern is called the outbox. The sister project Spring Modulith can keep such a list for your event listeners."),
      text("Then a letter may be sent twice, if the program dies after sending and before marking. Give each letter an id, so that a repetition can be recognised."),
      heading("In the background"),
      text("`@Async` at the listener moves it to another thread. The speaker no longer waits, and an error no longer reaches it. The next lesson looks at this in detail. Combine it with `@TransactionalEventListener`, not with the plain one. Otherwise the background thread may look for data that is not yet committed."),
      heading("What belongs into the event?"),
      text("Send ids and simple values, not JPA entities. A listener after the commit would hold an object whose database connection is gone. And put in what was true at that moment, for example the price. If the listener reads it later, it may have changed."),
      text("Events of this kind stay inside one running program. If two copies of the program run, only one hears it. Between programs you need a message broker, which has its own lessons in this course."),
      text("Boot itself also speaks. `ApplicationReadyEvent` comes when the program is ready to work. It is a good moment for checks that need everything in place."),
    ],
    check: {
      question: "A listener with `@TransactionalEventListener` is never called, and no error appears. What is the most likely cause?",
      options: ["The event is a record", "The listener is in another package", "The event was published without a running transaction", "The listener has no `@Order`"],
      answer: 2,
      why: "The listener waits for a commit. Where there is no transaction, there is no commit, and Spring drops the event for this listener.",
    },
  },
  {
    slug: "work-for-later",
    title: "Work for later: background, timers and retries",
    summary: "Move slow work into the background, run jobs by the clock, and repeat what failed without making things worse.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Some work should not keep a person waiting, and some work has nobody waiting at all. Spring has one annotation for each: `@Async` for \"do it beside me\" and `@Scheduled` for \"do it at six in the morning\". Switch them on once with `@EnableAsync` and `@EnableScheduling` on a configuration class."),
      heading("In the background"),
      code("Two kinds of background work", `
@Async
public void resizePhoto(String id) { ... }

@Async
public CompletableFuture<Integer> countBoats(String pier) {
    return CompletableFuture.completedFuture(slowCount(pier));
}`),
      text("The caller returns at once. The first form is \"send and forget\". The second gives you a ticket for the result: two such calls of 100 milliseconds each, started together, were done after 102 milliseconds in our test."),
      text("Errors behave differently in the two forms. With a future, the exception waits in it and appears at `get()`. With `void`, nobody is there to receive it. Spring writes it into the log, and that is all. So a `void` method must handle its own failures."),
      text("Like all these annotations, `@Async` works through a proxy, an object that stands in front of yours. A call from within the same class does not pass it and stays in the same thread."),
      text("Data that is bound to the thread does not come along: the transaction, the current request, the logged-in user. Hand over what you need as a parameter."),
      heading("How many at once?"),
      text("Boot uses a pool with 8 threads by default, and the queue in front of it has no limit. If work arrives faster than it is done, the queue grows until the memory is full. Set limits:"),
      code("application.properties", `
spring.task.execution.pool.max-size=16
spring.task.execution.pool.queue-capacity=100`),
      text("The pool grows beyond 8 only when the queue is full. When that is full too, a new task is refused with an exception. That is a clear signal and better than a slow death."),
      text("With `spring.threads.virtual.enabled=true` on Java 21 or later, each task gets its own light thread, and the pool settings no longer matter. Then nothing limits the number any more. To protect a slow neighbour, mark the method with `@ConcurrencyLimit(2)`. Six calls of 100 milliseconds then took about 300."),
      text("The limit and the retries below belong to Spring Framework 7 and are switched on with `@EnableResilientMethods`."),
      heading("By the clock"),
      code("Three ways to repeat", `
@Scheduled(fixedRate = 60, timeUnit = TimeUnit.SECONDS)      // start every minute
void readWaterLevel() { ... }

@Scheduled(fixedDelay = 60, timeUnit = TimeUnit.SECONDS)     // one minute after the end
void sendWaitingLetters() { ... }

@Scheduled(cron = "0 0 6 * * *", zone = "Europe/Berlin")     // every day at six
void morningReport() { ... }`),
      text("The cron text has six fields: second, minute, hour, day of the month, month, day of the week. Examples that we checked:"),
      list(
        "`0 */15 8-17 * * MON-FRI`: on working days every 15 minutes, first at 8:00, last at 17:45.",
        "`0 0 9 1 * *`: on the first of each month at nine.",
        "`0 0 0 L * *`: on the last day of each month.",
        "`0 0 18 * * 5L`: on the last Friday of the month.",
        "`0 0 7 ? * SAT#2`: on the second Saturday.",
      ),
      text("The cron of Linux has five fields and no seconds. Copy a line from there, and the program does not start: \"Cron expression must consist of 6 fields\". The scheduler Quartz counts the days of the week from Sunday as 1, but Spring counts Sunday as 0 or 7. Write `MON` or `SUN`, and you never have to think about it."),
      heading("Four surprises"),
      list(
        "Time change. At the end of March, the clock in Berlin jumps from 2:00 to 3:00. We asked a job for 2:30 for its next run after 27 March 2027. The answer was 29 March. On the 28th it does not run at all. Choose a time outside the hours between 1 and 3.",
        "One thread. By default a single thread serves all timers. A job that hangs stops all the others. Raise `spring.task.scheduling.pool.size`.",
        "No catching up. If the program is down at six, the morning report is lost. If it matters, write down the last successful day and compare at the start.",
        "Two copies. If your program runs twice, each job runs twice.",
      ),
      text("For the last point there are two known answers. The small library ShedLock takes a lock in the database, so that only one copy runs the job. Quartz, with `spring-boot-starter-quartz`, stores the jobs themselves in the database. It also allows jobs that users create at run time, and it can catch up on missed ones."),
      note("Keep the timer method tiny: it calls a normal service method. Then a test, a button for the administrator and the timer all use the same code."),
      heading("Try again"),
      text("Networks hiccup. A second try often works:"),
      code("Retry with growing pauses", `
@Retryable(includes = IOException.class, maxRetries = 3, delay = 100, multiplier = 2)
public String askTheRadio() { ... }`),
      text("There is one first attempt and up to 3 more, with pauses of 100, 200 and 400 milliseconds. In our test, two failures and a success took 316 milliseconds. When all four attempts fail, the last exception comes out as if nothing had been there."),
      text("Before you add this line, ask three questions:"),
      steps(
        "Can the operation run twice without harm? Reading yes. \"Charge the card\" only with a number that lets the other side recognise the repetition.",
        "Is it an error that goes away? A timeout may. A wrong password will not. So name the exceptions in `includes`.",
        "Who else retries? If three layers each try four times, the poor server at the end gets 64 calls.",
      ),
      text("With `@Transactional` at the same method, the retry stands outside. Each attempt gets a fresh transaction, which is what you want."),
      text("Projects before Spring Framework 7 use the separate library Spring Retry. Its annotation has the same name, but counts all attempts with `maxAttempts`. So `maxAttempts = 3` there equals `maxRetries = 2` here."),
    ],
    check: {
      question: "A job with `cron = \"0 30 2 * * *\"` and the zone Europe/Berlin did not run on one day in March. Why?",
      options: ["The month field was missing", "The pool was too small", "Cron jobs pause on Sundays", "On that night the clock skipped the hour between 2 and 3"],
      answer: 3,
      why: "The time 2:30 did not exist on that day. Put daily jobs outside the hours of the time change.",
    },
  },
  {
    slug: "letters-from-the-program",
    title: "Letters from the program",
    summary: "Send plain and HTML mail from templates, survive a dead mail server, and test it all without a single real letter.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("After a booking, the guest gets a letter with the name of the boat and a small map. A program does not deliver mail itself. It hands it to a mail server, which speaks a protocol called SMTP. Your provider gives you its address, a port and a login."),
      heading("Settings"),
      code("application.properties", `
spring.mail.host=smtp.example.org
spring.mail.port=587
spring.mail.username=office@example.org
spring.mail.password=\${MAIL_PASSWORD}
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.required=true
spring.mail.properties.mail.smtp.connectiontimeout=5000
spring.mail.properties.mail.smtp.timeout=5000
spring.mail.properties.mail.smtp.writetimeout=5000`),
      text("With the starter `spring-boot-starter-mail` this gives you a bean of type `JavaMailSender`."),
      text("`starttls.required` insists on an encrypted line. Without \"required\", some clients go on in clear text if the server does not offer it."),
      text("Do not leave out the last three lines. By default there is no time limit. When a mail server accepts the call and then says nothing, your thread waits forever, and with it the person at the browser."),
      heading("The simple letter"),
      code("Text only", `
var letter = new SimpleMailMessage();
letter.setFrom("office@example.org");
letter.setTo(guest.mail());
letter.setSubject("Booked: " + boat);
letter.setText("See you at the quay.");
mail.send(letter);`),
      text("Create a new object for each letter. Old projects often have one prepared message as a bean and fill in the receiver. One bean serves all threads, so two guests at the same moment could get each other's letter. If you want a prepared one, copy it first: `new SimpleMailMessage(template)`."),
      heading("The pretty letter"),
      text("For HTML and attachments, there is a helper. The page comes from Thymeleaf, just like a web page:"),
      code("HTML, text and a map", `
public void sendBooked(String to, String name, String boat, byte[] map) {
    mail.send(mime -> {
        var helper = new MimeMessageHelper(mime, true, "UTF-8");
        helper.setFrom("office@example.org");
        helper.setTo(to);
        helper.setSubject("Booked: " + boat);
        var data = new Context();
        data.setVariable("name", name);
        data.setVariable("boat", boat);
        String html = pages.process("mail/booked", data);
        helper.setText("Hello " + name + ", " + boat + " is yours.", html);
        helper.addAttachment("map.png", new ByteArrayResource(map));
    });
}`),
      text("`pages` is Thymeleaf's `ITemplateEngine`, and the template lies in `templates/mail/booked.html`."),
      text("`true` in the first line allows several parts. `setText` with two texts sends both, and the reader's program shows the one it can display. The plain text also helps people who let the computer read aloud, and it lowers the suspicion of spam filters."),
      text("We used the name `Ida <b>` on purpose. `th:text` turned it into `Ida &lt;b&gt;`, so nobody can smuggle HTML into the letters of others."),
      text("Mail programs know only old, simple HTML. Write the styles directly at the tags, avoid scripts, and keep the letter readable without pictures."),
      note("Never put text from a user into the subject or the address without a check. Line breaks could add new headers. The address field should pass `@Email` first."),
      heading("The server is down"),
      text("`mail.send` throws a `MailException`. All of them are unchecked, so the compiler does not remind you. In our test a stopped server gave a `MailSendException` with the text \"Mail server connection failed\"."),
      text("What must happen then? The booking is valid, with or without a letter. So:"),
      list(
        "Do not send inside the transaction of the booking. A slow mail server would hold the database connection, and an error would undo the booking.",
        "Send after the commit, with a `@TransactionalEventListener`, as shown two lessons ago.",
        "If the letter must arrive, write it into a table first and let a timer send it. The timer simply tries again.",
      ),
      text("Only writing the error to the log and going on, as old examples like to do, is a decision too: \"letters may get lost\". Take it consciously."),
      text("\"Sent\" also means less than it sounds. The server has accepted the letter. The mailbox may not exist. Such answers come back later as mail to the sender address. So use one that somebody reads, or a mail service that reports it to your program."),
      heading("Test without sending"),
      text("A test must never write to real people. The library GreenMail is a small mail server for tests:"),
      code("A test with a mailbox in memory", `
static GreenMail box = new GreenMail(ServerSetupTest.SMTP);   // port 3025

@Test
void sendsTheBoatName() throws Exception {
    box.start();
    letters.sendBooked("ida@example.org", "Ida", "Gull", map);
    var got = box.getReceivedMessages();
    assertThat(got).hasSize(1);
    assertThat(got[0].getSubject()).isEqualTo("Booked: Gull");
    box.stop();
}`),
      text("Set `spring.mail.host=localhost` and `spring.mail.port=3025` in the test settings."),
      text("On your own machine, a mail catcher such as Mailpit in a container is handy. It accepts every letter, sends none on, and shows them on a web page. For the shared test system, add a setting that replaces all receivers with one address. A copy of real customer data in a test system has caused many embarrassing letters."),
    ],
    check: {
      question: "Why should the letter not be sent inside the transaction of the booking?",
      options: ["A slow or broken mail server would block or undo the booking", "Mail does not work in transactions at all", "The letter would be sent twice in any case", "Thymeleaf needs its own transaction"],
      answer: 0,
      why: "The letter can not be rolled back, and the booking should not depend on it. Send after the commit.",
    },
  },
  {
    slug: "jpa-relations-step-by-step",
    title: "JPA relations step by step",
    summary: "Connect entities in both directions, learn which side writes the key, and save and remove children without surprises.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("JPA stores objects in tables. You know the simple case: one class with `@Entity`, one table, one repository. Real data is connected. A boat lies at a pier and has a list of repairs. Here most of the pain with JPA begins, and most of it comes from one question: which side is in charge?"),
      heading("One table points to the other"),
      text("In the database there is only one connection. The table `repair` has a column `boat_id`. In Java you may want both directions: from the repair to the boat and from the boat to its repairs."),
      code("Two classes, one column", `
@Entity
public class Boat {
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;
    private String name;
    private int places;
    @Version
    private long version;

    @ManyToOne(fetch = FetchType.LAZY)
    private Pier pier;

    @OneToMany(mappedBy = "boat", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Repair> repairs = new ArrayList<>();

    protected Boat() {}                         // JPA needs it
    public Boat(String name, int places) { this.name = name; this.places = places; }
}

@Entity
public class Repair {
    @Id @GeneratedValue
    private Long id;
    private String what;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Boat boat;                          // this side owns the column
}`),
      text("`mappedBy = \"boat\"` says: \"I am only the mirror. Look at the field `boat` over there.\" So the side with `@ManyToOne` is the owner. JPA writes the column from what stands in this field, and it ignores the list."),
      text("`LAZY` means \"load it when I ask\". For `@ManyToOne` the default is the opposite, so write it everywhere. Many slow programs suffer from nothing else."),
      heading("Keep both sides in step"),
      text("We added a repair only to the list of the boat. The insert failed: `NULL not allowed for column \"BOAT_ID\"`. The list was right, but the owner side was empty. If the column had allowed empty values, the row would have been stored without its boat, and nobody would have noticed."),
      text("Write small methods that do both, and hide the raw list:"),
      code("In Boat", `
public void add(Repair repair) {
    repairs.add(repair);
    repair.setBoat(this);
}
public void remove(Repair repair) {
    repairs.remove(repair);
    repair.setBoat(null);
}
public List<Repair> getRepairs() { return List.copyOf(repairs); }`),
      heading("What travels with the parent"),
      text("`cascade = ALL` passes your actions on. Save the boat, and its new repairs are saved too. Delete the boat, and they go with it. `orphanRemoval = true` adds: a repair that is taken out of the list is deleted from the table. In our test, `boat.remove(...)` alone led to `delete from repair where id=?`."),
      text("Use both only when the child has no life of its own. A repair without a boat makes no sense. But a pier does not belong to one boat. With `cascade = ALL` at the field `pier`, deleting one boat would try to delete the pier under all the others."),
      heading("Who gives the number?"),
      text("With `SEQUENCE`, the database hands out numbers in advance. Hibernate, the library behind JPA here, takes 50 at once by default. So it needs few extra questions and can collect inserts. With `IDENTITY`, each number is known only after its insert. Then inserts can not be collected into batches. On PostgreSQL choose the sequence."),
      text("If you create the table by hand, the sequence must fit: `create sequence boat_seq increment by 50`. With another step, Hibernate complains or numbers collide."),
      heading("Same row, same object?"),
      text("Inside one transaction, JPA keeps every loaded object in a store called the persistence context. Ask twice for boat 1, and you get the very same object, with only one question to the database. In our test, `==` was `true` inside a transaction and `false` across two."),
      text("So a `Set<Boat>` with objects from different transactions needs `equals`. But on which field? The id is empty before saving, and a changed hash loses the object inside a `HashSet`. Two solutions work:"),
      list(
        "Use a natural key that never changes, for example the registration number of the boat.",
        "Compare the id only if it is not `null`, and return a constant from `hashCode`.",
      ),
      text("Do not use Lombok's `@Data` or a record for an entity. They compare all fields, touch lazy lists while doing so, and may run in a circle from boat to repair and back."),
      heading("Save is sometimes a copy"),
      text("`repository.save(x)` does two different things:"),
      list(
        "For a new object it calls `persist`. Your object itself becomes managed.",
        "For an object with an id it calls `merge`. JPA loads the row, copies your values into that second object and returns it. Your own object stays a stranger.",
      ),
      code("Use what comes back", `
Boat detached = boats.findById(id).orElseThrow();   // outside a transaction
detached.setPlaces(9);
Boat managed = boats.save(detached);
System.out.println(managed == detached);            // false`),
      text("Merge also copies the empty fields. If a form delivers only the name and you save an object made from it, the other columns become `null`. The clean way inside a transaction is: load, change, done. JPA notices the change and writes it without any `save`."),
      heading("Many to many"),
      text("Boats have equipment, and each kind of equipment is on many boats. `@ManyToMany` can do this with a hidden table in between. But soon somebody asks \"since when?\" or \"how many?\", and the hidden table has no place for it. So create a class for the connection from the start, `BoatEquipment`, with two `@ManyToOne` fields. If you do use `@ManyToMany`, take a `Set`. With a `List`, removing one entry deletes all rows of the connection and inserts the rest again."),
      note("Do you need the list in the boat at all? If a boat collects ten thousand trips, never map them as a list. Ask a repository for the trips you want, page by page."),
    ],
    check: {
      question: "In a two-way relation, a new repair is only added to the list of the boat. What is stored?",
      options: ["The repair with the right boat, because of the cascade", "Two repairs", "An empty `boat_id` or an error, because the owner field was not set", "Nothing, and no error is possible"],
      answer: 2,
      why: "The cascade saves the repair, but the column comes from the field `boat` in the repair. A list with `mappedBy` is only a mirror.",
    },
  },
  {
    slug: "jpa-reads-bulk-changes-and-locks",
    title: "JPA: lean reads, bulk changes and locks",
    summary: "Load only what a page needs, change many rows at once, and stop two people from overwriting each other.",
    level: "advanced",
    minutes: 11,
    body: [
      text("JPA makes single objects comfortable. Lists, mass changes and two people at the same time need more thought. This lesson shows a tool for each. Switch on one setting while you learn:"),
      code("application.properties", `
logging.level.org.hibernate.SQL=debug
spring.jpa.open-in-view=false`),
      text("The first line shows each question to the database. The second closes the connection to the data when your service method ends. By default, Boot keeps it open until the page is finished. That is comfortable, but then templates load data without you noticing, one row at a time."),
      heading("Ask for what the page shows"),
      text("An overview needs a name, a pier and a number. Loading whole entities for this is wasteful. Ask for a small record instead:"),
      code("A record straight from the query", `
public record BoatLine(String name, String pier, long repairs) {}

@Query("""
    select new harbour.BoatLine(b.name, p.letter, count(r))
    from Boat b join b.pier p left join b.repairs r
    group by b.name, p.letter
    order by b.name
    """)
List<BoatLine> lines();`),
      text("One question to the database brings all lines, and nothing in the result can load more later. `left join` keeps boats without repairs, with the count 0."),
      text("For one or two fields, an interface is even shorter. Spring Data reads the method names and selects only these columns:"),
      code("Projection by interface", `
interface NameOnly { String getName(); }
List<NameOnly> findByPier_Letter(String letter);`),
      text("The generated SQL began with `select b1_0.name from boat`. Such a cut-out is called a projection. Queries written with `@Query` are checked when the program starts. A misspelled entity stops the start and not a customer."),
      heading("Whole objects with their neighbours"),
      text("If you do want to work with the entities, name the neighbours to bring along:"),
      code("Pier included", `
@EntityGraph(attributePaths = "pier")
List<Boat> findByPlacesGreaterThanEqual(int places);`),
      text("This gives one question with a join instead of one per boat. For lists there is a limit: join only one list at a time. Two lists of ten rows each give a hundred rows per boat, because the database combines them. Load the second list with its own question."),
      heading("Pages"),
      text("`Page` brings one page and the total count, with a second question. `Slice` only tells whether there is more, which is cheaper:"),
      code("Two at a time", `
Slice<Boat> findByPlacesGreaterThan(int places, Pageable page);
// call:
boats.findByPlacesGreaterThan(0, PageRequest.of(0, 2, Sort.by("name", "id")));`),
      text("Always sort, and end with a unique field such as the id. Without it, two boats with the same name may change places between page 1 and 2. One appears twice and the other never."),
      text("A page together with a joined list was once a famous trap: Hibernate loaded the whole table and cut out the page in memory. The version in our test, 7.4, solved it with a nested question that limits the boats first. In older projects, look for the warning `HHH000104` or its follower `HHH90003004` in the log."),
      heading("Many rows at once"),
      text("Raising the price of ten thousand boats by loading and saving each is slow. One statement does it:"),
      code("A bulk update", `
@Modifying(clearAutomatically = true, flushAutomatically = true)
@Query("update Boat b set b.places = b.places + 1 where b.places < :max")
int widen(@Param("max") int max);`),
      text("Such a statement passes by the objects in memory. We loaded a boat with 1 place, ran the update, and the object still said 1. Only a fresh load said 2. `clearAutomatically` empties the store afterwards, so that the next load asks the database again. `flushAutomatically` first writes your open changes, so that they are not lost."),
      text("Bulk statements also skip `@Version`, cascades and entity events. If you rely on them, you must do that work yourself."),
      heading("Two people, one boat"),
      text("Olga and Tom open the same boat. Olga saves 50 places, then Tom saves 60. Without care, Olga's change is gone and nobody knows."),
      text("The field with `@Version` prevents it. Each update raises the number and asks for the old one:"),
      code("What JPA sends", `
update boat set name=?,pier_id=?,places=?,version=? where id=? and version=?`),
      text("Tom's old version no longer matches, and the save ends with `ObjectOptimisticLockingFailureException`. This is called optimistic locking: nobody waits, and a conflict is reported."),
      text("For this to work across a web form, the version must travel with it. Put it into a hidden field and compare it when the form comes back. If you only load the boat and change it, you always hold the newest version, and Tom wins silently after all."),
      text("What do you tell Tom? \"Somebody changed this boat in the meantime\" and the new values. Do not repeat the save blindly, or you rebuild the old mistake by hand. For small steps such as \"one place less\", a retry of the whole method is right, because it reads again."),
      heading("When waiting is better"),
      text("The last free berth is wanted by many at once. With optimistic locking, most of them fail and try again. Here a real lock is calmer:"),
      code("One after the other", `
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select b from Boat b where b.id = :id")
Optional<Boat> lockById(@Param("id") Long id);`),
      text("It adds `for update` to the question. Everybody else who asks in the same way waits until your transaction ends. So keep it short, never call another service meanwhile, and always lock several rows in the same order. Otherwise two transactions wait for each other forever, and the database must end one of them."),
      text("Often there is an even simpler guard: a unique rule in the database, for example \"one booking per berth and day\". It holds even when a colleague forgets the lock."),
      note("JPA is good at changing a few objects with rules. For reports over millions of rows, use plain SQL with `JdbcClient`. Both can live in the same program and the same transaction."),
    ],
    check: {
      question: "A bulk update has run, but an object that was loaded before still shows the old value. Why?",
      options: ["The update is executed only at the end of the program", "The version number was too high", "The query was not sorted", "The statement went straight to the database, and the object in memory was not touched"],
      answer: 3,
      why: "The persistence context does not notice bulk statements. Clear it and load again.",
    },
  },
  {
    slug: "jdbc-beyond-the-basics",
    title: "JDBC beyond the basics",
    summary: "Write thousands of rows quickly, read millions without filling the memory, call database functions, and react to each kind of error.",
    level: "advanced",
    minutes: 10,
    body: [
      text("JPA is one way to the database. The other is plain SQL with a thin helper. JDBC is the Java standard for sending SQL. `JdbcClient` and the older `JdbcTemplate` take the dull parts away: opening, closing and translating errors. This lesson shows what comes after `select` and `insert`."),
      text("The results come from PostgreSQL 18. You need `spring-boot-starter-jdbc` and the driver of your database."),
      heading("Ask for the new number"),
      code("Insert and get the id", `
public long add(String name, int places) {
    var keys = new GeneratedKeyHolder();
    db.sql("insert into boat (name, places) values (?, ?)")
        .param(name).param(places)
        .update(keys, "id");
    return keys.getKeyAs(Long.class);
}`),
      text("`db` is a `JdbcClient`, and the database counts the ids. Never ask for the highest id afterwards. Another user may have added a boat in between, and you would get their number."),
      heading("Many rows in one trip"),
      text("Each statement is a journey to the database and back. A batch sends many rows on one journey:"),
      code("Batches of 500", `
public void addTrips(List<Trip> trips) {
    jdbc.batchUpdate("insert into trip (boat_id, hours) values (?, ?)", trips, 500,
        (statement, trip) -> {
            statement.setLong(1, trip.boat());      // counting begins at 1
            statement.setInt(2, trip.hours());
        });
}`),
      text("This is still a method of `JdbcTemplate`, which Boot provides beside the client. We wrote 20,000 trips. One by one took more than 4 seconds, and in batches it took 0.3 seconds. That was on one machine. With a real network between, the difference is larger."),
      text("Put `@Transactional` around it. Without it, a mistake in batch 30 leaves the first 29 in the table."),
      heading("Read a large table"),
      text("`list()` puts every row into memory. For an export of millions of rows, handle them one by one:"),
      code("A stream that must be closed", `
@Transactional(readOnly = true)
public long sumHours() {
    try (var hours = db.sql("select hours from trip").withFetchSize(1000)
            .query(Integer.class).stream()) {
        return hours.mapToLong(h -> h).sum();
    }
}`),
      text("Three things belong together. The stream reads row by row. The fetch size tells the driver to bring 1000 rows at a time. And the PostgreSQL driver obeys it only inside a transaction. Without one, it loads the complete result first, and your careful stream helps nothing."),
      text("Close the stream, here with `try`. Otherwise the connection stays borrowed. The example only shows the reading. A sum itself is a job for the database: `select sum(hours) from trip`."),
      heading("Functions and procedures"),
      text("Some companies keep rules inside the database. A function returns a value and fits into a normal query. For a procedure with output values there is a helper:"),
      code("Two calls", `
BigDecimal fee = db.sql("select harbour_fee(?, ?)")
    .param(boat).param(nights).query(BigDecimal.class).single();

var retire = new SimpleJdbcCall(jdbc).withProcedureName("retire");
Map<String, Object> result = retire.execute(Map.of("p_boat", boat));`),
      text("The second call gave `{p_trips=40000}`, the number of deleted trips. The helper asks the database for the names and types of the parameters. With PostgreSQL we needed `?escapeSyntaxCallMode=callIfNoReturn` at the end of the address. Otherwise the driver treats the procedure as a function and fails with \"retire(bigint) is a procedure\"."),
      heading("An empty value needs a type"),
      text("`param(null)` worked for `update boat set last_repair = ?`, because the column tells the type. In `where ? is null` there is no column, and PostgreSQL refused the statement. Then name the type: `new SqlParameterValue(Types.VARCHAR, null)`, or write `?::text` in the SQL."),
      heading("Errors with a meaning"),
      text("Each database has its own error numbers. Spring turns them into a family of exceptions under `DataAccessException`. All are unchecked, so nothing forces you to catch them. The members differ in what you can do:"),
      list(
        "`DuplicateKeyException`: a unique value exists already. Tell the user, \"this name is taken\", with status 409.",
        "`DataIntegrityViolationException`, its parent: also an empty needed column, a broken foreign key, a failed check or a text that is too long. Mostly your validation has a gap.",
        "`EmptyResultDataAccessException`: `single()` found no row. Use `optional()` if that is normal.",
        "`BadSqlGrammarException`: a wrong word in the SQL. This is a bug, and no repetition helps.",
        "`CannotAcquireLockException` and other kinds of `PessimisticLockingFailureException`: two transactions were in each other's way. Run the whole transaction again.",
        "`QueryTimeoutException`: the statement was too slow. Ask the database how it runs it, with `explain`.",
        "`CannotGetJdbcConnectionException`: no connection. This is a case for the alarm and not for the user.",
      ),
      text("We provoked the first six, and the names came exactly so."),
      note("Catch such an exception outside the transaction. In PostgreSQL, one failed statement spoils the rest of the transaction, and every further question in it is refused."),
      text("Do not check first and insert then: \"is the name free? then save\". Between the two steps another user can be faster. Insert, and handle the `DuplicateKeyException`. The unique rule in the table is the only judge."),
      heading("See what is sent"),
      code("application.properties, for searching a fault", `
logging.level.org.springframework.jdbc.core.JdbcTemplate=debug
logging.level.org.springframework.jdbc.core.StatementCreatorUtils=trace`),
      text("The first line prints each SQL text. The second prints each value behind a question mark. Values can be personal data, so never leave `trace` on in production."),
      text("In old projects you meet small classes that extend `SqlUpdate` or `MappingSqlQuery`, one per statement. They do the same as one line with the client."),
    ],
    check: {
      question: "A program adds a boat and then reads `select max(id) from boat` to learn its number. What is wrong?",
      options: ["`max` does not work with numbers from a sequence", "The query is too long", "Another user can add a boat between the two statements", "The boat is not yet in the table"],
      answer: 2,
      why: "Under load you sometimes get a foreign number. Let the insert itself return the key.",
    },
  },
  {
    slug: "transactions-that-meet",
    title: "Transactions that meet",
    summary: "See what happens when one transactional method calls another, what isolation really prevents, and when a timeout counts.",
    level: "advanced",
    minutes: 12,
    body: [
      text("You know the basic promise: a transaction happens completely or not at all. `@Transactional` at a method opens one, commits at the end and rolls back after an unchecked exception. That is one the compiler does not force you to catch, such as `IllegalStateException`. This lesson looks at the harder moments, when two transactions meet. All results come from a small test with PostgreSQL 18."),
      heading("A method calls a method"),
      text("The desk saves a boat and then asks another bean, the journal, to write a note. Both methods are transactional. What does the second one do with the transaction that is already running? You choose with `propagation`:"),
      list(
        "`REQUIRED`: join it, or open one if there is none. This is the default.",
        "`REQUIRES_NEW`: put the first one aside and open a separate one.",
        "`NESTED`: stay in the first, but set a savepoint, a mark to which one can go back.",
        "`MANDATORY`: join it, and refuse if there is none.",
        "`SUPPORTS`, `NOT_SUPPORTED` and `NEVER`: take it if it is there, put it aside, or refuse it. You rarely need them.",
      ),
      heading("The caught error that is not gone"),
      code("The desk is generous", `
@Transactional
public void save(String name) {
    insertBoat(name);
    try {
        journal.write(name);          // throws "journal full"
    } catch (IllegalStateException e) {
        log.warn("no note: {}", e.getMessage());
    }
}`),
      text("The idea is clear: a missing note must not stop the boat. We ran it with the three main settings at `journal.write`:"),
      code("What was in the tables afterwards", `
REQUIRED      boat 0  note 0   UnexpectedRollbackException
REQUIRES_NEW  boat 1  note 0
NESTED        boat 1  note 0`),
      text("With `REQUIRED` both share one transaction. The exception passed the border of the journal, and there Spring marked the whole transaction as \"only rollback\". Your `catch` came too late. At the end, the desk wanted to commit and got the exception \"Transaction rolled back because it has been marked as rollback-only\". When you see this text, look for an error that somebody caught and hid."),
      heading("Separate or nested?"),
      text("Now the other way round. The note succeeds, and afterwards the desk itself fails:"),
      code("The outer method fails", `
REQUIRES_NEW  boat 0  note 1
NESTED        boat 0  note 0`),
      text("A separate transaction is finished and stays. That is right for a record of attempts: \"Ida tried to pay, and it failed\". The nested one belongs to the outer and disappears with it. That is right for an optional part."),
      text("`NESTED` works with plain JDBC. With JPA it is refused by default, because the objects in memory can not be set back to the savepoint."),
      note("`REQUIRES_NEW` holds two database connections at once: the first one waits, the second one works. We gave the pool three connections and started three such calls together. All three failed, because each held one and waited for a second. So use it rarely, and make the pool larger than the number of threads that do this."),
      heading("Refuse to run alone"),
      text("Some methods make sense only as part of something bigger, for example \"take the money from this account\". With `MANDATORY` a call without a transaction stops with \"No existing transaction found for transaction marked with propagation 'mandatory'\". So a forgotten annotation at the caller is found on the first day."),
      heading("What others can see"),
      text("Two transactions run side by side. Isolation says how much one sees of the other. We read the same data twice in one transaction. Between the two moments, another one changed a boat from 2 to 4 places and added a big boat:"),
      code("Places of one boat / number of big boats", `
READ_COMMITTED    first 2/0   then 4/1
REPEATABLE_READ   first 2/0   then 2/0`),
      text("Three effects have names:"),
      list(
        "Dirty read: you see what the other has not committed yet. PostgreSQL never allows it, even if you ask for `READ_UNCOMMITTED`.",
        "Non-repeatable read: the same row has another value at the second look. This was the 4.",
        "Phantom: the same question finds additional rows. This was the big boat.",
      ),
      text("`READ_COMMITTED` is the usual default. It is fine for short work on single rows. For a report that asks several questions and must fit together, use `@Transactional(isolation = Isolation.REPEATABLE_READ, readOnly = true)`."),
      heading("The rule that both checked"),
      text("Two skippers are on duty, and one must always stay. Both press \"I go home\" in the same second. Each transaction counts two people, finds that enough, and removes its own. With `REPEATABLE_READ`, nobody was on duty afterwards. Each had changed only its own row, so no conflict was seen. This is called write skew."),
      text("With `SERIALIZABLE`, the result must be as if both had run one after the other. One of the two got a `CannotAcquireLockException`, and one skipper stayed. Such an error is part of the plan. Run the whole transaction again, a few times at most. A simpler way for this case is to lock the rows that you count."),
      heading("Time limits and read only"),
      list(
        "`timeout = 1` limits the seconds. A slow statement was cancelled with a `QueryTimeoutException`. But Spring looks at the clock only when you use the database. A method that slept 1.5 seconds and then ended was committed without any complaint.",
        "`readOnly = true` helps the database and guards you. An `insert` with JDBC was refused with \"cannot execute INSERT in a read-only transaction\". With JPA it is quieter: we loaded a boat, changed a field, and the change was lost without any message.",
        "Isolation, timeout and `readOnly` count only for the method that opens the transaction. We called a method with `timeout = 1` inside one with 10 seconds. The inner limit was ignored, without a warning.",
      ),
      heading("A border inside a method"),
      text("Sometimes only the middle of a method should be a transaction. Prepare first, save, then call another service. For this there is a template:"),
      code("Only the part in the middle", `
Photo small = shrink(photo);                         // slow, no transaction
long id = tx.execute(status -> store.save(small));   // short, all or nothing
printer.print(id);                                   // slow, after the commit`),
      text("`tx` is a `TransactionTemplate`, which Boot provides as a bean. It also has no trouble with calls inside the same class, because no proxy is involved."),
      text("In old XML files the rules are written as text, such as `PROPAGATION_REQUIRES_NEW,ISOLATION_SERIALIZABLE,-PaymentFailed`. The minus means: roll back for this exception. A plus means: commit in spite of it. Today these are `rollbackFor` and `noRollbackFor`."),
    ],
    check: {
      question: "The outer method catches the exception of an inner `REQUIRED` method and goes on. What happens at the end?",
      options: ["Everything is saved, because the exception was caught", "Only the inner part is rolled back", "The outer method runs a second time", "The commit fails, and everything is rolled back"],
      answer: 3,
      why: "Both share one transaction. It was marked for rollback when the exception left the inner method.",
    },
  },
  {
    slug: "answers-kept-for-a-while",
    title: "Answers kept for a while: caching",
    summary: "Let Spring remember the result of a slow method, choose the right key, and throw old answers away in time.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("The harbour asks a weather service for the wind. The answer takes a second and changes once an hour. Two hundred visitors ask for the same thing. Why call the service two hundred times? Keep the first answer for a while. This store is called a cache."),
      heading("One annotation"),
      text("Add `spring-boot-starter-cache` and the library Caffeine, a cache in the memory of your program. Switch it on with `@EnableCaching`."),
      code("Weather.java", `
@Service
public class Weather {
    @Cacheable("forecast")
    public Forecast forDay(String day) {
        return service.ask(day);      // slow
    }
}`),
      text("The first call for \"monday\" runs the method and stores the result under the key \"monday\". The second call does not enter the method at all. Spring stands in front as a proxy and gives the stored answer."),
      code("application.properties", `
spring.cache.cache-names=forecast,prices
spring.cache.caffeine.spec=maximumSize=500,expireAfterWrite=10m`),
      text("The second line is the important one. Without a cache library, Boot uses a simple map. It never forgets and grows until the memory is full. So always set a size and an age. The age is a question to the business: \"How old may the wind be?\""),
      heading("The key"),
      text("By default, all parameters together form the key. That is wrong as soon as one of them does not influence the result:"),
      code("Choose the key yourself", `
@Cacheable(cacheNames = "prices", key = "#boat + ':' + #hours", condition = "#hours < 10")
public int price(String boat, int hours, String askedBy) { ... }`),
      text("In our test, Ida and Tom asked for the same boat and time, and the method ran once. Without the `key`, it would run once per person."),
      text("The other direction is dangerous. If the result does depend on the person, but the key does not contain the person, Tom sees the data of Ida. So ask for each cached method: what can change the answer? The user, the language, the rights, the time? All of it must be in the key. If this gets long, do not cache here."),
      text("`condition` is asked before the call and decides whether the cache is used at all. `unless` is asked afterwards and can see the result: `unless = \"#result == null\"`. Use it, otherwise \"nothing found\" is remembered too, and a new boat stays invisible for ten minutes."),
      heading("Throw away"),
      text("When the data changes, the old answer must go:"),
      code("After a change", `
@CacheEvict(cacheNames = "prices", allEntries = true)
public void changePrices(PriceList list) { ... }`),
      text("`allEntries` empties the whole cache. That is crude, but it is right more often than a clever single key. There is also `@CachePut`, which always runs the method and stores the new result."),
      text("The removal happens after the method and, by default, not after the commit. Between the two moments, another request may read the old row and store it again. For prices, let the age limit repair this. For balances and permissions, do not cache."),
      heading("Many at the same moment"),
      text("The answer has just expired, and fifty requests arrive together. All of them find nothing and call the slow service. With `sync = true` only one goes, and the others wait for its result:"),
      code("Only one asks", `
@Cacheable(cacheNames = "forecast", sync = true)
public Forecast forDay(String day) { ... }`),
      text("Five threads at once led to one call in our test. This works within one program. It can not be combined with `unless`."),
      heading("Where the proxy does not help"),
      text("The usual rule applies: a call from inside the same class goes past the cache. Our method `viaSelf`, which called `forDay` of its own object, asked the service again, although the answer was stored. Put the cached method into its own class. That is cleaner anyway: one class talks to the outside, another one thinks."),
      text("A second surprise: Caffeine gives everybody the same object. If one caller sorts the returned list, all others see it sorted. Return records and unchangeable lists."),
      heading("One program or several"),
      text("Caffeine lives in one program. With three copies there are three caches, and they may disagree until the age limit. An evict reaches only its own copy."),
      text("Redis, a store that runs as its own server, is shared by all copies. With `spring-boot-starter-data-redis` and `spring.cache.type=redis`, the same annotations use it. The price: each hit is a trip through the network, objects must be turned into bytes, and Redis can be down. Set an age here too, with `spring.cache.redis.time-to-live=10m`. When you change the form of a class, old entries may no longer fit. A new cache name with a number, such as `forecast-v2`, avoids the trouble."),
      heading("Is it worth it?"),
      text("Measure before and after. The interesting number is the share of hits. Add `recordStats` to the Caffeine line, and Actuator can show hits and misses. A cache with 5 percent hits only costs memory and trust."),
      text("Ask also whether the slow thing can be made fast. A missing index in the database is a better cure than a cache that hides it."),
      note("A cache is a promise to be wrong for a while. Write down for how long, and let someone from the business agree."),
    ],
    check: {
      question: "A method returns \"my bookings\" for the logged-in user, takes no parameter, and gets `@Cacheable`. What goes wrong?",
      options: ["Nothing, the cache knows the user", "Everybody gets the bookings of the first person who asked", "The method is called twice", "The program does not start"],
      answer: 1,
      why: "Without parameters there is only one key for all. The user must be in the key, or better, this method stays without a cache.",
    },
  },
  {
    slug: "aspects-with-precision",
    title: "Aspects with precision",
    summary: "Choose exactly which calls an aspect touches, report slow methods, add an ability to finished classes, and see how proxies arise.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Caching, transactions and background work use the same trick: an object stands in front of yours and does something extra. It is called a proxy. An aspect is your own extra. It has two parts: the advice, which is the code to run, and the pointcut, which is the rule for where it runs."),
      text("You need the starter `spring-boot-starter-aspectj`. In older projects it is named `spring-boot-starter-aop`."),
      heading("Report slow methods"),
      code("SlowCalls.java", `
@Aspect
@Component
class SlowCalls {
    static final long LIMIT_MS = 50;

    @Pointcut("within(harbour..*) && bean(*Service)")
    void services() {}

    @Around("services()")
    Object watch(ProceedingJoinPoint call) throws Throwable {
        long start = System.nanoTime();
        try {
            return call.proceed();
        } finally {
            long ms = (System.nanoTime() - start) / 1_000_000;
            if (ms > LIMIT_MS) {
                log.warn("slow: {} {} ms", call.getSignature().toShortString(), ms);
            }
        }
    }
}`),
      text("`@Around` surrounds the call. `proceed()` runs the real method. If you forget it, the method never runs. If you do not return its result, the caller gets `null`."),
      text("We called one method with 10 and with 60 milliseconds of work. Only the second appeared: `slow: FuelService.fill(..) 60 ms`. Silence for the normal case is important. A line for every call is a log that nobody reads."),
      text("The empty method with `@Pointcut` gives the rule a name. Other aspects can use it as `SlowCalls.services()`. So the sentence \"what counts as a service\" stands in one place."),
      heading("The words of a pointcut"),
      list(
        "`execution(public * harbour..*.save*(..))`: methods by their form. The first star is any return type, `..` in a package means \"and below\", and `(..)` means any parameters.",
        "`within(harbour.repair..*)`: everything in these classes.",
        "`bean(*Service)`: beans by their name. This word exists only in Spring.",
        "`@annotation(harbour.Audited)`: methods that carry this annotation.",
        "`args(boat, litres)`: calls with fitting values. It also hands the values to the advice.",
        "`&&`, `||` and `!`: and, or, not.",
      ),
      text("Begin every rule with your own package, for example `within(harbour..*) && ...`. We once left this out. The rule then also hit a final class inside Boot, and the program refused to start."),
      text("Prefer an annotation when somebody must be able to see the effect at the method. Prefer names and packages for things that hold everywhere. A rule such as `execution(* harbour..*.delete*(..))` breaks silently when a colleague chooses the name `remove`."),
      heading("Decided once or at every call"),
      text("Most of these words can be judged from the class alone. Spring does this once, while it builds the proxy. Methods that do not fit cost almost nothing later. Such a pointcut is called static."),
      text("`args` may need the real values, so it can be asked again at every call. That is a dynamic pointcut. Always combine it with a static one, so that few calls reach the question:"),
      code("Values from the call", `
@Before("SlowCalls.services() && args(boat, litres)")
void note(String boat, int litres) {
    if (litres > 40) log.info("big order: {} for {}", litres, boat);
}`),
      text("The names in `args` are the parameters of the advice. Their types belong to the rule: a method with two texts is not touched."),
      heading("Give finished classes a new ability"),
      text("Some boats, pumps and counters should be closed for repairs. You could write a field and three methods into each class. An aspect can add them from outside. This is called an introduction, or a mixin."),
      code("The ability and its state", `
public interface Lockable {
    void lock();
    void unlock();
    boolean isLocked();
}
// LockState implements Lockable with one volatile boolean field

@Aspect
@Component
class Locking {
    @DeclareParents(value = "harbour.*Service", defaultImpl = LockState.class)
    static Lockable mixin;

    @Before("execution(public * harbour.*Service.*(..)) && this(lock)")
    void refuse(Lockable lock) {
        if (lock.isLocked()) throw new IllegalStateException("closed for repairs");
    }
}`),
      text("`@DeclareParents` says: all these services are also `Lockable`, and `LockState` does the work. `this(lock)` hands the proxy to the advice. In use, you cast:"),
      code("Close one service", `
((Lockable) fuelService).lock();
fuelService.price();              // IllegalStateException: closed for repairs`),
      text("Each proxied object gets its own `LockState`. In our test `fuelService` was locked, and `berthService` was not."),
      text("The limit is easy to miss. Only the object that Spring hands out has the new ability. `new FuelService()` is not `Lockable`, and neither is an entity that JPA builds. The compiler can not help either, because it knows nothing of the cast. So use an introduction for a rare tool. For normal needs, a field of type `LockState` in the class is clearer."),
      heading("Where proxies come from"),
      text("While Spring starts, each finished bean passes a row of helpers of the type `BeanPostProcessor`. Each may look at the bean, or give back another object in its place. We wrote one that only looks:"),
      code("StartReport.java", `
@Component
class StartReport implements BeanPostProcessor {
    @Override
    public Object postProcessBeforeInitialization(Object bean, String name) {
        if (name.endsWith("Service")) System.out.println("before " + bean.getClass());
        return bean;
    }
    @Override
    public Object postProcessAfterInitialization(Object bean, String name) {
        if (name.endsWith("Service")) System.out.println("after " + bean.getClass());
        return bean;
    }
}`),
      code("Class names, shortened", `
before FuelService
after FuelService$$SpringCGLIB$$0`),
      text("Between the two moments, another helper had exchanged the object for a proxy. That is the whole secret of `@Transactional`, `@Async` and `@Cacheable`. Return the bean at the end. And let such a helper need no other beans, because they would be built too early and miss their own proxies."),
      heading("Two kinds of proxy"),
      list(
        "By interface: the JDK builds an object that implements the same interface. It is not of your class.",
        "By subclass: the library CGLIB builds a child of your class. This is the default in Boot, also when there is an interface.",
      ),
      text("A child can not override `final` methods. Spring warned us at the start: \"Public final method ... cannot get proxied via CGLIB\". Such a call goes past the advice and runs on the empty shell. In our test it returned `null` for a field that was set, and the normal method beside it returned the right text. A `final` class can not be proxied in this way at all. Records are always final."),
      text("Putting aspects into classes is called weaving. Spring weaves at run time, with proxies. The tool AspectJ can also weave while compiling or while loading classes. Then `private` methods, inner calls and `new` objects are reached too, at the price of a more complicated build. Few projects need it."),
      note("An aspect is invisible in the code that it changes. Write few of them, for things that are truly the same everywhere, and give each a test that shows it is active."),
    ],
    check: {
      question: "A pointcut is `bean(*Service)`. A colleague renames the class `FuelService` to `FuelDesk`. What happens to the slow report for it?",
      options: ["The compiler reports an error", "Spring refuses to start", "It stops without any message", "It goes on, because Spring remembers the old name"],
      answer: 2,
      why: "The bean name changes with the class name, and the rule no longer fits. A test that expects the aspect would show it.",
    },
  },
  {
    slug: "the-security-filter-chain",
    title: "The security filter chain from inside",
    summary: "Follow a request through the filters of Spring Security, write rules in the right order, and know what each refusal means.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("You add `spring-boot-starter-security` and start the program. Suddenly every page wants a login. Nobody touched the controllers. How is that possible?"),
      text("A web server lets filters look at a request before it reaches your code. Spring Security is a chain of such filters. Each has one small job, and each can stop the request."),
      text("Two words first. Authentication answers \"who are you?\" Authorization answers \"may you do this?\" The first comes earlier and fails with 401 or a login page. The second fails with 403."),
      heading("The stations"),
      text("We printed the chain of a typical program with a login form. These are the important stations, in order:"),
      steps(
        "`SecurityContextHolderFilter`: fetches the known user from the session and puts it where all code of this request can find it.",
        "`HeaderWriterFilter`: adds protective headers to the answer.",
        "`CsrfFilter`: refuses changing requests that do not carry a secret token of our own page.",
        "`LogoutFilter`: handles `/logout`.",
        "`UsernamePasswordAuthenticationFilter`: handles the submitted login form.",
        "`RememberMeAuthenticationFilter`: knows returning visitors by a cookie.",
        "`AnonymousAuthenticationFilter`: whoever is still unknown gets the role of a guest.",
        "`ExceptionTranslationFilter`: turns a refusal into a redirect to the login page or a 403.",
        "`AuthorizationFilter`: asks your rules, at the very end.",
      ),
      text("The order explains many riddles. A POST without the token got 403 in our test, even with the right password, because filter 3 stands before filter 5."),
      note("When something is refused and you do not know why, set `logging.level.org.springframework.security=debug`. The log names the filter and the reason."),
      heading("Your rules"),
      code("SecuritySetup.java", `
@Bean
SecurityFilterChain pages(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(rules -> rules
            .requestMatchers("/", "/css/**").permitAll()
            .requestMatchers("/office/**").hasRole("OFFICE")
            .anyRequest().authenticated())
        .formLogin(Customizer.withDefaults())
        .logout(out -> out.logoutSuccessUrl("/"))
        .build();
}`),
      text("The rules are read from top to bottom, and the first match decides. So write the special ones first. If a pattern for all paths with `permitAll` stood on top, nothing below it would ever be asked."),
      text("Always end with `anyRequest()`. The safest ending is `denyAll()`: a new page is closed until somebody opens it on purpose. `authenticated()` is the usual compromise."),
      text("`hasRole(\"OFFICE\")` looks for the authority `ROLE_OFFICE`. The prefix is added for you. `hasAuthority(\"ROLE_OFFICE\")` takes the text as it is. Mixing the two is a classic reason for a 403 that nobody understands."),
      text("Roles can include others. This bean says that the office may do all that a skipper may do:"),
      code("A small hierarchy", `
@Bean
static RoleHierarchy roles() {
    return RoleHierarchyImpl.withDefaultRolePrefix().role("OFFICE").implies("SKIPPER").build();
}`),
      heading("Two doors, two chains"),
      text("People use pages with a login form. Programs use `/api/` with a login in each request. These need different rules, so make two chains:"),
      code("The door for programs", `
@Bean
@Order(1)
SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http.securityMatcher("/api/**")
        .authorizeHttpRequests(rules -> rules.anyRequest().hasRole("SKIPPER"))
        .httpBasic(Customizer.withDefaults())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(csrf -> csrf.disable())
        .build();
}`),
      text("For each request, exactly one chain is used: the first whose `securityMatcher` fits. The chain without a matcher takes the rest, so it must come last."),
      text("Here CSRF protection is off, and that is right only for this door. CSRF means that a foreign page makes your browser send a request, and the browser adds your cookie by itself. A program that sends its login itself in each request has no such cookie. For pages with a session, leave the protection on. Thymeleaf puts the token into each form if you use `th:action`."),
      text("An unknown caller got 401 at `/api/me`, but a redirect to `/login` at the pages. A program can not fill in a form, so this difference is useful."),
      heading("Back to where you wanted to go"),
      text("A guest opens `/trips/mine`, is sent to the login, and afterwards lands on `/trips/mine` again and not on the start page. The chain keeps the refused address in the session. In our test the login answered with a redirect to `/trips/mine?continue`."),
      text("A wrong password and an unknown name both lead to `/login?error`, with the same text. This is on purpose. A message \"this user does not exist\" would help a stranger to collect names."),
      heading("The user in your code"),
      code("Who is it?", `
@GetMapping("/me")
String me(Authentication who) {
    return who.getName() + " " + who.getAuthorities();
}`),
      text("The user is bound to the thread of the request. In a method with `@Async` or in a timer there is none. Hand over the name as a parameter."),
      text("Since version 7, the list of authorities also holds entries such as `FACTOR_PASSWORD`. They note how somebody proved their identity, which helps with logins in two steps. If your code expects only roles in this list, filter it."),
      heading("Headers and HTTPS"),
      text("Without any work from you, the answers carry `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` and `Cache-Control: no-store`. They stop guessing of types, embedding in foreign pages, and copies in the cache of the browser."),
      text("Everything must run over HTTPS, and not only the login page. Old projects switch back to HTTP after the login \"for speed\". Then the session cookie travels in clear text, and whoever reads it is logged in too. Mark the cookie so that the browser never sends it over HTTP: `server.servlet.session.cookie.secure=true`."),
      heading("Hide, but do not rely on it"),
      text("In a template you can show a link only to some people. With the extra library `thymeleaf-extras-springsecurity6`, you write `sec:authorize=\"hasRole('OFFICE')\"` at the tag. This is politeness and not protection. The address still exists, and the rule in the chain must stand."),
    ],
    check: {
      question: "The first rule opens all paths with `permitAll()`. Below it stands a rule that `/office/` needs a role. Who can open `/office/list`?",
      options: ["Only people with the role", "Nobody, because the rules contradict each other", "Everybody, because the first matching rule decides", "Everybody who is logged in"],
      answer: 2,
      why: "Rules are read from top to bottom. The broad one belongs at the end.",
    },
  },
  {
    slug: "passwords-sessions-remember-me",
    title: "Passwords, sessions and \"remember me\"",
    summary: "Store passwords so that a thief can not use them, protect the session after the login, and keep visitors known for weeks.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Three things decide whether a login is safe: how the password is stored, how the browser stays known afterwards, and what happens when somebody ticks \"remember me\". Spring Security has good defaults for all three. You should know them, because old projects have others."),
      heading("Never store a password"),
      text("Store something from which the password can not be calculated back. A function that works in only one direction is called a hash. But not every hash fits. MD5 and SHA-256 were made to be fast. A thief with a stolen table can try billions of guesses per second."),
      text("For passwords you need a slow hash with a salt. The salt is a random text that is mixed into each password. So two people with the same password have different entries, and the thief can not prepare a table in advance. In very old examples, one common salt serves all users, or the user name is the salt. Both are weak."),
      code("The encoder of choice", `
@Bean
PasswordEncoder encoder() {
    return PasswordEncoderFactories.createDelegatingPasswordEncoder();
}`),
      text("Encoding `quiet-water` twice gave two different texts:"),
      code("Same password, two entries", `
{bcrypt}$2a$10$HYPAMNqfXptEq2wFvMbSHOPWJspSCODe6TtGz5Pw5cWcOYhNyWg7W
{bcrypt}$2a$10$oFbO9Au4tcD22ROVXdEdtOB4v1HgS/nVYDiKB70aC6IyOzcV3Ob4i`),
      text("The word in curly brackets names the method. `10` is the strength, and the salt follows it. So everything needed for the check is in the entry, and you store no salt yourself. To check, never encode and compare. Call `encoder.matches(typed, stored)`."),
      text("Each step of the strength doubles the work. On our machine, one check took 65 milliseconds with strength 10, 259 with 12 and 1016 with 14. The advice of the project is to choose a value that takes about one second on your own server. Keep in mind that each login costs this time too."),
      text("bcrypt reads at most 72 bytes. Spring refuses longer passwords with an error, so limit the field in the form."),
      heading("Users in the database"),
      code("Tables and a manager", `
create table users (username varchar(50) primary key,
                    password varchar(500) not null, enabled boolean not null);
create table authorities (username varchar(50) not null references users,
                          authority varchar(50) not null, unique (username, authority));`),
      code("The bean", `
@Bean
JdbcUserDetailsManager users(DataSource db) {
    var users = new JdbcUserDetailsManager(db);
    users.setEnableUpdatePassword(true);
    return users;
}`),
      text("If your own table looks different, write a `UserDetailsService`. It has one method, `loadUserByUsername`, which returns name, stored password, roles and whether the account is locked. Users that are written into the code, `InMemoryUserDetailsManager`, are fine for a demo and for nothing else."),
      heading("Renew old entries without asking anybody"),
      text("You inherit a table with SHA-256 entries. You can not convert them, because you do not know the passwords. But at the next login, the user types it. That is the moment."),
      text("Mark the old entries once with their method, for example `{SHA-256}` in front. Then the encoder can check them. With `setEnableUpdatePassword(true)`, as above, Spring stores a new entry after a successful login. We watched it: before the login the row began with `{SHA-256}`, afterwards with `{bcrypt}`. After some months, lock the accounts that still have an old entry and offer them a new password by mail."),
      heading("After the login: the session"),
      text("HTTP forgets everything. So the server keeps the user in a session and gives the browser a cookie with a long random number. Whoever has the number is the user. This leads to three protections:"),
      list(
        "The number changes at the login. Otherwise an attacker could hand you a link with a number that they know, and wait until you log in. This trick is called session fixation. On our running server, the cookie `JSESSIONID` had a new value after the login.",
        "The cookie carries `HttpOnly`, so scripts in the page can not read it, and `Secure`, so it travels only over HTTPS.",
        "It ends. Boot's default is 30 minutes without activity. Change it with `server.servlet.session.timeout=15m`.",
      ),
      text("You can also limit how often one person is logged in: `.sessionManagement(s -> s.maximumSessions(1))`. When Ida logged in with a second browser, the first one got \"This session has been expired\". This is counted in the memory of one program."),
      text("If several copies of your program run, a session in the memory of one is unknown to the others. Spring Session moves it into Redis or a database, with `spring-boot-starter-session-data-redis` or `-session-jdbc`. Your code stays the same. What lies in a session must then be storable as bytes."),
      heading("Remember me"),
      text("A session ends in minutes or hours. For a visitor who comes back next week, there is a second cookie. The simple form contains the name, an end date and a signature. It needs no table, but a stolen cookie works until its end, and nobody notices."),
      text("The better form keeps a row in a table named `persistent_logins`, with the columns `username`, `series`, `token` and `last_used`:"),
      code("Two weeks, with a table", `
@Bean
PersistentTokenRepository tokens(DataSource db) {
    var tokens = new JdbcTokenRepositoryImpl();
    tokens.setDataSource(db);
    return tokens;
}
// in the chain:
.rememberMe(me -> me.tokenRepository(tokens)
    .tokenValiditySeconds((int) Duration.ofDays(14).toSeconds()))`),
      text("The cookie holds two random numbers: one for the series and one that changes at every use. If a thief copies the cookie and uses it, the numbers move on. When the real owner comes with the old one, the server sees a used number for a known series. That can only mean a copy. In our test this gave a `CookieTheftException`, and all rows of the user were deleted. So the thief is locked out as well."),
      text("Somebody who was only remembered has not typed a password today. So ask again before dangerous actions:"),
      code("Fresh login needed", `
.requestMatchers("/account/password").fullyAuthenticated()`),
      text("The remembered visitor was sent to the login page for this address, while the normal pages stayed open."),
      note("A login without a password, with a passkey from the phone or the security chip, is supported too, under the name WebAuthn. For new projects it is worth a look, because there is nothing left to steal from the table."),
    ],
    check: {
      question: "Why does a new bcrypt entry differ each time, although the password is the same?",
      options: ["The clock is part of the hash", "A new random salt is mixed in each time and stored in the entry", "bcrypt makes small mistakes on purpose", "The user name is mixed in"],
      answer: 1,
      why: "The salt stands in the entry itself. So `matches` can repeat the calculation with the same salt.",
    },
  },
  {
    slug: "rules-on-methods",
    title: "Rules on methods",
    summary: "Protect the business methods themselves, check the owner of the data, and test the rules without a browser.",
    level: "advanced",
    minutes: 9,
    body: [
      text("The filter chain protects addresses. But the question \"is this your trip?\" can not be answered from an address alone. And the same service may be called from a page, from an interface for programs and from a message. So the second lock sits at the method."),
      text("Switch it on with `@EnableMethodSecurity` at a configuration class. If you forget this line, the annotations below are only decoration. No error tells you."),
      heading("Before the method"),
      code("May this person ask at all?", `
@PreAuthorize("hasRole('OFFICE')")
public void refund(long tripId) { ... }

@PreAuthorize("hasRole('OFFICE') or #skipper == authentication.name")
public List<Trip> tripsOf(String skipper) { ... }`),
      text("The text is a SpEL expression. `#skipper` is the parameter, and `authentication` is the logged-in user. Ida may ask for the trips of Ida. When she asked for those of Tom, the method did not run, and an `AuthorizationDeniedException` came out. On a page this becomes a 403."),
      heading("After the method"),
      text("Sometimes the owner is known only when the data has been loaded:"),
      code("Look at the result first", `
@PostAuthorize("returnObject.skipper == authentication.name or hasRole('OFFICE')")
public Trip byId(long id) { ... }`),
      text("The method runs completely, and only then the result is held back. So use it for reading only. With a method that changes something, the change has already been made when the refusal comes."),
      text("`@PostFilter` removes elements from a returned list: `@PostFilter(\"filterObject.skipper == authentication.name\")`. It is handy for ten rows. For ten thousand, all are loaded and most are thrown away, and pages of 20 suddenly hold 3. Put the owner into the database question instead."),
      heading("Rules with a name"),
      text("Longer rules belong in a bean of their own:"),
      code("A rule that can be tested", `
@Component("tripRules")
class TripRules {
    private final TripRepository trips;
    TripRules(TripRepository trips) { this.trips = trips; }

    public boolean mayCancel(Authentication who, long tripId) {
        return trips.findById(tripId)
            .filter(t -> t.skipper().equals(who.getName()))
            .filter(t -> t.start().isAfter(LocalDateTime.now()))
            .isPresent();
    }
}

@PreAuthorize("@tripRules.mayCancel(authentication, #id)")
public void cancel(long id) { ... }`),
      text("An unknown trip gives `false`. So the caller learns nothing about which numbers exist."),
      text("If you repeat one expression in many places, make your own annotation:"),
      code("One word for the rule", `
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@PreAuthorize("hasRole('OFFICE')")
public @interface OfficeOnly {}`),
      text("Now `@OfficeOnly` stands at the methods. If the rule changes, one place changes."),
      heading("The hole in the wall"),
      text("The check sits in a proxy around your object. A call from inside the object does not pass it:"),
      code("This runs without any check", `
public void closeTrip(long id) {
    refund(id);          // same object, no proxy
}`),
      text("In our test, Ida could not call `refund`, but `closeTrip` did it for her. So protect the public methods that are the entrance, and not only the ones deep inside. Or move `refund` into another bean."),
      text("Private methods can not be protected at all. And a rule that is bound to names, as in old projects where a list says \"all methods that begin with delete\", breaks silently when somebody renames a method. An annotation at the method moves with it."),
      heading("Which layer checks what?"),
      list(
        "The chain: rough rules by address, such as \"`/office/` only for the office\". It also covers everything that nobody has thought of.",
        "The method: rules about the action and its owner.",
        "The database question: which rows are found at all. `findByIdAndSkipper(id, name)` finds nothing for a stranger, and so the answer is 404 instead of 403.",
      ),
      text("Use at least two of them. One forgotten line must not open everything."),
      heading("Test the rules"),
      text("Rules without tests are hopes. With `spring-boot-starter-security-test` you choose the user by annotation:"),
      code("Four lines per rule", `
@Test
@WithMockUser(username = "ida", roles = "SKIPPER")
void strangersTripIsRefused() {
    assertThatThrownBy(() -> trips.byId(2)).isInstanceOf(AccessDeniedException.class);
}

@Test
@WithMockUser(username = "olga", roles = "OFFICE")
void officeSeesAll() {
    assertThat(trips.byId(2).skipper()).isEqualTo("tom");
}`),
      text("The user does not need to exist in the database. Without the annotation, the call ends with \"An Authentication object was not found in the SecurityContext\". That is a good third test: a call without any user must fail."),
      text("For pages, write `mvc.get().uri(\"/trips/2\").with(user(\"ida\"))`, and for changing requests add `.with(csrf())`."),
      text("A timer or a message listener has no user either. If it calls a protected method, it gets the same error. Give such jobs their own unprotected entrance, which no controller uses, instead of inventing a super user."),
      note("Write the test for the refusal first. A test that only shows that the right person gets in would also pass if everybody got in."),
    ],
    check: {
      question: "`@PreAuthorize` is at the method `refund`, but a skipper can still trigger refunds through `closeTrip` in the same class. Why?",
      options: ["The role was written with a wrong prefix", "`@PreAuthorize` works only in controllers", "The method `refund` is public", "The inner call does not go through the proxy that checks the rule"],
      answer: 3,
      why: "Only calls from outside pass the proxy. Protect the entrance or move the method into another bean.",
    },
  },
  {
    slug: "login-through-someone-else",
    title: "Login through someone else",
    summary: "Understand the steps of an OAuth2 login, set it up in a few lines, and map the visitor to the roles of your program.",
    level: "advanced",
    minutes: 10,
    body: [
      text("\"Log in with your company account.\" The visitor jumps to another site, types the password there, and comes back known. Your program never sees the password. This idea is old. A first generation worked with tickets and had names such as CAS. Today the standard is OpenID Connect, built on OAuth2."),
      text("OAuth2 alone answers: may this program fetch data for that person? OpenID Connect adds the answer to: who is that person? For a login you want the second."),
      heading("Three players"),
      list(
        "The visitor with the browser.",
        "Your program, called the client.",
        "The provider, called the authorization server. It knows the passwords. It may be a service of a big company or a server of your own, such as Keycloak.",
      ),
      text("You register your program at the provider once. You get a client id and a client secret, and you name the address to which visitors may come back."),
      heading("The jump, step by step"),
      text("We built both sides and followed the redirects with `curl`:"),
      steps(
        "The visitor asks for `/me`. The program does not know them and redirects to `/oauth2/authorization/harbour`.",
        "From there it goes to the provider, with a long address:",
      ),
      code("Shortened and split", `
http://localhost:19000/oauth2/authorize?response_type=code&client_id=club-web
  &scope=openid profile&state=fRh5...&nonce=HWVi...
  &redirect_uri=http://127.0.0.1:18080/login/oauth2/code/harbour
  &code_challenge=23Xy...&code_challenge_method=S256`),
      steps(
        "The provider shows its login page. The password stays there.",
        "It sends the browser back to the `redirect_uri` with a short-lived `code`.",
        "Your program calls the provider directly, without the browser. It exchanges the code and its secret for tokens.",
        "One of them is the ID token. It is a signed note with facts about the visitor. Your program checks the signature, starts a normal session and redirects to `/me`.",
      ),
      text("Why the detour with a code? What passes through the browser can end up in the history and in logs. The code alone is worthless without the secret. The tokens never touch the browser."),
      text("The three random values guard against tricks. `state` makes sure that the answer belongs to a login which this browser started. `nonce` ties the ID token to this login. `code_challenge`, called PKCE, makes a stolen code useless for everyone else. Spring Security creates and checks them all without your help."),
      heading("The program"),
      code("application.yml", `
spring.security.oauth2.client:
  registration.harbour:
    client-id: club-web
    client-secret: \${CLUB_SECRET}
    scope: [openid, profile]
  provider.harbour:
    issuer-uri: http://localhost:19000`),
      code("The chain", `
@Bean
SecurityFilterChain chain(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(rules -> rules
            .requestMatchers("/").permitAll()
            .anyRequest().authenticated())
        .oauth2Login(Customizer.withDefaults())
        .build();
}`),
      text("The starter is `spring-boot-starter-security-oauth2-client`. `harbour` is a name that you choose. From `issuer-uri`, Spring reads a description of the provider with all other addresses. So the provider must be reachable when your program starts."),
      text("For some large providers, Google and GitHub among them, the addresses are built in, and the id and secret are enough. GitHub offers only OAuth2 without an ID token. There the user arrives as `OAuth2User` and not as `OidcUser`."),
      heading("Who came in?"),
      code("The facts about the visitor", `
@GetMapping("/me")
Map<String, Object> me(@AuthenticationPrincipal OidcUser user) {
    return Map.of("id", user.getSubject(), "from", user.getIssuer().toString());
}`),
      text("Such a fact is called a claim. The claim `sub`, the subject, is the fixed number of the person at this provider. Store this one, together with the issuer, as the key of your own user table. Do not use the mail address as the key. People change it, and at some providers it is not even checked."),
      heading("Whose job are the roles?"),
      text("After our login, the visitor had the authorities `OIDC_USER`, `SCOPE_openid` and `SCOPE_profile`. None of them says \"office\". The provider knows who somebody is. What they may do in the harbour is your decision, unless your company keeps groups at the provider."),
      code("Add our own roles", `
@Bean
GrantedAuthoritiesMapper mapper(Staff staff) {
    return given -> {
        var all = new HashSet<GrantedAuthority>(given);
        for (var g : given) {
            if (g instanceof OidcUserAuthority o
                    && staff.isOffice(o.getIdToken().getSubject())) {
                all.add(new SimpleGrantedAuthority("ROLE_OFFICE"));
            }
        }
        return all;
    };
}`),
      text("With this mapper, `hasRole(\"OFFICE\")` works as in the earlier lessons, in the chain and at methods."),
      heading("The way out"),
      text("Logging out of your program ends your session. The visitor is still logged in at the provider. One click on \"log in\", and they are back without a password. On a shared computer this is a surprise. `OidcClientInitiatedLogoutSuccessHandler` sends the browser to the logout page of the provider as well."),
      heading("Traps"),
      list(
        "The address to return to must match the registered one exactly: `http` or `https`, the port, and even `localhost` or `127.0.0.1`. Behind a proxy, set `server.forward-headers-strategy=framework`, otherwise the program builds an address with `http`.",
        "Two programs on `localhost` overwrite each other's cookie `JSESSIONID`, because cookies ignore the port. While testing, use two names or change the name of the cookie.",
        "An access token is meant for an interface, an ID token for your program. Do not accept an ID token as a ticket for your interface.",
        "Do not store tokens in the local storage of the browser. Let the server keep them in the session, as here.",
      ),
      note("This is the client side. If other programs come to you with a token, you are a resource server. That is another starter and another chain."),
    ],
    check: {
      question: "Why does the provider send only a code through the browser and not the tokens?",
      options: ["The browser is a place where values leak, and the code is useless without the secret and the PKCE value", "Tokens are too long for an address", "The browser can not read tokens", "The code is needed to choose the language"],
      answer: 0,
      why: "The exchange of the code for tokens runs directly between two servers.",
    },
  },
  {
    slug: "remote-calls-through-an-interface",
    title: "Remote calls through an interface",
    summary: "Share one Java interface between server and client over HTTP, and respect the network that hides behind it.",
    level: "advanced",
    minutes: 10,
    body: [
      text("For twenty years, Java programs have tried to make a call to another machine look like a normal method call. The techniques changed: RMI, Hessian, HTTP invoker, remote EJB. The wish stayed: an interface, and something behind it that travels. Spring removed its support for these old forms in version 6.0. The wish is fulfilled today by HTTP interfaces, with plain HTTP and JSON on the wire."),
      text("Two reasons ended the old way. Some of these protocols sent Java objects as raw bytes. Whoever reads such bytes from a stranger may build objects that do harm while they are being created. And only Java could take part."),
      heading("One interface, two sides"),
      code("The contract", `
public record Berth(String number, boolean free) {}

@HttpExchange(url = "/berths", accept = "application/json")
public interface BerthApi {
    @GetExchange("/{number}")
    Berth one(@PathVariable String number);

    @GetExchange
    List<Berth> all(@RequestParam boolean free);

    @PostExchange("/{number}/reservation")
    Berth reserve(@PathVariable String number, @RequestBody String boat);
}`),
      text("Put it into a small module of its own that contains nothing else. The server implements it:"),
      code("Server side", `
@RestController
class BerthController implements BerthApi {
    @Override
    public Berth one(String number) {
        return berths.find(number).orElseThrow(() -> new NoSuchBerth(number));
    }
    // all and reserve
}`),
      text("Spring reads the addresses from the interface. No second mapping is needed at the methods. The client gets an object that Spring creates:"),
      code("Client side, by hand", `
var http = RestClient.builder()
    .baseUrl("http://localhost:18092")
    .defaultStatusHandler(status -> status.value() == 404, (request, response) -> {
        throw new NoSuchElementException("no such berth: " + request.getURI().getPath());
    })
    .build();
var berths = HttpServiceProxyFactory.builderFor(RestClientAdapter.create(http)).build()
    .createClient(BerthApi.class);

Berth berth = berths.one("A-1");`),
      text("In a Boot program, `@ImportHttpServices` does the last step and gives you a bean."),
      text("Must both sides share the interface? No. The client may write its own with only the methods and fields that it needs. That is looser, because the server can add fields without asking. Share the module inside one team. Between teams, share a description such as OpenAPI."),
      heading("The call looks local, but it is not"),
      text("We asked for the same berth 200 times, one call after the other, on a single machine without a real network. It took 1276 milliseconds. One call that returned a list took about 4. Between two data centres the difference grows further."),
      text("So design remote methods differently from local ones:"),
      list(
        "Few and coarse. One call that brings all that a page needs, not ten small ones in a loop.",
        "Values instead of living objects. What arrives is a copy. Changing it changes nothing on the other side.",
        "Every call can fail in a third way. A local method returns or throws. A remote one can also leave you without knowing whether the work was done.",
      ),
      heading("Translate the errors"),
      text("Your business code should not know status codes. The handler above turns a 404 into an exception with a meaning. If the other side can not be reached, `RestClient` throws a `ResourceAccessException`. If it answers with another error, you get a `RestClientResponseException`. Catch them in one place, in a thin class between the interface and your services:"),
      code("A class of our own in front", `
@Service
class Berths {
    private final BerthApi remote;
    Berths(BerthApi remote) { this.remote = remote; }

    Optional<Berth> find(String number) {
        try {
            return Optional.of(remote.one(number));
        } catch (NoSuchElementException e) {
            return Optional.empty();
        } catch (ResourceAccessException e) {
            throw new HarbourUnreachable(e);
        }
    }
}`),
      text("This class is also the right place for time limits, a retry of reading calls, and a cached answer for bad days. In a test, you replace `BerthApi` by a few lines of Java, because it is only an interface."),
      heading("A reservation that may run twice"),
      text("`reserve` runs into a time limit. Was the berth reserved? You do not know. If you call again, there may be two reservations."),
      text("The usual cure: the client creates a random number for this one wish and sends it along, for example in a header `Idempotency-Key`. The server stores the number with the result. If it comes again, the server returns the old result and does no new work. Without such a number, never repeat a POST automatically."),
      heading("Change without breaking"),
      text("Server and client are not renewed in the same second. Adding a field to an answer is harmless in Spring Boot, because the JSON reader ignores fields it does not know. Removing or renaming one breaks old clients: a missing text arrives silently as `null`, and a missing `boolean` or `int` ends with an error since Jackson 3."),
      text("For real breaks, Spring Framework 7 knows versions: `@GetExchange(url = \"/{number}\", version = \"2\")` on the client and `version = \"2\"` at the mapping on the server. You configure once where the version travels, for example in a header. Then both forms can live side by side until the last client has moved."),
      note("Before you cut a program into two, ask whether the call must be remote at all. A module inside the same program needs no time limits, no versions and no JSON."),
    ],
    check: {
      question: "The loop `for (var n : numbers) berths.one(n)` is fine in a unit test and terribly slow in production. What is the best change?",
      options: ["Mark the loop with `@Async` and hope", "Give the client more memory", "Offer a method that takes all numbers in one call", "Switch the logging off"],
      answer: 2,
      why: "Each call pays for the trip through the network. One coarse call pays once.",
    },
  },
  {
    slug: "queues-and-topics-with-jms",
    title: "Queues and topics with JMS",
    summary: "Send work to a queue with JMS, listen with a plain method, and decide what happens to a message that always fails.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A skipper reports that the Otter needs paint. The workshop is closed until tomorrow. If the program called the workshop directly, the report would be lost. So it hands a message to a broker. That is a server which keeps messages until somebody takes them. The sender goes on at once."),
      text("JMS, the Jakarta Messaging standard, is the Java way to talk to such brokers. It is the usual choice in companies with ActiveMQ Artemis, IBM MQ or an application server. If the other side is not Java, look at the next lesson as well."),
      heading("Queue or topic"),
      list(
        "Queue: each message goes to exactly one receiver. Good for work.",
        "Topic: each message goes to everybody who listens at this moment. Good for news.",
      ),
      text("We tried it with two listeners each. Of four repairs in a queue, one listener got the first and third, the other got the second and fourth. The text \"wind 7\" in a topic reached both."),
      note("A plain topic forgets. Who is not connected misses the message. If a receiver must not miss anything, it needs a durable subscription, or a queue of its own."),
      heading("Start without a server"),
      text("For learning and for tests, Spring Boot can run the broker inside your program. Add `spring-boot-starter-artemis` and `org.apache.artemis:artemis-jakarta-server`:"),
      code("application.properties", `
spring.artemis.mode=embedded
spring.artemis.embedded.queues=repairs
spring.artemis.embedded.topics=weather`),
      text("For a real broker, set `spring.artemis.mode=native`, `spring.artemis.broker-url`, a user and a password. The code stays the same."),
      heading("Send and listen"),
      code("Both ends", `
public record Repair(String boat, String what) {}

@Service
class RepairDesk {
    private final JmsClient jms;
    RepairDesk(JmsClient jms) { this.jms = jms; }

    void report(String boat, String what) {
        jms.destination("repairs").send(new Repair(boat, what));
    }
}

@Component
class Workshop {
    @JmsListener(destination = "repairs")
    void work(Repair repair) {
        System.out.println("to do: " + repair);
    }
}`),
      text("`JmsClient` is new in Spring Framework 7. In older code you see `JmsTemplate` with `convertAndSend(\"repairs\", repair)`. It still works."),
      text("A listener is a normal method in a normal bean. In very old projects this job needed a message-driven bean in an application server."),
      heading("The form of the message"),
      text("How does a `Repair` become text? Without a converter, Spring can send only simple things and serializable Java objects. Do not take that road. Reading Java objects from outside is dangerous, and only Java can read them. Use JSON:"),
      code("JSON with a neutral type name", `
@Bean
MessageConverter json() {
    var converter = new JacksonJsonMessageConverter();
    converter.setTargetType(MessageType.TEXT);
    converter.setTypeIdPropertyName("type");
    converter.setTypeIdMappings(Map.of("repair", Repair.class));
    return converter;
}`),
      text("The message carries a property `type` with the value `repair`. Without the last line, the full Java class name would travel. Then you could not move the class to another package without breaking the receivers."),
      heading("A listener for a topic"),
      text("A name alone does not tell whether it is a queue or a topic. Spring assumes a queue. For topics you need a second factory:"),
      code("A factory for topics", `
@Bean
DefaultJmsListenerContainerFactory topics(ConnectionFactory connections,
        DefaultJmsListenerContainerFactoryConfigurer defaults) {
    var factory = new DefaultJmsListenerContainerFactory();
    defaults.configure(factory, connections);
    factory.setPubSubDomain(true);
    return factory;
}

@JmsListener(destination = "weather", containerFactory = "topics")
void sign(String text) { ... }`),
      text("The line with `defaults.configure` matters. It carries over the settings of Spring Boot, the converter included. If you forget it, the topic listeners behave differently from all others."),
      heading("A message that always fails"),
      text("Our listener threw an exception for one certain repair. The broker delivered it again, and again. After ten attempts within about 50 milliseconds, it moved the message to a queue named `DLQ`. That is short for dead letter queue, the place for messages that nobody could work on. Body and type were kept."),
      text("This is good, because one bad message does not block the others for ever. But there are three things to do:"),
      list(
        "Ten attempts in 50 milliseconds do not help against a database that is away for a minute. Set a delay between deliveries at the broker. In Artemis it is `redelivery-delay`, together with `max-delivery-attempts`.",
        "Watch the length of the `DLQ`. A message there is work that has not been done. Nobody notices it by itself.",
        "Decide who looks at it, corrects the cause and sends it again.",
      ),
      heading("Twice is normal"),
      text("Suppose that the listener has saved the repair, and the program dies before the broker hears about it. The message comes again. So every listener must accept a repetition without harm. Give each message its own number and store it in the same transaction as the work, with a unique column. If the number is already there, do nothing."),
      text("The other direction has a gap too: saved in the database, but the message was never sent. Send only after the commit, or write the message into a table first and send it from there. This second way is called an outbox."),
      heading("Fetch instead of listen"),
      text("With `receiveAndConvert(\"repairs\")` of the `JmsTemplate`, you ask for one message yourself. By default this call waits without end if the queue is empty. Set a limit: `spring.jms.template.receive-timeout=300ms`. Then the empty queue returned `null` after 314 milliseconds, and no exception. Check for `null`."),
      text("Use it for small tools and tests. In a program, a listener is nearly always better."),
    ],
    check: {
      question: "A queue has two running copies of the workshop program as listeners. What happens to one repair message?",
      options: ["Both copies receive it", "One of the two receives it", "The broker refuses the second copy", "It is stored until one copy stops"],
      answer: 1,
      why: "In a queue the listeners share the work. News for everybody would need a topic.",
    },
  },
  {
    slug: "rabbitmq-listeners-and-the-choice",
    title: "RabbitMQ listeners and the choice",
    summary: "Route messages with RabbitMQ, retry with a limit, keep the failures, and choose between RabbitMQ, JMS and Kafka.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("JMS is a standard for Java code. AMQP is a standard for the bytes on the wire. So programs in all languages can share an AMQP broker. The best known one is RabbitMQ. Spring talks to it in nearly the same style, but the idea of the way of a message is different."),
      heading("The sender knows no queue"),
      text("In RabbitMQ a sender gives the message to an exchange, together with a short text, the routing key. The exchange compares the key with its bindings and puts a copy into each queue that fits. Analogy: a sorting office reads the address and knows the boxes. The sender does not know them."),
      text("We used a topic exchange named `harbour`:"),
      list(
        "The queue `cleaning` is bound with `boat.returned`.",
        "The queue `statistics` is bound with `boat.*`. The star stands for exactly one word.",
      ),
      text("A message with the key `boat.returned` landed in both. One with `boat.broken` landed only in `statistics`. If a third program wants to listen tomorrow, it brings its own queue and binding. The sender is not touched."),
      note("We also sent a message with the key `nobody.listens`. It vanished. No error, no line in the log. If this must not happen, switch on `spring.rabbitmq.template.mandatory=true` and `spring.rabbitmq.publisher-returns=true`, and give the template a callback for returned messages."),
      heading("Declare it in Java"),
      code("Exchange, queues and bindings", `
@Bean TopicExchange harbour() { return new TopicExchange("harbour"); }

@Bean Queue cleaning() {
    return QueueBuilder.durable("cleaning")
        .deadLetterExchange("")
        .deadLetterRoutingKey("cleaning.failed")
        .build();
}

@Bean Queue cleaningFailed() { return QueueBuilder.durable("cleaning.failed").build(); }

@Bean Binding toCleaning(TopicExchange harbour, Queue cleaning) {
    return BindingBuilder.bind(cleaning).to(harbour).with("boat.returned");
}

@Bean MessageConverter json() { return new JacksonJsonMessageConverter(); }`),
      text("At the first connection, Spring creates what is missing at the broker. Durable means that the queue survives a restart of the broker. The settings of an existing queue can not be changed this way. If you change them in the code, the broker refuses, and you must delete the queue or choose a new name."),
      text("Watch the name of the starter. In Spring Boot 4.2, `spring-boot-starter-rabbitmq` is the usual one. The similar name `spring-boot-starter-amqp` now stands for another client, for version 1.0 of AMQP. Old instructions mean something else by it."),
      code("Send and listen", `
rabbit.convertAndSend("harbour", "boat.returned", new BoatReturned("Gull", 3));

@RabbitListener(queues = "cleaning")
void clean(BoatReturned event) { ... }`),
      text("`rabbit` is a `RabbitTemplate` that Spring Boot provides."),
      heading("Failing without an endless loop"),
      text("Without settings, a message whose listener throws an exception goes back to the queue and is delivered at once. If the reason stays, the program runs in a circle at full speed. This is the most common accident with RabbitMQ and Spring. Set limits from the first day:"),
      code("application.properties", `
spring.rabbitmq.listener.simple.retry.enabled=true
spring.rabbitmq.listener.simple.retry.max-retries=2
spring.rabbitmq.listener.simple.retry.initial-interval=100ms
spring.rabbitmq.listener.simple.default-requeue-rejected=false`),
      text("Our listener refused negative hours. It was called three times: one attempt and two retries. Then the message went to `cleaning.failed`. There it carried additional headers whose names begin with `x-death`. They tell from which queue it came and why."),
      text("The dead letter address stands at the queue `cleaning`. Without it, the message would simply be thrown away after the last attempt."),
      text("The retries run inside your listener and hold its thread. A few hundred milliseconds are fine. For waiting times of minutes, use a separate waiting queue, or let a job send the failed messages again later."),
      text("Some errors do not get better by repeating, such as an impossible number. Throw `AmqpRejectAndDontRequeueException` if you want to say clearly that this message must never return to the queue."),
      heading("Trust nobody's class names"),
      text("The JSON converter sends the Java class name in a header, `__TypeId__`. When we read the failed message with `receiveAndConvert`, Spring refused: the class \"is not in the trusted packages\". This is a protection. Otherwise a stranger could choose which class your program builds. For a listener method, the type of the parameter decides, and so it worked there. If you need the header, name the allowed packages, or better, map neutral names to classes."),
      heading("And Kafka?"),
      text("With Kafka, a message is not taken out of a queue. It is written at the end of a log and stays there for a set time. Each group of readers remembers its own position. We sent six messages to a topic with two groups, and each group got all six. In Spring the code looks like the others: `KafkaTemplate`, `@KafkaListener(topics = ..., groupId = ...)`. The Kafka course explains the rest."),
      text("The likeness of the three annotations hides real differences:"),
      list(
        "Read again: only Kafka lets you start from the beginning, for example for a new program that needs last month's events.",
        "Order: Kafka keeps it for messages with the same key. In a queue with several listeners, a later message can be finished first.",
        "One slow message: in a queue, the others are taken by other listeners. In Kafka, those behind it in the same partition wait.",
        "Fine routing by keys and patterns: RabbitMQ is strongest here.",
      ),
      heading("A simple choice"),
      steps(
        "Is it work inside one program that may be lost at a restart? Use a normal thread pool or an event. No broker.",
        "Must it survive, and the program has a database anyway? A table with open tasks is often enough.",
        "Is work to be shared among several programs, with retries for single messages? A queue: RabbitMQ, or JMS if your company runs such a broker.",
        "Do many programs read the same stream of facts, in large amounts, perhaps again later? Kafka.",
      ),
      text("Each broker is a server that somebody has to update, watch and secure. Take the one that your company already runs, unless there is a strong reason."),
    ],
    check: {
      question: "A listener throws an exception for every attempt, and no settings were made. What does RabbitMQ with Spring do?",
      options: ["It deletes the message after the first attempt", "It moves the message to a dead letter queue by itself", "It delivers the same message again and again, without a pause", "It stops the whole broker"],
      answer: 2,
      why: "By default a refused message returns to the queue. Retry limits and a dead letter queue must be set up.",
    },
  },
  {
    slug: "looking-into-a-running-program",
    title: "Looking into a running program",
    summary: "Give a running program windows for health, numbers and settings, and small levers, without opening them to strangers.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("It is Saturday, and the boats can not be reserved. Is the program running? Can it reach the crane? How many reservations came today? If you have to read code to answer this, it is too late. Build the windows before."),
      text("Spring Boot brings them with `spring-boot-starter-actuator`. Each window is called an endpoint."),
      heading("Open few, and on a door of their own"),
      code("application.properties", `
management.server.port=18093
management.endpoints.web.exposure.include=health,info,metrics
management.endpoint.health.show-details=when-authorized
management.info.env.enabled=true
info.team=quay`),
      text("Without the second line, only `health` is open over HTTP. Never write `*` there on a public address. The endpoint `heapdump` gives away the whole memory, passwords included. `env` shows the settings. Values are masked by default, but the names alone tell a lot."),
      text("With a port of its own, the network can close the door for the outside. On the normal port, `/actuator/health` answered 404. If Spring Security is in the program, its rules hold here too. In our test, even `health` asked for a login. Write a rule for the monitoring system."),
      heading("Health: alive or ready?"),
      text("Two questions are often mixed up:"),
      list(
        "Liveness: is this process broken for good? If yes, restart it.",
        "Readiness: can it take visitors now? If not, send them elsewhere and wait.",
      ),
      code("A check of our own", `
@Component("crane")
class CraneHealth implements HealthIndicator {
    private final Pump pump;
    CraneHealth(Pump pump) { this.pump = pump; }

    @Override
    public Health health() {
        int bar = pump.getPressure();
        return (bar > 2 ? Health.up() : Health.down())
            .withDetail("pressure", bar).build();
    }
}`),
      code("Count it for readiness only", `
management.endpoint.health.probes.enabled=true
management.endpoint.health.group.readiness.include=readinessState,crane`),
      text("With a pressure of 1, `/actuator/health/readiness` answered 503 and `DOWN`. `/actuator/health/liveness` still answered 200. That is right. Restarting the program does not repair a crane. If you put foreign systems into liveness, one broken database restarts all your programs in a circle."),
      text("A check is called every few seconds. It must be fast and must have a time limit. And think before you put a shared system into readiness: if it fails, all copies leave the service at once. If the program can still do half of its work, stay ready and only report the fault."),
      heading("Numbers of your own"),
      text("The metrics of memory, threads and requests are there from the start. What only you can add are the numbers of the business:"),
      code("Count reservations", `
private final Counter reservations;

BerthService(MeterRegistry meters) {
    reservations = Counter.builder("harbour.reservations")
        .description("reservations made")
        .register(meters);
}`),
      text("After `reservations.increment()`, the address `/actuator/metrics/harbour.reservations` showed the value 1.0. This endpoint is for looking with your own eyes. It keeps no history. For curves and alarms, a monitoring system such as Prometheus collects the numbers regularly."),
      text("Use tags for a few fixed values, such as `size=small`. Never use the name of the customer or the number of the reservation as a tag. Each new value creates a new series and eats memory."),
      text("Why business numbers? A program can be green everywhere and still do nothing. \"No reservation for one hour on a Saturday\" is the best alarm of all."),
      heading("Levers with JMX"),
      text("JMX is the old way of Java to look into a process and to change values in it. Tools such as JConsole show its objects, called MBeans. In Spring you mark a bean:"),
      code("A small lever", `
@Component
@ManagedResource(description = "Pump of the crane")
public class Pump {
    private volatile int pressure = 5;

    @ManagedAttribute public int getPressure() { return pressure; }
    @ManagedAttribute public void setPressure(int bar) { pressure = bar; }
    @ManagedOperation(description = "Back to normal")
    public String reset() { pressure = 5; return "ok"; }
}`),
      text("In Boot this is off. Switch it on with `spring.jmx.enabled=true`. Then we changed the pressure to 1 from another process, and the health check turned to `DOWN` in the same moment."),
      text("The value is changed by one thread and read by others, therefore `volatile`. And the change lives only in this one process. After a restart it is gone, and other copies never heard of it."),
      text("You meet JMX in application servers, in Kafka and in older monitoring. For new programs, metrics over HTTP are the usual way, and settings belong into the configuration. Never open JMX over the network without a password and encryption. Whoever reaches it can call these methods, and often much more."),
      heading("Change the log level while it runs"),
      text("A fault shows itself only in production, and you need more log lines for ten minutes. With the endpoint `loggers`, this works without a restart:"),
      code("From inside the closed network", `
curl -X POST http://localhost:18093/actuator/loggers/harbour.berths \\
  -H 'Content-Type: application/json' -d '{"configuredLevel":"DEBUG"}'`),
      text("For this, `loggers` must be in the list of open endpoints. Afterwards send `{\"configuredLevel\":null}`, and the old level returns. Since this address changes something, it must be protected."),
      heading("What belongs where"),
      list(
        "Is it on or off, now? Health.",
        "How much, how fast, how often? Metrics.",
        "What happened with this one case? Log lines and traces.",
        "Which version is running? `info`. The Maven plugin of Spring Boot can add the build number with its goal `build-info`.",
      ),
      note("Test the windows like any other feature. A health check that always says `UP` is worse than none, because everybody trusts it."),
    ],
    check: {
      question: "The mail server is down for ten minutes. Reservations still work, only the letters wait. What should the health answers be?",
      options: ["Liveness and readiness stay up, and a metric or an alarm reports the waiting letters", "Liveness goes down, so that the program restarts", "Readiness goes down, so that no visitor comes", "Both go down, to be safe"],
      answer: 0,
      why: "The program can still do its main work. Taking it away would make a small fault a big one.",
    },
  },
  {
    slug: "old-spring-and-its-replacements",
    title: "Old Spring and its replacements",
    summary: "Recognise the old ways in a grown project, know what replaced each of them, and move to today in small safe steps.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("Your new job comes with a project from 2006. There are more XML files than classes, and nobody who wrote them is still there. It works, and it earns money. This lesson is a map for such a place: what am I looking at, does it still run, and what do I turn it into?"),
      heading("Start with three files"),
      steps(
        "`web.xml` is what the server reads first. A `ContextLoaderListener` loads the general beans, often from files such as `applicationContext.xml`. The `DispatcherServlet` with the name `quay` reads `quay-servlet.xml`, where the pages are described. A `DelegatingFilterProxy` is usually the entrance to security. Today: Spring Boot starts itself, and an auto-configuration does this work.",
        "The XML files with `<beans>` are the plan of the program. Each `<bean>` is an object, `<property>` is a call of a setter, `<constructor-arg>` a constructor argument, `ref` points to another bean.",
        "`pom.xml`, `build.xml` or a folder with jar files tells the versions. Look for the version of Spring first.",
      ),
      text("This is a typical piece. It really runs, even on Spring Boot 4.2:"),
      code("quay-old.xml", `
<bean id="boatDao" class="quay.BoatDao">
  <property name="dataSource" ref="dataSource"/>
</bean>
<bean id="boatServiceTarget" class="quay.BoatService">
  <property name="boatDao" ref="boatDao"/>
  <property name="limit" value="\${quay.limit}"/>
</bean>
<bean id="boatService"
    class="org.springframework.transaction.interceptor.TransactionProxyFactoryBean">
  <property name="transactionManager" ref="transactionManager"/>
  <property name="target" ref="boatServiceTarget"/>
  <property name="proxyTargetClass" value="true"/>
  <property name="transactionAttributes">
    <props>
      <prop key="add*">PROPAGATION_REQUIRED</prop>
      <prop key="*">PROPAGATION_REQUIRED,readOnly</prop>
    </props>
  </property>
</bean>`),
      text("Read it from the bottom: whoever asks for `boatService` gets a proxy. It opens a transaction and calls the target. Methods whose names begin with `add` may write, all others only read. So the name of a method decides about its transaction. Rename `addAll` to `storeAll`, and the rule no longer fits."),
      heading("Small words in the XML"),
      list(
        "`<constructor-arg index=\"0\" value=\"40\"/>`: the first argument of the constructor. Without `index`, Spring guesses by the type.",
        "`<list>`, `<map>`, `<props>` and `<null/>`: values that are more than one text.",
        "`parent=\"base\"` with `abstract=\"true\"`: a bean takes over the properties of another entry. This has nothing to do with `extends` in Java.",
        "A `<bean>` inside a `<property>`: an inner bean without a name, which nobody else can fetch. It is a good place for a target that must never be used without its proxy. In the piece above, `boatServiceTarget` is open to all, and whoever takes it by mistake works without transactions.",
        "`autowire=\"byName\"`: Spring fills each setter with the bean of the same name. We renamed the bean `boatDao` to `boatDaoNew`. The program started without a word, and the field was `null`. The error comes later, at the first use. A constructor would have stopped the start.",
      ),
      heading("The same today"),
      code("Three annotations instead of twenty lines", `
@Repository
public class BoatDao {
    private final JdbcClient db;
    public BoatDao(JdbcClient db) { this.db = db; }
    public void add(String name) {
        db.sql("insert into boat (name) values (?)").param(name).update();
    }
}

@Service
@Transactional(readOnly = true)
public class BoatService {
    private final BoatDao boatDao;
    private final int limit;
    public BoatService(BoatDao boatDao, @Value("\${quay.limit}") int limit) {
        this.boatDao = boatDao;
        this.limit = limit;
    }
    @Transactional
    public void addAll(List<String> names) { ... }
}`),
      text("We ran one and the same test against both forms: add two boats, then two more, of which the last does not fit. Both times two boats remained. Such a test is your safety rope for the whole move."),
      heading("A dictionary: configuration and data"),
      list(
        "`ProxyFactoryBean`, `MethodInterceptor`, `BeforeAdvice`: extra work around methods. Today `@Aspect` with `@Around`, or a ready annotation.",
        "`singleton=\"false\"`: today `@Scope(\"prototype\")`.",
        "`JndiObjectFactoryBean`, names with `java:comp/env`, a class `ServiceLocator`: an object, mostly a data source, is fetched from the server by name. Today `spring.datasource.url`, or `spring.datasource.jndi-name` as long as the server stays.",
        "`extends JdbcDaoSupport` and `getJdbcTemplate()`: today a `JdbcClient` in the constructor.",
        "`HibernateTemplate`, `HibernateDaoSupport`, `LocalSessionFactoryBean`, files with the ending `.hbm.xml`: Hibernate before JPA. Today annotated entities and Spring Data repositories.",
        "`JdoTemplate`, `SqlMapClientTemplate`: bridges to JDO and iBATIS. Today JPA. The successor of iBATIS is MyBatis, and it has its own starter.",
        "`SqlUpdate`, `MappingSqlQuery`: one class per SQL statement. Today one line with `JdbcClient`.",
        "`TimerTask` in XML, `MethodInvokingJobDetailFactoryBean`: today `@Scheduled`, or Quartz if jobs must be stored.",
      ),
      heading("A dictionary: pages and security"),
      list(
        "Files with the ending `.jsp` and tags such as `<c:forEach>` or `<spring:bind>`: pages that become Java classes in the server. They still work in a war file, but not in the runnable jar of Boot. Today Thymeleaf, or a separate front end.",
        "`InternalResourceViewResolver`: makes the path of a page out of a short name. It always claims to know the answer, so with several resolvers it must be the last one.",
        "`extends SimpleFormController`, `AbstractWizardFormController`, `MultiActionController`: controllers by inheritance. They are gone from Spring. Today `@Controller` with one method per address.",
        "`SimpleUrlHandlerMapping`, `BeanNameUrlHandlerMapping`: the table of addresses in XML. Today `@GetMapping` at the method.",
        "Velocity, Tiles, `AbstractExcelView`, `AbstractPdfView`: today Thymeleaf fragments, and a normal method that returns bytes.",
        "Names with `acegi`: the ancestor of Spring Security. Today a `SecurityFilterChain`.",
        "Struts, Tapestry, WebWork: other web frameworks, with Spring only behind them. The services behind them can often stay almost as they are.",
      ),
      heading("A dictionary: calls to other programs"),
      list(
        "`RmiServiceExporter`, `HessianProxyFactoryBean`, `HttpInvokerProxyFactoryBean`: Java interfaces over the network. They were removed in Spring 6. RMI and HTTP invoker send Java objects as bytes. Do not leave them open to strangers for one more day. Today HTTP and JSON.",
        "`ejb-jar.xml`, `SessionBean`, `EJBHome`, `java:comp/env/ejb`: Enterprise JavaBeans. Objects with transactions, living in an application server. Today a class with `@Service` and `@Transactional`.",
        "`MessageDrivenBean`: today a method with `@JmsListener`.",
        "`JaxRpcPortProxyFactoryBean`: SOAP services. If the other side still speaks SOAP, Spring Web Services is the present tool.",
      ),
      heading("The four big fences"),
      text("Between an old version and Boot 4 stand a few hard changes:"),
      list(
        "Java 17 is the least version since Spring 6.",
        "Since Spring 6, the packages `javax.servlet`, `javax.persistence`, `javax.validation` and others are called `jakarta...`. Libraries that do not know the new names will not run. But `javax.sql` stays as it is.",
        "Since Spring Security 6, only the filter chain bean counts. `WebSecurityConfigurerAdapter` is gone.",
        "Spring 7 uses Jackson 3 with the package `tools.jackson`, and no longer accepts `javax.annotation.PostConstruct`.",
      ),
      text("XML with `<bean>` is not on this list. It is still supported. The `<mvc:...>` elements are marked as deprecated, but they work. So XML is not the first thing to throw out."),
      heading("Move in small steps"),
      steps(
        "Make it build with one command on a fresh machine, and put it under version control.",
        "Write tests from the outside for the ten most important actions: call the page, look at the result and at the database. Test what it does today, even if it looks strange.",
        "Close holes first: open RMI ports, HTTP invoker, passwords without a slow hash.",
        "Go up version by version: the last 4, the last 5.3, with Boot 2.7, then 3.5, then 4. Before each jump, remove all deprecated calls. Release after each step.",
        "Let a tool do the dull part. OpenRewrite has recipes for these jumps. It renames packages and settings in all files. Read its changes like the work of a new colleague.",
        "Load the old XML into Boot with `@ImportResource(\"classpath:quay-old.xml\")`. Then turn one bean after the other into an annotated class, with its test, and delete its lines.",
        "Replace the web part page by page. A proxy in front sends `/boats` to the new program and everything else to the old one. When nothing is left behind the old address, switch it off. This way is called the strangler pattern, after a plant that slowly grows around a tree.",
      ),
      text("Do not mix this with new features or a new design. If something breaks, you want to have one possible reason, not three."),
      note("Rewriting all at once looks faster on paper. But for a year you have two unfinished programs, and nobody knows all rules that hide in the old one."),
    ],
    check: {
      question: "You find a bean of the class `HttpInvokerServiceExporter`, which partner companies call. What is the first thing to do?",
      options: ["Turn its XML into annotations", "Update to Boot 4 and keep it", "Leave it, because it has worked for years", "Limit who can reach it now, and plan an HTTP interface with JSON for the partners"],
      answer: 3,
      why: "It builds Java objects from received bytes, which is dangerous, and Spring 6 no longer has it.",
    },
  },
];
