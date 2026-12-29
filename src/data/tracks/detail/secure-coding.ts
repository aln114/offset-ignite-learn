import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const secureCodingDetail: Lesson[] = [
  {
    slug: "domains-that-protect-themselves",
    title: "Domains that protect themselves",
    summary: "Turn loose text and numbers into strict types, keep objects valid for their whole life, and let security follow from design.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Lists of weaknesses help only against what you already know. If the design itself allows only sensible values, many attacks fail without anybody having thought of them."),
      heading("Shallow or deep"),
      text("A shop stores a quantity as a whole number. Somebody orders minus two shirts, and the total becomes smaller. Nobody attacked the server. The model was too shallow: a quantity is not just a number. A deep model asks the business: may it be zero, what is the most, in which unit?"),
      text("Say the four aims with this in mind: only those who should can read it, it stays right, it is there when needed, and one can trace who changed it."),
      heading("Domain primitives"),
      code("A quantity that cannot be wrong", `
public record Quantity(int value) {
    public Quantity {
        if (value < 1 || value > 240) throw new IllegalArgumentException("quantity out of range");
    }
    public Quantity plus(Quantity other) { return new Quantity(Math.addExact(value, other.value)); }
}`),
      text("If you have a `Quantity`, it is valid. Nobody has to check again. Use such types in all interfaces: a method with `(AccountId from, AccountId to, Money amount)` cannot be called with confused texts. `Money` holds amount and currency together, because an amount alone is half the truth."),
      heading("Check in this order"),
      list(
        "Where does it come from? Is this sender allowed?",
        "Is it a sensible size? This is cheap and stops floods.",
        "Does it contain only allowed characters?",
        "Is its form right?",
        "Does it mean something? Does this order number exist, and may it be paid now?",
      ),
      text("Expensive checks come last. An XML text of a few lines with names inside names can grow to gigabytes, so switch such entities off in the parser and limit the size as well."),
      heading("Born complete"),
      list(
        "Give everything that is required to the constructor. An empty constructor and setters create objects that are wrong for a time.",
        "For many optional parts, use a builder whose last step checks the rules between fields.",
        "Some frameworks want an empty constructor. Make it as private as possible, and keep framework objects out of the core.",
      ),
      heading("Staying whole"),
      list(
        "No setters that ignore rules. Methods with names from the business: `pay()`, `ship()`.",
        "Do not give out inner lists. Return a copy or a read-only view, and beware that its elements may still be changeable.",
        "`Optional` for what may be missing. No silent null.",
      ),
      heading("Things with states"),
      text("A person may be single, married or divorced, and only certain steps are possible. Put these rules into a state object of its own and test it alone."),
      list(
        "Unchangeable snapshots avoid locks: the entity gives you a picture of now, and changes go through another path.",
        "If an entity goes through very many phases, split it: `Cart`, then `PlacedOrder`, then `Shipment`. Each knows only its own rules, and one passes the baton to the next.",
      ),
      note("A type that is only half right gives false safety. A `Name` that accepts `<script>` or ten thousand letters protects nobody."),
    ],
    check: {
      question: "Which check should come first for a large upload?",
      options: ["Its meaning", "Its form", "Sender and size", "A search in the database"],
      answer: 2,
      why: "They cost almost nothing and stop most of the harm before expensive work begins.",
    },
  },
  {
    slug: "secrets-taint-and-failures",
    title: "Secrets in objects and safe failures",
    summary: "Keep sensitive values out of logs, treat bad input with distance, and let errors be part of the design.",
    level: "advanced",
    minutes: 10,
    body: [
      text("Data leaks more often through logs and error messages than through broken encryption."),
      heading("Read once"),
      code("A secret that can be read a single time", `
public final class Password implements java.io.Externalizable {
    private char[] value;
    private boolean used;
    public Password(char[] value) { this.value = value.clone(); }
    public synchronized char[] reveal() {
        if (used) throw new IllegalStateException("already used");
        used = true;
        char[] copy = value.clone();
        java.util.Arrays.fill(value, '0');
        return copy;
    }
    @Override public String toString() { return "Password[hidden]"; }
    public void writeExternal(java.io.ObjectOutput out) { throw new UnsupportedOperationException(); }
    public void readExternal(java.io.ObjectInput in) { throw new UnsupportedOperationException(); }
}`),
      text("It cannot be printed or written to a file by accident, and a second reading shows up in tests. If you see such errors, someone uses the secret where they should not."),
      heading("Follow the data"),
      text("Imagine every input as coloured water. Taint analysis marks it and reports when it reaches a dangerous place, such as an SQL statement or a page, without having been checked. Tools do this on the code or while it runs. Domain primitives do something similar: only checked data has the right type."),
      heading("Failing safely"),
      list(
        "Expected results are not exceptions. \"Not enough money\" is an answer. Return a result with success or a reason, and callers must deal with it.",
        "Technical exceptions stay inside. Outside, there is a general text and a number for looking it up.",
        "Never put the value that caused the error in the message. It could be a card number, or contain code.",
        "No \"general handler\" that sends the whole exception to the page.",
        "After an exception in the middle of a change, the object may be half changed. Check first, then change.",
      ),
      heading("Bad data"),
      list(
        "Do not repair it. Cutting `<script>` out of `<scr<script>ipt>` leaves exactly `<script>`. Refuse it.",
        "Do not repeat it. \"Invalid name: ...\" sends the attack back to the page and into the log.",
        "Data from your own database is not automatically good either. It may come from before the rule existed.",
      ),
      heading("Keep it available"),
      list(
        "Time limits, circuit breakers and separate pools, so that one slow neighbour does not stop everything.",
        "Queues with a limit. What does not fit is refused at once and politely.",
        "Ask what a single cheap request can cost. A regular expression with nested repeats can run for minutes on forty characters.",
      ),
      note("An error text that says \"wrong password\" also says \"this user exists\"."),
    ],
    check: {
      question: "What do you do with input that contains forbidden characters?",
      options: ["Remove them and go on", "Refuse it", "Store it for later", "Show it in the error message"],
      answer: 1,
      why: "Repairing guesses at a meaning, and attackers plan for it.",
    },
  },
  {
    slug: "security-in-the-pipeline-and-cloud",
    title: "Security in pipeline, cloud and old code",
    summary: "Test limits and settings automatically, use the platform for safety, repair legacy code, and stay alert as an organisation.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Good design fades unless something checks it with each change."),
      heading("Four kinds of input to test"),
      list(
        "Normal: what users do every day.",
        "Border: the smallest, the largest, one beyond.",
        "Invalid: null, empty, other characters, wrong form.",
        "Extreme: a million characters, very deep nesting. Is it refused quickly?",
      ),
      heading("Switches"),
      text("A feature switch is code that changes behaviour without a release, so it needs tests in both positions. Two switches mean four combinations. Say who may change it, record each change, and remove it soon. Test above all that a hidden feature really cannot be reached."),
      heading("Settings"),
      text("Many leaks come from a wrong setting and not from wrong code."),
      list(
        "Kinds of mistake: changed by accident, changed on purpose without knowing the effect, or misunderstood. A default may change in a new version.",
        "Write tests against the running program: are debug pages closed, are security headers there, does access without login fail?",
        "Know which defaults you depend on, and write them down as tests.",
      ),
      heading("What the platform gives"),
      list(
        "Settings come from the environment or a store, not from code. Secrets should live briefly.",
        "Processes keep nothing on the local disk. Then an attacker's changes vanish on the next start, and any copy can be replaced.",
        "Logs go to a service. On the server's disk, an intruder could read or change them. A central one can protect them and set rights.",
        "Administrative tasks run as programs that are delivered and logged like others. No shell access to live machines.",
        "Three habits: rotate secrets every few hours or days, repave servers from a clean image often, repair weaknesses as soon as a fix exists. Old secrets and hidden intruders become worthless.",
      ),
      heading("Between services"),
      list(
        "Every service checks for itself. The core data belongs to one, and others ask.",
        "Split by business and not by database tables, or a rule falls between two services. Say what a \"customer\" means in each.",
        "Mark data by sensitivity, and send no more than needed.",
        "Logs need a trace number, the version of the program, a time in UTC, and fields rather than sentences. Decide for each field whether it may be there. Different audiences get different logs.",
      ),
      heading("Old code"),
      text("You cannot rebuild everything. Look for typical places:"),
      list(
        "Parameters of the same type next to each other. Replace them in one step, or add a new method beside the old one.",
        "Unchecked texts in logs.",
        "Defensive code everywhere: the same check for null in ten places, or conditions nobody can explain. Move it into a type.",
        "\"Do not repeat yourself\" used wrongly: two things look alike today and mean different things. Joining them ties them together.",
        "Half a type: an amount without its currency, a time without its zone.",
        "Tests with only good values. Start with bad ones.",
      ),
      text("Begin where data enters and where damage would be greatest."),
      heading("Beyond code"),
      text("Reviews with a list of questions, a table of the technologies you use so that you know what a new weakness affects, regular penetration tests from outside, rewards for people who report faults, and practice in small groups. When it happens: contain it, tell those affected, find the cause and not a culprit, and change the design so that this whole kind of fault is impossible. Every weakness that is found is a chance to become harder to break."),
      note("Safety is never finished. Read about incidents at other companies and ask: could that happen here?"),
    ],
    check: {
      question: "Why should servers be rebuilt often?",
      options: ["To save electricity", "To remove hidden intruders and settings that have drifted", "To please auditors", "To change the version"],
      answer: 1,
      why: "What an attacker has changed is gone, and everything comes from a known source.",
    },
  },
  {
    slug: "attacks-on-web-logic",
    title: "How testers look at a web application",
    summary: "Think like a careful tester: map everything, distrust the client, check each right, and know the defence for each weakness.",
    level: "advanced",
    minutes: 12,
    body: [
      text("This is about protecting your own application. Test only systems for which you have written permission."),
      heading("Draw the map"),
      list(
        "Walk through every page with a proxy that records requests. Then look for what is not linked: old copies, test pages, help files, addresses named in scripts or in `robots.txt`.",
        "List every entry point: address, parameters, headers, cookies, uploads, messages from other systems.",
        "List technologies and versions. Then ask for each function: what could go wrong?",
      ),
      text("Defence: remove what is not needed, and assume that every address will be found."),
      heading("The client is not yours"),
      text("Hidden fields, prices in forms, cookies, disabled buttons, JavaScript checks, data inside a mobile app: all can be changed. Data that the server gives and wants back needs a signature, or better, stays on the server. Serialized or merely encoded data only looks secret."),
      heading("Login"),
      text("Different answers for \"unknown user\" and \"wrong password\", also in timing. Weak \"forgot password\" questions. A step that can be skipped. A \"remember me\" cookie that contains the user's name. Default passwords. Defence: the same answer always, a limit on attempts, a second factor, one-time links that expire, and one well-tested library."),
      heading("Sessions"),
      text("A token must be long and random. If one is made from name and time, tests with many tokens show the pattern. It must change at login, end at logout on the server too, never be in an address, and have the settings `Secure`, `HttpOnly` and `SameSite`. A puzzle can use the same variable for two things: if \"forgot password\" and \"logged in\" both store `user` in the session, one opens the door to the other."),
      heading("Rights"),
      text("Make a table: every function against every role. Then call each one as each role and without login. Check across users with the same role as well: can user A open order number 17 of user B? Check each step of a sequence, not only the first, and other methods such as `PUT`. CAPTCHAs only slow programs down. They are no access check."),
      heading("Injection of every kind"),
      list(
        "SQL: also in `order by`, in data that was stored earlier, and where no error is shown. Attackers can still learn something by asking yes or no questions or measuring time. Defence: bound parameters everywhere, and a list of allowed values for names of columns.",
        "The same idea exists for other languages: operating system commands, LDAP, XPath, NoSQL, mail headers (a line break in the subject adds receivers), SOAP and XML, templates, and requests from server to server.",
        "Two parameters with the same name: the filter reads the first and the program the second. Refuse duplicates.",
        "Paths such as `../../`: use an id and look the path up.",
      ),
      heading("In the browser"),
      list(
        "Cross-site scripting can come from the request, from the database, or happen only in the page's own script, for example when a part of the address goes into `innerHTML`. Defence: encode for the exact place, avoid dangerous functions, add a content security policy.",
        "Forged requests: another page lets your browser send something. Defence: `SameSite` cookies and a token.",
        "Framing: `frame-ancestors`. Open redirects: only known targets.",
        "Answers for other sites: allow only named origins and never \"any, with cookies\". Check the `Host` header, which also stops tricks that give a foreign name your internal address.",
      ),
      heading("Logic"),
      text("No tool finds these. A discount remains after the product was removed. A transfer of a negative amount. Two requests at the same instant use one voucher twice. Ask for each rule: what if someone changes the order, repeats, leaves out or does it at the same time?"),
      heading("Around it"),
      list(
        "Shared hosting: neighbours can be a door. Separate users, files and databases.",
        "Server functions nobody uses, such as file upload by WebDAV, directory lists or example programs: switch them off.",
        "Programs in C may write beyond a buffer, overflow a number, or use the user's text as a format. Keep them updated and check lengths.",
        "Test with odd values automatically: many inputs, then look for unusual status, length or time.",
      ),
      heading("Reading code"),
      text("Search from both ends: where does user data come in, and where are dangerous calls: queries built with `+`, process starts, file access, deserialization, redirects, weak random numbers, passwords in comments?"),
      note("Write each finding with: where, how to repeat it, what harm is possible, and how to repair it."),
    ],
    check: {
      question: "A price is in a hidden form field, and the server uses it. What is the right repair?",
      options: ["Encode it with Base64", "Check it in JavaScript", "Take the price from the server's own database", "Use POST and not GET"],
      answer: 2,
      why: "The server already knows the price. It must not ask the client.",
    },
  },
  {
    slug: "cryptography-and-other-access-models",
    title: "Models of access and special topics",
    summary: "Compare ways to give rights, and learn the weak points of protocols, copies, covert channels and people.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Some topics are rarely in daily code but explain why systems are built as they are."),
      heading("Models of access"),
      list(
        "The owner decides, as with files on your computer.",
        "The system decides by levels: secret, internal, public. One rule against leaks: do not read above your level, and do not write below it. A rule against falsification is the reverse: do not read from less trusted sources, and do not write to more trusted ones.",
        "Roles: rights belong to a job. Attributes: a rule over facts such as department, time and place.",
        "Separation by client: whoever advises one bank may not see its rival's files.",
      ),
      text("A list at the object says who may use it. A capability is a key that the holder shows. Lists make it easy to ask \"who can open this?\", and capabilities \"what can this person open?\"."),
      heading("Protocols"),
      text("Security often breaks in the exchange and not in the mathematics."),
      list(
        "Replay: send a recorded message again. Remedy: a number used once, or a time.",
        "Reflection: send your question back to you and use your answer. Remedy: say in the message who speaks to whom.",
        "In the middle: pretend to be each side to the other. Remedy: certificates.",
        "One key, one purpose.",
      ),
      heading("Leaks at the side"),
      text("Time, electricity, sound and radiation can reveal secrets. Comparing two secrets letter by letter ends earlier at a wrong first letter, so use a comparison that always takes the same time, such as `MessageDigest.isEqual`. Hidden channels can carry data through things that look innocent, such as the times between packets."),
      text("Statistics leak too. If only one person in a table is 93 years old, \"average pay of people over 90\" is their pay. Remedies: smallest group size, a limit on questions, and added noise."),
      heading("Things and people"),
      list(
        "Seals, locks, cards and cameras: ask how long they delay someone and who comes when the alarm sounds.",
        "Fingerprints and faces cannot be changed after a leak. There are always two kinds of error, wrongly accepted and wrongly refused, and fewer of one means more of the other.",
        "Banks use double entry, two people for large sums, and daily checks. The same ideas help any system: no single person should be able to steal and hide it.",
        "Attack through helpfulness: a call from \"the boss\" that is urgent. Agree on a way to call back.",
      ),
      heading("Money and proof"),
      text("Who pays for a failure decides who prevents it. If the customer always pays, the bank has little reason to improve. Before trusting a certificate, ask what exactly was tested, by whom, and who paid them."),
      note("Do not invent your own encryption. Use well-known, well-tested libraries, and spend your care on keys."),
    ],
    check: {
      question: "Why is a comparison with constant time used for secrets?",
      options: ["It is faster", "The time would otherwise show how many letters were right", "It uses less memory", "It is required by Java"],
      answer: 1,
      why: "An attacker could find the secret letter by letter by measuring.",
    },
  },
  {
    slug: "special-injections-and-weak-ciphers",
    title: "Special injections and weak encryption",
    summary: "Injection into LDAP, XPath, mail and headers, tricks with parameters, and mistakes with ciphers, each with its defence.",
    level: "advanced",
    minutes: 13,
    body: [
      text("SQL is only one language into which input can slip. Every place where text becomes a command has the same weakness."),
      note("Try these only on systems that are yours or for which you have written permission. A practice application on your own computer is ideal."),
      heading("Other languages, same mistake"),
      list(
        "LDAP: in the filter `(&(uid=INPUT)(active=1))`, a `*` matches everybody, and `)(` changes the structure. Escape with your library's function.",
        "XPath: `//user[name='INPUT']` can be opened with `' or '1'='1`. There are no comments and no rights, so the whole document can be read. Use variables in the expression.",
        "Mail: a line break in the subject field adds a new header such as `Bcc:`. Refuse `\\r` and `\\n`, and use a mail library.",
        "HTTP headers: a line break in a redirect address can add headers or a whole second answer. Modern servers refuse it, old ones do not.",
        "Requests behind the server: input in an address for an internal service, such as `id=5&admin=true`. Encode each value.",
        "Files: `../../etc/passwd` leaves the folder (path traversal). `include($page)` runs a foreign file, local or remote. Map allowed names to files.",
        "XML: an external entity reads files or calls internal addresses. Switch off document types in the parser.",
        "Second order: the value is stored safely and used unsafely later. So protect at the point of use, not only at the entrance.",
      ),
      heading("Blind attacks"),
      text("Without a visible answer, an attacker asks yes-or-no questions: does the page look different, does it take five seconds longer, does a request arrive at my server? \"No error message\" is therefore not a protection."),
      heading("Tricks with parameters"),
      text("The same name twice, `amount=1&amount=100`: one part checks the first, another uses the second. Text is checked and then changed: `<scr<script>ipt>` becomes `<script>` after a naive cleaning. Decode first, then check, once."),
      heading("In the browser"),
      list(
        "DOM-based scripting: the server's page is harmless, but its own script writes `location.hash` into `innerHTML`. Use `textContent`, and a content security policy.",
        "The same-origin rule separates sites by scheme, name and port. CORS opens it. Never copy the caller's origin into the answer together with `Allow-Credentials: true`.",
        "Older ways around it, such as JSONP, give your data to every site.",
        "CSS from users can load addresses and so give away values. Do not allow it.",
        "`Referer` can leak secret links. `Referrer-Policy: strict-origin-when-cross-origin` limits this.",
      ),
      heading("Weak encryption"),
      list(
        "ECB mode encrypts each block for itself. Equal blocks look equal, and an attacker can rearrange them: the block with `role=admin` from one ticket into another.",
        "CBC without a signature: turning one bit in one block turns the same bit in the next. If the server also tells whether the filling at the end was correct, the whole text can be read step by step. This is a padding oracle.",
        "Predictable tokens: from the time, a counter, or a simple random generator.",
        "Comparing secrets letter by letter tells the time to the first difference. Use `MessageDigest.isEqual`.",
      ),
      text("Use a mode with a built-in check, such as AES-GCM, with a new nonce each time. Even better, keep the data on the server and give out only a random number."),
      heading("Who exists?"),
      text("\"Unknown user\" and \"wrong password\" tell an attacker which names exist. So do different answer times, the registration page and the reset page. Answer in the same way everywhere, and send the details by mail."),
    ],
    check: {
      question: "A cookie is encrypted but not signed. What can still happen?",
      options: ["Nothing", "It can be changed without being read", "It can be read by everybody", "It expires"],
      answer: 1,
      why: "Encryption hides. Only a signature or a mode with a check shows changes.",
    },
  },
  {
    slug: "testing-a-web-application-in-order",
    title: "Testing a web application in order",
    summary: "A calm sequence for checking your own application, from the map to the report, with what to look for at each step.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Good testers do not try tricks at random. They follow a list."),
      note("Only test what is yours, or what you may test in writing: which systems, when, and whom to call. Use a test copy. Automatic tools can change or delete data."),
      heading("1. Draw the map"),
      text("Walk through every page by hand with a proxy such as OWASP ZAP between browser and server. Then let its spider look for links. Search for what is not linked: old versions, backups (`.bak`, `.old`), admin pages, comments in the source, names in scripts. Note all entries: parameters, cookies, headers, uploads, web sockets."),
      text("Which technology is it? Headers, file endings, cookie names and error pages tell."),
      heading("2. The client's side"),
      text("Every limit in the browser can be passed: hidden fields, locked buttons, lengths, scripts, mobile apps, browser extensions. A program in the user's hands can be taken apart. So the server must check again. An encrypted hidden value, such as an old framework's view state, can still be sent again in another place."),
      heading("3. Login"),
      text("Weak passwords, many attempts, different answers for known and unknown names, the way back after a lost password, \"remember me\", changing the password without the old one, and steps that can be skipped in a login with two factors."),
      heading("4. Sessions"),
      text("Are tokens random? Collect some thousand and let a tool measure. Are they new after login? Do they end after logout, on the server too? Are they in addresses or logs? `Secure`, `HttpOnly`, `SameSite`?"),
      heading("5. Rights"),
      text("Write a table: roles in columns, actions in rows. Test each cell with a second account: change the number in the address, call the admin's address as a normal user, use another method (`PUT` in place of `POST`), leave out steps."),
      heading("6. Every input"),
      text("Send marks that have a meaning somewhere: `'`, `\"`, `<`, `;`, `|`, `../`, `%0d%0a`, `{{7*7}}`, very long texts, very large and negative numbers. Look for errors, changes and delays. Command injection means that input reaches a shell. Call programs with a list of arguments, never through a shell."),
      text("Numbers: `2147483647 + 1` becomes negative. Text that is cut off after a check can become an existing name."),
      heading("7. The logic"),
      text("No tool finds these. Order minus one item. Use a voucher twice, or in two windows at the same time. Go back after paying and change the amount. Skip the page with the check. Transfer a sum just below the limit, many times."),
      heading("8. The surroundings"),
      text("Default passwords, listed folders, dangerous methods, WebDAV, old software, shared hosting where a neighbour can read your files, layers that trust each other too much: does the application use one almighty database account?"),
      heading("9. Read the code"),
      text("Look for places where danger is used: `Runtime.exec`, `Statement`, `innerHTML`, `readObject`, `new File(`, `sendRedirect`, `MD5`, `Random`. Walk back from there to the input. Logs with passwords and comments with \"TODO\" are worth a look."),
      heading("10. The report"),
      text("For each finding: where, how to repeat it, what an attacker gains, how bad, how to repair. Say what you did not test. Test again after the repair, and look for the same mistake elsewhere."),
      text("Captchas slow down robots a little and people a lot. They do not replace limits."),
    ],
    check: {
      question: "A tester changes `/invoice/1001` to `/invoice/1002` and sees another customer's bill. What was missing?",
      options: ["Encryption", "A check on the server that the bill belongs to the user", "A captcha", "A longer number"],
      answer: 1,
      why: "Being logged in is not enough. Every access to an object needs its own check.",
    },
  },
  {
    slug: "building-a-strict-type-test-by-test",
    title: "Building a strict type, test by test",
    summary: "Grow one small type with four rounds of tests, and see which attacks each round shuts out.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A school lets pupils log in with a school address. At first sight, \"an address is a String\". Let us find out what it really is, and let tests lead the way."),
      heading("Ask for the rules"),
      text("The rules come from the people who run the school, and not from a general standard for mail:"),
      list(
        "The form is `name@school.example`, and no other domain or subdomain.",
        "The name has letters, digits and at most one dot, which is neither first nor last.",
        "The name has 2 to 30 characters. The end `@school.example` has 15, so the whole has 17 to 45.",
      ),
      code("Smaller and smaller circles", `
all possible texts        "bla", <script>…, a whole novel
  mail addresses          "odd name"@example.org, admin@127.0.0.1
    our addresses         mia.berg@school.example`),
      text("A general check for mail addresses would let in far too much. Even correct addresses may contain quotes, spaces and characters that are dangerous in a page or a query."),
      heading("Round 1: normal"),
      text("`mia@school.example`, `mia7@school.example`, `mia.berg@school.example` must be accepted. A first version needs only a pattern."),
      code("First version", `
public record SchoolEmail(String value) {
    private static final Pattern FORM =
        Pattern.compile("[a-z0-9]+(\\\\.[a-z0-9]+)?@school\\\\.example");
    public SchoolEmail {
        value = value.toLowerCase(Locale.ROOT);
        if (!FORM.matcher(value).matches()) throw new IllegalArgumentException("not a school address");
    }
}`),
      text("Look at the last dot: `\\\\.`. Without the backslashes, a dot means \"any character\", and `mia@schoolxexample` would be welcome. This small mistake is found in many programs."),
      heading("Round 2: exactly on the border"),
      text("Accept: a name with 2 characters, and one with 30. Refuse: 1 and 31, two `@`, another ending, a subdomain, a dot at the start, at the end, two in a row, an underscore."),
      text("The name with one character and the one with 31 get through. The rule about length is missing. Good, the tests have found it."),
      heading("Round 3: invalid"),
      text("null, an empty text, a blank, a tab, `mia\\n@school.example`, `%20@school.example`, the text `\"null\"`. Here null shows a `NullPointerException` from the middle of the code. It should be a clear refusal."),
      text("Add what is dangerous elsewhere, because this address will later stand in a query, a page and a log: `' or 1=1 --`, `<script>`. You do not test whether the database is safe. You make sure that such a text never gets that far. An attack that waits in stored data and strikes later, in another program, is called second order. It dies here."),
      heading("Round 4: extreme"),
      text("What about ten million characters? A pattern can take very long over a long text. So the length comes first."),
      code("Final version", `
public record SchoolEmail(String value) {
    private static final Pattern FORM =
        Pattern.compile("[a-z0-9]+(\\\\.[a-z0-9]+)?@school\\\\.example");
    public SchoolEmail {
        if (value == null) throw new IllegalArgumentException("address is missing");
        if (value.length() < 17 || value.length() > 45) throw new IllegalArgumentException("wrong length");
        value = value.toLowerCase(Locale.ROOT);
        if (!FORM.matcher(value).matches()) throw new IllegalArgumentException("not a school address");
    }
}`),
      text("The order is: is it there, is it short enough, has it the right form? None of the messages repeats the input."),
      code("The tests as a list", `
@ParameterizedTest
@ValueSource(strings = { "a@school.example", "mia@berg@school.example", "mia@school.example.org",
    "mia@mail.school.example", ".mia@school.example", "mia.@school.example",
    "mia..berg@school.example", "mia_b@school.example", "mia\\n@school.example", "' or 1=1 --" })
void refuses(String input) {
    assertThrows(IllegalArgumentException.class, () -> new SchoolEmail(input));
}

@Test
void refusesHugeTextQuickly() {
    String huge = "x".repeat(10_000_000);
    assertTimeoutPreemptively(Duration.ofMillis(200),
        () -> assertThrows(IllegalArgumentException.class, () -> new SchoolEmail(huge)));
}`),
      heading("Does it replace escaping?"),
      text("No. A strict type makes the attack nearly impossible for this field. But a comment field must allow almost any text. So everything is still escaped when it goes into a page, and queries still use parameters. Two walls are better than one."),
      heading("Three common doubts"),
      list(
        "\"It costs time.\" Creating a small object takes nanoseconds. The database call after it takes a million times longer.",
        "\"So many classes.\" They replace the same checks scattered over many places.",
        "\"Too complicated.\" Count: which is harder to understand, one `Quantity`, or an `int` with rules in seven files?",
      ),
    ],
    check: {
      question: "Why does the check for length stand before the pattern?",
      options: ["The pattern needs the length", "It costs nothing and keeps huge texts away from the slower check", "Java demands it", "Otherwise the pattern fails on capital letters"],
      answer: 1,
      why: "Cheap checks first. A pattern on millions of characters is work an attacker gets for free.",
    },
  },
  {
    slug: "one-small-file-that-eats-the-memory",
    title: "One small file that eats the memory",
    summary: "See how a tiny XML text can grow to gigabytes, and put up several walls, so that forgetting one does no harm.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("In XML, a document may define abbreviations, called entities. They stand in a part at the top named DTD."),
      code("A harmless abbreviation", `
<!DOCTYPE note [ <!ENTITY club "Riverside Rowing Club"> ]>
<note>Welcome to the &club;!</note>`),
      text("While reading, the parser puts the full name in. That was meant for long legal texts, and hardly any program needs it today."),
      heading("Growing by ten"),
      text("An abbreviation may contain others. If the second stands for ten times the first, the third for ten times the second, and so on, every line multiplies the size by ten."),
      code("How a few lines grow", `
level 0          3 letters
level 1         30
level 3      3,000
level 6  3,000,000
level 9  3,000,000,000    about 3 gigabytes from under one kilobyte`),
      text("Nothing was hacked. The parser did what the format demands, and the server ran out of memory. A relative of this trick does not grow but points at a file or an address, and the parser fetches it."),
      heading("Wall 1: tell the parser"),
      code("Settings of the parser", `
XMLInputFactory factory = XMLInputFactory.newFactory();
factory.setProperty(XMLInputFactory.SUPPORT_DTD, false);
factory.setProperty(XMLInputFactory.IS_SUPPORTING_EXTERNAL_ENTITIES, false);`),
      text("This is necessary. Is it enough? Ask yourself: what if someone creates a parser elsewhere and forgets it? What if a library is changed for one with other settings? Do you know all the settings that exist? One wall depends on nobody making a mistake."),
      heading("Wall 2: size"),
      text("Refuse a message that is much larger than any real one, before it is read. Let the web server do it. It does not stop this trick, since the file is tiny. It stops the simple flood."),
      heading("Wall 3: only the words you know"),
      text("A customer message has a handful of elements. Go through it once, piece by piece, without building anything, and refuse the first thing that does not belong there."),
      code("Reading with a list of allowed names", `
static final Set<String> ALLOWED = Set.of("customer", "phone", "email", "city");

static void check(InputStream in) throws XMLStreamException {
    XMLInputFactory factory = XMLInputFactory.newFactory();
    factory.setProperty(XMLInputFactory.SUPPORT_DTD, false);
    factory.setProperty(XMLInputFactory.IS_SUPPORTING_EXTERNAL_ENTITIES, false);
    XMLStreamReader reader = factory.createXMLStreamReader(in);
    int elements = 0;
    while (reader.hasNext()) {
        int event = reader.next();
        if (event == XMLStreamConstants.DTD || event == XMLStreamConstants.ENTITY_REFERENCE)
            throw new IllegalArgumentException("definitions are not allowed");
        if (event == XMLStreamConstants.START_ELEMENT) {
            if (!ALLOWED.contains(reader.getLocalName()) || ++elements > 50)
                throw new IllegalArgumentException("unexpected element");
        }
    }
}`),
      text("It names what is allowed and not what is forbidden. The list of forbidden things is never complete."),
      heading("Wall 4: strict types"),
      text("The pieces become `PhoneNumber`, `Email` and `City`, each with its own rules. A phone number with a script in it does not come into being."),
      heading("Wall 5: limits outside"),
      text("The program runs in a container with a memory limit, in several copies. If one falls after all, the others go on, and the monitoring calls someone."),
      heading("The house"),
      text("Think of a house with money in it. A high fence and an open door: whoever climbs the fence has the money. A fence, a locked door, a dog, an alarm and a safe: each can fail, and it is unlikely that all fail on the same night. This is called defence in depth. Each wall is planned as if the one before it did not exist."),
      note("The same trick exists in other forms: an archive that unpacks to terabytes, a picture with enormous dimensions, JSON nested ten thousand levels deep. Always ask: what does this become when I unpack it?"),
    ],
    check: {
      question: "Your parser is set correctly. Why check for allowed elements as well?",
      options: ["It is faster", "If a setting is missing somewhere or changes, another wall still stands", "The parser cannot read elements", "XML demands it"],
      answer: 1,
      why: "Defence in depth assumes that any single measure can fail.",
    },
  },
  {
    slug: "strict-types-in-an-old-program",
    title: "Strict types in an old program",
    summary: "Bring order into code that exists: draw a line, watch, then refuse. Then split objects that live through too many states.",
    level: "advanced",
    minutes: 13,
    body: [
      text("New code is easy. Most code is old, runs every day and has wrong data in its tables. You cannot refuse everything on Monday."),
      heading("Step 1: draw a line"),
      text("Choose a border with a meaning, for example everything that enters the booking area. Two programs meet here: an import that delivers addresses, and a printer that puts them on envelopes. For years, wrong postcodes have passed from one to the other."),
      text("First only watch:"),
      code("Monday: the soft check", `
void checkOut(int roomNumber) {
    if (!RoomNumber.isValid(roomNumber)) {
        report.count("invalid room number at check-out");     // the value itself stays out of the log
    }
    housekeeping.clean(roomNumber);
    minibar.fill(roomNumber);
}`),
      text("After two weeks, you know how much is wrong and where it comes from. Three groups usually appear:"),
      list(
        "Different spelling of the same thing: \"102 34\", \"10234\", \"SE-10234\". Bring it into one form, once, at the border, and check after that. This is not repairing attacks: only known, harmless variants are translated.",
        "Really wrong data. Correct it at the source, and in the tables.",
        "A rule that you had misunderstood. \"Room 0 is the conference room.\" Change the type.",
      ),
      text("When the count is near zero, it becomes a hard check:"),
      code("Later: the hard check", `
void checkOut(int roomNumber) {
    RoomNumber room = new RoomNumber(roomNumber);    // refuses
    housekeeping.clean(room);
    minibar.fill(room);
}`),
      heading("Step 2: harden the interface"),
      text("Now let the method itself ask for the right type: `void checkOut(RoomNumber room)`. From here on, the compiler finds every caller. Keep the old method for a while and let it call the new one, so that others can follow at their own speed."),
      heading("Step 3: clear up inside"),
      code("Before: the rule drowns in checks", `
void add(String isbn, int quantity) {
    if (isbn == null || isbn.length() != 10) throw new IllegalArgumentException("isbn");
    if (!isbn.matches("[0-9]{9}[0-9X]")) throw new IllegalArgumentException("isbn");
    if (quantity < 1 || quantity > 99) throw new IllegalArgumentException("quantity");
    if (paid) throw new IllegalStateException("already paid");
    lines.add(new Line(isbn, quantity));
}`),
      code("After: only the rule is left", `
void add(Isbn isbn, Quantity quantity) {
    if (paid) throw new IllegalStateException("already paid");
    lines.add(new Line(isbn, quantity));
}`),
      heading("Objects with many threads"),
      text("An order changes while others are reading it. Instead of locks, hand out photographs. You look at pictures of a friend and still think of the friend and not of paper. A snapshot is an unchangeable object with the same identity as the real thing."),
      code("A picture of an order", `
record OrderSnapshot(OrderId id, CustomerId customer, List<Line> lines) {
    OrderSnapshot {
        Objects.requireNonNull(id);
        Objects.requireNonNull(customer);
        lines = List.copyOf(lines);
        if (lines.size() > 38) throw new IllegalStateException("too many lines for one parcel");
    }
}`),
      text("The store creates the snapshot from the data. Pages, calculations and other threads read it without fear. To change the order, call the service, which writes to the database, and then ask for a new picture. The price: a picture may be a second old, and rules for changes must live in the service."),
      heading("Objects with too many states"),
      text("Here is the life of one order: being filled, complete but unpaid, payment refused, paid, sent, lost on the way, found again, delivered, refused at the door, coming back, returned, money refunded. Twelve states in one class mean that every method has to ask twelve times \"is that allowed now?\"."),
      text("Look for groups. Three appear almost by themselves: before payment, on the way, on the way back. Between the groups, there is only one path and never a way back. So make three classes. When the first reaches its end, it brings forth the second, like runners who hand over the baton."),
      code("A relay", `
final class DraftOrder    { PlacedOrder pay(Payment p) { … } }        // fill, change, pay
final class PlacedOrder   { Optional<RefusedOrder> arrive(boolean accepted) { … } }  // send, lose, deliver
final class RefusedOrder  { Refund refund() { … } }                   // return, refund`),
      text("`DraftOrder` has no `send`, so an unpaid order cannot be sent. Not a check prevents it, but the missing method."),
      note("Do not split if states go back and forth between the groups. Then it is really one thing."),
      heading("Safer surroundings"),
      text("Three habits of the platform complete the picture. Settings and secrets come from outside and not from the code. Processes keep nothing, so a copy can disappear at any time. And services find each other through a register. Together, they allow you to change secrets, rebuild servers and install repairs all the time, and a stolen key is worth little by the evening."),
    ],
    check: {
      question: "Why begin with a check that only counts?",
      options: ["It is easier to program", "You see how much real data would be refused, and correct it before anything stops", "The compiler needs it", "Attackers are not to notice"],
      answer: 1,
      why: "Old data is often wrong. A hard check on the first day would stop daily work.",
    },
  },
];
