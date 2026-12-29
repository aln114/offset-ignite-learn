import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const incidentsMore: Lesson[] = [
  {
    slug: "how-systems-really-fail",
    title: "How systems really fail",
    summary: "Meet the patterns behind many outages, from blocked threads to sudden crowds, and the design that contains each one.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Passing all tests means that the software does what it should. It does not mean that it survives months of strange traffic and broken neighbours. Large outages mostly follow a few known patterns."),
      text("The chain is usually the same. A fault, such as an uncaught exception, becomes an error, and the error becomes a failure that users see. You cannot prevent every fault. You can put something in the way that breaks the chain."),
      heading("What makes it worse"),
      list(
        "Connections to other systems: the most common source. A neighbour that refuses is harmless. One that accepts and never answers is dangerous.",
        "Blocked threads: all of them wait for the same lock or the same slow call. The process looks alive and does nothing.",
        "Chain reactions: identical servers share the same weakness, so the survivors fail faster.",
        "Unlimited results: a query that returned ten rows in the test returns five million in production.",
        "Crowds of your own making: a newsletter sends everybody to one page at the same minute.",
        "Everything at once: caches that expire together, jobs that all start on the hour.",
        "Machines that multiply mistakes: an automatic scaler with a wrong number removes healthy servers.",
        "Unequal sizes: a hundred front servers can bury three servers behind them.",
      ),
      heading("What helps"),
      list(
        "A time limit on every call, every lock and every wait for a connection.",
        "A circuit breaker that stops calling a sick neighbour.",
        "Bulkheads: separate pools, so that one flood stays in one room.",
        "Fail fast: check beforehand whether the needed parts are available, and refuse at once if not.",
        "Let it crash: a small part that restarts cleanly is better than one in an unknown state. It must start quickly, and someone must watch the restarts.",
        "Steady state: whatever grows must also shrink. Delete old logs, rows and cache entries automatically.",
        "Handshaking and back pressure: a receiver can say \"not now\".",
        "Decoupling: a queue between two systems lets one be down without the other noticing.",
        "Governor: automation acts slowly when an action is dangerous. Starting servers may be fast, and removing them must be slow.",
      ),
      code("Limits in one small client", `
var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build();
var request = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(2)).build();

private final Semaphore room = new Semaphore(20);     // at most 20 calls at once

String price() throws IOException, InterruptedException {
    if (!room.tryAcquire()) throw new BusyException(); // refuse quickly
    try {
        return http.send(request, BodyHandlers.ofString()).body();
    } finally {
        room.release();
    }
}`),
      heading("Test the unpleasant cases"),
      text("Use a stand-in that behaves badly on purpose. It accepts connections and stays silent, sends one byte every ten seconds, or answers with a web page instead of JSON. Let the system run under load for a whole night. Many leaks appear only after hours."),
      note("Assume that every neighbour will fail in the worst way at the worst time. Then decide, for each one, what your users should see."),
    ],
    check: {
      question: "Which neighbour is the most dangerous?",
      options: ["One that refuses connections", "One that accepts and never answers", "One that returns 404", "One that is switched off"],
      answer: 1,
      why: "Silent waiting holds your threads until nothing is left for other requests.",
    },
  },
  {
    slug: "a-method-for-troubleshooting",
    title: "A method for troubleshooting",
    summary: "Search for faults like a scientist: observe, form a theory, test it, and write down what you ruled out.",
    level: "beginner",
    minutes: 7,
    body: [
      text("Some people seem to find faults by instinct. In truth, they follow a method and know the system. You can learn both."),
      heading("The loop"),
      steps(
        "Get a good report: what was expected, what happened, how can it be repeated?",
        "Judge how bad it is. If many people suffer, stop the damage first and search later.",
        "Look: metrics, logs, traces, the current state of each part.",
        "Form a theory that explains what you see.",
        "Test it with an experiment that could prove it wrong.",
        "Repeat until one theory remains. Then repair, and confirm that the problem is gone.",
      ),
      heading("Ways to narrow it down"),
      list(
        "Follow the data from one end to the other, and look at each handover.",
        "Halve it: test in the middle. If the middle is fine, the fault is behind it.",
        "Ask what changed. A release, a setting, more traffic, an expired certificate?",
        "Ask what the system is doing, why, and where its time goes.",
        "Make it simpler: does it happen with one user, one server and no cache?",
      ),
      heading("Traps"),
      list(
        "Looking where the light is, and not where the problem is.",
        "Believing the last cause again. It may be, but check.",
        "Taking two things that happen together for cause and effect.",
        "Preferring an exotic theory. A full disk is more likely than a bug in the kernel.",
        "Changing five things at once. If it then works, you do not know why.",
      ),
      heading("Experiments that teach"),
      text("Test the most likely causes first, unless another test is much quicker or safer. Know beforehand what each result will mean. Consider side effects: more logging may slow the system further. A result that shows \"not this\" is worth writing down, because it saves the next person the time."),
      code("Notes while you search", `
10:02  5% of payments fail since 09:40, only provider "north"
10:05  Release 1.42 was at 09:38. Rolled back at 10:07, no change -> not the release
10:12  curl to provider from one server: TLS error, certificate expired 09:40
10:14  Switched to provider "south". Errors gone at 10:16`),
      heading("In an emergency"),
      text("Do not panic, and get help early. If a test or a change of yours caused it, undo it at once and tell the others. Many outages last longer because someone was ashamed. If the usual tools are down as well, you need a second way in, and you need to have tried it before."),
      note("Afterwards, ask what would have shown you the cause in one minute. Add exactly that log field, alert or page."),
    ],
    check: {
      question: "What makes a good experiment while troubleshooting?",
      options: ["It changes several things at once", "Its result can prove a theory wrong", "It takes a long time", "It needs no notes"],
      answer: 1,
      why: "If every result fits your theory, the test told you nothing.",
    },
  },
  {
    slug: "work-that-flows",
    title: "Work that flows",
    summary: "See four kinds of work, find the bottleneck, shorten feedback, and make room for improvement.",
    level: "beginner",
    minutes: 7,
    body: [
      text("In many companies, developers want to change things quickly, and operations staff want things to stay stable. Both are right, and both get in each other's way. The ideas in this lesson bring them onto one side."),
      heading("Four kinds of work"),
      list(
        "Projects for the business.",
        "Internal projects, such as a new server platform.",
        "Changes, such as updates and small requests.",
        "Unplanned work: emergencies. It pushes everything else aside and is the most expensive.",
      ),
      text("If nobody can see all of it, nobody can decide. Put every task on one board. Teams are often shocked by how much is already under way."),
      heading("Flow"),
      text("Work moves from an idea to a user. Every handover means waiting in a queue. The waiting time depends strongly on how busy the next person is. As a rule of thumb, divide busy time by free time:"),
      code("Waiting grows steeply", `
50 % busy   50 / 50 =  1 unit
80 % busy   80 / 20 =  4 units
90 % busy   90 / 10 =  9 units
99 % busy   99 /  1 = 99 units`),
      text("So a person who is always fully booked slows everybody down. A little slack makes the whole faster."),
      heading("The bottleneck"),
      text("Every flow has one narrowest place. It is often a person who knows everything and is asked by everyone. Improving any other place changes nothing."),
      steps(
        "Find the narrowest place.",
        "Do not waste its time: give it only work that nobody else can do.",
        "Let everything else follow its pace. Do not start more than it can finish.",
        "Widen it: write knowledge down, automate, train a second person.",
        "Look again, because the narrow place has moved.",
      ),
      heading("Feedback"),
      text("Problems should be noticed where they arise, at once. Tests tell the developer within minutes. The team that writes a service also hears its alarms. Dashboards are open to all. When something goes wrong repeatedly, everyone stops and repairs the cause, instead of working around it for years."),
      heading("Learning"),
      text("Reserve a part of each week for improvement, for example a fifth. Without it, old problems take up all the time. Try things out, allow mistakes that are cheap, and practise recovering until it becomes routine."),
      heading("Say what it is for"),
      text("Connect technical work with a goal of the business. \"Update the database\" is hard to defend. \"Without this, checkout stops in the Christmas week\" is easy. Stop projects that nobody can connect to a goal."),
      note("Bringing security and audit people in at the start costs an hour. Bringing them in at the end costs a release."),
    ],
    check: {
      question: "You make a step faster that is not the bottleneck. What happens to the whole flow?",
      options: ["It gets faster", "Hardly anything, and more work piles up", "It stops", "Costs fall"],
      answer: 1,
      why: "The narrowest place still sets the pace, and it now gets a longer queue.",
    },
  },
];
