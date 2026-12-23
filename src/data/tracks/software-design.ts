import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";

export const softwareDesign: Track = {
  id: "software-design",
  title: "Software design",
  description: "Software design and development day to day: clear boundaries, useful patterns, safe refactoring, and taking a feature from idea to release.",
  lessons: [
    {
      slug: "code-that-is-easy-to-change",
      title: "Code that is easy to change",
      summary: "Judge a design by the cost of the next change, using cohesion, coupling and hidden details as your guide.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Most of the cost of software comes after the first release. A design is good if the next change is small, stays in one place and does not break something far away."),
        heading("Two words that explain a lot"),
        list(
          "Cohesion: things that change together live together.",
          "Coupling: how much one part must know about another. Less is better.",
        ),
        text("Look at your last ten changes. If each touched six files in five folders, the boundaries are in the wrong place, however tidy the folders look."),
        heading("Hide decisions"),
        text("A module should keep its decisions to itself: which database it uses, how it rounds, what the supplier's format looks like. Others see a small set of operations."),
        code("Callers depend on a need, not on a supplier", `
interface ExchangeRates {
    BigDecimal rate(String from, String to);
}

record PriceConverter(ExchangeRates rates) {
    BigDecimal convert(BigDecimal amount, String from, String to) {
        if (from.equals(to)) return amount;
        return amount.multiply(rates.rate(from, to)).setScale(2, RoundingMode.HALF_UP);
    }
}`),
        text("The converter does not know whether rates come from a web service, a file or a test. You can change the supplier without touching it, and test it without a network."),
        heading("SOLID, in plain words"),
        list(
          "Single responsibility: a class should have one reason to change.",
          "Open for extension, closed for change: add a case without editing the old ones.",
          "Liskov substitution: a subtype must keep the promises of its parent.",
          "Interface segregation: do not make callers depend on methods they never use.",
          "Dependency inversion: important rules should not depend on technical details.",
        ),
        text("These describe pressures, not laws. An interface with a single implementation and no test that needs it is only one more file to open."),
        note("Duplicated code is cheaper than the wrong shared code. Wait until you have seen the same thing three times, and check that the copies really change for the same reason."),
      ],
      check: {
        question: "Every small feature needs edits in six modules. What does this suggest?",
        options: ["The modules are too small to compile", "Things that change together are spread out", "There are too few comments", "The team needs more reviewers"],
        answer: 1,
        why: "That is low cohesion. Moving the parts of one feature closer together makes changes local.",
      },
    },
    {
      slug: "patterns-worth-knowing",
      title: "Patterns worth knowing",
      summary: "Learn a few design patterns by the problem they solve, and see how modern Java makes some of them tiny.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("A pattern is a name for a solution that many people have found. The name is the useful part, because \"use a strategy here\" saves a paragraph. Start from the problem. Never look for a place to put a pattern."),
        heading("Strategy: swap a rule"),
        text("The same step has several variants, chosen at run time. In Java, a function is often enough."),
        code("Shipping prices as strategies", `
enum Shipping {
    STANDARD(grams -> 499),
    EXPRESS(grams -> 999 + grams / 100 * 20),
    PICKUP(grams -> 0);

    private final IntUnaryOperator priceInCents;

    Shipping(IntUnaryOperator priceInCents) { this.priceInCents = priceInCents; }

    int priceFor(int grams) { return priceInCents.applyAsInt(grams); }
}`),
        heading("Decorator: add behaviour around something"),
        text("Wrap an object in another with the same interface. The caller notices nothing, and the original stays unchanged."),
        code("A cache around any source of rates", `
record CachedRates(ExchangeRates source, Map<String, BigDecimal> cache) implements ExchangeRates {
    public BigDecimal rate(String from, String to) {
        return cache.computeIfAbsent(from + "/" + to, key -> source.rate(from, to));
    }
}`),
        heading("Others you will meet"),
        list(
          "Adapter: translates a foreign interface into yours. Use one around every external system.",
          "Factory: a method that decides which object to create.",
          "Builder: creates an object with many optional parts in readable steps.",
          "Observer: tells interested parties that something happened. Events in Spring and topics in Kafka are the same idea at a larger scale.",
          "Template method: a fixed sequence with steps to fill in. A function passed as an argument is usually simpler.",
        ),
        heading("One to be careful with"),
        text("A singleton holds one shared object for the whole program. It hides dependencies and makes tests affect each other. Let Spring create one instance and pass it to those who need it."),
        note("In an interview, name the problem first, then the pattern, then its cost. That shows judgement. A list of names shows only memory."),
      ],
      check: {
        question: "You want to log every call to a payment client without changing it. Which pattern fits?",
        options: ["Singleton", "Decorator", "Builder", "Factory"],
        answer: 1,
        why: "A decorator has the same interface, adds the logging, and passes the call on.",
      },
    },
    {
      slug: "refactoring-safely",
      title: "Refactoring safely",
      summary: "Improve the structure of old code in small steps, with tests that hold its behaviour still.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("Refactoring changes the structure and keeps the behaviour. If both change at once, you cannot tell which of them broke something. Do one, commit, then do the other."),
        heading("First, hold it still"),
        text("Old code often has no tests, and nobody knows all it does. Write tests that record what it does today, right or wrong. They are your safety net, not a statement that the result is correct."),
        code("Recording today's behaviour", `
@ParameterizedTest
@CsvSource({ "0, 0", "1, 499", "20, 9980", "21, 9431" })
void keepsCurrentPrices(int quantity, int expectedCents) {
    assertEquals(expectedCents, LegacyPrices.total(quantity));
}`),
        heading("Then move in small steps"),
        steps(
          "Rename until the code says what it means.",
          "Extract a method for each idea.",
          "Replace deep nesting with early returns.",
          "Separate calculation from input and output, so that the calculation can be tested alone.",
        ),
        code("Before and after early returns", `
// before
static String status(Order order) {
    if (order != null) {
        if (order.paid()) {
            if (order.shipped()) { return "On its way"; } else { return "Being packed"; }
        } else { return "Waiting for payment"; }
    }
    return "Unknown";
}

// after
static String clearStatus(Order order) {
    if (order == null) return "Unknown";
    if (!order.paid()) return "Waiting for payment";
    return order.shipped() ? "On its way" : "Being packed";
}`),
        text("Run the tests after each step. If one fails, undo that step. It is quicker than searching for the reason."),
        heading("Technical debt"),
        text("Not all ugly code is debt that matters. Code that is ugly and never changes costs nothing. Improve the parts you touch every week. Leave each a little better, as part of normal work, and explain larger clean-ups by what they make faster or safer."),
        note("Be suspicious of a complete rewrite. The old code contains years of small corrections that nobody wrote down. Replacing it piece by piece keeps you able to stop at any time."),
      ],
      check: {
        question: "You have to change old code that has no tests. What comes first?",
        options: ["Rewrite it cleanly", "Write tests that record what it does now", "Add comments", "Change it and test by hand"],
        answer: 1,
        why: "Without them, you cannot know whether your change altered something that people rely on.",
      },
    },
    {
      slug: "from-idea-to-release",
      title: "From idea to release",
      summary: "Follow one feature through questions, a small design, review and release, and see where problems are cheapest to catch.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("The earlier you find a misunderstanding, the less it costs. A question before you start takes a minute. The same discovery after the release can take a week."),
        steps(
          "Understand the problem. Who has it, how do they solve it today, and how will you know that it is solved?",
          "Sketch a solution in half a page, with one alternative and the reason you rejected it.",
          "Build the thinnest version that works from end to end, even if it is ugly. It shows whether the parts fit.",
          "Add cases, checks and tests in small pull requests.",
          "Release to a few users, watch, then to everyone.",
          "Remove the switches and leftovers. The work is done after this step, not before it.",
        ),
        heading("Asking good questions"),
        text("Requirements often arrive as solutions: \"We need an export button.\" Ask what happens with the export. Perhaps someone copies three numbers into a report every Monday, and an automatic email would serve them better."),
        text("Ask about the edges as well. What if there are none, or a million? Two people at once? No permission? What if it fails halfway?"),
        heading("Code review"),
        list(
          "As the author: keep it small, explain why, and point to the part you are unsure about.",
          "As the reviewer: look first at correctness and design, then at clarity. Leave formatting to a tool.",
          "Say which remarks must be solved and which are only ideas.",
          "Answer within a day. Waiting costs more than most of the remarks are worth.",
        ),
        text("Review also spreads knowledge. After a good one, two people understand the change."),
        heading("Definition of done"),
        text("Agree on what \"done\" means: tested, reviewed, documented where needed, visible in the monitoring, and used by at least one real person. Without that, \"nearly done\" can last for weeks."),
        note("Write down what you decided not to do. It answers the question that somebody will ask in six months."),
      ],
      check: {
        question: "A manager asks for an \"export to Excel\" button. What is the best first response?",
        options: ["Build it as described", "Ask what people do with the exported file", "Refuse, because Excel is old", "Estimate the work"],
        answer: 1,
        why: "The request is one possible solution. Knowing the need may lead to something simpler or more useful.",
      },
    },
  ],
  questions: [
    { id: "craft-1", question: "Composition or inheritance?", answer: ["Prefer composition: give an object the parts it needs. Parts can be exchanged and tested separately. Inheritance ties the subclass to every detail of its parent, including later changes.", "Inheritance is fine for a true \"is a\" relationship with a parent designed for it. In Java, interfaces and records cover most other cases."], followUp: "Can you give an example where a subclass breaks a promise of its parent?" },
    { id: "craft-2", question: "What is the difference between layered and hexagonal architecture?", answer: ["In layers, each level calls the one below, so business rules often end up depending on the database. In a hexagonal design, the rules sit in the middle and define interfaces, and databases and web frameworks connect to them from outside.", "The second makes the rules easy to test and the technology easier to replace. For a simple application that mainly stores forms, it is more structure than you need."], followUp: "How would you keep people from breaking the rule about dependencies?" },
    { id: "craft-3", question: "What is domain-driven design about?", answer: ["Using the language of the business in the code, and drawing boundaries where that language changes. A \"customer\" means something different to sales and to support, so each may have its own model.", "Those boundaries, called bounded contexts, are also good candidates for modules or services."], followUp: "What is an aggregate, and how large should it be?" },
    { id: "craft-4", question: "How do you decide what to test?", answer: ["Ask what would hurt most if it broke and what changes most often. Test behaviour that others rely on, including limits and failures. Do not test private methods or the framework.", "Coverage shows what was never run. It does not show that the rest was checked properly."], followUp: "How do you notice that your tests are tied too closely to the implementation?" },
    { id: "craft-5", question: "You disagree with a colleague about a design. How do you handle it?", answer: ["Find out which goal or assumption differs. Often one person thinks of speed and the other of future change. Write down both options with their costs, and test the uncertain part with a small experiment.", "If it is still open and easy to undo, let the person who builds it decide. Then support the decision."], followUp: "When would you insist?" },
    { id: "craft-6", question: "What do coupling and cohesion mean?", answer: ["Coupling is how much one part must know about another. Cohesion is how well the things inside one part belong together. Aim for low coupling and high cohesion.", "A practical test: when a requirement changes, how many places do you have to touch? If the answer is often many, the boundaries are in the wrong place."], followUp: "Can you give an example of two classes that are coupled without calling each other?" },
    { id: "craft-7", question: "When is duplicate code acceptable?", answer: ["When the pieces look alike today but change for different reasons. Joining them creates a shared part that soon fills with options for each user.", "Wait until you have seen the same rule three times and know that it is one rule. Knowledge, such as how tax is calculated, should exist once from the beginning."], followUp: "How would you undo a shared abstraction that turned out to be wrong?" },
    { id: "craft-8", question: "How do you work with a large class that has no tests?", answer: ["Do not rewrite it. First write tests that record what it does today, including behaviour that looks odd, because someone may depend on it.", "Then change only what your task needs: take out a small piece, give it a clear interface, and test that piece properly. Repeat this each time you pass by."], followUp: "What do you do when the class creates its own database connection, so that you cannot test it?" },
  ],
};
