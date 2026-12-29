import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const reliabilityEngineeringLessons: Lesson[] = [
  {
    slug: "what-reliability-costs",
    title: "What reliability costs",
    summary: "Calculate how reliable a system can be, what one step more costs, and when to stop.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A web shop is down for ten minutes. Is that bad? You cannot answer yet. For a hospital it may be terrible. For a page with holiday photos it hardly matters. This course treats reliability as something you choose, measure and pay for, like the size of a flat."),
      heading("What the word means here"),
      text("A service is reliable when people can use it, with the result they expect, when they want it. The most common number for this is availability: the part of the time, or of the requests, that went well."),
      text("A request is one question to a service, for example \"show me this page\". There are two ways to count:"),
      list(
        "By time: 30 days have 43,200 minutes. If the shop was down for 43 of them, it was available for 99.9 percent of the time.",
        "By requests: the shop got 2,000,000 requests and 2,000 failed. That is also 99.9 percent.",
      ),
      text("Counting time works for a small service that is either up or down. A large service is almost never completely down. It runs in several places, and one of them has a problem. So large services count requests. It also works for jobs in the night: a job that handled 49,900 of 50,000 lines correctly reached 99.8 percent, although it ran for only one hour."),
      heading("Counting nines"),
      text("People say \"three nines\" for 99.9 percent and \"four nines\" for 99.99 percent. Each nine more means ten times fewer failures. It does not mean ten times more money. It is often worse than that, because each step needs another kind of solution."),
      list(
        "Two nines, 99 percent: 7.2 hours down in 30 days. One server and somebody who looks after it in the morning can be enough.",
        "Three nines: 43 minutes. You need several servers, monitoring, and a person who can be called at night.",
        "Four nines: 4 minutes. A person who wakes up, logs in and thinks is too slow. The system must help itself in most cases.",
        "Five nines: 26 seconds. Even a careful update of all servers must hurt nobody.",
      ),
      heading("Chains and pairs"),
      text("Your service depends on others: a database, a login service, a payment provider. If a request needs all of them, the availabilities are multiplied. If one of two is enough, the failures are multiplied. The second rule only holds when the two fail independently of each other."),
      code("avail.py: run it with python3 avail.py", `
def serial(*parts):                 # all parts are needed
    up = 1
    for p in parts: up *= p
    return up

def either(*parts):                 # one of them is enough
    down = 1
    for p in parts: down *= 1 - p
    return 1 - down

def show(name, up):
    print(f"{name:32} {up:9.4%}  {(1 - up) * 30 * 24 * 60:6.1f} min in 30 days")

show("shop alone", 0.9995)
show("shop + 5 services of 99.9 %", serial(0.9995, *[0.999] * 5))
show("shop + 5 services of 99.99 %", serial(0.9995, *[0.9999] * 5))
show("two payment providers, 99 % each", either(0.99, 0.99))
show("the same behind a 99.9 % switch", serial(0.999, either(0.99, 0.99)))`),
      code("What it prints", `
shop alone                        99.9500%    21.6 min in 30 days
shop + 5 services of 99.9 %       99.4512%   237.1 min in 30 days
shop + 5 services of 99.99 %      99.9000%    43.2 min in 30 days
two payment providers, 99 % each  99.9900%     4.3 min in 30 days
the same behind a 99.9 % switch   99.8900%    47.5 min in 30 days`),
      text("Read the lines slowly. The shop itself is good, but five needed services make it eleven times worse. This gives a useful rule: something that you always need should have one nine more than you promise yourself. If that is impossible, the shop must be able to go on without it. It can show products without recommendations, for example."),
      text("The last two lines hold a warning. Two weak providers together are strong. But the switch in front of them is a new part that everybody needs, and now it decides the result."),
      heading("What the user cannot see"),
      text("Between your service and a person there are a phone, a wireless network and an internet provider. They fail, too, and together they usually fail more often than a good data centre. If the way to you works for 99.5 percent of the requests, nobody can feel the difference between your 99.99 and your 99.999 percent."),
      text("So \"as reliable as possible\" is a poor goal. Every hour spent on a failure that nobody notices is missing for things that people do notice."),
      heading("Is one nine more worth it?"),
      text("Suppose the shop earns 400,000 euros in 30 days, and every request is worth about the same. Going from 99.9 to 99.99 percent saves 0.09 percent of the requests. That is 360 euros in 30 days. A second data centre for 3,000 euros is then a bad purchase, if lost sales are the only damage."),
      text("The sum changes when failures cost more than one sale. Ask these questions before you decide:"),
      list(
        "Is somebody in danger, or does somebody lose money, when the service stops?",
        "Do people pay for the service, and what does a contract promise?",
        "What do they expect, and what do similar services offer?",
        "Which is worse: a few failures all the time, or one long outage a year?",
        "Are there hours when nobody needs it? Then planned work may happen there.",
      ),
      text("Not every failure is the same. A missing profile picture is a nuisance. A page that shows private data to a stranger destroys trust. In the second case it is right to switch the page off until it is repaired, although this costs availability."),
      note("A target is a lower limit and also a hint for the upper one. Far above the target, you are paying for something that nobody asked for."),
    ],
    check: {
      question: "A shop needs three services for every order, each with 99.9 percent. What is the best the shop can reach?",
      options: ["99.9 percent, because the weakest part counts", "99.99 percent, because there are three", "About 99.7 percent, because the availabilities are multiplied", "100 percent, if the shop itself has no faults"],
      answer: 2,
      why: "0.999 times 0.999 times 0.999 is about 0.997. The failures of needed parts nearly add up.",
    },
  },
  {
    slug: "a-target-that-people-trust",
    title: "A target that people trust",
    summary: "Write a target that can be measured, that fits the users, and that a team really follows.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Many teams have a page with targets that nobody reads. This lesson shows how to write one that decides something. The short names first: an SLI is a measured number, such as the share of good requests. An SLO is the target for this number. An SLA is a contract that says what happens if a promise is broken."),
      text("A quick test separates the last two. Ask: \"What happens if we miss it?\" If the answer is a refund or a lawyer, it is an SLA. If the answer is \"we change our plans\", it is an SLO."),
      heading("Begin with the person, not with the graph"),
      text("The usual mistake is to look at the graphs you already have and to put a limit on each of them. Processor load is easy to measure, but no customer has ever complained about it."),
      text("Go the other way. Write down what a person wants, then find a number that comes close:"),
      list(
        "Someone looks at a page: did it come, was it correct, was it quick?",
        "Someone stores a file: can it be read again, today and next year?",
        "Someone waits for a report: is it complete, and how old is the data in it?",
      ),
      text("Three or four numbers are enough for one service. With twenty, nobody knows which one matters. A number that has never changed a decision can go."),
      text("Measure as close to the person as you can. A server may answer in 80 milliseconds while the page needs four seconds, because a large script loads first. The server's own graph will never show that."),
      heading("An average hides people"),
      code("bursts.py: two services, 10,000 answers each", `
import random
random.seed(4)

def percentile(values, p):
    ordered = sorted(values)
    return ordered[min(len(ordered) - 1, int(len(ordered) * p / 100))]

def show(name, ms):
    print(f"{name:12} average {sum(ms) / len(ms):4.0f}  half {percentile(ms, 50):4.0f}"
          f"  90 % {percentile(ms, 90):4.0f}  99 % {percentile(ms, 99):5.0f}")

steady = [random.gauss(200, 20) for _ in range(10000)]
uneven = [random.gauss(100, 10) if random.random() < 0.95 else random.gauss(2100, 200)
          for _ in range(10000)]
show("steady", steady)
show("uneven", uneven)`),
      code("What it prints, in milliseconds", `
steady       average  200  half  200  90 %  226  99 %   247
uneven       average  205  half  101  90 %  117  99 %  2258`),
      text("Both services have nearly the same average. In the uneven one, 5 percent of the answers take about two seconds. The average does not show it, but the last column does."),
      text("The words used here: \"half 101\" means that half of the answers were faster than 101 milliseconds. This is the median. \"99 % 2258\" means that 99 of 100 answers were faster than 2,258. This is the 99th percentile. People often accept a slightly slower service that is always the same more easily than one that is usually quick and sometimes stops."),
      text("The same trap exists in time. \"On average 100 requests per second\" can mean 100 in each second, or 6,000 in one second and then a quiet minute. Always write down over how long you averaged."),
      text("Never build an average of percentiles from several servers. The result means nothing. Count how many answers fall into each range, add up the counts of all servers, and calculate the percentile from the sum."),
      heading("A target that cannot be misread"),
      text("\"The search is fast\" is a wish. A target says who measured what, where, and over which time."),
      code("slo-search.txt: a template to copy", `
Service         search of the ticket shop
Users           visitors of the web site and of the app
Good request    answer with status 200 or 404, complete within 400 ms
Not counted     wrong requests (status 400), tests by our own team
Measured at     the load balancer, last byte sent
Target          99.5 % of requests in 28 days
Second target   90 % within 150 ms (the usual visit should feel quick)
Night import    has its own target: 95 % of files within 30 minutes
Why this value  below 99 % the number of cancelled visits rose in March
Owner           team Search; next review on 1 October
If missed       see budget policy`),
      text("Some lines need a word. The status 404 means \"there is no such page\". For a search it is a correct answer, so it counts as good. The night import has other needs than a visitor: the visitor wants an empty queue, the import wants no idle minute. One common target would be wrong for both."),
      text("The line \"Why this value\" is the most forgotten one. Without it, nobody dares to change the number later."),
      heading("Which value to choose"),
      list(
        "Do not simply write down today's value. Perhaps today's value is only possible because two people repair things every night.",
        "Avoid \"always\" and \"never\". They cannot be kept, and they make the page look like advertising.",
        "Start a little too loose. Making a target stricter later is easy. Loosening it feels like a defeat.",
        "Keep a distance. If the contract says 99.5 percent, aim for 99.8 inside the team. The gap is your time to react.",
      ),
      heading("When a service is too good"),
      text("A target can also be missed from above. Suppose a small settings service promises 99.9 percent but has not failed for two years. Other teams have noticed. They have stopped preparing for its failure, because it never happens. On the day it does fail, everything fails with it."),
      text("A few teams answer this in a surprising way: they switch such a service off for some minutes in a planned and announced test. Whoever breaks has found a hidden dependency on a quiet Tuesday morning and not at night. Do this only when the target has room for it, and with a switch to stop at once."),
      text("Is that too much for you? Then at least say the promise loudly. Write next to the address of the service: \"We promise 99.9 percent. Plan for the rest.\""),
    ],
    check: {
      question: "Two services have the same average answer time. Why is this not enough to call them equally good?",
      options: ["Averages are always wrong", "A few very slow answers can hide behind many quick ones", "The average only works for more than a million requests", "One of them may use another programming language"],
      answer: 1,
      why: "The average mixes all answers. Percentiles show what the slowest part of the users gets.",
    },
  },
  {
    slug: "the-budget-as-a-contract",
    title: "The error budget as a contract between people",
    summary: "Turn a target into a budget, keep a ledger of it, and agree in advance what happens when it is empty.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Two groups work on the same service. One is praised for new features. The other is praised for quiet nights. Each change makes the first group happy and the second one nervous. So they argue about every release, and whoever speaks louder wins. An error budget ends this argument with a number."),
      heading("The idea in one sum"),
      text("The target says how much must go well. The rest is allowed to go wrong. With a target of 99.9 percent and 40,000,000 requests in 30 days, 0.1 percent may fail. That is 40,000 requests. This is the budget."),
      text("Nobody likes failures. But they come from useful things, too: a new version, an experiment, a move to new machines. The budget says how much of that you can afford this month. While something is left, the team may take risks. When it is gone, stability comes first."),
      text("The number must come from a source that belongs to neither side: the monitoring. If it says that 9,700 requests failed on Tuesday, there is nothing to discuss about Tuesday."),
      heading("Keep a ledger"),
      text("The sum at the end of the month is not enough. You want to know early how fast the budget goes, and who spends it. A small program does it. The numbers belong to an invented shop."),
      code("ledger.py", `
target = 0.999
requests = 40_000_000                       # expected in 30 days
budget = requests * (1 - target)

events = [                                  # day, failed requests, cause
    (2, 3_100, "release"), (6, 900, "network"), (9, 11_800, "settings"),
    (13, 2_400, "release"), (17, 6_200, "database"), (21, 9_700, "release"),
]
background = 180                            # failures on a normal day

used, by_cause, failed = 0, {}, dict()
for day, count, cause in events:
    failed[day] = failed.get(day, 0) + count
    by_cause[cause] = by_cause.get(cause, 0) + count
for day in range(1, 31):
    before = used
    used += background + failed.get(day, 0)
    for mark in (0.5, 0.75, 1.0):
        if before < mark * budget <= used:
            print(f"day {day:2}: {mark:4.0%} of the budget used")
print(f"end of month: {used / budget:.0%} of {budget:,.0f}")
for cause, count in sorted(by_cause.items(), key=lambda x: -x[1]):
    print(f"  {cause:10} {count / budget:4.0%}")
print(f"  {'background':10} {30 * background / budget:4.0%}")`),
      code("What it prints", `
day 13:  50% of the budget used
day 21:  75% of the budget used
end of month: 99% of 40,000
  release     38%
  settings    29%
  database    15%
  network      2%
  background  13%`),
      text("The table is worth more than the total. Changes of settings happened once and cost 29 percent. Perhaps settings go to all servers at once, while new versions go out slowly. This is the place to work on."),
      text("The background costs 13 percent. These are the few failures that happen every day. They look harmless, but they are part of the bill, too."),
      heading("Write the rules before you need them"),
      text("A budget without consequences is only a graph. The rules are agreed while everything is quiet, and both sides sign them. On a bad day, nobody then has to be the enemy."),
      code("budget-policy.txt: a template to copy", `
Service           ticket shop, target 99.9 % of requests in 30 days
Agreed by         product lead, team lead, on-call lead; valid from 1 March

More than 50 % left    normal work. The team decides alone about releases.
25 to 50 % left        releases only with a tested way back, not on Friday.
                       One person works on the largest cause in the ledger.
0 to 25 % left         only small changes. Large ones wait.
Empty                  only repairs, security fixes and work on reliability,
                       until 7 days in a row are within the target.

One event over 20 %    always gets a written review with actions.
Not our fault          failures of others count as well. We chose them.
Exception              product lead and on-call lead together, in writing,
                       with a date on which it ends.
Review of this page    every quarter, or after two exceptions.`),
      text("Three lines need an explanation."),
      text("Steps are better than one hard stop. If everything is allowed until the last request is spent and nothing after it, teams hurry just before the end and then stand still. Slowing down early feels less like a punishment."),
      text("Failures of others count as well. A broken network cable is not the fault of the team. But the users do not care who is guilty, and less risk is right in a month that was already bad. It also makes the question interesting whether one network is enough."),
      text("Security fixes are always allowed. A budget that keeps a known hole open would do damage."),
      heading("What changes in the discussions"),
      text("With a budget, the developers become careful by themselves. They want their release at the end of the month. So they ask for better tests and smaller steps, without anybody telling them to."),
      text("The other direction works as well. If 90 percent of the budget is left every month, the service is too careful. Release more often, stop a tiring manual check, or make a planned test of a failure. If nothing of this is wanted, discuss the target."),
      text("Sometimes the budget is empty each month although everybody does good work. Then there are two honest ways: invest in stability, or lower the target and tell the users. The dishonest way is to look away."),
      note("The budget only works if somebody may really stop a release. If the director always decides against it, remove the policy. A rule that nobody follows teaches people to ignore rules."),
    ],
    check: {
      question: "The internet provider had an outage and used 40 percent of the budget. The developers say it was not their fault. What is right?",
      options: ["The provider's part is taken out of the count", "The budget is doubled for this month", "Nothing changes, because no code was changed", "It counts, and the rest of the month is done more carefully"],
      answer: 3,
      why: "The users saw the failures. The budget measures their experience and not guilt.",
    },
  },
  {
    slug: "alarms-tested-on-paper-outages",
    title: "Alarms tested on paper outages",
    summary: "Replay invented outages against your alarm rules, and see which rule is late, silent or too loud.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("An alarm rule looks fine on the day it is written. Whether it works, you learn in the next outage, at night. There is a better way: invent some outages, replay them minute by minute against the rule, and read what would have happened. This lesson does it with a small program."),
      heading("What a good alarm does"),
      text("You can judge every rule by four questions:"),
      list(
        "Does it ring when it should? A rule that misses a real outage is dangerous.",
        "Is it quiet otherwise? A rule that rings for nothing teaches people to turn over in bed.",
        "How much damage was done before it rang?",
        "How long does it ring after the end? A bell that rings for another hour covers the next problem.",
      ),
      text("You cannot win all four at once. A quick rule sees little data and is easily fooled. A calm rule needs time. So the first step is to know what your rule trades away."),
      heading("Two words: window and burn rate"),
      text("A window is the time over which a rule looks back, for example the last 5 minutes. The burn rate says how fast the error budget is being used. Burn rate 1 means: at this speed the budget lasts exactly for the 30 days. Burn rate 10 means it is gone after 3 days."),
      text("With a target of 99.9 percent, 0.1 percent of the requests may fail. If 1 percent fail, the burn rate is 10."),
      text("The well-known set of rules uses pairs of windows. The long window proves that the problem is serious. The short window proves that it is still going on. The rule rings only while both are above the limit."),
      heading("The replay"),
      code("alarms.py", `
BUDGET = 0.001                              # target 99.9 %
MONTH = 30 * 24 * 60                        # minutes

outages = {                                 # start minute, length, share of failures
    "all fail, 12 min":      (5000, 12, 1.0),
    "5 % fail, 3 hours":     (5000, 180, 0.05),
    "0.5 % fail, 2 days":    (5000, 2880, 0.005),
    "tiny blip, 1 min":      (5000, 1, 0.3),
}
rules = {                                   # (long window, short window, burn rate)
    "one 5 min window":  [(5, 5, 10)],
    "one 1 h window":    [(60, 60, 14.4)],
    "pairs: wake":       [(60, 5, 14.4), (360, 30, 6)],
    "pair: ticket":      [(4320, 360, 1)],
}

def replay(outage, rule):
    start, length, share = outage
    bad = [0.0] * (MONTH + 1)               # sum of failures up to each minute
    for m in range(MONTH):
        bad[m + 1] = bad[m] + (share if start <= m < start + length else 0.0002)
    burn = lambda now, window: (bad[now] - bad[now - window]) / window / BUDGET
    ringing = [now for now in range(4320, MONTH + 1)
               if any(burn(now, a) >= r and burn(now, b) >= r for a, b, r in rule)]
    if not ringing: return "silent"
    first, last = ringing[0], ringing[-1]
    spent = (bad[first] - bad[start]) / (MONTH * BUDGET)
    longer = last - start - length
    return f"after {first - start:4} min, {spent:5.1%} spent, rings {longer:4} min longer"

for name, outage in outages.items():
    print(name)
    for title, rule in rules.items():
        print(f"  {title:17} {replay(outage, rule)}")`),
      text("The list `bad` holds running sums, so the failures of any window are one subtraction. A normal day has 0.02 percent failures. All four outages start at minute 5,000."),
      code("What it prints", `
all fail, 12 min
  one 5 min window  after    1 min,  2.3% spent, rings    4 min longer
  one 1 h window    after    1 min,  2.3% spent, rings   59 min longer
  pairs: wake       after    1 min,  2.3% spent, rings   29 min longer
  pair: ticket      after    4 min,  9.3% spent, rings  359 min longer
5 % fail, 3 hours
  one 5 min window  after    1 min,  0.1% spent, rings    4 min longer
  one 1 h window    after   18 min,  2.1% spent, rings   42 min longer
  pairs: wake       after   18 min,  2.1% spent, rings   26 min longer
  pair: ticket      after   70 min,  8.1% spent, rings  354 min longer
0.5 % fail, 2 days
  one 5 min window  silent
  one 1 h window    silent
  pairs: wake       silent
  pair: ticket      after  721 min,  8.3% spent, rings  299 min longer
tiny blip, 1 min
  one 5 min window  after    1 min,  0.7% spent, rings    4 min longer
  one 1 h window    silent
  pairs: wake       silent
  pair: ticket      silent`),
      heading("Read the result"),
      text("The single short window is the fastest, and it stops soon. But it rings for the tiny blip, too. That blip used 0.7 percent of the budget and was over before anybody could open a laptop. If this happens three times a week, people stop trusting the bell."),
      text("The single long window ignores the blip. Its weakness is the end: it still rings 59 minutes after the total outage, because the bad minutes stay in the window. During this hour you cannot see from the alarm whether your repair worked."),
      text("The pairs wake people for both real outages and ignore the blip. They become quiet earlier than the long window, but not at once: the pair with 6 hours and 30 minutes goes on ringing until the bad minutes have left its short window."),
      text("The slow leak is the most interesting case. Only 0.5 percent of the requests fail, for two whole days. No rule that wakes people sees it. In the end this leak uses more than 30 percent of the month's budget. The ticket rule finds it after 12 hours. That is early enough, because a leak like this needs a person tomorrow morning and not at three o'clock."),
      note("A silent rule is not always wrong. Ask what else would catch this case. If the answer is \"a customer\", you have found a gap."),
      heading("Rules with few requests"),
      text("The replay calculates with shares. In a small service, shares lie. If 10 requests came in the last hour and one failed, 10 percent failed, and the burn rate is 100. Nobody should get up for one request."),
      list(
        "Ask for a smallest number, for example: ring only if at least 20 requests failed.",
        "Or send your own test requests every minute, so that there is always something to count.",
        "Or use longer windows and accept that you hear of a problem later.",
      ),
      text("Be careful with the first way: write down that during a quiet night a total outage may not reach 20 failures."),
      heading("Four questions before a rule may wake somebody"),
      steps(
        "Do users feel it now, or will they feel it within hours? A full disk in four hours is a yes.",
        "Can the person do something about it, and does it have to be now?",
        "Does it need a thinking person? If the answer is always \"restart it\", a program should do that, and a ticket should ask for the real cause.",
        "Does somebody else already get woken by the same event?",
      ),
      text("If one answer is wrong, the rule belongs into the ticket list or onto a graph. Alarms by mail are the worst place. Soon there are hundreds, a filter moves them away, and the important one goes with them."),
      text("Sometimes a team drowns in alarms of a service that is known to be weak. Then it can be right to lower the target for a limited time, in writing, and to switch off the noisy rules. The hours that you win go into the repair. Without the repair, this is only hiding."),
      heading("Test your real rules, too"),
      text("The program above tests the idea. Your monitoring system reads other files, and a typing error there is easy to miss. Prometheus has a test command for this, `promtool test rules`. You write down a made-up series of values and the alarms that you expect at a certain minute. Run it with every change of the rules, like any other test."),
      text("Once in a while, test the whole way as well: does the phone really ring? A rule can be perfect while the telephone number belongs to a colleague who left last year."),
    ],
    check: {
      question: "The long window alone catches real outages and ignores the blip. What does the added short window give you?",
      options: ["It finds slow leaks earlier", "It makes the budget larger", "The alarm ends sooner after the problem is over", "It replaces the target"],
      answer: 2,
      why: "The long window still contains the bad minutes after the repair. The short one is soon clean, and both must be above the limit.",
    },
  },
  {
    slug: "toil-and-automation-with-limits",
    title: "Toil, and automation with limits",
    summary: "Measure work that comes back every week, automate it step by step, and stop a tool from destroying everything.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Somebody restarts a stuck program every Monday. Somebody creates 30 accounts by hand. Each task is small, and nobody complains. Then the service doubles, the tasks double, and one day the team does nothing else. This kind of work has a name: toil."),
      heading("What is toil, and what is not"),
      text("Work is toil when most of these points are true:"),
      list(
        "A person does it by hand. Starting a script by hand counts as well.",
        "It comes back again and again.",
        "A machine could do it.",
        "It is a reaction to something and not part of a plan.",
        "Afterwards the service is no better than before.",
        "It grows with the number of users or servers.",
      ),
      text("Unpleasant is not the same as toil. Cleaning up 200 old alarm rules is boring, but the service is better afterwards. Meetings and holiday forms are not toil either. They are the normal cost of working together."),
      text("Be careful with the sentence \"this needs human judgement\". If an alarm rings four times a day and each time somebody has to think hard, the thinking may be real. But a better design would not ask the question at all."),
      heading("Write it down for two weeks"),
      text("Nobody can say from memory how much toil there is. Ask everybody to keep a short list for two weeks. Count the time of the hands and not the waiting time."),
      code("toil-sheet.txt: a template with example lines", `
task                     times/week  minutes  hours/week  grows with   idea
restart of the exporter       9         10        1.5      customers    fix memory leak
new customer accounts        30          6        3.0      customers    form for sales team
check of the backup mail      7          5        0.6      servers      restore test, alarm
certificates by hand          1         90        1.5      servers      renew by a program
sum                                               6.6`),
      text("Now a decision is easy. Begin with what costs many hours and also grows. Often the best answer is not a script. The account form lets the sales team help itself, and a repaired memory leak makes the restart disappear."),
      text("A widely used limit is that at most half of the working time goes into such work, averaged over some months. Above it, the team has no time left to improve anything, and the share only grows."),
      heading("Five steps of automation"),
      steps(
        "A person follows written steps.",
        "A person starts a private script. It helps one person and gets old quietly.",
        "The team has one shared tool, with review and tests.",
        "The tool is part of the product and is delivered and tested with it.",
        "The system notices the situation itself and needs no tool.",
      ),
      text("The third step is a big win, because everybody now does the task in the same way, and a mistake is repaired once for all. The fourth is often better still. A tool that lives far away from its product is forgotten when the product changes. The people who own the product should own its tool, too."),
      text("Rare tasks are the most dangerous ones. A script for moving to the second data centre that ran last in spring will probably not work in autumn. Either run it every month on purpose, or do not count on it."),
      heading("The empty filter"),
      text("Automation makes good things fast. It does the same for mistakes. The next program plays with a tool that wipes the disks of old servers before they are sold. A list of servers comes from a query. One day the query fails and returns an empty text."),
      code("wipe.py", `
fleet = {f"server-{n:03}": {"rack": f"r{n % 20}", "users": n % 50 != 0} for n in range(400)}

def careless(rack):
    """An empty filter means: everything."""
    return [name for name, s in fleet.items() if not rack or s["rack"] == rack]

class Refused(Exception): pass

def plan(rack, most=0.05):
    """Say what would happen. Change nothing."""
    if not rack:
        raise Refused("no rack given; an empty filter selects nothing")
    chosen = [name for name, s in fleet.items() if s["rack"] == rack]
    if not chosen:
        raise Refused(f"rack {rack!r} is unknown")
    busy = [name for name in chosen if fleet[name]["users"]]
    if busy:
        raise Refused(f"{len(busy)} of {len(chosen)} still serve users, e.g. {busy[0]}")
    if len(chosen) > most * len(fleet):
        raise Refused(f"{len(chosen)} servers are more than {most:.0%} of the fleet")
    return chosen

def wipe(name):
    """Safe to repeat: a second run finds nothing to do."""
    if fleet[name].get("wiped"): return "nothing to do"
    fleet[name]["wiped"] = True
    return "wiped"

rack = ""                                   # a query failed and returned an empty text
print("careless:", len(careless(rack)), "servers would be wiped")
for attempt in ("", "r99", "r3"):
    try: print("plan:", len(plan(attempt)), "servers")
    except Refused as why: print(f"refused {attempt!r}: {why}")
for name in fleet:                          # drain rack r3 first
    if fleet[name]["rack"] == "r3": fleet[name]["users"] = False
chosen = plan("r3")
print("plan:", len(chosen), "servers")
print("first run: ", {wipe(name) for name in chosen})
print("second run:", {wipe(name) for name in chosen})`),
      code("What it prints", `
careless: 400 servers would be wiped
refused '': no rack given; an empty filter selects nothing
refused 'r99': rack 'r99' is unknown
refused 'r3': 20 of 20 still serve users, e.g. server-003
plan: 20 servers
first run:  {'wiped'}
second run: {'nothing to do'}`),
      text("In the function `careless`, an empty rack means \"all\". This is comfortable for a search page and terrible for a tool that deletes. Events like this one have really happened, with thousands of servers."),
      heading("Six limits for every tool that destroys"),
      list(
        "Empty selects nothing. Whoever wants everything must say so in a different and longer way.",
        "First a plan, then the action. The plan shows names and numbers and changes nothing.",
        "Look at the real state. Do not guess from a side sign, such as \"the first disk is unused, so the machine must be new\". Ask whether it still serves users.",
        "Limit the amount. Never more than 5 percent of the fleet in one run, and with a pause between groups, so that a person can still press stop.",
        "Make it safe to repeat. A run that breaks off in the middle will be started again. The second run must find out what is already done.",
        "Leave a trail: who started it, with which values, what was done.",
      ),
      text("One more limit concerns rights. The tool gets only the rights for its task. It may ask a small service \"wipe this server\", and that service checks the rules again. A tool that can log in everywhere as an administrator can also break everything."),
      heading("The price of comfort"),
      text("The better the automation, the less people practise. After two quiet years, nobody remembers how to move the traffic by hand, and that is the day on which the tool fails. So plan short exercises: once per quarter, do the task without the tool, on a test system or with one single server."),
    ],
    check: {
      question: "A tool deletes old test databases by name pattern. The pattern comes from a settings file. What is the most important protection?",
      options: ["A faster server for the tool", "It refuses an empty or very wide pattern and shows a plan first", "A mail to everybody after the deletion", "A comment in the settings file"],
      answer: 1,
      why: "An empty pattern often matches everything. The tool must refuse it before it does anything, and a plan lets a person see the number.",
    },
  },
  {
    slug: "a-rota-people-can-live-with",
    title: "An on-call rota that people can live with",
    summary: "Calculate team size, load and answer times for on-call duty, and see when a rota is too heavy or too light.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("On call means: this week, you are the one whom the alarm may wake. A rota is the plan that says who is on call when. Many teams copy a rota from somewhere and are surprised when good people leave. You can check with simple sums whether a rota is healthy."),
      heading("How fast must somebody answer?"),
      text("Begin with the target of the service. With 99.99 percent, a quarter of a year allows 13 minutes of total outage. If the person needs 15 minutes to reach a laptop, one event breaks the target. So either somebody can react within 5 minutes at any hour, or the system must help itself, or the target is wrong."),
      text("With 99.9 percent, a quarter allows 130 minutes. Then 30 minutes until the first reaction may be fine."),
      text("Write down the answer time and what it means in daily life. Five minutes means a laptop in the bag at all times, no cinema and no long bath. This is a real cost, and it should be paid for with money or free time. A limit on this payment is good for everybody, because nobody then takes over too many weeks for the money."),
      heading("First and second person"),
      text("Many teams have two seats. The first person gets the alarm. The second one gets it if the first does not confirm within some minutes, and helps with large problems. Other teams give the second person the quieter work, such as tickets and releases."),
      code("rota.py", `
def share(people, seats):                   # seats: first + second person = 2
    return seats / people

print("people   with 1 seat   with 2 seats")
for people in (4, 6, 8, 12):
    print(f"{people:4} {share(people, 1):12.0%} {share(people, 2):14.0%}")

def week(events, hours_each, tickets, minutes_each):
    work = events * hours_each + tickets * minutes_each / 60
    return work, work / 40

for name, numbers in {"calm": (3, 3, 20, 20), "busy": (9, 4, 60, 20)}.items():
    hours, part = week(*numbers)
    print(f"{name}: {hours:.0f} hours of work in the week on call, {part:.0%} of 40 hours")`),
      code("What it prints", `
people   with 1 seat   with 2 seats
   4          25%            50%
   6          17%            33%
   8          12%            25%
  12           8%            17%
calm: 16 hours of work in the week on call, 39% of 40 hours
busy: 56 hours of work in the week on call, 140% of 40 hours`),
      text("The first table shows the share of weeks in which one person is on duty. One of eight is really 12.5 percent; the program rounds. A good upper limit is a quarter. With two seats this needs eight people. If you have only six, a second team that knows the service can take the second seat."),
      text("Four people with two seats are on duty every second week. That works for a month in an emergency. It does not work for a year."),
      heading("Count events, not alarms"),
      text("The second part of the program counts work. An event is everything that has the same cause, even if it produced nine alarms. Finding the cause, repairing and writing it up takes several hours, often more than people guess. In the example, a calm week has 3 events with 3 hours each and 20 small tickets."),
      text("In the busy week the work does not fit into the week. Then tired people make quick repairs, the causes stay, and the next week is just as bad."),
      list(
        "Not more than two events in a 12-hour shift. A third one means that the first two are not finished properly.",
        "On most shifts nothing should happen. If something happens every day, it is no longer an emergency but a broken part.",
        "One event should cause about one alarm. Ten alarms at once hide the important one.",
      ),
      text("Put these numbers into a report each quarter, and show it to the person who decides about new features. A number like \"9 events last week, and we have time for 4\" is stronger than \"we are tired\"."),
      heading("Nights"),
      text("Night work harms health. If the company has offices far apart, two teams can share the day: each one is on duty while the sun is up. Each of the two teams should still have about six people, because holidays and illness do not disappear."),
      text("If there is only one office, do not let small problems ring at night. A rule may only wake somebody if waiting until eight o'clock would hurt users."),
      heading("Too quiet is a danger, too"),
      text("Suppose twelve people share a service that has one event in three months. Most of them have not touched the live system for a year. When something happens, one person is far too sure and the other does not dare to do anything."),
      text("Everybody should be on duty once or twice in a quarter. In between, play: once a month somebody tells an old event step by step, and a colleague says what they would look at and do. This takes 40 minutes and shows which knowledge is missing."),
      heading("Being calm at three o'clock"),
      text("Under stress, people decide fast and follow habits. If an alarm had the same cause three times, the brain will choose this cause the fourth time as well, without looking. The best help is a good situation around the person:"),
      list(
        "It is always clear whom to call next, and calling is never a sign of weakness.",
        "There are written first steps for each alarm.",
        "Afterwards, the question is what was missing in the system and not who was stupid.",
      ),
      code("handover.txt: a template for the end of a shift", `
From / to            Mira to Jon, Monday 10:00, by phone
Still open           slow import since Saturday, ticket 412, wait for the vendor
Changed by hand      import workers 4 to 8 on Saturday, must go back on Wednesday
Switched off         alarm "import late" until Wednesday 12:00
Expect this week     new version on Tuesday, holiday traffic on Thursday
Rang without need    disk alarm on the test server, twice; rule must be changed`),
      text("The line \"Changed by hand\" is the one that is missed most. A repair that nobody remembers becomes a riddle a month later."),
      heading("When it stays too much"),
      text("If the limit is broken for a quarter, the team must do something real: remove noisy rules, take a person out of projects to repair the main cause, or give a part of the duty back to the developers of the service until it is calm again. This last step is rare, but it must be possible. Otherwise, the people who cause the noise never hear it."),
    ],
    check: {
      question: "A team of five people has two seats per week, and somebody wants to add a third seat. What does the calculation say?",
      options: ["Good, because three people are safer than two", "It makes no difference if nothing happens", "Five people are enough for four seats", "Each person would be on duty in 60 percent of the weeks, far above a quarter"],
      answer: 3,
      why: "Seats divided by people is 3 / 5. Already two seats give 40 percent, so the team is too small for the plan it has.",
    },
  },
  {
    slug: "changes-in-small-doses",
    title: "Changes in small doses",
    summary: "Work out how large and how long a first step must be, so that a fault shows itself before it reaches everybody.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Most outages begin with a change: a new version, a new setting, a new list. Systems that nobody touches usually go on running. You cannot stop changing, so you change in doses. A few servers get the new version first, and you watch them. This first group is often called the canary."),
      text("But how small may the dose be, and how long do you watch? Many teams choose \"one percent for an hour\" because it sounds careful. Whether it finds anything can be calculated."),
      heading("Will the first step see the fault?"),
      code("canary.py", `
def chance(requests, share, one_in, needed=3):
    """Chance to see at least \`needed\` failures among the canary's requests."""
    n, p = int(requests * share), 1 / one_in
    miss, term = 0.0, (1 - p) ** n
    for k in range(needed):
        miss += term
        term *= (n - k) / (k + 1) * p / (1 - p)
    return 1 - miss

hour = 200_000                              # requests in one hour
print("one fault in     0.1 % 1 h     1 % 1 h     1 % 24 h    10 % 24 h")
for one_in in (100, 10_000, 1_000_000):
    row = [chance(hour * h, s, one_in) for s, h in ((.001, 1), (.01, 1), (.01, 24), (.1, 24))]
    print(f"{one_in:>9,}  " + "".join(f"{x:12.0%}" for x in row))
print()
for name, share in (("everyone at once", 1.0), ("1 % first", 0.01)):
    per_second = 1000 * share / 100                   # one request in 100 hits the fault
    noticed = 50 / per_second                         # the alarm wants 50 errors
    hurt = per_second * (noticed + 300)               # people need 5 minutes to go back
    print(f"{name:17} noticed after {noticed:4.0f} s, failed requests {hurt:5.0f}")`),
      code("What it prints", `
one fault in     0.1 % 1 h     1 % 1 h     1 % 24 h    10 % 24 h
      100           32%        100%        100%        100%
   10,000            0%          0%         86%        100%
1,000,000            0%          0%          0%          1%

everyone at once  noticed after    5 s, failed requests  3050
1 % first         noticed after  500 s, failed requests    80`),
      text("The service gets 200,000 requests an hour. The function asks: how likely is it to see at least three failures? One failure can be chance, three make somebody look."),
      text("A fault that hits every hundredth request is found by one percent of the traffic in an hour. A fault that hits one request in 10,000 is not. It needs a day. The very rare fault passes every step and will be found by a user. That is no reason to skip the steps. It tells you what they can do and what they cannot."),
      text("The last two lines show why the first step is worth it. If all users get the bad version, the alarm comes sooner, because there are more failures. But people need five minutes to go back, and by then 3,050 requests have failed. With one percent it is noticed later, and still only 80 failed."),
      heading("Steps that make sense"),
      text("A common plan multiplies the share by ten: 0.1 percent, 1 percent, 10 percent, everything, with a day between the steps. Each step gives ten times more to see. Small services cannot use this. With 500 requests a day, one percent is five requests. Then use one complete server for longer, or test with recorded requests."),
      list(
        "Change the kind of place as well. Do not take only servers from one city, because other cities have other users and other networks.",
        "Choose the first users by a fixed rule, for example a hash of the user number. Otherwise a person sees the old and the new page in turn.",
        "Include quiet and busy hours. A fault in the evening rush does not show at ten in the morning.",
        "Compare the new group with an equally large group of old servers in the same hour. Do not compare with yesterday.",
      ),
      text("Some faults get worse faster than the traffic grows. A version that writes damaged data hurts people later, who may use an old server. If failures appear outside the new group, stop at once and look at the data. Going back to the old version does not repair damaged data."),
      heading("Settings are changes, too"),
      text("A new version goes through tests and steps. A setting is often changed by hand in one minute, for all servers at once. That is the wrong way round, because a setting can do the same damage."),
      text("Treat them the same way. Keep them in version control. Have a second person look at them. Roll them out in steps. Never say \"this one is harmless, we skip the first step\". The judgement \"harmless\" is exactly what the step should test."),
      text("In addition, let the program protect itself. A program that is running well with old settings should not throw them away for new ones that look impossible."),
      code("config.py: keep the old settings when the new ones are strange", `
import json

class Keep(Exception): pass

def load(text, running):
    """Return the new settings, or raise and let the old ones run on."""
    try: new = json.loads(text)
    except ValueError as error: raise Keep(f"not readable: {error}")
    if new.get("count") != len(new.get("blocked", [])):
        raise Keep("the list does not have the length that it names")
    if len(new["blocked"]) < 0.7 * len(running["blocked"]):
        raise Keep(f"list shrinks from {len(running['blocked'])} to {len(new['blocked'])}")
    if any(entry.strip() in ("", "/", "*") for entry in new["blocked"]):
        raise Keep("one entry would block everything")
    return new

running = {"count": 5, "blocked": ["/a", "/b", "/c", "/d", "/e"]}
def text(entries, count=None):
    return json.dumps({"count": len(entries) if count is None else count, "blocked": entries})
attempts = {
    "one more":  text(["/a", "/b", "/c", "/d", "/e", "/f"]),
    "cut off":   text(["/a", "/b", "/c", "/d", "/e"])[:30],
    "lost rows": text(["/a", "/b"], count=5),
    "empty":     text([]),
    "too wide":  text(["/a", "/b", "/c", "/d", "/"]),
}
for name, content in attempts.items():
    try: print(f"{name:10} accepted, {len(load(content, running)['blocked'])} entries")
    except Keep as why: print(f"{name:10} old settings stay: {why}")`),
      code("What it prints", `
one more   accepted, 6 entries
cut off    old settings stay: not readable: Expecting value: line 1 column 31 (char 30)
lost rows  old settings stay: the list does not have the length that it names
empty      old settings stay: list shrinks from 5 to 0
too wide   old settings stay: one entry would block everything`),
      text("Keeping the old settings needs an alarm. Otherwise a server runs for weeks with an old list, and nobody knows."),
      heading("The same package, the same result"),
      text("Going back only works if you still know what ran before. Three habits help:"),
      steps(
        "Build each version once, with fixed versions of the compiler and the libraries. Test and deliver this same package. If two people build the same source, they should get the same result.",
        "Let every program say who it is: version, build number, date. Then the graph of failures can be split by version.",
        "For an urgent repair, take the source of the version that is running and add only this repair. If you deliver today's source instead, you also deliver 40 other changes during an emergency.",
      ),
      text("Write each start and end of a rollout into the graphs. In the next incident, the first question will be \"what changed?\", and the answer is already there."),
      note("Going back must be practised. A way back that nobody has ever used is a hope and not a plan."),
    ],
    check: {
      question: "One percent of the traffic ran without a failure for one hour. The service gets 200,000 requests per hour. What do you know?",
      options: ["Frequent faults are unlikely, but a fault in one of 10,000 requests may still be there", "The version has no faults", "Nothing at all, because one percent is always too small", "The version is slower than the old one"],
      answer: 0,
      why: "One percent is 2,000 requests. A fault that hits one in 10,000 will usually not appear in them.",
    },
  },
  {
    slug: "tests-that-buy-reliability",
    title: "Tests that buy reliability",
    summary: "Choose the tests that save the most outages, handle tests that fail by chance, and test settings and tools as well.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Monitoring tells you about faults that users already feel. A test can find the same fault before anybody feels it. Then the repair time for the users is zero, because the bad version never went out. In this lesson, tests are seen from the side of the people who keep a service running."),
      heading("Where to begin when there are no tests"),
      text("You take over a service with 80,000 lines of code and almost no tests. Testing everything is impossible. Begin where one hour of work saves the most:"),
      steps(
        "A smoke test: does the program start, and does the most important action work? For a shop: search, basket, payment with a test card. It takes one afternoon and stops the most embarrassing faults.",
        "The parts where a mistake costs money or data, for example the calculation of invoices.",
        "The interfaces that other teams use. A fault there makes them build something wrong, and it stays wrong for years.",
        "Every fault that comes in. Write the test first and watch it fail. Then repair the fault. This way, the collection grows exactly where the service is weak.",
      ),
      text("If the common version of the code is broken, everybody drops other work until it is repaired. That sounds strict. But while it is broken, nobody can deliver an urgent security fix."),
      heading("Tests that fail by chance"),
      text("A flaky test sometimes fails although nothing is wrong. One such test looks harmless. In a large collection it is not."),
      code("flaky.py", `
def alarm(tests, fail): return 1 - (1 - fail) ** tests

for tests in (100, 2000, 20000):
    row = "".join(f"{alarm(tests, f):9.1%}" for f in (1/1000, 1/100_000, 1/1_000_000))
    print(f"{tests:6} tests {row}")
limit = 1 / (1 - 0.99 ** (1/2000))
print(f"needed for 1 false red in 100 runs of 2,000 tests: 1 in {limit:,.0f}")
for runs in (1, 5, 20, 90):
    print(f"flaw shows in 5 % of runs, {runs:3} green runs in a row by luck: {0.95 ** runs:6.1%}")`),
      code("What it prints", `
   100 tests      9.5%     0.1%     0.0%
  2000 tests     86.5%     2.0%     0.2%
 20000 tests    100.0%    18.1%     2.0%
needed for 1 false red in 100 runs of 2,000 tests: 1 in 198,999
flaw shows in 5 % of runs,   1 green runs in a row by luck:  95.0%
flaw shows in 5 % of runs,   5 green runs in a row by luck:  77.4%
flaw shows in 5 % of runs,  20 green runs in a row by luck:  35.8%
flaw shows in 5 % of runs,  90 green runs in a row by luck:   1.0%`),
      text("The first three lines have a column for each strength: every test fails by chance once in 1,000 runs, once in 100,000 or once in a million. With 2,000 tests and one chance failure in 1,000, 86 of 100 runs are red for no reason. Soon everybody presses \"run again\" without reading. Then a real fault is also run again until it is green by luck."),
      text("So take flaky tests out of the way of releases on the same day, with a ticket and an owner. Repair them or delete them within two weeks. Do not solve it with automatic repeating alone, because a test that fails sometimes may show a real fault in the timing of your program."),
      text("The last lines are about proof. You repaired a fault that appeared in one of 20 runs. The test is green now. Is it repaired? After one green run, you know almost nothing. Only about 90 green runs make luck unlikely. If a test uses random values, let it print the starting number of its random generator. Then you can repeat the same choice of values."),
      heading("Compare what runs with what should run"),
      text("Many surprises come from a server whose settings are different from the file in version control. Somebody changed it at night, or a restart was forgotten. A simple test finds it: ask each running program for its settings, and compare the answer with the file."),
      code("The idea in three lines", `
curl -s http://server-7:8080/settings | jq -S . > running.json
jq -S . settings.json > wanted.json
diff wanted.json running.json && echo same`),
      text("Your program needs an address that shows its settings. Leave out passwords there, and do not make the address public. `jq -S` sorts the fields, so that only real differences are shown."),
      heading("The night path must be tested, too"),
      text("There is usually a quick way for emergencies, which skips the tests. It is needed. But do not switch the tests off. Let the change go out at once, let the tests run at the same time, and send the result to the person who pressed the button. If a test fails after ten minutes, they can still correct it. Each use opens a ticket with the question: why was the normal way too slow?"),
      text("Emergency tools need tests more than others. The tool that switches to the second database runs twice a year, in the worst minute. Let it run every week in a test system."),
      text("Protect dangerous tools with a second lock. For example, a repair tool that writes directly into data files may only run on a copy that takes no traffic. First, another tool marks the copy as \"out of service\". The repair tool checks this mark before it starts. Only the health check, a regular question whether a program works properly, may remove the mark afterwards."),
      heading("Test questions as watchers"),
      text("A test question that you send before the release can also be sent to the live service once a minute. Take three kinds:"),
      list(
        "Wrong questions that must be refused, for example a login with a wrong password.",
        "Good questions that may be repeated, for example a search.",
        "Good questions that change something. These need care, such as an account that is only for tests.",
      ),
      text("During a rollout, old and new versions run side by side, and the watchers may be old or new as well. Let old and new questions go to old and new servers. If one of the four combinations fails, the versions do not fit together, and the rollout stops."),
      note("A tool that finds a difference should report it, not repair it at once. Suppose a list of users was read only halfway. A tool that then deletes \"unknown\" home folders does more damage than the first fault."),
    ],
    check: {
      question: "2,000 tests each fail by chance once in 1,000 runs. What happens?",
      options: ["About 2 of 1,000 runs are red", "The chance failures cancel each other", "Most runs are red although the code is fine", "Nothing, if the tests are fast"],
      answer: 2,
      why: "The chance that all 2,000 pass is only about 13 percent. Small chances add up in large collections.",
    },
  },
  {
    slug: "clues-that-mislead",
    title: "Clues that mislead",
    summary: "Search for a cause without being fooled by coincidence, old experience or your own test.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Everybody who looks for a cause makes a guess and then collects signs for it. The danger is that signs for a wrong guess are easy to find. This lesson is about the ways in which a search goes wrong. It begins with a case. The case is invented, but each step in it is typical."),
      heading("The case of the slow full hour"),
      text("A program for booking meeting rooms has a new problem. Since last Tuesday it is slow for some minutes at every full hour. Answers take two seconds instead of 100 milliseconds. No new version was installed on the servers."),
      text("First idea: the hourly report. It also starts at the full hour, and since Tuesday it needs six minutes instead of two. The curve of the report and the curve of the slow answers lie exactly on top of each other. Somebody begins to rewrite the report."),
      text("Then a colleague asks for a simple test: let the report start at half past. If the report is guilty, the slow minutes must move with it. The next hour shows the answer. The program is still slow at the full hour, and at half past nothing happens. The report itself is suddenly quick again."),
      text("So it was the other way round. The report was slow because the database was already busy. It was a second victim and not the cause."),
      text("Now the team counts the requests by kind and by second. In the first minute of each hour, 40 times more requests than usual ask for \"my rooms today\". They all come from phones. The new version of the phone app, delivered last Tuesday, refreshes at the full hour, and all phones have the right time."),
      text("A new app takes days until it is on all phones. So the servers first answer this one request from memory for five minutes, and everybody can work again. Later, the app gets a repair: each phone chooses its own minute."),
      text("\"No new version was installed\" was true for the servers and still sent everybody the wrong way. A change on the other side counts as well."),
      heading("Four traps"),
      list(
        "Two curves move together. That can be chance, or both follow a third thing. With 5,000 graphs, some always fit. Ask: how could the one cause the other, and is there a case where only one of them happened?",
        "It was the network last time. After three equal alarms, the fourth looks like the same thing. Check at least one sign that would be different if it were something new.",
        "An exotic idea. A broken processor is possible, but a full disk is a thousand times more frequent. Check frequent causes first.",
        "Only one cause. Several small problems together can look like one large problem. If a cause explains only half of the signs, go on searching.",
      ),
      heading("A good test separates"),
      text("You suspect one of two things: the network to the database is broken, or the database refuses the login. A good test has two possible results, and each result excludes one of the ideas. Logging in from the same server with the same user does this. If it works, both ideas are wrong. A timeout points to the network, a refusal points to the login."),
      text("Look out for these mistakes in the test itself:"),
      list(
        "It runs in another place. A `ping` from your laptop fails, because a firewall only lets the servers through. You learn something about your laptop.",
        "It changes what you measure. Very detailed logging makes a slow program even slower.",
        "It leaves traces. You gave the program more memory for a try and forgot it. The next test then has another starting point.",
        "It only gives a hint. A fault in the timing may stay away for an hour by luck.",
      ),
      text("Order the tests by three things: how likely the idea is, how quickly the test is done, and whether it can hurt somebody."),
      heading("Cut the way in half"),
      text("A request goes through eight stations. Do not begin at the first one. Look at the data in the middle. If it is still right there, the fault is in the second half. Three looks are enough for eight stations."),
      text("The same method works in time. Between a good version and a bad one lie 64 changes. Test the one in the middle, and six tests are enough. The command `git bisect` does this for you."),
      text("Stop the damage before you begin all this. Move the traffic, switch a part off, or go back to the old version. Before that, save logs and one example, if it takes only a minute. If data is being damaged, stopping the whole system may be better than letting it run."),
      heading("Write notes with times"),
      code("search-notes.txt: a template with example lines", `
14:05  idea A: the hourly report slows us down. Test: move it to minute 30.
14:06  CHANGED: report starts at minute 30. Way back: ticket 88.
15:04  result: still slow at 15:00, quick at 14:30. A is out.
15:10  idea B: more requests at the full hour. Test: count them by kind.
15:25  result: "my rooms today" 40 times more than usual, only from phones.
15:40  CHANGED: this answer comes from memory for 5 minutes. Ticket 89.
16:03  answers 110 ms at the full hour. Good enough until the app is repaired.`),
      text("The notes prevent double work when a second person joins. The word CHANGED in capitals makes it possible to take everything back at the end."),
      heading("A failed idea is a result"),
      text("Suppose you test for a week whether a new cache makes the service faster, and it does not. Many people put this away in silence. The next team tries the same thing half a year later."),
      text("Write half a page instead: what was tried, with which load, where the limit was, and what would have to change so that a new try makes sense. \"This server program gave up at 900 connections, because all threads waited for one lock. We need 6,000.\" The next reader knows in one minute whether that still applies. Keep the test program as well, because it often lives longer than the result."),
    ],
    check: {
      question: "Since Tuesday, slow answers and a slow report appear in the same minutes. What follows?",
      options: ["The report makes the answers slow", "The slow answers make the report slow", "Nothing is proved yet, because a third thing may cause both", "The graphs must be wrong"],
      answer: 2,
      why: "Two curves that move together are a clue and not a proof. A test that moves one of them shows whether the other follows.",
    },
  },
  {
    slug: "leading-an-incident",
    title: "Leading an incident",
    summary: "Take over command in a large outage, share out the roles, keep one common document, and hand over cleanly.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("At 14:00 two of five sites stop working. A skilled engineer reads logs. A second one goes back to the old version, without telling anybody. A third one wakes a developer. The director calls every ten minutes. Everybody works hard, and the outage gets longer, because nobody sees the whole picture. This lesson is about work that is not technical and still decides how long an outage lasts."),
      heading("Three ways to make it worse"),
      list(
        "Everybody looks into the depth. The technical riddle is exciting, so nobody asks whether the traffic could simply go somewhere else.",
        "Nobody speaks. The support team hears of the outage from customers. Two people test the same idea.",
        "Helpers act alone. A well-meant change, unknown to the others, destroys a clue or causes a second outage.",
      ),
      text("None of these people is lazy or unable. What is missing is a frame."),
      heading("Declare it early"),
      text("Write the conditions down before you need them. One of them is enough:"),
      list(
        "You need a second team.",
        "Customers notice it.",
        "After one hour of concentrated work, the cause is still unknown.",
        "Data is damaged or was seen by strangers.",
      ),
      text("If the problem turns out to be small, you close the incident after ten minutes. Nothing is lost. Starting an order in the middle of a three-hour chaos is much harder."),
      heading("Four roles"),
      text("The person in command keeps the overview. They decide what is done next and by whom. They do not type commands on servers. Every role that they have not given away stays with them."),
      text("The work on the system is done by one group with one lead. Only this group changes anything. Whoever has an idea tells the lead and waits for a yes."),
      text("One person speaks to the outside: customers, support, management. They write at fixed times, even when there is nothing new. \"Still unknown, next message at 15:30\" stops ten phone calls."),
      text("One person looks ahead: food, people for the evening, tickets for later, and a list of everything that is different from normal. This list is needed to put everything back afterwards."),
      text("In a small team, one person has two roles. But the person in command should not also be the one who types, if there is any other way. Large incidents can be divided: one lead for the database and one for the network, each with a small group of their own."),
      heading("How it sounds"),
      text("The invented talk below shows the short form. Each sentence names a person, a task and a time."),
      code("What people say", `
Ana:   Second site is gone. I need help. Ben, can you take command?
Ben:   I have command. Ana, you lead the work. Users see errors since when?
Ana:   13:52. About a third of the requests.
Ben:   Cem, you write to support and management. First message in 5 minutes,
       then every 30 minutes.
Dora:  I could restart the login service.
Ben:   Please ask Ana first. Ana?
Ana:   Not yet, I want to save the memory first. Dora, do that, then restart.
Dora:  I save the memory, then restart. I report at 14:15.`),
      text("Dora's last sentence repeats the task. That sounds slow, but it takes three seconds and prevents a misunderstanding."),
      heading("One document for everybody"),
      text("All open the same page. It may be messy, but the top must always be right. A new person reads the top for one minute and can help."),
      code("incident.txt: a template to copy", `
STATUS      14:40  A third of the requests fail. Traffic is moving to site 3.
IMPACT      since 13:52, orders fail in the north; no data lost so far
COMMAND     Ben        WORK  Ana       MESSAGES  Cem       AHEAD  Eli
MEET        chat room incident-0412, phone conference 7
NEXT MESSAGE 15:00     ENDS WHEN  error share under 0.1 % for one hour

TO DO
  [Ana]   move traffic from site 1 to site 3
  [Dora]  save memory of login service (done 14:12)
DIFFERENT FROM NORMAL
  14:20  night jobs switched off            back when: incident is over
  14:31  limit for site 3 raised to 900     back when: site 1 works again
TIMES (newest first)
  14:31  Ana raises the limit of site 3
  14:12  login service restarted, no change
  13:52  first errors at site 1`),
      text("Do not keep this page on the system that may be broken. Agree on a second place now, for example a chat of another provider, and use it once a month so that everybody still has access."),
      text("The line \"ENDS WHEN\" stops a common argument. Without it, one person goes home when the errors fall, and another one still watches at midnight."),
      heading("Handing over"),
      text("After some hours, people make mistakes. Plan the change before they are tired. The old person in command explains the state by voice and not only by text. Then they say: \"You have command now. All right?\" They only leave after a clear yes. At last, everybody else is told."),
      text("Doubt about who is in command is worse than a weaker commander."),
      heading("Order of the goals"),
      steps(
        "Reduce the damage: move traffic, switch parts off, go back.",
        "Save clues, as long as this does not cost minutes: logs, memory, a picture of the graphs.",
        "Find the cause.",
        "Repair it properly, often on the next day.",
      ),
      text("Every half hour, the person in command asks aloud: \"Is our way still the right one? What do we do if it has not worked by four o'clock?\" Groups like to continue on a path because they have already walked so far on it."),
      text("If you feel panic, say so and get another person. That is a strong move."),
      heading("Practise with small things"),
      text("An order that is used only once a year does not work. Use the roles for planned work, for example a move of the database on a Sunday. Let people change roles, so that not always the same person is in command. And replay an old incident on a rainy afternoon."),
      note("Do not celebrate the end too early. First work through the list \"different from normal\". Many second outages come from a limit that was raised and forgotten."),
    ],
    check: {
      question: "A helper finds the cause and could repair it with one command. What should they do?",
      options: ["Type it at once, because every minute counts", "Tell the lead of the work group and wait for a yes", "Write it into the report on the next day", "Ask the director"],
      answer: 1,
      why: "Only one group changes the system, so that everybody knows what happened. The yes takes seconds, an unknown change can cost hours.",
    },
  },
  {
    slug: "a-postmortem-worth-reading",
    title: "A review worth reading",
    summary: "Write a review after an incident that explains the causes, leads to finished actions, and is useful to strangers.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("After an incident, a team writes down what happened. In this trade the document is often called a postmortem. Many of them end like this: \"Human error. The colleague will be more careful.\" Nothing has changed, and the same thing happens again. This lesson shows a complete example and how to check one."),
      heading("When to write one"),
      text("Decide the rule in advance, so that nobody has to discuss it afterwards:"),
      list(
        "Users noticed it for longer than a fixed time, for example 10 minutes.",
        "Data was lost, damaged or seen by the wrong people.",
        "Somebody had to step in by hand: going back, moving traffic.",
        "The repair took longer than two hours.",
        "A person found the problem and not the monitoring.",
      ),
      text("The last point is the most valuable. A small problem that no alarm saw shows a hole through which a large one can pass. And anybody may ask for a review, even without one of these reasons."),
      heading("No blame, for a practical reason"),
      text("The document says what the system allowed. It does not say who is guilty. This is kind, but above all it is useful. If people are punished, they report less, and you no longer learn about dangers."),
      text("Write from the view of the person at that moment: what did they see, and why did the step look right? \"Kim deleted the wrong table\" ends the thinking. \"The live and the test window look the same, and the command does not ask\" begins it. You cannot repair Kim. You can repair the window."),
      text("Use roles instead of names in the text, such as \"the person on call\". Leave out data of customers."),
      heading("A complete example"),
      code("review.txt: a template with an invented case", `
Title      Orders failed for 47 minutes after a change of the tax list
Date       12 May; written by the shop team; status: reviewed 19 May
Summary    A new tax list was cut off while it was copied. The price service
           read half of it and refused all orders with missing products.
Impact     31,000 of 52,000 orders failed; about 19,000 were made later.
           62 % of the month's budget used. No wrong invoice was sent.
Trigger    09:02 copy job ran while the disk was full
Causes     1. The price service accepts a list without checking its length.
           2. The list goes to all servers at the same time.
           3. The disk alarm of the copy server goes to a former colleague.
Detection  09:21 by the support team. The alarm "few orders" waits an hour.
Repair     09:49 old list copied back by hand

Went well     The old list was still there. Support reported quickly.
Went badly    20 minutes were lost because nobody knew where the list lives.
Lucky         It was a Monday morning. On the day before a holiday
              there are four times as many orders.

Actions
  prevent   check length and check sum before use        price team   9 June
  prevent   new lists first on 1 of 20 servers           price team  30 June
  detect    alarm when orders fall below half in 5 min   shop team   26 May
  repair    page "where lists live and how to go back"   shop team   22 May
  process   test every alarm address each quarter        on-call lead 30 May

Times
  08:40  disk of the copy server full, alarm goes to an unknown address
  09:02  half list copied, first orders fail
  09:21  support calls the person on call
  09:41  the list is found to be the cause
  09:49  old list is back, orders work again`),
      heading("What makes it good"),
      text("There are three causes, not one. An outage usually needs several weak points at the same moment. Each of them alone deserves a repair, and each of them may be part of the next outage in another form."),
      text("The trigger is not the cause. The full disk only started it. If you repair only the disk, the next cut-off file does the same."),
      text("The heading \"Lucky\" is worth much. It shows how bad the same fault could have been. What was saved by luck needs an action, too."),
      text("The actions are different in kind. Some prevent, some find it sooner, some make the repair quicker. Each one has an owner and a date and stands in the normal ticket list. \"Be more careful\" and \"improve the monitoring\" are not actions, because nobody can say when they are finished."),
      text("Look at the actions again after a month. If most of them are still open, the review was theatre."),
      heading("Read it before it is published"),
      text("Let two experienced people who were not involved check the draft:"),
      steps(
        "Is the impact complete, in numbers that a stranger understands?",
        "Does the chain of causes go deep enough? Would the actions have prevented this case, and also its brothers?",
        "Is there any sentence that a colleague would be ashamed of?",
        "Are the data that support it saved, or will the graphs be deleted next week?",
        "Does each action have the right priority compared with other work?",
      ),
      text("A review that nobody has read is almost worthless. So plan a fixed hour every week in which open drafts are finished."),
      heading("Make many small ones useful"),
      text("Large reviews show single events. Small repeated troubles only become visible in a list. Give each alarm two or three short tags when it is closed, for example `cause:network:cable`, `cause:release`, `action:rollback` or `false-alarm`. Free words are fine, and typing errors do little harm."),
      text("After a quarter, count them. First see how many there are. Then compare with the last quarter. Then ask for the common ground: perhaps five teams have small problems that all come from the same slow storage. No single team would have paid for its repair, but together it is clearly worth it. Take care with the count, because a part with many alarms may only have an over-sensitive alarm."),
      heading("Spread it"),
      list(
        "Once a month, choose one good review and send it to everybody.",
        "Read an old one together at lunch. New colleagues learn more from it than from a drawing of the system.",
        "Thank the people who write openly about their own mistake, and do it in front of others.",
      ),
    ],
    check: {
      question: "In the example, which action would be the weakest?",
      options: ["Check the length of the list before use", "Test every alarm address each quarter", "Ask the person who runs the copy job to look more carefully", "Send new lists to one server first"],
      answer: 2,
      why: "It depends on attention and has no end. The others change the system, and one can check whether they are done.",
    },
  },
  {
    slug: "traffic-at-the-edge",
    title: "Traffic at the edge",
    summary: "Follow a connection from the name to a server, and see what breaks when one of ten servers dies.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A user in Lisbon opens your page. You have three data centres with hundreds of servers. Something must choose a place and then a server, before your program has seen a single byte. This lesson looks at these first two choices."),
      heading("Best is not the same for everybody"),
      text("For a search, the nearest place is best, because the answer is small and every millisecond counts. For uploading a long film, a place farther away can be better if the line to it is empty. Nobody notices 40 milliseconds more, but everybody notices a broken upload."),
      text("Inside one building, distance does not matter. There, the goal is to use all servers equally and to overload none."),
      heading("First choice: the name"),
      text("Before a browser connects, it asks the name system DNS for an address. The answer can already share out the users: people in Europe get another address than people in Asia. This is simple and works before the connection exists. But you control less than you think:"),
      list(
        "The question usually does not come from the user. It comes from a resolver, a helper server of the internet provider that asks for many people. You see its place, not the user's. A provider may have one resolver for a whole country.",
        "The resolver keeps the answer for some time and gives it to others. You do not know whether your answer reaches three people or 300,000.",
        "How long it may be kept is written in the answer as the TTL. With 60 seconds, a change needs at least a minute, and some resolvers ignore a small value. So you cannot empty a broken place in a second.",
        "With several addresses in an answer, clients choose more or less by chance. You cannot say \"80 percent here\".",
      ),
      text("Some things have become better. A resolver can add a part of the user's address to the question, so that the answer fits better (RFC 7871). Not all resolvers do this, because it tells others something about the user. The newer HTTPS record (RFC 9460) can name several targets with an order of preference, but no weights."),
      text("The answer should also be small. In the old rules, 512 bytes was the limit for one UDP packet. Today larger answers are usual, but many servers keep to 1,232 bytes, so that packets are not cut into pieces on the way. A list of all your servers does not fit in there, and you do not want to publish it."),
      text("So the name chooses only the place. Good DNS balancing also asks: does this place have room, and is it healthy?"),
      heading("Second choice: one address, many servers"),
      text("The address in the answer usually does not belong to one machine. It is a virtual address, or VIP. Behind it stands a load balancer that gives each connection to one of many servers. From outside, nobody sees when you add or repair servers."),
      text("Why does it not simply take the server with the least work for every packet? Because a TCP connection consists of many packets, and all of them must reach the same server. No other server knows the connection."),
      text("The balancer can keep a table: connection A goes to server 4. That works until the table is full, for example in an attack with millions of connections that are begun and never completed, or until the balancer itself is replaced. So people look for a way to calculate the server from the packet alone, without a table. From the addresses and ports, you make a number, the hash."),
      heading("What happens when a server dies"),
      code("Edge.java: run it with java Edge.java", `
import java.util.*;
import java.util.function.*;

public class Edge {
    static long mix(long x) {                          // spreads similar numbers widely
        x = (x ^ (x >>> 30)) * 0xbf58476d1ce4e5b9L;
        x = (x ^ (x >>> 27)) * 0x94d049bb133111ebL;
        return x ^ (x >>> 31);
    }

    static int modulo(long connection, List<Integer> servers) {
        return servers.get((int) Long.remainderUnsigned(mix(connection), servers.size()));
    }

    static int highest(long connection, List<Integer> servers) {   // each server draws a number
        return Collections.max(servers, Comparator.comparingLong(s -> mix(connection * 1000 + s)));
    }

    static void test(String name, BiFunction<Long, List<Integer>, Integer> choose) {
        List<Integer> before = new ArrayList<>();
        for (int s = 0; s < 10; s++) before.add(s);
        List<Integer> after = new ArrayList<>(before);
        after.remove(Integer.valueOf(3));              // server 3 dies
        int broken = 0, innocent = 0, n = 100_000;
        int[] load = new int[10];
        for (long c = 1; c <= n; c++) {
            int old = choose.apply(c, before), now = choose.apply(c, after);
            load[now]++;
            if (old == 3) broken++;
            else if (old != now) innocent++;
        }
        int least = Arrays.stream(load).filter(x -> x > 0).min().getAsInt();
        int most = Arrays.stream(load).max().getAsInt();
        System.out.printf("%-9s on the dead server %5.1f %%, broken without need %5.1f %%, "
            + "load after %d to %d%n", name, 100.0 * broken / n, 100.0 * innocent / n, least, most);
    }

    public static void main(String[] args) {
        test("modulo", Edge::modulo);
        test("highest", Edge::highest);
    }
}`),
      code("What it prints", `
modulo    on the dead server   9.9 %, broken without need  79.9 %, load after 10961 to 11264
highest   on the dead server  10.0 %, broken without need   0.0 %, load after 10889 to 11404`),
      text("The first method takes the remainder: hash modulo number of servers. While nothing changes, it is perfect. When one of ten servers dies, the division is by nine, and almost every connection gets another server. 10 percent were lost anyway. Another 80 percent break for nothing."),
      text("The second method asks each server to draw a number that depends on the connection and on the server. The highest number wins. If server 3 disappears, only the connections that it had won get a new winner. Everybody else keeps theirs. This belongs to a family of methods called consistent hashing. The program calculates all ten numbers each time; real balancers prepare a table in advance to be quicker."),
      text("In practice, both are combined. The balancer remembers connections in a table as long as there is room. If the table is under pressure or a packet is unknown, it calculates."),
      heading("Third step: bring the packet there"),
      text("The balancer must still send the packet to the chosen server. There are three ways:"),
      list(
        "It writes a new target address into the packet and translates the answer back. Easy to understand, but every answer must pass through the balancer, and it has to remember each connection.",
        "It only changes the hardware address in the packet, which names a network card in the local network. The packet stays the same, and the server answers the user directly. Questions are small and answers are large, so the balancer has little to carry. But all machines must be in the same local network.",
        "It puts the whole packet into a second packet, addressed to the server. The server unpacks it and answers directly. Now the server may stand anywhere.",
      ),
      text("The third way has a small trap. The envelope needs room. With the common form GRE over IPv4 it is 24 bytes. If packets of 1,500 bytes are allowed and the original is already full, it no longer fits. The sign is strange: small pages work, large uploads hang. The usual cure is to allow larger packets inside the data centre or to agree on smaller ones with the user's machine."),
      note("If a problem touches only large transfers and not small ones, check the packet size early."),
    ],
    check: {
      question: "One of ten servers is removed. Why is \"hash modulo number of servers\" a bad choice?",
      options: ["The remainder is slow to calculate", "The nine servers get unequal work", "Nearly all connections suddenly belong to another server", "It needs a large table"],
      answer: 2,
      why: "The divisor changes from ten to nine, so almost every result changes. Consistent methods only move the connections of the missing server.",
    },
  },
  {
    slug: "subsets-of-servers",
    title: "Subsets of servers",
    summary: "Give each client only some of the servers without making some servers twice as busy as others.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Inside a data centre, there is often no box between two services. The client programs know the list of servers and choose one for every request. This lesson is about the first question: does each client need a connection to every server?"),
      heading("Connections are not free"),
      text("Suppose 400 client programs talk to 400 servers. If everybody is connected with everybody, there are 160,000 connections. Each one needs some memory on both sides, and a small message now and then to check that the other side still lives. On a quiet service, these checks can cost more than the real work."),
      text("So each client gets a subset, for example 20 of the 400 servers. That makes 8,000 connections. The question is which 20."),
      text("A good choice has three properties:"),
      list(
        "Every server gets about the same number of clients.",
        "If a server disappears or is added, only few connections change.",
        "All clients can calculate their subset alone, without asking a central place.",
      ),
      heading("Chance is not fair"),
      text("The obvious idea is that each client picks 20 servers by chance. The program compares this with a second idea, which works in rounds."),
      code("Subsets.java", `
import java.util.*;

public class Subsets {
    static List<Integer> all(int n) {
        List<Integer> list = new ArrayList<>();
        for (int i = 0; i < n; i++) list.add(i);
        return list;
    }

    static List<Integer> byChance(int client, int servers, int size) {
        List<Integer> list = all(servers);
        Collections.shuffle(list, new Random(client * 7919L));
        return list.subList(0, size);
    }

    static List<Integer> byRounds(int client, int servers, int size) {
        int pieces = servers / size;                   // clients in one round
        int round = client / pieces, piece = client % pieces;
        List<Integer> list = all(servers);
        Collections.shuffle(list, new Random(round));  // the same list for the whole round
        return list.subList(piece * size, piece * size + size);
    }

    interface Rule { List<Integer> pick(int client, int servers, int size); }

    static void test(String name, Rule rule, int clients, int servers, int size) {
        int[] load = new int[servers];
        for (int c = 0; c < clients; c++)
            for (int s : rule.pick(c, servers, size)) load[s]++;
        var sum = Arrays.stream(load).summaryStatistics();
        System.out.printf("%-10s size %3d: connections per server %3d to %3d, average %.0f%n",
            name, size, sum.getMin(), sum.getMax(), sum.getAverage());
    }

    public static void main(String[] args) {
        for (int size : new int[]{10, 20, 100}) {
            test("by chance", Subsets::byChance, 400, 400, size);
            test("by rounds", Subsets::byRounds, 400, 400, size);
        }
        test("by rounds", Subsets::byRounds, 410, 400, 20);
        for (int c = 0; c < 8; c++)
            System.out.println("client " + c + " of 12 servers: " + byRounds(c, 12, 3));
    }
}`),
      code("What it prints", `
by chance  size  10: connections per server   3 to  21, average 10
by rounds  size  10: connections per server  10 to  10, average 10
by chance  size  20: connections per server   9 to  34, average 20
by rounds  size  20: connections per server  20 to  20, average 20
by chance  size 100: connections per server  71 to 127, average 100
by rounds  size 100: connections per server 100 to 100, average 100
by rounds  size  20: connections per server  20 to  21, average 21
client 0 of 12 servers: [4, 10, 3]
client 1 of 12 servers: [8, 1, 7]
client 2 of 12 servers: [11, 5, 2]
client 3 of 12 servers: [9, 6, 0]
client 4 of 12 servers: [5, 0, 4]
client 5 of 12 servers: [3, 11, 2]
client 6 of 12 servers: [8, 1, 10]
client 7 of 12 servers: [7, 6, 9]`),
      text("With chance and a size of 20, the quietest server has 9 clients and the busiest one 34. The busiest gets almost four times the work of the quietest. You would have to buy servers for the busiest one, and the others would stand half idle. Larger subsets are fairer, but even with 100 connections per client, the difference remains large, and the saving is gone."),
      heading("Rounds"),
      text("The second idea is like dealing cards. Take all 400 servers, shuffle them, and cut the pile into 20 pieces of 20. Clients 0 to 19 get one piece each. Now every server has exactly one client from this round. For clients 20 to 39, shuffle again and cut again."),
      text("Two details make it work without a central place:"),
      list(
        "The shuffle uses the number of the round as its start value. So all clients of one round calculate the same order, and their pieces do not overlap.",
        "Each client needs a number: 0, 1, 2 and so on, without holes. In Kubernetes, a system that runs programs on many machines, a StatefulSet gives its programs such numbers. If your clients have only random names, this is the part that you must solve first.",
      ),
      text("The last lines of the output show it for 12 servers and pieces of three. Clients 0 to 3 together use each server exactly once. Clients 4 to 7 do the same in another order."),
      heading("Why a new shuffle for every round?"),
      text("It would be easier to use the same order in all rounds. But then the clients 0, 20, 40 and so on would all have the same 20 servers. If these 20 fail together, those clients lose everything. And if one server dies, its work moves to only 19 others. With different shuffles, the lost work spreads over all."),
      text("There is another trap: do not leave out the shuffle. If you cut the list in its natural order, a client gets servers 40 to 59. An update that goes through the servers in this order takes away the client's whole subset at the same moment."),
      heading("When the numbers do not fit"),
      text("If 410 clients share 400 servers in pieces of 20, the last round is not full. Half of its pieces have no client. The output shows the effect: some servers have 21 clients and others 20. That is fine. Trouble comes with few rounds. With 30 clients, there are one and a half rounds, so half of the servers have two clients and the other half one. In this case, take larger pieces."),
      text("If 400 cannot be divided by the size, some servers are left over in each round. Because of the shuffle, they are different ones each time."),
      text("How large should a piece be? Between 20 and 100 is common. Choose more in these cases:"),
      list(
        "There are few clients, as in the example above.",
        "Single clients are much busier than others or send in bursts. Then a small piece gets all of it.",
        "A client must survive the loss of several servers.",
      ),
      heading("When servers go"),
      text("A server that will stop should say so before. It goes on answering, but it tells its clients: please send me nothing new. The clients take it out of their choice and finish the open requests. After some seconds, or a minute for long requests, it stops. Nobody sees a failure. If a server stops without warning, each client loses the requests that were on the way."),
      text("In the same way, a new server should only join when it is ready: connections open, first data loaded."),
      note("Equal numbers of connections are only the first half. A client that sends ten times more than others still makes its 20 servers busier. The next lesson is about this second half."),
    ],
    check: {
      question: "Why do all clients in the same round use the same start value for the shuffle?",
      options: ["So that their pieces come from the same order and do not overlap", "So that the order can be guessed by nobody", "So that the shuffle is faster", "So that each client gets all servers"],
      answer: 0,
      why: "Only if they cut the same pile in the same places does every server belong to exactly one of them.",
    },
  },
  {
    slug: "weights-instead-of-turns",
    title: "Weights instead of turns",
    summary: "Compare four ways of choosing a server, and see how a quick error can attract all the traffic.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A client knows its servers. Now a request comes in. Which server gets it? The natural answer is \"each one in turn\", often called round robin. It is fair in the number of requests. That is not the same as fair in work."),
      heading("Why equal numbers are unequal work"),
      list(
        "Requests differ. One search looks at 10 lines, another one at 2 million.",
        "Machines differ. Old and new ones stand side by side, and an old one may need twice the time.",
        "Neighbours differ. On a shared machine, another program may take the cache and the network.",
        "Programs differ in age. After a start, a program is slow for some minutes until its data and its compiled code are warm.",
      ),
      text("For all these reasons, the busiest server in a group often works twice as hard as the quietest one. You pay for this. If the group is full as soon as its busiest member is full, all the free room of the others is wasted."),
      text("The first item can be repaired in the design. Limit how much one request may ask for, and let clients fetch large results page by page."),
      heading("Four ways in one simulation"),
      text("Ten servers get 55 requests per second. Three of them have half the speed. After one minute, server 0 becomes sick: it answers every request with an error, and it does so in one millisecond."),
      code("weights.py", `
import heapq, random

SPEED = [1.0] * 7 + [0.5] * 3               # three servers are half as fast
SICK = 0                                    # from second 60 on it answers errors, very quickly

def run(name, clients, choose):
    random.seed(1)
    free_at = [0.0] * 10                                # when each server is done with its queue
    good, work, bad = [1.0] * 10, [0.1] * 10, [0.0] * 10    # reported by the servers
    open_ = [[0] * 10 for _ in range(clients)]          # what each client sees itself
    turn = [random.randrange(10) for _ in range(clients)]
    done, waits, errors, now, tick, sent = [], [], 0, 0.0, 0, 0
    while now < 120:
        now += random.expovariate(55)                   # 55 requests a second in all
        while done and done[0][0] <= now:
            _, c, s = heapq.heappop(done)
            open_[c][s] -= 1
        while tick < now:                               # reports forget 10 % a second
            tick += 1
            for s in range(10):
                good[s] *= 0.9; work[s] *= 0.9; bad[s] *= 0.9
        c = random.randrange(clients)
        turn[c] += 1
        weight = [good[s] / work[s] * good[s] / (good[s] + 20 * bad[s]) for s in range(10)]
        s = choose(turn[c], open_[c], bad, weight)
        sent += 1
        open_[c][s] += 1
        if s == SICK and now > 60:
            errors += 1; bad[s] += 1
            heapq.heappush(done, (now + 0.001, c, s))
            continue
        cost = random.uniform(0.05, 0.15) / SPEED[s]    # 0.1 s of work on a normal server
        free_at[s] = max(now, free_at[s]) + cost
        good[s] += 1; work[s] += cost
        heapq.heappush(done, (free_at[s], c, s))
        waits.append(free_at[s] - now)
    waits.sort()
    print(f"{clients:3} clients, {name:13} half {waits[len(waits) // 2]:5.2f} s   "
          f"99 % {waits[int(len(waits) * 0.99)]:5.2f} s   errors {errors / sent:5.1%}")

def least(values):
    return random.choice([s for s in range(10) if values[s] == min(values)])

for clients in (1, 50):
    run("in turn", clients, lambda turn, open_, bad, weight: turn % 10)
    run("fewest open", clients, lambda turn, open_, bad, weight: least(open_))
    run("errors count", clients,
        lambda turn, open_, bad, weight: least([o + b for o, b in zip(open_, bad)]))
    run("by weight", clients, lambda turn, open_, bad, weight: random.choices(range(10), weight)[0])`),
      code("What it prints", `
  1 clients, in turn       half  0.13 s   99 % 12.38 s   errors  4.9%
  1 clients, fewest open   half  0.11 s   99 %  0.30 s   errors 12.5%
  1 clients, errors count  half  0.12 s   99 %  0.37 s   errors  0.2%
  1 clients, by weight     half  0.20 s   99 %  1.13 s   errors  0.5%
 50 clients, in turn       half  0.20 s   99 % 13.22 s   errors  5.0%
 50 clients, fewest open   half  0.18 s   99 %  2.97 s   errors  5.1%
 50 clients, errors count  half  0.20 s   99 %  3.59 s   errors  0.0%
 50 clients, by weight     half  0.19 s   99 %  0.89 s   errors  0.4%`),
      text("\"Half\" is the median, and \"99 %\" is the time within which 99 of 100 good answers came."),
      heading("In turn"),
      text("Every server gets 5.5 requests a second. The slow ones can only handle 5. Their queues grow without end, and the slowest answers take more than 12 seconds, although the whole group has enough room. The sick server gets exactly its tenth, so about 5 percent of all requests fail."),
      heading("Fewest open requests"),
      text("Here the client counts how many of its requests are still open at each server and takes the lowest. A slow server keeps requests longer, so it gets fewer new ones. With one client, the times are excellent."),
      text("But look at the errors: 12.5 percent instead of 5. The sick server answers in a millisecond, so it never has anything open. To the client, it looks like the laziest server in the house, and it gets more and more. This is a trap that attracts traffic: the more broken a server is, the more it receives."),
      text("The repair is one line. An error from the last seconds counts like an open request. Then the errors nearly disappear."),
      heading("Many clients see less"),
      text("In reality there is not one client but 50. Each one sees only its own requests. At this speed, a client usually has nothing open at any server, so \"fewest open\" is no more than chance. The slowest answers now take about 3 seconds instead of 0.3."),
      text("This is a general lesson: a rule that was tested with one client may be useless with many."),
      heading("By weight"),
      text("The servers know more than any client. So let them report. With each answer, or once a second, a server says how many requests it finished, how much working time they took, and how many errors it had. From this the client makes a weight:"),
      list(
        "Good answers divided by working time. A quick server gets a large weight.",
        "Multiplied by the share of good answers. A sick one gets almost nothing.",
      ),
      text("The client then chooses by chance, but in proportion to the weights. With 50 clients, this rule has the best slow answers: 0.89 seconds. It did not win with one client, because it chooses by chance and does not see that a server has a short queue at this moment."),
      text("A small number of requests still goes to the sick server. That is intended. Otherwise nobody would notice when it is healthy again."),
      heading("Building it yourself, or not"),
      text("Good rules already exist in many load balancers and libraries. Look in their manuals for these words: \"least request\", \"weighted round robin\", \"outlier detection\", \"slow start\". The last one gives a new server little work at first. If you do write your own rule, test it with this checklist:"),
      steps(
        "A server with half the speed.",
        "A server that answers quickly with errors.",
        "A server that has just started.",
        "Many clients with few requests each.",
        "All servers sick at the same time. The rule must then share the traffic among all of them and not send everything to the last one.",
      ),
      note("Do not only watch the average load of a group. Show the busiest and the quietest member in the same graph. The gap between them is the money you can save."),
    ],
    check: {
      question: "A client sends to the server with the fewest open requests. One server now answers each request at once with an error. What happens?",
      options: ["It gets nothing, because it is broken", "It gets more than its share, because nothing stays open there", "Nothing changes", "The client stops sending"],
      answer: 1,
      why: "Quick errors look like great speed. Recent errors must count against a server.",
    },
  },
  {
    slug: "clients-that-hold-back",
    title: "Clients that hold back",
    summary: "Let clients refuse their own requests when a service is overloaded, and choose how strict they are.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A service can handle 1,000 requests a second, and 5,000 arrive. It protects itself and refuses 4,000. That is right, but a refusal is work, too. The request must be received, read and answered. If saying no costs enough, the service has no strength left for the 1,000 that it wanted to serve."),
      heading("The idea"),
      text("The refusal should happen earlier: in the client, before anything goes over the network. But how does the client know that the service is full? It looks at its own recent past. If it sent 100 requests in the last two minutes and only 20 were accepted, there is no point in sending the next 100 at full speed."),
      text("Each client keeps two numbers for about two minutes:"),
      list(
        "requests: how many its own program wanted to send",
        "accepts: how many of them the service accepted",
      ),
      text("Normally both are equal. When the service refuses, accepts falls behind. The client then throws a part of its new requests away itself. The chance is:"),
      code("The rule", `
chance to refuse = max(0, (requests - K * accepts) / (requests + 1))`),
      text("K says how patient the client is. With K = 2 it holds back only when it has sent more than twice as many requests as were accepted. The 1 at the bottom prevents a division by zero."),
      text("Requests that the client refuses itself still count as requests. Otherwise the client would think after a moment that all was well, and it would send everything again."),
      heading("Try it"),
      text("100 clients, a service with room for 1,000 requests a second. One refusal costs a fifth of a normal answer. During the first 100 seconds, everything is quiet with 800 requests. Then the rush begins."),
      code("Throttle.java", `
import java.util.*;

public class Throttle {
    static final int CLIENTS = 100, ROOM = 1000;           // the backend can serve 1,000 a second

    static void run(String name, double k, int wanted) {
        Random random = new Random(1);
        double[] requests = new double[CLIENTS], accepts = new double[CLIENTS];
        long arrived = 0, served = 0;
        for (int second = 0; second < 400; second++) {      // the rush starts at 100
            List<Integer> queue = new ArrayList<>();
            for (int c = 0; c < CLIENTS; c++) {
                requests[c] *= 119.0 / 120;                // remember about two minutes
                accepts[c] *= 119.0 / 120;
                double refuse = Math.max(0, (requests[c] - k * accepts[c]) / (requests[c] + 1));
                for (int i = 0; i < (second < 100 ? 8 : wanted / CLIENTS); i++) {
                    requests[c]++;                         // counted even if it stays here
                    if (random.nextDouble() >= refuse) queue.add(c);
                }
            }
            double room = ROOM - 0.2 * Math.max(0, queue.size() - ROOM);  // saying no costs work
            Collections.shuffle(queue, random);
            for (int i = 0; i < Math.min(queue.size(), room); i++) {
                accepts[queue.get(i)]++;
                if (second >= 300) served++;
            }
            if (second >= 300) arrived += queue.size();
        }
        System.out.printf("%-10s wanted %5d   arrived %5d   served %4d%n",
            name, wanted, arrived / 100, served / 100);
    }

    public static void main(String[] args) {
        for (int wanted : new int[]{800, 2000, 5000, 10_000}) {
            run("no limit", 1e9, wanted);
            run("K = 2", 2, wanted);
            run("K = 1.1", 1.1, wanted);
        }
    }
}`),
      code("What it prints", `
no limit   wanted   800   arrived   800   served  800
K = 2      wanted   800   arrived   800   served  800
K = 1.1    wanted   800   arrived   800   served  800
no limit   wanted  2000   arrived  2000   served  800
K = 2      wanted  2000   arrived  1742   served  851
K = 1.1    wanted  2000   arrived  1099   served  980
no limit   wanted  5000   arrived  5000   served  200
K = 2      wanted  5000   arrived  1737   served  852
K = 1.1    wanted  5000   arrived  1108   served  978
no limit   wanted 10000   arrived 10000   served    0
K = 2      wanted 10000   arrived  1739   served  852
K = 1.1    wanted 10000   arrived  1107   served  978`),
      text("Without a limit, the service first gets worse and then dies, although it refuses correctly. At 10,000 requests, it only says no. With the rule, it does not matter whether the clients want 2,000 or 10,000: only a bit more arrives than fits. No central place was needed, and no message between the clients."),
      heading("Which K?"),
      text("K = 1.1 looks better in the table. It serves 978 instead of 852. Why would anyone take 2?"),
      list(
        "With K = 2, about one request is refused by the service for each one it accepts. With 1.1, it is about one for ten. The remaining refusals are the way in which clients learn that there is room again. A strict client learns this more slowly.",
        "The two minutes of memory differ from client to client. If accepts and refusals are not shared out evenly, a strict client sometimes holds back although there was room.",
      ),
      text("So use 2 as a start. Take a smaller value if a refusal is nearly as expensive as an answer, for example when the service only reads small things from memory."),
      text("The rule is weak for a client that sends one request every minute. It has almost no past to look at. For such clients, the limit must stay in the service."),
      heading("Not all requests are equal"),
      text("If something has to be refused, it should not be the payment. Give each request a level of importance, for example: must work, should work, can wait, may be dropped. Keep the two counters for each level separately. Then the client holds back the unimportant requests first, because the service refuses those first."),
      text("The level must travel with the request. If a payment calls three other services, those must know that they are working for a payment. And limit who may choose the highest level, or soon everything is important."),
      text("Importance is not the same as hurry. A search hint must be quick, but nobody is harmed if it is missing. A nightly invoice may take an hour, but it must not be lost."),
      heading("Counting in the right unit"),
      text("A limit of \"1,000 requests per second\" becomes wrong with the next version, when a request needs twice the work. Count what is really scarce. This is usually processor time. The service measures how much each request cost and adds it up for each customer."),
      text("Customers then get a share such as \"10 seconds of processor time per second\". All shares together may be more than the service has, because not all customers are busy at the same moment. It is like an airline that sells some seats twice. You need a plan for the day when all come: the levels of importance."),
      text("For its own protection, a service watches how many threads want to work at this moment. If there are clearly more than processors, it begins to refuse the lowest level."),
      note("A client that holds back must be able to do something useful instead: show old data, leave out a box, or ask the user to try later. Otherwise you have only moved the error."),
    ],
    check: {
      question: "Why does the client count the requests that it threw away itself as requests?",
      options: ["To make its report look better", "Because the service asks for them", "Because it would otherwise think that the overload is over and send everything again", "Because each of them costs processor time in the service"],
      answer: 2,
      why: "The chance depends on the gap between wanted and accepted requests. Without its own refusals, the gap would close at once.",
    },
  },
  {
    slug: "the-point-of-no-return",
    title: "The point of no return",
    summary: "Find the load at which a service falls over, see how a few hanging requests stop everything, and plan the way back.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Some services bend when there is too much work. They become slower, and when the rush is over, they recover. Others break. They stay down although the rush ended long ago. The difference is not luck. You can find it out before your users do."),
      heading("Why it does not come back"),
      text("Take ten servers that can each handle 1,000 requests a second. 9,000 arrive. Two servers stop for a small reason. Now each of the remaining eight gets 1,125. They run out of memory and stop as well. The first server is back after a minute and gets all 9,000 requests at once. It falls over in a second. This repeats with every server that starts."),
      text("At 9,000 the group was healthy before. At 9,000 it now stays dead. To save it, the traffic must fall to what the few living servers can carry. If only one of ten is alive, that is less than 1,000. So the load at which a system breaks and the load at which it recovers are two different numbers. Plan with both."),
      heading("Overload that eats the others"),
      text("One kind of overload often turns into the next. A typical chain looks like this:"),
      steps(
        "A new version needs a bit more memory.",
        "The garbage collector, the part of Java that frees memory, works more and takes processor time.",
        "Requests take longer, so more of them are open at the same time.",
        "Open requests need memory, so there is less for the cache.",
        "The database gets more questions and becomes slow.",
        "The health check no longer gets an answer in time, and the server is restarted.",
      ),
      text("In the graphs you then see \"database slow\". The cause is five steps away. If several things look overloaded, ask which of them was first."),
      heading("Two percent can stop everything"),
      text("The next simulation shows a strange case. A service with 200 threads gets 1,000 requests a second. A normal request takes 50 milliseconds, so about 50 threads are busy. 2 percent of the requests ask for one broken part of the data. They hang until the deadline, which is the longest time a request may wait."),
      code("hang.py", `
import heapq, random

def run(deadline, per_key=None, threads=200, rate=1000, seconds=60):
    random.seed(1)
    busy, hung, now, good, total = [], 0, 0.0, 0, 0
    while now < seconds:
        now += random.expovariate(rate)
        while busy and busy[0][0] <= now:
            hung -= heapq.heappop(busy)[1]
        total += 1
        hangs = random.random() < 0.02                 # 2 % ask for one broken shard
        if len(busy) >= threads or (per_key and hangs and hung >= per_key):
            continue                                   # refused at once
        heapq.heappush(busy, (now + (deadline if hangs else 0.05), hangs))
        hung += hangs
        good += not hangs
    needed = rate * (0.98 * 0.05 + 0.02 * deadline)
    print(f"deadline {deadline:5.1f} s, limit per shard {str(per_key):4}: "
          f"answered well {good / total:6.1%}, needed threads {needed:5.0f}")

run(0.5)
run(5)
run(30)
run(30, per_key=50)`),
      code("What it prints", `
deadline   0.5 s, limit per shard None: answered well  98.0%, needed threads    59
deadline   5.0 s, limit per shard None: answered well  98.0%, needed threads   149
deadline  30.0 s, limit per shard None: answered well  30.8%, needed threads   649
deadline  30.0 s, limit per shard 50  : answered well  98.0%, needed threads   649`),
      text("A shard is one part of the data on its own server. The last column is a sum that you can do on paper: requests per second times seconds per request. 980 good ones need 49 threads. The 20 bad ones need 20 times the deadline. With 30 seconds that is 600 threads, and there are only 200."),
      text("So 98 percent of the requests have no problem at all, and still two thirds of them fail. In the graph, the average answer time tells you nothing useful. There are two groups: very quick ones and hanging ones. Always look at the distribution."),
      text("Three things help:"),
      list(
        "A deadline that fits the work. If good answers take 50 milliseconds, 30 seconds is no patience but a trap.",
        "A limit for each target. In the last line, at most 50 threads may wait for the broken part. All others go on working. A common limit is a quarter of the threads for one target or one customer.",
        "Refuse at once if it is known that the target is dead.",
      ),
      heading("Two kinds of cache"),
      text("A cache keeps answers for quick reuse. Ask which kind yours is. If it is empty, are users only slower, or does the service fall over? The first kind saves time. The second kind saves machines: without it, you do not have enough of them."),
      text("The second kind makes every restart dangerous. Suppose 95 percent of the questions are answered from the cache, and the database gets 500 a second. With an empty cache it gets 10,000. Either the database must carry that, or the service has to be started slowly. Let in a small share of the traffic, wait until the cache is filled, and then open further."),
      text("Many caches begin as the first kind and become the second one, because the traffic grows and nobody adds machines. Test it once a year on purpose."),
      heading("Find the point yourself"),
      text("Test with rising load until something breaks. A test that stops at the expected load only tells you that nothing happens there."),
      steps(
        "Raise the load slowly until errors appear. Note the number. A good service still answers nearly this many requests when more arrive.",
        "Go on to the double and to ten times as much. Does it still do useful work?",
        "Go back to normal load. Does it recover alone? How long does it take?",
        "Do the same with a sudden jump, with an empty cache, and with one dependency that does not answer.",
        "Test how the most important clients behave. Do they wait longer after each failure, or do they all come back in the same second?",
      ),
      text("Do this in a test system, or in the live one with a small group of servers, a person at the switch and a quiet hour."),
      text("Test also that the service refuses in time. A queue should be short: if a server has 100 threads and each request takes 100 milliseconds, a queue of 1,000 requests means more than a second of waiting. People have already left by then, and the server works for nobody."),
      heading("The way back"),
      text("When it has happened, go through this list:"),
      steps(
        "Add machines, if they are ready. It is the easiest step, but it does not help alone if everything falls over at once.",
        "Stop the restarts by the health check for a moment. A server that is busy is not dead.",
        "Refuse most of the traffic at the edge, for example 90 or 99 percent. This looks brutal, but it is the only quick way if nothing works at all.",
        "Wait until most servers are healthy and the caches are filled.",
        "Open slowly: 1, 5, 20, 50, 100 percent, with a look at the graphs between the steps.",
        "Switch off extra work: reports, night jobs, expensive functions. Block a single kind of request if it kills servers.",
      ),
      text("Then look for the trigger. If it is still there, for example the new version, the whole thing will begin again."),
      note("Write step 3 down with the exact command and test it. In the bad hour, nobody should first have to look up how to refuse 90 percent."),
    ],
    check: {
      question: "A service breaks at 11,000 requests a second. The rush is over, and 9,000 arrive, as on every normal day. It stays down. Why?",
      options: ["9,000 is always too much for it", "The graphs show old values", "The database has lost its data", "Only a few servers are alive, and all 9,000 fall on them"],
      answer: 3,
      why: "The healthy group could carry 9,000. The few that have just started cannot. The load must fall to what they can carry.",
    },
  },
  {
    slug: "agreeing-on-one-leader",
    title: "Agreeing on one leader",
    summary: "Understand why heartbeats alone create two leaders, and run a small vote that never does.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Some work must be done by exactly one program: sending invoices, writing to a file, giving out numbers. But a single program can fail, so you run several and choose a leader. \"Choose one\" sounds easy. It is one of the hardest problems in this field, and many teams have built it wrong."),
      heading("The simple way that breaks"),
      text("Two programs, A and B. A is the leader and sends \"I am alive\" every second. If B hears nothing for five seconds, B becomes the leader."),
      text("Now the cable between them breaks. A is healthy and goes on. B hears nothing and takes over. There are two leaders, and both write. This state is called a split brain. When the cable is back, you have two different truths and no way to join them."),
      text("B cannot find out the difference between \"A is dead\" and \"I cannot hear A\". No waiting time solves this. A pause in the program, a full network or a stopped virtual machine look exactly the same."),
      text("Some teams let B switch off the power of A first. This is better, but the command travels through a network that may be broken, too. Then either both switch each other off, or nobody dares to take over. Others wake a person. That person sees the same half-truth, only later and tired."),
      heading("The idea: more than half"),
      text("Take five voters instead of two programs. A decision only counts when more than half, so at least three, have agreed. Two groups of three out of five always share at least one voter. This shared voter remembers what was decided before."),
      text("If the network splits into 3 and 2, the side with three can go on. The side with two can do nothing, and this is right. If it splits into 2, 2 and 1, nobody can go on. The system stops, but it never lies."),
      text("So you pay for safety with waiting. It has even been proved that no method can promise both safety and progress at all times if messages may be delayed without limit. Good methods are always safe, and they make progress as soon as the network is halfway healthy."),
      heading("Two rounds"),
      text("A program that wants a decision goes through two rounds. Each attempt has a number, the term. A higher term beats a lower one."),
      steps(
        "\"Promise me that you will ignore everything below term 7. And tell me if you have accepted something before.\" A majority must answer.",
        "\"Accept the value X for term 7.\" If a majority accepts, X is decided.",
      ),
      text("Between the rounds lies the most important rule. If one of the voters reports an older accepted value, you must not propose your own. You take over the one with the highest term. Perhaps it is already decided, and nobody told you. Descriptions of the method often forget this rule. See what it does:"),
      code("leader.py", `
import random

class Voter:
    def __init__(self):
        self.promised, self.term, self.value = 0, 0, None   # on disk before every answer
    def promise(self, term):
        if term <= self.promised: return None
        self.promised = term
        return self.term, self.value                        # what I accepted earlier
    def accept(self, term, value):
        if term < self.promised: return False
        self.promised = self.term = term
        self.value = value
        return True

def race(takes_over):
    voters, log = [Voter() for _ in range(5)], {}           # log: who accepted what in which term
    for term in range(1, 7):                                # six candidates, one after the other
        reached = random.sample(range(5), random.randint(2, 5))      # a bad network
        answers = [a for i in reached if (a := voters[i].promise(term))]
        if len(answers) < 3: continue                       # no majority, give up
        value = f"node {term}"
        oldest = max(answers, key=lambda a: a[0])
        if takes_over and oldest[1]: value = oldest[1]      # the important line
        for i in random.sample(range(5), random.randint(1, 5)):
            if voters[i].accept(term, value):
                log.setdefault((term, value), set()).add(i)
    return {value for (term, value), who in log.items() if len(who) >= 3}

random.seed(1)
for takes_over in (False, True):
    results = [race(takes_over) for _ in range(100_000)]
    print(f"takes over earlier value: {takes_over!s:5}  leader found {sum(map(bool, results)):6}, "
          f"two leaders {sum(len(r) > 1 for r in results):6}")`),
      code("What it prints", `
takes over earlier value: False  leader found  97286, two leaders  83824
takes over earlier value: True   leader found  97222, two leaders      0`),
      text("Each race has six candidates, one after the other, in a bad network that reaches only some of the voters. Without the rule, most races end with two or more decided leaders. With the rule, in 100,000 races it does not happen once. A test is not a proof. But a proof exists, and the test shows how quickly the thing goes wrong when one line is missing."),
      text("The voters write their promise and their value to disk before they answer. A voter that forgets after a restart could promise twice."),
      text("Known names for such methods are Paxos and Raft. Raft uses the same idea, but chooses the leader in a way that only a candidate with all decided entries can win."),
      heading("When two candidates disturb each other"),
      text("Candidate A gets promises for term 7. Before the second round, B gets promises for term 8. A's values are refused, so A tries term 9, B then 10, and so on. Nothing wrong is ever decided, but nothing is decided at all. The cure is simple: after a failure, each one waits for a random time. One of them then gets through."),
      heading("From one decision to daily work"),
      text("One decision is not enough. A database needs a long list: entry 1, entry 2, entry 3. All copies work through the same list in the same order and so come to the same result. For this, the work must not depend on chance or on the clock of the machine."),
      text("With a fixed leader, the first round is needed only once. After that, each entry costs one round. Several entries can travel together. Each voter must write to disk, so the disk sets a limit: if one write takes 10 milliseconds and you write one entry at a time, about 100 entries a second are possible. Bundling makes it thousands."),
      text("Reading is a trap. A leader that has already been replaced, but does not know it, gives old answers. Safe ways are: ask a majority for each read, or let the leader hold a lease, which is a right with an end time. The lease needs clocks that run at about the same speed."),
      heading("Do not build it yourself"),
      text("The program above is for understanding. For real work, use a finished service such as etcd, ZooKeeper or Consul, or a database that has it inside. Your programs only ask: \"Am I the leader?\" Three rules remain for you:"),
      list(
        "The right to lead has an end time and must be renewed. If you cannot renew it, stop the work before it ends, not when somebody complains.",
        "Even so, a program can sleep for a minute and wake up with an old right. So each new leader gets a higher number, and whoever receives its orders refuses lower numbers.",
        "Ordinary requests of users should not need the voting service. If it is away for a minute, the present leader's work and all reading should go on as far as is safe.",
      ),
      note("If you find \"when no heartbeat, then become leader\" in a program with two copies, you have found the next incident."),
    ],
    check: {
      question: "Five voters are split by the network into groups of three and two. What happens?",
      options: ["Both groups choose a leader, and the results are joined later", "Only the group of three can decide, the other one waits", "Nobody can decide until the network is repaired", "The group with the older leader wins"],
      answer: 1,
      why: "Three is more than half of five. Two groups can never both have a majority, and this is what prevents two truths.",
    },
  },
  {
    slug: "where-to-put-the-voters",
    title: "Where to put the voters",
    summary: "Choose the number and the places of voters by calculation: outages, waiting time and the day after a loss.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The last lesson showed that more than half of the voters must agree. Now you have to decide: how many voters, and where? People often answer \"as many as possible, as far apart as possible\". Both halves of this answer are wrong."),
      heading("How many"),
      code("voters.py", `
from math import comb

def alive(n, up=0.99):
    need = n // 2 + 1
    return sum(comb(n, k) * up**k * (1 - up)**(n - k) for k in range(need, n + 1))

for n in range(1, 8):
    print(f"{n} voters: majority {n // 2 + 1}, may lose {(n - 1) // 2}, "
          f"no majority {(1 - alive(n)) * 525600:7.2f} min a year")

ROUND_TRIP = {"here": 0.5, "city": 2, "north": 18, "south": 25, "overseas": 90}   # ms to the leader
def commit(places):                                    # the leader votes for itself at once
    trips = sorted(ROUND_TRIP[p] for p in places[1:])
    return trips[len(places) // 2 - 1]

print()
for places in (["here"] * 3, ["here", "city", "north"], ["here", "north", "overseas"],
               ["here", "here", "city", "north", "south"],
               ["here", "city", "north", "south", "overseas"]):
    left = list(places)
    left.remove(sorted(places[1:], key=ROUND_TRIP.get)[0])          # the nearest helper dies
    need = len(places) // 2                # votes needed besides the leader
    after = sorted(ROUND_TRIP[p] for p in left[1:])
    print(f"{commit(places):5.1f} ms, without the nearest {after[need - 1]:5.1f} ms   "
          + ", ".join(places))`),
      text("The first part assumes that each voter works 99 percent of the time and that they fail independently of each other."),
      code("What the first part prints", `
1 voters: majority 1, may lose 0, no majority 5256.00 min a year
2 voters: majority 2, may lose 0, no majority 10459.44 min a year
3 voters: majority 2, may lose 1, no majority  156.63 min a year
4 voters: majority 3, may lose 1, no majority  311.17 min a year
5 voters: majority 3, may lose 2, no majority    5.18 min a year
6 voters: majority 4, may lose 2, no majority   10.28 min a year
7 voters: majority 4, may lose 3, no majority    0.18 min a year`),
      text("Two voters are worse than one, because both are needed. Four are worse than three: four may also lose only one, but there are more that can fail. So take an odd number."),
      list(
        "Three are enough if a failure is repaired quickly. But during planned work on one voter, no second one may fail.",
        "Five are the usual choice for important things. One may be under repair while another one fails.",
        "Seven are rare. The leader has more to send for each entry, and more places must be cared for. The makers of etcd advise against more than seven.",
      ),
      text("If you need more copies for reading, add copies that do not vote. Many systems know such members. They receive everything but do not count for the majority."),
      text("The real world is less kind than the calculation, because voters fail together: the same power line, the same wrong setting, the same faulty version. So never update two voters at the same time."),
      heading("How far apart"),
      text("With each entry, the leader waits for a majority. It counts itself at once. With three voters it waits for the quicker one of the two others, and with five for the second quickest of four. The slow ones do not matter."),
      code("What the second part prints", `
  0.5 ms, without the nearest   0.5 ms   here, here, here
  2.0 ms, without the nearest  18.0 ms   here, city, north
 18.0 ms, without the nearest  90.0 ms   here, north, overseas
  2.0 ms, without the nearest  18.0 ms   here, here, city, north, south
 18.0 ms, without the nearest  25.0 ms   here, city, north, south, overseas`),
      text("The times are examples of a round trip from the leader. Read each line twice: the first number is the good day, the second one is the day when the nearest helper is gone."),
      text("The third line looks fine at 18 milliseconds. But if the voter in the north fails, each entry has to cross the ocean, and the time is five times longer. If your program only just manages with 18, it fails with 90, although the voting service works correctly. So plan with the second number."),
      text("The fourth line is a good compromise: two voters in the same building, one in the city, two far away. Usually it is quick, and it survives the loss of the whole building, because three are left."),
      heading("What do you want to survive?"),
      text("Go from small to large and stop where it no longer makes sense:"),
      steps(
        "One program or one machine.",
        "One rack with its power supply and its switch.",
        "One building.",
        "One region, for example by a flood.",
      ),
      text("If all users of the service sit in one region, it is useless for the votes to survive its loss. Then the users are gone as well, and you have paid with waiting time every day. A list of switches for one factory needs no voter overseas."),
      heading("The sixth voter"),
      text("You have five voters in five buildings. Somebody wants more safety and adds a sixth in the first building. Now four are needed. If the first building fails, exactly four are left, and no further one may fail. Before, four of five were left and one more could fail. The good intention made it worse."),
      heading("Where the leader sits"),
      text("The leader has the most work: all entries go through it. In many systems you can say which places are preferred. There is a trap in this. Suppose 200 small groups each have their leader in the same building, because it is near the users. If this building fails, all 200 leaders move to the next one at the same moment. The lines there suddenly carry all the traffic. Test this before it happens."),
      heading("Leave the machine time to answer"),
      text("Members notice a dead leader because its messages stop. If they wait too briefly, a short delay already causes an election, and during an election nothing is decided. If they wait too long, a real failure lasts longer. In etcd, the leader reports every 100 milliseconds by default, and the others wait 1,000. Its manual says that the waiting time should be at least ten times the round trip. So with 90 milliseconds overseas, the defaults are already tight."),
      heading("When a voter is lost"),
      list(
        "With five voters and one lost, replace it calmly in the daytime.",
        "With two lost, no more may fail. This is urgent, and planned work stops.",
        "With three lost, the majority is gone. Forcing the rest to continue may lose decisions. Do it only with the written guide of the maker, and expect to repair data afterwards.",
      ),
      text("When you replace a dead member, remove it first and then add the new one. In the other order there are six for a while, and four must agree while one is already dead."),
      text("And keep backups. Voters protect against broken machines. If a program deletes an entry by mistake, all voters agree on the deletion."),
      heading("What to watch"),
      list(
        "How many members are alive, and how far behind the slowest one is.",
        "Is there a leader, and how often does it change? Many changes are a sign of slow disks or a bad network.",
        "The number of decided entries must keep growing. If it stands still while programs send new ones, nothing is being decided.",
        "The time for one disk write. It is part of the waiting time for each entry.",
      ),
    ],
    check: {
      question: "Why are four voters no better than three?",
      options: ["Four voters can end in a draw", "The leader may not vote", "Four need three votes, so they may also lose only one, and there is one more that can fail", "The fourth voter is always slow"],
      answer: 2,
      why: "The majority grows with the number. Only the step from three to five allows a second loss.",
    },
  },
  {
    slug: "a-schedule-without-double-starts",
    title: "A schedule without double starts",
    summary: "Start timed jobs from several machines so that a crash at any moment neither skips nor doubles a job.",
    level: "advanced",
    minutes: 14,
    body: [
      text("On one machine, timed jobs are simple. A small program called cron looks at a list and starts \"every night at 02:00\" what is written there. If the machine is off at 02:00, nothing happens, and often nobody notices. So you want several machines that can start the jobs. And now a new danger appears: two of them start the same job."),
      heading("Skipped or doubled: which is worse?"),
      text("Ask this for every job before you write a line of code."),
      list(
        "Cleaning up old files: skipping is harmless, doubling as well.",
        "Fetching exchange rates: skipping one hour is hardly noticed.",
        "Sending the monthly invoices: doubling is terrible. Skipping is bad, but it can be done by hand the next day.",
      ),
      text("Often skipping is easier to repair than doubling. A mail that was sent twice cannot be called back. So if a scheduler does not know what happened, it should rather do nothing and raise an alarm."),
      text("The best way out is a job that may run twice without harm. \"Set the state of invoice 77 to sent\" can be repeated. \"Send all invoices\" cannot, unless the job writes down each one that it has sent. Such jobs are called idempotent."),
      heading("One leader, one notebook"),
      text("Take three copies of the scheduler. They elect a leader as in the lesson about voting. Only the leader starts jobs. The others wait and know the same list."),
      text("The leader can die at any moment, even between two lines of code. The next one must find out what was already done. So the leader keeps a notebook that the majority of the copies has stored. The question is what to write into it, and when."),
      code("cron.py", `
class Cluster:                                  # starts jobs; a name can exist only once
    def __init__(self): self.jobs = []
    def start(self, name):
        if name not in self.jobs: self.jobs.append(name)

def night(plan, crash_after, cluster, notebook, day):
    """One leader runs the plan and dies after some steps; the next leader takes over."""
    for number, step in enumerate(plan(cluster, notebook, day), 1):
        if number == crash_after: return              # otherwise the next step runs

def careless(cluster, notebook, day):           # an unnamed start, noted afterwards
    if ("done", day) in notebook: return
    cluster.jobs.append(f"report-{day}"); yield
    notebook.add(("done", day)); yield

def timid(cluster, notebook, day):              # noted first, never repeated
    if ("begun", day) in notebook: return
    notebook.add(("begun", day)); yield
    cluster.jobs.append(f"report-{day}"); yield

def careful(cluster, notebook, day):            # noted twice, the name is fixed beforehand
    if ("done", day) in notebook: return
    notebook.add(("begun", day)); yield
    cluster.start(f"report-{day}"); yield
    notebook.add(("done", day)); yield

def no_date(cluster, notebook, day):            # careful, but every day has the same name
    if ("done", day) in notebook: return
    notebook.add(("begun", day)); yield
    cluster.start("report"); yield
    notebook.add(("done", day)); yield

for plan in (careless, timid, careful, no_date):
    print(f"{plan.__name__:9}", end="")
    for crash_after in (1, 2, 3, None):
        cluster, notebook = Cluster(), set()
        for day in ("mon", "tue"):
            night(plan, crash_after, cluster, notebook, day)       # the first leader
            night(plan, None, cluster, notebook, day)              # the second leader
        print(f"  crash after {crash_after}: {len(cluster.jobs)}", end="")
    print()`),
      text("Each plan is tried with a crash after every step, on two days. After each crash a second leader goes through the same plan from the beginning. The column \"crash after None\" is the run without a crash. Two jobs are right: one for Monday and one for Tuesday."),
      code("What it prints", `
careless   crash after 1: 4  crash after 2: 2  crash after 3: 2  crash after None: 2
timid      crash after 1: 0  crash after 2: 2  crash after 3: 2  crash after None: 2
careful    crash after 1: 2  crash after 2: 2  crash after 3: 2  crash after None: 2
no_date    crash after 1: 1  crash after 2: 1  crash after 3: 1  crash after None: 1`),
      heading("Reading the four plans"),
      text("The careless plan starts first and writes afterwards. If the leader dies between the two, the notebook knows nothing, and the next leader starts the job again. The result is four instead of two."),
      text("The timid plan writes first and starts afterwards. If the leader dies in between, the notebook says \"begun\", but nothing was started. The job is lost."),
      text("The careful plan writes twice: before and after. Two entries alone are not enough, however. If the notebook says \"begun\" but not \"done\", the new leader does not know whether the start happened. The name of the job solves this. It is fixed before the start, and the cluster accepts each name only once. So the new leader simply starts again under the same name. If the job is there already, nothing happens."),
      text("The last plan has only one difference: the name does not contain the date. On Tuesday the cluster says \"I already have a job called report\". The job of Monday blocks the one of Tuesday. So the name must contain the planned time. Take the planned time and not the present time, because a second leader comes a minute later."),
      text("If your cluster cannot refuse a double name, there is a second way: look first. Ask whether a job with this name exists or has existed, and only then start."),
      heading("Two more rules for the leader"),
      text("A leader that has lost its right must stop at once, even in the middle of its list. The new one is already working."),
      text("And the start of one job may consist of several calls: make a folder, set rights, start three programs. The crash can happen between any of them. So each single call needs a fixed name or a check, not only the last one."),
      heading("Not all at midnight"),
      text("People love round times. If 3,000 jobs run at 00:00, the cluster is overloaded for ten minutes and then sleeps. Let the system choose the minute, if the exact one does not matter. A calculation from the name of the job always gives the same minute for the same job, and different ones for different jobs."),
      code("A fixed minute for every name", `
import zlib
for name in ("invoices", "exchange-rates", "statistics"):
    minute = zlib.crc32(name.encode()) % 60
    print(f"{minute} 4 * * *   {name}")`),
      text("It prints the minutes 49, 2 and 10. Do not use the function `hash` of Python for this, because it gives other values for texts after each start."),
      heading("In Kubernetes"),
      text("Kubernetes has this built in under the name CronJob. Its documentation is honest: a job is started about once for each planned time. In rare cases it may be two or none, so your job should bear a repetition. These fields are worth knowing:"),
      code("cronjob.yaml", `
apiVersion: batch/v1
kind: CronJob
metadata:
  name: monthly-invoices
spec:
  schedule: "17 4 1 * *"
  timeZone: "Europe/Berlin"
  concurrencyPolicy: Forbid        # never two at the same time
  startingDeadlineSeconds: 3600    # up to one hour late is fine, later is skipped
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: invoices
              image: registry.example/invoices:4.2`),
      text("`concurrencyPolicy: Forbid` skips a run while the last one is still going on. Without it, the default allows both at once. It does not prevent two starts one after the other. `backoffLimit: 2` lets a failed job try again twice, which is one more reason to make the job repeatable."),
      text("Think about the clock as well. In a time zone with summer time, 02:30 does not exist on one night in spring and comes twice on one night in autumn. Use UTC, or keep away from the hours between one and three."),
      note("No scheduler knows whether your job did its work. Let the job report its success to a fixed place, and raise an alarm if this report is missing at 06:00."),
    ],
    check: {
      question: "The notebook says that a job was begun but not that it was finished. The leader has died. What does the careful plan do?",
      options: ["It skips the job and writes \"done\"", "It waits for the old leader", "It starts the job again under the same name, and the cluster ignores a double name", "It starts the job under a new name"],
      answer: 2,
      why: "The fixed name makes the start repeatable. A new name would be a second job.",
    },
  },
  {
    slug: "pipelines-that-never-finish",
    title: "Pipelines that never finish",
    summary: "See why nightly data jobs get stuck as data grows, and hand out work so that slow helpers do no harm.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A job runs every night. It reads yesterday's orders, calculates, and writes a table. In the first year it takes 20 minutes. In the third year it takes seven hours. One morning the table is not there. Nothing in the program was changed. This lesson shows what happens on the way and what you can do."),
      heading("How a good job gets old"),
      text("Large jobs are cut into pieces, often called chunks. Many workers each take one chunk. When the last chunk is ready, the result is ready. Three things go wrong as time passes:"),
      list(
        "The pieces are not equally large. If you cut by customer, the largest customer is one piece. With 1,000 workers, the job still takes as long as this one customer needs.",
        "One piece hangs. Somebody loses patience and starts the job again. If no intermediate results were saved, six hours of work are gone.",
        "The job runs into its own next start. If it is planned every hour and takes 61 minutes, there is always one waiting. After a day without good luck, there are several.",
      ),
      text("The natural reaction is to add workers. Often this makes it worse: all of them start in the same minute and ask the same database, which becomes slow for everybody else, too."),
      heading("Know it earlier"),
      text("Many such jobs only report at the end. Then you learn of the problem when it is too late. Let the job report while it runs:"),
      steps(
        "How many chunks are done, and how many are waiting.",
        "How old the oldest waiting chunk is.",
        "When the job will finish at the present speed.",
        "The time between the start and the finished table, over the last 90 days. If this line climbs, you have some months to act.",
      ),
      text("Raise an alarm when the expected finish is later than the time at which somebody needs the table."),
      heading("A pool of work instead of a big start"),
      text("If data arrives all the time, a job that begins every hour is the wrong shape. Let the workers run all the time. A small master keeps a list of open chunks. A worker asks for one, does it, and reports. Then it asks for the next one."),
      text("Now the number of chunks may grow without a new plan. A worker that is lost only costs its own chunk. If much work comes in, you add workers one at a time."),
      text("But a new question appears. A worker took a chunk and has been silent for a while. Is it dead or just slow? You cannot know. So the master lends the chunk for a limited time. This is called a lease. If the time is over, it gives the chunk to somebody else. And then the first one wakes up."),
      code("pipeline.py", `
import random

def run(guarded, chunks=20):
    lease, files, accepted, at_work, clock, ticket = {}, {}, {}, [], 0, 0
    while len(accepted) < chunks or at_work:
        clock += 1
        for job in [j for j in at_work if j[0] == clock]:    # these workers are ready now
            at_work.remove(job)
            _, chunk, mine, dies = job
            name = f"part-{chunk}-{mine}" if guarded else f"part-{chunk}"
            files[name] = "half" if dies else "complete"     # writing comes first
            if dies: continue                                # no report, the lease runs out
            if guarded and lease[chunk][0] != mine: continue     # somebody else has it now
            accepted[chunk] = name
        free = [c for c in range(chunks)
                if c not in accepted and lease.get(c, (0, 0))[1] < clock]
        for chunk in free[:3]:                               # three workers start every second
            ticket += 1
            lease[chunk] = (ticket, clock + 6)               # yours for six seconds
            ready = clock + random.choice([2, 3, 4, 15])     # one in four is far too slow
            at_work.append((ready, chunk, ticket, random.random() < 0.1))
    return sum(files[name] != "complete" for name in accepted.values())

for guarded in (False, True):
    random.seed(1)
    results = [run(guarded) for _ in range(1000)]
    broken = sum(r > 0 for r in results)
    print(f"guarded {guarded!s:5}: runs with a broken result {broken:4} of 1000")`),
      text("Three workers start every second. One in four is far too slow, and one in ten dies while writing."),
      code("What it prints", `
guarded False: runs with a broken result  409 of 1000
guarded True : runs with a broken result    0 of 1000`),
      text("Without protection, 409 of 1,000 runs contain a broken file at the end, although every chunk was reported as done. This is how it happens: worker 1 is slow. Its lease runs out, and worker 2 finishes the chunk. The master marks it as done. Then worker 1 wakes up, writes into the same file and dies in the middle."),
      heading("Two small rules repair it"),
      list(
        "Each attempt writes to its own file. The name contains the chunk and the number of the attempt. Nobody can overwrite the work of another.",
        "The master accepts a report only from the worker that holds the lease at this moment. It then writes down which file counts.",
      ),
      text("So a late worker may write whatever it likes. Its file is simply never used, and a clean-up removes it later."),
      text("Two more rules are useful in real systems. The report also names the version of the settings with which the worker calculated. If the settings have changed, the work is done again. Otherwise one table contains two kinds of prices. And if the master itself is replaced, it gets a new number, so that reports for the old master are refused."),
      text("The program leaves these two out. It also has a simple master that never dies. In reality, the master writes each change to a journal, so that a new one can continue."),
      heading("When the place fails"),
      text("If the results matter for the business, plan for the loss of a whole data centre. A simple way: the same pipeline is ready in a second place, but it does nothing. A small entry in a voting service says which place is active, and it must be renewed. If it is no longer renewed, the second place takes over at the last finished chunk. The input data must be in both places, of course."),
      heading("Which shape for which work?"),
      list(
        "Data arrives once a day, and the job is far from its limit: a job at a fixed time is fine. It is simple, and simple is good.",
        "Data arrives all day, or the job needs more than half of the time between two starts: use a pool with leases.",
        "Somebody needs the result within seconds: look at systems for streams, which are made for that.",
      ),
      text("Look at the growth when you decide. A job that needs 30 percent of its time today and doubles every year is at its limit in less than two years."),
      note("A nightly job that nobody watches is a promise that nobody checks. Write down who needs its result, and by when."),
    ],
    check: {
      question: "A worker was silent for so long that its chunk was given to another one. Now it reports success. What should the master do?",
      options: ["Accept it, because the work is done", "Accept it and delete the other result", "Refuse it, because the lease now belongs to somebody else", "Start the whole job again"],
      answer: 2,
      why: "Only the present holder of the lease may report. Otherwise two results compete, and nobody knows which one is complete.",
    },
  },
  {
    slug: "backups-you-have-restored",
    title: "Backups that you have restored",
    summary: "Build three nets against data loss, and let a program prove every day that a copy can really be restored.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Nobody wants backups. People want their data back. These are two different things. A job that copies files every night can be green for years, and on the day it matters, the copy is empty. In this lesson the restore is the goal, and the backup is only a step towards it."),
      heading("How data gets lost"),
      text("Think in three questions:"),
      list(
        "Where does it come from? A user deletes by mistake, an operator types the wrong command, a program has a fault, a disk dies, a building burns.",
        "How much is touched? One customer or all of them.",
        "How fast? All at once, or a little every day for weeks.",
      ),
      text("The dangerous corner is a fault in a program that slowly deletes or damages a little. Nobody notices it for a month. All copies of a replicated database faithfully repeat every damage. And a backup that is kept for only 14 days contains nothing good any more."),
      text("So copies in several places are not a backup. They help against broken machines and not against wrong commands."),
      text("An archive is something else again. It keeps things for years, for an auditor. It may take days to find something in it. A backup must bring a service back to life quickly."),
      heading("Three nets"),
      text("Net one catches mistakes by people. Deleted things go into a bin for some weeks. If a program deletes, mark the rows as deleted first, and remove them later with a separate job. Most mistakes are noticed within a few weeks, so 30 to 60 days are common. Be careful with personal data: laws can demand that it is really gone after a certain time."),
      text("Net two is the backup. Use several steps, because fresh and old copies have different uses:"),
      code("backup-plan.txt: a template with example values", `
what      how often        kept     where                     back within
log       all the time     7 days   same region               30 minutes
snapshot  every 6 hours    3 days   same region               1 hour
full      every night      35 days  other region, own account 8 hours
full      first of month   1 year   other provider            2 days

May lose at most     10 minutes of orders (target RPO)
Back at the latest   after 4 hours for orders (target RTO)
Restore test         full copy every night, by a program
Last test by people  4 March, took 3 h 10 min, 2 findings
Can delete copies    only the account "backup-admin", with two people`),
      text("The two short names in the template are common. RPO says how much data you may lose, measured in time. RTO says how long the restore may take until people can work again."),
      text("Two things are often forgotten. A restore takes time: 20 terabytes at 300 megabytes per second need more than 18 hours. If that is too long, cut the data into parts that can be restored side by side. And the live system must not have the right to delete the backups. Otherwise one mistake, or one intruder, reaches both."),
      text("Net three finds damage early. A small program walks through the live data and checks rules that must always hold: every order has a customer, every sum fits its lines, every picture in the list exists as a file. Begin with rules whose break would be a disaster. Run it at least once a day, slowly enough not to disturb. The sooner you notice, the more good copies still exist."),
      heading("A test that looks like the real thing"),
      text("The next program makes a small shop, five backups of it, and one check. Four of the backups are bad in a different way each. Run it in an empty folder, because it makes a folder `copies`."),
      code("recount.py", `
import os, sqlite3, time

def shop(path, orders):
    db = sqlite3.connect(path)
    db.executescript("create table customer(id integer primary key);"
        "create table orders(id integer primary key, customer int, cents int, made int)")
    db.executemany("insert into customer values(?)", [(i,) for i in range(100)])
    now = int(time.time())
    db.executemany("insert into orders values(?,?,?,?)",
        [(i, i % 100, 100 + i % 900, now - (orders - i) * 60) for i in range(orders)])
    db.commit()
    return db

def check(path, expected):
    """Restore a copy into a fresh place, then look at it with the eyes of the shop."""
    try:
        copy = sqlite3.connect(path)
        room = sqlite3.connect(":memory:")
        copy.backup(room)                                       # the restore itself
        if room.execute("pragma integrity_check").fetchone()[0] != "ok": return "damaged"
        rows, newest = room.execute("select count(*), max(made) from orders").fetchone()
        if rows < 0.9 * expected: return f"only {rows} of about {expected} orders"
        if time.time() - newest > 26 * 3600: return "newest order is older than 26 hours"
        lost = room.execute("select count(*) from orders where customer not in"
                            " (select id from customer)").fetchone()[0]
        if lost: return f"{lost} orders without a customer"
        return "good"
    except sqlite3.Error as error:
        return f"cannot be read: {error}"

live = shop(":memory:", 5000)

def save(path, change=None):
    if os.path.exists(path): os.remove(path)
    with sqlite3.connect(path) as target:
        live.backup(target)
        if change: target.execute(change)

os.makedirs("copies", exist_ok=True)
save("copies/fine.db")
save("copies/half.db")
os.truncate("copies/half.db", os.path.getsize("copies/half.db") // 2)
save("copies/empty.db", "delete from orders where id > 10")
save("copies/old.db", "update orders set made = made - 3 * 86400")
save("copies/orphans.db", "delete from customer where id = 7")
for name in ("fine", "half", "empty", "old", "orphans"):
    path = f"copies/{name}.db"
    print(f"{name:8} {os.path.getsize(path):7} bytes  {check(path, 5000)}")`),
      code("What it prints", `
fine       98304 bytes  good
half       49152 bytes  cannot be read: database disk image is malformed
empty      98304 bytes  only 11 of about 5000 orders
old        98304 bytes  newest order is older than 26 hours
orphans    98304 bytes  50 orders without a customer`),
      text("Look at the sizes. Three of the bad copies are exactly as large as the good one. A job that only checks \"is the file there, and is it large enough\" would be content with them."),
      text("The check restores the copy into a new, empty place. Then it asks questions that a shop would ask: are there about as many orders as expected, is the newest one fresh, does everything belong together? \"Expected\" should be a number that comes from the live system at the time of the backup."),
      heading("The same with PostgreSQL"),
      code("restore.sh: run by a scheduler on a separate machine", `
set -e
pg_dump -Fc -f shop.dump shop
createdb shop_check
pg_restore --exit-on-error --no-owner -d shop_check shop.dump
psql -d shop_check -At -c "
  select count(*) > 4500                          as enough_orders,
         max(made) > now() - interval '26 hours'  as fresh
  from orders"
dropdb shop_check`),
      text("This was tested with PostgreSQL 16. It prints `t|t` if both rules hold. `set -e` stops the script at the first error, and `--exit-on-error` does the same inside the restore. With a file that had been cut off, `pg_restore` ended with \"could not read from input file: end of file\" and the exit code 1. In real life, the first line runs on the live side, and the copy comes from the backup store and not from the same disk."),
      text("If a database is large, look at tools that copy the data files and the log. Then you can go back to any minute, for example to one minute before the wrong command."),
      heading("The alarm that is missing"),
      text("An alarm \"the test has failed\" is not enough. If the test machine has been switched off, it does not send anything. So turn it round: the test reports each success with a time, and an alarm rings if the last success is older than 26 hours."),
      text("Watch also how much is being deleted. If ten times more rows than usual disappear within an hour, over all customers together, a person should look at once. Do not make this rule for each customer, because some of them really do clean up."),
      heading("When it happens"),
      steps(
        "Stop the damage. Switch off the job or the program that deletes. Do not restore into a system that goes on deleting.",
        "Stop the clean-up of old copies. The one you need may be deleted tonight.",
        "Find out what is missing, since when, and for whom.",
        "Restore into a new place. Never write over the damaged original, because you may still need it.",
        "Compare and take back only what is missing. Newer changes by users should not be lost.",
        "Tell people honestly what will not come back.",
      ),
      text("A restore for one customer is often harder than for all. Try this case, too, because it is more frequent."),
      note("A backup that has never been restored is a rumour. Write the date and the duration of the last successful restore on the first page of the service."),
    ],
    check: {
      question: "The backup job is green and the file is as large as always. What do you know about the data?",
      options: ["It is complete", "It is complete but perhaps old", "Almost nothing, until a restore and checks of the content have succeeded", "It is protected against wrong commands"],
      answer: 2,
      why: "In the example, three bad copies had the same size as the good one. Only the content shows whether a copy is of use.",
    },
  },
  {
    slug: "a-launch-without-surprises",
    title: "A launch without surprises",
    summary: "Calculate the machines for a launch from its goal, prepare switches, and work through a list that asks for actions.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A launch is every change that people outside will notice: a new service, a new function, the opening in another country. On that day many things happen for the first time at once. This lesson gathers what can be prepared: the machines, the switches, the clients and the list."),
      heading("Say what you want, not how many servers"),
      text("\"We need 14 servers, 5 of them in the north\" is an answer without its question. If the north is delivered late, nobody knows whether 5 in the west would do as well. Go up step by step and ask \"why?\":"),
      steps(
        "5 servers in the north, 5 in the west, 4 in the east.",
        "14 servers in any three places.",
        "Enough for 3,600 requests per second, even if one place and one more server are missing.",
        "99.95 percent of the requests should succeed.",
      ),
      text("With the third form, a program can do the calculation, and do it again whenever something changes."),
      code("capacity.py", `
from itertools import product

PRICE = {"north": 10, "east": 14, "west": 11}              # per server and day
FREE = {"north": 6, "east": 8, "west": 5}                  # servers that can be had
ONE_SERVER = 500                                           # requests a second, from a load test

def holds(plan, demand, sites_lost, servers_lost):
    """Does the plan still carry the demand in the worst allowed case?"""
    sizes = sorted(plan.values())
    left = sum(sizes[:len(sizes) - sites_lost]) - servers_lost      # the biggest sites are gone
    return left * ONE_SERVER >= demand

def cheapest(demand, sites_lost=0, servers_lost=0):
    best = None
    for numbers in product(*(range(FREE[s] + 1) for s in FREE)):
        plan = dict(zip(FREE, numbers))
        cost = sum(PRICE[s] * n for s, n in plan.items())
        if holds(plan, demand, sites_lost, servers_lost) and (not best or cost < best[0]):
            best = cost, plan
    return best or "cannot be done with the free servers"

for name, need in {
    "bare demand":                    (3600, 0, 0),
    "one repair + one failure":       (3600, 0, 2),
    "one site lost":                  (3600, 1, 0),
    "one site lost + one failure":    (3600, 1, 1),
    "20 % growth, one site lost":     (4320, 1, 0),
    "60 % growth, one site lost":     (5760, 1, 0),
}.items():
    print(f"{name:28} {cheapest(*need)}")`),
      code("What it prints: the price per day and the servers in each place", `
bare demand                  (82, {'north': 6, 'east': 0, 'west': 2})
one repair + one failure     (104, {'north': 6, 'east': 0, 'west': 4})
one site lost                (140, {'north': 4, 'east': 4, 'west': 4})
one site lost + one failure  (161, {'north': 5, 'east': 4, 'west': 5})
20 % growth, one site lost   (161, {'north': 5, 'east': 4, 'west': 5})
60 % growth, one site lost   cannot be done with the free servers`),
      text("Compare the first and the fourth line. Safety costs about twice as much here. Now the product lead can decide with a price in front of them, and nobody has to argue about \"14 servers\"."),
      text("The last line is the most useful one. It says in time what is impossible. Then you buy servers, promise less, or launch in one country first."),
      text("The program tries all combinations. For three places this is fine. Large companies use special solving programs, but the input is the same: demand, work per server, free machines, prices, and what may fail. The number 500 must come from a load test and not from a hope."),
      heading("How much demand?"),
      text("Nobody knows. On the first day, a message in the news can bring ten or twenty times more people than planned. So prepare two things. Calculate with the best guess and some reserve, and decide in advance what happens above it: a waiting page, fewer functions, or invitations in groups."),
      text("Look at every number that you multiply. An app that asks for news every ten minutes and is changed to one minute brings ten times more requests, without a single new user."),
      heading("Launch by switch"),
      text("Bring the code to all servers days before, switched off. The launch itself is then only a switch, and so is the way back. A good system for such switches can do this:"),
      list(
        "Turn a function on for 1, 10 or 50 percent of the users. The same user always sees the same.",
        "Turn off each function alone, within a minute, without a new version.",
        "Turn it off by itself if errors rise only in the new part.",
        "Show the numbers of both groups side by side.",
      ),
      text("Remove old switches after some weeks. A forgotten switch is a door to code that nobody has tested for a year. A trading company once turned such old code on by accident and lost hundreds of millions of dollars in less than an hour."),
      heading("Clients that you do not control"),
      text("An app on a million phones is a part of your system, too, and you cannot change it quickly. Before it goes out, it must be able to do these things:"),
      list(
        "After an error it waits, longer each time, and with a random part. It does not repeat requests that were wrong.",
        "Regular requests are spread over the hour.",
        "It asks the server from time to time how often it may come, and whether a function is switched off. This is your brake for a bad day.",
      ),
      heading("The list"),
      text("Each question on a launch list should have a reason in a real outage, and it should ask for something that can be done. \"Is it stable?\" does not help. \"Which part stops first at double load, and what do users see then?\" does."),
      code("launch-list.txt: a template to shorten and extend", `
WHAT        Who uses it, from when, how many? Drawing of all parts.
MACHINES    Demand per second at the peak. Result of the load test, with date.
            Which places may fail?
NEEDS       Every service it calls. What do users see if one is missing?
            Do their owners know the expected number of requests?
CLIENTS     Waiting after errors? Spread in time? Remote brake tested?
WATCH       Target, alarms, one page of graphs. A test request from outside.
BY HAND     What is done by hand each week? Who does it on holidays?
DATA        Backup and a restore that was really tried. Rights, deletion.
OUTSIDE     Contracts, certificates, limits of other companies.
STEPS       1 % on Tuesday 10:00, 10 % Wednesday, 100 % Monday.
            Stop if: errors over 0.5 %, or answers over 800 ms.
BACK        Who switches off, with which command? Tested on ...
AFTERWARDS  Who is on call? When are the extra machines given back?`),
      text("A small change does not need the whole list. Agree on a short way, for example for changes without new servers and with less than 10 percent more traffic. If the way is too long for everything, people find a way around it."),
      text("Read the list again every year. Remove what a tool now does by itself, and add what the last outages taught you."),
      heading("The day itself"),
      text("Launch in the morning in the middle of the week, never on a Friday. Only one large thing on one day. One person has the switch, one watches the graphs, and one talks to support. Agree before on the numbers at which you go back, because with 200 people cheering, nobody likes to stop."),
    ],
    check: {
      question: "Why is \"enough for 3,600 requests per second, even if one place is missing\" better than \"14 servers\"?",
      options: ["It always needs fewer servers", "It names the goal, so the numbers can be calculated again when something changes", "It is easier to order", "It makes a load test unnecessary"],
      answer: 1,
      why: "A number of servers without its reason cannot be changed safely. The goal leaves open how it is reached.",
    },
  },
  {
    slug: "how-a-reliability-team-works",
    title: "How a reliability team works",
    summary: "Protect time for deep work, take over a service in steps, train new people, and help a team that is drowning.",
    level: "advanced",
    minutes: 12,
    body: [
      text("You now know the methods. In daily life, they fail for simpler reasons: nobody has two quiet hours, new colleagues are left alone, and a service came to the team without anybody asking whether it was ready. This last lesson is about work between people."),
      heading("Quiet time and disturbed time"),
      text("There are three kinds of interrupting work: alarms (minutes), tickets (hours or days) and regular tasks such as releases. Each question costs more than its own length. After an interruption of 15 minutes, a person needs time to find back into a difficult task. Four of them break a whole day."),
      text("The answer is not to be harder to reach. Separate the days. Each person knows in the morning: today I am either there for interruptions or for a project, and not for both."),
      list(
        "The person on call does no project work this week. If it is quiet, they do tickets and small repairs.",
        "One or two people have the tickets for a whole week. Do not hand out tickets to everybody by chance.",
        "All others are not disturbed. A question goes to the person whose week it is.",
        "Do not help out in secret. If you quietly do 20 tickets a week, the numbers look healthy and nobody changes anything.",
      ),
      text("A ticket queue also needs a clean-up. If the same ticket comes every week, stop treating it and look for its cause."),
      heading("Taking over a service"),
      text("Many teams receive a service as one receives a parcel. Better is a path with steps:"),
      steps(
        "Agree on the target and on the reason. Is this service important enough for its own on-call duty? If not, two hours of advice may be a better gift.",
        "Examine it. Read the last five incidents. Draw what it needs. Ask: what happens to users if this part is missing? Are errors visible? Can an update take away too many servers at once?",
        "Sort the findings: what must be done before, what can wait. Both teams work on it.",
        "Learn it. The developers show how it works, and the new people repair something real.",
        "Take over in parts: first in the daytime, with the developers as second line, then completely.",
        "Look again every half year. If the service has become restless, it may go back.",
      ),
      text("Step 2 is much cheaper if the reliability people join when the service is still a drawing. It is cheaper still if many services share one frame that already has logs, limits, graphs and slow rollouts built in. Then there is little left to examine."),
      heading("New people"),
      text("\"Here are the instructions, you are on call from Monday\" is the most expensive training. A better path takes some weeks:"),
      code("learning-path.txt: a template for each part of the system", `
Part             payment gateway
Is called by     shop, app; calls bank A, bank B, fraud check
Experts          Mira, Jon
Read             design page, reviews of 3 March and 9 June
Know before you go on
                 Where do you see how many payments fail at bank A?
                 How do you move everything to bank B, and what gets slower?
Do               add one missing graph; make one release with Mira`),
      list(
        "Learn along the path of a real request, from the browser to the database.",
        "Do real, small work early: a graph that is missing, one small change with its release.",
        "Read good old reviews.",
        "Break something on purpose on a spare system. First write down what you expect, then break it, then compare.",
        "Go along on call: first you only receive a copy of the alarms and say what you would do. Later you do it, and an experienced person sits beside you.",
        "As a thank-you, each new person repairs the oldest page of the documentation. Nobody sees its gaps better.",
      ),
      heading("Play an outage"),
      text("Once a week, 40 minutes, no computer needed. One person has prepared a case from the past and knows all the numbers. Another one is \"on call\" and says what they do: \"I look at the errors by region.\" The first one answers: \"Only the north, since 10:12.\" The others listen and may be called. At the end, all talk about it: which graph was missing, which page was wrong?"),
      heading("One hour a week for the service"),
      text("The team and the developers meet each week with a shared page that is filled in before. The order helps:"),
      steps(
        "Planned changes in the next days.",
        "Numbers: target, used budget, load, spare room.",
        "Outages of the last week.",
        "Alarms: should each of them have woken somebody? Was it in the right way?",
        "Things that should have raised an alarm but did not.",
        "The open tasks from last time, each with a name.",
      ),
      text("A different person leads it each time. If two offices take part, let the smaller one lead more often, so that its voice is heard."),
      heading("When a team is drowning"),
      text("Sending five helpers only creates five more people who ask questions. Send one experienced person for some weeks. They do not repair things themselves, because then the problems return when they leave."),
      list(
        "First they look and go along on call. What costs strength? Which small troubles could become large ones: ignored alarms, a tool that only one person knows, a service without a target?",
        "Then they put order into it: write the next review as a good example, and sort the tasks into \"goes away with one repair\" and \"comes back again and again\".",
        "Then they help the team to change. The first step is usually a target, because without one every alarm is equally important. They find a task, give it to somebody in the team, explain why it matters, and look at the result. After three times, the team does it alone.",
      ),
      text("Explaining is the most important part. \"Remove this alarm\" helps once. \"Remove it, because users feel nothing and nobody can do anything at night\" helps the next twenty times."),
      heading("What other trades know"),
      list(
        "Aviation trains with simulators, because nobody may break a real aeroplane. If a test on the live system is too dangerous, build a copy.",
        "Lifeguards are tested without warning, by staged accidents, and must renew their licence.",
        "Factories collect near misses. An accident that almost happened teaches the same and costs nothing. Ask for them without looking for guilty people.",
        "In stock trading, a separate group may stop all trade, and only this group may start it again.",
        "In some trades the rule is: what must happen within half an hour is done by a machine and not by a person.",
      ),
      text("None of them trusts in careful people alone. They change the machine, the rules and the training."),
      note("If you take only one thing from this course: decide in quiet hours what you want to do in loud ones, and practise it."),
    ],
    check: {
      question: "A colleague helps out in secret with 15 tickets a week, although it is not their week. What is the problem?",
      options: ["The tickets are solved too slowly", "Tickets may only be solved by the lead", "The load becomes invisible, so nobody removes its cause", "They learn too much about the service"],
      answer: 2,
      why: "Numbers about load lead to decisions. Hidden work makes a sick queue look healthy.",
    },
  },
];
