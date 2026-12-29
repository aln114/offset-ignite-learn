import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const microservicesInDepthLessons: Lesson[] = [
  {
    slug: "what-a-small-service-is",
    title: "Two programs that need each other",
    summary: "Build two tiny services in Python, let one call the other, and see what independent release means.",
    level: "beginner",
    minutes: 13,
    body: [
      text("A town runs a tool bank. Members borrow a drill or a ladder for some days, leave a deposit, and bring the tool back. This course builds and changes the software of this tool bank, step by step."),
      text("You need Python 3.10 or newer, a terminal and nothing else. No library has to be installed. On Windows, type `python` where the text says `python3`, and use `curl.exe`."),
      heading("What a service is"),
      text("A service is a program that runs all the time and answers questions over the network. A microservice is a service that takes care of one part of the business, such as \"all about tools\", and that its team can release alone."),
      list(
        "Release, or deploy: put a new version into use.",
        "Alone: nobody else has to change, wait or restart.",
        "State: the data that a program remembers. Each microservice keeps its own state, and others may only ask for it.",
      ),
      text("If you remember only one of these words, remember \"alone\". All other rules of this course protect it."),
      heading("A small helper"),
      text("Python can answer web requests without extra packages, but this needs some lines. We write them once. Save this as `mini.py` in a new folder."),
      code("mini.py: serve questions, and ask them", `
import json, re, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

def serve(port, routes):                      # routes: {"GET /tools/(.+)": function}
    class H(BaseHTTPRequestHandler):
        def answer(self):
            n = int(self.headers.get("Content-Length") or 0)
            body = json.loads(self.rfile.read(n)) if n else None
            for key, f in routes.items():
                m = re.fullmatch(key, f"{self.command} {self.path}")
                if m:
                    status, data = f(body, *m.groups())
                    break
            else:
                status, data = 404, {"error": "no such address"}
            out = json.dumps(data).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(out)))
            self.end_headers()
            self.wfile.write(out)
        do_GET = do_POST = do_PUT = do_DELETE = answer
        def log_message(self, *a): pass
    ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()

def call(method, url, body=None, timeout=1.0):
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request(url, data, method=method)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:       # an answer such as 404 or 409
        return e.code, json.load(e)
    except OSError as e:                      # no answer at all: 0 is our own sign
        return 0, {"error": str(e)}`),
      text("You do not have to understand each line. `serve` waits at a port, finds the function for an address, and sends its result as JSON, a text form for data. `call` asks another program and returns two things: a number for the kind of answer, and the data."),
      text("This helper is for learning only. For real services, take a web framework."),
      heading("The first service: tools"),
      code("tools.py: it owns everything about tools", `
from mini import serve
TOOLS = {"17": {"name": "Hammer drill", "deposit_cents": 4000},
         "18": {"name": "Long ladder", "deposit_cents": 2500}}

def one(body, id):
    return (200, TOOLS[id]) if id in TOOLS else (404, {"error": f"no tool {id}"})

serve(7001, {"GET /tools/(.+)": one})`),
      heading("The second service: loans"),
      code("loans.py: it asks tools before it lends", `
from mini import serve, call

def lend(body):
    status, tool = call("GET", f"http://127.0.0.1:7001/tools/{body['tool']}")
    if status == 404:
        return 422, {"error": "unknown tool"}
    if status != 200:
        return 503, {"error": "tools does not answer, try again later"}
    return 201, {"member": body["member"], "tool": tool["name"], "days": 7}

serve(7002, {"POST /loans": lend})`),
      text("Open three terminals in the folder. Start `python3 tools.py` in the first and `python3 loans.py` in the second. Ask in the third:"),
      code("Lend a drill, and then a tool that does not exist", `
curl -d '{"tool":"17","member":"m5"}' localhost:7002/loans
{"member": "m5", "tool": "Hammer drill", "days": 7}
curl -d '{"tool":"99","member":"m5"}' localhost:7002/loans
{"error": "unknown tool"}`),
      text("In the Windows command prompt, write the data as `\"{\\\"tool\\\":\\\"17\\\",\\\"member\\\":\\\"m5\\\"}\"`."),
      text("Now stop `tools.py` with Ctrl+C and ask again for tool 17. The answer is `tools does not answer, try again later`. The program `loans` is healthy, and still it cannot do its work. This is new. In one single program, a function is never \"away\"."),
      heading("Three experiments about \"alone\""),
      steps(
        "Add a shelf to the drill in `tools.py`: `\"shelf\": \"B2\"`. Restart only `tools`. Loans still works, because it never looked at the shelf.",
        "Change the price rules, the storage or even the language inside `tools`. As long as the address and the fields stay, nobody notices.",
        "Rename `name` to `title` in `tools.py` and restart it. Now `curl` reports `Empty reply from server`, and the terminal of `loans` shows `KeyError: 'name'`. Loans breaks, although nobody touched it.",
      ),
      text("The third experiment shows the border. What others can see is a promise. Everything behind it is free. The smaller the promise, the more you may change without asking."),
      text("Undo the renaming before you go on."),
      heading("How large is \"small\"?"),
      text("\"Micro\" does not mean a number of lines. Two better questions are: how many services can we look after with our people? And: where are the borders so good that a change stays inside? Begin with few and rather large services. A large one with a good border can be cut later. Two small ones with a bad border hurt every day."),
      note("A service that can only be released together with others is not a microservice, however small it is."),
    ],
    check: {
      question: "You change how `tools` stores its data, and its answers stay the same. What must happen to `loans`?",
      options: ["It must be restarted", "It must be tested and released together with `tools`", "Nothing", "It must read the new storage directly"],
      answer: 2,
      why: "The storage is hidden behind the address. Only a change of the visible answer can touch others.",
    },
  },
  {
    slug: "the-bill-before-you-split",
    title: "The bill before you split",
    summary: "Measure what a network call costs, count what else you pay, and decide with a list if services are worth it.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Dividing a program buys options: you may release parts alone, let them grow alone, and choose a technology for each. Options have a price. This lesson writes the bill before you order."),
      heading("What does one call cost?"),
      text("In one program, `loans` would call a function. Now it calls over the network, even if both run on the same computer. Start `tools.py` from the first lesson and measure both ways."),
      code("cost.py", `
import time
from mini import call
TOOLS = {"17": {"name": "Hammer drill"}}
def local(id): return TOOLS[id]

def measure(label, f, n):
    t = time.perf_counter()
    for _ in range(n): f()
    print(f"{label:18} {(time.perf_counter() - t) / n * 1e6:9.2f} microseconds per call")

measure("function call", lambda: local("17"), 1_000_000)
measure("call over HTTP", lambda: call("GET", "http://127.0.0.1:7001/tools/17"), 2_000)`),
      code("Measured on one machine", `
function call           0.06 microseconds per call
call over HTTP        959.70 microseconds per call`),
      text("Our helper opens a new connection each time and is slow. A good library with an open connection is much faster. But even then, the difference stays very large, and between two computers the way through the network is added."),
      text("A function that is called a thousand times in a loop is no problem inside one program. The same loop over the network takes about a second here. So a call over the network should look different in the code, for example `tools_client.fetch(id)`. Whoever reads it must see that it is slow and can fail."),
      text("Size counts, too. Inside one program, a function gets a pointer to a large picture. Over the network, the whole picture is turned into bytes, sent and turned back. Send the address of the picture instead of the picture."),
      heading("More parts, more failures"),
      text("Suppose each service works 99.9 percent of the time. Alone, this means almost 9 hours of failure in a year. Now a loan needs five services one after another, and all must work at that moment."),
      code("Five in a row", `
0.999 x 0.999 x 0.999 x 0.999 x 0.999 = 0.995
0.5 percent of 8,760 hours            = about 44 hours a year`),
      text("Nothing became worse in any single service, and the whole is five times worse. Later lessons show how to break such chains."),
      heading("The rest of the bill"),
      list(
        "Developer's computer: one program starts in one window. Twenty services may not fit into the memory.",
        "Knowledge: a broker, a registry, containers, tracing. Do not buy all of it on the first day. Take a tool when you feel the pain that it cures.",
        "Money: at first, the costs go up. More machines, more traffic, and people who learn instead of building. If the goal is to save money this year, this is the wrong way.",
        "Reports: one question used to join all tables. Now the data lies in five places.",
        "Finding faults: \"the processor is at 100 percent\" was a clear alarm with one program. With fifty, one busy copy may not matter at all.",
        "Safety on the way: data that stayed in memory now travels through cables and must be protected.",
        "Truth at one moment: five stores can disagree for some seconds.",
      ),
      heading("Four shapes of a monolith"),
      text("A monolith is everything that must be released together. This is about the release, not about the size or the age."),
      steps(
        "One program, one database. Simple and honest.",
        "One program with clear inner modules. Several people can work side by side.",
        "The same, and each module also has its own tables that no other module touches. This is the best base for a later cut.",
        "Several programs that must still be released together, a distributed monolith. It has the bill of the services without their gain.",
      ),
      text("Shapes 1 to 3 are normal choices, and one program is a good default. You need a reason to leave it, not a reason to stay."),
      heading("Who should wait"),
      list(
        "A new product. You do not know yet which parts belong together, and the borders will move every month.",
        "A very small team. If one of five people looks after the platform, a fifth of the power is gone.",
        "Software that customers install themselves. They do not want to install and watch twelve programs.",
        "A team whose releases hurt already. Divide a painful release by twenty and you get twenty painful releases.",
      ),
      text("Good candidates are products with many developers who get in each other's way, services that must run day and night, and parts with very different needs."),
      heading("An entrance test"),
      text("Before the second service goes into production, collect the logs of all programs in one place where you can search them. It sounds modest. But if a company cannot manage this one small common project, it will not manage the rest either. So it is a cheap test of readiness."),
      heading("A dial, not a switch"),
      text("Do not decide between \"one\" and \"eighty\". Take out one part, run it for some weeks, compare the gain with the bill, and then turn the dial further or stop. A company may stop at three services beside a large old program for ever. That is a result, not a failure."),
      note("Write the goal as a sentence with a number: \"Price changes reach the members within a day instead of three weeks.\" Without it, nobody can say later if the work was worth it."),
    ],
    check: {
      question: "Four services must all be released on the same evening, because they only work together. What do you have?",
      options: ["Four microservices", "A modular monolith", "A distributed monolith", "A platform"],
      answer: 2,
      why: "A unit of release is a monolith, even if it consists of several programs.",
    },
  },
  {
    slug: "the-owner-may-say-no",
    title: "The owner may say no",
    summary: "See two programs damage a shared table, give the data one owner with clear steps, and pass data on safely.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A copy of the hammer drill stands on the shelf, label `17-a`. Two programs care about it. \"Loans\" lends it out. \"Workshop\" repairs it. Both write its state into the same table. What can go wrong?"),
      heading("A shared table, and a drill that is in two places"),
      code("shelf.py, first half", `
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE copy(id TEXT PRIMARY KEY, state TEXT)")
db.execute("INSERT INTO copy VALUES('17-a', 'free')")

# Way 1: two programs share the table, and each writes what it thinks is right.
db.execute("UPDATE copy SET state='lent' WHERE id='17-a'")        # program "loans"
db.execute("UPDATE copy SET state='in repair' WHERE id='17-a'")   # program "workshop"
db.execute("UPDATE copy SET state='lent' WHERE id='17-a'")        # program "loans" again
print("shared table:", db.execute("SELECT state FROM copy").fetchone()[0])`),
      text("It prints `shared table: lent`. The database is content, and yet the drill lies open on a workbench. Each program was right by its own rules. Nobody owned the question: which step may follow which?"),
      heading("One owner who knows the steps"),
      text("Now only one service, \"tools\", may change the table. The others send a wish. The owner compares it with the allowed steps and may refuse."),
      code("shelf.py, second half", `
STEPS = {"lend":   ("free", "lent"),       "take back": ("lent", "free"),
         "repair": ("free", "in repair"),  "repaired":  ("in repair", "free")}
db.execute("UPDATE copy SET state='free'")

def ask(id, wish):
    before, after = STEPS[wish]
    done = db.execute("UPDATE copy SET state=? WHERE id=? AND state=?", (after, id, before))
    if done.rowcount:
        return 200, after
    now = db.execute("SELECT state FROM copy WHERE id=?", (id,)).fetchone()
    return (409, f"no, it is {now[0]}") if now else (404, "no such copy")

for wish in ("repair", "lend", "repaired", "lend"):
    print(f"{wish:9}", *ask("17-a", wish))`),
      code("Output", `
repair    200 in repair
lend      409 no, it is in repair
repaired  200 free
lend      200 lent`),
      text("`STEPS` is a state machine: a list of states and of the steps between them. Look at the `UPDATE`. It checks and changes in one command, so two wishes at the same moment cannot both win."),
      text("Such a thing with an identity, a state and a life from the first to the last day is called an aggregate. The rule: one aggregate belongs to exactly one service. A service may own several."),
      heading("A service that is only a door to a table"),
      text("Imagine the owner offered `PUT /copies/17-a {\"state\": \"lent\"}` and wrote down whatever comes. Then the steps would live in the callers again, in each one a little differently. The new service would only be a slow way to the table."),
      text("So offer wishes in the words of the business, such as `POST /copies/17-a/repairs`, and no free access to fields. When most of a service is \"create, read, update, delete\" without a single rule, ask where the rules are hiding."),
      note("A request is a wish, not an order. The receiver has the right to refuse it, and the sender must be ready for a \"no\"."),
      heading("When sharing is harmless"),
      text("A list of countries that changes every few years and that everybody only reads is no problem. Share it as a table, a file or a small library. Trouble needs change, and more than one writer."),
      text("Still think about the load. If five programs use the same database server, one heavy report can slow all of them."),
      heading("Data that only passes through"),
      text("\"Loans\" sends a delivery form to \"tools\", and \"tools\" only hands it on to \"transport\". Whenever transport wants a new field, all three must change. There are three ways out:"),
      list(
        "Go directly: loans talks to transport itself. The price: loans must know one service more.",
        "Hide it: tools builds the form from what it knows, and loans no longer hears of a form. A new field, for example \"long vehicle needed\", first becomes optional, so that all can move one after another.",
        "Sealed parcel: tools hands the form on without opening it. Then only the two ends must agree.",
      ),
      text("Prefer the second if tools really knows the facts. Then the detail disappears from the view of loans."),
      heading("References with a home address"),
      text("A loan stores the number of its tool. A plain `17` in a column says little: 17 of what, and who knows more? In one database, a foreign key answers this. Between services, write it down in the value itself:"),
      code("Two ways to write a reference to another service", `
tool = "http://tools.internal/tools/17"     an address that you can open
tool = "toolbank:tool:17"                   a name of your own form: system, kind, number`),
      text("The first form is handy, but the host stays in your data for years. The second needs a small function that turns it into an address, and it survives a move."),
      heading("Same word, two meanings"),
      text("To \"tools\", a copy has a shelf, a serial number and a repair history. To the accounts, it is only a value in cents. Do not publish everything. Give the outside a smaller picture, and give this picture another name, such as \"stock count\". Then nobody confuses it with the full copy inside."),
      text("A person can also have several names: \"member\" for loans, \"payer\" for money, \"recipient\" for transport. This is no mess, but precision. Each service stores only what its own word needs."),
    ],
    check: {
      question: "The workshop asks to repair a drill that is lent out. What should the owner of the copies do?",
      options: ["Set the state to \"in repair\", because the workshop knows best", "Refuse, and say in which state the drill is", "Store both states", "Ask the workshop to write into the table directly"],
      answer: 1,
      why: "Only the owner knows all steps. A clear \"no\" with the reason lets the caller decide what to do next.",
    },
  },
  {
    slug: "finding-the-cuts-with-notes-and-numbers",
    title: "Finding the cuts with notes and numbers",
    summary: "Find good borders twice: with coloured notes on a wall, and with the history of your own repository.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Where should you cut a system? Two sources help. People know how the business works. The version history knows what really changes together. This lesson uses both for the tool bank."),
      heading("Step 1: write down what happens"),
      text("Invite everybody who knows a piece of the work: the person at the counter, the repairer, the treasurer, a member, the developers. Use a long wall and paper notes. If you work remotely, a shared whiteboard does the job."),
      text("First collect events, things that have happened. One note for each, in the past tense."),
      code("What the counter, the workshop and the treasurer wrote", `
member joined        tool bought           loan started          tool came back
member left          tool broke            loan got longer       tool was damaged
fee was paid         repair finished       loan is overdue       deposit was paid back
deposit was paid     tool was thrown away  reminder was sent     fee was raised`),
      text("Nobody speaks about tables, screens or the present program. This is the hardest rule for developers. If you describe the old software, you will find the old borders again."),
      heading("Step 2: who decided it?"),
      text("Before many events stands a decision of a person: \"lend this tool\", \"raise the fee\". Such a decision is called a command. Write commands on notes of another colour, and put them to the left of their events. Some events have no person before them: \"loan is overdue\" comes from the calendar."),
      heading("Step 3: what does it happen to?"),
      text("Take the nouns: member, tool, loan, deposit, fee, reminder. Put each noun on a third colour and gather its commands and events around it. These are candidates for aggregates, things with an identity, a state and a life."),
      heading("Step 4: draw circles"),
      text("Now ask which nouns speak the same language and belong to the same people."),
      code("Four circles", `
Tools    : tool, copy, repair              language of the workshop
Loans    : loan, reservation, reminder     language of the counter
Members  : member, membership              language of the office
Money    : fee, deposit, bill              language of the treasurer`),
      text("Disagreement is a good sign. When the treasurer says \"a deposit is a debt that we have\" and the counter says \"a deposit is cash in the drawer\", you have found a border. Each circle may keep its own meaning."),
      text("Start with services as large as these circles. Do not begin with sixteen."),
      heading("Now ask the history"),
      text("Notes show how it should be. Git shows how it is. If two parts of the code change in the same commit again and again, a cut between them would hurt every time."),
      code("heat.py: what changes often, and what changes together?", `
import subprocess, sys
from collections import Counter
from itertools import combinations
log = subprocess.run(["git", "-C", sys.argv[1], "log", "--since=6 months ago", "--name-only",
                      "--format=%x00"], capture_output=True, text=True, check=True).stdout
alone, together = Counter(), Counter()
for commit in log.split("\\0")[1:]:
    parts = sorted({line.split("/")[0] for line in commit.split("\\n") if "/" in line})
    alone.update(parts)
    together.update(combinations(parts, 2))
for part, n in alone.most_common(): print(f"{part:9}{n:3} changes")
for pair, n in together.most_common(3): print(" + ".join(pair), n, "times together")`),
      text("`git log --name-only` lists the files of each commit. The script takes the first folder of each file as the name of the part. Start it with `python3 heat.py path/to/repository`."),
      code("Output for a made-up repository of 60 commits", `
loans     36 changes
prices    22 changes
notices   12 changes
members    8 changes
tools      3 changes
loans + prices 16 times together
loans + members 4 times together
members + prices 1 times together`),
      text("Read it like this:"),
      list(
        "`prices` changed 22 times, 16 of them together with `loans`. Do not cut between these two. Perhaps the price rules are really a part of lending.",
        "`notices` changed 12 times and never together with another part. It is a good candidate.",
        "`tools` hardly changes. Taking it out would be easy, but nobody would be released from anything.",
      ),
      text("The numbers depend on habits. If your team puts five topics into one commit, everything seems to belong together. If each file gets its own commit, nothing does. Then group by ticket number instead of by commit."),
      heading("Other reasons for a border"),
      list(
        "Speed of change: useful if faster releases are the goal. It says nothing if the goal is to carry more load. And do not sort systems into \"slow for ever\" and \"fast\". A quiet part becomes a busy one when the business discovers it.",
        "Sensitive data: only one service may see full card numbers, and it stands in a closed zone. All others see a replacement value. Then the strict inspection covers one zone and not the whole house. The rule holds only if no answer ever carries the numbers out of the zone, and the entrance through which they come in is inside the zone, too.",
        "Technology: one part needs another language or another way of running.",
        "People: a service should belong to one team. A border through the middle of a team's work, or a service shared by three teams, brings waiting.",
      ),
      heading("A cut in the wrong direction"),
      text("A company gets a second office. The first keeps the screens, and the second gets the data access. Now each new field needs both offices, nine time zones apart. The service between them has 140 small functions such as `readRow`, because it was once the inside of one program."),
      text("Better: the first office owns lending from the screen to the table, and the second owns repairs from the screen to the table. Layers are fine inside a service. They are poor borders between teams."),
      heading("Too early is expensive"),
      text("A team that knew one kind of tool shop well built services for a second kind at once. After some months, most changes touched four services, because the new business was a little different. The team put everything back into one program, learned for a year, and cut again. The second borders held."),
      text("So a known, running system is easier to cut than an idea. If the field is new to you, wait with the cuts."),
      heading("Which one first?"),
      text("Give each candidate two marks: how much does it help the goal, and how easy is it? For the first one or two, prefer easy with some use. You need practice and an early success. If even the easiest candidate fails, ask again if services fit your company."),
    ],
    check: {
      question: "In the history, two parts changed together in 16 of 22 cases. What does this say?",
      options: ["They should become two services soon", "A border between them would be crossed most of the time", "One of them is useless", "The tests are too slow"],
      answer: 1,
      why: "Things that change together should live together. A cut would turn each common change into two releases.",
    },
  },
  {
    slug: "the-first-cut-behind-a-proxy",
    title: "The first cut, behind a proxy",
    summary: "Move one part of an old program into a service, send a few members to it first, and go back in a second.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("The tool bank has one old program. We take out the notices, the messages that remind members. Nobody at the counter should feel the change, and at each moment we want a way back."),
      heading("The old program"),
      code("old.py: everything in one process", `
from mini import serve
NOTES = []
def tool(body, id): return 200, {"from": "old", "name": "Hammer drill"}
def notice(body):   NOTES.append(body); return 202, {"from": "old", "waiting": len(NOTES)}
serve(7100, {"GET /tools/(.+)": tool, "POST /notices": notice})`),
      text("The field `from` is only there so that we can see who answered. `202` means \"accepted, the work comes later\"."),
      heading("Step 1: a door that changes nothing"),
      text("Put a small program in front, a proxy. It takes each request and passes it on to the old one. All clients now use the address of the door. This is a release of its own, and nothing else changes on this day. If the door has a problem, you want to learn it now."),
      code("door.py", `
import json, zlib
from mini import serve, call
OLD, NEW = "http://127.0.0.1:7100", "http://127.0.0.1:7101"

def share():                                 # read each time: change it without a restart
    return json.load(open("moved.json"))     # {"/notices": 10} means 10 percent

def go(method):
    def forward(body, path):
        percent = share().get(path, 0)
        who = str((body or {}).get("member", ""))
        chosen = zlib.crc32(who.encode()) % 100 < percent   # same member, same side
        return call(method, (NEW if chosen else OLD) + path, body)
    return forward

serve(7000, {"GET (/.+)": go("GET"), "POST (/.+)": go("POST")})`),
      text("Write `{\"/notices\": 0}` into `moved.json`. In real life, you would use a ready proxy such as nginx or Envoy, or the load balancer of your cloud. The idea is the same."),
      text("`crc32` turns the member number into a number that looks random but is always the same for the same member. The rest after a division by 100 lies between 0 and 99. So 10 percent means: the members whose rest is below 10. Member `m5` does not jump between both sides."),
      heading("Step 2: the new service, without visitors"),
      code("notices.py", `
from mini import serve
NOTES = []
def notice(body): NOTES.append(body); return 202, {"from": "new", "waiting": len(NOTES)}
serve(7101, {"POST /notices": notice})`),
      text("It is in production, and no member uses it. This difference is important: \"deployed\" means that it runs there, and \"released\" means that people use it. Between the two, you can test in peace."),
      heading("Step 3: a few, then all, and back"),
      text("Start `old.py`, `notices.py` and `door.py`, each in its own terminal. When all three run, start this test:"),
      code("try5.py", `
import json
from collections import Counter
from mini import call
for percent in (0, 10, 100, 0):
    json.dump({"/notices": percent}, open("moved.json", "w"))
    c = Counter(call("POST", "http://127.0.0.1:7000/notices",
                     {"member": f"m{i}", "text": "due"})[1]["from"] for i in range(200))
    print(percent, "percent:", dict(c))
print(call("GET", "http://127.0.0.1:7000/tools/17"))`),
      code("Output", `
0 percent: {'old': 200}
10 percent: {'old': 175, 'new': 25}
100 percent: {'new': 200}
0 percent: {'old': 200}
(200, {'from': 'old', 'name': 'Hammer drill'})`),
      text("With 10 percent, 25 of 200 members came to the new side and not exactly 20. The split is fair only for large numbers. The last step shows the way back: one number in a file."),
      text("This step by step way is called the strangler fig pattern, after a plant that grows around an old tree."),
      heading("What the door cannot catch"),
      text("The door sees only requests from outside. But the old program also creates notices itself: each night, a function inside it looks for overdue loans and calls `notice(...)` directly. No proxy sees this call."),
      text("For such calls, change the old program a little. Give the function one place through which all inner callers go. Behind this place, a setting decides: old code, or a call to the new service. Search for all callers before you believe that everything has moved."),
      heading("What about the data?"),
      text("Our test left 25 and 200 notes in the new service and the others in the old one. If you go back, what happens to the notes in the new service? Decide this before the first member moves."),
      list(
        "Notices that wait only for minutes: let the new service finish its own work after you have switched back.",
        "Data that lives for years: only one side may be the owner at a time, and the other side gets a copy. The next lesson does this.",
      ),
      heading("Compare before you trust"),
      text("For things that calculate, ask both sides, give the old answer to the member and write down differences. But be careful with things that act. If both sides handle a notice, the member gets two letters. Let the new side do everything except the last step, and compare the texts that it would have sent."),
      heading("The screen is part of it"),
      text("A common mistake is to divide only the part that nobody sees. The page for notices stays in the big old frontend, and each change still waits for its release. Plan who will own the page when the service has moved."),
      heading("When are you finished?"),
      steps(
        "The share is 100 percent for some weeks, including the end of a month.",
        "The old code for notices gets no calls. Count them, do not guess.",
        "The old code and its tables are removed, and the setting in the door, too.",
        "You compare with the goal that you wrote down.",
      ),
      text("The big old program may stay for ever with the other 90 percent. Stop when the next cut costs more than it brings."),
      note("An unfinished move is the most expensive state: two versions, two places for data, and nobody remembers why."),
    ],
    check: {
      question: "The share stands at 100 percent, and some notices are still sent by the old program. What is the most likely reason?",
      options: ["`crc32` is not random enough", "The old program calls its own function directly, without passing the door", "The proxy is too slow", "Members with odd numbers are left out"],
      answer: 1,
      why: "The door sees only traffic from outside. Inner calls need a switch inside the old program.",
    },
  },
  {
    slug: "when-the-data-moves-out",
    title: "When the data moves out",
    summary: "Replace a join by one bulk question, survive without foreign keys, copy rows safely and feed a report table.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("The notices are out. Now loans and tools shall part, and here the tables are the problem. In the old database, one command could join both. After the cut, the names of the tools live behind another door."),
      heading("The question that used one join"),
      text("The treasurer wants the 40 most borrowed tools with their names. Before the cut:"),
      code("One database, one question", `
SELECT t.name, count(*) FROM loan l JOIN tool t ON t.id = l.tool GROUP BY t.name ...`),
      text("After the cut, loans counts in its own table and asks tools for the names. Let us do it badly and then well, and measure."),
      code("names.py", `
import time, sqlite3
from threading import Thread
from mini import serve, call
TOOLS = {str(i): f"Tool {i}" for i in range(1000)}
def one(body, id):  time.sleep(.005); return 200, TOOLS[id]        # 5 ms: a small network
def many(body):     time.sleep(.005); return 200, {i: TOOLS[i] for i in body if i in TOOLS}
Thread(target=serve, daemon=True,
       args=(7001, {"GET /tools/(.+)": one, "POST /tools/names": many})).start()
time.sleep(.3)

db = sqlite3.connect(":memory:")                                  # belongs to loans only
db.execute("CREATE TABLE loan(tool TEXT)")
db.executemany("INSERT INTO loan VALUES(?)", [(str(i * i % 97),) for i in range(5000)])
top = db.execute("""SELECT tool, count(*) n FROM loan
                    GROUP BY tool ORDER BY n DESC, tool LIMIT 40""").fetchall()
base = "http://127.0.0.1:7001/tools/"
t = time.perf_counter()
a = [(call("GET", base + id)[1], n) for id, n in top]
t1 = time.perf_counter()
names = call("POST", base + "names", [id for id, n in top])[1]
b = [(names.get(id, "(gone)"), n) for id, n in top]
t2 = time.perf_counter()
print(f"40 questions: {(t1 - t) * 1000:.0f} ms   1 question: {(t2 - t1) * 1000:.0f} ms")
print("same:", a == b)`),
      code("Output", `
40 questions: 288 ms   1 question: 7 ms
same: True`),
      text("So each service that owns things with names should offer a question for many ids at once. A `POST` is used here for reading, because a long list may not fit into an address. Set an upper limit, for example 500 ids."),
      text("The join did not disappear. It moved from the database into your code, and it will hardly ever be as fast as before. For a monthly report, nobody cares. For each click, keep a copy of the names nearby, and accept that it is some minutes old."),
      heading("No more foreign keys"),
      text("A foreign key made sure that no loan pointed to a missing tool. No database can watch over a border between two databases. So a tool can vanish while old loans still mention it. In the code above, `names.get(id, \"(gone)\")` is ready for that. Three answers are common:"),
      list(
        "Do not delete. The tool gets a date in the column `withdrawn_on`. It cannot be lent any more, but its name stays.",
        "Copy the name into the loan at the moment of lending. For a receipt this is even better, since it should show what was true on that day.",
        "Show \"(gone)\". Honest and cheap, good for rare cases.",
      ),
      text("If you copy, decide now what happens when somebody corrects a spelling mistake in the name."),
      heading("Moving the rows"),
      text("Copy in portions while the old side keeps working, then compare, and only then switch the owner."),
      code("move.py: copy, compare, catch up", `
import sqlite3
old, new = sqlite3.connect(":memory:"), sqlite3.connect(":memory:")
for db in (old, new):
    db.execute("CREATE TABLE note(id INTEGER PRIMARY KEY, member TEXT, text TEXT)")
old.executemany("INSERT INTO note VALUES(?,?,?)",
                [(i, f"m{i % 50}", "due") for i in range(1, 10_001)])

def copy(size=1000):
    last = new.execute("SELECT coalesce(max(id), 0) FROM note").fetchone()[0]
    q = "SELECT * FROM note WHERE id>? ORDER BY id LIMIT ?"
    while rows := old.execute(q, (last, size)).fetchall():
        with new: new.executemany("INSERT INTO note VALUES(?,?,?)", rows)
        last = rows[-1][0]

def compare():
    q = "SELECT member, count(*), sum(id) FROM note GROUP BY member"
    a, b = [{r[0]: r for r in db.execute(q)} for db in (old, new)]
    return [m for m in a.keys() | b.keys() if a.get(m) != b.get(m)]

copy(); print("different after copy:", compare())
old.execute("INSERT INTO note VALUES(10001, 'm7', 'due')")    # somebody still writes here
print("different later:", compare())
copy(); print("after catching up:", compare())`),
      code("Output", `
different after copy: []
different later: ['m7']
after catching up: []`),
      text("Each portion is its own transaction. If the script stops, it goes on after the last id. But look at the weakness: it finds only new rows. A row that is changed or deleted in the old table stays wrong in the new one, and `compare` would not even see a changed text. For such tables, stop writing for a short time, or use a tool that follows the change log of the database."),
      text("Schema changes themselves belong into numbered scripts in version control. Flyway and Liquibase run each script once and in order."),
      heading("A table made for strangers"),
      text("Analysts love SQL. They want to join freely, and they should not get your inner tables. Offer them a second store, made for reading. The service that owns the data fills it."),
      code("report.py: the inner table and the public one", `
import sqlite3
inside = sqlite3.connect("loans.db")                     # only loans may open this file
inside.executescript("""DROP TABLE IF EXISTS loan;
    CREATE TABLE loan(id INTEGER PRIMARY KEY, member TEXT, tool TEXT,
                      day TEXT, st INT, memo TEXT);
    INSERT INTO loan VALUES (1, 'm5', '17', '2026-11-30', 1, 'was rude'),
                            (2, 'm9', '17', '2026-12-03', 0, ''),
                            (3, 'm5', '18', '2026-12-09', 1, '');""")
report = sqlite3.connect("report.db")                    # others may read this one
report.execute("DROP TABLE IF EXISTS loans_per_month")
report.execute("""CREATE TABLE loans_per_month(month TEXT, tool TEXT, loans INT,
                                               PRIMARY KEY(month, tool))""")

def push():                                              # the team of loans writes and tests this
    rows = inside.execute("""SELECT substr(day, 1, 7), tool, count(*)
                             FROM loan GROUP BY 1, 2""").fetchall()
    with report:
        report.execute("DELETE FROM loans_per_month")
        report.executemany("INSERT INTO loans_per_month VALUES(?,?,?)", rows)
push()
print(report.execute("SELECT * FROM loans_per_month ORDER BY 1, 2").fetchall())`),
      code("Output", `
[('2026-11', '17', 1), ('2026-12', '17', 1), ('2026-12', '18', 1)]`),
      list(
        "It contains as little as possible. The memo about a rude member stays inside, and so does the odd column `st`.",
        "It has its own form, made for the readers. It may even be another kind of database.",
        "It is a promise, exactly like an address. Changes must not break the readers.",
        "The owners of the service write `push`, because only they know what `st` means.",
      ),
      heading("Code first or data first?"),
      text("Taking the code out first brings a use sooner and is more common. But look at the tables before you start, or you may end with a service that hangs on the old database for ever. Take the data out first when you doubt if it can be separated at all. Then you meet the hard questions, missing keys and missing common transactions, while it is still cheap to stop."),
    ],
    check: {
      question: "Why is a separate report table better than a read-only login for the inner tables?",
      options: ["It is always faster", "The service can change its inner tables without breaking the readers", "Logins cannot be read-only", "It needs no work"],
      answer: 1,
      why: "The report table is a chosen, stable promise. A login to the inner tables would make every column part of the promise.",
    },
  },
  {
    slug: "calls-that-fail-in-five-ways",
    title: "Calls that fail in five ways",
    summary: "Build servers that misbehave, see what a caller notices, and shorten chains by asking side by side.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A function inside a program returns, or it throws an error. A call over the network has more ways to disappoint you. In this lesson, we build most of them and look at them from the side of the caller."),
      heading("A zoo of bad servers"),
      code("fail5.py", `
import json, socket, time
from threading import Thread
from mini import call
OK = b'HTTP/1.0 200 OK\\r\\nContent-Type: application/json\\r\\n\\r\\n'

def tricky(port, act):                       # a server that misbehaves in one way
    s = socket.create_server(("127.0.0.1", port))
    def loop():
        while True:
            c, _ = s.accept(); c.recv(9999); act(c); c.close()
    Thread(target=loop, daemon=True).start()

tricky(7201, lambda c: None)                                  # says goodbye without a word
tricky(7202, lambda c: time.sleep(3))                         # silent
tricky(7203, lambda c: (time.sleep(.8), c.sendall(OK + b'{"free": true}')))   # late
tricky(7204, lambda c: c.sendall(OK + b'<html>Login</html>'))   # not what we expect
tricky(7205, lambda c: c.sendall(OK + b'{"free": "maybe"}'))    # valid, but nonsense

for port, name in ((7299, "nobody there"), (7201, "hangs up"), (7202, "silent"),
                   (7203, "late"), (7204, "wrong shape"), (7205, "nonsense")):
    t = time.perf_counter()
    try:
        status, data = call("GET", f"http://127.0.0.1:{port}/", timeout=.5)
    except ValueError as e:
        status, data = "?", type(e).__name__
    print(f"{name:13}{(time.perf_counter() - t) * 1000:5.0f} ms  {status}  {data}")`),
      code("Output", `
nobody there    13 ms  0  {'error': '<urlopen error [Errno 111] Connection refused>'}
hangs up         2 ms  0  {'error': 'Remote end closed connection without response'}
silent         501 ms  0  {'error': 'timed out'}
late           501 ms  0  {'error': 'timed out'}
wrong shape      2 ms  ?  JSONDecodeError
nonsense         1 ms  200  {'free': 'maybe'}`),
      text("The error text for the first line differs between operating systems."),
      heading("The five kinds"),
      steps(
        "Crash: nobody is there any more. You learn it quickly, as in the first two lines.",
        "Omission: you ask, and nothing comes back. This also exists for events: a service that always sent some simply stops, and no error appears anywhere.",
        "Timing: the answer comes too late, or something happens too early.",
        "Wrong answer: it comes in time but is not usable. Our `wrong shape` is typical. Somewhere on the way, a login page or an error page answers with status 200.",
        "Contradiction: some parts of the system believe one thing and others another, and nobody can prove who is right. This is the hardest kind. Specialists call it a Byzantine failure.",
      ),
      text("Look at `silent` and `late`. For the caller, both look the same. After half a second, you know only that you do not know. The work may be undone, half done or done."),
      heading("Three situations behind one silence"),
      code("You asked \"take the deposit of 40 euros\", and no answer came", `
the question was lost         nothing was taken      asking again is right
the service died in between   perhaps it was taken   asking again may be wrong
the answer was lost           40 euros were taken    asking again takes 80`),
      text("Therefore each request that changes something carries a number of its own. The receiver remembers the numbers it has handled and answers a repeated one with the old result. Then the caller may ask again in all three cases."),
      heading("Reading the number of the answer"),
      list(
        "4xx means that the question was wrong. 404, 409 or 422 will not improve if you repeat them. Stop, and tell the caller why. An exception is 429, too many requests: wait, then ask again.",
        "503 and 504 mean that there is a problem over there, and it may pass. Trying again a little later makes sense.",
        "501 means \"I cannot do this at all\". Waiting does not help.",
        "500 is unclear. Repeat only if the work may safely be done twice.",
      ),
      text("Use these numbers correctly when you answer, too. An error that is wrapped in a 200 takes this knowledge away from every caller."),
      text("The last line of our zoo shows that a 200 is no proof either. `\"maybe\"` is not a truth value. Check the fields that you use, and treat nonsense like a missing answer."),
      heading("Waiting in a row or side by side"),
      text("A page needs the member, the open bills, the tools and the opening hours."),
      code("row.py", `
import time
from concurrent.futures import ThreadPoolExecutor
def ask(ms): time.sleep(ms / 1000); return ms
def timed(label, f):
    t = time.perf_counter(); f(); print(f"{label:16}{(time.perf_counter() - t) * 1000:4.0f} ms")
timed("one by one", lambda: [ask(m) for m in (80, 120, 60, 40)])
with ThreadPoolExecutor(4) as pool:
    timed("at the same time", lambda: list(pool.map(ask, (80, 120, 60, 40))))`),
      code("Output", `
one by one       301 ms
at the same time 121 ms`),
      text("One after another costs the sum. Side by side costs the slowest one. This works only if no question needs the answer of another."),
      text("Many languages have `async` and `await` for this. Be careful with the word. If you write `await` before each call, one line after another, the code still waits in a row. It only gives the thread free for other work."),
      heading("Make the chain shorter"),
      text("When a member borrows an expensive tool, loans asks money, money asks a check for unpaid debts, and the check asks members. Four services must work in the same second, and each holds an open connection while it waits."),
      text("Does the check have to happen now? Run it each night for all members and store the result: \"may borrow up to 200 euros\". Loans then reads one value. The chain has two links instead of four. What you give up is freshness, and with it a small risk that a debt of today is missed. Whether this is fine is a question for the treasurer."),
      heading("Which style for which work?"),
      list(
        "The person waits, and the answer decides what comes next: ask directly, with a time limit.",
        "The work takes hours or days, such as a repair: accept it with 202 and a number, and report the end later.",
        "You only tell that something happened: send an event.",
        "Millions of rows go from one system to another each night, perhaps to a very old one: a file in an agreed place is honourable. It goes in one direction, and the reader must notice when a complete new file is there.",
      ),
      text("Choose the style first and the product second. Whoever begins with a product will press each problem into its form."),
      text("A direct call also ties you to one instance. If the program that asked is restarted while the other one is still working, the answer has nowhere to go. A message in a queue can be handled by any instance."),
      note("The person who writes the call must see that it is one. Do not hide the network behind a function that looks local."),
    ],
    check: {
      question: "After 500 milliseconds without an answer, what do you know about the payment that you asked for?",
      options: ["It did not happen", "It happened", "Nothing certain; it may or may not have happened", "It will happen later"],
      answer: 2,
      why: "Silence can mean a lost question, a crash in the middle or a lost answer. Only a safe repetition or a question about the state helps.",
    },
  },
  {
    slug: "events-and-the-sick-message",
    title: "Events and the sick message",
    summary: "Decide what belongs in an event, build a worker that survives a broken message, and give a person tools to repair it.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("When a tool is lent, several services want to know it. Notices plans a reminder, money books the deposit, and the statistics count. Loans should not have to know all of them. So it only says: a tool was lent."),
      heading("Who is responsible now?"),
      text("With a request, the sender decides: \"notices, please send a letter\". With an event, the receiver decides: \"a tool was lent, so I plan a reminder\". The knowledge about letters moves to the service that is responsible for letters. This is the real gain, and not the speed."),
      text("Two words are often mixed. An event is a fact, \"tool 17 was lent\". A message is the envelope that carries something through a broker, a program that stores and hands out messages. An envelope can also contain a request."),
      heading("What goes into the event?"),
      code("Three sizes", `
{"type": "ToolLent", "loan": 501}

{"type": "ToolLent", "id": "e1", "loan": 501, "member": "m5", "tool": "Hammer drill",
 "due": "2027-01-08"}

{"type": "ToolLent", "id": "e1", "loan": 501, "due": "2027-01-08",
 "photos": "http://tools.internal/tools/17/photos"}`),
      list(
        "Only a number: each listener calls back at once. Five listeners send five questions, and all must know the service loans.",
        "With facts: listeners can work alone. Rule of thumb: put in what you would also give out through your address. All of it becomes a promise.",
        "Mixed: small facts inside, large things as a reference. Good for pictures and long documents. Kafka accepts batches of about 1 MB by default, and large messages make every broker slow.",
      ),
      text("What about the address and phone number of a member? Not all listeners may see them. You could send a second event with the private data on a closed channel. But then your service can stop after the first and before the second. So write both into an outbox, a table for messages that a second program sends, in the same transaction as the change. Often it is simpler to leave the private data out and let the one service that needs it ask."),
      heading("A worker that dies, and dies again"),
      text("A broker gives a message back into the queue if the worker does not confirm it. This is right when a computer fails. Now a message arrives with `\"due\": null`. The worker crashes. The message goes back. The next worker takes it and crashes. A single message can stop all workers, one after another. Specialists call it a poison message."),
      text("Two things help: a limit for the attempts, and a place for the sick ones, usually called a dead letter queue. Think of it as a hospital, because someone should visit it."),
      code("sick.py", `
import json, sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE queue(id INTEGER PRIMARY KEY, body TEXT, tries INT DEFAULT 0);
                    CREATE TABLE hospital(id INTEGER PRIMARY KEY, body TEXT, reason TEXT);
                    CREATE TABLE seen(event TEXT PRIMARY KEY);""")
def put(event): db.execute("INSERT INTO queue(body) VALUES(?)", (json.dumps(event),))
sent = []

def handle(e):                               # the work: tell the member
    if db.execute("INSERT OR IGNORE INTO seen VALUES(?)", (e["id"],)).rowcount == 0:
        return "seen before"
    sent.append(f"{e['member']}: bring back {e['tool']} by {e['due'][:10]}")
    return "sent"

def worker():
    while row := db.execute("SELECT id, body, tries FROM queue ORDER BY tries, id").fetchone():
        id, body, tries = row
        db.execute("SAVEPOINT work")
        try:
            print(id, handle(json.loads(body)))
            db.execute("DELETE FROM queue WHERE id=?", (id,))
        except Exception as err:
            db.execute("ROLLBACK TO work")
            if tries == 2:
                print(id, "to the hospital:", repr(err))
                db.execute("INSERT INTO hospital VALUES(?,?,?)", (id, body, repr(err)))
                db.execute("DELETE FROM queue WHERE id=?", (id,))
            else:
                db.execute("UPDATE queue SET tries=tries+1 WHERE id=?", (id,))
        db.execute("RELEASE work")

good = {"id": "e1", "type": "ToolLent", "member": "m5", "tool": "Hammer drill", "due": "2027-01-08"}
put(good); put({**good, "id": "e2", "due": None}); put(good)
put({**good, "id": "e3", "member": "m9"})
worker()
print(sent)
# A person repairs the sick message, and it goes back into the queue.
id, body = db.execute("SELECT id, body FROM hospital").fetchone()
put({**json.loads(body), "due": "2027-01-15"}); db.execute("DELETE FROM hospital")
worker(); print(sent[-1])`),
      code("Output", `
1 sent
3 seen before
4 sent
2 to the hospital: TypeError("'NoneType' object is not subscriptable")
['m5: bring back Hammer drill by 2027-01-08', 'm9: bring back Hammer drill by 2027-01-08']
1 sent
m5: bring back Hammer drill by 2027-01-15`),
      heading("What to notice"),
      list(
        "Message 3 is a copy of message 1. The table `seen` recognises the event by its `id`, so the member gets one letter.",
        "`SAVEPOINT` is a point inside a transaction to which you can go back. When message 2 fails, the note in `seen` goes away, too. Otherwise the second attempt would say \"seen before\", and the event would be lost silently.",
        "Message 2 is tried three times, but after the others. It does not block them.",
        "The hospital keeps the message and the reason. After the repair, the same event is handled normally.",
      ),
      text("One honest gap remains: `sent.append` stands for a real letter. A letter cannot be rolled back. If the program stops between the letter and the end of the transaction, the member gets it twice. For a reminder, this is fine. For money, the other side must also recognise the number of the event."),
      heading("Order matters sometimes"),
      text("Our worker puts a sick message behind the others. For letters, this is harmless. But think of \"loan got longer\" and \"tool came back\" for the same loan. If the first is in the hospital and the second goes through, a later repair could open a finished loan again. Then hold back all later messages with the same loan number, or let the receiver compare a version number and ignore older facts."),
      heading("A question through a queue"),
      text("You can also ask and get the answer later. Loans puts a request into the queue of money: \"hold 40 euros for loan 501\", with the name of the queue for the answer. Minutes later, the answer arrives with the same number 501."),
      text("The instance that asked may be gone by then. So write the state into the database when you ask: loan 501, waiting for money. Any instance can read the answer, load the row and go on. And set a date: if no answer has come by tomorrow, somebody must look."),
      heading("Where should the cleverness live?"),
      text("Brokers and similar products can convert, enrich and route messages by rules. Each rule there is a piece of your business that lives outside your services, and often another team must change it. Keep the pipe simple and the thinking in the services."),
      text("Do you need a broker at all? For one or two listeners, a table with numbered events and an address such as `GET /events?after=1200` can be enough. If you start to rebuild sharing between workers, repeats and hospitals by hand, take a real broker."),
    ],
    check: {
      question: "Why must the entry in `seen` disappear when the handling of a message fails?",
      options: ["To save space", "Otherwise the next attempt would believe that the work was done", "Because the order would change", "The hospital needs the id"],
      answer: 1,
      why: "The note \"done\" and the work belong into one transaction. Both stay, or both go.",
    },
  },
  {
    slug: "is-this-change-safe",
    title: "Is this change safe?",
    summary: "Let the build judge a change of your interface, keep old versions alive as thin converters, and switch them off politely.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("You want to change what your service promises. Somewhere, people depend on it. This lesson turns the worry \"will it break somebody?\" into three answers: a check that says pass or fail, a way to keep the old form alive, and a plan to end it."),
      heading("Two directions, two rules"),
      text("Every field travels in one direction. In a question, others send it to you. In an answer, you send it to them. The same change can be harmless in one direction and harmful in the other."),
      code("What a change means for the callers", `
change                                 in the question    in the answer
a new optional field                   safe               safe, if readers ignore it
a new required field                   breaks             safe, if readers ignore it
a field disappears                     mostly safe        breaks
a required field becomes optional      safe               breaks: it may be missing now
an optional field becomes required     breaks             safe
the type changes                       breaks             breaks`),
      text("Memory aid: ask for the same or less, and give the same or more."),
      heading("Build the judge"),
      code("safe.py: compares two descriptions", `
def breaks(old, new, side):
    """side 'answer': we send it.  side 'question': others send it to us."""
    found = []
    for name, (kind, must) in old.items():
        if name not in new:
            if side == "answer": found.append(f"{name} is gone")
        elif new[name][0] != kind:
            found.append(f"{name} was {kind}, is now {new[name][0]}")
        elif side == "answer" and must and not new[name][1]:
            found.append(f"{name} may now be missing")
        elif side == "question" and not must and new[name][1]:
            found.append(f"{name} is now required")
    if side == "question":
        found += [f"{n} is new and required" for n, (_, must) in new.items()
                  if must and n not in old]
    return found

import sys
old_a = {"tool": ("text", True), "days": ("number", True)}
new_a = {"tool": ("text", True), "days": ("number", True), "due": ("date", True)}
bad_a = {"tool": ("text", True), "due": ("date", True)}
old_q = {"member": ("text", True), "tool": ("text", True)}
bad_q = {**old_q, "branch": ("text", True)}
ok_q  = {**old_q, "branch": ("text", False)}
bad = 0
for title, args in {"add an answer field": (old_a, new_a, "answer"),
                    "remove an answer field": (old_a, bad_a, "answer"),
                    "new required input": (old_q, bad_q, "question"),
                    "new optional input": (old_q, ok_q, "question")}.items():
    found = breaks(*args); bad += bool(found)
    print(f"{title:23}", "FAIL " + "; ".join(found) if found else "pass")
sys.exit(bad > 0)`),
      code("Output, and the program ends with the code 1", `
add an answer field     pass
remove an answer field  FAIL days is gone
new required input      FAIL branch is new and required
new optional input      pass`),
      text("The last line is the important one. A tool that only lists differences helps nobody at midnight. The pipeline needs an exit code: 0 lets the change through, and anything else stops it."),
      text("For real interfaces, use ready tools with the same idea. `oasdiff breaking --fail-on ERR old.yaml new.yaml` compares two OpenAPI files. `buf breaking` does it for Protocol Buffers, the format of gRPC. For events, a schema registry refuses a schema that does not fit the earlier ones."),
      heading("What no tool can see"),
      text("The field `days` stays a number. Until yesterday, it counted calendar days, and from today it counts working days. The structure is equal, the check says \"pass\", and the reminders go out on the wrong day. A change of meaning needs a new name, for example `working_days`, and a test by the people who use it."),
      heading("Three ways to bring a breaking change"),
      steps(
        "All together: you and the callers release at the same moment. This is acceptable only if one team owns both sides, once in a while.",
        "Two versions of the service run side by side. Each fault must be repaired twice, something must send each caller to the right one, and both must see the same data. Bearable for some hours.",
        "One service answers both forms. This is the best way in most cases.",
      ),
      text("For the third way, do not keep two copies of the logic. Turn the old question into the new one, run the only real code, and turn the answer back."),
      code("versions.py", `
from datetime import date, timedelta
def v3(q):                                   # the only real code
    return {"tool": q["tool"], "from": q["from"], "until": q["until"], "state": "open"}
def v2(q):                                   # days instead of an end date
    end = date.fromisoformat(q["from"]) + timedelta(days=q["days"])
    a = v3({**q, "until": end.isoformat()})
    return {**a, "days": q["days"]}
def v1(q):                                   # no start date: always today
    a = v2({**q, "from": "2026-12-25"})
    return {"tool": a["tool"], "days": a["days"]}
print(v1({"tool": "17", "days": 7}))
print(v2({"tool": "17", "days": 7, "from": "2027-01-04"}))`),
      code("Output", `
{'tool': '17', 'days': 7}
{'tool': '17', 'from': '2027-01-04', 'until': '2027-01-11', 'state': 'open', 'days': 7}`),
      text("Version 1 calls version 2, and version 2 calls version 3. When version 1 may go, you delete one small function. Nobody has to ask which parts of the code still belong to it."),
      text("Callers choose the version by the address, `/v2/loans`, or by a header. The address is easier to see and to test."),
      heading("Who still uses the old one?"),
      text("Ask every caller to send its name, for example in the header `User-Agent: till/4.2`. Then your log can answer."),
      code("used.py", `
from collections import Counter
LOG = """2026-12-01 v1 till/4.2
2026-12-02 v2 phone/9.0
2026-12-02 v1 till/4.2
2026-12-03 v1 report-script/1.0
2026-12-20 v1 till/4.2
2026-12-21 v2 phone/9.1"""
last, n = {}, Counter()
for line in LOG.splitlines():
    day, version, client = line.split()
    if version == "v1":
        name = client.split("/")[0]; n[name] += 1; last[name] = day
for name, count in n.most_common(): print(f"{name:14}{count} calls, last {last[name]}")`),
      code("Output", `
till          3 calls, last 2026-12-20
report-script 1 calls, last 2026-12-03`),
      text("The script was quiet for three weeks. This does not mean that it is dead. Perhaps it runs on the first days of each month. Watch for at least one full cycle of the business."),
      heading("Say it in the answer"),
      text("Two standard headers tell programs what will happen."),
      code("Headers in the answers of version 1", `
Deprecation: @1803859200
Sunset: Tue, 30 Nov 2027 23:59:59 GMT`),
      text("`Deprecation` says since when, or from when, the address is no longer recommended. The number counts seconds since 1970, here 1 March 2027. `Sunset` names the moment from which it may stop answering. A good client library writes a warning when it sees them. They do not replace a conversation."),
      heading("Agree on the rules before you need them"),
      text("Answer four questions with the teams that call you:"),
      steps(
        "How do we announce that something must change?",
        "How do we find the new form together?",
        "Who does the work in the callers? Sometimes the fastest way is to send them a finished change.",
        "How long do both forms live?",
      ),
      text("What if somebody never moves? First offer help. Some companies switch off after a year without asking. Others make the old way a little slower each week, announced and logged. These are last measures, and never for something on which safety or money depends."),
      text("Some callers cannot change at all, for example a ticket machine in a station that never gets updates. Then it is a question of money: what does the old form cost, and what do these machines earn?"),
      note("The four rules fit on half a page. Write them before the first breaking change, when nobody is angry yet."),
    ],
    check: {
      question: "You change a required field of your answer to \"may be missing\". Is this safe for the callers?",
      options: ["Yes, because optional fields are always safe", "Yes, if the type stays", "No, a caller may rely on it and fail when it is missing", "Only for GET"],
      answer: 2,
      why: "Optional is safe in a question that others send you. In an answer, it is a weaker promise than before.",
    },
  },
  {
    slug: "share-less-and-find-services",
    title: "Share less, and find what you share",
    summary: "Decide what may be shared between services, let clients find a moving service, and build a catalogue for people.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Developers learn early not to write the same thing twice. Between services, this good rule has a price. Shared code ties programs together that should be free. This lesson shows where to share, where to copy, and how services and people find each other."),
      heading("A library lives in many copies"),
      text("A library is packed into each service at its build. If you publish version 5, nothing happens at first. Loans takes it today, tools next month, and money after the holidays. For weeks, three versions run at once."),
      text("Ask one question before you share code: may different services run different versions?"),
      list(
        "Yes: a library is fine. Examples are writing logs, reading settings, or drawing a chart.",
        "No, all must change at the same moment: a library is the wrong form. Example: the rule for the late fee. Put it into one service that the others ask.",
      ),
      heading("The dangerous library"),
      text("It looks harmless: `toolbank-model`, with the classes `Tool`, `Member` and `Loan` for all. One day, the field `phone` is added to `Member`, and one service begins to send it. All receivers need the new version, or they fail on the unknown field. Messages of the old form that still wait in queues must be used up first. The result is a common release day, the thing that you wanted to abolish."),
      text("Let each service describe only the part of a member that it needs. Three small classes with two fields each are not a waste. They are three freedoms."),
      text("For the start of a new service, a template helps: health address, log format, build file. Copy it, and do not depend on it."),
      heading("Client libraries"),
      text("Some teams deliver a finished library for calling their service. It saves work for the callers, but rules slip into it. Then a repair of a rule needs a new release of every caller. If you offer one, keep these rules:"),
      list(
        "It contains only the transport: address, time limits, repeats, headers. No decisions of the business.",
        "The caller decides when to update.",
        "The service can also be used without it, by a plain HTTP request.",
        "Best, somebody other than the authors of the service writes it. They notice when knowledge is missing in the description.",
      ),
      heading("How does a program find a service?"),
      text("Instances start, stop and move. A name must lead to a living one."),
      list(
        "DNS, the phone book of the network: `tools.internal` leads to an address. Simple, and every language can do it. But clients remember the answer for a while, the time to live, and some for longer than they should. So let the name point to a load balancer that stays, and let the load balancer know the instances.",
        "Several addresses under one name, given out in turn, look like a cheap load balancer. But the client does not learn that one of them is ill, and it keeps knocking there.",
        "A registry such as Consul: instances sign in and are checked, and callers ask over HTTP or DNS.",
        "Kubernetes: a Service object has a fixed name and always knows the healthy pods, the running copies, behind it. If all your programs run there, you need nothing else.",
      ),
      text("Do not write a registry of your own."),
      heading("Gateway and mesh: only general things"),
      text("At the edge stands a gateway, for traffic from outside. Inside, a mesh can put a small helper beside each instance, for encryption, limits and measurements between services."),
      text("Both have the same rule: only things that are equal for every service belong there. As soon as the gateway joins data from three services or changes field names, a piece of the business lives in it. Then teams write tickets to the gateway group and wait."),
      text("With five services, you do not need a mesh. Also remember that it sees calls between services, but usually not the messages that go through a broker."),
      heading("People must find services, too"),
      text("After the twentieth service, new questions come up: who owns this? Is there already something for opening hours? Whom do I wake at night? Do not write a wiki page that is wrong after a month. Put one small file beside the code of each service, and let a script read them all."),
      code("loans/service.json", `
{"owner": "counter team", "chat": "#counter", "about": "Lends tools and takes them back",
 "runbook": "docs/night.md", "api": "openapi.yaml", "needs": ["tools", "money"]}`),
      code("catalog.py", `
import json, pathlib, sys
MUST = ("owner", "chat", "about", "runbook", "api")
cards = {}
for file in sorted(pathlib.Path(sys.argv[1]).glob("*/service.json")):
    cards[file.parent.name] = json.loads(file.read_text())
for name, card in cards.items():
    missing = [f for f in MUST if not card.get(f)]
    unknown = [n for n in card.get("needs", []) if n not in cards]
    callers = [n for n, c in cards.items() if name in c.get("needs", [])]
    print(f"{name:8} {len(MUST) - len(missing)}/{len(MUST)}  used by: {', '.join(callers) or '-'}")
    if missing: print("         missing:", ", ".join(missing))
    if unknown: print("         needs an unknown service:", ", ".join(unknown))`),
      code("Output for three services", `
loans    5/5  used by: -
money    2/5  used by: loans
         missing: owner, chat, runbook
         needs an unknown service: members
tools    5/5  used by: loans`),
      text("The score is not a grade for a team. It is a list of things that will be missing at three in the morning. A service without an owner is the first to discuss."),
      text("Larger companies use ready portals for this, for example Backstage. They read such files, too. Compare the written `needs` with real traffic from your traces now and then, because people forget to update files."),
      note("Copying is cheaper than a wrong connection. Share when the same thing has been needed for the third time, and it is still really the same thing."),
    ],
    check: {
      question: "The rate for late fees changes on 1 January, and all services must use the new one from this day. Where should it live?",
      options: ["In a shared library", "Copied into each service", "In one service that the others ask", "In the gateway"],
      answer: 2,
      why: "Libraries are updated service by service. Something that must change everywhere at once needs one place at run time.",
    },
  },
  {
    slug: "why-not-one-big-transaction",
    title: "Why not one big transaction?",
    summary: "Try a commit in two phases with a real PostgreSQL, watch a lock survive a restart, and learn when to keep data together.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Inside one database, a transaction promises \"all or nothing\". After a cut, a loan lies in the database of loans and the deposit in the database of money. Could one transaction cover both? There is a method for it. We try it, and then you will know why most teams avoid it between services."),
      heading("The method: ask first, then decide"),
      text("Two-phase commit needs a coordinator, a program that leads, and workers, here two databases."),
      steps(
        "Phase one, the question: \"Can you do your part, whatever happens?\" Each worker does the work, keeps its locks and answers yes or no.",
        "Phase two, the decision: if all said yes, the coordinator tells everybody \"commit\". If one said no, it tells everybody \"roll back\".",
      ),
      text("A yes is a strong promise. From this moment, the worker may not change its mind, even after a power failure."),
      heading("Try it"),
      text("PostgreSQL can play the worker. This feature is switched off by default, so start a server with a setting:"),
      code("A test server with two databases", `
docker run -d --name pg2 -e POSTGRES_PASSWORD=x postgres:18-alpine \\
  -c max_prepared_transactions=10
docker exec -it pg2 psql -U postgres -c "CREATE DATABASE loans" -c "CREATE DATABASE money"
docker exec -it pg2 psql -U postgres -d loans -c "CREATE TABLE loan(id int, state text)"
docker exec -it pg2 psql -U postgres -d money \\
  -c "CREATE TABLE hold(member text, cents int)" -c "INSERT INTO hold VALUES ('m5', 0)"`),
      text("We play the coordinator by hand. Open two terminals with `docker exec -it pg2 psql -U postgres -d loans` and the same with `-d money`."),
      code("Phase one, in both databases", `
-- in loans
BEGIN;
INSERT INTO loan VALUES (501, 'open');
PREPARE TRANSACTION '501-loans';

-- in money
BEGIN;
UPDATE hold SET cents = 4000 WHERE member = 'm5';
PREPARE TRANSACTION '501-money';`),
      text("Both said yes. The two names must differ here, because our two databases live in one server, and it wants each name only once. Now the decision, but the coordinator reaches only the first worker and then dies:"),
      code("Phase two, half done", `
-- in loans
COMMIT PREPARED '501-loans';
SELECT * FROM loan;      -- 501 | open

-- in money
SELECT * FROM hold;      -- m5 | 0`),
      text("The loan exists, and the deposit is not there. So the method does not promise that both sides change at the same moment. There is always a window, and everybody who looks at both sees the contradiction."),
      heading("The lock that nobody opens"),
      text("Another part of the program wants to add a fee for the same member:"),
      code("In money", `
SET lock_timeout = '2s';
UPDATE hold SET cents = cents + 100 WHERE member = 'm5';
ERROR:  canceling statement due to lock timeout`),
      text("Without the time limit, this command would wait for ever. The prepared transaction still holds the row. Restart the database with `docker restart pg2`, open the terminal for money again, and look:"),
      code("After the restart", `
SELECT gid, database FROM pg_prepared_xacts;
    gid    | database
-----------+----------
 501-money | money`),
      text("It is still there, with its lock. It has to be, because the worker has promised it. Only the coordinator, or a person who decides in its place, can end it with `COMMIT PREPARED` or `ROLLBACK PREPARED`. If two people decide differently for two databases, the data is broken for good."),
      text("Such a forgotten transaction also stops the cleaning of old rows, so tables grow. The PostgreSQL manual therefore advises to leave the feature off unless a real transaction manager watches it. Remove the test server with `docker rm -f pg2`."),
      heading("The bill"),
      list(
        "All workers must be there at the same moment. Each additional one makes the whole less available. Analogy: a meeting that takes place only if everybody comes gets less likely with each person you invite.",
        "Locks last as long as the slowest worker and the network between them. Others wait in front of these locks.",
        "The coordinator is a new part that must never lose its notes.",
        "Many neighbours cannot take part at all: a mail server, a payment company, most brokers and NoSQL stores.",
        "Work that lasts hours or days is impossible. Nobody can hold a lock on a drill until the member has fetched it.",
      ),
      text("Some databases that spread over many machines use this kind of agreement inside. There, specialists built it, and one product controls all parts. This is something different from joining the databases of separate teams."),
      heading("First answer: do not separate it"),
      text("Before you look for clever methods, ask whether both facts must always change together, without any window. If yes, leave them in one database and in one service. This is a good result of an analysis, not a defeat."),
      code("Three questions about two facts", `
May they disagree for some seconds?           no  -> keep them in one service
Can a person or a program repair a mismatch?  no  -> keep them in one service
Do both belong to the same team anyway?       yes -> a cut brings little`),
      text("In the tool bank, the state of a copy and the loan that uses it are nearly one fact. If \"lent\" and \"loan 501\" may never disagree, one service should own both. The deposit is different. A minute of delay is fine, and the treasurer can correct a mistake."),
      heading("Second answer: say what is in between"),
      text("If a cut is right, then give up \"all at once\" and name the states in between: \"loan started, deposit pending\". Each step is an ordinary, quick transaction in one database. A later step can fail, and then earlier steps are made good again. This is called a saga, and the next lesson builds one."),
      text("Do not try to imitate the old transaction by hand, with code such as \"save here, save there, and if the second fails, delete the first\". The program can stop between any two lines. Then nobody remembers what was still to do. The difference between this and a saga is a written note of each step."),
      note("If you see `max_prepared_transactions` above 0 in a system, ask who watches `pg_prepared_xacts`, and set an alarm for entries older than some minutes."),
    ],
    check: {
      question: "A worker has answered \"yes\" in phase one, and the coordinator does not come back. What may the worker do?",
      options: ["Roll back after a time limit", "Commit, because all probably said yes", "Nothing but wait and keep its locks", "Ask the user"],
      answer: 2,
      why: "It does not know the decision. Any step of its own could contradict the other workers.",
    },
  },
  {
    slug: "a-loan-in-steps",
    title: "A loan in steps",
    summary: "Build a saga that remembers each step, continues after a crash, goes back after a refusal, and shows where loans are stuck.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Lending a tool with a deposit has four steps in three services: reserve the copy, hold the deposit, hand the tool over, and add points to the member's account. Each step is a small transaction of its own. We build the program that leads them, the orchestrator."),
      heading("Order the steps first"),
      text("A clever order saves a lot of code. Three rules:"),
      list(
        "What often fails comes early. If the deposit is refused in one of ten cases, do not send a colleague to the shelf before.",
        "What cannot be undone comes late, for example handing over the tool.",
        "Pleasant extras come last. If the points were added first, they would have to be taken away after each refusal. At the end, nothing needs an answer \"back\".",
      ),
      heading("The program"),
      code("saga.py", `
import sqlite3, sys
db = sqlite3.connect("saga.db", isolation_level=None)
db.executescript("""
  CREATE TABLE IF NOT EXISTS saga(loan INT, step TEXT, state TEXT, PRIMARY KEY(loan, step));
  CREATE TABLE IF NOT EXISTS done(key TEXT PRIMARY KEY, answer TEXT);""")

def service(key, work):                      # stands for the other services
    old = db.execute("SELECT answer FROM done WHERE key=?", (key,)).fetchone()
    if old: return old[0]                    # asked before: the same answer again
    answer = work()
    db.execute("INSERT INTO done VALUES(?,?)", (key, answer))
    print("   really done:", key, "->", answer)
    return answer

def steps(member, on_shelf):                 # name, the work, and the step back
    return [("reserve copy", lambda: "ok",                             lambda: "free again"),
            ("hold deposit", lambda: "ok" if member != "m9" else "no", lambda: "paid back"),
            ("hand over",    lambda: "ok" if on_shelf else "no",       None),
            ("add points",   lambda: "ok",                             None)]

def note(loan, step, state):
    db.execute("INSERT OR REPLACE INTO saga VALUES(?,?,?)", (loan, step, state))

def run(loan, member, on_shelf=True, crash_after=None):
    plan = steps(member, on_shelf)
    state = dict(db.execute("SELECT step, state FROM saga WHERE loan=?", (loan,)))
    failed = "no" in state.values()
    for name, work, undo in plan:                       # forwards
        if failed: break
        if name not in state:
            state[name] = service(f"{loan} {name}", work)
            if name == crash_after: sys.exit("   crash!")          # before the note
            note(loan, name, state[name])
        failed = state[name] == "no"
    for name, work, undo in reversed(plan):             # backwards, only after a "no"
        if failed and undo and state.get(name) == "ok":
            service(f"{loan} undo {name}", undo)
            note(loan, name, "undone")
    print(loan, "given up" if failed else "finished")

what = sys.argv[1]
if what == "good":  run(501, "m5")
if what == "gone":  run(503, "m5", on_shelf=False)
if what == "crash": run(504, "m5", crash_after="hold deposit")
if what == "again": run(504, "m5")`),
      text("Try `python3 saga.py good` first. All four steps are done, and the loan is finished."),
      text("To keep it short, one file holds both tables. In reality, `saga` belongs to the orchestrator, and each service has its own `done`."),
      heading("A refusal in the middle"),
      text("`python3 saga.py gone` plays a day on which the drill is not on the shelf, although the computer says so."),
      code("Output", `
   really done: 503 reserve copy -> ok
   really done: 503 hold deposit -> ok
   really done: 503 hand over -> no
   really done: 503 undo hold deposit -> paid back
   really done: 503 undo reserve copy -> free again
503 given up`),
      text("The steps back run in the opposite order. They do not turn back time. The deposit was really taken and then paid back, and the member will see two lines on the bank statement. If a letter \"your drill is ready\" was already sent, the step back is a second letter. Keep the record of loan 503. Somebody will ask why it failed."),
      heading("A crash in the middle"),
      text("Now the orchestrator dies directly after the deposit, before it could write its note. This is the worst moment."),
      code("python3 saga.py crash, then python3 saga.py again", `
   really done: 504 reserve copy -> ok
   really done: 504 hold deposit -> ok
   crash!
   really done: 504 hand over -> ok
   really done: 504 add points -> ok
504 finished`),
      text("After the restart, the orchestrator does not know whether the deposit was taken. So it asks again with the same key, `504 hold deposit`. The service recognises the key and gives the old answer. That is why no second \"really done\" appears for the deposit. Two things make this work: a note after each step, and services that treat a repeated key as the same wish."),
      text("In production, a small job looks every minute for sagas that are neither finished nor given up, and calls `run` again."),
      heading("\"No\" is not the same as \"no answer\""),
      list(
        "A \"no\" is an answer of the business: too little money, tool not found. The saga goes back.",
        "Silence or a 503 is a technical problem. The saga does not know anything. Going back now would be wrong, because the step may have worked. Ask again later with the same key.",
        "Some steps should never lead back. The money is taken, the tool is packed, and only the van is full today. Nobody would cancel the whole loan. Try again tomorrow, and after three days tell a person.",
      ),
      heading("The same without a leader"),
      text("In the other style, nobody leads. Tools hears \"loan wanted\" and announces \"copy reserved\". Money hears this and announces \"deposit held\". Each service knows only its own reaction. Two can even react at the same time."),
      text("Nobody sees the whole any more. So put the number of the loan into every event, and let a small service listen to all of them. It changes nothing. It only watches."),
      code("watch.py", `
from datetime import date
EVENTS = """12-20 501 copy.reserved
12-20 502 copy.reserved
12-20 501 deposit.held
12-21 501 tool.handed-over
12-22 503 copy.reserved
12-22 503 deposit.refused
12-22 503 copy.released"""
END = {"tool.handed-over", "copy.released"}
state = {}
for line in EVENTS.splitlines():
    day, loan, event = line.split()
    state[loan] = (event, date.fromisoformat("2026-" + day))
today = date(2026, 12, 25)
for loan, (event, day) in sorted(state.items()):
    age = (today - day).days
    print(loan, f"{event:17}",
          "ended" if event in END else f"STUCK for {age} days" if age > 2 else "on its way")`),
      code("Output", `
501 tool.handed-over  ended
502 copy.reserved     STUCK for 5 days
503 copy.released     ended`),
      text("Loan 502 got no answer from money. No program reported an error. Only the watcher notices that something is missing."),
      heading("Which style?"),
      list(
        "One team owns all steps: a leader is easy to read and to repair.",
        "Several teams own the steps: events let each team work alone. The watcher is then a must, not an extra.",
        "Mixed: events between the teams, and a leader inside one service for its own steps.",
      ),
      text("With a leader, watch that it does not become the only clever part. If money only does what it is told, its rules have moved into the orchestrator. The leader knows the order. The services know the rules and may say no. Different processes should have different leaders."),
      text("Ready engines store the steps for you, for example Temporal or Camunda. Prefer tools in which developers describe the process as code or as a file in version control, so that it can be reviewed and tested."),
    ],
    check: {
      question: "The service money does not answer at all while it should hold the deposit. What should the saga do?",
      options: ["Go back at once", "Skip the step", "Ask again later with the same key", "Start a second saga"],
      answer: 2,
      why: "Silence does not say whether the deposit was taken. The same key makes a repetition safe, and going back is right only after a clear \"no\".",
    },
  },
  {
    slug: "repositories-builds-and-homes",
    title: "Repositories, builds and homes",
    summary: "Build only what a change touches, choose a layout for the code, and find the right home for each service.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Five services exist. Where does their code live, what is built when somebody saves a change, and on what do they run? Three decisions, and each has a wrong answer that is very comfortable at first."),
      heading("The comfortable mistake"),
      text("All services lie in one repository, and one build makes all of them. A change of one line in tools builds and tests five services. Then the question comes up: what has to be released now? Since nobody is sure, all five go out together. After some months, you have a distributed monolith, made by your build."),
      text("For a single team in its first weeks this is bearable. Do not stay there."),
      heading("Build only what a change touches"),
      text("One repository can still work well if the build knows what belongs together. Write down which shared folders each service uses, and let a script compare."),
      code("uses.json, in the main folder", `
{"loans": ["lib/log", "lib/money-text"],
 "tools": ["lib/log"],
 "money": ["lib/log", "lib/money-text"]}`),
      code("affected.py", `
import json, subprocess, sys
since = sys.argv[1]                          # the last commit that was built
uses = json.load(open("uses.json"))
files = subprocess.run(["git", "diff", "--name-only", since, "HEAD"],
                       capture_output=True, text=True, check=True).stdout.split("\\n")
build = {}
for file in filter(None, files):
    hit = [s for s, libs in uses.items()
           if any(file.startswith(folder + "/") for folder in [s, *libs])]
    if not hit and not file.endswith(".md"): hit = list(uses)     # unknown file: build all
    for s in hit: build.setdefault(s, []).append(file)
for s, why in sorted(build.items()): print(f"build {s:6} because of", ", ".join(why))
if not build: print("nothing to build")`),
      text("For a test, we made three commits: one in tools, one in the library for money texts, and one in `README.md`. Then we asked with three starting points."),
      code("Output", `
python3 affected.py HEAD~1
nothing to build

python3 affected.py HEAD~2
build loans  because of lib/money-text/main.py
build money  because of lib/money-text/main.py

python3 affected.py HEAD~3
build loans  because of lib/money-text/main.py
build money  because of lib/money-text/main.py
build tools  because of tools/main.py`),
      text("Two details matter. An unknown file builds everything, because a needless build is cheaper than a missing one. And `since` must be the last commit that was built successfully, not simply the one before. Otherwise a failed build is skipped by the next change."),
      text("Large repositories need tools such as Bazel, which know the connections between single files. They take real work to set up."),
      heading("One, many, or one for each team"),
      list(
        "One repository for each service: a push builds exactly this service, and rights are clear. A change in two services needs two commits. That is less bad than it sounds. First release the service that offers something new, and then the one that uses it.",
        "One repository for all: you can change both sides in one commit, and code is easy to find. But one commit does not mean one release. For a while, new and old versions still meet in production.",
        "One for each team, with all its services: a good middle way.",
      ),
      text("If you often need changes in several repositories at once, do not blame the repositories. The borders of your services may be wrong. Think about joining two of them."),
      text("Very large companies run one huge repository with a department that builds only tools for it. Small teams of up to about 20 people also do well with one. In the middle it hurts most: too large for simple tools, and too small to build special ones."),
      text("In a common repository, say who decides about which folder. GitHub reads this file and asks the owners for a review of each pull request:"),
      code("CODEOWNERS (the last matching line wins)", `
/tools/   @toolbank/workshop-team
/loans/   @toolbank/counter-team
/lib/     @toolbank/workshop-team @toolbank/counter-team`),
      heading("From a box on paper to a real place"),
      text("A drawing shows one box \"loans\". In reality there are several instances in several buildings, a load balancer before them and a database with a copy. Draw this second picture, too, since outages happen there."),
      list(
        "Instances of the same service may share a database. \"Do not share\" is a rule between different services.",
        "Two services can have two separate databases on one database server. That is cheap and clean, but if the server dies, both are down. Choose this knowingly.",
        "Spread instances over at least two data centres of a region. Cloud providers promise more for this. Amazon, for example, promises 99.99 percent for machines spread over two zones and 99.5 percent for a single one.",
        "The development system may be smaller: one instance, one small database. But let at least one stage before production have two instances, or you will find faults with memory and logins only in front of customers.",
      ),
      heading("Which home?"),
      list(
        "A physical machine for one service: rarely worth it.",
        "Several services in one process of an application server: they share memory and restarts, and one can stop the others. Do not do this any more.",
        "Virtual machine: strong walls, its own operating system, slow to start. Good for programs that need special settings, or that you do not trust.",
        "Container: light and quick, and the usual choice. The walls are thinner, because all share one kernel. Do not run foreign, untrusted code beside your own without extra protection.",
        "Platform: you give the code, and the provider runs it. Little work, few knobs. Its automatic growth fits ordinary programs and not always yours.",
        "Function: the provider starts your code for each event.",
      ),
      text("Take the highest level of comfort that fits, and give away a little more control than feels pleasant. What already works well may stay where it is."),
      text("With five services, you do not need Kubernetes of your own. A managed container service is enough. With fifty, a cluster run by somebody else begins to pay."),
      heading("Functions and their edges"),
      text("Functions look like the end of all worries. Know their edges first. The numbers are for AWS Lambda at the end of 2026."),
      list(
        "Time: at most 30 minutes for one ordinary run. Until autumn 2026 it was 15, so older texts say that.",
        "Power: you choose only the memory, from 128 MB to 10,240 MB. The processor share grows with it.",
        "Memory between two runs is not guaranteed. State belongs into a store.",
        "The first run after a pause is slower, called a cold start.",
        "1,000 runs at the same moment by default for your whole account. One wild function can take the places of all others.",
      ),
      text("The most common accident is another one. The functions grow to 800 at once, and behind them stands a database that accepts 100 connections. The elastic part crushes the part that is not elastic. Set a limit for the function, and put a queue or a connection pool between them."),
      text("How should you cut functions? One for each service or for each aggregate, such as \"loan\", is easy to follow. One for each small step, \"reserve\", \"refuse\", \"hand over\", spreads the rules of one thing over many places. From outside, it should still look like one service."),
      note("Whatever home you choose: describe it in files, let a machine compare these files with reality, and forbid repairs by hand that nobody writes down."),
    ],
    check: {
      question: "In one repository, a library that two of five services use is changed. What should the build do?",
      options: ["Build all five services", "Build and test these two services", "Build only the library", "Wait for the next release day"],
      answer: 1,
      why: "Only the users of the library are affected. A build of all five would hide what really has to be released.",
    },
  },
  {
    slug: "test-only-what-you-own",
    title: "Test only what you own",
    summary: "Test one service with a stand-in for its neighbour, keep the stand-in honest with a contract, and escape the great common test.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("You are responsible for loans. Must you start tools, members, money and notices before you can test one line? If so, you wait for four teams each morning. This lesson makes your tests independent without fooling yourself."),
      heading("A stand-in for the neighbour"),
      text("A stub is a small program that plays another service with fixed answers. For loans, we play tools. The stub listens on the real port, so the code of loans stays as it is, with its time limits and its network calls."),
      heading("A stub can lie"),
      text("The danger: tools renames a field, and your stub still sends the old one. All tests are green, and production is red. So write down once what loans expects, and check this note against the stub and against the real service."),
      code("contract.py", `
import sys
from mini import call
CONTRACT = [                                 # written by the team of loans, kept with tools
    {"name": "a tool that exists", "ask": ("GET", "/tools/17"),
     "status": 200, "fields": {"name": str, "deposit_cents": int}},
    {"name": "a tool that does not exist", "ask": ("GET", "/tools/none"),
     "status": 404, "fields": {}}]

def check(base):
    bad = 0
    for c in CONTRACT:
        status, data = call(c["ask"][0], base + c["ask"][1])
        wrong = [] if status == c["status"] else [f"status {status}"]
        wrong += [f"{f} is missing or not {t.__name__}" for f, t in c["fields"].items()
                  if not isinstance(data.get(f), t)]
        print("FAIL" if wrong else "ok  ", c["name"], *wrong)
        bad += bool(wrong)
    return bad

if __name__ == "__main__": sys.exit(check(sys.argv[1]) > 0)`),
      text("A contract should name only the fields that the caller needs. Tools may add as many others as it likes. One field too many has slipped in here. You will find it in the exercises."),
      heading("The tests of loans"),
      code("test_loans.py, beside loans.py from the first lesson", `
import time, unittest
from threading import Thread
from mini import serve
from contract import check
ANSWERS = {"17": (200, {"name": "Hammer drill", "deposit_cents": 4000}),
           "slow": (200, {"name": "Slow saw", "deposit_cents": 100})}

def stub(body, id):                          # plays the service tools
    if id == "slow": time.sleep(1.5)
    return ANSWERS.get(id, (404, {}))

Thread(target=serve, args=(7001, {"GET /tools/(.+)": stub}), daemon=True).start()
time.sleep(.3)

import importlib.util, mini                  # load loans.py without starting its server
mini.serve = lambda *a: None
spec = importlib.util.spec_from_file_location("loans", "loans.py")
loans = importlib.util.module_from_spec(spec); spec.loader.exec_module(loans)

class Lend(unittest.TestCase):
    def test_good(self):    self.assertEqual(loans.lend({"tool": "17", "member": "m5"})[0], 201)
    def test_unknown(self): self.assertEqual(loans.lend({"tool": "99", "member": "m5"})[0], 422)
    def test_slow(self):    self.assertEqual(loans.lend({"tool": "slow", "member": "m5"})[0], 503)
    def test_stub_is_honest(self): self.assertEqual(check("http://127.0.0.1:7001"), 0)

unittest.main()`),
      code("Output, shortened", `
..ok   a tool that exists
ok   a tool that does not exist
..
Ran 4 tests in 1.018s

OK`),
      text("`test_slow` is the interesting one. The stub answers after 1.5 seconds, and loans gives up after one. With the real service, you could hardly test this. With a stub, slowness is one line."),
      heading("The other side"),
      text("Now the build of tools runs the same contract against the real service. First with the present version, and then after somebody renamed `name` to `title`:"),
      code("The build of tools: python3 contract.py http://127.0.0.1:7001", `
ok   a tool that exists
ok   a tool that does not exist
exit code 0

FAIL a tool that exists name is missing or not str
ok   a tool that does not exist
exit code 1`),
      text("The team of tools learns before its release that loans would break, and it never had to start loans. This is called a consumer-driven contract. Tools such as Pact add a common place for the contracts and answer the question \"may I release this version now?\"."),
      text("It works only if people talk. A red contract is the start of a conversation, not a weapon. For services of other companies, they will hardly run your contract. Then run it yourself every day against their test system, and you will at least be warned early."),
      heading("The great common test"),
      text("Many companies have a stage where all services run together, with tests that click through everything. It looks thorough. Watch what happens as it grows:"),
      list(
        "Which versions stand there? If loans and money both have a new version, a failure could come from either. If you test the newest of everything, you test a combination that will never be in production.",
        "The tests need seven hours. Meanwhile, twelve more changes arrive and wait. The next run contains all of them, fails, and nobody knows by whom.",
        "Nobody owns the tests. Everybody adds one, and nobody dares to remove one, because \"what if exactly this fault happens?\"",
        "People get used to red. \"That one always fails, just start it again.\" Then a real fault looks the same as the usual noise.",
        "Somebody has the idea to give the tested set one common version number. From this day, all services are released together.",
      ),
      text("Keep only a handful of journeys that earn the money, give each an owner, and set a limit for their number. Whoever wants to add one must remove one. Analogy: these tests are like the small wheels on a child's bicycle. They help while you learn. With contracts, small releases and good monitoring, you can take them off."),
      heading("On your own computer"),
      text("Start only the services that your team owns, and replace all others with stubs. If a developer needs a machine with 64 GB of memory to begin, new people will need a week for their first change."),
      text("A larger area, such as everything behind the counter, can also be played by a single stub if it has one common entrance. This is one more advantage of coarse borders."),
      heading("Beyond right and wrong"),
      text("Two kinds of test are always \"for later\" and then never come."),
      list(
        "Load: test each release with the same small load, and compare with the last release. You do not need a perfect copy of production to notice that something takes twice as long.",
        "Disturbance: add a delay of two seconds to each neighbour, one after another, and look at what users would see.",
      ),
      text("Write the expected numbers down when you start a service, for example \"95 of 100 answers within 200 ms at 50 requests per second\"."),
      text("In production, a harmless test may run all the time: a made-up member borrows a made-up tool every minute. Mark it clearly in all services, or one day a real person will look for tool 0 on the shelf."),
      note("A test tells you something about the versions that took part in it. Always ask: will exactly these versions meet in production?"),
    ],
    check: {
      question: "All tests of loans are green, but in production the field `name` is missing in the answers of tools. What was missing?",
      options: ["More unit tests in loans", "A faster test server", "A check of the real service against what loans expects", "A second stub"],
      answer: 2,
      why: "The stub agreed with loans and not with reality. A contract that both sides run closes this gap.",
    },
  },
  {
    slug: "secrets-zones-and-passes",
    title: "Secrets, zones and passes",
    summary: "Give each request a pass that lasts a minute, each instance its own login, and each kind of data its own zone.",
    level: "advanced",
    minutes: 14,
    body: [
      text("With one program, there was one door. With five services, there are five doors, many keys and data on the way between them. The good news: if you plan it well, a thief behind one door has not yet won anything else."),
      heading("Look at the whole house first"),
      text("A company bought cameras for every corridor, and the back door had no lock. This happens in software, too: strong encryption between services, and the password of the database in a chat. So begin outside. Who could want something here, what is the easiest way in, and what would hurt most? Only then choose tools."),
      text("Three kinds of protection belong together: some prevent (a lock), some notice (an alarm), some help to react (a plan, a backup). If you have ten of the first kind and none of the others, you will learn about a break-in from the newspaper."),
      text("A well-known framework of the American standards institute NIST names six tasks: govern, identify, protect, detect, respond and recover. \"Govern\" was added in 2024: somebody decides about risks and is responsible."),
      heading("A pass for one minute"),
      text("A member logs in at the front. How does the service loans, two calls further inside, know who is asking? \"The gateway says so\" is not enough, because then every program inside the house could claim anything."),
      text("Let the gateway write a pass for each request: a small signed text called JSON Web Token, JWT. It signs with a private key that only it has. All services know the public key and can check the signature without asking anybody."),
      code("passes.py (first: pip install \"pyjwt[crypto]\")", `
import time, jwt
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
private = Ed25519PrivateKey.generate()       # only the gateway has this one
public = private.public_key()                # every service may have this one

def make_pass(member, service, seconds=60):  # in the gateway, after the login was checked
    now = int(time.time())
    return jwt.encode({"iss": "gateway", "sub": member, "aud": service,
                       "iat": now, "exp": now + seconds}, private, algorithm="EdDSA")

LOANS = {"501": "m5", "502": "m9"}           # who has which loan
def show_loan(token, loan):                  # in the service loans
    try:
        who = jwt.decode(token, public, algorithms=["EdDSA"], audience="loans", issuer="gateway",
                         options={"require": ["exp", "sub", "aud"]})["sub"]
    except jwt.InvalidTokenError as e:
        return 401, type(e).__name__
    if LOANS.get(loan) != who:
        return 404, "no such loan"           # the same answer as for a loan that does not exist
    return 200, f"loan {loan} of {who}"

good = make_pass("m5", "loans")
head, body, sign = good.split(".")
tries = {"own loan": (good, "501"), "loan of somebody else": (good, "502"),
         "pass for money": (make_pass("m5", "money"), "501"),
         "old pass": (make_pass("m5", "loans", -5), "501"),
         "changed text": (f"{head}.{make_pass('m9', 'loans').split('.')[1]}.{sign}", "502"),
         "not signed": (jwt.encode({"sub": "m9", "aud": "loans"}, None, algorithm="none"), "502")}
for name, args in tries.items(): print(f"{name:22}", *show_loan(*args))`),
      code("Output", `
own loan               200 loan 501 of m5
loan of somebody else  404 no such loan
pass for money         401 InvalidAudienceError
old pass               401 ExpiredSignatureError
changed text           401 InvalidSignatureError
not signed             401 InvalidAlgorithmError`),
      list(
        "`algorithms=[\"EdDSA\"]` is fixed in the code. Never let the token decide how it is checked. This is why the unsigned one fails.",
        "`aud` names the service for which the pass is made. A pass for money is worth nothing at loans.",
        "After the pass comes the real question: does this loan belong to this member? Only the owner of the data can answer it. Without this line, any member could read any loan by changing a number.",
        "The text inside is signed and not secret. Everybody who holds the pass can read it. Put no private data in it.",
      ),
      heading("Three traps with passes"),
      list(
        "Long work. A pass lives one minute, but a repair order is worked on for three days. Do not make passes that live for weeks. Check the right at the start, note who ordered it, and let the later steps run with the service's own rights for exactly this order.",
        "Growing passes. Somebody puts all rights of a user into it, and a manager with 4,000 projects gets a header that servers refuse. Keep coarse roles inside, and look up fine rights in the service.",
        "Roles that are too fine. A role `COUNTER_REFUND_UP_TO_50` in the central login puts a rule of money in the wrong house. Let the role say \"counter\", and let money know what a counter may do.",
      ),
      heading("Keys have a life"),
      text("A secret, such as a password or a private key, passes through five stations. Ask at each one:"),
      steps(
        "Birth: who creates it? Best a machine, long and random.",
        "Travel: how does it come to the program? Not by chat and not in the repository.",
        "Home: where does it lie, and who can read it there?",
        "Watch: who used it, and when? Do scanners look for secrets in your commits?",
        "Change: can you replace it today, without a night of work? Try it before you must.",
      ),
      text("Think about the change early. If a program reads its password only at the start, a new password needs a restart of all instances, one after another. If it can read it again, no restart is needed."),
      text("Give every instance its own database login. Then you can lock out one stolen login without stopping the others, and the log of the database shows which instance sent a strange question. Some secret stores create such logins on request, with an end after some hours. A program that only copies data for reports gets a login that can only read."),
      text("For the passwords of people, the present advice of NIST is simple: long, at least 15 characters if there is no second factor, checked against a list of known stolen ones, and no rules such as \"one special character\" or \"new every 90 days\". Allow password managers to paste."),
      heading("Zones by the kind of data"),
      text("Not everything needs the same walls. Sort the data, then the services."),
      code("Three zones of the tool bank", `
public    opening hours, list of tools        everybody may read it
members   names, loans                        login needed, encrypted on the way and on disk
strict    card payments, health notes         few people, own network, every access is logged`),
      text("A service may ask downwards, from strict to public. The other direction is closed: a public service must not be able to fetch something from the strict zone, not even through a helpful neighbour. If a service handles two kinds of data, the stricter kind decides its zone."),
      text("The best protection is not to have something. Do you need the date of birth, or only \"older than 18\"? What you never stored cannot be stolen, and nobody can force you to hand it over."),
      heading("On the way"),
      text("For each connection, ask four questions:"),
      steps(
        "Is the other side really the server I want? TLS with a checked certificate answers it.",
        "Does the server know who I am? Certificates on both sides, called mutual TLS, or a pass.",
        "Can somebody read it on the way? Encryption prevents it.",
        "Can somebody change it unnoticed? TLS prevents this, too. If something passes through other hands in between, sign the content itself.",
      ),
      heading("Backups and rebuilding"),
      list(
        "A backup that you have never restored is a hope. Restore it each month, and use the result for load tests, after you have replaced the private data.",
        "Keep a copy in another account with other keys. Companies had to close because an attacker deleted the servers and the backups with the same login.",
        "Be able to build each server again from files. After a break-in, you cannot know what was changed on the old one. If your normal release builds everything new, you practise this every day.",
        "Container images get old while they lie there. An image from six months ago contains the holes of six months. Rebuild regularly, even without a change of your own.",
      ),
      note("If personal data of people in the European Union is lost, you usually have 72 hours after you notice it to tell the authority. Prepare the text and the phone list on a quiet day."),
    ],
    check: {
      question: "Loans checks the signature of the pass and then shows any loan number from the address. What is wrong?",
      options: ["The signature must be checked twice", "The pass must live longer", "Nobody checks if the loan belongs to the member in the pass", "The gateway should show the loans itself"],
      answer: 2,
      why: "The pass proves who is asking. Whether this person may see this loan is another question, and only the owner of the data can answer it.",
    },
  },
  {
    slug: "time-budgets-and-planned-failure",
    title: "Time budgets and planned failure",
    summary: "Pass the remaining time along a chain, calculate what retries really cost, and decide with the business what may be missing.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Time limits, circuit breakers and separate pools are explained in other courses here. This lesson goes on from there. How do limits fit together along a chain of services? And who decides what a page shows when something is missing?"),
      heading("Work for nobody"),
      text("Loans asks money and waits 700 ms. Money asks the bank. We play both, once with fixed limits and once with a budget that travels with the request."),
      code("chain.py", `
import sys, time
from threading import Thread
from mini import serve, call
WITH_BUDGET = sys.argv[1] == "budget"
t0 = time.perf_counter()
def say(*a): print(f"{(time.perf_counter() - t0) * 1000:5.0f} ms ", *a, flush=True)
def left(body, start):                       # what remains of the time that the caller gave me
    return body["ms"] / 1000 - (time.perf_counter() - start)

def bank(body):
    start = time.perf_counter()
    for part in range(1, 7):                 # six pieces of work, 200 ms each
        if WITH_BUDGET and left(body, start) < .2:
            say("bank: not enough time left, I stop"); return 504, {}
        time.sleep(.2)
    say("bank: finished"); return 200, {}

def money(body):
    start = time.perf_counter()
    time.sleep(.3)                           # own work
    wait = left(body, start) if WITH_BUDGET else 1.0
    status, _ = call("POST", "http://127.0.0.1:7302/", {"ms": wait * 1000}, timeout=wait)
    say("money: the bank said", status); return 200 if status == 200 else 504, {}

for port, f in ((7302, bank), (7301, money)):
    Thread(target=serve, args=(port, {"POST /": f}), daemon=True).start()
time.sleep(.3); t0 = time.perf_counter()
say("loans: got", call("POST", "http://127.0.0.1:7301/", {"ms": 700}, timeout=.7)[0])
time.sleep(1.5)`),
      code("python3 chain.py fixed, then python3 chain.py budget", `
  711 ms  loans: got 0
 1313 ms  money: the bank said 0
 1514 ms  bank: finished

  511 ms  bank: not enough time left, I stop
  512 ms  money: the bank said 504
  513 ms  loans: got 504`),
      text("In the first run, loans has long given up, and two services go on working for a page that nobody sees. Under load, this is deadly, because the most work is done when nobody can use the result. In the second run, everybody stops early, and loans gets a clear answer before its own limit."),
      text("In the first run, Python also prints a long message that ends with BrokenPipeError, once for each service. It is left out above. It means: I had an answer, but the caller was gone."),
      text("Send the remaining time and not a clock time, because clocks of two machines differ. gRPC has this built in and calls it a deadline. With HTTP, agree on a header."),
      text("There is a second lesson in it: before you start expensive work, look if it can still be finished. The same is true for breakers. If the breaker for money is open, do not first reserve the drill and then find it out."),
      heading("Two kinds of waiting"),
      text("A request can wait at two places: for a free connection in the pool, and for the answer. Many pools wait without any limit for a free connection unless you set one. Then your time limit of 500 ms for the answer looks fine in the code, and people wait for minutes in front of the pool. Find both settings in your library, and set both."),
      heading("What do three retries cost?"),
      text("One attempt may take 500 ms, and between attempts you wait one second."),
      code("Worst case with three retries", `
4 attempts x 0.5 s  = 2.0 s
3 pauses   x 1.0 s  = 3.0 s
together              5.0 s`),
      text("Count the first attempt, too. It is often forgotten. If the page may take one second, there is room for perhaps one retry after a short pause. So the budget decides how many attempts are possible, not the other way round. And repeat only what may pass: 503, 504, a broken connection. A 404 stays a 404."),
      heading("Hidden common ground"),
      text("Five services with five pools look independent. Now go down through the floors:"),
      list(
        "Do all instances of a service run on the same physical host?",
        "Do the databases of loans and money lie on the same server or the same storage?",
        "Do all pass through one load balancer, one login service, one name server?",
        "Do all certificates end on the same day?",
        "Is there one person who knows how it all works?",
      ),
      text("The last one is meant seriously. Redundancy, having more than one, is also needed for knowledge."),
      heading("Each service may be missing"),
      text("Take one screen, and ask for each neighbour: what do we show without it? The answer costs or saves money, so it does not belong to developers alone."),
      code("The page \"borrow a tool\" when something is missing", `
missing     we show                                        decided by
tools       the list from an hour ago, "may be lent"       counter team
members     nothing; borrowing is stopped                   counter team
money       tools without a deposit can still be borrowed   treasurer
notices     nothing changes; letters are sent later         counter team
photos      a grey box                                      counter team`),
      text("Without this table, the answer is decided at night by an exception. With it, you can build and test each line. The rule \"without money, only tools without a deposit\" would never come from a programmer alone."),
      text("Choose for each action whether it may use old data. Looking at the list may. Reserving the last drill may not. So \"available or consistent?\" is no question for a system, and often not even for a service, but for one action."),
      text("Be modest, too: the computer says there is one drill, and the drill has been broken since yesterday. Reality is never fully consistent with your database. Processes for correcting mistakes are needed anyway, and once you have them, you can accept a little more delay."),
      heading("Promises in numbers"),
      text("Ask the owner of the service four things: how fast, and at how many requests per second? How often may it be away? How much data may be lost? How long may a repair take?"),
      text("For the outside, percentages of the provider say less than they seem to. \"99.9 percent\" allows almost nine hours a year. If it is missed, you often get back a part of your bill and not your lost business."),
      text("Not each service needs the same. A report that nobody misses until Monday does not need a second data centre."),
      heading("Practise with people"),
      text("A plan proves itself only when people use it. Start with paper: \"It is Saturday, 10 o'clock, money does not answer. What do you do? Which page do you open?\" Then really switch something off, announced and during the day. In one round, let the person who knows most only watch. This shows best what is written nowhere."),
      text("Every protection you add can fail itself, and somebody must understand it. Three simple measures that everybody knows are better than ten that only their author can explain."),
      text("After a real failure, ask how it could happen and not who did it. If a wrong click can stop everything, the click is not the cause."),
      note("Resilience is not a product that you install. A system that survives known problems well still needs people who can handle the unknown ones."),
    ],
    check: {
      question: "Loans gives money 700 ms. Money has used 300 ms for its own work. Which time limit should it use for the bank?",
      options: ["700 ms", "1 second, as always", "At most 400 ms", "None, because the bank is important"],
      answer: 2,
      why: "Only 400 ms remain before loans gives up. A longer wait produces a result that nobody receives.",
    },
  },
  {
    slug: "is-the-shop-open",
    title: "Is the shop open?",
    summary: "Watch sentences about the business instead of single servers, put log lines into the true order, and write alarms that help.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("With one program, the question was \"does the server run?\". With twenty services, some instance is always restarting, and this is fine. A better question is: can people borrow tools? The tools of observability have their own courses here. This lesson is about what to look at."),
      heading("Sentences that must be true"),
      text("Write down some sentences that describe a healthy day, together with the people from the counter:"),
      list(
        "New members can join.",
        "Tools can be borrowed and returned.",
        "Members get their letters.",
        "We take in about as much money as on other days like this.",
      ),
      text("These are statements about the whole, and each of them needs several services. It does not matter which one fails. If a sentence is no longer true, somebody must act."),
      code("shop.py", `
# hour, new loans, returns, mails sent, errors (from the logs of all services)
TODAY = {9: (22, 18, 40, 0), 10: (25, 20, 44, 0), 11: (24, 3, 47, 0)}
LAST_WEEK = {9: (20, 17, 37, 1), 10: (27, 21, 48, 0), 11: (23, 19, 43, 0)}
RULES = [("tools can be borrowed",  0, .5, "page"),       # column, least share, how to tell
         ("tools can be returned",  1, .5, "page"),
         ("members get their mail", 2, .5, "ticket")]
for hour in TODAY:
    for text, column, least, how in RULES:
        now, usual = TODAY[hour][column], LAST_WEEK[hour][column]
        if usual >= 10 and now < usual * least:
            print(f"{hour}:00 {how}: NOT TRUE any more: {text} ({now} instead of about {usual})")
print("errors today:", sum(h[3] for h in TODAY.values()))`),
      code("Output", `
11:00 page: NOT TRUE any more: tools can be returned (3 instead of about 19)
errors today: 0`),
      text("No service reported an error. Perhaps the button is hidden behind a new banner on small phones. Error counters cannot see this, because the requests never came. Only the comparison with a normal day shows it."),
      text("The same hour one week earlier is a simple measure for \"usual\". `usual >= 10` prevents alarms at night, when two instead of five returns mean nothing. Public holidays need their own rule."),
      heading("When too few people come"),
      text("At four in the morning, nobody returns a tool, and the sentence cannot be checked by counting. Then let a program play a made-up member every five minutes: join, borrow, return. Mark this traffic with a clear sign in each service. Otherwise your statistics count it, or somebody really prepares the tool."),
      heading("One number for each request"),
      text("In the first weeks, agree on one thing: each request gets a number at the entrance, every service passes it on, and every log line contains it in the same place. Adding this to forty services later is a project of months. At the start, it is one line in the template."),
      text("Then `grep L-77` shows everything about one request. But in which order?"),
      code("order.py: one clock is slow", `
LOG = """09:00:01.120 loans  L-77 1   start lending
09:00:01.310 money  L-77 1.1 deposit held
09:00:00.950 tools  L-77 1.2 copy reserved
09:00:01.400 loans  L-77 2   answer 201"""
lines = [l.split(maxsplit=4) for l in LOG.splitlines()]
for title, key in (("by clock", lambda l: l[0]), ("by step", lambda l: l[3])):
    print(title + ":", " > ".join(l[4] for l in sorted(lines, key=key)))`),
      code("Output", `
by clock: copy reserved > start lending > deposit held > answer 201
by step: start lending > deposit held > copy reserved > answer 201`),
      text("By the clock, the copy was reserved before anybody had asked for it. The machine of tools is some hundred milliseconds behind. Computers compare their clocks over the network, but they never agree perfectly. So do not prove an order across machines with times. Pass a step number on, or use tracing, in which each piece of work names its parent."),
      text("Two more remarks about logs. Bring the lines into one form where they are written, in the program, and not later with rules in the collector, because these rules break with each new text. And remember that logs are read by many: no passwords, no card numbers, no addresses of members."),
      heading("An alarm is a request to a person"),
      text("Someone gets up at three in the morning because of your text. Before you create an alarm, check it with these questions:"),
      steps(
        "Does it need a person now? If not, make it a ticket for the morning.",
        "Is it said only once, or do nine other alarms say the same?",
        "Does it come early enough to change something?",
        "Can the reader see how urgent it is compared with others?",
        "Is it written in plain words, without inner codes?",
        "Does it say what is broken, not only that something is?",
        "Does it say what to do first, and where to find the instructions?",
        "Does it lead the view to the main point, without fifty numbers around it?",
      ),
      code("From bad to useful", `
bad     ALERT svc-ln-03 p2 rc=17 thr>0.5
better  Returns have almost stopped since 11:00 (3 instead of about 19 an hour).
        Members at the counter cannot give tools back. Borrowing works.
        First step: page "Returns", section 1. Last release: loans, 10:52.`),
      text("An alarm that has rung ten times without any action is worse than none, because people learn to ignore the next one."),
      heading("One processor at 100 percent"),
      text("With one server, a full processor was a good reason to wake somebody. With twelve instances behind a load balancer, one busy or dead instance is a note for tomorrow. Wake people for what users feel. Write down the rest."),
      text("So a promise to the users comes first, for example \"99.5 percent of returns work within a second, measured over 30 days\". The half percent that is left is your room for releases and experiments. If it is used up in the first week, you slow down and repair."),
      heading("A cheap beginning"),
      steps(
        "Collect all logs in one place, with a number for each request.",
        "Write five sentences about the business, and check them every few minutes.",
        "Add measurements for each service: requests, errors, time.",
        "Add tracing when you often ask \"where did the time go?\".",
      ),
      text("The tools for this are production systems, too. They need care, access rights and an answer to the question of who notices when they stop."),
      note("If you may keep only one alarm, keep the one that says whether customers can do what they came for."),
    ],
    check: {
      question: "All services are \"green\", no errors are logged, and half as many tools are returned as usual. What do you do?",
      options: ["Nothing, because all services are green", "Restart all services", "Treat it as a failure and look for the cause", "Lower the usual number"],
      answer: 2,
      why: "Users are the measure. People who cannot even send a request create no error in any log.",
    },
  },
  {
    slug: "growing-in-four-directions",
    title: "Growing: which way, and how to move data",
    summary: "Choose a way to grow by measuring, divide members fairly over several databases, and add a database without moving everything.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The tool bank grows. Other towns want to join, and on Saturdays the system is slow. The site already has a lesson about the ways to grow. This one is about the order in which you try them, and about the hardest one, dividing the data, with real numbers."),
      heading("Measure before you move"),
      text("Ask first: which part is full? A system is as quick as its narrowest place, and every other improvement is wasted. Write down the present state, change one thing, and measure again under the same load."),
      code("A page of notes for one experiment", `
state now      40 loans a second, 95 of 100 within 180 ms, database processor at 92 percent
belief         most of the load comes from reading the list of free tools
change         one database copy for reading, list pages read from it
expected       processor below 60 percent
result         ...`),
      text("Often the belief is wrong. Then you have lost a day and not half a year."),
      heading("The cheap ways first"),
      steps(
        "A larger machine. No new code, done in an hour, and it can be undone. It ends somewhere, gets expensive, and it is still a single machine. More processor cores help only if the program can use them. Work that runs in one thread gets faster only on a faster core.",
        "More of the same: several instances behind a load balancer, several workers at one queue, copies of the database for reading. The program must not remember users in its memory. If one user always has to reach the same instance, that instance becomes a small monolith.",
        "Divide the data: each database holds some of the members. This also helps when writing is the narrow place.",
        "Take a part out as a service of its own, so that it can grow alone. This takes the most work, so it comes last, unless you want it for other reasons, too.",
      ),
      text("They can be combined. The search may get four copies while loans divides its data."),
      heading("How to divide the members"),
      text("We want four databases. Which member goes where? The obvious idea is the surname, as in a paper file. Let us count with 20,000 made-up members."),
      code("shards.py", `
import hashlib, random
from collections import Counter
random.seed(3)
FIRST = "SSSSSSMMMMBBBBHHHKKKWWWGGFFLLRRPPTTDDJNACEVZ"     # surnames are not spread evenly
members = [(f"m{i}", random.choice(FIRST)) for i in range(20_000)]
def number(id): return int(hashlib.sha256(id.encode()).hexdigest(), 16)

def show(title, place):
    c = Counter(place(m) for m in members)
    print(f"{title:22}", [c[k] for k in sorted(c)])
show("by surname, 4 parts", lambda m: sum(m[1] > end for end in "GLR"))      # A-G H-L M-R S-Z
show("by number, 4 parts", lambda m: number(m[0]) % 4)

moved = sum(number(id) % 4 != number(id) % 5 for id, _ in members)
print(f"4 to 5 parts, directly:  {moved / len(members):.0%} of the members move")

BUCKETS = 256                                # small boxes; a table says where each box stands
where = {b: b % 4 for b in range(BUCKETS)}
new = dict(where)
for part in range(4):                        # each old part gives some boxes to part 4
    for b in [b for b in where if where[b] == part][:BUCKETS // 5 // 4]: new[b] = 4
moved = sum(where[number(id) % BUCKETS] != new[number(id) % BUCKETS] for id, _ in members)
print(f"4 to 5 parts, with boxes: {moved / len(members):.0%} of the members move")
show("with boxes, 5 parts", lambda m: new[number(m[0]) % BUCKETS])`),
      code("Output", `
by surname, 4 parts    [5818, 4127, 4108, 5947]
by number, 4 parts     [5012, 5010, 5074, 4904]
4 to 5 parts, directly:  80% of the members move
4 to 5 parts, with boxes: 19% of the members move
with boxes, 5 parts    [4002, 4099, 4068, 4024, 3807]`),
      list(
        "By surname, one database gets almost half as many members again as another. In real life it is often worse, because names differ from region to region, and new members of one family or company come together.",
        "A hash turns the member number into a large number without any visible order. The rest after a division spreads the members fairly.",
        "But the simple rest has a trap. When a fifth database comes, the rest changes for four of five members, and nearly all data must travel. Some teams had to close for days for such a move.",
      ),
      heading("Boxes instead of members"),
      text("The better way: never decide for a member, but for a box. There are 256 boxes, and this number never changes. A member always stays in the same box. A small table says in which database each box stands. For a fifth database, you carry 48 of the 256 boxes over, 12 from each old one, box after box, while the others keep working."),
      text("Choose the number of boxes on the first day, much larger than you will ever need databases. Changing it later is the big move again. Several databases have this built in, and then you should use it."),
      heading("What gets harder"),
      list(
        "Questions about everybody: \"the 40 most borrowed tools of all towns\" must ask every database and join the answers. For such questions, keep a separate copy that is made for reading.",
        "A failure hits a part. With four databases, one that fails hurts a quarter of the members. That is better than all, but it happens more often, because four can fail. So each needs its own standby copy.",
        "One big customer can fill a database alone. Then add a small list of exceptions before the hash, and give this customer a database of their own.",
        "The key must appear in almost every question. If loans are divided by member, \"who has drill 17 now?\" does not contain the member. Decide the key by the most frequent questions.",
      ),
      heading("More instances, by machine"),
      text("In the cloud, a rule can start and stop instances. There are two kinds:"),
      list(
        "By the calendar: each Saturday at 8 o'clock, go from 3 to 10. Good if you know your days.",
        "By measurement: when the load is above 60 percent, add one. Good for surprises, but it comes late.",
      ),
      code("Is there enough time?", `
alarm after the load is high for    60 s
machine starts                      90 s
program starts and gets warm        40 s
                                   190 s, more than three minutes`),
      text("If a television programme mentions you, three minutes are too long. Then you need spare capacity or the calendar."),
      text("Begin with the simplest rule: \"there are always three\". It only replaces dead instances, and it teaches the team how automatic starts behave. Add quickly and remove slowly, because an hour too much costs less than a failure. And remember to switch the rule off during repairs. Otherwise it starts new machines while you try to stop the old ones."),
      heading("Reading and writing apart"),
      text("If reading is a hundred times more frequent than writing, the two can have different models: one for changes with all rules, and one for lists, filled by events. This is called CQRS. Do it inside one service, where nobody outside can see it, and only when simpler copies are no longer enough. It brings a second model that must be kept equal."),
      heading("Do not build for millions on day one"),
      text("A system for a hundred towns, built for one, costs a year, and by then you know better what you really need. Changing the architecture when you have ten times more users is no sign of bad work. It is the result of success. Keep only one thing open from the start: a clear owner for all data, so that later cuts are possible."),
    ],
    check: {
      question: "You divide by \"rest after dividing by 4\" and add a fifth database. What happens?",
      options: ["A fifth of the members move", "Nobody moves", "About four of five members have to move", "Only new members go into the fifth one"],
      answer: 2,
      why: "The rest changes for nearly all numbers. A fixed, large number of boxes with a table of places avoids this.",
    },
  },
  {
    slug: "caches-that-lie",
    title: "Caches that lie",
    summary: "See how stacked caches add up their ages, notice a dead line, and choose where a copy may live and how it gets fresh.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A cache is a copy of an answer, kept nearby. It makes things faster, and sometimes it tells old stories. This lesson is about the lies: how old they can get, why nobody notices, and how to limit them. The basics of caches stand in another lesson of the site."),
      heading("Three copies, one minute each"),
      text("The opening hours are kept for 60 seconds in the service, 60 seconds in the shop program and 60 seconds in the app. How old can the text on the phone be?"),
      code("ages.py", `
clock = 0                                    # our own seconds, so that nobody has to wait
truth = "open until 18:00"
class Cache:
    def __init__(self, below, seconds): self.below, self.seconds, self.at = below, seconds, None
    def read(self):
        if self.at is None or clock - self.at >= self.seconds:
            self.value, self.at = self.below(), clock
        return self.value

server = Cache(lambda: truth, 60)            # in the service
shop = Cache(server.read, 60)                # in the program that asks it
phone = Cache(shop.read, 60)                 # in the app

server.read()                                # second 0: another client filled the first one
clock = 1;   truth = "closed today"          # the truth changes
clock = 59;  shop.read()                     # just before the first one ends
clock = 118; phone.read()                    # just before the second one ends
for clock in (119, 150, 177, 178):
    print(f"second {clock}: {phone.read()}")`),
      code("Output", `
second 119: open until 18:00
second 150: open until 18:00
second 177: open until 18:00
second 178: closed today`),
      text("Almost three minutes, although everybody says \"we keep it only one minute\". The ages add up, because each copy starts its own minute with an answer that is already old."),
      text("Two cures: use fewer copies, best only one. Or send the birth time of the answer with it, so that the next one keeps it only for the rest. HTTP does this with the header `Age`, but only if every place respects it."),
      heading("Where may a copy live?"),
      list(
        "At the caller, in memory: the fastest, and it even works when the service is down. But each instance has its own copy, and they differ from each other.",
        "In a common store such as Redis beside the callers: all see the same, at the price of a network call and one more part that can fail.",
        "In the service itself: the owner knows when something changes, and callers do not have to think about it. A good first place, and it can also hold parts of answers, for example a costly sum.",
        "For the length of one request: if one page asks five times for the same member, remember the answer until the page is finished. Hardly any risk, and often a surprising gain.",
      ),
      text("Remember the goal. For speed, the copy should be near the caller. To protect the service from load, it can stand in front of it. For failures, it must be allowed to give old answers."),
      heading("How a copy gets fresh"),
      steps(
        "By time: simple, and always a little wrong. Choose the time by asking what a mistake costs.",
        "By asking: the caller sends the mark of its version, and the service says \"still valid\", status 304. This saves the building and sending of the answer, but not the way there and back.",
        "By message: the owner reports every change. Fast and exact, as long as the messages arrive.",
        "By writing through: whoever changes the data also changes the copy, at the same moment. Possible inside one service.",
        "By writing the copy first and the database later: very fast for writing. If the cache dies in between, changes are lost. Use it only for data that you may lose, such as counters of visits.",
      ),
      heading("Silence is not good news"),
      text("The third way has a hole. If no message comes, does this mean \"nothing changed\" or \"the line is dead\"? Let the sender say \"I am alive\" at regular times, a heartbeat."),
      code("heart.py", `
class Copy:                                  # a cache that is kept fresh by messages
    def __init__(self): self.data, self.heard = {"17": "free"}, 0
    def message(self, now, change=None):
        self.heard = now
        if change: self.data.update(change)
    def read(self, id, now):
        silent = now - self.heard
        doubt = f"? (no news for {silent} s)" if silent > 30 else ""
        return self.data[id] + doubt

copy = Copy()
copy.message(10)                             # "I am alive", every 10 seconds
copy.message(20, {"17": "lent"})
print("second 25:", copy.read("17", 25))
print("second 90:", copy.read("17", 90))     # the line is dead, nobody told us`),
      code("Output", `
second 25: lent
second 90: lent? (no news for 70 s)`),
      text("After three missing heartbeats, the copy knows that it no longer knows. What to do then is your decision: ask the service directly, show the value with a remark, or stop."),
      text("Heartbeats show a dead line, but not a single lost message. For this, number the messages and look for gaps, or load everything anew each night."),
      heading("When the source is down"),
      text("Normally, a copy is thrown away when its time is over. If the service does not answer at this moment, a value from an hour ago is often better than an error page. HTTP has a word for this:"),
      code("Fresh for a minute, usable for a day in an emergency", `
Cache-Control: max-age=60, stale-if-error=86400`),
      text("Not all caches support it, so test yours. Some websites go further and save a simple static copy of their main pages every few minutes. If all else fails, they show this. For a newspaper that is excellent, for a bank account it is not."),
      heading("The poisoned copy"),
      text("One day, somebody sends a page with the instruction \"keep this for ten years\". The next day, there is a mistake on it. You can correct your server, but not the copies in the browsers and at the providers in between. They do not even ask."),
      text("The way out: give the page or file a new address, because no copy exists for it. This is why many build tools put a piece of the content's hash into the name, such as `app.4f9c2a.js`. Such files may be kept for ever, since each change creates a new name. The page that names them must never be kept long."),
      text("So treat instructions for copying as carefully as a release. Test them, and write down who may change them. If an answer contains personal data, say `Cache-Control: private` or `no-store`, or a common cache may show one member the page of another."),
      heading("Before you add one"),
      text("A cache is a second truth. Answer these five questions, or leave it out:"),
      list(
        "Which number is too slow, and how fast must it be?",
        "How old may the answer be, and who has decided this?",
        "Who refreshes it, and how do we notice that this has stopped?",
        "What happens at the start, when it is empty and all requests go through?",
        "How do we empty it by hand, for one value and for everything?",
      ),
      text("Often a better index in the database solves the problem, and then no copy is needed."),
      note("Put caches in as few places as possible. With each additional one, the question \"how old is this?\" gets harder, and the answer is needed exactly when something is wrong."),
    ],
    check: {
      question: "A value is kept for 5 minutes in the service and for 10 minutes in the calling program. How old can it be at worst?",
      options: ["5 minutes", "10 minutes", "Almost 15 minutes", "50 minutes"],
      answer: 2,
      why: "The caller may copy an answer that is already almost 5 minutes old and then keep it for 10 more.",
    },
  },
  {
    slug: "one-screen-many-services",
    title: "One screen, many services",
    summary: "Build a small server part for one screen, measure what it saves, and split a user interface without hurting its users.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A member opens the app. The start screen shows a greeting, the open loans with their dates and the unpaid bills. The data lies in four services. Who puts it together?"),
      heading("The phone does it alone"),
      text("The app could ask all four services. Then it makes several calls over a slow mobile network, receives far more than it shows, and knows the addresses of your inner services. And an app on a phone may be two years old. Each change inside would have to respect it."),
      heading("A server part for one screen"),
      text("Put a small program between them that is made for this app. It asks the services over the fast inner network, takes only what the screen shows, and sends one short answer. This is a backend for frontend, BFF. We build one. Today, the service for bills is ill and needs three seconds."),
      code("bff.py", `
import json, time
from concurrent.futures import ThreadPoolExecutor
from threading import Thread
from mini import serve, call
LONG = "A strong tool for walls and floors. " * 20
def member(body, id):
    time.sleep(.05)
    return 200, {"id": id, "name": "Ida", "street": "Mill Lane 4", "born": "1991-04-02"}
def loans(body, id):
    time.sleep(.08)
    return 200, [{"id": 500 + i, "tool": str(i), "due": f"2027-01-{i:02}",
                  "history": ["reserved", "paid", "out"] * 5} for i in range(1, 6)]
def names(body):
    time.sleep(.06)
    return 200, {i: {"name": f"Tool {i}", "text": LONG} for i in body}
def bills(body, id):
    time.sleep(3)                            # ill today
    return 200, {"open_cents": 1250}
for port, key, f in ((7401, "GET /members/(.+)", member), (7402, "GET /loans/(.+)", loans),
                     (7403, "POST /names", names), (7404, "GET /bills/(.+)", bills)):
    Thread(target=serve, args=(port, {key: f}), daemon=True).start()
time.sleep(.3)

size = 0
def ask(method, port, path, body=None):      # None means: not there
    global size
    status, data = call(method, f"http://127.0.0.1:{port}{path}", body, timeout=.3)
    if status == 200: size += len(json.dumps(data))
    return data if status == 200 else None

def start_screen(id):                        # made for one screen of the phone app
    with ThreadPoolExecutor() as pool:
        m = pool.submit(ask, "GET", 7401, f"/members/{id}")
        l = pool.submit(ask, "GET", 7402, f"/loans/{id}")
        b = pool.submit(ask, "GET", 7404, f"/bills/{id}")
        m, l, b = m.result(), l.result(), b.result()
    if l is None: return 503, {"message": "Your loans cannot be shown right now."}
    n = ask("POST", 7403, "/names", [x["tool"] for x in l]) or {}
    return 200, {"hello": m["name"] if m else None,
                 "loans": [{"tool": n.get(x["tool"], {}).get("name", "Tool"), "due": x["due"]}
                           for x in l],
                 "open_cents": b["open_cents"] if b else None}

t = time.perf_counter(); status, screen = start_screen("m5")
print(status, f"{(time.perf_counter() - t) * 1000:.0f} ms")
print(json.dumps(screen)[:80], "...")
print("from the services:", size, "bytes   to the phone:", len(json.dumps(screen)), "bytes")`),
      code("Output", `
200 390 ms
{"hello": "Ida", "loans": [{"tool": "Tool 1", "due": "2027-01-01"}, {"To ...
from the services: 4834 bytes   to the phone: 252 bytes`),
      list(
        "Three questions run side by side. Only the names must wait, since they need the numbers from the loans.",
        "The bills did not come, and the member still sees the loans. `open_cents` is `null`, and the app shows \"bills are not available right now\". It must not show 0, because that would be a lie.",
        "Without loans, the screen makes no sense, so this is a real error. This difference comes from the business.",
        "The phone gets a small part of the data, in one call. The street and the date of birth never leave the house.",
      ),
      text("Look at the time. It is ruled by the limit for the ill service, 300 ms, and not by the healthy ones. A shorter limit for extras would help."),
      heading("One for each experience"),
      text("Give each kind of use its own BFF: the app for members, the website, the screen at the counter. \"One experience, one BFF\". If the apps for Android and iPhone look the same and come from one team, they can share one. If two teams build them, make two."),
      text("The BFF belongs to the team that builds the screen. This is the whole point. If a field is missing, they add it themselves, on the same day."),
      text("Two BFFs will contain similar code. This is all right. When a third one needs the same combination, for example \"loans with names and state\", think about a service that offers it."),
      text("A BFF only collects and shapes. The rule \"may this member borrow?\" stays in loans. If rules move into the BFFs, the app and the website will soon give different answers."),
      text("The same idea helps with partners. A small entrance of its own for one large partner may keep an old form for years, without holding the others back."),
      heading("Why not one common collector?"),
      text("One central place that joins data for all screens looks tidier. But then each team waits for the owners of this place. It is also tempting to build the joining into a bought gateway product. Then your logic lives in the special settings of a product, without tests and hard to move. Let the bought gateway do the general things: keys, limits, routing."),
      text("GraphQL can also play the collector. The app writes down which fields it wants, so new combinations often need no change on the server. New fields still do."),
      heading("Splitting the interface itself"),
      text("If one team builds all screens, every feature waits there. For a website, there are three ways to divide."),
      list(
        "By pages: `/tools` belongs to the workshop team, `/loans` to the counter team. Simple, and the natural form of the web. Links join them. Try this first.",
        "By parts of a page: the counter team delivers a box \"my loans\", which stands on several pages. The boxes talk through events of the browser, not by reaching into each other.",
        "One interface for all: right for a small team, or if everything must feel like one piece.",
      ),
      text("With parts of a page, watch the weight. Three teams may bring the same library in three versions. Put a limit into the build that nobody has to discuss:"),
      code("A budget for the start page, checked by the build", `
JavaScript in total          at most 200 KB compressed
same library twice           not allowed
page usable on a cheap phone within 3 seconds`),
      text("A search box that needs data from everywhere does not fit into one of these boxes. Give it a service and an owner of its own."),
      heading("Consistent for people"),
      text("Members do not want to learn five kinds of date fields. A common library of parts, colours and words helps. But decide how strict it is. If it is a must for everyone, its team becomes the narrow place. Another way is a guide that all follow voluntarily, with people from several teams who look after it."),
      text("Specialists for interfaces are rare. Instead of one department that builds all screens, let them work inside the teams, or help each team for some weeks and then move on."),
      heading("Not everybody has your phone"),
      list(
        "Many people use small screens, slow networks or an old device. Test with one.",
        "Some use a keyboard only, or a program that reads the page aloud. The WCAG rules say what is needed. In the European Union, a law has required accessibility for many consumer services since 28 June 2025.",
        "Some have no app at all. A text message \"bring the drill back by Friday, answer 1 for one more week\" is an interface, too, and it uses the same services.",
      ),
      note("Ask who has to agree before a new field can appear on the screen. If it is more than one team, look at the cut again."),
    ],
    check: {
      question: "The bills do not answer. What should the start screen show?",
      options: ["0.00, because nothing is known", "An error page for everything", "The loans, and a remark that the bills are not available", "The bills of another member"],
      answer: 2,
      why: "One missing part should not hide the others, and a gap must be shown as a gap.",
    },
  },
  {
    slug: "who-owns-what",
    title: "Who owns what",
    summary: "Give every service one responsible team, find wrong owners in the history, and choose a way out when a service becomes a bottleneck.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A company has forty services and nine teams. Technically, everything is well divided. Still, a new field takes six weeks, because three teams must say yes. This lesson is about the other half of independence: people."),
      heading("Is your team really free?"),
      text("Ask five questions about your own team:"),
      steps(
        "Can we change the design of our system in a large way without asking somebody outside for permission?",
        "Can we do it without making other teams change something, too?",
        "Can we finish our usual work without meetings with others?",
        "Can we release when we want, even if the neighbours do not?",
        "Can we test most things without a common environment, and release in the daytime without a pause?",
      ),
      text("Large surveys among software teams found that teams with these freedoms deliver better. Note that the word \"microservice\" does not appear. You can have services and answer five times \"no\"."),
      heading("One owner, and what this means"),
      text("A service belongs to one team. Not to a person, who may be on holiday, and not to two teams, who wait for each other. Ownership can go to different depths:"),
      list(
        "Changing the code.",
        "Also deciding about design, tools and releases.",
        "Also running it: watching it, being called at night, and one day switching it off.",
      ),
      text("The third form teaches the most. Who gets woken by a fault repairs its cause. But it must be fair: agree on it with the people, pay for the nights, and hand over the task step by step."),
      text("Inside a team, everybody should be able to change everything. Between teams, borders are strong. So a team works by common habits inside, and by agreed interfaces outside."),
      text("Teams should be small, about five to nine people. Adding people to a late project often makes it later, because the new ones ask questions and the number of talks grows. If a team gets too large, divide the team and its services."),
      heading("The instructions for a team"),
      text("A service has a description of its interface. A team can have one, too, on a single page:"),
      code("The page of the workshop team", `
we own          tools, notices
ask us in       #workshop, answers within half a day; urgent: the on-call phone
bring wishes    as a ticket with the reason, not with the solution
our plans       page "Workshop, next 3 months"
changes by you  welcome in tools, please talk to us first; not yet in notices`),
      heading("Find wrong owners in the history"),
      text("Sometimes the plan says one thing and the work says another. Count who really changes a service, and how long guests wait."),
      code("guests.py", `
from collections import Counter, defaultdict
TEAM = {"ana": "counter", "ben": "counter", "cem": "workshop", "dora": "workshop", "eli": "money"}
OWNER = {"loans": "counter", "tools": "workshop", "notices": "workshop"}
LOG = """loans ana 1
loans ben 1
loans cem 9
loans ana 2
tools cem 1
tools dora 1
tools ana 6
notices ana 3
notices ben 5
notices ana 8
notices dora 1
notices ben 7"""                              # service, author, days until it was merged
total, guests, wait = Counter(), defaultdict(Counter), defaultdict(list)
for line in LOG.splitlines():
    service, author, days = line.split()
    total[service] += 1
    if TEAM[author] != OWNER[service]:
        guests[service][TEAM[author]] += 1; wait[service].append(int(days))
for s in total:
    share = sum(guests[s].values()) / total[s]
    days = sum(wait[s]) / len(wait[s])
    print(f"{s:8} owner {OWNER[s]:9} from guests: {share:4.0%}, who waited {days:.1f} days",
          "  <- wrong owner?" if share >= .5 else "")`),
      code("Output", `
loans    owner counter   from guests:  25%, who waited 9.0 days
tools    owner workshop  from guests:  33%, who waited 6.0 days
notices  owner workshop  from guests:  80%, who waited 5.8 days   <- wrong owner?`),
      text("Four of five changes in notices come from the counter team. The workshop team only gives permission. Hand the service over to the counter team. This costs a week of teaching and saves six days for each change."),
      text("Use such numbers for the shape of the organisation, never to judge single people."),
      heading("The owner has no time"),
      text("The counter team needs a field in tools. The workshop team is busy for three weeks. Go through these ways in this order:"),
      steps(
        "Wait. Often it is less urgent than it feels.",
        "Lend a person to the owners for some days. This works better if both teams use similar tools.",
        "Send a finished change as a guest. The owners review it and stay responsible.",
        "Divide the service, if one part of it always belongs to your topic and much more is planned there.",
        "Change the owner, as with notices.",
      ),
      text("What you should avoid: \"then both teams own it\". After half a year, nobody feels responsible for the whole."),
      heading("Guests in the code"),
      text("Working as in open source projects sounds easy, but it costs the owners time. They must explain, review and sometimes say no in a friendly way. Some conditions help:"),
      list(
        "The service is mature. While its design still changes every week, a guest cannot know what fits.",
        "A guest can build, test and see the result without help.",
        "Small changes, talked about before.",
        "The owners answer quickly. A change that waits nine days gets old, and the guest has forgotten half of it.",
      ),
      text("Read changes the same day, best together at one screen. If you write in pairs, the review happens while writing. An approval by a committee that does not know the code brings waiting and, according to the same surveys, not fewer faults."),
      heading("When every country wants something else"),
      text("A service calculates fees, and six country teams send changes each week. No single one of them is the right owner. Two ways out:"),
      list(
        "The owners offer a frame with the common part. Each country runs its own instance with its own rules inside. Everybody releases alone, but an improvement of the frame reaches the countries only when each one takes it.",
        "Each country writes a small library, and the owners pack all of them into one service. Only one thing runs, but the owners decide about the release, and a fault from one country hits all.",
      ),
      text("Both are special solutions. A frame made in-house tends to grow until it hinders everyone. First look for a better border."),
      heading("Helpers, not gatekeepers"),
      text("Some groups work across the teams."),
      list(
        "A platform team builds tools: releasing, logs, databases by a click. Its customers are the other developers. A good sign is that teams use the platform although they do not have to. So count who uses it, and ask those who do not.",
        "Specialists for security, databases or interfaces visit a team, help it to learn, and leave.",
        "A regular meeting of people with the same craft, open for all, spreads knowledge.",
      ),
      text("If something is really required, say so with the reason: \"personal data must be encrypted on disk, because the law demands it\". If you only say \"you must use our platform\", people will find a way around it and never learn which rule was important."),
      heading("Changes that touch everybody"),
      text("Until now, one membership had one person. From next year, families can join together. This touches almost every service, however well they are divided. That is normal, and it is rare. Name one team that leads the change, make a list of all services with dates, and bring it in small steps that can live beside the old way. Do not change the whole organisation for one such case."),
      heading("The service that nobody touches"),
      text("A small service has run for two years without a change. The people who wrote it are gone. Then a hole is found in one of its libraries. Every service needs an owner on the list, even if there is no work. Let the owners release it at least once every few months, if only with fresh libraries. Then you know that it still can be released."),
      note("Teams stay, projects end. Give services to teams that will still exist next year."),
    ],
    check: {
      question: "In a service of team A, 80 percent of the changes come from team B and wait six days for approval. What is the first idea?",
      options: ["Team A must approve faster", "Forbid changes by guests", "Give the service to team B", "Let both teams own it together"],
      answer: 2,
      why: "The work shows who really needs to change the service. With the owner in the right place, the waiting disappears.",
    },
  },
  {
    slug: "the-architect-as-town-planner",
    title: "The architect as a town planner",
    summary: "Guide a system of many teams with a few rules, let machines check them, keep an honest list of exceptions, and plan your own first year.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Forty services, nine teams, and each one decides for itself. Who takes care that it remains one system? Not somebody who draws every house. A town planner decides where the streets, the water pipes and the quiet areas go. What stands inside a house is the business of its owner."),
      heading("Look at the spaces between"),
      text("For the parts, trust the teams. For the connections, take care yourself: how do services talk, how do they fail, how do we see what happens, who may read which data? A strange choice inside one service costs one team some time. A strange choice in the connections costs everybody for years."),
      text("Architecture is what the people who build the system understand in common about it. A drawing that only one person knows is not an architecture. So explain, listen and draw again."),
      text("The plan is never finished. A town changes while people live in it, and so does a system. Plan the direction and the next steps, and leave open what you do not know yet."),
      heading("From the goal to the habit"),
      code("Three levels, with an example for each", `
goal        members in five towns by next autumn
principle   a team can release its service without asking another team
practice    contracts are checked in each build; every service has its own database user`),
      list(
        "Goals come from the company.",
        "Principles are derived from goals. Fewer than ten, or nobody remembers them. They stay for years.",
        "Practices say how we do it here, today, with our tools. They change more often, and two groups may have different ones for the same principle.",
      ),
      text("Some things look like principles but are constraints, \"payments must stay with this provider until 2028\". Write them down separately, with the reason, and ask each year whether they are still true."),
      heading("The good citizen"),
      text("Leave the teams much freedom, but describe what every service must do, so that one bad one does not pull down the others."),
      steps(
        "It can be seen: health, numbers and logs in the common form, with the number of the request.",
        "It speaks one of our few languages. One kind of interface is good, two are fine, twelve are a burden. This includes details such as paging and versions.",
        "It does not hurt others: limits for all calls, and honest status numbers. If a service answers errors with 200 or mixes up 4xx and 5xx, the breakers of all its callers work on wrong facts.",
      ),
      text("The best explanation is a real service in production that does it well: \"do it like loans\". A made-up sample gets old without anybody noticing. A template to start from is helpful if using it is voluntary, and if teams can improve it."),
      heading("Let a machine check the rules"),
      text("A principle that nobody checks is a wish. Many can be tested in the build. Such a test is called a fitness function. Here are two rules: a service opens only its own database, and each call over the network has a time limit."),
      code("rules.py", `
import json, pathlib, re, sys
from datetime import date
root = pathlib.Path(sys.argv[1])

def own_data_only(service, text):
    return [f"opens the data of {db}" for db in re.findall(r"postgres://\\S+?@\\S+?/(\\w+)", text)
            if db != service]
def every_call_has_a_limit(service, text):
    return [f"no time limit: {c}" for c in re.findall(r"\\bcall\\(.*\\)", text) if "timeout" not in c]

RULES = {"own data only": own_data_only, "limits for calls": every_call_has_a_limit}
allowed = {(e["service"], e["rule"]): e for e in json.loads((root / "exceptions.json").read_text())}
bad = 0
for folder in sorted(p for p in root.iterdir() if p.is_dir()):
    text = "\\n".join(f.read_text() for f in folder.rglob("*.py"))
    for name, rule in RULES.items():
        for found in rule(folder.name, text):
            e = allowed.get((folder.name, name))
            if e and date.fromisoformat(e["until"]) >= date.today():
                print(f"allowed until {e['until']}: {folder.name} {found} ({e['why']})")
            else:
                print(f"BROKEN {name}: {folder.name} {found}"); bad += 1
sys.exit(bad > 0)`),
      text("The list of exceptions lies beside the code:"),
      code("exceptions.json", `
[{"service": "loans", "rule": "own data only", "until": "2027-03-31",
  "why": "money moves out in spring"}]`),
      code("Output for three small services", `
allowed until 2027-03-31: loans opens the data of money (money moves out in spring)
BROKEN limits for calls: money no time limit: call("GET", "http://loans.internal/loans/501")
exit code 1`),
      text("Searching in text is a rough method. It finds honest mistakes and not clever ways around it. That is enough, because the check is a reminder and not a police force. Better sources are the rights in the database, the traffic between services, and measured times."),
      text("Numbers do not replace talks. If a rule breaks, first ask why."),
      heading("Exceptions teach you"),
      text("Look at the entry for loans. It has a date and a reason. After the date, the build becomes red by itself, so nobody forgets it. If four teams ask for the same exception, the rule is probably wrong. Change it: \"PostgreSQL for everything, except for very large amounts of measurements\"."),
      text("Technical debts belong in a list as well: what did we do quickly, what does it cost us each month, and when do we want to repay it? Some debts come without a mistake, because the goal has changed. The person who decides about features should also answer for these debts. Otherwise features always win."),
      heading("Decide together"),
      text("A good form is a small group: one or two architects and the technical leaders of the teams. The people who must live with a decision take part in it. The architect prepares, asks and makes sure that something is decided."),
      text("What if the group wants something that you consider wrong? Usually go with the group. You had your chance to convince them, and groups are right more often than single people like to believe. Step in only when there is real danger, for example for the data of members, or when a way back would be impossible. If you overrule the group for a question of taste, it will not think with you the next time."),
      text("Spend regular time in the teams, for example half a day with each one every month, and take a normal task there. In a meeting you hear how the system should be. At the keyboard you learn how it is."),
      heading("Your plan for the first year"),
      text("You have now seen the whole way. In this order, it would work for a real company:"),
      steps(
        "Write the goal with a number. Look for a cheaper answer than services.",
        "Make releases of the present program quick and boring. Collect the logs in one place.",
        "Hold the workshop with the notes, and read the history of the repository. Clean the inner borders first.",
        "Take out one easy, useful part, behind a proxy, with its data and its own team.",
        "Add only the tools that this one part needs. Write the contract, the limits and the table \"what if it is missing\".",
        "Wait some weeks, including one bad day. Compare with the goal.",
        "Decide again: one more, stop here, or put it back. All three are good answers if there is a reason.",
      ),
      text("Prefer many small decisions that can be undone to one large one. You will be wrong sometimes, and this is planned for. The best architecture is not the one with the most services. It is the one in which the next change is easy."),
    ],
    check: {
      question: "Four teams ask for the same exception to a rule within half a year. What should the architects do?",
      options: ["Refuse all four", "Allow it secretly", "Check the rule itself and probably change it", "Remove all rules"],
      answer: 2,
      why: "Many equal exceptions show that the rule no longer fits reality. One exception is a case, and four are a pattern.",
    },
  },
];
