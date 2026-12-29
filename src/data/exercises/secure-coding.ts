import type { ExerciseSet } from "../types";

export const secureCoding: ExerciseSet = {
  "domains-that-protect-themselves": [
    {
      task: "Write a domain primitive for a room number such as `B-204`: one letter A to F, a hyphen, three digits.",
      answer: "A record with a check in its constructor: not null, length exactly 5, then `matches(\"[A-F]-[0-9]{3}\")`. Length first, so that the pattern never sees a long text.",
    },
    {
      task: "`void transfer(String from, String to, double amount, String currency)`. Improve it.",
      answer: "`void transfer(AccountId from, AccountId to, Money amount)`. `Money` uses `BigDecimal` or whole cents. To avoid mixing up sender and receiver, there could even be two types or a small command object.",
    },
    {
      task: "An `Order` has `setPaid(true)` and `setShipped(true)`. Which wrong state is possible, and how do you prevent it?",
      answer: "Shipped without being paid. Use `pay()` and `ship()`, where `ship()` refuses if the state is not \"paid\".",
    },
  ],
  "secrets-taint-and-failures": [
    {
      task: "Find the leak: `log.warn(\"Login failed for {} with {}\", user, password)`.",
      answer: "The password, perhaps with only one letter wrong, is now in the log. Record the time, a hash or id of the user, and the source.",
    },
    {
      task: "Model the result of a withdrawal without exceptions.",
      answer: "A sealed interface `Result` with records `Done(Money newBalance)`, `NotEnough()` and `Blocked()`. A `switch` over it must handle all three.",
    },
  ],
  "security-in-the-pipeline-and-cloud": [
    {
      task: "Name four test values for a field \"number of tickets, 1 to 8\".",
      answer: "Normal 3, border 1, 8, 0 and 9, invalid \"two\" and empty, extreme `99999999999` or a text with a million characters.",
    },
    {
      task: "Write a test idea that notices when someone opens the monitoring pages to all.",
      answer: "After each deployment, call `/actuator/env` and `/actuator/heapdump` without login and expect 401 or 404. Every other answer stops the release.",
    },
    {
      task: "Two services both check \"maximum order value\" and have different limits. What do you do?",
      answer: "Decide which one owns the rule. The other asks it or receives the value in an event. If both mean something different, for example credit and stock, give the two limits different names.",
    },
  ],
  "attacks-on-web-logic": [
    {
      task: "Make a test table for a document app with the roles guest, member and admin, and the functions read, edit, delete.",
      answer: "Nine rows with the expected answer, for example guest and edit: 401; member and edit own: 200; member and edit another's: 403 or 404; admin and delete: 204. Then send each request directly, not through the page.",
    },
    {
      task: "A list is sorted by `?sort=price`. Bound parameters do not work for column names. What is safe?",
      answer: "A map from allowed words to columns: `price` to `p.price`, `name` to `p.name`. Everything else gets the default or a 400.",
    },
    {
      task: "One voucher is used by two requests at the same millisecond. How do you prevent it?",
      answer: "Let the database decide: `update voucher set used = true where code = ? and used = false`, and continue only if exactly one row was changed.",
    },
  ],
  "cryptography-and-other-access-models": [
    {
      task: "A staff survey reports averages per team. A team has two people. What is the problem?",
      answer: "Each of them can work out the other's answer from the average. Report only groups of at least, for example, five.",
    },
    {
      task: "Which model fits \"Doctors may read files of patients on their own ward, during their shift\"?",
      answer: "Rules over attributes: role doctor, ward equal, time inside the shift. In an emergency, allow it with a reason and record it.",
    },
  ],
  "special-injections-and-weak-ciphers": [
    {
      task: "Write a safe method that opens a file which the user chose from a folder.",
      answer: "Resolve, normalise and check that you are still inside.",
      code: `
static Path inside(Path base, String name) throws IOException {
    Path root = base.toRealPath();
    Path p = root.resolve(name).normalize();
    if (!p.startsWith(root)) throw new SecurityException("outside");
    return p.toRealPath().startsWith(root) ? p : fail();      // links may lead outside
}
static Path fail() { throw new SecurityException("outside"); }`,
    },
    {
      task: "The page `/help?topic=login` shows `help/login.html`. How do you make it safe?",
      answer: "Allow only known topics: a map from `login`, `payment` and so on to files. Everything else gives 404.",
    },
  ],
  "testing-a-web-application-in-order": [
    {
      task: "Write the table of rights for a small shop with guest, customer and staff, and three actions.",
      answer: "\"See products\": all three. \"See an order\": customer only own, staff all. \"Change a price\": staff only. Each \"no\" is a test case.",
    },
    {
      task: "Replace `Runtime.getRuntime().exec(\"convert \" + name + \" out.png\")` with something safe.",
      answer: "Separate arguments, no shell, a name that you made yourself, and a time limit.",
      code: `
Path in = uploads.resolve(UUID.randomUUID() + ".img");     // stored under our own name
Process p = new ProcessBuilder("convert", in.toString(), "out.png").start();
if (!p.waitFor(10, TimeUnit.SECONDS)) p.destroyForcibly();`,
    },
  ],
  "building-a-strict-type-test-by-test": [
    {
      task: "Why is a subtraction a reason not to use `int` for a quantity?",
      answer: "Whole numbers allow every calculation: minus, adding without a limit, a result below zero. A quantity in a shop allows only a few. The type offers `plus` with a check, and no `minus` that could go below one.",
    },
    {
      task: "Is a room number like 214 a number? Which operations make sense?",
      answer: "Nobody adds or multiplies room numbers. They are names made of digits. Useful operations are `floor()` and \"is it equal\". So give it a type with the check \"floor exists, room 1 to 50\", and no calculations.",
    },
    {
      task: "Write four rounds of tests for a voucher code: 8 characters, capital letters and digits, without O and 0.",
      answer: "Normal: `ABCD2345`. Border: 7, 8 and 9 characters, a code with O, one with 0. Invalid: null, empty, small letters, a blank in the middle, `ABCD-234`, `<b>`. Extreme: a million letters, refused quickly.",
    },
  ],
  "one-small-file-that-eats-the-memory": [
    {
      task: "Is the order \"parse, then check the size\" sensible?",
      answer: "No. The expensive step comes first. Check the sender, then the size, then allowed characters and elements, then the form, then the meaning.",
    },
    {
      task: "Your service accepts ZIP files up to 5 MB. Name three more limits.",
      answer: "The unpacked size counted while unpacking (not the number written in the file), the number of files, and how deep archives may lie in archives. Also check that no name leads out of the folder.",
    },
    {
      task: "Someone suggests: \"We search for the word ENTITY and refuse such files.\" What is wrong?",
      answer: "It is a list of forbidden things. Another character encoding hides the word, and a customer could really be called \"Entity Ltd\". Let the parser refuse definitions, and allow known elements only.",
    },
  ],
  "strict-types-in-an-old-program": [
    {
      task: "Order the steps: ask for `PhoneNumber` in the method; count invalid numbers; correct the old rows; refuse invalid numbers.",
      answer: "Count, correct, refuse, then change the method. The last step also removes checks further inside.",
    },
    {
      task: "An address import gives `print(\"Mill Lane 12\", \"Rose Hill 10234\")` although the printer expects the postcode first in the second line. How would types have shown this?",
      answer: "With `print(StreetLine street, CityLine city)`, where a `CityLine` is made from a `Postcode` and a `City`. Two texts in the wrong order fit nowhere.",
    },
    {
      task: "Group the states of a job application into a relay: draft, sent, being checked, interview, offer, accepted, refused, first day, probation, permanent.",
      answer: "`Draft` (draft), `Application` (sent, checked, interview, offer, refused) and `Employment` (accepted, first day, probation, permanent). Accepting the offer hands over the baton. Afterwards nobody goes back to \"being checked\".",
    },
  ],
  "never-trust-input": [
    {
      task: "Repair: `\"select * from users where name = '\" + name + \"'\"`.",
      answer: "`where name = ?` and give the value as a parameter.",
    },
    {
      task: "What does the input `' or '1'='1` do in the faulty version?",
      answer: "The condition is always true, and all users come back.",
    },
  ],
  "access-and-identity": [
    {
      task: "Test: log in as A, take the address of B's invoice. What must come back?",
      answer: "403 or 404. Write it as an automatic test.",
    },
    {
      task: "The button \"delete\" is hidden for guests. Is this enough?",
      answer: "No. The server must refuse the request itself.",
    },
  ],
  "secrets-and-dependencies": [
    {
      task: "Find secrets in your repository's history.",
      answer: "Use a scanner such as `gitleaks git`. Everything found must be changed, not only deleted.",
    },
    {
      task: "Where should the database password come from in production?",
      answer: "From a secret store or a short-lived role, not from the code or image.",
    },
  ],
  "threats-errors-and-logs": [
    {
      task: "Draw browser, shop and database, and ask at each arrow: who could pretend, change, or listen?",
      answer: "For example browser to shop: a false user, changed prices, and listening without HTTPS. Write one measure beside each.",
    },
    {
      task: "What is wrong with the answer \"SQL error near table users_2019\"?",
      answer: "It tells an attacker about the inside. Show a general text with a number, and put details in the log.",
    },
  ],
  "protecting-personal-data": [
    {
      task: "Newsletter form: name, birthday, email, telephone. What do you remove?",
      answer: "All but the email, unless there is a clear reason and it is stated.",
    },
    {
      task: "A user asks for deletion. List the places you must think of.",
      answer: "Database, search index, caches, logs, exports, other companies, and backups when they expire.",
    },
  ],
  "types-that-refuse-bad-values": [
    {
      task: "Write a type `Email` that cannot hold an empty or very long text.",
      answer: "A record whose constructor checks null, a length up to 254, then a simple form with one `@`.",
    },
    {
      task: "Which bug does `ship(OrderId id, CustomerId c)` prevent compared with `ship(long, long)`?",
      answer: "Swapped arguments no longer compile.",
    },
  ],
  "seeing-an-application-as-an-attacker": [
    {
      task: "List all inputs of a login page, also those you do not see.",
      answer: "Name, password, hidden fields, cookies, headers, address and its parameters, method.",
    },
    {
      task: "A disabled button protects a function. How do you test it on your own site?",
      answer: "Send the request directly with `curl`. The server must refuse.",
    },
  ],
  "logins-sessions-and-permissions": [
    {
      task: "Name three rules for a session cookie.",
      answer: "Random and long, new after login, with `Secure`, `HttpOnly` and `SameSite`.",
    },
    {
      task: "\"Email not known\" on the forgotten-password page. What is better?",
      answer: "Always: \"If this address is known, we have sent a message.\"",
    },
  ],
  "attacks-on-the-server-side": [
    {
      task: "A program fetches a picture from an address the user gives. What is the danger, and what helps?",
      answer: "It can be sent to inner addresses. Allow only known hosts, check the resolved address, and forbid redirects.",
    },
    {
      task: "A file name comes from the user: `../../etc/passwd`. What helps?",
      answer: "Use your own id as the name, and check that the final path lies in the right folder.",
    },
  ],
  "attacks-on-other-users": [
    {
      task: "A comment contains `<script>alert(1)</script>`. How should it appear?",
      answer: "As visible text, because it is encoded when shown.",
    },
    {
      task: "Why does `SameSite=Lax` help against forged requests?",
      answer: "The browser does not send the cookie with a `POST` coming from another site.",
    },
  ],
};
