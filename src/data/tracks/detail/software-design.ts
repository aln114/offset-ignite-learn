import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const softwareDesignDetail: Lesson[] = [
  {
    slug: "fighting-complexity",
    title: "Fighting complexity day by day",
    summary: "Invest a little in design, hide knowledge, keep layers different, and make errors impossible instead of handling them.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Working code is not enough. If every change takes the quickest way, each one adds a little disorder, and after a year everything is slow. The opposite is to spend perhaps a tenth of the time on making the structure better."),
      heading("Hide what others need not know"),
      text("Each module should keep some decisions to itself: a file format, an algorithm, a rule. Then a change stays inside. Knowledge leaks when two modules know the same thing."),
      list(
        "A frequent cause: dividing by order in time. One class reads the file, another changes it, a third writes it, and all three know the format. One class for the format is better.",
        "A getter that returns the inner map gives the secret away, even if the field is private.",
        "Do the usual thing without being asked. A caller who opens a file should not have to choose a buffer.",
      ),
      heading("Different layer, different idea"),
      text("If two layers offer the same methods, one of them adds nothing. Signs are methods that only pass a call on, and values that travel through ten methods that do not use them. Remedies: call the lower layer directly, move the work, merge the two, or keep shared things in one context object."),
      text("Decorators often become such thin layers. Before you add one, ask whether the feature belongs in the class itself."),
      heading("Take the trouble yourself"),
      text("If something is awkward, let the module deal with it, not each of its users. A setting that you hand to the user is often a decision you avoided. Can the program work out a good value, for example a time limit from measured times?"),
      heading("Together or apart?"),
      text("Put things together if they share knowledge, are always used together or overlap in meaning, or if it makes the interface simpler. Keep general and special code apart. Splitting has a price: more parts, more interfaces, more searching."),
      heading("Errors that cannot happen"),
      text("Every exception is part of your interface. Reduce the places where people must deal with one."),
      list(
        "Change the meaning. \"Delete this file\" can mean \"make sure that it is gone\". Then a missing file is no error. A substring from 5 to 100 can simply end with the text.",
        "Mask it low down, as TCP does when it sends a lost packet again.",
        "Catch many in one place high up, for example for each web request.",
        "Stop the program if nothing sensible can be done, such as when memory is used up.",
      ),
      text("Do not hide what the caller must know, such as a message that was never sent."),
      heading("Design it twice"),
      text("For each important decision, sketch two really different ways before you choose. Compare them: which has the simpler interface, which is more general, which is fast? It takes an hour, and often the best solution takes something from both."),
      note("Consistency saves thinking. Same names, same order, same style. Write it down, let a tool check it, and do not break it because you have a slightly better idea."),
    ],
    check: {
      question: "A class returns its inner list through a getter. What is wrong?",
      options: ["It is slow", "Others depend on it and can change it", "Lists are not allowed", "Nothing"],
      answer: 1,
      why: "The field is private, but the secret is out. Offer the operations that others need.",
    },
  },
  {
    slug: "names-comments-and-obvious-code",
    title: "Names, comments and obvious code",
    summary: "Choose names that create a picture, write comments that tell what code cannot, and change old code with care.",
    level: "beginner",
    minutes: 8,
    body: [
      text("Code is obvious when a reader's first guess is right. You are not the judge of that. If a reviewer finds it unclear, it is."),
      heading("Names"),
      list(
        "Precise: `block` could mean a place on the disk or in a file. `fileBlock` and `diskBlock` prevent a mix-up that can cost weeks.",
        "Not too long for a small area. `i` is fine in a loop of three lines.",
        "Always the same word for the same thing, and never for another.",
        "Yes or no values read like a statement: `isVisible`, `hasStock`.",
        "No empty additions such as `Object`, `Data` or `Info`.",
      ),
      text("If you cannot find a good name, the thing may have two jobs."),
      heading("Four excuses"),
      list(
        "\"Good code explains itself.\" It cannot tell why, nor what a caller may rely on.",
        "\"I have no time.\" A few minutes per hour are enough, and they return soon.",
        "\"Comments get old.\" Keep them beside the code and look at them in the review.",
        "\"I have only seen bad ones.\" Then learn to write better ones.",
      ),
      heading("What to write"),
      code("Useful and useless", `
// useless: repeats the name
/** Sets the limit. */

// useful: units, borders, meaning of special values
/** Largest number of open requests. 0 means no limit. Changes apply to new requests only. */
void setLimit(int limit)`),
      list(
        "For an interface: what it does, what goes in and out, side effects, errors, conditions. Not how.",
        "For a field: unit, whether borders are included, who frees it, what empty means.",
        "Inside a method: what the next piece achieves, and why in this way.",
        "For decisions that touch many classes: one place with the full story, and a short pointer elsewhere.",
      ),
      text("Use other words than the code. If the comment only contains the words of the name, it adds nothing."),
      heading("Comments first"),
      text("Write the comment for the class and its methods before the code. It is a cheap test of your design. If the text gets long and full of exceptions, the interface is too complicated."),
      heading("Changing old code"),
      text("Do not ask for the smallest change. Ask what the code would look like if it had been planned with this change from the beginning, and go as far in that direction as you can afford. Put details in the comment and not only in the commit message, because nobody searches there."),
      heading("What makes code hard to see through"),
      list(
        "Event handlers, because nobody sees who calls them. Say it in a comment.",
        "General containers such as a pair with `getKey` and `getValue`. A small record with real names is better.",
        "A declared type that differs from the real one without need.",
        "Code that does something surprising. Either change it or say it.",
      ),
    ],
    check: {
      question: "Which comment helps most?",
      options: ["`// increase i by one`", "`/** Gets the timeout. */`", "`/** Timeout in seconds, from the first byte sent. 0 waits for ever. */`", "`// TODO`"],
      answer: 2,
      why: "It gives the unit, the starting point and a special value, and none of these is visible in the code.",
    },
  },
  {
    slug: "design-for-speed-and-trends",
    title: "Fast by design, and other trends",
    summary: "Keep a design clean and fast at the same time, and judge fashions by one question: do they reduce complexity?",
    level: "intermediate",
    minutes: 6,
    body: [
      text("Clean and fast are not enemies. A simple structure usually has fewer layers and fewer special cases, so it does less work."),
      heading("How much to think about speed"),
      text("Know what is expensive: the network (thousandths of a second), a disk (thousandths or tens of millionths), creating very many objects, and jumping around in memory. If two solutions are equally simple, take the fast one. If the fast one costs a little complexity that stays hidden, it may be worth it. Otherwise begin simply and measure."),
      heading("Measure, then change"),
      list(
        "Measure before you change anything. Intuition is often wrong.",
        "Look below the surface: which part of the time goes where?",
        "Look for a basic change first: a cache, a better algorithm, fewer round trips.",
        "Measure again. If nothing improved, undo it.",
      ),
      heading("The critical path"),
      text("If you need every bit of speed, imagine the least code that has to run in the usual case. Forget your classes for a moment. Then find a clean design that comes close. Collect the special cases into one check at the start: usually it is passed at once, and everything unusual goes elsewhere."),
      heading("Judging fashions"),
      list(
        "Inheritance of interfaces is good. Inheritance of code ties parent and child together. Use it carefully.",
        "Agile work brings early feedback. The danger is to add feature after feature without design. Add abstractions, not only features.",
        "Unit tests give the courage to improve the structure.",
        "Writing tests first helps to repair a fault: the test shows it. For new things, it can lead you to think only of the next feature.",
        "Patterns fit when they fit. Do not press a problem into one.",
        "Getters and setters for every field show the inside. Avoid them where you can.",
      ),
    ],
    check: {
      question: "What do you do first when a program is too slow?",
      options: ["Rewrite the slowest-looking class", "Measure where the time goes", "Add threads", "Buy a faster server"],
      answer: 1,
      why: "Without a measurement you cannot know the cause, or whether your change helped.",
    },
  },
  {
    slug: "a-catalogue-of-refactorings",
    title: "A catalogue of refactorings",
    summary: "Know the small, named changes that improve code, what each is for, and which one undoes it.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Each of these changes has a name, so that a team can talk about it. Many come in pairs, because the right direction depends on the situation. Your editor can do several without risk."),
      heading("The basic moves"),
      list(
        "Extract function, and inline function: give a piece a name, or put it back when the name says no more than the code.",
        "Extract variable, and inline variable: the same for an expression.",
        "Change function declaration: better name, more or fewer parameters. In public code, keep the old one for a while and let it call the new one.",
        "Encapsulate variable: access shared data only through functions.",
        "Rename variable, rename field.",
        "Introduce parameter object: values that always travel together become one.",
        "Combine functions into a class, or into one step that adds the calculated values to the data.",
        "Split phase: first read and understand the input, then calculate. Between them stands a clear data structure.",
      ),
      heading("Hiding"),
      list(
        "Encapsulate record and encapsulate collection: return a copy or a read-only view, and offer `add` and `remove`.",
        "Replace primitive with object.",
        "Replace temp with query: a method in place of a variable that many need.",
        "Extract class, and inline class.",
        "Hide delegate, and remove middle man: `person.manager()` in place of `person.department().manager()`, or the opposite if there are too many such methods.",
        "Substitute algorithm: replace a whole body by a clearer one.",
      ),
      heading("Moving"),
      list(
        "Move function, move field: to where they are used most.",
        "Move statements into a function, or out to the callers.",
        "Slide statements: what belongs together stands together.",
        "Split loop: one loop for each job. It looks slower and hardly ever is, and each half can then be extracted.",
        "Replace loop with pipeline.",
        "Remove dead code. Version control remembers it.",
      ),
      heading("Data"),
      list(
        "Split variable: one variable, one purpose.",
        "Replace derived variable with query: do not store what you can calculate.",
        "Change reference to value, and value to reference: do two orders share one customer object, or does each have an equal copy?",
        "Replace magic literal: give the number a name.",
      ),
      heading("Conditions"),
      list(
        "Decompose conditional: names for the condition and both branches.",
        "Consolidate conditional: several checks with the same result become one.",
        "Guard clauses: deal with special cases first and return.",
        "Replace conditional with polymorphism.",
        "Introduce special case: an object for \"unknown customer\" that behaves sensibly.",
        "Introduce assertion: write down what must be true here.",
        "Replace control flag with `break` or `return`.",
      ),
      heading("Interfaces"),
      list(
        "Separate query from modifier: a function that answers should not change anything.",
        "Parameterize function: `raise(0.1)` in place of `tenPercentRaise()`.",
        "Remove flag argument: `bookPremium()` in place of `book(true)`.",
        "Preserve whole object: pass the object and not three of its fields.",
        "Replace parameter with query, and the opposite: can the function find it, or should it come from outside for easier tests?",
        "Remove setting method, if a value is set only once.",
        "Replace constructor with factory function.",
        "Replace function with command, and back: a long function becomes an object with fields and small methods.",
        "Return modified value, so that the reader sees the change.",
        "Replace error code with exception, and an exception with a check beforehand if the caller can know it.",
      ),
      heading("Inheritance"),
      list(
        "Pull up a method, field or constructor body, and push down.",
        "Replace type code with subclasses, and remove a subclass that does too little.",
        "Extract superclass, and collapse a hierarchy.",
        "Replace subclass or superclass with delegate: \"has a\" in place of \"is a\".",
      ),
      code("Several small steps together", `
// before
double cost(Order o) {
    double r = o.weight * 1.2;
    if (o.express) { r = r * 2; if (o.weight > 30) r = r + 15; }
    return r;
}
// after: names, a guard, no reused variable
double cost(Order order) {
    double base = order.weight * PRICE_PER_KG;
    if (!order.express) return base;
    return base * EXPRESS_FACTOR + heavySurcharge(order);
}`),
      heading("Large ones"),
      text("Some take weeks: untangling a class tree with two purposes, turning long procedures into objects, or separating the screen from the rules. Do them beside normal work, in steps that keep the program running."),
    ],
    check: {
      question: "Which refactoring undoes \"hide delegate\"?",
      options: ["Inline function", "Remove middle man", "Extract class", "Split phase"],
      answer: 1,
      why: "One adds passing methods and the other takes them away. The better direction depends on how many there are.",
    },
  },
  {
    slug: "refactoring-in-real-life",
    title: "Refactoring in real life",
    summary: "Decide when to refactor and when not to, build the tests you need, and deal with databases, branches and doubts.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Refactoring is a change of structure without a change in what the program does. It is not \"a week of cleaning\". It is part of the day."),
      heading("Two hats"),
      text("Either you add a function or you improve the structure. Change hats often, and know which one you are wearing. With the first, tests are added. With the second, none change."),
      heading("When"),
      list(
        "Before a new feature: first make the change easy, then make the easy change.",
        "To understand: put what you have just understood into names.",
        "When you pass by: leave the place a little cleaner.",
        "The third time you do the same thing.",
        "In a review, together with the author.",
      ),
      text("Do not refactor ugly code that nobody has to touch, or code that is easier to write anew."),
      heading("Tests as a net"),
      list(
        "They run with one command, in seconds, and say themselves whether all is well.",
        "See each test fail once, or you do not know whether it tests anything.",
        "Test the risky places: borders, empty lists, zero, negative numbers.",
        "Do not aim for a number. Ask: would I notice if somebody broke this?",
        "For each fault, first a test that shows it.",
        "Build fresh data for each test, so that they cannot disturb each other.",
      ),
      heading("Obstacles"),
      list(
        "Code that belongs to others: keep the old function and let it call the new one.",
        "Long-lived branches: merge every day.",
        "Databases: rename a column in several releases. Add, write both, copy, read the new one, remove.",
        "Old code without tests: look for places where you can cut and insert a test, for example a dependency that you can pass in.",
        "\"It will get slower.\" Usually not. First make it clear, then tune the few places that a measurement shows. Clear code is easier to tune.",
      ),
      heading("Tools"),
      text("An editor that understands the language can rename, extract, move and change parameters safely. Simple text replacement cannot. Even so, run the tests, because names in configuration files or reflection stay unseen."),
      note("Explaining to a manager? Do not sell beauty. Say: \"After this, the next three features take half the time.\""),
    ],
    check: {
      question: "You have to add a feature, but the structure does not fit. What is the usual order?",
      options: ["Feature first, tidy later", "Tidy first in small steps, then add the feature", "Rewrite everything", "Do both in one commit"],
      answer: 1,
      why: "The tests prove that the tidying changed nothing, and the feature then becomes easy.",
    },
  },
  {
    slug: "all-classic-patterns-in-short",
    title: "All classic patterns in short",
    summary: "Recognise the 23 well-known patterns by the problem they solve, draw small diagrams and avoid close friendships between classes.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Patterns are names for solutions that people keep finding again. The names save long explanations. Do not use one before you have its problem."),
      heading("Creating"),
      list(
        "Factory method: a subclass or function decides which object is made.",
        "Abstract factory: makes families that fit together, such as all controls for dark mode.",
        "Builder: step by step, with checks at the end.",
        "Prototype: copy a finished example.",
        "Singleton: only one. Hard to replace in tests, so prefer a container.",
      ),
      heading("Putting together"),
      list(
        "Adapter: a plug between two forms. Facade: one simple door to a complicated system.",
        "Decorator: adds something and looks the same. Proxy: looks the same and controls access, for example loads late.",
        "Composite: a folder contains files and folders, and both can tell their size.",
        "Bridge: two things vary separately, such as remote controls and devices.",
        "Flyweight: share equal, unchangeable parts among thousands of objects.",
      ),
      heading("Behaving"),
      list(
        "Strategy: exchangeable rule. State: behaviour changes with the state. Template method: the parent sets the order, and children fill steps.",
        "Observer: tell all who are interested. Mediator: everyone talks to the middle and not to each other.",
        "Command: a request as an object, so that it can wait, be repeated or undone. Memento: a saved state for going back.",
        "Iterator: go through without knowing the inside. Visitor: add an operation to a fixed set of classes. In Java, a sealed type with `switch` often does it.",
        "Chain of responsibility: pass on until somebody handles it. Interpreter: rules of a small language as objects.",
      ),
      code("State without if", `
enum Door {
    OPEN { Door push() { return CLOSED; } },
    CLOSED { Door push() { return OPEN; } };
    abstract Door push();
}`),
      heading("Do not talk to strangers"),
      text("The law of Demeter: talk only to yourself, your parameters, what you create and your own parts. `order.customer().address().city()` knows three classes. `order.deliveryCity()` knows one."),
      heading("More smells"),
      list(
        "Temporary field: only filled sometimes. Lazy class: does too little. Speculative generality: \"maybe we will need it\".",
        "Message chain: `a.b().c().d()`. Middle man: only passes on. Insider trading: two classes know too much of each other.",
        "Refused bequest: a child does not want what it inherits. Parallel hierarchies: each new class here needs one there. Alternative classes with different interfaces.",
      ),
      heading("Diagrams"),
      text("UML has many kinds. Three are enough: a class diagram (boxes with fields and methods, a triangle for \"is a\", a line for \"knows\", with numbers such as `1` and `*`), a sequence diagram (lanes for objects, time runs down, arrows are calls), and a state diagram."),
      text("With CRC cards, a group designs on paper: each card has a class, its responsibilities, and its collaborators. Play a case by passing the cards round."),
    ],
    check: {
      question: "You want to add logging to every repository without changing one. Which pattern?",
      options: ["Singleton", "Decorator", "Memento", "Builder"],
      answer: 1,
      why: "It has the same interface, logs, and calls the real one.",
    },
  },
  {
    slug: "which-treatment-for-which-smell",
    title: "Which treatment for which smell",
    summary: "Go from a smell to the exact steps that remove it, know the usual exceptions, and decide when to leave the code alone.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Knowing that code smells is half the work. This lesson gives the other half: what to do first, what next, and when not to."),
      text("No number tells you when a method is too long. Experience does. Use the signs below as questions and not as laws."),
      heading("Repeated code"),
      code("Where are the copies?", `
same class             extract function, call it twice
two sister classes     extract in both, then pull it up to the parent
similar, not equal     separate the equal from the different;
                       the parent keeps the order, children fill the steps
same aim, other way    keep the clearer way, replace the other
unrelated classes      extract a class, or decide who owns it`),
      heading("Long methods"),
      text("Look for comments. A comment that says what the next lines do is a method name waiting to be used. Extract even a single line if it needs an explanation. What counts is not the length but the distance between what the code means and how it does it."),
      text("If you cannot extract because ten local variables are in the way:"),
      steps(
        "Replace variables by small methods that calculate them.",
        "Put parameters that belong together into one object, or pass the whole object.",
        "If that is not enough, turn the method into a class of its own. The variables become fields, and then you can cut freely.",
      ),
      text("Conditions and loops are natural places to cut: a name for the condition, one for each branch, and the loop with its body."),
      heading("Large classes"),
      text("Look at the names of the fields. `depositAmount` and `depositCurrency` start alike, so they want to be together. Another sign: some fields are used only by some methods. A third way is to ask who calls the class. If the callers fall into groups that use different methods, give each group an interface. The borders of the interfaces are often good places to split."),
      text("In a window class, move data and rules out into a class that knows nothing about windows. For a while both hold a copy, and the window is told when something changes."),
      heading("Two directions of change"),
      list(
        "One class changes for two reasons, a new database and a new tax: divide it.",
        "One reason changes many classes: move the parts together, even if one class becomes a little too big at first. Dividing later is easier.",
      ),
      text("The aim is that one kind of change touches one class."),
      heading("Groups of values"),
      text("Do three values always appear together? Try this test: take one away. Do the others still make sense? A street without a house number does not, so they are one thing."),
      text("Once the new type exists, look for code that calculates with its parts. It usually belongs inside. This is how a holder of values becomes a useful class."),
      heading("Codes and choices"),
      code("What is the code used for?", `
only shown or stored          a type of its own (an enum)
decides, fixed for life       subclasses
decides, may change           state or strategy object
two or three cases, one place leave the switch, or offer separate methods
one case is "nothing there"   an object that stands for "nothing"`),
      heading("Chains and middlemen"),
      text("`order.customer().address().city()` ties you to every link. Ask what you want the city for. If it is for the delivery label, move the label code towards the address. Hiding every link behind passing methods is the other extreme: soon half the class only passes on. A few of each are normal."),
      heading("Inheritance that does not fit"),
      text("A child ignores some of what it inherits. That is mostly harmless. If it causes confusion, push the unwanted parts down into a sister class. It is serious only when the child cannot keep what the parent promises to callers. Then use \"has a\" instead of \"is a\"."),
      heading("Libraries you cannot change"),
      text("One or two methods are missing: write a helper that takes the object as its first argument. Many are missing: make a wrapper or subclass with them, and use that everywhere."),
      heading("Things made for later"),
      text("A sign that nobody needs a method: only tests call it. Delete both. Helpers that tests need for real functions may stay."),
      heading("When it should stay"),
      list(
        "Strategy and visitor pull behaviour away from its data on purpose, because the behaviour changes more often.",
        "You pass three single values and not the object, because the receiver should not depend on that class.",
        "A comment that explains why, or admits \"I am not sure about this\", is not a smell. It is the best kind.",
      ),
    ],
    check: {
      question: "A method has nine local variables, and each piece you try to extract needs seven of them. What helps?",
      options: ["Shorter variable names", "More comments", "Turn the method into a class whose fields are those variables", "Make the variables static"],
      answer: 2,
      why: "Methods of this small class share the fields, so nothing has to be passed along.",
    },
  },
  {
    slug: "refactorings-step-by-step",
    title: "Seven refactorings, step by step",
    summary: "Work through the less common refactorings with code before and after, each in steps so small that the program always runs.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A refactoring has a name, a reason and a safe order of steps. The order is what beginners skip. After every step here, the program compiles and the tests pass."),
      heading("1. Method becomes object"),
      text("For a long method with many tangled variables."),
      steps(
        "Make a class named after the method. Give it a field for each variable and parameter.",
        "Copy the body into a method `calculate()`.",
        "The old method creates the object and calls it. Test.",
        "Now extract small methods inside the new class. Nothing has to be passed.",
      ),
      code("After step 4", `
final class FareCalculation {
    private final int kilometres;
    private final boolean night;
    private long cents;
    FareCalculation(int kilometres, boolean night) {
        this.kilometres = kilometres;
        this.night = night;
    }
    long calculate() {
        addDistance();
        addNightExtra();
        return cents;
    }
    private void addDistance() { cents += 350 + kilometres * 180L; }
    private void addNightExtra() { if (night) cents += cents / 5; }
}`),
      heading("2. An object for \"nobody\""),
      text("When `if (customer == null)` stands in ten places and always leads to the same answer."),
      code("The check moves into a class", `
interface Customer { String name(); int discount(); }
record KnownCustomer(String name, int discount) implements Customer {}
record Guest() implements Customer {
    public String name() { return "Guest"; }
    public int discount() { return 0; }
}`),
      text("The source returns a `Guest` instead of null. Then remove the checks one at a time. Keep a check where a guest needs something really different."),
      note("Use it only if \"nobody\" has sensible behaviour. If a missing customer is a mistake, hiding it makes the mistake harder to find."),
      heading("3. A helper for somebody else's class"),
      text("A library date has no `nextWorkday()`. Write one helper with the date as its first argument, in one place. If you collect many, put them in a class with a name."),
      code("One home for the missing method", `
static LocalDate nextWorkday(LocalDate day) {
    LocalDate next = day.plusDays(1);
    while (next.getDayOfWeek().getValue() > 5) next = next.plusDays(1);
    return next;
}`),
      heading("4. A factory in place of a constructor"),
      text("A constructor always returns its own class and has no name. A static method has a name and can choose."),
      steps(
        "Write `static Ticket child(...)`, which calls the constructor.",
        "Move the callers over, one at a time.",
        "Make the constructor private.",
        "Now the method may return another class, and nobody notices.",
      ),
      heading("5. A two-way link becomes one-way"),
      text("`Order` knows `Customer`, and `Customer` keeps a list of `Order`. Both must be kept in step, and neither can be tested alone. Look who reads each side. If the customer's list is used in two places, let those ask the repository, and delete the list. The opposite move exists too: add the second link when many need it, and let one side alone be in charge of setting both."),
      heading("6. Value or shared thing?"),
      text("Two orders each hold their own copy of \"Mia, blue level\". When Mia rises to gold, one copy is forgotten. She should be one shared object, found by her number. For money and dates it is the other way round: equal copies that never change are simpler. Ask: if this changes, must all others see it?"),
      heading("7. Two purposes in one class tree"),
      text("The tree has `Report`, then `PdfReport` and `HtmlReport`, then `ShortPdfReport`, `LongPdfReport`, `ShortHtmlReport`, `LongHtmlReport`. The names show it: two questions are mixed, which format and how long."),
      steps(
        "Decide which question stays in the tree. Take the one with more code, here the format.",
        "Make a small type for the other: `Length`.",
        "Give `Report` a field of this type.",
        "Move the code of the short and long classes into it, one method at a time, until they are empty. Delete them.",
      ),
      text("With three formats and four lengths, you would now need seven classes. Before, it would have been twelve."),
      heading("Also in this family"),
      list(
        "Procedures that work on dumb data: turn each record into an object, put the long procedure in one class, cut it, and move each piece to the data it uses.",
        "One class with many special cases switched by flags: make a parent with the common part and a child for each case, one at a time.",
      ),
      heading("Why it is worth learning by hand"),
      text("Your editor can do many of these with a key. Without knowing the steps, though, you will not see that the big change you are afraid of is ten small ones. When you are unsure, stop, go back to the last green state, and take a smaller step. Working in pairs helps, because one of you thinks about the next step and the other about this one."),
    ],
    check: {
      question: "You replace null by a \"guest\" object. When is that a bad idea?",
      options: ["When many places check for null", "When a missing customer means that something went wrong", "When the guest has a name", "When you use records"],
      answer: 1,
      why: "The fault would then travel on quietly and appear far away.",
    },
  },
  {
    slug: "three-signs-of-complexity",
    title: "Three signs that code is getting complicated",
    summary: "Recognise the three signs in a small shop, name the cause of each one, and choose the change that removes it.",
    level: "beginner",
    minutes: 10,
    body: [
      text("You have heard that code should be simple. But what exactly is not simple? This lesson takes the three signs of complexity one by one, shows each in a few lines, and repairs it. You need only basic Python."),
      text("Complexity here means: whatever makes a program hard to understand or hard to change. The size alone does not decide it. A large program with clear parts can be easier than a small one full of surprises."),
      heading("Sign one: a small change becomes many changes"),
      text("A shop asks for 4.90 per delivery. From 50.00 on, delivery is free. All amounts are in cents."),
      code("The same rule in three places", `
def cart_page(cents):
    return cents if cents >= 5000 else cents + 490

def invoice(cents):
    return cents if cents >= 5000 else cents + 490

def reminder_mail(cents):
    missing = 5000 - cents
    return f"Only {missing/100:.2f} to go" if missing > 0 else "Free delivery"`),
      text("Now the limit goes up to 60.00. One sentence from the boss, three edits in the code. This is called change amplification: a change that is small as an idea becomes large in the code."),
      text("The danger is not the typing. The danger is the third place. The mail does not add 490, so a search for `490` does not find it. The mail goes on promising free delivery at 50.00."),
      code("One place knows the rule", `
FREE_FROM = 5000
FEE = 490

def delivery_fee(goods):
    return 0 if goods >= FREE_FROM else FEE

def missing_for_free_delivery(goods):
    return max(0, FREE_FROM - goods)`),
      text("The cart, the invoice and the mail now ask these two functions. The next change of the limit is one edit. For goods worth 4200 cents, the functions give a fee of 490 and 800 cents that are missing."),
      heading("Sign two: too much to keep in your head"),
      text("Cognitive load is the amount you must know before you can do your task safely. Look at this call:"),
      code("What do you need to know here?", `
send(order, True, False, 3, None)`),
      text("You must look up four meanings before you can change one of them. Now compare `send(order, attempts=3)`. Everything else has a sensible default, which is a value that is used when you say nothing."),
      text("Fewer lines do not always mean less load. A single clever line that needs five minutes of thinking costs more than four plain lines. Count what a reader must know, not what they must scroll past."),
      heading("Sign three: you do not know what you do not know"),
      text("The worst sign has the name unknown unknowns. You make a change, all looks well, and there was a rule that nobody told you."),
      code("A trap without a sign", `
class Till:
    def __init__(self):
        self.sales = []
        self.total = 0

    def add(self, cents):
        self.sales.append(cents)

    def close(self):
        self.total = sum(self.sales)

    def report(self):
        return f"{len(self.sales)} sales, {self.total} cents"`),
      text("Add 250 and 400, then ask for the report. It says `2 sales, 0 cents`. You had to call `close()` first. Nothing in the name `report` says so, no error appears, and the wrong number may be in the books for weeks."),
      text("With the first sign, you know what to do, and it is only tedious. With the second, you know that you must read more. With the third, you do not even know that there is a question."),
      code("The rule is gone, so nobody can forget it", `
    def report(self):
        return f"{len(self.sales)} sales, {sum(self.sales)} cents"`),
      text("The method calculates the sum itself. `close()` and the field `total` can be deleted. The report now says `2 sales, 650 cents`. A comment, \"call close() first\", would have been the second best answer. It turns the unknown into something known, but every caller still has to obey it."),
      heading("Two causes behind the three signs"),
      list(
        "Dependency: you cannot understand or change one piece without looking at another. The three functions of the shop depended on one another through the number 5000, although none calls another.",
        "Obscurity: something important cannot be seen. The rule about `close()` was important and invisible.",
      ),
      text("You cannot remove all dependencies. A function that calls another depends on it, and that is what we want. Aim for few dependencies, and for obvious ones. A call is obvious. If you change its parameters, many languages show you each place that no longer fits. Two equal numbers in two files are not obvious."),
      text("Good documentation helps with the second and the third sign. It tells the reader what to know and what to ignore. It does not help much with the first: three places stay three places, however well you describe them."),
      heading("From the sign to the remedy"),
      steps(
        "Write down the last change that annoyed you.",
        "Ask which sign it showed: many places, much to know, or a surprise.",
        "Look for the cause: a dependency, or something hidden.",
        "For many places, give the knowledge one home. For much to know, find defaults or a smaller interface. For a surprise, remove the rule. If you cannot, make breaking it an error. If that is impossible too, write it where the caller will look.",
      ),
      note("Complexity comes in small portions. No single copied number ruins a program. So the time to react is when you add the second copy, not when there are fifty."),
    ],
    check: {
      question: "A colleague changes the tax rate in the one file that contains it. A week later, a nightly job turns out to have its own copy that nobody knew about. Which sign is most visible?",
      options: ["Too many comments", "A program that is too large", "A default value that is missing", "An unknown unknown, because nothing showed that a second place existed"],
      answer: 3,
      why: "The colleague did all that seemed necessary. The missing knowledge was not visible anywhere. The second copy is also change amplification, but the harm came from not knowing about it.",
    },
  },
  {
    slug: "one-general-method-for-many-needs",
    title: "One general method for many needs",
    summary: "Turn a class full of button methods into one with a few general methods, and see why the result is shorter and clearer.",
    level: "beginner",
    minutes: 11,
    body: [
      text("When you write a class for one screen, it feels natural to give it one method for each button. This lesson shows why that goes wrong, and rebuilds such a class step by step. The language is Java, and a list is all you need to know."),
      text("Two words first. Special-purpose code is made for one use. General-purpose code can serve many uses, also some that you have not thought of."),
      heading("A playlist with a method for each button"),
      text("A music player shows a list of songs. Its screen has these buttons: remove the present song, remove the marked songs, play a song next, move a song to the top. The first draft follows the screen."),
      code("One method per button", `
void removeCurrent(Player player);
void removeMarked(Marking marking);
void playNext(Player player, String song);
void moveToTop(Player player);`),
      text("It looks tidy. Now live with it for a month."),
      list(
        "Each new button needs a new method here. Whoever works on the screen must also work on the playlist.",
        "Most methods are called from exactly one place.",
        "The playlist knows about players and markings. These are matters of the screen. If the screen changes how it marks songs, the playlist must change too.",
        "A newcomer must learn a long list of methods, each of which does very little.",
      ),
      text("The class is shallow: much to learn, little behind it. And knowledge has leaked, because two modules now know how the screen works."),
      heading("What is it really about?"),
      text("Forget the buttons and ask what a playlist is. It is a row of songs. What can happen to a row? Something is put in, something is taken out, and somebody looks at a part."),
      code("The general version", `
final class Playlist {
    private final List<String> songs = new ArrayList<>();

    int size() { return songs.size(); }

    /** The songs from position from (included) to position to (not included). */
    List<String> between(int from, int to) { return List.copyOf(songs.subList(from, to)); }

    void insert(int at, List<String> added) { songs.addAll(at, added); }

    void remove(int from, int to) { songs.subList(from, to).clear(); }
}`),
      text("Positions count from 0. The start belongs to the part, the end does not. So `remove(1, 3)` takes away the songs 1 and 2. This is a common habit in programming, and it has a nice effect: the length is simply `to - from`."),
      heading("The buttons in the new form"),
      code("The screen says what it wants", `
list.insert(current + 1, List.of("Echo"));    // play next
list.remove(current, current + 1);            // remove the present song
list.remove(markStart, markEnd);              // remove the marked songs`),
      text("Moving a song is three small steps, so the screen gets one helper of its own:"),
      code("Move, built from the general methods", `
static void move(Playlist list, int from, int to) {
    List<String> song = list.between(from, from + 1);
    list.remove(from, from + 1);
    list.insert(to, song);        // to counts in the list without the song
}`),
      text("I started with `[Rain, Harbour, Lamps, North]` and position 1 as the present song. After \"play next\" the list was `[Rain, Harbour, Echo, Lamps, North]`. After removing the present song it was `[Rain, Echo, Lamps, North]`."),
      heading("Longer calls, clearer code"),
      text("`list.remove(current, current + 1)` is longer than `list.removeCurrent(player)`. Is that not a loss?"),
      text("Think about what the author of the screen must know. Does the button remove the song that plays now, or the one that is highlighted? Does playing go on with the next one? With `removeCurrent`, they must open the other class to find out. With the general call, the answer stands in the line itself."),
      text("A method that promises to hide something its callers really need is a false abstraction. An abstraction is a simplified view that leaves out what does not matter to you. Here, which song goes away matters very much to the screen. So hiding it does not simplify anything. It only makes people search."),
      note("A question that decides a lot in design: who needs to know this, and when? Show it to those people, and hide it from all others."),
      heading("The free gift: a second user"),
      text("Next month somebody writes a small tool that cleans up old playlists. A song that appears twice should stay only once. The tool has no player, no marking and no buttons."),
      code("A tool that nobody planned for", `
static void removeRepeats(Playlist list) {
    Set<String> seen = new HashSet<>();
    for (int i = 0; i < list.size(); )
        if (seen.add(list.between(i, i + 1).get(0))) i++;
        else list.remove(i, i + 1);
}`),
      text("`seen.add` answers `false` if the song was already there. The position `i` moves on only if the song stays, because after a removal the next song slides into this place. The class `Playlist` did not change by one letter. In my test, `[North, Rain, North, Tide, Rain]` became `[North, Rain, Tide]`. With the first design, this tool could have used none of the four methods."),
      text("But the gift is not the main reason. Even if no second user ever comes, the general class has fewer methods, less code and no knowledge about the screen."),
      heading("General interface, small inside"),
      text("Does this mean that you should build everything that anybody could ever want? No. Keep two things apart:"),
      list(
        "What the class can do follows today's need. Nobody asked for shuffling, so there is no shuffling.",
        "How the interface speaks does not follow today's screen. It talks about positions and songs, not about buttons.",
      ),
      text("This middle way has a short name: somewhat general. You write only the few methods that you need now, but you phrase them in the words of the thing itself."),
      heading("How to do it with your own class"),
      steps(
        "List the special methods, and write behind each what it does to the data, without words from the screen.",
        "Mark the sentences that are nearly the same. \"Take out one song\" and \"take out several songs\" are both \"take out a range\".",
        "Write one method for each group. Replace types of the screen by types of the matter, such as a position in place of a player.",
        "Write today's calls with the new methods. If one is clumsy, stop and think again.",
        "Move what is left, such as the rule of a button, to the screen.",
      ),
    ],
    check: {
      question: "Which change makes the playlist class more general without building anything unneeded?",
      options: ["Add `shuffle()` and `sortByArtist()`, because somebody may want them", "Replace `removeCurrent` and `removeMarked` by one `remove(from, to)`", "Add a parameter `buttonName` to each method", "Make all fields public"],
      answer: 1,
      why: "One method now covers both needs and speaks only of positions. The first idea adds features that nobody asked for, and the third ties the class even closer to the screen.",
    },
  },
  {
    slug: "how-general-is-general-enough",
    title: "How general is general enough?",
    summary: "Use three questions to find the middle between a method for one button and a tool that nobody can use.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("General methods are good, so are more general methods even better? No. This lesson shows both edges of the road: too special on one side, too general on the other. Three questions keep you in the middle."),
      heading("Two honest arguments"),
      text("Some people say: build it general at once. You will need it later, and later it will be there."),
      text("Others say: nobody can predict the future. Build exactly what is needed now, and make it general when a second use appears."),
      text("Both have a point. The first group is right that a general interface is usually simpler. The second group is right that guessed features are waste. The way out is to separate the two things: be general in how the interface speaks, and be modest in what you build."),
      heading("Question one: what is the simplest interface for all my present needs?"),
      text("Look at the word \"all\". You may remove methods only as long as everybody can still do their work. If three methods become one and nothing is lost, you have found something more general."),
      text("But count the parameters as well. Here is a false victory:"),
      code("One method, but not simpler", `
List<Song> find(String title, String artist, Integer year, boolean exact,
                boolean newestFirst, int limit, boolean onlyFavourites)

find(null, "Mara Lind", null, true, false, 0, false);`),
      text("Seven search methods became one, but the reader must now understand seven parameters, and most of them do not matter for this call. The complexity did not go away. It moved from the names into the commas."),
      text("A better cut gives the caller a small piece to fill in:"),
      code("One general idea", `
List<Song> find(Predicate<Song> wanted)

find(song -> song.artist().equals("Mara Lind"));
find(song -> song.year() > 2020 && song.favourite());`),
      text("A `Predicate` is a function that answers yes or no. This method fits as long as all songs are in memory. For a database with a million songs, the class would have to see the condition, so that the database can use an index. Then a small search object with named fields fits better. The simplest interface is always the simplest one for a real need."),
      heading("Question two: in how many situations will this method be used?"),
      text("If the honest answer is \"in one\", look again. Such a method often carries the name of a button, a page, a customer or a day: `loadForStartPage`, `priceForAcme`, `sendMondayMail`."),
      text("One use is a warning and not a verdict. A long calculation that is used once may still deserve its own method, because its name and its simple parameters hide a lot. The bad case is a method that is used once and hides almost nothing."),
      text("Look for families. `loadForStartPage`, `loadForArchive` and `loadForPrint` are probably one method with a period of time and a number."),
      heading("Question three: is it still easy for what I need today?"),
      text("This question protects you from the other edge. Suppose the playlist offered only these two methods:"),
      code("Too small to be useful", `
void insertOne(int at, String song);
void removeOne(int at);`),
      text("They are simple. They are as general as can be, because everything can be built from them. But to insert an album, each caller must write a loop, and each has to get the counting right."),
      code("The loop that every caller has to write", `
for (int i = 0; i < album.size(); i++)
    list.insertOne(at + i, album.get(i));      // forget the + i, and the album is reversed`),
      text("It can also be slow. An `ArrayList` keeps its elements side by side. To insert at the front, it must first move all the others. One by one means moving them all each time."),
      text("I inserted 50,000 texts at the front of a list that already held 50,000. One by one took about 190 milliseconds on my machine. One call of `addAll` took less than 1 millisecond, because the others move only once."),
      text("So the class should support ranges itself. A sign that you went too far: the same loop, or the same three lines, stands around your method in several places."),
      heading("The three questions side by side"),
      code("What the answers tell you", `
question                          warning sign              direction
simplest for all present needs?   many parameters           split by idea, or pass an object
used in how many situations?      one, named after a page   more general
easy for today's need?            loops around each call    a bit more support inside`),
      heading("When special is right"),
      list(
        "At the top of a program, somebody has to know what the user wants. The screen of the player may have a method for each button. That is its job.",
        "For a rule that exists only once, such as a tax law, do not invent a \"rule engine\". Write the rule down clearly.",
        "If one use is very frequent, a short extra method is allowed as a comfort, as long as it only calls the general one and speaks the same language. In Java, `list.addFirst(x)` is such a comfort for `list.add(0, x)`.",
      ),
      heading("A small test before you write"),
      text("Write three calls before you write the class: today's most frequent use, today's strangest use, and a use from a completely different program. The first must be short. The second must be possible. The third should at least not sound silly. This costs five minutes, and you have not written any code that you must throw away."),
      note("Do not aim for the most general form, only for one that is general enough. If your interface needs a page of explanation before the first simple use, it is too general, even if it is elegant."),
    ],
    check: {
      question: "Five methods with one parameter each became one method with nine parameters, and most calls pass `null` for six of them. What happened?",
      options: ["The interface is now deep", "The class became faster", "The number of methods fell, but callers have to understand more than before", "The method is now used in one situation only"],
      answer: 2,
      why: "Fewer methods are an advantage only if each one stays simple. Here, every caller must look at things that do not matter to them.",
    },
  },
  {
    slug: "special-code-up-or-down",
    title: "Special code: push it up or push it down",
    summary: "Keep the middle of a program general by moving wishes of users to the top and details of devices to the bottom.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Every useful program contains special code. A guest house wants its own check-out time, and every door lock speaks its own language. You cannot avoid this. But you can decide where it lives. The examples are in Python and need no real lock."),
      heading("The mixed version"),
      text("A guest house opens its doors with a code. It has two kinds of locks. The first draft does everything in one function."),
      code("Everything knows everything", `
def give_code(door, code, arrival, nights, late):
    hour = 14 if late else 11
    leave = (arrival + timedelta(days=nights)).replace(hour=hour, minute=0)
    if door.maker == "north":
        minutes = int((leave - arrival).total_seconds() // 60)
        door.send(f"PIN {code} {arrival:%d%m%H%M} +{minutes}")
    elif door.maker == "luma":
        door.send({"key": code, "from": int(arrival.timestamp()),
                   "to": int(leave.timestamp())})`),
      text("The names `datetime`, `timedelta` and `timezone` come from Python's module `datetime`. The part `{arrival:%d%m%H%M}` writes day, month, hour and minute as digits, one after the other."),
      text("Two very different kinds of special knowledge are mixed here:"),
      list(
        "What the house wants: guests leave at 11, or at 14 if they paid for it.",
        "What the lock needs: one maker counts minutes, the other wants two times in seconds since 1970.",
      ),
      text("If the house adds a rule for groups, you touch the code for locks. If you buy a third kind of lock, you touch the code for guests. And you can test neither alone."),
      heading("Find the general sentence"),
      text("Look for a sentence that is true for every guest and for every lock. Here it is: this code opens this door from one time to another time. No word about late guests, and no word about minutes. This sentence becomes the interface."),
      code("The general middle", `
class Lock(Protocol):
    def allow(self, code: str, start: datetime, end: datetime) -> None: ...`),
      text("A `Protocol` in Python describes which methods an object must have, like an interface in Java. A class does not have to mention it."),
      heading("Push down: the drivers"),
      text("A driver is a module that translates general requests into the language of one device. Each lock gets one."),
      code("One class per kind of lock", `
class MinuteLock:
    """Speaks: code, start, and a length in minutes."""
    def __init__(self, wire): self.wire = wire
    def allow(self, code, start, end):
        minutes = int((end - start).total_seconds() // 60)
        self.wire.append(f"PIN {code} {start:%d%m%H%M} +{minutes}")

class SecondsLock:
    """Speaks: two times as seconds since 1970."""
    def __init__(self, wire): self.wire = wire
    def allow(self, code, start, end):
        self.wire.append({"key": code, "from": int(start.timestamp()),
                          "to": int(end.timestamp())})`),
      text("For the test, `wire` is a simple list that collects the messages. In real life, it would be the connection to the lock."),
      text("Operating systems use the same idea. A program reads a file in the same way from a hard disk, a memory stick or a drive on the network. Below, a driver knows each device. The large middle part does not have to know which disks will be sold next year."),
      heading("Push up: the rule of the house"),
      code("The house decides, the lock obeys", `
def check_in(lock: Lock, code: str, arrival: datetime, nights: int, late: bool = False):
    hour = 14 if late else 11
    leave = (arrival + timedelta(days=nights)).replace(hour=hour, minute=0)
    lock.allow(code, arrival, leave)`),
      text("I checked in a guest on 4 May 2026 at 16:00 UTC for two nights with a late check-out. The two drivers produced this:"),
      code("The same request in two languages", `
PIN 4711 04051600 +2760
{'key': '4711', 'from': 1777910400, 'to': 1778076000}`),
      text("2760 minutes are 46 hours, from 16:00 to 14:00 two days later. The seconds differ by 165,600, which is again 46 hours."),
      heading("Which way: up or down?"),
      text("Ask who has the reason to change this code."),
      list(
        "The reason comes from users, contracts or the look of a screen: up. The top of a program is allowed to be special.",
        "The reason comes from a device, a supplier, a file format or an operating system: down, behind the general interface.",
        "There is no such reason, and it is true for all: it belongs in the middle.",
      ),
      text("A frequent mistake is a middle that asks `if isinstance(lock, MinuteLock)`. Then a detail has climbed up through the wall again. Another is an interface that lists the abilities of one device, such as `set_minutes(code, minutes)`. The second lock would then have to calculate backwards. Design the interface from the general sentence, not from the first device on your desk."),
      heading("What if a device cannot do it?"),
      text("Sooner or later a lock arrives that knows only \"open\" and \"closed\", without times. You have three choices."),
      steps(
        "The driver makes up for it. It keeps the times itself and sends \"open\" and \"closed\" at the right moment. The middle notices nothing. Choose this if it can work reliably.",
        "The interface gets a second, honest question, such as `supports_times()`. All callers now carry a little more. Choose this only if the difference really matters to users.",
        "The lock is refused, because it cannot keep the promise. This is better than a driver that silently ignores the end time, because then the guest of last week could still get in.",
      ),
      heading("The test falls out by itself"),
      code("A lock made of a list", `
class TestLock:
    def __init__(self): self.calls = []
    def allow(self, code, start, end): self.calls.append((code, start, end))

day = datetime(2026, 5, 4, 16, 0, tzinfo=timezone.utc)
door = TestLock()
check_in(door, "4711", day, nights=1)
assert door.calls[0][2].hour == 11`),
      text("The rule of the house is tested without any lock. The drivers can be tested without guests. If a test needs both, the wall between them has a hole."),
      note("The names tell you whether it worked. The middle should contain no name of a maker and no name of a customer. Search for them from time to time."),
    ],
    check: {
      question: "A third maker sells locks that want the end time first and the start time second. Which files change?",
      options: ["The interface `Lock` and all drivers", "The function `check_in`", "All of them", "Only a new driver is added"],
      answer: 3,
      why: "The order of the values is a detail of one device. A new class translates it. If the interface had to change, it would contain something that belongs to a single lock.",
    },
  },
  {
    slug: "build-an-undo-that-knows-nothing",
    title: "Build an undo that knows nothing",
    summary: "Write a small undo and redo that works for any program, and learn to separate a mechanism, its details and its rules.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Undo looks like one feature. In fact it is three different jobs. Whoever mixes them gets a class that grows with every new button. Whoever separates them writes about thirty lines that never change again. We use Java 21 and a seating plan for a wedding."),
      heading("The task"),
      text("Guests are placed at tables. The user can swap two guests, and the screen then jumps to the table concerned. \"Undo\" must put both guests back and also show the table that was visible before. \"Redo\" repeats what was undone."),
      text("A first idea: the class `SeatingPlan` keeps a list of all changes, because it knows them. But the visible table belongs to the screen. So the screen would have to report its changes to the plan, and on undo the plan would have to call the screen back. If colours or notes can be undone tomorrow, the plan must learn about them as well. It becomes the meeting place for things that have nothing to do with seats."),
      heading("Three jobs, three places"),
      list(
        "The mechanism: remember steps, walk backwards, walk forwards. It is the same in every program.",
        "The details: how exactly do I take back this change? Only the class that made the change knows.",
        "The rule: which steps belong together for the user? Only the screen knows that a swap is one action.",
      ),
      text("Each of the three can be written without knowing the other two. That is the goal."),
      heading("The smallest possible contract"),
      code("What the mechanism must know about a step", `
interface Step { void undo(); void redo(); }`),
      text("Nothing else. No name, no type, no table number. If the mechanism needed to know more, it would not be general."),
      heading("The mechanism"),
      code("A journal for steps of any kind", `
final class Journal {
    private final Deque<List<Step>> done = new ArrayDeque<>();
    private final Deque<List<Step>> undone = new ArrayDeque<>();
    private List<Step> open = new ArrayList<>();

    /** Remembers a step that has already happened. Forgets everything that could be redone. */
    void add(Step step) {
        open.add(step);
        undone.clear();
    }

    /** Ends the present group. Does nothing if the group is empty. */
    void endGroup() {
        if (open.isEmpty()) return;
        done.push(open);
        open = new ArrayList<>();
    }

    /** Takes back the newest group. Does nothing if there is none. */
    void undo() {
        endGroup();
        if (done.isEmpty()) return;
        List<Step> group = done.pop();
        for (Step step : group.reversed()) step.undo();
        undone.push(group);
    }

    /** Repeats the group that was taken back last. Does nothing if there is none. */
    void redo() {
        if (undone.isEmpty()) return;
        List<Step> group = undone.pop();
        for (Step step : group) step.redo();
        done.push(group);
    }
}`),
      text("A `Deque` is used as a stack here: `push` puts something on top, and `pop` takes the top one off. `reversed()` for lists exists since Java 21."),
      text("Three lines deserve a second look."),
      list(
        "Undo runs through the group backwards. If a guest first moved to table 2 and then to table 5, you must take back the 5 first.",
        "`undone.clear()` in `add`: after an undo, the user does something new. The old future no longer fits, because its steps started from another state. So it is thrown away. Most programs behave like this.",
        "`undo` first ends the open group. If a screen forgot to do so, nothing is lost.",
      ),
      heading("The details"),
      code("The plan makes its own steps", `
void seat(String guest, Integer table) {
    Integer before = tableOf.get(guest);
    set(guest, table);
    journal.add(new Step() {
        public void undo() { set(guest, before); }
        public void redo() { set(guest, table); }
    });
}

private void set(String guest, Integer table) {
    if (table == null) tableOf.remove(guest);
    else tableOf.put(guest, table);
}`),
      text("`tableOf` is a map from guest to table. A guest without a table is not in the map, so `before` is `null` for a new guest, and undo removes the guest again."),
      text("Note that `undo` calls the private `set` and not `seat`. If it called `seat`, the undo itself would be written into the journal, and pressing undo twice would only go back and forth."),
      text("Is it wrong that the plan contains code for undo? No. Keep general and special apart for one mechanism at a time. Taking back a change of seats is special for undo, but it is a matter of seats. It stands next to the code that it reverses, and that is the best place."),
      heading("The rule"),
      code("The screen decides what one action is", `
void swap(String a, int tableA, String b, int tableB) {
    plan.seat(a, tableB);
    plan.seat(b, tableA);
    show(tableB);
    journal.endGroup();
}`),
      text("`show` changes the visible table and adds a step of its own, just like the plan. The journal does not notice that these steps come from two different classes."),
      text("I seated Ida at table 1 and Tom at table 2, each as one group, and swapped them. These are the states:"),
      code("What came out", `
after the swap     {Ida=2, Tom=1} shows 2
after one undo     {Ida=1, Tom=2} shows 1
after a second     {Ida=1} shows 1
after two redos    {Ida=2, Tom=1} shows 2`),
      text("One press takes back three steps, because the screen drew the line after the third."),
      heading("Check the edges"),
      list(
        "Undo with nothing left: nothing happens. I pressed it nine times, and the plan was empty and whole. That is friendlier than an error, because a user cannot count the steps.",
        "Undo, then a new change, then redo: redo does nothing. The new change stays.",
        "Undo everything, then redo everything: the state must be exactly the same as before. This makes an excellent automatic test. Do a hundred random actions, undo all, compare with the start, redo all, compare with the end.",
      ),
      heading("Traps in real programs"),
      list(
        "A step must keep the old values themselves, not a reference to a list that changes later. Keep a copy.",
        "Every change has to go through the journal. One forgotten change in between, and a later undo restores a wrong mixture.",
        "Memory grows with every step. Set a limit and drop the oldest groups. The `UndoManager` in Java's own Swing library keeps 100 edits unless you say otherwise.",
        "Some things cannot be undone, such as a sent mail. Either wait a few seconds before you send it, or do not offer undo.",
        "When typing text, nobody wants one undo per letter. That is again a rule of the screen: end the group after a pause or after a word.",
      ),
      note("The recipe works far beyond undo. Ask of any feature: what is the mechanism, what are the details, and what is the rule? Schedulers, message queues and test runners fall apart into the same three."),
    ],
    check: {
      question: "A new kind of change, the colour of a table, should be undoable. What has to change in `Journal`?",
      options: ["It needs a method `addColourStep`", "`Step` needs a field for the colour", "Nothing", "`undo()` needs one more case"],
      answer: 2,
      why: "The class that owns the colours creates a `Step` with its own `undo` and `redo`. The journal only calls them.",
    },
  },
  {
    slug: "make-special-cases-disappear",
    title: "Make special cases disappear",
    summary: "Choose data so that the empty, the first and the last case need no extra code, and check that the result is really the same.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Every `if` is a fork in the road. A reader has to follow both ways, and a test has to visit both. Some forks belong to the task: a child pays less than an adult. Others exist only because of how we stored the data. This lesson removes the second kind."),
      text("Such a fork is called a special case: a situation that the normal code cannot handle, so it gets code of its own. Typical ones are \"nothing there\", \"the first\", \"the last\" and \"at the edge\"."),
      heading("Nothing marked is also a marking"),
      text("A calendar lets you mark some days and cut them out. Often nothing is marked. The first idea is a switch that says whether a marking exists."),
      code("A flag, and the checks it brings", `
class Marked:
    def __init__(self, days):
        self.days = days
        self.active = False
        self.start = self.end = None

    def count(self):
        if not self.active: return 0
        return self.end - self.start

    def cut(self):
        if self.active:
            self.days = self.days[:self.start] + self.days[self.end:]
            self.active = False
            self.start = self.end = None`),
      text("Each new method (copy, paint, print) must ask the same question again. Forget it once, and the program calculates with `None`. There are also states that make no sense, such as `active = True` with an empty start."),
      text("Now say it differently: there is always a marking, but it can have the length zero. Then start and end are equal."),
      code("There is always a marking", `
class Marked:
    def __init__(self, days):
        self.days = days
        self.start = self.end = 0

    def mark(self, start, end):
        self.start, self.end = start, end

    def count(self):
        return self.end - self.start

    def cut(self):
        self.days = self.days[:self.start] + self.days[self.end:]
        self.end = self.start`),
      text("What does `cut` do if nothing is marked? It joins the part before the marking and the part after it. With a length of zero, nothing lies between them, so the result is the old list. In my test, cutting with nothing marked left all four days in place, and cutting the days 1 to 3 left `['Mon', 'Thu']`."),
      text("We did not hide the check. It is not needed any more. The normal rule gives the right answer."),
      heading("A border around the field"),
      text("A game counts the neighbours of each square, as in many simulations. Squares at the edge have fewer neighbours, so the code is full of borders."),
      code("Four edges, four questions", `
def neighbours(grid, r, c):
    n = 0
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            if dr == 0 and dc == 0: continue
            if r + dr < 0 or r + dr >= len(grid): continue
            if c + dc < 0 or c + dc >= len(grid[0]): continue
            n += grid[r + dr][c + dc]
    return n`),
      text("Put a frame of empty squares around the field. Now every real square has eight neighbours."),
      code("A frame of zeros", `
def with_border(grid):
    width = len(grid[0]) + 2
    return [[0] * width] + [[0, *row, 0] for row in grid] + [[0] * width]

def around(b, r, c):                 # real squares are 1 to n, not 0 to n - 1
    rows = b[r - 1:r + 2]
    return sum(sum(row[c - 1:c + 2]) for row in rows) - b[r][c]`),
      text("`[0, *row, 0]` is the old row with one zero before it and one after it. The price: the positions are shifted by one, and the frame needs a little memory. I compared both versions on 300 random fields, and every number was equal. On a field of 400 by 400, the version with the frame took about half the time in my tests. Less to decide often means less to do. But measure this for your own case. It is a pleasant side effect and not the reason."),
      heading("A list whose ends meet"),
      text("In a linked list, each element knows the one before and the one after it. Removing one has up to four cases: the only one, the first, the last, one in the middle. The trick is one extra element that holds no value and stands for both ends. It is called a sentinel, which means a guard."),
      code("No first and no last (Java)", `
private static final class Node { String name; Node before, after; }
private final Node ring = new Node();       // stands for both ends, holds no name

WaitingList() { ring.before = ring; ring.after = ring; }

void remove(Node node) {
    node.before.after = node.after;
    node.after.before = node.before;
}`),
      text("In an empty list, the guard points to itself. So every real element always has a neighbour on both sides, and two lines are enough. I removed the middle one, then the first, then the only one that was left, and added a new one afterwards. The list was right each time."),
      heading("The general recipe"),
      steps(
        "Collect the `if` statements that ask \"is there any?\", \"is it the first?\", \"is it the edge?\".",
        "Ask which value would let the normal code do the right thing: a length of zero, an empty list, a zero for a sum, an empty text, an extra element.",
        "Start with this value and never use `null` or a flag in its place.",
        "Remove the checks one at a time and run the tests.",
        "Compare the old and the new version with many random inputs, including empty ones.",
      ),
      text("Some useful neutral values: 0 for adding, 1 for multiplying, \"\" for joining texts, an empty list for collecting, `True` for \"all of them\", `False` for \"at least one\"."),
      heading("The two faces of \"empty\""),
      text("The normal code must really give the right answer for the empty case, and not just any answer. The average of no numbers is not 0. If you return 0 to avoid a check, a chart shows a temperature of 0 degrees on a day without data. There, the difference matters to the caller, so show it: an empty `Optional` in Java, or `None` together with a clear description."),
      text("Ask: if I explain the normal rule to somebody, is the empty case included? \"The sum of all sales\" for a day without sales is 0. Yes. \"The best seller\" of that day does not exist. No."),
      note("A special case that belongs to the matter stays visible. A special case that comes from your data structure should go."),
    ],
    check: {
      question: "A class keeps `discount = null` for customers without a discount, and seven methods check for `null`. What is the best remedy?",
      options: ["A helper `hasDiscount()` that all seven methods call", "Store a discount of 0 percent, so that the usual calculation is right for all", "Catch the `NullPointerException` in one place", "Give customers without a discount a class of their own with seven methods"],
      answer: 1,
      why: "Price times 100 percent is the price. The normal formula covers the case, and the checks disappear. The helper only gives the seven checks a nicer name.",
    },
  },
  {
    slug: "split-or-keep-together",
    title: "Split a method, or keep it together?",
    summary: "Judge a method by what it hides and not by its length, find pieces that belong together, and know both sides of a famous dispute.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("\"Methods must be short\" is one of the best known rules of programming. It is often useful and sometimes harmful. This lesson shows when a cut helps, when it hurts, and how to tell the difference. The examples are in Java."),
      heading("One job, six methods"),
      text("A bill of 10.00 should be divided among three people. Whole cents only, and nothing may be lost. Someone who loves short methods wrote this:"),
      code("Very short, hard to read", `
final class Splitter {
    private int rest;
    private int[] shares;

    int[] split(int cents, int people) {
        prepare(cents, people);
        fillEqualShares(cents, people);
        handOutRest();
        return shares;
    }
    private void prepare(int cents, int people) {
        shares = new int[people];
        rest = cents % people;
    }
    private void fillEqualShares(int cents, int people) {
        Arrays.fill(shares, cents / people);
    }
    private void handOutRest() { while (hasRest()) giveOneCent(); }
    private boolean hasRest() { return rest > 0; }
    private void giveOneCent() { shares[--rest]++; }
}`),
      text("Each method is tiny. Now try to answer one question: can `shares[--rest]` go outside the array? You read `giveOneCent`, then `hasRest`, then `prepare`, because `rest` is set there, and then `split`, to see the order of the calls. You had to read everything, but in small pieces and in the wrong order."),
      text("Such methods are entangled: you cannot understand one without another. Signs are fields that exist only to carry values from one small method to the next, methods that must be called in a certain order, and names that you do not trust until you have looked inside."),
      heading("The same job in one piece"),
      code("One method with a promise", `
/**
 * Divides an amount as evenly as whole cents allow.
 * The shares always add up to {@code cents}. Shares differ by one cent at most,
 * and the larger ones come first. Needs {@code cents >= 0} and {@code people >= 1}.
 */
static int[] split(int cents, int people) {
    int[] shares = new int[people];
    Arrays.fill(shares, cents / people);
    int rest = cents % people;                 // always smaller than people
    for (int i = 0; i < rest; i++) shares[i]++;
    return shares;
}`),
      text("Both versions give `[334, 333, 333]` for 1000 cents and three people, and I compared them for about 9,500 other pairs. The second has five lines of work, no fields, and the answer to our question stands in it: `rest` is always smaller than `people`."),
      text("It is also deep. The caller learns one name, two parameters and a promise. How the last cents are handed out stays inside."),
      heading("What a cut costs"),
      text("A new method is not free. It brings a name to find, parameters to understand, a place to jump to and a promise to keep. This is worth it when the piece can be understood alone. So ask:"),
      list(
        "Can I read the caller without looking into the piece?",
        "Can I read the piece without knowing who calls it?",
      ),
      text("If both answers are yes, the cut is good, even for three lines. If one answer is no, you have moved lines but not divided a thought."),
      heading("A cut that helps"),
      text("Here is a method that really does two things:"),
      code("Two thoughts in one method", `
static String reminder(String line, LocalDate today) {
    String[] parts = line.split(";");
    String name = parts[0].strip();
    LocalDate due = LocalDate.parse(parts[1].strip());
    long days = ChronoUnit.DAYS.between(today, due);
    if (days < 0) return name + ": " + -days + " days late";
    return name + ": " + days + " days left";
}`),
      text("The first half understands a line from a file. The second half writes a sentence. Each could change alone."),
      code("Two methods that do not need each other", `
record Loan(String name, LocalDate due) {}

static Loan parse(String line) {
    String[] parts = line.split(";");
    return new Loan(parts[0].strip(), LocalDate.parse(parts[1].strip()));
}

static String reminder(Loan loan, LocalDate today) {
    long days = ChronoUnit.DAYS.between(today, loan.due());
    if (days < 0) return loan.name() + ": " + -days + " days late";
    return loan.name() + ": " + days + " days left";
}`),
      text("`parse` knows nothing about reminders, and `reminder` knows nothing about files. The record between them is a clear border. You can test the sentence without inventing lines of text."),
      heading("Two good directions for a cut"),
      list(
        "Take out a helper that solves a smaller, more general task. The large method calls it. `parse` is of this kind.",
        "Divide one method into two that callers use separately, because it offered two services. This is good only if most callers need just one of the two. If all of them must now call both, one after the other, you gave them your work.",
      ),
      heading("When joining is better"),
      list(
        "Two methods share many values, or fields exist only for them.",
        "You keep jumping between them when you read.",
        "Together, they have a simpler interface than each alone.",
        "One must always follow the other. Joined, nobody can forget the second.",
      ),
      heading("A real dispute, and what both sides agree on"),
      text("Experienced people disagree about this in public. One school says: functions should be a few lines long, almost without nesting, and a good name replaces the reading. If you are not sure, cut, because joining again is easy."),
      text("The other school says: below a few dozen lines, a shorter method is hardly easier to read, while each extra interface has to be learned. First make a method deep, then as short as is comfortable."),
      text("Both agree on more than it seems. Very long methods with several jobs are bad. It is possible to cut too much. A method should not have a hidden side effect. Things that are read together should stand close together."),
      text("A practical rule for a team: do not argue about the number of lines. Name the question that a reader has, and count the places they must visit to answer it. The version with fewer places wins."),
      note("A tool that complains about methods with more than 30 lines can give a useful hint. It must not decide. If you cut only to silence it, you often get the six methods from the beginning."),
    ],
    check: {
      question: "Which sign shows most clearly that a method was divided in the wrong place?",
      options: ["The pieces have different lengths", "One piece is called only once", "To check one piece, you must read the other, because they share fields that only they use", "The pieces stand in the same class"],
      answer: 2,
      why: "The pieces are entangled, so nobody can understand them alone. One call only is no fault if the piece hides something and can be read by itself.",
    },
  },
  {
    slug: "comments-that-save-reading",
    title: "Comments that save reading",
    summary: "Write a comment that lets a caller use a method without opening it, test its examples, and know what a name can never say.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Reading code is slow. A good comment above a method gives you in ten seconds what the body would tell you in ten minutes, and sometimes what the body cannot tell you at all. This lesson takes one small function through four stages. You need basic Python."),
      heading("A small function and many questions"),
      text("A town collects old paper on a fixed day of the week. The program tells people the next date."),
      code("Stage one: only code", `
def next_collection(after, weekday):
    return after + timedelta(days=(weekday - after.weekday() - 1) % 7 + 1)`),
      text("`after.weekday()` gives the day of the week as a number, and `%` is the rest of a division. The code is short and correct. Now you want to call it. You have questions:"),
      list(
        "Does `weekday` begin with 0 or with 1? Is the first day Monday or Sunday?",
        "If today is a collection day, do I get today or next week?",
        "Is that an accident or a decision?",
      ),
      text("The first two answers are in the body, but you must calculate to find them. The third is nowhere. The next developer may \"repair\" it."),
      heading("Can the name say it all?"),
      text("Some people advise: do not write a comment, choose a better name. Let us try."),
      code("Stage two: the name as a comment", `
first_collection_day_strictly_later_than(today, 2)`),
      text("This is better than nothing, and good names are worth the effort. But look at what happened. The reason is still missing, and so is the meaning of 2. Everybody who calls the function has to type and read the long name again. A comment is written once and read only by those who need it."),
      heading("First let the code say what it can"),
      text("Some knowledge does fit into code. Put it there, because a computer can check it."),
      list(
        "A type in the signature: `after: date` says that no text is expected. Tools such as mypy check this before the program runs.",
        "A named value: `calendar.WEDNESDAY` is clearer than `2`.",
        "A check with a clear message for a wrong call.",
      ),
      text("What remains is for the comment: the promise in one sentence, the border cases, the reason, and what the caller must do before or after."),
      heading("The comment that a caller reads"),
      code("Stage three: the promise stands above the body", `
def next_collection(after: date, weekday: int) -> date:
    """Return the first collection day that is later than \`after\`.

    weekday: 0 is Monday, 6 is Sunday.
    If \`after\` is itself a collection day, the answer is one week later,
    because the truck has already been ordered.

    >>> next_collection(date(2026, 3, 2), weekday=2)
    datetime.date(2026, 3, 4)
    >>> next_collection(date(2026, 3, 4), weekday=2)
    datetime.date(2026, 3, 11)
    """
    # 1 to 7 days ahead, never 0: "- 1" and "+ 1" move the zero of % 7 to the end.
    days = (weekday - after.weekday() - 1) % 7 + 1
    return after + timedelta(days=days)`),
      text("The text in three quotation marks is called a docstring. Python keeps it with the function, and `help(next_collection)` shows it. In Java, a Javadoc comment does this job."),
      text("Such a text is an interface comment: it tells a caller all they need for a correct call. It does not say how the function calculates. That would be useless for the caller, and wrong as soon as somebody changes the calculation."),
      text("The line with `#` has another reader: the person who changes the body. It explains the one thing in the formula that nobody sees at first sight."),
      heading("Let the computer check the examples"),
      text("The strongest argument against comments is that they become old and then lie. For examples, there is a remedy. Lines that begin with `>>>` can be run and compared."),
      code("Stage four: run the comment", `
python3 -m doctest next_day.py`),
      text("No output means that all examples are right. Then I \"simplified\" the formula to `(weekday - after.weekday()) % 7`, as a hurried colleague might do, and ran it again. This is the central part of the output:"),
      code("The comment protests", `
Failed example:
    next_collection(date(2026, 3, 4), weekday=2)
Expected:
    datetime.date(2026, 3, 11)
Got:
    datetime.date(2026, 3, 4)`),
      text("The example with the border case caught the mistake. The first example did not notice anything. So always choose an example at the border as well."),
      text("The reason with the truck cannot be tested. For such sentences, only a careful look in the review helps. Keep them close to the code they describe, and keep them short."),
      heading("Which sign of complexity does a comment cure?"),
      list(
        "Too much to know: yes. The reader learns what matters for the call, and also what they may ignore.",
        "A surprise that nobody expects: yes. A comment can point to a connection that the code does not show.",
        "One change in many places: no. A comment can only list the places.",
      ),
      text("Here is an example of the second kind:"),
      code("A pointer to a hidden partner", `
# The mobile app reads these three columns by position.
# New columns go to the end. Ask the app team before you remove one.
COLUMNS = ["id", "day", "street"]`),
      text("No tool finds this connection, because the app lives in another project. The comment turns an unknown danger into a known one. Best of all would be to remove the dependency, for example by reading the columns by name. Until then, two lines prevent a bad evening."),
      heading("Are comments a failure?"),
      text("There is a public dispute about this. One side says: each comment admits that we could not express ourselves in code. So try hard to make it unnecessary, by better names and small methods."),
      text("The other side says: comments contain a different kind of information. Code tells the machine exactly what to do. The comment tells people what they may rely on and why. No language can say the second completely, so there is nothing to be ashamed of."),
      text("In daily work, the two sides are closer than they sound. Both would delete `# add one to i`. Both would rename `d` to `days_late` before they explain it. The dispute is mainly about how much text a clear method still needs. My advice: for each method that people outside the file call, write the promise. Inside a body, first try to make the code clearer."),
      text("If colleagues avoid comments because these look like weakness, the knowledge does not disappear. It stays in one head."),
      heading("Test your comment in five minutes"),
      steps(
        "Copy only the signature and the comment, without the body.",
        "Give them to a colleague and ask: how would you call this, and what do you get at the border?",
        "Note each question they ask. Each one is a gap in the comment, or a weakness of the interface.",
        "Cut every sentence that did not help them.",
      ),
      note("If the caller has to open the body, the method has not hidden anything yet. The comment is what completes the abstraction."),
    ],
    check: {
      question: "A colleague changes the calculation inside a method. The result stays the same in every case. What should happen to a good interface comment?",
      options: ["It must be rewritten, because the code is new", "It should be deleted, since it is old", "Nothing, because it described the promise and not the way", "It should list both ways of calculating"],
      answer: 2,
      why: "The interface comment speaks to callers, and for them nothing changed. If it had to change, it contained details of the inside. A comment within the body may need an update.",
    },
  },
  {
    slug: "decide-what-matters",
    title: "Decide what matters",
    summary: "Find the few facts that explain the rest, show them clearly, hide everything else, and learn from your wrong guesses.",
    level: "advanced",
    minutes: 14,
    body: [
      text("All lessons about design contain the same decision: what does a reader have to see, and what may be hidden? An interface shows what matters to callers. A name contains the two or three words that say most. A method that must be fast is built around its usual path. This lesson is about the decision itself. The examples are in Python and Java."),
      heading("Look for leverage"),
      text("Analogy: with a long lever, a small push lifts a heavy stone. In design, leverage means: one fact or one method that settles many questions at once."),
      text("You know one kind already. In the playlist, the general method `remove(from, to)` serves many buttons, while `removeCurrent` serves one. It has more leverage."),
      text("A second kind is a rule that is always true. Such a rule is called an invariant. A room can be booked by the hour, and the class keeps this promise:"),
      code("One rule with leverage", `
class Bookings:
    """Booked times of one room.

    Always true for \`spans\`: sorted by start, and no two overlap.
    Touching is allowed: (9, 10) and (10, 12) may stand side by side.
    """
    def __init__(self): self.spans = []

    def add(self, start, end):
        """Books start (included) to end (not included). Returns False, and changes
        nothing, if any part of this time is taken. Needs start < end."""
        i = bisect_right(self.spans, (start, end))
        if i > 0 and self.spans[i - 1][1] > start: return False
        if i < len(self.spans) and self.spans[i][0] < end: return False
        self.spans.insert(i, (start, end))
        return True`),
      text("`bisect_right` comes from Python's module `bisect`. It finds the place where a new element belongs in a sorted list, in very few steps."),
      text("Look how many answers follow from the one sentence \"sorted, and no two overlap\":"),
      list(
        "To check a new booking, it is enough to look at the neighbour on the left and the one on the right. All others are further away.",
        "The plan of the day can be printed by going through the list once. No sorting is needed.",
        "Free times are simply the gaps between neighbours.",
      ),
      text("I booked (9, 10), then (10, 12), then tried (11, 13). The answers were True, True and False. Then I compared the class with a slow version that checks every pair, on 500 random days with 30 attempts each. Both always agreed."),
      text("So this sentence deserves the best place, at the top of the class. A sentence such as \"uses a list\" deserves no place at all."),
      heading("Collect first, then choose"),
      text("It is easier to see what matters if you have several candidates in front of you. Take a variable that needs a name. Write down all words that have to do with it: time, server, seconds, answer, limit, wait, number. Now ask which two or three would help a reader most."),
      list(
        "The type is a number: anybody can see this.",
        "It is a limit: important, since `wait` alone could be the time already waited.",
        "The unit is seconds: important, because a mix-up with milliseconds is costly.",
      ),
      text("The result is `max_wait_seconds`. The same works for an interface: sketch two or three versions, and see what appears in all of them. That is probably the core."),
      heading("If you do not know, bet"),
      text("At the beginning of a project, nobody can be sure. Do not wait for certainty, and do not try to keep everything open. Make a bet that you can check later."),
      steps(
        "Write one sentence: \"I believe that the most important thing here is ..., because ...\"",
        "Build as if it were true.",
        "After some weeks, read the sentence again. Was it right?",
        "In both cases, ask which signs you could have seen at the start.",
      ),
      text("An example: \"I believe that most users look for a free room, and few look for a person.\" If it turns out that the reception mostly types names, you were wrong, but you learned to watch the reception before the next design. Without the written sentence, you would remember that you had always known it."),
      heading("Let fewer things matter"),
      text("The best treatment for a detail is to make it unimportant. There are four ways."),
      list(
        "Fewer parameters: ask only for what you cannot work out.",
        "Good defaults: the usual case needs no word.",
        "Fewer places: a fault that one module repairs itself does not matter to the others.",
        "Values that the program finds itself: then nobody has to set them.",
      ),
      code("From five decisions to one", `
# before: each caller decides about everything
make_previews(folder, 320, 4, "/tmp", True)

# after: one decision, and the rest only on request
def make_previews(folder, *, width=320, workers=None):
    """Writes a small picture beside each large one. workers=None: one per processor."""
    workers = workers or os.cpu_count() or 1`),
      text("The `*` means that the parameters after it can only be given with their name. So nobody has to guess what 320 is. The folder for temporary files and the last switch are gone, because no caller had a reason to choose them."),
      heading("Show what matters"),
      text("There are three ways to give something weight."),
      list(
        "Place: put it where people look first, such as a name, the first sentence of a comment, or a parameter of the most used method.",
        "Repetition: the same idea with the same word returns everywhere, such as `start` (included) and `end` (not included).",
        "Position in the structure: the most important idea stands in the middle, and other parts are arranged around it. In the lesson about special code, the general `Lock` in front of all door locks was of this kind.",
      ),
      text("You can also turn this around, and this gives you a test for existing code. What stands in the best places and returns again and again claims to be important. Is it? This small script counts the names of parameters:"),
      code("What does the code claim to be about?", `
import ast, sys
from collections import Counter
from pathlib import Path

seen = Counter()
for file in Path(sys.argv[1]).rglob("*.py"):
    for node in ast.walk(ast.parse(file.read_text(encoding="utf-8"))):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            seen.update(a.arg for a in node.args.args if a.arg not in ("self", "cls"))
print(seen.most_common(5))`),
      text("`ast` reads Python code as a tree, so the script finds functions without running them. Save it as `params.py` and give it the folder of a project: `python3 params.py src`. I ran it on two parts of Python's own library, version 3.13:"),
      code("Two honest answers", `
logging   record 43, msg 31, level 20, name 10, config 9
asyncio   sock 77, loop 44, protocol 41, exc 37, data 32`),
      text("The numbers fit. Logging is about records, messages and levels. `asyncio` is about waiting for network connections, which are called sockets. If your booking program answers with `db`, `user_token` and `debug` instead of rooms and times, technical details have taken the best places."),
      heading("Mistake one: too much is important"),
      text("Everything is on the table, and the reader has to sort it. Signs are parameters that most callers fill with `null`, settings that nobody ever changes, and thin classes that each show one detail."),
      text("A well-known case is reading a file in Java. The class `FileInputStream` asks the operating system for every single `read()`. For a buffer, a piece of memory that takes many bytes at once, you need to know and add a second class."),
      code("A detail that every caller has to know", `
InputStream slow = new FileInputStream(file);
InputStream fast = new BufferedInputStream(new FileInputStream(file));`),
      text("I read 5 million bytes one by one. The first needed between 1.1 and 1.6 seconds, the second about a tenth of a second. Nearly everybody wants the second. So the usual case should be the short one, and the rare case may cost an extra word."),
      heading("Mistake two: something important is missing"),
      text("This is the opposite and does more harm, because nobody sees it. The rule is not written anywhere, or the operation that everybody needs does not exist. Signs are the same few lines around each call, questions that newcomers ask every time, and faults after which somebody says: \"Oh, you have to know that.\""),
      text("The class `Bookings` has a weak point of this kind. `add` answers `False` if the room is taken. A caller who does not look at the answer believes that the room is booked. The comment says it, but is this enough for something so important? One of the exercises is about this."),
      note("Mistake one annoys people every day, so somebody will complain. Mistake two is silent. So search for it actively: ask the last person who joined what surprised them."),
      heading("More than code"),
      text("The same skill helps with texts and talks. Name two or three main ideas at the beginning, arrange the rest around them, and say for each detail which idea it belongs to. Leave out what serves none."),
      text("It also helps with your own day. From thirty tasks, choose the two that make others easier or unnecessary, and begin there."),
      text("Some people quickly separate the important from the unimportant, and others call this good taste. You can train it with many written bets and an honest look back."),
    ],
    check: {
      question: "Which sentence about a class for a queue of print jobs has the most leverage?",
      options: ["\"Uses an `ArrayDeque` inside\"", "\"Was written for the office on the second floor\"", "\"Jobs of one person are always printed in the order in which they were sent\"", "\"Has six methods\""],
      answer: 2,
      why: "It is a rule that is always true. From it, users and developers can work out the answer to many questions, such as whether a corrected version can come out before the first one. The others are details or can be seen at once.",
    },
  },
];
