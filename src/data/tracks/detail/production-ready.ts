import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const productionReadyLessons: Lesson[] = [
  {
    slug: "life-after-the-release",
    title: "Life after the release",
    summary: "Understand what production is, why passing all tests is not enough, and what one hour of failure costs.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Your program passes every test. On the day of the release, the team eats cake. Three weeks later, at half past two in the morning, a phone rings. This course is about that phone call, and about making it rare, short and harmless."),
      text("You need no knowledge of operations to begin. The first lessons use plain words and small examples. The later ones contain Java programs that you can run."),
      heading("What production means"),
      text("Production is the place where real users work with your program. Other places are only rehearsals: your own computer, a test system, a training system."),
      list(
        "In a test, ten people are polite to your program. In production, ten thousand strangers are not.",
        "In a test, the program starts fresh each morning. In production, it runs for weeks.",
        "In a test, the neighbours answer at once. In production, one of them is slow on Tuesdays, and nobody told you.",
        "In a test, the data is small and tidy. In production, there is a customer with 90,000 orders and a name with an emoji.",
      ),
      text("Tests ask whether the program does what it should. Production asks a second question: does it also avoid what it should never do? It should never hang, never lose data, never fall over because one neighbour is ill."),
      text("Analogy: a car on a test track has a clean road, a full tank and a trained driver. The same car must also survive potholes, cheap fuel and somebody who has never read the manual. A good designer thinks about the second life, because it lasts much longer."),
      heading("Where the money goes"),
      text("Many teams treat the first release as the finish. Count the time: perhaps eight months of building, then eight years of running. Most of the cost of a system, and all of its income, lies after the first release."),
      text("So a decision that saves a little while building can be very expensive later. Here is a calculation with invented numbers. A shop earns 9,000 euros an hour on average. Each release switches the shop off for 10 minutes, and there are 50 releases a year."),
      code("The price of \"only ten minutes\"", `
one release      10 / 60 hours x 9,000 euros      =   1,500 euros
one year         50 x 1,500                       =  75,000 euros
five years       5 x 75,000                       = 375,000 euros

releases without a pause, one time:                 60,000 euros of work
saved in five years:  375,000 - 60,000            = 315,000 euros`),
      text("The work pays for itself before the first year is over. Do this sum with your own numbers before you call something \"too much effort\"."),
      text("Lost sales are only the first line of the bill. Marketing also paid for the visitors who now see an error page. If one visitor costs 40 cents to attract and 20,000 of them meet a dead shop, 8,000 euros are gone, and many of these people will not come back."),
      note("The aim is not a system that never has a fault. The aim is a system in which a fault stays small."),
      heading("Early choices last longest"),
      text("At the start of a project, you know the least. Yet the choices of the first weeks are the hardest to change: how the system is cut into parts, how the parts talk, which data belongs together. Even the division of people into teams is already a first plan of the software, because each team will build its own part."),
      text("You cannot avoid this. But you can handle it:"),
      list(
        "Ask, for each early choice, what it means for the people who will run the system. How is it started? How is it updated? What does it show when it is ill?",
        "Prefer choices that can be changed later, even if they look a little less elegant.",
        "Release early, while the system is small. Real users teach you more in a week than a meeting does in a month.",
      ),
      heading("Two kinds of architect"),
      text("Some architects draw a perfect picture and hand it down. All parts are named, all machines are equal, and nobody asks what happens during an update. Others stay close to the running system. They know how much memory a process has left, which part is replaced most often, and which alarm nobody believes."),
      text("Be the second kind, whatever your job title. A drawing has no traffic. The useful question in front of each box and each arrow is: \"And what happens when this one stops?\""),
      heading("What this course covers"),
      list(
        "Stability: how systems break, and patterns that stop the damage.",
        "Capacity: too many users, too much data, too many copies.",
        "Everything around the program: networks, names, clocks, settings, logs, security.",
        "Change: releases that nobody notices, interfaces that grow, and experiments on purpose.",
      ),
      text("The site's other courses show the same words from other sides, for example how to lead an incident or how to set alarms. Here, we look at the design of the software itself."),
    ],
    check: {
      question: "A program passes all its tests. What do you know about its life in production?",
      options: ["It will be stable", "Nothing at all", "It will be fast enough", "It can do what it should, but not how it behaves under strange load and with ill neighbours"],
      answer: 3,
      why: "Functional tests check wanted behaviour. Hangs, leaks and failures of neighbours need other tests and other design.",
    },
  },
  {
    slug: "the-exception-that-closed-every-gate",
    title: "The exception that closed every gate",
    summary: "Follow one small coding mistake until it stops a whole company, and learn how to collect evidence before a restart.",
    level: "beginner",
    minutes: 12,
    body: [
      text("The company in this lesson is invented. It runs 48 swimming pools. Each has ticket gates at the entrance, and there is a telephone line on which a computer voice sells tickets. Both ask the same central service: the tariff service. It knows prices, passes and discounts."),
      heading("The evening"),
      text("At 23:00, two people in operations move the database to its spare machine. They have done this many times. They follow a script, the database is away for some seconds, and at 23:20 everything looks well. They go home."),
      text("At 01:10, all gates of the three pools that are open at night stop. The screens say \"Please wait\". At the same minute, the telephone line goes silent too."),
      text("This is the first clue. Two different programs fell at the same time. So look for what they share: the tariff service."),
      heading("Restore first, but take a picture"),
      text("The night shift has one task that comes before all others: get people into the pools. Finding the cause comes second. But a restart destroys the evidence. So they had agreed on a small script that takes less than two minutes:"),
      code("Evidence before the restart", `
jcmd <pid> Thread.print > threads-1.txt      # what is each thread doing?
sleep 10
jcmd <pid> Thread.print > threads-2.txt      # and is it still doing the same?
ss -tan > sockets.txt                        # open connections of this machine`),
      text("A thread dump is a list of all threads of a Java program with the line of code at which each one stands. Two dumps some seconds apart show the difference between \"busy\" and \"stuck\"."),
      text("Then they restart the gate program. No change. They restart the tariff service. The telephone line comes back by itself. The gates need one more restart. At 01:55, people swim again."),
      note("Decide beforehand which evidence you collect. At one in the morning, nobody invents a good list."),
      heading("Why was the monitoring green?"),
      text("The monitoring asked the tariff service every minute: \"Are you well?\" The answer was \"yes\" all night. The question was answered by a separate small web server inside the program, with its own threads. The threads that did the real work were all stuck, and nobody asked them."),
      text("A check must go the same way as a real request. We come back to this in later lessons."),
      heading("Reading the evidence"),
      text("In the dump of the gate program, 40 of 40 worker threads look like this. The dump is shortened:"),
      code("Gate program: everybody waits for an answer", `
"worker-17" ... runnable
   at sun.nio.ch.SocketDispatcher.read0(Native Method)
   ...
   at pools.gate.TariffClient.priceFor(TariffClient.java:58)`),
      text("They wait for the network. So the cause is on the other side. In the dump of the tariff service, all worker threads look like this:"),
      code("Tariff service: everybody waits for a connection", `
"worker-04" ... waiting on condition
   at java.util.concurrent.ArrayBlockingQueue.take(...)
   at pools.db.Pool.borrow(Pool.java:31)
   at pools.tariff.PriceFinder.find(PriceFinder.java:77)`),
      text("They wait for a free database connection. The pool, a store of open connections that are borrowed and given back, was empty. Yet nobody was using a connection. They had been borrowed and never returned."),
      text("Note how much a thread dump tells you, even without the source: which libraries are in use, which pools exist and how large they are, which neighbours are called, and by which protocol."),
      heading("The mistake"),
      text("The search in `PriceFinder` ended like this. It looks careful. Can you see the hole?"),
      code("The hole", `
} finally {
    if (query != null) query.close();
    if (line != null) line.close();
}`),
      text("When the database moved, all open connections died. The next use of each one failed, which is normal. Then `query.close()` tried to talk to the dead database and threw an exception too. The line after it was skipped. So the connection never went back to the pool."),
      text("Each dead connection was lost in this way. After two hours, the last one was gone. From then on, each request waited for ever, because the pool had no limit for waiting."),
      heading("See it yourself"),
      text("This program has a pool of three connections and a query whose `close()` always fails. The first way is the one above. The second uses `try` with resources, which Java closes one by one even if one of them throws."),
      code("Leak.java", `
import java.util.concurrent.*;

public class Leak {
    static final BlockingQueue<Integer> pool = new ArrayBlockingQueue<>(3);

    record Line(int number) implements AutoCloseable {           // a borrowed connection
        static Line borrow() throws Exception {
            Integer n = pool.poll(500, TimeUnit.MILLISECONDS);   // take() would wait for ever
            if (n == null) throw new TimeoutException("no free connection");
            return new Line(n);
        }
        public void close() { pool.add(number); }                // give it back
    }

    static class Query implements AutoCloseable {
        public void close() { throw new IllegalStateException("network is gone"); }
    }

    static void careless() throws Exception {
        Line line = null;
        Query query = null;
        try {
            line = Line.borrow();
            query = new Query();
        } finally {
            if (query != null) query.close();                    // throws ...
            if (line != null) line.close();                      // ... so this never runs
        }
    }

    static void careful() throws Exception {
        try (Line line = Line.borrow(); Query query = new Query()) {
            // work with both
        }                                                        // closes both, whatever happens
    }

    static void run(String name, Callable<Void> work) {
        pool.clear();
        pool.addAll(java.util.List.of(1, 2, 3));
        for (int i = 1; i <= 5; i++) {
            try { work.call(); } catch (Exception e) {
                System.out.printf("%-9s call %d: %s, free %d%n",
                    name, i, e.getMessage(), pool.size());
            }
        }
    }

    public static void main(String[] args) {
        run("careless", () -> { careless(); return null; });
        run("careful", () -> { careful(); return null; });
    }
}`),
      text("Start it with `java Leak.java`:"),
      code("Output", `
careless  call 1: network is gone, free 2
careless  call 2: network is gone, free 1
careless  call 3: network is gone, free 0
careless  call 4: no free connection, free 0
careless  call 5: no free connection, free 0
careful   call 1: network is gone, free 3
careful   call 2: network is gone, free 3
careful   call 3: network is gone, free 3
careful   call 4: network is gone, free 3
careful   call 5: network is gone, free 3`),
      text("The careful way has the same bad network, and it still has all three connections. The careless way is empty after three failures. With `take()` in place of `poll(500, ...)`, call 4 would never return."),
      heading("The real lesson"),
      text("It is easy to say: \"They should have tested that.\" Look at how it was found: by reading the dumps, the exact line and the exact moment. Before that night, it was one line among 200,000. A test for it needs a database that dies between two particular steps. Nobody writes that test for each line."),
      text("There will always be one more mistake like this. So the better question is: how do we stop a mistake in one part from stopping all others? Here, several things could have done it:"),
      list(
        "A limit for waiting at the pool. The tariff service would have answered with an error, not with silence.",
        "A time limit in the gate program. The gates could have used yesterday's prices.",
        "Separate groups of the tariff service for gates and telephone. One of them would have survived.",
        "A check that takes the real path. The alarm would have rung before the first swimmer did.",
      ),
      text("None of them needs the knowledge of where the mistake is. This is why they work."),
      heading("After the night"),
      text("The review asked for facts, not for a guilty person. It compared the times in the logs, the settings with those of the last backup, and the two dumps. Some clues were wrong: the move of the database at 23:00 looked innocent, because everything had worked afterwards. It was the trigger all the same, two hours earlier."),
    ],
    check: {
      question: "The gates and the telephone line stop at the same minute. What do you look for first?",
      options: ["Two separate faults", "Something that both use", "The newest gate", "A power cut in one pool"],
      answer: 1,
      why: "Independent faults rarely meet in the same minute. A shared part explains both.",
    },
  },
  {
    slug: "how-a-crack-travels",
    title: "How a crack travels",
    summary: "Learn the words for failing systems, see how one fault becomes an outage, and find the places where it can be stopped.",
    level: "beginner",
    minutes: 12,
    body: [
      text("In the last lesson, one skipped line closed 48 pools. This lesson gives you the words to talk about such chains, and shows where to break them."),
      heading("Stress and strain"),
      list(
        "An impulse is a sudden blow: a famous person posts your address, and in one minute, ten times the usual visitors arrive.",
        "Stress is a force that stays: a payment provider that has been slow all week.",
        "Strain is what stress does to your system: more memory in use, more waiting threads, slower pages. The strain often shows in another place than the stress.",
      ),
      text("A system is stable, or robust, if it keeps doing its work under blows, under stress and with broken parts. \"Work\" means that users finish what they came for. A server that is running while nobody can order is not stable."),
      text("Analogy: a glass shelf and a wooden shelf carry the same books. Put one book too many on each. The wood bends, creaks and warns you. The glass gives no sign and then breaks completely. Many programs are glass."),
      heading("Fault, error, failure"),
      text("Three words that are often mixed up:"),
      code("One chain", `
fault      a hole in the program or in the plan: a wrong close(), a missing limit
error      visible wrong behaviour inside: a leaked connection, an empty pool
failure    the system does not answer its users`),
      text("Not every fault leads to an error, and not every error to a failure. The fault in the tariff service slept for years. At each step, the crack can be stopped. That is good news, because you need to stop it only once."),
      heading("Two answers to an error"),
      text("There are two schools. One tries to carry on: catch the error, correct it, keep the program alive. The other says: after an unknown error, the inner state cannot be trusted, so throw this small part away and start a clean one. Both agree on one point: an error must not be ignored. A later lesson shows when the second way is better."),
      heading("Chains are not bad luck"),
      text("Suppose that a database is down one hour in a thousand, and a service hangs one hour in a thousand. If the two had nothing to do with each other, both would meet in only one hour of a million. That sounds safe."),
      text("But they do have something to do with each other. When the database is down, the service waits for it, and then it hangs almost surely. Two things make chains likely:"),
      list(
        "Tight coupling: a problem in one part reaches the next at once, because nothing lies between them.",
        "Hidden connections: nobody knew that the gates and the telephone line share a pool.",
      ),
      text("Under such conditions, people also act on a wrong picture. They restart the innocent part, or they add servers that open even more connections to the sick database."),
      heading("Crack stoppers"),
      text("Walk along the chain of the swimming pools and ask at each step: what could have ended it here?"),
      code("Seven places to stop one crack", `
the code          close each resource safely
the pool          wait 500 ms for a connection, then give an error
the thread        ask over the network from a separate thread with a time limit
the caller        give up after 2 seconds, use yesterday's price
the servers       one group for the gates, another for the telephone
the connection    send messages through a queue in place of waiting calls
the company       a gate can be opened by hand, and people pay on the way out`),
      text("A car has zones at the front that are built to be crushed. They are destroyed so that the people inside are not. You can plan the same: decide which parts may fail first, such as recommendations and statistics, and protect the ones that must live, such as paying."),
      heading("Ask bad questions"),
      text("For each connection to another system, ask this list. It takes an hour and saves nights:"),
      list(
        "What if I cannot connect at all?",
        "What if connecting takes ten minutes?",
        "What if I connect, and then nothing happens?",
        "What if the answer comes after two minutes?",
        "What if the connection ends in the middle of the answer?",
        "What if 10,000 requests arrive while I am waiting?",
        "What if my disk is full when I want to write down the error?",
      ),
      text("You cannot test every combination of every fault. So do not try to write a handler for each. Write a few strong walls that hold against whole families of faults. The next lessons build them."),
      heading("Time is also a test"),
      text("Many faults need days to show themselves. Memory leaks slowly. Tables grow. Connections are closed at night, when nobody uses them. If you release each day, the program never gets old enough. Then comes a holiday, nobody releases for three weeks, and it falls on the ninth day."),
      text("A longevity test runs the program for days with a small, steady load. Include quiet hours, about as long as your real nights, because some connections die only when they are idle. If you cannot run the whole system for a week, run its most important part."),
      note("The question \"how long can it run between two releases?\" has an answer. Better you find it than your users."),
    ],
    check: {
      question: "Which of these is an error in the sense of this lesson?",
      options: ["The pool of connections is empty although no work is going on", "Customers cannot enter the pool", "A missing time limit in the code", "A sudden crowd"],
      answer: 0,
      why: "The empty pool is wrong behaviour inside. The missing limit is a fault, the locked-out customers are a failure, and the crowd is an impulse.",
    },
  },
  {
    slug: "silence-on-the-line",
    title: "Silence on the line: what a connection really does",
    summary: "See the three ways in which a network call can go wrong, measure them in Java, and solve the case of the six o'clock hang.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Every call to another system is the most likely place for trouble. Not because networks are bad, but because there are so many calls. Draw your system as a box in the middle and an arrow for each neighbour: databases, payment, mail, search, partners. Large systems have dozens of arrows. Each will fail one day."),
      text("If all parts call all others, it gets worse quickly: with n parts, there can be n x (n - 1) arrows. For 5 parts, that is 20. For 20 parts, it is 380."),
      heading("What \"connected\" means"),
      text("TCP is the protocol below most calls. To open a connection, three small messages travel: \"May I?\", \"Yes, may I too?\", \"Yes.\" The one who calls sends the first and the last."),
      text("On the called machine, new connections first stand in a waiting line, the listen queue. The operating system answers for the program there. Only when the program calls `accept` does it take the connection out of the line. So your call can be \"connected\" to a program that has been stuck for an hour."),
      heading("Three ways to fail"),
      list(
        "Refused: nothing is listening on that port. The machine says no at once. This is the friendly way.",
        "Connecting takes for ever: the waiting line is full, or a firewall swallows the message. On Linux, a full line normally leads to silence and new attempts, not to a quick no.",
        "Connected and silent: the other side took the call and says nothing.",
      ),
      code("Silence.java", `
import java.io.IOException;
import java.net.*;
import java.util.*;

public class Silence {
    static void attempt(String name, int port) {
        long start = System.nanoTime();
        String result;
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress("127.0.0.1", port), 1000);  // connecting
            socket.setSoTimeout(2000);                                       // each read
            socket.getOutputStream().write("hello\\n".getBytes());
            result = "read " + socket.getInputStream().read();
        } catch (IOException e) {
            result = e.toString();
        }
        long ms = (System.nanoTime() - start) / 1_000_000;
        System.out.printf("%-10s %5d ms  %s%n", name, ms, result);
    }

    public static void main(String[] args) throws Exception {
        InetAddress here = InetAddress.getByName("127.0.0.1");
        ServerSocket closed = new ServerSocket(0, 5, here);
        int nobody = closed.getLocalPort();
        closed.close();
        attempt("refused", nobody);

        try (ServerSocket silent = new ServerSocket(0, 50, here)) {
            attempt("silent", silent.getLocalPort());           // nobody ever calls accept()
        }
        try (ServerSocket full = new ServerSocket(0, 1, here)) {
            List<Socket> waiting = new ArrayList<>();
            for (int i = 0; i < 2; i++) waiting.add(new Socket(here, full.getLocalPort()));
            attempt("queue full", full.getLocalPort());
            for (Socket s : waiting) s.close();
        }
    }
}`),
      code("Output", `
refused        2 ms  java.net.ConnectException: Connection refused (connect failed)
silent      2004 ms  java.net.SocketTimeoutException: Read timed out
queue full  1001 ms  java.net.SocketTimeoutException: Connect timed out`),
      text("The time of the first line varies. The other two needed exactly the limits that we set. Without the two limits, the second case would wait for ever, and the third for minutes."),
      note("A quick no is a gift. Silence takes a thread prisoner. So set both limits, for connecting and for reading, on every connection."),
      heading("The case of the six o'clock hang"),
      text("An invented parcel company has 24 servers with a tracking page. Each morning at six, all of them hang. A restart helps. The next morning, the same. What is special about six o'clock?"),
      text("The first dumps show that all threads stand in the database driver. The database itself is bored. So the team goes one layer deeper and records the network traffic on both sides with `tcpdump`. On the web server, packets leave towards the database. On the database server, nothing arrives."),
      text("What is not there is a clue too. Something between the two swallows the packets: a firewall."),
      heading("Why the firewall did it"),
      text("A firewall keeps a table of connections. If one was quiet for an hour, it assumes that it is over and removes the line. It tells nobody. Both ends still believe that they are connected. After that, each packet of this connection is thrown away."),
      text("In the night, there was almost no traffic. The pool always handed out the connection that had come back last. So one connection was used again and again and stayed warm. The other 29 slept and were dropped by the firewall."),
      text("At six, the first commuters look for their parcels. Now more than one connection is needed. Each server takes a sleeping one, sends a question, and waits."),
      code("Why it hurts for so long", `
sending into silence     Linux repeats the packet, by default up to 15 times:
                         about 13 to 30 minutes until an error
waiting for an answer    without a read limit: for ever`),
      text("The usual advice \"let the pool test a connection before use\" did not help here. The test is itself a question over the dead line, so the test hangs. It helps only if the test has a time limit too."),
      heading("The repair"),
      text("A small sign of life, sent regularly by both sides, keeps the line in the firewall's table. Databases and pools can do this. For HikariCP, a widely used pool for Java, these are the settings that matter here:"),
      code("Pool settings against silent deaths", `
connectionTimeout=2000      wait 2 s for a free connection (default: 30 s)
keepaliveTime=120000        touch idle connections every 2 minutes (now the default)
maxLifetime=1800000         replace each connection after 30 minutes (default)`),
      text("Keep the sign of life well below the firewall's limit. The keepalive of the operating system is off for many programs and starts, on Linux, only after two hours. This is too late for a limit of one hour."),
      text("Also give the database driver a limit for reading. For the PostgreSQL driver it is `socketTimeout`, in seconds."),
      heading("Going below your own layer"),
      text("The team solved the case because someone could read one layer below the code. You do not have to know everything. But learn to look two steps down: from your code to the driver, from the driver to the socket."),
      text("Recording traffic can show personal data and passwords. Ask for permission, record as little as you need, and look at the file on another machine:"),
      code("Record, then read elsewhere", `
tcpdump -i eth0 -w six-oclock.pcap host 10.4.0.12 and port 5432`),
    ],
    check: {
      question: "A connection was quiet for two hours, and a firewall forgot it. What does your program notice?",
      options: ["The connection closes itself", "It gets an exception at once", "Nothing, until it sends something and gets no answer", "The firewall sends an e-mail"],
      answer: 2,
      why: "Both ends still think that they are connected. Only a time limit or a sign of life reveals the truth.",
    },
  },
  {
    slug: "answers-you-should-not-trust",
    title: "Answers you should not trust",
    summary: "Defend your program against strange answers over HTTP, tame foreign libraries, and build a server that misbehaves on purpose.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A neighbour that is silent is bad. A neighbour that answers with nonsense is sometimes worse, because your program believes it."),
      heading("What can be wrong with an answer"),
      text("HTTP looks simple, and this is why people forget to defend themselves. Things that really arrive:"),
      list(
        "A status that you never planned for, such as 206 or 418.",
        "Status 200 with a web page inside, although you asked for JSON. A proxy, a hotel network or an error page did this.",
        "An answer that says it is JSON and is not.",
        "Half an answer. The connection ended in the middle.",
        "An answer that arrives, one byte per second.",
        "An answer without end.",
      ),
      text("There is also a quieter trap: the other side takes the connection and never reads your request. Your computer's send buffer fills up, and then your own writing blocks."),
      heading("Treat it as text until you have checked it"),
      text("An answer from outside is data from a stranger. Check in this order: time, status, type, size, content. Only then build objects from it. A tool that turns every answer directly into an object is comfortable, but it decides for you what happens with missing and surprising fields. At a border, prefer to read the few fields that you need, and handle their absence yourself."),
      heading("A server from hell"),
      text("How do you test all this? The real neighbour is healthy on the day of your test. So build a bad one. It opens one port for each kind of bad behaviour. The program under test only gets another address."),
      code("BadServer.java", `
import java.io.*;
import java.net.*;
import java.net.http.*;
import java.net.http.HttpResponse.BodyHandlers;
import java.time.Duration;
import java.util.concurrent.*;

public class BadServer {
    interface Behaviour { void answer(OutputStream out) throws Exception; }

    static int listen(Behaviour behaviour) throws IOException {
        ServerSocket server = new ServerSocket(0, 50, InetAddress.getByName("127.0.0.1"));
        Thread.ofVirtual().start(() -> {
            while (true) {
                try {
                    Socket socket = server.accept();
                    Thread.ofVirtual().start(() -> serve(socket, behaviour));
                } catch (IOException closed) { return; }
            }
        });
        return server.getLocalPort();
    }

    static void serve(Socket socket, Behaviour behaviour) {
        try (socket) {
            socket.getInputStream().read(new byte[4096]);      // the request, not interesting
            behaviour.answer(socket.getOutputStream());
        } catch (Exception gone) { }                           // the client left
    }

    static void send(OutputStream out, String text) throws IOException {
        out.write(text.getBytes());
        out.flush();
    }

    static final HttpClient http = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(1)).build();

    static String fetch(int port) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/stock"))
            .timeout(Duration.ofSeconds(2)).build();
        var response = http.send(request, BodyHandlers.ofString());
        String type = response.headers().firstValue("Content-Type").orElse("none");
        if (response.statusCode() != 200) throw new IOException("status " + response.statusCode());
        if (!type.startsWith("application/json")) throw new IOException("not JSON but " + type);
        return response.body();
    }

    static final ExecutorService helpers = Executors.newVirtualThreadPerTaskExecutor();

    static String fetchWithin(int port, int seconds) throws Exception {
        Future<String> answer = helpers.submit(() -> fetch(port));
        try {
            return answer.get(seconds, TimeUnit.SECONDS);      // one limit for everything
        } finally {
            answer.cancel(true);
        }
    }

    static void check(String name, Callable<String> work) {
        long start = System.nanoTime();
        String result;
        try {
            result = work.call();
        } catch (Exception e) {
            result = e.getClass().getSimpleName() + ": " + e.getMessage();
        }
        long ms = (System.nanoTime() - start) / 1_000_000;
        System.out.printf("%-16s %5d ms  %s%n", name, ms, result);
    }

    public static void main(String[] args) throws Exception {
        String json = "HTTP/1.1 200 OK\\r\\nContent-Type: application/json\\r\\n"
            + "Content-Length: 8\\r\\n\\r\\n";
        int silent = listen(out -> Thread.sleep(60_000));
        int html = listen(out -> send(out,
            "HTTP/1.1 200 OK\\r\\nContent-Type: text/html\\r\\nContent-Length: 11\\r\\n\\r\\n<h1>Hi</h1>"));
        int cut = listen(out -> send(out, json + "{\\"a\\""));
        int drip = listen(out -> {
            send(out, json);
            for (char c : "{\\"a\\": 1}".toCharArray()) { Thread.sleep(1000); send(out, "" + c); }
        });
        check("silent", () -> fetch(silent));
        check("web page", () -> fetch(html));
        check("half an answer", () -> fetch(cut));
        check("one byte a time", () -> fetch(drip));
        check("same, one limit", () -> fetchWithin(drip, 3));
        System.exit(0);
    }
}`),
      code("Output with Java 21", `
silent            2015 ms  HttpTimeoutException: request timed out
web page            16 ms  IOException: not JSON but text/html
half an answer       3 ms  IOException: fixed content-length: 8, bytes received: 4
one byte a time   8009 ms  {"a": 1}
same, one limit   3002 ms  TimeoutException: null`),
      text("Read the fourth line twice. We had set a limit of 2 seconds, and the call still took 8. In Java up to version 25, the limit of a request ends when the head of the answer has arrived. The body may take as long as it likes. From Java 26, the limit also covers the body."),
      text("A server that sends one byte per minute would hold your thread for hours. The last line shows a cure for older versions: one limit around the whole call."),
      note("Do not believe that a setting named \"timeout\" covers everything. Send a dripping answer and measure."),
      heading("Why this beats a mock"),
      text("A mock is a stand-in object inside your test. It can only return what you think of, and it follows the rules of the interface. The bad server lives outside your program and breaks the rules of the network itself. It finds faults in your code, in the HTTP library and in the settings of both."),
      text("Ideas for more ports: refuse, accept and never read, send a header of 10 MB, answer in the wrong language, close after each request, answer correctly but after 30 seconds, answer with random bytes. One such server can serve all teams. Let it write a log, so that you see what it did to whom."),
      heading("Now switch it on under load"),
      text("A single slow answer harms nobody. So put normal load on your system first, and then switch one neighbour from good to bad. Watch two things:"),
      list(
        "Does your system stay usable for people who do not need this neighbour?",
        "When the neighbour is well again, does your system recover without help?",
      ),
      heading("Libraries from the seller"),
      text("Many companies sell a system and give you a client library for it. Its code runs inside your process, but you did not write it, cannot change it, and it may never have been tested under load. Typical troubles: it has no time limits, it has a hidden pool, it prints to the console, or it calls you back on a thread of its own."),
      text("The last one can lead to a deadlock. Imagine that your thread holds the lock of an object and calls `send()` of the library. The library waits inside for its own thread. That thread is just calling your method, which needs the lock that you hold. Both wait for ever, and each side looks correct when read alone."),
      list(
        "Do not hold a lock while you call foreign code.",
        "Look into the library with a thread dump while it works. Which threads does it have?",
        "Put it behind your own small class with a time limit, so that it can be replaced.",
        "Push the seller for a version with limits. Until then, call it from a separate small group of threads.",
      ),
    ],
    check: {
      question: "A neighbour answers 200 with `Content-Type: text/html`, and you expected JSON. What should your code do?",
      options: ["Parse it anyway, because 200 means success", "Search the page for the price", "Try again without a pause until JSON comes", "Treat it as a failed call and record type and status"],
      answer: 3,
      why: "The status only says that somebody answered. It may have been a proxy and not your neighbour at all.",
    },
  },
  {
    slug: "blocked-threads-and-an-innocent-cache",
    title: "Blocked threads and an innocent cache",
    summary: "Find out why a running program does nothing, repair a cache that locks everyone out, and detect hangs from the outside.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A crash is honest. The process is gone, the platform starts a new one, and everybody knows. A hang is a lie: the process lives, the port is open, the monitoring says \"running\", and no user gets an answer. Most outages of large Java systems look like this."),
      heading("Four reasons why tests do not find it"),
      list(
        "Two threads must meet at one exact moment. With ten requests, this happens once in a year. With ten thousand, once in a minute.",
        "The test runs with one server and few users.",
        "The program is restarted before it can get stuck.",
        "When it happens in a test, somebody restarts it and says \"strange\".",
      ),
      heading("A cache with one door"),
      text("A furniture shop shows the stock of each article. Asking the stock system takes 50 ms, so a developer adds a cache:"),
      code("It looks right, and it is right, until ...", `
synchronized String get(String key) {
    return known.computeIfAbsent(key, CacheLock::remote);
}`),
      text("`synchronized` means: only one thread at a time may be in here. Without it, a plain `HashMap` would break. The unit test is green. The problem is hidden in the word `remote`. A call over the network now happens while the only key to the door is in the pocket of one thread."),
      text("If the stock system does not answer for one sofa, that thread stands in the room and waits. All others stand before the door, also those who want a lamp whose stock is already known."),
      heading("Two versions in one program"),
      code("CacheLock.java", `
import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class CacheLock {
    static String remote(String key) {                    // the stock system: one key hangs
        try { Thread.sleep(key.equals("sofa") ? 3000 : 50); } catch (InterruptedException e) { }
        return "stock of " + key;
    }

    static class OneLock {
        private final Map<String, String> known = new HashMap<>();
        synchronized String get(String key) {             // one lock for all keys
            return known.computeIfAbsent(key, CacheLock::remote);
        }
    }

    static class LockPerKey {
        private final ConcurrentHashMap<String, CompletableFuture<String>> known =
            new ConcurrentHashMap<>();
        private final Executor workers = Executors.newFixedThreadPool(4, task -> {
            Thread t = new Thread(task, "stock-call"); t.setDaemon(true); return t;
        });
        String get(String key) {
            var answer = known.computeIfAbsent(key,       // returns at once
                k -> CompletableFuture.supplyAsync(() -> remote(k), workers));
            try {
                return answer.get(500, TimeUnit.MILLISECONDS);
            } catch (TimeoutException e) {
                return "stock unknown";                   // decided with the shop
            } catch (InterruptedException | ExecutionException e) {
                known.remove(key, answer);                // do not remember a failure
                return "stock unknown";
            }
        }
    }

    static void measure(String name, Function<String, String> cache) throws Exception {
        cache.apply("lamp");                              // lamp is already known
        Thread first = new Thread(() -> cache.apply("sofa"));
        first.start();
        Thread.sleep(100);
        long start = System.nanoTime();
        String result = cache.apply("lamp");
        System.out.printf("%-12s lamp after %4d ms: %s%n",
            name, (System.nanoTime() - start) / 1_000_000, result);
        start = System.nanoTime();
        result = cache.apply("sofa");
        System.out.printf("%-12s sofa after %4d ms: %s%n",
            name, (System.nanoTime() - start) / 1_000_000, result);
    }

    public static void main(String[] args) throws Exception {
        measure("one lock", new OneLock()::get);
        measure("lock per key", new LockPerKey()::get);
    }
}`),
      code("Output", `
one lock     lamp after 2899 ms: stock of lamp
one lock     sofa after    0 ms: stock of sofa
lock per key lamp after    0 ms: stock of lamp
lock per key sofa after  500 ms: stock unknown`),
      text("In the first version, a customer waited 2.9 seconds for a value that was in memory. In real life, the sofa may take minutes, and then all pages stand still because of a line that says \"3 in stock\"."),
      text("The second version puts a promise for the value into the map, not the value itself. Putting it there takes no time, so the door is open again at once. The work happens on other threads, at most four. Several customers who ask for the same sofa share one promise, so the stock system is asked only once. And each customer waits at most half a second."),
      note("Never call another system while you hold a lock. Read every `synchronized` block with this one question."),
      text("`ConcurrentHashMap.computeIfAbsent` has the same trap in small. While the function runs, other changes in the same corner of the map must wait. So the function should return quickly, as it does here."),
      heading("Ask the business"),
      text("\"Must the shop go dark because we cannot say how many lamps there are?\" No developer should answer this alone, and hardly any shop owner would say yes. So agree on the second-best answer: \"stock unknown\", or yesterday's number."),
      heading("Rules for a cache"),
      list(
        "Give it a largest size. A cache without a limit is a memory leak with a nice name.",
        "Measure how often it hits. If a value is used once, the cache only costs memory.",
        "Do not cache what is cheap to produce.",
        "Decide how old a value may be, and how it gets thrown out. Telling 5 servers \"forget article 17\" is easy. Telling 500 is a project.",
        "Ready-made caches such as Caffeine solve most of this. Its asynchronous form stores promises, like the example.",
      ),
      heading("Locks that lie"),
      text("A lock in one process protects nothing when two servers run. If `synchronized` guards the last ticket of a concert, server B sells it while server A holds the lock. Let the database decide: `update ... set free = free - 1 where free > 0`."),
      text("Often you can avoid the lock altogether. Objects that never change can be read by all threads without one. In place of changing a shared object, send a message to the one part that owns it."),
      text("Do not build your own pools and queues from `wait` and `notify`. Use `java.util.concurrent`. Its classes were tested by millions, and nearly all their waiting methods have a version with a time limit."),
      heading("Virtual threads do not save you"),
      text("Since Java 21, a program can have a million virtual threads. This removes one limit: you no longer run out of threads. The waiting remains. A million requests that wait for a lock are still a million people without an answer, and now they fill the memory. The pool of database connections is as small as before."),
      heading("Notice it from outside"),
      list(
        "Let a robot customer, on another network, do a real journey each minute: search, open an article, put it into the basket. If it fails, call somebody.",
        "Count finished work, not running processes. \"Orders in the last five minutes: 0\" tells the truth.",
        "Take a dump at the first sign: `jcmd <pid> Thread.print`. If a hundred threads wait for the same lock, the dump names the one that holds it.",
      ),
    ],
    check: {
      question: "A cache has one lock and loads missing values over the network. One value takes 60 seconds. Who waits?",
      options: ["Only the user who asked for it", "Nobody", "Everyone who asks for anything in this cache", "Only users who ask for the same value"],
      answer: 2,
      why: "The lock belongs to the whole cache, so even values that are present cannot be read.",
    },
  },
  {
    slug: "one-falls-then-all",
    title: "One falls, then all",
    summary: "Calculate why identical servers die one after another, how an illness climbs from layer to layer, and which walls help.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Eight servers do the same work behind a load balancer. One dies. \"No problem,\" says the plan, \"we have seven more.\" Two hours later, all are gone. This lesson shows why."),
      heading("The arithmetic"),
      text("With eight servers, each carries one eighth of the load, 12.5 percent. With seven, each carries one seventh, about 14.3 percent. That sounds like a small step of 1.8 points. But for each server, it is 14 percent more work than before."),
      code("Extra work for each survivor after one death", `
from 8 to 7      8/7 = 1.14     14 % more
from 4 to 3      4/3 = 1.33     33 % more
from 2 to 1      2/1 = 2.00    100 % more`),
      text("If the first one died from a power supply, nothing more happens. If it died because of the load or a leak, the others have the same illness, and now they work harder. The next one dies sooner."),
      heading("Watch it"),
      text("Eight servers share 4,000 requests a second. Each request leaks 200 bytes, and each server has about 2 GB to spare:"),
      code("Chain.java", `
public class Chain {
    public static void main(String[] args) {
        int servers = 8;
        double traffic = 4000;                 // requests per second for all together
        double leak = 200;                     // bytes lost with each request
        double room = 2e9;                     // free memory of each server in bytes
        double used = 0, minute = 0;
        while (servers > 0) {
            double each = traffic / servers;
            double untilNext = (room - used) / (each * leak) / 60;
            minute += untilNext;
            used = room;
            servers--;
            System.out.printf("minute %5.0f: one dies after %4.0f more minutes, %d left%n",
                minute, untilNext, servers);
            room *= 1.05;                      // servers are never quite equal
        }
    }
}`),
      code("Output", `
minute   333: one dies after  333 more minutes, 7 left
minute   348: one dies after   15 more minutes, 6 left
minute   361: one dies after   13 more minutes, 5 left
minute   373: one dies after   11 more minutes, 4 left
minute   382: one dies after   10 more minutes, 3 left
minute   390: one dies after    8 more minutes, 2 left
minute   395: one dies after    5 more minutes, 1 left
minute   398: one dies after    3 more minutes, 0 left`),
      text("More than five hours of peace, and then seven deaths in 65 minutes, faster and faster. An invented record shop saw this each day at lunchtime on its search servers. When somebody drew all restarts on one time line, they formed a cluster around each daily peak. That picture showed the cause: a leak that grows with traffic, not a series of accidents."),
      heading("Against the chain"),
      list(
        "Find the leak. This is the only real cure.",
        "Until then, restart one server after another before it is full, in the quiet hours.",
        "An automatic scaler can win the race if it replaces servers faster than they die. It hides the leak, so set an alarm on the number of replacements.",
        "Divide the servers into groups, for example four for the shop and four for partners. A chain reaction then stops at the wall.",
      ),
      heading("The illness climbs"),
      text("A chain reaction runs sideways, among equals. A cascade runs upwards, from a layer to the one that calls it. A slow database makes the service slow, the service makes the website slow, and the visitor sees a dead shop."),
      text("The bridge is nearly always a shared, limited thing: a pool of threads or connections. All of its places are taken by calls that wait. The next request finds no place, although it does not even need the sick neighbour."),
      text("Look hardest at services that many others call. If the login service hangs, everything above it hangs. Such a service deserves the best protection, more copies and the strictest limits."),
      heading("Help that harms"),
      text("Programmers want to help and repeat the failed call at once. An invented mail program did this in a loop without a pause, and wrote an error line for each attempt. When the mail server had a problem of ten seconds, the loop used all processors and filled the disk with logs. The small problem was over long before the large one."),
      text("Another kind of help is the safety call: if the answer does not come within 100 ms, ask a second server as well and use the first reply. That is good for rare delays. When everything is slow, it doubles the load just at the wrong moment. Allow it only for a small share of calls, for example 2 percent."),
      note("The commonest causes of a cascade are calls without a time limit and pools without a limit for waiting. Both are found by reading the settings, today."),
      heading("Slow is worse than dead"),
      text("A dead neighbour frees you at once. A slow one costs you a thread for the whole time, and visitors make it worse: they press \"reload\", and each reload is a new request while the old one still runs."),
      text("So a service should know its own speed. If it promised to answer within 100 ms, and the average of the last 20 answers is 400, it is honest to refuse some work with a quick error. Where does slowness come from? Often from memory that is almost full, so that the garbage collector works more than the program. Or from too many small packets, or from waiting for a lock."),
    ],
    check: {
      question: "One of four equal servers dies. By how much does the work of each remaining one grow?",
      options: ["By 25 percent", "By about 33 percent", "By 4 percent", "By 100 percent"],
      answer: 1,
      why: "Each had one quarter and now has one third. One third divided by one quarter is 1.33.",
    },
  },
  {
    slug: "the-launch-that-lasted-half-an-hour",
    title: "The launch that lasted half an hour",
    summary: "Follow a new shop from its opening to its fall, and see why a passed load test said nothing about real visitors.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("An invented furniture company builds a new online shop for two years. The old one is switched off, the new one opens on a Tuesday at 10:00. The mood is excellent."),
      code("Tuesday", `
10:00   the address points to the new shop
10:05   12,000 open sessions, all is well
10:20   the first complaints: "slow"
10:35   70,000 open sessions, no page is delivered any more`),
      text("The load test had been passed. How could this happen?"),
      heading("What was tested"),
      text("The sellers had asked for 20,000 visitors at the same time. The first test died at 900, because a page locked a table for each visitor. For three months, the team repaired, measured, and repaired again. At the end, they reached 11,000. The date could not be moved, so the goal was changed to 10,000, and the test was \"passed\"."),
      text("That was the first gap, and everybody knew it. The second gap was worse, and nobody saw it. The test visitors were polite:"),
      list(
        "They began on the home page, searched, looked at one article, and some of them bought it.",
        "They waited a few seconds between two pages.",
        "They accepted cookies.",
        "They went away at the end.",
      ),
      heading("Who really came"),
      list(
        "Old links. Search engines knew 200,000 addresses of the old shop. Each visitor from there landed on \"not found\". This page was built by the application server and opened a session.",
        "Search robots, which read the whole new shop in one morning. They do not keep cookies. The number of the session was written into each link instead, so each page of the robot opened a new session: about ten per second from one robot alone.",
        "Price hunters: programs of other companies that fetch all prices, again and again, from many addresses.",
        "Impatient people with ten tabs and a finger on \"reload\".",
      ),
      text("None of them was evil. No test had contained them."),
      heading("The weight of a session"),
      text("A session is the memory of the server for one visitor: the basket, the login, the last search. A web server cannot see that somebody has left. It keeps the session until a time is over, here 30 minutes."),
      text("This shop stored all search results in the session, up to 500 articles, so that the visitor could turn pages quickly. And it copied each session to a second server for safety."),
      code("The bill", `
70,000 sessions x 250 KB          = 17.5 GB
and a copy of each                = 35 GB
the servers had                     24 GB for everything`),
      note("Count what one visitor costs in memory after they have gone. A person who looks at one page costs the server 30 minutes."),
      heading("Sessions on a diet"),
      list(
        "Keep only keys in it: the number of the customer, the number of the basket. Never lists of results.",
        "Think of it as a cache. If it is lost, the program must be able to build it again.",
        "Open it only when it is needed. Someone who only reads needs none.",
        "Give no session to robots or to error pages.",
        "Keep it out of the application's memory, for example in Redis, with an end time.",
      ),
      heading("The rescue"),
      text("The team could not repair the shop in an hour. They built a door in front of it:"),
      list(
        "A small static page checks whether the browser keeps cookies. Who does not, stays outside.",
        "The door lets only a certain share of new visitors in. The others see a friendly waiting page. The people already inside can finish buying.",
        "Addresses of price hunters are blocked for some hours. The blocks end by themselves, because addresses change owners.",
        "The copying of sessions was switched off.",
        "The home page had needed hundreds of database queries for each visitor, although it was the same for all. Now it was a file, made anew every few minutes.",
      ),
      text("On Wednesday, the shop worked again, with an open share of 25 percent at first. It took weeks until the door could stand wide open. Some of the emergency measures were still there years later. Give each one an owner and an end date on the day you build it."),
      heading("Robots, seriously"),
      text("A file `robots.txt` tells robots which parts they should not visit. Since 2022, it has been an official internet standard, RFC 9309. The same document says that it is no form of access control. Polite robots follow it. For the others, you need limits at the door for each address or key, and terms of use for the lawyers."),
      text("Real attacks with floods from thousands of machines must be stopped before your line, by your provider or a service for this. Many such products have to learn first what normal traffic looks like. So buy them months before you need them."),
      heading("Two safety nets that were missing"),
      list(
        "Noise in the test: visitors without cookies, broken links, reloads, one address that reads everything, sessions that are never closed.",
        "A fuse in the product: a largest number of sessions, a quick \"please wait\", and a check that the servers all have the same settings.",
      ),
      text("A test is a promise about the visitors in the test. The fuse is for all others."),
    ],
    check: {
      question: "A robot reads 36,000 pages an hour and never sends a cookie back. Each page opens a session that lives 30 minutes. How many sessions does it hold?",
      options: ["1", "600", "18,000", "36,000"],
      answer: 2,
      why: "Sessions live for half an hour, so the last 18,000 pages still have theirs.",
    },
  },
  {
    slug: "crowds-of-your-own-making",
    title: "Crowds of your own making",
    summary: "Prevent rushes that you caused yourself, size the layers to each other, and find parts that only work with two servers.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Some crowds come from outside. Others are invited by the company itself, by its own clock, or by its own machines. These are the easiest to prevent, if you see them coming."),
      heading("The kind e-mail"),
      text("Marketing writes to \"a few selected customers\": 400,000 people get a voucher on Friday at 12:00, with a link straight to the article. The link avoids the home page, the cache and every protection. By 12:01, the shop is dead. Half of these selected customers sent the voucher to their friends as well."),
      list(
        "Talk with marketing once a week. The question is not \"may you?\", but \"when, how many, and where does the link lead?\"",
        "Send in waves: 20,000 every ten minutes.",
        "Let the link lead to a simple static page, from which people click on.",
        "Start more servers before, not during, the rush. Starting takes minutes, a crowd takes seconds.",
        "Never put the number of a session into such a link, or 400,000 people share one basket.",
      ),
      text("The article itself can become the narrow place. If everybody wants the same lamp, everybody changes the same row of the database, one after the other. A shop can count vouchers in 20 rows and add them up, or check the stock only at payment."),
      heading("All at the same time"),
      text("Such a rush of many clients in one moment is often called a dogpile. Causes:"),
      list(
        "Power comes back, and 500 machines start and ask for their settings at once.",
        "A cache is emptied, and each request goes to the database.",
        "Jobs at midnight, on every machine, in the same second.",
        "A thousand clients lose their connection and all try again after exactly one second.",
      ),
      text("Machines are more exact than people. That is the problem. Give them a little chaos: a random delay. Here, 1,000 clients want to return to a server that can take 100 a second:"),
      code("Rush.java", `
import java.util.*;

public class Rush {
    /** 1,000 clients lost their connection at second 0. The server accepts 100 a second. */
    static void simulate(String name, boolean chance) {
        Random random = new Random(7);
        TreeMap<Integer, Integer> due = new TreeMap<>(Map.of(1, 1000));   // second -> clients
        Map<Integer, Integer> attempt = new HashMap<>();
        List<int[]> clients = new ArrayList<>();                          // {second, tries}
        for (int i = 0; i < 1000; i++) clients.add(new int[]{1, 0});
        int done = 0, calls = 0, peak = 0, second = 0;
        while (done < 1000) {
            second++;
            int now = 0;
            for (int[] c : clients) {
                if (c[0] != second) continue;
                now++;
                if (now <= 100) { c[0] = -1; done++; continue; }
                int wait = 1 << Math.min(c[1]++, 5);                      // 1, 2, 4 ... 32
                c[0] = second + (chance ? 1 + random.nextInt(wait * 2) : wait);
            }
            if (second > 1) peak = Math.max(peak, now);
            calls += now;
        }
        System.out.printf("%-14s all back after %3d s, %4d calls, largest later wave %d%n",
            name, second, calls, peak);
    }

    public static void main(String[] args) {
        simulate("same waits", false);
        simulate("with chance", true);
    }
}`),
      code("Output", `
same waits     all back after 160 s, 5500 calls, largest later wave 900
with chance    all back after  40 s, 3018 calls, largest later wave 557`),
      text("With fixed waits, all refused clients come back together, find 100 places, and wait longer, together again. With chance, all are back in a quarter of the time and with far fewer calls. The numbers change with the seed of the random generator, but not the picture."),
      note("Wherever you write a fixed time in code that runs on many machines, add a random part."),
      text("Load tests have the same weakness. If all test users wait exactly three seconds, they walk in step and come in waves that no real crowd makes."),
      heading("It works with two"),
      text("Developers have one server. The test system has two. Production has sixty. Some designs break only there."),
      text("Take servers that all talk to each other, for example to say \"forget article 17\". The number of connections is n x (n - 1) / 2:"),
      code("Pairs", `
 2 servers        1 connection
10 servers       45
60 servers    1,770`),
      text("From 10 to 60 is six times the servers and nearly forty times the connections. Use something in the middle instead: a message broker, or a shared cache that all ask."),
      text("The second kind is the shared thing: one lock server, one table for numbers, one leader. With two users it is idle, with sixty it is the narrow place. When its waiting line is full, all sixty hang. Ask of each shared part: what is the largest number of users it can have, and do they need it on every request?"),
      text("The best is \"share nothing\": each server does its work without the others. Then twice the servers do about twice the work. If you need a spare copy, use pairs in which only two servers share something."),
      heading("A stadium and a kiosk"),
      text("In the evening of a big game, 60,000 people pass the gates, and all want a drink from one kiosk. The front of a system often looks like this:"),
      code("Unequal sizes", `
website        60 servers x 100 threads     = 6,000 calls possible at once
delivery       4 servers x 50 threads       =   200 calls possible at once`),
      text("On normal days, one visitor in fifty asks for a delivery date, and all is well. Then the company advertises \"delivery free today\", and every visitor asks. The delivery service is hit by thirty times what it can take."),
      text("Making it as large as the front would be a waste for 364 days. Protect both sides instead:"),
      list(
        "The caller limits its open calls and uses a circuit breaker.",
        "The service refuses what it cannot do, quickly.",
        "A test shows it: send the number of calls that the whole front could send, all of the most expensive kind. The service may become slow and may refuse. It must not die, and it must be well again when the wave is over.",
        "Automatic scaling helps, with an upper limit. Otherwise the wave moves to the next layer, or to your bill.",
      ),
    ],
    check: {
      question: "Each of 40 servers keeps an open connection to each other one. How many connections are there?",
      options: ["40", "80", "780", "1,600"],
      answer: 2,
      why: "40 x 39 / 2 = 780. Each connection belongs to two servers, so the product is halved.",
    },
  },
  {
    slug: "timeouts-and-a-breaker-by-hand",
    title: "Time limits, and a circuit breaker built by hand",
    summary: "Put a time limit on every wait, build a circuit breaker that forgets old failures, and decide what users see when it is open.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Another lesson of this site shows how to switch on a ready-made breaker. Here we build one, because only then do its settings make sense."),
      heading("Every wait needs an end"),
      text("Go through your code and look for each place where a thread may stop:"),
      list(
        "Calls over the network: connecting and reading are two limits, and in old Java versions, the body is a third one.",
        "Pools: how long may a thread wait for a free connection? HikariCP waits 30 seconds by default. For a web page, 1 or 2 are enough.",
        "Queries: `statement_timeout` in PostgreSQL ends a query that takes too long.",
        "Locks: use `tryLock` with a time, not `lock`.",
        "Queues: use `poll` and `offer` with a time, not `take` and `put`.",
        "Futures: use `get` with a time.",
      ),
      text("Write this once. One class that borrows a connection, runs the query with a limit and gives the connection back is easier to check than two hundred copies of the same eight lines."),
      text("How long? Start from the person. If a visitor leaves after three seconds, no call may take ten. Then look at measurements: if 99 of 100 answers come within 180 ms, a limit of 400 ms is generous."),
      heading("After the limit"),
      text("Do not try again at once. A neighbour that needed too long will probably need too long again, and the visitor has already waited one limit. There are three honest ways:"),
      list(
        "Give a second-best answer: yesterday's price, \"delivery date follows by mail\".",
        "Put the work into a queue and do it later. This fits messages, invoices and all that nobody waits for.",
        "Say that it failed.",
      ),
      heading("Why a breaker as well"),
      text("A time limit protects one call. Suppose the neighbour is dead for an hour, and 50 requests a second each wait the full second. Then 50 threads always stand still, for nothing. And the ill neighbour gets 50 calls a second while it tries to stand up."),
      text("A circuit breaker remembers. After some failures, it says no without asking. After a pause, it lets one call through to see how things are."),
      heading("The program"),
      code("Breaker.java", `
import java.util.concurrent.Callable;
import java.util.function.LongSupplier;

public class Breaker {
    enum State { CLOSED, OPEN, HALF_OPEN }
    static class OpenException extends RuntimeException { }

    private final int limit;                   // failures that open the breaker
    private final long pause;                  // how long it stays open
    private final double leakPerMs;            // old failures are forgotten slowly
    private final LongSupplier clock;
    private State state = State.CLOSED;
    private double failures;
    private long changed, lastFailure;

    Breaker(int limit, long pause, double forgetPerSecond, LongSupplier clock) {
        this.limit = limit; this.pause = pause;
        this.leakPerMs = forgetPerSecond / 1000; this.clock = clock;
    }

    <T> T call(Callable<T> work) throws Exception {
        before();
        try {                                  // the slow call runs outside of the lock
            T result = work.call();
            succeeded();
            return result;
        } catch (Exception e) {
            failed();
            throw e;
        }
    }

    private synchronized void before() {
        if (state == State.CLOSED) return;
        if (state == State.OPEN && clock.getAsLong() - changed >= pause) {
            to(State.HALF_OPEN);               // this one caller may try
            return;
        }
        throw new OpenException();             // open, or a trial is already on its way
    }

    private synchronized void succeeded() {
        if (state == State.HALF_OPEN) { failures = 0; to(State.CLOSED); }
    }

    private synchronized void failed() {
        long now = clock.getAsLong();
        failures = Math.max(0, failures - (now - lastFailure) * leakPerMs) + 1;
        lastFailure = now;
        if (state == State.HALF_OPEN || state == State.CLOSED && failures >= limit) to(State.OPEN);
    }

    private void to(State next) {
        System.out.printf("%6d ms  breaker %s -> %s%n", clock.getAsLong(), state, next);
        state = next;
        changed = clock.getAsLong();
    }

    public static void main(String[] args) {
        long[] now = {0};                      // a clock that the test controls
        Breaker breaker = new Breaker(3, 5000, 0.1, () -> now[0]);
        int reached = 0, refused = 0;
        for (; now[0] < 20_000; now[0] += 200) {
            boolean ill = now[0] >= 2000 && now[0] < 11_000;
            int[] hit = {0};
            try {
                breaker.call(() -> {
                    hit[0]++;
                    if (ill) throw new java.io.IOException("time is up");
                    return "ok";
                });
            } catch (OpenException e) { refused++; } catch (Exception e) { }
            reached += hit[0];
        }
        System.out.println("reached the neighbour: " + reached + ", refused at once: " + refused);
    }
}`),
      code("Output", `
  2600 ms  breaker CLOSED -> OPEN
  7600 ms  breaker OPEN -> HALF_OPEN
  7600 ms  breaker HALF_OPEN -> OPEN
 12600 ms  breaker OPEN -> HALF_OPEN
 12600 ms  breaker HALF_OPEN -> CLOSED
reached the neighbour: 52, refused at once: 48`),
      text("The neighbour was ill for nine seconds, during which 45 calls were made. Only five of them reached it: four until the breaker opened, and one trial at 7.6 seconds. The price is also visible: the neighbour was well again at 11.0 seconds, but the breaker noticed it only at 12.6."),
      heading("Details that matter"),
      list(
        "`work.call()` runs outside of the lock. If the slow call ran inside of `synchronized`, the breaker would let only one call through at a time and would itself be the narrow place.",
        "`failures` shrinks with time. Think of a bucket with a hole. Here, one tenth of a failure runs out each second. So the third failure brought the bucket only to 2.96, just below the limit of 3, and the fourth opened the breaker. A few failures spread over a day never fill it, and they should not.",
        "Half-open lets exactly one call try. The others are refused until its result is known. One weakness remains: if the trial never ends, the breaker stays half-open for ever. So the work inside needs a time limit of its own.",
        "Success in the closed state does not reset the counter. Otherwise a neighbour that fails every second time would never open it.",
      ),
      heading("Not each error counts"),
      text("A wrong password, or an order number that does not exist, is an error of the asker. If such answers count, one user with a typing mistake opens the breaker for all. Count what says \"the neighbour is ill\": time limits, refused connections, status 500 to 599. Do not count 400 to 499, with one exception: 429 says \"you ask too often\", and that is a reason to pause."),
      note("Decide by the meaning of the error, not by the fact that there was an exception."),
      heading("What do users see?"),
      text("An open breaker throws its own kind of exception, so that the caller can react to it. The reaction is a question for the business. Take an order when the stock system is silent. May the shop accept it? If only one order in two hundred meets an empty shelf, an apology and a voucher are cheaper than an hour without orders. For the last ten tickets of a concert, the answer is different."),
      heading("Show it"),
      text("A breaker that opens is news. It tells you which neighbour is ill, often before the neighbour knows."),
      list(
        "Write each change of state into the log and count it.",
        "Show the present state on a page for the people who run the system.",
        "Give them a way to open it by hand before planned work at the neighbour, and to close it early.",
      ),
      text("Each process has its own breaker. With 30 servers, all 30 have to find out for themselves. That is fine. A shared one would need a network call to ask whether network calls are allowed."),
      text("In real projects, use a tested library such as Resilience4j. It counts in a window of the last calls, opens at a rate such as 50 percent, and allows several trial calls. You now know which settings to look at first: the size of the window, the smallest number of calls, the rate, and the time in the open state."),
    ],
    check: {
      question: "Why does the breaker in the example run `work.call()` outside of the lock?",
      options: ["To save memory", "Because all other callers would otherwise wait for the slow call", "Because exceptions are not allowed inside a lock", "So that it can be interrupted"],
      answer: 1,
      why: "The lock guards only the counters, for microseconds. A slow call inside would turn the breaker into the narrowest place.",
    },
  },
  {
    slug: "small-rooms-and-a-polite-no",
    title: "Small rooms and a polite no",
    summary: "Separate your resources so that one flood stays in one room, refuse extra work early, and slow senders with a short queue.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A time limit and a breaker protect you from a neighbour. This lesson protects the rest of your system from one busy corner, and from too many visitors."),
      heading("Bulkheads"),
      text("A ship has walls that divide its body into rooms. A hole fills one room, and the ship still swims. In software, the water is the crowd of waiting calls, and the rooms are pools."),
      text("Twenty threads serve a shop. Half of the requests are payments, 20 ms each. The other half shows reviews, and the review service is ill today and needs five seconds:"),
      code("Rooms.java", `
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Rooms {
    static final AtomicInteger busy = new AtomicInteger();

    static void reviews() throws InterruptedException { Thread.sleep(5000); }   // ill today
    static void payment() throws InterruptedException { Thread.sleep(20); }

    static void test(String name, Semaphore room) throws Exception {
        ExecutorService threads = Executors.newFixedThreadPool(20);
        AtomicInteger paid = new AtomicInteger(), without = new AtomicInteger();
        for (int i = 0; i < 200; i++) {
            boolean page = i % 2 == 0;                    // every second request shows reviews
            threads.submit(() -> {
                if (!page) { payment(); paid.incrementAndGet(); return null; }
                if (room != null && !room.tryAcquire()) { without.incrementAndGet(); return null; }
                try { reviews(); } finally { if (room != null) room.release(); }
                return null;
            });
        }
        Thread.sleep(2000);
        System.out.printf("%-14s after 2 s: %3d of 100 payments done, %d pages without reviews%n",
            name, paid.get(), without.get());
        threads.shutdownNow();
    }

    public static void main(String[] args) throws Exception {
        test("no walls", null);
        test("room for 5", new Semaphore(5));
    }
}`),
      code("Output", `
no walls       after 2 s:  19 of 100 payments done, 0 pages without reviews
room for 5     after 2 s: 100 of 100 payments done, 95 pages without reviews`),
      text("Without a wall, the reviews took all twenty threads within a moment, and nearly nobody could pay. With a room for five, at most five threads were lost. All payments went through, and 95 pages were shown without reviews."),
      text("A few lines of code made this difference. `Semaphore` counts free places. `tryAcquire()` does not wait: if no place is free, it says so at once."),
      heading("Walls of every size"),
      list(
        "Threads or permits inside a process, as above. Also keep a few threads for administration, so that you can still look into a program that is full.",
        "Processes: payment and catalogue in separate programs.",
        "Groups of servers: one for the shop, one for partners, one for your own staff.",
        "Zones: copies in separate data centres.",
      ),
      text("Walls cost something. Free places in one room do not help the crowd in the next. And look for holes: three groups of servers that use the same database share its fate. Two virtual machines that happen to run on the same computer fall together."),
      heading("Fail fast"),
      text("If you already know that you cannot finish, say so before you start. A shop assistant who collects ten things for you and then says \"we take no cards\" has wasted your time and theirs."),
      list(
        "Check the input before the first query.",
        "Is the breaker of a service that you will surely need open? Then refuse at once.",
        "Is there a free connection? Take what you need first, then begin.",
        "Tell apart \"you made a mistake\" (4xx) and \"we cannot do it now\" (5xx). Otherwise the caller's breaker opens because of a typing error.",
      ),
      text("An invented print shop learned this with photo books. The printing of a book took two hours and failed near the end when a picture was missing. They added a step in front that opened every picture and every font first. Failures now took a minute. They had forgotten one thing in the check, free disk space, and it was found in the same year."),
      heading("Too many visitors"),
      text("If more work arrives than you can do, a queue grows. The usual idea, \"make the queue longer\", is wrong. Ten workers need 50 ms for each request, so they can do 200 a second. 300 arrive. A visitor waits one second at most, then leaves:"),
      code("Shed.java", `
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Shed {
    static void test(String name, int places) throws Exception {
        long start = System.nanoTime();
        var queue = new ArrayBlockingQueue<Runnable>(places);
        var workers = new ThreadPoolExecutor(10, 10, 0, TimeUnit.SECONDS, queue);
        var useful = new AtomicInteger();
        var late = new AtomicInteger();
        var refused = new AtomicInteger();
        for (int i = 0; i < 3000; i++) {                  // 300 requests a second for 10 seconds
            long arrived = System.nanoTime();
            try {
                workers.execute(() -> {
                    try { Thread.sleep(50); } catch (InterruptedException e) { return; }
                    long ms = (System.nanoTime() - arrived) / 1_000_000;
                    (ms <= 1000 ? useful : late).incrementAndGet();   // the visitor waits 1 second
                });
            } catch (RejectedExecutionException full) {
                refused.incrementAndGet();                // answer 503 at once
            }
            long next = start + (i + 1) * 10_000_000L / 3;
            TimeUnit.NANOSECONDS.sleep(Math.max(0, next - System.nanoTime()));
        }
        workers.shutdown();
        workers.awaitTermination(30, TimeUnit.SECONDS);
        System.out.printf("%-13s in time %4d, too late %4d, refused %4d%n",
            name, useful.get(), late.get(), refused.get());
    }

    public static void main(String[] args) throws Exception {
        test("queue 100000", 100_000);
        test("queue 100", 100);
    }
}`),
      code("Output", `
queue 100000  in time  570, too late 2430, refused    0
queue 100     in time 2092, too late    0, refused  908`),
      text("Your numbers will differ slightly. With the endless queue, nobody was refused, and only about 560 of 3,000 were helped in time. The workers were busy all the time, mostly with requests of people who had already gone. With 100 places, about 900 were refused quickly, and more than 2,000 got their answer. Refusing helped nearly four times as many people."),
      note("A long queue is a machine that turns every answer into a late one."),
      heading("How long may the queue be?"),
      text("A small sum helps. Waiting time is the number of people before you, divided by what the servers finish per second."),
      code("Length of the queue", `
200 finished a second, and at most 0.5 s of waiting:
200 x 0.5 = 100 places`),
      text("This is Little's law from the other side. If the work gets slower, the same queue means a longer wait, so measure the waiting time too."),
      heading("Four things to do with a full queue"),
      list(
        "Pretend to take the new one and throw it away. Only for things without value, such as one of a million measurements.",
        "Take it, and throw away an old one. Good when only the newest matters, such as a position on a map.",
        "Refuse. Good at the outer border.",
        "Let the sender wait. This is back pressure.",
      ),
      text("Back pressure slows the source down to the speed of the slowest part. It works inside your own system, where you know the senders and they can wait. Give the waiting a limit too. It does not work with a million people outside. They do not slow down, they press \"reload\". So: wait inside, refuse at the door."),
      text("At the door, the answer is `503 Service Unavailable`, with `Retry-After` if you know when. The earlier the refusal, the cheaper it is. Best is the load balancer, before your program is touched. Tell it through the health check: a server that is full says \"not now\" and gets no new requests until it has room."),
      text("For work that needs no answer at once, there is a third way beside yes and no: accept it with status 202, put it into a queue on disk, and do it later."),
      text("Whichever you choose, count it. A refusal that nobody sees looks like peace."),
    ],
    check: {
      question: "200 requests a second can be done, 300 arrive, and the queue is endless. What happens?",
      options: ["Nearly all answers soon come too late to be useful", "One third is refused", "The queue settles at 100", "The workers become faster"],
      answer: 0,
      why: "The queue grows by 100 a second. After ten seconds, everybody waits about five seconds.",
    },
  },
  {
    slug: "a-system-that-cleans-itself",
    title: "A system that cleans up after itself",
    summary: "Let nothing grow without limit: results, tables, logs and caches, and make hand work on servers unnecessary.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Many systems die of something harmless that never stops growing. This lesson is about limits for things."),
      heading("The table that was too small to notice"),
      text("An invented mail-order company has 80 servers. One afternoon, they begin to restart, one after another. Each starts, works for two minutes with its processor at 100 percent, and dies. The restarts fail too, and this is the clue: a server that has just started has no visitors yet. So visitors are not the cause."),
      text("What does the program do when it starts? It reads a table with small messages: \"article 88 has a new price\", \"forget voucher 5\". Usually the table is nearly empty, because each message is deleted once all servers have read it. One day, the deleting job had been switched off by mistake. The table had grown to nine million rows, and the program asked for all of them. It filled its memory with objects until none was left."),
      text("In the test, the same query had returned four rows."),
      note("Every query without a limit is a promise that the table will stay small. Nobody keeps this promise."),
      heading("The asker sets the limit"),
      text("Nobody else can. The database does not know how much memory you have. The neighbour does not know what you can show on a page."),
      code("Ask for a page, not for everything", `
select id, made from event
 order by id desc
 fetch first 50 rows only;`),
      text("`fetch first` is the form of the SQL standard. PostgreSQL and MySQL also know the shorter `limit 50`. In code, plan for three sizes: none, one, and very many. \"A few\" is not a size."),
      list(
        "Read large results in portions, and stop when enough has arrived.",
        "Look out for hidden queries. A mapping tool that offers `customer.getOrders()` may load every order since 2009. It is the most faithful customers who get the slowest pages.",
        "When you call a service, ask for pages, and check the size of what comes. When you offer one, never return an endless list, even if the caller forgot to ask for pages.",
      ),
      heading("Things that spread unevenly"),
      text("An average hides this. Most customers have three orders, and one has 90,000. Most articles have five reviews, one has 40,000. Test with the largest one you have, not with the average."),
      heading("Hands off"),
      text("Each time a person logs in to a server, something can go wrong. An invented example: a disk in a mirrored pair fails at night. The tired engineer puts in a new one and starts the copying, in the wrong direction. The empty disk is copied over the good one."),
      text("So a system should run without hands for at least the time between two releases. That is the first goal of steady state: for each thing that is filled, there is another thing that empties it, at the same speed."),
      heading("Data"),
      text("Delete or archive old rows from the first release on, not \"later\". Later, it is a project of months, because other rows point to the old ones, and because nobody remembers whether the program can live without them."),
      code("Delete in small portions", `
with old as (
  select id from event where made < date '2026-04-01' order by id limit 5000
)
delete from event where id in (select id from old);`),
      text("Repeat it with small pauses until nothing is deleted. One huge `delete` would hold locks for a long time and fill the transaction log."),
      text("For things that age by date, cut the table into one partition for each month. Then \"delete March\" is no work at all:"),
      code("A month disappears", `
alter table log_line detach partition log_line_2026_03;
drop table log_line_2026_03;`),
      text("After cleaning, start the program and look at old customers. Does each page still work when the order behind it is gone?"),
      heading("Logs"),
      text("A full disk stops programs in strange ways. Often the first message about the full disk is \"cannot write the message about the full disk\". On many Linux systems, a small part of a disk is kept for the administrator, commonly 5 percent, so your program sees a full disk earlier than you do."),
      list(
        "Rotate log files by size, not only by day. A bad day writes more than a good month.",
        "Know the default of your tools. Docker's usual log driver does not limit its files unless you set `max-size` and `max-file`.",
        "If the law asks for logs of seven years, send them to another place at once. The server that writes them is the worst place to keep them.",
        "A program that reports each failure of writing the log into the log never ends. Guard against it.",
      ),
      heading("Memory"),
      text("A cache is a table in memory, and the same questions apply. How many different keys can there be? With 200 countries, you need no limit. With search words, there are endlessly many. Do the values change? If both answers are uncomfortable, set a size and an age."),
      heading("A test for steady state"),
      text("Let the system run for the time between two releases, plus some, and touch nothing. Draw five lines: disk, rows in the ten largest tables, memory after garbage collection, open files, open connections. Each line must become flat. A line that climbs steadily tells you the day of your next outage."),
      code("How long will it last?", `
disk 400 GB, used 250 GB, growing by 3 GB a day
(400 - 250) / 3 = 50 days`),
    ],
    check: {
      question: "Servers die while they start, before any visitor has reached them. What does this tell you?",
      options: ["The visitors overload them", "The load balancer is wrong", "The cause lies in what the program does by itself at the start", "The machines are too old"],
      answer: 2,
      why: "Without requests, only its own work remains: loading settings, filling caches, reading messages.",
    },
  },
  {
    slug: "let-it-crash-and-come-back",
    title: "Let it crash, and come back clean",
    summary: "Restart small parts in place of repairing unknown states, supervise them, and let servers say when they can take work.",
    level: "advanced",
    minutes: 13,
    body: [
      text("\"Never crash\" sounds like a good rule. But a program that has met an error it does not understand is in an unknown state. It may have half-changed data in its memory. Every further step builds on this. The cleanest state a program can ever have is the one right after its start."),
      text("Analogy: when a card game gets into a mess and nobody knows whose turn it is, arguing takes longer than dealing again."),
      heading("Four conditions"),
      list(
        "Small parts. Something small must be able to die while the rest lives: one thread with its own data, one process, one container. Never the whole of a large program that serves everybody.",
        "A quick start. A process that is back in one second is a good candidate. If starting takes ten minutes, five crashes are an hour of missing capacity.",
        "Somebody who watches. The part that died cannot restart itself.",
        "A way back into the work. New requests must find the new part without help from a person.",
      ),
      text("In languages such as Erlang and Elixir, this is the normal way to build programs. In Java, you usually do it with processes and containers, and inside a program with small workers."),
      heading("The supervisor"),
      text("A supervisor starts workers, notices their death and starts new ones. It does no other work, so it has few reasons to die itself. But it needs a limit. If a worker dies each time at once, restarting it a thousand times a minute helps nobody. Then the supervisor gives up and tells its own supervisor. So a tree arises: small repairs below, larger ones above."),
      code("Supervisor.java", `
import java.util.*;
import java.util.concurrent.*;

public class Supervisor {
    interface Worker { void run() throws Exception; }

    static void watch(String name, Worker worker, int most, long withinMs)
            throws Exception {
        Deque<Long> crashes = new ArrayDeque<>();
        while (true) {
            try { worker.run(); return; }                // ended normally
            catch (Exception e) {
                long now = System.nanoTime() / 1_000_000;
                crashes.add(now);
                while (now - crashes.peek() > withinMs) crashes.poll();
                System.out.println(name + " crashed: " + e.getMessage()
                    + " (" + crashes.size() + " in the window)");
                if (crashes.size() >= most) throw new Exception(name + " gives up");
            }
        }
    }

    public static void main(String[] args) {
        int[] runs = {0};
        try {
            watch("mail reader", () -> {
                if (++runs[0] < 3) throw new Exception("strange state");
            }, 5, 10_000);
            System.out.println("mail reader is fine after " + runs[0] + " starts");
            watch("price reader", () -> { throw new Exception("wrong password"); }, 3, 10_000);
        } catch (Exception e) { System.out.println(e.getMessage()); }
    }
}`),
      code("Output", `
mail reader crashed: strange state (1 in the window)
mail reader crashed: strange state (2 in the window)
mail reader is fine after 3 starts
price reader crashed: wrong password (1 in the window)
price reader crashed: wrong password (2 in the window)
price reader crashed: wrong password (3 in the window)
price reader gives up`),
      text("The mail reader had bad luck twice and then worked. The price reader can never work, because its password is wrong. Restarting heals a confused state. It does not heal a wrong setting."),
      note("Watch the number of restarts. A part that restarts 40 times a day \"works\", and it is telling you something."),
      text("Kubernetes is such a supervisor for containers. It waits longer before each further restart, and it shows the state `CrashLoopBackOff`."),
      heading("Who watches is not who uses"),
      text("Do not let the user of a worker restart it. If ten users notice the death, you get ten new workers. The supervisor alone decides, and the users only see: gone for a moment, then back."),
      heading("Handshakes"),
      text("A new or tired server needs a way to say how it feels. In a handshake, both sides agree before they work. HTTP has none before a request. So we use the health check: the load balancer asks, and the server answers \"ready\" or \"not now\"."),
      text("Three questions sound similar and are not:"),
      code("Three questions and what a \"no\" does (Kubernetes)", `
startup      Have you finished starting?     no, for too long: restart
liveness     Are you still sane?             no, several times: restart
readiness    Can you take work now?          no: get no new requests, live on`),
      text("The most common mistake is to put the database into the liveness check. The database is away for a minute, all 50 copies say \"no\", and all are restarted. After that, the database is back, and 50 programs start at once and fall upon it. Liveness asks only about the program itself."),
      text("Even in readiness, think twice about shared neighbours. If all copies say \"not ready\" because of one shared service, nobody is left to tell the visitors what is wrong."),
      list(
        "Liveness: answer from a real worker thread, not from a separate one, or you repeat the green lights of the swimming pools.",
        "Readiness: caches filled, connections open, queue not full.",
        "Say more to people than to machines: version, commit, start time, address, state of pools and breakers. But not to everybody on the internet.",
      ),
      heading("Starting is a phase"),
      text("A Java program is slow in its first minute. It loads classes, and its code is not yet compiled for speed. Caches are empty, pools too. If the balancer sends the full share at once, the first visitors suffer, and the new server may fall at once."),
      list(
        "Say \"ready\" only when the connections stand and the most important cache is filled.",
        "Let the balancer raise the share slowly, if it can (often called slow start).",
        "During an update, wait until the new copy is really in use before you stop the next old one.",
      ),
      heading("Stopping is one, too"),
      list(
        "Say \"not ready\", and wait some seconds until all balancers know it.",
        "Finish the requests in progress, with a time limit.",
        "Give back connections and locks, then end.",
      ),
      text("On `SIGTERM`, the signal to end, a Java program runs its shutdown hooks. Kubernetes waits 30 seconds by default and then ends the process by force. So the steps above must fit into this time, or you raise it."),
      text("And because the power can fail at any time, the program must survive an end without any of these steps. If you test only the polite end, you have tested the easy half."),
    ],
    check: {
      question: "The database is away for one minute. The liveness check of all copies asks the database. What happens?",
      options: ["Nothing, the check is only for information", "The balancer sends the requests elsewhere", "One copy after another becomes faster", "All copies are restarted, which makes the outage longer"],
      answer: 3,
      why: "A restart does not bring the database back. It only removes programs that would have been ready a minute later.",
    },
  },
  {
    slug: "when-automation-does-the-damage",
    title: "When automation does the damage",
    summary: "Give automatic tools doubts, limits and brakes, so that a wrong picture of the world cannot switch off your system.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Automation multiplies what you do. If you are right, a thousand servers are right in a minute. If you are wrong, the same. A person who switches off servers by hand grows doubtful at the tenth. A script does not."),
      heading("Story one: half a list"),
      text("An invented video service moves the store in which it keeps the list of its servers. The team switches off the automatic scaler first, because it reads this list. But a second tool watches that all services are running, and it switches the scaler on again. That was its job."),
      text("The scaler wakes up in the middle of the move and reads a list with two servers. It compares: \"2 are needed, 200 are running.\" It switches off 198."),
      text("Nobody made a stupid mistake. Three correct tools together did it. Then came the second blow. The new servers started with empty caches and all asked the database at once."),
      heading("Story two: the lonely observer"),
      text("A tool watches 300 servers from one machine. Then the network cable of this machine fails. It sees nothing any more and concludes: all 300 are dead. It tells everybody. The others believe it and stop using healthy servers."),
      text("If you cannot reach anyone, who has the problem: the world or you?"),
      note("A tool sees a picture of the world, not the world. It needs a rule for the case that the picture is absurd."),
      heading("Rules for doubt"),
      list(
        "If more than half of everything seems to be gone, the observer is probably wrong. Stop and call a person.",
        "Adding may be quick, removing must be slow. One server too many costs a few euros an hour. One too few can cost the shop.",
        "If the wished number is far from the present one, ask before you act.",
        "Never go below a smallest number.",
        "Remember what you have just done. A new server needs five minutes to start. A scaler that looks every second and sees \"still too much load\" would order 300 servers for a problem that needs one.",
        "Everything has a largest amount too: money, addresses, connections at the database.",
      ),
      heading("A governor"),
      text("Old steam engines had a governor, a device that turns faster with the engine and closes the steam bit by bit. It does not stop the machine, it keeps it from running wild. In software, a governor slows actions down in the dangerous direction, so that people have time to notice."),
      text("This one allows at most 10 percent in ten minutes and never fewer than ten servers. The tool behind it is wrong and always wants to stop nearly all:"),
      code("Governor.java", `
import java.util.*;

public class Governor {
    private final int smallest;                          // never go below this number
    private final double share;                          // at most this share in one window
    private final long window;
    private final Deque<Long> stops = new ArrayDeque<>();

    Governor(int smallest, double share, long window) {
        this.smallest = smallest; this.share = share; this.window = window;
    }

    /** How many of the wanted stops may happen now? */
    int allow(long now, int running, int wanted) {
        while (!stops.isEmpty() && now - stops.peek() >= window) stops.poll();
        int before = running + stops.size();             // size at the start of the window
        int left = (int) (before * share) - stops.size();
        int allowed = Math.max(0, Math.min(wanted, Math.min(left, running - smallest)));
        for (int i = 0; i < allowed; i++) stops.add(now);
        return allowed;
    }

    public static void main(String[] args) {
        Governor governor = new Governor(10, 0.1, 10);
        int running = 200;
        for (int minute = 0; minute <= 30; minute += 5) {
            int wanted = running - 2;                    // half a list was read: "2 are enough"
            int stopped = governor.allow(minute, running, wanted);
            running -= stopped;
            System.out.printf("minute %2d: wants to stop %3d, may stop %2d, running %d%n",
                minute, wanted, stopped, running);
        }
    }
}`),
      code("Output", `
minute  0: wants to stop 198, may stop 20, running 180
minute  5: wants to stop 178, may stop  0, running 180
minute 10: wants to stop 178, may stop 18, running 162
minute 15: wants to stop 160, may stop  0, running 162
minute 20: wants to stop 160, may stop 16, running 146
minute 25: wants to stop 144, may stop  0, running 146
minute 30: wants to stop 144, may stop 14, running 132`),
      text("Without the governor, two servers would be left after the first minute. With it, 132 of 200 are alive after half an hour. That is not good, but the shop is open, and an alarm \"the governor is braking\" has been ringing for 30 minutes."),
      text("Which direction is dangerous? It depends, and often both ends are. Few servers: users wait. Very many servers: the bill and the database. Deleting data, blocking accounts, sending mails, raising prices: each has a direction in which slow is right."),
      heading("The control plane"),
      text("All tools that steer other programs together are called the control plane: deployment, settings, scaling, monitoring, the list of services. The program that serves users is the other half. A simple test: if user data passes through it, it belongs to production. If it only steers, it is control plane."),
      text("Three questions for each such tool:"),
      list(
        "What happens to production when the tool is off? The right answer is \"nothing, for now\". Servers keep their last settings and go on working.",
        "Can a program start while the settings server is away? Keep a copy of the last good settings on disk.",
        "How much can one wrong command destroy? Limit it in the tool, not in the manual.",
      ),
      text("An invented hosting company once removed far too many servers, because somebody typed one digit too many. The right repair was not \"be careful\". The command now shows the number, asks above a limit, removes slowly, and refuses to go below what is needed."),
      heading("Controls for a running system"),
      text("Sometimes a setting must change now, and a restart takes too long. These levers have proved useful:"),
      list(
        "Size and time limits of pools, for each neighbour.",
        "A switch for each neighbour: use it or not.",
        "Close or open a breaker.",
        "Take no new requests, finish the old ones.",
        "Level of logging for one part.",
        "Features on and off.",
      ),
      text("Leave out levers that can only hurt. \"Empty all caches\" is a trap on a busy afternoon. \"Fill the database with test data\" must not exist in the program that runs in production."),
      text("And think of the number. Calling 400 servers one after another at 300 ms each takes two minutes, and it stops at the first that hangs. Better: put the order into a place that all servers look at, let each carry it out after a short random delay and report back. Give people commands that can be written into a script. Buttons get skipped at three in the morning."),
    ],
    check: {
      question: "A tool reports that 95 percent of all servers have died in the same second. What should it do?",
      options: ["Start 95 percent new servers", "Remove the dead ones from the list quickly", "Change nothing and call a person", "Restart itself and forget it"],
      answer: 2,
      why: "Such a sight is far more often a fault of the observer than of the world. Acting on it causes the disaster that it reports.",
    },
  },
  {
    slug: "the-free-fitting-weekend",
    title: "The free fitting weekend",
    summary: "Work through an outage with thousands of waiting threads and idle processors, and see how one switch at run time saved a weekend.",
    level: "advanced",
    minutes: 13,
    body: [
      text("This invented story brings the last lessons together. Read it slowly, and stop at each \"What would you do?\" before you read on."),
      heading("The company"),
      text("A kitchen shop sells online. The website runs on 80 copies with 30 worker threads each. An order system runs on 25 copies. When somebody buys a dishwasher, the page asks a small fitting service for free dates. This service was written by another department and usually runs on four computers."),
      code("From front to back", `
website         80 copies x 30 threads     = 2,400
order system    25 copies x 16 threads     =   400
fitting service  4 computers, together     =    60 calls at once`),
      text("The team knows its normal days well. For a year, small scripts have noted sessions, orders, waiting times and busy threads every few minutes. So they know the pulse of a healthy Friday. This will help."),
      heading("Friday, 09:40"),
      text("Orders fall to a tenth. Pages load for ever. The number of sessions is normal, so the visitors are there and cannot finish. The processors of all machines are almost idle."),
      text("What would you do? Idle processors and waiting users mean: everybody waits for something outside. So look at what the threads are doing."),
      heading("09:55"),
      text("The dumps are clear. On the website, nearly all threads wait for the order system. In the order system, nearly all threads wait for the fitting service. The fitting service has 60 places, and they are all taken."),
      text("Why today? A colleague has the newspaper: \"This weekend: fitting is free!\" On a normal day, one buyer in ten asks for a date. Today, every visitor of a dishwasher clicks \"show dates\"."),
      text("And of the four computers, two are switched off for maintenance over the holiday weekend, and one has been broken since Wednesday. Nobody had told anybody. One computer with 15 places is alone against 400 threads."),
      heading("Why the numbers looked harmless"),
      list(
        "The average time of pages rose only slowly. It counts finished pages. Those that never finish do not appear in it. So this number tells you about trouble too late.",
        "The processors were bored, so the usual alarm did not ring.",
        "The fitting service had sent alarms all morning. Its team was used to false ones from this machine and had not looked.",
      ),
      note("Count what has begun and not ended. \"400 calls in progress, the oldest 9 minutes\" says it all in one line."),
      heading("What would you do?"),
      text("Restarting everything takes hours and helps for minutes. Switching two computers on again: the person with the key is not reachable. A new version of the order system without the fitting call: at least six hours with testing."),
      text("What is the best state that can be reached soon? A shop that sells everything, without dates for fitting. So the calls to the fitting service must stop, now, without a new version."),
      heading("The lever"),
      text("The order system uses a separate pool of connections for each neighbour. That is a bulkhead, although nobody had planned it as one. The pool has a largest number, and with a small script it can be set in the running program. What does the code do when the pool gives nothing? They look: it shows \"Our team will call you to arrange a date.\" Somebody had thought of this two years ago."),
      text("They try it on one copy: largest number 0, and restart only this pool. The threads come free within seconds. But then this one copy, the only healthy one, gets all the traffic of the others and falls again. So they do it on all 25 at once, with a loop."),
      text("At 11:20, orders are back to normal. The kitchen shop had one of its best days. About 5,000 customers were called on Monday."),
      heading("The time after"),
      text("They wrote a script \"fitting: how many calls at once?\" and gave it to the people who run the shop. On quiet hours of the weekend, they set it to 3, and in the rush to 0. So dates were shown whenever possible."),
      code("A bulkhead that you can turn", `
./limit-calls.sh fitting 0       # everybody gets the message "we will call you"
./limit-calls.sh fitting 3       # a little, as much as the one computer can do`),
      heading("What to take with you"),
      list(
        "Separate pools for each neighbour gave them something to switch off. With one common pool, there would have been no lever.",
        "A changeable limit was worth more than a perfect one. The team needed five minutes for something for which a new version would have needed six hours.",
        "They knew the pulse. Without the numbers of normal Fridays, they would have searched for an hour whether orders were really low.",
        "They restarted the smallest part that helped: one pool, not the machine.",
        "A second-best answer had been agreed upon beforehand.",
        "The advertisement, the maintenance and the broken computer were each known to someone. A short message between departments would have been the cheapest repair of all.",
      ),
      heading("Build it in before you need it"),
      text("With today's tools, the lever is easier to make. A semaphore whose size can be changed while the program runs, a feature flag, or a breaker that can be opened by hand does the job. Whatever you choose, use it once a month in the live system. A lever that nobody has ever moved is only paint on the wall."),
    ],
    check: {
      question: "All processors are idle, sessions are normal, and nobody can finish an order. What is the most likely state?",
      options: ["There are too few servers", "The visitors have gone", "A program is calculating too much", "Threads wait for something outside, such as a slow neighbour"],
      answer: 3,
      why: "Waiting uses no processor time. Idle machines with unhappy users are a strong sign of blocked threads.",
    },
  },
  {
    slug: "what-an-instance-owes-its-operators",
    title: "What a program owes the people who run it",
    summary: "Place a program correctly among networks, clocks and settings, and write logs that lead tired people to the right action.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("The people who run your system are users too. Their screen is the log, their buttons are the settings, and they often work when you sleep. This lesson is about being kind to them."),
      heading("Say exactly what you mean"),
      text("\"The server is down\" can mean four things. Agree on words:"),
      list(
        "Service: something that offers a function, usually by several programs together. \"The price service\".",
        "Executable: the built package, such as a JAR or an image.",
        "Instance: one installed copy of it with its settings.",
        "Process: the running program that the system sees, with a number.",
      ),
      text("\"Restart the server\": the program, the container or the machine? In an emergency, this question is worth ten seconds."),
      heading("A machine has many addresses"),
      text("At your desk, a computer has one network. In a data centre, it often has several: one for users, one for administration, one for backups. Backups move huge amounts of data and must not slow the users. The administration network must not be reachable from outside."),
      text("A program that listens on `0.0.0.0` listens on all of them. So the page for administrators may also be open to the world. Give the address as a setting:"),
      code("application.yml: two doors", `
server:
  port: 8080
management:
  server:
    port: 9090
    address: 10.20.0.7      # only the administration network`),
      text("In the same way, do not believe that a machine knows its own name. The name that it gives itself and the name in DNS are two things. A machine can have several names, and one name can belong to many machines. `InetAddress.getLocalHost()` gives you one of the possible answers, not always the useful one."),
      heading("Clocks that jump"),
      text("A virtual machine can be paused, and afterwards its clock is wrong. Then a time service corrects it, and the clock jumps, perhaps backwards."),
      code("Two clocks for two purposes", `
System.currentTimeMillis()   the date: may jump. For "when did it happen?"
System.nanoTime()            a stopwatch: never goes back. For "how long did it take?"`),
      text("Measure durations and time limits only with the second. And do not compare the first between two machines to decide what came earlier when milliseconds matter."),
      text("Virtual machines share real ones. If a computer with 16 cores carries machines with 40 virtual ones, yours sometimes waits for its turn. Containers live even more briefly. So each instance must accept that it can vanish without a goodbye, and that its successor has another address. It should look for work by itself: announce itself to a balancer, or take messages from a queue."),
      heading("Settings"),
      list(
        "Keep them outside of the package. The same package runs everywhere.",
        "Keep the values of production apart from the code, with fewer people who can read them. Passwords belong into a secret store.",
        "Name a setting after its purpose, not its type. `host` says nothing. Host of what? `paymentHost` is better, and `paymentProviderAddress` is best.",
        "Say what belongs together. If two numbers must match, write it beside both, or better, calculate one from the other.",
        "Check all settings at the start. Stop with one clear sentence: \"paymentProviderAddress is missing\".",
        "Show the present ones, without the secrets, so that two instances can be compared.",
      ),
      text("An invented bank had one system with 6,000 settings in 200 files. Three of them were called `timeout`. Nobody dared to touch any of them."),
      heading("Where does the program come from?"),
      text("Know the whole way from the source to the running copy. Only the build server builds for production, never a laptop. Libraries come from your own store, and signatures and checksums are verified. A build plugin deserves the same suspicion as a library, because it runs with the rights of the build."),
      text("Do not repair running machines by hand, layer upon layer, until nobody knows what is in them. Build a new image and replace the old."),
      heading("Logs are written for people"),
      text("Each night, an invented factory's label printer server wrote this:"),
      code("A harmless line", `
14:02 ERROR Buffer lease ended. Renewal required.`),
      text("It meant: \"I have just renewed an internal buffer.\" It was a note for the programmer. But the operator read \"error\" and \"required\". Once, the server had really died some minutes after this line. From then on, someone restarted it each time the line appeared, once a week, for half a year, always during working hours."),
      text("Nobody was stupid. People look for patterns, and the log offered one. So write with care:"),
      list(
        "`ERROR` only if a person must do something. A breaker that has opened: yes. A customer who mistyped a password: no.",
        "Say who must do what. \"Label server renewed its buffer, nothing to do\" is boring and right.",
        "One event, one line, in fixed columns or as JSON, so that eyes and programs can search.",
        "A number for each request, in each line that belongs to it.",
        "Log changes of state: ready, not ready, breaker open, settings loaded.",
        "In a container, write to standard output, and let the platform collect. Elsewhere, put logs on their own disk, so that they cannot fill the one with the data.",
        "Do not ship `DEBUG` lines that nobody will ever switch on. They hide the others.",
      ),
      note("Read your own log at three in the morning, or ask somebody who does not know the program: \"What would you do after this line?\""),
      heading("See the whole, not only a corner"),
      text("A team made a nightly job two hours faster and was proud. The new articles appeared in the shop at the same time as before. The job was one of two that run side by side, and the shop waits for the slower one. Look at the whole way before you improve a piece."),
      text("And compare instances side by side. One look at eighty small charts shows the one that is different, even if no alarm knows why."),
      text("Keep thresholds and alarms outside of the program. It should tell its numbers. What is alarming changes with the season, and that should not need a new release."),
    ],
    check: {
      question: "Your program measures how long a call took with `System.currentTimeMillis()`. What can happen?",
      options: ["Nothing, both clocks are the same", "The result can be negative or far too large when the clock is corrected", "It is only less exact", "It works only on Linux"],
      answer: 1,
      why: "The date clock can jump in both directions. `System.nanoTime()` is made for durations.",
    },
  },
  {
    slug: "from-a-name-to-an-instance",
    title: "From a name to an instance",
    summary: "Choose between DNS, load balancers and discovery, calculate waiting lines, and find routes that lead through the wrong network.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Between two programs lies a chain of small decisions: which name, which address, which machine, which way. Each link can lie to you."),
      heading("DNS: slow, simple and everywhere"),
      text("Give services names that say what they do, such as `prices.internal`, not `srv-0417`. When the program moves, only the address behind the name changes."),
      text("Some systems return several addresses and hope that callers spread themselves. This is cheap, but know its limits:"),
      list(
        "DNS knows nothing about health. It gives out the address of a dead machine, too.",
        "Callers remember answers. A Java program without other settings keeps an address for 30 seconds; very old guides describe \"for ever\", and that was the rule with a security manager. Others ask once and never again.",
        "A pool that holds its connections open does not ask DNS at all. After a move, it stays with the old machine until the connection ends. This is another reason for a largest age of connections.",
      ),
      text("DNS is good for finding a data centre or a balancer. It is poor at spreading load among machines that come and go."),
      text("Protect it. If your DNS provider is down, nobody finds you, and your status page under the same domain is gone as well. Put that page under another name, with another provider."),
      heading("The balancer"),
      text("A load balancer has one address for the world and a list of instances behind it. It asks each for its health and spreads the work. Things that surprise people:"),
      list(
        "Your program sees the address of the balancer as the caller. The real one is in the header `X-Forwarded-For` or `Forwarded`. Trust it only if your own balancer wrote it, because anyone can send such a header.",
        "Sticky sessions send one visitor always to the same instance. If this is done by address, a whole company behind one address lands on one machine.",
        "Sort by kind. Send slow requests, such as reports, to a group of their own, so that ten reports do not block a thousand quick pages.",
      ),
      heading("The waiting line at the door"),
      text("New connections wait in the listen queue until the program takes them. How long should this line be? Say that a caller waits at most 2 seconds, one request takes 0.1 seconds, and there are 50 threads:"),
      code("How many may stand in line?", `
one thread does in 2 s:       2 / 0.1            = 20 requests
all threads together:         20 x 50            = 1,000
who comes later than that would leave before being served`),
      text("A line longer than this only collects people who will leave. A shorter one refuses too early. Start with this number and measure. On Linux, the setting of the program is limited by `net.core.somaxconn`, 4,096 by default since kernel 5.4."),
      text("A detail that surprises: if the line is full, Linux usually does not refuse. It ignores the new connection, and the caller tries again and again. A quick no must come from your program or your balancer."),
      text("The time that a caller feels is the waiting in line plus the work. Your own measurement starts when a thread takes the request. So your chart says 100 ms while the visitor waits two seconds. Measure at the balancer too."),
      heading("Which way does the packet go?"),
      text("A server with several networks has a list of rules, the routing table: \"for these addresses, take this card\". For everything else, there is a default gateway, the address of a router."),
      text("An invented clinic sent patient data to a laboratory through an encrypted tunnel, a VPN. After a change, the tunnel was built a little later than the program started. The table had no rule for the laboratory yet, so the packets took the normal way over the internet, unencrypted. Everything worked. It was found by chance, months later."),
      code("Ask the system which way it would take", `
$ ip route get 10.60.0.8
10.60.0.8 via 10.20.0.1 dev eth1 src 10.20.0.7`),
      text("The lines are an example. Read them so: for this target, use the card `eth1` and the router 10.20.0.1."),
      list(
        "Encrypt in the program as well, with TLS. Then a wrong way is a fault and not a leak.",
        "Write down for each connection to the outside: name, address, purpose, which way it must take, and who looks after it.",
        "Let a firewall forbid the wrong way. Then the fault is loud.",
      ),
      heading("Discovery: who is there right now?"),
      text("When instances come and go every few minutes, a list written by hand is always wrong. Service discovery has two halves: instances announce themselves, and callers ask. In Kubernetes, the platform does both."),
      list(
        "Caller-side choice: the caller gets the list and chooses. Fewer steps, but each language needs a library for it.",
        "Server-side choice: the caller knows one address, and a balancer behind it chooses.",
      ),
      text("The list itself is a distributed system. If the network splits, should it rather give an old answer or none? For addresses, an old answer is usually better: most of the instances are still there, and you have time limits for the others. Whatever tool you use, the callers should keep the last list that they knew."),
      note("Do not write your own discovery. The hard part is not the list. It is what happens to it when half of the network is gone."),
      heading("Addresses that move"),
      text("In some systems, a second machine waits until the first dies and then takes over its address. The callers notice only a broken connection. But what was in the memory of the first is lost: open transactions, sessions, half-sent files. So the caller needs code for \"connect again and repeat what is safe to repeat\". The moving address does not save it from that."),
    ],
    check: {
      question: "The chart of a service shows 90 ms, and visitors complain about 3 seconds. What do you check first?",
      options: ["The visitors' computers", "The colour of the chart", "Whether 90 ms is good enough", "The time that requests wait before a thread takes them"],
      answer: 3,
      why: "The program measures only from the moment at which the work begins. Waiting in the line before it is invisible from inside.",
    },
  },
  {
    slug: "security-that-belongs-to-operations",
    title: "Security that belongs to operations",
    summary: "Protect sessions, links, uploads, settings and containers in the running system, and recognise the traps between teams.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The course on secure coding covers input, passwords and permissions in detail. This lesson looks at the places where security is lost between the code and its operation. It explains how to recognise and prevent mistakes, nothing else."),
      text("The list of the ten most important web risks by OWASP, in its edition of 2025, has broken access control in first place, wrong configuration in second, and risks from the software supply chain in third. Two of these three are only partly about code."),
      heading("One link, a thousand customers"),
      text("An invented travel shop writes a newsletter. Somebody copies the address from their browser into the mail, with the number of their own session in it. 50,000 people click on the link."),
      text("All now share one session. They see one basket, and it changes with each click of any of them. Whoever logs in logs everybody in. And because all requests belong to one session, the servers fight for it."),
      list(
        "Never accept a session number in an address. Use a cookie with `HttpOnly`, `Secure` and `SameSite`.",
        "Create a new number after each login and each gain of rights. Then a number that was planted or seen before the login is worthless.",
        "Make it long and random, from a generator made for secrets, such as `SecureRandom`.",
      ),
      text("`SameSite=Lax` keeps the cookie at home when another site sends a form to yours. Chrome and Edge assume it when nothing is said. Firefox and Safari do not by default. So always write it yourself, and use a token against forged requests as well."),
      heading("Doors nobody remembers"),
      list(
        "Default passwords of databases, queues and administration pages.",
        "Example programs that came with a server.",
        "The page with internal numbers, open on all networks.",
        "An old version that was kept \"for some days\".",
        "A shared administrator account. When it is misused, nobody knows by whom. Give each person their own.",
      ),
      text("Let a program look at your system from outside each week and list what answers. Compare the list with what should be there."),
      heading("Do not tell too much"),
      text("A stranger asks for order 5012. If the answer is \"forbidden\", they know that it exists. For things that belong to others, answer 404, the same as for things that do not exist. The HTTP standard allows this explicitly. Use 401 for \"I do not know who you are\" and 403 for \"I know you, and you may not\", when the existence is no secret."),
      text("Error pages with stack traces and version numbers are a present for an attacker. Write them into the log, and show the visitor a number under which support can find the entry."),
      text("And remember the log readers. A log viewer in the browser that shows a visitor's text without escaping can run a stranger's script in the browser of your administrator."),
      heading("Files from strangers"),
      text("Give each uploaded file a new random name and store it outside of the web folder, best in an object store. A name from outside can contain `../` and point to other places. Limit size and number, or the disk is full in an hour."),
      heading("Secrets on the server"),
      list(
        "Not in the image, not in the code, not in the folder of the program. This folder gets packed and sent to the seller when there is a problem.",
        "Memory dumps contain passwords. Protect and delete them.",
        "A store for secrets gives them out for a short time and notes who took them.",
        "Rotate them, and practise it. A password that nobody dares to change is known to everyone who ever worked there.",
      ),
      heading("Few rights"),
      text("A program needs an account that can do its work and nothing else. It does not need to be `root` to use a port above 1024. A stolen program can then steal only little."),
      text("Give each container only the files it must write. Many can run with a read-only file system."),
      heading("Old parts"),
      text("Most programs contain far more foreign code than own code. Known holes in it are the easiest way in, because the description is public."),
      list(
        "Let the pipeline check the list of libraries, and stop the build on serious findings.",
        "Check what is already running, too. A hole that was found today is in the image you built in spring.",
        "Build images anew regularly, even if your code did not change. A container that has not been rebuilt for six months has six months of old holes.",
        "Protect the build server. Whoever controls it controls everything that it builds.",
      ),
      heading("Be a good neighbour and a careful one"),
      text("An API needs its own rules. Check with each request whether this caller may see this object, not only whether they are logged in. Answer strange input with a clean 400, and test that with random nonsense. A parser that crashes on nonsense is a door."),
      text("And watch for patterns that a single request does not show: one account that fails 500 times, or one that asks for the orders 1, 2, 3, 4. Note failed logins and refused access with the name of the caller, and slow them down at the gateway."),
      text("Be careful with blocking accounts after wrong passwords. If five errors block an account for a day, anybody can lock out your best customer. Growing pauses and a second factor are better."),
      note("A hard wall around a soft inside helps until the first person is through. Assume that somebody is already inside, and check in each service."),
    ],
    check: {
      question: "A mail with a session number in its link goes to many people. What is the main damage?",
      options: ["The link is too long", "The mail is slow", "All readers share one session, including basket and login", "The number can be guessed"],
      answer: 2,
      why: "The number is the identity. Who has it is the same visitor for the server.",
    },
  },
  {
    slug: "a-release-nobody-notices",
    title: "A release that nobody notices",
    summary: "Update a running system in small steps, let old and new programs share one database, and clean up when all is calm.",
    level: "advanced",
    minutes: 13,
    body: [
      text("An invented insurer released four times a year. On a Friday evening, 35 people came together for a night with a script of 14 pages. At three in the morning, the sales pages looked wrong: an old text in the live system contained something that no test system had. At five, everything was turned back. The night had cost about 50,000 euros, and the next try was planned for the following month."),
      text("This lesson takes that night apart until nobody has to stay up for it."),
      heading("The planned pause is a choice"),
      text("\"We are offline from one to five for maintenance.\" For whom is that good? Somewhere it is noon. Tests usually look at the time before a release and the time after it. Users live through the time during it. So treat the update itself as a function of the program, with its own design and its own tests."),
      text("And there is a second reason. Code that is finished and not yet released costs money and has earned nothing. The longer the gap, the more changes come together, the higher the risk, the more checks are demanded, and so the gap grows. Smaller and more frequent steps turn this circle around."),
      heading("A pipeline looks for reasons to say no"),
      text("Each stage tries to reject the new version: compiling, tests, checks of libraries, a trial in an environment with real shapes of data. Real data is wild: empty names, orders from before a rule existed. If the test system contains only tidy rows, the first wild one waits in production. What passes all stages may go out, without a meeting."),
      heading("Three phases of a release"),
      code("The big picture", `
1 prepare     only add: tables, columns, files. The old version does not care.
2 roll out    replace instances in groups. Old and new run side by side.
3 clean up    remove what only the old version needed. Days later.`),
      text("Each phase can be stopped, and up to the third, you can go back."),
      heading("One column becomes two"),
      text("The table `customer` has a column `phone`. The new version wants the country code and the number apart. For some hours, both versions write. The old one knows only `phone`, the new one only the two new columns. A trigger, a small function in the database that runs with each change, translates in both directions. Such a temporary bridge is called a shim."),
      code("Prepare: add, and build the bridge", `
alter table customer add column phone_country text;
alter table customer add column phone_number  text;
create function split_phone() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' and new.phone_number is null
     or tg_op = 'UPDATE' and new.phone is distinct from old.phone then
    -- the old version wrote: fill the new columns
    new.phone_country := coalesce(substring(new.phone from '^\\+(\\d+) '), '');
    new.phone_number  := regexp_replace(new.phone, '^\\+\\d+ ', '');
  elsif tg_op = 'INSERT'
     or (new.phone_country, new.phone_number)
        is distinct from (old.phone_country, old.phone_number) then
    -- the new version wrote: fill the old column
    new.phone := case when coalesce(new.phone_country, '') = '' then ''
                 else '+' || new.phone_country || ' ' end || new.phone_number;
  end if;
  return new;
end $$;
create trigger split_phone before insert or update on customer
  for each row execute function split_phone();`),
      code("Then fill the old rows, in portions", `
update customer set phone_number = regexp_replace(phone, '^\\+\\d+ ', ''),
       phone_country = coalesce(substring(phone from '^\\+(\\d+) '), '')
 where id in (select id from customer
               where phone is not null and phone_number is null order by id limit 1000);`),
      text("Now both programs write, side by side:"),
      code("Writes from both versions", `
insert into customer (id, phone) values (4, '+33 1 777');                         -- old program
insert into customer (id, phone_country, phone_number) values (5, '91', '44 555'); -- new program
update customer set phone = '+44 20 1' where id = 1;                               -- old program
update customer set phone_number = '20 2' where id = 1;                            -- new program`),
      code("The table afterwards", `
 id |   phone    | phone_country | phone_number
----+------------+---------------+--------------
  1 | +44 20 2   | 44            | 20 2
  2 |            |               |
  3 | 030/99     |               | 030/99
  4 | +33 1 777  | 33            | 1 777
  5 | +91 44 555 | 91            | 44 555`),
      text("Row 4 came from the old program, row 5 from the new one, and row 1 was changed by both. Row 3 is a wild one: a number without a country code. It must not stop the change."),
      list(
        "Look at the `is distinct from`: each direction acts only when its own side has changed. Two separate triggers that call each other could run in a circle.",
        "Test the function with a copy of real data. This is where the surprises live.",
        "In PostgreSQL, adding a column without a value or with a fixed default does not rewrite the table. It still needs a short, strong lock. Set `lock_timeout`, so that it gives up quickly and does not make everybody wait behind it.",
      ),
      heading("Clean up later"),
      text("When the last old instance is gone and nobody wants to go back, remove the trigger and then the column `phone`. Now is also the time for strict rules, such as `not null` or foreign keys, which the old version might have broken. On large tables, add them with `not valid` first and check with `validate constraint` afterwards. This holds the strong lock only for a moment. For `not null`, this form exists since PostgreSQL 18."),
      text("Write the clean-up into the plan at the beginning. Otherwise you will find three generations of columns in five years. The same is true for feature flags."),
      heading("When documents have no table"),
      text("In a document store, each document may have the shape of its time. There are three ways to change it:"),
      list(
        "Read everything: the program understands all old shapes and turns them into the new one step by step, from 1 to 2, from 2 to 3. It never ends, and each step must be tested for ever.",
        "Change all documents at once. The program stands still, or old instances meet documents that they cannot read.",
        "Little by little: each document gets its new shape when it is next used. After some days, a job in the background changes the rest. Then the translating code is deleted.",
      ),
      text("The third is usually the best. First release the version that can read both shapes everywhere, and only then begin to write the new one. Never have two such moves open for the same kind of document."),
      heading("Pictures, styles and scripts"),
      text("A browser loads the new page from a new instance and asks for `app.js`. The balancer sends this to an old instance. \"Not found\", and the page is broken."),
      list(
        "Put a mark of the version into the name, for example `app.8f3c21.js`. Old and new then live side by side, and browsers may keep them for a year.",
        "Upload all files to their place before the first new instance starts.",
      ),
      heading("Rolling out"),
      list(
        "Divide the instances into groups. The first is small, a canary. Look at errors, times and orders before you go on.",
        "A new instance begins with \"not ready\", warms up, and then says \"ready\".",
        "An old one gets no new requests, finishes the old ones, and ends. Set a time for the end, because robots never leave, and a blocked thread never finishes.",
        "Sessions must not live only in the memory of the instance, or each step throws people out.",
      ),
      text("Mind the times. If each of 30 instances needs 5 minutes and you do 3 at once, it takes 50 minutes. During these, both versions work, so both must be right."),
      note("If a release hurts, do it more often. Not to suffer more, but because pain that comes daily gets repaired."),
    ],
    check: {
      question: "Why do strict rules such as `not null` come only in the last phase?",
      options: ["They make the database slower", "The old version, still running, does not know the new column and would fail", "Triggers do not allow them", "They cannot be tested"],
      answer: 1,
      why: "Old instances write rows without the new column until the last of them is gone.",
    },
  },
  {
    slug: "old-and-new-callers-together",
    title: "Old and new callers together",
    summary: "Find out whether a change breaks your callers, test promises with random requests, and run two versions of an interface.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Your service has callers whom you do not know. Each has built something on what you do today. Changing an interface means changing a promise."),
      heading("A simple rule for promises"),
      text("Think of a restaurant that accepts cash and gives bread with each meal. It may start to accept cards. Nobody is hurt. It may add butter. It may not suddenly refuse cash, nor leave out the bread."),
      code("Accept more, ask less, give more", `
safe:       a new optional field in the request
            a rule becomes looser
            a new field in the answer
            a new address
breaking:   a new required field
            a rule becomes stricter, or an accepted value is refused
            a field in the answer is gone, renamed or of another type
            a new error for something that worked
            a login is now needed`),
      text("In one sentence: ask for the same or less, give the same or more."),
      heading("What you do is what you promised"),
      text("The document says: \"phone is a telephone number\". The program never checked it. For two years, callers have sent \"ask at desk\", and it worked. Now somebody adds the check that the document always promised. The callers break, and they will not be comforted by the document."),
      text("With enough callers, each behaviour is used by somebody, also the ones you never intended. So before a change, ask what the program really does today."),
      heading("Let chance ask"),
      text("Here, the old and the new rules stand side by side. 10,000 random requests go to both. We look for those that the old one takes and the new one refuses:"),
      code("Promise.java", `
import java.util.*;

public class Promise {
    record Booking(String name, Integer guests, String phone, String colour) { }

    /** Version 1 as it runs today. */
    static boolean old(Booking b) {
        return b.name() != null && b.guests() != null && b.guests() > 0;
    }

    /** The new version. "We only made it cleaner." */
    static boolean fresh(Booking b) {
        return b.name() != null && !b.name().isBlank()
            && b.guests() != null && b.guests() > 0 && b.guests() <= 20
            && (b.phone() == null || b.phone().matches("[+0-9 ]+"));
    }

    static <T> T pick(Random r, List<T> values) { return values.get(r.nextInt(values.size())); }

    public static void main(String[] args) {
        Random random = new Random(3);
        Map<String, Booking> broken = new TreeMap<>();
        for (int i = 0; i < 10_000; i++) {
            Booking b = new Booking(
                pick(random, Arrays.asList(null, "", "Asha", "Li")),
                pick(random, Arrays.asList(null, -1, 0, 1, 4, 20, 21, 500)),
                pick(random, Arrays.asList(null, "+49 30 1", "ask at desk", "")),
                pick(random, Arrays.asList(null, "blue")));
            if (old(b) && !fresh(b)) broken.putIfAbsent(reason(b), b);   // a broken promise
        }
        broken.forEach((why, example) -> System.out.println(why + ": " + example));
    }

    static String reason(Booking b) {
        List<String> why = new ArrayList<>();
        if (b.name().isBlank()) why.add("name");
        if (b.guests() > 20) why.add("guests");
        if (b.phone() != null && !b.phone().matches("[+0-9 ]+")) why.add("phone");
        return why.size() == 1 ? "only " + why.get(0) : "several";
    }
}`),
      code("Output", `
only guests: Booking[name=Asha, guests=500, phone=null, colour=null]
only name: Booking[name=, guests=1, phone=+49 30 1, colour=null]
only phone: Booking[name=Li, guests=20, phone=, colour=null]
several: Booking[name=, guests=500, phone=null, colour=blue]`),
      text("Three \"harmless\" improvements, three broken promises. Each line gives an example that you can discuss: does anybody send empty names? The logs of production know."),
      text("For a real service, send the same recorded requests to the old and the new version and compare. Remove personal data first."),
      heading("Tests from the other side"),
      text("Your own tests check what you believe. A contract test is written by the caller: \"I send this, and I need these three fields.\" You run it in your pipeline. If you cannot get tests from the callers, write some yourself from the public document only, without looking at your code. The first run is often a shock."),
      text("On the caller's side, too, split the test in two. Check that your request is what the contract allows. And check that you can handle each answer that the contract allows, also the strange ones: missing optional fields, unknown extra ones, an error."),
      heading("When it must break"),
      text("Sometimes the old form is really in the way. Then give the caller a choice of version. There are four usual ways:"),
      list(
        "In the address: `/v2/bookings`. Easy to see, to route and to try in a browser. One thing then has two addresses.",
        "In the headers `Accept` and `Content-Type`. One address stays. Harder to try out, and caches need `Vary`.",
        "In a header of your own. Similar, and only your callers know it.",
        "As a field in the message. The program must read the message before it knows how to read it.",
      ),
      text("Choose one and use it everywhere. For most teams, the address is the most practical. And if one address goes to version 2, move all of them, so that no caller has to remember which is where."),
      code("The same booking twice", `
POST /v1/bookings    {"name": "Asha", "guests": 4}
POST /v2/bookings    {"contact": {"name": "Asha"}, "adults": 2, "children": 2}`),
      heading("Two outside, one inside"),
      text("Do not copy the program. The entry for version 1 translates the old message into the new inner form, and the inner code knows only that. Then there is one set of rules and two thin translators."),
      list(
        "Test mixtures: create with version 1, read with version 2, change with version 1 again. What happens to the children in version 1? They become guests. And what happens to them when version 1 saves?",
        "Count who still uses the old one, by caller.",
        "Announce the end. The headers `Deprecation` (RFC 9745) and `Sunset` (RFC 8594) can say it in each answer. Talk to the last callers in person.",
        "Give them time. For a phone app, count in years.",
      ),
      heading("As a caller"),
      text("You can make life easier for the other side. Send what the contract asks and no more. Do not rely on order or on fields that are not described. Expect that optional things are missing, and that new ones appear. And ask a new version only after your own test has passed."),
      note("The best new version is the one that you did not need. Try three ways to add before you break."),
    ],
    check: {
      question: "A service has always accepted empty names although its document forbids them. Now it refuses them. What is this for the callers who send them?",
      options: ["A correction that affects nobody", "Safe, because the document allows it", "A breaking change", "A change of the network"],
      answer: 2,
      why: "Their requests worked yesterday and fail today. The document does not help them.",
    },
  },
  {
    slug: "design-that-can-change",
    title: "Design that can be changed",
    summary: "Cut a system so that parts can be replaced, pass on complete references, and avoid the hidden knots that slow teams down.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A system lives for years, and the world around it does not stand still. A good design is not the one that fits today perfectly. It is the one in which tomorrow's change is small."),
      heading("Teams first"),
      text("Speed comes from a loop: see something, decide, act, see the result. If a team needs three other teams and a date for a release, its loop takes months. So the best size of a team is not a number of people. A good team can bring a change to users without asking anybody outside."),
      list(
        "Avoid releases that need two services at the same minute. If it happens more than once, the border is in the wrong place.",
        "A platform team offers tools that others use by themselves. It does not carry out their releases for them. Its customers are the developers.",
        "A separate \"DevOps team\" between developers and operators is a wall more, not less.",
        "Do not change direction faster than you can see results. Otherwise you only shake.",
        "Being busy is not being quick. A specialist who is booked to the last hour makes everybody wait.",
      ),
      heading("Allow things to end"),
      text("When a service no longer fits, there are more answers than \"rebuild it\": leave it, divide it, give its work to others, or delete it. An invented shop had a \"promotion service\" that knew vouchers, prices and free gifts. Each team needed changes in it. They cut out the vouchers, then the gifts. The rest was so small that it moved into the price service, and the old one was switched off with a cake."),
      text("Deleting is a good result. If you can only add, the system can only get slower."),
      heading("Layers that drill holes"),
      text("Many programs have layers: screen, rules, storage. Look at your last ten changes. If each touched `Order`, `OrderController`, `OrderMapper`, `OrderDto` and `OrderRepository`, only to pass on one field, the layers separate nothing. A change drills through all of them."),
      text("Cut by subject instead. \"Booking\" owns its screen, its rules and its tables, and talks to \"Payment\" through a small interface. Inside, it may have layers or not."),
      heading("Three ways to cut"),
      text("The first cut that comes to mind is often the worst. Always find three. An example: shipping parcels with several companies."),
      code("Two cuts of the same work", `
by step        prices | labels | tracking        each knows all companies
by company     North post | Bike courier | Sea   each knows all steps`),
      text("With the first cut, a new company changes all three parts. And if North Post is broken, all three suffer. With the second, a new company is a new part beside the others, and a broken one stops only its own parcels. From outside, all offer the same interface: price, label, state."),
      text("Once there are clear borders, you can do six things with the parts: divide one, replace one by another with the same interface, add one, leave one out, pull something common out of several into one place, or use a part in a system for which it was not made. Each border is an option for later. You do not have to use it. It only has to be there."),
      heading("Say the whole address"),
      text("A service sends: `{\"item\": \"0417\"}`. What can the receiver do with it? Pass it on, look it up at a place that it \"just knows\", look it up in its own data, or throw it away. The knowledge of where 0417 lives is hidden in the code. Then the company buys a second shop with its own list of items, and there are two 0417."),
      code("With and without a hidden assumption", `
{"item": "0417"}
{"item": "https://items.shop.example/lamps/0417"}`),
      text("The second form says who knows more. The receiver can treat the whole text as the name of the thing, and also ask there. A second shop is only another address. In tests, the address points to a test server. Results can be cached with the usual means of the web."),
      text("By the way, keep such numbers as text. `0417` turned into a number is 417."),
      heading("But do not visit every address"),
      text("A program that opens each address it is given can be sent anywhere, also to places inside your own network. This is known as server-side request forgery. Protections:"),
      list(
        "Allow only known hosts.",
        "Sign the addresses that you give out, and accept only those with your signature.",
      ),
      code("SignedLink.java", `
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class SignedLink {
    private final SecretKeySpec key;
    SignedLink(byte[] secret) { key = new SecretKeySpec(secret, "HmacSHA256"); }

    private byte[] mac(String text) throws GeneralSecurityException {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(key);
        return mac.doFinal(text.getBytes(StandardCharsets.UTF_8));
    }
    String sign(String url) throws GeneralSecurityException {
        return url + "#" + Base64.getUrlEncoder().withoutPadding().encodeToString(mac(url));
    }
    String check(String signed) throws GeneralSecurityException {
        int cut = signed.lastIndexOf('#');
        if (cut < 0) throw new SignatureException("no signature");
        byte[] given = Base64.getUrlDecoder().decode(signed.substring(cut + 1));
        String url = signed.substring(0, cut);
        if (!MessageDigest.isEqual(given, mac(url))) throw new SignatureException("not ours");
        return url;
    }
    public static void main(String[] args) throws Exception {
        byte[] secret = new byte[32];
        new SecureRandom().nextBytes(secret);          // in real life from a secret store
        SignedLink links = new SignedLink(secret);
        String good = links.sign("https://items.shop.example/lamps/17");
        System.out.println(links.check(good));
        try { links.check(good.replace("items.shop", "10.0.0.5")); }
        catch (SignatureException e) { System.out.println("refused: " + e.getMessage()); }
    }
}`),
      code("Output", `
https://items.shop.example/lamps/17
refused: not ours`),
      text("Without the secret key, nobody can produce a matching signature. The text itself stays readable. Signing protects against change, not against curiosity."),
      heading("Zero, one, many"),
      text("\"There is only one shop, one currency, one warehouse.\" Such sentences are true until Tuesday. Then the program that has one global database connection must suddenly serve two. Good numbers for a design are zero, one and as many as you like. \"Two\" is a sign that somebody has patched."),
      text("Let services give out their own identifiers. An invented list service demanded the number of the user and allowed one list for each. Then a user wanted two, and later a school class wanted one without any user. Better: \"create a list\" answers with the address of the list. Who may use it, and which list belongs to whom, is known by somebody else."),
      heading("One word, many meanings"),
      text("What is a customer? For sales, somebody who may buy. For support, somebody with a contract. For accounting, somebody who owes money. A single company-wide model of \"the customer\" must please all and ends as a form with 200 fields, while people keep the real knowledge in spreadsheets."),
      text("Let each area have its own picture and exchange what is really common, such as a name and an address with a reference."),
      text("Do not export inner ideas either. An invented shop joined articles with the same price into \"price groups\", because this saved work inside. The groups were sent to all other systems. From then on, everybody had to understand price groups. The simple truth, \"article, price, valid from\", would have been enough. Translate at the border."),
      note("Ask of each field that you send: is this a fact about the world, or an invention of ours?"),
      heading("Messages live long"),
      text("An event that you write today may be read in five years by a program that does not exist yet. Write it as a fact with a time and a complete reference, in an open format. Treat old messages as data and not as objects of your program. When you keep such a journal, all tables for reading can be built again from it."),
      heading("Loose crowds"),
      text("A set of instances should need no special one. None must start first. None must be known by name to others. They find each other while running, and any of them may vanish. If a leader is needed, it is elected and not configured."),
    ],
    check: {
      question: "A message says `{\"item\": \"0417\"}`. What is its hidden assumption?",
      options: ["That the number is short", "That the message arrives once", "That everybody knows the one place where items are looked up", "That JSON is used"],
      answer: 2,
      why: "As soon as there is a second source of items, the bare number no longer says which one is meant.",
    },
  },
  {
    slug: "experiments-on-the-living-system",
    title: "Experiments on the living system",
    summary: "Break something small on purpose, with a clear question, a stop button and permission, and learn what no test can show.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You have built time limits, breakers and rooms. Do they work together, today, in the real system? Nobody can calculate that. You can only try. This is the idea of chaos engineering: planned, small disturbances with a question."),
      heading("Safe parts, unsafe whole"),
      text("Take two services. Each answers in 20 ms on average and stays below 50 ms in 98 of 100 calls. A page calls both, one after the other, and has 50 ms:"),
      code("Budget.java", `
import java.util.*;

public class Budget {
    public static void main(String[] args) {
        Random random = new Random(1);
        int n = 1_000_000, oneLate = 0, bothLate = 0;
        for (int i = 0; i < n; i++) {
            double a = call(random), b = call(random);
            if (a > 50) oneLate++;
            if (a + b > 50) bothLate++;
        }
        System.out.printf("one call over 50 ms:   %.1f %%%n", 100.0 * oneLate / n);
        System.out.printf("two in a row over 50:  %.1f %%%n", 100.0 * bothLate / n);
    }
    static double call(Random r) { return 10 - 10 * Math.log(1 - r.nextDouble()); }   // average 20
}`),
      code("Output", `
one call over 50 ms:   1.8 %
two in a row over 50:  19.9 %`),
      text("Each part is good, and one page in five is late. Safety is not something that you can add up from parts. It arises, or not, when they work together. The times here are an assumption, drawn from a simple random rule, but the effect is real."),
      heading("Drifting to the edge"),
      text("Each system moves slowly towards danger, and nobody decides it. Somebody removes \"unused\" servers to save money. Somebody shortens a check, because it takes so long. All goes well, so this is the new normal. The better things are looked after, the less you hear of small problems, and the less you know how close the edge is."),
      text("What rarely breaks is also repaired badly. The team that repaired a failed database last in spring of the year before last will need the whole night."),
      text("Small, planned disturbances work like a vaccination. They show where you stand, and they keep people in practice."),
      heading("Before you begin"),
      list(
        "Can you limit the damage? For example to one percent of users in one region.",
        "Is there a stop button, and does it work without the thing that you are breaking?",
        "Do you know what healthy looks like? If errors rise from 0.01 to 0.02 percent in one region, would you see it?",
        "Can you follow which requests were touched?",
        "Does your monitoring survive the experiment? It must not hang on the same network.",
        "Is there a plan to repair by hand?",
        "Did the owners say yes?",
      ),
      text("The last point has a story. An invented bank wanted to begin in its test system. A mail went to all teams: \"On Monday, we switch off machines at random. Any objections?\" Nobody answered, so they began. The test system fell and stayed down for a week, because some parts had never been started from nothing. 200 people could not work. Silence is not a yes. It mostly means that nobody has read the mail."),
      heading("A question, not an adventure"),
      code("One experiment on one page", `
Question       If the review service is gone, can people still buy?
Expectation    orders per minute stay within 5 % of the same hour last week
Disturbance    calls to reviews fail for 1 % of the visitors, for 10 minutes
Stop at        orders 10 % lower in the touched group, or any alarm
We were wrong if   the touched group buys less than the untouched one
Who            Lena leads, Ravi has the stop button, Tuesday 10:00`),
      text("The expectation describes what one can see from outside. \"The breaker opens\" is not enough. The breaker may open, and people may still see an empty page."),
      heading("What to disturb"),
      list(
        "Stop an instance. The classic. It finds lists that still contain dead members, long starts and sessions that lived in memory.",
        "Delay answers. This finds more than failures do: missing time limits, wrong orders of messages, second-best answers that nobody has ever seen.",
        "Let single calls fail. Mark a request at the entrance, for example with a header, and let a filter in the service answer with an error for marked ones. So you touch exactly the visitors that you chose.",
        "Take away something slow: disk space, certificates, the settings server.",
      ),
      text("Where do you begin? Not with the whole list of possibilities. With 40 services, there are already 780 pairs. First stop things at random. Then look at a successful order, note all calls that took part in it, and ask for each: is it needed? Break the ones for which you believe \"no\"."),
      text("Learn from things that went wrong and hurt nobody, too. They show which wall held."),
      heading("Rules for machines that break things"),
      list(
        "Never the last instance, never main way and spare way at once.",
        "Never the same customers in every experiment.",
        "Tell the monitoring, so that nobody hunts a fault that you made.",
        "Working hours, not nights and not the day before a holiday.",
        "Begin with teams that volunteer. Later, turn it round: everybody takes part, unless there is a reason. Look at the list of exceptions regularly, because it shows where the weak places are.",
      ),
      text("When you find something, repair the case, then look for its brothers. If one service had no limit for connecting, search all of them, and add a check to the pipeline. Then repeat the experiment automatically."),
      heading("People are part of the system"),
      text("Try this: draw lots, and half of the team is \"not there\" today. They may not answer. The rest works as usual and notes everything that cannot be done: a password that only one knows, an approval that only one may give, a script on one laptop. Agree on a word that ends the game at once if something real happens. Do not combine it with a technical experiment the first time."),
      text("The list you get in the evening is worth more than many plans."),
      note("An experiment that shows no fault is a good day. An experiment that shows one is a better day, because you chose the hour."),
      heading("The end of the course"),
      text("You know now how a crack begins, how it travels and where it can be stopped. Choose one system that you know. This week, look for calls without a time limit. Next week, ask what happens when its most important neighbour is silent. Then try it, small, with permission, on a Tuesday morning."),
    ],
    check: {
      question: "What makes a planned disturbance an experiment?",
      options: ["That it happens in production", "That it switches off many machines", "That it has an expectation that the result can prove wrong", "That nobody knows about it"],
      answer: 2,
      why: "Without an expectation and a measurement, you only have an outage that you made yourself.",
    },
  },
];
