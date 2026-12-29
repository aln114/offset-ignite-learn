import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const incidentsDetail: Lesson[] = [
  {
    slug: "four-kinds-of-work-and-three-ways",
    title: "Four kinds of work and three ways",
    summary: "See all work, protect the bottleneck, shorten waiting, and build feedback and learning into daily life.",
    level: "beginner",
    minutes: 10,
    body: [
      text("Why does a team work late every day and still deliver nothing? A small story helps."),
      text("Analogy: a restaurant kitchen has eight cooks but one oven. More orders do not produce more cakes. They only produce a pile in front of the oven."),
      heading("Four kinds of work"),
      list(
        "Projects for the business: new features.",
        "Internal projects: a new server, a better pipeline.",
        "Changes: updates and small requests that come from both.",
        "Unplanned work: outages and urgent repairs. It eats the other three, because nobody planned for it.",
      ),
      text("You can only decide when you see everything. Write every task on one board. Usually, there is far more than anybody believed."),
      heading("The bottleneck"),
      text("In each system, one place limits the result. Often it is a person who knows everything: every outage and every project waits for them."),
      list(
        "Find it.",
        "Use it well: only work that nobody else can do, and no interruptions.",
        "Let everything else follow its pace. Do not start more than it can take.",
        "Widen it: write down what they know, let others do it while they watch, then automate it.",
        "Then look for the next one.",
      ),
      text("An improvement anywhere else changes nothing. Before the bottleneck, it only makes the pile bigger."),
      heading("Why everything waits"),
      text("Waiting time depends on how busy someone is: busy time divided by free time."),
      code("Waiting grows quickly", `
busy 50 %   50/50 =  1 unit
busy 80 %   80/20 =  4 units
busy 90 %   90/10 =  9 units
busy 99 %   99/1  = 99 units`),
      text("If a task goes through seven people who are 90 % busy, it waits 63 units for perhaps one unit of work. So plan free time, and avoid handing tasks on."),
      heading("Less at once"),
      text("Limit the work in progress. When the limit is reached, help to finish something instead of beginning something new. Before accepting work, ask: do we have the people, the parts and the instructions? A board with \"ready, doing, done\" and fixed days for repeated tasks brings calm."),
      heading("The three ways"),
      list(
        "Flow, from left to right: small steps, automated building and testing, environments made by the same scripts, no known faults passed on.",
        "Feedback, from right to left: measurements from live systems, alarms, peer review, stopping the line when the pipeline is red. Developers share the duty for what they built.",
        "Learning: experiments, practising failures, and a fixed part of the time, for example a fifth, for improvement. Improving daily work is more important than doing it.",
      ),
      heading("What helps at the start"),
      list(
        "One calendar for changes, sorted by risk, so that everyone knows what changes today.",
        "When something breaks, ask first what has changed, and test one idea at a time.",
        "Look at what the business needs. A control that a later check covers anyway can be dropped.",
        "Security joins at the beginning and is built into the pipeline.",
        "A small team with its own path can show what is possible.",
      ),
      heading("Wrong ideas"),
      text("It does not replace good habits of operation, it is not only for young companies, it does not forbid rules for auditors, and it is not just automation or a job title. It is cooperation towards one aim."),
      note("Do not blame a person for the bottleneck. The system made it so."),
    ],
    check: {
      question: "Adding a second tester does nothing, because all wait for one database expert. Why?",
      options: ["Testers are slow", "Only an improvement at the bottleneck increases the result", "The expert is lazy", "More people are always worse"],
      answer: 1,
      why: "The pile before the expert would only grow faster.",
    },
  },
  {
    slug: "stability-traps-and-remedies",
    title: "Stability traps and remedies",
    summary: "Recognise the ways in which running systems break, choose a remedy for each, and test failure on purpose.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Tests show that a system can work. Life shows what happens when something else does not. A fault becomes an error, and an error becomes a failure. The aim is to stop cracks from growing."),
      heading("Traps"),
      list(
        "Connections: the greatest danger. A refused one is quick to notice. One that is accepted and never answers holds your thread for ever. A firewall may forget an idle connection, and both sides believe it exists.",
        "Chain reaction: one of eight servers fails, each other gets a seventh more, and the same leak ends the next one sooner.",
        "Cascade: a failure jumps to the layer above, usually through a full pool.",
        "Users: each session costs memory. Robots never come back for it. Expensive actions such as paying should be tested with much higher numbers than usual.",
        "Blocked threads: hidden waits in libraries and caches. Monitoring the process says \"running\". Ask from outside.",
        "Harming yourself: a mail to a million customers with a direct link to one page. Tell operations beforehand, and lead to a simple static page.",
        "Growth: works with two servers, not with fifty, because each talks to each, or all share one lock.",
        "Unequal sizes: 3,000 front threads and 75 behind them.",
        "Everyone at once: a restart, a cache that ends, jobs at midnight. Spread them out by chance.",
        "Automation that runs away: a tool believes that all machines are dead and removes them.",
        "Slow answers are worse than none. Unlimited results: a table that grew to millions of rows.",
      ),
      heading("Remedies"),
      list(
        "Time limits on everything. Repeat later, not at once.",
        "Circuit breaker: closed, open, half open. Show its state to operations.",
        "Bulkheads: separate pools, machines, zones.",
        "Steady state: clean logs, old data and caches automatically, so that nobody has to log in.",
        "Fail fast: check first whether everything needed is there. Let it crash: small parts, quick restart, someone who watches.",
        "Handshake: \"I am full, please wait\". Shed load: refuse at the door. Back pressure: a queue with a limit that slows the sender, inside your own borders.",
        "A test server that behaves badly: accepts and stays silent, sends one byte every 30 seconds, endless answers, wrong content.",
        "Loosen: messages in place of calls. A governor slows automation down in the dangerous direction.",
      ),
      heading("Around the program"),
      list(
        "A machine has several network cards. Bind the administration port only to the inner one.",
        "Clocks in virtual machines jump. Containers have short lives, so nothing important lives there.",
        "A program should: read settings from outside, tell its version, write clear logs, offer health and measurements, and accept its end politely.",
        "Joining it all: names, balancing, limits per caller, finding services. Do not use DNS alone when things change quickly.",
        "Those who control the system need: figures, logs, settings, orders to running processes, safe defaults, and commands rather than only buttons. How costly is one minute of outage, and how likely is it? This tells how much of it you need.",
        "Versions of an interface: accept old and new. Never ask more or return less than before.",
        "Changing structures: first add, then move, at the end remove. Several versions run side by side.",
      ),
      heading("On purpose"),
      text("Break something in a controlled way: stop a server, add delay, cut a zone. First say what \"normal\" is, and what you expect. Start small, keep a way to stop, tell people. Then repair what you find. People can also be part of an exercise: today, the expert is \"on holiday\"."),
      text("Change is normal: small teams that build and run, parts that can be replaced, tools as a platform. If all parts are thrown away sooner or later, make throwing away easy."),
      note("Three stories to remember. One unhandled error while closing a connection stopped all check-in counters of an airline. A shop opened after a redesign and was crushed by sessions of robots. A firewall dropped idle connections at night, so every morning all threads waited."),
    ],
    check: {
      question: "What is worst for the caller?",
      options: ["A refused connection", "A connection that is accepted and then silent", "An error 500", "An error 404"],
      answer: 1,
      why: "Without a time limit, the thread waits for ever. Errors free it at once.",
    },
  },
  {
    slug: "an-outage-hour-by-hour",
    title: "An outage, hour by hour",
    summary: "Follow one invented outage from the first call to the review, and see how a list of changes beats a room full of guesses.",
    level: "beginner",
    minutes: 12,
    body: [
      text("The company in this lesson is invented: a chain of garden shops with an online shop and a wage system. The mistakes are real ones. They happen everywhere."),
      heading("09:10: the call"),
      text("Wages must reach the bank by 17:00. The wage run gives zero hours for everyone who is paid by the hour. People with a fixed salary are fine."),
      text("Asha takes the lead. Her first visit is not to the servers but to the wage office. She asks five things:"),
      list(
        "What should happen, and what happens instead?",
        "Since when? When did it last work?",
        "Who is affected, and who is not?",
        "What is the last moment at which a repair still helps?",
        "What do you do if we cannot repair it in time?",
      ),
      text("The third answer is worth gold. A fault that hits one group and spares another says where to look."),
      heading("09:40: a wrong suspect"),
      text("In the operations room, fifteen people argue about the storage system. It got new firmware last night and fell over at about the same time. Two engineers have already begun to undo the firmware. During the undoing, the storage stops completely, and thirty more systems go down."),
      text("Now there are two outages. The second one is home-made, and it came from a guess that nobody had tested: \"It happened at the same time, so it is the cause.\""),
      code("Test the guess before you act on it", `
Guess:     the storage damages data
Then I would expect:  damage in many systems, in random places
What I see:           one system, one column, every row of one group
Result:    the guess does not fit`),
      text("One column with strange signs in every row does not look like a broken disk. Disks do not know what a column is. A program did that."),
      heading("10:15: what has changed?"),
      text("Asha asks for one list: everything that anybody changed in the last three days. There is no such list. So one person calls round, and it takes until noon. 27 changes come together. For each, one question: could it touch this column?"),
      text("Two remain: the storage firmware, and a security tool that replaces personal numbers by random codes. The tool was installed the evening before, without telling anyone, because an audit was near and the next official date was four months away. Nobody could test it, because there was no test system."),
      text("The wage program reads that column to match people with their hours. A random code matches nobody. No match, no hours."),
      note("Most outages follow a change. So the most valuable page in an outage is a list of the latest changes, with time and name. Prepare it before you need it."),
      heading("15:00: the decision about plan B"),
      text("At 09:30, Asha had agreed with the wage office: \"Prepare plan B in parallel. We decide at three.\" Plan B is to repeat last month's wages and correct them later. It is ugly: people who left are paid, new people are not, and the accounts need corrections. But late wages are worse."),
      text("At three, the repair is not ready, so plan B runs. The wage system works again at 19:00, the storage at 23:00."),
      text("A time for the decision, fixed early, keeps hope from eating the last useful hour."),
      heading("The same team, two weeks later"),
      text("Invoices have stopped going out. This time it looks different."),
      steps(
        "One person leads. Another writes the timeline where all can see it.",
        "The changes of the last 72 hours are on the screen in the first five minutes.",
        "The leader says: \"Nobody touches anything without saying so first. We could lose orders here, and that is worse than waiting.\"",
        "People collect guesses, about twenty. Facts rule out twelve. Each of the other eight gets a name beside it.",
        "The room empties. Everyone checks their own guess. They meet again at a fixed time.",
        "Every hour, a short message goes to those who wait: what we know, what we are doing, when the next message comes.",
      ),
      code("A hypothesis board", `
guess                                 who     would show as              result
certificate of the mail server ended  Tom     errors in the mail log     no errors: out
disk of the invoice server full       Lena    free space below 1 %       61 % free: out
new tax table has a missing country   Ravi    invoices stop at one row   checking
nightly job was moved behind another  Meera   start time in the job log  checking`),
      heading("Do not touch, or do touch?"),
      text("Two kinds of trouble ask for different speed."),
      list(
        "The service is down, but data is safe. Restore it quickly, for example by going back one version.",
        "Data may be lost or doubled. Stop first. Every quick attempt can destroy what you need for the repair.",
      ),
      heading("Three habits that spoil an outage"),
      list(
        "The silent repair. Somebody types something, and the system is back. \"Try again now?\" Nobody knows what happened, so it will come back. Say it before you do it, also when you caused the problem yourself. In a good team, saying so costs nothing.",
        "The circle of blame. \"It was not us, it must be the network.\" Nobody can prove that they did nothing. Ask for times and changes, not for guilt.",
        "Everybody at once. Fifty people at fifty keyboards make fifty changes. Then the cause and the attempts can no longer be told apart. A manager who calls every ten minutes makes it worse. A fixed time for news helps both sides.",
      ),
      heading("Practise while it is quiet"),
      text("Every two weeks, play an outage for thirty minutes. One person invents it. The others must find the list of changes, choose a leader, write the timeline and send one message. What does not work in the exercise will not work at three in the morning."),
    ],
    check: {
      question: "In an outage, one column in one table is damaged for one group of people. What is the most likely cause?",
      options: ["A failing disk", "Too many users", "A program or a change that handles this column", "A slow network"],
      answer: 2,
      why: "Hardware does not know columns or groups. A pattern that follows the meaning of data points to a program.",
    },
  },
  {
    slug: "changes-people-really-announce",
    title: "Changes that people really announce",
    summary: "Start with paper cards, sort changes by risk, and use the calendar to find collisions and work that never gets done.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Many companies have a perfect process for changes, and nobody uses it. The form has forty fields, the answer takes three weeks, and so everyone marks everything as urgent or says nothing at all. This lesson builds one that people keep."),
      heading("Begin with three facts"),
      text("Leave the tool closed. Put blank cards on a table. One card for each planned change:"),
      code("A change card", `
Who:     Tom
What:    order database
Change:  run the maker's maintenance script, Friday 20:30`),
      text("Hang the cards on a calendar on the wall. That is all for the first week. It takes one minute per card, so there is no reason to avoid it. Fields can be added later, each for a reason."),
      heading("What counts as a change?"),
      text("People will argue. Is a restart a change? Is it one to run a script that has been there for years? Is it one to switch a machine on? That last one sounds harmless until a second machine that hands out network addresses is switched on and half the office loses its connection."),
      text("A useful definition: a change is any action on programs, databases, operating systems, networks or machines that could affect a service, whether physical, logical or virtual. If you have to argue for longer than a minute, write a card."),
      heading("Three piles"),
      text("After a week, a middle-sized company may have 400 cards. No committee can discuss 400 changes. It does not have to."),
      list(
        "Routine: done many times, always went well, for example the monthly tax table. Approved once, for ever. The card is still written, so that others can see it.",
        "Fragile: touches one of the ten systems that everybody fears, or the network, or a shared database. The group discusses each of them. Choose the time together with the business, have the right people ready, and know the way back.",
        "Everything between: the person who makes the change asks everyone who could be affected, and collects their yes. The group only checks that this has happened. It does not pretend to understand every detail.",
      ),
      text("Look closely at every tenth card of the middle pile. If trouble comes from one kind of change, move that kind to the fragile pile. The other way round, too: what went well twenty times becomes routine."),
      note("The person nearest to the work decides about the work. The group looks after the rules and the calendar."),
      text("Today, much of this can live in the pipeline: a change in code is a pull request, the review is the second pair of eyes, the tests are the check, and the history is the card. The three piles stay useful. A typical pipeline treats most releases as routine."),
      heading("What the calendar shows"),
      text("On the wall, things become visible that no list shows:"),
      list(
        "170 of 400 changes stand on Friday, the day of the big release. Ask who can move. Many can.",
        "Two teams want to change the same server at the same hour. Neither knew of the other. One phone call decides who goes first.",
        "One name stands on every third card.",
      ),
      text("Preventing trouble is invisible work. When the calendar saves a day, tell everyone."),
      heading("Close every card"),
      text("At the end of each day, mark each card: done, not done, caused trouble. The first time, the result is a shock. Often, more than half was not done: a needed person was busy, storage was not ready, another outage came between."),
      text("That matters, because what is not done stays. Say that 400 new cards arrive each week, and only 40 percent of all open cards get done:"),
      code("The pile, week by week", `
week   open at the start   done   left over
1      400                 160    240
2      640                 256    384
3      784                 313    471
4      871                 348    523`),
      text("And this is the kind version, in which people work faster when the pile is higher. If the team can do 160 a week and no more, 960 are left after four weeks."),
      text("The calendar did not cause this. It was the same before, only nobody knew. Do not remove a thermometer because it shows fever. Ask instead what blocks the work, and whether each card was worth starting."),
      heading("How to keep it alive"),
      list(
        "Everyone who changes something takes part, also security and also the boss. If somebody cannot come, a colleague does.",
        "Do not stop all changes until the new rules are ready. People would learn that the rules are in their way. Let this week's changes pass and start with the next.",
        "Praise those who announce something awkward. Never punish an honest card.",
        "Keep the meeting short. In the third week, a clear card needs less than a minute.",
        "Automate when the rules are steady. First a process that works on paper, then a tool that fits it. The other way round has failed many times.",
      ),
    ],
    check: {
      question: "A team has done the same change 30 times without trouble. How should it be handled?",
      options: ["The committee discusses it each time", "Nobody needs to know about it", "It is approved in advance, but still appears in the calendar", "It is marked as urgent"],
      answer: 2,
      why: "The risk is known and low, so asking again costs time and adds nothing. Seeing it still helps when something breaks.",
    },
  },
  {
    slug: "the-one-person-who-knows-everything",
    title: "The one person who knows everything",
    summary: "Find out why all work waits for one expert, protect their time, and move their knowledge to the team.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("In many teams, there is somebody like Kim. Kim knows how everything fits together. Every outage ends when Kim sits down at the keyboard. Every project waits for Kim. And Kim is tired."),
      text("Nobody planned it. Each time the others called Kim, it was the quickest way for that day. Each time, Kim learned something and the team did not. After five years, the team knows less than it did at the start."),
      heading("Watch for one hour"),
      text("Before you change anything, sit beside Kim and write down what happens."),
      code("One hour at Kim's desk", `
10:02  phone   "Is the database up?"                          12 min
10:14  phone   a manager: orders are stuck, it is urgent      25 min
10:39  visit   a colleague needs a password for a test         4 min
10:43  phone   call back to the first person                  11 min
10:54  project work                                            6 min`),
      text("Kim is late with five project tasks. Kim is not slow, and does not hold on to power. In this hour, there were six minutes for the project. None of the calls is written down anywhere, because writing them down takes longer than solving them."),
      heading("Five steps"),
      text("There is a well-known method for the narrowest place in a system. It fits here."),
      steps(
        "Find the narrowest place. Be sure. If you are wrong, all other steps change nothing.",
        "Waste none of its time. No waiting, no interruptions, and only the most important task.",
        "Let everything else follow its pace. Start no more work than it can take.",
        "Make it wider: more people who can do it, or less that needs it.",
        "Look again. Now something else is the narrowest place.",
      ),
      text("Many teams jump to step 4 and hire people. New people need months until they help, and at first, they need the expert's time. Steps 2 and 3 cost nothing and work next week."),
      heading("Step 2: a door in front of the desk"),
      list(
        "All requests go to one other person, who decides. Phone and mailbox get a message that says so.",
        "A small group of three or four takes over all repairs. Only they may ask Kim, and only after trying.",
        "Kim explains, and they type. That is slow the first time. It is the point.",
        "Every answer becomes a short page: how to recognise it, how to repair it.",
        "Kim does not solve the same problem twice. If it comes back, ask why the page did not help.",
        "Whoever goes around the door gets a friendly call. If it happens again, the bosses talk.",
      ),
      text("Record the terminal while Kim works, if everybody agrees. Someone who says \"I do not know what I did, I just did it\" is not hiding anything. After years, knowledge sinks into the fingers. Watching brings it back."),
      heading("Step 3: not more than it can take"),
      text("Imagine three people in a row. The first needs 2 hours for a job, the second 5, the third 1. What happens if the first begins a new job whenever they are free? And what if there is a limit to the number of jobs that are open?"),
      code("Pace.java", `
import java.util.*;

public class Pace {
    // Every job passes three people: 2 hours, then 5 hours, then 1 hour.
    static void run(String name, int limit) {
        int[] need = {2, 5, 1};
        List<Deque<Integer>> wait = List.of(new ArrayDeque<>(), new ArrayDeque<>(), new ArrayDeque<>());
        Integer[] job = new Integer[3];           // start hour of the job in hand
        int[] left = new int[3];
        int inside = 0, done = 0, hours = 0;

        for (int hour = 0; hour < 160; hour++) {  // four weeks of 40 hours
            if (job[0] == null && inside < limit) { wait.get(0).add(hour); inside++; }
            for (int s = 0; s < 3; s++)
                if (job[s] == null && !wait.get(s).isEmpty()) { job[s] = wait.get(s).poll(); left[s] = need[s]; }
            for (int s = 0; s < 3; s++) {
                if (job[s] == null || --left[s] > 0) continue;
                if (s < 2) wait.get(s + 1).add(job[s]);
                else { done++; inside--; hours += hour + 1 - job[s]; }
                job[s] = null;
            }
        }
        System.out.printf("%-22s finished %d, unfinished %d, average time %d hours%n", name, done, inside, hours / done);
    }

    public static void main(String[] args) {
        run("start when free", Integer.MAX_VALUE);
        run("at most 3 at once", 3);
        run("at most 2 at once", 2);
        run("at most 1 at once", 1);
    }
}`),
      text("Run it with `java Pace.java`:"),
      code("Output", `
start when free        finished 31, unfinished 49, average time 53 hours
at most 3 at once      finished 31, unfinished 3, average time 14 hours
at most 2 at once      finished 31, unfinished 2, average time 9 hours
at most 1 at once      finished 20, unfinished 0, average time 8 hours`),
      text("Read it slowly, because it is surprising. With a limit of two, the team finishes just as many jobs. But each takes 9 hours and not 53, and there is no pile of 49 half-done jobs. The first person was busy all the time without a limit, and all that extra work was worth nothing. With a limit of one, the second person sometimes waits for work, and now the result falls."),
      text("So the best limit is the smallest one that never lets the narrowest place run dry."),
      note("\"Everybody is busy\" is not the aim. \"Things get finished\" is."),
      text("In daily work: mark each task that needs Kim, for example with another colour. Count them. Allow two or three at once. The next one starts when one is finished. Before a task starts, check whether somebody else can do Kim's part."),
      heading("Step 4: wider"),
      list(
        "Pairs: one of the group joins Kim for each project task.",
        "Scripts in place of handwork. The first one is for what Kim does most often.",
        "A week of holiday without a phone for Kim. The team notes everything it could not do. That list is the plan for the next month.",
      ),
      heading("What is in it for Kim?"),
      text("Do not forget to ask. For some, being needed feels good, and a door at the desk feels like a punishment. Offer something real: time for the interesting tasks, a conference, evenings without calls, a say in the design of new systems. There, Kim's knowledge prevents trouble. In repairs, it only ends it."),
    ],
    check: {
      question: "A team limits open jobs from \"no limit\" to two. The number of finished jobs stays the same. What was gained?",
      options: ["Nothing", "The first person works more", "Each job is ready much sooner, and no pile of half-done work is left", "The slowest person becomes faster"],
      answer: 2,
      why: "The slowest place sets the number of finished jobs. A limit only removes the waiting in front of it.",
    },
  },
  {
    slug: "anatomy-of-a-bad-release",
    title: "Anatomy of a bad release",
    summary: "Take one failed release apart, find the moment when each problem could have been stopped, and build a go or no-go list.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Some releases do not fail on the day. They fail weeks before, and the day only shows it. Here is an invented one, put together from mistakes that many teams know: a new online shop that shares its database with the tills in 120 shops."),
      heading("The date comes first"),
      code("How it began", `
3 weeks before   someone in a meeting: "When could the program be finished, at best?"
                 a developer: "Perhaps Friday next week."
2 weeks before   the plan says: open for customers on Friday next week
                 newspaper advertisements are bought and paid for`),
      text("\"The program is finished\" and \"customers can use it\" are two different days. Between them lie tests, machines, monitoring, backups, training, and a way back. If only the first date is asked for, only the first is answered."),
      text("Sentence to remember: \"Finished writing is not finished. What else has to be true before a customer uses it?\""),
      text("Then the usual thing happens. Writing takes longer, the date stays, and everything after it is squeezed: first the tests, then the preparation of the machines."),
      heading("Warning signs in the last week"),
      text("Each of these is a reason to stop and talk. Here, all of them were there."),
      list(
        "For each fault repaired, two new ones are found.",
        "Nobody can say what the test system should look like. Operations builds it three times, wrong each time.",
        "The program should handle 250 orders a second. In the test, it manages 4.",
        "The plan says \"done\" for tasks that are half done, because nobody wants to say otherwise in front of the boss.",
        "Tests move to \"after the release\".",
        "Those who must run it have not been in the planning meetings. They were invited the evening before, or were busy with repairs.",
      ),
      heading("The evening"),
      text("17:00. The release should begin. The program is still being changed."),
      text("19:30. It does not start in the test system. \"It runs on my laptop.\" It does, because somebody installed something on that laptop months ago and forgot it."),
      code("What went back and forth that evening", `
"Take this file."            single files, not a complete version
"Which version is that?"     nobody can say
"Is the port open?"          no, and nobody had mentioned a port
a test takes 3.5 hours       in that time, three newer versions arrive`),
      text("If the test takes longer than the time to the next version, no version is ever tested. Freeze first, then test."),
      text("21:00. The last moment at which going back is easy passes, and nobody notices: the change of the database begins."),
      text("23:00. The change should have finished. It is at 10 percent. An index had been switched on before the data was copied, so each new row must also be sorted into the index. It cannot be stopped without damage. It will be ready on Tuesday."),
      note("Copy the data first, then build the index. And do the whole change once before, with a copy of the real amount of data and a clock in your hand."),
      heading("The next days"),
      text("08:00. The website is open, but the tills in all shops are dead. People write card numbers on paper. The website is slow, loses some orders and charges others three times. In the afternoon, a customer empties the basket and sees somebody else's card number."),
      text("The website had been the worry. The tills were the disaster. Whoever shares a database shares the risk."),
      text("For three days, everyone repairs. All planned work of the whole department stops, about 600 planned changes. That is the true price, and it is in no report."),
      heading("Out of the hole"),
      text("What helped in the end was dull:"),
      list(
        "Only two releases a day, at fixed times.",
        "Only changes with the number of a fault that matters now. Wishes wait.",
        "One person at the door of the release, who gives out version numbers.",
        "One page for the shops: what works, what does not, what to do by hand. Written in the first hour and by someone who knows shops.",
        "Someone who counts the damage: which orders were doubled, which are missing.",
      ),
      heading("Go or no-go"),
      text("Write this list when the project begins. Fill it in two days before. One \"no\" is enough to talk, two are enough to wait."),
      code("Go or no-go", `
[ ] The same package that was tested will be released. It has a number.
[ ] The test system is built by the same script as the real one.
[ ] The expected load was tested, with the expected amount of data.
[ ] The change of the database was rehearsed and timed.
[ ] We know the way back, and until when it is open.
[ ] Everything that shares a part with it was tested, too.
[ ] Someone is watching: measurements, alarms, logs without secrets.
[ ] Those who run it at night have read the instructions and said yes.
[ ] The people in the shops know what to do if it fails.
[ ] Who decides to stop? One name, reachable all evening.`),
      heading("How to say \"wait\""),
      text("\"This is a disaster\" does not help a boss who has paid for advertisements. Compare two prices, and offer a way:"),
      code("Three sentences that can be decided on", `
If we open tomorrow:  probably no tills in 120 shops, for one day or more.
If we wait one week:  the advertisement was too early. Customers are disappointed, but come back.
A way between:        open the website for one town first. The tills stay on the old database.`),
      text("The boss may still say no. Then write down the risk in a calm message, prepare for the fall, and help. \"I told you so\" repairs nothing afterwards. Better: \"What would we have needed to see earlier?\""),
      heading("The deeper reason"),
      text("In this company, a release once took ten minutes. Then an hour, a day, a weekend, a week. Because it hurt so much, it was done more rarely. So each contained more, and hurt more. The circle can be turned round only in one way: release smaller pieces more often, and let machines do the steps. With a release each day, there is no night like this one."),
    ],
    check: {
      question: "Testing one version takes three hours, but a new version comes every hour. What is the first step?",
      options: ["Test faster and skip half", "Stop new versions until one is tested", "Test only the newest", "Release without a test"],
      answer: 1,
      why: "As long as the thing under test keeps changing, no result means anything. After that, make both tests and releases smaller and quicker.",
    },
  },
  {
    slug: "show-the-load-and-ask-for-a-decision",
    title: "Show the load and ask for a decision",
    summary: "Count all promised work, compare it with the hours you have, and turn \"we are too busy\" into a choice for the boss.",
    level: "beginner",
    minutes: 11,
    body: [
      text("\"We have too much to do.\" Everybody says it, so nobody hears it. This lesson shows how to turn the feeling into numbers, and the numbers into a decision."),
      heading("Collect every promise"),
      text("Work comes in through many doors: the project office, the help desk, the boss, a friend in marketing who asks at the coffee machine. No single list knows all of it. So talk with each person for fifteen minutes and ask for one line per task: what is it, for whom, and how long will it still take?"),
      text("Say why you are asking. Otherwise people fear for their jobs and make the list longer or shorter than it is."),
      code("What came together (an invented department of 150 people)", `
projects ordered by the business      35
projects of the department itself     70
changes waiting                      400
repairs                              not counted by anyone`),
      text("More than a hundred projects for 150 people. Hardly anyone works on only one thing, and nobody had known it."),
      heading("Compare with the hours"),
      code("One expert, one week", `
hours in the contract                   40
meetings and mail                       -8
repairs, average of the last 4 weeks   -18
left for planned work                   14

promised:  project A 20, audit 15, changes 10  =  45 hours`),
      text("45 hours of promises, 14 hours of time. That is not laziness, and working late does not solve it. The promises of one week need more than three."),
      text("The largest item is often one that stands in no plan: repairs. In many departments, they take more than half of the time. So the first question is not \"who works more?\" but \"which repairs come back, and how do we end them?\" A broken disk that nobody replaced for two months cost a whole day when the second one broke. Ten minutes a day of looking would have been enough."),
      heading("More people?"),
      text("Perhaps, but not quickly. Finding someone takes months, and learning takes more months. New people also take time from those who know. And if the narrow place is one expert, ten new people before it change nothing."),
      heading("Ask so that it can be answered"),
      text("A bad question: \"What is more important, the new shop or the audit?\" The boss says: \"Both. Life is hard.\""),
      text("A better one shows what each answer costs:"),
      code("One page for the boss", `
What we have:       60 hours a week from the three people who are needed for both.
What is promised:   110 hours a week until the end of March.

Choice 1   shop first    shop on 1 March, audit answers four weeks late
Choice 2   audit first   audit in time, shop on 12 April
Choice 3   both, less    shop without vouchers on 8 March, only the 18 serious audit points

We suggest choice 3. We need an answer by Wednesday,
because on Thursday we begin with whichever it is.`),
      list(
        "Put the choice first and the numbers behind it. The talk may be cut to ten minutes.",
        "Ask for one decision, not for understanding.",
        "Say what happens without an answer: \"Then we do choice 3.\"",
        "Afterwards, write down what was decided in two sentences and send it.",
      ),
      text("Talk with the people beside you, too. The heads of other departments often want the same as you and can give up something. A regular lunch with the head of development has solved more than many meetings."),
      heading("If the answer is no"),
      text("It happens. No money, no people, and both dates stay. Then you still have these:"),
      list(
        "Tell everyone whose task was pushed back. Now, not when they ask. \"It will not be ready on Friday\" is a small problem on Monday.",
        "Do one thing after the other. Half of two things helps nobody.",
        "Take a task away for each one that comes in. \"Gladly. Which of these shall wait for it?\"",
        "Look for work that is not needed at all. Removing it is worth more than doing it quickly.",
      ),
      heading("The free puppy"),
      text("A colleague offers a small tool, written in a summer. It costs nothing. Like a puppy, it is free on the first day. Then it wants food every day: updates, backups, access rights, questions, a new version of the database. Before you say yes, ask: who feeds it in three years?"),
    ],
    check: {
      question: "The boss says \"both are most important\". What helps most?",
      options: ["Say it again, louder", "Do both a little", "Show two or three possible plans with dates, and suggest one", "Decide secretly"],
      answer: 2,
      why: "A person can choose between plans. Nobody likes to choose between two goals without seeing the price.",
    },
  },
  {
    slug: "what-auditors-look-for-in-it",
    title: "What auditors look for in IT",
    summary: "Learn why auditors care about changes and access, how to answer findings, and which card data must never be kept.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("An auditor checks whether a company can prove what it says. Many developers meet one for the first time when a list with hundreds of findings lands on the desk. With a little background, the talk becomes easy."),
      heading("Why a finance auditor looks at servers"),
      text("A company publishes figures: income, debts, profit. The figures come from programs. If anybody can secretly change these programs or their data, nobody can trust the figures. In the United States, a law from 2002, the Sarbanes-Oxley Act, makes the heads of listed companies sign for their figures personally. Its section 404 demands a yearly report on whether the controls behind them work. Many other countries have similar rules."),
      text("So the auditor asks about the general controls in IT:"),
      list(
        "Changes: can an untested or unapproved change reach a system that produces figures? How would you notice?",
        "Access: who can get in? Are the accounts of people who left removed?",
        "Separation of duties: can one person write a program, release it, and change the data?",
        "Operation: do jobs and backups run, and does somebody look when they fail?",
      ),
      text("A finding does not say that somebody cheated. It says that somebody could, and nobody would see it."),
      heading("How serious is it?"),
      code("Three levels, from light to grave", `
deficiency              a control is missing or does not work
significant deficiency  serious enough that those who watch over the figures must know
material weakness       a large error in the figures could stay unnoticed`),
      text("A list of 900 findings frightens people. But perhaps 2 are grave, 16 serious, and the rest are small. Ask at once: \"Which of these matter most, and which system do they concern?\" Begin there."),
      text("A finding that comes back in the third year weighs more than a new one. It shows that promises were not kept."),
      heading("Answering"),
      text("For each serious finding, the auditor expects a short answer:"),
      steps(
        "Is it right? If not, show proof.",
        "What do we do about it?",
        "Who does it, and by when?",
        "What protects us until then?",
      ),
      code("A good answer", `
Finding:   Four developers can write to the live wage database.
Right?     Yes.
Action:    Writing is removed for all. In an emergency, access is opened for two hours,
           with a reason, and every command is recorded.
Who, when: Lena, 15 March
Until then: Each morning, the head of wages gets a list of all changes made by hand.`),
      text("Do not promise what you cannot keep. A later date that is kept is better than an early one that is not."),
      heading("The control that is not needed"),
      text("Before you build something, ask what it protects. In one company, a security team hurried a tool into the wage system because of an audit. The tool stopped the wages of thousands. Afterwards it turned out that this audit had not asked for it."),
      text("Sometimes a later step already catches the error. If the finance team compares the totals with the bank every day, a wrong import is noticed there. Then a further check in the program may be a good idea, but it is not urgent. Draw the way of the figures, mark each place where an error would be found, and look for the gaps. This saves weeks."),
      heading("Card data"),
      text("Anybody who takes card payments must follow the rules of the card industry, called PCI DSS. The most important ones for developers:"),
      list(
        "The three or four digits printed on the card, the complete content of the magnetic stripe or chip, and the PIN must not be kept after the payment has been approved. Not encrypted, not in a log, not on paper.",
        "The long card number may be kept only if there is a reason, and unreadable for others. On the screen, show at most the first digits, which name the bank, and the last four.",
        "Best of all: never touch it. A payment provider shows the input field and gives you a token, a random code that is worthless to a thief.",
      ),
      text("Emergencies are dangerous here. If the tills fail and people write card data on paper, that paper is under the same rules: count it, lock it away, let few people see it, and destroy the forbidden part once the payment is done. Do not scan it, do not mail it. Prepare the paper form in quiet times, without a field for the three digits."),
      note("Never hide something from an auditor, and never destroy papers because one is coming. Say what happened and what you are doing. A found mistake is work. A hidden one can be a crime."),
      heading("Make proof while you work"),
      text("The best proof is a by-product:"),
      list(
        "Every change is a pull request with a review, so there is a list of who changed what and who agreed.",
        "The pipeline is the only way to the live system, so nobody needs a password for it.",
        "Rights are kept in a file, so their history is visible.",
        "Tests of security run with each build, so their results are stored.",
      ),
      text("Then the answer to \"Can you show me?\" takes five minutes. It also helps you: the same list says what changed before an outage."),
    ],
    check: {
      question: "What does \"separation of duties\" mean here?",
      options: ["Each person has their own computer", "No single person can write, approve and release a change alone", "Developers and testers sit in different rooms", "Only managers may see data"],
      answer: 1,
      why: "It makes sure that a mistake or a fraud needs at least two people to stay unnoticed.",
    },
  },
];
