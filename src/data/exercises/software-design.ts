import type { ExerciseSet } from "../types";

export const softwareDesign: ExerciseSet = {
  "fighting-complexity": [
    {
      task: "`readConfig()` throws an exception if the file is missing, and all twelve callers then use the standard values. Improve it.",
      answer: "Let `readConfig()` return the standard values in this case and write one line to the log. The special case and twelve `catch` blocks disappear.",
    },
    {
      task: "`getUser` in the controller calls `getUser` in the service, which calls `getUser` in the repository. When is this fine, and when not?",
      answer: "It is fine if the service checks rights or gathers data. If it only passes the call on everywhere, the layer is empty, and the controller can call the repository for simple reads.",
    },
    {
      task: "Design an interface for an undo function in two different ways, and compare.",
      answer: "One keeps a copy of the whole state after each step: simple, and expensive for large documents. The other stores actions that can do and undo themselves: small and flexible, but each action must be right in both directions.",
    },
  ],
  "names-comments-and-obvious-code": [
    {
      task: "Find better names: `int d; // days until payment`, `boolean flag`, `processData()`.",
      answer: "`daysUntilPayment`, a statement such as `isOverdue`, and what really happens, such as `sendReminders()`.",
    },
    {
      task: "Write the interface comment for `List<Event> eventsBetween(LocalDate from, LocalDate to)`.",
      answer: "\"Returns all events that begin from `from` up to, but not including, `to`, in order of time. The list is empty if there are none. Throws IllegalArgumentException if `to` lies before `from`.\"",
    },
    {
      task: "A comment says \"retries three times\", and the constant is 5. What do you do?",
      answer: "Find out which one is meant, for example in the history. Then do not repeat the number in the comment, but name the constant.",
    },
  ],
  "design-for-speed-and-trends": [
    {
      task: "A method checks six rare conditions before it does its real work, a million times per second. What can you try?",
      answer: "Keep one flag or number that says \"nothing special\". If it is set, go straight to the work. Only otherwise check the six in a separate method.",
    },
    {
      task: "Your team has getters and setters for all 40 fields of `Order`. Name one danger and a first step.",
      answer: "Any code can put an order into a state that makes no sense. Begin with one rule, such as the change of status, give it a method `ship()`, and remove that setter.",
    },
  ],
  "a-catalogue-of-refactorings": [
    {
      task: "`void book(Customer c, boolean premium)` is called as `book(c, true)`. Name the refactoring and the result.",
      answer: "Remove flag argument. Two methods, `bookNormal(c)` and `bookPremium(c)`, tell the reader what happens.",
    },
    {
      task: "`int total() { sent = true; mail(); return sum; }` Which one helps?",
      answer: "Separate query from modifier. `total()` only returns the sum, and `sendInvoice()` changes things.",
    },
    {
      task: "In which order would you tidy a 200-line method with one variable `tmp` used for four things?",
      answer: "Tests first. Then split the variable, slide statements together, extract functions, and at the end move those that belong elsewhere. Run the tests after each step.",
    },
  ],
  "refactoring-in-real-life": [
    {
      task: "Write three border tests for a function that calculates the average of a list.",
      answer: "An empty list (decide what should happen), a list with one value, and one with negative and very large numbers, whose sum could overflow.",
    },
    {
      task: "A class creates `new Mailer()` in the middle of a method, so you cannot test it. Give two small steps.",
      answer: "First extract the creation into a method of its own or pass the mailer through the constructor, with the old constructor calling the new one. Then a test can pass a fake mailer.",
    },
  ],
  "all-classic-patterns-in-short": [
    {
      task: "Name the pattern: undo in an editor; one class in front of ten for sending mail; an old library with other method names.",
      answer: "Command with memento, facade, adapter.",
    },
    {
      task: "Write a composite for files and folders with `size()`.",
      answer: "Both share an interface, and the folder adds up its children.",
      code: `
interface Item { long size(); }
record PlainFile(long size) implements Item {}
record Folder(List<Item> items) implements Item {
    public long size() { return items.stream().mapToLong(Item::size).sum(); }
}`,
    },
    {
      task: "Draw a sequence in words: a user logs in, the page asks the service, and the service asks the database.",
      answer: "Lanes: user, page, service, database. Arrows: log in, check(name, password), find(name); back: row, yes, welcome.",
    },
  ],
  "which-treatment-for-which-smell": [
    {
      task: "Match: (a) a new report type needs a class here, one there and an entry in a list; (b) `Printer` has methods for paper, for the network and for invoices.",
      answer: "(a) one reason, many places: move the parts together. (b) many reasons, one place: divide the class.",
    },
    {
      task: "An enum `Level { BRONZE, SILVER, GOLD }` decides on discount, shipping and support, and a customer's level can rise. Subclasses of `Customer`, or something else?",
      answer: "Something else, because an object cannot change its class. The customer holds a level object, and each level knows its three answers.",
      code: `
enum Level {
    BRONZE(0, false), SILVER(5, false), GOLD(10, true);
    private final int discountPercent;
    private final boolean freeShipping;
    Level(int discountPercent, boolean freeShipping) {
        this.discountPercent = discountPercent;
        this.freeShipping = freeShipping;
    }
    long price(long cents) { return cents * (100 - discountPercent) / 100; }
    boolean freeShipping() { return freeShipping; }
}`,
    },
    {
      task: "A `Customer` has the fields `start`, `end` and `currency` and a method that calculates `end - start`. Apply the \"take one away\" test.",
      answer: "`end` without `start` makes no sense, so they form a `Period` with a method `days()`. `currency` makes sense alone and stays.",
    },
  ],
  "refactorings-step-by-step": [
    {
      task: "Two class trees: `Invoice`, `InvoiceDe`, `InvoiceFr` and `InvoicePrinter`, `InvoicePrinterDe`, `InvoicePrinterFr`. What is the smell, and what is the first step?",
      answer: "Parallel trees: each new country needs two classes. Let the printer hold an invoice and ask it for what differs, such as labels and tax text. Move one method first. At the end, one printer is enough.",
    },
    {
      task: "Write the steps for replacing `new Connection(host, true)` by something readable, without breaking callers.",
      answer: "Add `static Connection secure(String host)` that calls the constructor. Move the callers. Do the same for `plain(host)`. When no caller is left, make the constructor private. Test after each.",
    },
    {
      task: "Somebody says: \"I will be refactoring until Friday, the program does not compile yet.\" What went wrong?",
      answer: "The steps are too large, or it is a rewrite. In a refactoring, the program runs every few minutes and could be released at any time.",
    },
  ],
  "three-signs-of-complexity": [
    {
      task: "A class has the methods `open()`, `write(text)` and `close()`. If you forget `close()`, the last lines are lost without a message. Which sign is it, and what are two remedies?",
      answer: "It is an unknown unknown: a rule that you learn from the damage. Remedy one: let the language call `close()`, with a `with` block in Python or `try` with resources in Java. Remedy two: offer one function `write_all(path, lines)` that opens, writes and closes, so most callers never see the rule.",
    },
    {
      task: "Two files each contain the text `\"yyyy-MM-dd\"`. One writes dates to a file, the other reads them. Neither calls the other. Is there a dependency?",
      answer: "Yes. If you change one, the other must change as well. It is a hidden dependency, because nothing in the code connects them. Put the format, or better the writing and the reading, into one module.",
    },
    {
      task: "Someone wants to repair the report of the first till by adding a parameter: `report(is_closed)`. Judge the idea.",
      answer: "It makes things worse. Every caller must now know about closing and give the right answer, and a wrong answer again leads to a wrong sum. The rule should disappear inside the class.",
    },
  ],
  "one-general-method-for-many-needs": [
    {
      task: "A class for a shopping list has `addMilk()`, `addFromRecipe(Recipe r)` and `addFavourites(User u)`. Design the general method and write the three calls.",
      answer: "One method is enough: `add(List<String> items)`. The calls are `list.add(List.of(\"milk\"))`, `list.add(recipe.ingredients())` and `list.add(user.favourites())`. The shopping list no longer knows recipes or users.",
    },
    {
      task: "Write the button \"remove everything after the present song\" with the class `Playlist`.",
      answer: "`list.remove(current + 1, list.size())`. If the present song is the last one, both numbers are equal, the range is empty, and nothing happens. No `if` is needed.",
    },
    {
      task: "A weather class has a method `isGoodForPicnic()`. The screen developer asks: \"What does good mean? More than 18 degrees? No rain?\" What does the question show?",
      answer: "The method hides something that the caller needs to know, so it is a false abstraction. Offer `temperature()` and `rainRisk()`, and let the picnic screen decide what is good.",
    },
  ],
  "how-general-is-general-enough": [
    {
      task: "A picture class offers only `getPixel(x, y)` and `setPixel(x, y, colour)`. What is good about it, what is missing for a drawing program, and what would you add?",
      answer: "It is small and completely general. But every caller writes double loops, and millions of calls are slow. Add operations on areas: `fill(area, colour)` and `copy(area, target)`. They are still general, because they do not say what the picture shows.",
    },
    {
      task: "Which of these methods is probably too special, and why: `daysBetween(a, b)`, `isBlackFriday(date)`, `plusDays(date, n)`?",
      answer: "`isBlackFriday(date)`, if it stands in a general date class. It serves one sale of one shop. Put it into the code of the sale, where it can use the general date methods.",
    },
    {
      task: "A method is called from only one place. It reads a file format with 200 lines of rules and has the signature `Plan read(Path file)`. Should you remove it because it has only one use?",
      answer: "No. Its interface is tiny, and it hides 200 lines. That is a deep method. The question about the number of uses is a hint for methods that hide little.",
    },
  ],
  "special-code-up-or-down": [
    {
      task: "A shop prints invoices. Customers in one country need an extra line of text by law. Printers of one brand need a special command to cut the paper. Where does each go?",
      answer: "The line of text is a rule about invoices, so it goes up, into the code that builds the invoice. The command for cutting goes down, into the driver of this printer. The middle knows only \"print this document\".",
    },
    {
      task: "Somebody adds a method `allow_late_checkout(code, start)` to `Lock`, because it is so frequent. What is wrong, and what would you do?",
      answer: "A rule of the house moves down into every driver. If 14:00 becomes 13:00, all drivers change. Leave the lock with `allow`, and put a function for late guests beside `check_in`.",
    },
    {
      task: "Your program sends messages by mail and by text message. A text message has room for only 160 letters. Is this limit up or down?",
      answer: "The limit itself belongs to the channel, so the driver knows it. What to leave out is a decision about the content. A clean way: the top gives a short and a long version, and each driver takes the one that fits.",
    },
  ],
  "build-an-undo-that-knows-nothing": [
    {
      task: "Add a method `boolean canUndo()` for a button that turns grey. What must it consider?",
      answer: "Finished groups and the open group: `return !done.isEmpty() || !open.isEmpty();`. If you forget the open group, the button is grey although pressing it would have an effect.",
    },
    {
      task: "A user moves a table on the screen with the mouse. The program reports 80 small movements. One undo should bring the table back to where it was. Which part changes, and how?",
      answer: "Only the screen, because it knows the rule. It calls `endGroup()` when the mouse button is released. Then all 80 steps form one group. Even better, it adds a single step with the first and the last position.",
    },
    {
      task: "Add a limit of 50 groups to the journal.",
      answer: "In `endGroup()`, after `done.push(open)`, write `if (done.size() > 50) done.removeLast();`. `push` adds at the front, so the oldest group is at the end. No other class notices the change. Only `redo` also pushes, but it never holds more groups than there were before the undo.",
    },
  ],
  "make-special-cases-disappear": [
    {
      task: "A function joins names with commas and has a special case for the first name, because no comma stands before it. How can you avoid it in Python and in Java?",
      answer: "Put the comma between the elements and not before them. The library does it: `\", \".join(names)` in Python and `String.join(\", \", names)` in Java. Both give an empty text for an empty list.",
    },
    {
      task: "Find the largest number in a list by starting with `best = 0`. Which special case breaks this, and what is a better start?",
      answer: "A list with only negative numbers gives 0, which is not in the list. Start with the first element, or with minus infinity (`float(\"-inf\")`). An empty list then still has no true answer, so decide openly what should happen.",
    },
    {
      task: "A price table has steps: up to 1 kg, up to 5 kg, up to 20 kg, and \"everything above\" is handled by an extra `if`. Remove it.",
      answer: "Give the last step an endless limit, for example `(float(\"inf\"), 2500)`. The search for the first step whose limit is at least the weight then always finds one.",
    },
  ],
  "split-or-keep-together": [
    {
      task: "A method of 80 lines handles ten simple steps, one after another, with a blank line and a short comment between them. Nobody has trouble reading it. Must it be cut?",
      answer: "Not because of its length. The steps are read from top to bottom and share a story. Cut out a step if it can be understood alone and has a small interface, if it is used elsewhere, or if you want to test it alone.",
    },
    {
      task: "`loadConfig()` must always be followed by `checkConfig()`. Four callers do both, and the fifth forgot the second. What do you change?",
      answer: "Join them. `loadConfig()` checks and returns only a valid configuration. Inside, the check may remain a private method, if it can be read alone.",
    },
    {
      task: "Join these: `boolean isAdult(Person p) { return age(p) >= 18; }` and `int age(Person p)`, which calculates the age from the birthday. Good idea?",
      answer: "No. `age` solves a small task of its own, is useful elsewhere, and can be read alone. `isAdult` gives the number 18 a name. Both cuts pass the two questions.",
    },
  ],
  "comments-that-save-reading": [
    {
      task: "Write the interface comment for `def share(cents, people)`, which returns a list. The shares always add up to the amount, and larger shares come first. It works for at least one person.",
      answer: "One good version: \"Divide `cents` among `people` as evenly as whole cents allow. Returns one share per person. The shares add up to `cents`, and larger ones come first. Needs `people` of at least 1.\" Not a word about a rest or a loop.",
    },
    {
      task: "You carry the function `next_collection` over to Java and write `(weekday - today - 1) % 7 + 1`. For some days, the answer is today, or even in the past. Why, and what helps?",
      answer: "In Java, `%` can be negative: `-3 % 7` is -3, while Python gives 4. Use `Math.floorMod(weekday - today - 1, 7) + 1`. This is worth a line inside the body, because the next reader may want to \"simplify\" it. Java also counts the days of the week from 1 for Monday, so both numbers must start in the same way.",
    },
    {
      task: "Sort these four into \"code can say it\", \"comment above the method\" and \"delete\": the parameter is a date. After this call, the connection must be closed. This loop goes through all orders. We round down, because the contract demands it.",
      answer: "The date belongs in the type. The duty to close goes above the method, or better, the language does it with `with`. The sentence about the loop can go. The reason for rounding belongs in a comment: above the method, since the result matters to callers.",
    },
    {
      task: "A comment says: \"Do not call this method from two threads.\" What would be even better than this comment?",
      answer: "A method that can safely be called from two threads, so that the rule disappears. If this costs too much, keep the comment. A rule that is written down is second best, and a rule that nobody wrote down is the worst.",
    },
  ],
  "decide-what-matters": [
    {
      task: "Use the invariant of `Bookings` to write `free(opens, closes)`, which returns the free times of a day. All bookings lie within the opening hours.",
      answer: "Because the list is sorted and nothing overlaps, one walk through it is enough. With the bookings (9, 10), (10, 12) and (14, 15) and opening hours from 8 to 18, the answer is `[(8, 9), (12, 14), (15, 18)]`.",
      code: `
def free(self, opens, closes):
    gaps, at = [], opens
    for start, end in self.spans:
        if start > at: gaps.append((at, start))
        at = end
    if closes > at: gaps.append((at, closes))
    return gaps`,
    },
    {
      task: "Callers of `add` sometimes forget to look at the answer `False`. Name two ways to give the fact more weight, and one price.",
      answer: "Raise an exception such as `RoomTaken`, which nobody can overlook by accident. Or change the name to `try_add`, so that each call reminds the reader. The exception has a price: a caller for whom a taken room is quite normal must now write a `try` block. Choose by the usual caller.",
    },
    {
      task: "A function for sending mail has the parameters `to`, `text`, `server`, `port`, `retries`, `log`, `encoding`. Sort them by who should care.",
      answer: "Every caller: `to` and `text`. Once, at the start of the program: `server` and `port`, so they belong in the constructor or the configuration. Nobody outside: `encoding`, `retries` and `log`, which the module decides itself. A default for `retries` can remain for rare cases.",
    },
  ],
  "code-that-is-easy-to-change": [
    {
      task: "A class loads orders, calculates tax and sends mails. How do you cut it?",
      answer: "By reason for change: storage, tax rules, notification, and one that joins them.",
    },
    {
      task: "Which idea of SOLID is broken when a subclass throws \"not supported\"?",
      answer: "Substitution: it cannot stand in for its parent.",
    },
  ],
  "patterns-worth-knowing": [
    {
      task: "Name the pattern: swap the discount rule; add a cache around a repository; tell many when something happens.",
      answer: "Strategy, decorator, observer.",
    },
    {
      task: "Write a strategy as a lambda for \"10 % off\".",
      answer: "`UnaryOperator<BigDecimal> tenOff = p -> p.multiply(new BigDecimal(\"0.9\"));`",
    },
  ],
  "refactoring-safely": [
    {
      task: "An old method has no tests. What is your first step?",
      answer: "Write tests that record what it does now, even if that looks odd.",
    },
    {
      task: "Take one long method from your own code, and extract one piece with your editor. What do you check?",
      answer: "The tests, and whether the new name says what the piece does.",
    },
  ],
  "from-idea-to-release": [
    {
      task: "\"Export for customers.\" Ask four questions.",
      answer: "Which data, which format, how much, who may do it? And: which problem does it solve?",
    },
    {
      task: "Rewrite the review comment \"This is bad.\"",
      answer: "\"If the list is empty, this line throws an error. Could we return early here?\"",
    },
  ],
  "deep-modules-and-simple-interfaces": [
    {
      task: "`openFile`, `setBuffer`, `readLine`, `closeBuffer`, `closeFile`. Make it deeper.",
      answer: "`lines(path)`: it opens, buffers and closes by itself.",
    },
    {
      task: "What makes a module shallow?",
      answer: "Its interface is nearly as complicated as what it does.",
    },
  ],
  "code-smells-and-remedies": [
    {
      task: "Name the smell: a change of tax touches 12 classes; a method mostly uses another object's data; five parameters always together.",
      answer: "Shotgun surgery, feature envy, data clump.",
    },
    {
      task: "`switch` over the customer's kind stands in seven places. What helps?",
      answer: "Classes or an enum with behaviour, so that a new kind is added in one place.",
    },
  ],
  "modelling-with-objects": [
    {
      task: "Find objects and duties: \"A member reserves a book. If it is lent out, they are put on a waiting list.\"",
      answer: "Member, book, reservation, waiting list. The list knows who is next.",
    },
    {
      task: "Write a short use case with one exception for \"borrow a book\".",
      answer: "Member shows card, system checks limits, records the loan, shows the date. Exception: the limit is reached, so it refuses and shows open loans.",
    },
  ],
};
