import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const observabilityInDepthLessons: Lesson[] = [
  {
    slug: "what-your-system-can-tell-you",
    title: "What your system can tell you",
    summary: "Learn what observability means, how it differs from monitoring, and why one more detail in your data is worth so much.",
    level: "beginner",
    minutes: 11,
    body: [
      text("This course starts from zero. You need a little Python to follow the examples, and you can run almost all of them on your own computer. We use one invented business in all lessons: a small company that sells tickets for river ferries through an app."),
      heading("A morning with green charts"),
      text("It is Monday. The support team of the ferry company reports: \"Some people cannot buy tickets. The app just waits.\" You open the charts. Processor: fine. Memory: fine. Average answer time: a little higher than usual. No alarm has fired."),
      text("Everything on the wall is green, and customers are still angry. The charts answer questions that somebody thought of last year. Nobody thought of today's question."),
      heading("Two words"),
      list(
        "Monitoring watches for problems that you already know. Is the disk full? Does the server answer? You choose the questions beforehand, and a machine asks them again and again.",
        "Observability is a property of a system, like speed or safety. It says how well you can find out what happens inside by looking only at what comes out. A system with much of it can answer a question that nobody asked before, without new code.",
      ),
      text("The word is old. Around 1960, engineers who steer machines used it for exactly this: can you work out the inner state of a machine from its measured outputs? If the outputs do not contain the information, no clever person can bring it back."),
      text("Telemetry is the name for these outputs: all data that a program sends about itself."),
      text("Analogy: a car has a warning lamp for low oil. This is monitoring. When the car makes a strange noise only on wet roads and only when it turns left, the lamp does not help. A mechanic then needs records that show speed, steering and weather together."),
      heading("Three questions, each harder than the last"),
      list(
        "Is something wrong? You want to know this before your customers tell you.",
        "Where is it? In which service, on which machine, on which page?",
        "Why does it happen? This is the hardest one. In many teams, only one or two people with years of experience can answer it.",
      ),
      text("A simple test for your own team: can a person who joined three months ago answer the third question with the data alone? If not, the knowledge is in heads and not in the system."),
      heading("See why averages hide the answer"),
      text("Save this as `first.py` and run it with `python3 first.py`. It holds six purchases. Each one is written down as an event: a small set of names and values about one thing that happened."),
      code("first.py: six events and three ways to look at them", `
events = [
    {"user": "u1", "phone": "android", "version": "8.1", "ms": 90},
    {"user": "u2", "phone": "iphone",  "version": "8.1", "ms": 110},
    {"user": "u3", "phone": "android", "version": "8.2", "ms": 2100},
    {"user": "u4", "phone": "iphone",  "version": "8.2", "ms": 95},
    {"user": "u5", "phone": "iphone",  "version": "8.2", "ms": 105},
    {"user": "u3", "phone": "android", "version": "8.2", "ms": 1900},
]

def average(group):
    return round(sum(e["ms"] for e in group) / len(group))

print("all:", average(events))
for field in ("phone", "version"):
    for value in sorted({e[field] for e in events}):
        print(field, value, average([e for e in events if e[field] == value]))

pairs = sorted({(e["phone"], e["version"]) for e in events})
for p, v in pairs:
    print(p, v, average([e for e in events if e["phone"] == p and e["version"] == v]))`),
      code("What it prints", `
all: 733
phone android 1363
phone iphone 103
version 8.1 100
version 8.2 1050
android 8.1 90
android 8.2 2000
iphone 8.1 110
iphone 8.2 100`),
      text("Look at the first number. The average is 733 ms, and nobody waited 733 ms. Four purchases took about a tenth of a second, and two took about two seconds."),
      text("Then look at one field at a time. \"Android is slow\" is half true. \"Version 8.2 is slow\" is half true as well. Only the pair tells the story: Android together with version 8.2. All other pairs are fine."),
      text("You could find this because each event kept both facts together. Had the program stored one average for each phone and one average for each version, the pair would be lost for ever. You cannot calculate it from the two tables."),
      heading("Every new field doubles the ways to ask"),
      text("With two fields, you can look at each alone or at both together. That makes 3 ways. With four fields, there are 15 ways to combine them. With eight, 255. With thirty, more than a thousand million. Each new field can be combined with every field that is there already, so it doubles the number of ways and adds one."),
      text("Two words for this will come back in every lesson:"),
      list(
        "Dimensions are the fields of an event. Many fields: high dimensionality.",
        "Cardinality is the number of different values in one field. \"Paid: yes or no\" has 2. A customer number can have millions, which is high cardinality.",
      ),
      text("Fields with high cardinality look untidy, but they identify things best. \"A person in Europe\" describes many people. \"Customer 48213\" describes one, and you can call them."),
      note("Summing up is a one-way street. From the single events, you can always calculate an average later. From an average, you can never get the events back. So keep the events as long as you can afford it, and sum up when you ask."),
      heading("Who needs what?"),
      text("Observability does not replace monitoring. You need both, for different things."),
      list(
        "For things you did not write, such as disks, routers and databases, simple numbers and thresholds work well. You cannot change what these parts tell you.",
        "For your own code, you decide what it reports. Here, rich events pay off, because this is where your business and most of your changes are.",
      ),
      heading("The way ahead"),
      text("You first build events and traces by hand, because then the standard tools hold no secrets. Next come OpenTelemetry, a method for finding causes, and alarms that look into the future. After that, you open the machine room: storage, sampling and pipelines. The last lessons deal with phones, AI features, teams and money."),
    ],
    check: {
      question: "You stored only the average time per phone type and the average time per version. Now you want the average for Android with version 8.2. What can you do?",
      options: ["Multiply the two averages", "Take the mean of the two averages", "Nothing, because the connection between the two facts was never stored", "Ask the database for a longer period"],
      answer: 2,
      why: "Summed-up numbers have lost which purchase had which phone and which version. Only events that hold both facts together can answer it.",
    },
  },
  {
    slug: "one-wide-event-per-request",
    title: "One wide event for each request",
    summary: "Build a small web server that writes one rich line for every request, and ask it questions with SQL.",
    level: "beginner",
    minutes: 12,
    body: [
      text("In the last lesson, the events were typed by hand. Now a real program writes them."),
      heading("What usual log lines do wrong"),
      text("Many programs write a line whenever something happens:"),
      code("Five lines for one request", `
10:15:02 request from 10.0.0.7
10:15:02 user logged in: mira
10:15:02 looking for seats
10:15:03 seats reserved
10:15:03 done, status 200`),
      text("On your own computer this reads like a story. On a server with 300 requests at the same time, the lines of 300 stories are mixed. Which \"seats reserved\" belongs to Mira? And \"how long did bookings of large groups take?\" needs a search through text and a calculation with two lines that you must first find."),
      text("The better form is one event for each unit of work. A unit of work is one request, one message from a queue, or one run of a job. You collect facts while the work goes on, and write them once, at the end."),
      text("Such an event is called wide when it has many fields. Thirty is a good start, and some teams have several hundred."),
      heading("A server that keeps a diary"),
      text("This server sells seats. It needs nothing but Python. The path `/book/4` books four seats."),
      code("server.py", `
import json, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

STARTED = time.time()

class Booking(BaseHTTPRequestHandler):
    def do_GET(self):
        begin = time.perf_counter()
        event = {                                      # what we know at the start
            "time": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "service": "booking", "version": "8.2", "main": True,
            "request_id": uuid.uuid4().hex, "path": self.path,
            "phone": self.headers.get("X-Phone", "unknown"),
            "uptime_s": round(time.time() - STARTED),
        }
        status = 500                                   # until we know better
        try:
            seats = int(self.path.rsplit("/", 1)[1])   # /book/4
            event["seats"] = seats                     # learned on the way
            t = time.perf_counter()
            for _ in range(seats):                     # one question per seat: slow
                time.sleep(0.02)
            event["db_calls"] = seats
            event["db_ms"] = round((time.perf_counter() - t) * 1000, 1)
            status = 200
        except (ValueError, IndexError) as e:
            status = 400
            event["error_type"] = type(e).__name__
            event["error_code_place"] = "seats-not-a-number"
        finally:                                       # always, also after an error
            event["status"] = status
            event["ms"] = round((time.perf_counter() - begin) * 1000, 1)
            print(json.dumps(event), flush=True)
        self.send_response(status)
        self.end_headers()
        self.wfile.write(b"ok\\n" if status == 200 else b"sorry\\n")

    def log_message(self, *args):                      # no second log line
        pass

ThreadingHTTPServer(("127.0.0.1", 8077), Booking).serve_forever()`),
      text("Read it once more with these four points in mind:"),
      list(
        "The event begins as a normal dictionary. Each part of the code may add what it learns.",
        "The event is written in `finally`. This block runs after success and after an error. Without it, the most interesting requests would leave no trace.",
        "`status` starts with 500. If something unexpected happens, the event tells the truth.",
        "For durations, the code uses `perf_counter`, a clock that never jumps. The normal clock can be set back while your request runs.",
      ),
      text("The sleep stands for a question to a database. The server asks once for each seat. This is a mistake on purpose, and the data will show it."),
      heading("Create some traffic"),
      code("In one terminal the server, in another the customers", `
python3 server.py > events.jsonl

for s in 1 2 30 2 many 1 40; do
  curl -s -H "X-Phone: android" localhost:8077/book/$s
done
curl -s localhost:8077/book/3`),
      text("The file `events.jsonl` now holds eight lines, one for each request. JSON Lines is the name of this format: one JSON object on each line. One of them looks like this, broken here for reading:"),
      code("One request, one event", `
{"time": "2026-12-25T03:25:32Z", "service": "booking", "version": "8.2", "main": true,
 "request_id": "9ba81ad712ee4523b74be67fc8e2b4ab", "path": "/book/30", "phone": "android",
 "uptime_s": 1, "seats": 30, "db_calls": 30, "db_ms": 605.0, "status": 200, "ms": 605.0}`),
      heading("Ask questions with SQL"),
      text("DuckDB is a small database that runs inside a program and can read such a file directly. Install it into a virtual environment, a folder with its own Python packages:"),
      code("Once", `
python3 -m venv venv
venv/bin/pip install duckdb`),
      code("ask.py: send one question to the file", `
import sys, duckdb
print(duckdb.sql(sys.argv[1]))`),
      code("Which requests were the slowest, and what did they have in common?", `
venv/bin/python ask.py "SELECT seats, ms, db_calls, db_ms
                        FROM 'events.jsonl' ORDER BY ms DESC LIMIT 3"

| seats |   ms   | db_calls | db_ms  |
|    40 |  805.5 |       40 |  805.4 |
|    30 |  605.0 |       30 |  605.0 |
|     3 |   60.5 |        3 |   60.4 |`),
      text("The answer is on the table. Slow requests have many seats. The number of database calls equals the number of seats, and nearly all the time goes there. The repair is one question for all seats together."),
      text("No chart was prepared for this. You did not have to know in advance that seats matter. It was enough that the field was there."),
      code("Other questions to the same file", `
SELECT phone, count(*) AS n, round(avg(ms)) AS avg_ms, max(db_calls) AS most_calls
FROM 'events.jsonl' WHERE main GROUP BY phone ORDER BY n DESC;

SELECT error_code_place, status, count(*) AS n
FROM 'events.jsonl' WHERE status >= 400 GROUP BY ALL;`),
      text("The first one shows 7 requests from Android with an average of 219 ms and at most 40 calls. The second one finds the request with `many` in place of a number: one error with the place `seats-not-a-number`."),
      heading("Is this not just a structured log?"),
      text("Yes, in its form. A structured log is a log with names and values in place of sentences. The difference is in the habit: one complete line for a unit of work, and not ten small ones. All facts of the request are in one row, so you never have to join lines before you can ask."),
      text("Other log lines may stay. Mark the wide ones, here with `\"main\": true`, so that you can pick them out. If your company has only a tool for logs, start there. The idea works in any store that understands fields."),
      note("If the process is killed in the middle of a request, the event is lost, because it is written at the end. For long work, write a short event at the start as well, with the same `request_id`. A start without an end is then a finding in itself."),
    ],
    check: {
      question: "Why is the event written in the `finally` block?",
      options: ["It makes the program faster", "Because it must also be written when the request fails", "JSON can only be written at the end of a function", "Because the customer should wait for it"],
      answer: 1,
      why: "Failed requests are the ones you will look for. `finally` runs after success and after an error.",
    },
  },
  {
    slug: "what-belongs-in-an-event",
    title: "What belongs in an event",
    summary: "Work through a checklist of useful fields, give every error a place name, and protect customers with a keyed hash.",
    level: "beginner",
    minutes: 13,
    body: [
      text("A good event answers questions that you do not know yet. So you cannot choose its fields by asking \"what do I need?\". Go through groups of facts, and take what each group offers. Most of them cost one line of code."),
      heading("Who and what is running"),
      list(
        "Service, environment (test or production), region, and the team that owns it. In a crisis, the event tells you whom to call.",
        "Machine or container, with its memory and number of processors. \"Slow\" means something else on a small machine.",
        "Version, the commit it was built from, and the time of the release. Even better is the age of the release in minutes, because the first question in every crisis is: \"did we just release something?\"",
        "What started the release: a merge, a person, a changed setting.",
        "Versions of the language, the framework and the database. When a security hole becomes known, one query shows who still runs the old version.",
        "Feature flags: switches that turn new code on for some users. Record the state of each flag that this request used.",
      ),
      text("An example of what the version is good for: during a release, many errors with status 500 appear. Everybody suspects the new version. You group by version, and all errors come from the old one. It was stopped while it still had open requests. The new code is fine, and the way of stopping needs work."),
      heading("What was asked"),
      list(
        "Method, the pattern of the route, such as `/book/{ferry}`, and the values in it as separate fields. The full path has a different value for each ferry and is hard to group.",
        "Sizes of the request and of the answer. A customer whose list has 9 MB explains a lot.",
        "The kind of device, system and app version. Take the long `User-Agent` text apart when you write the event, and not in every query later.",
        "Language, country and currency, which cause many odd errors.",
      ),
      heading("Who asked"),
      list(
        "Customer number, organisation, plan, way of logging in, age of the account.",
        "Limits: how many calls are allowed, how many are left. Then you can explain to a customer why the answer was \"too many requests\".",
        "If a member of your staff looks at the app as a customer, record both: the customer and the person behind it.",
      ),
      text("One customer may bring a tenth of your income and behave unlike all others: ten thousand saved trips, five hundred users. Without the customer number in the event, their trouble disappears in the average."),
      heading("How the work went"),
      text("Do not only write the total time. Add the time of the three or four main steps to the same event: `auth_ms`, `price_ms`, `db_ms`. For everything that happens many times, add a count and a sum: `db_calls`, `db_ms`, `cache_hits`, `mail_calls`."),
      text("In the last lesson, `db_calls` showed at once that the program asked the database once for each seat. This pattern has the name N+1: one question for the list, and then one more for each of its N entries. It hides in tests, where lists are short."),
      heading("Give every error a place"),
      text("Error messages differ in their details: \"customer 4711 not found\", \"customer 4712 not found\". Grouping by them gives thousands of groups. The type of the exception is too coarse. So give every place in the code where you raise an error a short fixed name, and use each name only once."),
      code("A place name for each error", `
if not ferry.open:
    raise BookingError("ferry-closed-after-seat-check", expected=True)`),
      text("This has three advantages. You can group by it. A search through the code leads to exactly one line. And a failed event without a place name shows an error that nobody planned for. Ask for these once a week:"),
      code("Errors that nobody has named yet", `
SELECT error_type, count(*) FROM events
WHERE main AND status >= 500 AND error_code_place IS NULL
GROUP BY error_type;`),
      text("Never build the name from variables, or you are back at thousands of groups. The field `expected` separates errors that belong to daily life, such as a robot that asks for pages that do not exist."),
      heading("How the machine felt"),
      text("You can add values of the process itself: memory in use, open connections, waiting tasks. Read them about every ten seconds, remember them, and copy them into each event. They help you to see whether slow requests happened on a full machine."),
      text("Do not set alarms on these copies. They exist only when requests arrive. A machine that hangs so badly that no request comes through writes no event at all, and looks peaceful. Use real metrics for this, which are collected by the clock."),
      text("The time since the start of the process is worth a field. A program that crashes again and again shows only small values. In a chart with days and seconds together, small values are invisible. So store the logarithm as well: 30 seconds give 1.5, an hour 3.6, a day 4.9, and a month 6.4."),
      heading("Mark the main event"),
      text("In a system with traces, which come next, a request creates many records. A call to another service has a status, too. See what happens when you calculate the share of errors without care:"),
      code("The same data with and without the mark", `
all rows:  4 of 8 = 50%
main only: 1 of 3 = 33%`),
      text("Three customers sent requests, and one of them got an error. The other errors were calls to a payment service, which were tried again with success. A field `main` with the value `true` on one event for each request makes the correct question easy."),
      heading("What must stay out"),
      text("Passwords, session keys, card numbers and private messages do not belong in telemetry. It is copied to many places, and many people may read it. Names and mail addresses are personal data. Write a customer number in their place."),
      text("If even the number is too sensitive, replace it by a code that is always the same for the same customer. Then you can still group. Many people use a simple hash for this, a fixed calculation that turns text into a code. Test how much this protects:"),
      code("hide.py: guess the number behind a plain hash", `
import hashlib, hmac, time

def plain(customer):  return hashlib.sha256(customer.encode()).hexdigest()[:16]
def keyed(customer, key=b"from-the-secret-store"):
    return hmac.new(key, customer.encode(), hashlib.sha256).hexdigest()[:16]

leaked = plain("C-0731842")               # what somebody finds in the telemetry
t = time.perf_counter()
for n in range(10_000_000):
    if plain(f"C-{n:07d}") == leaked:
        print(f"found C-{n:07d} after {time.perf_counter() - t:.1f} s")
        break
print(keyed("C-0731842"), keyed("C-0731842"), keyed("C-0731843"))`),
      text("On my computer, the number was found after half a second. \"A hash cannot be reversed\" is true, but nobody has to reverse it. You try all customer numbers. The second function mixes in a secret key, called HMAC. Without the key, trying does not work, and the code still stays the same for the same customer."),
      note("Agree on names before you have hundreds of them. General part first, then the detail, with a dot between: `ferry.booking.seats`. Add the unit where there is one, such as `_ms`. And write one sentence on what each field means, for people and for AI helpers."),
    ],
    check: {
      question: "An error rate is calculated from all records, and it is much higher than what customers report. What is the likely reason?",
      options: ["The clock of the server is wrong", "Failed calls to other services are counted, although the request itself succeeded", "Events with errors are written twice", "The hash of the customer number is too short"],
      answer: 1,
      why: "A call that failed and was repeated is a record with an error, but not a failed request. Count only the main events.",
    },
  },
  {
    slug: "from-log-lines-to-a-trace",
    title: "From log lines to a trace",
    summary: "Write a tracer in thirty lines of Python, draw a waterfall in the terminal, and send the trace on to a second service.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("One event for each request says that a booking took 170 ms. When several services take part, you also want to know where the time went. This is what a trace shows. It sounds like magic, and it is only events with three more numbers."),
      heading("Five facts make a trace"),
      text("A trace is the record of one request on its whole way. It consists of spans. A span is an event about one step: checking seats, asking the bank. To put the steps together again, each span needs five facts:"),
      list(
        "the number of the trace, equal in all its spans,",
        "its own number,",
        "the number of its parent, the step that started it,",
        "when it began,",
        "how long it took.",
      ),
      text("The first span has no parent. It is called the root. Everything else, such as the name, the service and your own fields, is there for people."),
      heading("A small tracer"),
      text("When a step begins, the program must know in which step it is at that moment. A `ContextVar` in Python is a variable that keeps its own value for each running task, so two requests do not disturb each other."),
      code("spans.py", `
import contextvars, json, os, sys, time

current = contextvars.ContextVar("current", default=None)     # the span we are in

class span:
    def __init__(self, name, service="booking", remote=None, **facts):
        self.name, self.service, self.remote, self.facts = name, service, remote, facts

    def __enter__(self):
        parent = self.remote or current.get()                 # (trace id, span id) or None
        self.trace_id = parent[0] if parent else os.urandom(16).hex()
        self.parent_id = parent[1] if parent else None
        self.span_id = os.urandom(8).hex()
        self.token = current.set((self.trace_id, self.span_id))
        self.start, self.t = time.time(), time.perf_counter()
        return self

    def __exit__(self, kind, error, tb):
        current.reset(self.token)
        record = {"trace_id": self.trace_id, "span_id": self.span_id, "parent_id": self.parent_id,
                  "service": self.service, "name": self.name, "start": self.start,
                  "ms": round((time.perf_counter() - self.t) * 1000, 1), **self.facts}
        if error:
            record["error"] = repr(error)
        print(json.dumps(record), file=sys.stderr, flush=True)`),
      text("`__enter__` runs when a `with` block begins, and `__exit__` when it ends, also after an error. On entering, the span looks for its parent, takes a new number and makes itself the current one. On leaving, it puts the old one back and writes its record."),
      text("Now a program that uses it:"),
      code("trip.py: a booking with four steps", `
import time
from spans import span

with span("GET /book", seats=4) as root:
    with span("check seats"):
        time.sleep(0.03)
    with span("pay") as pay:
        with span("ask bank"):
            time.sleep(0.12)
        pay.facts["method"] = "wallet"
    with span("send ticket"):
        time.sleep(0.02)
    root.facts["status"] = 200`),
      heading("Draw the waterfall"),
      code("waterfall.py: put the pieces together again", `
import json, sys

spans = [json.loads(line) for line in open(sys.argv[1])]
children = {}
for s in spans:
    children.setdefault(s["parent_id"], []).append(s)
known = {s["span_id"] for s in spans}

def draw(s, depth, zero, scale):
    left = round((s["start"] - zero) * 1000 * scale)
    bar = " " * left + "#" * max(1, round(s["ms"] * scale))
    print(f"{'  ' * depth + s['name']:<20}{s['service']:<9}{s['ms']:>7} ms |{bar}")
    for c in sorted(children.get(s["span_id"], []), key=lambda c: c["start"]):
        draw(c, depth + 1, zero, scale)

for s in sorted(spans, key=lambda s: s["start"]):
    if s["parent_id"] is None:
        draw(s, 0, s["start"], 40 / max(s["ms"], 1))
    elif s["parent_id"] not in known:
        print("orphan:", s["name"], "- its parent never arrived")`),
      code("Run both", `
python3 trip.py 2> trace.jsonl
python3 waterfall.py trace.jsonl

GET /book           booking    170.7 ms |########################################
  check seats       booking     30.1 ms |#######
  pay               booking    120.2 ms |       ############################
    ask bank        booking    120.1 ms |       ############################
  send ticket       booking     20.1 ms |                                   #####`),
      text("Read it from top to bottom. The root is as long as everything. \"Pay\" takes most of the time, but only because it waits for \"ask bank\". A long span whose children fill it is not the cause. Look for the time that no child explains."),
      text("In the file, the children come before their parents, because a span is written when it ends. So the order of the lines means nothing. The numbers put them in order."),
      text("Delete the line of \"pay\" from the file and draw again. The tool reports `orphan: ask bank - its parent never arrived`. In real systems this happens when a service is stopped or its data is lost. A good tool shows such pieces and does not hide them."),
      heading("Over the border into another service"),
      text("The bank is another program, so its spans are written elsewhere. For one common trace, it must learn two numbers: the trace and the calling span. They travel in a header of the HTTP request. The standard for this is called W3C Trace Context, and its header is `traceparent`:"),
      code("traceparent has four parts", `
00-1d0a854c41e2124aeb2e4c133452a870-bc29f4727b7f0841-01
version, trace number, number of the calling span, flags (01 = this trace is recorded)`),
      code("The sending side, buy.py", `
import urllib.request
from spans import span

with span("GET /book"):
    with span("ask bank") as s:
        req = urllib.request.Request("http://127.0.0.1:8078/charge", data=b"{}", method="POST")
        req.add_header("traceparent", f"00-{s.trace_id}-{s.span_id}-01")
        urllib.request.urlopen(req).read()`),
      code("The receiving side, bank.py", `
import re, time
from http.server import BaseHTTPRequestHandler, HTTPServer
from spans import span

SHAPE = re.compile(r"00-([0-9a-f]{32})-([0-9a-f]{16})-[0-9a-f]{2}")

class Bank(BaseHTTPRequestHandler):
    def do_POST(self):
        m = SHAPE.fullmatch(self.headers.get("traceparent", ""))
        with span("POST /charge", service="bank", remote=m.groups() if m else None):
            time.sleep(0.05)
            with span("write ledger", service="bank"):
                time.sleep(0.02)
        self.send_response(204)
        self.end_headers()

    def log_message(self, *args):
        pass

HTTPServer(("127.0.0.1", 8078), Bank).serve_forever()`),
      text("Start `python3 bank.py 2> bank.jsonl`, then `python3 buy.py 2> buy.jsonl`, and put both files together: `cat buy.jsonl bank.jsonl > both.jsonl`. The waterfall of `both.jsonl`:"),
      code("One request, two programs", `
GET /book           booking     81.6 ms |########################################
  ask bank          booking     81.5 ms |########################################
    POST /charge    bank        70.5 ms |     ###################################
      write ledger  bank        20.2 ms |                              ##########`),
      text("The gap of 11 ms between \"ask bank\" and \"POST /charge\" is interesting. Neither program has a span for it. It is the time for the connection, the network, and the work of the server before your code starts. If this gap is large, look there. A span only starts when your code gets its turn."),
      note("The bank checks the form of the header with a pattern. It comes from outside, and anybody can send nonsense. If it does not fit, start a new trace."),
    ],
    check: {
      question: "In a waterfall, the span \"pay\" takes 120 ms, and its only child \"ask bank\" takes 119 ms. Where do you look first?",
      options: ["At the code of \"pay\", because it stands higher", "At the bank, because the child explains nearly all of the time", "At the root, because it is the longest", "Nowhere, because 1 ms is missing"],
      answer: 1,
      why: "A parent includes the time of its children. Only 1 ms belongs to \"pay\" itself.",
    },
  },
  {
    slug: "how-context-travels",
    title: "How context travels",
    summary: "Keep a trace in one piece across threads, pools and message queues, and connect work with links when one parent is not enough.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Almost every broken trace has the same cause. Somewhere on the way, the program forgot which request it was working on. This lesson shows the three usual places, and how to repair each one."),
      heading("Two kinds of journey"),
      text("The context is the small packet of facts \"we are in trace X, and the current step is Y\". It makes two kinds of journey:"),
      list(
        "Between programs. It must be written into the message, for example into the header `traceparent`. This is called injecting. The other side reads it, which is called extracting.",
        "Inside a program. It must follow the work from function to function, and also when another thread takes over.",
      ),
      text("In simple code the second journey costs nothing. The function that you call runs in the same thread and sees the same variable. It becomes hard as soon as work is handed over."),
      heading("A pool of threads in Python"),
      text("A thread pool is a group of waiting threads. You hand in work, and any free thread does it. We use our own `spans.py` from the last lesson:"),
      code("pool.py", `
import contextvars
from concurrent.futures import ThreadPoolExecutor
from spans import span

def seat_map():
    with span("load seat map"):
        pass

with ThreadPoolExecutor(1) as pool, span("GET /book"):
    pool.submit(seat_map).result()                                    # context is lost
    pool.submit(contextvars.copy_context().run, seat_map).result()    # context goes along`),
      code("What it writes (only three fields shown)", `
trace 9637...  parent null     load seat map
trace da87...  parent 8e02...  load seat map
trace da87...  parent null     GET /book`),
      text("The first piece of work started a trace of its own. In the pool's thread, the variable `current` is empty. The second line takes a copy of the whole context and runs the work inside this copy, so it finds its parent."),
      text("Inside `asyncio`, Python copies the context by itself whenever you create a task. With pools and hand-made threads, you do it, or a library does it for you."),
      heading("The same in Java"),
      text("In Java, the classic place for such facts is a `ThreadLocal`, a variable with a separate value in each thread. Here is a wrapper that carries the value over to a pool:"),
      code("Handover.java", `
import java.util.concurrent.*;

public class Handover {
    static final ThreadLocal<String> TRACE = new ThreadLocal<>();

    static Runnable carry(Runnable work) {
        String mine = TRACE.get();                 // read in the thread that hands over
        return () -> {
            String before = TRACE.get();
            TRACE.set(mine);
            try { work.run(); }
            finally {                              // clean up: the pool thread lives on
                if (before == null) TRACE.remove(); else TRACE.set(before);
            }
        };
    }

    public static void main(String[] args) throws Exception {
        Runnable show = () ->
            System.out.println(Thread.currentThread().getName() + " " + TRACE.get());
        try (var pool = Executors.newFixedThreadPool(1)) {
            TRACE.set("trace-7");
            show.run();
            pool.submit(show).get();
            pool.submit(carry(show)).get();
            pool.submit(show).get();
        }
    }
}`),
      code("java Handover.java", `
main trace-7
pool-1-thread-1 null
pool-1-thread-1 trace-7
pool-1-thread-1 null`),
      text("Two details decide whether this works. First, `TRACE.get()` stands outside the returned function, so it runs in the thread that still knows the value. Inside, it would be too late. Second, the `finally` block cleans up. The thread goes back into the pool and will serve another customer. If you forget this, the next request continues the trace of a stranger. Such a trace looks correct and is wrong, which is worse than a missing one."),
      heading("A queue between two programs"),
      text("Often a service does not call another one directly. It puts a message into a queue, and a worker takes it later. There is no connection between the two moments except the message itself. So the context has to travel in the message. Most systems have a place for such extra facts beside the content, called headers or attributes."),
      text("Now a question: is the work of the worker a child of the request? Sometimes this fits, when one message leads to one short piece of work. It stops fitting in three cases:"),
      list(
        "The worker takes a hundred messages at once. The step has a hundred reasons, and a span can have only one parent.",
        "The message waits for two hours. The trace would last two hours, although the customer got an answer after 80 ms.",
        "One message starts thousands of steps. Nobody can read a trace with a million spans, and many tools refuse it.",
      ),
      heading("Links instead of parents"),
      text("For this, spans can carry links. A link says: \"this span has to do with that one over there, in another trace\". It is a pair of trace number and span number, and a span may have many."),
      code("mail.py: three bookings, one batch of mails", `
import queue, time
from spans import span

box = queue.Queue()

for customer in ("C-101", "C-102", "C-103"):          # three requests, three traces
    with span("POST /book", customer=customer):
        with span("put in queue") as s:
            box.put({"customer": customer, "sent": time.time(),
                     "from": (s.trace_id, s.span_id)})
    time.sleep(0.05)

batch = [box.get() for _ in range(3)]                 # later: one worker takes all three
with span("send mails", service="mailer", batch=len(batch),
          links=[m["from"] for m in batch]):
    for m in batch:
        with span("send mail", service="mailer", customer=m["customer"], link=m["from"],
                  waited_ms=round((time.time() - m["sent"]) * 1000)):
            time.sleep(0.01)`),
      code("The result, shortened: four traces", `
508827  POST /book  C-101
27e753  POST /book  C-102
a57c09  POST /book  C-103
149e68  send mails  links to 508827, 27e753, a57c09
149e68    send mail  C-101  link 508827  waited 154 ms
149e68    send mail  C-102  link 27e753  waited 111 ms
149e68    send mail  C-103  link a57c09  waited  71 ms`),
      text("Each request has a short, readable trace. The batch has one, too. And from each mail, you find the booking that caused it."),
      text("The field `waited_ms` is often the most important number of such a system. A worker can be fast, and the customers still wait, because the messages lie in the queue. Neither the sender nor the worker alone can see this. For this, the time of sending has to be in the message. Two different machines have slightly different clocks, so do not trust very small values."),
      text("Put a business number into every event as well, here the booking number. Then a single question, \"everything about booking 5512\", finds the traces of all steps, even if a link was lost."),
      heading("Baggage: facts that travel with the request"),
      text("Besides the trace, you can send your own small facts to all later services, for example the customer's plan. The standard calls this baggage, and its header is `baggage`. Then the payment service can write the plan into its events, although nobody passes it as a parameter."),
      text("Two warnings. Baggage does not appear in your spans by itself; each service must copy it. And it travels on every outgoing call, also to other companies. Do not put anything into it that a stranger may not read, and remove it at the border of your own system."),
      heading("Find the broken places"),
      text("Broken context leaves a trail that you can count. These two questions show where to repair:"),
      list(
        "Which services have many traces with only one span? Probably their callers do not send the header, or they do not read it.",
        "For which spans is a parent named, but never arrives? Here a service on the way does not send its spans.",
      ),
      text("Count both per service once a week. When a number jumps after a release, somebody has replaced a client library or added a pool."),
    ],
    check: {
      question: "In a wrapper like `carry`, somebody forgets the `finally` block. What can happen?",
      options: ["A later request, served by the same thread, is written into the wrong trace", "The program stops with an error at once", "The trace number becomes null in the main thread", "The pool creates a new thread for each task"],
      answer: 0,
      why: "Threads in a pool are used again. The old value stays, and the next piece of work believes that it belongs to that trace.",
    },
  },
  {
    slug: "opentelemetry-with-python",
    title: "OpenTelemetry with Python",
    summary: "Replace the handmade tracer by the common standard, start a collector and a trace store, and add your own facts to its spans.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("You have written a tracer yourself, so nothing in this lesson is magic. But a handmade one ends at the edge of your own code. It does not know what happens in the web framework, in the database driver, or in the service that another team writes in another language. For this, a common standard exists: OpenTelemetry, short OTel."),
      heading("What the standard consists of"),
      list(
        "The API: the few functions that you call in your code, such as \"start a span\".",
        "The SDK: the part that does the work behind it, such as making numbers, collecting and sending.",
        "Instrumentation libraries: ready pieces for frameworks and drivers. They create spans without your help.",
        "Common names for fields, called semantic conventions. For example `http.request.method` in every language.",
        "OTLP: the format for sending the data.",
        "The Collector: a separate program that receives, changes and passes on.",
      ),
      text("The separation of API and SDK is clever. A library can call the API, and if nobody has set up an SDK, nothing happens. You can check it: without an SDK, `trace.get_tracer(\"a\").start_span(\"x\")` gives an object of the type `NonRecordingSpan`."),
      text("The large advantage is that your code does not know where the data goes. When you change the store, you change a configuration. The project belongs to a foundation and not to one vendor, and traces, metrics and logs are considered stable."),
      heading("Start the two helpers"),
      text("You need Docker. The trace store in this lesson is Jaeger, which is free and keeps everything in memory in this simple form. Save the configuration for the Collector:"),
      code("collector.yaml", `
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 256
exporters:
  otlp_http/jaeger:
    endpoint: http://jaeger:4318
    sending_queue:
      batch:
        enabled: true
  debug:
    verbosity: basic
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter]
      exporters: [otlp_http/jaeger, debug]`),
      text("Read the last block first. It says what flows where. The blocks above it describe the pieces. If you find older examples with a processor called `batch`: it is being removed. Packing many spans into one request is now a setting of the exporter, as here."),
      code("Start both", `
docker network create otel
docker run -d --name jaeger --network otel -p 127.0.0.1:16686:16686 \\
  jaegertracing/jaeger:latest
docker run -d --name collector --network otel -p 127.0.0.1:4318:4318 \\
  -v "$PWD/collector.yaml:/etc/otelcol-contrib/config.yaml:ro" \\
  otel/opentelemetry-collector-contrib:latest`),
      text("The address `127.0.0.1` in front of the port matters. Without it, other computers in your network could reach these programs, which ask for no password."),
      heading("Two small services"),
      code("Install", `
python3 -m venv venv && . venv/bin/activate
pip install flask requests opentelemetry-distro opentelemetry-exporter-otlp-proto-http
pip install opentelemetry-instrumentation-flask opentelemetry-instrumentation-requests`),
      text("The second line adds the ready instrumentation for our web framework and for the HTTP client. In a larger project, `opentelemetry-bootstrap -a requirements` looks at what you have installed and prints a list of all fitting packages."),
      code("bank.py", `
import time
from flask import Flask, request
from opentelemetry import trace

app = Flask(__name__)

@app.post("/charge")
def charge():
    cents = request.json["cents"]
    trace.get_current_span().set_attribute("ferry.payment.cents", cents)
    time.sleep(0.05 if cents < 10000 else 0.4)        # large sums get an extra check
    return {"ok": True}

app.run(port=5102)`),
      code("booking.py", `
import time
import requests
from flask import Flask
from opentelemetry import trace

app = Flask(__name__)
tracer = trace.get_tracer("ferry.booking")

@app.get("/book/<ferry>/<int:seats>")
def book(ferry, seats):
    here = trace.get_current_span()                   # the span that Flask support has opened
    here.set_attribute("ferry.name", ferry)
    here.set_attribute("ferry.booking.seats", seats)
    with tracer.start_as_current_span("check seats") as s:
        s.set_attribute("ferry.seats.free", 180)
        time.sleep(0.02)
    requests.post("http://127.0.0.1:5102/charge", json={"cents": seats * 1250}, timeout=2)
    return {"booked": seats}

app.run(port=5101)`),
      text("A real booking would be a POST request. GET is only used here so that you can try it in the browser."),
      text("Look at what is missing. There is no code for sending, no header, no trace number. You see only business facts and one step of your own."),
      code("Start them with the instrumentation around them", `
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
export OTEL_METRICS_EXPORTER=none OTEL_LOGS_EXPORTER=none
export OTEL_SEMCONV_STABILITY_OPT_IN=http

OTEL_SERVICE_NAME=bank opentelemetry-instrument python bank.py &
OTEL_SERVICE_NAME=booking OTEL_RESOURCE_ATTRIBUTES=service.version=8.2 \\
  opentelemetry-instrument python booking.py &

curl http://127.0.0.1:5101/book/evening-star/12`),
      text("Open `http://127.0.0.1:16686` after a few seconds, choose the service \"booking\", and look for traces. In my run, the trace had these four spans:"),
      code("The trace of this call", `
booking  GET /book/<ferry>/<int:seats>   432.4 ms   ferry.booking.seats=12
booking    check seats                    20.2 ms   ferry.seats.free=180
booking    POST                          408.8 ms   http.response.status_code=200
bank         POST /charge                401.8 ms   ferry.payment.cents=15000`),
      text("You wrote one span, and three came from the libraries. The bank has joined the trace by itself, because `requests` writes the header and Flask reads it."),
      text("With four seats instead of twelve, the same call took about 80 ms. Why? The attribute `ferry.payment.cents` gives the hint: large sums get an extra check. The ready-made spans alone would have shown only \"the bank is sometimes slow\". Your own attributes turn it into an explanation."),
      heading("The switch for the names"),
      text("The line with `OTEL_SEMCONV_STABILITY_OPT_IN=http` deserves a word. I ran the same program without it. Then the fields had old names, such as `http.method` and `http.status_code`. With it, they have the stable names `http.request.method` and `http.response.status_code`. The Python libraries still use the old ones if you say nothing. If you mix both in one store, each query finds only half. There is also the value `http/dup`, which writes both for a time of change."),
      heading("What happens when things break"),
      text("Stop the bank and call again. The answer is an error 500, and the trace shows it: the span \"POST\" has the status error and `error.type=ConnectionError`. Nobody had to write code for this."),
      text("Now start the bank again and stop the collector: `docker stop collector`. The booking still works, as fast as before. The log of the program says \"Transient error\", then \"Failed to export spans batch\". The data of this time is lost, the business is not. This is the correct order of importance. Spans are collected in memory and sent by a thread in the background."),
      text("The other side: a program that ends very suddenly takes its last spans with it. At a normal end, the SDK sends the rest first."),
      note("Do not run `latest` for ever, as in this exercise. Write down the version that you have tested, because the configuration changes between versions."),
    ],
    check: {
      question: "You added spans in a library that other teams use. One team has no OpenTelemetry set up. What happens for them?",
      options: ["Their program stops at the first span", "The spans are written to the screen", "Nothing: the API gives back spans that record nothing", "The spans are kept in memory until an SDK arrives"],
      answer: 2,
      why: "API and SDK are separate. Without an SDK, the calls do almost no work and store nothing.",
    },
  },
  {
    slug: "opentelemetry-with-java",
    title: "OpenTelemetry with Java",
    summary: "Attach the agent to a plain Java 21 server, add your own spans and facts, and see how it carries context through a pool.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("In Java, you can get a surprising amount without changing a line. The reason is a feature of the Java machine: an agent is a program that may change classes while they are loaded. The OpenTelemetry agent uses this to build measuring points into well-known libraries."),
      text("We need the Collector and Jaeger from the last lesson. The new service shows departures and reads the water level at two harbours at the same time."),
      heading("Get the files"),
      text("Two things come from Maven Central, the public store for Java libraries: the agent, and the API with its two small helpers. In a real project, you write the API into your build file. For this exercise, plain files are enough."),
      code("Files for the exercise", `
agent.jar                          the artifact opentelemetry-javaagent, renamed (I used 2.34.0)
lib/opentelemetry-api-1.69.1.jar
lib/opentelemetry-context-1.69.1.jar
lib/opentelemetry-common-1.69.1.jar`),
      text("Do not forget the last one. I did at first, and my program answered nothing. The trace showed the reason: the span had `error.type=java.lang.NoClassDefFoundError`."),
      heading("The program"),
      code("Timetable.java", `
import com.sun.net.httpserver.HttpServer;
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.trace.*;
import io.opentelemetry.context.Scope;
import java.net.InetSocketAddress;
import java.util.concurrent.*;

public class Timetable {
    static final Tracer TRACER = GlobalOpenTelemetry.getTracer("ferry.timetable");
    static final ExecutorService POOL = Executors.newFixedThreadPool(4);

    static int waterLevel(String harbour) throws InterruptedException {
        Span span = TRACER.spanBuilder("read water level").startSpan();
        try (Scope scope = span.makeCurrent()) {
            span.setAttribute("ferry.harbour", harbour);
            Thread.sleep(harbour.equals("north") ? 90 : 30);
            if (harbour.equals("nowhere")) throw new IllegalArgumentException("unknown harbour");
            return 212;
        } catch (RuntimeException e) {
            span.setStatus(StatusCode.ERROR, "harbour-not-in-list");
            span.setAttribute("error.type", e.getClass().getSimpleName());
            throw e;
        } finally {
            span.end();
        }
    }

    public static void main(String[] args) throws Exception {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 5103), 0);
        server.createContext("/departures", exchange -> {
            String to = exchange.getRequestURI().getQuery();
            Span.current().setAttribute("ferry.to", to);
            int code = 200;
            String text;
            try {
                Future<Integer> here = POOL.submit(() -> waterLevel("south"));
                Future<Integer> there = POOL.submit(() -> waterLevel(to));
                text = "levels " + here.get() + " " + there.get() + "\\n";
            } catch (Exception e) {
                code = 500;
                text = "sorry\\n";
            }
            exchange.sendResponseHeaders(code, text.length());
            exchange.getResponseBody().write(text.getBytes());
            exchange.close();
        });
        server.start();
    }
}`),
      heading("The pattern for a span of your own"),
      text("Look closely at `waterLevel`. In Java, a span has three separate steps, and each has its reason:"),
      list(
        "`startSpan()` takes the time. The span exists, but nobody else knows about it.",
        "`makeCurrent()` puts it into the context of this thread. From now on, everything that starts here becomes its child. It gives back a `Scope`. Closing the scope puts the old context back, which is why it stands in the brackets of `try`.",
        "`end()` stops the clock and hands the span over for sending. A span that never ends is never sent. So `end()` belongs into `finally`.",
      ),
      text("If something fails, set the status to error. The agent does this for its own spans, but not for yours. The short text \"harbour-not-in-list\" is the fixed place name that you know from the lesson about fields."),
      text("You will find many examples with `span.recordException(e)`. It still works. However, in 2026 the project decided to retire the functions that add events to spans, and to send exceptions as log entries with the same trace number. In new code, status and `error.type` on the span are enough, and your logger writes the exception."),
      heading("Run it with the agent"),
      code("Compile and start", `
javac -cp 'lib/*' -d out Timetable.java

export OTEL_SERVICE_NAME=timetable OTEL_METRICS_EXPORTER=none OTEL_LOGS_EXPORTER=none
java -javaagent:agent.jar -cp 'out:lib/*' Timetable

curl "http://127.0.0.1:5103/departures?north"
curl "http://127.0.0.1:5103/departures?nowhere"`),
      code("The two traces, shortened", `
3101d4  GET /departures      155.8 ms  ferry.to=north    http.response.status_code=200
3101d4    read water level    30.9 ms  ferry.harbour=south
3101d4    read water level    90.3 ms  ferry.harbour=north

f5e69e  GET /departures       37.3 ms  ferry.to=nowhere  http.response.status_code=500
f5e69e    read water level    30.2 ms  ferry.harbour=south
f5e69e    read water level    34.2 ms  ferry.harbour=nowhere  harbour-not-in-list`),
      text("The agent knows the small web server of the JDK, so the first span is a gift. It uses the stable field names. The first request took 65 ms more than its slowest child. This was the very first request after the start, when Java still loads classes. Such cold starts are typical, and they are one more reason to write the time since the start into your events."),
      text("Now the important part: our work ran in other threads, named `pool-3-thread-1` and so on, and still the spans found their parent. In the lesson about context, we wrote `carry` for this. The agent does the same for all pools of the JDK."),
      heading("Take the help away"),
      text("You can turn off single parts of the agent. This is the switch for pools:"),
      code("The same program, but nobody carries the context", `
OTEL_INSTRUMENTATION_EXECUTORS_ENABLED=false java -javaagent:agent.jar -cp 'out:lib/*' Timetable

704f9b  GET /departures      207.6 ms
aa197b  read water level      32.6 ms
6376ed  read water level      90.2 ms`),
      text("Three traces instead of one. If you see this picture in your own system, you now know its name: lost context. It also happens with the agent, when a library has its own way of handing over work that the agent does not know. The repair by hand is short: `Context.current().wrap(callable)` gives back a piece of work that carries the context along."),
      text("In practice, you use such switches against noise. If a library creates hundreds of tiny spans that nobody reads, turn off its part, and write a count and a sum into your own span instead."),
      heading("Without the agent"),
      text("Start the program with plain `java -cp 'out:lib/*' Timetable`. It answers as before, and no spans appear. The API finds no SDK and does nothing. So a library can contain spans without forcing anything on its users."),
      text("There are other ways than the agent. For Spring Boot, there is a starter, a library that you add to the build. It fits when agents are not allowed, or when you compile to a native program, because there an agent cannot change classes at run time. The agent knows more libraries and needs no change in the code. Do not use both together."),
      note("The agent makes the start slower and needs some memory. Measure this with your own service before you promise anything to your team. And update it like any other library: it runs inside your process with all its rights."),
    ],
    check: {
      question: "A span is created with `startSpan()`, and an exception leaves the method before `end()` is called. What happens?",
      options: ["The SDK closes the span after ten seconds", "The span is sent without an end", "The parent span takes over the exception", "The span is never sent, and the failed work is invisible"],
      answer: 3,
      why: "Only ended spans are handed over. This is why `end()` stands in `finally`: otherwise you lose the most interesting cases.",
    },
  },
  {
    slug: "which-steps-deserve-a-span",
    title: "Which steps deserve a span",
    summary: "Decide with two questions what becomes a span, sum up the rest, test your telemetry like other code, and plan for long jobs.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("When people learn to create spans, they first create too few, and then far too many. A trace with one span only says \"it was slow\". A trace with nine thousand spans says nothing, because nobody can read it. This lesson gives you rules for the middle."),
      heading("Two questions"),
      text("Before you create a span, ask:"),
      list(
        "Can this step be slow or fail in a way that matters for the whole request?",
        "Would I like to put many of these steps side by side, for example grouped by name, and compare them?",
      ),
      text("If both answers are yes, create a span. Examples from the ferry company:"),
      list(
        "The call to the bank: yes and yes. It crosses a border, it can be slow, and you want to compare banks.",
        "A question to the database: usually yes. Exceptions are tiny ones in large numbers.",
        "Putting a message into a queue, and taking it out: yes. The time between them is often the real delay.",
        "Calculating a price in memory: no. It takes microseconds and always the same.",
        "One round of a loop over forty seats: no. Write one span for the loop.",
        "Building a PDF ticket: yes, although it happens inside the program. It takes long, and it can fail.",
      ),
      text("Do not draw the borders where your teams have theirs, but where the work has its natural steps. A trace that stops at the edge of a team is useless on the day when the fault is on the other side."),
      heading("Sum up instead of repeating"),
      text("A method checks forty seats, with one short question to a store for each. Forty spans of 2 ms are noise. One span with a summary is better:"),
      code("seats.py", `
import time
from opentelemetry import trace

tracer = trace.get_tracer("ferry.seats")

def ask_store(seat):
    time.sleep(0.002)
    return seat % 7 != 0                      # every seventh seat is taken

def free_seats(ferry, wanted):
    with tracer.start_as_current_span("count free seats") as s:
        s.set_attribute("ferry.name", ferry)
        started, calls, free = time.perf_counter(), 0, 0
        for seat in range(1, wanted + 1):
            free += ask_store(seat)
            calls += 1
        s.set_attribute("ferry.store.calls", calls)
        s.set_attribute("ferry.store.ms", round((time.perf_counter() - started) * 1000))
        s.set_attribute("ferry.seats.free", free)
        if free == 0:
            s.set_status(trace.StatusCode.ERROR, "no-seat-left")
        return free`),
      text("The number of calls and their total time say more than forty bars. If a single slow call can matter, add the longest one as `ferry.store.max_ms`."),
      text("How expensive is all this? On my computer, one span with nothing behind it cost about 12 microseconds in Python, and one attribute about half a microsecond. So twenty more facts on a span are nearly free, and twenty more spans are not. Every span also has to be sent, stored and paid for."),
      heading("Names that can be grouped"),
      text("The name of a span says what kind of work it is, and not which piece. \"count free seats\" is good. \"count free seats morning-star\" is bad, because each ferry would form its own group. The ferry is an attribute."),
      text("For attributes, three rules avoid most trouble:"),
      list(
        "First look into the common names. If `http.route` or `db.system.name` exists there, do not invent another one.",
        "Put your own names under a prefix of your company, such as `ferry.`, so that they never collide with common ones.",
        "One meaning has one name. In grown systems, one and the same user number often appears under `user`, `userId`, `user_id` and `uid`. In the middle of a crisis, nobody thinks of all four.",
      ),
      text("Write the names into a file that lies beside the code, with type, unit and one sentence for each. The OpenTelemetry project has a tool named Weaver that checks telemetry against such a file and can create constants for your code from it. But a simple table that is read by a test is a good beginning."),
      heading("Test your telemetry"),
      text("Telemetry is code, and code that nobody tests breaks without a sound. Somebody cleans up a method, an attribute disappears, and you find out in the next night of trouble. The SDK can write spans into memory instead of sending them:"),
      code("test_seats.py", `
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor
from opentelemetry.sdk.trace.export.in_memory_span_exporter import InMemorySpanExporter
import seats

memory = InMemorySpanExporter()
provider = TracerProvider()
provider.add_span_processor(SimpleSpanProcessor(memory))
trace.set_tracer_provider(provider)

def setup_function():
    memory.clear()

def test_one_span_with_a_summary():
    assert seats.free_seats("morning-star", 40) == 35
    [span] = memory.get_finished_spans()             # exactly one, not forty
    assert span.name == "count free seats"
    assert span.attributes["ferry.store.calls"] == 40

def test_a_full_ferry_is_marked(monkeypatch):
    monkeypatch.setattr(seats, "ask_store", lambda seat: False)
    seats.free_seats("morning-star", 4)
    [span] = memory.get_finished_spans()
    assert span.status.description == "no-seat-left"

def test_names_follow_the_rules():
    seats.free_seats("morning-star", 3)
    for span in memory.get_finished_spans():
        assert "morning-star" not in span.name       # values belong into attributes
        for key in span.attributes:
            assert key.startswith("ferry."), key`),
      text("`python -m pytest -q` reports `3 passed`. Then I added a span inside the loop, as a colleague in a hurry might do. The first test failed with \"too many values to unpack (expected 1)\". Test only the few names on which alarms and reports depend. If you test every detail, each change becomes a burden."),
      text("In Java, the same helper exists in the package `opentelemetry-sdk-testing` under the name `InMemorySpanExporter`."),
      heading("Jobs that run for hours"),
      text("At night, a job reads the timetables of two thousand harbours. One trace for all of it has three problems. It becomes huge. The span at the top is only sent at the end, so you see nothing for six hours. And if the machine stops, the top span never arrives."),
      text("Better is this order:"),
      list(
        "One trace for each harbour, or for each packet of harbours.",
        "A field `ferry.job.run` with the same number for all traces of this night, and a link to the span that started it.",
        "One wide event at the end with the summary: how many good, how many failed, the slowest harbour, the total time.",
        "A simple metric while it runs: harbours done so far. It shows at three in the morning whether the job still moves.",
      ),
      text("Do not try to send the top span early and correct it later. Most stores treat spans as finished. They keep two copies or refuse the second one."),
      text("Short functions in the cloud are the opposite case. They live for a moment, and each extra piece makes the start slower. One span per call with many attributes is usually enough. Make sure that the data is sent before the function is put to sleep."),
      heading("Programs that you cannot change"),
      text("Sometimes there is an old program without source code. On Linux, a technique named eBPF helps: small, checked programs that run inside the core of the operating system and can see network traffic and function calls from outside. The OpenTelemetry project has an instrumentation built on it, which reached version 1.0 in autumn 2026. It gives you requests, errors and times without changing the program, and often also the connection to other traces."),
      text("It cannot know what your business means. It sees a call that took 400 ms, and not that the sum was above 100 euros. It also needs high rights on the machine. Use it to fill gaps and to begin quickly. Add your own facts where you can change the code."),
    ],
    check: {
      question: "A page builds a list of 200 trips and asks a cache once for each trip. What do you write?",
      options: ["200 spans, because every call leaves the program", "Nothing, because a cache is always fast", "One span for the list, with the number of calls, hits and the total time", "One log line for each trip"],
      answer: 2,
      why: "Single calls are too small and too many to read. The summary still shows the pattern, for example a low share of hits.",
    },
  },
  {
    slug: "compare-until-the-cause-stands-out",
    title: "Compare until the cause stands out",
    summary: "Find an unknown cause in 20,000 events with a small program that compares the strange ones with all the others.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("A customer calls: \"Paying is slow.\" You know the system a little, and you have twenty thousand events with twelve fields. Where do you begin?"),
      text("Many people begin with a guess: \"Last time it was the database.\" Sometimes this works, and then it feels like great skill. But the guess fits only the faults that you have seen before. This lesson shows a method that needs no experience with the system. You compare, and the data points at the cause."),
      heading("The method in four steps"),
      list(
        "Name what is strange, as a condition: for example, slower than 800 ms.",
        "Split all events into two groups, the strange ones and the others.",
        "For each field and each value, compare its share in both groups. Show the largest differences first.",
        "Form a guess, test it with a filter, and begin again if the picture is not yet clear.",
      ),
      text("A detective does the same, by the way. If ten people fell ill after a wedding and ninety did not, she asks what the ten have eaten and the ninety have not."),
      heading("Events to practise with"),
      text("This program writes bookings into a file. One of its lines hides a fault. Try not to look at it too closely."),
      code("make_events.py", `
import json, random

r = random.Random(7)
pick = lambda **shares: r.choices(list(shares), list(shares.values()))[0]

with open("bookings.jsonl", "w") as out:
    for n in range(20_000):
        version = pick(v81=75, v82=25)
        host = r.choice(["h1", "h2", "h3"] if version == "v81" else ["h4", "h5"])
        e = {"minute": n // 200, "version": version, "host": host,
             "phone": pick(android=55, iphone=45),
             "harbour": pick(north=20, south=50, island=30),
             "payment": pick(card=60, wallet=25, voucher=15),
             "plan": pick(free=80, family=17, company=3),
             "seats": r.choices([1, 2, 4, 40], [50, 35, 13, 2])[0],
             "customer": f"C-{r.randrange(6000):04d}",
             "db_calls": r.randint(3, 5), "status": 200,
             "ms": round(r.lognormvariate(4.4, 0.35))}
        if version == "v82" and e["payment"] == "wallet" and e["minute"] >= 60:
            e["ms"] += r.randint(900, 2600)
            e["db_calls"] += r.randint(20, 60)
        if r.random() < 0.004:
            e["status"] = 500
        e["slow"] = e["ms"] > 800
        out.write(json.dumps(e) + "\\n")`),
      heading("The comparison"),
      code("compare.py", `
import json, sys
from collections import Counter

def group(value):                       # numbers with many values become ranges
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return value
    top = 1
    while top < value:
        top *= 2
    return f"{top // 2 + 1}..{top}" if value > 1 else value

def compare(events, strange, ignore=()):
    inside = [e for e in events if strange(e)]
    outside = [e for e in events if not strange(e)]
    rows = []
    for field in {f for e in events for f in e} - set(ignore):
        a = Counter(group(e.get(field)) for e in inside)
        b = Counter(group(e.get(field)) for e in outside)
        for value in a.keys() | b.keys():
            pa, pb = a[value] / len(inside), b[value] / len(outside)
            rows.append((abs(pa - pb), field, value, pa, pb))
    print(f"{len(inside)} strange, {len(outside)} others")
    for _, field, value, pa, pb in sorted(rows, key=lambda r: -r[0])[:7]:
        print(f"{field:<9}{str(value):<9}{pa:>6.0%} of the strange {pb:>6.0%} of the others")

if __name__ == "__main__":
    events = [json.loads(line) for line in open("bookings.jsonl")]
    compare(events, eval("lambda e: " + sys.argv[1]), sys.argv[2:])`),
      text("The function `group` puts numbers into ranges that double each time. Otherwise, each time in milliseconds would be a value of its own. The condition comes from the command line and is run by `eval`. That is fine for a tool on your own desk, and dangerous for anything that takes input from others."),
      heading("First look: the trap of your own fields"),
      code("python3 compare.py 'e[\"ms\"] > 800' (first five lines of the result)", `
465 strange, 19535 others
slow     False        0% of the strange   100% of the others
slow     True       100% of the strange     0% of the others
payment  wallet     100% of the strange    23% of the others
version  v81          0% of the strange    77% of the others
version  v82        100% of the strange    23% of the others`),
      text("The best result is worthless. All slow requests have `slow=true`, because this field is calculated from the time. It repeats the question. A person laughs about this. An automatic helper, such as an AI assistant, may tell you in all seriousness that the field `slow` causes the slowness. For this reason, each field needs one sentence of explanation. Leave such fields out:"),
      code("python3 compare.py 'e[\"ms\"] > 800' ms slow", `
465 strange, 19535 others
payment  wallet     100% of the strange    23% of the others
version  v82        100% of the strange    23% of the others
version  v81          0% of the strange    77% of the others
db_calls 33..64      76% of the strange     0% of the others
db_calls 3..4         0% of the strange    66% of the others
payment  card         0% of the strange    62% of the others
minute   65..128     90% of the strange    34% of the others`),
      heading("Read the result"),
      text("Now the list is full of clues, and they are of different kinds."),
      list(
        "All slow bookings were paid by wallet, and all ran on version 8.2. Both facts stand at 100%, so the pair is interesting, as in the first lesson.",
        "`db_calls` is high in most of them. This is probably not the cause but the way in which it works: something asks the database far more often than before.",
        "The time field says that it is mostly a late event. So it did not begin with the release of 8.2, but later.",
      ),
      heading("Second round"),
      text("Test the guess with numbers. How many of the events with version 8.2 and wallet are slow?"),
      code("Shares of slow bookings, with a few lines of Python", `
version v82                               9.2%  of 5055
payment wallet                            9.5%  of 4870
v82 and wallet                           38.5%  of 1209
v82 and wallet, from minute 60 on       100.0%  of  465
all without the pair v82 and wallet       0.0%  of 18791`),
      text("The condition is now exact in both directions. With it, everything is slow. Without it, nothing is. And one question has appeared: what happened at minute 60? A deployment did not, but perhaps somebody changed a setting or turned on a feature flag. If flags were a field in these events, the list would show it at once. Here you have learned what to add next time."),
      text("One more field deserves a look, although it did not make it into the short list: the host. Version 8.2 runs only on `h4` and `h5`, so these machines also look guilty. The data cannot separate machine and version, because they always appear together. This is why the method gives you suspects and not proofs. A proof is a change: run 8.2 on `h1`, or go back to 8.1 on `h4`, and see what moves."),
      heading("When there is nothing to find"),
      code("python3 compare.py 'e[\"status\"] >= 500' status", `
71 strange, 19929 others
host     h3          15% of the strange    25% of the others
payment  voucher      6% of the strange    15% of the others
seats    2..2        27% of the strange    36% of the others
harbour  island      38% of the strange    29% of the others`),
      text("There is always a first place in the list, even among pure chance. These errors were thrown in at random. How do you recognise it? The largest difference is 10 points instead of 77, only 71 events are in the group, and the clues point in all directions. With 71 events, a difference of ten points is ordinary luck. Do not build a story on it. Either you collect more events, or you lack the field that explains it."),
      note("The method needs normal events as well. If you keep only errors and slow requests, there is no other group, and you cannot compare. Keep this in mind for the lessons about sampling."),
    ],
    check: {
      question: "In the comparison, the field `region=west` has 90% among the strange events and 89% among the others. What do you conclude?",
      options: ["The region west causes most of the problems", "Nothing: most of the traffic comes from the west anyway", "The fault is in the region that is missing", "The two groups were built wrongly"],
      answer: 1,
      why: "A high share alone means nothing. Only the difference between the two groups is a clue.",
    },
  },
  {
    slug: "metrics-beside-events",
    title: "Metrics beside events",
    summary: "Use metrics where they are strong, avoid averages of averages, and connect a point in a chart with a real trace.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Events keep everything about a single request. A metric throws nearly everything away and keeps a number. After the lessons so far, you might think that metrics are only an old habit. They are not. This lesson shows what they do better, and which mistakes make them lie."),
      heading("What a metric is"),
      text("A metric is a number with a name, a time, and a few labels: `bookings_total{harbour=\"north\"} = 5120`. For each combination of labels, the store keeps one row of numbers over time, called a time series. Three kinds are important:"),
      list(
        "Counter: a number that only grows, such as all bookings since the start. You look at how fast it grows.",
        "Gauge: a value that goes up and down, such as memory in use.",
        "Histogram: several counters, one for each range of values. \"So many requests took up to 100 ms, so many up to 200 ms.\"",
      ),
      heading("Where metrics win"),
      list(
        "The price does not grow with traffic. A counter costs the same for ten requests and for ten million. An event costs something every time.",
        "They describe things that are no request: free disk space, temperature, length of a queue, connections in use.",
        "They speak when nothing happens. A machine without visitors sends no events, but its metrics still arrive.",
        "They are quick, which is good for alarms, and small, which is good for comparing with last year.",
      ),
      heading("Where they end"),
      text("The price grows with the number of different label combinations. Our practice file from the last lesson has 20,000 bookings. The six fields version, host, phone, harbour, payment and plan alone make 263 combinations, although each has only a few values. Add the customer number with 5,801 values, and you have almost as many series as bookings. So a metric store forces you to choose a few labels beforehand."),
      text("What would metrics have shown of the fault from the last lesson? A counter of slow bookings by version says: 9.2% on version 8.2. Another one by payment says: 9.5% with the wallet. Both are true and look like a mild problem. Nobody sees that it is one group with 100%, because the pair was never counted."),
      text("So use both. The metric tells you early and cheaply that something is wrong. The event tells you what."),
      heading("The average of averages"),
      text("Now to the lies. Two servers send their average every minute, and a chart shows the average of both. One server is busy and fast, the other has little to do and is slow. Try it:"),
      code("hist.py, part 1", `
import random
from bisect import bisect_left

r = random.Random(3)
busy  = [r.gauss(100, 15) for _ in range(9_500)]            # answer times in ms
quiet = [r.gauss(900, 100) for _ in range(500)]
everything = busy + quiet

def percentile(values, p):
    return sorted(values)[int(len(values) * p / 100)]

mean = lambda v: sum(v) / len(v)
print("mean of the two means:", round((mean(busy) + mean(quiet)) / 2),
      " true:", round(mean(everything)))
a, b = percentile(busy, 90), percentile(quiet, 90)
print("mean of the two p90:  ", round((a + b) / 2),
      " true:", round(percentile(everything, 90)))`),
      code("Output", `
mean of the two means: 495  true: 140
mean of the two p90:   570  true: 125`),
      text("The p90 is the value that 90 of 100 requests stay under. The chart shows 570 ms, and the truth is 125 ms. It can also go wrong in the other direction and hide a problem."),
      text("For the average, there is a rescue: send the sum and the number instead. Then you can add both over all servers and divide at the end. For percentiles, there is no such rescue. Once a server has sent only its p90, nobody can calculate the common one."),
      heading("Histograms can be added"),
      text("A histogram solves this, because counts can be added:"),
      code("hist.py, part 2", `
LIMITS = [25, 50, 100, 200, 400, 800, 1600]                 # upper ends of the buckets

def histogram(values):
    counts = [0] * (len(LIMITS) + 1)
    for v in values:
        counts[bisect_left(LIMITS, v)] += 1
    return counts

def guess(counts, p):                                       # assume even spread in a bucket
    goal, seen = sum(counts) * p / 100, 0
    for i, n in enumerate(counts[:-1]):
        if seen + n >= goal:
            low = LIMITS[i - 1] if i else 0
            return low + (LIMITS[i] - low) * (goal - seen) / n
        seen += n
    return LIMITS[-1]

one, two = histogram(busy), histogram(quiet)
both = [x + y for x, y in zip(one, two)]
print(one, two, both, sep="\\n")
for p in (90, 97):
    print(f"p{p} from the buckets:", round(guess(both, p)),
          " true:", round(percentile(everything, p)))`),
      code("Output", `
[0, 5, 4749, 4746, 0, 0, 0, 0]
[0, 0, 0, 0, 0, 90, 410, 0]
[0, 5, 4749, 4746, 0, 90, 410, 0]
p90 from the buckets: 189  true: 125
p97 from the buckets: 1015  true: 863`),
      text("Eight small numbers replace ten thousand times, and they can be added over servers and minutes. The sum also shows something that no average shows: there are two hills, one around 100 ms and one far to the right. Two hills almost always mean two different kinds of requests. A good question for your events is then: what distinguishes them?"),
      text("The price is precision. The p90 is 189 instead of 125, because all we know is \"between 100 and 200\". Put a limit exactly where your promise is. If you promise 300 ms, there must be a limit at 300, and then the number of bookings above it is exact. Newer systems also offer exponential histograms, which choose many fine limits by themselves."),
      heading("From a point in the chart to a trace"),
      text("A chart shows a point at 1,600 ms. Which request was it? The metric has forgotten. An exemplar is a small addition: next to some values, the metric keeps the number of one trace that landed there. A click on the point opens this trace. If you use the OpenTelemetry SDK and record the value while a span is current, the link can be added for you. Check whether your store keeps exemplars, because some drop them."),
      heading("Count before you throw away"),
      text("Later in this course, we keep only a part of all traces, to save money. If you calculate metrics from the traces that are left, all numbers are too small. If you keep all errors and one in ten good requests, the error rate looks nearly ten times too high. So make the metrics first, from all requests, and sample afterwards. Or store the weight of each kept trace and use it when counting. We do this in the lessons about sampling."),
      note("A simple rule for a new service: one counter and one histogram at each entrance, with route, status and version as labels. Machine values as gauges. Everything else goes into events."),
    ],
    check: {
      question: "Three servers send their p95 every minute. You want the p95 of the whole service. What do you do?",
      options: ["Take the average of the three values", "Take the largest of the three values", "Weight the three values by the number of requests", "Collect histograms from all three, add them, and read the p95 from the sum"],
      answer: 3,
      why: "A percentile cannot be calculated from other percentiles, not even with weights. Counts in the same buckets can be added.",
    },
  },
  {
    slug: "develop-with-production-in-view",
    title: "Develop with production in view",
    summary: "Plan before merging how you will recognise success, and compare the new build with the old one in small groups.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Tests show that your code does what you expected, in a world that you have built yourself. Production is the other world: real customers, old phones, full tables, slow neighbours. A change is finished when you have seen it work there. This lesson turns that sentence into a habit and a small program."),
      heading("A question before every merge"),
      text("Before you accept a change, yours or that of a colleague, ask: \"How will we know that it works?\" The answer must be something you can look up. An example:"),
      text("\"We keep the seat map in a cache, so that searching becomes faster.\""),
      text("How will we know? The search should show `cache.hit=true` for most requests, and its time should fall. And what could go wrong? Old seat maps might be shown. So we also write the age of the entry, `cache.age_s`, into the event, and look for bookings that fail with \"seat already taken\"."),
      text("If you cannot name a field that would show success, the change is not ready. The missing part belongs into the same change, not into a later one. In three weeks, nobody remembers what the code was meant to do."),
      text("Write the answer into the description of the change, as two short lines: what we expect to see, and what would worry us. This helps the reviewer, and it helps any person or AI tool that checks the release afterwards."),
      heading("Four questions after the release"),
      text("Within the first hour, while you still have everything in your head, look at production and answer:"),
      list(
        "Does the new code run at all? Is there an event that only it can write?",
        "Does it do what I expected? Look at the field that you named before.",
        "How does it compare with the old version, at the same time and for the same kind of requests?",
        "Is anything strange that I did not expect? New error places, new values, a longer tail of slow requests.",
      ),
      text("For the third question, the version must be in every event. Compare new and old at the same time, not today with yesterday. Yesterday had different customers."),
      text("A useful rule in many teams: for the first hour after a release, alarms go to the person who made the change. This is not a punishment. Nobody else can find the fault as quickly."),
      heading("Deploy and release are two things"),
      text("To deploy means to bring the code onto the servers. To release means to let customers use it. A feature flag separates the two. The code is there but sleeps, and a switch wakes it for one percent of the customers, for one harbour, or for your own staff. If something is wrong, you turn the switch back in seconds, without a new build."),
      text("This works only if the state of the flag is in the event. Otherwise you have two behaviours in production and cannot tell which request had which."),
      text("Letting a small part of the traffic go to the new build first is called a canary release. Many teams do this, watch the usual charts, see nothing, and continue. At 70 percent it breaks. Why did nobody see it? Because they looked at the total."),
      heading("A small group drowns in the total"),
      text("This program invents 60,000 requests. Two of a hundred go to a new build. In this build, one single thing is slower: the invoices of company customers."),
      code("canary.py", `
import random
from statistics import median

r = random.Random(11)
events = []
for _ in range(60_000):
    e = {"build": "new" if r.random() < 0.02 else "old",          # 2 of 100 get the new build
         "route": r.choice(["/search", "/search", "/search", "/book", "/invoice"]),
         "plan": r.choices(["free", "family", "company"], [80, 15, 5])[0]}
    e["ms"] = r.lognormvariate(4.6, 0.4)
    if e["build"] == "new" and e["route"] == "/invoice" and e["plan"] == "company":
        e["ms"] *= 1.6
    events.append(e)

def times(**wanted):
    return [e["ms"] for e in events if all(e[k] == v for k, v in wanted.items())]

print("everything:", round(median(times())), "ms")
print("old build: ", round(median(times(build="old"))), "ms   new build:",
      round(median(times(build="new"))), "ms")

def by_chance(old, new, rounds=1000):          # how often does pure luck look like this?
    seen, both, hits = median(new) / median(old), old + new, 0
    for _ in range(rounds):
        r.shuffle(both)
        hits += median(both[:len(new)]) / median(both[len(new):]) >= seen
    return hits / rounds

rows = []
for route in ("/search", "/book", "/invoice"):
    for plan in ("free", "family", "company"):
        old = times(build="old", route=route, plan=plan)
        new = times(build="new", route=route, plan=plan)
        rows.append((median(new) / median(old), route, plan, old, new))
for ratio, route, plan, old, new in sorted(rows, reverse=True)[:3]:
    print(f"{route:<9}{plan:<8} old {median(old):4.0f} ms  new {median(new):4.0f} ms  "
          f"{ratio - 1:+4.0%}  n={len(new):<4} by chance {by_chance(old, new):.1%}")`),
      code("Output", `
everything: 100 ms
old build:  100 ms   new build: 99 ms
/invoice company  old  101 ms  new  154 ms  +52%  n=13   by chance 0.1%
/search  free     old  100 ms  new  102 ms   +2%  n=560  by chance 12.7%
/book    family   old  100 ms  new  100 ms   +0%  n=39   by chance 46.7%`),
      text("The first two lines are what a normal chart shows. The new build even looks a little faster. Only the comparison in small groups finds the damage, and it does so while just 13 requests are affected. In most businesses, company customers are few and pay the most."),
      heading("Is it luck?"),
      text("With small groups, luck is always a suspect. The function `by_chance` gives a feeling for it, and you can understand it without statistics. It throws the times of old and new into one pot, draws 13 at random, and looks whether they are also so much slower than the rest. It repeats this a thousand times. For the invoices, this happened about once. So luck is a bad explanation. For the search, it happened 127 times, so a difference of 2 percent says nothing."),
      text("One warning: if you look at a hundred groups, about one of them reaches 1 percent by luck alone. Take the surprising ones as a reason to look again, for example at the next 200 requests, and not as a proof."),
      heading("Who is in the small group?"),
      text("A comparison is only fair if both groups are alike. Three typical mistakes:"),
      list(
        "The canary gets only your own staff. They have fast networks, few bookings, and no old phones.",
        "The new machine has just started, its caches are empty, and it seems slow. Compare it with an old build that was started at the same moment.",
        "The danger grows with the amount. Two percent of the traffic will never fill up a lock in the database. For this, watch the shared resources, such as waiting connections, at every step.",
      ),
      text("And some damage has no effect on time or errors at all, such as a wrong price. For this, you need fields with business values: average sum per seat, share of bookings with discount. Compare these between the builds as well."),
    ],
    check: {
      question: "The new build runs for 2% of the customers. All charts of the whole service look normal. What do you know?",
      options: ["Little: a fault in 2% of the traffic hardly moves the total, so compare the two builds directly", "The new build is correct", "The canary is too small to see anything", "The charts are wrong"],
      answer: 0,
      why: "The total consists of 98% old build. Only a direct comparison, best in small groups, says something about the new one.",
    },
  },
  {
    slug: "objectives-counted-from-events",
    title: "Objectives counted from events",
    summary: "Turn a promise to customers into a function that marks each event as good, bad or not counted, and avoid the usual mistakes.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("An alarm at night should mean: \"Customers are suffering now, and you can do something.\" Many alarms mean something else: \"The processor is at 85 percent.\" Perhaps a backup is running, and nobody notices anything. After fifty such nights, people no longer look, and the one real alarm goes under."),
      text("The way out is to measure what customers feel. How to choose a goal and what a company does with it belongs to the subject of site reliability. Here we look at the part that observability has to deliver: counting correctly."),
      heading("Three terms"),
      list(
        "The indicator, SLI, says for each request whether it was good.",
        "The objective, SLO, says how many should be good in a period: \"99 of 100 bookings within 30 days\".",
        "The error budget is the rest: the one of a hundred that may be bad.",
      ),
      heading("An indicator is a function"),
      text("Take the promise: \"A customer can book a ferry, and it goes quickly.\" As code:"),
      code("sli.py", `
LIMIT = 800

def good(e):
    """True, False, or None if the event does not count."""
    if not e.get("main") or e["route"] != "/book" or e.get("robot"):
        return None
    if e["status"] in (400, 404, 409):         # wrong input, ferry unknown, ferry full
        return None
    return e["status"] < 500 and e["ms"] <= LIMIT

events = [
    {"main": True,  "route": "/book",   "status": 200, "ms": 120},
    {"main": True,  "route": "/book",   "status": 200, "ms": 2300},
    {"main": True,  "route": "/book",   "status": 503, "ms": 15},
    {"main": True,  "route": "/book",   "status": 409, "ms": 40},
    {"main": True,  "route": "/health", "status": 200, "ms": 1},
    {"main": False, "route": "/book",   "status": 500, "ms": 30},
    {"main": True,  "route": "/book",   "status": 200, "ms": 95, "robot": True},
    {"main": True,  "route": "/book",   "status": 200, "ms": 640},
]
answers = [good(e) for e in events]
print(answers)
counted = [a for a in answers if a is not None]
print(f"{sum(counted)} of {len(counted)} good = {sum(counted) / len(counted):.0%}")`),
      code("Output", `
[True, False, False, None, None, None, None, True]
2 of 4 good = 50%`),
      text("The important idea is the third answer. Most beginners return only true or false. But an event that does not count must not make the result better or worse."),
      heading("Two questions, in this order"),
      text("First: does this event belong to the promise at all? Second: if yes, was it good? Each line of the first part prevents a typical mistake:"),
      list(
        "Health checks. A load balancer asks `/health` every few seconds, and the answer is always fast. Counted along, they hide a real fault behind thousands of good answers.",
        "Robots and your own test requests, for the same reason.",
        "Inner spans. The sixth event is a failed call that belongs to a larger request. If you leave out the condition `main`, attempts are counted instead of customers. This is the filter that is forgotten most often, also by AI tools that write such rules for you.",
        "Mistakes of the customer. \"Ferry is full\" is a correct answer.",
      ),
      text("Be careful with the last one. If a new version of the app sends wrong data, all bookings get status 400, and your indicator stays at 100 percent. So do not hide this group completely. Watch in a second alarm whether the share of 400 answers suddenly grows."),
      text("The second part needs both conditions. An error after 15 ms is fast, but not good. An answer after 2,300 ms is correct, but the customer has left."),
      heading("Count events, not minutes"),
      text("Many tools can only do something else: they look at each minute and ask, \"Was more than 5 percent bad in this minute?\" At the end, they count bad minutes. See how much this distorts. The following program builds three days, with 100 bookings a minute by day and 2 at night. For one hour by day, 7 of 100 bookings fail. For one hour at night, half of them fail."),
      code("windows.py", `
import random
r = random.Random(1)
minutes = []
for m in range(3 * 1440):
    n = 2 if (m // 60) % 24 < 6 else 100
    share = 0.002
    if 2000 <= m < 2060: share = 0.07          # an hour by day in which 7 of 100 fail
    if 3000 <= m < 3060: share = 0.5           # an hour at night in which half fail
    minutes.append((n, sum(r.random() < share for _ in range(n))))
bad_minutes = [i for i, (n, b) in enumerate(minutes) if b / n > 0.05]
all_, bad = sum(n for n, _ in minutes), sum(b for _, b in minutes)
print("by time:  ", len(bad_minutes), "of", len(minutes), "minutes bad")
print("by events:", bad, "of", all_, "bookings bad")
for name, a in (("day hour:  ", 2000), ("night hour:", 3000)):
    print(name, sum(a <= i < a + 60 for i in bad_minutes), "bad minutes,",
          sum(b for _, b in minutes[a:a + 60]), "bad bookings")`),
      code("Output", `
by time:   91 of 4320 minutes bad
by events: 1063 of 326160 bookings bad
day hour:   37 bad minutes, 381 bad bookings
night hour: 50 bad minutes, 67 bad bookings`),
      text("By minutes, the night was worse than the day: 50 against 37. In truth, almost six times as many customers were hit by day. The method also threw away 23 minutes of the day hour, because chance kept them just under 5 percent, although customers suffered in them, too."),
      text("The error is even larger with a strict promise. If 99.99 percent of the month has to be good, only 4.3 minutes may be bad. A single minute with 6 percent of errors then uses almost a quarter of the budget, although 94 of 100 customers noticed nothing."),
      heading("Changing your mind later"),
      text("Your first limit will be wrong. Perhaps 800 ms is too generous, or robots were counted. With raw events, you change one line and calculate the last 30 days again. With stored counters of good and bad minutes, you begin from zero and wait a month."),
      text("There is a second gain. When the alarm rings, you already have the bad events. Give them to the comparison from the lesson about causes: `strange` is simply `good(e) is False`, and the others are `good(e) is True`. The first list of suspects can stand in the alarm message."),
      text("If you count so many requests that you must sample them, use the weights, or count before sampling. Both come later in this course."),
      heading("Alarms you can delete"),
      text("After introducing such an objective, look through your old alarms. Keep one only if it tells you that customers suffer or will surely suffer soon, and if a person has to think and act. \"The disk will be full in six hours\" is a good alarm. \"Processor at 85 percent\" is a value for a chart. And what a script repairs alone needs no alarm, only an event that you can count on Monday."),
    ],
    check: {
      question: "The indicator for searching is at 99.99%, but customers complain about errors. Which mistake is likely?",
      options: ["The limit in milliseconds is too low", "The period of 30 days is too short", "Too many events return None", "Health checks are counted along and hide the failures"],
      answer: 3,
      why: "Thousands of fast, successful checks make the share look good. They do not belong to the promise and must return None.",
    },
  },
  {
    slug: "burn-alerts-that-look-ahead",
    title: "Burn alerts that look ahead",
    summary: "Predict from recent events when the error budget will be empty, and see why the expected traffic decides how early you wake up.",
    level: "advanced",
    minutes: 14,
    body: [
      text("You can count good and bad events. Now the question is when to wake somebody. An alarm at the moment when the budget is empty comes too late. An alarm at each error comes far too often. What you want to know is: if it goes on like this, when will the budget be gone?"),
      heading("A window that moves"),
      text("First, choose the period. Many begin with the calendar month. Then the budget is full again on the first day, whatever happened on the 31st. Customers do not forget at midnight. So take a sliding window: always the last 30 days. Every hour, a new hour comes in, and the oldest one falls out. Old faults disappear slowly, and there is no day with a sudden fresh start."),
      heading("Three simple rules and their limits"),
      list(
        "Warn when only 30 percent of the budget is left. This does not know whether the rest lasts for a month or for ten minutes.",
        "Warn when more than 5 percent of requests fail within ten minutes. At night, one failed booking of three is already 33 percent.",
        "Compare with what the budget allows. This is the burn rate. A value of 1 means that the budget is used up exactly at the end of the window, 10 means ten times as fast. Count failures against the usual amount of traffic, and then a single error at night does not wake anybody.",
      ),
      text("The third rule is good and widespread. But it only describes the present. The next step is to calculate a forecast."),
      heading("Two windows for a forecast"),
      text("You need two numbers:"),
      list(
        "How far do I look ahead? If you want to be warned eight hours before the budget is empty, look eight hours ahead.",
        "How far do I look back, to learn how bad it is at the moment?",
      ),
      text("Both must fit together. Fifteen bad minutes say little about the next three days. And three days of history hide a fire that began ten minutes ago. A good start is to look back a quarter of the time that you look ahead: two hours back for eight hours ahead, six hours back for one day ahead. Use several pairs side by side, because each sees another kind of fault."),
      heading("What will come?"),
      text("The share of errors in the last two hours is known. For the forecast, you multiply it by the number of requests that will come. Here lies the most common mistake. \"As many as in the last two hours\" sounds sensible, and at three in the morning it is terribly wrong. In the morning, the customers arrive."),
      text("The following program compares both ways. The ferry company has 60 bookings an hour at night and 1,500 by day. The promise is 99 percent in 30 days. At one o'clock at night, a bad release arrives, and 80 percent of the bookings fail."),
      code("burn.py", `
import random

TARGET, WINDOW = 0.99, 30 * 24                 # 99 of 100 bookings good, 30 days in hours
r = random.Random(5)

def traffic(hour):                             # quiet nights, busy days
    return 60 if hour % 24 < 6 else 1_500

total = [traffic(h) for h in range(31 * 24)]
bad = [round(t * r.uniform(0.002, 0.006)) for t in total]
start = 30 * 24 + 1                            # last night at one o'clock: a bad release
for h in range(start, len(total)):
    bad[h] = round(total[h] * 0.8)

def forecast(now, back, ahead, expected):
    """Share of the error budget that is left \`ahead\` hours from now, if nothing changes."""
    keep = range(now + ahead - WINDOW, now)    # hours that are still in the window then
    recent = range(now - back, now)
    rate = sum(bad[h] for h in recent) / sum(total[h] for h in recent)
    coming = expected(now, back, ahead)
    all_ = sum(total[h] for h in keep) + coming
    failed = sum(bad[h] for h in keep) + coming * rate
    return 1 - failed / (all_ * (1 - TARGET))

def like_just_now(now, back, ahead):           # as much traffic as in the last hours
    return sum(total[now - back:now]) * ahead / back

def like_last_week(now, back, ahead):          # as much as in the same hours a week ago
    return sum(total[now - 168:now - 168 + ahead])

for clock in (2, 3, 4, 6, 7, 8, 9, 10):
    now = 30 * 24 + clock
    print(f"{clock:02d}:00  bad {bad[now - 1]:>4} of {total[now - 1]:>4}"
          f"   left now {forecast(now, 1, 0, like_just_now):4.0%}"
          f"   in 8 h: simple {forecast(now, 2, 8, like_just_now):5.0%}"
          f"   last week {forecast(now, 2, 8, like_last_week):5.0%}")`),
      code("Output", `
02:00  bad   48 of   60   left now  60%   in 8 h: simple   58%   last week   30%
03:00  bad   48 of   60   left now  60%   in 8 h: simple   55%   last week  -15%
04:00  bad   48 of   60   left now  59%   in 8 h: simple   54%   last week  -29%
06:00  bad   48 of   60   left now  58%   in 8 h: simple   53%   last week  -58%
07:00  bad 1200 of 1500   left now  43%   in 8 h: simple  -18%   last week  -73%
08:00  bad 1200 of 1500   left now  29%   in 8 h: simple  -88%   last week  -88%
09:00  bad 1200 of 1500   left now  14%   in 8 h: simple -102%   last week -102%
10:00  bad 1200 of 1500   left now  -0%   in 8 h: simple -117%   last week -117%`),
      heading("Read the table"),
      text("The alarm rings when a forecast falls below zero."),
      list(
        "With the expected traffic of last week, this happens at three o'clock. There were only 96 failed bookings so far, and the budget has hardly moved. But the forecast knows what happens when the city wakes up.",
        "With the simple method, it happens at seven o'clock, an hour after the rush began. By then 1,440 bookings have failed, and at ten the budget is gone.",
      ),
      text("Four hours are the difference between a quiet repair at night and a bad morning. And the measured data were the same. Only the assumption about the future was better."),
      text("The line `keep` hides a detail that is often forgotten. Eight hours from now, the window will have moved as well. The oldest eight hours have fallen out by then, with their good and bad events. Without this step, a large fault from 30 days ago would keep an alarm going, although it is about to leave."),
      heading("With or without the past"),
      text("There are two kinds of such alarms. The one above knows how much of the budget has been used in the last 30 days. If little is left, it rings earlier. The other kind ignores the past and only asks: \"Would the present rate use up a whole budget in eight hours?\" It needs less calculation. And it always reacts in the same way to the same fault, which some teams prefer. For a service that burns a lot, the first kind can ring all the time, so that everybody gets used to it."),
      text("Do not recalculate 30 days of raw events every minute. Keep a small table with good and bad for each hour, and add the newest events. The raw events are still there if the definition of \"good\" changes."),
      heading("Against false alarms"),
      list(
        "Ask for a minimum of events. If only two bookings came in two hours and one failed, the rate is 50 percent, and it means nothing. A rule could be: at least ten failures in the period before a person is woken.",
        "Two levels are enough for most teams. A forecast of hours wakes somebody. A forecast of several days writes a ticket for the next morning.",
        "Do not be surprised if the alarm \"empty in eight hours\" rings and \"empty in four days\" is silent. The second one looks back a whole day, and most of it was good. Act on whichever rings first.",
        "With very strict promises, such as 99.99 percent, no person is fast enough. A complete failure uses the budget of a month in about four minutes. There, a machine must react, for example by going back to the old version.",
      ),
      text("And when it rings, the message should not only contain a percentage. Add the share of errors, the first bad minute, and the top three differences from the comparison between good and bad events. The person who gets up at three o'clock is grateful for every step that is already done."),
    ],
    check: {
      question: "At 4 a.m., half of the bookings fail, but only six an hour come in. Why can this be urgent?",
      options: ["Because each error at night counts double", "Because the same share of errors will hit the full traffic in a few hours", "Because the window ends at midnight", "It is never urgent, six bookings are not important"],
      answer: 1,
      why: "The share describes how broken the service is. The damage is the share times the coming traffic, and this will be large in the morning.",
    },
  },
  {
    slug: "a-build-as-a-trace",
    title: "A build as a trace",
    summary: "Record each step of a build with a small wrapper, find the path that really decides the waiting time, and measure unreliable tests.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Your team waits for the build, every day, many times. \"It is slow\" is a feeling, and \"the tests are flaky\" is a legend. A build has a beginning, an end, and steps inside steps, some of them at the same time. This is exactly the shape of a trace."),
      text("Builds are also the best place to try all this for the first time. There are only a few hundred a day, so you can keep all of them. Nothing breaks for customers if you make a mistake. And every one of these events costs a person several minutes of waiting."),
      heading("A wrapper for each step"),
      text("We put a small program in front of each command. It starts the command, measures, and writes a span."),
      code("step.py", `
"""Usage: python3 step.py "name" command ...   Runs a command and writes a span about it."""
import json, os, subprocess, sys, time

name, command = sys.argv[1], sys.argv[2:]
given = os.environ.get("TRACEPARENT", "").split("-")
trace_id, parent = (given[1], given[2]) if len(given) == 4 else (os.urandom(16).hex(), None)
span_id = os.urandom(8).hex()

env = {**os.environ, "TRACEPARENT": f"00-{trace_id}-{span_id}-01"}     # for steps inside
start = time.time()
code = subprocess.run(command, env=env).returncode
with open(os.environ.get("SPANS", "build.jsonl"), "a") as out:
    out.write(json.dumps({
        "trace_id": trace_id, "span_id": span_id, "parent_id": parent, "service": "build",
        "name": name, "start": start, "ms": round((time.time() - start) * 1000, 1),
        "exit": code, "branch": os.environ.get("BRANCH", "main"),
        "runner": os.uname().nodename}) + "\\n")
sys.exit(code)`),
      text("Between services, the context travelled in a header. Between a program and the programs that it starts, it travels in an environment variable. By custom, it is named `TRACEPARENT` and has the same form as the header. Each wrapper reads it, takes it as its parent, and gives its own number to everything inside."),
      text("The last line is important. The wrapper must end with the same result as the command. Otherwise, a failed test looks like a success, and the build goes on."),
      heading("A build to look at"),
      text("Here, `sleep` plays the part of the real work, so that you can run it anywhere:"),
      code("build.sh", `
set -e
step() { python3 step.py "$@"; }
step "get sources" sleep 0.3
step "get libraries" sleep 1.2
step "compile" sleep 0.8 &
A=$!
step "check style" sleep 0.4 &
B=$!
wait $A; wait $B
step "all tests" bash tests.sh
step "pack" sleep 0.5`),
      code("tests.sh", `
python3 step.py "unit tests" sleep 0.7 &
python3 step.py "seat map tests" sleep 1.9 &
python3 step.py "payment tests" sleep 0.9 &
wait`),
      code("Start it, and draw it with waterfall.py from the lesson about traces", `
unset TRACEPARENT
python3 step.py "build 812" bash build.sh
python3 waterfall.py build.jsonl

build 812           build     4896.6 ms |########################################
  get sources       build      302.0 ms |##
  get libraries     build     1202.0 ms |   ##########
  compile           build      802.3 ms |             #######
  check style       build      402.0 ms |             ###
  all tests         build     1935.8 ms |                    ################
    unit tests      build      702.2 ms |                    ######
    payment tests   build      902.8 ms |                    #######
    seat map tests  build     1902.2 ms |                    ################
  pack              build      502.5 ms |                                    ####`),
      text("Why `unset`? In my first try, the tool reported \"orphan: build 812 - its parent never arrived\". My terminal had been started by another program that had already set this variable. So my build believed that it was part of a foreign trace. A plain `wait` at the end of `tests.sh` has a trap, too: it does not report failures of the background steps. In a real script, wait for each one separately, as in `build.sh`."),
      heading("The critical path"),
      text("Which step would you make faster? The sum of all steps is about 6.7 seconds, but the build takes 4.9, because some run side by side. Only some of the steps decide the time. This chain of steps is called the critical path: at each moment, the step that everybody was waiting for."),
      text("To find it, walk backwards from the end. Which step finished last? Before it began, which one had finished last? And so on."),
      code("critical.py", `
import json, sys

spans = [json.loads(line) for line in open(sys.argv[1])]
children = {}
for s in spans:
    s["end"] = s["start"] + s["ms"] / 1000
    children.setdefault(s["parent_id"], []).append(s)

def path(s, until):
    """Walk backwards from the end and collect who kept us waiting."""
    parts = []
    for c in sorted(children.get(s["span_id"], []), key=lambda c: -c["end"]):
        if c["start"] >= until:
            continue                               # ran beside somebody who took longer
        end = min(c["end"], until)
        parts.append((s["name"] + " itself", until - end))
        parts += path(c, end)
        until = c["start"]
    own = s["name"] + (" itself" if s["span_id"] in children else "")
    parts.append((own, until - s["start"]))
    return parts

[root] = children[None]
total = {}
for name, seconds in path(root, root["end"]):
    total[name] = total.get(name, 0) + seconds
for name, seconds in sorted(total.items(), key=lambda t: -t[1]):
    if seconds > 0.05:
        print(f"{name:<18}{seconds:6.2f} s {seconds / (root['ms'] / 1000):5.0%}")`),
      code("python3 critical.py build.jsonl", `
seat map tests      1.90 s   39%
get libraries       1.20 s   25%
compile             0.80 s   16%
pack                0.50 s   10%
get sources         0.30 s    6%
build 812 itself    0.15 s    3%`),
      text("The unit tests, the payment tests and the style check are not in the list. I tried what this means. When I shortened the unit tests from 0.7 to 0.1 seconds, the build took 4.91 seconds, as long as before. When I took the libraries from a cache, in 0.1 seconds, it took 3.80."),
      text("After each improvement, calculate the path again. If you bring the seat map tests down to 0.8 seconds, the payment tests become the longest, and more work on the seat map gains nothing."),
      text("More processors are a similar case. They help only where work is split up. If a step runs on one processor, seven others will watch it. Measure one build on a larger machine before you pay for it."),
      heading("Unreliable tests"),
      text("A flaky test fails sometimes and passes at the next try, although the code is the same. Many teams let the build repeat it automatically. Then nobody sees it any more, except in the waiting time. This program plays 20,000 builds of about nine minutes, which start again from the beginning if the test fails:"),
      code("flaky.py", `
import random

r = random.Random(8)

def build(fails):                              # minutes of one build with a flaky test
    minutes = r.gauss(9, 0.5)
    while r.random() < fails:                  # the test fails: run everything once more
        minutes += r.gauss(9, 0.5)
    return minutes

for fails in (0, 0.02, 0.05, 0.15):
    times = sorted(build(fails) for _ in range(20_000))
    print(f"test fails in {fails:4.0%}: p50 {times[10_000]:4.1f}  p90 {times[18_000]:4.1f}"
          f"  p99 {times[19_800]:4.1f} minutes")
many = 1 - 0.998 ** 100
print(f"100 tests that each fail in 0.2% of runs: {many:.0%} of builds are hit")`),
      code("Output", `
test fails in   0%: p50  9.0  p90  9.6  p99 10.2 minutes
test fails in   2%: p50  9.0  p90  9.7  p99 18.0 minutes
test fails in   5%: p50  9.0  p90  9.8  p99 18.7 minutes
test fails in  15%: p50  9.1  p90 17.8  p99 27.3 minutes
100 tests that each fail in 0.2% of runs: 18% of builds are hit`),
      text("The typical build, the p50, does not move at all. Only the high percentiles show that some people wait twice as long. So never judge a build by its median alone. And the last line shows how harmless-looking tests add up: 100 tests with two failures in a thousand runs each, and almost every fifth build is hit."),
      text("Write a field `attempt` into each test span. A test that failed at attempt 1 and passed at attempt 2 on the same code is flaky, by definition. Sort by the number of such cases, and you have a list of work instead of a legend."),
      heading("What else to write down"),
      list(
        "Repository, branch, change number and author. Builds of the main branch matter to everybody, builds of a side branch to one person.",
        "Whether the cache was hit, and how large the result is.",
        "The time in the queue before the build got a machine. Developers wait for this, too.",
        "For failures: is it the code, or was it the network or a full disk? Two place names, as in the lesson about fields.",
      ),
      text("Then you can make a promise, as for customers: \"95 of 100 builds of the main branch finish in under ten minutes.\" For real build systems, there are ready extensions that send traces. The step inside your scripts still needs a wrapper like ours. The common names of OpenTelemetry also contain a group for builds, which starts with `cicd.`."),
    ],
    check: {
      question: "In a build, the unit tests take 4 minutes and run beside the browser tests, which take 9. You make the unit tests twice as fast. How much shorter is the build?",
      options: ["4 minutes", "2 minutes", "1 minute", "Not at all, because everybody waits for the browser tests"],
      answer: 3,
      why: "Only steps on the critical path shorten the whole. The unit tests finish early either way.",
    },
  },
  {
    slug: "a-tiny-column-store",
    title: "A tiny column store",
    summary: "Build a store for events in sixty lines of Python and measure why keeping columns apart makes questions fast.",
    level: "advanced",
    minutes: 13,
    body: [
      text("In all lessons so far, we asked questions of a file with a few thousand events. A busy company writes thousands of wide events per second and wants an answer within seconds, about any field. How can that work? You will understand it best by building it."),
      heading("What makes this kind of data special"),
      list(
        "You write events once and never change them.",
        "You nearly always ask about a period: the last hour, last Tuesday.",
        "You ask about any field, and you do not know beforehand which one.",
        "An event has a hundred fields or more, but a question uses three or four of them.",
      ),
      text("The usual way to make a question fast is an index: an extra list, sorted by one field. With a hundred fields, you would need a hundred indexes. They would be larger than the data, and each new event would have to be entered into all of them."),
      text("The other idea is to need no index at all, by reading very little. For this, look at how the data lies on the disk."),
      heading("Rows or columns"),
      text("In a normal file, one event lies next to the other, with all its fields. If you want to know the average of `ms`, the disk still brings all other fields, too. This is called row storage. It is right for a shop that opens one complete order."),
      text("In column storage, each field has its own file: all versions in one, all times in another. The third entry in every file belongs to the third event. For the average of `ms`, you read a single file."),
      text("There is a second gain. In a file with only versions, the same few values come again and again. Such data can be packed very small."),
      heading("The program"),
      text("First, we need events. This writes 300,000 of them, about an hour of traffic:"),
      code("make.py", `
import json, random

r = random.Random(1)
t = 1_790_000_000_000                          # start time in milliseconds
with open("rows.jsonl", "w") as out:
    for n in range(300_000):
        t += r.randint(0, 24)
        out.write(json.dumps({
            "time": t, "trace": f"{r.getrandbits(128):032x}", "service": "booking",
            "version": r.choice(["8.1", "8.1", "8.2"]),
            "harbour": r.choice(["north", "south", "island"]),
            "payment": r.choice(["card", "card", "wallet", "voucher"]),
            "phone": r.choice(["android", "iphone"]), "customer": f"C-{r.randrange(50_000):05d}",
            "text": "booking stored after check of seats and payment",
            "status": 500 if r.random() < 0.004 else 200, "seats": r.choice([1, 1, 2, 2, 4]),
            "ms": round(r.lognormvariate(4.4, 0.4))}) + "\\n")`),
      text("Now the store:"),
      code("store.py", `
import json, os, zlib
from array import array

SEGMENT = 50_000                                   # events per folder

def pack(values):
    """Turn one column into small numbers and compress them."""
    if all(isinstance(v, int) for v in values):
        steps = [values[0]] + [b - a for a, b in zip(values, values[1:])]
        kind, words, codes = "steps", None, steps
    else:
        words = list(dict.fromkeys(values))        # each different value once
        place = {w: i for i, w in enumerate(words)}
        kind, codes = "words", [place[v] for v in values]
    head = json.dumps([kind, words]).encode()
    return zlib.compress(len(head).to_bytes(4) + head + array("q", codes).tobytes(), 1)

def unpack(data):
    raw = zlib.decompress(data)
    size = int.from_bytes(raw[:4])
    kind, words = json.loads(raw[4:4 + size])
    codes = array("q", raw[4 + size:])
    if kind == "words":
        return [words[c] for c in codes]
    out, now = [], 0
    for step in codes:
        now += step
        out.append(now)
    return out

def write(rows, folder):
    for n in range(0, len(rows), SEGMENT):
        part = rows[n:n + SEGMENT]
        home = f"{folder}/{n // SEGMENT:04d}"
        os.makedirs(home, exist_ok=True)
        for field in part[0]:
            with open(f"{home}/{field}", "wb") as f:
                f.write(pack([row[field] for row in part]))
        times = [row["time"] for row in part]
        with open(f"{home}/range.json", "w") as f:
            json.dump([min(times), max(times)], f)

def read(folder, fields, start, end):
    """Give back rows of the wanted fields. Counts the bytes that were read."""
    for name in sorted(os.listdir(folder)):
        low, high = json.load(open(f"{folder}/{name}/range.json"))
        if high < start or low > end:
            continue                               # the whole segment is outside
        columns = []
        for field in ["time", *fields]:
            data = open(f"{folder}/{name}/{field}", "rb").read()
            read.bytes += len(data)
            columns.append(unpack(data))
        for t, *values in zip(*columns):
            if start <= t <= end:
                yield values
read.bytes = 0`),
      heading("Three ideas in it"),
      text("Idea one: short codes for repeated words. The column \"payment\" becomes a list of its different values, `[\"card\", \"wallet\", \"voucher\"]`, and then a number for each event: 0, 0, 1, 0, 2. This is called dictionary encoding."),
      text("Idea two: steps instead of large numbers. The times are numbers with 13 digits, but from one event to the next, only a few milliseconds pass. So we store the first time and then only the differences: 7, 0, 19, 3. This is delta encoding. Small numbers compress well."),
      text("Idea three: segments with a label. Every 50,000 events, a new folder begins. In `range.json` stands the smallest and the largest time in it. If your question is about ten minutes, all folders outside are skipped without opening a column. The events inside a folder need not be sorted. A late one only makes the range a little wider."),
      heading("The race"),
      code("race.py", `
import json, os, shutil, time
from collections import defaultdict
import store

rows = [json.loads(line) for line in open("rows.jsonl")]
shutil.rmtree("columns", ignore_errors=True)
store.write(rows, "columns")
first, last = rows[0]["time"], rows[-1]["time"]

def by_version(triples):                           # average time of wallet bookings
    total = defaultdict(lambda: [0, 0])
    for version, payment, ms in triples:
        if payment == "wallet":
            total[version][0] += ms
            total[version][1] += 1
    return {v: round(s / n, 1) for v, (s, n) in sorted(total.items())}

def from_lines():
    for line in open("rows.jsonl"):
        e = json.loads(line)
        yield e["version"], e["payment"], e["ms"]

t = time.perf_counter()
print(by_version(from_lines()))
print(f"lines: {os.path.getsize('rows.jsonl') / 1e6:.2f} MB, {time.perf_counter() - t:.2f} s")
for name, start in (("columns", first), ("last 10 minutes", last - 600_000)):
    store.read.bytes, t = 0, time.perf_counter()
    print(by_version(store.read("columns", ["version", "payment", "ms"], start, last)))
    print(f"{name}: {store.read.bytes / 1e6:.2f} MB, {time.perf_counter() - t:.2f} s")`),
      code("Output on my computer", `
{'8.1': 87.7, '8.2': 88.2}
lines: 86.52 MB, 0.67 s
{'8.1': 87.7, '8.2': 88.2}
columns: 1.25 MB, 0.09 s
{'8.1': 88.1, '8.2': 88.9}
last 10 minutes: 0.21 MB, 0.02 s`),
      text("The answers are the same. But instead of 86.5 MB, we read 1.25 MB, about a seventieth. With a time limit, it is 0.21 MB. The files were already in memory here. From a disk or from storage in a cloud, the number of bytes decides nearly everything, and the distance grows."),
      text("Real stores add another trick: every segment can be worked on by another processor or machine. Each one returns a sum and a count, and these can be added at the end. You know from the lesson about metrics why it has to be a sum and a count, and not an average."),
      heading("Where the space goes"),
      text("I also looked at the size of each column over all segments, in kB:"),
      code("Size of the columns", `
text            11.0       the same sentence in every event
service         10.8       only one value
status          16.0       nearly always 200
version        151.6
time           365.9
ms             544.9
customer     1,374.5       50,000 different customers
trace        6,589.2       a different value in every event`),
      text("A sentence of 47 letters in every event costs almost nothing, because it is always the same. A trace number has only 32 letters, and it takes two thirds of the whole store. What costs space is not the number of fields or their length, but surprise: how different the values are. This is why a wide event with a hundred fields is cheaper than it looks. Most fields hardly change."),
      text("Order helps as well. I sorted one segment by payment and version before packing. The column \"payment\" shrank from 31.9 kB to 2.1 kB, because equal values then lie next to each other. In exchange, the time column grew from 61.0 to 89.3 kB, since the times now jump. Every order is good for some columns and bad for others."),
      heading("Its weak side"),
      text("Ask for a single trace by its number. The store has no choice: it must read the whole column of trace numbers, 7.5 MB together with the others that I needed, to find one line. And if you want all hundred fields of this event, it opens a hundred files."),
      text("The solution in real systems is a small helper for each segment that can say quickly: \"this number is certainly not here\". You will use one in the next lesson."),
      text("Changing old data is also hard. A column in the middle of a packed file cannot be corrected in place. Events hardly need it, but there is one case that you must plan: a customer demands that their data be deleted. It is easiest if no personal data is in there."),
    ],
    check: {
      question: "A question uses 3 of 200 fields. Why is a column store so fast here, even without any index?",
      options: ["It keeps all answers from yesterday", "It sorts the events by each field", "It reads only the files of these three fields, and these are packed small", "It leaves out every second event"],
      answer: 2,
      why: "The work depends on the bytes that are read. The other 197 columns are not touched at all.",
    },
  },
  {
    slug: "events-in-a-real-column-store",
    title: "Events in a real column store",
    summary: "Put twenty million events into ClickHouse and see what order, types and small helper indexes do to the cost of a question.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Our little store showed the idea. Now we use a finished one: ClickHouse, a free database that keeps columns apart. Other systems with the same basic idea exist. The rules in this lesson help you with each of them, because they follow from the way the data lies on the disk."),
      heading("Start and fill"),
      code("Start a server for practice", `
docker run -d --name events -e CLICKHOUSE_SKIP_USER_SETUP=1 clickhouse/clickhouse-server:latest
docker exec -it events clickhouse-client`),
      text("The variable switches off the setup of a user with a password. This is only for a practice container that nobody else can reach."),
      code("A table for events", `
CREATE TABLE bookings
(
    time      DateTime64(3),
    trace     FixedString(32),
    service   LowCardinality(String),
    version   LowCardinality(String),
    harbour   LowCardinality(String),
    payment   LowCardinality(String),
    customer  String,
    status    UInt16,
    ms        UInt32,
    more      Map(String, String)
)
ENGINE = MergeTree
PARTITION BY toDate(time)
ORDER BY (service, time);`),
      code("Twenty million invented events, 50 per second", `
INSERT INTO bookings
SELECT toDateTime64('2026-12-01 00:00:00', 3) + number * 0.02,
       lower(hex(MD5(toString(number)))),
       ['booking', 'bank', 'mailer', 'timetable'][1 + rand(1) % 4],
       ['8.1', '8.1', '8.2'][1 + rand(2) % 3],
       ['north', 'south', 'island'][1 + rand(3) % 3],
       ['card', 'card', 'wallet', 'voucher'][1 + rand(4) % 4],
       'C-' || toString(rand(5) % 50000),
       if(rand(6) % 250 = 0, 500, 200),
       50 + rand(7) % 200,
       map('seats', toString(1 + rand(8) % 4), 'phone', ['android', 'iphone'][1 + rand(9) % 2],
           'language', ['de', 'en', 'fr', 'pl'][1 + rand(10) % 4], 'route', '/book')
FROM numbers(20000000);`),
      text("On my computer with four processors, this took ten seconds. The data has 3.25 GB in memory form and 540 MB on the disk."),
      text("You recognise the parts of our own store:"),
      list(
        "`LowCardinality` is the dictionary: short codes for repeated words.",
        "Each insert writes a new part, our segment. In the background, small parts are merged into larger ones. So insert many events at once, for example every second, and not each one alone.",
        "`ORDER BY` decides how the rows are sorted inside a part. This is the most important line of the table.",
      ),
      heading("The first questions"),
      text("The client shows after each question how many rows it has read. My results:"),
      code("All bookings paid by wallet", `
SELECT version, count(), round(avg(ms), 1) FROM bookings
WHERE payment = 'wallet' GROUP BY version ORDER BY version;

8.1   3337432   149.5
8.2   1664200   149.6
0.076 s, 20,000,000 rows read, 120 MB`),
      text("Payment is not in the sort order, so all twenty million rows had to be looked at. It still took less than a tenth of a second, because only three columns were read. Now add what you nearly always know, the service and the time:"),
      code("The same for one service and ten minutes", `
... AND service = 'booking'
    AND time BETWEEN '2026-12-03 10:00:00' AND '2026-12-03 10:10:00'

0.007 s, 16,384 rows read, 0.2 MB`),
      heading("Why 16,384?"),
      text("Ask the database how it found them, with `EXPLAIN indexes = 1` in front of the question. The important lines of the answer:"),
      code("What was skipped", `
Min-Max      time              Parts: 1/22    Granules: 136/2449
PrimaryKey   service, time     Parts: 1/1     Granules: 2/136`),
      text("A granule is a block of 8,192 rows, the smallest piece that is read. First, the days: 21 of the 22 parts lie outside the period. Then the sort order: inside the right part, all rows of one service lie together, and sorted by time. So the database finds the beginning quickly and reads two blocks. Two times 8,192 is 16,384."),
      text("The index holds only one entry for each block and not for each row. So it is tiny and stays in memory."),
      text("This leads to a rule for the order: first the field that you nearly always filter by and that has few values, then the time. If you usually ask across all services, put the time first. You can choose only one order for the table."),
      heading("Fields that you did not plan"),
      text("Nobody creates a column for each new field of each team. Here, all the rest goes into `more`, a map of names and values. That is comfortable, and it has a price:"),
      code("By language, from the map", `
SELECT more['language'] AS l, count() FROM bookings GROUP BY l ORDER BY l;
0.501 s, 20,000,000 rows read, 2190 MB`),
      text("Compare: the same question about `harbour`, a real column, took 0.019 s and 20 MB. To read one name from the map, the database has to read all names and all values. If a field is asked for often, give it a column of its own:"),
      code("Take one field out of the map", `
ALTER TABLE bookings
  ADD COLUMN language LowCardinality(String) MATERIALIZED more['language'];
ALTER TABLE bookings MATERIALIZE COLUMN language;

SELECT language, count() FROM bookings GROUP BY language ORDER BY language;
0.023 s, 20,000,000 rows read, 20 MB`),
      text("The word `MATERIALIZED` means that the value is calculated when a row is written. New rows get it by themselves, and the second command does it for the old ones. The programs that send events do not have to change. ClickHouse also has a type `JSON`, which makes columns of frequent fields on its own."),
      heading("Find a single trace"),
      text("The trace number is not in the order, and it cannot be in front, because then everything else would be mixed up. A search reads the whole column:"),
      code("Before and after a small helper", `
SELECT service, ms, customer FROM bookings WHERE trace = '...';
0.332 s, 20,000,000 rows read, 640 MB

ALTER TABLE bookings ADD INDEX by_trace trace TYPE bloom_filter(0.01) GRANULARITY 1;
ALTER TABLE bookings MATERIALIZE INDEX by_trace;

0.019 s, 180,224 rows read, 5.9 MB`),
      text("A Bloom filter is a small bit pattern for each block. It answers the question \"is this number in here?\" with \"certainly not\" or \"perhaps\". It never misses a number, and it is sometimes wrong in the other direction, here in about one of a hundred cases. That fits: 180,224 rows are 22 blocks of 2,449, instead of the single right one. For all twenty million rows, this helper takes 24 MB."),
      text("A filter like this helps with values that are rare. For `payment`, it would be useless: each block contains every kind of payment, so the answer would always be \"perhaps\"."),
      heading("What fills the disk"),
      code("Size of the columns on disk", `
trace        372 MB
customer      63 MB
more          57 MB
ms            28 MB
harbour      5.6 MB`),
      text("As in our small store, the trace number takes most of the space. A part of it can be saved: 32 letters describe only 16 bytes, so store it as bytes with `unhex` and show it with `hex`. Look at your own table in this way once a month. Often a single useless field takes a third of it."),
      heading("Let old data go"),
      text("Most questions are about the last few days. So tell the table how long to keep what:"),
      code("Errors stay longer than the rest", `
ALTER TABLE bookings MODIFY TTL
  toDateTime(time) + INTERVAL 7 DAY DELETE WHERE status < 500,
  toDateTime(time) + INTERVAL 90 DAY DELETE;`),
      text("TTL means \"time to live\". Think before you copy this. After a week, only errors are left, and then every error rate for older days is 100 percent. You also have no normal events any more to compare with. It is often better to keep a small random part of the good ones as well, with their weight. This leads us to the next lesson. Whole days can be deleted very cheaply, because the table is split by day."),
      text("At the end, remove the practice server with `docker rm -f events`."),
    ],
    check: {
      question: "You nearly always ask about one service and the last hour. Which order fits?",
      options: ["`ORDER BY (service, time)`", "`ORDER BY (trace)`", "`ORDER BY (customer, service, time)`", "`ORDER BY (ms, time)`"],
      answer: 0,
      why: "All rows of the service lie together, sorted by time, so only a few blocks are read. With the customer in front, the rows of one service are spread over the whole table.",
    },
  },
  {
    slug: "sampling-with-correct-sums",
    title: "Sampling with correct sums",
    summary: "Keep a small part of all events, give each a weight, and check with a program that totals and percentiles remain right.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The ferry app has become successful: 5,000 requests a second. If you keep every event, the store costs more than the shop itself. Most of these events say the same: a search, successful, 90 ms. Do you need all of them?"),
      text("Sampling means keeping only a part. Done well, you save a large share of the cost and still get correct answers. Done badly, all your numbers are wrong, and nobody notices."),
      heading("The weight"),
      text("If you keep one of a hundred events, each kept one speaks for a hundred. Write this number into the event, as `weight`. Then nobody has to know which rule was in force that day. Three calculations change:"),
      list(
        "How many? Do not count the events. Add up their weights.",
        "How long on average? Multiply each time by its weight, add up, and divide by the sum of the weights.",
        "Percentiles: sort by time and walk along, adding the weights, until the wanted part of the total weight is reached.",
      ),
      heading("Not everything is equally interesting"),
      text("One in a hundred for all is simple. But failures are rare, and just those you want to see. If 2 in 1,000 bookings fail, and you keep 1 in 100, almost all failures are thrown away. So choose the weight by content: keep all errors with weight 1, every fifth slow one with weight 5, and one in two hundred of the rest."),
      code("sample.py", `
import random

r = random.Random(4)

def booking():
    if r.random() < 0.002:                                     # 2 of 1000 fail
        return {"status": 500, "ms": r.uniform(5, 60)}
    slow = r.random() < 0.03                                   # 3 of 100 are slow
    return {"status": 200, "ms": r.uniform(1000, 3000) if slow else r.gauss(100, 20)}

events = [booking() for _ in range(200_000)]

def same_for_all(e):   return 100
def by_content(e):     return 1 if e["status"] >= 500 else 5 if e["ms"] > 800 else 200

def sample(rule):
    kept = []
    for e in events:
        n = rule(e)
        if r.random() < 1 / n:
            kept.append({**e, "weight": n})                    # stands for n events
    return kept

def p99(rows):                                                 # walk until 99% of the weight
    goal, seen = 0.99 * sum(e["weight"] for e in rows), 0
    for e in sorted(rows, key=lambda e: e["ms"]):
        seen += e["weight"]
        if seen >= goal:
            return e["ms"]

def report(name, rows, weight=lambda e: e["weight"]):
    n = sum(map(weight, rows))
    bad = sum(weight(e) for e in rows if e["status"] >= 500)
    mean = sum(weight(e) * e["ms"] for e in rows) / n
    print(f"{name:<18}{len(rows):>7} kept {n:>7} bookings {bad:>4} failed {bad / n:>6.2%}"
          f"  mean {mean:4.0f}  p99 {p99([{**e, 'weight': weight(e)} for e in rows]):5.0f} ms")

report("the truth", [{**e, "weight": 1} for e in events])
report("1 of 100", sample(same_for_all))
clever = sample(by_content)
report("by content", clever)
report("weights forgotten", clever, weight=lambda e: 1)
print("failed, eight samples of 1 of 100:",
      [sum(e["weight"] for e in sample(same_for_all) if e["status"] >= 500) for _ in range(8)])`),
      code("Output", `
the truth          200000 kept  200000 bookings  393 failed  0.20%  mean  157  p99  2329 ms
1 of 100             2064 kept  206400 bookings  600 failed  0.29%  mean  148  p99  2191 ms
by content           2577 kept  198903 bookings  393 failed  0.20%  mean  157  p99  2308 ms
weights forgotten    2577 kept    2577 bookings  393 failed 15.25%  mean  981  p99  2958 ms
failed, eight samples of 1 of 100: [400, 600, 500, 600, 300, 500, 200, 300]`),
      heading("Four things to see"),
      list(
        "The rule by content keeps about 1.3 percent of the events, and all sums are close to the truth. The errors are even exact, because none was thrown away.",
        "One in a hundred is fine for totals. For rare things, it is a game of chance. The true number is 393, and eight attempts gave values between 200 and 600.",
        "\"Weights forgotten\" is the dangerous line. The program runs, the chart looks tidy, and it claims that 15 percent of all bookings fail. This is the most common mistake with sampled data. Check it in each new tool: does it know the field with the weight?",
        "A sample is an estimate. The total of 198,903 is not 200,000. For bills and for contracts, count everything.",
      ),
      heading("One decision for the whole trace"),
      text("With traces, one more problem appears. Three services work on a booking. If each one throws its own dice, you get pieces. The booking is there, the bank is missing, and the mailer has a span without a beginning."),
      text("The solution is elegant. The number of the trace is random anyway, and it is the same everywhere. So use it as the dice. Read a part of it as a number, and compare it with a limit:"),
      code("whole.py", `
import os, random

RATES = {"booking": 10, "bank": 10, "mailer": 50}              # keep 1 of n

def dice(trace_id, n):
    return random.random() < 1 / n

def by_trace(trace_id, n):                                     # the last 56 bits decide
    return int(trace_id[-14:], 16) < 2**56 / n

for rule in (dice, by_trace):
    whole = broken = 0
    for _ in range(100_000):
        trace_id = os.urandom(16).hex()
        kept = {s for s, n in RATES.items() if rule(trace_id, n)}
        if kept == set(RATES):
            whole += 1
        elif kept and "booking" not in kept:                   # pieces without a beginning
            broken += 1
    print(f"{rule.__name__:<9} complete {whole:>5}   without the root {broken:>6}")`),
      code("Output of one run", `
dice      complete    25   without the root  10709
by_trace  complete  1976   without the root      0`),
      text("With separate dice, only 25 of 100,000 traces were complete, and more than ten thousand pieces had no beginning. With the common number, all services with the same rate decide alike without talking to each other. Even the mailer with its stricter rate fits: what it keeps, the two others have kept as well, because a number below the small limit is also below the large one."),
      text("OpenTelemetry uses the same idea with the same 56 bits, only turned round: it keeps the numbers above a limit. It can write this limit into the header `tracestate`, as `ot=th:...`, so that every later program can calculate the weight. At the end of 2026, this part of the standard was still marked as in development. So check what your libraries really send."),
      heading("A rate that adjusts itself"),
      text("A fixed rate has two weak points. On a busy day, too much still arrives. And a rule \"keep all errors\" is a trap: if suddenly everything fails, you send everything, just when the systems are under pressure."),
      text("Better is a goal: about five events per second for each kind of request. Each second, look at how many of a kind came in the last one, and derive the rate for the next:"),
      code("target.py", `
import random
from collections import Counter

r = random.Random(2)
GOAL = 5                                                        # events per key and second

def second(n):                                                  # what happens in second n
    traffic = {"/search ok": 900, "/book ok": 60, "/invoice ok": 3, "/book failed": 1}
    if n >= 3:
        traffic["/book failed"] = 700                           # a fault begins
    return [k for k, many in traffic.items() for _ in range(many)]

rate = {}
for n in range(6):
    seen, kept, guess = Counter(), Counter(), Counter()
    for key in second(n):
        seen[key] += 1
        w = rate.get(key, 1)
        if r.random() < 1 / w:
            kept[key] += 1
            guess[key] += w
    print(n, "sent", sum(kept.values()),
          " ".join(f"{k}: {kept[k]}={guess[k]:.0f}" for k in seen))
    rate = {k: max(1, many / GOAL) for k, many in seen.items()}`),
      code("Output, kept events and the number they stand for", `
0 sent 964 /search ok: 900=900 /book ok: 60=60 /invoice ok: 3=3 /book failed: 1=1
1 sent 17 /search ok: 6=1080 /book ok: 7=84 /invoice ok: 3=3 /book failed: 1=1
2 sent 12 /search ok: 3=540 /book ok: 5=60 /invoice ok: 3=3 /book failed: 1=1
3 sent 718 /search ok: 7=1260 /book ok: 8=96 /invoice ok: 3=3 /book failed: 700=700
4 sent 19 /search ok: 5=900 /book ok: 3=36 /invoice ok: 3=3 /book failed: 8=1120
5 sent 17 /search ok: 4=720 /book ok: 7=84 /invoice ok: 3=3 /book failed: 3=420`),
      text("Rare kinds, such as invoices, are kept completely. Frequent ones are thinned out. In second 3, the fault begins, and for one second everything goes through. Then the rate follows. The numbers behind the equals sign jump a lot, because five events are a small sample. Over a minute, the errors largely balance out."),
      text("Choose the key with care. Route and result are good. With the customer number in it, nearly every key would be rare, and nearly everything would be kept."),
    ],
    check: {
      question: "A store holds 40 events with weight 50 and 10 errors with weight 1. How large is the share of errors?",
      options: ["20%", "About 0.5%", "2%", "10%"],
      answer: 1,
      why: "The good ones stand for 40 times 50, so 2,000 requests. The errors stand for 10. That is 10 of 2,010.",
    },
  },
  {
    slug: "head-tail-and-the-double-count",
    title: "Head, tail and the double count",
    summary: "Decide at the beginning or at the end of a trace, configure the Collector for it, and avoid counting the same request twice.",
    level: "advanced",
    minutes: 12,
    body: [
      text("When do you decide whether a trace is kept? At the beginning, you know little: route, customer, version. At the end, you know everything: it failed, it took nine seconds. But by then, the spans of all services have long been written. Both ways have their place, and both together have a trap."),
      heading("Head: decide at the start"),
      text("The first service decides, and tells all others in the last part of `traceparent`: `01` means \"is recorded\", `00` means \"is not\". Nobody creates spans in vain. This is cheap, simple and complete, because everybody follows the same decision. However, it is blind. A rare error is thrown away just like everything else."),
      text("In OpenTelemetry, you set it without touching the code: `OTEL_TRACES_SAMPLER=parentbased_traceidratio` and `OTEL_TRACES_SAMPLER_ARG=0.1` keep one in ten. The word \"parentbased\" means: if somebody has already decided, follow them."),
      heading("Tail: decide at the end"),
      text("All services send everything to a Collector. It holds the spans of a trace in memory for some seconds. Then it looks at the whole trace and decides. The rules read almost like sentences:"),
      code("tail.yaml", `
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 512
  tail_sampling:
    decision_wait: 5s
    num_traces: 50000
    policies:
      - name: all errors
        type: status_code
        status_code: {status_codes: [ERROR]}
      - name: all slow ones
        type: latency
        latency: {threshold_ms: 800}
      - name: one in ten of the rest
        type: probabilistic
        probabilistic: {sampling_percentage: 10}
exporters:
  file:
    path: /out/kept.jsonl
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, tail_sampling]
      exporters: [file]`),
      text("A trace is kept if at least one rule says yes. I sent 5,000 traces of two spans each: 52 had an error and 109 were slow, all different ones. Afterwards, the file contained:"),
      code("What was left", `
646 traces, each complete with 2 spans
 52 with errors      all of them
109 slow             all of them
485 others           about one in ten`),
      text("Not a single interesting trace is missing, and the volume is an eighth."),
      heading("Where is the weight?"),
      text("I looked into the file, and there was none. The Collector had thrown away nine of ten normal traces, and nothing in the remaining ones says so. If you count now, 8 percent of all requests have an error. The truth is 1 percent."),
      text("Here you can calculate the weight afterwards, because you know the rules. A trace with an error or with more than 800 ms was always kept: weight 1. All others: weight 10. That gives 161 plus 4,850, together 5,011, quite close to the 5,000 that I had sent. But it only works as long as somebody remembers the rules and the day they changed. Two safer ways:"),
      list(
        "Calculate counts and histograms from all spans, before the sampling. The next lesson shows how.",
        "Write the weight into the spans, in a step that uses exactly the same conditions as the rules.",
      ),
      heading("The price of waiting"),
      list(
        "Memory. All open traces of the waiting time have to fit. With 5,000 traces a second, 10 spans of 1 kB each and 10 seconds of waiting, that is at least 500 MB. Measured memory is usually higher.",
        "Patience. A trace that takes longer than `decision_wait` is judged before it is complete. The error at the end comes too late.",
        "One place for each trace. If you run three Collectors, the spans of one trace might land in different ones, and none sees the whole. So you need two rows: the first only distributes, always sending the same trace number to the same Collector in the second row. The exporter for this is named `load_balancing`.",
        "Network. All spans travel to the Collector, although most of them are thrown away there.",
      ),
      heading("Both together, and the trap"),
      text("Many large companies combine the two. The head keeps one of a hundred at random. In addition, each service looks at its own spans at the end and keeps, say, half of the slow ones. This gives good statistics and good examples."),
      text("But how much does such a slow span weigh? It could have come through two doors: through the head with weight 100, or through the tail with weight 2. Test it with a million invented requests:"),
      code("both.py", `
import random
r = random.Random(9)
N, HEAD, TAIL = 1_000_000, 100, 2                              # keep 1 of 100, slow ones 1 of 2
slow = [r.random() < 0.03 for _ in range(N)]
truth = sum(slow)

def estimate(same_number, weight):
    total = 0
    for is_slow in slow:
        a = r.random()
        b = a if same_number else r.random()
        head, tail = a < 1 / HEAD, is_slow and b < 1 / TAIL
        if is_slow and (head or tail):
            total += weight(head)
    return total

p, q = 1 / HEAD, 1 / TAIL
print("truth:                      ", truth)
print("same number, head weight 100:", estimate(True, lambda head: HEAD if head else TAIL))
print("same number, weight 2:       ", round(estimate(True, lambda head: 1 / max(p, q))))
print("two numbers, exact weight:   ", round(estimate(False, lambda head: 1 / (p + q - p * q))))`),
      code("Output", `
truth:                       29809
same number, head weight 100: 61504
same number, weight 2:        29962
two numbers, exact weight:    29711`),
      text("The second line is what you find in many programs: \"if the head has chosen it, take the head's weight, otherwise the tail's\". It sounds logical, and it counts slow requests twice. Why? Think of 100 slow requests. The one with the smallest number is chosen by the head and counts 100. That alone is already the whole truth. The next 49 are chosen by the tail and add 98 more."),
      text("The correct thought is simpler. Do not ask which door a request came through. Ask: how likely was it that a request like this is kept at all? The weight is one divided by this chance."),
      list(
        "If both decisions use the same number, for example the trace number, the larger chance contains the smaller one. A slow request is kept with the chance one half, so its weight is 2, always.",
        "If both throw separate dice, the chance is `p + q - p * q`, here 0.505, and the weight is about 1.98.",
      ),
      text("Such a mistake does not make a system fail. It makes the share of slow requests look twice as high, and someone spends a week searching for the reason. So test your sampling with invented data for which you know the truth, as here."),
      heading("What to choose"),
      list(
        "Small traffic: keep everything. Sampling also costs work and causes mistakes.",
        "Much uniform traffic, and metrics exist: head sampling with one fixed rate.",
        "Rare errors matter, and you can run a few Collectors: tail sampling.",
        "Very much traffic: a mild head sampling to limit the amount, then tail sampling. Note that the head has already thrown away errors that the tail can never see. Every weight must then be multiplied by the head's.",
      ),
      note("Test the rule for the bad day as well. \"Keep all errors\" means: when everything fails, you keep everything. Set an upper limit, in the Collector for example with a rule for spans per second."),
    ],
    check: {
      question: "A Collector keeps all traces with errors and 10% of the others. How do you get the correct error rate from what is left?",
      options: ["Divide the number of errors by the number of traces", "Divide the number of errors by ten", "It is no longer possible at all", "Count traces with errors once and all others ten times, then divide"],
      answer: 3,
      why: "The weight is one divided by the chance of being kept: 1 for errors, 10 for the rest.",
    },
  },
  {
    slug: "a-telemetry-pipeline",
    title: "A telemetry pipeline",
    summary: "Clean, enrich, count and forward telemetry in one place, and test that nothing is lost when the store fails at night.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Imagine fifty services, each of which sends its data directly to the store. The password of the store is in fifty configurations. A field with personal data has to be removed in fifty places. And if the store is down for ten minutes, fifty programs must know what to do. A pipeline puts one station in between, for all."),
      text("Analogy: a letter goes into any mailbox. Sorting, stamping and the way to the receiver are the business of the post office and not of the person who writes."),
      heading("Five jobs, one more duty"),
      list(
        "Collect: accept everything that sends, in every format.",
        "Clean: remove secrets, unify names.",
        "Enrich: add what only the environment knows, such as the region or the team.",
        "Reduce: throw away noise, sample.",
        "Route: send copies to where they are needed.",
      ),
      text("The duty in addition: do not lose anything if a receiver is away for a while."),
      text("The Collector of OpenTelemetry can do all of this. You have already used it in a simple form. Here is a complete configuration, and then we break it on purpose."),
      code("pipeline.yaml", `
extensions:
  file_storage:
    directory: /store
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 512
  filter/noise:
    error_mode: ignore
    trace_conditions:
      - span.attributes["http.route"] == "/health"
  transform/clean:
    error_mode: ignore
    trace_statements:
      - delete_key(span.attributes, "session")
      - replace_all_patterns(span.attributes, "value", "[\\\\w.+-]+@[\\\\w.-]+", "(mail removed)")
      - set(resource.attributes["cloud.region"], "river-1")
connectors:
  span_metrics:
    metrics_flush_interval: 5s
    dimensions:
      - name: http.route
exporters:
  otlp_http/jaeger:
    endpoint: http://jaeger:4318
    sending_queue:
      storage: file_storage
      batch:
        enabled: true
    retry_on_failure:
      initial_interval: 1s
      max_interval: 5s
      max_elapsed_time: 0
  prometheus:
    endpoint: 0.0.0.0:9464
service:
  extensions: [file_storage]
  telemetry:
    metrics:
      readers:
        - pull:
            exporter:
              prometheus:
                host: 0.0.0.0
                port: 8888
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, filter/noise, transform/clean]
      exporters: [otlp_http/jaeger, span_metrics]
    metrics:
      receivers: [span_metrics]
      exporters: [prometheus]`),
      text("Before each start, let the program check the file: `validate --config=...` finds wrong names and wrong indentation without starting anything. Do this in your build, too. A pipeline is code."),
      heading("Clean"),
      text("I sent spans with two dangerous attributes: `session` with a secret value, and `note` with the text \"please write to maria.k@example.org\". In the store, they arrived like this:"),
      code("After the cleaning", `
http.route    /book
note          please write to (mail removed)
cloud.region  river-1`),
      text("The session is gone, the address is gone, the region has been added. The spans of `/health` never arrived."),
      text("Do not rely on this alone. A pattern finds what it knows. A phone number would have passed. The first line of defence is the code that does not write the secret at all. The pipeline is the second. For very sensitive data, turn the rule round: a list of allowed names, and everything else is removed. The processor `redaction` does this."),
      heading("Order matters"),
      text("The processors work from left to right. The memory limiter comes first, so that it can refuse new data before anything else uses memory. Filters come early, because thrown-away data then costs nothing more. Secrets are removed before anything leaves the machine, so also before every exporter."),
      heading("Count before you reduce"),
      text("`span_metrics` is a connector: the end of one pipeline and the beginning of another. It looks at every span and turns it into counters and histograms, here by route. After 300 requests, the address on port 9464 showed a counter of calls and a histogram of times, with the names of the service, the route and the status."),
      text("If you add tail sampling, make two trace pipelines. The first cleans, feeds `span_metrics`, and passes everything on. The second one samples. Then the metrics know all requests, and the store holds the chosen ones."),
      text("Mind the labels. Only `http.route` stands under `dimensions`, not the customer. You know the reason from the lesson about metrics."),
      heading("The night the store is gone"),
      text("Now the test that people usually skip. I stopped Jaeger, sent 500 more bookings, and looked at the numbers of the Collector itself, on port 8888:"),
      code("The Collector about itself", `
otelcol_exporter_queue_size{exporter="otlp_http/jaeger"}      2
otelcol_exporter_queue_capacity{exporter="otlp_http/jaeger"}  1000`),
      text("Two packets are waiting. Then came the hard part: I restarted the Collector as well, in the middle of the failure, and only afterwards started Jaeger again. The result, with one single line as the difference:"),
      code("500 bookings sent during the failure", `
with    storage: file_storage     500 arrived
without this line                   0 arrived`),
      text("Without it, the queue is only in memory and dies with the process. The log says \"Exporting failed. Dropping data.\" With it, the packets lie in a file and are sent after the start. The setting `max_elapsed_time: 0` also matters. It means \"keep trying for ever\". Without it, a packet is thrown away after some minutes."),
      text("This is not magic either. The queue has a limit, here 1,000 packets, and the disk has one, too. Calculate: with 2 MB per second, one hour of failure needs about 7 GB. Decide how long you want to bridge, and what is thrown away first when it is full."),
      heading("Where the Collector stands"),
      list(
        "Beside each program or on each machine, as an agent. It accepts quickly and does little: a little memory, a small queue, forward.",
        "In the middle, as a gateway: several equal Collectors behind a distributor. Here is the heavy work, such as cleaning, sampling and long queues, and here are the passwords.",
        "For several regions, one gateway for each region, so that data stays in its country and only the reduced part travels.",
      ),
      text("Begin with one gateway. Add agents if programs may not wait for the network or if you want to collect values of the machines."),
      heading("Watch the watcher"),
      text("If the pipeline fails, all charts are empty, and an empty chart looks calm. So the pipeline needs its own alarm, which does not run through the pipeline:"),
      list(
        "The queue grows for ten minutes.",
        "Sending fails, `otelcol_exporter_send_failed_spans` rises.",
        "Much less comes in than at the same time last week.",
        "One test event per minute goes through everything, and an independent program checks whether it can be found in the store.",
      ),
      text("Change a pipeline like any other software: file in version control, review, first on one of several gateways, then on all. When replacing an old one, let both run side by side for a week and compare the counts."),
    ],
    check: {
      question: "The store is away for half an hour. The Collector is updated during this time. What makes sure that the data arrives?",
      options: ["The memory limiter", "A queue that lies on the disk, and attempts that do not give up", "A larger packet size", "The debug exporter"],
      answer: 1,
      why: "A queue in memory is gone after a restart. Only stored packets survive, and only as long as the Collector keeps trying.",
    },
  },
  {
    slug: "telemetry-from-devices-and-models",
    title: "Telemetry from devices and from AI",
    summary: "Observe two places that behave unlike a server: a phone in someone's pocket and a language model that never answers the same way twice.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A request to a server has a beginning, an end, and a machine that belongs to you. This lesson leaves that comfortable place twice. First, we go to the phone, where you control nothing. Then to a model that answers questions, where \"status 200\" says almost nothing about success."),
      heading("Why the phone is different"),
      list(
        "The network disappears in a tunnel. The system stops your app in the background without asking.",
        "There are thousands of kinds of devices, and people update when they like. Three versions from last year are still running.",
        "Data costs your customers money and battery. You cannot send everything.",
        "Hardly anything has a clear end. If the app was open for ten minutes, was this good or bad?",
      ),
      text("So do not begin with technical measurements. Begin with a wish: the customer wants to pay. Write one event when the wish begins, and one when it ends, both with the same number. The share of begun wishes that end well is the best single number that you can have from an app. And a beginning without an end is a finding, too: the customer gave up, or the app died."),
      heading("A recorder that stays silent"),
      text("How do you get details without sending everything? Take the idea of the flight recorder. The app always writes small notes, but only into a ring with limited room, in which the newest note pushes out the oldest. Nothing is sent. Only when something goes wrong does the ring travel along with the report."),
      code("phone.py", `
import json, time
from collections import deque

class Recorder:
    """Keeps the last notes on the phone. Sends them only if something goes wrong."""

    def __init__(self, send, room=200, patience=15.0, clock=time.monotonic):
        self.notes, self.send = deque(maxlen=room), send
        self.patience, self.clock = patience, clock
        self.waiting = {}                              # wish number -> (name, start)

    def note(self, what, **facts):
        self.notes.append({"t": round(self.clock(), 2), "what": what, **facts})

    def begin(self, number, name):
        self.waiting[number] = (name, self.clock())
        self.note("begin", name=name, number=number)

    def end(self, number, result):
        name, start = self.waiting.pop(number)
        self.note("end", name=name, number=number, result=result)
        self.report(number, name, start, result, with_notes=result != "ok")

    def look(self):                                    # called now and then by a timer
        for number, (name, start) in list(self.waiting.items()):
            if self.clock() - start > self.patience:
                del self.waiting[number]
                self.report(number, name, start, "no answer", with_notes=True)

    def report(self, number, name, start, result, with_notes):
        event = {"name": name, "number": number, "result": result,
                 "seconds": round(self.clock() - start, 2)}
        if with_notes:
            event["notes"] = list(self.notes)
        self.send(event)

now = 0.0                                              # a clock that we turn by hand
phone = Recorder(send=lambda e: print(json.dumps(e)), room=4, clock=lambda: now)
phone.begin(1, "pay"); now = 0.8
phone.end(1, "ok")
phone.note("screen", name="seat map"); now = 2.0
phone.note("network", kind="none")
phone.begin(2, "pay"); now = 9.0
phone.note("tap", button="pay again"); now = 18.0
phone.look()`),
      code("Output, the second line folded", `
{"name": "pay", "number": 1, "result": "ok", "seconds": 0.8}
{"name": "pay", "number": 2, "result": "no answer", "seconds": 16.0, "notes": [
    {"t": 0.8, "what": "screen", "name": "seat map"},
    {"t": 2.0, "what": "network", "kind": "none"},
    {"t": 2.0, "what": "begin", "name": "pay", "number": 2},
    {"t": 9.0, "what": "tap", "button": "pay again"}]}`),
      text("The successful payment costs one short line. The failed one brings its history: the network was gone, and the customer tapped again after seven seconds. In a real app, write the ring into a file, so that it survives a crash, and send it at the next start. Notes must not contain anything private, no texts and no names."),
      heading("The missing reports"),
      text("This way of working has a blind spot, and you must know it. A phone in a dead zone has the most trouble, and just this phone cannot report. A calculation with invented numbers: one phone in ten has a bad network, where 20 percent of the payments fail and only 35 percent of the reports arrive. Elsewhere, half a percent fail, and 99 percent arrive."),
      code("lost.py", `
import random

r = random.Random(6)
all_, arrived = [], []
for _ in range(50_000):
    bad_net = r.random() < 0.10                         # one phone in ten has a bad network
    ok = r.random() < (0.80 if bad_net else 0.995)      # does the payment work?
    all_.append(ok)
    if r.random() < (0.35 if bad_net else 0.99):        # does the report arrive?
        arrived.append(ok)
print(f"really failed:  {1 - sum(all_) / len(all_):.1%}")
print(f"in the reports: {1 - sum(arrived) / len(arrived):.1%}, "
      f"{len(arrived)} of {len(all_)} arrived")`),
      code("Output", `
really failed:  2.4%
in the reports: 1.2%, 46281 of 50000 arrived`),
      text("The reports show half of the trouble. This is called survivorship bias: you hear only from those who came through. Two remedies help. Give each report from one installation a running number, and then gaps are visible: after 41 comes 44, so two are missing. And compare with the other side: the server knows how many payments it has seen."),
      text("A similar trap waits when you compare versions. In the first days, a new version runs mainly on new phones of eager people. It nearly always looks faster. Compare only the same kind of device in both versions."),
      heading("A model as part of your system"),
      text("The ferry company now has an assistant that answers questions about timetables. The call to the model is a step like any other, so it becomes a span. But what do you write down? OpenTelemetry has common names for it, still in development at the end of 2026, so expect changes:"),
      code("Attributes of a call to a model", `
gen_ai.operation.name                  chat
gen_ai.request.model                   what you asked for
gen_ai.response.model                  what really answered
gen_ai.usage.input_tokens              size of the question with all its context
gen_ai.usage.output_tokens             size of the answer
gen_ai.usage.cache_read.input_tokens   how much of it came from the cache
gen_ai.response.finish_reasons         why it stopped, for example a length limit
ferry.prompt.version                   your own field: which instruction text was used
ferry.answer.helped                    your own field: the judgement`),
      text("Tokens are the pieces of text by which such models count and by which you pay. The field `ferry.prompt.version` is as important as the version of the code, because a changed sentence in the instruction can change the behaviour of the whole assistant."),
      text("Do not write whole conversations into the ordinary telemetry without a clear decision. People type names, illnesses and booking codes into such a field. If you need examples, store them separately, with few readers and a short lifetime."),
      heading("What is success here?"),
      text("An answer in 900 ms with status 200 can be polite and wrong. So a second event is needed, which judges: did the customer book afterwards, tap on \"helpful\", or call the hotline? Connect it with the first by the same number, and count the whole task. That one tool call failed in between and was repeated does not matter if the customer reached the goal."),
      text("Compare two instruction texts, with invented prices and values:"),
      code("answers.py", `
import random
from collections import defaultdict

r = random.Random(12)
CENTS = {"input": 0.0003, "cached": 0.00003, "output": 0.0015}          # invented, per token
events = []
for n in range(5_000):
    prompt = r.choice(["p7", "p8"])
    tokens = {"input": r.randint(900, 1500), "cached": 0 if prompt == "p8" else 6000,
              "output": round(r.lognormvariate(5, 0.5))}
    if prompt == "p8":
        tokens["input"] += 6000                                         # p8 broke the cache
    events.append({"prompt": prompt, "helped": r.random() < (0.71 if prompt == "p7" else 0.74),
                   "cents": sum(CENTS[k] * t for k, t in tokens.items())})

groups = defaultdict(list)
for e in events:
    groups[e["prompt"]].append(e)
for prompt, es in sorted(groups.items()):
    helped = sum(e["helped"] for e in es)
    cents = sum(e["cents"] for e in es)
    print(f"{prompt}: {len(es)} answers, helped {helped / len(es):.0%}, "
          f"{cents / len(es):.2f} cents per answer, {cents / helped:.2f} per helped customer")`),
      code("Output", `
p7: 2548 answers, helped 71%, 0.80 cents per answer, 1.13 per helped customer
p8: 2452 answers, helped 75%, 2.41 cents per answer, 3.22 per helped customer`),
      text("The new text helps a little more often, and it costs three times as much. Why? Somebody put the current time at the beginning of the instruction. Since then, no text is like the last one, and the cache of the provider never fits. In the chart of errors, you would see nothing. The number of cached tokens shows it at once."),
      text("Store the tokens and calculate the money when you ask. Prices change, and numbers of tokens do not."),
      heading("Work that nobody sees"),
      text("To seem quick, some systems begin early: they start an answer before the customer has finished typing, and throw it away if it does not fit. No customer ever sees this work, so in many systems nobody writes an event for it either. The bill sees it. The rule: whoever starts work writes an event at the end, even if the result was thrown away, with a field such as `used=false`. Then the waste becomes a number that you can compare with the time gained."),
      text("For an answer that appears word by word, \"how long did it take?\" has two answers. The customer feels the time until the first word. Measure both, and draw the path as for the build: work after the first word does not make the customer wait."),
    ],
    check: {
      question: "After an update of the app, the share of failed payments in the reports falls from 3% to 1%. What do you check first?",
      options: ["Whether as many reports arrive as before, for example in proportion to the payments on the server", "Whether the server became faster", "Whether customers pay less", "Whether the ring has enough room"],
      answer: 0,
      why: "If reports are lost, trouble disappears from the statistics and not from the world. First check whether the measurement itself has changed.",
    },
  },
  {
    slug: "questions-for-teams-and-business",
    title: "Questions for teams and business",
    summary: "Find out how good a team is at understanding its system, answer business questions with the same events, and begin with a small step.",
    level: "advanced",
    minutes: 12,
    body: [
      text("You can now build everything: events, traces, a store, sampling and a pipeline. Whether this helps the ferry company depends on something else. Do people ask questions, and do they change something because of the answers?"),
      heading("Five tests for a team"),
      text("Do not ask \"do we have observability?\", because everybody says yes. Watch what happens. These tests take an afternoon:"),
      list(
        "After the merge. Ask the author of yesterday's change: does it work, and how do you know? \"No alarm came\" is not an answer. \"The new page is opened 300 times an hour and takes 90 ms\" is one.",
        "The absent expert. Imagine the most experienced person is on holiday. Who finds the cause of the next trouble, and how long does it take?",
        "Old mysteries. Collect sentences such as \"it does that sometimes, just start it again\". Each one is a question that the data could not answer.",
        "The new question. Think of a question that nobody has asked before, such as \"how many customers with old phones paid by voucher on Sunday?\". Can someone answer it in a few minutes, without new code?",
        "Friday afternoon. Does the team dare to release? If not, what are they afraid of not seeing?",
      ),
      text("Write down the results, and repeat the tests after six months. The change is worth more than the grade."),
      heading("Broken feedback"),
      text("A team learns from what comes back to it. Think of steering a boat. You turn the wheel, the boat reacts, and you correct. This loop can be broken in four ways, and each looks different:"),
      list(
        "Too late. The report about the release comes after two weeks. By then, nobody remembers.",
        "With holes. Half of the traces are incomplete, and people stop trusting them.",
        "Wrong. A chart shows the average of averages, and decisions follow it.",
        "Missing. The change goes live, and nobody looks at all.",
      ),
      text("Before you buy another tool, find out which of these it is. A faster store does not help a team that never looks."),
      heading("One word, one meaning"),
      text("At a meeting, the business says \"available\", and means: a customer can buy a ticket. The operations team means: the servers answer. The accountant means: the money has arrived. All three have a chart, and all three are right."),
      text("So write down the ten most important words of your company with one sentence each, and use exactly these words as names of fields. This is dull work with a great effect. It helps new colleagues, and it helps AI tools, which otherwise guess what `state=3` means."),
      heading("Promises inside the program"),
      text("Some errors never throw an exception. The price is wrong, but everything is quick and green. For this, write down facts that must always be true, called invariants. Then let the program check them and report which one was broken:"),
      code("fares.py", `
import hashlib, json

RULES = {"version": "2026-12", "bands": [["child", 0, 14], ["adult", 14, 64], ["senior", 65, 120]]}

def price(age, seats_cents, rules):
    hits = [name for name, low, high in rules["bands"] if low <= age < high]
    fingerprint = hashlib.sha256(json.dumps(rules, sort_keys=True).encode()).hexdigest()[:8]
    event = {"age": age, "rules": rules["version"], "rules_hash": fingerprint, "hits": hits}
    if len(hits) != 1:                                  # each age must have exactly one fare
        event["broken_promise"] = "one-fare-for-each-age"
        return None, event
    cents = round(seats_cents * {"child": 0.5, "adult": 1, "senior": 0.8}[hits[0]])
    return cents, event

def check(rules):                                       # the same promise, before the release
    return [age for age in range(0, 120) if price(age, 1000, rules)[0] is None]

print(price(30, 1250, RULES))
print(price(64, 1250, RULES))
print("ages without exactly one fare:", check(RULES))`),
      code("Output, shortened", `
(1250, {'age': 30, 'rules': '2026-12', 'hits': ['adult'], ...})
(None, {'age': 64, 'rules': '2026-12', 'hits': [], 'broken_promise': 'one-fare-for-each-age', ...})
ages without exactly one fare: [64]`),
      text("Did you see the gap in the rules? People aged 64 have no fare. The same promise is used twice: `check` finds the fault in the build before the release, and the event would find it in production. The version and the fingerprint of the rules in the event make it possible to say later exactly why somebody paid this price."),
      text("This becomes more important when AI tools write rules or code. Treat their proposal like a letter from a stranger: check it against the promises, and count how often it is refused and why."),
      heading("Questions from the business"),
      text("The same events answer more than questions about faults, because they contain business facts:"),
      list(
        "What does a request cost? Multiply its time by the price of the machine. Then group by customer or feature. Often one rarely used report eats a fifth of the money.",
        "Which customers suffered yesterday between two and three? The support team can write to them before they call.",
        "Is the expensive feature used at all? Count the customers, not the clicks.",
        "Did the faster search lead to more bookings? Compare groups at the same time, as in the canary lesson.",
      ),
      text("Give the support team and the product people a simple page with prepared questions. When more people ask, more mistakes in the data are found, too."),
      heading("Not everything needs everything"),
      list(
        "What earns money, such as booking and paying: wide events, traces, an objective with a burn alert.",
        "What supports it, such as the mailer: events and a few metrics.",
        "What is old and stable and will be switched off next year: a check from outside, whether it answers. Nothing more.",
      ),
      text("Look at your own telemetry as well. Which fields appeared in no question for three months? Who asks at all, and which team never does? Many companies find a large part that nobody reads. Turn it off, and spend the money on what is missing."),
      text("And put the store where your own failures do not reach it. If it runs in the same data centre as the shop, both go dark at the same moment."),
      heading("How to begin"),
      steps(
        "Choose one important path, such as \"book a ticket\", and one team that wants to do it.",
        "Attach the ready instrumentation and send everything to one place.",
        "Write ten business facts into the main event.",
        "Ask the hardest open question of the last month. The first real answer convinces more people than any talk.",
        "Put what worked into a small common library, with the names already set. The right way must be the easiest way.",
        "Then take the next path. New services begin the new way, old ones when somebody works on them anyway.",
      ),
      text("Bring the people who built the old alarms in from the beginning. They know why each of them exists."),
      text("How do you show after half a year that it was worth it? Count things that hurt before: hours until the cause was known, faults that customers reported before you saw them, people woken at night, releases that were taken back. Do not count charts or gigabytes."),
      note("The aim is not a perfect picture of the system. The aim is that a person with a question finds the answer today, and dares to change something because of it."),
    ],
    check: {
      question: "Which observation shows best that a team understands its system?",
      options: ["It has more than fifty charts", "It keeps all its data for a year", "It has had no alarm for a month", "The author of a change can say an hour later, with numbers, whether it works"],
      answer: 3,
      why: "Data and charts are means. What counts is that people ask, get an answer quickly, and act on it. Silence can also mean that nobody is measuring.",
    },
  },
];
