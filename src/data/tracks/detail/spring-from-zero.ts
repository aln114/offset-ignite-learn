import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const springFromZeroLessons: Lesson[] = [
  {
    slug: "spring-why-a-framework",
    title: "What Spring does for you",
    summary: "Understand what a framework is, which work Spring takes over, and when you do not need it.",
    level: "beginner",
    minutes: 9,
    body: [
      text("A small bakery wants an ordering program. The interesting part is short: take an order, check the oven, name a price. Yet the finished program needs far more code than that. It must read web requests, talk to a database, write a log, check who is calling and undo half-finished work after an error."),
      text("Almost every business program needs this second kind of code. It is often called plumbing, because it sits behind the wall and nobody visits the house to look at it."),
      heading("A framework is ready-made plumbing"),
      text("A framework is a set of finished code parts plus a fixed way to use them. You add your own code at the places that the framework leaves open."),
      text("Spring is the most widely used framework for business programs in Java. It is free, its source code is open, and thousands of teams have already met the mistakes that you would make if you wrote the plumbing alone."),
      text("Analogy: building a kitchen from bought cupboards. You choose the cupboards and decide where they go. You do not saw the boards, but you accept the sizes that the maker offers."),
      heading("A library waits, a framework calls"),
      text("With a library, your code is in charge. You call `Math.max(3, 7)` when you want an answer, and between your calls nothing happens."),
      text("With a framework it is the other way round. The framework runs, and it calls your code when there is work for it. You write a method for orders, and Spring calls it when an order arrives."),
      text("This change of direction is called inversion of control. Control means the decision about which code runs next and who creates which object. In a plain program your `main` method decides this. In a Spring program much of it moves to Spring."),
      code("A plain program: your code decides everything", `
public class Main {
  public static void main(String[] args) {
    Oven oven = new Oven("stone oven");
    Baker baker = new Baker(oven);
    baker.bake("rye bread");
  }
}`),
      text("Two objects are easy to create by hand. In a program with four hundred of them, the order of creation alone becomes a puzzle. Spring solves this puzzle from a description that you give it."),
      heading("The parts of the Spring family"),
      text("Spring is not one block. It is a family of projects, and you take only what you need."),
      list(
        "Spring Framework is the base. It creates and connects your objects, and it holds the web part, the transaction part and test support.",
        "Spring Boot sits on top. It chooses sensible settings, so that a new program starts with very little text from you.",
        "Spring Data reduces the code for databases.",
        "Spring Security handles login and permissions.",
        "Spring Cloud helps when one system consists of many small programs.",
        "Spring Batch runs long jobs over many records, for example at night.",
      ),
      text("This course first uses only the base, without Boot. This feels slower, but you will see what really happens. From the tenth lesson on, Boot takes over the routine work, and you will know what it does for you."),
      heading("Versions you should know"),
      text("At the end of 2026 the current lines are Spring Framework 7.1 and Spring Boot 4.2. They need at least Java 17. The examples in this course were compiled and run with Java 21, Spring Framework 7.1.1 and Spring Boot 4.2.1."),
      text("You will meet older programs at work. Two signs show an old one quickly. Imports that begin with `javax.servlet` or `javax.persistence` come from before Spring 6. A `pom.xml` with Boot 2 in it belongs to the same age. The ideas of this course are valid there too, but some names differ. The lessons say so where it matters."),
      heading("When Spring is the wrong choice"),
      text("A framework costs something: memory, start time, and weeks of learning. Look at the task before you add it."),
      list(
        "A small tool that renames files or sorts a table needs no framework.",
        "A very small function that must start within milliseconds may suffer from the extra weight. Test it before you decide.",
        "Some customers with strict security rules forbid outside code or demand that every library is checked first.",
        "A finished program that works well gains nothing from a rewrite, unless you can name the problem that the rewrite solves.",
      ),
      note("Do not ask \"Is Spring good?\" Ask \"Which plumbing does this program need, and would I otherwise write it myself?\""),
      text("There are alternatives as well. Quarkus and Micronaut also target Java servers, and Jakarta EE is a set of standards with several products behind it. Many ideas in this course, above all the wiring of objects, work in a similar way there."),
      heading("How to work with this course"),
      text("All examples come from the same bakery world, but each lesson stands alone. Type the examples yourself. Then break them on purpose: remove one annotation, start the program and read the error message. Most days with Spring include reading such messages, so it pays to have seen them once in peace."),
      text("In the code blocks the import lines are left out to save room. Your editor adds them for you."),
    ],
    check: {
      question: "What does inversion of control mean in a Spring program?",
      options: ["The user controls the program with the keyboard instead of the mouse.", "Your code calls the framework whenever it needs a helper method.", "The framework decides when your code runs and creates the objects it needs.", "The program runs its methods from the last one to the first one."],
      answer: 2,
      why: "A library is called by you. A framework calls you, and it also takes over the creation of objects.",
    },
  },
  {
    slug: "first-spring-project-by-hand",
    title: "Your first Spring program",
    summary: "Build a tiny Maven project, create the context and get your first beans out of it.",
    level: "beginner",
    minutes: 12,
    body: [
      text("In this lesson you start Spring without any helper tool. The program is only a few lines long, and each of them has a clear purpose."),
      heading("The project folder"),
      text("Maven is a build tool. It downloads the libraries that your program needs, compiles the code and packs the result. It expects a fixed folder layout."),
      code("Layout of the project", `
bakery/
  pom.xml                 what the project needs
  src/main/java/          your program
  src/main/resources/     settings, pages, SQL files
  src/test/java/          your tests`),
      text("The file `pom.xml` describes the project. A library that your project needs is called a dependency. For the core of Spring one dependency is enough. Maven also fetches the libraries that this one needs in turn."),
      code("pom.xml", `
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>bakery</artifactId>
  <version>1.0-SNAPSHOT</version>
  <properties>
    <maven.compiler.release>21</maven.compiler.release>
    <maven.compiler.parameters>true</maven.compiler.parameters>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework</groupId>
      <artifactId>spring-context</artifactId>
      <version>7.1.1</version>
    </dependency>
  </dependencies>
</project>`),
      text("The property `maven.compiler.parameters` keeps the names of method parameters in the compiled file. Spring uses these names later, when it has to choose between several objects."),
      heading("The context is a box of objects"),
      text("Spring can only work with objects that it knows. The place where it keeps them is called the context, or more exactly the application context. An object inside the context is called a bean."),
      text("Analogy: the staff room of a bakery. The manager can only give work to people who are in that room. Somebody on the street may be a wonderful baker, but the manager does not know them."),
      note("Every object that you create with `new` in your own code is an ordinary Java object. Spring does not see it until you put it into the context."),
      heading("Put an object into the context"),
      text("You describe the content of the context in a configuration class. It carries the annotation `@Configuration`. An annotation is a mark that begins with `@` and that other code can read."),
      text("A method with `@Bean` creates one object. Spring calls the method and keeps the result."),
      code("A class, a configuration and a start", `
class Oven {
  private final String name;
  Oven(String name) { this.name = name; }
  String name() { return name; }
}

@Configuration
class BakeryConfig {
  @Bean
  Oven oven() {
    return new Oven("stone oven");
  }
  @Bean
  Integer trays() {
    return 12;
  }
}

public class Main {
  public static void main(String[] args) {
    try (var context = new AnnotationConfigApplicationContext(BakeryConfig.class)) {
      Oven oven = context.getBean(Oven.class);
      System.out.println(oven.name());
      System.out.println(context.getBean(Integer.class));
    }
  }
}`),
      text("The program prints `stone oven` and `12`. You can see that a bean may be of any type, even a number."),
      text("Notice that no line of your code calls `oven()`. Spring called it while it built the context. This is the inversion of control from the last lesson, in its smallest form."),
      text("The method is named with a noun, `oven` and not `createOven`. There is a reason: the method name becomes the name of the bean."),
      heading("Ask for a bean"),
      text("The method `getBean` gives you a bean back. There are two usual ways to ask."),
      list(
        "`getBean(Oven.class)` asks by type. It works when there is exactly one oven.",
        "`getBean(\"oven\", Oven.class)` asks by name and type. It also works with several ovens.",
      ),
      text("In real programs you will seldom call `getBean`, because Spring connects the objects for you. For the first lessons it is a good window into the box."),
      heading("Read the two most common errors"),
      text("Ask for a type that nobody has put in, and Spring stops with a clear message. Here the program asked for `Random`."),
      code("No bean of this type", `
NoSuchBeanDefinitionException: No qualifying bean of type 'java.util.Random' available`),
      text("Now suppose that a configuration holds three ovens and you ask only by type."),
      code("Three beans of one type", `
NoUniqueBeanDefinitionException: No qualifying bean of type 'l2.Oven' available:
expected single matching bean but found 3: stoneOven,steamOven,spare`),
      text("Before the class name stands its package, in our test `l2`. Read the end of such a message first. \"Found 3\" tells you that Spring did not lack an oven. It had too many and refused to guess. The names behind it are the beans to choose from."),
      heading("Give a name or a favourite"),
      text("You can set the name yourself with `@Bean(\"spare\")`. The bean is then called `spare`, and the method name is no longer a valid name for it."),
      text("With `@Primary` you mark one bean as the favourite of its type. A request by type alone then gets this one."),
      code("One favourite among two", `
@Configuration
class TwoOvens {
  @Bean
  Oven stoneOven() { return new Oven("stone oven"); }

  @Bean
  @Primary
  Oven steamOven() { return new Oven("steam oven"); }
}`),
      text("Here `getBean(Oven.class)` returns the steam oven. Mark only one bean per type. With two favourites the request fails again, and the message says that more than one primary bean was found."),
    ],
    check: {
      question: "Why does `getBean(Oven.class)` fail when the context holds a stone oven and a steam oven and neither is marked?",
      options: ["Because a context can hold only one bean of each type.", "Because beans of your own classes must be asked for by name.", "Because the ovens are created only after the first request.", "Because two beans match the type and Spring does not guess between them."],
      answer: 3,
      why: "Several beans of one type are allowed. Spring only refuses to choose silently. A name or `@Primary` settles it.",
    },
  },
  {
    slug: "letting-spring-find-your-classes",
    title: "Let Spring find your classes",
    summary: "Mark classes with annotations, let Spring scan for them, and run code at the start and the end.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A `@Bean` method for each object is clear, but it gets long. For your own classes there is a shorter way: you mark the class, and Spring creates the object."),
      heading("Mark the class and switch on the scan"),
      text("Two steps are needed. The annotation `@Component` on a class says \"make a bean of this\". The annotation `@ComponentScan` on the configuration says \"go and look for such classes\"."),
      code("Two marks instead of a bean method", `
@Component
class Oven {
  int degrees() { return 230; }
}

@Configuration
@ComponentScan
class BakeryConfig {
}`),
      text("Without further words, `@ComponentScan` searches the package of the configuration class and all packages below it. This is why the configuration usually stands in the top package of a program."),
      text("The bean gets the class name with a small first letter, so here `oven`."),
      heading("Forgetting the scan"),
      text("Remove `@ComponentScan` and start the program. The class `Oven` still carries its mark, but nobody reads it. The result is the message from the last lesson: no qualifying bean of type `Oven` available."),
      note("A mark alone does nothing. Some code must look for it. When Spring \"ignores\" your class, check first whether its package lies inside the scan."),
      text("You can name other places. `@ComponentScan(basePackages = \"com.example.oven\")` takes a text. A typing mistake in it is noticed only at the start of the program. With `basePackageClasses = Oven.class` you name a class instead. Spring then scans the whole package of that class. The class is only a signpost, so you do not have to list each component there."),
      heading("Run code after creation"),
      text("Sometimes an object needs a first step before others may use it. An oven must heat up. You could do this in the constructor, but at that moment some parts of the object may not be filled in yet."),
      text("Spring offers a later moment. It calls a method with `@PostConstruct` once, after the object has been created and received everything it needs."),
      code("A start step and an end step", `
@Component
class Oven {
  private int degrees;

  Oven() { System.out.println("1 constructor"); }

  @PostConstruct
  void heat() {
    degrees = 230;
    System.out.println("2 heating to " + degrees);
  }

  @PreDestroy
  void coolDown() { System.out.println("4 cooling down"); }

  int degrees() { return degrees; }
}`),
      text("The main program prints `3 230` in the middle. With a context that is closed properly, the output is this."),
      code("Output", `
1 constructor
2 heating to 230
3 230
4 cooling down`),
      text("The two annotations come from a small extra library. Outside Spring Boot you add the dependency `jakarta.annotation:jakarta.annotation-api`. In programs before Spring 6 they came from `javax.annotation`."),
      heading("Do not trust the last step"),
      text("`@PreDestroy` runs when the context is closed. In the same test without closing the context, line 4 never appeared. A power cut or a killed process has the same effect."),
      text("So use it to be tidy, for example to close a connection. Never use it for something that must happen, such as storing the orders of the day. Store important data at the moment when it arises."),
      heading("Bean method or component?"),
      text("Both ways lead to a bean. The question is who owns the class and how many objects you want."),
      list(
        "Take `@Component` for a class that you wrote and that needs one object. This is the normal case.",
        "Take `@Bean` for a class from a library, because you cannot write a mark into foreign code.",
        "Take `@Bean` when you want two or more objects of the same class with different values.",
        "Take `@Bean` when creating the object needs a decision or several steps.",
      ),
      text("Most programs use both. The scan finds your services, and a small configuration class holds the few foreign objects."),
      text("Two sister annotations will appear soon. `@Service` marks a class that carries out a piece of business work, and `@Repository` marks one that stores data. Spring finds them in the same way as `@Component`. The special names help people to read the program."),
      heading("Register beans in code"),
      text("Rarely, the number of beans is known only at the start. Imagine a setting `trays=3` that says how many trays exist. Annotations cannot count, so you need code."),
      text("Since version 7 Spring has a clean place for this, the interface `BeanRegistrar`."),
      code("As many beans as a setting says", `
class TrayRegistrar implements BeanRegistrar {
  @Override
  public void register(BeanRegistry registry, Environment env) {
    int count = env.getProperty("trays", Integer.class, 2);
    for (int i = 1; i <= count; i++) {
      String size = (i == 1) ? "large" : "small";
      registry.registerBean("tray" + i, Tray.class,
          spec -> spec.supplier(context -> new Tray(size)));
    }
  }
}

@Configuration
@Import(TrayRegistrar.class)
class TrayConfig {
}`),
      text("With the setting `trays=3` the context holds the beans `tray1`, `tray2` and `tray3`. The number 2 is used when the setting is missing. Older code calls `registerBean` directly on the context for the same purpose, and this still works."),
      text("Keep this tool for real cases. A reader finds a fixed bean much faster when it is written as `@Bean` or `@Component`."),
    ],
    check: {
      question: "You want two beans of a class `Printer` that comes from a library. Which way fits?",
      options: ["Write `@Component` twice above the class of the library.", "Write two `@Bean` methods that each create one printer.", "Write `@ComponentScan` with the package of the library.", "Write one `@PostConstruct` method that calls `new Printer()` twice."],
      answer: 1,
      why: "You cannot mark a foreign class, and one mark gives only one bean. Two bean methods give two objects, each with its own name and values.",
    },
  },
  {
    slug: "wiring-beans-together",
    title: "Connect beans with each other",
    summary: "Give one bean to another, prefer the constructor, and read the messages when a part is missing.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A baker needs an oven. In Java this means that the class `Baker` has a field of type `Oven`. When one object needs another to do its work, the other one is called its dependency."),
      text("Two beans in the same context do not know each other by themselves. If nobody connects them, the field stays `null`. Connecting them is called wiring."),
      heading("Hand it over instead of building it"),
      text("Look at the two versions of the baker."),
      code("Builds it or receives it", `
class StubbornBaker {
  private final Oven oven = new Oven("stone oven");
}

class Baker {
  private final Oven oven;
  Baker(Oven oven) { this.oven = oven; }
}`),
      text("The stubborn baker always works with a stone oven. For a test with a pretend oven you would have to change the class. The second baker takes any oven that is handed in."),
      text("Handing an object what it needs, instead of letting it build this itself, is called dependency injection. The Java part is old and simple: a constructor with a parameter. Spring adds that it finds the right object and passes it in."),
      heading("Wire in the configuration"),
      text("With `@Bean` methods there are two ways. In the first, the baker method has a parameter."),
      code("A parameter asks for a bean", `
@Configuration
class BakeryConfig {
  @Bean
  Oven oven() { return new Oven("stone oven"); }

  @Bean
  Baker baker(Oven oven) { return new Baker(oven); }
}`),
      text("Spring sees the parameter, looks for an `Oven` in the context and calls `baker` with it. The order of the methods in the file does not matter."),
      text("In the second way, the method calls the other one: `return new Baker(oven())`. This looks as if a second oven would be created. A test with a message in the constructor showed `Oven created` only once, and both sides had the same object."),
      text("The reason is `@Configuration`. Spring replaces the configuration class by a clever copy that answers the call from the context. If you switch the copy off with `@Configuration(proxyBeanMethods = false)`, the same code creates two ovens."),
      note("Prefer the parameter. It is right in both cases, and the reader sees at once what a bean needs."),
      heading("Wire with the constructor"),
      text("For classes with `@Component` you write no configuration at all. The constructor says everything."),
      code("Spring reads the constructor", `
@Component
class Baker {
  private final Oven oven;

  Baker(Oven oven) {
    this.oven = oven;
  }

  String bake(String bread) {
    return bread + " from the " + oven.name();
  }
}`),
      text("If a class has exactly one constructor, Spring uses it. With several constructors, mark the right one with `@Autowired`. This annotation means \"Spring, please fill this in\"."),
      text("Do not leave the choice open. In a test, a class had an empty constructor and one with an oven, both without a mark. Spring silently took the empty one, and the baker had no oven."),
      heading("Two other places you will meet"),
      text("`@Autowired` may also stand at a field or at a setter method."),
      code("Injection into a field", `
@Component
class FieldBaker {
  @Autowired
  private Oven oven;
}`),
      text("This is short, and you will see it in older programs and in tests. For normal classes the constructor is better, for these reasons."),
      list(
        "The field can be `final`, so nobody can exchange the oven later.",
        "You can create the object in a test with `new Baker(testOven)`, without Spring.",
        "An object never exists half finished.",
        "A constructor with nine parameters looks bad. That is useful, because it shows that the class does too much.",
      ),
      text("A setter fits when a dependency is truly optional and may change later. This is rare."),
      heading("When the part is missing"),
      text("Remove the oven from the context and keep the baker. The program does not start. Spring throws an `UnsatisfiedDependencyException`. The message is long. Look for the words \"expected at least 1 bean\". Just before them stands the type that is missing."),
      text("This early stop is a gift. The mistake shows itself at the start, and not at night when the first customer orders bread."),
      text("Check three things in this order. Does the class have a mark or a `@Bean` method? Does its package lie inside the scan? Is it an interface for which no implementing class is marked?"),
      heading("When two beans wait for each other"),
      text("Suppose the baker needs the shop, and the shop needs the baker. Each constructor wants a finished object of the other. Neither can be first."),
      code("The heart of the message", `
BeanCurrentlyInCreationException: ... Requested bean is currently in creation:
Is there an unresolvable circular reference ...`),
      text("This is called a circular dependency. With injection into fields, plain Spring can still create the two objects, because it fills the fields later. Spring Boot refuses this too, unless you allow it with a setting."),
      text("Do not reach for the setting. The circle tells you that the split between the two classes is wrong. Often both need the same small piece, for example the list of open orders. Move this piece into a third class, and let both depend on it."),
    ],
    check: {
      question: "A class has only one constructor, `Baker(Oven oven)`, and is marked with `@Component`. What else does Spring need in order to pass in the oven?",
      options: ["The mark `@Autowired` above the constructor.", "A setter method for the oven.", "A call of `getBean` inside the constructor.", "Nothing in this class, only an oven in the context."],
      answer: 3,
      why: "A single constructor is used automatically. Spring looks for a bean of the parameter type, so the oven itself must be a bean.",
    },
  },
  {
    slug: "several-beans-of-one-type",
    title: "Choose between several beans of one type",
    summary: "Tell Spring which bean you mean with a name, a qualifier or a favourite, or take all of them.",
    level: "beginner",
    minutes: 10,
    body: [
      text("A bakery tells customers when the bread is ready, sometimes by mail and sometimes by text message. Both ways can do the same thing, so they share an interface."),
      code("One contract, two beans", `
interface Notifier {
  void tell(String customer, String text);
}

@Component
class MailNotifier implements Notifier {
  public void tell(String customer, String text) {
    System.out.println("mail to " + customer + ": " + text);
  }
}

@Component
class SmsNotifier implements Notifier {
  public void tell(String customer, String text) {
    System.out.println("text message to " + customer + ": " + text);
  }
}`),
      text("Now a class asks for a `Notifier`. Which one should it get? By type alone both fit."),
      heading("Spring does not guess"),
      code("An open question", `
@Service
class OrderService {
  private final Notifier notifier;
  OrderService(Notifier notifier) { this.notifier = notifier; }
}`),
      text("The program stops at the start. The cause at the end of the message is a `NoUniqueBeanDefinitionException` with the words \"found 2\" and the two bean names. You have to say what you want. There are four ways."),
      heading("Say it with a qualifier"),
      text("`@Qualifier` names the bean that you want at this place."),
      code("The clear way", `
OrderService(@Qualifier("smsNotifier") Notifier notifier) {
  this.notifier = notifier;
}`),
      text("You can also give the class a word of its own. Put `@Qualifier(\"urgent\")` above `SmsNotifier` and the same mark at the parameter. The word then describes the purpose and not the technique. If the bakery later uses an app instead of text messages, only the mark moves."),
      text("A misspelled word is found at the start of the program. Spring reports that no matching bean exists and shows the annotation in the message."),
      heading("Mark a favourite"),
      text("`@Primary` above `MailNotifier` makes mail the normal choice. Everybody who only asks for a `Notifier` receives mail. A place with a qualifier still gets what it names, because the qualifier is stronger."),
      text("This is handy when a library already brings a bean and you want your own to win. You mark yours as primary and leave the library alone."),
      text("Since version 6.2 there is also the opposite. `@Fallback` marks a bean as a last choice. It is taken only when no ordinary bean of the type exists."),
      heading("The name of the parameter"),
      text("If there is neither a favourite nor a qualifier, Spring compares the parameter name with the bean names. With the parameter `Notifier smsNotifier` you would get the text message bean."),
      text("This has two traps."),
      text("First, it works only when the compiler keeps parameter names. The flag for this is `-parameters`. Spring Boot projects with its Maven parent set it for you. In the plain project of the second lesson we switched it on in `pom.xml`. In a test without this flag the same code failed with \"found 2\"."),
      text("Second, a parameter name looks harmless. A colleague renames it to make the code nicer, and suddenly a different bean arrives or the program no longer starts."),
      note("A name is not a good place for a decision. If the choice matters, write a qualifier."),
      heading("The order of the rules"),
      text("The rules have a fixed order. These results come from a test with two beans, `mail` and `sms`."),
      list(
        "A qualifier `sms` against a primary `mail` gives `sms`.",
        "A primary `mail` against a parameter named `sms` gives `mail`.",
        "No mark at all and a parameter named `sms` gives `sms`.",
        "No mark and a parameter named `notifier` gives an error.",
      ),
      text("Many people expect the parameter name to win against the favourite. It does not. The name is only looked at when nothing else decides."),
      heading("Take all of them"),
      text("Sometimes the answer is \"both\". Ask for a list, and Spring passes in every bean of the type."),
      code("Everyone gets the news", `
@Service
class ReadyMessage {
  private final List<Notifier> all;

  ReadyMessage(List<Notifier> all) { this.all = all; }

  void send(String customer) {
    for (Notifier n : all) {
      n.tell(customer, "Your bread is ready");
    }
  }
}`),
      text("Add a third class with `@Component` later, and it takes part without a change here. This is one of the nicest effects of wiring by type."),
      text("A `Map<String, Notifier>` works too. The keys are the bean names. This helps when the choice is made while the program runs, for example because each customer has chosen a way. Look up the customer's wish in the map, and handle the case that nothing is found."),
    ],
    check: {
      question: "`MailNotifier` is marked with `@Primary`. A constructor has the parameter `Notifier smsNotifier` without a qualifier. What is injected?",
      options: ["The text message bean, because the parameter has its name.", "The mail bean, because the favourite is considered before the name.", "Both beans, because two rules match.", "Nothing, because Spring reports a contradiction."],
      answer: 1,
      why: "The parameter name is the last resort. It decides only when there is no qualifier and no primary bean.",
    },
  },
  {
    slug: "designing-with-interfaces",
    title: "Design with interfaces and clear roles",
    summary: "Split a program into small classes with one job each and hide the details behind interfaces.",
    level: "beginner",
    minutes: 11,
    body: [
      text("You can now put objects into the context and connect them. The next question is which classes a program should have at all. This lesson designs one small feature from start to finish."),
      heading("The task"),
      text("A customer orders bread. The program must check the order, store it and tell the kitchen. Later the owner may change where orders are stored and how the kitchen hears about them. Today a list in memory and a printed line are enough."),
      text("You could write all this into one class of forty lines. It would work today. But a change of storage would then touch the same file as a change of the checking rule. In a test you could not check the rule without storing something."),
      heading("What and how"),
      text("An interface says what can be done. A class that implements it says how. The user of the interface knows only the what."),
      text("Analogy: a wall socket. The lamp knows the shape of the socket and the voltage. It does not know whether the power comes from the sun or from a river. You can change the power station without touching the lamp."),
      text("In our feature two things may change, so two interfaces are useful."),
      code("The two contracts and the data", `
record BreadOrder(String customer, String bread, int pieces) {}

interface OrderStore {
  void save(BreadOrder order);
}

interface KitchenBoard {
  void show(BreadOrder order);
}`),
      text("The `record` is a short form of a class that only carries data. It has no work to do besides that."),
      heading("The class in the middle"),
      text("The service contains the real business step. It speaks only with the interfaces."),
      code("The use case", `
@Service
class OrderService {
  private final OrderStore store;
  private final KitchenBoard board;

  OrderService(OrderStore store, KitchenBoard board) {
    this.store = store;
    this.board = board;
  }

  void place(BreadOrder order) {
    if (order.pieces() < 1) {
      throw new IllegalArgumentException("At least one piece, please");
    }
    store.save(order);
    board.show(order);
  }
}`),
      text("Read the method `place` aloud. It sounds almost like the task itself. This is a good sign."),
      heading("The classes at the edge"),
      code("Two implementations for today", `
@Repository
class MemoryOrderStore implements OrderStore {
  private final List<BreadOrder> orders = new CopyOnWriteArrayList<>();
  @Override
  public void save(BreadOrder order) { orders.add(order); }
}

@Component
class ConsoleKitchenBoard implements KitchenBoard {
  @Override
  public void show(BreadOrder order) {
    System.out.println("Kitchen: " + order.pieces() + " x " + order.bread());
  }
}`),
      text("The marks stand on the classes and not on the interfaces. Spring must create an object, and nobody can create an object of an interface alone."),
      text("When the constructor of `OrderService` asks for an `OrderStore`, Spring looks for a bean that implements it. There is one, so it is passed in. If the bakery buys a database later, you write `SqlOrderStore`, move the mark to it, and `OrderService` stays as it is."),
      heading("Names for the usual roles"),
      text("Teams like to use the same words for the same jobs. You will meet these often."),
      list(
        "A controller receives a request from outside and gives back an answer.",
        "A service carries out one business step. It uses the other roles.",
        "A repository stores and finds data.",
        "A client, sometimes called a proxy, talks to another system, such as a mail server.",
        "A model class carries data, such as an order or a price.",
      ),
      text("Many projects have one package for each role. Others have one package for each subject, for example `orders` with its controller, service and repository inside. With many subjects, the second form keeps together what changes together. Follow the form that your project already has."),
      note("The word proxy has a second meaning in Spring: an invisible object that stands in front of a bean. You will meet it in the lessons on aspects."),
      heading("What belongs in the context"),
      text("Do not make a bean of everything. Ask two questions about a class."),
      list(
        "Does its object need another bean, for example a store?",
        "Do other beans need this object to do their work?",
      ),
      text("If one answer is yes, it is probably a bean. `OrderService` fits both. `BreadOrder` fits neither. There are thousands of orders, each with its own content, and you create them with `new` whenever a customer orders. An order in the context would be like one order form for all customers."),
      heading("Not every class needs an interface"),
      text("An interface has a price: one more file and one more step when reading. Use it when at least one of these is true."),
      list(
        "You have two implementations, or a second one is really planned.",
        "The class talks to the world outside, and a test should not.",
        "Another team uses it, and you want to keep your details free to change.",
      ),
      text("A small class that adds up prices needs none of this. The service can receive it directly by its class. If a reason appears later, an editor can extract an interface in a few seconds."),
    ],
    check: {
      question: "Which class should NOT be a bean in the bakery program?",
      options: ["The class that stores orders in a database.", "The record that holds customer, bread and number of pieces.", "The class that sends messages to the kitchen.", "The service that checks and places orders."],
      answer: 1,
      why: "Orders are data. Each one is different and is created when needed. Beans are the workers that handle this data.",
    },
  },
  {
    slug: "one-object-or-many",
    title: "One object for all, or a new one each time",
    summary: "Know when Spring creates a bean, why shared beans must not remember things, and what a prototype is.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("How many ovens does Spring create when ten classes ask for an oven? The answer is called the scope of a bean. A scope says how long an object lives and who shares it."),
      heading("Singleton: one object for each bean name"),
      text("Without further words, every bean is a singleton. Spring creates one object and gives the same one to everybody who asks. Two requests for the bean `oven` return the same object, and `==` between them is `true`."),
      text("Outside Spring, the word singleton often means that a class can have only one object at all. This is not meant here. You may have two `@Bean` methods for the same class. Then there are two objects, one for each name."),
      heading("The danger of remembering"),
      text("A web server answers many customers at the same time. Each request runs in its own thread, which is a path of work inside the program. All these threads use the same singleton at the same moment."),
      text("Look at a class that counts sold rolls."),
      code("A shared number", `
@Component
class Counter {
  int sold;
  void sell() { sold++; }
}`),
      text("In a test, 8 threads called `sell` 100,000 times each. The right answer is 800,000. The first run gave 713,790. Two further runs gave the right number. A mistake that shows itself only sometimes is the worst kind."),
      text("The reason is that `sold++` is really three steps: read the number, add one, write it back. Two threads can read the same number, and then one sale is lost. This is called a race condition."),
      note("A singleton should not remember anything about one customer or one call. Fields that hold other beans, or fixed values, are fine."),
      text("Data for one call belongs in local variables and method parameters. Data that must last belongs in a database. For a plain counter in memory there are safe types such as `AtomicInteger`."),
      text("Avoid putting `synchronized` everywhere. It makes the numbers right, but then customers wait in a queue for each other."),
      heading("When singletons are created"),
      text("Spring creates all singletons while the context starts, even if nobody has asked yet. This is called eager. It costs some start time, but a mistake in the wiring appears at once."),
      text("With `@Lazy` above a class, Spring waits until somebody needs the bean. In a test the message \"Archive created\" appeared only at the first `getBean`."),
      text("This sounds thrifty. But the first customer who needs the bean now has to wait, and a missing part is found only then. If a normal singleton that nobody marked needs the lazy bean, Spring creates it at the start anyway. Use `@Lazy` only for a heavy part that is seldom used."),
      heading("Prototype: a new object for each request"),
      text("With the scope `prototype`, Spring creates a new object each time somebody asks."),
      code("A receipt for each sale", `
@Component
@Scope(BeanDefinition.SCOPE_PROTOTYPE)
class Receipt {
  private static final AtomicInteger next = new AtomicInteger();
  private final int number = next.incrementAndGet();
  int number() { return number; }
}`),
      text("A prototype may remember things, because no one else has the same object. After handing it over, Spring forgets it. A method with `@PreDestroy` in a prototype is never called."),
      heading("The trap: a prototype inside a singleton"),
      text("Now the shop's till, a singleton, receives a receipt in its constructor."),
      code("Looks right, is wrong", `
@Service
class Till {
  private final Receipt receipt;
  Till(Receipt receipt) { this.receipt = receipt; }
  int sell() { return receipt.number(); }
}`),
      text("Three sales gave the numbers 1, 1, 1. The constructor runs only once, so Spring was asked only once. The till keeps this one receipt forever, and all threads share it."),
      text("The till has to ask again at each sale. For this Spring offers `ObjectProvider`, a small helper that fetches a bean when you call it."),
      code("Ask at each sale", `
@Service
class Till {
  private final ObjectProvider<Receipt> receipts;
  Till(ObjectProvider<Receipt> receipts) { this.receipts = receipts; }
  int sell() { return receipts.getObject().number(); }
}`),
      text("In the same test this version gave 2, 3, 4, a new receipt each time. Number 1 was already in the hands of the first till. Older code injects the whole `ApplicationContext` and calls `getBean`. That works too, but it hides which bean the class really wants."),
      heading("Do you need a prototype at all?"),
      text("Often the answer is no. If a class needs no other beans, simply write `new Receipt()` inside the method. That is plain Java, and every reader understands it."),
      text("A prototype is useful only when the short-lived object needs other beans and also remembers something. Try first to split it: one singleton without memory, and one plain data object that you pass along as a parameter."),
      text("There are three more scopes for web programs: request, session and application. They get their own lesson."),
    ],
    check: {
      question: "A singleton service has the field `private String currentCustomer`, which is set at the start of each request. What can happen?",
      options: ["Nothing, because Spring creates one service object for each request.", "The program does not start, because singletons must have no fields.", "One customer may get the data of another customer who came at the same moment.", "The field is reset to `null` after each request."],
      answer: 2,
      why: "All requests share one object. A second thread can overwrite the field before the first one has finished its work.",
    },
  },
  {
    slug: "your-first-aspect",
    title: "Your first aspect",
    summary: "Run extra code around existing methods, and learn why a forgotten line can switch a method off.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("The owner wants a log line before and after each method of the order service. You could write two lines into every method. With thirty methods that is sixty lines, and they hide the real work."),
      text("Spring can do this from outside. You write the extra code once and say to which methods it belongs. Such a separate piece of extra code is called an aspect."),
      heading("Four words you need"),
      list(
        "The aspect is the class with the extra code.",
        "The advice says when it runs: before the method, after it, or around it.",
        "The pointcut is an expression that says for which methods it runs.",
        "The target is the bean whose methods are wrapped.",
      ),
      heading("The spare person at the door"),
      text("How can Spring run code around a method that you do not change? It does not put your bean itself into the hands of others. It puts an object in front that looks the same. This stand-in is called a proxy."),
      text("Analogy: a receptionist. Callers think that they speak to the office. The receptionist notes the time, passes the call on, waits for the answer, and notes the time again."),
      text("You can see the proxy. Print the class of the bean, and the name is no longer just `OrderService`. In our test it was `OrderService$$SpringCGLIB$$0`."),
      heading("Prepare the project"),
      text("Add the dependency `org.springframework:spring-aspects` with the same version as `spring-context`. In Spring Boot 4 you take `spring-boot-starter-aspectj` instead. In Boot 3 and earlier it was called `spring-boot-starter-aop`."),
      text("In the plain project one annotation switches the mechanism on: `@EnableAspectJAutoProxy`. Without it, the aspect is an ordinary bean and nothing happens. There is no error. Spring Boot switches it on by itself."),
      code("The bean and the configuration", `
@Service
class OrderService {
  String order(String bread, int pieces) {
    System.out.println("  baking " + pieces + " " + bread);
    return "OK";
  }
}

@Configuration
@ComponentScan
@EnableAspectJAutoProxy
class BakeryConfig {
}`),
      heading("Write the aspect"),
      code("A log around every method", `
@Aspect
@Component
class LogAspect {
  @Around("execution(* com.example.OrderService.*(..))")
  Object log(ProceedingJoinPoint call) throws Throwable {
    String name = call.getSignature().getName();
    System.out.println("> " + name + " " + Arrays.toString(call.getArgs()));
    Object result = call.proceed();
    System.out.println("< " + name + " = " + result);
    return result;
  }
}`),
      text("Two annotations stand above the class. `@Aspect` alone does not make it a bean, so `@Component` is needed as well. This is a common slip."),
      text("The text in `@Around` is the pointcut. Read it from left to right: any return type (`*`), the class `OrderService`, any method (`*`), any parameters (`..`)."),
      text("The parameter `call` stands for the waiting method call. `proceed()` lets it go on."),
      code("Output of order(\"rolls\", 5)", `
> order [rolls, 5]
  baking 5 rolls
< order = OK`),
      heading("The line that must not be missing"),
      text("Leave out `call.proceed()` and the real method never runs. In our test the caller received `null`, nothing was baked, and no error appeared."),
      text("Also, give the result back. If the advice is declared as `void`, the method runs, but the caller gets `null` instead of `OK`. For a method that returns an `int` you even get an `AopInvocationException`, because `null` is not a number."),
      note("An `@Around` method has the return type `Object`, calls `proceed()` once, and returns the result. Check these three points in every aspect that you read."),
      heading("An aspect may change things"),
      text("The advice sees the arguments, and it can hand over others. This one limits an order to 100 pieces."),
      code("Change an argument", `
@Around("execution(String com.example.OrderService.order(..))")
Object limit(ProceedingJoinPoint call) throws Throwable {
  Object[] args = call.getArgs();
  args[1] = Math.min((int) args[1], 100);
  return call.proceed(args);
}`),
      text("A call with 500 pieces now bakes 100. This shows the power, and also the danger. A reader of `OrderService` sees nothing of the limit and will search for a long time."),
      text("So a business rule like this belongs in the service itself. Aspects are for work that has nothing to do with the subject: logging, measuring time, checking rights, transactions. You will often use aspects that others wrote. `@Transactional`, for example, works in just this way."),
    ],
    check: {
      question: "An aspect is in the project, but its log lines never appear and there is no error. Which cause is possible?",
      options: ["The target method has too many parameters for a pointcut.", "The aspect class has a different package from the target class.", "The aspect class has `@Aspect`, but it was never made a bean.", "The target method returns `void`, and such methods cannot be wrapped."],
      answer: 2,
      why: "`@Aspect` alone does not register the class. Spring also needs `@Component` or a bean method, and in plain Spring `@EnableAspectJAutoProxy`.",
    },
  },
  {
    slug: "aspects-with-marks-and-order",
    title: "Aspects with your own marks and order",
    summary: "Choose methods with an annotation of your own, use the short advice types and control the order.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A pointcut that lists packages and names is easily wrong. Somebody moves a class, and the aspect silently stops working for it. It is often clearer to mark the methods that you mean."),
      heading("Make your own annotation"),
      code("An annotation for methods", `
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Watched {
}`),
      text("The first line matters most. Without it, Java throws the mark away before the program runs, and Spring cannot see it. `@Target` says that the mark may stand only on methods."),
      text("Now put it where it is wanted and use it in the pointcut."),
      code("Mark and pointcut", `
@Service
class OrderService {
  @Watched
  String cancel(int number) {
    if (number < 0) throw new IllegalArgumentException("no such order");
    System.out.println("  cancel " + number);
    return "gone";
  }
}

@Aspect
@Component
class GuardAspect {
  @Around("@annotation(com.example.Watched)")
  Object guard(ProceedingJoinPoint call) throws Throwable {
    System.out.println("guard in");
    try {
      return call.proceed();
    } finally {
      System.out.println("guard out");
    }
  }
}`),
      text("The reader of `cancel` now sees that something happens around it, and can jump from the mark to the aspect. This is the big advantage over a list of names."),
      heading("Shorter kinds of advice"),
      text("`@Around` can do everything, but often you need less. The other kinds are safer, because you cannot forget `proceed()` there."),
      list(
        "`@Before` runs before the method. If it throws an exception, the method does not run.",
        "`@AfterReturning` runs when the method has returned normally, and it can see the result.",
        "`@AfterThrowing` runs when the method has thrown an exception, and it can see the exception.",
        "`@After` runs in both cases.",
      ),
      code("Three small advices", `
@Before("@annotation(com.example.Watched)")
void before(JoinPoint call) {
  System.out.println("before " + call.getSignature().getName());
}

@AfterReturning(value = "@annotation(com.example.Watched)", returning = "result")
void returned(Object result) {
  System.out.println("returned " + result);
}

@AfterThrowing(value = "@annotation(com.example.Watched)", throwing = "e")
void threw(Exception e) {
  System.out.println("threw " + e.getMessage());
}`),
      text("The names in `returning` and `throwing` must be the names of the parameters. In our test a good call printed `before cancel`, the method, and then `returned gone`. With the number -1 it printed `before cancel` and `threw no such order`."),
      text("`@AfterThrowing` watches the exception but does not catch it. The caller still receives it. To swallow or replace an exception you need `@Around`."),
      heading("Several aspects on one method"),
      text("A method can have a guard and a diary at the same time. Which one comes first? Without a statement the order is not fixed. It may look stable on your computer and differ elsewhere."),
      text("Set it with `@Order` above the aspect class. The smaller number stands further outside."),
      code("Output with guard @Order(1) and diary @Order(2)", `
guard in
diary in
  cancel 3
diary out
guard out`),
      text("Think of the layers of an onion. The outer layer is met first on the way in and last on the way out."),
      text("The order has consequences. If the guard refuses a call, the inner diary never hears of it. If you want refused calls in the diary, the diary must be outside. Decide this on purpose."),
      heading("The call that skips the aspect"),
      text("Here is the mistake that nearly everybody makes once."),
      code("A call inside the same class", `
@Service
class OrderService {
  void closeShop() {
    cancel(7);
  }

  @Watched
  String cancel(int number) { return "gone"; }
}`),
      text("Someone calls `closeShop()`. The method `cancel` runs, but \"guard in\" does not appear. The call comes from inside the object, so it does not pass the proxy at the door."),
      text("Analogy: a colleague in the next room asks you directly. The receptionist never learns of it."),
      text("The clean way out is to move `cancel` into a bean of its own. Then the call goes from bean to bean and passes the proxy. The same trap exists for every annotation that works through a proxy, such as `@Transactional`."),
      text("For a similar reason, a class or method that is `final`, and a `private` method, cannot be wrapped. The proxy is a subclass, and it cannot override them."),
      note("If an annotation seems to have no effect, ask first: did the call come from another bean?"),
    ],
    check: {
      question: "`closeShop()` calls `cancel(7)` in the same class. `cancel` is marked with `@Watched`. Why does the aspect not run?",
      options: ["The call goes directly to the own object and never passes the proxy.", "An aspect can run only once for each class.", "The mark must also stand on `closeShop()`, because it is inherited.", "The method `cancel` returns a value, and marked methods must be `void`."],
      answer: 0,
      why: "The proxy stands in front of the bean. Only calls from outside pass it. Calls within the object do not.",
    },
  },
  {
    slug: "from-spring-to-spring-boot",
    title: "From plain Spring to Spring Boot",
    summary: "See what Boot adds: starters, matching versions, automatic configuration, settings and a report.",
    level: "beginner",
    minutes: 12,
    body: [
      text("So far you chose each library and its version yourself and wrote every configuration. For a web program with a database this would be a long list. Spring Boot does this part for you."),
      note("Boot is not another Spring. Beans, wiring and aspects stay as you know them. Boot only prepares a context with many useful beans already in it."),
      heading("Get a project"),
      text("Most people fill in a small form on the Spring Initializr page, or use the same form in their editor. You choose Maven, Java and the features you need, and you receive a finished folder. You can also write the `pom.xml` yourself. This one is enough for a web program."),
      code("pom.xml of a Boot project (shortened)", `
<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>4.2.1</version>
</parent>
<groupId>com.example</groupId>
<artifactId>bakery</artifactId>
<version>1.0-SNAPSHOT</version>
<properties>
  <java.version>21</java.version>
</properties>
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>
</dependencies>`),
      text("Notice that the dependency has no version. The parent brings a long list of versions that were tested together. You choose one Boot version, and all the others follow. Do not write your own version beside it without a good reason."),
      heading("Starters: one name for a whole feature"),
      text("A starter is a dependency that brings everything for one feature. The one above brings Spring's web part, a web server and the translation to JSON."),
      list(
        "`spring-boot-starter-webmvc` for web pages and web interfaces",
        "`spring-boot-starter-thymeleaf` for pages filled in on the server",
        "`spring-boot-starter-restclient` for calling other programs",
        "`spring-boot-starter-jdbc` and `spring-boot-starter-data-jdbc` for SQL databases",
        "`spring-boot-starter-validation` for checking input",
      ),
      text("Version 4 cut Boot into smaller parts and renamed some starters. In older projects the web starter is called `spring-boot-starter-web`. Tests now have their own starters too, for example `spring-boot-starter-webmvc-test`."),
      heading("The main class"),
      code("The whole start of the program", `
@SpringBootApplication
public class BakeryApplication {
  public static void main(String[] args) {
    SpringApplication.run(BakeryApplication.class, args);
  }
}`),
      text("`@SpringBootApplication` combines three things that you already know or will know in a minute. The class is a configuration. The scan runs in its package and below. And automatic configuration is on."),
      text("Therefore put this class in the top package. A class in a package beside it is not found."),
      text("Start the program in your editor, or with `mvn spring-boot:run`. The log contains a line like this."),
      code("From the log", `
Tomcat started on port 8080 (http) with context path '/'`),
      text("Tomcat is a web server. You did not install it. It is a library inside your program. `mvn package` packs everything into one file, and `java -jar target/bakery-1.0-SNAPSHOT.jar` runs it on any computer with a fitting Java."),
      heading("Automatic configuration"),
      text("How does Boot know that you want a web server? It looks at the libraries that are present. If the web part and Tomcat are there, it creates the beans for them. If a database driver is there, it creates a connection to a database."),
      text("There is a polite rule in this. For many of its beans Boot first checks whether you have already defined one of that type. If you have, it steps back. So you replace a part simply by writing your own `@Bean`."),
      text("You can look at these decisions. Start the program with the option `--debug`. Boot prints a report with positive and negative matches. For a program with a database it says, among many other lines, that it found the class `HikariDataSource` and therefore set up a connection pool, and that it found no data source of yours."),
      note("When you do not understand why a bean exists or is missing, read this report before you try things at random."),
      heading("Settings outside the code"),
      text("Values that change between computers do not belong in the code. Boot reads them from `src/main/resources/application.properties`. Each line has a name and a value."),
      code("application.properties", `
server.port=9090
bakery.town=Kochi`),
      text("The first name is known to Boot and moves the server to port 9090. The second is our own. Fetch it with `@Value`."),
      code("Read your own setting", `
@Service
class Greeting {
  private final String town;

  Greeting(@Value("\${bakery.town}") String town) {
    this.town = town;
  }

  String text() { return "Welcome to our bakery in " + town; }
}`),
      text("If the setting is missing, the program does not start, and the message names the missing entry. With `${bakery.town:Pune}` you give a value for this case."),
      text("The same setting can come from outside without a change in the file, for example from the command line with `--bakery.town=Mumbai` or from an environment variable `BAKERY_TOWN`. These win against the file. This is how one packed program runs in the test room and in the shop."),
      text("Never write passwords into this file. It ends up in version control, where they are hard to remove. Pass them in from outside."),
    ],
    check: {
      question: "You define your own bean of type `DataSource` in a Boot project. What does Boot do with its automatic one?",
      options: ["It creates both and picks one at random.", "It stops with an error because there are two.", "It overwrites your bean with its own.", "It does not create its own, because yours is already there."],
      answer: 3,
      why: "Boot's data source is created only when no other exists. Your own definition always wins.",
    },
  },
  {
    slug: "pages-from-the-server",
    title: "Web pages filled in on the server",
    summary: "Answer a browser with a page, read values from the address and from a form, and redirect after saving.",
    level: "beginner",
    minutes: 13,
    body: [
      text("A browser asks for a page, and your program answers. In this lesson the program builds the finished page itself. This is called server-side rendering. The other way, a separate program in the browser that only fetches data, comes later."),
      heading("The way of a request"),
      text("The browser sends a request, for example \"GET /breads\". The word `GET` is the method and says what kind of request it is. `/breads` is the path. Inside your program these steps follow."),
      steps(
        "Tomcat receives the request and passes it to the `DispatcherServlet`. This is Spring's reception desk.",
        "The reception desk looks for a method that is responsible for this path.",
        "Your method runs, collects data and returns the name of a page.",
        "A template tool fills the data into the page.",
        "Tomcat sends the result to the browser.",
      ),
      text("You write only the method and the page. The rest comes with Boot."),
      heading("A page that never changes"),
      text("Put `about.html` into `src/main/resources/static`. Start the program and open `http://localhost:8080/about.html`. No Java code is needed. Everybody gets the same text. Pictures and style files belong there too."),
      heading("A page with data"),
      text("For changing content you need a template, which is a page with gaps. We use Thymeleaf. Add the starters `spring-boot-starter-webmvc` and `spring-boot-starter-thymeleaf`. Templates belong in `src/main/resources/templates`."),
      code("The controller", `
record Bread(String name, BigDecimal price) {}

@Controller
class BreadPages {
  private final BreadService service;
  BreadPages(BreadService service) { this.service = service; }

  @GetMapping("/breads")
  String list(@RequestParam(defaultValue = "Pune") String town, Model model) {
    model.addAttribute("town", town);
    model.addAttribute("breads", service.all());
    return "breads";
  }
}`),
      text("`@Controller` marks a bean that answers web requests. `@GetMapping` connects a path with a method. The `Model` is a bag in which you carry values to the page. The returned text `breads` is not the answer itself. It is the name of the template `breads.html`."),
      code("templates/breads.html, the important part", `
<html lang="en" xmlns:th="http://www.thymeleaf.org">
<body>
<h1>Breads of <span th:text="\${town}">town</span></h1>
<table>
  <tr th:each="b : \${breads}">
    <td th:text="\${b.name}">name</td>
    <td th:text="\${b.price}">0.00</td>
  </tr>
</table>`),
      text("`${town}` reads the value with this name from the bag. `th:text` replaces the text of the element. `th:each` repeats the row for every bread. The words `town` and `name` in the file are only seen when you open the template directly."),
      text("`th:text` also makes foreign text harmless. If a customer types HTML code as a name, the page shows the letters and does not run them. Its sister `th:utext` does not do this, so never use it for text from users."),
      heading("Values in the address"),
      text("Our method already reads one. The address `/breads?town=Kochi` carries a request parameter after the question mark. It is a pair of name and value."),
      text("A request parameter is required unless you say otherwise. If it is missing, the visitor gets the status 400, which means \"your request is wrong\". With `defaultValue` or `required = false` it becomes optional. In the second case the value is `null` when it is missing."),
      text("A value can also be a part of the path itself. This is called a path variable."),
      code("A path variable", `
@GetMapping("/breads/{name}")
String one(@PathVariable String name, Model model) {
  model.addAttribute("bread", service.find(name));
  return "bread";
}`),
      text("Use a path variable for the thing that you want, and a request parameter for wishes such as a filter or a sort order. If the parameter type is a number and somebody writes letters, Spring answers with 400 by itself."),
      heading("Send a form"),
      text("A form in the page sends values back. For this, HTTP has the method `POST`. It means \"please take this and do something with it\"."),
      code("The form and the method for it", `
<form action="/breads" method="post">
  Name: <input type="text" name="name">
  Price: <input type="number" step="0.01" name="price">
  <button type="submit">Add</button>
</form>

@PostMapping("/breads")
String add(Bread bread) {
  service.add(bread);
  return "redirect:/breads";
}`),
      text("Spring sees the parameter type `Bread` and fills it from the form fields with the same names. One path can thus have two methods, one for `GET` and one for `POST`."),
      heading("Why the redirect"),
      text("The answer `redirect:/breads` sends no page. It sends the status 302 and tells the browser: now ask for `/breads`. This looks like a detour, but it has a reason."),
      text("If the `POST` answered with the page directly, the reload button would send the form again, and the bread would be stored twice. After a redirect, a reload only repeats the harmless `GET`."),
      note("A `GET` only reads. Everything that changes something is a `POST` and ends with a redirect."),
      heading("A shared list"),
      text("`BreadService` is a singleton, and many visitors can add bread at the same time. A plain `ArrayList` can lose entries then. For this example we use a list made for several threads."),
      code("The service", `
@Service
class BreadService {
  private final List<Bread> breads = new CopyOnWriteArrayList<>();
  List<Bread> all() { return breads; }
  void add(Bread bread) { breads.add(bread); }
}`),
      text("When the program stops, the list is gone. The lessons on databases solve this."),
      heading("Four frequent slips"),
      list(
        "The page is missing in `templates`, or its name is misspelled. The visitor sees the status 500, and the log says \"Error resolving template\".",
        "No method fits the path. The status is 404.",
        "A path exists, but only for another method. The status is 405, and the answer names the allowed method.",
        "`@RequestMapping(\"/breads\")` without a method. It answers every method, also `DELETE`. Use `@GetMapping` and its sisters.",
      ),
    ],
    check: {
      question: "What does a controller method with `return \"redirect:/breads\"` send to the browser?",
      options: ["The finished page `breads.html` with the new entry.", "The text `redirect:/breads` as the content of the page.", "A short answer that asks the browser to load `/breads` itself.", "Nothing, because the server opens the address on its own."],
      answer: 2,
      why: "The browser gets the status 302 with the new address and then sends a second request, this time a `GET`.",
    },
  },
  {
    slug: "remembering-a-visitor",
    title: "Remember a visitor between two requests",
    summary: "Use request, session and application scope to build a small login, and see its limits.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("HTTP has no memory. Each request arrives as if it were the first. Yet a shop knows on the second page who you are. This lesson shows how that works with three more bean scopes."),
      heading("The session and its cookie"),
      text("At the first visit the server creates a session. This is a small store that belongs to one visitor. The visitor receives its number in a cookie. A cookie is a short text that the browser keeps and sends back with every request to the same server."),
      code("The header line with the session number", `
Set-Cookie: JSESSIONID=EECD373B52109EA7924399A22E596296; Path=/; HttpOnly`),
      text("On the very first answer, Tomcat may also write the number into the address, as `;jsessionid=...`. Addresses get copied and stored, so this is not wanted. The setting `server.servlet.session.tracking-modes=cookie` stopped it in our test."),
      text("Analogy: a cloakroom ticket. You carry only the number. The coat hangs with the staff. Whoever has your ticket gets your coat, so the number must stay secret. This is one reason why real pages use HTTPS."),
      heading("Three scopes for the web"),
      list(
        "`@RequestScope`: one object for each request. It is gone after the answer.",
        "`@SessionScope`: one object for each visitor. It lives over many requests.",
        "`@ApplicationScope`: one object for all visitors, much like a singleton.",
      ),
      text("You may put such a bean into the constructor of a normal controller. Spring passes in a proxy, a stand-in. At each call the stand-in looks up the object that belongs to the current request or visitor. So the trap of the prototype in a singleton does not appear here."),
      heading("Who is logged in"),
      text("The login remembers the name in a session bean. An application bean counts the attempts."),
      code("Two beans with different lives", `
@Component
@SessionScope
class Visitor {
  private String name;
  String name() { return name; }
  void name(String name) { this.name = name; }
}

@Component
@ApplicationScope
class Attempts {
  private final AtomicInteger count = new AtomicInteger();
  void add() { count.incrementAndGet(); }
  int count() { return count.get(); }
}`),
      text("The counter is an `AtomicInteger`, because many visitors use it at the same time. A plain `count++` would lose attempts now and then."),
      heading("The login page"),
      code("The login controller", `
@Controller
class LoginPages {
  private final Visitor visitor;
  private final Attempts attempts;
  private final StaffCheck staff;

  LoginPages(Visitor visitor, Attempts attempts, StaffCheck staff) {
    this.visitor = visitor;
    this.attempts = attempts;
    this.staff = staff;
  }

  @GetMapping("/login")
  String form() { return "login"; }

  @PostMapping("/login")
  String login(@RequestParam String name, @RequestParam String password,
               Model model, HttpServletRequest request) {
    attempts.add();
    if (!staff.matches(name, password)) {
      model.addAttribute("message", "Login failed");
      return "login";
    }
    request.changeSessionId();
    visitor.name(name);
    return "redirect:/office";
  }
}`),
      text("`StaffCheck` is a bean of your own that compares name and password. The message says only \"Login failed\". It does not say whether the name or the password was wrong, because that would help a stranger to guess names."),
      text("The call `changeSessionId()` gives the visitor a new number after the login. Someone who knew the old number can no longer use it. The stored data stays."),
      heading("Protect a page and leave it"),
      code("The office page and the logout", `
@GetMapping("/office")
String office(Model model) {
  if (visitor.name() == null) {
    return "redirect:/login";
  }
  model.addAttribute("name", visitor.name());
  model.addAttribute("attempts", attempts.count());
  return "office";
}

@PostMapping("/logout")
String logout(HttpSession session) {
  session.invalidate();
  return "redirect:/login";
}`),
      text("We tried it with two visitors. The first logged in and saw \"Hello, mira\" with two attempts counted. The second asked for `/office` without a cookie and was sent to `/login`. After the logout, the first was sent there as well."),
      text("The logout is a `POST`, sent by a small form. A plain link would be a `GET`, and another website could then log your visitors out by hiding the link in a picture."),
      heading("What does not belong in a session"),
      list(
        "Large lists. With 5,000 visitors, a small list becomes 5,000 lists in memory.",
        "Passwords. After the check they are not needed anymore.",
        "Anything that must not be lost. A session ends after some time without a request, and normally also when the server restarts.",
      ),
      text("Two requests of the same visitor can run at the same time, for example from two tabs. So a session bean can also meet the race from the lesson on scopes. This is rare, but a shopping cart should use a list made for several threads."),
      text("With two servers a new question appears. The session lives in one of them. If the second request goes to the other server, the visitor is unknown there. Then you store sessions in a shared place, or let the client send a proof with each request."),
      note("This login is for learning. In a real program use Spring Security. It also stores passwords safely, slows down guessing and protects forms against foreign websites."),
    ],
    check: {
      question: "Two visitors use the bakery at the same time. How many objects of a `@SessionScope` bean and of an `@ApplicationScope` bean are in use?",
      options: ["One of each, because all beans are singletons.", "Two of the session bean and one of the application bean.", "One of the session bean and two of the application bean.", "Two of each, because each visitor has an own program."],
      answer: 1,
      why: "The session bean exists once for each visitor. The application bean is shared by all.",
    },
  },
  {
    slug: "a-rest-api-by-hand",
    title: "A web interface for other programs",
    summary: "Return data instead of pages, choose fitting status codes, read a JSON body and handle errors in one place.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("A phone app cannot use a finished page. It wants the bare data and draws its own screen. For such callers a program offers a web interface that returns data. If it uses addresses for things and HTTP methods for actions, it is called a REST interface."),
      heading("Return the data itself"),
      text("In the lesson on pages, a returned text was the name of a template. Here the returned value itself is the answer. The annotation for this is `@ResponseBody`. `@RestController` is short for `@Controller` with `@ResponseBody` on every method."),
      code("Read orders", `
record Order(long id, String bread, int pieces) {}

@RestController
@RequestMapping("/api/orders")
class OrderApi {
  private final OrderBook book;
  OrderApi(OrderBook book) { this.book = book; }

  @GetMapping
  List<Order> all() { return book.all(); }

  @GetMapping("/{id}")
  Order one(@PathVariable long id) { return book.get(id); }
}`),
      text("`@RequestMapping` above the class gives the common start of all paths. `OrderBook` is a service that keeps the orders."),
      text("Spring turns the record into JSON. JSON is a simple text form for data: names and values in curly brackets, lists in square brackets."),
      code("Answer to GET /api/orders", `
[{"id":1,"bread":"Rye","pieces":3}]`),
      heading("Try it without a browser"),
      text("A browser address line can send only `GET`. The command line tool `curl` can send everything."),
      code("Send an order with curl", `
curl -i -H 'Content-Type: application/json' \\
     -d '{"bread":"Rye","pieces":3}' \\
     http://localhost:8080/api/orders`),
      text("The option `-i` shows the status and the headers of the answer, `-H` adds a header, and `-d` sends a body. With `-d`, curl chooses `POST` by itself."),
      heading("Receive data and answer well"),
      code("Accept a new order", `
record NewOrder(@NotBlank String bread, @Positive int pieces) {}

@PostMapping
ResponseEntity<Order> add(@Valid @RequestBody NewOrder wish) {
  Order order = book.add(wish);
  return ResponseEntity
      .created(URI.create("/api/orders/" + order.id()))
      .header("Bake-Time", "45 min")
      .body(order);
}`),
      text("`@RequestBody` tells Spring to read the JSON text into the record. `@Valid` checks the rules at its fields. It needs the starter `spring-boot-starter-validation`."),
      text("`NewOrder` has no id, because the server gives it. A type of its own for incoming data also stops callers from setting fields that are none of their business."),
      text("A `ResponseEntity` is an answer in which you choose everything: status, headers and body."),
      code("The answer", `
HTTP/1.1 201
Location: /api/orders/1
Bake-Time: 45 min
Content-Type: application/json

{"id":1,"bread":"Rye","pieces":3}`),
      heading("Status codes speak to programs"),
      text("The first digit gives the rough meaning: 2 is success, 4 is a mistake of the caller, 5 is a mistake of the server."),
      list(
        "200 is the normal success, and 201 means that something new was created.",
        "400 means that the request is not understandable or breaks a rule.",
        "401 means \"I do not know who you are\", and 403 \"I know you, but you may not\".",
        "404 means that this thing does not exist.",
        "409 means that the request does not fit the present state.",
        "500 means that the server itself failed.",
      ),
      text("Spring sends several of these for you. In our test a broken JSON text and an order with an empty bread name both gave 400. A body with the wrong `Content-Type` gave 415, \"I cannot read this format\"."),
      heading("Errors in one place"),
      text("What if an order does not exist or the oven is full? Your service should not know about status codes. It throws an exception that names the problem in the language of the bakery."),
      code("Exceptions of the service", `
class OrderNotFound extends RuntimeException {
  OrderNotFound(long id) { super("No order " + id); }
}

class OvenFull extends RuntimeException {
  OvenFull(int free) { super("Only " + free + " places left in the oven"); }
}`),
      text("You could catch them in each controller method. With many methods, the same lines appear again and again. A class with `@RestControllerAdvice` catches them for all controllers. Inside, it works with an aspect-like idea: it stands around your controllers."),
      code("One place for all errors", `
@RestControllerAdvice
class ApiErrors {
  @ExceptionHandler
  ProblemDetail notFound(OrderNotFound e) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
  }

  @ExceptionHandler
  ProblemDetail full(OvenFull e) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
  }
}`),
      text("`ProblemDetail` is a ready-made form for errors that follows a public standard. Callers can handle errors of different programs in the same way."),
      code("Answer to GET /api/orders/9", `
{"detail":"No order 9","status":404,"title":"Not Found"}`),
      note("Write the message for a stranger. Never send a stack trace or database text to the caller. Put these details into your own log."),
      heading("Three rules for good addresses"),
      list(
        "Use nouns in the path: `/api/orders/7` and not `/api/getOrder?id=7`.",
        "`GET` must not change anything. Callers and network devices may repeat it at will.",
        "Do not send a body with `GET`. The HTTP standard gives such a body no general meaning, and some devices on the way drop or refuse it.",
      ),
    ],
    check: {
      question: "A caller wants order 9, which does not exist. The service throws `OrderNotFound`, and no class handles it. What does the caller receive?",
      options: ["The status 404, because the name of the exception contains \"NotFound\".", "The status 200 with an empty body.", "The status 400, because the number was wrong.", "The status 500, because an unhandled exception counts as a server mistake."],
      answer: 3,
      why: "Spring does not guess from class names. You must connect the exception with a status, for example in a `@RestControllerAdvice`.",
    },
  },
  {
    slug: "calling-another-service-step-by-step",
    title: "Call another program over the network",
    summary: "Let two programs talk with RestClient or an interface, set time limits and expect failure.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("The bakery orders its flour from a mill. The mill has a program with a web interface. Our program must send an order there and read the answer. Now we are the caller."),
      heading("The other side"),
      text("For practice, start a second small Boot program with `server.port=9090`. It plays the mill."),
      code("The mill", `
record FlourOrder(String kind, int kilos) {}
record Delivery(String number, String kind, int kilos, BigDecimal price) {}

@RestController
class MillApi {
  @PostMapping("/deliveries")
  ResponseEntity<Delivery> order(@RequestHeader("Request-Id") String id,
                                 @RequestBody FlourOrder order) {
    BigDecimal price = new BigDecimal("0.80")
        .multiply(BigDecimal.valueOf(order.kilos()));
    var delivery = new Delivery("D-" + order.kilos(), order.kind(), order.kilos(), price);
    return ResponseEntity.status(201).header("Request-Id", id).body(delivery);
  }
}`),
      text("The header `Request-Id` carries a number for this one request. If both programs write it into their logs, you can find the two halves of the same story later."),
      heading("Call it with RestClient"),
      text("In our program we add the starter `spring-boot-starter-restclient`. `RestClient` is the present tool of Spring for calls that wait for the answer."),
      code("The client class", `
@Component
class MillClient {
  private final RestClient http;

  MillClient(RestClient.Builder builder, @Value("\${mill.url}") String url) {
    this.http = builder.baseUrl(url).build();
  }

  Delivery order(String kind, int kilos) {
    return http.post()
        .uri("/deliveries")
        .header("Request-Id", UUID.randomUUID().toString())
        .body(new FlourOrder(kind, kilos))
        .retrieve()
        .body(Delivery.class);
  }
}`),
      text("Read the chain like a sentence: a post to this address, with this header and this body, fetch the answer and turn it into a `Delivery`. The address of the mill stands in the settings as `mill.url=http://localhost:9090`, because it differs between the test room and the shop."),
      text("Our program answered an order of 50 kilos with this text from the mill."),
      code("The answer", `
{"number":"D-50","kind":"rye","kilos":50,"price":40.00}`),
      text("Keep such a client in a class of its own. The rest of the program sees only the method `order` and does not know that a network is involved. This also makes tests easy."),
      heading("Or only write an interface"),
      text("The chain is nearly the same for every address. So Spring can write the class for you. You describe the call as an interface."),
      code("The call as an interface", `
interface MillService {
  @PostExchange("/deliveries")
  Delivery order(@RequestHeader("Request-Id") String id, @RequestBody FlourOrder order);
}

@SpringBootApplication
@ImportHttpServices(group = "mill", types = MillService.class)
public class BakeryApplication { }`),
      code("application.properties", `
spring.http.serviceclient.mill.base-url=http://localhost:9090
spring.http.serviceclient.mill.connect-timeout=1s
spring.http.serviceclient.mill.read-timeout=2s`),
      text("Now `MillService` is a bean, and you can inject it. The group `mill` connects the interface with its settings. This grouping exists since Spring Framework 7 and Boot 4."),
      heading("The network will fail"),
      text("A method call inside your program nearly always returns. A call over the network may be refused, may get an error, or may hang. Plan for all three."),
      text("When the mill answered with 400, our client threw an exception of the type `HttpClientErrorException`. The status and the body of the mill are inside. Without care, our own caller then gets a 500. Better catch it and throw an exception in your own words, such as `FlourOrderRefused`."),
      text("When the mill was switched off, we got a `ResourceAccessException`. The same type appeared when it was too slow. The mill waited five seconds, and our limit was two. After two seconds the call was cut off."),
      text("In the first client we had set no limit, and it waited the full five seconds. A partner that hangs for minutes would hold your threads for minutes. Soon all threads wait, and your own program seems dead, although only the mill is ill."),
      note("Every call to another program needs a time limit. Choose it on purpose, for example from what your own caller is willing to wait."),
      text("After a cut you do not know whether the order arrived. If you simply send it again, the mill may deliver twice. Repeat only calls that do no harm when they arrive twice, or let both sides agree that the same `Request-Id` is carried out only once."),
      heading("Older ways you will meet"),
      list(
        "`RestTemplate` is in countless programs. Since Spring Framework 7.1 it is marked for removal, and its successor is `RestClient`. New code should not use it.",
        "OpenFeign from Spring Cloud also turns interfaces into clients. Its makers call it feature-complete and suggest Spring's own interfaces instead.",
        "`WebClient` belongs to the reactive style. It does not wait. It gives you an object that will hold the answer later.",
      ),
      text("Reactive means that a thread never stands still while it waits. It starts the call, does other work, and a different thread may go on when the answer comes. With thousands of slow calls at the same time this saves threads. The price is a very different way of writing, reading and searching for errors."),
      text("Since Java 21 there are virtual threads, which make waiting cheap in ordinary code. Boot uses them with the setting `spring.threads.virtual.enabled=true`. So choose the reactive style only if you need streams of data or if your whole program is already written that way."),
    ],
    check: {
      question: "The mill hangs, and your client has no time limit. What is the biggest danger for your own program?",
      options: ["The mill sends the answer twice when it wakes up.", "More and more of your threads wait for it, until your program answers nobody.", "Spring removes the client bean from the context.", "The JSON text of the answer becomes too long."],
      answer: 1,
      why: "A waiting call holds its thread. Under load all threads end up waiting, and requests that have nothing to do with the mill suffer too.",
    },
  },
  {
    slug: "sql-from-spring",
    title: "Talk to a database with SQL",
    summary: "Set up a data source, create a table, and read and write rows with JdbcTemplate and JdbcClient.",
    level: "beginner",
    minutes: 13,
    body: [
      text("Everything in memory is gone when the program stops. A database keeps it. In this lesson the bakery stores how much flour each of its shops has. You should know the four basic SQL commands: select, insert, update and delete."),
      heading("Three helpers between Java and the table"),
      list(
        "The driver is a library that speaks the language of one database product. PostgreSQL has its own driver, and so has MySQL.",
        "JDBC is the common Java interface for all drivers. Your code uses JDBC and does not depend on the product.",
        "The data source hands out open connections to the database.",
      ),
      text("Opening a connection takes time, because the program must find the server and log in. So a data source keeps a few connections open and lends them out. This store is called a connection pool. Boot uses a pool named HikariCP without any work from you."),
      heading("Prepare the project"),
      text("You need the starter `spring-boot-starter-jdbc` and a driver. For a first try, take H2. It is a small database that runs inside your program and needs no installation. By default its data lives in memory and disappears at the end."),
      code("Two dependencies", `
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>
<dependency>
  <groupId>com.h2database</groupId>
  <artifactId>h2</artifactId>
  <scope>runtime</scope>
</dependency>`),
      text("The scope `runtime` means that the driver is needed when the program runs, but your code never names it."),
      heading("Create the table"),
      text("Boot looks for two files in `src/main/resources`. It runs `schema.sql` first and `data.sql` after it."),
      code("schema.sql and data.sql", `
CREATE TABLE stock (
  id    INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  shop  VARCHAR(50)   NOT NULL,
  kilos NUMERIC(10,2) NOT NULL
);

INSERT INTO stock (shop, kilos) VALUES ('North', 100);
INSERT INTO stock (shop, kilos) VALUES ('South', 20);`),
      text("The database gives each row its number. Leave the `id` out when you insert. Older examples insert `NULL` for it. Our H2 version refused this with \"NULL not allowed for column\"."),
      text("This happens by itself only for databases inside the program. For others you must set `spring.sql.init.mode=always`. In a real project, tools such as Flyway or Liquibase manage the tables, because they remember which changes have already been made."),
      heading("Exact numbers"),
      text("The column has the type `NUMERIC(10,2)`: ten digits, two of them after the point. In Java the partner is `BigDecimal`. Do not use `double` for money or stock. It stores most fractions only nearly, and `0.1 + 0.2` gives `0.30000000000000004`."),
      text("Create the values from text, `new BigDecimal(\"0.1\")`. With `new BigDecimal(0.1)` the small error is already inside before you begin."),
      heading("Read and write with JdbcTemplate"),
      text("Without Spring, each query needs about fifteen lines: get a connection, prepare the command, walk through the rows, close everything, catch the exceptions. `JdbcTemplate` does this. Boot has already put one into the context."),
      code("The repository", `
record Stock(Integer id, String shop, BigDecimal kilos) {}

@Repository
class StockTable {
  private final JdbcTemplate jdbc;
  StockTable(JdbcTemplate jdbc) { this.jdbc = jdbc; }

  private final RowMapper<Stock> toStock = (row, number) ->
      new Stock(row.getInt("id"), row.getString("shop"), row.getBigDecimal("kilos"));

  List<Stock> all() {
    return jdbc.query("SELECT id, shop, kilos FROM stock ORDER BY id", toStock);
  }

  Stock one(int id) {
    return jdbc.queryForObject(
        "SELECT id, shop, kilos FROM stock WHERE id = ?", toStock, id);
  }

  int add(String shop, BigDecimal kilos) {
    return jdbc.update("INSERT INTO stock (shop, kilos) VALUES (?, ?)", shop, kilos);
  }
}`),
      text("A `RowMapper` explains how one row becomes one object. `query` returns a list. `queryForObject` expects exactly one row. If there is none, it throws an `EmptyResultDataAccessException` with the text \"expected 1, actual 0\"."),
      text("`update` is used for insert, update and delete. It returns the number of changed rows. Look at this number: 0 often means that the id was wrong."),
      heading("Question marks protect you"),
      text("The `?` is a place for a value. The value travels separately from the command, and the database never reads it as SQL."),
      note("Never build a command by joining text, such as `\"... WHERE shop = '\" + name + \"'\"`. A visitor could type SQL into the field and read or destroy your data. This attack is called SQL injection. Place holders prevent it."),
      heading("The newer way: JdbcClient"),
      text("`JdbcClient` does the same with a chain that reads more easily. Names replace the question marks, and for a record you often need no `RowMapper`, because the column names fit the parts of the record."),
      code("The same search with JdbcClient", `
Optional<Stock> find(int id) {
  return client.sql("SELECT id, shop, kilos FROM stock WHERE id = :id")
      .param("id", id)
      .query(Stock.class)
      .optional();
}`),
      text("A missing row now gives an empty `Optional` and no exception. For new code this is a good choice. `JdbcTemplate` remains fully valid, and you will see it often."),
      heading("Change to a real database"),
      text("For PostgreSQL you exchange the driver for `org.postgresql:postgresql` and name the address."),
      code("application.properties for PostgreSQL", `
spring.datasource.url=jdbc:postgresql://localhost:5432/bakery
spring.datasource.username=\${DB_USER}
spring.datasource.password=\${DB_PASSWORD}`),
      text("The two values in `${...}` come from environment variables. Your Java code stays the same as long as your SQL does. For MySQL the driver is called `com.mysql:mysql-connector-j`. Old projects use the earlier name `mysql:mysql-connector-java`."),
      text("Spring also translates errors. A broken command gives a `BadSqlGrammarException`, and a missing required value gives a `DataIntegrityViolationException`, whichever product you use."),
    ],
    check: {
      question: "`jdbc.update(\"UPDATE stock SET kilos = ? WHERE id = ?\", kilos, 77)` returns 0. What does this mean?",
      options: ["The command was correct, and 0 is the code for success.", "The database could not be reached.", "No row has the id 77, so nothing was changed.", "The new value of `kilos` is 0."],
      answer: 2,
      why: "The result is the number of changed rows. A wrong id is not an error for SQL, so you must check the number yourself.",
    },
  },
  {
    slug: "two-databases-one-program",
    title: "Your own data source, and two databases",
    summary: "Define data sources yourself, keep two databases apart, and know what a transaction then covers.",
    level: "advanced",
    minutes: 10,
    body: [
      text("Boot creates one data source from the settings. That is enough for most programs. This lesson shows the cases in which you do it yourself, and it trains many things from the lessons on wiring."),
      heading("When you need your own"),
      list(
        "Your program uses two databases, for example the shop and an old archive.",
        "The address is decided while the program starts, by rules that no setting can express.",
        "You work without Boot.",
      ),
      text("A single different value is no reason. The size of the pool or a time limit can be set in `application.properties`, for example with `spring.datasource.hikari.maximum-pool-size=5`."),
      heading("One data source as a bean"),
      text("A data source is an object from a library, so it needs a `@Bean` method and not a mark on a class."),
      code("Two data sources", `
@Configuration
class DataConfig {
  @Bean
  @Primary
  HikariDataSource shopData(@Value("\${shop.datasource.url}") String url,
                            @Value("\${shop.datasource.username}") String user) {
    return DataSourceBuilder.create().type(HikariDataSource.class)
        .url(url).username(user).build();
  }

  @Bean
  HikariDataSource archiveData(@Value("\${archive.datasource.url}") String url,
                               @Value("\${archive.datasource.username}") String user) {
    return DataSourceBuilder.create().type(HikariDataSource.class)
        .url(url).username(user).build();
  }
}`),
      code("application.properties", `
shop.datasource.url=jdbc:h2:mem:shop
shop.datasource.username=sa
archive.datasource.url=jdbc:h2:mem:archive
archive.datasource.username=sa`),
      text("The names of the settings are our own. We do not begin them with `spring.`, because that part belongs to Spring, and a reader should see who uses a value. A real database also needs a password, which comes from outside the file."),
      text("As soon as one data source of yours exists, Boot no longer creates its own. The settings under `spring.datasource` then have no effect. Many people search a long time for this."),
      heading("One template for each database"),
      text("The class `JdbcTemplate` now also exists twice. Each one receives its data source with a qualifier."),
      code("Two templates", `
@Bean
@Primary
JdbcTemplate shopJdbc(@Qualifier("shopData") DataSource data) {
  return new JdbcTemplate(data);
}

@Bean
JdbcTemplate archiveJdbc(@Qualifier("archiveData") DataSource data) {
  return new JdbcTemplate(data);
}`),
      text("A repository for the archive asks for its template by name."),
      code("A repository on the second database", `
@Repository
class ArchiveTable {
  private final JdbcTemplate jdbc;

  ArchiveTable(@Qualifier("archiveJdbc") JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  int sales() {
    return jdbc.queryForObject("SELECT count(*) FROM old_sale", Integer.class);
  }
}`),
      text("In our test we created one table in each database. The shop template found its row. When the archive template asked for the table of the shop, it got a `BadSqlGrammarException`. So the two were really separate."),
      heading("The danger of the favourite"),
      text("`@Primary` is comfortable. Everybody who only asks for a `JdbcTemplate` gets the shop. But if you forget the qualifier in an archive class, there is no error at the start. The class simply works on the wrong database. With luck a table is missing there. Without luck, both databases have a table with the same name."),
      text("For two databases of equal weight, leave out `@Primary` and force everyone to choose. Then a forgotten qualifier stops the program at the start."),
      note("A favourite is right when one database is clearly the normal case. Otherwise prefer the early error."),
      heading("One transaction does not cover both"),
      text("The next lesson explains transactions: several changes that count together or not at all. One thing must be said here. Spring's usual transaction manager works with one data source."),
      text("In our test Boot created a single manager, for the primary data source. If a method with `@Transactional` changes both databases and then fails, only the shop is rolled back. The archive keeps its change. We tried it: after the failure the new row was gone from the shop, but it was still in the archive."),
      text("There are techniques for a common transaction over two databases, but they are slow and heavy to run. Most teams choose another way. They write first to one database, including a note \"this must still go to the archive\". A second step reads these notes and carries them out, and repeats them if needed."),
      text("If you also want transactions on the archive, define a manager for each data source and name the right one, for example `@Transactional(\"archiveTx\")`."),
      heading("A checklist for two databases"),
      steps(
        "Name the beans by their purpose, not `dataSource1` and `dataSource2`.",
        "Put the repositories for each database into a package of their own.",
        "Write a test that proves that each repository meets its own database.",
        "Count the connections. Two pools with ten connections each, in four running copies of the program, are eighty connections.",
      ),
    ],
    check: {
      question: "You define your own `DataSource` bean. Later you change `spring.datasource.url`, but the program still uses the old address. Why?",
      options: ["The file is read only once a day.", "Boot's own data source is gone, so nobody reads this setting anymore.", "The driver keeps the first address in the database.", "Settings that begin with `spring.` cannot be changed."],
      answer: 1,
      why: "The settings under `spring.datasource` feed the data source of Boot. When you bring your own bean, you decide where its values come from.",
    },
  },
  {
    slug: "all-or-nothing-with-transactions",
    title: "All or nothing: transactions by experiment",
    summary: "Move flour between two shops, break the method on purpose and see when Spring undoes the work.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("The shop North has 100 kilos of flour, and South has 20. We want to move 30 kilos. This takes two changes in the database: less in North, more in South."),
      text("What if the program stops between the two? Then 30 kilos are gone from the books. The two changes belong together. Both must count, or none."),
      heading("The word for it"),
      text("A group of changes that counts completely or not at all is a transaction. At the end there are two possibilities. Commit means: keep everything. Rollback means: undo everything since the start."),
      text("In Spring you mark a method with `@Transactional`. An aspect stands around it. It begins a transaction, calls your method, and then decides between commit and rollback. Boot switches this on when a JDBC starter and a data source are present."),
      code("The normal case", `
@Service
class StockService {
  private final StockTable table;
  StockService(StockTable table) { this.table = table; }

  @Transactional
  public void move(int from, int to, BigDecimal kilos) {
    if (table.change(from, kilos.negate()) == 0) {
      throw new IllegalStateException("Not enough flour");
    }
    if (table.change(to, kilos) == 0) {
      throw new IllegalStateException("Unknown shop");
    }
  }
}`),
      code("The repository method behind it", `
int change(int id, BigDecimal by) {
  return client.sql("""
      UPDATE stock SET kilos = kilos + :by
      WHERE id = :id AND kilos + :by >= 0""")
      .param("by", by).param("id", id).update();
}`),
      text("After the call North has 70 and South has 50. If you ask for 300 kilos, or name a shop that does not exist, both keep their old numbers."),
      heading("Four experiments"),
      text("Reading about rollback is easy to forget. So we broke a transfer in four ways. Each time the method first took 30 kilos from North and then failed, before South received anything."),
      code("Kilos after a failure (before: North 100, South 20)", `
A  no @Transactional, RuntimeException          North 70   South 20
B  @Transactional, RuntimeException             North 100  South 20
C  @Transactional, exception caught inside      North 70   South 20
D  @Transactional, checked exception            North 70   South 20`),
      text("Only B is what we want. The others lose 30 kilos."),
      text("Case A is clear. Without a transaction each change counts at once."),
      text("Case C surprises many. The method has a `try` and a `catch`, writes a line into the log, and ends normally. The aspect outside sees a method that has ended well, and it commits."),
      note("Only an exception that leaves the method causes a rollback. If you catch one for the log, throw it again."),
      text("Case D has to do with two kinds of exceptions in Java. A checked exception, such as `IOException`, must be declared or caught. By default Spring rolls back only for unchecked ones, which are `RuntimeException` and its children, and for serious errors."),
      text("For a checked exception, say so in the annotation. With this line, case D also ended with 100 and 20."),
      code("Roll back for a checked exception too", `
@Transactional(rollbackFor = IOException.class)`),
      text("Many teams avoid the question and throw only unchecked exceptions from their services."),
      heading("Two transfers at the same time"),
      text("A transaction protects you from half-finished work. Many people believe that it also protects them from other people's work at the same time. Look at this version."),
      code("Reads, calculates, writes", `
@Transactional
public void moveBadly(int from, int to, BigDecimal kilos) {
  Stock a = table.one(from);
  Stock b = table.one(to);
  table.set(from, a.kilos().subtract(kilos));
  table.set(to, b.kilos().add(kilos));
}`),
      text("Alone it works. We then started 50 transfers of 1 kilo, eight at a time. The right result is 50 in North and 70 in South. We measured three runs."),
      code("Results of the reading version", `
run 1   North 92   South 28
run 2   North 87   South 38
run 3   North 91   South 34`),
      text("Most transfers vanished. In run 2 there were even 125 kilos in total, so flour had appeared from nothing. Two transactions read the same number, both calculate from it, and the later one overwrites the earlier. This is called a lost update."),
      text("The version at the top of the lesson gave 50 and 70 in every run. It does not send a finished number. It tells the database \"take one away\". The database changes a row for one transaction after the other. The condition `kilos + :by >= 0` in the same command also ensures that no shop falls below zero."),
      text("Two other ways exist. You can lock the rows when reading, with `SELECT ... FOR UPDATE`. Or the row has a version number, and an update counts only if the number is still the one that you read. Choose the simple relative change when it fits."),
      heading("Where the mark belongs"),
      list(
        "Put `@Transactional` on service methods. One business step is one transaction.",
        "Call the method from another bean. A call inside the same class skips the aspect, and then there is no transaction at all.",
        "Keep the method short. During a transaction it holds a database connection and perhaps locks. Do not call the mill over the network in it.",
        "For methods that only read, `@Transactional(readOnly = true)` states this clearly.",
      ),
    ],
    check: {
      question: "A method with `@Transactional` changes a row, then catches a `RuntimeException`, writes it to the log and ends. What happens to the change?",
      options: ["It is rolled back, because an exception occurred.", "It is rolled back, but only if the log was written.", "It is committed, because the exception did not leave the method.", "It stays open until the next request."],
      answer: 2,
      why: "The aspect stands outside the method. It judges only by how the method ends, and this one ended normally.",
    },
  },
  {
    slug: "repositories-without-code",
    title: "Repositories that Spring writes for you",
    summary: "Declare an interface with Spring Data JDBC, let method names become queries, and know the limits.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("The repository of the last lessons was honest work. But with ten tables, you write \"find by id\", \"find all\" and \"delete\" ten times. Spring Data takes this away. You write an interface, and Spring creates the class behind it while the program starts."),
      heading("A family of modules"),
      text("Spring Data has one module for each kind of storage. Spring Data JDBC works with SQL tables in a simple way. Spring Data JPA uses the large library Hibernate. There are more, for example for MongoDB. The basic interfaces are the same, so what you learn here helps with all of them."),
      text("We take the JDBC module, because little happens in secret. The starter is `spring-boot-starter-data-jdbc`."),
      heading("Class and interface"),
      code("A row and its repository", `
record Stock(@Id Integer id, String shop, BigDecimal kilos) {}

interface StockRepository extends ListCrudRepository<Stock, Integer> {
}`),
      text("`@Id` marks the field that belongs to the primary key. It comes from the package `org.springframework.data.annotation`. The record `Stock` belongs to the table `stock`. If the names differ, add `@Table(\"other_name\")`."),
      text("`ListCrudRepository` needs two types: the class of the row and the type of the key. CRUD stands for create, read, update and delete. You now have methods such as `findAll`, `findById`, `save`, `deleteById` and `count`, and you have not written a line of SQL."),
      text("Where is the class? There is none in your files. Print the class of the bean, and you see a name like `$Proxy124`. Spring created an object at the start that translates your calls into SQL. You inject the interface like any other bean."),
      heading("Save: insert or update?"),
      text("`save` decides by the id. An empty id means a new row. A filled one means a row that already exists."),
      code("Two calls of save", `
Stock west = repository.save(new Stock(null, "West", new BigDecimal("7")));
// west has the id that the database gave, here 5

repository.save(new Stock(west.id(), "West", new BigDecimal("8")));
// the row 5 is changed`),
      text("Use the object that `save` returns. A record cannot be changed, so your old object still has the id `null`."),
      text("Do not invent ids yourself. In our test we saved a new row with the id 500. There was no error, but afterwards no such row existed. Spring had sent an update for a row that was not there."),
      heading("Questions as method names"),
      text("For a simple search you write only the name of a method. Spring reads the name and builds the query."),
      code("Names that become queries", `
List<Stock> findByShop(String shop);
List<Stock> findByKilosLessThanOrderByShop(BigDecimal limit);`),
      text("After `findBy` come the names of the fields, joined by words such as `And`, `Or`, `LessThan` or `OrderBy`. The values are passed in the order of the parameters."),
      text("If you write a field that does not exist, the program does not start. This is better than an error at night. But renaming a field now means renaming methods as well."),
      text("Long names become hard to read. With three conditions, better write the SQL yourself."),
      heading("Your own SQL"),
      code("Queries with your own SQL", `
@Query("SELECT * FROM stock WHERE kilos > :limit")
List<Stock> richerThan(BigDecimal limit);

@Modifying
@Query("UPDATE stock SET kilos = kilos + :by WHERE id = :id")
int change(int id, BigDecimal by);`),
      text("`:limit` takes the value of the parameter with the same name. The value travels separately from the command, so it is safe against SQL injection."),
      text("A command that changes data also needs `@Modifying`. The method can then return the number of changed rows. Transactions stay in the service, as before. The transfer from the last lesson works with this repository without other changes."),
      note("Beware of \"read, change, save\" for amounts. `save` writes the finished number, and the lost update from the last lesson is back. Use a relative change as above."),
      heading("Which basic interface?"),
      list(
        "`Repository` has no methods. You declare only those that you want to allow, for example a repository that can only read.",
        "`CrudRepository` has the usual methods. Several return an `Iterable`, which is a thing you can only walk through.",
        "`ListCrudRepository` is the same, but with real lists. This is usually more practical.",
        "`PagingAndSortingRepository` adds pages and sorting. Since Spring Data 3 it no longer brings the CRUD methods. Name both interfaces if you want both.",
        "`JpaRepository` belongs to the JPA module and offers extra methods for it.",
      ),
      text("Take the smallest one that does the job. A table of closed bills should not have a public method `deleteAll`."),
      heading("When SQL by hand is better"),
      text("Reports over five tables, long texts of SQL that you want to tune, or changes of thousands of rows are better in a class with `JdbcClient`. Both styles may live in one program. They even share the same transaction, because they use the same data source."),
      text("With the JPA module much more happens behind the scenes. Objects are watched, changes are written later, and connected objects are loaded when you touch them. This is powerful, and it needs its own learning time."),
    ],
    check: {
      question: "In Spring Data JDBC you save `new Stock(500, \"Ghost\", kilos)`, and no row 500 exists. What happens?",
      options: ["A new row with the id 500 is inserted.", "The database chooses another free id.", "Spring asks whether you mean insert or update.", "Spring sends an update, which finds no row, so nothing is stored."],
      answer: 3,
      why: "A filled id means \"already exists\". For a new row leave the id empty and let the database give it.",
    },
  },
  {
    slug: "unit-tests-with-mocks",
    title: "Test one class alone",
    summary: "Write fast tests for a service with JUnit, replace its helpers with mocks and check the failure cases too.",
    level: "beginner",
    minutes: 12,
    body: [
      text("You have changed the transfer of flour. Does it still refuse when a shop has too little? You could start the program and try. A test does it in a fraction of a second, today and after every later change."),
      heading("What a test is"),
      text("A test is a small method that runs a piece of your program with known values and checks the result. A unit test checks one class alone, without a database, without a network and without a Spring context."),
      text("Tests stand in `src/test/java`, in the same package as the class. JUnit runs them, and Mockito creates pretend objects. Every Boot test starter brings both. `mvn test` runs all tests."),
      heading("The class to test"),
      code("The service", `
interface FlourStore {
  BigDecimal kilosOf(String shop);
  void change(String shop, BigDecimal by);
}

@Service
class FlourTransfer {
  private final FlourStore store;
  FlourTransfer(FlourStore store) { this.store = store; }

  void move(String from, String to, BigDecimal kilos) {
    if (store.kilosOf(from).compareTo(kilos) < 0) {
      throw new NotEnoughFlour(from);
    }
    store.change(from, kilos.negate());
    store.change(to, kilos);
  }
}`),
      text("Which cases exist? Write them down before you type. The transfer succeeds. The first shop has too little. The amount is exactly what is there. The amount is zero or negative. Each case gets its own test method."),
      text("The last case shows the value of the list. Our service accepts a negative amount and would move flour backwards. The test finds this before a customer does."),
      heading("A stand-in for the database"),
      text("The service needs a `FlourStore`. In the test we do not want a database, so we give it a mock. This is an object that looks like a `FlourStore` but does only what the test tells it."),
      code("The successful case", `
@ExtendWith(MockitoExtension.class)
class FlourTransferTest {
  @Mock
  FlourStore store;

  @InjectMocks
  FlourTransfer transfer;

  @Test
  void movesFlourFromOneShopToTheOther() {
    when(store.kilosOf("North")).thenReturn(new BigDecimal("100"));

    transfer.move("North", "South", new BigDecimal("30"));

    verify(store).change("North", new BigDecimal("-30"));
    verify(store).change("South", new BigDecimal("30"));
  }
}`),
      text("`@Mock` creates the stand-in. `@InjectMocks` creates the service and passes the stand-in to its constructor. You could also write `new FlourTransfer(store)`. That this is so easy is the reward for injection through the constructor."),
      text("The method has three parts, separated by empty lines. First prepare the situation. Then make the one call that you test. Then check what happened. Keep to this order, and everyone can read your tests quickly."),
      text("`when(...).thenReturn(...)` teaches the mock an answer. `verify` checks afterwards that a method was called with these values."),
      heading("Test the failure"),
      code("Too little flour", `
@Test
void refusesWhenTheShopHasTooLittle() {
  when(store.kilosOf("North")).thenReturn(new BigDecimal("10"));

  assertThrows(NotEnoughFlour.class,
      () -> transfer.move("North", "South", new BigDecimal("30")));

  verify(store, never()).change(any(), any());
}`),
      text("`assertThrows` is satisfied only if the call throws this exception. The last line is as important: nothing was changed. Without it, the test would also pass if the service first took the flour and then complained."),
      text("The name of a test method is a sentence about the behaviour. When it fails, the name alone should tell you what is broken. `testMove2` does not."),
      heading("Two traps"),
      text("The first is about `BigDecimal`. For Java, 30 and 30.0 are the same size, but they are not equal, because the number of digits after the point differs."),
      code("What the test tool says", `
expected: <30> but was: <30.0>
Argument(s) are different! Wanted:
flourStore.change("North", 30);`),
      text("Compare the size with `compareTo`, which gives 0 for the two. For a mock you can write `argThat(k -> k.compareTo(new BigDecimal(\"30\")) == 0)`."),
      text("The second trap: a mock that has not been taught an answer returns `null`, 0, `false` or an empty list. A `NullPointerException` in a test often means only that a `when` line is missing."),
      heading("How much to mock"),
      text("Mock what is slow or lies outside: database, network, clock, mail. Do not mock simple data such as a record. Create the real one."),
      text("If a test needs seven mocks, the class does too much. If you check each small inner call, the test breaks with every tidy-up, although the behaviour is the same. Check the result that matters to the user of the class."),
      note("Before you trust a new test, break the code on purpose and see the test fail. A test that cannot fail protects nobody."),
    ],
    check: {
      question: "Why does the failure test check `verify(store, never()).change(any(), any())`?",
      options: ["To make the test faster, because no database is used.", "Because `assertThrows` works only together with `verify`.", "To make sure that no flour was taken before the service refused.", "To teach the mock what it should answer."],
      answer: 2,
      why: "An exception alone does not show whether half of the work was already done. This line checks that nothing was changed.",
    },
  },
  {
    slug: "tests-with-the-context",
    title: "Test together with Spring",
    summary: "Start the context in a test, replace single beans, test the web layer and use the real database product.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("All unit tests are green, and still the program does not start. A bean is missing, a path is misspelled, or the SQL is wrong. A unit test cannot see this, because it never touches Spring. For these connections you need tests with the context. They are called integration tests."),
      heading("Start everything"),
      code("A test with the whole program", `
@SpringBootTest
class FlourTransferDatabaseTest {
  @Autowired
  FlourTransfer transfer;

  @Autowired
  FlourStore store;

  @Test
  void movesFlourInTheDatabase() {
    BigDecimal before = store.kilosOf("North");

    transfer.move("North", "South", new BigDecimal("30"));

    BigDecimal expected = before.subtract(new BigDecimal("30"));
    assertEquals(0, expected.compareTo(store.kilosOf("North")));
  }
}`),
      text("`@SpringBootTest` looks for your main class and starts the context as the real program would. In a test, injection into fields with `@Autowired` is fine, because nobody creates the test class by hand."),
      text("Even a test without any check is useful here. If it passes, all beans could be created and connected."),
      heading("Leave no traces"),
      text("After this test, North has 30 kilos less. The next test may count on 100. Put `@Transactional` above the test class. In a test this has a special meaning: after each method Spring rolls back."),
      text("We ran two such tests one after the other. The second one found the full 100 kilos again."),
      text("There is a catch. The commit never happens, so mistakes that show only at a commit stay hidden. And if the test talks to the program over real HTTP, the request runs in another thread with its own transaction, which is not rolled back."),
      heading("Replace one bean"),
      text("You want the whole context, but you do not want to call the real mill or send real mail. Replace just this bean by a mock."),
      code("One pretend bean in the real context", `
@SpringBootTest
class TransferWithFakeStoreTest {
  @MockitoBean
  FlourStore store;

  @Autowired
  FlourTransfer transfer;

  @Test
  void tellsTheStore() {
    when(store.kilosOf("North")).thenReturn(new BigDecimal("100"));
    transfer.move("North", "South", new BigDecimal("30"));
    verify(store).change("South", new BigDecimal("30"));
  }
}`),
      text("Spring removes its own `FlourStore` and puts the mock in this place. Up to Boot 3 the annotation was called `@MockBean`. Boot 4 has removed it, so change old tests to `@MockitoBean`."),
      text("Spring keeps a started context and uses it again for other tests with the same setup. Each different set of replaced beans needs a new start. Twenty test classes with twenty combinations therefore become slow. Use a few common setups."),
      heading("Test only the web layer"),
      text("For a controller, the questions are: Is the path right? Does the JSON look right? Does the error become the right status? For this, `@WebMvcTest` starts only the web part. Services and repositories are not created, so you supply mocks."),
      code("The controller alone", `
@WebMvcTest(OrderApi.class)
class OrderApiTest {
  @Autowired
  MockMvc mvc;

  @MockitoBean
  OrderBook book;

  @Test
  void showsAnOrder() throws Exception {
    when(book.get(7)).thenReturn(new Order(7, "Rye", 3));

    mvc.perform(get("/api/orders/7"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.bread").value("Rye"));
  }

  @Test
  void answers404ForAnUnknownOrder() throws Exception {
    when(book.get(9)).thenThrow(new OrderNotFound(9));

    mvc.perform(get("/api/orders/9"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.detail").value("No order 9"));
  }
}`),
      text("`MockMvc` sends a pretend request through Spring without a network. The second test also proves that the class with `@RestControllerAdvice` takes part. A plain unit test of the controller method could not show that."),
      text("In Boot 4 this needs the starter `spring-boot-starter-webmvc-test` with the scope `test`. With `@SpringBootTest` you must add `@AutoConfigureMockMvc` to get a `MockMvc`."),
      heading("The right database"),
      text("Some teams use H2 in tests and PostgreSQL in the shop. It is fast, but the two products differ in details of SQL, types and locks. A test can be green although the real database refuses the command."),
      text("Today many teams start the real product in a container just for the test. The library Testcontainers does this. It needs Docker or a similar tool on the computer."),
      code("PostgreSQL only for the tests", `
@SpringBootTest
@Testcontainers
class StockDatabaseTest {
  @Container
  @ServiceConnection
  static PostgreSQLContainer db = new PostgreSQLContainer("postgres:18");
}`),
      text("`@ServiceConnection` tells Boot to take address, user and password from this container. You write no address yourself. The test needs three more dependencies with the scope `test`: `spring-boot-testcontainers`, `testcontainers-postgresql` and `testcontainers-junit-jupiter`. If `schema.sql` should create the table there, remember `spring.sql.init.mode=always`. H2 remains good for learning and for quick tries."),
      heading("How many of each kind"),
      list(
        "Many unit tests. They check the rules and all special cases in milliseconds.",
        "Fewer tests of one layer, such as the web part or the SQL.",
        "A few tests of the whole program for the most important paths.",
      ),
      text("Let a build server run all of them after each change. When a mistake reaches the shop, first write a test that shows it. Then repair it. The same mistake will not come back unseen."),
    ],
    check: {
      question: "All unit tests of `OrderApi` pass, but the real program answers 404 for `/api/orders/7` because the path is misspelled. Which test would have found it with the least effort?",
      options: ["One more unit test that calls the method `one(7)` directly.", "A test with `@WebMvcTest` that requests the path.", "A test of the repository with a real database.", "A test that checks the record `Order` for equality."],
      answer: 1,
      why: "The path is only text in an annotation. It matters only when Spring reads it, so the web part must take part in the test.",
    },
  },
];
