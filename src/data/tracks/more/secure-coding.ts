import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const secureCodingMore: Lesson[] = [
  {
    slug: "types-that-refuse-bad-values",
    title: "Types that refuse bad values",
    summary: "Build small value types that cannot hold nonsense, protect secrets in memory, and make security part of the design.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Many security holes are simply values that should never have existed: minus three tickets, or a name that contains a script. If your types make such values impossible, whole groups of attacks disappear, including ones you never thought of."),
      heading("Numbers and text know too little"),
      text("An `int` accepts every whole number, and a `String` accepts a whole novel. The number of tickets in one booking has rules: at least one, at most eight. These rules belong to the idea \"ticket count\", so give the idea a type."),
      code("If it exists, it is valid", `
public record TicketCount(int value) {
    public TicketCount {
        if (value < 1 || value > 8) throw new IllegalArgumentException("1 to 8 tickets");
    }
    public TicketCount plus(TicketCount other) {
        return new TicketCount(value + other.value);     // checked again
    }
}`),
      text("Such a type is a domain primitive. It is small, never changes and checks itself when it is created. A method that takes a `TicketCount` needs no further check, and nobody can swap it with another number by accident."),
      heading("Check in a cheap order"),
      steps(
        "Origin: does it come from someone who may send it?",
        "Size: is it reasonably short? Check this before anything expensive.",
        "Characters: only the expected ones?",
        "Form: does it have the right structure?",
        "Meaning: does this customer or product exist?",
      ),
      heading("Secrets that are read once"),
      code("A password that does not stay around", `
public final class Password {
    private char[] value;
    public Password(char[] value) { this.value = value.clone(); }
    public synchronized char[] use() {
        if (value == null) throw new IllegalStateException("already used");
        char[] copy = value.clone();
        Arrays.fill(value, '0');
        value = null;
        return copy;                       // the caller clears it after use
    }
    @Override public String toString() { return "Password(hidden)"; }
}`),
      text("It cannot slip into a log, and a second reading shows up as an error. Do not make such a class serializable."),
      heading("Objects with a life"),
      text("An order that is open, paid and then sent has different rules in each state. If one class has a dozen `if` checks for it, one will be missing. Put the allowed steps in one place, or use a separate type for each state, so that `ship` exists only on a paid order."),
      heading("Tests for security"),
      list(
        "Normal values, and values exactly on the border.",
        "Values just beyond it, and empty or missing ones.",
        "Extreme ones: a text with a million characters, or a file that unpacks to gigabytes.",
      ),
      heading("In the cloud"),
      text("Three habits shorten the time an intruder has: rotate keys every few hours, repave servers from a clean image every few days, and repair known weaknesses within hours. This works only if servers keep no state."),
      note("To bring this into old code, begin at the edges. Turn incoming values into strict types there, and log what would be refused for a while before you really refuse it."),
    ],
    check: {
      question: "Why check the length before the format?",
      options: ["It is more exact", "It is cheap and stops huge inputs early", "The format does not matter", "Java requires it"],
      answer: 1,
      why: "A complex pattern on an enormous text can keep a processor busy, which is an attack in itself.",
    },
  },
  {
    slug: "seeing-an-application-as-an-attacker",
    title: "Seeing an application as an attacker",
    summary: "Map the ways into your own application, find trust in the wrong place, and review it with a fixed method.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("The basic problem of web security fits in one sentence: the user can send anything. The browser, the form and the script belong to the visitor, and your server sees only the request that arrives."),
      note("Test only systems that are yours or for which you have written permission. Anything else is illegal in most countries."),
      heading("Draw the map"),
      list(
        "Which pages and functions exist? Include old versions, help pages and interfaces for phones.",
        "Where does input come in? Addresses, forms, cookies, headers, uploaded files, and data from other systems.",
        "What technology is behind it? Headers, error pages and file endings tell a lot.",
        "Which functions are risky? Login, payment, upload, search, administration.",
      ),
      text("A proxy such as OWASP ZAP or Burp stands between browser and server and shows every request. You can change one and send it again. Practise on a program made for it, such as OWASP Juice Shop, on your own computer."),
      heading("Trust in the wrong place"),
      list(
        "Hidden fields and disabled buttons: the visitor can change them. The price must come from the server.",
        "Checks in JavaScript: helpful for people, useless as protection. Repeat every one on the server.",
        "Values that look scrambled: base64 is not encryption.",
        "Data that the server gave out and gets back: sign it or keep it on the server.",
      ),
      heading("Layers of defence"),
      list(
        "Handle access: login, session and permission. All three must hold, because the weakest decides.",
        "Handle input: accept what is known to be good. Lists of forbidden things always miss something.",
        "Handle attackers: quiet error messages, a good log, alarms, and a reaction such as ending the session.",
        "Handle administration: protect these pages even better, since they are the shortest way to everything.",
      ),
      text("Decode before you check, and check at every border between parts. If you remove `../` once from `....//`, what remains is `../`."),
      heading("Too much information"),
      text("Error pages with stack traces, comments in the page, version numbers and different answers for \"unknown user\" and \"wrong password\" all help an attacker. Even the time an answer takes can give something away. Show a general message with a number, and write the details to the log."),
      heading("A review in order"),
      steps(
        "Map content and functions.",
        "Test what only the client checks.",
        "Test login, sessions and access with two accounts of different rights.",
        "Send unusual values to every input.",
        "Test the order of steps and the business rules.",
        "Check the server: updates, standard passwords, open folders, unused functions.",
        "Write down each finding with its effect, how to repeat it and how to repair it.",
      ),
      heading("In the source code"),
      text("Follow input from the place it enters to the place it is used. Search for text glued into SQL, for commands to the operating system, file paths from a request, redirects, and for passwords in comments. Tools find many such places. They do not understand your business rules."),
    ],
    check: {
      question: "A form sends the price in a hidden field. What is wrong?",
      options: ["Nothing", "The visitor can change it", "Hidden fields are slow", "It should be a cookie"],
      answer: 1,
      why: "Everything that comes from the browser can be changed. Look up the price on the server.",
    },
  },
  {
    slug: "logins-sessions-and-permissions",
    title: "How logins and permissions break",
    summary: "Close the gaps around login, password reset, session tokens and object ids that attackers look for first.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A login is only as strong as its weakest side door. The form may be perfect while the password reset gives everything away."),
      heading("The login"),
      list(
        "Guessing: slow down after some failures for each account and each address. A fixed lock lets anyone lock others out, so use rising delays.",
        "Lists from other leaks are tried on your site. Compare new passwords with known leaked ones, and offer a second factor or passkeys.",
        "Do not reveal whether an account exists: same text, same time, also at registration and reset.",
        "Compare the whole password, accept long ones, and never cut them off silently.",
        "Errors must fail closed. If the check throws an exception, the answer is no.",
      ),
      heading("The side doors"),
      list(
        "Password reset: a random link that works once and for a short time, sent to the known address. No questions about pets.",
        "Changing the email or password: ask for the current password and inform the old address.",
        "Several steps: the server remembers which steps were completed. Do not let a request jump to step three.",
        "\"Remember me\": a random token, not a name.",
      ),
      heading("Sessions"),
      text("After login, the session token is as good as the password. It must be random, long and useless when it is old."),
      code("A cookie with all its protections", `
Set-Cookie: __Host-session=9f2c...; Path=/; Secure; HttpOnly; SameSite=Lax`),
      list(
        "`Secure`: only over HTTPS. `HttpOnly`: scripts cannot read it. `SameSite`: other sites cannot easily send it along.",
        "Create a new token at login. Otherwise, an attacker can plant one beforehand and use it afterwards. This is session fixation.",
        "End the session on the server at logout, after a pause and after a maximum time.",
        "Do not put tokens in addresses. They end up in logs and in the history.",
      ),
      heading("Permissions"),
      list(
        "Upwards: a normal user opens an administrator's page. Hiding the link is no protection.",
        "Sideways: a user changes `/invoices/1001` to `1002` and sees someone else's. This is the most common hole of all.",
        "By method: `GET` is checked, but `DELETE` was forgotten.",
        "Files: a document lies at a fixed address, without any check.",
      ),
      code("Ask for the owner in the query itself", `
@GetMapping("/invoices/{id}")
Invoice one(@PathVariable long id, @AuthenticationPrincipal User user) {
    return invoices.findByIdAndOwner(id, user.id())
                   .orElseThrow(NotFoundException::new);
}`),
      text("Check in one central place, refuse by default, and write a test for each role and each function. Answer 404 if even the existence is private."),
      note("Test with two browsers. Sign in as Asha in one and Ravi in the other, copy an address from one to the other, and see what happens."),
    ],
    check: {
      question: "Why should the session token change at login?",
      options: ["To save memory", "An attacker may already know the old one", "Cookies expire daily", "It makes the page faster"],
      answer: 1,
      why: "If someone planted or saw the token before, it must not become a signed-in one.",
    },
  },
  {
    slug: "attacks-on-the-server-side",
    title: "Attacks on the server side",
    summary: "Understand injection beyond SQL, dangerous XML, forged server requests and uploads, and the safe way to do each.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Injection happens whenever data and commands travel in the same text. The receiver cannot see which part came from a stranger. The best answer is always the same: keep the two apart."),
      heading("SQL, once more"),
      text("With prepared statements, values cannot become commands. Table and column names cannot be sent as values, so choose them from a fixed list. Do not forget data that is already stored: a name saved last year and glued into a query today is just as dangerous."),
      code("Sorting by a column the user chooses", `
private static final Map<String, String> SORT = Map.of("date", "created_at", "price", "total");
String column = SORT.getOrDefault(request.sort(), "created_at");`),
      text("An attacker does not need to see results. A page that answers a little differently, or five seconds later, reveals one bit at a time. So hiding error messages is no repair. The database user of the application should also have few rights."),
      heading("The same idea elsewhere"),
      list(
        "NoSQL: if JSON from the request goes straight into a query, an object such as `{\"$ne\": null}` can replace a password. Insist on plain text.",
        "Operating system: do not call a shell. Use a library, or `ProcessBuilder` with separate arguments.",
        "Paths: resolve the full path and check that it is still inside the wanted folder. Better, give files an id.",
        "LDAP, XPath, email headers and templates: use the escaping made for each. Never build a template from user input.",
      ),
      heading("XML"),
      text("XML can define short names that stand for other content, called entities. One that refers to itself many times over fills the memory with a few lines of input. One that points at a file or address makes the server read it. Switch this off."),
      code("Refuse definitions altogether", `
var factory = DocumentBuilderFactory.newInstance();
factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
factory.setXIncludeAware(false);
factory.setExpandEntityReferences(false);`),
      heading("Requests made by your server"),
      text("If your server fetches an address given by a user, for example a picture, it can be sent to internal systems that nobody outside can reach. This is server-side request forgery, SSRF. In a cloud, a special internal address may even give out keys. Allow only known hosts, block private addresses after resolving the name, do not follow redirects blindly, and limit outgoing traffic."),
      heading("Uploads"),
      steps(
        "Limit size and number.",
        "Check the content, not only the name or the type that the browser claims.",
        "Choose the file name yourself.",
        "Store outside the web folder, best in object storage.",
        "Serve from another domain, as a download, with `X-Content-Type-Options: nosniff`.",
      ),
      heading("Objects from bytes"),
      text("Turning received bytes into objects, called deserialization, can run code in Java and other languages. Use JSON with fixed classes, and do not let the data choose the class."),
      heading("Memory in native code"),
      text("Programs in C can write past the end of a buffer and overwrite other data, and an attacker can use this to run code. Java checks its limits, but libraries below it may not. Keep them up to date."),
      note("Shared hosting and layered systems add one more question: if one application falls, what can it reach? Give each its own user, database account and network rules."),
    ],
    check: {
      question: "What is server-side request forgery?",
      options: ["A user forges a login", "Your server is made to call an address chosen by an attacker", "A server sends too many emails", "A form is sent twice"],
      answer: 1,
      why: "The server can reach internal systems, so the attacker uses it as a messenger.",
    },
  },
  {
    slug: "attacks-on-other-users",
    title: "Attacks on other users",
    summary: "Stop scripts and forged actions in a visitor's browser, and find mistakes in business rules that no scanner sees.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Some attacks do not aim at your server but at the people who use it. Your page is the vehicle."),
      heading("Scripts in your page"),
      list(
        "Reflected: a link contains a script, and your page shows it back, for example in a search result.",
        "Stored: a comment with a script is saved and runs for everyone who reads it.",
        "In the browser: your own JavaScript takes text from the address and writes it into the page.",
      ),
      text("Such a script acts as the visitor. It can read the page, change it and send requests. This is cross-site scripting, XSS."),
      heading("The defence depends on the place"),
      list(
        "Between tags: turn `<`, `>`, `&` and quotes into harmless codes. Template engines and React do this, unless you switch it off.",
        "In an attribute: always use quotes around it.",
        "In a link: allow only `https:` and `mailto:`. Otherwise `javascript:` runs.",
        "Inside a script: do not insert user text there. Hand over data as JSON in a separate element.",
        "Formatted text from users: clean it with a tested library that keeps only allowed tags.",
      ),
      code("A second wall: which scripts may run", `
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m';
  object-src 'none'; base-uri 'none'; frame-ancestors 'none'`),
      heading("Actions the user did not want"),
      text("In cross-site request forgery, CSRF, another site makes the visitor's browser send a request to yours, and the cookie goes along. Protect with a random token in each form, with `SameSite` cookies and by checking the `Origin` header. Reading requests must not change anything."),
      list(
        "Clickjacking: your page lies invisibly over a game, and the click hits \"transfer\". `frame-ancestors 'none'` forbids framing.",
        "Open redirects: `/go?to=evil.example` lends your good name to a trap. Allow only own paths.",
        "Header injection: a line break in a value adds a header of its own. Refuse line breaks.",
        "Sharing between sites (CORS): never allow every origin together with cookies.",
      ),
      heading("When the logic is wrong"),
      text("Here, every single request looks valid. No scanner finds it, because the mistake is in the idea."),
      list(
        "The payment step is left out, and the last step is called directly.",
        "A discount is given for ten items, and nine are removed afterwards.",
        "A negative amount turns a transfer round.",
        "Two requests at the same moment spend the same voucher twice.",
        "A test function or an administrator's exception stayed in.",
      ),
      text("Write down what you assume at each step, and ask what happens if it is false. Check the whole state again at the end, and lock or use unique keys where two requests can race."),
      heading("Attacks by machine"),
      text("Scripts try thousands of ids, passwords or values. Random ids, limits per account and alarms on odd patterns help. A puzzle for humans delays only some of them."),
      note("Encoding belongs to output and validation to input. Someone named O'Brien must be able to register, and must be shown correctly everywhere."),
    ],
    check: {
      question: "Two requests arrive at the same moment and both use the same voucher. What kind of flaw is this?",
      options: ["Cross-site scripting", "A race in the business logic", "Clickjacking", "SQL injection"],
      answer: 1,
      why: "Both check \"not used yet\" before either has marked it as used. A lock or unique key prevents it.",
    },
  },
];
