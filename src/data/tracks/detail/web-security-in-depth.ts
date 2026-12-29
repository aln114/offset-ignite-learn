import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const webSecurityInDepthLessons: Lesson[] = [
  {
    slug: "the-visitor-can-send-anything",
    title: "The visitor can send anything",
    summary: "See why no value from the browser can be trusted, build a small hire desk in Python, and write the first test that thinks like a stranger.",
    level: "beginner",
    minutes: 13,
    body: [
      text("This course protects a small web application: a library that lends musical instruments. Lena and Omar are members, Ruth is staff. In each lesson, one kind of weakness is taken apart: what goes wrong in the code, how safe code looks, how you test it on your own computer, and what you see in the log."),
      note("Test only programs that belong to you, or for which you have written permission. Testing other people's systems without it is illegal in most countries, even if you break nothing. All examples here run on `127.0.0.1`, which is your own computer."),
      text("You need Python 3.10 or newer. Some lessons also use Java 21, Chrome, gcc or Docker. You do not need to know anything about security yet."),
      heading("What arrives at a server"),
      text("A browser and a server exchange messages. The browser sends a request: a line with a method and an address, some headers, and often a body with form fields. The server sends a response."),
      text("The server sees only the request. It does not see the page, the buttons or the person. A form, a script and a phone app are only comfortable ways of writing a request. Everybody can write one by hand with a tool such as `curl`."),
      text("So three sentences are true for every web application:"),
      list(
        "Every part of a request can have any value: address, fields, headers, cookies.",
        "Requests can come in any order, twice, or not at all.",
        "What the page forbids, the request may still contain. Disabled buttons, a maximum length and hidden fields are part of the page only.",
      ),
      text("HTTPS does not change this. It protects the message on its way. It says nothing about whether the sender is honest."),
      heading("A desk that believes too much"),
      text("Here is the whole program. It has a weak and a safe function for hiring an instrument."),
      code("desk.py", `
from http.server import BaseHTTPRequestHandler, HTTPServer
from http.cookies import SimpleCookie
from urllib.parse import parse_qs

PRICES = {"cello": 40, "flute": 12}               # euros per month, known only to us
TICKETS = {"t-lena": "lena", "t-omar": "omar"}    # login ticket -> member (toy values)

def hire_weak(member, form):
    return 200, f"{form['item']} for {form['price']} euros, hired by {form['member']}"

def hire(member, form):
    if member is None:
        return 401, "please log in"
    item = form.get("item")
    if item not in PRICES:
        return 400, "unknown item"
    return 200, f"{item} for {PRICES[item]} euros, hired by {member}"

class Desk(BaseHTTPRequestHandler):
    def do_POST(self):
        size = min(int(self.headers.get("Content-Length", 0)), 10_000)
        fields = parse_qs(self.rfile.read(size).decode("utf-8", "replace"))
        form = {name: values[0] for name, values in fields.items()}
        cookie = SimpleCookie(self.headers.get("Cookie", "")).get("ticket")
        member = TICKETS.get(cookie.value) if cookie else None
        action = hire_weak if self.path == "/weak" else hire
        status, text = action(member, form)
        self.send_response(status)
        self.end_headers()
        self.wfile.write(text.encode() + b"\\n")

if __name__ == "__main__":
    HTTPServer(("127.0.0.1", 8010), Desk).serve_forever()`),
      text("Look at `hire_weak`. The page has a hidden field with the price, because the programmer wanted to show it. The function takes it from the form, and the name of the member, too. Both are now decided by the visitor."),
      text("The function `hire` takes one thing from the form: which item is wanted. Only the visitor can know that. The price comes from the server's own list, and the member comes from the login ticket. A real ticket is a long random text. We build it in the lesson about sessions."),
      heading("Ask it by hand"),
      text("Start `python3 desk.py` in one window. In a second window, send three requests. `-d` sets the form fields and `-b` sets a cookie."),
      code("Three requests without a browser", `
curl -d "item=cello&price=1&member=omar" http://127.0.0.1:8010/weak
curl -d "item=cello&price=1&member=omar" http://127.0.0.1:8010/hire
curl -b "ticket=t-lena" -d "item=cello&price=1&member=omar" http://127.0.0.1:8010/hire`),
      code("What came back", `
cello for 1 euros, hired by omar
please log in
cello for 40 euros, hired by lena`),
      text("In the third request, the false price and the false name are still there. They have no effect, because nobody reads them. That is better than checking them: a value that you never read cannot be wrong."),
      heading("A test that stays"),
      text("A test by hand is forgotten next week. Write it down as a program. Note that it describes what must not happen."),
      code("test_desk.py", `
import unittest
from desk import hire

class ClientIsNotTrusted(unittest.TestCase):
    def test_price_and_name_from_the_form_are_ignored(self):
        form = {"item": "cello", "price": "1", "member": "omar"}
        self.assertEqual(hire("lena", form), (200, "cello for 40 euros, hired by lena"))

    def test_nobody_hires_without_login(self):
        self.assertEqual(hire(None, {"item": "cello"})[0], 401)

    def test_missing_or_unknown_item_is_refused(self):
        for form in ({}, {"item": ""}, {"item": "Cello"}, {"item": "tuba"}):
            self.assertEqual(hire("lena", form)[0], 400, form)

if __name__ == "__main__":
    unittest.main()`),
      text("Run it with `python3 -m unittest`. It reports `Ran 3 tests` and `OK`. Now change `hire` so that it uses the price from the form, and run it again. A test that you have never seen fail proves little."),
      heading("Where each value should come from"),
      text("For each value in a function, ask who can know it:"),
      list(
        "Only the visitor knows it: which item, which date, which address. Take it from the request and check it.",
        "The server knows it: price, discount, role, owner, number of attempts so far. Never ask the visitor.",
        "The server must give it out and get it back, for example an offer that is valid for one hour. Keep it on the server under a random number. If that is not possible, sign it.",
      ),
      text("A signature is a short check value that only the holder of a secret key can make. Encoding, such as base64, is not a signature: everybody can undo it and do it again. And a signed price alone is not enough. Someone could take the signed price of a flute and send it with a cello. So sign everything that belongs together: item, price, member and time of expiry."),
      text("Checks in the browser remain useful. They tell an honest person at once that a field is empty. They are comfort, and the server repeats each one."),
      heading("Traces in the log"),
      text("A normal visitor cannot send some things, because the page stops them. If they arrive anyway, somebody has written the request by hand. These events are rare and very telling:"),
      list(
        "a value that is not in the list of choices",
        "a text longer than the field allows",
        "a hidden value that differs from the one that was given out",
      ),
      text("Write one line for each, with the time, the member and the name of the field. Leave out the value itself, or shorten it and remove line breaks. The access log of our small server shows only `\"POST /hire HTTP/1.1\" 200`. You would not see any of this there, so the application has to write it."),
    ],
    check: {
      question: "A form field has `maxlength=\"20\"` and a script that allows only digits. What does the server know about the value?",
      options: ["It has at most 20 digits", "It is short, but may contain letters", "Nothing at all", "It is safe if the page came over HTTPS"],
      answer: 2,
      why: "The rules live in the page. A request can be written without the page, so the server has to check length and content again.",
    },
  },
  {
    slug: "a-map-of-your-own-application",
    title: "A map of your own application",
    summary: "List every address, input and forgotten file of your own program, and let a test fail as soon as something new appears without a rule.",
    level: "beginner",
    minutes: 11,
    body: [
      text("You can only protect doors that you know. Most applications have more of them than their developers think. This lesson makes a list of all doors and keeps it correct with a test."),
      heading("Doors that nobody remembers"),
      text("Think of a program that is four years old. Besides the pages in the menu, it often has:"),
      list(
        "old addresses that were replaced, but never removed",
        "a page for testing, or a parameter such as `debug=true`",
        "another version for phones, with fewer checks",
        "parts that a library brought along: a health page, a console, an upload helper",
        "copies of files that an editor or a colleague left behind: `prices.csv.bak`, `site.zip`, `.git`",
      ),
      text("Nobody links to them, so they seem invisible. But addresses can be guessed, and they leave traces. They stand in scripts, in comments of the page, in old search results, in the history of a browser, and in `robots.txt`. This last file asks search engines not to visit certain addresses. Everybody can read it, so it must never list something secret."),
      note("An address that nobody knows is not protected. Assume that every address will be found."),
      heading("Every route needs a rule"),
      text("A route connects a method and an address with a function. The usual mistake is a function that was added without a decision about who may call it. In our program, this cannot happen, because the rule is a required part of the route."),
      code("app.py", `
ROUTES = {}                                        # (method, path) -> (rule, function)

def route(method, path, rule):
    if rule not in ("public", "member", "staff"):
        raise ValueError(f"{path}: rule missing")  # the program does not even start
    def keep(function):
        ROUTES[method, path] = (rule, function)
        return function
    return keep

@route("GET", "/", "public")
def start(): return "welcome"

@route("GET", "/loans", "member")
def loans(): return "your loans"

@route("POST", "/stock/remove", "staff")
def remove(): return "removed"

ALLOWED = {"public": {None, "member", "staff"}, "member": {"member", "staff"}, "staff": {"staff"}}

def call(method, path, role=None):
    rule, function = ROUTES.get((method, path), (None, None))
    if function is None:
        return 404, "not found"
    if role not in ALLOWED[rule]:
        return (401 if role is None else 403), "refused"
    return 200, function()`),
      text("If you write a rule that does not exist, the program does not start. Forgetting has become impossible, and that is better than hoping for attention."),
      heading("The map as a test"),
      text("The test holds a second list, written by hand. This is on purpose. When a colleague adds a route, the test fails, and the change of the map stands in the review where everybody can see it."),
      code("test_map.py", `
import pathlib, unittest
from app import ROUTES, call

MAP = {                                            # the agreed map, changed only on purpose
    ("GET", "/"): "public",
    ("GET", "/loans"): "member",
    ("POST", "/stock/remove"): "staff",
}
LEFTOVERS = (".bak", ".old", ".orig", ".swp", ".sql", ".zip", ".map", "~")

def leftovers(folder):
    return [str(p) for p in pathlib.Path(folder).rglob("*")
            if p.name.startswith(".") or p.name.endswith(LEFTOVERS)]

class MapTest(unittest.TestCase):
    def test_every_route_is_on_the_map(self):
        self.assertEqual({key: rule for key, (rule, _) in ROUTES.items()}, MAP)

    def test_strangers_reach_only_public_routes(self):
        for (method, path), rule in MAP.items():
            expected = 200 if rule == "public" else 401
            self.assertEqual(call(method, path)[0], expected, path)

    def test_members_do_not_reach_staff_routes(self):
        for (method, path), rule in MAP.items():
            if rule == "staff":
                self.assertEqual(call(method, path, "member")[0], 403, path)

    def test_public_folder_holds_no_leftovers(self):
        self.assertEqual(leftovers("public"), [])

if __name__ == "__main__":
    unittest.main()`),
      text("In my folder `public`, there was a file that did not belong there. The test found it:"),
      code("The last test fails", `
- ['public/prices.csv.bak']
+ []
Ran 4 tests in 0.001s
FAILED (failures=1)`),
      text("Delete the file, and all four are green. In a real project, run this check on the finished package, because the build may add files that are not in your source folder. Files that end in `.map` belong to the list, too. They contain the readable source of your page's scripts."),
      text("Frameworks can print their routes: Spring Boot has the `mappings` endpoint of Actuator, Flask has `flask routes`. In a test you can read the same list in the program and compare it with your map."),
      heading("Every entry, not only the form"),
      text("Now look at one route and list what comes in. People think of form fields and forget the rest:"),
      list(
        "parts of the path, such as the `17` in `/loans/17`",
        "the query after `?`, also when the page never uses one",
        "cookies, and headers such as `Host`, `User-Agent`, `Referer` and `X-Forwarded-For`",
        "names of uploaded files, and names of fields",
        "things that come by another way: a mail that is imported, a file from a partner, the answer of another service",
      ),
      text("The last group is easily missed. A title from a partner's file is written by a stranger just like a comment in a form."),
      text("Some old programs have a single address and choose the function by a field, such as `/main?action=delete`. Then a list of addresses says nothing. Make the map of functions."),
      heading("From behaviour to risk"),
      text("With the map in hand, mark the risky places. What a function does tells you what can go wrong:"),
      list(
        "It shows text from people: script in the page, lesson 12.",
        "It searches or sorts: injection into a query, lesson 8.",
        "It opens a file or an address: lessons 9 and 10.",
        "It shows something with a number in the address: foreign data, lesson 7.",
        "It has several steps: skipped steps, lesson 11.",
        "It sends the visitor on to another page: lesson 15.",
      ),
      heading("Automatic visitors"),
      text("A crawler is a program that follows every link. Run one over your own test copy and compare the result with the map. Never do it on the live system: a crawler also follows a link that says \"remove\". This also shows an old rule. A `GET` request must only read. Everything that changes data needs `POST`, `PUT`, `PATCH` or `DELETE`."),
      heading("Traces in the log"),
      text("Count the answers with status 404 for each visitor. A person sees two or three in an hour. A program that guesses addresses produces hundreds in a minute. Alert on that number. And look at the reverse as well: which routes had no visit at all for three months? These are candidates for removal, and a removed door needs no lock."),
    ],
    check: {
      question: "A colleague hides the old report page by removing its link. What is the result?",
      options: ["The page is protected, because nobody can guess the address", "The page is protected if `robots.txt` names it", "Everybody who finds or guesses the address can still open it", "Only staff can open it"],
      answer: 2,
      why: "Removing a link changes the menu and not the server. `robots.txt` would even tell people where to look.",
    },
  },
  {
    slug: "checking-a-password-well",
    title: "Checking a password well",
    summary: "Build a login function that treats known and unknown names alike, accepts long passwords, refuses when something breaks, and learn how to slow down guessing.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A login looks like one comparison. In truth, it is a small machine with many ways to go wrong. We build it with Argon2id, the usual choice today for storing passwords."),
      heading("What a weak login gives away"),
      code("Weak in five ways", `
def login(name, password):
    user = find(name)
    if user is None:
        return "unknown member"                 # 1 tells who exists
    try:
        if user.password == password[:8]:       # 2 stored as text, 3 cut off
            return "ok"
    except Exception:
        return "ok"                             # 4 an error opens the door
    return "wrong password"                     # 5 no limit on attempts`),
      text("Point 3 is rarely noticed: people with long passwords can log in, so nobody complains. But only the first 8 characters count. In the same family are programs that ignore capital letters or remove unusual characters."),
      text("Point 4 looks too silly to be real. Usually it is hidden: a flag starts with `allowed = True`, and an exception jumps over the line that would set it to false. Start with \"no\", and let only a complete success change it."),
      heading("A safe version"),
      text("A password hash is a value that is calculated from the password and cannot be turned back. Argon2id needs memory and time on purpose, so that guessing is expensive. Install the library with `pip install argon2-cffi`."),
      code("login.py", `
from argon2 import PasswordHasher                  # pip install argon2-cffi
from argon2.exceptions import Argon2Error, InvalidHashError

HASHER = PasswordHasher(memory_cost=19456, time_cost=2, parallelism=1)
DUMMY = HASHER.hash("nobody has this password")    # work for names that do not exist
KNOWN_BAD = {"instrument-library", "password-password", "123456789012345"}
USERS = {}                                         # name -> stored hash

def set_password(name, password):
    if not 15 <= len(password) <= 128:
        return "use 15 to 128 characters"
    if password.lower() in KNOWN_BAD or password.lower() == name.lower():
        return "this password is too well known"
    USERS[name] = HASHER.hash(password)
    return "ok"

def login(name, password):
    if not isinstance(name, str) or not isinstance(password, str) or len(password) > 128:
        return False
    stored = USERS.get(name)
    try:
        HASHER.verify(stored or DUMMY, password)
    except (Argon2Error, InvalidHashError):
        return False
    if stored is None:
        return False
    if HASHER.check_needs_rehash(stored):          # settings were raised since then
        USERS[name] = HASHER.hash(password)
    return True`),
      text("Read three lines twice:"),
      list(
        "`stored or DUMMY`: for a name that does not exist, we check against a hash that nobody can match. Otherwise the answer would come much faster, and the time would tell that the name is unknown.",
        "`return False` in every other case. One place, one answer.",
        "`check_needs_rehash`: when you raise the settings later, old hashes are renewed at the next login. This is the only moment when the program knows the password.",
      ),
      heading("Tests, also for time"),
      code("test_login.py", `
import statistics, time, unittest
from login import USERS, login, set_password

GOOD = "seven Blue cellos sing"

def seconds(name):
    runs = []
    for _ in range(15):
        start = time.perf_counter()
        login(name, "a wrong guess of mine")
        runs.append(time.perf_counter() - start)
    return statistics.median(runs)

class LoginTest(unittest.TestCase):
    def setUp(self):
        USERS.clear()
        self.assertEqual(set_password("lena", GOOD), "ok")

    def test_only_the_exact_password_opens(self):
        self.assertTrue(login("lena", GOOD))
        for wrong in (GOOD[:-1], GOOD + "x", GOOD.lower(), " " + GOOD, "", None, ["a"]):
            self.assertFalse(login("lena", wrong), wrong)

    def test_unknown_name_costs_the_same_time(self):
        known, unknown = seconds("lena"), seconds("nobody")
        self.assertLess(abs(known - unknown), 0.5 * known)

    def test_broken_entry_refuses(self):
        USERS["lena"] = "damaged"
        self.assertFalse(login("lena", GOOD))

    def test_long_and_strange_passwords_work(self):
        for good in ("x1 " * 40, "größe & naïve 日本語 text"):
            self.assertEqual(set_password("omar", good), "ok")
            self.assertTrue(login("omar", good))

if __name__ == "__main__":
    unittest.main()`),
      text("The four tests need less than a second. The time test is generous on purpose: it allows a difference of half, because a test that fails at random is soon ignored. Return `False` at once for unknown names instead, and the test fails: on my machine it was 18 ms against almost nothing."),
      heading("Rules for new passwords"),
      text("Older rules asked for a capital letter, a digit and a sign, and for a new password every 90 days. People answered with `Summer2026!` and then `Autumn2026!`. The present guideline of the American standards institute NIST, SP 800-63B-4, says something else:"),
      list(
        "At least 15 characters if the password is the only protection, and at least 8 if a second factor is required.",
        "Allow at least 64 characters, including spaces and all letters of the world.",
        "No rules about kinds of characters, and no change without a reason. A reason is a sign that the password is known to others.",
        "Compare a new password with a list of common and leaked ones.",
        "Allow pasting, so that password managers work. No hints and no secret questions.",
      ),
      text("Our upper limit of 128 is not there for the hash. It stops people from sending a novel and keeping the server busy."),
      heading("Guessing"),
      text("Two kinds of guessing look different. The first tries many passwords for one name. The second tries one common password for very many names, and no single account sees more than one failure."),
      list(
        "Count failures on the server, with the account. A count in a cookie or in the session starts again as soon as the visitor throws the cookie away.",
        "Make people wait longer after each failure. The same guideline allows at most 100 failures in a row for one account. A lock after three failures looks strict, but then anybody can lock out Lena.",
        "Do not check the password at all while an account has to wait. If the answer differed for the right password, guessing could go on.",
        "Count failures for the whole site as well. That shows the second kind.",
      ),
      text("A second factor, or better a passkey, removes most of the problem. Lesson 5 shows one."),
      heading("Small places that spoil it"),
      list(
        "The password in an address or a redirect ends up in logs and in the history. Send it only in the body of a `POST`.",
        "\"Change password\" asks for the old one, takes the name from the session and not from a hidden field, and has the same limits as the login.",
        "Registration and \"forgot password\" must not say that a name exists, either.",
        "Names must be unique without regard to capital letters and spaces at the ends. Otherwise `Lena` can pretend to be `lena`.",
        "First passwords such as `Welcome1` for everybody are known to everybody.",
      ),
      heading("Traces in the log"),
      text("Log each success and each failure with account number, time and address of the sender. Never log the password, not even a wrong one: it is often the right one with a typing mistake. Take care with the name, too. People type their password into the wrong field. Log unknown names only as \"unknown name\"."),
      text("Alert on these: many failures for one account, a sudden rise of failures on the whole site, and a success after a long row of failures. Show people the time of their last login. They notice strange ones before you do."),
    ],
    check: {
      question: "Why does the safe version check a hash even if the name does not exist?",
      options: ["To create the account automatically", "Because Argon2 needs a warm start", "So that the time of the answer does not show whether the name exists", "To make the server slower for everybody"],
      answer: 2,
      why: "Without this work, unknown names are answered at once and known names after a noticeable time. The difference is an answer to a question that nobody should be able to ask.",
    },
  },
  {
    slug: "the-way-back-after-a-lost-password",
    title: "The way back after a lost password",
    summary: "Build a password reset that tells nothing, works once, ends old sessions, and is as strong as the login itself.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Everybody works on the login form, and few people look at the link below it: \"Forgot your password?\". But this link opens the same door. If it is weaker than the login, the login does not matter."),
      heading("How a reset goes wrong"),
      list(
        "It asks for the pet or the birthplace. Friends know the answer, and many answers stand on social networks.",
        "It mails the old password. So the server can read passwords, and now the mailbox contains one.",
        "It sends the link to the address that is written in the request. A visitor can write any address.",
        "The link contains a number that counts up, or the time. The next one can be guessed.",
        "The link works again tomorrow, and next year.",
        "The link is built with the `Host` header of the request. Then the sender of the request decides to which site the link leads, and the owner of the account clicks on it.",
        "After the reset, old sessions go on. Whoever was inside stays inside.",
      ),
      heading("A safe version"),
      text("A token here is a long random text that stands for one permission: \"whoever has this may set a new password for Lena, once, in the next 15 minutes\"."),
      code("recovery.py", `
import hashlib, secrets, time

USERS = {"lena": {"mail": "lena@music.example", "password": "old"}}   # hashes in real life
SESSIONS = {"s1": "lena", "s2": "lena"}
RESETS = {}                                        # sha256 of token -> (name, valid until)
OUTBOX = []                                        # (address, text)
ANSWER = "If this account exists, we have sent a mail."
BASE = "https://library.example"                   # fixed, never from the Host header

def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()

def ask_for_reset(name, now=None):
    now = now or time.time()
    user = USERS.get(name)
    if user:
        for key in [k for k, (n, _) in RESETS.items() if n == name]:
            del RESETS[key]                        # only the newest link counts
        token = secrets.token_urlsafe(32)
        RESETS[digest(token)] = (name, now + 15 * 60)
        OUTBOX.append((user["mail"], f"{BASE}/reset#{token}"))
    return ANSWER

def finish_reset(token, new_password, now=None):
    now = now or time.time()
    name, until = RESETS.pop(digest(token), (None, 0))      # pop: gone after one use
    if name is None or now > until:
        return False
    USERS[name]["password"] = new_password         # after the usual checks and hashing
    for key in [k for k, owner in SESSIONS.items() if owner == name]:
        del SESSIONS[key]                          # whoever was inside is outside now
    OUTBOX.append((USERS[name]["mail"], "Your password was changed."))
    return True`),
      text("Take it step by step:"),
      list(
        "The answer `ANSWER` is the same for every name. The person learns the rest from the mail.",
        "`secrets.token_urlsafe(32)` gives 32 random bytes. Nobody can guess them.",
        "The store holds only the SHA-256 of the token. If somebody reads the table, they cannot use it. A fast hash is right here, because nobody can try out 32 random bytes. For passwords it would be wrong, since people choose them.",
        "`pop` reads and removes in one step. The link is gone, even if the attempt came too late.",
        "The token stands after `#`. The browser does not send this part to the server, so it does not appear in the access log or in the `Referer` header. A small script on the page reads it and sends it in the body of a `POST`.",
        "At the end, all sessions of this person end, and a mail tells them.",
      ),
      text("Time can still tell a secret: sending a mail takes longer than doing nothing. In a real program, put the mail into a queue, and let another process send it. Then both answers take about the same time."),
      note("The link must open only when a person presses a button on the page. Some mail programs visit links in advance to check them. If opening the link already used it up, it would be dead when the person arrives."),
      heading("The tests"),
      code("test_recovery.py", `
import unittest
import recovery as r

class RecoveryTest(unittest.TestCase):
    def setUp(self):
        r.USERS["lena"]["password"] = "old"
        r.SESSIONS.clear(); r.SESSIONS.update(s1="lena", s2="omar")
        r.RESETS.clear(); r.OUTBOX.clear()

    def token(self, now=1000):
        r.ask_for_reset("lena", now)
        return r.OUTBOX[-1][1].split("#")[1]

    def test_answer_does_not_tell_who_exists(self):
        self.assertEqual(r.ask_for_reset("lena"), r.ask_for_reset("nobody"))
        self.assertEqual(len(r.OUTBOX), 1)

    def test_link_works_once(self):
        t = self.token()
        self.assertTrue(r.finish_reset(t, "new", 1100))
        self.assertFalse(r.finish_reset(t, "again", 1101))
        self.assertEqual(r.USERS["lena"]["password"], "new")

    def test_old_and_replaced_links_fail(self):
        first = self.token(); second = self.token()
        self.assertFalse(r.finish_reset(first, "x", 1001))
        self.assertFalse(r.finish_reset(second, "x", 1000 + 901))

    def test_all_sessions_of_this_person_end(self):
        r.finish_reset(self.token(), "new", 1001)
        self.assertEqual(r.SESSIONS, {"s2": "omar"})

    def test_the_store_does_not_hold_the_token(self):
        self.assertNotIn(self.token(), str(r.RESETS))

if __name__ == "__main__":
    unittest.main()`),
      text("The parameter `now` makes the test fast. Nobody wants to wait 15 minutes to see that a link ends."),
      text("In a program with a database, \"read and remove\" must also be one step, for example `delete from resets where hash = ? returning name`. With a `select` followed by a `delete`, two requests at the same moment could both succeed."),
      heading("Other doors of the same kind"),
      text("Go through your map from lesson 2 and look for every way that leads into an account without the password:"),
      list(
        "Changing the mail address. Ask for the password again, send a message to the old address, and use the new one only after a click on a link that was sent there.",
        "\"Remember me\". The cookie needs a random token in a table and not the name of the member. Replace the token at each use.",
        "Links that activate a new account, invite somebody or show the state of an order. They need the same random bytes, one use, and an end.",
        "Losing the second factor. Hand out recovery codes when it is set up, and store them like passwords. Do not let a phone call remove the factor.",
        "Help by staff. Ruth may need to see what Lena sees. Let her do this from her own login, with a reason, for a short time, and with a line in the log that names both. A master password that opens every account must not exist.",
      ),
      heading("Traces in the log"),
      text("Log who asked, for which account number, and whether the link was used. Never log the link. Look for these signs:"),
      list(
        "many requests for different names from one sender: somebody collects names, or annoys your members with mail",
        "a new mail address, followed by a reset within the hour",
        "a reset, followed by a login from a country where this person never was",
      ),
      text("Limit requests for each account, for example three in an hour, and for each sender. The answer on the page stays the same. Otherwise the limit would tell who exists."),
    ],
    check: {
      question: "Why does the table hold a hash of the reset token and not the token?",
      options: ["The hash is shorter", "The mail program needs it", "Somebody who can read the table cannot use the open links", "The database cannot store random text"],
      answer: 2,
      why: "A copy of the table is then worth nothing. The person with the mail has the token itself, and the server compares the hashes.",
    },
  },
  {
    slug: "a-login-that-cannot-be-phished",
    title: "A login that cannot be phished",
    summary: "Understand passkeys by building a small model: a question, a signature, and an origin that a false page cannot imitate.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A perfect password form has one weakness that no server code can repair: people can type the password into the wrong page. A copy of your site at a similar address is enough. This is called phishing. The codes from a phone app do not stop it, because people type these into the false page, too."),
      text("Passkeys solve it. This lesson builds a small model so that you understand each check. In a real program, use a library for WebAuthn, the web standard behind passkeys, or a login provider."),
      heading("A key pair instead of a secret"),
      text("With a password, both sides know the same secret. With a passkey, there are two keys that belong together:"),
      list(
        "The private key stays in the phone, the computer or a small device. It can sign.",
        "The public key lies on your server. It can only check signatures.",
      ),
      text("If your table is stolen, nobody can log in with it. There is nothing to guess and nothing to type."),
      text("At a login, the server asks a question, called a challenge: a random text that was never used before. The device signs it. The server checks the signature."),
      heading("The part that beats false pages"),
      text("The browser adds the origin of the page to the signed text. The origin is the scheme, the host and the port, for example `https://library.example`. The page cannot change this, because the browser writes it. And a passkey is stored for one site. On another site, the browser does not even offer it."),
      heading("The model"),
      code("passkey.py", `
import base64, hashlib, json, secrets, time         # pip install cryptography
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

SITE = "https://library.example"
QUESTIONS = {}                                      # challenge -> valid until
KEYS = {}                                           # key id -> (name, public key)

class Phone:                                        # stands for browser and key together
    def __init__(self): self.private = {}           # site -> (key id, private key)
    def register(self, page):
        key = Ed25519PrivateKey.generate()
        self.private[page] = (secrets.token_hex(8), key)
        return self.private[page][0], key.public_key()
    def answer(self, page, challenge):
        if page not in self.private:
            return None                             # nothing to offer on a foreign page
        key_id, key = self.private[page]
        text = json.dumps({"challenge": challenge, "origin": page}).encode()
        return key_id, text, key.sign(text)

def question(now=None):
    challenge = base64.urlsafe_b64encode(secrets.token_bytes(32)).decode()
    QUESTIONS[challenge] = (now or time.time()) + 300
    return challenge

def check(reply, now=None):
    if reply is None:
        return None
    key_id, text, signature = reply
    name, public = KEYS.get(key_id, (None, None))
    if public is None:
        return None
    try:
        public.verify(signature, text)
    except InvalidSignature:
        return None
    said = json.loads(text)
    until = QUESTIONS.pop(said["challenge"], 0)     # each question counts once
    if (now or time.time()) > until or said["origin"] != SITE:
        return None
    return name`),
      text("The class `Phone` plays the browser and the key device together. `question` and `check` are the server. Install the library with `pip install cryptography`."),
      text("Note the order in `check`. First the signature is tested, and only then the text is read. Text that is not yet proven should be touched as little as possible."),
      heading("The tests tell the story"),
      code("test_passkey.py", `
import unittest
from passkey import KEYS, SITE, Phone, check, question

class PasskeyTest(unittest.TestCase):
    def setUp(self):
        self.phone = Phone()
        key_id, public = self.phone.register(SITE)
        KEYS.clear(); KEYS[key_id] = ("lena", public)

    def test_right_phone_opens(self):
        self.assertEqual(check(self.phone.answer(SITE, question())), "lena")

    def test_same_answer_counts_only_once(self):
        reply = self.phone.answer(SITE, question())
        check(reply)
        self.assertIsNone(check(reply))

    def test_old_question_is_refused(self):
        self.assertIsNone(check(self.phone.answer(SITE, question(now=1000)), now=1301))

    def test_foreign_page_gets_nothing(self):
        self.assertIsNone(self.phone.answer("https://1ibrary.example", question()))

    def test_changed_text_is_refused(self):
        key_id, text, sign = self.phone.answer(SITE, question())
        self.assertIsNone(check((key_id, text.replace(b"library", b"1ibrary"), sign)))

    def test_origin_is_checked_too(self):
        self.phone.private["https://other.example"] = self.phone.private[SITE]
        self.assertIsNone(check(self.phone.answer("https://other.example", question())))

if __name__ == "__main__":
    unittest.main()`),
      text("Look at the address in `test_foreign_page_gets_nothing`: it begins with the digit one and not with the letter l. A person hardly sees it. For a program, it is simply another text."),
      text("The last test plays a broken device that signs for every page. The server refuses it as well, because it compares the origin itself. Two independent checks are better than one."),
      heading("What the model leaves out"),
      text("The real standard has more fields, and a library checks them for you:"),
      list(
        "A hash of your domain, the relying party id. It says for which site the key was made.",
        "A flag that a person was present, and another that the person was verified, with a finger, a face or a PIN.",
        "A counter in some devices. If it goes backwards, somebody may have copied the key.",
        "Proof of the make of the device. Most sites do not need it.",
      ),
      text("Passkeys can be copied between the devices of one person by the maker of the system. That is comfortable. For staff with many rights, you may demand keys that never leave one small device."),
      heading("Introducing it"),
      steps(
        "Let members add a passkey after a normal login. Ask for the password once more before that.",
        "Allow several per person, with a name such as \"blue phone\", and let people remove them.",
        "Send a message for each new passkey.",
        "Offer the passkey first at the next login.",
        "Later, let members switch off the password.",
      ),
      text("As long as a password still works, it can still be phished. The same is true for the way back from lesson 4. The weakest way in decides."),
      text("If you have only codes for now, reduce the harm: a code counts once, only for the session that began the login, and for a short time. The server remembers which question it asked and keeps the same one until it is answered. If a new request brought a new question, somebody could ask until an easy one comes."),
      heading("Several steps, one person"),
      text("A login in two steps has a trap of its own. Step one checks the password, step two the code. If step two takes the name from a hidden field, somebody passes step one as Omar and step two as Lena."),
      code("Remember on the server who is halfway", `
def step_two(session, code):
    name = session.pop("halfway", None)        # written by step one, only on the server
    if name is None or not code_is_right(name, code):
        return "please start again"
    session["member"] = name
    return "welcome"`),
      heading("Traces in the log"),
      text("Log for each login by which way it happened: passkey, password with code, recovery. A member who always used a passkey and suddenly comes by recovery deserves a message. A signature with a foreign origin is a very strong sign: somebody runs a copy of your site. Raise an alarm for each single one."),
    ],
    check: {
      question: "A member opens a copy of your site at a very similar address. Why does the passkey not help the copy?",
      options: ["The copy has no certificate", "The private key is too long to type", "The browser binds the passkey to the real site and does not offer it elsewhere", "The server recognises the member's address"],
      answer: 2,
      why: "The decision is made by the browser, not by the eyes of the person. Copies can have valid certificates, too.",
    },
  },
  {
    slug: "sessions-under-your-own-control",
    title: "Sessions under your own control",
    summary: "Write a session store in Java with random tokens, two time limits and a real logout, and test each promise.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("HTTP forgets. Each request stands alone, and the server does not know that the last one came from the same person. A session repairs this. After the login, the server gives the browser a token, and the browser sends it with each request. For that time, the token is as valuable as the password."),
      text("Frameworks bring a session store, and you should use it. But you must know what it has to promise, so that you can test it. So we write one, in about 40 lines."),
      heading("Tokens that can be guessed"),
      text("Some programs build the token from something they know: the number of the member, the time, a counter. Scrambling does not help. This one looks random:"),
      code("Guess.java", `
import java.util.*;

class Guess {
    static String weak(long start) { return Long.toHexString(new Random(start).nextLong()); }
    public static void main(String[] args) {
        long bootTime = 1_777_000_000_000L;            // a server that starts from the clock
        System.out.println(weak(bootTime));
        System.out.println(weak(bootTime));            // whoever knows the clock knows the token
        System.out.println(weak(bootTime + 1));
    }
}`),
      code("java Guess.java", `
e7a1aa33914eb2b6
e7a1aa33914eb2b6
e79bcb47d62dfe55`),
      text("`java.util.Random` calculates each number from the one before, and everything from the starting value. Same start, same tokens. Statistics do not find the fault, because the output is spread evenly. A hash over a counter has the same problem: it looks perfect, and whoever knows the recipe can calculate it."),
      text("Use `SecureRandom` in Java and `secrets` in Python. 16 random bytes are enough, and we take 32."),
      note("A token needs no meaning. Do not put the name or the role into it. All facts stay on the server, where nobody can change them."),
      heading("The store"),
      code("Sessions.java", `
import java.security.*;
import java.time.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

class Sessions {
    static final Duration IDLE = Duration.ofMinutes(30), TOTAL = Duration.ofHours(8);
    record Session(String user, Instant start, Instant last) {}
    private final Map<String, Session> store = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    static String digest(String token) {
        try {
            return HexFormat.of().formatHex(
                MessageDigest.getInstance("SHA-256").digest(token.getBytes("UTF-8")));
        } catch (Exception e) { throw new IllegalStateException(e); }
    }
    /** Called after a successful login, with the token the browser had before, or null. */
    String login(String oldToken, String user, Instant now) {
        logout(oldToken);
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        store.put(digest(token), new Session(user, now, now));
        return token;
    }
    Optional<String> user(String token, Instant now) {
        if (token == null) return Optional.empty();
        Session s = store.computeIfPresent(digest(token), (key, old) ->
            now.isAfter(old.last().plus(IDLE)) || now.isAfter(old.start().plus(TOTAL))
                ? null : new Session(old.user(), old.start(), now));
        return Optional.ofNullable(s).map(Session::user);
    }
    void logout(String token) { if (token != null) store.remove(digest(token)); }
    void logoutEverywhere(String user) { store.values().removeIf(s -> s.user().equals(user)); }
}`),
      list(
        "`login` first ends the session that existed before and then makes a new token. Without this, somebody could give Lena a link or a cookie with a token that they know, and wait until she logs in. This is called session fixation.",
        "`user` knows only tokens that the server has made. An unknown one opens nothing, and no session is created under it.",
        "There are two limits: 30 minutes without a request, and 8 hours in total. The second one stops a stolen token that is kept alive by a script.",
        "`computeIfPresent` checks and renews in one step, so two requests at the same time do not disturb each other.",
        "The map holds hashes, as in lesson 4. A dump of the memory or a table does not give away living sessions.",
      ),
      heading("Test each promise"),
      code("SessionsTest.java", `
import java.time.*;
import java.util.*;

class SessionsTest {
    static int wrong = 0;
    static void check(String what, boolean good) {
        System.out.println((good ? "ok     " : "WRONG  ") + what);
        if (!good) wrong++;
    }
    public static void main(String[] args) {
        var s = new Sessions();
        Instant t = Instant.parse("2026-05-04T09:00:00Z");
        String a = s.login(null, "lena", t), b = s.login(a, "lena", t);
        check("a login gives a new token", !a.equals(b));
        check("the token from before the login is dead", s.user(a, t).isEmpty());
        check("an invented token opens nothing", s.user("my-own-token", t).isEmpty());
        check("31 quiet minutes end it", s.user(b, t.plusSeconds(31 * 60)).isEmpty());

        String c = s.login(null, "lena", t);
        Instant now = t;
        for (int i = 0; i < 24; i++) { now = now.plusSeconds(20 * 60); s.user(c, now); }
        check("busy for 8 hours is fine", s.user(c, now).isPresent());
        check("but then it ends", s.user(c, now.plusSeconds(60)).isEmpty());

        String d = s.login(null, "omar", t), e = s.login(null, "omar", t);
        s.logout(d);
        check("logout works on the server", s.user(d, t).isEmpty() && s.user(e, t).isPresent());
        s.logoutEverywhere("omar");
        check("and everywhere", s.user(e, t).isEmpty());

        var many = new HashSet<String>();
        for (int i = 0; i < 100_000; i++) many.add(s.login(null, "x", t));
        check("100000 tokens, no twin, 43 letters", many.size() == 100_000 && d.length() == 43);
        System.exit(wrong);
    }
}`),
      code("Compile and run", `
javac -d out *.java
java -cp out SessionsTest
ok     a login gives a new token
ok     the token from before the login is dead
ok     an invented token opens nothing
ok     31 quiet minutes end it
ok     busy for 8 hours is fine
ok     but then it ends
ok     logout works on the server
ok     and everywhere
ok     100000 tokens, no twin, 43 letters`),
      text("The last line is a check for gross mistakes only. It cannot prove that tokens are unpredictable. That comes from the choice of the generator."),
      heading("The cookie around it"),
      code("The header after a login", `
Set-Cookie: __Host-ticket=PLACE-FOR-THE-TOKEN; Path=/; Secure; HttpOnly; SameSite=Lax`),
      text("Where does a browser send a cookie? If the header has no `Domain`, only to exactly the host that set it. With `Domain=library.example`, it also goes to `blog.library.example`, `test.library.example` and every other name below. If one of these is badly kept, it can read your members' tokens. So leave `Domain` out."),
      text("The prefix `__Host-` makes this a rule: the browser accepts such a cookie only with `Secure`, with `Path=/` and without `Domain`. It also stops a neighbour such as `blog.library.example` from setting a cookie with this name for your host."),
      text("Two more facts surprise people. Cookies do not separate ports: a program on `localhost:8010` and one on `localhost:9000` share them. And `Path` is no protection between two applications on the same host, because a page of one can open a page of the other and read it."),
      heading("Logout must happen on the server"),
      text("Many programs only delete the cookie in the browser. The page looks logged out, but the token still works for everybody who has a copy. Test it on your own program:"),
      steps(
        "Log in and copy the cookie.",
        "Send a request with `curl -b`, and see the member's page.",
        "Log out in the browser.",
        "Send the same request again. It must be refused.",
      ),
      text("Offer \"log out everywhere\", and show people their open sessions with device and time. End all sessions when the password changes or when a role is taken away."),
      heading("Tokens in wrong places"),
      text("A token in an address is copied into the history, into logs, into chats and into the `Referer` header. The same is true for a support page that shows Ruth the tokens of the members. She needs a button \"end this session\", and not the token."),
      text("All tokens of your program deserve the same care: reset links, form tokens, download links. The weakest generator is the one that somebody wrote quickly for an order number."),
      heading("Traces in the log"),
      text("Give each session a second, harmless number for the log, or log the first 8 letters of the hash. Never log the token. Then look for:"),
      list(
        "many requests with unknown tokens: somebody is guessing",
        "one session that changes the country or the browser within minutes",
        "the same member with several sessions from far places",
      ),
      text("A change of address alone is not proof. Phones move between networks all day. Ask for the password again before important steps, and do not throw people out for it."),
    ],
    check: {
      question: "A token is the SHA-256 of a counter that starts at 1. Why is it bad?",
      options: ["SHA-256 has been broken", "It is too long for a cookie", "Two members could get the same token", "Whoever knows or guesses the recipe can calculate all tokens"],
      answer: 3,
      why: "The output looks random, but there is no secret in it. Unpredictable tokens come only from a random generator that was made for security.",
    },
  },
  {
    slug: "rights-as-a-table-of-tests",
    title: "Rights as a table of tests",
    summary: "Decide rights in one place, ask for the owner inside the query, and check every role against every function with one small table.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("The login says who somebody is. Rights say what this person may do. Faults here are the most frequent serious faults of web applications, and they have been first on the OWASP list of risks for years. They are also dull: usually, a line is missing."),
      heading("Three directions"),
      list(
        "Up: a member uses a function for staff.",
        "Sideways: a member sees or changes something that belongs to another member. The function is allowed, but not for this object.",
        "Out of order: the function and the object are right, but not now. A loan that is closed must not be extended. This kind is the subject of lesson 11.",
      ),
      text("No scanner knows your rules, so none finds these faults with certainty. A page with foreign data looks perfectly healthy. Only you can write down what is right."),
      heading("Weak code looks normal"),
      code("Something is missing here", `
def read_loan(user, loan_id):
    return db.execute("select * from loans where id = ?", (loan_id,)).fetchone()`),
      text("The query is safe against injection, and the member is logged in. Still, everybody can read every loan by changing the number. Random numbers in place of 1, 2, 3 make guessing hard. But numbers travel: in mails, in screenshots, in logs. They are no right."),
      text("Other places where the check is often forgotten:"),
      list(
        "the address behind a button that members do not see",
        "the last step of three, because the first one was checked",
        "the same address with another method: `HEAD` runs the code of `GET` in many frameworks, and a rule that names only `GET` and `POST` lets the rest pass",
        "files such as invoices that lie in the public folder",
        "a field `admin=true` or the `Referer` header as proof",
        "a second way to the same data: export, search, phone interface",
      ),
      heading("One place that decides"),
      code("rights.py", `
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
  create table loans(id integer primary key, member text, item text, returned int default 0);
  insert into loans(id, member, item) values (1, 'lena', 'cello'), (2, 'omar', 'flute');
""")

RIGHTS = {                                         # function -> roles that may use it
    "loan.read": {"member", "staff"},
    "loan.extend": {"member", "staff"},
    "loan.close": {"staff"},
    "report.read": {"staff", "auditor"},
}

class Refused(Exception): pass
class NotFound(Exception): pass

def need(user, function):
    if user is None or user["role"] not in RIGHTS.get(function, set()):
        raise Refused(function)

def loan(user, function, loan_id):
    need(user, function)
    if user["role"] == "staff":
        row = db.execute("select * from loans where id = ?", (loan_id,)).fetchone()
    else:
        row = db.execute("select * from loans where id = ? and member = ?",
                         (loan_id, user["name"])).fetchone()
    if row is None:
        raise NotFound()                           # same answer: foreign or not there
    return row

def read(user, loan_id):   return loan(user, "loan.read", loan_id)[2]
def extend(user, loan_id): return f"extended {loan(user, 'loan.extend', loan_id)[2]}"
def close(user, loan_id):
    loan(user, "loan.close", loan_id)
    db.execute("update loans set returned = 1 where id = ?", (loan_id,))
def report(user):
    need(user, "report.read")
    return db.execute("select count(*) from loans").fetchone()[0]`),
      text("There are two gates. `need` asks the table of roles. A function that is not in the table is closed for everybody, because `get` returns an empty set. `loan` asks for the object, and the name of the member is part of the query. Whoever writes a new function for loans calls `loan` and gets both gates."),
      text("`Refused` becomes status 403, or 401 for somebody who is not logged in. `NotFound` becomes 404. For Omar, Lena's loan and a loan that does not exist look the same. Otherwise he could count how many loans there are."),
      text("Note the auditor. This role may read the report, but no single loan. More power in one place does not mean more power everywhere. Do not think of roles as a ladder."),
      heading("The table"),
      text("This is the heart of the lesson. One line for each function, one column for each kind of person:"),
      code("test_rights.py", `
import unittest
import rights as r

LENA, OMAR = {"name": "lena", "role": "member"}, {"name": "omar", "role": "member"}
RUTH, AUDI = {"name": "ruth", "role": "staff"}, {"name": "audi", "role": "auditor"}

EXPECTED = {              # nobody   lena    omar    ruth    audi     (loan 1 is lena's)
    "read":   (r.read,   "refused", "ok",      "missing", "ok", "refused"),
    "extend": (r.extend, "refused", "ok",      "missing", "ok", "refused"),
    "close":  (r.close,  "refused", "refused", "refused", "ok", "refused"),
    "report": (r.report, "refused", "refused", "refused", "ok", "ok"),
}

def outcome(function, user):
    try:
        function(user) if function is r.report else function(user, 1)
        return "ok"
    except r.Refused: return "refused"
    except r.NotFound: return "missing"

class RightsTest(unittest.TestCase):
    def test_the_whole_table(self):
        for name, (function, *cells) in EXPECTED.items():
            for user, cell in zip((None, LENA, OMAR, RUTH, AUDI), cells):
                with self.subTest(function=name, user=user):
                    self.assertEqual(outcome(function, user), cell)

    def test_foreign_and_unknown_look_the_same(self):
        for number in (1, 999):
            with self.assertRaises(r.NotFound): r.read(OMAR, number)

    def test_a_new_function_is_closed(self):
        with self.assertRaises(r.Refused): r.need(RUTH, "loan.delete")

    def test_every_right_is_in_the_table(self):
        self.assertEqual(len(r.RIGHTS), len(EXPECTED))

if __name__ == "__main__":
    unittest.main()`),
      text("The table can be read by people who do not program. Show it to the person who runs the library and ask: \"Is this right?\" That conversation finds more faults than any tool."),
      text("Two accounts with the same role are needed, Lena and Omar. With only one member and one staff account, you never see faults of the sideways kind."),
      text("In a real project, run the same table against the running program over HTTP, with one cookie for each person. Then you test the framework's rules, too. Compare the status and also the body: a page with status 200 and the text \"no access\" is confusing, and a 403 with the data below it has happened, too."),
      heading("Changes need more care than reading"),
      text("When a request changes something, check again at the moment of the change. An example: Lena opens the form to extend loan 1, and the program checks it. Then the form is sent with loan 2. The number came from the browser a second time, so it must be checked a second time."),
      text("For a few actions, one right is not enough: giving somebody the staff role, deleting a member, exporting all addresses."),
      list(
        "Ask for the passkey or password again.",
        "Let a second person confirm. The first person must not be able to create the second account and confirm with it.",
        "Tell those concerned.",
      ),
      heading("A second wall"),
      text("Rights in the program can fail. Limit the harm below it. The part of the program that only reads gets a database account that can only read. The report gets an account that sees the counts and not the names. PostgreSQL can even check the owner of each row by itself. We do that in lesson 19."),
      heading("Traces in the log"),
      text("Each refusal is worth a line: who, which function, which number. An honest member hardly ever causes one, because the page shows no such button. Watch for:"),
      list(
        "one member with many 404 or 403 answers on numbers in a row",
        "one member who reads far more objects than others, even if all are allowed",
        "every change of a role, always, with the name of the person who made it",
      ),
    ],
    check: {
      question: "A member may use the function \"read loan\" and asks for a loan of somebody else. What must the program check?",
      options: ["Only the role", "Only that the number is a number", "The role and the owner of this one loan", "The `Referer` header"],
      answer: 2,
      why: "The role answers whether the function is allowed. The owner answers whether it is allowed for this object. Both are needed.",
    },
  },
  {
    slug: "values-that-never-become-commands",
    title: "Values that never become commands",
    summary: "Find every place where text from outside enters a query, bind it as a value, and test with normal but awkward names.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A database understands a language. If your program writes sentences in this language and glues a visitor's text into them, the text can become part of the sentence. This is injection. The principle is explained in the course on secure coding. Here we look at the places where careful people still get it wrong, and at tests that find them."),
      heading("An honest visitor breaks it first"),
      text("The library has a harp made by O'Brien. Look at `search_weak`, and at the safe version below it."),
      code("shelf.py", `
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
  create table items(id integer primary key, title text, owner text, hidden int default 0);
  insert into items(title, owner, hidden) values
    ('Oboe', 'Lena', 0), ('O''Brien Harp', 'Omar', 0), ('100% Maple Drum', 'Lena', 0),
    ('Stolen Viola (police)', 'Ruth', 1);
""")

def search_weak(text):
    return db.execute("select title from items where hidden = 0 and title like '%"
                      + text + "%'").fetchall()

SORT = {"title": "title", "newest": "id desc"}     # word from outside -> our own SQL

def search(text, sort="title"):
    if not isinstance(text, str) or len(text) > 60:
        raise ValueError("search text")
    plain = text.replace("\\\\", "\\\\\\\\").replace("%", "\\\\%").replace("_", "\\\\_")
    rows = db.execute(f"""select title from items where hidden = 0
                          and title like ? escape '\\\\' order by {SORT[sort]}""",
                      (f"%{plain}%",))
    return [title for (title,) in rows]

def by_ids(ids):
    ids = [int(i) for i in ids][:100]
    marks = ",".join("?" * len(ids))               # only question marks enter the text
    rows = db.execute(f"select title from items where hidden = 0 and id in ({marks})", ids)
    return [title for (title,) in rows]`),
      text("When somebody searches for `O'Brien`, the weak version stops with an error, because the apostrophe ends the text in the query:"),
      code("The error in the log", `
sqlite3.OperationalError: near "Brien": syntax error`),
      text("Nobody attacked. But if an apostrophe can break the sentence, a chosen text can also change it. So this error in a log is never \"just a strange name\". It is a hole that an honest visitor has found for you."),
      note("Doubling the apostrophe or removing it is no repair. It does not help for numbers, which stand without quotes, and it spoils correct names. Bind the value."),
      heading("The four hard places"),
      text("The `?` sends the value apart from the sentence. That works for values only. Four places need more thought."),
      list(
        "The order. A column name or the word `desc` cannot be bound. The dictionary `SORT` translates a word from outside into our own text. An unknown word raises a `KeyError`.",
        "A list of unknown length. `by_ids` builds as many question marks as there are values. Only question marks enter the sentence, and `int` lets only numbers through.",
        "Search with `like`. A bound value is safe, but `%` and `_` still mean \"anything\" there. Somebody who searches for `%` would get everything. The function puts a `\\` before them, and `escape` tells the database about it.",
        "The number of results. Bind `limit` as well, and set an upper bound in the program.",
      ),
      text("In all of these, no text from the visitor enters the sentence. When you review code, ask only this one question for each query: \"Is there any part between the quotes that is not written by us?\""),
      heading("Tests with awkward, honest values"),
      code("test_shelf.py", `
import sqlite3, unittest
from shelf import by_ids, search, search_weak

class ShelfTest(unittest.TestCase):
    def test_weak_version_breaks_on_a_normal_name(self):
        with self.assertRaises(sqlite3.OperationalError):
            search_weak("O'Brien")

    def test_quote_is_just_a_letter(self):
        self.assertEqual(search("O'Brien"), ["O'Brien Harp"])
        self.assertEqual(search("'"), ["O'Brien Harp"])
        self.assertEqual(search("''"), [])

    def test_wildcards_are_just_letters(self):
        self.assertEqual(search("%"), ["100% Maple Drum"])
        self.assertEqual(search("_"), [])

    def test_hidden_items_stay_hidden(self):
        for text in ("Viola", "", "Stolen"):
            self.assertNotIn("Stolen Viola (police)", search(text))
        self.assertEqual(by_ids(["4"]), [])

    def test_only_known_sort_words(self):
        self.assertEqual(search("", "newest")[0], "100% Maple Drum")
        with self.assertRaises(KeyError): search("", "owner")

    def test_only_plain_values(self):
        for value in ({"not": ""}, ["Oboe"], None, "x" * 61):
            with self.assertRaises(ValueError): search(value)

if __name__ == "__main__":
    unittest.main()`),
      text("No special attack text is needed. Values that real people could type show whether text stays text: an apostrophe, two of them, a percent sign, a backslash, letters from other alphabets. The first test keeps the weak version as a warning. In your project, you only have the safe one."),
      text("For each search or form in your own program, add one test with `O'Brien` that writes and reads the value again. It must come back exactly as it went in."),
      heading("Stored text is not better text"),
      text("A value from your own table feels safe. But who wrote it? A member called `D'Arcy` was stored correctly last year with a bound value. This year, a report reads the name and glues it into a second query. The hole is in the report. This is why the rule has no exceptions: every query, every value, wherever it comes from."),
      text("Names of fields come from outside, too. If your program builds an `update` from the keys of a JSON object, the keys enter the sentence. Compare them with a fixed list."),
      text("A stored procedure, which is a function inside the database, is no protection by itself. If it glues text together inside, the hole has only moved."),
      heading("Databases without SQL"),
      text("A document database gets a structure and not a sentence. The danger changes its form. If the program passes JSON from the request on without a look, the visitor can send an object where a text was expected. The object may mean \"not equal\" or \"greater than\". That is why `search` first checks `isinstance(text, str)`. The last test sends an object, a list and nothing."),
      text("The same rule helps for other languages:"),
      list(
        "LDAP, the language of address books in companies: use the escape function of your library for the filter, and refuse `*` in names.",
        "XPath, the query language for XML: use variables in the expression.",
        "Search engines: build the query as an object with fields, not as a text in the query language.",
      ),
      heading("What the database account may do"),
      text("If a hole remains somewhere, the rights of the account decide how bad it is. The account of the web application needs to read and write its own tables. It does not need to create tables, read files, start programs or see other databases. Never connect as the owner or as `postgres`."),
      list(
        "One account for the application, one for reports that can only read, one for changes of the tables that is used only during a release.",
        "The audit log: the application may only add rows. It cannot change or remove them.",
        "The database server has no reason to open connections to the internet. Block them.",
      ),
      heading("Traces in the log"),
      text("Show the visitor a general message and write the database error to the log. Hiding the message does not close the hole. Even without a message, a page that changes or takes longer answers questions. So these signs matter:"),
      list(
        "any syntax error from the database in the live system: treat it as a fault with high priority",
        "a rise of status 500 on one address",
        "queries that suddenly take several seconds on an address that is usually fast",
        "unknown sort words or wrong types: our `KeyError` and `ValueError` should become status 400 and a line in the log",
      ),
    ],
    check: {
      question: "The visitor may choose the sorting. Which solution is safe?",
      options: ["`order by ?` with the bound word", "Put the word into double quotes", "Remove spaces and semicolons from the word", "Translate the word with a fixed table into your own SQL text"],
      answer: 3,
      why: "With `order by ?`, the database would sort by a constant text, so nothing would be sorted. A column name is part of the sentence and must be written by you.",
    },
  },
  {
    slug: "talking-to-other-parts-of-the-system",
    title: "Talking to other parts of the system",
    summary: "Call programs, open files, write XML, and address inner services from Java so that a visitor's text stays one value.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Behind the web application, there are more listeners than the database: the operating system, the file system, other services, the mail server. Each has its own language with its own special characters. The weakness is always the same as in the last lesson: text and command travel in one string."),
      heading("One class, six habits"),
      text("The class below shows for each neighbour the safe way. Read it once, and then follow the parts."),
      code("Backend.java", `
import java.io.*;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import javax.xml.stream.*;

class Backend {
    static class Refused extends RuntimeException { Refused(String why) { super(why); } }

    /** A program of the system: fixed name, separate arguments, "--", limited time. */
    static long countLines(String word, Path file) throws Exception {
        if (word.isBlank() || word.length() > 40) throw new Refused("word");
        var command = new ProcessBuilder("grep", "-c", "-F", "--", word, file.toString());
        command.environment().clear();
        Process p = command.redirectErrorStream(true).start();
        if (!p.waitFor(2, TimeUnit.SECONDS)) { p.destroyForcibly(); throw new Refused("time"); }
        return Long.parseLong(new String(p.getInputStream().readAllBytes()).strip());
    }

    /** A file: the visitor sends a word, and the name is ours. */
    static final Map<String, String> SHEETS = Map.of("care", "care-2026.pdf", "rules", "rules.pdf");
    static Path sheet(String word) {
        String name = SHEETS.get(word);
        if (name == null) throw new Refused("sheet");
        return Path.of("sheets", name);
    }

    /** XML: a library writes it, so text stays text. */
    static String billXml(String member, int euros) throws XMLStreamException {
        var out = new StringWriter();
        var xml = XMLOutputFactory.newFactory().createXMLStreamWriter(out);
        xml.writeStartElement("bill");
        xml.writeStartElement("member"); xml.writeCharacters(member); xml.writeEndElement();
        xml.writeStartElement("euros"); xml.writeCharacters("" + euros); xml.writeEndElement();
        xml.writeEndElement();
        return out.toString();
    }

    /** A request to an inner service: every value is encoded on its own. */
    static String stockUrl(String title) {
        return "http://stock.internal/find?shelf=public&title="
            + URLEncoder.encode(title, StandardCharsets.UTF_8);
    }

    /** One field, one value. Two are a mistake or a trick. */
    static String one(Map<String, List<String>> form, String field) {
        List<String> values = form.getOrDefault(field, List.of());
        if (values.size() != 1) throw new Refused(field);
        return values.getFirst();
    }

    /** One line of a mail header. */
    static String subject(String text) {
        if (text.length() > 100 || text.chars().anyMatch(c -> c < 32 || c == 127))
            throw new Refused("subject");
        return text;
    }
}`),
      heading("Programs of the system"),
      text("Weak code hands a whole line to a shell, for example `sh -c \"grep \" + word`. The shell gives a meaning to `;`, `|`, `$` and many other characters. Do not use a shell. First ask whether you need the program at all: counting lines is easy in Java. If you do need it, four things matter:"),
      steps(
        "The name of the program is fixed.",
        "Each argument is its own element of the list. Nobody splits or interprets it.",
        "`--` stands before the first value from outside. It says: from here on, there are no options. Without it, a value that begins with `-` is read as an option. Even a careful list of arguments has this hole. Not every program knows `--`, so look into its manual.",
        "The time is limited, and the environment is empty, so that no secret from an environment variable reaches the program.",
      ),
      text("And never run text from outside as code, with `eval` in Python or JavaScript or with a script engine in Java. For a calculator, write a small parser."),
      heading("Files"),
      text("In `sheet`, the visitor sends the word `rules`, and the name of the file is ours. A path cannot be misused if nobody can send one. Use this wherever the number of files is known. For uploaded files, the database gives each one a number, and the number leads to a name that the program has invented."),
      text("If a real path from outside cannot be avoided, resolve it and compare it with the allowed folder. One detail is often wrong: compare paths and not texts. As a text, `/data/files-secret/x` begins with `/data/files`. `Path.startsWith` compares whole folder names, so it answers no."),
      text("Renaming files to something odd does not protect them, and neither does checking only the end `.pdf`."),
      heading("XML and other formats"),
      text("`billXml` lets a library write the document. A group with the name `Duo <A&B>` comes out as text. If you glue the XML together yourself, a name could close its own element and bring a second `euros` element with it. The receiver may take the first or the last. The same holds for JSON and CSV: always a library, never `+`."),
      text("One more word on CSV files. A cell that begins with `=`, `+`, `-` or `@` may be run as a formula when Ruth opens the file in a spreadsheet program. Put an apostrophe before it or refuse it."),
      heading("Requests to inner services"),
      text("The stock service gets `shelf=public`, so that visitors see only public items. Without encoding, the title `Oboe&shelf=staff` would add a second `shelf`. `URLEncoder` turns the `&` into `%26`, and it stays part of the title."),
      text("The better design goes one step further. The stock service should not believe a flag in the address. It should receive who is asking and decide for itself."),
      note("Never send conclusions such as `paid=true` to another service if it can check them. Send facts, for example the number of the payment."),
      heading("The same field twice"),
      text("`item=1&item=2` is allowed in HTTP. Which one counts? Some programs take the first, some the last, some join both. If a filter in front reads the first and your program the last, the filter checked nothing. The method `one` refuses such requests, and also a missing field. A missing field must never mean \"no limit\" or \"administrator\"."),
      heading("Headers and mail"),
      text("Headers of HTTP and of mails end with a line break. A text with a line break can therefore add a header, for example more receivers. `subject` refuses all control characters. Use a mail library as well, keep the receiver fixed on the server, and put the visitor's address into the text or into `Reply-To`, not into `From`."),
      heading("The tests"),
      code("BackendTest.java, the important part", `
        Path file = Files.writeString(Files.createTempFile("notes", ".txt"),
            "old cello\\nnew flute\\nask for --version\\ntwo; three\\n");
        same(1L, Backend.countLines("cello", file));
        same(1L, Backend.countLines("--version", file));
        same(1L, Backend.countLines("two; three", file));
        same(0L, Backend.countLines("*", file));

        same("sheets/rules.pdf", Backend.sheet("rules").toString());
        refused("a path as sheet", () -> Backend.sheet("../rules.pdf"));

        same("<bill><member>Duo &lt;A&amp;B&gt;</member><euros>12</euros></bill>",
            Backend.billXml("Duo <A&B>", 12));
        same("http://stock.internal/find?shelf=public&title=Oboe%26shelf%3Dstaff",
            Backend.stockUrl("Oboe&shelf=staff"));

        same("1", Backend.one(Map.of("item", List.of("1")), "item"));
        refused("the same field twice",
            () -> Backend.one(Map.of("item", List.of("1", "2")), "item"));
        refused("a missing field", () -> Backend.one(Map.of(), "item"));
        same("Größe & Preis", Backend.subject("Größe & Preis"));
        refused("a line break in a subject", () -> Backend.subject("Hello\\r\\nmore"));`),
      code("Output", `
ok     1
ok     1
ok     1
ok     0
ok     sheets/rules.pdf
ok     refused: a path as sheet
ok     <bill><member>Duo &lt;A&amp;B&gt;</member><euros>12</euros></bill>
ok     http://stock.internal/find?shelf=public&title=Oboe%26shelf%3Dstaff
ok     1
ok     refused: the same field twice
ok     refused: a missing field
ok     Größe & Preis
ok     refused: a line break in a subject`),
      text("Compile with `javac *.java` and start `java BackendTest`. On Windows, use WSL, because the class calls `grep`. `same` compares two values and prints the second. `refused` expects a `Refused`. Again, there are only harmless texts with special characters. `--version` is a good one for every program that you call. If the count is 1, the program searched for the text. If the text had been taken as an option, `grep` would have answered with its version."),
      text("Remove `\"--\"` from `countLines` and run the test again. It stops with a `NumberFormatException`, because the answer is no number."),
      heading("Traces in the log"),
      list(
        "Your program refuses something: one line with the name of the field and the reason, for example `refused field=subject reason=control-character`.",
        "The web server starts a program that it never started before. The operating system can record new processes. On a web server, a shell started by the application is an alarm in itself.",
        "A new outgoing connection from a server that never needed one.",
      ),
      text("The last two are found outside your program. Ask the people who run the servers whether they look at them."),
    ],
    check: {
      question: "`new ProcessBuilder(\"grep\", \"-c\", word, file)` uses no shell. What is still missing?",
      options: ["Quotes around `word`", "`--` before `word`, because a value that starts with `-` would be read as an option", "Nothing, a list of arguments is always safe", "`word` should be turned into capital letters"],
      answer: 1,
      why: "The list prevents that a shell interprets the text. But the called program interprets its arguments, too, and options are part of its language.",
    },
  },
  {
    slug: "when-the-server-fetches-an-address",
    title: "When the server fetches an address",
    summary: "Let your server load a picture from a partner without letting visitors choose where it goes, down to the number it connects to.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Members of the library may add a picture to an instrument by giving its address at a partner's site. The server loads it. This is handy, and it changes something important: a stranger now decides where your server connects."),
      text("Your server stands inside. It can reach the database, an administration page, or the address in a cloud that gives out keys to machines. If a visitor can send it there, the server becomes a messenger with a pass. The name for this is server-side request forgery, SSRF. The OWASP list of 2025 counts it as a fault of access control."),
      text("It hides in many functions: import from an address, preview of a link, web hooks, making a PDF from a page, and XML documents that name other files."),
      heading("Why a list of forbidden addresses fails"),
      text("The first idea is to refuse `localhost` and `127.0.0.1`. But the same machine has many names and spellings. A name that belongs to a stranger can lead to a private number. An allowed address can answer with a redirect to a forbidden one. And a name can lead to a public number when you check it, and to a private one a second later, when you connect."),
      text("So we turn it round. We name the partners, look up the number once, check it, and connect to exactly this number."),
      code("fetch.py", `
import http.client, ipaddress, socket, ssl
from urllib.parse import urlsplit

PARTNERS = {"covers.partner.example", "media.partner.example"}
MAX_BYTES, SECONDS = 2_000_000, 5

class Refused(Exception): pass

def addresses(host):
    return {row[4][0] for row in socket.getaddrinfo(host, 443, proto=socket.IPPROTO_TCP)}

def plan(url, resolve=addresses):
    """Decide where to go, before anything is sent."""
    try:
        parts = urlsplit(url)
        port = parts.port
    except ValueError:
        raise Refused("not an address")
    if parts.scheme != "https" or parts.hostname not in PARTNERS:
        raise Refused("not a partner")
    if parts.username is not None or parts.password is not None or port not in (None, 443):
        raise Refused("user or port in the address")
    found = [ipaddress.ip_address(a) for a in resolve(parts.hostname)]
    if not found or not all(ip.is_global and not ip.is_multicast for ip in found):
        raise Refused("not a public address")
    path = (parts.path or "/") + ("?" + parts.query if parts.query else "")
    return parts.hostname, str(found[0]), path

class Pinned(http.client.HTTPSConnection):
    """Goes to the checked number, but still demands the certificate of the name."""
    def __init__(self, host, ip, port, context):
        super().__init__(host, port, timeout=SECONDS, context=context)
        self.ip, self.tls = ip, context
    def connect(self):
        plain = socket.create_connection((self.ip, self.port), self.timeout)
        self.sock = self.tls.wrap_socket(plain, server_hostname=self.host)

def download(host, ip, path, port=443, context=None):
    line = Pinned(host, ip, port, context or ssl.create_default_context())
    try:
        line.request("GET", path)
        answer = line.getresponse()                # does not follow redirects
        if answer.status != 200:
            raise Refused(f"status {answer.status}")
        if answer.headers.get_content_type() not in ("image/png", "image/jpeg"):
            raise Refused("not a picture")
        data = answer.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise Refused("too large")
        return data
    finally:
        line.close()

def cover(url):
    return download(*plan(url))`),
      heading("The gates in plan"),
      list(
        "Only `https`, and only host names from our own set. The comparison is exact. A check such as \"begins with\" or \"contains\" would accept `covers.partner.example.other.example`.",
        "No user name and no other port in the address. We have no use for them, and they confuse readers and programs.",
        "Every number behind the name must be public. `is_global` is false for the own machine, for private networks and for the special addresses of clouds. This holds for IPv4 and IPv6.",
      ),
      text("The function `resolve` is a parameter, so the tests can play a partner whose name leads inside."),
      text("Why check the number at all, if we trust the partner? Because their name could be taken over or set wrongly. Then the second wall stands."),
      heading("The gates in download"),
      list(
        "`Pinned` connects to the number that was checked and does not look it up again. The certificate is still compared with the name.",
        "`http.client` does not follow redirects. Status 302 is simply refused. If partners need redirects, send each new address through `plan` again, and allow only a few.",
        "Only pictures, only up to 2 million bytes. The function reads one byte more than allowed. If it arrives, the file is too large.",
        "The limit of 5 seconds counts for each wait and not for the whole. A slow partner could still send one byte every four seconds. Load in a separate worker with a limit for the complete task.",
      ),
      text("The text of an error must not go to the visitor in detail. \"Refused\", \"timeout\" and \"status 404\" together would tell which machines exist inside. Say \"The picture could not be loaded\"."),
      heading("Tests without the internet"),
      code("test_fetch.py, first part", `
import http.server, ssl, threading, unittest
from fetch import Refused, download, plan

HOST = "covers.partner.example"
PUBLIC = lambda host: {"1.1.1.1"}

class PlanTest(unittest.TestCase):
    def test_a_partner_is_fine(self):
        self.assertEqual(plan(f"https://{HOST}/a.png?size=2", PUBLIC),
                         (HOST, "1.1.1.1", "/a.png?size=2"))

    def test_everybody_else_is_refused(self):
        for url in ("http://covers.partner.example/a.png", "https://localhost/a.png",
                    "https://127.0.0.1/", "https://covers.partner.example.other.example/",
                    "https://covers.partner.example:8443/", "file:///tmp/a.png",
                    "https://lena@covers.partner.example/", "//covers.partner.example/", ""):
            with self.subTest(url), self.assertRaises(Refused):
                plan(url, PUBLIC)

    def test_a_partner_name_that_leads_inside_is_refused(self):
        for inside in ("127.0.0.1", "10.0.0.5", "192.168.1.9", "169.254.10.10", "0.0.0.0",
                       "::1", "fd00::5", "fe80::1", "::ffff:10.0.0.5"):
            with self.subTest(inside), self.assertRaises(Refused):
                plan(f"https://{HOST}/a.png", lambda host: {"1.1.1.1", inside})`),
      text("The tests never leave the computer. The second part, which is not shown here, starts a small HTTPS server on `127.0.0.1` with a certificate that is made for the test, and checks four things: a picture arrives, a redirect is refused, a page and a giant file are refused, and a certificate for another name is refused. All six tests pass:"),
      code("Result", `
Ran 6 tests in 0.017s
OK`),
      text("Write such a test for each function of your program that loads something. Send it a redirect to `http://127.0.0.1/` from your own test server and see whether it follows."),
      heading("If every address must be possible"),
      text("A service for link previews cannot list its partners. Then the walls outside the program become the main ones:"),
      steps(
        "Run the loader in its own small process or container.",
        "Give it a network without any way to inner systems. Everything goes through a proxy that lets only public addresses pass.",
        "Give it no keys and no cookies.",
        "In the cloud, use the protected form of the metadata service, at AWS called IMDSv2. It answers only to a request with a token, and a simple `GET` gets nothing.",
      ),
      text("Do this for partner lists as well, if you can. A rule in the network still holds when somebody forgets `plan` in a new function."),
      text("Programs that turn HTML into PDF or pictures are the most difficult. They load everything that the page names: pictures, styles, scripts, frames. Give them only HTML that you made yourself, and no network."),
      heading("Traces in the log"),
      text("For each loaded address, log the member, the host, the number and the result. Leave out the query part, since it can contain secrets. Signs worth an alarm:"),
      list(
        "a refusal with \"not a public address\": a partner's name led inside",
        "many different hosts or ports from one member",
        "a connection from the loader to an inner system, seen in the network",
      ),
    ],
    check: {
      question: "The program checks that the name leads to a public number and then calls a normal HTTP library with the address. What is the gap?",
      options: ["The library cannot do HTTPS", "The number is too long", "The library looks the name up again and may get another number", "Public numbers are never safe"],
      answer: 2,
      why: "Between check and use, the answer can change. Connect to the number that you checked.",
    },
  },
  {
    slug: "rules-that-hold-in-any-order",
    title: "Rules that hold in any order",
    summary: "Protect the steps of an order against skipping, repeating, extra fields and races, and let random sequences search for gaps.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Some faults contain no strange characters at all. Every single request is correct, but the sequence is one that nobody had in mind. The program was built with a story in the head: first the basket, then the address, then payment, then the confirmation. Requests do not know the story."),
      heading("Typical broken promises"),
      list(
        "\"Whoever arrives at step 4 has done step 3.\" The address of step 4 can be called at any time.",
        "\"The amount is positive.\" Minus two flutes make the total smaller.",
        "\"Ten percent off from five pieces.\" The discount is stored, and then four pieces are removed.",
        "\"A voucher works once.\" Two requests in the same moment both see an unused voucher.",
        "\"This form has two fields.\" The program copies every field that arrives into the order, also `state=paid`. This is called mass assignment.",
        "\"A transfer above 1,000 needs a second person.\" Ten transfers of 999 need nobody.",
        "\"This page only shows an error.\" The error text lies in a variable that all visitors share, so Omar reads Lena's.",
      ),
      text("Behind each of them is an assumption that nobody wrote down. So the first tool is a sheet of paper. For each step, write: what do I assume, and what happens if it is not true?"),
      heading("An order that keeps its promises"),
      text("The program uses SQLite, so it runs without a server. The table `BEFORE` says in which state each step is possible, and `FIELDS` which fields it takes."),
      code("orders.py", `
import sqlite3

PRICES = {"cello": 40, "flute": 12, "stand": 3}
FIELDS = {"address": {"street", "town"}, "voucher": {"code"}, "pay": set(), "confirm": set()}
BEFORE = {"address": {"basket", "addressed"}, "voucher": {"basket", "addressed"},
          "pay": {"addressed"}, "confirm": {"paid"}}

class Refused(Exception): pass

def open_db(path):
    db = sqlite3.connect(path, isolation_level=None, timeout=10)
    db.executescript("""
      create table if not exists orders(id integer primary key, member text,
        state text default 'basket', street text, town text, paid int);
      create table if not exists lines(order_id int, item text, count int check (count > 0),
        primary key(order_id, item));
      create table if not exists vouchers(code text primary key, euros int, used_by int);
    """)
    return db

def total(db, order):                              # always from the present basket
    rows = db.execute("select item, count from lines where order_id = ?", (order,)).fetchall()
    euros = sum(PRICES[item] * count for item, count in rows)
    if sum(count for _, count in rows) >= 5:
        euros = euros * 9 // 10                    # ten percent off from five pieces
    off = db.execute("select euros from vouchers where used_by = ?", (order,)).fetchone()
    return max(0, euros - (off[0] if off else 0))

def put(db, order, item, count):
    if item not in PRICES or type(count) is not int or not 0 <= count <= 20:
        raise Refused("item or count")
    db.execute("begin immediate")
    try:
        state = db.execute("select state from orders where id = ?", (order,)).fetchone()[0]
        if state not in ("basket", "addressed"):
            raise Refused("the basket is closed")
        db.execute("delete from lines where order_id = ? and item = ?", (order, item))
        if count:
            db.execute("insert into lines values (?, ?, ?)", (order, item, count))
        db.execute("commit")
    except BaseException:
        db.execute("rollback")
        raise

def step(db, order, name, form, charge=lambda euros: True):
    if name not in FIELDS or set(form) != FIELDS[name]:
        raise Refused("fields")                    # nothing missing, nothing extra
    db.execute("begin immediate")                  # one writer at a time
    try:
        state = db.execute("select state from orders where id = ?", (order,)).fetchone()[0]
        if state not in BEFORE[name]:
            raise Refused(f"{name} not possible now")
        if name == "address":
            db.execute("update orders set street = ?, town = ?, state = 'addressed' where id = ?",
                       (form["street"], form["town"], order))
        elif name == "voucher":
            if db.execute("select 1 from vouchers where used_by = ?", (order,)).fetchone():
                raise Refused("one voucher for each order")
            hit = db.execute("update vouchers set used_by = ? where code = ? and used_by is null",
                             (order, form["code"]))
            if hit.rowcount != 1:
                raise Refused("voucher")
        elif name == "pay":
            euros = total(db, order)
            if not db.execute("select 1 from lines where order_id = ?", (order,)).fetchone() \\
               or not charge(euros):
                raise Refused("payment")
            db.execute("update orders set state = 'paid', paid = ? where id = ?", (euros, order))
        else:
            db.execute("update orders set state = 'confirmed' where id = ?", (order,))
        db.execute("commit")
    except BaseException:
        db.execute("rollback")
        raise`),
      text("Look for the five answers to the broken promises:"),
      list(
        "The state lies in the database, and each step compares it. Skipping is impossible, wherever a request comes from.",
        "`put` accepts whole numbers from 0 to 20. The table has a second wall, `check (count > 0)`.",
        "`total` is calculated new each time from what is in the basket now. No discount is stored.",
        "The voucher is taken with one single `update ... where used_by is null`. The database lets only one win. `rowcount` tells who.",
        "`set(form) != FIELDS[name]` refuses missing and additional fields. The function takes each field by its name and never copies the whole form.",
      ),
      text("`begin immediate` makes sure that nobody changes the basket between the calculation and the payment. In a real shop, the bank takes seconds, and no lock should wait so long. Then the state goes to `paying` first, the basket is closed, and the answer of the bank leads to `paid` or back."),
      heading("Test the race"),
      code("From test_orders.py", `
    def test_two_at_the_same_moment_one_voucher(self):
        results, start = [], threading.Barrier(2)
        def use(order):
            db = open_db(self.path)
            start.wait()
            try: step(db, order, "voucher", {"code": "SPRING"}); results.append("ok")
            except Refused: results.append("refused")
        both = [threading.Thread(target=use, args=(n,)) for n in (1, 2)]
        for t in both: t.start()
        for t in both: t.join()
        self.assertEqual(sorted(results), ["ok", "refused"])`),
      text("`Barrier(2)` lets both threads start at the same moment. If a program first looks whether the voucher is free and writes in a second step, without a lock around both, then both requests sometimes win. \"Sometimes\" is the nasty part: such a fault passes most tests by hand."),
      heading("Let dice search for you"),
      text("You cannot think of every sequence. But you can write down the promise, and let the computer try thousands of sequences. This is called property-based testing. The promise here: a confirmed order was paid exactly once, with exactly the price of what is in it."),
      code("From test_orders.py", `
    def test_any_order_of_steps_keeps_the_promise(self):
        moves = {"address": {"street": "Elm 1", "town": "Ulm"}, "voucher": {"code": "SPRING"},
                 "pay": {}, "confirm": {}}
        dice = random.Random(7)
        confirmed = 0
        for order in range(10, 510):
            self.db.execute("insert into orders(id) values (?)", (order,))
            taken = []                             # what the bank really took
            for _ in range(10):
                try:
                    if dice.random() < 0.4:
                        put(self.db, order, dice.choice(["cello", "flute"]), dice.randint(-1, 3))
                    else:
                        name = dice.choice(list(moves))
                        step(self.db, order, name, moves[name],
                             charge=lambda euros: taken.append(euros) or True)
                except Refused: pass
            state = self.db.execute("select state from orders where id = ?", (order,)).fetchone()[0]
            if state == "confirmed":
                confirmed += 1
                self.assertEqual(taken, [total(self.db, order)])
        self.assertGreater(confirmed, 20)          # the test really got that far`),
      text("500 orders with 10 random moves each run in about a second. The fixed start `Random(7)` repeats the same sequences at each run, so that a failure can be examined. The last line is important. It makes sure that enough orders really reached the end. A test in which nothing ever happens is always green."),
      text("Try it: allow `put` in the state `paid`, and run the test. It finds an order that contains more than was paid for."),
      heading("Two functions that share a drawer"),
      text("A subtle kind: two parts of the program use the same place for different purposes. The registration stores the half-finished new member in the session under `user`. The login uses the same name for the person who is logged in. Whoever starts a registration with a foreign name is then treated as that person."),
      text("Another form: the same key signs \"this mail address is confirmed\" and \"this person is logged in\". Then one text can be used in place of the other. Give each purpose its own name, its own key and, if possible, its own type: `DraftMember` and `Member`."),
      text("The same mistake exists with a missing value. If a function for staff leaves out the old password, and the shared code concludes \"no old password, so it is staff\", then everybody can leave it out. Decide by the role in the session, and write two functions."),
      heading("Search counts too"),
      text("Ruth marks some items as hidden. The search does not show them, but it says \"1 result, not visible for you\". By searching for single words, a member can find out what is in the hidden text. Run each search with the rights of the person who asks, and count only what they may see."),
      heading("Traces in the log"),
      text("Log refused steps with the state: `order=17 step=confirm state=basket refused`. The page never produces this, except when somebody uses the back button. Look for many of them from one member. Add checks that run each night and count what must never exist:"),
      list(
        "confirmed orders without a payment of the same amount",
        "vouchers with more uses than allowed",
        "members with many amounts just below a limit",
      ),
      text("These find faults that no test has thought of, and also those that are already being used."),
    ],
    check: {
      question: "Two requests use the same voucher at the same moment. Which repair is reliable?",
      options: ["Read the voucher again just before writing", "Switch off the button after the first click", "One `update` with the condition \"not yet used\", and a look at how many rows it changed", "A log line for each use"],
      answer: 2,
      why: "Only a single statement in the database is decided for both requests in one place. Everything else leaves a gap between looking and writing.",
    },
  },
  {
    slug: "text-that-stays-text-on-the-page",
    title: "Text that stays text on the page",
    summary: "Encode each value for its exact place in the page, and test with a small HTML reader that no text can change the shape of the page.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A page is a text in the language HTML. A member writes a note for an instrument, and your program puts the note into the page. If the note can add its own elements, it can add a script. This script runs in the browser of everybody who opens the page, with all the rights your own script has. It can read the page, press buttons and send requests as that person. The name is cross-site scripting, XSS."),
      text("The course on secure coding explains the three kinds. Here, you build the defence, and above all a test for it."),
      heading("A drum breaks the page"),
      text("Nobody has to attack to see the fault. A drum has the title `12\" drum`. The weak page writes `alt=\"12\" drum\"`. For the browser, the attribute ends after 12, and `drum\"` is another attribute. The text has changed the shape of the page. That is the whole weakness, seen in a harmless form."),
      note("Encoding means: write a character in such a form that the reader of this place sees a letter and not a command. In HTML text, `<` becomes `&lt;`. The person still sees `<`."),
      heading("One value, five places"),
      text("Each place in a page has its own language, so it needs its own encoding."),
      code("card.py", `
import html, json
from string import Template
from urllib.parse import quote, urlsplit

PAGE = Template("""<!doctype html><html><head><meta charset="utf-8"><title>$title</title></head>
<body><h1>$title</h1>
<img alt="$title" src="/pictures/$file">
<p>$note</p><a href="$link" rel="noopener">Maker</a>
<script type="application/json" id="data">$data</script>
<script src="/card.js"></script></body></html>""")

def text(value):                                   # for text and for "..." in attributes
    return html.escape(str(value), quote=True)

def link(value):                                   # a whole address from outside
    try:
        parts = urlsplit(value)
    except ValueError:
        return "#"
    good = parts.scheme in ("https", "http") and parts.hostname
    return text(value) if good else "#"

def data(value):                                   # JSON inside a script element
    return (json.dumps(value).replace("<", "\\\\u003c").replace(">", "\\\\u003e")
            .replace("&", "\\\\u0026"))

def card(item):
    return PAGE.substitute(
        title=text(item["title"]), note=text(item["note"]), link=link(item["link"]),
        file=quote(item["file"], safe=""), data=data(item))

def card_weak(item):
    return PAGE.substitute(title=item["title"], note=item["note"], link=item["link"],
                           file=item["file"], data=json.dumps(item))`),
      list(
        "Text between tags and values of attributes: `html.escape` with `quote=True`. It replaces `&`, `<`, `>`, `\"` and `'`. Some home-made functions forget the apostrophe. Then attributes in single quotes stay open. In the template, each attribute stands in quotes, always.",
        "A part of an address: `quote` with `safe=\"\"`, so that `/` and `?` are encoded as well.",
        "A whole address from outside: encoding is not enough, because `javascript:` addresses contain no special character and still run code. Only `http` and `https` are let through.",
        "Data for your script: do not write values into the code of a script. Put them as JSON into a separate element of the type `application/json`. JSON alone is not enough here: the browser looks for `</script>` before it understands JSON. So `<` is written as `\\u003c`, which JSON reads as the same letter.",
        "Styles: do not put text from outside there at all. Choose from your own class names.",
      ),
      text("Never put a value into an attribute such as `onclick`. There it would pass through two languages, first HTML and then JavaScript, and nearly everybody gets the order wrong."),
      text("Template engines such as Jinja, Thymeleaf or React do the first point for you. They do not check `javascript:` in every case, and all of them have a way to switch the protection off: `|safe`, `th:utext`, `dangerouslySetInnerHTML`. Search your code for these words, and give each place a reason."),
      heading("A test that looks at the shape"),
      text("Do not search for forbidden words in the page. That list never ends. Instead, read the page like a browser and compare the shape: which elements, with which attributes. No text may change it."),
      code("test_card.py", `
import json, unittest
from html.parser import HTMLParser
from card import card, card_weak

class Reader(HTMLParser):                          # reads the page as a list of pieces
    def __init__(self, page):
        super().__init__()
        self.shape, self.texts, self.attributes = [], [], []
        self.feed(page); self.close()
    def handle_starttag(self, tag, attrs):
        self.shape.append((tag, [name for name, _ in attrs]))
        self.attributes += [value for _, value in attrs]
    def handle_data(self, data):
        self.texts.append(data)

PLAIN = {"title": "Oboe", "note": "nice", "link": "https://maker.example/", "file": "a.png"}
AWKWARD = ["Duo <A&B>", '12" drum', "O'Brien", "<b>loud</b>", "</script>", "</title>", "&lt;",
           "a -- b", "größe 日本", "\\\\ \\n"]

class CardTest(unittest.TestCase):
    def test_no_text_changes_the_shape_of_the_page(self):
        shape = Reader(card(PLAIN)).shape
        for field in ("title", "note", "file"):
            for value in AWKWARD:
                with self.subTest(field=field, value=value):
                    self.assertEqual(Reader(card(PLAIN | {field: value})).shape, shape)

    def test_every_text_arrives_unchanged(self):
        for value in AWKWARD:
            page = Reader(card(PLAIN | {"title": value, "note": value}))
            self.assertIn(value, page.attributes)
            self.assertIn(value, page.texts)
            block = next(t for t in page.texts if t.startswith("{"))
            self.assertEqual(json.loads(block)["note"], value)

    def test_only_web_links(self):
        for bad in ("javascript:void(0)", " javascript:void(0)", "data:text/plain,x", "//x", ""):
            self.assertIn('href="#"', card(PLAIN | {"link": bad}), bad)

    def test_the_weak_card_fails_already_with_a_drum(self):
        weak = Reader(card_weak(PLAIN | {"title": '12" drum'}))
        self.assertNotEqual(weak.shape, Reader(card_weak(PLAIN)).shape)

if __name__ == "__main__":
    unittest.main()`),
      text("The class `Reader` collects elements and texts. The first test tries all awkward values in three fields. The second one is just as important: every text must arrive unchanged. Otherwise the safe function could simply delete characters, and the group `Duo <A&B>` would lose its name."),
      text("The last test shows that this method really finds the fault in the weak version. The drum is enough."),
      heading("Clean at the exit, not at the entrance"),
      text("A common idea is to clean text when it is saved. It fails for three reasons:"),
      steps(
        "At that moment, you do not know where the text will be used. HTML, CSV, a mail and a script need different things.",
        "Text comes in by other ways: imports, old rows, other programs.",
        "Encoding twice shows people `Duo &amp;lt;A`.",
      ),
      text("So save what the person wrote, after checking length and allowed characters, and encode when writing into the page. If something is not allowed, refuse it. Do not cut pieces out: removing a piece can join the rest to exactly what was forbidden."),
      heading("When people may format text"),
      text("Sometimes bold text and lists are wanted. Then encoding is no answer, since the elements must work. Use a library that was made for this: OWASP Java HTML Sanitizer on the server or DOMPurify in the browser. It reads the HTML and builds it new with only the elements on your list. Never write this with regular expressions. An easier way is a simple notation such as Markdown, with raw HTML switched off, and a check of the links."),
      heading("Pages that nobody thinks of"),
      list(
        "The page where staff look at logs or messages. A browser name or a file name was sent by a stranger, too. Here the script would run with the rights of Ruth.",
        "Error pages that repeat the wrong address.",
        "Uploaded files. A file with HTML inside, opened from your address, is a page of your site. Serve uploads from another domain, with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`.",
        "Answers with JSON. Send `Content-Type: application/json`, not `text/html`.",
        "Mails with HTML. Use the same functions.",
        "Pages without login. A false form on your real address is worth a lot to a swindler.",
      ),
      text("State the character set in the header, `text/html; charset=utf-8`. Otherwise, the browser and your encoding might understand the bytes differently."),
      heading("Traces in the log"),
      list(
        "Values with `<` in fields where people never use it. Count them per field.",
        "Titles that become longer than the page allows.",
        "Reports of the browser about blocked scripts. They are the best sign, and the next lesson turns them on.",
      ),
    ],
    check: {
      question: "A value is written into `href=\"...\"`, and `html.escape` was used. What is still open?",
      options: ["Nothing", "The value can be a `javascript:` address, which has no characters to escape", "The value can close the attribute", "The page needs a second `html.escape`"],
      answer: 1,
      why: "Escaping keeps the value inside the attribute. It does not decide which kind of address is allowed there. Check the scheme.",
    },
  },
  {
    slug: "a-second-wall-in-the-browser",
    title: "A second wall in the browser",
    summary: "Tell the browser which scripts are yours, forbid dangerous functions in your own script, and watch both work in a real browser test.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The last lesson closed the holes at the source. But a program has hundreds of places, and one will be forgotten. This lesson builds a second wall in the browser. It works even if a foreign script is already in the page."),
      heading("Two kinds of script holes"),
      list(
        "Your server writes foreign text into the page. We had that.",
        "Your own script does it in the browser. It takes something from the address, from a message or from storage, and gives it to a function that understands HTML or code.",
      ),
      text("For the second kind, sources are for example `location.hash`, `location.search`, `document.referrer` and `postMessage`. Dangerous receivers are `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, and `setTimeout` with a text. The part of the address after `#` never reaches the server. So neither your server's log nor a filter in front can see it."),
      text("The repair is mostly one word: `textContent` in place of `innerHTML`. It takes everything as text."),
      heading("The wall"),
      text("A Content Security Policy, CSP, is a header that tells the browser what the page may do."),
      code("The policy, line by line", `
script-src 'nonce-r4nd0m...' 'strict-dynamic';   only scripts with this number, and what they load
object-src 'none';                               no plug-ins
base-uri 'none';                                 nobody changes the base of relative addresses
require-trusted-types-for 'script';              innerHTML and friends refuse plain text
report-uri /reports                              send a report when something was stopped`),
      text("The nonce is a random number, new for each response. Your server writes it into the header and into its own `<script nonce=\"...\">` elements. A foreign script does not know it. A list of allowed hosts, the older way, protects less: large script hosts also hold files that can be misused."),
      text("The nonce helps only if it is really new each time. A page that comes from a cache with an old nonce, or a fixed nonce in the settings, is an open door."),
      heading("Try it in a real browser"),
      text("This small server has pages with a mistake, once without and once with the wall. The foreign script only changes the title of the page."),
      code("wall.py", `
import http.server, secrets
from urllib.parse import urlsplit

REPORTS = []                                       # what browsers told us
NOTE = "<script>document.title = 'foreign'</script>"         # harmless mark of a stranger
OWN = "document.getElementById('out').textContent = 'own script ran'"
CARD = """const wanted = decodeURIComponent(location.hash.slice(1));
document.getElementById('out').{sink} = wanted;"""

def policy(nonce):
    return (f"script-src 'nonce-{nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'; "
            "require-trusted-types-for 'script'; report-uri /reports")

class Shelf(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        path, nonce = urlsplit(self.path).path, secrets.token_urlsafe(16)
        note, script = "", OWN
        if path in ("/forgotten", "/forgotten-with-wall"):
            note = NOTE                            # the mistake: written without encoding
        elif path == "/card":
            script = CARD.format(sink="textContent")
        elif path in ("/card-weak", "/card-weak-with-wall"):
            script = CARD.format(sink="innerHTML")
        page = f"""<!doctype html><title>shelf</title><p id="out"></p>{note}
                   <script nonce="{nonce}">{script}</script>"""
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        if path not in ("/forgotten", "/card-weak"):
            self.send_header("Content-Security-Policy", policy(nonce))
        self.end_headers()
        self.wfile.write(page.encode())
    def do_POST(self):                             # the browser reports what it has stopped
        size = min(int(self.headers.get("Content-Length", 0)), 10_000)
        REPORTS.append(self.rfile.read(size).decode("utf-8", "replace"))
        self.send_response(204)
        self.end_headers()
    def log_message(self, *args): pass`),
      text("The test starts Chrome without a window. Install the library with `pip install playwright`. The setting `channel=\"chrome\"` uses the Chrome on your computer."),
      code("test_wall.py", `
import http.server, threading, unittest            # pip install playwright
from playwright.sync_api import sync_playwright
import wall

class WallTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), wall.Shelf)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.play = sync_playwright().start()
        cls.browser = cls.play.chromium.launch(channel="chrome")
    @classmethod
    def tearDownClass(cls):
        cls.browser.close(); cls.play.stop()
        cls.server.shutdown(); cls.server.server_close()

    def open(self, path):
        page = self.browser.new_page()
        page.goto(f"http://127.0.0.1:{self.server.server_port}{path}")
        self.addCleanup(page.close)
        return page

    def test_without_wall_the_foreign_script_runs(self):
        self.assertEqual(self.open("/forgotten").title(), "foreign")

    def test_with_wall_only_our_script_runs(self):
        page = self.open("/forgotten-with-wall")
        self.assertEqual((page.title(), page.inner_text("#out")), ("shelf", "own script ran"))

    def test_text_from_the_address_stays_text(self):
        page = self.open("/card#<b>loud</b>")
        self.assertEqual(page.inner_text("#out"), "<b>loud</b>")
        self.assertEqual(self.open("/card-weak#<b>loud</b>").locator("#out b").count(), 1)

    def test_the_wall_forbids_innerhtml(self):
        page = self.open("/card-weak-with-wall#<b>loud</b>")
        self.assertEqual(page.inner_text("#out"), "")
        page.wait_for_timeout(500)
        self.assertTrue(any("trusted-types" in r for r in wall.REPORTS), wall.REPORTS)

if __name__ == "__main__":
    unittest.main()`),
      text("All four pass. The second test is the important one: the mistake is still in the page, the foreign script is there, and it does not run. Our own script does."),
      text("The last test shows Trusted Types. With this rule, the browser throws an error when a plain text is given to `innerHTML`. A whole kind of holes becomes a visible error during development. If you need HTML in one place, you make one named policy that cleans the text, for example with DOMPurify, and review only this place. All large browsers have had Trusted Types since early 2026. An old browser ignores the rule and does the dangerous thing as before, so `textContent` stays the real repair."),
      heading("What the browser reports"),
      code("One report, shortened", `
{"csp-report": {"document-uri": "http://127.0.0.1:35267/forgotten-with-wall",
  "violated-directive": "script-src-elem", "disposition": "enforce",
  "blocked-uri": "inline", "line-number": 1, "column-number": 60, "status-code": 200}}`),
      text("It says on which page and in which column something was stopped. `inline` means that the script stood directly in the page. `report-uri` is the older name of this feature and works widely. The newer `report-to` is meant to replace it, so many sites send both."),
      text("Everybody can send reports to this address. Limit the size and the number, and treat the content as text from strangers."),
      heading("Bringing it into an existing program"),
      steps(
        "Send the policy in the header `Content-Security-Policy-Report-Only`. The browser stops nothing and only reports.",
        "Collect for two weeks. You will find your own inline scripts and `onclick` attributes. Move them into files or give them a nonce.",
        "Sort out the reports that come from browser extensions. They are not yours to repair.",
        "Rename the header to `Content-Security-Policy`.",
        "Write a test that asks each page of your map for the header.",
      ),
      text("Do not take `'unsafe-inline'` into `script-src` to make the reports go away. That switches the wall off."),
      note("There was once a filter in browsers against such scripts, controlled by `X-XSS-Protection`. It was removed, because it caused holes of its own. Do not send this header, or send it with the value `0`."),
      heading("What a second wall does not do"),
      text("A policy does not repair the page. A foreign text can still add a false form or a wrong price without any script. `form-action 'self'` limits where forms can send to. Browser data such as cookies with `HttpOnly` cannot be read by a script, but the script can still act as the person. So the order stays: first encode, then the wall."),
      text("Scripts from other companies, for statistics or chat, run with all rights of your page. Each one needs trust like an employee. Load them only on pages that need them, never on login and payment."),
      heading("Traces in the log"),
      text("Count reports by page and rule. After a release, a rise means that your own script was blocked, or that a new page has a hole. A single report with `inline` on a page that shows text from members deserves a look on the same day."),
    ],
    check: {
      question: "A page has a strong CSP with a nonce. A text from a member is written into it without encoding. What is true?",
      options: ["Everything is fine, and encoding is no longer needed", "The CSP encodes the text", "The browser removes the text", "Foreign scripts are stopped, but the text can still change the page"],
      answer: 3,
      why: "The policy decides which scripts run. Elements without a script, such as a false form, still appear. The place must be repaired.",
    },
  },
  {
    slug: "requests-that-nobody-wanted",
    title: "Requests that nobody wanted",
    summary: "See with two small sites what the browser sends along, and refuse requests that come from foreign pages.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Lena is logged in at the library. In another tab, she opens a page with a game. This page contains a form that points to your address and sends itself. The browser sends the request, and it may add Lena's cookie. For your server, it looks as if Lena had pressed the button. This is cross-site request forgery, CSRF."),
      text("The foreign page cannot read the answer. The browser prevents that. But the order is already placed."),
      heading("When is an address in danger?"),
      text("Three things must come together:"),
      list(
        "The request changes something: an order, an address, a password, a role.",
        "The browser identifies the person without help, by a cookie or by the network they are in.",
        "The foreign page can write the whole request, because nothing in it is secret.",
      ),
      text("If a program sends a token in the header `Authorization`, added by its own script, the second point is missing. A foreign page cannot do that."),
      text("Several steps are no protection, since a page can send several requests. Accepting only `POST` is none either, because forms can send `POST`. But it is necessary: a `GET` that changes something can be started by a mere picture in a page or in a text of a member."),
      heading("Look at your own browser"),
      text("Do not believe a table. Look. This program starts two sites. For the browser, `127.0.0.1` and `localhost` are different sites, although both are your computer."),
      code("two_sites.py", `
# Shows what your own browser sends: http://127.0.0.1:8014 is ours, http://localhost:8015 foreign
import http.server, threading

SEEN = []

class Ours(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        for mode in ("Strict", "Lax", "None; Secure"):
            self.send_header("Set-Cookie", f"{mode.split(';')[0]}=1; SameSite={mode}")
        self.send_header("Set-Cookie", "nothing=1")
        self.end_headers()
        self.wfile.write(b"<form method=post action=/hire><button>hire</button></form>")
    def do_POST(self):
        SEEN.append((self.headers["Sec-Fetch-Site"], self.headers["Origin"],
                     self.headers["Cookie"]))
        print(*SEEN[-1], sep=" | ")
        self.send_response(200); self.end_headers(); self.wfile.write(b"seen")
    def log_message(self, *args): pass

class Foreign(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.end_headers()
        self.wfile.write(b"<form method=post action=http://127.0.0.1:8014/hire>"
                         b"<button>a free ticket</button></form>")
    def log_message(self, *args): pass

def start():
    servers = [http.server.ThreadingHTTPServer((host, port), kind) for host, port, kind in
               (("127.0.0.1", 8014, Ours), ("localhost", 8015, Foreign))]
    for s in servers: threading.Thread(target=s.serve_forever, daemon=True).start()
    return servers

if __name__ == "__main__":
    start(); input("Press Enter to stop\\n")`),
      text("Start it, open `http://127.0.0.1:8014` and press the button. Then open `http://localhost:8015` and press the button there. I did it with Chrome 159, and a third time after waiting for two minutes:"),
      code("What our server saw", `
same-origin | http://127.0.0.1:8014 | Strict=1; Lax=1; None=1; nothing=1
cross-site | http://localhost:8015 | None=1; nothing=1
cross-site | http://localhost:8015 | None=1`),
      text("Three lessons are in these lines:"),
      list(
        "With `SameSite=Strict` or `Lax`, the cookie was not sent with the foreign form.",
        "The cookie `nothing` has no `SameSite` at all. Chrome treats it like `Lax`, but makes an exception for the first two minutes. Firefox and Safari do not have this default. So always write `SameSite` yourself.",
        "The browser tells you where the request came from: `Sec-Fetch-Site: cross-site` and the `Origin`. A page cannot change these headers.",
      ),
      text("`Lax` still sends the cookie when somebody follows a normal link, so that Lena stays logged in when she comes from a mail. `Strict` does not."),
      heading("The guard"),
      text("`SameSite` alone is not enough. It means the same site and not the same host: a page at `blog.library.example` counts as the same site as `app.library.example`. So the server checks, too."),
      code("guard.py", `
import hashlib, hmac, secrets

OUR_ORIGINS = {"https://library.example"}
KEY = secrets.token_bytes(32)                      # in real life from the secret store
READING = {"GET", "HEAD", "OPTIONS"}               # these never change anything

def form_token(session_id):                        # goes into each form as a hidden field
    return hmac.new(KEY, b"form:" + session_id.encode(), hashlib.sha256).hexdigest()

def allowed(method, headers, session_id, form):
    """headers: names in small letters. Returns (True, "") or (False, reason)."""
    if method in READING:
        return True, ""
    site = headers.get("sec-fetch-site")
    if site is not None:
        if site not in ("same-origin", "none"):
            return False, f"sec-fetch-site {site}"
    elif headers.get("origin") not in OUR_ORIGINS:
        return False, "origin missing or foreign"
    sent = form.get("token", "")
    if not hmac.compare_digest(sent.encode(), form_token(session_id).encode()):
        return False, "token"
    return True, ""`),
      text("There are two checks. The first one reads what the browser says. `same-origin` is our own page, and `none` means that the person started the request, for example from a bookmark. Everything else is refused, also `same-site` and values that do not exist yet. Old browsers do not send this header, and others send it only to `https` addresses and to your own computer. Then the `Origin` must be ours."),
      text("The second check is the token. Our server writes it into each of its forms. A foreign page cannot read our form, so it cannot know the token. It is calculated from the number of the session, so Omar's token does not work in Lena's session. `compare_digest` takes the same time for every wrong token."),
      text("Many frameworks have such a guard. Spring Security, Django and others switch it on for normal forms. Your work is to leave it on and to check which addresses were exempted."),
      heading("The tests"),
      code("test_guard.py", `
import unittest
from guard import OUR_ORIGINS, allowed, form_token

HOME = next(iter(OUR_ORIGINS))
GOOD = {"token": form_token("s-lena")}

class GuardTest(unittest.TestCase):
    def check(self, headers, form=GOOD, method="POST"):
        return allowed(method, headers, "s-lena", form)[0]

    def test_our_own_form(self):
        self.assertTrue(self.check({"sec-fetch-site": "same-origin", "origin": HOME}))
        self.assertTrue(self.check({"origin": HOME}))          # an old browser

    def test_foreign_pages(self):
        for site in ("cross-site", "same-site", "something-new"):
            self.assertFalse(self.check({"sec-fetch-site": site}), site)
        for origin in ("https://other.example", "null", HOME + ".other.example",
                       "http://library.example", ""):
            self.assertFalse(self.check({"origin": origin}), origin)

    def test_no_sign_at_all_is_refused(self):
        self.assertFalse(self.check({}))

    def test_token_must_belong_to_this_session(self):
        good = {"sec-fetch-site": "same-origin"}
        for form in ({}, {"token": ""}, {"token": form_token("s-omar")}, {"token": "ä"}):
            self.assertFalse(self.check(good, form), form)

    def test_every_changing_method(self):
        for method in ("POST", "PUT", "PATCH", "DELETE", "post", "NEW"):
            self.assertFalse(self.check({"sec-fetch-site": "cross-site"}, method=method), method)

if __name__ == "__main__":
    unittest.main()`),
      text("Look at the last test: the guard names the reading methods and closes all others. If it named `POST` as dangerous, `DELETE` would be open. Note also the origin `null`. Browsers send it from some locked frames and local files. It is a text and not \"nothing\", and it must not be on any list of allowed origins."),
      text("In your real program, take the map from lesson 2 and send each changing request once with `Sec-Fetch-Site: cross-site`. Every one must be refused."),
      heading("Special cases"),
      list(
        "The login form. A foreign page could log Lena into an account that belongs to somebody else. She then enters her address there. Protect this form, too, with a session that exists before the login.",
        "An API that expects JSON. Check that the type is really `application/json`. A form cannot send this type, and a foreign script must first ask for permission. If you also accept `text/plain`, this protection is gone.",
        "Web sockets. The browser sends cookies at the start of the connection and does not ask for permission. Compare the `Origin` there.",
        "Devices in the house, such as a router, are reachable for the browser. Newer versions of Chrome ask the person before a public page may talk to the local network. Programs that run at `localhost` need the guard as well.",
      ),
      text("A script hole from lesson 12 defeats all of this, because the script runs in your own page and can read the token. So this guard does not replace the last two lessons."),
      heading("Traces in the log"),
      text("Log each refusal with the reason, the path and the foreign origin. One foreign origin with many different members means that somebody has published a page against you. Tell your members, and look at which requests passed before the guard existed. A reason `token` from your own origin is usually harmless: a tab was open over night, and the session has ended. Show a friendly page and keep the text that was typed."),
    ],
    check: {
      question: "Why does the guard refuse `same-site` as well?",
      options: ["Because this value is a mistake of the browser", "Because it means that the cookie is missing", "Because other hosts below the same domain may be less trustworthy", "Because it is only used by phones"],
      answer: 2,
      why: "A forgotten blog or test system on a neighbouring host counts as the same site. Only `same-origin` is our own application.",
    },
  },
  {
    slug: "borders-between-sites",
    title: "Borders between sites",
    summary: "Decide who may put your page into a frame, where you send visitors on, and which other site may read your answers.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Sites touch each other: one shows another in a frame, links to it, sends visitors there, or reads its data. The browser guards some of these borders alone. At others, it asks your server. This lesson is about giving the right answers."),
      heading("The rule of the browser"),
      text("An origin is scheme, host and port together. A page may send requests to other origins and may show their pictures and frames. It may not read their answers. The last word belongs to the server that answers: it can open the border with headers."),
      heading("Pages in a foreign frame"),
      text("A foreign page can load yours into a frame, make it transparent and lay it over a game. The person thinks they press \"play\" and presses \"delete account\" on your page. This is clickjacking. The request comes from your own page with a correct token, so the guard from lesson 14 sees nothing wrong."),
      text("Whether your own site uses frames does not matter. What counts is whether others may frame it. Old sites tried to break out of a frame with a script. All these scripts could be stopped. The answer is a header, see `HEADERS` below: `frame-ancestors 'none'` or, if you frame your own pages, `frame-ancestors 'self'`. `X-Frame-Options: DENY` is the older form. Browsers that know both use `frame-ancestors`."),
      text("Send it with every page, also for the phone version and for error pages."),
      heading("The program for three borders"),
      code("borders.py", `
from urllib.parse import urlsplit

PLACES = {"loans": "/loans", "shelf": "/shelf", "start": "/"}
READERS = {"https://app.partner.example"}          # origins that may read our data
HEADERS = {
    "Content-Security-Policy": "frame-ancestors 'none'",
    "X-Frame-Options": "DENY",                     # the older form, for old browsers
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
}

def next_page(word):                               # best: a word, not an address
    return PLACES.get(word, "/")

def next_path(value):                              # if it must be a path of our own
    if not isinstance(value, str) or not value.startswith("/") or value.startswith("//"):
        return "/"
    if "\\\\" in value or any(ord(c) < 33 or ord(c) == 127 for c in value):
        return "/"
    parts = urlsplit(value)
    return "/" if parts.scheme or parts.netloc else value

def reading_headers(origin):                       # for one address with data for partners
    headers = {"Vary": "Origin"}
    if origin in READERS:
        headers["Access-Control-Allow-Origin"] = origin
        headers["Access-Control-Allow-Credentials"] = "true"
    return headers`),
      heading("Sending visitors on"),
      text("After the login, the program sends people back to where they were: `/login?next=/loans`. If the value may be any address, somebody can send Lena a link that begins with your real address and ends on a copy of your site. She checked the beginning, and it was right."),
      text("The best answer is `next_page`: the address contains a word, and the server knows the places."),
      text("If it must be a path, `next_path` lets only paths of your own site through. Four mistakes are common here:"),
      list(
        "Checking only that the value begins with `/`. The address `//other.example` begins with `/`, too, and leads to a foreign host.",
        "Forgetting the backslash. Browsers read `/\\` like `//`.",
        "Checking that it begins with `https://library.example`. The host `library.example.other.example` begins the same way.",
        "Decoding after the check. The program checks one text and uses another. Decode once, then check, then use.",
      ),
      text("Control characters are refused as well. A line break in the header `Location` could add further headers. Modern servers refuse it, but do not rely on that."),
      text("The same check belongs into your scripts if they set `location` from a value in the address."),
      heading("Letting another site read"),
      text("CORS is a set of headers with which your server allows other origins to read. A partner's page at `https://app.partner.example` wants to show your shelf. `reading_headers` answers with exactly this origin, if it is on the list."),
      text("What people often get wrong:"),
      list(
        "Copying the caller's `Origin` into the answer without a list. That opens your data to every page, with the cookies of the visitor.",
        "Comparing only the end or a part of the name.",
        "Allowing `null`. A frame without rights has this origin, and everybody can make one.",
        "Writing several origins into one header. The standard allows one origin or `*`, and `*` does not work together with cookies.",
        "Forgetting `Vary: Origin`. A cache could give the answer for one partner to another.",
        "Believing that CORS stops requests. It decides about reading. A simple form still arrives at your server.",
      ),
      text("If the data is public, for example opening hours, `*` without cookies is right and simple."),
      note("Without any CORS header, nobody can read. The safest configuration is none."),
      text("Older programs gave data to other sites as a script that calls a function, called JSONP. Every page can include a script, so every page can read the data. Replace it with CORS. For the same reason, private data must never be sent as a script, and `nosniff` stops the browser from guessing another type."),
      heading("The tests"),
      code("test_borders.py", `
import unittest
from borders import HEADERS, next_page, next_path, reading_headers

class BordersTest(unittest.TestCase):
    def test_words(self):
        self.assertEqual(next_page("loans"), "/loans")
        self.assertEqual(next_page("https://other.example"), "/")

    def test_own_paths(self):
        for good in ("/loans", "/loans?page=2", "/a/b"):
            self.assertEqual(next_path(good), good)

    def test_everything_else_leads_to_the_start(self):
        for bad in ("https://other.example/", "//other.example/", "/\\\\other.example/", "loans",
                    "", None, "https://library.example.other.example/", "/a\\r\\nX: 1", "/a b"):
            self.assertEqual(next_path(bad), "/", bad)

    def test_only_the_named_partner_may_read(self):
        ok = reading_headers("https://app.partner.example")
        self.assertEqual(ok["Access-Control-Allow-Origin"], "https://app.partner.example")
        for origin in (None, "null", "https://other.example", "http://app.partner.example",
                       "https://app.partner.example.other.example"):
            answer = reading_headers(origin)
            self.assertEqual(answer, {"Vary": "Origin"}, origin)

    def test_no_page_in_a_frame(self):
        self.assertIn("frame-ancestors 'none'", HEADERS["Content-Security-Policy"])

if __name__ == "__main__":
    unittest.main()`),
      text("Each list of bad values is short, and each value stands for one mistake from above. When you find a new mistake, add one value."),
      heading("Smaller holes in the border"),
      list(
        "`Referrer-Policy`: when somebody follows a link, the browser tells the new site where they came from. With `strict-origin-when-cross-origin`, other sites see only the origin and not the full address. Browsers use this by default today. State it anyway.",
        "Links in a new tab: the new page could once change the old one. Browsers have closed this. `rel=\"noopener\"` says it clearly.",
        "The `Host` header: a stranger can let their own name lead to your number. The browser then thinks that your inner page belongs to the stranger's site. Refuse every request whose `Host` is not on your list. Lesson 20 tests this.",
        "Messages between windows with `postMessage`: the receiver compares `event.origin` with a fixed text, and the sender names the target and not `*`.",
        "Data left on a shared computer: send `Cache-Control: no-store` with private pages. `no-cache` sounds stronger, but still allows the browser to store.",
      ),
      heading("Traces in the log"),
      list(
        "A refused `next` value: log only the host of the target. Foreign hosts here mean that somebody sends out false links in your name.",
        "A foreign `Origin` that asks for data often: a partner who was forgotten, or a page that tries to read.",
        "Reports of a broken `frame-ancestors` rule. They show who puts your page into a frame.",
      ),
    ],
    check: {
      question: "A page answers with `Access-Control-Allow-Origin` and copies the `Origin` of each request into it. Credentials are allowed. What is the effect?",
      options: ["Only partners can read", "Nothing changes, because the browser blocks it", "Every site can read the answer with the visitor's cookies", "Requests from other sites are stopped"],
      answer: 2,
      why: "The copy says yes to everybody. Compare the origin with a list, and send no header if it is not there.",
    },
  },
  {
    slug: "limits-against-machines",
    title: "Limits against machines",
    summary: "Give each member a fair share with a small Java class, notice curious readers, and see why a picture puzzle is not enough.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A person clicks a few times in a minute. A program sends thousands of requests, each one correct. With them, it can guess passwords and codes, collect all members, copy the whole catalogue or book every free lesson. No single request is wrong. Only the number is."),
      heading("What a machine learns from your answers"),
      text("To collect something, a program needs to see a difference between a hit and a miss. The difference may be:"),
      list(
        "the status, such as 200 and 404",
        "the length of the page or one word in it",
        "the address of a redirect, or a cookie",
        "the time",
      ),
      text("So the first defence is equal answers. A member who asks for a foreign loan gets the same as for a loan that does not exist (lesson 7). The reset page says the same for every name (lesson 4). If hits and misses look alike, counting is useless."),
      text("The second defence is numbers that cannot be counted, such as random ones with 128 bits. They do not replace a check of rights. They make collecting slow."),
      text("The third defence is a limit."),
      heading("A bucket of permits"),
      text("Think of a bucket with 10 permits. Each request takes one. Every two seconds, a new one falls in, but the bucket never holds more than 10. A person hardly notices it. A program is slowed down to the speed of the refill."),
      code("Limits.java", `
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** A bucket of permits for each key. It refills steadily, up to its size. */
class Limits {
    private record Bucket(double left, long at) {}
    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();
    private final double size, perSecond;

    Limits(int size, double perSecond) { this.size = size; this.perSecond = perSecond; }

    /** Returns 0 if allowed, or the number of seconds to wait. */
    long ask(String key, double cost, long nowMillis) {
        long[] wait = {0};
        buckets.compute(key, (k, old) -> {
            double left = old == null ? size
                : Math.min(size, old.left() + (nowMillis - old.at()) / 1000.0 * perSecond);
            if (left >= cost) return new Bucket(left - cost, nowMillis);
            wait[0] = (long) Math.ceil((cost - left) / perSecond);
            return new Bucket(left, nowMillis);
        });
        return wait[0];
    }
    /** Full buckets carry no information. Call this now and then. */
    void sweep(long nowMillis) {
        buckets.values().removeIf(b ->
            b.left() + (nowMillis - b.at()) / 1000.0 * perSecond >= size);
    }
    int count() { return buckets.size(); }
}

/** Counts how many different things one person looked at within an hour. */
class Curiosity {
    private final int alarmAt;
    private final Map<String, Map<Long, Long>> seen = new HashMap<>();
    Curiosity(int alarmAt) { this.alarmAt = alarmAt; }

    synchronized boolean unusual(String member, long id, long nowMillis) {
        var ids = seen.computeIfAbsent(member, m -> new HashMap<>());
        ids.values().removeIf(at -> nowMillis - at > 3_600_000);
        if (ids.size() < alarmAt) ids.put(id, nowMillis);      // never grows beyond the alarm
        return ids.size() >= alarmAt;
    }
}`),
      text("Some details matter:"),
      list(
        "Nobody has to run a timer. The class remembers the time of the last request and calculates how much has flowed in since then.",
        "`compute` handles each key as one step. Otherwise, many requests at the same moment would all see the last permit.",
        "`cost` lets an expensive report take more than a simple page.",
        "`sweep` removes full buckets. Without it, the list of keys would grow for ever, and a sender with many invented keys could fill the memory.",
      ),
      text("The answer for a refusal is status 429 with the header `Retry-After` and the number of seconds."),
      heading("The tests"),
      text("The first half of the test, without the small method `same`, which compares two numbers and prints the result:"),
      code("LimitsTest.java, first half", `
        var search = new Limits(10, 0.5);          // 10 at once, then one every 2 seconds
        long t = 1_000_000;
        int passed = 0;
        for (int i = 0; i < 100; i++) if (search.ask("lena", 1, t) == 0) passed++;
        same("of 100 at once", 10, passed);
        same("seconds to wait", 2, search.ask("lena", 1, t));
        same("omar is not disturbed", 0, search.ask("omar", 1, t));
        same("after 2 seconds", 0, search.ask("lena", 1, t + 2000));
        same("an expensive report", 0, search.ask("ruth", 8, t));
        same("a second one", 12, search.ask("ruth", 8, t));
        search.sweep(t + 60_000);
        same("buckets left after a quiet minute", 0, search.count());`),
      text("The second half, which is not shown, lets 8 threads ask at once and then tries the class `Curiosity`. The complete output:"),
      code("Output", `
ok     of 100 at once: 10
ok     seconds to wait: 2
ok     omar is not disturbed: 0
ok     after 2 seconds: 0
ok     an expensive report: 0
ok     a second one: 12
ok     buckets left after a quiet minute: 0
ok     8 threads, 8000 requests: 100
ok     the same loan 500 times: 0
ok     60 different loans: 11`),
      text("As in the other lessons, the time is a parameter, so the test does not wait."),
      heading("Which key?"),
      text("The question \"a limit for whom?\" is harder than the code."),
      list(
        "The member: right for everything after the login.",
        "The account that is being tried: right for the login. Otherwise a program with a thousand addresses gets a thousand times the number of attempts.",
        "The network address: useful for pages without login. But a school or a phone network has one address for many people. Set this limit higher.",
        "The whole site: a last limit for costly things, such as sending text messages. It protects your bill.",
      ),
      text("Take the address from the connection. The header `X-Forwarded-For` can be written by anybody. Trust it only if your own proxy sets it, and take the entry that this proxy added."),
      text("If your program runs in three copies, each has its own buckets, and the real limit is three times as high. Then keep the counters in a shared store such as Redis, or let the gateway in front count."),
      text("Do not count only at the front page. The phone interface and the export need the same limits. A new door without a limit is where everything goes."),
      heading("Notice the curious"),
      text("The class `Curiosity` counts something else: how many different loans a member looked at within an hour. The same loan 500 times is a page that reloads. Sixty different ones are unusual for a member and normal for Ruth. So the alarm depends on the role."),
      text("This finds the case that rights and limits miss: somebody who reads slowly, and only what is allowed, but everything. It is a signal for a person and not a reason to lock at once."),
      heading("Picture puzzles"),
      text("A puzzle that people can solve and programs cannot is called a CAPTCHA. It is weaker than it looks:"),
      list(
        "Programs solve many of them, and there are services where people solve them for little money.",
        "They shut out people who see or hear badly.",
        "The code around them is often wrong. The answer stands in a hidden field. A solved puzzle can be used again. Or the check is skipped if the field is missing.",
      ),
      text("If you use one, the server creates it, keeps the answer, accepts it once, and treats a missing answer as wrong. Show it only after something unusual. And keep the limits: the puzzle is an addition."),
      text("Tokens that change with each page, or a session that ends after an odd request, slow a program down as well. They do not stop it."),
      heading("Traces in the log"),
      list(
        "Status 429 by member and address. Look at the top ten each day. Some are your own scripts.",
        "The share of misses: 90 of 100 requests with 404 is no person.",
        "Regular distances, for example a request every 2.0 seconds through the night.",
        "A sudden rise of login failures, spread over many accounts.",
      ),
      text("Decide in advance what happens: first slow down, then ask for the password again, then end the session and write a message to the member. A person who is refused by mistake needs a way to reach you."),
    ],
    check: {
      question: "A program tries one common password on 5,000 accounts. Which limit notices it?",
      options: ["A limit for each account", "A count of all failed logins on the site", "A limit on the length of passwords", "A sweep of the buckets"],
      answer: 1,
      why: "Each account sees one failure only. The sum of all failures rises clearly.",
    },
  },
  {
    slug: "answers-that-tell-too-much",
    title: "Answers that tell too much",
    summary: "Show people a kind sentence and a number, keep the details in the log, and test that no inner detail leaves the program.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A thief who wants to enter a house first looks through the windows. A web application has windows, too: error messages, version numbers, comments, times. One detail is rarely a disaster. But each one makes the next step easier."),
      heading("What gets out"),
      list(
        "A stack trace shows file names, libraries with versions, and the way through your code.",
        "A database error shows names of tables, sometimes the query, the account and the host.",
        "A debug page shows settings, and among them keys.",
        "Different messages for \"wrong type\" and \"not found\" show how a value is used.",
        "The answer for a page holds more fields than the page shows. The script ignores them, but they are there.",
        "Comments in the HTML, such as `old login still works, remove in May`.",
        "A field for a card number is filled again with the full number.",
        "The time an answer takes.",
      ),
      text("The fourth from below is the most frequent today. A function returns the complete member from the database as JSON, with the hash of the password. The page shows only name and town, so nobody notices."),
      heading("One place for all errors"),
      code("quiet.py", `
import json, logging, secrets, time

log = logging.getLogger("library")
PUBLIC_FIELDS = ("name", "town", "since")          # what other members may see
NEVER_LOG = {"password", "token", "cookie", "code", "card"}

class Problem(Exception):                          # expected: the text is written for people
    def __init__(self, status, text):
        super().__init__(text)
        self.status, self.text = status, text

def view(member):                                  # only named fields leave the house
    return {field: member[field] for field in PUBLIC_FIELDS}

def note(event, **facts):                          # one event, one line of JSON
    clean = {k: "(hidden)" if k in NEVER_LOG else str(v)[:200] for k, v in facts.items()}
    log.info(json.dumps({"at": int(time.time()), "event": event, **clean}))

def answer(function, form, member="nobody"):
    try:
        return 200, function(form)
    except Problem as p:
        note("refused", member=member, status=p.status)
        return p.status, {"error": p.text}
    except Exception as e:
        reference = secrets.token_hex(4)
        note("fault", member=member, reference=reference, kind=type(e).__name__)
        log.exception("details %s", reference)     # with the stack trace, only in the log
        return 500, {"error": "Something went wrong.", "reference": reference}`),
      text("There are two kinds of errors. `Problem` is expected. A person wrote the text for people, and it goes out as it is. Everything else is a fault. The visitor gets a general sentence and a random number, and the same number stands in the log with all details. If Lena calls and reads out `73082e4a`, you find the line in seconds."),
      text("`view` names the fields that may leave the house. The other way round, removing the secret ones, fails with the next new column."),
      text("`note` writes one event as one line of JSON. A line break in a name becomes `\\n` inside the text, so nobody can add an invented line. Values are cut at 200 characters."),
      heading("The tests"),
      code("test_quiet.py", `
import json, unittest
from quiet import Problem, answer, note, view

LENA = {"name": "Lena", "town": "Ulm", "since": 2021, "mail": "lena@music.example",
        "password": "$argon2id$v=19$abc", "iban": "XX00 1234"}

def database(form): raise RuntimeError("connect db7.internal user=shop password=hunter2")
def lookup(form):   return {"a": 1}[form["key"]]
def divide(form):   return 10 / int(form["n"])
def polite(form):   raise Problem(404, "This loan does not exist.")

class QuietTest(unittest.TestCase):
    def test_no_inner_detail_gets_out(self):
        for function, form in ((database, {}), (lookup, {"key": "<b>x</b>"}), (lookup, {}),
                               (divide, {"n": "0"}), (divide, {"n": "abc"})):
            with self.assertLogs("library") as logs:
                status, body = answer(function, form)
            self.assertEqual(status, 500)
            self.assertEqual(set(body), {"error", "reference"})
            self.assertEqual(body["error"], "Something went wrong.")
            self.assertIn(body["reference"], logs.output[0])   # but we can find it
            self.assertIn("Traceback", logs.output[1])

    def test_polite_errors_keep_their_text(self):
        with self.assertLogs("library"):
            self.assertEqual(answer(polite, {})[1], {"error": "This loan does not exist."})

    def test_the_view_has_only_named_fields(self):
        self.assertEqual(view(LENA), {"name": "Lena", "town": "Ulm", "since": 2021})

    def test_one_event_is_one_line_and_holds_no_secret(self):
        with self.assertLogs("library") as logs:
            note("login", name="lena\\nINFO event=login ok", password="hunter2")
        self.assertEqual(len(logs.output[0].splitlines()), 1)
        self.assertNotIn("hunter2", logs.output[0])
        json.loads(logs.records[0].getMessage())

if __name__ == "__main__":
    unittest.main()`),
      text("The first test causes five different faults on purpose and demands the same answer for each. Your real program needs this, too: a hidden test route that throws an error, or a database that is switched off in the test environment. Then look at what the browser gets. Do it through the whole chain, because the proxy, the framework and the application each have their own error page."),
      heading("The log is a window as well"),
      text("Look at what the log contains after the first fault:"),
      code("Two events in the log, shortened", `
{"at": 1798205680, "event": "fault", "member": "lena", "reference": "73082e4a",
 "kind": "RuntimeError"}
details 73082e4a
Traceback (most recent call last):
  ...
RuntimeError: connect db7.internal user=shop password=hunter2
{"at": 1798205680, "event": "login", "name": "lena\\nINFO x", "password": "(hidden)"}`),
      text("In the second event, the password is hidden, because its field has a known name. In the first one, a password stands in plain text. Our test function plays a database library here, which has put it into the text of the error, and no list of field names finds it there. Three things help:"),
      steps(
        "Do not write secrets into texts that can become errors. Give a password to the library as its own parameter, not inside a connection address.",
        "Search your logs regularly for the form of your secrets. A scanner for secrets can read logs, too.",
        "Limit who can read logs, and delete old ones.",
      ),
      text("And remember where the log is shown. A page for staff that displays log lines needs the encoding of lesson 12. The lines contain text from strangers."),
      heading("Time as an answer"),
      text("Some differences are only in the time. A known name is checked against a slow hash, an unknown one is not (lesson 3). A page comes from the cache if somebody has read it before. A search with a hidden result takes longer. Decide where it matters: names of members, secret codes, existence of files. There, do the same work in both cases, or put the work into a queue. Compare secrets with `hmac.compare_digest`. For the rest, small differences are not worth the effort."),
      heading("Encrypted values and helpful errors"),
      text("A program gives out an encrypted text and gets it back later. If it answers \"wrong padding\" for one changed text and \"unknown member\" for another, the difference can be used to read the text without the key. This was a famous flaw in several frameworks. The repair has two halves: encryption that notices each change, such as AES-GCM, and one single answer for every failure."),
      text("Look also for functions that decrypt a value and show it, for example in an error text: \"Cannot find file X\". If the same key is used elsewhere, this function reads all other secrets. One key for each purpose."),
      heading("Small things worth doing"),
      list(
        "Switch debug mode off in the live system, and test it. In many frameworks, it is a single setting.",
        "Remove comments during the build. Do not upload `.map` files.",
        "Show only the last four digits of a card or an account.",
        "Send `Cache-Control: no-store` with private pages.",
        "Hide version numbers. It is quick and of small value: a program that tries everything does not read them. It never replaces an update.",
      ),
      heading("Traces in the log"),
      list(
        "The number of `fault` events for each route. The normal value should be near zero. Then every single one can be read.",
        "Many different faults from one member in a short time. Somebody is trying unusual values. This is one of the best early signs.",
        "Requests for addresses that only a leaked detail could have told.",
      ),
    ],
    check: {
      question: "Which design keeps a new secret column out of the answers?",
      options: ["Remove `password` before sending", "Encrypt the answer once more", "Trust that the page does not show it", "Name the fields that may be sent"],
      answer: 3,
      why: "With a list of allowed fields, a new column stays inside until somebody adds it on purpose.",
    },
  },
  {
    slug: "the-native-parts-below-your-program",
    title: "The native parts below your program",
    summary: "Read a small C function with a missing length check, let the compiler's tools find it, and decide how to live with native libraries.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Java and Python check each access to a list. If you ask for element 20 of 10, you get an exception. C and C++ do not check. They read or write whatever lies there. A mistake of this kind can show foreign data, stop the program, or, in the worst case, let a stranger run code."),
      text("\"We write in Java, so this is not our problem\" is only half true. Below your program, there are native parts: libraries for pictures, fonts, video and compression, the database driver, the web server, the runtime itself. And they often work with files from strangers."),
      heading("A length from a stranger"),
      text("The library has a card reader. It sends one byte with the length and then the name. The function copies the name into a space of 16 bytes: 15 letters and a zero that marks the end of a text in C."),
      code("label.c", `
#include <stdint.h>
#include <stdio.h>
#include <string.h>

/* A card reader sends: one byte with the length, then the name. */
#define NAME_MAX_LEN 15

int read_name_weak(const uint8_t *msg, size_t got, char out[NAME_MAX_LEN + 1]) {
    (void)got;                          /* the real length is ignored */
    size_t len = msg[0];                /* a stranger decides */
    memcpy(out, msg + 1, len);
    out[len] = '\\0';
    return (int)len;
}

int read_name(const uint8_t *msg, size_t got, char out[NAME_MAX_LEN + 1]) {
    out[0] = '\\0';
    if (got < 1) return -1;
    size_t len = msg[0];
    if (len > got - 1) return -1;       /* says more than it brought */
    if (len > NAME_MAX_LEN) return -1;  /* more than we have room for */
    memcpy(out, msg + 1, len);
    out[len] = '\\0';                    /* room for this was planned */
    return (int)len;
}`),
      text("The weak function believes the first byte. Two things can go wrong:"),
      list(
        "The number is larger than the space `out`. Then `memcpy` writes over whatever lies behind it. This is a buffer overflow.",
        "The number is larger than what really arrived. Then the function reads beyond the message and gives out bytes that belong to somebody else. Nothing crashes. This silent kind is the harder one to notice.",
      ),
      text("The safe function compares the length with both: with what has come, and with the space that is there. Note `got - 1`. The line before makes sure that `got` is at least 1. Without it, 0 minus 1 would become a giant number, because `size_t` knows no negative values."),
      text("Exactly one byte too many is a classic, too. Whoever forgets the zero at the end writes it one place behind the space. The test with 15 and 16 letters is there for this reason. `strncpy` has the opposite trap: if the text fills the whole space, it writes no zero at all. A later reader then runs on into the next data in memory, perhaps the form of another visitor."),
      heading("Let the tools search"),
      text("Do not look for such mistakes with your eyes only. The compilers gcc and clang can build a program that watches every access. The options are called AddressSanitizer and UndefinedBehaviorSanitizer."),
      code("test_label.c", `
#include "label.c"
#include <assert.h>
#include <stdlib.h>

#ifdef WEAK
#define read_name read_name_weak
#endif

int main(void) {
    char out[NAME_MAX_LEN + 1];
    assert(read_name((const uint8_t *)"\\x04Lena", 5, out) == 4 && strcmp(out, "Lena") == 0);
    assert(read_name((const uint8_t *)"\\x00", 1, out) == 0);
#ifndef WEAK
    assert(read_name((const uint8_t *)"\\x05Lena", 5, out) == -1);
    assert(read_name((const uint8_t *)"\\x0f" "123456789012345", 16, out) == 15);
    assert(read_name((const uint8_t *)"\\x10" "1234567890123456", 17, out) == -1);
    assert(read_name((const uint8_t *)"", 0, out) == -1);
#endif
    srand(7);
    for (int i = 0; i < 1000000; i++) {
        size_t got = rand() % 40;
        uint8_t *msg = malloc(got ? got : 1);      /* exactly as large as needed */
        for (size_t k = 0; k < got; k++) msg[k] = rand() % 256;
        if (got && rand() % 2) msg[0] = rand() % 40;
        int len = read_name(msg, got, out);
        assert(len >= -1 && len <= NAME_MAX_LEN);
        free(msg);
    }
    puts("one million messages, all well");
}`),
      code("Build and run, first safe, then weak", `
F="-std=c17 -g -Wall -Wextra -fsanitize=address,undefined"
gcc $F test_label.c -o safe && ./safe
gcc $F -DWEAK test_label.c -o weak && ./weak`),
      code("Output, shortened", `
one million messages, all well
ERROR: AddressSanitizer: stack-buffer-overflow
WRITE of size 28
    #1 read_name_weak label.c:11
    #2 main test_label.c:25
  [32, 48) 'out' (line 10) <== Memory access at offset 48 overflows this variable`),
      text("The second half of the test sends random messages. This is called fuzzing. The tool names the function and the line. Each message has its own `malloc` of exactly the right size, so that reading one byte too far is noticed as well. Run such tests only against a copy on your computer: a hit ends the program."),
      text("Real fuzzers such as libFuzzer or AFL++ watch which paths an input opens and build new inputs from it. For a function that reads foreign files, let one run over night."),
      heading("Numbers that are too small"),
      code("num.c", `
#include <stdio.h>
int main(void) {
    unsigned len = 65535;
    unsigned short need = len + 1;      /* 65536 does not fit into 16 bits */
    int asked = -1;
    size_t as_size = (size_t)asked;     /* minus one becomes the largest number */
    printf("%hu %zu\\n", need, as_size);
}`),
      text("It prints `0 18446744073709551615`. The first number: 65,536 does not fit into 16 bits, so 0 remains. A program that reserves `need` bytes gets nothing and then copies 65,535 bytes. The second one: minus one, seen as a size, is the largest number of all. A check such as `asked < 100` lets it pass."),
      text("`-Wconversion` warns about the first case. Use `size_t` for all lengths, refuse unreasonable lengths early, and compare before you calculate. Java has the same silent overflow in `int`. `Math.addExact` throws an exception."),
      heading("Text used as a pattern"),
      text("`printf(name)` looks harmless. But the first argument is a pattern, in which `%` has a meaning. If the text comes from outside, the outside controls the function. Write `printf(\"%s\", name)`. The compiler tells you with `-Wformat=2`:"),
      code("The warning", `
fmt.c:2:1: warning: format not a string literal and no format arguments [-Wformat-security]`),
      text("The same idea exists in milder form elsewhere: a text from outside as the pattern of `String.format`, of a regular expression or of a page template. Patterns belong to you."),
      heading("Living with native libraries"),
      text("You will not check the picture library yourself. You can limit what it is able to do:"),
      steps(
        "Know what you have. Your list of components, the SBOM, must contain the native libraries, also those inside the base image of your container.",
        "Update quickly. Flaws of this kind are published regularly, and updates of the base image repair most of them.",
        "Check before the call: size of the file, width and height, kind of file. Refuse formats that you do not need.",
        "Do the work in a separate process with few rights, without network, with a limit on memory and time. If it falls, the web application lives on.",
        "For new native code, choose a language that checks memory, such as Rust, or stay in Java or Python.",
      ),
      text("Operating systems and compilers add walls: random places in memory, a check value before the return address, memory that cannot be executed. Leave them switched on. They make a hole harder to use, and they do not close it."),
      note("A crash after odd input is a security fault until somebody proves the opposite. \"It only crashes\" is no reason to wait."),
      heading("Traces in the log"),
      list(
        "A worker process that ends with signal 11 (segmentation fault) or 6 (abort). The web server starts a new one, and nobody notices. Count these events.",
        "The same upload just before each crash. Keep the file for the search, and do not open it with the same library on your own computer.",
        "Crashes at changing places, long after the odd request. Damaged memory often shows only when it is used again. So look at the requests of the last minutes, and not only at the last one.",
      ),
    ],
    check: {
      question: "The safe function checks `len > got - 1`. Which harm does this prevent?",
      options: ["Writing beyond the space `out`", "Reading bytes behind the message, which may belong to somebody else", "A name with forbidden letters", "A message that arrives twice"],
      answer: 1,
      why: "The space `out` is protected by the comparison with `NAME_MAX_LEN`. The comparison with `got` protects against giving out foreign memory.",
    },
  },
  {
    slug: "many-customers-in-one-system",
    title: "Many customers in one system",
    summary: "Keep customers apart who share one program, with a rule inside PostgreSQL that still holds when a query forgets to ask.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Two music schools like the library program and rent it: Hill and River. Both use the same server and the same database. This is called multi-tenancy, and each customer is a tenant. Now a mistake does not show Lena's loan to Omar. It shows a whole school to another one."),
      heading("Three ways to share"),
      list(
        "One database for each school. The strongest wall and the most work: each change of the tables must run in all of them.",
        "One schema for each school in one database. In the middle.",
        "Common tables with a column `school`. Cheap and usual. Everything depends on each query having the condition `where school = ...`.",
      ),
      text("The third way fails sooner or later. Somebody writes a report in a hurry and forgets the condition. So we give the task to the database."),
      heading("Row level security"),
      text("PostgreSQL can add a rule to a table. It then adds the condition to every query by itself."),
      code("schools.sql", `
create role desk login password 'local' nosuperuser nobypassrls;
create table loans(
  id     int generated always as identity primary key,
  school text not null,
  item   text not null
);
insert into loans(school, item) values ('hill', 'cello'), ('hill', 'oboe'), ('river', 'flute');

alter table loans enable row level security;
alter table loans force row level security;        -- also for the owner of the table
create policy own_school on loans
  using      (school = current_setting('app.school', true))   -- which rows are visible
  with check (school = current_setting('app.school', true));  -- which rows may be written
grant select, insert, update, delete on loans to desk;`),
      list(
        "The program connects as `desk`. It is not a superuser, and it does not own the table. Superusers and roles with `bypassrls` are not held by such rules, and an owner only with `force`.",
        "`current_setting('app.school', true)` reads a value that the program sets for the running transaction. If it was never set, the result is null, the comparison is not true, and no row is visible. Forgetting closes the door.",
        "`using` decides which rows are visible, and `with check` which rows may be written.",
      ),
      heading("Try to break it"),
      code("test_schools.sql", `
\\echo 1. no school set
select count(*) from loans;

\\echo 2. hill asks for everything
begin;
select set_config('app.school', 'hill', true);     -- true: only for this transaction
select id, item from loans;
\\echo 3. hill tries to change a row of river
update loans set item = 'gone' where id = 3;
\\echo 4. hill tries to write a row for river
insert into loans(school, item) values ('river', 'tuba');
rollback;

\\echo 5. after the transaction the setting is gone
select count(*) from loans;`),
      text("Start the database in a container that only your own computer can reach. Run the first file as the administrator and the second as the program would."),
      code("Start, prepare, try", `
docker run -d --name schools -e POSTGRES_PASSWORD=local -p 127.0.0.1:55439:5432 postgres:18-alpine
export PGPASSWORD=local
psql -h 127.0.0.1 -p 55439 -U postgres -f schools.sql
psql -h 127.0.0.1 -p 55439 -U desk -d postgres -f test_schools.sql
docker rm -f schools                 # when you have finished`),
      code("Result, shortened", `
1. no school set
     0
2. hill asks for everything
  1 | cello
  2 | oboe
3. hill tries to change a row of river
UPDATE 0
4. hill tries to write a row for river
ERROR:  new row violates row-level security policy for table "loans"
5. after the transaction the setting is gone
     0`),
      text("As the superuser, `select count(*)` gives 3. So all rows are there, and `desk` never saw the third."),
      text("Case 5 is important for programs with a connection pool. Connections are used again for the next visitor. The `true` in `set_config` binds the value to the transaction. With `false`, the next visitor could inherit the school of the last one."),
      text("The program must take the school from the login on the server, never from a field or a header of the request."),
      heading("Everything else that is shared"),
      text("The database is only one place. Walk through the others and ask: \"Where is the school in this?\""),
      list(
        "Cache: the key must contain the school, `hill:report:2026` and not `report:2026`.",
        "Files: a folder or a bucket for each school, and a check in the program. Links to files with a signature should live for minutes, not for years.",
        "Search index, queues, exports, backups.",
        "Numbers: if invoice numbers count over all schools, River can see how busy Hill is.",
        "Functions inside the database that all schools use. A function marked `security definer` runs with the rights of its owner, so it must check the school itself.",
        "Texts and templates that a school writes itself: for the program and for your staff, this is text from strangers.",
        "Limits from lesson 16: one school must not use up everything.",
      ),
      text("A test for this has the same form as the table in lesson 7. Create two schools with the same data, and let the user of one ask for each number of the other."),
      heading("Neighbours on the same machine"),
      text("If customers bring their own programs, the wall must be in the operating system: a separate user, container or virtual machine for each, separate database accounts, no common folder. Programs of different customers should not run below one domain, because they can set cookies for each other. That is why large hosting services give each customer a name under a domain that browsers treat as a border."),
      heading("Parts that trust each other"),
      text("An application has layers: web server, program, database, perhaps ten services. Often, the inner ones believe everything that the outer ones say. Then the weakest layer decides about all."),
      list(
        "Each service checks the request itself: who is asking, and may this person do it?",
        "Each has its own account with few rights. A program that shows pictures needs no access to invoices.",
        "Each keeps its files to itself. If database and web program share one machine, a hole for reading files in the program must not reach the files of the database.",
        "Each log names the person. The log of a database knows only the account of the program. Send the number of the request along, for example in `application_name`, so that both logs can be joined.",
        "The key for encrypted fields does not lie beside the data. A key service gives it out, and it writes a log.",
        "Networks allow only the ways that are needed. The database accepts connections from the program and from nobody else, and opens none itself.",
      ),
      text("Ask for each part: \"If this one belongs to a stranger tomorrow, what can they reach?\" The answer should be short."),
      heading("In the cloud"),
      text("You rent machines by commands. So whoever has the commands has the machines."),
      list(
        "The console of the cloud is the most valuable login of all. Demand passkeys or hardware keys, few administrators, and an alarm for each use of the main account.",
        "Programs get roles with keys that live for hours. No long-lived key in a file.",
        "Storage: block public access for the whole account, and open single buckets with a reason.",
        "Machines from one image share what is in the image. Host keys, machine numbers and random secrets must be made at the first start and not be baked in.",
        "The provider protects the building and the machines. Your settings, rights and data remain your task.",
      ),
      heading("Traces in the log"),
      text("Write the school into each log line, taken from the login. Then a simple search finds lines where the school of the member and the school of the object differ. This number must be zero. Watch the errors with \"row-level security policy\" as well: the program tried to write into a foreign school. The wall held, but the program has a fault."),
    ],
    check: {
      question: "The program sets the school with `set_config('app.school', 'hill', false)` and gives the connection back to the pool. What can happen?",
      options: ["The rule is switched off for ever", "The database refuses the next query", "The next visitor may work with the school of the last one", "The value is stored in the table"],
      answer: 2,
      why: "With `false`, the value stays with the connection. With `true`, it ends with the transaction.",
    },
  },
  {
    slug: "a-server-that-offers-little",
    title: "A server that offers little",
    summary: "Harden a small web server and prove with a test that hidden files, unknown methods, unknown names and version numbers are gone.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("The best program does not help if the server in front of it gives away the backup. A server comes with settings that should make the first hour easy. Many of them have to go before the first real visitor arrives. In the OWASP list of 2025, wrong settings stand in second place."),
      heading("What a fresh server often brings along"),
      list(
        "An administrator with a known password, such as `admin` and `admin`. Lists of these are public.",
        "Example programs, a manual, a status page, a console.",
        "A list of all files if a folder has no start page.",
        "Methods that nobody uses. Old extensions for file sharing add more, such as `PUT` and `MOVE`.",
        "An answer for every host name, also for foreign ones.",
        "The work of a proxy that also forwards requests to other sites.",
        "The version in each answer.",
      ),
      text("Do not ask \"what must I switch off?\" but \"what do I need?\". Everything else is closed. A list of forbidden methods or addresses always has a gap. A known example is a console whose rule asked for a password on `GET` and `POST`. `HEAD` was not named, so it passed and ran the same code."),
      heading("A small configuration"),
      code("library.conf for nginx", `
server_tokens off;                        # no version in headers and error pages
limit_req_zone $binary_remote_addr zone=all:10m rate=20r/s;

server {                                  # every name that we do not know
    listen 8080 default_server;
    server_name _;
    return 444;                           # nginx closes the line without an answer
}
server {
    listen 8080;
    server_name library.example;
    root /srv/public;
    autoindex off;                        # no list of files
    client_max_body_size 1m;
    limit_req zone=all burst=40 nodelay;
    add_header X-Content-Type-Options nosniff always;
    add_header Content-Security-Policy "default-src 'self'; frame-ancestors 'none'" always;

    location ~ /\\. { return 404; }        # hidden files such as .git and .env
    location ~* \\.(bak|old|orig|sql|zip|map)$ { return 404; }
    location / {
        limit_except GET { deny all; }    # nginx includes HEAD in GET
        try_files $uri $uri/ =404;
    }
}`),
      list(
        "The first `server` block catches all unknown names. This closes several doors: programs that search by number for open servers, and foreign names that point to your address (lesson 15).",
        "Hidden files and leftovers have their own rules. But the better protection is a build that copies only the needed files into the image. The rule is the second wall.",
        "`limit_except GET` closes everything except reading. For a program that takes forms, name the methods at each address.",
        "`always` sends the headers with error pages, too.",
      ),
      text("One trap in nginx: if a `location` has an `add_header` of its own, it does not inherit those from the level above. So a new block with one header loses all the others. Newer versions have the line `add_header_inherit merge;`, which keeps both. I tried both ways with version 1.29.8."),
      heading("Test the running server"),
      text("Settings are read by people and understood by programs, and the two do not always agree. So test the behaviour and not the file."),
      code("test_server.py", `
import http.client, os, unittest

PORT = int(os.environ.get("PORT", "8020"))         # always our own computer

def ask(method, path, host="library.example"):
    line = http.client.HTTPConnection("127.0.0.1", PORT, timeout=5)
    try:
        line.request(method, path, headers={"Host": host})
        answer = line.getresponse()
        return answer.status, {k.lower(): v for k, v in answer.getheaders()}, answer.read()
    finally:
        line.close()

class ServerTest(unittest.TestCase):
    def test_the_page_works_and_has_its_headers(self):
        status, headers, body = ask("GET", "/")
        self.assertEqual((status, b"library" in body), (200, True))
        self.assertEqual(headers.get("x-content-type-options"), "nosniff")
        self.assertIn("frame-ancestors", headers.get("content-security-policy", ""))

    def test_no_version_number(self):
        for path in ("/", "/not-there"):
            _, headers, body = ask("GET", path)
            self.assertNotRegex(headers.get("server", "") + body.decode(), r"\\d+\\.\\d+")

    def test_only_reading_methods(self):
        for method in ("POST", "PUT", "DELETE", "TRACE", "OPTIONS", "MOVE", "NEW"):
            with self.subTest(method):
                self.assertIn(ask(method, "/index.html")[0], (403, 404, 405))

    def test_no_lists_and_no_leftovers(self):
        for path in ("/docs/", "/.git/config", "/.env", "/prices.csv.bak", "/PRICES.CSV.BAK"):
            with self.subTest(path):
                self.assertIn(ask("GET", path)[0], (403, 404))

    def test_unknown_names_get_nothing(self):
        for host in ("other.example", "127.0.0.1", "localhost"):
            with self.subTest(host), self.assertRaises(http.client.RemoteDisconnected):
                ask("GET", "/", host)

if __name__ == "__main__":
    unittest.main()`),
      text("Start the server in a container. The part `127.0.0.1:` makes it reachable only from your computer."),
      code("Make a small site, start it and test", `
mkdir -p public/docs public/.git
echo '<h1>library</h1>' > public/index.html
echo x | tee public/docs/a.txt public/prices.csv.bak public/.git/config
docker run -d --name library-web -p 127.0.0.1:8020:8080 \\
  -v "$PWD/library.conf:/etc/nginx/conf.d/default.conf:ro" \\
  -v "$PWD/public:/srv/public:ro" nginx:1.29-alpine
python3 -m unittest
docker rm -f library-web             # when you have finished`),
      text("All five tests pass. For comparison, I started a second server with only three settings, one of them `autoindex on`, and ran the same tests:"),
      code("A server with a comfortable configuration, shortened", `
FAIL: test_no_lists_and_no_leftovers [/docs/]            200 not found in (403, 404)
FAIL: test_no_lists_and_no_leftovers [/.git/config]      200 not found in (403, 404)
FAIL: test_no_lists_and_no_leftovers [/prices.csv.bak]   200 not found in (403, 404)
FAIL: test_no_version_number                             'nginx/1.29.8'
FAIL: test_the_page_works_and_has_its_headers
FAIL: test_unknown_names_get_nothing [other.example]
Ran 5 tests in 0.013s
FAILED (failures=8)`),
      text("A folder `.git` on a server holds the whole history of the source, including the password that was removed last year. This happens when somebody publishes by copying the project folder."),
      text("With another address in `ask`, run this test after each release against your live server as well, since a setting can change without a release. It sends only a few harmless requests to your own server."),
      heading("Two readers, two opinions"),
      text("Often, one part checks and another part acts: a filter in front, a proxy, the program behind. If they read the same request differently, the check is worthless."),
      list(
        "The filter decodes `%2e` once and the program a second time.",
        "The filter compares capital letters exactly, and the file system does not.",
        "The filter knows the address `/admin`, and the program also accepts `/admin/` or `/Admin`.",
        "Two headers contradict each other about the length of the body, and the two parts see a different end of the request. Use HTTP/2 between them, or let the front refuse such requests, and keep both up to date.",
      ),
      text("The rule: the part that acts must decide. The program checks the rights itself, whatever the proxy has done before."),
      heading("A filter in front"),
      text("A web application firewall, WAF, compares requests with patterns of known attacks. It is useful to win a few days when a flaw becomes known and the update is not ready. But it does not know your rules. It sees nothing wrong when Omar asks for loan 1, when an amount is negative, or when a script in the page uses the part after `#`. Do not call a hole closed because the filter stops today's test."),
      heading("Staying up to date"),
      steps(
        "List what runs: server, runtime, libraries, base image, also servers hidden inside other products.",
        "Subscribe to the security notices of each.",
        "Rebuild the image every week, even without changes of your own.",
        "Decide beforehand how fast you react. Holes in reachable parts are closed within days.",
        "Replace what gets no more updates.",
      ),
      heading("Traces in the log"),
      text("In my test, nginx wrote the requests for unknown names with status 444. In a public server, these are thousands a day, mostly from programs that try everything. Do not raise an alarm for each. Look instead at what answered with 200:"),
      list(
        "a success for an address that is not on your map from lesson 2",
        "a method that you do not use",
        "a new outgoing connection from the server",
      ),
    ],
    check: {
      question: "A rule demands a login for `GET` and `POST` at `/console`. What is the problem?",
      options: ["The rule is too strict", "`POST` needs no login", "The address is too short", "Other methods, such as `HEAD`, are not covered and may run the same code"],
      answer: 3,
      why: "Write the rule for all methods and open single ones. What nobody has named is closed then.",
    },
  },
  {
    slug: "reading-code-with-a-stranger-in-mind",
    title: "Reading code with a stranger in mind",
    summary: "Review source code in three passes, let a small checker of your own find the simple cases, and explain why each finding matters.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Tests from outside see what a program does. Reading the source shows why, and it shows doors that open only in rare cases. Both belong together: some holes jump at you in the code and hardly show from outside, others are the reverse."),
      text("Nobody can read 200,000 lines with care. So you need an order."),
      heading("Pass 1: follow the input"),
      text("Start with the map from lesson 2. For each route, follow every value from the request to its end. On the way, write down who changes it, who checks it, and where it goes: database, page, file, other service, log."),
      text("Watch the order. A value that is checked and then changed is unchecked again. This includes decoding, cutting, and turning into small letters."),
      code("Checked too early", `
name = form["file"]
if "/" in name: refuse()
name = unquote(name)          # now it may contain a slash`),
      heading("Pass 2: search for the dangerous ends"),
      text("The second pass goes the other way. Search for functions that do something powerful, and ask where their arguments come from. A small program can do the first round. This one uses the module `ast`. It turns Python source into a tree of calls and names, so it does not stumble over spaces or line breaks as a text search does."),
      code("look.py", `
import ast, pathlib, sys

QUERIES = {"execute", "executemany", "executescript"}
RULES = {
    "eval": "runs text as code", "exec": "runs text as code",
    "os.system": "uses a shell", "pickle.loads": "builds any object from bytes",
    "random.choice": "not for tokens, use secrets", "random.randint": "not for tokens, use secrets",
    "hashlib.md5": "too weak for passwords and signatures",
}

def name(node):                                    # turns the call a.b(...) into "a.b"
    if isinstance(node, ast.Name): return node.id
    if isinstance(node, ast.Attribute): return f"{name(node.value)}.{node.attr}".lstrip(".")
    return ""

def glued(node):                                   # a text that is put together
    if isinstance(node, ast.JoinedStr):
        return any(isinstance(part, ast.FormattedValue) for part in node.values)
    if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Mod)):
        return not isinstance(node.left, ast.Constant) or not isinstance(node.right, ast.Constant)
    return isinstance(node, ast.Call) and name(node.func).endswith("format")

def look(source, file="?"):
    found = []
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Call):
            called = name(node.func)
            if called.split(".")[-1] in QUERIES and node.args and glued(node.args[0]):
                found.append((node.lineno, "query put together from pieces"))
            if called in RULES:
                found.append((node.lineno, f"{called}: {RULES[called]}"))
            for word in node.keywords:
                if word.arg == "shell" and getattr(word.value, "value", None) is True:
                    found.append((node.lineno, "shell=True"))
                if word.arg == "verify" and getattr(word.value, "value", None) is False:
                    found.append((node.lineno, "certificate check is switched off"))
        if isinstance(node, ast.ExceptHandler) and all(isinstance(s, ast.Pass) for s in node.body):
            found.append((node.lineno, "error is swallowed"))
    lines = source.splitlines()
    def reason(n):                                 # on the same line or on the one above
        return any("# checked:" in line for line in lines[max(0, n - 2):n])
    return [(file, n, text) for n, text in sorted(found) if not reason(n)]

if __name__ == "__main__":
    results = [hit for folder in sys.argv[1:] for path in sorted(pathlib.Path(folder).rglob("*.py"))
               for hit in look(path.read_text(encoding="utf-8"), str(path))]
    for file, line, text in results: print(f"{file}:{line}: {text}")
    sys.exit(1 if results else 0)`),
      code("test_look.py", `
import unittest
from look import look

class LookTest(unittest.TestCase):
    def hits(self, source): return [text for _, _, text in look(source)]

    def test_glued_queries(self):
        for source in ("db.execute('select ' + word)", "db.execute(f'select {word}')",
                       "db.execute('select %s' % word)", "db.execute('select {}'.format(word))"):
            self.assertEqual(self.hits(source), ["query put together from pieces"], source)

    def test_bound_queries_are_quiet(self):
        self.assertEqual(self.hits("db.execute('select * from t where id = ?', (n,))"), [])

    def test_a_reason_silences_the_line(self):
        self.assertEqual(self.hits("db.execute(f'{S[w]}')  # checked: fixed table S"), [])
        self.assertEqual(self.hits("# checked: fixed table S\\ndb.execute(f'{S[w]}')"), [])

    def test_others(self):
        self.assertEqual(len(self.hits("run(x, shell=True)\\nget(u, verify=False)\\neval(x)")), 3)

if __name__ == "__main__":
    unittest.main()`),
      text("I ran it over the programs of this course:"),
      code("Result", `
08/shelf.py:12: query put together from pieces
08/shelf.py:21: query put together from pieces
08/shelf.py:29: query put together from pieces
11/test_orders.py:54: error is swallowed`),
      text("Line 12 is the weak search. It is a real hole. Lines 21 and 29 are safe, because only our own text enters, but it takes a person to see that. They deserve a comment such as `# checked: fixed table SORT` on the same line or above it. It silences the report and gives the reason. Line 54 is a test that expects refusals."),
      text("So one of four was a hole. That is a normal share. A finding is a question and not a verdict."),
      text("For real projects, use grown tools, such as Semgrep, CodeQL or SpotBugs with its security rules. They also follow a value through several functions. Your own small checker is still worth it for rules that only your project has, for example \"every query on `loans` goes through the function `loan`\"."),
      heading("Words worth a search"),
      list(
        "Java: `Statement` joined with `+`, `Runtime.exec`, `new File(` with a value from the request, `sendRedirect`, `readObject`, `new Random(`, `printStackTrace`.",
        "JavaScript: `innerHTML`, `document.write`, `eval`, `dangerouslySetInnerHTML`.",
        "C: `strcpy`, `sprintf`, `memcpy` with a length from outside, `printf(` with a variable.",
        "Everywhere: `TODO`, `temporary`, `hack`, `should never happen`, `password =`. Comments of tired people are honest.",
        "Comparisons with a fixed text in the login. A name that always gets in was perhaps meant for tests.",
      ),
      heading("Pass 3: read the critical parts line by line"),
      text("Some mistakes have no signature. Read these parts completely: login and recovery, sessions, the decision about rights, payments, everything written by hand around encryption, and calls to other systems."),
      text("A Java example. It is short, and it has two faults:"),
      code("What is wrong here?", `
public class Greeting extends HttpServlet {
    private String name;                                    // one servlet, many threads
    protected void doGet(HttpServletRequest q, HttpServletResponse r) throws IOException {
        name = q.getParameter("name");
        if (name == null) name = (String) q.getSession().getAttribute("name");
        r.getWriter().println("<p>Hello " + name + "</p>");
    }
}`),
      text("The first fault is known from lesson 12: text goes into the page without encoding. The second one is quiet. The server creates one object of this class and uses it for all requests at the same time. Between the assignment and the output, another thread can change `name`. Then Lena sees Omar's name. With a name, this is embarrassing. With an account number, it is a leak. From outside, a tester hardly ever hits this moment. In the source, one word is enough: a field in a servlet or in a Spring controller that changes for each request. Make it a local variable."),
      heading("Questions for each function"),
      steps(
        "What does the author take for granted, and who guarantees it?",
        "What happens if a value is missing, empty, sent twice, very long or negative?",
        "What happens in the `catch`? Does it end in \"no\"?",
        "Does a rare branch miss a check that the usual branch has?",
        "Who else calls this function?",
      ),
      text("The fourth question finds much. Tests follow the usual branch. A form of type 3 that is printed without encoding stays hidden, because all tests used type 1."),
      heading("Traces for later"),
      text("A review should leave something behind. For each finding, write the place, the effect, the way to see it on a test copy, and the repair. Then search for the same pattern in the whole project, and add a rule or a test so that it cannot return. Also ask for the log: would you have noticed if somebody had used this hole? If not, add the missing line to the log as part of the repair."),
    ],
    check: {
      question: "The checker reports a query with an f-string. Only a value from a fixed dictionary of your own is put in. What do you do?",
      options: ["Delete the rule from the checker", "Nothing, the report will be ignored", "Write the reason next to the line, so that it is silenced and explained", "Replace the f-string by `+`"],
      answer: 2,
      why: "A line with a reason can be checked again later. A rule that is removed misses the next real case.",
    },
  },
  {
    slug: "a-security-check-of-your-own-site",
    title: "A security check of your own site",
    summary: "Put the whole course into one repeatable check with a fixed order, honest limits and a report, and practise on a function with ten faults.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You now know the single weaknesses. This last lesson puts them into an order that you can repeat twice a year and before each large release."),
      heading("Before you begin"),
      list(
        "Write down what is tested: which addresses, which accounts, from when to when. If the site runs on rented servers or uses services of others, read their rules for tests. For everything that is not yours, you need the written permission of the owner, as said in lesson 1.",
        "Use a test copy with invented data. Make a backup. A test can delete things.",
        "Tell the people who watch the alarms. Or better, tell only one of them, and see whether the others notice.",
        "Prepare accounts: two members, one person for each other role, and one member in a second school.",
      ),
      heading("The order"),
      steps(
        "Map. Compare the list of routes, files and inputs with the agreed one (lesson 2).",
        "Client. Send each changing request once without the page, with values that the page forbids (lesson 1).",
        "Login and recovery. Same answer and same time for known and unknown names, limits, links that work once (lessons 3 to 5).",
        "Sessions. New token at login, dead token after logout, two time limits, cookie settings (lesson 6).",
        "Rights. The complete table, including the second member and the second school (lessons 7 and 19).",
        "Values. One awkward, honest text in every input: `O'Brien`, `Duo <A&B>`, `100%`, `--version`, a line break, 5,000 letters, minus one (lessons 8 to 12).",
        "Rules. Steps in the wrong order, twice, at the same moment, with an extra field (lesson 11).",
        "Browser. Policy, foreign requests, frames, redirects, CORS (lessons 13 to 15).",
        "Machines. Limits on every door, also on the phone interface (lesson 16).",
        "Silence. Cause errors and read the answers (lesson 17).",
        "Below. Server test, updates, native parts, database account (lessons 18 to 20).",
        "Source. The three passes over what is new (lesson 21).",
      ),
      text("If something odd happens, note it and go on. Two small oddities often belong together. A page that shows a member's own unencoded text only to this member looks harmless. If somebody else can change that text because a right is missing, the two together are serious."),
      text("Change only one thing at a time. If you send ten odd values in one request and it fails, you do not know which one it was."),
      heading("What tools do and do not do"),
      text("A scanner such as ZAP follows links, sends many values and compares the answers. It is good at things with a signature: missing headers, known versions, simple injection. It cannot know that Omar must not see loan 1, that a discount should have gone, or that a token follows a recipe."),
      list(
        "Let it log in, and check that it stays logged in. Otherwise, it tests your login page for an hour.",
        "Exclude logout and everything that deletes or sends mail, even on the copy.",
        "A tool that looks into HTTPS traffic adds its own certificate to the browser. Use a separate browser profile, and remove the certificate afterwards.",
        "\"No findings\" means: this tool found nothing. It is no proof.",
      ),
      text("Most of the order above consists of tests that you have already written during this course. They run with each change. The check by hand is for what is new and what no test understands."),
      heading("The report"),
      text("One finding, one page. People who decide must understand the first two lines, and people who repair the rest."),
      code("A finding", `
Title     Members can read loans of other members
Effect    Names and addresses of all 1,200 members, after a normal login
Where     GET /loans/{id}, also in the export
See it    Test copy, log in as omar, open loan 1, which belongs to lena
Cause     The query does not contain the owner
Repair    Use the function loan(), and add a line to the table of rights
Noticed?  No line in the log. Refusals are logged from now on
Urgency   Today`),
      text("Order by what can happen and how easily, not by how clever it was. Say also what you did not test. After the repair, test again, and keep the test."),
      heading("If a hole was already used"),
      text("Do not start by cleaning up. First keep the logs and a copy of the machine, then close the door, then replace all secrets that could be reached. Tell the person responsible for data protection at once. In the European Union, the authority must in many cases be told within 72 hours after you became aware of it."),
      text("Give strangers a way to tell you about holes: a mail address in the file `/.well-known/security.txt`, and a friendly answer without threats."),
      heading("Practice: ten faults in one function"),
      text("Read this function, and write down for each letter what is wrong and how to repair it. The answers are in the first exercise."),
      code("invoice.py, please do not use", `
import hashlib, json, subprocess, time

def save_invoice(db, request, session):
    form = request.form
    if form.get("role") != "guest":                                       # A
        user = form["user"]                                               # B
    amount = float(form["amount"])                                        # C
    db.execute(f"insert into invoices(member, amount, note) "             # D
               f"values ('{user}', {amount}, '{form['note']}')")
    number = db.execute("select max(id) from invoices").fetchone()[0]     # E
    link = hashlib.md5(str(time.time()).encode()).hexdigest()             # F
    subprocess.run(f"make-pdf {number} {form['title']}", shell=True)      # G
    try:
        db.execute("insert into log values (?)", (json.dumps(dict(form)),)) # H
    except Exception:
        pass                                                              # I
    return f"<h1>Saved: {form['title']}</h1><a href=/files/{link}.pdf>PDF</a>"  # J`),
      text("Our checker from lesson 21 finds four of the places: the query, the weak link, the shell and the swallowed error. The other six need you."),
      note("Security is not a state that you reach. It is a habit: a small question for each change. What if somebody sends something else?"),
    ],
    check: {
      question: "A scanner ran for two hours over your site and reports nothing. What do you know?",
      options: ["The site is secure for this year", "All rights are checked correctly", "This tool found none of the patterns it knows, on the pages it reached", "The source needs no review"],
      answer: 2,
      why: "Tools find signatures. Missing rights, wrong rules and weak ideas have none.",
    },
  },
];
