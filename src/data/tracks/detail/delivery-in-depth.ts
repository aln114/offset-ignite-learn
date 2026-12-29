import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const deliveryInDepthLessons: Lesson[] = [
  {
    slug: "one-line-to-the-users",
    title: "One line on its way to the users",
    summary: "Follow a change of one line until people can use it, measure where it waits, and see which habits make releases dangerous.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A small club lends tools to its members: drills, ladders, saws. Its program charges 50 cents for each day that a tool is late. One Monday the club decides that 40 cents are enough. In the code, this is one line with one number."),
      text("How long does it take until the members pay 40 cents? Not in an emergency, but on the normal and safe way? This whole course is about that question. The answer is called the cycle time: from the decision to change something until users have the change."),
      heading("Why the time matters"),
      list(
        "Code that nobody can use yet has cost money and has earned nothing. It is like goods in a store room.",
        "An idea is only a guess. Whether 40 cents bring more members, you learn from members and not from a meeting. The sooner they have it, the sooner you know.",
        "Someday the one line will be the repair of a serious mistake. Then you need the way that you use every day, not one that you invent at night.",
      ),
      heading("Draw the way"),
      text("Take a sheet of paper and write down each step between decision and use. For each step, note two times: how long somebody really works on it, and how long the change lies around before the step begins. This drawing is called a value stream map. Do not ask how it should be. Take the last real change and look at the dates."),
      code("The way of the 40 cents (an invented but typical club)", `
step                                  waits before    work
change the line, test it by hand          2 days      1 h
a colleague reads it                      1 day       0.25 h
build a package on Ben's laptop           4 days      1 h
install it for the testers                3 days      3 h
testers try the main functions            2 days      6 h
approval in the monthly meeting          12 days      0.25 h
night of the release                      3 days      5 h
sum                                      27 days     16.5 h`),
      text("Count 8 hours of work a day: 16.5 hours are about 2 days. So the change took 29 days, and during 27 of them nobody touched it. If everybody worked twice as fast, the members would get it one day earlier. If the waiting were cut in half, 13 days earlier."),
      text("This is the usual result. Look for the longest wait first and leave the work alone. Here it is the monthly meeting. Why monthly? Because each release is large and risky. Why is it large? Because there is only one a month. The circle can be entered at any point, and the rest of the course shows how."),
      note("Improve the narrowest place, then draw again. After each repair, another step is the slowest."),
      heading("What makes a release dangerous"),
      text("Look at three stories. All of them happen every week somewhere."),
      text("First, the long night. A document with 60 steps describes the installation. Step 34 was changed last month, but only on one of four servers. At two in the morning, three servers answer correctly and one does not. A document cannot be tested. The only way to test instructions for people is to let people follow them."),
      text("Second, the late meeting. The program kept files in a folder on its own disk, and on every laptop this was fine. The real system has four servers behind one address. A picture uploaded to the first is missing on the other three. The mistake was made in January and found in June, because the program met a real environment only at the end. All work between January and June was built on it."),
      text("Third, the quiet hand. Somebody raised a limit from 100 to 120 directly on the live server, and it helped. Nobody wrote it down. The next installation put 100 back, and the old trouble returned with nobody remembering why it had once gone away."),
      text("The three stories have names: installing by hand, meeting the real environment late, and changing settings by hand. In each, a person had to remember something, and the check came too late."),
      heading("Four things can change what a program does"),
      text("Many teams test only when the code changes. But a running system has four parts, and each can break it:"),
      steps(
        "The program: your code and all libraries inside it.",
        "The settings: addresses, limits, switches.",
        "The environment: operating system, network, database server, certificates.",
        "The data: its structure and its contents.",
      ),
      text("A useful rule follows: a change of any of the four starts the same checks. A new version of the database server is not less risky than a new version of your code. Often it is riskier, because nobody wrote tests with it in mind."),
      text("Knowing the four also makes the search for a fault short. Works in the test environment and fails in the live one, with the same program? Then only settings, environment and data are left."),
      heading("What we want in place of the long night"),
      list(
        "A person makes two decisions: which version, and where to. Then they start one command.",
        "The same command installs to every place: laptop, test, live. By the day of the release it has run hundreds of times.",
        "Each change in version control could be the next release. The checks do not collect proof that it is good. They search for a reason to refuse it. If they find none, it may go out.",
        "Everybody can see which version is where, and can install any version for themselves. A tester who wants last month's version to compare does not write a ticket.",
      ),
      text("This chain of automatic checks and steps, from a change to its users, is called a deployment pipeline."),
      heading("What stays with people"),
      text("Machines should repeat. People should judge. Three things cannot be automated: exploring the program with curiosity, showing it to users and watching their faces, and saying \"yes, this goes out\" where a rule asks for a person. Nearly everything else can be, and people usually give up on it too early."),
      text("You do not have to automate all of it at once either. Start with the slowest or the most hated step. A step is a candidate as soon as you do it for the second time. At the third time, there is no excuse left."),
      heading("When is it done?"),
      text("\"It is done, only not tested.\" \"80 percent done.\" Such sentences hide work. This course uses a strict meaning: a change is done when users have it. If that is not possible yet, it counts as done when real users have tried it in an environment like the real one. There is nothing in between. And because no single person can bring a change to that point alone, \"done\" is a word for the whole team."),
    ],
    check: {
      question: "A change needs 2 days of work and waits 27 days between the steps. What shortens the way most?",
      options: ["Everybody works faster", "A longer document for the installation", "Two changes at the same time for each person", "Making the longest wait shorter, and then measuring again"],
      answer: 3,
      why: "Nearly all of the time is waiting. Faster work can save at most the two days.",
    },
  },
  {
    slug: "a-skeleton-that-walks",
    title: "A skeleton that walks",
    summary: "Build the smallest program that tests, packs, installs and checks itself with one command, before it has any real functions.",
    level: "beginner",
    minutes: 13,
    body: [
      text("Many projects begin with functions and think about the installation later. We do it the other way round. The first program does almost nothing, but it goes the whole way: test, package, installation, check. Such a first version is called a walking skeleton. It has no flesh yet, but it already moves."),
      text("You need Git, Docker and Python 3. The program is written in Python because it needs no extra tools. The ideas are the same in Java or Go."),
      heading("The first bone: one rule and its test"),
      text("Our club for tools needs a fee for late returns. Seven days are free. Create a folder `skeleton` with two folders in it, `shed` and `tests`, and put an empty file `__init__.py` into both, so that Python treats them as packages."),
      code("shed/fees.py", `
from datetime import date

FREE_DAYS = 7
CENTS_PER_DAY = 40


def late_fee(taken: date, returned: date) -> int:
    late = (returned - taken).days - FREE_DAYS
    return max(0, late) * CENTS_PER_DAY`),
      code("tests/test_fees.py", `
from datetime import date
from unittest import TestCase
from shed.fees import late_fee


class LateFee(TestCase):
    def test_last_free_day_costs_nothing(self):
        self.assertEqual(0, late_fee(date(2026, 3, 2), date(2026, 3, 9)))

    def test_three_late_days_cost_120_cents(self):
        self.assertEqual(120, late_fee(date(2026, 3, 2), date(2026, 3, 12)))`),
      text("The first test looks at the border: day seven is still free. Mistakes like to sit at borders."),
      heading("The second bone: something that can be asked"),
      code("shed/web.py", `
import json, os
from datetime import date
from http.server import BaseHTTPRequestHandler, HTTPServer
from shed.fees import late_fee


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/about":
            body = {"commit": os.environ.get("BUILD_COMMIT", "unknown")}
        else:                                       # /fee/2026-03-02/2026-03-12
            taken, returned = self.path.split("/")[2:4]
            body = {"cents": late_fee(date.fromisoformat(taken), date.fromisoformat(returned))}
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())


HTTPServer(("", 8000), Handler).serve_forever()`),
      text("The rule for the fee is not in the web part. This lets the test run without a server. And there is an address `/about` that nobody ordered: the program says from which commit it was built. You will be glad of this line in every later lesson."),
      code("Dockerfile", `
FROM python:3.13-alpine
WORKDIR /srv
COPY shed/ shed/
ARG COMMIT
ENV BUILD_COMMIT=$COMMIT PYTHONUNBUFFERED=1
USER nobody
CMD ["python", "-m", "shed.web"]`),
      text("The commit comes in from outside when the image is built. `USER nobody` means that the program does not run with the rights of the administrator."),
      heading("The third bone: one command for the whole way"),
      code("go.sh", `
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
commit=$(git rev-parse --short HEAD)

echo "1 test";    python3 -m unittest discover -s tests -t .
echo "2 build";   docker build -q -t "cd-shed:$commit" --build-arg COMMIT="$commit" .
echo "3 deploy";  docker rm -f cd-shed > /dev/null 2>&1 || true
                  docker run -d --name cd-shed -p 127.0.0.1:8100:8000 "cd-shed:$commit"
echo "4 ask";     curl -sf --retry 10 --retry-delay 1 --retry-all-errors localhost:8100/about
                  echo; curl -sf localhost:8100/fee/2026-03-02/2026-03-12; echo
echo "OK: $commit is running"`),
      text("Make it executable, put everything into Git and start it:"),
      code("The first walk", `
chmod +x go.sh
echo __pycache__/ > .gitignore
git init -b main && git add -A && git commit -m "Skeleton: late fee"
./go.sh`),
      code("The end of the output", `
4 ask
{"commit": "5044281"}
{"cents": 120}
OK: 5044281 is running`),
      text("On our machine, this takes less than two seconds. It is a complete delivery in small: a test, a package with a name, an installation, and a check from outside."),
      heading("Read the script like a contract"),
      list(
        "`set -euo pipefail`: stop at the first command that fails (`e`), stop at a variable that does not exist (`u`), and count a chain of commands as failed if any part fails (`pipefail`). Without this line, a script happily installs what has just failed its test.",
        "`cd \"$(dirname \"$0\")\"`: go to the folder of the script. All later paths are relative to it. So you can start it from anywhere, and two copies of the project on one machine do not disturb each other.",
        "`docker rm -f ... || true`: remove the old program if there is one. \"Nothing there\" is no error. The script therefore works on the first day and on the hundredth.",
        "`curl --retry`: a program needs a moment to start. Ask again for some seconds and then give up.",
      ),
      text("Now break the rule: write 6 free days and run it again. The script stops after step 1 with exit code 1. The old, good version keeps running. That is exactly what you want."),
      heading("The same script everywhere"),
      text("It must run without a development tool that knows secret settings. \"In my IDE it works\" is not a build. If the command works in a plain terminal, a server can run it, too. For GitHub, the whole configuration is then short:"),
      code(".github/workflows/go.yml", `
on: { push: { branches: [main] } }
jobs:
  go:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: ./go.sh`),
      text("The knowledge is in `go.sh` and not in the file of the platform. You can try each change on your laptop, and a move to another platform costs an hour and not a month."),
      text("The first run on a foreign machine usually fails, because something is missing there that you once installed and forgot. Do not repair it by hand and go on. Each missing thing is a finding: write it into the script or the Dockerfile. In our own project, the line `who=$USER` broke this way. On the laptop, `USER` was set. In the container it was not, and `set -u` stopped the script. `id -un` works in both."),
      heading("A test that lied"),
      text("While we wrote this lesson, something strange happened. We changed 7 to 6, the tests failed, we took the change back, and the tests still failed."),
      code("Within one second", `
$ sed -i 's/= 7/= 6/' shed/fees.py      # break it
$ python3 -m unittest discover -s tests -t . 2>&1 | tail -1
FAILED (failures=2)
$ git checkout -q shed                  # take it back
$ git status --short                    # no difference to Git
$ python3 -m unittest discover -s tests -t . 2>&1 | tail -1
FAILED (failures=2)`),
      text("Python keeps a translated copy of each file in `__pycache__`. It translates again only if the time of change, in whole seconds, or the size is different. Both versions had the same size and were written in the same second. So Python used the translation of the broken version."),
      text("Many build tools save work in this way, and most of the time it is a blessing. The famous old one is `make`, which compares times. Newer ones compare a checksum of the content, which cannot be fooled like this. The lesson: on your laptop, use the shortcut. The run that decides about a release starts from a fresh copy of the repository, without leftovers."),
      code("The honest run", `
git clone -q . /tmp/fresh && /tmp/fresh/go.sh`),
      heading("Grow it from here"),
      steps(
        "Today: the skeleton, on the first day of the project, with the simplest real rule.",
        "Then a second environment, installed by the same script.",
        "Then more tests, sorted by speed.",
        "Then tests from the user's view, and at last the real release.",
      ),
      text("Do not wait until each part is perfect. A step that only a person can do for now also belongs into the way: let the script stop, say what to do, and ask for Enter. Then you can at least measure how long it takes."),
    ],
    check: {
      question: "Why does the walking skeleton contain an installation although the program can do almost nothing?",
      options: ["The customer pays for each installation", "The way to the users is tried from the first day, while it is still small and easy to repair", "Docker needs at least one function", "Tests cannot run without an installation"],
      answer: 1,
      why: "Problems with packages, rights and environments then show up one at a time, and not all together at the end.",
    },
  },
  {
    slug: "settings-under-control",
    title: "Settings under control",
    summary: "Treat settings like code: know each one, check them before the program starts, keep passwords out, and find any past state again.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Give two people one minute each to stop a running system. The first may change one line of code. The second may change one setting. The first one has a compiler and tests against them. The second writes `dtabase` in place of `database`, and it is done. Settings are part of the program, but usually nobody tests them."),
      text("Our club's program has grown. The club has also gone back to 50 cents per late day, so from now on you will see this number. It now stores loans in a database, asks a separate cash desk to collect the fees, and knows its environment. So it needs settings."),
      heading("Four questions for any project"),
      steps(
        "Could you build each environment again today, exactly, with all versions and all settings?",
        "Can you see what was changed in an environment, by whom, when and why?",
        "Can you change one single thing and bring it to all environments?",
        "Can each person in the team do this without waiting for somebody?",
      ),
      text("Four times yes is the goal of configuration management. The word means: every part of the system is stored, has a version, and can be found again. The fourth question is there because it is easy to reach the first three with so many locks and forms that nobody can work."),
      heading("Everything has a version"),
      text("Code, tests, scripts, changes of the database, settings for each environment, and also the documents that others build on. A small story shows why. Two teams connected their programs through messages. When they met after half a year, nothing fitted. One team had worked with a description of the messages from spring, sent by mail. The other had the one from summer. If the description had been in the common repository, the difference would have been visible in May."),
      text("Two things do not belong in there: passwords, and the packages that your build creates. Passwords, because everybody with a copy could read them for ever. Packages, because they can be built again, are large, and have their own store, which we meet in lesson 6."),
      text("There is a present in it, too: whoever has all old versions may delete with courage. Is this script still needed? Delete it. If the answer was wrong, one command brings it back."),
      heading("When does a setting come in?"),
      text("A value can enter at four moments: when building, when packing, when installing, or when starting. The first two are a mistake for everything that differs between environments. You would get one package for the test and another for the real system, and the tested one would never be used. So: one package, and the values from outside at the start."),
      code("env/test.env", `
HOST_PORT=8101
TOOLSHED_ENV=test
TOOLSHED_PORT=8000
TOOLSHED_DB=host=cd-db dbname=toolshed_test user=postgres
TOOLSHED_CASHDESK=http://cd-cashdesk-stub:9000
TOOLSHED_CLOCK=test`),
      text("There is one such file for each environment. The names are the same in all of them, only the values differ. `docker run --env-file` hands them to the program."),
      heading("The list of options belongs to the code"),
      text("The values live beside the environments. The list of possible names lives in the program, because each version has its own list."),
      code("toolshed/settings.py", `
OPTIONS = {
    "TOOLSHED_ENV":      (str, "name of the environment, shown in /about"),
    "TOOLSHED_PORT":     (int, "port to listen on"),
    "TOOLSHED_DB":       (str, "database address without a password"),
    "TOOLSHED_CASHDESK": (str, "address of the payment service"),
    "TOOLSHED_CLOCK":    (str, "system, or test for a clock that tests can move"),
}


class BadSettings(Exception):
    pass


def load(env: dict) -> dict:
    found, wrong = {}, []
    for name, (kind, meaning) in OPTIONS.items():
        if name not in env:
            wrong.append(f"{name} is missing ({meaning})")
            continue
        try:
            found[name] = kind(env[name])
        except ValueError:
            wrong.append(f"{name}={env[name]!r} is not a valid {kind.__name__}")
    for name in env:
        if name.startswith("TOOLSHED_") and name not in OPTIONS:
            wrong.append(f"{name} is unknown (old or misspelt?)")
    if wrong:
        raise BadSettings("; ".join(wrong))
    return found`),
      text("Two details are worth copying. The function collects all mistakes and reports them together, so that you do not find them one by one. And it also refuses names that it does not know. That sounds strict, but look at this file with two typing errors:"),
      code("One start, three findings", `
settings: TOOLSHED_PORT='80a' is not a valid int; TOOLSHED_CASHDESK is missing (address
of the payment service); TOOLSHED_CASHDSEK is unknown (old or misspelt?)`),
      text("Without the last check, a wrong name for an optional setting would do nothing at all. The program would use its default value, and you would search for hours."),
      text("From the same list, `python -m toolshed.settings` prints a table of all options with their meaning. Because it comes out of the program, it is never out of date."),
      heading("Right form, wrong value"),
      text("`TOOLSHED_DB=host=cd-bd` has a perfect form. Only there is no such machine. So before a new version replaces the old one, a second check looks at the world:"),
      code("toolshed/check.py, the middle part", `
def database(settings):
    with psycopg.connect(settings["TOOLSHED_DB"], connect_timeout=3) as db:
        db.execute("select 1")


def cashdesk(settings):
    if not Cashdesk(settings["TOOLSHED_CASHDESK"]).alive():
        raise OSError("no answer")


def clock(settings):
    if settings["TOOLSHED_ENV"] == "prod" and settings["TOOLSHED_CLOCK"] != "system":
        raise ValueError("a movable clock is forbidden in prod")`),
      code("With a mistake in the address of the database", `
clock      ok
database   FAILED  failed to resolve host 'cd-bd': [Errno -2] Name does not resolve
cashdesk   ok`),
      text("The exit code is the number of failures, so a script can stop there. The check runs inside the new package, in the new place, with the new settings. It therefore finds what no test on a laptop can find: a closed firewall, a missing password, a name with a typing error."),
      text("The check `clock` guards against a danger of our own. The program has a clock that tests can move forward. Useful in the test environment, terrible in the real one. A test switch that could do harm needs a lock like this."),
      note("Do not only test that a neighbour answers. Test that it is the right one. A service that shows the name of its environment, like our `/about`, stops a test system from quietly using the real database."),
      heading("Going back needs the old list"),
      text("Think of a setting as a value with three coordinates: which program, which version, which environment. Version 12 needs `TOOLSHED_CASHDESK`. Version 13 has renamed it. You install 13, it is bad, you go back to 12. Are its old settings still there?"),
      list(
        "Add the new name first, for all environments. Remove the old one only when no version needs it any more.",
        "Then the strict check for unknown names must allow both for a while. Say so in the list, with a date.",
        "Store the values in version control. \"Go back\" then means the program and its settings, not only the program.",
      ),
      heading("Passwords"),
      text("They come from a secret store or from the protected settings of the pipeline, and enter when the program starts. Our scripts pass on the variable `PGPASSWORD` without ever writing it down. If you forget it, the check says `fe_sendauth: no password supplied`. That is a good message: it names the cause and does not show a secret."),
      text("If a password has been in the repository even once, changing the file does not help, because the history keeps it. Change the password."),
      heading("The dream of the program that can do everything"),
      text("\"Make it configurable, so that we never have to program again.\" Teams have spent years on this sentence. Each new option doubles the number of possible combinations: with 10 switches, there are 1,024. Nobody tests them. And when the rules in the settings become clever enough, you have invented a new programming language, without tests, without a debugger, and with only one expert."),
      list(
        "Build the simple case directly. Add an option when a second real case exists.",
        "Give names that explain themselves: `TOOLSHED_FREE_DAYS`, not `TS_FD`.",
        "Say each fact in one place only. If the address of the database appears in five files, one of them is wrong after the next move.",
        "Use one mechanism for all programs in the house. Otherwise the search for a value begins with the search for the place.",
      ),
    ],
    check: {
      question: "A colleague wants a separate image for the test environment, with the address of the test database inside. What is the main objection?",
      options: ["The image becomes too large", "Docker allows only one image for each program", "The image that was tested is then not the one that goes to the users", "Addresses must not be written in images for reasons of speed"],
      answer: 2,
      why: "Each environment would get its own build. A difference between the builds would first be seen in the live system.",
    },
  },
  {
    slug: "integrate-every-day",
    title: "Put your work together every day",
    summary: "Find out why two green changes can be red together, test merges before they happen, and guard rules that no unit test sees.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Two people work on the tool club. Mina gives the function for the fee a clearer name. Omar writes a reminder text and uses the old name. Both run all tests, and both are green. Then both changes come together."),
      code("What we saw", `
$ ./try-merge rename-fee
GREEN     rename-fee
$ ./try-merge reminder
GREEN     reminder
$ ./try-merge rename-fee reminder
GREEN     rename-fee
RED       reminder   ImportError: Failed to import test module: tests.commit.test_reminder`),
      text("Git reported no conflict, because the two changes touch different lines. Git compares lines. It does not know what the lines mean. Only a test of the joined version finds such a break."),
      text("This is the reason for continuous integration: everyone puts their work into the shared main branch at least once a day, and each new state of main is built and tested. The word means the habit, not the server. A team with a build server and three-week branches does not integrate continuously."),
      heading("Test the merge before it happens"),
      text("Here is the script from above. It asks Git what a merge would give, without touching your files, and runs the tests on that."),
      code("try-merge", `
#!/usr/bin/env bash
# try-merge <branch>...   put branches on top of main, one after the other, and test each result
set -euo pipefail
base=$(git rev-parse main)
for branch in "$@"; do
  if ! tree=$(git merge-tree --write-tree --name-only "$base" "$branch"); then
    echo "CONFLICT  $branch"; continue
  fi
  try=$(git commit-tree "$tree" -p "$base" -p "$branch" -m "try $branch")
  room=$(mktemp -d); git archive "$try" | tar -x -C "$room"
  if (cd "$room" && python3 -m unittest discover -s tests/commit -t . > out.txt 2>&1); then
    echo "GREEN     $branch"; base=$try
  else
    echo "RED       $branch   $(grep -m1 Error "$room/out.txt")"
  fi
  rm -rf "$room"
done`),
      list(
        "`git merge-tree --write-tree` computes the merged files and stores them as a tree, which is Git's word for one state of all folders. It needs Git 2.38 or newer.",
        "`git commit-tree` turns this tree into a commit that no branch points to. Git removes it some day by itself.",
        "A green result becomes the new `base`. So the next branch is tested together with all earlier ones.",
      ),
      text("A merge queue does the same as a service. You no longer press \"merge\", you put your change in a line. The queue builds a temporary branch from main, the changes before yours, and yours. It merges only if this branch is green. On GitHub, public repositories of an organisation have it, and private ones need the Enterprise Cloud plan. If GitHub Actions runs your required checks, their workflow must also listen to the event `merge_group`. Without it, the check never reports, and the merge fails."),
      text("A queue protects main from the red state. It does not replace the habit. A branch that lives for three weeks also waits three weeks for the news that it does not fit."),
      heading("A small ritual for each push"),
      steps(
        "Is main red right now? Then do not push new work. Help, or wait.",
        "Fetch the newest main and put your change on top of it.",
        "Run the quick checks on your laptop.",
        "Push, and stay reachable until the first stage has answered. This is one reason why it must be fast.",
        "Red? Repair it within ten minutes, or take the change back with `git revert`. Search for the cause later, in peace.",
        "Green? Now start the next task, or go to lunch.",
      ),
      text("Step 3 looks like double work, since the server runs the same checks. But the two runs find different things. Your run finds the change that a colleague pushed this morning. The server's run finds the new file that you forgot to add to Git, because the server has only what is in Git. If your run was green and the server is red, look at these two causes first."),
      text("Two more habits belong here. Do not push in the last hour before you go home. Keep the change for tomorrow morning, when you can still react. This matters even more if colleagues in another time zone start as you leave: your red build is their lost day. And whoever breaks something repairs everything that broke, also in parts written by others. That only works if everybody may change all the code."),
      heading("Red is normal, red for long is not"),
      text("A red main is no shame. It is the system doing its work. The danger is a main that has been red since Tuesday. New errors hide behind the old one, and people learn to look away."),
      text("The most tempting way out is to switch the failing test off. First ask which of three things happened:"),
      list(
        "The program is broken: repair the program.",
        "The rule has changed: change the test.",
        "The function is gone: delete the test.",
      ),
      text("\"Skip it for now\" is a fourth way, with a price. Skipped tests are easy to forget, so count them where all can see the number."),
      heading("Guards: rules that no unit test sees"),
      text("Some rules are about the code itself. In our project, the calculation of fees must not talk to the database, and the number of skipped tests must not grow. This script stands at the start of the quick checks:"),
      code("stages/guards, the heart of it", `
INSIDE = {"fees", "desk", "clock"}                 # the rules of the club
OUTSIDE = {"web", "store", "cashdesk", "psycopg", "http", "urllib"}
wrong = []

for name in sorted(INSIDE):
    for node in ast.walk(ast.parse(pathlib.Path(f"toolshed/{name}.py").read_text())):
        names = [a.name for a in node.names] if isinstance(node, ast.Import) else \\
                [node.module or ""] if isinstance(node, ast.ImportFrom) else []
        for used in names:
            if OUTSIDE & set(used.split(".")):
                wrong.append(f"{name}.py line {node.lineno}: rules must not use {used}")

files = [p for folder in ("toolshed", "tests") for p in pathlib.Path(folder).rglob("*.py")]
text = "\\n".join(p.read_text() for p in files)
now = {"skipped tests": len(re.findall(r"^\\s*@(?:unittest\\.)?skip", text, re.M)),
       "TODO notes": len(re.findall(r"#\\s*TODO", text))}
mark = pathlib.Path("ratchet.json")
best = json.loads(mark.read_text()) if mark.exists() else now
wrong += [f"{k}: {now[k]}, but it was {best[k]}" for k in now if now[k] > best[k]]`),
      text("The first half reads the import lines of the program. The second half is a ratchet. That is a wheel that turns only one way. The best numbers so far lie in `ratchet.json`, and the script writes better ones into it. More than the best number is an error."),
      code("With a forbidden import and a new note", `
fees.py line 1: rules must not use psycopg
TODO notes: 1, but it was 0`),
      text("A ratchet is made for old projects. If a checker reports 900 warnings, nobody will repair them this week. But \"never 901\" works from today on."),
      text("Be careful with one guard: a limit for the time of a single test. It wakes a team up when the checks have become slow. On a busy build machine, however, it fails without a real reason. Use it for some weeks, get fast, and take it out again."),
      heading("Teams in many places, and forks"),
      text("The best setup is boring: one repository, one build system, the same rights and enough knowledge at every place. A disk that is full in one country must not stop another country until morning."),
      text("Forks, which are full copies of a repository under another owner, are fine for open projects with a small group that accepts changes. Nobody can say, though, which of forty forks fit together. If you must work so, let each fork's build merge the original main first and test the result. It is an early warning, but it is not integration."),
    ],
    check: {
      question: "Two branches are green alone, Git merges them without a conflict, and main is red. What is the best explanation?",
      options: ["Git has merged the lines in a wrong way", "The build server has an old version of Git", "The changes contradict each other in meaning, and Git compares only lines", "One of the two people did not run the tests"],
      answer: 2,
      why: "A renamed function and a new use of the old name lie in different places. Only a run on the joined version sees it.",
    },
  },
  {
    slug: "what-is-worth-a-test",
    title: "What is worth a test",
    summary: "Choose tests by risk, find the holes in a green test suite by breaking the program on purpose, and start in an old project.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Our tool club had six quick tests, and all were green. Were they good? We asked in a rude way: we broke the program in five places, one after the other, and looked if a test noticed."),
      code("The answer", `
noticed  fees.py : - FREE_DAYS -> - FREE_DAYS - 1
MISSED   fees.py : max(0, late) -> late
noticed  fees.py : = 50 -> = 60
noticed  desk.py : if fee else -> if not fee else
MISSED   desk.py : timedelta(days=FREE_DAYS) -> timedelta(days=0)`),
      text("Two breaks went through. With the first one, a member who brings a drill back after two days gets a fee below zero: the club would pay for it. With the second, the slip says \"bring it back today\". Both lines were executed by the tests, so a report on covered lines would call them covered. Being executed is not the same as being checked."),
      heading("Break it on purpose"),
      text("This is the whole tool:"),
      code("break-it.py", `
import pathlib, shutil, subprocess, sys
CHANGES = [("fees.py", "- FREE_DAYS", "- FREE_DAYS - 1"), ("fees.py", "max(0, late)", "late"),
           ("fees.py", "= 50", "= 60"), ("desk.py", "if fee else", "if not fee else"),
           ("desk.py", "timedelta(days=FREE_DAYS)", "timedelta(days=0)")]
for name, good, bad in CHANGES:
    room = pathlib.Path("/tmp/cd-broken"); shutil.rmtree(room, ignore_errors=True)
    shutil.copytree(sys.argv[1], room, ignore=shutil.ignore_patterns(".git", "__pycache__"))
    file = room / "toolshed" / name
    assert good in file.read_text(), good
    file.write_text(file.read_text().replace(good, bad, 1))
    tests = [sys.executable, "-m", "unittest", "discover", "-s", "tests/commit", "-t", "."]
    run = subprocess.run(tests, cwd=room, capture_output=True)
    print("noticed " if run.returncode else "MISSED  ", name, ":", good, "->", bad)`),
      text("It works on a copy, never on your own files. The method is called mutation testing, and there are finished tools for most languages that invent the changes themselves. For a start, five changes that you fear are enough. We then wrote two tests, and all five breaks were noticed."),
      code("The two missing tests", `
def test_early_return_is_free_and_earns_nothing(self):
    self.assertEqual(0, late_fee(date(2026, 3, 2), date(2026, 3, 4)))

def test_the_slip_shows_the_last_free_day(self):
    loan = self.desk().lend("Mina", "drill")
    self.assertEqual(date(2026, 3, 9), loan["due_on"])`),
      heading("Four questions, four kinds of tests"),
      text("A test suite is a plan against risks. Two questions sort the risks. Who can understand the result: the club or the programmers? And does the test help to build the thing, or does it judge the finished thing?"),
      list(
        "For the club, while building: \"Does lending and returning do what we agreed?\" These are acceptance tests. They are automatic and run against the installed program.",
        "For the programmers, while building: \"Does this piece do what I meant?\" Unit tests look at one rule without database and network. Component tests take several pieces together. Deployment tests ask after each installation if the program is there, has the right settings and reaches its neighbours.",
        "For the club, to judge: \"Is this what we need?\" People do this: a short demonstration, a member who tries it while you watch in silence, a tester who follows their curiosity.",
        "For the programmers, to judge: \"Is it fast enough, safe enough, does it survive a failure?\" These need tools and a bit of preparation. Start with one simple check of each kind in the first weeks. Learning about slowness one week before the release is the expensive way.",
      ),
      text("No kind replaces another. Unit tests are fast, but they do not see that two correct pieces do not fit. A person sees that a page is confusing, but gets tired of checking 40 fees every week."),
      heading("Which cases first?"),
      text("For each wish of the users there is one main way: Mina takes a drill and brings it back in time. This is the happy path. Test it first, always. Then there are other ways that are also right, for example a late return with a fee. And there are ways into trouble: the drill is already lent, or the cash desk does not answer."),
      list(
        "If the program is fairly stable, test the other right ways next. Real people use them every day.",
        "If it breaks often, test the ways into trouble next. Each one that you find stops a crash.",
      ),
      text("Do not test 30 values that behave alike. Late by 2, 3 or 4 days is one group, and one test is enough for it. Test at the borders between groups: day 7 and day 8."),
      text("And when is a test by hand worth a program? When you have done it by hand for the second or third time and the function no longer changes every week."),
      heading("Judge the whole suite"),
      text("Take this question to your team: \"Suppose we replace the whole storage part, and all tests are green afterwards. Would we release?\" If the answer is a nervous laugh, you know what is missing, most often tests from the user's view against the real installation."),
      text("A number like \"80 percent of the lines covered\" is a warning lamp and not a goal. A low number proves that something is missing. A high number proves nothing, as we saw above. Also count each kind by itself: 60 percent by unit tests and 20 percent by acceptance tests do not add up to 80."),
      heading("Start in a project without tests"),
      list(
        "Get the build and the installation into one command first. Tests that nobody can run are worth nothing.",
        "Ask the users which five actions must never fail. Write one broad test for each, from outside. Let it fill in many fields and press many buttons. It will not notice every small error, but it will notice when the ground breaks away.",
        "From then on, test what you change. Do not write tests for old, quiet parts that nobody touches.",
        "Be careful with shared foundations, such as the login or the access to the database. Most old functions that suddenly break do so because somebody changed a shared part. Before such a change, more tests are worth their price.",
        "In code where everything hangs together, let a test also check at its end that things that should stay the same did stay the same.",
      ),
      text("If a test needs repair every week although nothing is broken, listen to it. Either the function is still changing, then talk to the club. Or the test holds on to details, such as the text of a button. Lesson 9 shows the cure."),
      heading("Errors that are found anyway"),
      text("Repair them at once if you can: today's error costs an hour, and the same error in six months costs a day. If a list of open errors already exists, make it visible and sort it like all other wishes: how often does it happen, how bad is it, is there a way around it? A rare misprint on a page for two administrators may wait behind a new function. That is an honest decision of the club, not a failure of the programmers."),
      text("What you must avoid is the hidden list with 400 entries. Half of them no longer exist, ten are urgent, and nobody knows which ten."),
    ],
    check: {
      question: "A report says that the tests execute 95 percent of all lines. What do you know for sure?",
      options: ["95 percent of the errors would be found", "The program can be released", "About 5 percent of the lines are not tested at all", "The unit tests are well written"],
      answer: 2,
      why: "The report counts which lines ran. If a result was also compared with the right value, it does not say.",
    },
  },
  {
    slug: "one-package-one-identity",
    title: "One package, one identity",
    summary: "Give each package a name that cannot move, carry the same package through all environments, and write down what it has passed.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("\"We tested version 1.0.4, and we installed version 1.0.4.\" This sentence sounds safe. It can still be wrong, because a version number is only a sticker. We put the sticker `good` first on one package and then on another:"),
      code("The sticker moves", `
$ docker tag  $R:1.0.4 $R:good && docker push -q $R:good
$ docker buildx imagetools inspect $R:good | grep Digest
Digest:    sha256:aba54df172d88894ef42f6463c9764f672ba25e1df3da204bfa19dfe5215043b
$ docker tag  $R:1.0.6 $R:good && docker push -q $R:good
$ docker buildx imagetools inspect $R:good | grep Digest
Digest:    sha256:90d2419f766aee2b8a631fcc2d2a9619a7704ef819ec179fcd6a2b0357ed82a1`),
      text("The word `good` now means something else, and nobody was asked. The long number below did not move. It is a digest: a checksum computed from the content of the package. Another content always gives another digest. So the digest is the identity, like a fingerprint. The version is only a nice name for people."),
      text("Packages live in a store. For container images it is called a registry. On our machine, a small one runs on port 5055:"),
      code("Your own store for packages", `
docker run -d --name cd-registry -p 127.0.0.1:5055:5000 registry:3`),
      text("Git is the wrong place for packages. Git keeps everything for ever, but a package that has failed its tests may be thrown away after some weeks. And if the pipeline commits a package, this commit has a new number of its own. Then you have two numbers for one thing."),
      heading("Why not simply build again?"),
      text("\"The source is the same, so the package is the same.\" Let us check. We built the same commit twice, without the cache:"),
      code("Two builds of one commit", `
$ for i in 1 2; do docker build -q --no-cache -t cd-try:$i . ; done
sha256:dc59d7e3adf19839c56b5760515039a7cd3cdecd7f96d56aa40bd460f59ffdc0
sha256:008775debf8c2a0d9bad61d0bef9809b47eb3cc9a857dc0a6498e6ba1b8f09d6`),
      text("Two different packages. Here the difference is harmless, it is mostly the time inside the files. But the digest does not tell you if a difference is harmless. On another day, the second build takes a newer base image, a newer library or another compiler. Then you test one program and install another one."),
      text("So there is one rule that carries the whole pipeline: build once, and take this one package everywhere. If your release job starts with a build, your tests have tested something else."),
      text("This rule forces a second one: the package must not know its environment. No address of the test database, no production password, no \"test build\". What differs comes from outside at the start, as in lesson 3."),
      heading("Can two builds be equal?"),
      text("Yes, with some work. We looked for the differences and needed four changes: give Docker a fixed time, let it write this time into all files, leave out the attached build record, and keep Python from storing translated files, since they contain a time, too."),
      code("A build that can be repeated", `
export SOURCE_DATE_EPOCH=$(git log -1 --format=%ct)      # the time of the commit
docker buildx build --no-cache --provenance=false --build-arg SOURCE_DATE_EPOCH \\
  --output type=oci,dest=image.tar,rewrite-timestamp=true .
# in the Dockerfile: pip install --no-compile ...`),
      text("After that, two builds gave the same digest: `sha256:90902832f405...` and the same again. Such a build is called reproducible. It lets a second machine prove that the package really comes from this source. It does not replace the rule \"build once\". It is an additional proof."),
      text("Note also what we fixed earlier. All libraries lie in the project with their checksums, and pip runs with `--require-hashes`. The remaining open door is the line `FROM python:3.13-alpine`, because this sticker moves, too. Write `python:3.13-alpine@sha256:...` if you want to close it, and let a tool propose newer ones."),
      heading("The ledger: what has this package passed?"),
      text("The digest is written into the file `candidate` by the first stage. A candidate is a package that may become a release. All later stages read this file. And each stage adds one line to a ledger, which is an old word for a book of accounts:"),
      code("stages/lib.sh, the book-keeping", `
digest() { cat candidate; }
note() {                                   # note <stage> <environment> <pass|fail>
  printf '{"time":"%s","who":"%s","digest":"%s","commit":"%s","stage":"%s","env":"%s",' \\
    "$(date -u +%FT%TZ)" "\${ACTOR:-$(id -un)}" "$(digest)" \\
    "$(git rev-parse --short HEAD)" "$1" "$2" >> "$LEDGER"
  printf '"result":"%s","seconds":%s}\\n' "$3" "$(( $(date +%s) - STARTED ))" >> "$LEDGER"
}
passed() { grep "\\"digest\\":\\"$1\\"" "$LEDGER" | grep "\\"stage\\":\\"$2\\"" \\
  | tail -1 | grep -q '"result":"pass"'; }`),
      text("The program for the installation asks this book before it touches production:"),
      code("stages/deploy, the gate", `
if [ "$env" = prod ] && ! passed "$(digest)" accept; then
  echo "refused: $(digest) has not passed the acceptance stage"; exit 3
fi`),
      code("We tried it too early", `
$ stages/deploy prod
refused: sha256:90d2419f766a... has not passed the acceptance stage`),
      text("Nobody has to remember the rule, and nobody can forget it in a hurry. A small script of 15 lines turns the ledger into a board for the whole team:"),
      code("stages/board", `
candidate     source   commit          deploy test
07ba113ee4d9  e5a46f0  pass            pass
aba54df172d8  1debc29  pass            .
90d2419f766a  0c04f7b  pass            pass`),
      text("Now a tester can choose: \"I take 90d2, it contains the repair that I wait for.\" No one has to be asked, and no package \"of last night\" is installed only because it was the last one."),
      text("A file is enough for one machine. In a real team, the ledger is the history of your pipeline tool, or labels in the registry. The questions stay the same: which source, which package, which stage, which environment, when, who, and with which result."),
      heading("A signature against exchange"),
      text("A checksum proves that nothing has changed. It does not prove who made the package. For this, the build system can sign a statement: \"I built the package with this digest from this commit, with this workflow.\" The statement is called provenance, which means origin. The program that installs checks the signature first."),
      text("On GitHub, the action `actions/attest` creates such a statement, and `gh attestation verify` checks it. For private repositories, this needs the Enterprise Cloud plan."),
      code("Origin on GitHub, the parts that matter", `
permissions: { contents: read, packages: write, id-token: write, attestations: write }
# ... after the build and the push, with the digest that the push has returned:
- uses: actions/attest@v4
  with:
    subject-name: ghcr.io/our-club/toolshed
    subject-digest: \${{ steps.push.outputs.digest }}
    push-to-registry: true
# ... before the installation:
- run: gh attestation verify "oci://ghcr.io/our-club/toolshed@$DIGEST" -R our-club/toolshed`),
      note("We did not run this block, since our example lives on one machine. Older texts name MD5 or SHA-1 as checksums for packages. Both can be fooled on purpose today. Use SHA-256, as the registry does."),
      heading("When many changes arrive at once"),
      text("The quick stage runs for each push. The slow stages cannot always follow. Do not let them work through a long line of old candidates. When a slow stage becomes free, it should take the newest candidate that has passed the quick stage and skip those between. If it fails, the change is somewhere between the last good and this one, and you can run a skipped one later to find out."),
      text("On GitHub Actions, a `concurrency` group works like this without further settings: at most one run is waiting, and a newer one takes its place. This is right for tests. For changes that must all happen, one after the other, you have to switch on the queue."),
    ],
    check: {
      question: "Version 1.0.9 has passed all tests. The job for production checks out the tag `v1.0.9` and builds the image again. What is wrong?",
      options: ["Nothing, because a tag in Git never moves", "Building is not allowed on Fridays", "The new image is another package that no test has ever seen", "The image will be larger than the first one"],
      answer: 2,
      why: "The same source does not guarantee the same package. The job should install the tested image by its digest.",
    },
  },
  {
    slug: "one-script-for-every-place",
    title: "One script for every place",
    summary: "Write an installation script that works in each environment, on an empty machine and after a failure, and that can also go back.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("In many teams the laptop, the test server and production are installed in three ways. On the laptop a tool does it, on the test server a colleague, and in production there is a document with 40 steps. The most dangerous way is then the one that is practised least."),
      text("We turn this round. One script installs everywhere. By the day of the release, it has run a hundred times."),
      code("stages/deploy", `
#!/usr/bin/env bash
# stages/deploy <environment> [digest]    the same steps for every environment
source "$(dirname "$0")/lib.sh"
env=$1; [ $# -gt 1 ] && echo "$2" > candidate
file=env/$env.env
[ -f "$file" ] || { echo "unknown environment: $env"; exit 2; }
if [ "$env" = prod ] && ! passed "$(digest)" accept; then
  echo "refused: $(digest) has not passed the acceptance stage"; exit 3
fi
trap 'note deploy "$env" fail' ERR
port=$(sed -n 's/^HOST_PORT=//p' "$file")
image="$REGISTRY/toolshed@$(digest)"
run() { docker run --network cd-net --env-file "$file" -e PGPASSWORD "$@"; }

echo "== 1 are the settings right and the neighbours there?"
run --rm "$image" python -m toolshed.check
echo "== 2 bring the database to the version of this image"
run --rm "$image" python -m toolshed.migrate
echo "== 3 replace the program"
docker rm -f "cd-$env" > /dev/null 2>&1 || true
run -d --name "cd-$env" -p "127.0.0.1:$port:8000" "$image" > /dev/null
echo "== 4 ask it who it is"
about=$(curl -sf --retry 20 --retry-delay 1 --retry-all-errors "localhost:$port/about")
echo "$about"
want=$(run --rm "$image" printenv BUILD_COMMIT)
[[ $about == *"\\"commit\\": \\"$want\\""* && $about == *"\\"environment\\": \\"$env\\""* ]]
note deploy "$env" pass`),
      text("The environments differ only in the file `env/test.env`, `env/staging.env` or `env/prod.env`. There is no `if production then` around the steps. If an installation fails in one place only, you have just three suspects: the settings file, a neighbour, or the machine below. The script is not one of them, since it worked elsewhere."),
      heading("The order protects you"),
      text("Step 1 runs the check from lesson 3 with the new package and the settings of the target. Nothing has been changed so far. We stopped the stand-in for the cash desk and tried an installation:"),
      code("A neighbour is missing", `
$ stages/deploy test
== 1 are the settings right and the neighbours there?
clock      ok
database   ok
cashdesk   FAILED  no answer
$ echo $?
1
$ curl -s localhost:8101/about
{"version": "1.0.8", "commit": "4a1bcdc", "environment": "test", "database": 1}`),
      text("The old version still runs. The message names the guilty neighbour, so nobody searches for an hour in the new program."),
      text("Think of an installation as layers: machine, operating system, its settings, database and other services, your program, its settings. Check each layer before you put the next one on it. The checks may be small. Read one row, open one connection, ask one address. They should find the common errors in seconds."),
      text("Step 4 does not ask \"are you alive?\" but \"who are you?\". It is a common and embarrassing error that the installation is green and the old version is still running."),
      heading("Run it twice"),
      text("A script is idempotent if a second run changes nothing more. You need this in the moment when a run stopped halfway. Then you want to repair the cause and simply start again, without thinking about what is already done."),
      code("Twice, and then from nothing", `
$ stages/deploy test | tail -1
{"version": "1.0.8", "commit": "4a1bcdc", "environment": "test", "database": 1}
$ stages/deploy test | tail -1
{"version": "1.0.8", "commit": "4a1bcdc", "environment": "test", "database": 1}

$ docker exec cd-db dropdb   -U postgres --force toolshed_test
$ docker exec cd-db createdb -U postgres toolshed_test
$ stages/deploy test | grep 001
0 -> 1  001_loans.up.sql`),
      text("The last command shows a second strength: the same script brings an old environment forward and fills an empty one. Never write one script for \"first installation\" and one for \"update\". The first would be used once a year and would be broken each time."),
      text("There are three ways to idempotence. Pick the first one that you can have:"),
      steps(
        "Start from a known state: throw the old container or machine away and create a new one. We do this in step 3.",
        "Use tools that describe a goal and not steps. \"There shall be version 1.0.8 with three copies.\" Kubernetes, Terraform and Ansible modules work this way.",
        "Look first, then act: \"if the database does not exist, create it\". If you find something unexpected, stop.",
      ),
      heading("Install everything, not only what changed"),
      text("\"Only two files are different, so let us copy these two.\" It sounds careful, and it is the opposite. Now the result depends on what was there before, and nobody has tested this mixture. The complete package always gives the same result."),
      text("There are two honest exceptions. In a group of equal machines you may change one machine after the other. And if a system has several independently released parts, you may install only one of them, if this combination has been tested. Lesson 19 comes back to it."),
      heading("Going back is an installation, too"),
      text("The second argument of the script is a digest. So the way back is not a special procedure:"),
      code("Back to the version before", `
$ stages/deploy test sha256:90d2419f766aee2b8a631fcc2d2a9619a7704ef819ec179fcd6a2b0357ed82a1
{"version": "1.0.6", "commit": "0c04f7b", "environment": "test", "database": 1}`),
      text("A special script for emergencies runs only in emergencies, at night, for the first time. Do not have one. What makes going back really hard is the database, and lessons 16 and 17 are about that."),
      heading("More than one machine"),
      text("Our script starts containers on its own machine. With twenty machines there are three choices."),
      list(
        "The script logs in on each machine and runs commands. It is easy to understand. But if machine 14 is switched off at that moment, it stays on the old version, and nobody notices.",
        "A small program, called an agent, waits on each machine, and your pipeline tool sends it the work. You get logs and restarts for free. The machine that was off is still a problem.",
        "You publish the wish \"version 1.0.8 everywhere\", and each machine or a control program compares the wish with reality again and again. A machine that comes back later, or a new one, gets the right version by itself. Kubernetes works like this. It is the best choice as soon as you have it anyway.",
      ),
      text("Whatever you choose, decide it together with the people who run production, and early. Scripts that only programmers understand will not be used at three in the morning. And nobody logs in to a server and changes something by hand. After such a change, the script and the machine tell different stories."),
      heading("Small rules that save days"),
      list(
        "Use paths relative to the project. With `/home/omar/toolshed` in a script, only Omar can run it. With relative paths, even two copies side by side work, and you can compare an old version with a new one.",
        "Let the script check that it is in the right place. Our program shows its environment in `/about`, and the script compares it. A test installation can then never land on production without a cry.",
        "Check rare jobs on the day of the installation. If a job closes the books only on 31 December, let it test its settings today. Otherwise you will meet its error in the night of New Year.",
        "Write a script when you do a thing for the second time. The third time must not be by hand.",
        "Do not write files that the build creates into the folder of the source. Put them into one folder, `build` or `evidence`, that you can delete without fear.",
        "Treat these scripts like the program: in Git, with reviews, in small parts, and kept in order. They live as long as the program.",
      ),
    ],
    check: {
      question: "The installation stopped at step 3 because the disk was full. You have made space. What is the right next step?",
      options: ["Do steps 3 and 4 by hand, since 1 and 2 are done", "Start the same script again from the beginning", "Delete the database, so that everything is clean", "Write a script `deploy-continue` for this case"],
      answer: 1,
      why: "The script is idempotent. Steps 1 and 2 notice that all is well and change nothing, so the full run is safe and simple.",
    },
  },
  {
    slug: "the-first-five-minutes",
    title: "The first five minutes",
    summary: "Build a quick first stage that shows all errors at once, proves that the program starts, and stays fast for years.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("After each push, you wait for one answer: may I go on? This first part of the pipeline is called the commit stage. If it takes two minutes, people push small steps and care about the result. If it takes 25 minutes, they collect changes, start something else and forget to look. Aim for less than five minutes. Ten is the limit."),
      text("The stage has one input, a commit, and two possible results: a list of errors, or a candidate that all later stages use."),
      code("stages/commit", `
#!/usr/bin/env bash
# quick checks, then build the one image that all later stages use
source "$(dirname "$0")/lib.sh"
mkdir -p evidence; rm -f candidate         # a failed run must not leave the old one behind
broken=()
check() {                                  # check <name> <command...>   goes on after a failure
  local name=$1 from=$(date +%s%N); shift
  if "$@" > "evidence/$name.txt" 2>&1; then answer=ok; else answer=FAILED; broken+=("$name"); fi
  printf '%-10s %-7s %5s ms\\n' "$name" "$answer" $(( ($(date +%s%N) - from) / 1000000 ))
}
python3 -m compileall -q -f --invalidation-mode checked-hash toolshed tests   # unreadable? stop
check guards python3 stages/guards
check tests  python3 -m unittest discover -s tests/commit -t .
if [ \${#broken[@]} -gt 0 ]; then
  for name in "\${broken[@]}"; do echo "--- $name"; tail -8 "evidence/$name.txt"; done
  exit 1
fi
version="1.0.$(git rev-list --count HEAD)"
commit=$(git rev-parse --short HEAD)
image="$REGISTRY/toolshed:$version"
check build  docker build -t "$image" --build-arg VERSION="$version" --build-arg COMMIT="$commit" .
check starts docker run --rm "$image" python -c "import toolshed.web"
[ \${#broken[@]} -eq 0 ] || { echo "see evidence/\${broken[0]}.txt"; exit 1; }
docker push -q "$image" > /dev/null
docker inspect -f '{{index .RepoDigests 0}}' "$image" | cut -d@ -f2 > candidate
note commit - pass
echo "candidate $version  $(digest)"`),
      code("A good run", `
guards     ok         29 ms
tests      ok         46 ms
build      ok        419 ms
starts     ok        741 ms
candidate 1.0.9  sha256:345437154ec9...`),
      text("Two details in the first lines cost us an hour later. Once, this stage failed and we did not look closely. The file `candidate` still held the old package, so the next stages tested the old one and were green. Now the file is deleted at the start. And the long option of `compileall` lets Python compare the content of a file and not its time. You know this trap from lesson 2."),
      heading("Show all errors at once"),
      text("Stop at once only if the rest cannot run, for example when the code cannot be read at all. Otherwise go on and report everything at the end. We made two mistakes at the same time:"),
      code("One run, two answers", `
guards     FAILED     39 ms
tests      FAILED     50 ms
--- guards
fees.py line 1: rules must not use psycopg
--- tests
    import psycopg
ModuleNotFoundError: No module named 'psycopg'`),
      text("A stage that stops at the first error shows you the second one only after the next push. With five errors, you lose half a day in small pieces."),
      text("The end of the output is what people read. So the names and the reasons stand there, and the full text lies in `evidence/`. An error message that sends you through 4,000 lines of log costs more time than the test itself."),
      heading("All green, and it does not start"),
      text("The check called `starts` looks silly. It only loads the program inside the finished image. Then we removed the line that installs the libraries from the Dockerfile:"),
      code("What the unit tests cannot see", `
guards     ok         28 ms
tests      ok         54 ms
build      ok        442 ms
starts     FAILED    746 ms
see evidence/starts.txt`),
      text("Unit tests test the source. They do not test the package. In a large team where everybody runs the tests and nobody starts the program, such an error can hide for weeks. So put one or two very simple checks of the whole program into the first stage, although they are slower than all unit tests together."),
      heading("Why the tests are quick"),
      text("We asked one question on three levels: \"what does a loan of ten days cost?\" Each level ran 200 times."),
      code("The price of a level", `
function  below 0.001 ms each
database       16.7   ms each
web            67.4   ms each`),
      text("With the database, we counted the opening of the connection and a small table. Through the web, there were two requests, each with its own connection. The exact numbers do not matter, but the distance does: 3,000 tests of the first kind cost you nothing, 3,000 of the third kind cost more than three minutes."),
      text("So most tests of this stage call rules directly. This only works if the rule can be called alone:"),
      code("toolshed/desk.py, the top", `
class Desk:
    """The rules of lending. Everything from outside comes in through the constructor."""
    def __init__(self, store, cashdesk, clock):
        self.store, self.cashdesk, self.clock = store, cashdesk, clock`),
      text("The desk does not create its own database connection. It gets a store from whoever builds it. In production this is PostgreSQL, in the tests it is a small class with a dictionary. Handing things in like this is called dependency injection. If a rule cannot be tested without a database, the test is not the problem. The code mixes two jobs."),
      text("Four things do not belong into quick tests:"),
      list(
        "Pages and clicks. Browsers work at the speed of people. They belong to the next stage.",
        "The database, apart from one or two checks.",
        "Waiting. If a rule needs \"seven days later\", hand in a clock and move it, as our tests do with `clock.forward(days=9)`. A `sleep` in a quick test is a mistake in the design.",
        "Things that happen at the same time. Our desk charges the fee in the background. The quick tests cut this in two: one test checks that the return ends in the state `charging`, another one calls `charge` directly.",
      ),
      text("If a test needs 40 lines to prepare its world, the test tells you something about the program: the piece under test knows too many others."),
      heading("Stand-ins, but with measure"),
      text("Our tests use a `StubCashdesk` that gives a fixed answer and writes down how it was called. Tools for mocks create such objects for you and check the calls. This is comfortable, and there is a trap. A test like \"first `get` was called, then `close`, then `set_state`\" copies the program line by line. It breaks with every tidy-up, and it finds no error. Check results where you can. Check calls only where the call is the result, such as \"the cash desk was asked once, for 100 cents\"."),
      heading("Is green good enough?"),
      text("A stage with eleven tests can be green and worthless. You can add limits, for example for the share of executed lines, copied code or warnings. Two conditions apply. The whole team has agreed on the limit, since red means that everybody stops. And you use the ratchet from lesson 4 and do not pick a number out of the air."),
      heading("Keep it fast, and keep it yours"),
      text("A stage does not become slow in one day. It gains ten seconds per week. Four remedies, in this order:"),
      steps(
        "Look at the times that the script prints. Usually one step or five tests need most of it.",
        "Use the cache of the build. In our Dockerfile, the libraries are installed before the source is copied, so a change of the source does not install them again.",
        "Run independent groups at the same time on several machines. Machines are cheaper than waiting people.",
        "Move slow tests that almost never fail to the next stage. The price is that their answer comes later. And when the later stage finds the same kind of error twice, add a quick test for it here.",
      ),
      text("Do not do this too eagerly. A stage of four minutes that finds nearly everything is better than one of 40 seconds that lets half of it through."),
      text("The scripts belong to the team that writes the program. If only one specialist can change them, each new library waits for a holiday to end. A specialist may set up the structure and teach. In large teams it also helps if one person per week watches the board and reminds others in a friendly way. Let the role go round."),
    ],
    check: {
      question: "The first stage takes 14 minutes. Nobody complains any more. What is the most likely reason?",
      options: ["The team has learned to work with it", "People have stopped waiting for the answer and collect larger changes", "14 minutes is normal for a good stage", "The build server hides the time"],
      answer: 1,
      why: "Silence is a bad sign here. When waiting is too long, people stop looking, and a red main stays red for longer.",
    },
  },
  {
    slug: "tests-that-speak-club",
    title: "Tests that speak the language of the club",
    summary: "Write tests from the user's view in three layers, so that a change of a page or an address breaks one file and not eighty tests.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("In lesson 8 all quick tests were green. Then we made a tiny mistake. In the web part, the line that starts the charge in the background lost its last word, `.start()`. The program compiles, it starts, and all quick tests still pass. But no member ever pays again."),
      code("The next stage sees it", `
$ stages/commit | tail -1
candidate 1.0.12  sha256:af7563dddf40...
$ stages/accept
...
AssertionError: after 10.0 seconds still 'charging', wanted 'settled'
Ran 5 tests in 40.389s
FAILED (failures=4)
$ stages/deploy prod
refused: sha256:af7563dddf40... has not passed the acceptance stage`),
      text("Unit tests prove that each part does what the programmer meant. Acceptance tests prove that the installed whole does what the club ordered. They run against the real package, with a real database, in an environment like production."),
      heading("Agree on the result first"),
      text("Before anybody writes code, three views sit together for ten minutes: one person who knows the club, one who tests, one who programs. They write down one example per rule, in three parts:"),
      code("The agreement", `
Given  Mina has taken a drill
When   she brings it back after 9 days
Then   the fee is 1.00, and the cash desk has charged it`),
      text("The first part is the state at the beginning, the second is the action, the third is what one can see afterwards. A good example names a use for somebody. \"The table has a new row\" is no use for anybody. If you cannot say what one would see, the wish is not yet clear, and it is cheap to find this out now."),
      text("Such an agreement tells programmers when they are done. As an automatic test, it also cannot become outdated in silence. A document can be wrong for years. A test that no longer fits goes red."),
      heading("Three layers"),
      code("tests/accept/test_returning.py", `
class ReturningATool(TestCase):
    def setUp(self):
        self.club = Club()

    def test_in_time_costs_nothing(self):
        self.club.lend(member="Mina", tool="drill")
        self.club.days_pass(7)
        self.club.bring_back("drill")
        self.club.expect_state("settled")
        self.club.expect_charged()

    def test_two_days_late_is_paid_at_the_cash_desk(self):
        self.club.lend()
        self.club.days_pass(9)
        self.club.bring_back()
        self.club.expect_fee(100)
        self.club.expect_state("settled")
        self.club.expect_charged(100)`),
      text("The first layer is the names: \"two days late is paid at the cash desk\". The list of names is a description of the program that the club can read. The second layer is the steps in the words of the club. There is no address, no JSON and no button in it. The third layer is the driver:"),
      code("tests/accept/driver.py, the main part", `
class Club:
    def __init__(self):
        self.real_names, self.loans = {}, {}

    def name(self, alias):                 # "Mina" -> "Mina-3f9c21", new in each test
        return self.real_names.setdefault(alias, f"{alias}-{uuid.uuid4().hex[:6]}")

    def lend(self, member="Mina", tool="drill"):
        loan = ask(f"{CLUB}/loans", {"member": self.name(member), "tool": self.name(tool)})
        self.loans[self.name(tool)] = loan["id"]

    def days_pass(self, days):
        ask(f"{CLUB}/test/clock", {"days": days})

    def bring_back(self, tool="drill"):
        ask(f"{CLUB}/loans/{self.loans[self.name(tool)]}/return", {})

    def expect_fee(self, cents, tool="drill"):
        fee = self.loan(tool)["fee_cents"]
        assert fee == cents, f"the fee is {fee}, wanted {cents}"`),
      text("The driver is the only file that knows how one talks to the program. If `/return` gets another address, you change one line. If the club gets a phone app, you write a second driver with the same words, and the tests stay."),
      text("The opposite looks like this: open the page, type into field `usr_2`, press button `btnOk`, wait, read `#lbl17`. Tools that record clicks produce such tests in minutes. One new page design breaks all of them, and after the third time somebody switches them off. If your tests fail more often because of moved buttons than because of real errors, this is the reason."),
      heading("Small comforts of a good driver"),
      list(
        "Defaults: `lend()` without words takes any member and any tool. A test names only what matters to it. In the second test, the names do not matter, and the reader sees this at once.",
        "Aliases: the test says \"Mina\", and the driver invents a member with a name that nobody has used before.",
        "Messages: \"the fee is 60, wanted 100\" and not \"assertion failed\".",
      ),
      text("The aliases are more important than they look. We switched them off and ran the tests twice:"),
      code("With the fixed name Mina", `
first run:   OK
second run:  the cash desk saw [100], wanted []
             the cash desk saw [100, 100], wanted [100]`),
      text("The second run found the traces of the first one. With a new member per test, no test has to clean up, and no order of the tests matters. Use what your program separates by itself: members, accounts, shops, projects. If there is no such border, ask in relative terms: \"afterwards there is one loan more than before\", and not \"there are three loans\"."),
      text("Do not take a copy of production as the start for these tests. It is large, it changes, it contains private data, and nobody knows why test 45 needs customer 8812. A test that builds its own small world explains itself."),
      heading("Through the page or below it?"),
      text("Users click on pages, so tests through the page are the most honest ones. They are also the slowest, and they need the most care. If the page only shows things and holds no rules, test the rules through the interface below it, as we do. Then test a handful of ways through a real browser, to prove that the page is connected. Tools such as Playwright do this today. In them, the driver for one page is often called a page object. It is the third layer again."),
      text("You can also keep the agreement as a text file in the form of given, when, then, and let a tool like Cucumber connect each sentence with code. This is worth it if people outside the programming team really read and write these files. If only programmers read them, the extra layer is work without a reader. Clear names in normal tests do the same."),
      heading("The stage itself"),
      code("stages/accept", `
source "$(dirname "$0")/lib.sh"
mkdir -p evidence
stages/deploy test                         # nothing works? then stop here, not after 300 timeouts
trap 'note accept test fail; docker logs --tail 20 cd-test' ERR
python3 -m unittest discover -v -s tests/accept -t . 2>&1 | tee evidence/accept.txt
note accept test pass`),
      text("The order is on purpose. The installation checks its neighbours first. If the database is missing, the stage ends after two seconds. Without this check, each test would wait for its full time limit. With five tests that was 40 seconds above. With 500 tests, it is a night."),
      text("On a failure, the stage keeps what a person needs later: the names, the messages and the last lines of the program's log. For tests through a browser, also keep pictures or a recording. Often you see at once that a window for cookies covers the button."),
      heading("No bargaining"),
      text("A candidate that fails here is finished. It never gets a second chance by discussion. Later stages, such as speed, may leave the last word to a person. This one does not, otherwise \"red\" soon means \"probably fine\"."),
      text("The tests belong to the whole team. If a separate group writes and repairs them, the programmers do not notice what they break, and the group runs behind for ever. The tests also have to run on a laptop, so that whoever broke something can repeat it at the desk. Write a new test together with the function, not months later."),
      text("And do not turn every sentence of the agreement into a test. Automate the main way of each function and the few side ways that would hurt. For the smallest teams and projects, five tests from the user's view inside the first stage can be enough."),
    ],
    check: {
      question: "The address for returning a tool changes from `/return` to `/give-back`. Eighty acceptance tests return a tool. How many places should you have to change?",
      options: ["Eighty, since each test must be correct", "None, because tests must not know addresses", "One, in the driver", "Two, one for each environment"],
      answer: 2,
      why: "Only the driver knows how to talk to the program. The tests say `bring_back()` and stay as they are.",
    },
  },
  {
    slug: "waiting-without-sleeping",
    title: "Waiting, clocks and other people's systems",
    summary: "Remove the three main causes of tests that fail now and then: guessing how long to wait, sharing a clock, and depending on foreign systems.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A test that fails sometimes is worse than no test. After the third false alarm, people press \"run again\" without reading, and one day they press it for a real error. Such a test is called flaky. In nearly all cases one of three things is behind it, and all three can be cured."),
      heading("Cause 1: guessing how long to wait"),
      text("In our club, the fee is charged in the background. When `bring_back` returns, the charge may still be running. We tried three ways to check the result, each with the same five tests:"),
      code("Three ways to wait", `
do not wait at all        0.3 s    2 of 5 fail, although the program is right
sleep(3) before looking  15.3 s    all pass
ask again and again       2.5 s    all pass`),
      text("The first way is faster than the program. The second way is a bet. Three seconds are too long nearly always, and on a busy Monday they are too short. The sleep times also add up, because everybody waits for the worst case in every test."),
      text("The third way asks every 50 milliseconds and stops as soon as the answer is there. Only a real error waits for the full limit:"),
      code("tests/accept/driver.py, waiting", `
def wait_until(question, wanted, limit=10.0, pause=0.05):
    end = time.monotonic() + limit
    while (got := question()) != wanted:
        if time.monotonic() > end:
            raise AssertionError(f"after {limit} seconds still {got!r}, wanted {wanted!r}")
        time.sleep(pause)

# in the class Club:
    def expect_state(self, state, tool="drill"):
        wait_until(lambda: self.loan(tool)["state"], state)`),
      text("The pause is small against the limit, and it is not zero, because asking without a pause steals the machine from the program that you wait for. The clock is `time.monotonic()`. It never jumps, even if the machine corrects its time."),
      text("This function stands once, in the driver. The test only says `expect_state(\"settled\")` and does not know that something happens later. If waiting must be tuned, you tune it in one place."),
      text("If your program announces events, for example in a message queue, the driver can listen to them. That is even faster than asking. For most systems, asking is good enough."),
      text("There is one thing that you cannot wait for: that something does not happen. \"The cash desk was not asked\" is always true at first. So wait for a sign that the work is over, here the state `settled`, and look then. Our test for a return in time does exactly this."),
      heading("Cause 2: a shared clock"),
      text("Our tests cannot wait nine days, so the test environment has a clock that can be moved. One after the other, all tests pass. We then ran two groups at the same time against one installation, ten times:"),
      code("Two groups, one clock", `
18 of 20 runs failed
the fee is 400, wanted 50
the fee is 500, wanted 100
the cash desk saw [400], wanted []`),
      text("Members and tools were different, so the data did not touch each other. But both groups moved the same clock. While one group waited for \"8 days later\", the other one added nine more days."),
      text("The rule: everything that one test changes and another one sees is shared. Time, settings, switches for functions and the mood of a stand-in belong to it, not only rows in tables. Three ways out:"),
      steps(
        "Give each group its own installation. It needs another port and the same digest. We did this, and 0 of 20 runs failed. With containers it costs two seconds.",
        "Bind the thing to something that tests do not share. Our stand-in for the cash desk stores its mood per member. This is why all groups can use the same one.",
        "Run the few tests that change something global alone, after all others.",
      ),
      text("The first way also makes the stage faster. If it lasts 40 minutes, cut the tests into four groups with four installations. Before you do this, look at the ten slowest tests and at the preparation that all tests share. A faster `lend()` in the driver makes every test faster."),
      heading("Cause 3: the systems of others"),
      text("The real cash desk belongs to another company. In acceptance tests we do not want it. We could not tell it \"refuse the next card\", it has its own bad days, and it would get thousands of test charges each day. So the test environment talks to a stand-in, and the tests tell it how to behave:"),
      code("outside/cashdesk_stub.py, the moods", `
seen.setdefault(order["member"], []).append(order["cents"])
mood = moods.get(order["member"], "pay")
if mood == "slow":
    time.sleep(5)
if mood == "garbage":
    return self.answer(200, b"<html>Welcome!</html>")
if mood == "refuse":
    return self.answer(402, b'{"error": "card refused"}')
self.answer(201, json.dumps({"receipt": "r-" + order["key"]}).encode())`),
      code("tests/accept/test_cash_desk_trouble.py", `
def late_return(self, mood):
    club = Club()
    club.cash_desk_will(mood)
    club.lend()
    club.days_pass(8)
    club.bring_back()
    club.expect_fee(50)
    club.expect_state("unpaid")

def test_refused_card(self):
    self.late_return("refuse")

def test_answer_that_makes_no_sense(self):
    self.late_return("garbage")

def test_answer_that_comes_too_late(self):
    self.late_return("slow")`),
      text("The mood `garbage` is taken from life: a login page of some network comes back with the status 200. A program that only looks at the status believes that the money has arrived. More moods worth building are: refuses the connection, accepts it and then says nothing, breaks off in the middle, sends far too much, and answers correctly but with nonsense for this moment."),
      text("For all this to work, one single class in our program knows how the cash desk talks. The rest says `charge(key, member, cents)` and gets yes or no. The switch between the stand-in and the real one is only an address in the settings file."),
      note("Look closely at `slow`. The stand-in writes the charge down first and is slow afterwards. Our program gives up after two seconds and says \"unpaid\", but the money is gone. No timeout can tell you if the other side has done the work. This is why each charge carries a key. A second attempt with the same key must not charge again, and the partner has to promise this."),
      heading("And does the stand-in tell the truth?"),
      text("A stand-in repeats what you believe about the partner. If the partner changes, the stand-in does not know, and all your tests stay green. So write a few tests about what you rely on, and run them against both:"),
      code("tests/partner/test_cash_desk.py", `
"""What we expect from the cash desk. Runs against the stand-in and the partner's test system."""
DESK = Cashdesk(os.environ["CASHDESK"])

class WhatWeRelyOn(TestCase):
    def test_a_charge_gives_a_receipt(self):
        key = f"contract-{uuid.uuid4().hex[:8]}"
        self.assertTrue(DESK.charge(key, "contract-test", 1))`),
      text("Check only what you use. If you do not need a field, do not test it, or you will get red tests for changes that do not matter to you. These tests do not have to run at every push. Once a night is often right, and ask the partner first how much load is welcome. Never aim tests at the partner's real system, unless they have agreed on a way to mark test orders. To be sure, let the network of the test environment block the real address."),
      text("If you find a surprise in production, add it to both: a new mood for the stand-in, and a check for the partner."),
      text("Plan for partners early. Is there a test system? How often is it down? Who answers questions? Do we have to build a stand-in? The answers decide the date of your release more often than your own code does."),
      heading("When a test is flaky today"),
      list(
        "Do not delete it, and do not repeat it until it is green. Move it to a separate group that does not block, put a name and a date on it, and repair it this week.",
        "Run it 50 times in a loop, alone and together with the others. If it fails only together with others, look for something shared.",
        "Read the message. \"Still charging after 10 seconds\" is a slow or dead part. \"Saw 400, wanted 50\" is a foreign trace.",
      ),
    ],
    check: {
      question: "A test checks that an email arrives. It has `sleep(20)` before the check. What is the best repair?",
      options: ["`sleep(40)`, to be on the safe side", "Run the test a second time if it fails", "Ask the mailbox every 100 milliseconds, for at most 60 seconds", "Leave the check out, since emails are slow"],
      answer: 2,
      why: "The normal case ends after a moment, and the worst case has more time than before. Both speed and reliability improve.",
    },
  },
  {
    slug: "how-much-can-it-carry",
    title: "How much can it carry?",
    summary: "Turn \"it must be fast\" into a number, build a small capacity test that knows its own limits, and make it a stage of the pipeline.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("On the first Saturday in April, all members want a garden tool. \"The program must be fast then,\" says the club. Nobody can build that, and nobody can test it, because it has no end. Let us turn it into something we can check."),
      heading("From a wish to a number"),
      text("Ask questions until the sentence is precise:"),
      list(
        "What do people do? They take a tool and bring one back. Together we call this a visit.",
        "How many at the worst moment? The club expects 9,000 visits between 10 and 12 o'clock. That is 1.25 per second on average. But people come in waves, so we plan for forty times as much in the worst seconds: 50 per second.",
        "What is still good? 95 of 100 visits take less than 200 milliseconds.",
        "What may fail? Nothing, at this load.",
      ),
      text("Now it can be planned and paid like any other wish. The club may also say: \"Forty times is too expensive, twenty is enough.\" This is their decision, and it needs a number."),
      text("Three words help to talk about it. The response time is how long one visit takes. The throughput is how many visits per second the program finishes. The capacity is the largest throughput at which the response time is still good. A fourth word, \"performance\", means all of them and therefore nothing."),
      text("Be careful with wishes that hide something else. \"Each page in two seconds\" often means \"I do not want to look at a dead screen\". Then a sign that something is happening helps more than a faster server."),
      heading("Do not guess, measure"),
      text("Programmers are bad at guessing which part is slow. They make code complicated in places that never mattered. Two things are worth thinking about early, because they are hard to change later: each jump over the network costs time, and each trip to a disk does, too. For the rest, write simple code, measure, and repair what the measurement shows."),
      text("Our test starts visits at a fixed rate, for six seconds per step:"),
      code("tests/load/steps.py, the heart", `
def one_member(club):                            # the whole visit, not one address
    name = uuid.uuid4().hex[:8]
    loan = ask(f"{club}/loans", {"member": name, "tool": f"saw-{name}"})
    ask(f"{club}/loans/{loan['id']}/return", {})

# in the function step(club, rate):
    def visit(planned):
        try:
            one_member(club)
            times.append(1000 * (time.monotonic() - planned))    # from the planned start
        except Exception as e:
            errors.append(repr(e))

    begin = time.monotonic()
    for number in range(int(rate * SECONDS)):
        planned = begin + number / rate
        time.sleep(max(0, planned - time.monotonic()))           # start on time, answer or not
        visits.append(threading.Thread(target=visit, args=(planned,)))
        visits[-1].start()`),
      text("The important word is \"planned\". A new visit starts when its time has come, even if the earlier ones are not finished. Real people do the same: they do not know that others are waiting. A test where 20 pretended users politely wait for each answer slows down together with the program, and hides the problem."),
      text("We report the middle value and the 95 percent value, not the average. An average of 60 milliseconds can hide one visitor in twenty who waits for a second."),
      heading("The first run finds the wall"),
      code("Our program, step by step", `
    5/s  done    5.1/s  half      43 ms  95%      62 ms  errors    0  ok
   20/s  done   20.0/s  half      38 ms  95%      44 ms  errors    0  ok
   40/s  done   39.9/s  half      41 ms  95%      47 ms  errors    0  ok
   60/s  done   51.4/s  half     493 ms  95%    1554 ms  errors    0  TOO MUCH`),
      text("Look at the shape. From 5 to 40 per second, nothing changes at all. At 60, everything breaks at once. This is normal: somewhere a queue starts to grow, and then each visitor waits for all those before. So one measurement at a low load tells you nothing about the next step. Go up in steps until it breaks. The last good step is the capacity."),
      text("Where is the wall? In lesson 8 we saw that a question to the database costs 17 milliseconds if the connection is opened each time, and almost nothing for the question itself. Our store opened a new connection for every question. We changed it, so that eight connections stay open and are lent out. This is called a connection pool."),
      code("The same test after the change", `
   60/s  done   60.1/s  half       6 ms  95%       7 ms  errors    0  ok
  200/s  done  199.9/s  half       4 ms  95%       5 ms  errors    0  ok
  300/s  done  299.5/s  half       5 ms  95%      31 ms  errors    0  ok
  400/s  done  341.9/s  half      31 ms  95%    1056 ms  errors    0  TOO MUCH`),
      text("From 40 to about 300 per second, with one change in one class, at the place that the measurement had shown. No other part of the program became more complicated."),
      heading("Is the ruler long enough?"),
      text("Perhaps the program is fast and the measuring program is slow. This happens more often than you think. So we first measure something that does no work at all, a server that answers everything at once:"),
      code("The ruler alone", `
  200/s  done  199.8/s  half       2 ms  95%      10 ms  errors    0  ok
  400/s  done  399.1/s  half       2 ms  95%       2 ms  errors    0  ok`),
      text("Our ruler reaches 400 visits per second. A result far below this belongs to the program. If you want to test 2,000 per second, this ruler is too short, and you need a real tool such as k6, Gatling, Locust or JMeter. The check against an empty server stays useful there, too."),
      heading("A stage with a limit"),
      code("stages/capacity", `
source "$(dirname "$0")/lib.sh"
mkdir -p evidence
stages/deploy staging | tail -1
python3 outside/nothing.py & empty=$!; trap 'kill $empty' EXIT; sleep 1
python3 -m tests.load.steps http://localhost:8199 200 > evidence/ruler.txt \\
  || { echo "the measuring program itself is too slow here"; exit 2; }
if python3 -m tests.load.steps http://localhost:8102 10 50 100 | tee evidence/capacity.txt
then note capacity staging pass; else note capacity staging fail; exit 1; fi`),
      text("The last step is 100, although the club needs 50. If the limit is exactly what you need, you pass today and fall over a little change tomorrow. If you set it at 300, the stage fails whenever the machine is busy, and people stop believing it. Take a limit with some room on both sides. When the program becomes better, raise the limit, so that nobody loses it again without noticing. When you give up speed for a good reason, lower it in a commit that says why."),
      text("We gave the old candidate to the new stage:"),
      code("The old candidate", `
{"version": "1.0.9", "commit": "7425226", "environment": "staging", "database": 1}
   10/s  done   10.1/s  half      34 ms  95%      40 ms  errors    0  ok
   50/s  done   49.9/s  half      37 ms  95%      63 ms  errors    0  ok
  100/s  done   46.4/s  half    1927 ms  95%    5831 ms  errors  106  TOO MUCH`),
      text("It had passed all acceptance tests. Only this stage sees that it is weak."),
      text("Must a failure stop the release? For a shop on its big day, yes. For many programs, a person looks at the numbers and decides. Agree on this before the first red run, and always keep the measurements as a series. A slow slide over ten weeks is only visible in the series."),
      heading("Where to measure"),
      list(
        "Not next to other tests. Two stages on one machine disturb each other, and you will search for a phantom. Give the stage its own environment.",
        "On machines like in production, with as much data as in production. A table with 50 rows is always fast.",
        "If production has 40 servers, copy one slice: one front server, two in the middle, one database. The slice teaches much more than a small laptop.",
        "Do not multiply. Half the processors do not mean half the capacity. The narrow place may be the network, the number of connections or a lock. Our own numbers show it: they come from one machine where program, database and ruler share four processors. They compare two versions very well. They do not say what production can carry.",
        "The largest systems cannot be copied. There, one measures in production, with a small part of the real users. Lesson 14 shows this.",
      ),
      heading("What else this setup can do"),
      text("The six seconds find a wall. Other questions need other runs with the same script:"),
      list(
        "Let it run for a night at half load. If the memory grows, or the times creep up, you have found a leak.",
        "Double the most expensive action and see what happens. In our club this would be the list of all tools in a town.",
        "Switch a neighbour to `slow` during the run, or stop the database for ten seconds. Does the program recover by itself?",
        "Install and go back under load. This is the best rehearsal for the release.",
      ),
      text("For one known hot spot, a tiny check in the first stage may be useful: \"sorting 10,000 loans takes less than half a second\". Set the limit wide, since it should catch disasters and not noise. In languages like Java, let the code run warm first, or you measure the start."),
    ],
    check: {
      question: "A test with 50 pretended users, who each wait for their answer before they go on, shows a nice middle value. In production, the same program breaks down. What did the test miss?",
      options: ["It used too few machines", "The pretended users slowed down together with the program, so the load never piled up", "Middle values are always wrong", "The test ran on the wrong day"],
      answer: 1,
      why: "Real visitors arrive when they want. Start visits by the clock, not after the last answer.",
    },
  },
  {
    slug: "plan-the-release-early",
    title: "Plan the release on the first day",
    summary: "Agree early how the program goes live, who says yes, what happens in an emergency, and let the pipeline guard these agreements.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Ask a team four weeks before its first release: \"Who may press the button? How do we go back? Where are the logs?\" Often there are three answers to each question. These things are not technical, and no script finds them for you. They need one talk, early, with the right people."),
      heading("One meeting, one page"),
      text("Bring together who builds, who tests, who runs the servers, who answers the phone, and who pays. Write the answers on one page and keep it in the repository. Here is the page of our tool club, shortened:"),
      code("docs/release.md", `
Who          any programmer starts a release, Lea or Omar say yes for the club
How          stages/release, always; nobody changes a server by hand
When         any working day before 15:00
Neighbours   cash desk: test system reachable at night, contact Tom, warn him one day before
Watch        share of failed requests, unpaid loans per hour; logs: docker logs cd-prod-<colour>
Go back      stages/release back, under one second; later than two days: only forward
Data         backup each night, may lose 24 hours at most, back within 2 hours, tried in March
Grows by     400 loans a day, 1 MB; keep 3 years, then archive
First time   3 April with 20 members, the others on 17 April
Lessons      12 March: proxy still answered with the old version, the script waits now`),
      text("Each line that nobody can fill in is a task. \"Tried in March\" is my favourite line. A backup that has never been read back is a hope and not a backup."),
      text("Two numbers in the line about data have names that you will hear often. How much data may be lost, measured in time, is the recovery point objective, RPO. How long the repair may take is the recovery time objective, RTO. The first decides how often you make backups. The second decides if you need a second place that is already running."),
      text("Treat wishes of the people who run the program like all other wishes. \"Tell me which neighbour is missing\" or \"one place for all logs\" are functions. Their users are awake at three in the morning."),
      heading("Go live long before anybody comes"),
      text("Install into the real production environment weeks before the first day, with a closed door. Then the opening day changes one thing only: the door opens. All surprises about networks, rights and certificates have already happened."),
      text("Do not copy the whole production for tests. Count like this: zero, one, many. If there will be 60 servers, two are enough to show errors that come from \"more than one\". But the kind must be right: the same operating system, the same database version, the same way of installing, and no development tools on the machine."),
      text("And if the club may see the newest state at any time, on a machine where they can choose the version themselves, you hear about misunderstandings after a day and not on the opening day."),
      heading("Gates: who says yes to what?"),
      text("Draw the way of a candidate and write at each door who opens it:"),
      code("The way of a candidate", `
commit ──> accept ──> capacity ──> approve ──> release
machine    machine    machine      Lea, Omar   any programmer`),
      text("Three doors are opened by programs. One is opened by a person, since the club wants to have a look. The answer of a person belongs into the same ledger as the answers of the programs:"),
      code("stages/approve", `
#!/usr/bin/env bash
# stages/approve "<name>" "<what was looked at>"   a person says yes to exactly this candidate
source "$(dirname "$0")/lib.sh"
[ $# -eq 2 ] || { echo 'usage: stages/approve "<name>" "<what was looked at>"'; exit 2; }
passed "$(digest)" accept || { echo "refused: nothing to approve before acceptance"; exit 3; }
ACTOR="$1: $2" note approve - pass
echo "approved $(digest | cut -c8-19) by $1"`),
      code("stages/lib.sh, the door", `
need() {                                   # need <stage>...   all of them, or no way to production
  local stage missing=()
  for stage in "$@"; do passed "$(digest)" "$stage" || missing+=("$stage"); done
  [ \${#missing[@]} -eq 0 ] && return
  echo "refused: $(digest | cut -c8-19) lacks: \${missing[*]}"; exit 3
}`),
      code("Too early", `
$ stages/release
refused: e3c991aa98d9 lacks: capacity approve`),
      text("Lea says yes to one digest, not to \"the new version\". If somebody pushes one more small repair, it is another package, and her yes does not count for it. A mail with \"looks good\" cannot do this."),
      text("Our script believes the name that you type. In a real pipeline, the login gives the name. GitHub, GitLab and others can stop a job for an environment until one of the named people has agreed, and they write it down."),
      text("Ask for each door by a person: what does this person see that a program cannot see? If the honest answer is \"nothing, but we have always done it\", remove the door."),
      heading("The emergency goes the normal way"),
      text("Friday, 17 o'clock, something is broken in production. The temptation is great: log in to the server, change one line, done. Two things then go wrong. The change has no test, so it may break more than it repairs. And it is in no repository, so the next normal release brings the error back."),
      text("The better answer has three steps:"),
      steps(
        "Go back to the version before, if that is possible. It is the fastest repair, and it gives you time to think.",
        "Ask how many people are hit, how often and how badly. A wrong word on a page can wait until Monday.",
        "If you must go forward, use the same pipeline, with a second person beside you.",
      ),
      text("People avoid the pipeline because they think it is too slow. So measure it. We changed one message and took the normal way:"),
      code("From the commit to the visitors", `
commit       1.7 s
accept       6.6 s
capacity    29.2 s
approve      Lea looked at the page
release      4.5 s
all together 43 seconds`),
      text("A real program needs more. But if your number is 40 minutes, you know where to work. If it is two days, people will go around the pipeline in every emergency, whatever the rules say. A short normal way is the best protection against secret changes."),
      text("Practise it once without need: a tiny repair, by a person who has never done it, with a clock running."),
      heading("Every green change goes live?"),
      text("You can remove the last human door, too. Then each change that passes all stages goes to the users without a question. This is called continuous deployment. Continuous delivery means: you could release at any time, and somebody decides when."),
      text("Not everybody may or wants to do it. Some laws ask for a yes by a person, and some customers do not want to learn new pages each day. But it is a good question even then: \"What would have to be true so that we would dare to do it?\" The answers are nearly always missing tests, missing measurements and a slow way back. They are worth having in any case."),
      text("It sounds dangerous, and there is an argument for the opposite. If 60 changes go live together and something breaks, you have 60 suspects. With one change, you have one."),
      heading("If the program lives at the users' place"),
      text("A program on the phones and computers of others has further rules:"),
      list(
        "Update it silently, and let it return to the old version by itself if the update fails. A question like \"Install version 4.2 now?\" gives people a decision without any facts. Most say no, and you will support 14 old versions for years. Offer a switch for companies that must test first.",
        "Keep the old program, the old data and the old settings until the new version has started once without errors.",
        "People skip versions. Test the update from several old versions, not only from the last one.",
        "Let the program report crashes, with the permission of the user. You will not see them in any other way.",
      ),
      heading("What this page cannot do"),
      text("The page is right on the day you write it. Look at it after every release and add what surprised you. The line \"Lessons\" is the most valuable one after a year, because it stops the same surprise from coming twice."),
    ],
    check: {
      question: "Lea has approved candidate A. Before the release, a programmer corrects one spelling mistake, and the pipeline builds candidate B. What should happen?",
      options: ["Release B, since the change is tiny", "Release B, and tell Lea afterwards", "B needs its own approval, or A is released and B follows later", "Lea approves the next ten versions in advance"],
      answer: 2,
      why: "Her yes belongs to the package that she has seen. If asking again is tiresome, the way is too long, and that is the thing to repair.",
    },
  },
  {
    slug: "two-sides-one-door",
    title: "Two sides, one door",
    summary: "Release without a pause by running the new version beside the old one, and find out how long a switch really takes.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Our script from lesson 7 removes the old program and starts the new one. How bad is this moment? We sent a visitor every 20 milliseconds and counted."),
      code("Replace the program in its place", `
338 good, 50 bad, bad during 1.0 s, slowest good 28 ms`),
      text("Fifty visitors saw an error. Our program starts in one second. Many programs need a minute. And if the new version does not work, the way back takes the same time again."),
      heading("Blue and green"),
      text("The trick is to have room for two. One side is called blue, the other one green. In front of both stands a proxy, a program that takes all requests and passes them on. Visitors know only the proxy."),
      text("Say all visitors are on green. The new version starts on blue, where nobody is. We can test it there in peace. Then we tell the proxy: from now on, blue. The old version keeps running on green for a while. The way back is the same small step in the other direction."),
      code("stages/proxy.sh, start beside the old one", `
port() { [ "$1" = blue ] && echo 8113 || echo 8123; }
other() { [ "$1" = blue ] && echo green || echo blue; }
live=$(cat proxy/live 2>/dev/null || echo green); next=$(other "$live")
run() { docker run --network cd-net --env-file env/prod.env -e PGPASSWORD "$@"; }

start_beside() {                           # the candidate on the idle side, without visitors
  local image="$REGISTRY/toolshed@$(digest)"
  run --rm "$image" python -m toolshed.check
  run --rm "$image" python -m toolshed.migrate
  docker rm -f "cd-prod-$next" > /dev/null 2>&1 || true
  run -d --name "cd-prod-$next" -p "127.0.0.1:$(port "$next"):8000" "$image" > /dev/null
  echo "$next is starting, the visitors are still on $live"
  for i in $(seq 40); do                   # ask it alone, and warm it up
    curl -sf --retry 20 --retry-delay 1 --retry-all-errors \\
      "localhost:$(port "$next")/about" > /dev/null
  done
}`),
      text("You know these steps: check, change the database, start. Only the last step of lesson 7, \"replace\", is missing. The proxy is nginx, and its settings are a small file that the script writes. For blue-green it needs one line that matters:"),
      code("proxy/default.conf, written by the script", `
server {
  listen 80;
  location / { proxy_pass http://cd-prod-blue:8000; add_header X-Side blue always; }
}`),
      text("`docker exec cd-proxy nginx -s reload` lets nginx read the file again. It does this gently: it starts new workers with the new settings, and the old workers finish the requests that they have begun."),
      code("Blue-green, with the same visitors", `
the whole release:  485 good, 0 bad, bad during 0.0 s, slowest good 12 ms
the way back:       194 good, 0 bad, bad during 0.0 s, slowest good 13 ms`),
      text("Zero bad answers, and the whole release takes four seconds. Going back takes 0.4 seconds."),
      heading("A switch is not done when the command returns"),
      text("In our first version, the script changed the file, called the reload and asked the proxy who it is. It printed this:"),
      code("The new side is green, says the script", `
green is starting, the visitors are still on blue
visitors are now on blue, version 1.0.13`),
      text("Was the switch broken? No. The command had returned, but an old worker still answered for a few milliseconds. So the script now asks until the new side answers, and gives up after ten seconds:"),
      code("stages/proxy.sh, wait until it is true", `
point_to() {                               # point_to <colour>   and wait until it is true
  share "$1" 100 "$(other "$1")"           # writes the file, tests it with nginx -t, reloads
  for i in $(seq 100); do
    side=$(curl -s -o /dev/null -w '%header{x-side}' localhost:8103/about || true)
    [ "$side" = "$1" ] && break; sleep 0.1
  done
  [ "$side" = "$1" ] || { echo "the switch did not work"; return 1; }
  echo "$1" > proxy/live
  echo "visitors are now on $1"
}`),
      text("The header `X-Side` makes this possible. Without it, both sides look alike from outside, and \"it worked\" is a belief."),
      text("This is true for every kind of switch. If you change an entry in the name system DNS, some visitors keep the old address for hours, because it is stored in many places. Always ask the question from the visitor's place, and count how long both sides get requests."),
      text("The release itself is then short:"),
      code("stages/release", `
source "$(dirname "$0")/lib.sh"; source stages/proxy.sh
if [ "\${1:-}" = back ]; then point_to "$next"; note back prod pass; exit 0; fi
need \${GATES:-accept capacity approve}
trap 'note release prod fail' ERR
start_beside
point_to "$next"
note release prod pass`),
      heading("Warm up first"),
      text("A fresh program is slower than one that has worked for a while. It has no open connections, its caches are empty, and some languages translate the busy parts only after thousands of calls. On our small program, the first five requests after a start look like this:"),
      code("The first request is special", `
0.0153  0.0022  0.0021  0.0022  0.0021   seconds`),
      text("Seven times slower, because the first request opens the connection to the database. Here nobody notices. A shop that loads its whole list of goods at the first request can need 40 seconds, and all visitors come at the same moment. So the script asks the new side 40 times before the switch. For a real program, use the ten most common pages. Write down how long warming takes; it belongs on the page from lesson 12."),
      heading("What both sides share"),
      text("Our two sides have their own program, port and memory. But they share one database. This has a strong consequence: during the release, and as long as you want to be able to go back, the old and the new program work with the same tables. Each change of the tables must suit both. Lesson 16 shows how to do that."),
      text("\"Then give each side its own database!\" It sounds clean. But while you copy the data, new loans arrive. You could allow reading only for a while, copy, switch, and allow writing again. For a night in a library this is fine. But once the new side has written something, going back means losing it, or carrying it over by hand. Most teams share the database and change it in small steps."),
      text("Look also for other shared things:"),
      list(
        "Logins that are kept in the memory of the program. After the switch, everybody has to log in again. Store them outside, for example in a database or in a signed cookie.",
        "Jobs that run by the clock. If both sides run the nightly reminder, each member gets two. Let only one side work, or take a lock in the database.",
        "Pages in the browser. A page from the old side may call the new side. So the interface between page and server must understand both for a while.",
        "Messages in a queue. Both versions read from it, so each must be able to read what the other one writes.",
      ),
      heading("When to clean up"),
      text("Do not remove the old side at once. It is your way back. But it is also a program that nobody watches, and after a week the data may have moved so far that going back would hurt. Take a fixed rule: the old side stays until the next release, or for two days. After that, the way leads forward only."),
      text("Keep the logs of the old side, too. After going back, you want to find out in daylight what was wrong."),
      heading("Do you need nginx for this?"),
      text("No. A load balancer in the cloud, a Kubernetes service with two groups of pods, or a hosting platform with \"preview\" and \"promote\" do the same thing. If you have a single small machine, two folders and a link named `current` are the same idea for files. The parts are always these: room for two, one door, a check before the switch, a check through the door after it, and a quick way back."),
      text("One more use: keep the door also for moving a whole environment. Prepare the machine with a new operating system on the idle side, move the visitors, and look. If it is bad, go back."),
    ],
    check: {
      question: "The release is over, all visitors are on blue. After ten minutes, an error in the new version shows up. Loans were stored in these ten minutes. What makes the way back to green safe?",
      options: ["A backup from last night", "The proxy keeps the last ten minutes", "Green can read and write the shared database in its new form", "Green has been warmed up"],
      answer: 2,
      why: "The switch itself takes a moment. The question is only if the old program understands what the new one has written.",
    },
  },
  {
    slug: "a-few-members-first",
    title: "A few members first",
    summary: "Give a new version to ten percent of the members, let numbers decide, and separate installing a function from switching it on.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Our next change was a \"tidy-up\". Somebody had typed odd signs into the field for the name, so the new version refuses every name with other signs than plain English letters. All tests were green. The names in our tests are Mina and Omar."),
      text("Perhaps you already see it. We did not, until ten percent of the members got the new version."),
      code("Two sides, compared after 25 seconds", `
green   2612 requests    0.0 % bad  95% within 4 ms
blue     290 requests    9.0 % bad  95% within 4 ms
STOP: the new side is worse`),
      text("Members called Zoë and Björn could no longer take a tool. With the method of the last lesson, all of them would have been hit. With this one, it was one in ten of them, for half a minute."),
      heading("A canary"),
      text("Miners once took a small bird, a canary, into the mine. It reacted to bad air before the people did. In a canary release, a small part of the visitors gets the new version first. The rest stays where it is. You compare both groups, and then you give the new side more, or nobody."),
      text("nginx can divide visitors. The script writes this file:"),
      code("proxy/default.conf during a canary", `
split_clients "$http_x_member" $side { 10% blue; * green; }
log_format sides '$side $status $request_time';
server {
  listen 80;
  resolver 127.0.0.11;
  access_log /dev/stdout sides;
  location / { proxy_pass http://cd-prod-$side:8000; add_header X-Side $side always; }
}`),
      text("`split_clients` computes a number from the text in quotes and picks the side by it. The same text always gives the same side. Our web pages send the member in the header `X-Member`. So Zoë stays on one side, and does not see the new page at one click and the old one at the next. If you draw lots for each request, both the visitor and your numbers get confused. When a visitor has not logged in yet, a random number in a cookie does the same job. The line with `resolver` is needed because the name of the machine now contains a variable, and nginx must look it up while it runs."),
      text("The header only sorts people into groups. It must never decide who somebody is, since anyone can send it."),
      code("The commands", `
stages/canary 10       # start beside, then 10 percent of the members
stages/canary judge    # compare both sides since then
stages/canary all      # everybody
stages/canary stop     # nobody`),
      heading("Let numbers decide, not feelings"),
      text("The proxy writes one line for each request: side, status, time. The judge reads them:"),
      code("stages/judge.py, the decision", `
count, bad_before, slow_before = measure(old)
number, bad_now, slow_now = measure(new)
if number < 200 or count < 200:
    print("too few requests, wait"); sys.exit(2)
if bad_now > 2 * bad_before + 0.005 or slow_now > 2 * slow_before + 0.02:
    print("STOP: the new side is worse"); sys.exit(1)
print("the new side is as good as the old one")`),
      text("Three rules are hidden here."),
      list(
        "Compare with the old side at the same time, not with yesterday. If the cash desk is slow today, both sides are slow, and the new version is not guilty.",
        "Wait for enough requests. After three seconds, we had 40 requests on the new side. Four of them were bad. It could have been chance. One real error per thousand visits needs thousands of visits before you see it.",
        "Decide the limits before the release. Afterwards, everybody finds a reason why 9 percent are not so bad.",
      ),
      text("Technical numbers do not see everything. If a button has disappeared, no request fails. So also compare a number of the club: loans per visitor, or finished payments. When it falls on the new side only, stop."),
      text("A plan for a larger system could be: 1 percent for 15 minutes, 10 percent for an hour, 50 percent for two hours, then all. Kubernetes tools such as Argo Rollouts or Flagger can walk these steps and read the measurements for you."),
      heading("What a canary is not"),
      list(
        "It is not a replacement for tests. The members in the first group are real people with a real drill.",
        "It does not work well with few visitors. With 50 visits a day, you wait a week for one answer. Then rather let friendly users test, and switch all at once.",
        "It does not keep damage inside the group if the new version writes wrong data into the shared database.",
        "It is not a reason to run five versions. Two at the same time are enough. Each further one makes every error report a riddle.",
      ),
      text("It can do one thing that nothing else can. If production is too large to copy, raise the share slowly and watch time and memory. This is a capacity test with real visitors and a way back."),
      heading("Install today, switch on later"),
      text("The canary divides versions. A feature flag, a switch in the program, divides functions. The club wants to try ten free days instead of seven. The code is installed everywhere, but only some members get it:"),
      code("toolshed/flags.py", `
FLAGS = {                                  # every switch, and the day when it must be gone
    "ten_free_days": "2027-03-31",
}

def bucket(name, member) -> int:           # always the same number from 0 to 99 for one member
    return zlib.crc32(f"{name}:{member}".encode()) % 100

class Flags:
    def __init__(self, store):
        self.store = store

    def on(self, name, member) -> bool:
        assert name in FLAGS, f"unknown switch {name}"
        return bucket(name, member) < self.store.share_of(name)`),
      code("toolshed/desk.py, the one place that asks", `
free = 10 if self.flags.on("ten_free_days", loan["member"]) else FREE_DAYS
fee = late_fee(loan["taken_on"], today, free)`),
      text("The share lies in the database, so changing it needs no installation:"),
      code("Switch on for ten percent", `
$ python -m toolshed.flags ten_free_days 10
ten_free_days is on for 10 percent of the members`),
      text("The number for a member contains the name of the switch. Otherwise the same ten percent would be the guinea pigs for every trial. And if you go from 10 to 25 percent, everybody who had the function keeps it, because the test is \"smaller than\"."),
      text("Now two events that used to be one are separate. Installing is the work of the team, at any time, with all visible things switched off. Switching on is a decision of the club, on the day when the poster hangs on the wall. If the function is bad, the club switches it off within a second, and all other changes stay."),
      text("The same switch can be used to compare two ideas: half of the members get the new page, and you look which half takes more tools. This is called an A/B test. Decide the question and the length before you begin, or you will stop on the day that you like best."),
      heading("Switches rot"),
      text("Each switch doubles the number of possible programs. Ten switches are a thousand combinations, and nobody has tested them. So treat them like milk:"),
      list(
        "Ask in one place. The function `late_fee` gets a number and knows nothing about switches. If you have to build in the same question in twelve places, wait and look for a better cut.",
        "Test both positions, and test the combination that will be live tomorrow.",
        "Write down the day of its end. Our guards from lesson 4 read the list, and the first stage fails after this day:",
      ),
      code("A forgotten switch", `
switch ten_free_days should be gone since 2026-11-30`),
      list(
        "Remove the losing branch, the question and the row in the database in one commit.",
        "Take settings for settings and switches for passing things. \"This customer has bought the large plan\" is a property of the customer and no switch.",
      ),
      note("Remember also that a switch is a change of production. Write down who turned it and when, like a release. Many mysterious errors \"without any release\" are a switch."),
    ],
    check: {
      question: "The new side has had 60 requests, and 2 of them were bad. The old side has 0.5 percent bad requests. What do you do?",
      options: ["Stop, 3.3 percent is far too much", "Give it to everybody, 2 errors are nothing", "Look at the two errors, and wait for more requests before you decide by the numbers", "Move the limit to 5 percent"],
      answer: 2,
      why: "Two of 60 can be chance. The errors themselves may already tell you more than the share does, so read them while you wait.",
    },
  },
  {
    slug: "the-world-around",
    title: "The world around your program",
    summary: "Describe what your program needs from its surroundings, find changes made by hand, and test a change of the environment before you make it.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("One morning, the first member of the day saw an error page. The second one saw none, nor did anybody later. The next morning, it happened again. No release had taken place for a week."),
      code("The first visitor of the morning", `
yesterday evening:   200 200 200
after a quiet time:  502 200 200 200`),
      text("Our program was the same. The world around it had changed. Somebody had told the database to throw out silent guests, that is, connections that do nothing for a while. Our program keeps connections open, as you saw in lesson 11. The first visitor got a connection that was already dead."),
      text("An environment is everything that your program needs and does not bring along: the machine, the operating system, the database and its settings, the network, the systems of partners. Errors in it are hard to find, because everybody looks into the program first."),
      heading("Write down what must be true"),
      text("Our page of wishes is a text file with three columns: a name, a way to ask, and the right answer."),
      code("env/wanted.txt", `
# what must be true around us | how to ask | the right answer
database version          | sql show server_version_num         | 18
slow queries are written  | sql show log_min_duration_statement | 200ms
silent guests are removed | sql show idle_session_timeout       | 1min
connections               | sql show max_connections            | 100
proxy                     | docker exec cd-proxy nginx -v 2>&1  | 1.29
cash desk, real           | curl -s -o /dev/null -w %{http_code} localhost:9002/health | 200`),
      code("stages/around", `
source "$(dirname "$0")/lib.sh"
sql() { docker exec cd-db psql -U postgres -Atc "$*"; }
wrong=0
while IFS='|' read -r name how wanted; do
  [[ $name == \\#* ]] && continue
  got=$(eval "$how" < /dev/null || true); wanted=$(xargs <<< "$wanted")
  case $got in
    *"$wanted"*) echo "ok      $name" ;;
    *)           echo "WRONG   $name: \${got:-no answer}, wanted $wanted"; wrong=1 ;;
  esac
done < env/wanted.txt
exit $wrong`),
      note("`eval` runs the text of the file as commands. This is fine for a file in your own repository that is reviewed like code. Never do it with text from somebody else."),
      text("Then we changed one setting by hand, as a tired person at night would do it:"),
      code("The script notices", `
WRONG   slow queries are written : -1, wanted 200ms`),
      text("The difference between what is written down and what is real is called drift. Every change by hand creates some. It is not only that nobody knows about it. It also disappears at the next rebuild, and then an old problem comes back that somebody had solved long ago."),
      text("Tools for this job, such as Terraform or Ansible, read a description of the goal, compare it with the world, and repair the difference. The course on Terraform shows one of them. Our small script only compares. Even this is worth a lot, because it can run every ten minutes."),
      heading("First red, then green"),
      text("With this file, you can work on the environment as you work on code. We wanted the database to write down slow queries:"),
      steps(
        "Write the wish into `wanted.txt` and run the check. It must be red. If it is green, you ask the wrong question.",
        "Write the change into the script that builds the environment, and run it in the test environment. The check turns green.",
        "Run the first stage, the acceptance tests and the capacity stage against the changed world. A new database version is as dangerous as a new program.",
        "Run the same script in production.",
      ),
      code("stages/outside, two new wishes", `
for setting in "log_min_duration_statement = '200ms'" "idle_session_timeout = '1min'"; do
  docker exec cd-db psql -qU postgres -c "alter system set $setting"
done
docker exec cd-db psql -qU postgres -Atc "select pg_reload_conf()" > /dev/null`),
      text("Our morning error is a gap in step 3. The change of the second setting was made, but nobody asked: \"Which of our programs has silent connections?\" The repair is in the program. Before it lends out an open connection, it asks it a tiny question:"),
      code("toolshed/store.py, the repair", `
db = self.free.get(timeout=3)                        # wait for a free place
try:
    if db is not None and not self._alive(db):       # thrown out while it was waiting
        db.close()
        db = None
    if db is None:
        db = psycopg.connect(self.address, row_factory=dict_row, connect_timeout=3)`),
      text("After this, the first visitor got a page. The price is one more small question each time. The capacity stage showed it: 200 visits per second still work, 300 no longer do. For the club this is a good deal. Measure it for yours."),
      text("Such dead connections are a classic. Firewalls between two machines often forget connections without traffic after some minutes, and tell neither side. If something fails each morning or after each break, think of this first."),
      heading("Take control step by step"),
      text("Perhaps you have servers where many people have changed many things for years. Do not start with a great new system. Go in this order:"),
      steps(
        "Stop the bleeding: nobody changes anything by hand any more. Give those who need it a way that leaves a trace, even if it is a list at first.",
        "Make a script for the change that is needed most often, and use it everywhere, also in the test environment.",
        "Watch the world, as above, so that you see drift.",
        "Then rebuild one machine after the other from the description, the easy ones first.",
      ),
      text("Ask one question from time to time: \"If this machine burns tonight, how long do we need for a new one?\" An answer like \"Omar knows how\" is a risk with a name and holidays."),
      text("Take care of products that resist. Some old programs can only be set up by mouse. Look for a hidden command or a settings file first. If there is none, keep a complete image of the machine with a version number. And write down the hours that this product costs you each month. This list is the best argument for replacing it."),
      heading("Whose change is it?"),
      text("If a setting belongs to one program only, keep it in the repository of this program, and let it go through the same pipeline. A change in `env/` is a change like any other."),
      text("If several programs share something, such as the database server, give it its own small pipeline. Before a change goes to production, it runs the checks of all programs that use it. And write down for each program which version of the shared thing it needs."),
      text("When a stage goes red, five things can be guilty: the program, the test, the settings, the installation or the world around. Our scripts ask about the last three before the first test runs. This is why they save so much searching."),
      heading("Watch it live"),
      text("In production, the same checks go on, and others join them. Four parts belong to it: collect numbers, store them, show them, and call a person. Today, programs often send their numbers with OpenTelemetry, and Prometheus and Grafana, or a service, do the rest. More important than the tool is what you look at:"),
      list(
        "Events that must not happen: errors, restarts, a full disk.",
        "Events that must happen. No loan for an hour on a Saturday morning is an alarm, although no error was written.",
        "Values that leave their usual range, compared with the same hour of last week.",
        "Things that hang: a loan in the state `charging` for more than ten minutes. In our club this is one question to the database, `select count(*) from loan where state = 'charging'` and an age.",
        "Which version runs where since when. Draw each release as a line into every picture. Most jumps begin at such a line.",
      ),
      text("Call a person only if the person can do something now. Everything else is a picture for the morning. A phone that rings every night is soon ignored, like a red main."),
      text("How do you know what to watch? Take the risks one by one: \"The cash desk could be down.\" Then ask: how would we notice, and how fast? If the answer is \"Lea will call\", add a check."),
      text("Also decide early what the program writes into its log. A refused connection to a neighbour is a warning with the name of the neighbour and the time limit. The opening of a normal connection is a detail that is usually switched off. The worst habit is to catch an error and say nothing."),
    ],
    check: {
      question: "Everything works in the test environment. In production, one setting is different, and the installation fails. The colleague on duty changes it in production by hand, and all is well. What is still missing?",
      options: ["Nothing, the problem is solved", "A second change by hand in the test environment", "The setting in the description, a check for it, and the same way through all environments", "An email to all colleagues"],
      answer: 2,
      why: "Without this, the next rebuild brings the problem back, and test and production stay different.",
    },
  },
  {
    slug: "tables-forwards-and-backwards",
    title: "Tables that move forwards and backwards",
    summary: "Give the database a version number, move it with numbered scripts, and find out by a test which program works with which tables.",
    level: "advanced",
    minutes: 14,
    body: [
      text("A program can be thrown away and installed again. Data cannot. It is older than the program and it will outlive it. So the database is the part of a release that needs the most care, and in many teams it is the last one that is still changed by hand."),
      heading("The database knows its version"),
      text("We need three things: numbered scripts in the repository, a table in the database that remembers which of them have run, and a small program that brings both together."),
      code("The folder db", `
001_loans.up.sql             001_loans.down.sql
002_flags.up.sql             002_flags.down.sql
003_due_on_optional.up.sql   003_due_on_optional.down.sql`),
      text("Each step has a way forward, `up`, and a way back, `down`. A script that has been used somewhere is never changed again. If it was wrong, you write the next one. Otherwise two databases have the same number and different tables."),
      code("toolshed/migrate.py, the heart", `
with psycopg.connect(address, autocommit=True) as db:
    db.execute("select pg_advisory_lock(4711)")          # only one migration at a time
    db.execute("""create table if not exists schema_version
                  (number int primary key, applied_at timestamptz default now())""")
    now = db.execute("select coalesce(max(number), 0) from schema_version").fetchone()[0]
    if target is None:                                   # without an order: only forwards
        target = max(now, max(todo))
        if now > max(todo):
            print("the database is newer than this package, it stays as it is")
    while now != target:
        forward = now < target
        number = now + 1 if forward else now
        file = todo[number]
        if not forward:
            file = file.with_name(file.name.replace(".up.", ".down."))
        with db.transaction():                           # script and number, or neither
            db.execute(file.read_text())
            db.execute("insert into schema_version (number) values (%s)" if forward
                       else "delete from schema_version where number = %s", (number,))
        print(f"{now} -> {number if forward else number - 1}  {file.name}")
        now = number if forward else number - 1`),
      text("The transaction is important. PostgreSQL can undo changes of tables, too. If a script fails in the middle, neither the half change nor the number remains. In MySQL, for example, each change of a table counts at once, so there you need smaller steps. The lock makes sure that two installations at the same time do not run the same script twice."),
      text("In real projects you will use a finished tool, such as Flyway, Liquibase, or the one that comes with your framework. They work in the same way. The scripts travel inside the package, so a package always brings the tables that it needs. A test database is created in the same way as production changes: by walking all steps."),
      heading("The trap in \"just remove the column\""),
      text("The club no longer stores the day when a tool is due. It can be computed. So we remove the column `due_on`, and we remove it from the program. Two changes, one release. What could go wrong?"),
      text("In the last lesson with two sides, you saw that the old and the new program use the same database for a while. The migration comes first. At this moment, the old program still wants to write into `due_on`. And if we want to go back tomorrow, it wants to again."),
      text("We did not argue, we tested it. A script starts each program with each version of the database, takes a tool and brings it back:"),
      code("stages/matrix, which program works with which database?", `
program       db 2     db 3     db 4
1.0.26        ok       ok       BROKEN
1.0.27        BROKEN   ok       ok
1.0.28        BROKEN   ok       ok`),
      text("We replaced the digests in the first column by the versions. Read it row by row. Program 26 still uses the column. Program 27 does not use it any more. Between them lies database version 3, where the column still exists but may be empty. Both can live with it. This middle step is the bridge."),
      code("db/003_due_on_optional.up.sql", `
alter table loan alter column due_on drop not null;`),
      code("db/004_drop_due_on.up.sql", `
create table kept_004 as select id, due_on from loan where due_on is not null;
alter table kept_004 add primary key (id);
alter table loan drop column due_on;`),
      text("So the way has two releases:"),
      steps(
        "Release 27 brings database 3. During the switch, 26 and 27 both work with it. If 27 is bad, we go back to 26, and nothing has to happen to the database.",
        "We wait some days until nobody wants to go back to 26.",
        "Release 28 brings database 4. Again both sides work, now 27 and 28.",
      ),
      text("Without the bridge, there is no order that works. Tables first breaks the old program. Program first breaks the new one."),
      text("We did both releases with members at the counter and a watcher at the door, including one trip back and forth:"),
      code("Two releases that remove a column", `
1191 good, 0 bad, bad during 0.0 s, slowest good 28 ms`),
      text("The rule is short: each step of the database must fit the program before it and the program after it. New tables and new columns that may be empty always fit. Renaming, removing, \"must not be empty\" and splitting need a bridge. The course on delivery pipelines calls this pattern expand and contract: first add, then move, then remove."),
      text("You can also separate the two completely. Install the change of the tables on Tuesday, alone, and look at it for a day. Install the program on Thursday. Then you know on Wednesday that a problem comes from the tables."),
      heading("Keep the test as a stage"),
      text("The matrix is not a picture for this lesson. It is a script of 30 lines, and it belongs into the pipeline:"),
      code("stages/matrix, the loop", `
for program in $1; do
  printf '%-14s' "\${program:7:12}"
  for v in $2; do
    go --rm "$newest" python -m toolshed.migrate "$v" > /dev/null
    go -d --name cd-matrix -p 127.0.0.1:8130:8000 "$REGISTRY/toolshed@$program" > /dev/null
    curl -s --retry 20 --retry-delay 1 --retry-all-errors localhost:8130/about > /dev/null
    if try; then printf 'ok       '; else printf 'BROKEN   '; fi
    docker rm -f cd-matrix > /dev/null
  done; echo
done`),
      text("For each candidate, run two programs: the one that is live now and the candidate. Both must be `ok` with the database of the candidate. If the live one is broken, the release is refused, or you plan a pause on purpose."),
      text("Note that the script moves the database from 4 back to 2 for each new row, so the `down` scripts are tested all the time. A way back that nobody walks grows over."),
      heading("An old package meets a new database"),
      text("Our lesson 7 promised: going back means installing the old package again. We tried it with release 27 on database 4, and it crashed:"),
      code("The old package does not know step 4", `
== 2 bring the database to the version of this image
  File "/srv/toolshed/migrate.py", line 27, in migrate
    file = todo[number]
KeyError: 4`),
      text("Release 27 can work with database 4, as the matrix shows. But its migration program wanted to bring the database \"to the newest version\", and the newest version it knew was 3. It looked for a way from 4 to 3 and had no script for it."),
      text("You find the repair in the code above: without an order, the program only goes forwards. If the database is newer, it leaves it alone and says so."),
      code("After the repair", `
== 2 bring the database to the version of this image
the database is newer than this package, it stays as it is
database is at 5`),
      text("In this run, the database already had one step more than the folder that you saw above, so it says 5."),
      text("The database moves backwards only if somebody orders it, and only with the newer package, because only this one contains the way back: `python -m toolshed.migrate 3`."),
      heading("Large tables and long locks"),
      text("A step that takes 20 milliseconds with test data can stop production for minutes with 50 million rows. Three habits help:"),
      list(
        "Try each step on a copy with a real amount of data, and use a clock.",
        "Say how long a step may wait for a lock: `set lock_timeout = '3s'`. Then the step fails, and you try again later. Without a limit, it waits behind a long query, and all visitors wait behind it.",
        "Move data in small parts of some thousand rows, by a program that runs beside the normal work. Do not do it in one large change inside a migration.",
      ),
      heading("One database, many programs"),
      text("If other programs read your tables directly, you can no longer change them alone. Find out first who does. Give each program its own user in the database, and look at which user touches which table. Then offer the others something more stable than your tables: a service, or views, which are stored queries that look like tables. A view can keep the old form while the table below it changes."),
      text("Until this is done, each change needs a talk with all of them, and an environment where all programs run together against the new tables."),
    ],
    check: {
      question: "The column `phone` shall become `contact`. The old and the new program must both work during the release. What is the first step?",
      options: ["Rename the column and release the program at the same second", "Remove `phone` and add `contact`", "Add `contact`, and let the program write both and still read `phone`", "Stop all writing for a night"],
      answer: 2,
      why: "After this, the old program still finds its column. The switch of reading, the copying of old rows and the removal come in later releases.",
    },
  },
  {
    slug: "going-back-with-the-data",
    title: "Going back without losing data",
    summary: "Write ways back that keep what people have entered, know when a backup is not enough, and build data for tests that explains itself.",
    level: "advanced",
    minutes: 13,
    body: [
      text("\"If the release fails, we read the backup from last night.\" Many plans say this. Let us count what it costs. Our small database had two loans when we made the backup. Then came the release, and Ida took a rake. Then we read the backup:"),
      code("After the backup", `
$ select count(*) from loan
2`),
      text("Ida's rake is gone, but only in the computer. On a real morning, it is 300 loans. A backup is for a burning server. As the way back from a release, it is only good if nobody has written anything since."),
      heading("A way back can lie"),
      text("So we prefer the `down` scripts. But a script that runs without an error can still destroy data. Omar had asked for more time, and his loan was due on 16 March and not on the usual 9 March. The step 4 has removed the column. This is a quick way back:"),
      code("A bad 004_drop_due_on.down.sql", `
alter table loan add column due_on date;
update loan set due_on = taken_on + 7;`),
      code("What it makes", `
 member |   due_on
--------+------------
 Mina   | 2026-03-09
 Omar   | 2026-03-09
 Ida    | 2026-03-12`),
      text("All rows have a day, no error appears, and Omar will pay a fee that he does not owe. The rule: before a step destroys something, it stores it in a side table, together with the key of each row. You saw it in the last lesson, `kept_004`. The way back reads it:"),
      code("The good one", `
alter table loan add column due_on date;
update loan set due_on = kept_004.due_on from kept_004 where kept_004.id = loan.id;
drop table kept_004;`),
      code("And its result, together with the way back of step 3", `
 Mina   | 2026-03-09
 Omar   | 2026-03-16
 Ida    | 2026-03-12`),
      text("Ida's row needs a second look. She came after the step, so the side table knows nothing about her. Step 3 fills such gaps before it forbids empty fields:"),
      code("db/003_due_on_optional.down.sql", `
update loan set due_on = taken_on + 7 where due_on is null;
alter table loan alter column due_on set not null;`),
      text("Without the first line, this happens:"),
      code("Too strict", `
psycopg.errors.NotNullViolation: column "due_on" of relation "loan" contains null values`),
      text("The transaction undid the step, and the database stayed at version 3. Nothing was lost, but you would find this out at the worst moment. So a good test for a way back has three rows: a normal one, a special one like Omar's, and one that was added after the step."),
      note("A side table has a price. It holds personal data that you wanted to delete, and nobody remembers it. Write a later step that removes it, for example after two releases."),
      heading("Which way back fits?"),
      text("Ask two questions: have people written something since the switch, and can the old program live with it?"),
      steps(
        "The old program works with the new tables. Then only the visitors go back, as in lesson 13. The database stays. This is the best case, and with the bridges from lesson 16 you can nearly always have it.",
        "The old program cannot, but the data can be moved back without loss. Then go back with the `down` script of the newer package, during a short pause. Practise it before.",
        "Something cannot be translated. The new version can, for example, store two people for one loan, and the old one cannot. Then going back means losing the second person. Say so in the plan, and let the club decide before the release. Often the honest plan is: only forwards, with a few members first.",
        "For very important data, store what happened and not only the result: \"Ida took a rake at 9:14\". If you go back, you can play these events again on the old tables. This is much work. Do it only where one lost row really hurts.",
      ),
      text("And always make the backup as well. It is not the plan, it is the net below the plan."),
      heading("Data for tests: three kinds"),
      text("Now the other side of data: what do the tests work with? Sort it into three kinds, and life becomes easier."),
      list(
        "Data that one test is about: a drill that comes back two days late. The test creates it, and you can read it in the test.",
        "Data that a test needs but does not care about: that a member exists, that the drill has a name. The driver or a helper invents it.",
        "Data without which the program does not work at all: the kinds of tools, the list of towns. This belongs to the program. It comes with the migrations and is the same everywhere.",
      ),
      text("The second kind makes tests long and unreadable if it is not hidden. A small helper with defaults does it:"),
      code("A builder: only the interesting part is named", `
def a_loan(member="somebody", tool="something", days_out=3):
    return dict(member=member, tool=tool, taken_on=date(2026, 3, 2),
                returned_on=date(2026, 3, 2) + timedelta(days=days_out))

late = a_loan(days_out=9)          # the reader sees at once what matters`),
      text("If creating the data for a simple test needs 60 lines even so, listen to the test. Your program needs too much world for a small question."),
      heading("How tests keep out of each other's way"),
      list(
        "Each one gets its own room. Its own member, as in lesson 9, or its own database. In tests of the store, a transaction is a cheap room: begin, try, and undo everything at the end.",
        "Each one looks first and compares: \"one more than before\". Use this only if the first way is not possible.",
        "One test prepares the data for the next. Do not do this. If test 3 fails, tests 4 to 90 fail as well, and nobody can run test 57 alone.",
      ),
      text("There is a friendly trap: one rich world for all tests, with the family Miller, their three loans and a broken saw. In the beginning it is lovely. After a year, nobody dares to change the saw, because eleven tests count on it."),
      text("Create data through the front door, which means through the functions of the program, and not with rows written into tables. Rows that you write by hand may be in a state that the program would never create, for example a loan that is settled and has no day of return. They also break at each change of the tables. Lists for reading only are an exception."),
      heading("When you need a lot"),
      text("Some errors show themselves only with many rows. We asked for all loans of one member:"),
      code("The same question", `
        200 rows     0.1 ms
  1,500,200 rows    36   ms
  with an index      0.4 ms`),
      text("At 200 rows, nobody would have found the missing index. So the capacity stage needs a large amount of data, and a machine can write it:"),
      code("A million and a half loans in under three seconds", `
insert into loan (member, tool, taken_on, state)
select 'm' || (i % 20000), 't' || (i % 900), date '2023-01-01' + i % 1000, 'settled'
from generate_series(1, 1500000) i;
analyze loan;`),
      text("`analyze` lets the database count its new rows, so that it plans its queries well. Real data is less even than ours: one member has 400 loans, most have two. Build such an uneven group in, too, because the slow cases live there."),
      text("For people who test by hand, prepare two starting points: an almost empty one, and one with a year of life in it. You can store the database after a long run of the acceptance tests and use this as the second one."),
      heading("And production data?"),
      text("\"Let us copy production, then the tests are real.\" There are three reasons against it. Names, addresses and payments of real people do not belong on test machines and laptops, and laws say so, too. The copy is too large for quick tests. And no test can say why it needs exactly this row."),
      text("One use remains: the practice of a migration. Only real data contains the loan from 2011 with a day in the wrong century. Run the step on a copy, in an environment that is as well protected as production, under the same rules, and delete it afterwards. If you change names for this, check the result, since hidden people are easily found again by the place, the birthday and the tools they like."),
    ],
    check: {
      question: "A migration removes the column `note`. The team writes a way back that creates the column again, empty. All tests are green. What is wrong?",
      options: ["The column has another position in the table", "A way back must not create columns", "All notes are lost, and no error will say so", "The tests need more rows"],
      answer: 2,
      why: "The step has to keep the notes with their keys in a side table first. A test with one real note would have shown the loss.",
    },
  },
  {
    slug: "rebuild-while-driving",
    title: "Rebuild while the program keeps running",
    summary: "Replace a large part of a program in small steps on the main branch, and let the old and the new part be compared before you trust the new one.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The club wants a price list: a trailer shall cost more per late day than a drill. Until now, one function computes all fees. In a real shop, such a change can take six weeks and touch forty files. Where do the forty half-changed files live during these weeks?"),
      text("Many teams answer: on a branch. For six weeks, nobody sees what happens there. Then comes the merge, on the worst possible day. The larger a change is, the stronger is the wish for a branch, and the more it will hurt. So for large changes you need another way. There are four, and you can mix them."),
      heading("Four ways to stay releasable"),
      steps(
        "Cut the change into small ones, each complete in itself. First every tool gets a kind, which is only shown. Then the price list appears, with the same price for all kinds. Then the trailer gets its price. Try this first. It is hard to find the cuts, and it gets easier with practice.",
        "Hide what is not ready. The new page exists, but no link leads to it, or a switch from lesson 14 keeps it off. All its tests run each day.",
        "Put a door in front of the part and exchange what is behind it. This is the topic of this lesson.",
        "Give the part its own life as a component. The next lesson is about it.",
      ),
      text("All four have one thing in common. Main can be released every evening, although the work is not done. The word \"finished\" and the word \"releasable\" are separated."),
      heading("A door in front of the old part"),
      text("The idea is called branch by abstraction. The name is misleading, since no branch in Git is needed. You build a common door, the old part stands behind it, the new one grows beside it, and one day you change who opens."),
      text("Step 1: find the door. Which question do the others ask? Here it is: \"What does this loan cost?\" We give the old function a class with this one question:"),
      code("tariff.py, the old way behind the new door", `
def late_fee(taken, returned):                       # today: one price for everything
    return max(0, (returned - taken).days - 7) * 50


class OnePrice:
    def fee(self, tool, taken, returned):
        return late_fee(taken, returned)`),
      text("Step 2: let all callers use the door. Do this one by one, over some days if necessary. Nothing changes for the members, and all tests stay green. After each call you can release."),
      text("Step 3: write the new part beside it. It is on main and it is tested, but nobody uses it."),
      code("tariff.py, the new way", `
class PriceList:
    PRICES = {"trailer": 200}

    def fee(self, tool, taken, returned):
        days = (returned - taken).days
        return (days - 7) * self.PRICES.get(tool, 50) if days > 7 else 0`),
      text("Step 4: let both work, and trust only the old one."),
      text("Step 5: let the new part answer, for some members first."),
      text("Step 6: remove the old part, and also the comparison. If the door is no longer useful, remove it as well."),
      text("Step 6 is forgotten most often. Then a program carries two of everything for years. Write it down as a task on the day when you begin with step 1."),
      heading("Let both answer, and compare"),
      text("Step 4 is worth a closer look, because it finds what no test finds: the cases that nobody thought of."),
      code("tariff.py, both together", `
class Both:
    def __init__(self, old, new, tell=print):
        self.old, self.new, self.tell = old, new, tell

    def fee(self, tool, taken, returned):
        answer = self.old.fee(tool, taken, returned)
        try:
            other = self.new.fee(tool, taken, returned)
            if other != answer:
                self.tell(f"{tool} {taken} {returned}: old {answer}, new {other}")
        except Exception as e:
            self.tell(f"{tool} {taken} {returned}: new one failed with {e!r}")
        return answer`),
      text("The member always gets the old answer. If the new part is wrong or even crashes, only we notice. We sent 5,000 invented loans through it. This was our first version of the new part:"),
      code("The first try", `
866 of 5000 differ
drill 2026-02-16 2026-02-16: old 0, new -350
ladder 2026-07-25 2026-07-25: old 0, new -350`),
      text("We had wanted \"nothing before day seven\" and written a condition that forgot tools returned on the same day. They would have got a present of 3.50. Our tests looked at day 2, 7, 8 and 9, but not at day 0. After the repair:"),
      code("The second try", `
380 of 5000 differ
trailer 2026-06-26 2026-07-04: old 50, new 200
trailer 2026-03-09 2026-03-18: old 100, new 400`),
      text("All 380 are trailers. Now only the differences remain that the club has ordered. Read such a list with the club. Each kind of difference is either an error or a wish. Before the switch, there must be no third kind."),
      text("Three warnings about comparing:"),
      list(
        "Compare only questions, never actions. If both parts charge the card, the member pays twice. For actions, let the new part write down what it would have done.",
        "The work is done twice, so it takes more time. For a slow part, compare only every tenth request, or do it in the background.",
        "Values such as \"now\" and random numbers differ always. Ask once, and give the same value to both.",
      ),
      heading("If you find no door"),
      text("Sometimes the old part has no clear edge. Its commands are spread over the whole program like sand. Then look for a larger piece that has an edge, up to the whole page or the whole program. In front of a whole program, the door is a proxy: it sends `/loans` to the new program and all the rest to the old one, and you move one path after the other. This is how old systems are replaced without the famous big weekend."),
      text("If there is really no edge, first clean up behind the old door, in small steps with tests, until one appears. This work is not lost. The program becomes better, even if the exchange is never done."),
      text("And do not build doors in advance. A door for a second storage that nobody has ordered is a guess, and most guesses have the wrong shape. Two or three real parts behind it show you what the question must look like."),
      heading("Two habits that keep main healthy"),
      text("Push the preparing work at once. You notice that a class needs a better name before the new function can be written. This rename is a complete small change. Push it alone, today. If it sits in your large change for a week, it will collide with everybody."),
      text("And watch the hidden parts. A hidden page that nobody opens can break in silence. Let its tests run in the same stages, and look at the page yourself once a week."),
    ],
    check: {
      question: "In step 4, the new part throws an error for one loan. What does the member see?",
      options: ["An error page", "The fee of the new part without the last digit", "The old fee, as always", "Nothing, the loan is stored later"],
      answer: 2,
      why: "The old part answers, and the error of the new one is only written down. This is why real loans can be used to test the new part without risk.",
    },
  },
  {
    slug: "parts-that-fit-together",
    title: "Parts that fit together",
    summary: "Decide when a part deserves its own pipeline, compute what must be rebuilt after a change, and avoid circles and double versions.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Our tool club has grown. There is a part for fees, one for the store, one for the rules at the desk, one for reports and the website. Somebody changes the fees. Which parts have to be built and tested again? If your answer is \"all, to be sure\", you wait for half an hour each time. If it is \"only the fees\", you will be surprised on the website."),
      heading("Library or component?"),
      text("Two kinds of things go into your program that this change did not write."),
      list(
        "A library comes from others, such as our driver for PostgreSQL. You cannot change it, and it moves rarely. Take a fixed version, with a checksum, and update it on purpose.",
        "A component is written by your own people. It changes every week, and you can talk to its authors.",
      ),
      text("For libraries, there are two honest homes. You can keep the files in your repository, as we do in `vendor`. Then everything is there, also in ten years, but the repository grows. Or you can keep them in your own store for packages, which fetches them from the public one. Never let a build take \"the newest\" from the public internet. In three months, the same commit would give another program. Your own store also helps with a second question: which licences do we use, and is one of them forbidden for us?"),
      text("Remember also what sits inside your package. If a hole is found in a library that was copied into your image, an update of the server does not repair it. You have to build again."),
      heading("One pipeline, as long as possible"),
      text("\"Each part gets its own repository and its own pipeline\" sounds modern. It has a price. Today, one commit can change the fees and the website together, and one test run proves that they fit. With two pipelines, you need versions, a store, and a second place where the parts meet. Teams of twenty people have worked for years with one pipeline."),
      text("Good reasons to separate a part are:"),
      list(
        "It is used by several programs, and they do not release on the same days.",
        "Another team owns it.",
        "It needs another technology or very special tests.",
        "It almost never changes, and it costs time in each run.",
        "The whole run takes too long, although you have already split the tests and used more machines.",
      ),
      text("A bad reason is the diagram of layers. If one team owns the pages, one the rules and one the tables, each wish of the club needs three teams, three versions and a meeting. Cut by subjects, such as lending, paying, reporting. Then most wishes stay in one part. And the structure of a program tends to follow the structure of the teams. So decide about both together."),
      heading("The map of needs"),
      text("As soon as you have parts, write down who needs whom:"),
      code("parts.json", `
{
  "fees":     {"needs": [],                  "minutes": 1},
  "store":    {"needs": [],                  "minutes": 4},
  "desk":     {"needs": ["fees", "store"],   "minutes": 3},
  "reports":  {"needs": ["store"],           "minutes": 5},
  "website":  {"needs": ["desk"],            "minutes": 6},
  "toolshed": {"needs": ["website", "reports"], "minutes": 8}
}`),
      text("Such a map is a graph. The arrows have a direction, and there must be no circle. A small program can answer many questions with it:"),
      code("graph.py, the two ideas", `
def rounds(graph):                         # what can be built at the same time
    sorter = TopologicalSorter(graph)
    sorter.prepare()
    while sorter.is_active():
        ready = sorted(sorter.get_ready())
        yield ready
        sorter.done(*ready)


def affected(changed):                     # the part and everything that stands on it
    found = {changed}
    while more := {n for n in needs if needs[n] & found} - found:
        found |= more
    return found`),
      text("`TopologicalSorter` is part of Python, in the module `graphlib`. It puts things into an order in which each one comes after everything that it needs."),
      code("Two questions", `
$ python3 graph.py order
 4 min  fees  store
 5 min  desk  reports
 6 min  website
 8 min  toolshed
23 min in rounds, 27 min one by one

$ python3 graph.py affected fees
 1 min  fees
 3 min  desk
 6 min  website
 8 min  toolshed
18 min in rounds, 18 min one by one`),
      text("After a change of the fees, the store and the reports need no new build. The packages from the last run are still right. But everything above the fees must be built, up to the finished program. Tools for large repositories, such as Bazel, Nx or Gradle, work with this idea. They find the map in the code and store finished pieces."),
      text("The map also shows where time can be won. Two more machines do not help here, since the long chain from store to toolshed needs 21 minutes and each step must wait for the one before. Only a shorter chain or faster steps would help."),
      heading("The traps on the map"),
      text("A diamond: the program reaches the same part in two ways."),
      code("Two ways down to the store", `
$ python3 graph.py why toolshed store
toolshed > reports > store
toolshed > website > desk > store`),
      text("Suppose that the reports have moved on to version 5 of the store, while the desk still stands on version 4. Which one goes into the finished program? Most languages can take only one. Then one half runs with a version that it was never tested with. So keep one list with the versions for the whole program, and let the build fail if somebody brings a second one. Maven, npm and pip each have a command that prints this tree. Look at it before you search for a mysterious error."),
      text("A circle: fees need something from the website, and the website needs the fees."),
      code("After such a change", `
a circle: fees > desk > website > fees`),
      text("Now nothing can be built first. People then use last week's website to build the fees, to build the website. Do not do this for long. The cure is to find the small piece that both need and to put it into a part below them. Let the first stage run the check for circles, because on the first day the repair costs ten minutes."),
      text("A tall tower: ten parts standing on each other. A change at the bottom needs ten rounds. Prefer flat maps, where many parts stand side by side."),
      heading("Where the parts meet"),
      text("Each part with its own pipeline makes a package with a digest and a version, as in lesson 6. Then a common pipeline puts them together: take the newest good package of each part, build the program, install it, run the acceptance tests."),
      text("One sentence matters here: a part is not good because its own tests are green. It is good when it is green inside the whole. Send the result back to the team of the part. And write down the full list for each candidate, so that both questions can be answered: \"Which version of the store is in production?\" and \"In which programs is store version 5?\""),
      code("The list inside a candidate", `
toolshed 2.14   website 88   desk 41   reports 19   store 5   fees 12`),
      text("Promote the list as a whole. If somebody installs desk 42 alone, this is a new combination that nobody has tested."),
      text("If changes come faster than the common pipeline can test, do not try to test every combination. Take the newest of all each time. If it is red, go back part by part until it is green, and you know who does not fit."),
      heading("How fast do you follow others?"),
      text("When a part below you brings a new version, you have three choices:"),
      list(
        "Follow at once and automatically. You hear of problems the same day. This is right for parts of friends next door.",
        "Stay on a fixed version, and move by hand when you have time. It is quiet. But if you move only once a year, you will make a jump over 40 changes, and it will hurt.",
        "Try each new version automatically, but take it only if all is green. Otherwise stay on the last good one, and tell somebody.",
      ),
      text("The third one is the best for most cases. Tools such as Dependabot or Renovate do it for public libraries: they open a proposal for each new version, and your pipeline gives the answer. Trust decides about the rest. The more often a part has broken you, the more tests must stand between it and you."),
      text("If you own the lower part, make it easy for the others. Add new things first and remove old ones later. If you really must break something, keep the old line alive for a while, and say until when."),
    ],
    check: {
      question: "The part `store` gets a small repair. Its own tests are green. What has to happen before this repair is in production?",
      options: ["Nothing more, small repairs are safe", "Only the website has to be tested again", "Everything that stands on it is built with the new store, and the whole program passes its tests", "All parts change their version number to the same value"],
      answer: 2,
      why: "Green alone means only that the store does what its authors meant. If the others can live with it, only the joined program shows.",
    },
  },
  {
    slug: "what-a-branch-costs",
    title: "What a branch really costs",
    summary: "See in numbers why waiting makes merging harder, and use the few kinds of branches that are worth their price.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A branch is free in Git. It takes a tenth of a second to make one. The bill comes later, when the work comes together again. How large is this bill? We let a program find out."),
      text("Two teams change the same project for 20 days. There are 40 files, and each team changes four lines per day, more often in some popular files than in others. The only difference between the runs is how often the teams bring their work together. We ran each case ten times and counted the places where Git could not decide."),
      code("Two teams, 20 days, the same work", `
together every    conflicts in 20 days    on the worst day
      1 day               0.1                  0.1
      2 days              0.5                  0.5
      5 days              2.2                  1.3
     10 days              4.8                  3.0
     20 days              8.7                  8.7`),
      text("The work was the same each time. Only the waiting was different. With one meeting per day, conflicts almost disappear. With one meeting at the end, there are nearly nine, all on the same day, and this day is usually the one before the release."),
      note("This is a model and not your project. Real people talk to each other, and real changes come in lumps. But the direction is the same."),
      text("And Git counts only the conflicts that it can see. In lesson 4 you saw the other kind: a new name here, a new use of the old name there. They merge without a word, and the program is broken. This kind grows with the waiting time, too."),
      text("There is a third cost, and it is the largest one. People who know that a merge will hurt stop tidying up. A better name for a much-used function would touch forty files, and somebody's branch would explode. So the bad name stays. Branches that live long make the whole program slowly worse."),
      heading("The direction matters"),
      text("\"But we merge every day!\" Ask which way. Many teams bring main into their branch each morning. This helps the branch. It does not help anybody else, because nobody sees the work of the branch. If five teams do this, each of them gets the finished work of the others and none of the unfinished work. The five meet for the first time at the end."),
      text("Only the way to main counts as integration. If you cannot go to main because the work is not finished, take one of the four ways from the last lesson."),
      heading("Three branches worth having"),
      steps(
        "The very short one. It lives for hours, or at most a day or two, carries one small change with a review, and disappears after the merge. Most teams on GitHub and similar places work like this today. The rules: never more open branches than people, nobody starts a second one while the first waits, and reviews come before new work.",
        "The experiment. You want to know if an idea works at all. Write it quickly, learn, and throw the branch away. Then build it properly on main. The danger is the sentence \"now that it is already there\".",
        "The branch for a release. Teams that release every week do not need it. But if a customer uses version 3 and gets only repairs, while you build version 4, version 3 needs a home.",
      ),
      text("Everything else needs a very good story. The saddest story is one branch per customer. After two years, each repair must be made eleven times, and no test suite fits all of them. Put the differences into settings and switches, and give all customers the same package."),
      heading("Rules for a release branch"),
      text("Some teams freeze main for the weeks before a release: \"Only repairs, please!\" Then twenty people wait, or they hide their work in secret branches. A release branch is better. Main goes on, and the branch becomes quiet."),
      list(
        "Make it when only repairs are left to do, as late as possible.",
        "Nothing new goes in, only repairs for serious errors.",
        "Bring each repair to main at the same time. If you forget one, the error comes back in the next version, and customers do not forgive this.",
        "Do not merge the whole branch back. Take the single repairs.",
        "Never make the next release branch from this one. Always start from main. Otherwise you build a staircase, and each step drags the errors of all the lower ones with it.",
      ),
      text("Does a repair start on main or on the branch? Both are possible. Best is main first: repair there, with a test, and copy the commit to the branch with `git cherry-pick`. Then no repair can be forgotten. If the error exists only on the branch, repair it there."),
      text("Git can tell you what is missing on main:"),
      code("Which repairs are missing?", `
$ git cherry -v main release-3
- 9f5ddd7 Repair the rounding
+ fb2319a Repair a spelling mistake`),
      text("The minus means that main already has the same change. The plus means that it is missing. Compare the lines after each repair, or let a job do it every night and send the plus lines to the team."),
      text("If you release once a week or more often, you need no such branch. You repair on main, and the repair is with the users tomorrow."),
      heading("Do not promote by branches"),
      text("In some companies there is a branch `test`, a branch `staging` and a branch `production`. A change moves on by being merged from one to the next. It looks tidy. But after each merge, the program is built again, and lesson 6 has shown what this means: production gets a package that nobody has tested. The merges also drift apart. After a year, nobody can say why `staging` has 14 commits more than `main`."),
      text("Move packages from one environment to the next, not source. The board from lesson 6 answers the question \"what is where?\" better than any branch."),
      text("There is one good exception that looks similar. Some teams keep the wish \"production runs digest X\" in a small repository of its own, and a program makes the wish true. This is not a copy of the source. It is the settings file, with a history."),
      heading("If you must use a longer branch"),
      text("Sometimes there is no other way, for example because main belongs to somebody else. Then make rules before the first commit:"),
      list(
        "One person owns the branch and answers for its return.",
        "Bring main in each day, and run all tests afterwards.",
        "Take tidy-ups out of it and push them to main at once.",
        "Write the day of its end into its name or its description.",
        "Let a job try the merge to main every night, as the script from lesson 4 does. Then you know the size of the bill each morning.",
      ),
      text("And one more special case: pictures, sound and other files that Git cannot merge. If two people change the same picture, one of them loses the day. For such files, a lock makes sense, that is, a sign \"I am working on it\". Git LFS, the extension for large files, offers `git lfs lock`. For source code, locks are a relic. Early systems let only one person at a time change a file, and all others waited."),
    ],
    check: {
      question: "Five teams work on five branches. Each of them merges main into its branch every morning. After four weeks, all want to go to main. What will happen?",
      options: ["Nothing special, since all have merged every day", "Git refuses to merge five branches", "The first merge is easy, and each further one meets the work of the others for the first time", "The branches are equal by now"],
      answer: 2,
      why: "Main contained only finished work, so the daily merge showed the teams almost nothing about each other.",
    },
  },
  {
    slug: "measure-the-way",
    title: "Measure the way, not the people",
    summary: "Get useful numbers out of the ledger, find the one place that slows everything down, and avoid numbers that make a team worse.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Since lesson 6, each stage has written one line into the ledger. It was meant as a proof for a release. Now it gives us something else for free: a diary of our own work. A small program reads it."),
      code("stages/metrics", `
releases           11 on 1 day(s)
commit to members  half within 0.7 min, slowest 3.9 min
stopped or failed  2 of 13 releases, went back 13 times

stage        runs  red   half within
commit         18    1       2 s
deploy         28    0       4 s
accept         14    1       6 s
capacity        4    1      30 s`),
      text("These are the real numbers from writing this course, with its many trials of going back. What can we learn from them?"),
      heading("The first number was wrong"),
      text("When we ran the program for the first time, it said about the first stage: 16 runs, 0 red. That could not be true. We had seen it red several times. The reason was in our own script, and you can find it in lesson 8: on a failure, `stages/commit` ended before it wrote its line. The ledger knew only the good days."),
      text("This happens in many companies. The board shows 99 percent success, because the failed runs were never written down or were started again under the same number. Before you believe a number, produce the bad case on purpose and see if it is counted."),
      heading("Five numbers for the whole way"),
      text("There is wide agreement on a small set, which goes back to research with thousands of teams. It has changed a little over the years. Today it has five parts:"),
      list(
        "Change lead time: from the commit until the change runs in production.",
        "Deployment frequency: how often you release.",
        "Failed deployment recovery time: how long it takes until all is well again after a bad release.",
        "Change fail rate: the share of releases that needed help at once, such as going back or a quick repair.",
        "Deployment rework rate: the share of releases that nobody had planned, because a problem in production forced them.",
      ),
      text("The first three speak about speed, the last two about calm. Look at them together. If you only look at speed, people will rush. If you only look at calm, they will stop releasing. The surprise of the research is that good teams are better at both. Small, frequent changes are the reason for both."),
      text("The site's course on pipelines explains four of them. Here, let us rather use them. In our ledger, the first number comes from two times: the commit knows when it was made, and the release line knows when it arrived."),
      code("stages/metrics, from the commit to the members", `
for e in good:                             # each good release
    commit = first.get(e["digest"])        # the first stage of the same package
    if commit:
        born = subprocess.run(["git", "show", "-s", "--format=%ct", commit["commit"]],
                              capture_output=True, text=True).stdout
        minutes.append((when(e).timestamp() - int(born)) / 60)
print(f"commit to members  half within {st.median(minutes):.1f} min,",
      f"slowest {max(minutes):.1f} min")`),
      text("The digest connects everything. Without a fixed identity, you could not say which commit has arrived."),
      text("We print the middle value and the slowest one. One change that waited for three weeks says more than a nice average. Go and ask what happened to it."),
      heading("Look for the narrow place"),
      text("A chain of work has one narrowest place. Everything that you improve elsewhere does not help. Suppose that a team finds these times:"),
      code("An example week", `
write the change        4 hours      11 changes started
first stage             5 minutes
wait for a tester       3 days       <-- 9 changes wait here
test by hand            2 hours       6 per week
release                20 minutes`),
      text("Making the first stage twice as fast would win two minutes. Hiring a programmer would make the pile in front of the tester higher. The narrow place is the testing. Go step by step:"),
      steps(
        "Find it. Look for the pile. Work waits in front of the narrow place.",
        "Use it fully. The tester does nothing else: no meetings about other things, no setting up of machines, no testing of candidates that are already red.",
        "Let the others help it. The programmers write no more new changes than the tester can take. In the time they win, they turn tests by hand into automatic ones.",
        "Make it wider, if this is still necessary: a second tester, a second environment.",
        "Start again, since now another place is the narrowest.",
      ),
      text("Step 3 is hard to accept. Some people are not busy all the time, and it looks like waste. But changes that lie in a pile help nobody, and they grow old."),
      text("For steps that people do, let the pipeline write the beginning and the end as well. Our `approve` writes only one line. A line \"waiting since\" would show how long good candidates lie around. In most companies, waiting is far longer than working."),
      heading("Numbers that warn"),
      text("Beside the five, some small numbers tell you early that something is going wrong. Look at how they move, not at their value."),
      list(
        "How long the first stage takes. It should not grow each month.",
        "How long main stays red, and how often it is.",
        "How often a red run becomes green without any change. This counts your flaky tests.",
        "How many changes per person and week reach main. If it falls, the changes are getting larger.",
        "How many tests are skipped, how many warnings there are, how many switches are too old. The guards from lesson 4 already know some of these.",
        "How many errors were found by users, and how many by a stage.",
      ),
      text("Show them where everybody passes by: a screen in the room, the first page of the team. Three clear pictures are better than thirty. Draw releases as lines into the pictures of production, as in lesson 15."),
      heading("How numbers do harm"),
      text("Whatever you reward, you will get. Count lines of code, and the lines become short and many. Count errors that testers find, and each spelling mistake becomes its own report. Demand ten releases a day, and somebody will release ten times nothing."),
      list(
        "Do not compare teams. A program for a phone and one for a bank have different numbers for good reasons. Compare a team with itself three months ago.",
        "Do not judge a person by them. From that day on, the numbers are made up.",
        "Do not wait for a perfect tool. Ask in the next meeting: \"How long did our last three changes need, and what did they wait for?\" This gives you most of the answer today.",
        "Do not stop at the numbers. They tell you where to look. Why it is so, you learn by talking.",
      ),
      text("A good use looks like this. Every two weeks, look at the numbers for ten minutes. Pick the one place that hurts most. Try one change. Write down what you expect: \"The waiting time falls from three days to one.\" Look again after a month. If nothing has changed, undo it and try something else."),
    ],
    check: {
      question: "A team makes its first stage faster, from 6 to 3 minutes. The time from commit to production stays at 9 days. What is the best explanation?",
      options: ["The clock of the build server is wrong", "Three minutes are still too slow", "The changes spend most of the 9 days waiting somewhere else", "The team should release less often"],
      answer: 2,
      why: "A faster step helps the whole only if it is the narrow place. Look for the pile of waiting work.",
    },
  },
  {
    slug: "next-step-and-proof",
    title: "The next step and the proof",
    summary: "Find out where a team stands, weigh its risks, pick one improvement, and give an auditor proof that no sheet of paper can give.",
    level: "advanced",
    minutes: 14,
    body: [
      text("You now know about thirty things that a good team does. Your own team perhaps does six of them. If you demand the other 24 on Monday, you will get folded arms. This last lesson is about choosing the next one, and about people whose job is to ask: \"Can you prove that?\""),
      heading("Where do you stand?"),
      text("Look at six areas, one by one: building and integrating, environments and releases, tests, data, settings, and the control of releases. For each area, find the sentence that fits best."),
      code("Five steps, from the bottom to the top", `
0  by hand     each time is different, and one person knows how
1  written     there is a script for some of it, the rest is a list
2  the same    everybody uses the same automatic way, for every change
3  measured    we know the numbers and act on them
4  improving   we meet regularly and remove the next narrow place`),
      text("A team can be at step 3 with its builds and at step 0 with its data. This is normal, and it is the point of the exercise. One mark for the whole team would hide it."),
      text("Now do not take the lowest area, and do not take the one that is most fun. Take the one that hurts most. Then:"),
      steps(
        "Write down what shall be different, and how you will see it. For example: \"Anybody can install any version in test, without help, in ten minutes.\"",
        "Try it in one team, best in the one that suffers. They will be patient, since they win most.",
        "Look at the result together after some weeks. Did the sentence become true? What did it cost?",
        "Keep it, change it or drop it. Then take the next one.",
      ),
      text("Go up one step at a time. Whoever measures (step 3) before everybody uses the same way (step 2) measures chaos."),
      heading("From the symptom to the cause"),
      text("Teams name symptoms: \"Our releases are terrible.\" Four symptoms are common, and each has a small family of causes. The numbers in brackets are the lessons that help."),
      code("Symptom, and where to look first", `
releases are rare and full of errors    steps by hand, test differs from production (3, 7, 15)
the same errors come back               no tests where it matters, "done" said too early (5, 9)
main is red most of the time            first stage too slow, changes too large (4, 8, 18)
it runs here and fails there            unknown differences between machines (3, 6, 15)`),
      text("Ask \"why?\" some more times before you repair something. The release failed. Why? A setting was missing. Why? Someone added it in test by hand. Why? The script takes 40 minutes, so by hand is quicker. The repair is a faster script, not a mail that says \"please be careful\"."),
      text("Usually, there is more than one answer to a \"why\". Follow each branch that you can change. And stop if the answer is the name of a person. A person made a mistake because something made this mistake easy."),
      heading("A short list of risks"),
      text("A risk is something bad that has not happened yet. Write down the few large ones when a project starts, and look at them every two weeks."),
      code("The club's list", `
risk                                 costs     chance    weight   what we do
the card service changes its answer   4,000     30 %      1,200   daily check against the real one
the disk with the loans is lost      50,000      2 %      1,000   restore test each month
only Ines can release                 3,000     50 %      1,500   script, two others release in May
the club house has no power             200     20 %         40   nothing`),
      text("The weight is the cost multiplied by the chance. The numbers are guesses, and this is fine: we only want to know what comes first. Compare the weight with the price of the medicine. The last line would need a battery for 600. We do nothing, and we have written down that we have decided this."),
      text("Good questions to find risks: How would we notice that we are late? Who can read the error messages? When did we last build an environment from nothing? What do we have that exists only once, including people?"),
      text("The best medicine against most project risks is known to you. Bring the smallest real function to production in the first two weeks, as in lesson 2. This shows early what is impossible, and early is cheap."),
      heading("The auditor is coming"),
      text("Banks, hospitals and many others must follow rules. An auditor, that is, an independent examiner, asks things like: Who changed what? Who agreed? Was it tested? Could one person alone bring a change to production?"),
      text("The old answer was paper: forms, signatures, a handbook of 200 pages. But the handbook only says what people should do. The pipeline says what has happened, because nothing gets to production in another way."),
      text("Our ledger can answer all four questions with one search for the digest. This is the last part of one candidate:"),
      code("The ledger, shortened", `
time      stage     who                         commit    result
04:02:07  capacity  root                        948e89a   pass
04:02:07  approve   Omar: price list for April  948e89a   pass
04:02:11  release   root                        948e89a   pass`),
      text("Two weak points are easy to see. First, \"root\" is not a person. In a real pipeline, each stage has its own account, and the account of the person who pressed the button stands beside it. Second, our `approve` believes any name that you type. It is a note, not a proof. A platform with real logins must ask here. GitHub calls this \"required reviewers\" of an environment, and it can also forbid that somebody approves the run that they started."),
      text("This is the rule of four eyes: whoever wrote a change must not be the only one who lets it pass. A review by a second person before the merge does this job well and costs little, if changes are small."),
      heading("A ledger that shows its scars"),
      text("Could somebody change a line afterwards? In our file, yes, with any editor. So `note` from lesson 6 now writes one more field, `before`. It holds the checksum of the line before."),
      code("stages/audit, the idea", `
for number in range(1, len(lines)):
    seal = json.loads(lines[number]).get("before")
    if seal and seal != hashlib.sha256((lines[number - 1] + "\\n").encode()).hexdigest():
        print(f"line {number} was changed after line {number + 1} was written")
        sys.exit(1)`),
      text("We made a copy, changed a name in it, and asked again:"),
      code("The real ledger, and the forged copy", `
$ stages/audit
8 sealed lines in order, the last one is 2f2b8a1ab479cddc
$ stages/audit /tmp/forged.jsonl
line 91 was changed after line 92 was written`),
      text("Be honest about the limit. Somebody who may write the whole file can compute all the later seals again. So send the last seal each night to a place where the pipeline cannot write, or store the ledger itself with such a service. Then an old line cannot change without being seen."),
      text("There is one more hole, and it is the largest: the machine that builds. Whoever controls it can put anything into the package, and all tests and seals after it would only guard the wrong thing. So few people may enter it, it starts empty for each build, and it does only what stands in the repository. There is a public scale for this, called SLSA. At build level 1, there is a paper of origin: which source, which steps. At level 2, a hosted build service has signed it. At level 3, the service is also protected so well that one build cannot influence another or get at the key for signing."),
      heading("Changes, without fear"),
      text("Many companies have a group that must agree to each change in production. Often it meets on Thursdays and knows little about the change. The result is large, rare releases, thus more risk and not less. You will not get rid of the group by complaining. Offer it something better:"),
      list(
        "Each request carries what the group needs: what changes, for whom, which tests passed, how to go back.",
        "Agree on a class of standard changes: small, through the pipeline, tested, with a proven way back. The group agrees to the class once. Only the others go to the meeting.",
        "Show numbers each month: how many changes, how many failed, how long they waited for a yes.",
        "Let auditors and security people take part from the first month. A rule that you know early is a test. A rule that you hear about in the last week is a catastrophe.",
      ),
      text("And keep the old principle: whatever hurts, do it more often, and in smaller pieces. This was the thread through all lessons. A release each week hurts less than one per year, and so do a merge, a restore and a talk with the auditor."),
    ],
    check: {
      question: "A team has these steps: builds 3, tests 2, data 0, settings 2. Each release night fails because of the database. What should be next?",
      options: ["Builds to 4, because the team is already good at it", "All areas to 3 by the summer", "Data to step 1, with one written and tried migration script", "A new tool that measures everything"],
      answer: 2,
      why: "It is the place that hurts, and one step up is a goal that can be reached in some weeks.",
    },
  },
];
