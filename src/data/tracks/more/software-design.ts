import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const softwareDesignMore: Lesson[] = [
  {
    slug: "deep-modules-and-simple-interfaces",
    title: "Deep modules, simple interfaces",
    summary: "Recognise complexity by its symptoms, design general interfaces that hide a lot, and remove special cases.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Complexity is whatever makes a system hard to understand or change. It rarely arrives at once. It grows from hundreds of small decisions that each seemed harmless."),
      heading("Three symptoms"),
      list(
        "One small change touches many places.",
        "You must keep a lot in your head to change anything.",
        "You cannot even tell what you need to know. This is the worst, because you find out from a bug.",
      ),
      text("Two causes are behind them: parts depend on each other, and important things are not visible."),
      heading("Depth"),
      text("A module has a cost, its interface, and a benefit, what it does for you. A deep one offers much behind a small interface. Reading a file is an example: open, read, close, and behind it lie disks, caches and permissions. A shallow one has an interface nearly as complicated as its inside."),
      heading("Slightly general"),
      text("Build for today's need, but let the interface speak of the general idea. Suppose a calendar must show \"next week\" and \"this month\"."),
      code("From special to general", `
// tied to today's screens
List<Event> eventsOfNextWeek();
List<Event> eventsOfThisMonth();
List<Event> eventsForTheHomePage();

// one method that serves them all, and tomorrow's screens too
List<Event> eventsBetween(LocalDate from, LocalDate to);`),
      text("The calendar no longer knows the screens, and the screens say clearly what they want. Ask yourself:"),
      list(
        "What is the simplest interface that covers all present needs?",
        "In how many situations will this method be used? If in one, it is probably too special.",
        "Is it still easy for today's case? If callers have to write loops around it, it is too general.",
      ),
      text("Special code has to live somewhere. Push it up into the application, or down behind a common interface, like drivers for different printers. Keep the middle free of it."),
      heading("Make special cases normal"),
      text("Many `if` statements exist for an empty state. Often you can define it so that it behaves like all others. An empty list is better than `null`, and a search range of length zero needs no extra check."),
      heading("Long or short methods?"),
      text("Short is good, but not at any price. If you cannot understand one method without reading another, splitting them made things worse. Split where a part has a meaning of its own. Keep together what is always read together."),
      heading("Comments"),
      text("Code shows what happens. It cannot show why, what a caller may rely on, or what was left out on purpose. A good interface comment saves people from reading the inside. If a comment only repeats the code, delete it. If a comment is hard to write, the design may be the problem."),
      heading("What matters most?"),
      text("Good design makes important things visible and hides the rest. Let the important ideas appear in names, in the interface and early in the text. Give everything else a sensible default. Two mistakes are possible: treating too much as important, so that every caller must decide about details, and hiding something that callers really need."),
    ],
    check: {
      question: "What makes a module deep?",
      options: ["It has many layers", "It does much behind a small interface", "It has many methods", "It is used rarely"],
      answer: 1,
      why: "Users learn little and gain a lot. That is the best ratio of cost and benefit.",
    },
  },
  {
    slug: "code-smells-and-remedies",
    title: "Code smells and their remedies",
    summary: "Learn the warning signs of code that needs care, and the small, safe change that usually helps with each.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A smell is a hint and not proof. It says \"look here\". Refactoring means changing the structure without changing what the program does, in steps so small that nothing breaks."),
      heading("Too much of something"),
      list(
        "The same code twice: extract it into one method. If the copies are in two classes, think about which one owns it.",
        "Long methods: extract a piece wherever you would write a comment, and name it after the purpose.",
        "Large classes: look for fields that belong together, and move them out with their methods.",
        "Long parameter lists: pass an object, or let the method ask for what it can find itself.",
        "Groups of values that always travel together, such as street, city and postcode: make a type.",
        "Simple types for everything: a phone number is more than text.",
      ),
      heading("Changes in the wrong places"),
      list(
        "One class changes for many reasons: split it by reason.",
        "One reason changes many classes: bring those parts together.",
        "Two class trees that always grow in pairs: let one refer to the other, and remove the double.",
      ),
      heading("Too close to others"),
      list(
        "A method that uses another object's data more than its own: move it there.",
        "Chains such as `order.getCustomer().getAddress().getCity()`: offer the wanted answer on the first object. But a class that only passes calls on has no purpose either.",
        "Two classes that know each other's private matters: move code, or give the shared part its own class.",
        "Subclasses that do not want what they inherit: use composition.",
      ),
      heading("Too little"),
      list(
        "A class that hardly does anything: merge it.",
        "Abstractions for a future that never came: remove them.",
        "Fields that are filled only sometimes: move them with their code into a class of their own.",
        "Classes with data and no behaviour: look who calculates with the data, and move that in. Records at the edges of a system are fine.",
      ),
      heading("Choices by type"),
      code("From repeated switches to types", `
// before: the same switch in price(), label() and tax()
switch (ticket.kind()) { case "child" -> base / 2; case "adult" -> base; default -> 0; }

// after: each kind knows its own answers
sealed interface Ticket permits Child, Adult { long price(long base); }
record Child() implements Ticket { public long price(long base) { return base / 2; } }
record Adult() implements Ticket { public long price(long base) { return base; } }`),
      text("One single switch is no problem. With sealed types, the compiler even checks that it is complete. The smell is the same switch in many places."),
      heading("How to go about it"),
      steps(
        "Have tests that run in seconds. If there are none, write some for what the code does now.",
        "Change one small thing.",
        "Run the tests and commit.",
        "Repeat. Never mix a refactoring with a new feature in one commit.",
      ),
      text("If a library lacks a method you need, write a small helper or a wrapper instead of copying the calculation into every caller."),
      note("When you feel that code needs a long comment to be understood, first try whether a better name or an extracted method makes the comment unnecessary."),
    ],
    check: {
      question: "One new payment type forces you to edit eight classes. What is the direction of the remedy?",
      options: ["Split the classes further", "Bring the scattered parts together", "Add comments", "Add a ninth class that calls all eight"],
      answer: 1,
      why: "What changes for the same reason should be in one place.",
    },
  },
  {
    slug: "modelling-with-objects",
    title: "Modelling with objects",
    summary: "Turn a vague request into classes step by step, as in a design interview, with a parking garage as the example.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("\"Design a parking garage\" is a favourite interview task. It has no single right answer. People want to see how you ask, choose and explain."),
      heading("A path through the task"),
      steps(
        "Ask. Several floors? Which vehicles? Payment? Who uses it? Write down the answers and what you leave out.",
        "Find the main things. Nouns in the description are candidates: garage, floor, space, vehicle, ticket.",
        "Describe how they relate. A garage has floors, a floor has spaces, and a space holds at most one vehicle.",
        "Follow the actions. Drive in, park, pay, drive out. Who is responsible for each step?",
        "Look at the difficult parts: two cars want the last space, a lost ticket, a full garage.",
      ),
      code("A first version", `
enum Size { MOTORBIKE, CAR, BUS }
record Vehicle(String plate, Size size) { }
record Ticket(String id, Vehicle vehicle, Space space, Instant start) { }

final class Space {
    private final Size size;
    private Vehicle parked;
    Space(Size size) { this.size = size; }
    synchronized boolean tryPark(Vehicle vehicle) {
        if (parked != null || vehicle.size().compareTo(size) > 0) return false;
        parked = vehicle;
        return true;
    }
    synchronized void leave() { parked = null; }
}

interface Pricing { long cents(Duration time, Size size); }

final class Garage {
    private final List<Space> spaces;
    private final Pricing pricing;
    Garage(List<Space> spaces, Pricing pricing) {
        this.spaces = List.copyOf(spaces);
        this.pricing = pricing;
    }
    Optional<Ticket> enter(Vehicle vehicle, Instant now) {
        for (Space space : spaces)
            if (space.tryPark(vehicle))
                return Optional.of(new Ticket(UUID.randomUUID().toString(), vehicle, space, now));
        return Optional.empty();
    }
    long exit(Ticket ticket, Instant now) {
        ticket.space().leave();
        return pricing.cents(Duration.between(ticket.start(), now), ticket.vehicle().size());
    }
}`),
      heading("What to say about it"),
      list(
        "The price rule is an interface, because it will change. The space is not, because there is only one kind of behaviour.",
        "`tryPark` checks and parks in one step, so two cars cannot get the same space.",
        "The time comes in from outside, which makes tests simple.",
        "Vehicles are data here. Subclasses such as `Car` would add nothing yet.",
        "With 10,000 spaces, the search through a list gets slow. Keep a queue of free spaces for each size.",
      ),
      heading("The same path for other tasks"),
      text("For a card game, separate the general part (card, deck, hand) from the rules of one game. For a chat, ask who may see what, and what happens when someone is offline. For a file system, notice that a folder contains files and folders, so both share an interface. For a lift, the interesting part is the order in which it visits the floors."),
      note("Say your decisions aloud, with one reason and one alternative for each. This is worth more than twenty classes on the board."),
    ],
    check: {
      question: "Why does `tryPark` check and park in one synchronized method?",
      options: ["It looks shorter", "Two cars could otherwise both find the same free space", "Records require it", "It is faster"],
      answer: 1,
      why: "Between a separate check and the parking, another thread could take the space.",
    },
  },
];
