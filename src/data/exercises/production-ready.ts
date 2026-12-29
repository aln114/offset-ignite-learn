import type { ExerciseSet } from "../types";

export const productionReady: ExerciseSet = {
  "life-after-the-release": [
    {
      task: "A booking site earns 3,000 euros an hour. Each of its 24 yearly releases takes it offline for 20 minutes. Removing the pause costs 30,000 euros once. After how many months has it paid off?",
      answer: "One release costs 3,000 x 20 / 60 = 1,000 euros. That is 24,000 a year or 2,000 a month. 30,000 / 2,000 = 15 months.",
    },
    {
      task: "Name three differences between your test system and production.",
      answer: "Typical answers: less data, fewer machines, no firewall between the parts, no real neighbours, a restart every day. Each difference is a place where a fault can hide.",
    },
    {
      task: "Why does a release in month three help more than one in month nine?",
      answer: "Because the hardest choices are still cheap to change in month three, and real use shows which of them were wrong.",
    },
  ],
  "the-exception-that-closed-every-gate": [
    {
      task: "Change `Leak.java` so that `borrow()` uses `take()`. What happens, and how does it look from outside?",
      answer: "The program stops after three lines and never ends. It uses no processor time and writes nothing. This is what \"hangs\" means: alive and useless.",
    },
    {
      task: "Why does the script take two thread dumps?",
      answer: "One dump shows a moment. If a thread stands at the same line ten seconds later, it is probably stuck there.",
    },
    {
      task: "The careful version closes the query first and then the line. Who decides this order?",
      answer: "Java closes resources in the opposite order of their creation. The query was created last, so it is closed first.",
    },
    {
      task: "Which of the four protections would you add first?",
      answer: "The time limit in the caller and the limit at the pool. Both are small changes, and they turn endless waiting into an error that the program can handle.",
    },
  ],
  "how-a-crack-travels": [
    {
      task: "A page shows product, price, stock and \"others also bought\". Decide what may fail first.",
      answer: "The recommendations: simply leave them out. Next the stock: show \"please ask\". Price and ordering must live as long as possible.",
    },
    {
      task: "Give one example each of an impulse and of stress for a school's website.",
      answer: "Impulse: the exam results are published at 12:00. Stress: the login service of the state answers slowly for the whole week.",
    },
    {
      task: "Your program is restarted by each daily release. Name two faults that this hides.",
      answer: "A slow memory leak, and connections that a firewall drops after long quiet periods. Both need more than one day or a quiet weekend.",
    },
    {
      task: "Two parts are each down 1 % of the time. Why can both be down together far more often than 0.01 %?",
      answer: "Because they are not independent. They may share a network, a database or a time, or one may cause the failure of the other.",
    },
  ],
  "silence-on-the-line": [
    {
      task: "In `Silence.java`, remove the line with `setSoTimeout`. What happens at \"silent\"?",
      answer: "The program stands still for ever. The operating system accepted the connection, no answer will come, and nothing tells the program to stop waiting.",
    },
    {
      task: "Why did a restart help each morning?",
      answer: "The new program opened new connections, and the firewall wrote them into its table. It hid the cause until the next quiet night.",
    },
    {
      task: "A pool uses connections in turn and does not prefer the last one. Would the hang still happen?",
      answer: "Later or not at all, as long as there is enough traffic to touch each connection within the hour. In a quiet night, all would fall asleep. The sign of life is the real answer.",
    },
    {
      task: "Your call to a partner fails after 5 ms. Another partner's call fails after 60 seconds. Which one do you repair first?",
      answer: "The slow one. For 60 seconds, each call holds a thread and perhaps a connection. The quick failure costs almost nothing.",
    },
  ],
  "answers-you-should-not-trust": [
    {
      task: "Add a behaviour that sends a correct answer after 1.5 seconds. Which result do you expect with the limit of 2 seconds?",
      answer: "It succeeds after about 1,500 ms. It is slow but within the limit. Under load, such a neighbour is still dangerous, because it holds each thread for 1.5 seconds.",
    },
    {
      task: "Why does the bad server use a new port for each behaviour, and not a parameter in the address?",
      answer: "Because the program under test then needs no change. It is given another host and port and does not know that it is being tested. Refusing and silent ports also work below HTTP, where there are no parameters.",
    },
    {
      task: "Your mock test for a slow neighbour passes. Name one fault that it cannot find.",
      answer: "That the time limit of the HTTP library does not cover the body. The mock replaces exactly the library in which the surprise lives.",
    },
  ],
  "blocked-threads-and-an-innocent-cache": [
    {
      task: "In `LockPerKey`, delete the line `known.remove(key, answer)`. What goes wrong?",
      answer: "A failed answer stays in the map for ever. Every later request for this key gets \"stock unknown\" even when the stock system is healthy again.",
    },
    {
      task: "The example never throws old values away. What does it need for real life?",
      answer: "A largest size and an age for each entry, for example with Caffeine: `maximumSize` and `expireAfterWrite`.",
    },
    {
      task: "A sofa timed out after 500 ms for the first customer. What does the second one get, four seconds later?",
      answer: "The value, at once. The promise stayed in the map, the call finished after 3 seconds, and its result is there.",
    },
    {
      task: "64 threads wait at `Pool.borrow`. Is the lock the cause?",
      answer: "Probably not. The pool is empty, so ask who holds the connections. Look for the threads that are not waiting there. They stand in slow queries, or nobody holds them and there is a leak.",
    },
  ],
  "one-falls-then-all": [
    {
      task: "You want each of the remaining servers to stay below 80 percent when one of five fails. How full may they be in normal times?",
      answer: "80 x 4 / 5 = 64 percent. The load of five moves to four, so each gets 5/4 of its normal work.",
    },
    {
      task: "In `Chain.java`, set the leak to 100 bytes. What changes?",
      answer: "All times double. The first death comes after about 667 minutes, and the shape stays the same: a long peace, then a quick end.",
    },
    {
      task: "Why did the last server in the example live only 3 minutes after the seventh had died?",
      answer: "It had almost no memory left, like all the others, and then it got the whole load of 4,000 requests a second.",
    },
    {
      task: "A service gets \"connection refused\" from its neighbour and calls again immediately, in a loop. Improve it in three steps.",
      answer: "Wait before each new attempt, longer each time and with some chance. Stop after a few attempts. Then let a circuit breaker block further calls for a while.",
    },
  ],
  "the-launch-that-lasted-half-an-hour": [
    {
      task: "A visitor's session is 40 KB and lives 20 minutes after the last click. 50 new visitors come each second and stay 5 minutes. How much memory do you need?",
      answer: "Each session lives about 25 minutes, or 1,500 seconds. 50 x 1,500 = 75,000 sessions. At 40 KB, that is 3 GB, without any copy.",
    },
    {
      task: "Write four \"noisy\" visitors for a load test of a library's website.",
      answer: "A robot that opens each book page without cookies. A person who presses \"reload\" every second. Old links that lead to \"not found\". A login that is started and never finished. Add them to the polite ones in realistic numbers.",
    },
    {
      task: "Why did the door let people inside finish first?",
      answer: "They were close to buying, and their session was already paid for in memory. Someone new costs memory and is still far from buying.",
    },
  ],
  "crowds-of-your-own-making": [
    {
      task: "Every machine of a company deletes old files at 00:00. The shared disk system is overloaded for ten minutes. Give a repair in one line.",
      answer: "Wait a random time before starting, for example between 0 and 3,600 seconds. In a systemd timer, `RandomizedDelaySec=1h` does this.",
    },
    {
      task: "Name two reasons why more servers at 12:02 did not save the shop from the voucher mail.",
      answer: "The rush was over or had killed the shop before the new servers were ready. And if the narrow place is one row in the database, more servers only bring more people to the same door.",
    },
    {
      task: "A test with two servers is green. Which three questions do you ask before you run sixty?",
      answer: "Who talks to whom, and how does that number grow? What do all share? What happens when all start at the same moment?",
    },
  ],
  "timeouts-and-a-breaker-by-hand": [
    {
      task: "Change the pause from 5,000 to 2,000 ms. When does the breaker close, and what is the price?",
      answer: "It opens at 2.6 s and tries again after each pause: 4.6, 6.6, 8.6, 10.6, and 12.6 s, when it closes. The time is the same by chance, but the ill neighbour got more trials. In general, a shorter pause notices health sooner.",
    },
    {
      task: "The neighbour fails with one call in ten, all day, with 5 calls a second. Does the breaker of the example open?",
      answer: "Yes. One failure comes every 2 seconds, and in this time the counter shrinks by only 0.2. After the fourth failure it is above 3. If you do not want this, count the share of failures, not their number.",
    },
    {
      task: "A payment call hits its time limit. May the program simply try again?",
      answer: "Only if the call is safe to repeat, for example with a key that the provider recognises. The first payment may have been made and only the answer lost.",
    },
  ],
  "small-rooms-and-a-polite-no": [
    {
      task: "In `Rooms.java`, give the reviews 15 places. What do you expect?",
      answer: "Five threads remain for payments. 100 payments of 20 ms on five threads take 0.4 seconds, so all are still done within two seconds. With less room to spare, a rush of payments would become slow.",
    },
    {
      task: "A service has 40 threads, and each call takes 100 ms. How many places should the queue have if nobody should wait longer than 250 ms?",
      answer: "40 threads finish 400 calls a second. 400 x 0.25 = 100 places.",
    },
    {
      task: "Which of the four ways fits these: a chat message, the temperature every second, an order at the border, a file that your own program copies?",
      answer: "The chat message must not get lost, so let the sender wait or store it. For the temperature, throw away an old value. Refuse the order politely if you cannot store it. Let the copying program wait.",
    },
  ],
  "a-system-that-cleans-itself": [
    {
      task: "A table grows by 40,000 rows a day. Your cleaning job deletes 5,000 rows per run. How often must it run?",
      answer: "At least 8 times a day to stay even. Run it more often, for example every hour, so that it can catch up after a pause.",
    },
    {
      task: "Which of these caches needs a size limit: currencies, search results, user pictures, days of the week?",
      answer: "Search results and user pictures, because the number of keys grows with the users. Currencies and days are few and fixed.",
    },
    {
      task: "Your query has a limit of 50. The page shows \"about 12,000 results\". Why \"about\"?",
      answer: "Counting exactly means visiting all rows, which can cost more than the page itself. An estimate is quick, and nobody reads page 240.",
    },
  ],
  "let-it-crash-and-come-back": [
    {
      task: "The supervisor allows 3 crashes in 10 seconds. A worker dies every 8 seconds. What happens?",
      answer: "Within 10 seconds there are never more than 2 deaths, so it is restarted for ever. Add an alarm on the number of restarts per hour.",
    },
    {
      task: "Decide \"crash\" or \"handle\": a file name that does not exist, given by a user. A list that suddenly contains an impossible value. A time limit at a neighbour.",
      answer: "Handle the first: tell the user. Crash the small part in the second: the state is broken. Handle the third: it is expected, with a breaker and a second-best answer.",
    },
    {
      task: "A container needs 45 seconds to finish its longest request. What do you change?",
      answer: "Raise `terminationGracePeriodSeconds` above 45 plus the waiting time for the balancers, for example to 60. Better still, make that request shorter or move it to a queue.",
    },
  ],
  "when-automation-does-the-damage": [
    {
      task: "In `Governor.java`, change the window to 5 minutes. How many servers are left after 30 minutes?",
      answer: "Now each step may remove 10 percent: 200, 180, 162, 146, 132, 119, 108, 98. After 30 minutes, 98 are left. The brake is half as strong.",
    },
    {
      task: "Why does the governor count the stops itself and not trust the tool?",
      answer: "Because the tool is the thing that may be wrong. A brake must not depend on the engine.",
    },
    {
      task: "A scaler looks at the load every 30 seconds. New servers need 4 minutes. Which rule does it lack if it always starts far too many?",
      answer: "It must count servers that are on their way, and wait until they work before it orders more.",
    },
    {
      task: "Which direction is dangerous for a tool that blocks suspicious logins?",
      answer: "Blocking many. If it suddenly wants to block 30 percent of all users, it should slow down and call somebody.",
    },
  ],
  "the-free-fitting-weekend": [
    {
      task: "The website can send 2,400 calls, the fitting service can take 60. Before the advertisement, one call in ten buyers needed it. Why did nobody notice the difference in size?",
      answer: "With few askers, 60 places were enough every day. The sizes only matter when the mixture of requests changes, and an advertisement changes exactly this.",
    },
    {
      task: "Why did the first repaired copy fall again?",
      answer: "It answered quickly, so the balancer sent it almost all requests of 24 stuck copies. Repair all, or let new requests in slowly.",
    },
    {
      task: "Write the message that would have prevented the day, in two sentences.",
      answer: "\"From Friday to Monday, we advertise free fitting on the front page, and we expect at least five times as many requests for dates. Please make sure that all four computers run and tell us your limit.\"",
    },
    {
      task: "Which three numbers would you put on the first page of the monitoring for this shop?",
      answer: "Orders in the last five minutes compared with the same time last week, calls in progress for each neighbour with the age of the oldest, and open sessions.",
    },
  ],
  "what-an-instance-owes-its-operators": [
    {
      task: "Rewrite this log line: \"ERROR: Connection pool state change (7)\".",
      answer: "For example: \"WARN order-db pool: 28 of 30 connections in use for 60 s. If it reaches 30, orders will fail. See page order-db-pool.\"",
    },
    {
      task: "A setting `timeout=30` stands in a file. Which three questions does an operator have?",
      answer: "Of what? In which unit? What happens when it is reached? `paymentReadTimeoutSeconds=30` with one line of explanation answers them.",
    },
    {
      task: "Why should the administration page have its own address and also its own threads?",
      answer: "The address keeps strangers out. The own threads keep it usable when all normal ones are stuck, and this is when you need it.",
    },
  ],
  "from-a-name-to-an-instance": [
    {
      task: "30 threads, 50 ms for each request, callers wait at most 1 second. How long should the line be?",
      answer: "One thread does 1 / 0.05 = 20 requests in a second. 20 x 30 = 600.",
    },
    {
      task: "You move a database to a new address and change DNS. Half of the programs still talk to the old one after an hour. Name two reasons.",
      answer: "Their pools hold the old connections open, or they looked up the name once at the start. End old connections on the old server, and set a largest age in the pools.",
    },
    {
      task: "Your program counts requests per caller address and blocks all users after a change of network. What probably happened?",
      answer: "A new balancer or proxy stands in front, and all requests now seem to come from its address. Read the real address from the header that your own balancer sets.",
    },
  ],
  "security-that-belongs-to-operations": [
    {
      task: "Which answer do you give? A logged-in customer asks for the invoice of another customer.",
      answer: "404, the same as for an invoice that does not exist. Write the attempt into the log with the customer's number.",
    },
    {
      task: "Your container image is eight months old, and the program has not changed. Why build it again?",
      answer: "Its operating system and libraries are eight months old. Holes found since then are open. A weekly rebuild takes in the corrected versions.",
    },
    {
      task: "A log file is sent to a seller for support. What do you check before?",
      answer: "That it contains no passwords, tokens, cookies or personal data. Better: never write them, and have a filter that removes them.",
    },
  ],
  "a-release-nobody-notices": [
    {
      task: "24 instances, 4 at a time, and each group needs 3 minutes to finish old requests and 2 to start. How long do both versions run side by side?",
      answer: "24 / 4 = 6 groups, each 5 minutes: 30 minutes.",
    },
    {
      task: "Plan the renaming of a table column `town` to `city` in steps.",
      answer: "Add `city`. Install a trigger that keeps both equal. Fill the old rows in portions. Roll out the version that uses `city`. Days later, remove the trigger and `town`.",
    },
    {
      task: "In the insurer's night, a text from the live system broke the pages. What would have found it earlier?",
      answer: "A stage of the pipeline with a copy of the live content, cleaned of personal data. Or a canary: one instance with a few visitors, and a look at the pages.",
    },
    {
      task: "Why does the program that can read both shapes go out before the one that writes the new shape?",
      answer: "Otherwise an old instance would read a new document and fail. When all can read both, writing the new one is safe.",
    },
  ],
  "old-and-new-callers-together": [
    {
      task: "Safe or breaking? A field `phone` in the answer, always there until now, may be missing from now on.",
      answer: "Breaking. You give less than before. A caller that reads it without a check will fail.",
    },
    {
      task: "Safe or breaking? A new value `REFUNDED` for the field `status` in the answer.",
      answer: "Often breaking in practice. A caller that knows only the three old values may stop with an error. Announce from the beginning that new values can appear, and tell callers to handle unknown ones.",
    },
    {
      task: "In the example with bookings, version 1 saves \"guests: 5\" for a booking that has 2 adults and 2 children. What should happen?",
      answer: "Somebody must decide: for example, keep the children and set the adults to 3, or refuse with a clear message. The point is that mixed use must be thought through and tested, not found by a customer.",
    },
  ],
  "design-that-can-change": [
    {
      task: "Find a second way to cut \"send messages to customers by mail, SMS and app\", which is now divided into \"templates\", \"sending\" and \"statistics\".",
      answer: "By channel: mail, SMS, app. A broken SMS provider then stops only SMS, and a new channel is a new part. Templates may stay a shared helper.",
    },
    {
      task: "Two services must be released in the same minute, for the third time this year. What do you suggest?",
      answer: "Look at which field or rule crosses the border each time. Either make the change in steps that suit both versions, or join the two services, because they are really one.",
    },
    {
      task: "In `SignedLink`, why is `MessageDigest.isEqual` used and not `Arrays.equals`?",
      answer: "An ordinary comparison may stop at the first difference, so its duration tells a stranger how many bytes were right. `isEqual` is made to take the same time wherever the difference is.",
    },
  ],
  "experiments-on-the-living-system": [
    {
      task: "Your breaker for the search service has never opened in real life. Write question, expectation and stop condition for an experiment.",
      answer: "For example: \"If search is slow, does the rest of the shop work?\" Expectation: orders from category pages stay within 5 percent. Disturbance: 3 seconds of delay for 1 percent of visitors for 10 minutes. Stop: errors above 1 percent in this group.",
    },
    {
      task: "In `Budget.java`, the two services are asked at the same time and not one after the other. Is the page still late in one of five cases?",
      answer: "No. Then the slower of the two decides. Each is late in about 1.8 percent, so at least one is late in about 3.6 percent.",
    },
    {
      task: "Why should the monitoring not run on the network that you disturb?",
      answer: "You would be blind just when you need to see, and could not tell whether the experiment does harm.",
    },
    {
      task: "Nobody has answered your question whether you may disturb their service. What do you do?",
      answer: "Take it as a no. Go to the owners, explain the limits and the stop button, and wait for a clear yes.",
    },
  ],
};
