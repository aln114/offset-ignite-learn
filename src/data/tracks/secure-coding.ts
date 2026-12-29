import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { secureCodingMore } from "./more/secure-coding";
import { secureCodingDetail } from "./detail/secure-coding";

export const secureCoding: Track = {
  id: "secure-coding",
  title: "Secure coding",
  description: "Secure coding standards in practice: handling input, access and secrets, choosing dependencies, and thinking like an attacker before one does.",
  lessons: [
    {
      slug: "never-trust-input",
      title: "Never trust input",
      summary: "Stop injection, path tricks and cross-site scripting by keeping data apart from commands.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Injection happens when data is read as part of a command. The database, the shell and the browser all make this mistake if you hand them one mixed string. The remedy is the same everywhere: pass the command and the data separately."),
        code("SQL", `
// Unsafe: a name such as  ' OR '1'='1  changes the meaning of the query
statement.executeQuery("SELECT * FROM users WHERE name = '" + name + "'");

// Safe: the value can never become SQL
var query = connection.prepareStatement("SELECT * FROM users WHERE name = ?");
query.setString(1, name);`),
        text("Placeholders work only for values. If a user may choose the sort column, compare the choice with a fixed list and use your own text."),
        heading("Files"),
        text("If a file name comes from a user, `../../etc/passwd` is a valid name. Resolve the path, then check that it is still inside the allowed folder."),
        code("Stay inside the folder", `
static Path safePath(Path folder, String name) {
    Path base = folder.toAbsolutePath().normalize();
    Path target = base.resolve(name).normalize();
    if (!target.startsWith(base) || target.equals(base)) {
        throw new IllegalArgumentException("Invalid file name");
    }
    return target;
}`),
        text("Even better, generate the name yourself and keep the user's name only as a label in the database."),
        heading("Web pages"),
        text("In cross-site scripting, text from one user runs as code in another user's browser. React and most template engines escape text for you. The danger lies in the ways around that, such as `dangerouslySetInnerHTML`. If you must show HTML from users, clean it with a well-known library. A content security policy adds a second barrier."),
        heading("Validate at the edge"),
        text("Check type, length, range and format as soon as data arrives, and list what is allowed. Lists of what is forbidden always miss something. Checks in the browser help the user. Only checks on the server protect you."),
        note("Validation reduces the risk, but it does not replace placeholders. O'Brien is a perfectly valid name."),
      ],
      check: {
        question: "What is the reliable protection against SQL injection?",
        options: ["Removing quotes from the input", "Parameterised queries", "Hiding database errors", "Checking the length"],
        answer: 1,
        why: "The database receives the query and the values separately, so a value cannot change the query.",
      },
    },
    {
      slug: "access-and-identity",
      title: "Access and identity",
      summary: "Check permission on every request, store passwords properly, and use tokens and cookies without common mistakes.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("Broken access control leads the OWASP Top 10, the best-known list of web security risks, in the 2025 edition as in the one before. It is rarely clever. Usually a check is simply missing."),
        heading("Deny by default"),
        list(
          "Every address requires a login unless you have opened it on purpose.",
          "Check on the server, for each request. Hiding a button is not protection.",
          "Check the object as well as the role. A customer may read invoices, but only their own.",
          "Never take the role, price or user id from the request if the server already knows it.",
        ),
        text("Write tests for what must not work. Log in as customer A, ask for customer B's invoice, and expect a 404."),
        heading("Passwords"),
        text("Store passwords with a slow, salted function made for the purpose, such as Argon2id or bcrypt. Ordinary hashes such as SHA-256 are built to be fast, which is exactly what an attacker wants."),
        code("With Spring Security", `
PasswordEncoder encoder = new BCryptPasswordEncoder(12);
String stored = encoder.encode(password);
boolean correct = encoder.matches(attempt, stored);`),
        text("Allow long passwords, compare new ones with lists of leaked ones, and offer passkeys or a second factor. Limit how often someone may try. Give the same answer for a wrong name and a wrong password."),
        heading("Tokens and cookies"),
        list(
          "A signed token, such as a JWT, can be read by anyone who has it. Put nothing secret inside.",
          "Check the signature, the issuer, the audience and the expiry. Fix the algorithm on the server and do not accept the one the token names.",
          "Signed tokens are hard to withdraw, so keep them short-lived and renew them with a second token that you can revoke.",
          "Give session cookies `HttpOnly`, `Secure` and `SameSite`.",
        ),
        note("Do not build your own login or encryption. Use the framework or an identity provider. The mistakes in this area are well known, and the libraries already avoid them."),
      ],
      check: {
        question: "Why is SHA-256 a poor choice for storing passwords?",
        options: ["It can be reversed", "It is so fast that attackers can try billions of guesses", "It is too long", "It needs a licence"],
        answer: 1,
        why: "Password functions are slow on purpose, which makes mass guessing expensive.",
      },
    },
    {
      slug: "secrets-and-dependencies",
      title: "Secrets and dependencies",
      summary: "Keep keys out of your code, and treat every library and build step as part of what you ship.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("Much of your application was written by strangers, and much of its power lies in a few keys. Both deserve as much care as your own code."),
        heading("Secrets"),
        list(
          "Never keep them in code, images, tickets or chat. A private repository is not a safe place either.",
          "Load them at run time from a secrets manager, with access only for the service that needs them.",
          "Prefer access that expires by itself, such as roles and short-lived tokens.",
          "Practise changing a key. If that takes a day of fear, you will not do it when it matters.",
        ),
        text("Run a secret scanner before the push and in the pipeline. If a key gets out, replace it first and clean up afterwards."),
        heading("Dependencies"),
        text("The 2025 OWASP list puts failures in the software supply chain in third place. An attacker who gets into one popular library reaches everyone who uses it."),
        list(
          "Pin exact versions with a lock file, and let the pipeline install exactly those.",
          "Scan for known vulnerabilities on every build, and again regularly for software that is already running.",
          "Update often and in small steps. Being two years behind turns an urgent fix into a project.",
          "Before adding a library, look at who maintains it, how recently, and what else it brings. Ten lines of your own may be the better choice.",
          "Check the spelling of the name. Attackers publish packages that differ by one letter.",
        ),
        heading("When a scanner reports 200 findings"),
        text("Do not start at the top. Ask three questions. Is it being exploited at the moment? Can your application reach the vulnerable part? Is it exposed to the internet? Fix those first, and set a deadline for the rest according to severity."),
        note("Keep a list of what each release contains, called a software bill of materials or SBOM. When the next big vulnerability is announced, you can answer \"are we affected?\" in minutes."),
      ],
      check: {
        question: "An API key was committed to a private repository a minute ago. What do you do first?",
        options: ["Delete the commit", "Replace the key", "Make a note for the next sprint", "Nothing, because it is private"],
        answer: 1,
        why: "Copies may already exist in clones, backups and build logs. Only a new key makes the old one worthless.",
      },
    },
    {
      slug: "threats-errors-and-logs",
      title: "Threats, errors and logs",
      summary: "Find weak points on a whiteboard, fail without revealing anything, and log what an investigation will need.",
      level: "advanced",
      minutes: 8,
      body: [
        text("The cheapest security fault is one you find in a drawing. Threat modelling is a structured hour of asking what could go wrong, before the code exists."),
        steps(
          "Draw the parts and the data that flows between them.",
          "Mark where trust changes, for example from the internet to your service.",
          "At each crossing, ask how someone could cheat.",
          "Decide what to do: prevent it, limit it, or accept it and write down why.",
        ),
        text("The word STRIDE helps with the third step. It stands for spoofing (pretending to be someone), tampering (changing data), repudiation (denying an action), information disclosure, denial of service, and elevation of privilege (gaining rights)."),
        heading("Failing safely"),
        text("An error must not open a door. If the permission check itself fails, the answer is no. The 2025 OWASP list added a category for badly handled errors, because this goes wrong so often."),
        code("Errors that help you and not an attacker", `
@ExceptionHandler(Exception.class)
ProblemDetail unexpected(Exception e) {
    String reference = UUID.randomUUID().toString();
    log.error("Unexpected error, reference {}", reference, e);
    return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR,
        "Something went wrong. Reference: " + reference);
}`),
        text("The user gets a number to quote, and you find the details in the log. The reply contains no stack trace, no SQL and no server names."),
        heading("Logging for security"),
        list(
          "Record logins, failed attempts, refused access, changes of rights, and exports of data.",
          "Include who, what, when and from where.",
          "Leave out passwords, tokens, and personal data you do not need.",
          "Store the logs where someone who breaks into the service cannot change them, and set alerts on them.",
        ),
        text("Remove line breaks from user input before you log it as plain text. Otherwise an attacker can add invented log lines. Structured JSON logs avoid the problem."),
        note("Security is part of the definition of done. Add one question to every review: \"How could someone misuse this?\""),
      ],
      check: {
        question: "The permission service does not answer. What should your code do with the request?",
        options: ["Allow it, so that users are not disturbed", "Refuse it", "Allow it and write a log line", "Try for as long as it takes"],
        answer: 1,
        why: "Failing closed keeps the protection. Otherwise an attacker only has to disturb the permission service.",
      },
    },
    {
      slug: "protecting-personal-data",
      title: "Protecting personal data",
      summary: "Collect less, encrypt what you keep, and design for deletion, so that a leak or a customer request stays manageable.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("Personal data is anything that relates to a person who can be identified: a name, an email address, but also an order history or a device id. You cannot leak what you never stored, so the first protection is to collect less."),
        heading("Know what you have"),
        code("One line for each kind of data", `
data             why we need it        where it is        kept for
email address    sign-in, receipts     customers          until the account closes
delivery address shipping              orders             as long as tax law requires
IP address       finding abuse         access logs        30 days
date of birth    nobody could say      customers          stop collecting it`),
        text("The last line is the most useful one. If nobody can name a reason, remove the field."),
        heading("On the way and at rest"),
        text("Use TLS for every connection, inside your own network too. Encrypt disks, database storage and backups. Cloud services offer this as a setting."),
        text("Storage encryption helps when someone steals a disk or a backup. It does not help against stolen application credentials, because the database decrypts the data for anyone who may read it. For the few fields that would do real harm, such as a passport number, encrypt the value in the application as well."),
        list(
          "Use a well-known library and an authenticated mode such as AES-GCM. Never invent your own.",
          "Keep the keys in a key management service, apart from the data.",
          "Store a key id next to each value, so that you can change keys without converting everything at once.",
        ),
        heading("Outside the main database"),
        text("Personal data spreads. It turns up in logs, events, caches, exports and test systems. Log an internal id in place of an email address, and fill test systems with invented data, not with a copy of production."),
        code("Say who, without saying who", `
log.info("Password changed for customer {}", customer.id());        // enough to investigate
log.info("Password changed for {}", customer.email());              // now the log is sensitive`),
        heading("Deleting"),
        text("Many countries give people the right to see their data and to have it deleted, within limits. That is easy if you know every place where it is stored. Kafka topics and backups are the hard part. A common answer is to encrypt each person's data with a key of their own and to destroy that key."),
        note("Which rules apply, and how long records must be kept, are legal questions. Ask the person responsible for data protection early. Changing a design is cheaper than changing a running system."),
      ],
      check: {
        question: "Database storage is encrypted. An attacker obtains the application's database password. What does the encryption protect?",
        options: ["Everything", "Only the backups that the application reads", "Nothing that this account may read", "The table names"],
        answer: 2,
        why: "The database decrypts data for every account that is allowed to read it. Storage encryption protects against stolen disks and files.",
      },
    },
    ...secureCodingMore,
    ...secureCodingDetail,
  ],
  questions: [
    { id: "sec-1", question: "What is on the OWASP Top 10, and how do you use it?", answer: ["It lists the most important risks for web applications. The 2025 edition begins with broken access control, security misconfiguration and software supply chain failures, followed by cryptographic failures and injection.", "It is a starting point for training and reviews, not a complete standard. For requirements you can check, use OWASP's verification standard, ASVS."], followUp: "Which of these risks would worry you most in your last project?" },
    { id: "sec-2", question: "What is the difference between encoding, hashing and encryption?", answer: ["Encoding, such as base64, changes the form and protects nothing. Hashing turns data into a fixed value that cannot be turned back, for checking. Encryption can be reversed by whoever has the key.", "Passwords are hashed with a slow function. Data you need to read again is encrypted."], followUp: "Why does each password need its own salt?" },
    { id: "sec-3", question: "What is SSRF, and how do you prevent it?", answer: ["In server-side request forgery, an attacker gets your server to call an address of their choice, often an internal one such as the cloud's metadata service.", "Allow only known hosts, resolve and check the address before connecting, refuse private ranges, and do not follow redirects blindly. Also limit outgoing traffic in the network."], followUp: "Why is checking the host name alone not enough?" },
    { id: "sec-4", question: "What does the principle of least privilege mean in daily work?", answer: ["Give every person, service and token only the rights it needs, for as long as it needs them. The database user of a reporting service may read and not write.", "It does not prevent a break-in, but it limits what a break-in can reach. Review rights regularly, because they tend to grow."], followUp: "How would you find out which rights a service really uses?" },
    { id: "sec-5", question: "How do SAST, DAST and dependency scanning differ?", answer: ["Static analysis (SAST) reads your code. Dynamic testing (DAST) attacks the running application. Dependency scanning compares your libraries with lists of known problems.", "Each finds things the others cannot. None understands your business rules, so a missing ownership check still needs a person or a specific test."], followUp: "How do you handle a tool that reports many false alarms?" },
    { id: "sec-6", question: "What is the difference between authentication and authorisation?", answer: ["Authentication establishes who you are. Authorisation decides what you may do. A valid login says nothing about whether this order belongs to you.", "Missing checks of the second kind are among the most common faults in web applications. Check on the server, for each object, on every request."], followUp: "Which status code would you return when someone asks for another customer's order, and why?" },
    { id: "sec-7", question: "How should passwords be stored?", answer: ["As a hash made with a slow function designed for passwords, such as Argon2id or bcrypt, with a random salt for each password. Fast functions such as SHA-256 let an attacker try billions of guesses.", "Store the settings with the hash, so that you can raise the cost later when people log in. Better still, leave sign-in to a proven identity provider."], followUp: "What does the salt protect against, and what does it not?" },
    { id: "sec-8", question: "A secret was committed to Git. What do you do?", answer: ["Replace it first. Assume that it was copied, because removing it from the history does not take it back from anyone who cloned the repository.", "Then check whether it was used, clean the history if that is worth the trouble, and add a scanner that stops the next one before it is pushed."], followUp: "How would you change the design so that there is no long-lived secret to leak?" },
  ],
};
