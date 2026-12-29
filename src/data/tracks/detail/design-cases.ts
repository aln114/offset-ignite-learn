import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const designCasesDetail: Lesson[] = [
  {
    slug: "forty-five-minutes-of-design",
    title: "Forty-five minutes of design",
    summary: "Plan a design interview by the clock, ask questions that change the design, and know what an interviewer writes down.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Nobody can build a famous product in 45 minutes, and nobody expects it. The talk is a small rehearsal of a working day: two people, one unclear problem, and limited time. The final drawing counts for less than the way you got there."),
      heading("What the other person writes down"),
      list(
        "Do they ask before they build?",
        "Do they give reasons, with a price for each choice?",
        "Do they listen when somebody objects, and change their mind when the objection is good?",
        "Do they stay calm when they do not know something?",
      ),
      text("Three things leave a bad mark: building far more than the problem needs, defending a weak idea at any price, and silence. Building too much is the most common. Every extra part costs money and sleep in real life, so it also costs points here."),
      heading("The clock"),
      code("A plan for 45 minutes", `
minutes    step                          at the end you have
3 to 10    understand and limit          a short list both agree on
10 to 15   a simple design that works    a drawing and a yes from the other side
10 to 25   go deep in one or two places  a solved hard part
3 to 5     close                         weak points, next steps`),
      text("The ranges are wide because questions differ. Look at the clock after each step. If you are still asking after ten minutes, state the rest as assumptions and move on."),
      heading("Step 1: questions that change the design"),
      text("A good question has two possible answers that lead to two different drawings. \"Which colour is the button?\" is not one."),
      list(
        "What are the two or three most important functions? What can we leave out?",
        "How many people use it, today and in a year?",
        "Phone, web, or both?",
        "What already exists that we may use? Which technology does the team know?",
        "How fast must it be, and what is worse: a wrong answer or no answer?",
      ),
      code("Example: \"Design a feed of posts\"", `
You:   Phone or web?                                 They: Both.
You:   Which functions matter most?                  They: Post something, see friends' posts.
You:   Newest first, or the most interesting first?  They: Newest first.
You:   How many friends can one person have?         They: Up to 5,000.
You:   How many people a day?                        They: 10 million.
You:   Only text?                                    They: Pictures and video, too.`),
      text("Each answer decided something. Newest first means no ranking system. 5,000 friends means that copying a post to all friends is possible. Video means a delivery network. Write the answers down where both can see them."),
      note("Sometimes the answer is \"you decide\". Then say your assumption aloud and write it down. You may need it later."),
      text("Do not be the pupil who shouts an answer before the question is finished. Speed gives no points here."),
      heading("Step 2: a simple design, and a yes"),
      text("Draw boxes: clients, interface, servers, store, cache, queue, delivery network. Follow one or two real cases through them, for example \"Asha posts a photo\". Such a walk finds forgotten parts quicker than staring at the drawing."),
      text("Do a short estimate if it can change something, and say before you begin that you are going to calculate."),
      text("Should you write down the interface and the tables? For a small, exact problem, such as the server of a card game, yes. For \"design a search engine\", it is too much detail at this point. If unsure, ask."),
      text("Then ask directly: \"Does this look right to you, before I go into detail?\" That question is the point of step 2."),
      heading("Step 3: go deep"),
      text("Agree on where. Often the other person hints at it. Typical deep places:"),
      list(
        "Link shortener: how the short code is made.",
        "Chat: how a message finds the right server, and who is online.",
        "Feed: who does the work, the writer or the reader.",
        "For experienced people: bottlenecks, numbers and what breaks first.",
      ),
      text("Do not fall in love with one detail. Ten minutes on the exact formula for ranking posts shows nothing about building systems."),
      heading("Step 4: close"),
      steps(
        "Repeat the design in three sentences, above all if you discussed several.",
        "Name the weakest place yourself. A design without weak places does not exist.",
        "Say what happens when a server, the network or a whole building fails.",
        "Say how you would watch it and how you would bring it to users.",
        "Say what changes at ten times the load.",
      ),
      heading("Do and do not"),
      list(
        "Do think aloud. Silence gives the other person nothing to judge.",
        "Do offer two ways and choose one.",
        "Do begin with the most important part.",
        "Do ask for a hint when you are stuck. It costs less than five silent minutes.",
        "Do not go into detail before the whole stands.",
        "Do not say that you are finished. Ask whether something is missing.",
      ),
    ],
    check: {
      question: "You are asked to design a photo app. Which first question is the most useful?",
      options: ["Which programming language do you prefer?", "Should people only upload and view, or also search and share, and how many people are there?", "Shall I draw with boxes or circles?", "Do you want microservices?"],
      answer: 1,
      why: "Functions and size decide which parts are needed. The other answers change nothing in the drawing or come too early.",
    },
  },
  {
    slug: "estimates-worked-in-full",
    title: "Estimates, worked in full",
    summary: "Do five complete estimates, learn which numbers are worth knowing by heart, and see what a wrong unit does.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("An estimate answers one question: which kind of system is this? One machine, ten, or a thousand? For that, the number of zeros is enough."),
      heading("Sizes"),
      code("Powers of two and their neighbours", `
2^10   about a thousand      1 KB
2^20   about a million       1 MB
2^30   about a billion       1 GB
2^40   about a trillion      1 TB
2^50   about a quadrillion   1 PB`),
      text("One letter of plain English text is one byte. Letters of other scripts take two to four bytes in UTF-8. Exactly, 2^10 is 1,024. For an estimate, take 1,000."),
      heading("Times"),
      code("How long things take, roughly", `
read from the processor's own cache        1 ns
read from main memory                      100 ns
compress 1 KB with a fast method           2 to 10 us
read 1 MB in order from memory             3 to 250 us
read from an SSD at a random place         20 to 100 us
there and back within one data centre      500 us
read 1 MB in order from an SSD             50 us to 1 ms
move the arm of a hard disk                2 to 10 ms
from California to Europe and back         150 ms`),
      text("The ranges are wide on purpose. The older values are from around 2010, the smaller ones from ten years later. Memory and SSDs became much quicker. The last line hardly changed, because light does not get faster."),
      code("Units", `
1 ms = 1,000 us = 1,000,000 ns`),
      text("What follows from the table:"),
      list(
        "Memory is quick, disks are slow, and jumping around on a disk is slowest.",
        "Fast compression costs little. Compress before you send something over a long distance.",
        "Two regions are far apart. A page that asks another continent ten times, one after the other, waits 1.5 seconds.",
      ),
      heading("Availability"),
      code("What the nines allow", `
          per day          per year
99 %      14.4 minutes     3.65 days
99.9 %    1.44 minutes     8.8 hours
99.99 %   8.6 seconds      53 minutes
99.999 %  0.86 seconds     5.3 minutes`),
      text("A promise of this kind to customers, with consequences if it is broken, is a service level agreement (SLA)."),
      heading("The recipe"),
      steps(
        "People per day, times actions per person, gives actions per day.",
        "Divide by 86,400, or by 100,000 in your head, for the average per second.",
        "Double it, at least, for the peak.",
        "Actions that store something, times their size, gives storage per day.",
        "Times 365, times years, times copies.",
      ),
      heading("Example 1: short posts with pictures"),
      code("300 million people a month, half of them every day", `
people per day     300 M x 50 %                  = 150 M
posts per day      150 M x 2                     = 300 M
per second         300 M / 86,400                = about 3,500, peak 7,000
pictures           300 M x 10 % x 1 MB           = 30 TB a day
five years         30 TB x 365 x 5               = about 55 PB`),
      text("The text itself, 300 M x 200 bytes, is 60 GB a day. That is 500 times less. So the answer is clear: pictures decide about storage, and posts are a normal database problem."),
      heading("Example 2: a link shortener"),
      code("100 million new links a day", `
writes             100 M / 86,400                = about 1,160 a second
reads, 10 per link                               = about 11,600 a second
ten years          100 M x 365 x 10              = 365 billion links
storage            365 billion x 100 bytes       = 36.5 TB`),
      note("Here a classic mistake lies in wait: 365 billion is already the number for ten years. Whoever multiplies by ten again gets 365 TB. Write the unit and the period next to each number, such as \"links in 10 years\"."),
      heading("Example 3: video"),
      code("5 million viewers a day, 5 videos each, 300 MB per video", `
uploads            5 M x 10 % x 300 MB           = 150 TB a day
delivered          5 M x 5 x 0.3 GB              = 7.5 M GB a day
at 0.02 per GB                                   = 150,000 a day`),
      text("The price is only an example. The result is still valuable: delivery costs more than anything else, so the design must save there."),
      heading("Example 4: a file drive"),
      code("50 million accounts, 10 GB each, 10 million active a day", `
promised space     50 M x 10 GB                  = 500 PB
uploads            10 M x 2 a day / 86,400       = about 230 a second, peak 460`),
      text("Promised is not used. Most accounts hold a small part. Say both numbers."),
      heading("Example 5: how many servers?"),
      text("If one server handles 500 requests a second in your load test, and the peak is 7,000, you need 14. Add some, so that two can fail and one can be updated: 18. Without a load test, say \"I assume 500, and would measure it\"."),
      heading("Four habits"),
      list(
        "Round early. 99,987 / 9.1 is 100,000 / 10.",
        "Write every assumption down.",
        "Write the unit after every number. \"5\" means nothing.",
        "At the end, say what the number decides. \"36 TB fits on a few machines, so storage is not our problem. 11,600 reads a second is why we need a cache.\"",
      ),
    ],
    check: {
      question: "20 million people a day open an app 5 times, and each time it sends 4 requests. What is the average per second?",
      options: ["About 230", "About 1,200", "About 4,600", "About 46,000"],
      answer: 2,
      why: "20 M x 5 x 4 = 400 million a day. Divided by 86,400, this is about 4,600.",
    },
  },
  {
    slug: "a-second-data-centre",
    title: "A second data centre, and what else growth needs",
    summary: "Send people to the nearest region, survive the loss of a building, and see what copying, cutting and caching cost at that size.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Up to now our systems stood in one place. This lesson adds the parts that come next: a second place, watching, and the ugly sides of a divided database."),
      heading("The path of growth on one page"),
      steps(
        "One server for everything.",
        "Database on its own machine, so that both can grow separately.",
        "A load balancer with a public address. The servers behind it have private addresses only, which the internet cannot reach.",
        "Copies of the database for reading.",
        "A cache, and a delivery network for files.",
        "No state in the web servers. Now machines can be added and removed automatically, by load.",
        "A second data centre.",
        "Queues between the parts.",
        "Logs, measurements and automation.",
        "A divided database.",
      ),
      text("You rarely need all ten. The order is a good answer when somebody asks, \"And if it grows?\""),
      heading("When a database machine fails"),
      list(
        "A reading copy fails: its readers move to other copies. If it was the only one, the primary answers for a while. Then a new copy is started.",
        "The primary fails: a copy becomes primary. This is harder than it sounds, because the copy may miss the last changes. They must be recovered from logs, or they are lost.",
      ),
      text("There are arrangements with several primaries or a ring of them. They avoid this gap and bring new trouble: two places accept changes to the same row."),
      heading("Which people go where?"),
      text("With geoDNS, the name of your site gives different addresses, by the place of the person who asks. Someone in Lyon gets Frankfurt, someone in Boston gets Virginia. If Virginia fails, everybody gets Frankfurt."),
      text("Three things must be solved first:"),
      list(
        "Sending people away from a dead place. DNS answers are kept for a while, so choose a short lifetime, or use an address that is valid in several places at once.",
        "Data. After a switch, people arrive where their data may not be. So it must be copied all the time, usually with a small delay. Decide in advance how much loss is acceptable.",
        "Same software everywhere. Automatic delivery and tests in each place, or they drift apart.",
      ),
      note("Two places that are each 80 percent full are not a safety net. If one fails, the other gets 160 percent. Each must be able to carry everything, or you must know what you switch off."),
      heading("Caches with care"),
      list(
        "Good for what is read often and changes seldom. A cache forgets everything at a restart, so it never holds the only copy.",
        "Too short a lifetime, and the database works again. Too long, and people see old things.",
        "The write to the database and the change in the cache are two steps, not one. Between them, or if the second fails, they disagree. Over several regions this is worse.",
        "One cache machine is a single point of failure: the one part whose loss stops everything. Use several, and give them more memory than needed today.",
        "When it is full, something must go. LRU removes what was not used for the longest time, LFU what is used least often, FIFO what came first. LRU is the usual choice.",
      ),
      heading("Delivery networks with care"),
      list(
        "You pay per gigabyte. A file that nobody asks for twice only costs money there.",
        "Choose the lifetime per kind of file. The original server can send it along in a header.",
        "Plan for its failure: the page should be able to load files from your own server.",
        "To replace a file early, tell the provider to drop it, or change its address, such as `logo.png?v=2` or a new name.",
      ),
      heading("Watch, count, automate"),
      text("With three servers you can look at each. With three hundred, you cannot."),
      list(
        "Logs: collect them in one place where you can search.",
        "Numbers of one machine: processor, memory, disk.",
        "Numbers of a whole layer: the database, the cache.",
        "Numbers of the business: people a day, sales, how many return. They often show a fault that the machines do not notice.",
        "Automation: every change is built and tested by a machine.",
      ),
      heading("Cutting the database, honestly"),
      text("A bigger database machine goes a long way. Rented ones with many terabytes of memory exist, and well-known sites with millions of visitors have run on one primary for years. If this is no longer enough, rows are divided by a key, for example `customer_id % 4`. Then three problems move in:"),
      list(
        "Cutting again. One piece is full, or grows faster than the others. The rule changes, and data must move while people use it.",
        "The famous customer. One star brings more traffic than a million normal people, and the whole piece suffers. Give such keys a piece of their own, or divide them further.",
        "Joins. Tables on different machines can hardly be joined. So the same fact is stored twice, where it is read. This is called denormalising. Now you must keep both up to date.",
      ),
      text("Some data can leave the relational database altogether, such as sessions, counters and logs. That may postpone the cut by years."),
    ],
    check: {
      question: "Two data centres each run at 70 percent. One fails. What happens?",
      options: ["Nothing, because there are two", "The other runs at 100 percent, which is ideal", "The other would need 140 percent and fails too, unless you shed load or add machines quickly", "DNS repairs the first one"],
      answer: 2,
      why: "Safety needs free capacity. Plan at most about half for each, or decide which functions are switched off.",
    },
  },
  {
    slug: "a-rate-limiter-in-detail",
    title: "A rate limiter in detail",
    summary: "Follow five algorithms second by second, write one as a script in Redis, and see why reading and writing separately fails.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You know the five algorithms by name. Now we feed them with real times, build one, and break it."),
      heading("Before you build"),
      list(
        "Protect against floods, on purpose or by a mistake.",
        "Save money, above all if each call to an outside service costs something.",
        "Treat everybody fairly.",
      ),
      text("Rules look like this: 2 posts per second for each person, 10 new accounts a day from one address, 5 rewards a week for each device. The app on the phone can hold back too, but do not rely on it. Anyone can write their own client."),
      text("Where should it live? In the service itself, you have full control over the method. In the gateway in front, every service gets it at once, and you probably already check logins there. If you have few people, take a finished gateway."),
      heading("Token bucket, step by step"),
      code("Bucket holds 4, refilled to 4 at each full minute", `
1:00:00   4 coins   1 request    passes    3 left
1:00:05   3 coins   3 requests   pass      0 left
1:00:20   0 coins   1 request    refused
1:01:00   filled up again: 4`),
      text("Two numbers to choose: size of the bucket (how big a burst may be) and speed of refilling (the average). How many buckets? One for each person and each rule. Someone with limits for posting, adding friends and liking has three. A limit by address needs one for each address. A limit for the whole system needs one that all share."),
      heading("Leaking bucket"),
      text("A queue with a fixed length. Requests leave at a steady speed. If the queue is full, new ones are refused. Good when the system behind needs an even flow. After a burst, the queue is full of old requests, and new ones are turned away although they may matter more."),
      heading("Fixed window"),
      code("At most 5 per minute, counted from full minute to full minute", `
2:00:30 to 2:00:59   5 requests   pass, first window
2:01:00 to 2:01:30   5 requests   pass, second window
in this one minute: 10`),
      text("Easy, and small. The double amount at the border is the price. If a quota \"per calendar day\" is what you sell, the method is exactly right."),
      heading("Sliding log"),
      code("At most 2 per 60 seconds", `
1:00:01   log: 01               passes
1:00:30   log: 01, 30           passes
1:00:50   two in the last 60 s  refused
1:01:40   older than 1:00:40 removed, log empty   passes`),
      text("Here, refused requests are not written down. Some versions write them down as well. Then somebody who keeps trying stays locked out, and refused requests use memory, too. Decide this on purpose. The method is exact and needs one entry per request."),
      code("SlidingLog.java", `
final class SlidingLog {
    private final int limit;
    private final long windowMs;
    private final Deque<Long> times = new ArrayDeque<>();
    SlidingLog(int limit, long windowMs) { this.limit = limit; this.windowMs = windowMs; }

    synchronized boolean allow(long now) {
        while (!times.isEmpty() && times.peekFirst() <= now - windowMs) times.pollFirst();
        if (times.size() >= limit) return false;
        times.addLast(now);
        return true;
    }
}`),
      heading("Sliding counter"),
      text("Keep only two numbers: this minute and the one before. Weigh the older one by the part that still lies in the last 60 seconds."),
      code("At most 7 per minute, we are 30 % into the new minute", `
previous minute 5, this minute 3
3 + 5 x 70 % = 6.5     below 7, so the request passes`),
      text("It assumes that the older requests were spread evenly. That is not quite true and nearly always good enough. A large network company tested it with 400 million requests and found 0.003 percent decided wrongly."),
      heading("The rules and the parts"),
      text("Rules are data, not code. They live in a file under version control:"),
      code("rules.yaml, a made-up format", `
- name: login
  key: account
  limit: 5
  per: minute
- name: marketing-message
  key: phone
  limit: 5
  per: day`),
      text("Workers load the file into a cache. The limiter reads rules from there and counters from Redis. A database on disk would be too slow for a question asked at each request."),
      heading("Why two steps are one too many"),
      text("A first version reads the counter, checks it, and writes back the new value. Two requests read 3 at the same moment. Both write 4. It should be 5."),
      text("We tried it with 100 programs at once, each adding one:"),
      code("Our result with Redis 7", `
read, then write       counter is 3
INCR                   counter is 100`),
      text("97 of 100 were lost. `INCR` reads and adds in one step. A lock would work too, but everybody waits for it. For more than one command, use a small script in the Lua language, which Redis runs without letting anything in between."),
      code("window.lua: a fixed window", `
local n = redis.call('INCR', KEYS[1])
if n == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[2]) end
if n > tonumber(ARGV[1]) then
  return {0, redis.call('PTTL', KEYS[1])}
end
return {1, tonumber(ARGV[1]) - n}`),
      code("Three allowed in 60 seconds", `
redis-cli --eval window.lua login:asha , 3 60000
1 2        passes, 2 left
1 1
1 0
0 59987    refused, wait 59,987 ms`),
      text("The key deletes itself when its time is over. The spaces around the comma are needed: they separate keys from other values. For the sliding log, Redis offers sorted sets, with the time as the sorting value."),
      heading("Several limiters"),
      text("If a person's requests reach limiter 1 and then limiter 2, each knows only half. Sending each person always to the same limiter works but makes growing hard. A shared store is better. For people far away, keep a store in each region and compare counters a little later."),
      heading("What the client learns"),
      code("A refusal", `
HTTP/1.1 429 Too Many Requests
Retry-After: 60
X-RateLimit-Limit: 3
X-RateLimit-Remaining: 0`),
      text("`Retry-After` is a standard header. The names with `X-` are a habit and differ from company to company. At the end of 2026, a common standard with a header called `RateLimit` was still a draft. Some refused requests can wait in a queue instead of being dropped, for example orders."),
      heading("Watch it, and talk about more"),
      list(
        "Are many honest requests refused? The rule is too strict.",
        "Does a sale break through? Try a method that allows bursts, and larger buckets.",
        "A hard limit never lets more pass. A soft one allows a little more for a short time.",
        "Limits also exist lower down, for example by IP address in the firewall.",
        "As a client: keep answers, know the limit, treat 429 as normal, and wait longer after each refusal.",
      ),
    ],
    check: {
      question: "Two requests read the counter 3 at the same time, and both write 4. What is the best repair?",
      options: ["A faster network", "Reading twice", "One step that reads and adds, such as INCR or a script inside the store", "A larger limit"],
      answer: 2,
      why: "Nothing can come between the parts of a single step. A lock would also be right, but it makes all requests wait.",
    },
  },
  {
    slug: "the-hash-ring-step-by-step",
    title: "The hash ring, step by step",
    summary: "Compare two ways to spread keys over servers, measure how many must move, and see what virtual nodes really bring.",
    level: "advanced",
    minutes: 11,
    body: [
      text("You know the idea of the ring. Here we work through a small example, then measure with 100,000 keys."),
      heading("First the simple way"),
      text("Four cache servers. A key goes to `hash % 4`."),
      code("Eight keys on four servers", `
hash        10  21  32  43  54  65  76  87
hash % 4     2   1   0   3   2   1   0   3`),
      text("Even and simple. Now server 1 breaks. Three are left: 0, 2 and 3. The rule becomes `hash % 3`, and the results 0, 1, 2 stand for the servers 0, 2, 3."),
      code("After the loss of server 1", `
hash        10  21  32  43  54  65  76  87
hash % 3     1   0   2   1   0   2   1   0
server       2   0   3   2   0   3   2   0
before       2   1   0   3   2   1   0   3
moved        -  yes yes yes yes yes yes yes`),
      text("Only two keys lay on the broken server, but seven have a new home. For a cache, this means that nearly everything is suddenly missing, and all questions hit the database together."),
      heading("The ring"),
      text("Take a hash function with a large range, and bend the range into a circle, so that after the largest number comes 0 again."),
      steps(
        "Put each server on the circle, at the hash of its name.",
        "Put each key on the circle, at its own hash. No `%` any more.",
        "From the key, go clockwise. The first server you meet has it.",
      ),
      code("A ring from 0 to 99", `
servers    A at 10    B at 35    C at 60    D at 85
key at 20  -> B       key at 61 -> D       key at 90 -> A (over the top)`),
      heading("Which keys move?"),
      list(
        "E joins at 50. Go backwards from E to the server before it, which is B at 35. All keys between 35 and 50 leave C and go to E. Nothing else moves.",
        "B leaves. Go backwards from B to A. All keys between 10 and 35 go to the next one, which is C.",
      ),
      text("On average, one part in as many as there are servers. This rule, \"backwards to the neighbour\", tells you exactly which data to copy when a machine joins."),
      heading("Two weak points"),
      list(
        "The gaps are uneven. If B leaves, C has a gap twice as long as before.",
        "Keys may crowd in one part, while some servers stay empty.",
      ),
      text("The remedy is to put each server on the ring many times: `A#0`, `A#1`, `A#2` and so on. These are virtual nodes. Someone with luck in one place has bad luck in another, and it evens out. A machine with double the memory gets double the places."),
      heading("What we measured"),
      text("100,000 keys on 10 servers, so 10,000 each would be ideal. The hash was the beginning of SHA-256."),
      code("Fewest and most keys on one server", `
places per server    fewest    most      spread (standard deviation)
1                    21        23,511    82 %
3                    4,665     15,216    37 %
10                   7,143     13,660    21 %
100                  8,806     11,158    6 %
200                  8,875     11,076    6 %
1000                 9,626     10,263    2 %`),
      text("With one place each, one server got 21 keys and another over 23,000. A hundred places are a good beginning. More places make it more even, and the list of places gets longer and must be kept by everybody who looks up keys. The exact numbers depend on luck and on the names of the servers."),
      code("One of four servers fails, 100,000 keys", `
hash % servers     75,117 keys on another server
ring               25,652 keys on another server`),
      text("A quarter is the least possible: these keys lost their home."),
      heading("What it does not solve"),
      text("The ring spreads keys, not requests. If one key is asked for a million times, its server suffers, wherever it stands. For this, keep copies of the hot key on several servers, or a small cache in each application server."),
      heading("Where you meet it"),
      text("In stores that spread data over many equal machines, in delivery networks, in load balancers, in chat systems that must find the right server, and in caches. Redis Cluster uses a relative of the idea: a fixed number of 16,384 slots, which are handed out to the servers."),
    ],
    check: {
      question: "A server joins the ring at 50. Its neighbours stand at 35 and 60. Which keys move to it?",
      options: ["Those between 35 and 50", "Those between 50 and 60", "All of them", "A random fifth"],
      answer: 0,
      why: "Keys go clockwise to the next server. Those between 35 and 50 used to reach the one at 60 and now meet the new one first.",
    },
  },
  {
    slug: "a-key-value-store-in-detail",
    title: "A key-value store in detail",
    summary: "Choose copies and confirmations, trace version vectors, spread news by gossip, and find one difference among a thousand buckets.",
    level: "advanced",
    minutes: 14,
    body: [
      text("We want `put(key, value)` and `get(key)`, for small values up to about 10 KB, on many machines, always reachable, growing by itself. The value is an opaque lump: the store does not look inside."),
      heading("One machine first"),
      text("A hash map in memory. To fit more, compress the values and keep only the often used ones in memory, the rest on disk. That goes surprisingly far. Then one machine is full, or its loss is no longer acceptable."),
      heading("A choice you cannot avoid"),
      text("Three machines hold copies. The cable to the third one breaks. A write arrives at the first. Two honest answers are possible:"),
      list(
        "Refuse the write until the cable is repaired. All copies agree, and people see an error. A bank account may want this. It is called CP: consistent.",
        "Accept it, and tell the third machine later. Everybody is served, and some read old values. A shopping basket may want this. It is called AP: available.",
      ),
      text("\"Both, always\" would need a network that never breaks, and there is none. This is what the CAP theorem says. While the network is fine, you can have both."),
      heading("Where the copies go"),
      text("Walk clockwise on the ring from the key, and take the first three servers. With virtual nodes, two of these places can belong to the same machine, so skip those you already have. Also skip machines in the same building if you can. One power cut must not take all three."),
      heading("How many must answer?"),
      text("A coordinator, any of the machines, takes the request of the client and asks the copies. n is the number of copies, w the confirmations needed for a write, r the answers needed for a read."),
      code("Three copies", `
w = 3, r = 1    quick reading, slow writing, and no writing if one is down
w = 1, r = 3    quick writing, slow reading
w = 2, r = 2    balanced, the usual choice
w = 1, r = 1    quickest, and old values are possible`),
      text("`w = 1` does not mean that only one copy is stored. All three get the write. The coordinator only waits for the first answer. You wait as long as the slowest machine that you count."),
      text("If `w + r > n`, each read meets at least one machine with the newest write. This is often called strong consistency. In detail, there are exceptions, for example two writes at the same time."),
      code("Names for promises", `
strong     each read sees the newest write
weak       a read may see something older
eventual   weak, but if nobody writes for a while, all copies become equal`),
      heading("Two writes at once"),
      text("Each version carries a small list of counters, one for each server that handled a write. This is the vector clock, or version vector."),
      code("The life of one value", `
1. written through X                 {X:1}
2. read, changed, through X          {X:2}          replaces 1
3. one client reads 2, writes at Y   {X:2, Y:1}
4. another reads 2, writes at Z      {X:2, Z:1}
5. a client reads: 3 and 4 both exist, merges, writes at X
                                     {X:3, Y:1, Z:1}`),
      text("The rule: version P is older than Q if no counter in P is larger than the one in Q. A missing counter counts as 0. If P has a larger counter somewhere and Q somewhere else, they are siblings: neither knew of the other. Somebody has to merge them."),
      text("Two costs. The client needs code for merging. And the list grows with each new server, so that stores cut off the oldest entries, at the risk of not recognising a relationship."),
      heading("Who is down?"),
      text("One machine that says \"D is dead\" may itself have a broken cable. If all ask all, with 1,000 machines there are nearly a million conversations. Gossip is cheaper:"),
      steps(
        "Each machine keeps a table: name, counter, time of the last change.",
        "Each raises its own counter regularly.",
        "Each sends its table to a few random others, which take over the larger numbers.",
        "If a counter has not grown for a while, others agree, and the machine counts as down.",
      ),
      heading("Down for a minute"),
      text("Strictly, `w` of exactly these three machines must confirm. If two are away, nothing works. The relaxed way takes the next healthy machines on the ring instead. They keep the write with a note, \"belongs to C\", and hand it over when C is back. Reading right after such a write can miss it."),
      heading("Down for good"),
      text("A new machine must get the data, and copies drift apart in small ways as well. Comparing a billion keys one by one is too slow. So build a tree of hashes on both sides:"),
      steps(
        "Divide the keys into buckets, for example a million buckets of about 1,000 keys.",
        "Hash each bucket.",
        "Hash each pair of hashes, and so on, up to one root.",
        "Compare the roots. Equal: finished. Different: compare the two children, and follow only the different side.",
      ),
      text("We tried it with 1,024 buckets, one of them changed. The program found it after 21 comparisons. The work depends on the number of differences, not on the amount of data."),
      text("If a whole building goes dark, copies in another building answer."),
      heading("Inside one machine"),
      text("Writing:"),
      steps(
        "Add the change to the end of a log on disk. Now a crash loses nothing.",
        "Put it into a sorted table in memory.",
        "When the table is large enough, write it to disk as a sorted file, called an SSTable.",
      ),
      text("Reading:"),
      steps(
        "Look in memory.",
        "If it is not there, ask the Bloom filter of each file. It says \"certainly not\" or \"perhaps\".",
        "Read only the \"perhaps\" files, newest first.",
      ),
      heading("All on one page"),
      code("Problem and tool", `
too much data for one machine     ring with virtual nodes
machines of different size        more or fewer virtual nodes
reading must always work          copies, in several buildings
writing must always work          accept, then merge by version vectors
choose between speed and truth    n, w, r
machine away for a moment         neighbours keep the write
machine away for good             trees of hashes
who is alive?                     gossip`),
      text("Every machine does every job. There is no chief whose loss would stop the store."),
    ],
    check: {
      question: "Version P is {X:2, Y:1} and Q is {X:2, Y:3}. What is their relationship?",
      options: ["They are siblings", "P is older, and Q replaces it", "Q is older", "One cannot know"],
      answer: 1,
      why: "No counter of P is larger than the one in Q. So Q knew P.",
    },
  },
  {
    slug: "unique-ids-in-detail",
    title: "Unique ids in detail",
    summary: "Take a 64-bit id apart, build a generator that survives a clock jump, and choose between four ways with their prices.",
    level: "advanced",
    minutes: 10,
    body: [
      text("Every row needs a name that no other row has. On one database, a counter does this. On twenty machines, somebody has to agree, or the ids must be built so that nobody needs to."),
      heading("Ask first"),
      list(
        "Must ids be numbers? How long may they be? 64 bits fit into a `long`.",
        "Must a later id be larger? Exactly, or only roughly, \"evening larger than morning\"?",
        "How many per second?",
        "May outsiders guess the next one, or count your orders?",
      ),
      text("Our task: numbers of 64 bits, sorted by time, at least 10,000 a second."),
      heading("Four ways"),
      code("Compared with our task", `
                            64 bits   number   by time   no central part
databases that step by k    yes       yes      no        no
UUID version 4              no, 128   no       no        yes
ticket server               yes       yes      yes       no
time + machine + counter    yes       yes      roughly   yes`),
      list(
        "Step by k: with two databases, one gives 1, 3, 5 and the other 2, 4, 6. If one is busier, the ids no longer follow time. With a third database, the step changes everywhere.",
        "UUID version 4: 122 random bits. Each machine makes its own, and a repeat is practically impossible. Long, and as a key in a database it lands at random places in the index.",
        "UUID version 7: also 128 bits, but it begins with the time in milliseconds. If the length does not matter, this is today's simplest answer.",
        "Ticket server: one small database whose only job is counting. Easy, and good for medium sizes. If it is away, nobody can save anything. With two of them, you are back at agreeing.",
      ),
      heading("Sixty-four bits, divided"),
      code("From left to right", `
 1 bit    always 0, so that the number is never negative
41 bits   milliseconds since a start that you choose
 5 bits   data centre, 32 possible
 5 bits   machine, 32 per data centre
12 bits   counter within the millisecond, 4,096 values`),
      text("Why is it sorted by time? Because the time stands on the left. When two numbers are compared, the left bits decide first."),
      text("Limits: 4,096 ids in one millisecond on one machine, so about 4 million a second. 2^41 milliseconds are about 69.7 years. They count from your own start, so choose a recent day, not 1970. Otherwise more than fifty years are already used up. Write the day down where nobody deletes it."),
      code("SnowId.java", `
final class SnowId {
    static final long START = 1_735_689_600_000L;      // 2025-01-01T00:00:00Z, never change
    private final long machine;                        // 0 to 1023
    private long last = -1, counter = 0;

    SnowId(long machine) {
        if (machine < 0 || machine > 1023) throw new IllegalArgumentException("machine");
        this.machine = machine;
    }

    synchronized long next() {
        long now = System.currentTimeMillis();
        if (now < last) throw new IllegalStateException("clock went back " + (last - now) + " ms");
        if (now == last) {
            counter = (counter + 1) & 4095;
            if (counter == 0) {                        // 4,096 used, wait for the next ms
                while (now <= last) now = System.currentTimeMillis();
            }
        } else {
            counter = 0;
        }
        last = now;
        return (now - START) << 22 | machine << 12 | counter;
    }

    static Instant timeOf(long id) { return Instant.ofEpochMilli((id >> 22) + START); }
}`),
      text("`<< 22` moves the time to the left, past the 10 bits of the machine and the 12 of the counter. `timeOf` moves it back. So the id also contains the time of creation, for you and for everybody else who sees it."),
      heading("What can go wrong"),
      list(
        "Two machines with the same number make the same ids. Give out numbers from one place at the start, and treat a change like an operation: with care and a second pair of eyes.",
        "The clock jumps back. NTP, the service that sets clocks, usually corrects slowly, but not always. Refuse or wait. Never go on.",
        "Two machines have slightly different clocks. Then ids are sorted by time only roughly. For \"which message came first\" in one conversation, use a counter for that conversation.",
        "JavaScript stores numbers exactly only up to 2^53. Send 64-bit ids as text in JSON, or the last digits change.",
        "The generator itself must not be a single weak point. Let each service make its own ids with a library.",
      ),
      heading("Turning the knobs"),
      text("Few ids over a long time: take bits from the counter and give them to the time. Many machines: more machine bits. The sum stays 63."),
    ],
    check: {
      question: "Why does the time stand on the left of the 64 bits?",
      options: ["To save space", "So that comparing the numbers compares the times first", "So that nobody can read it", "Because the machine needs few bits"],
      answer: 1,
      why: "The bits on the left weigh most. A later millisecond always gives a larger number, whatever machine and counter say.",
    },
  },
  {
    slug: "a-link-shortener-in-detail",
    title: "A link shortener in detail",
    summary: "Decide the length of the code by arithmetic, compare hashing with counting, and follow a link through creation and use.",
    level: "advanced",
    minutes: 11,
    body: [
      text("You have seen a small version of this example. Now for 100 million new links a day, and with both ways of making the code worked through."),
      heading("The interface"),
      code("Two requests", `
POST /api/v1/links          {"url": "https://example.org/a/very/long/path"}
201 Created                 {"short": "https://sho.rt/2TX"}

GET /2TX
302 Found
Location: https://example.org/a/very/long/path`),
      heading("301 or 302?"),
      list(
        "301 means \"moved for good\". Browsers may remember it and go directly next time. Your servers have less to do, and you no longer see the visits.",
        "302 means \"for now\". Each visit passes through you. You can count it, and change or block the target later.",
      ),
      text("If statistics are part of the product, or if you must be able to stop harmful links, take 302."),
      heading("How long must the code be?"),
      text("Letters and digits, small and capital: 62 signs."),
      code("How many codes exist", `
5 signs       916,132,832
6 signs       56,800,235,584
7 signs       3,521,614,606,208`),
      text("In ten years, 365 billion links are created. Six signs are too few, seven are enough almost ten times over."),
      heading("Way 1: hash, then cut"),
      text("Hash the long address with a known function and keep seven characters. Hash functions print hexadecimal digits, so seven of them give only 16^7 = 268 million values, not 3.5 trillion. We made 3 million such codes, and 16,554 of them already existed. Better turn the hash into base 62 before you cut."),
      text("Clashes still occur. Then:"),
      steps(
        "Compute the code.",
        "Is it in the database, with a different address? Add a fixed text to the address and begin again.",
        "Otherwise save it.",
      ),
      text("Each creation asks the database at least once. A Bloom filter in memory answers most of these questions with \"certainly new\". Let a unique rule on the column have the last word, because two requests can check at the same time."),
      heading("Way 2: count, then convert"),
      text("Take a unique number and write it with 62 signs. It is the same as writing 125 seconds as 2:05, only with 62 in place of 60."),
      code("11157 with 62 signs", `
11157 / 62 = 179   rest 59   -> X
  179 / 62 =   2   rest 55   -> T
    2 / 62 =   0   rest  2   -> 2
read from bottom to top: 2TX`),
      text("The digits 0 to 9 stand for themselves, 10 to 35 are a to z, 36 to 61 are A to Z."),
      code("The two ways compared", `
                     hash and cut            count and convert
length               always the same         grows slowly with the number
needs                a check for clashes    a generator of unique numbers
clashes              possible               impossible
the next code        cannot be guessed      easy to guess, if you count by 1
same address twice   gives the same code    gives a new one, unless you look first`),
      note("If nobody may guess, do not count by 1 in public. Use random codes, or numbers from a generator that leaves gaps. A code that is hard to guess is still no lock. Whatever is private needs a login."),
      heading("Creating a link"),
      steps(
        "Check the address: allowed scheme, not too long, not on a list of harmful sites.",
        "Is it known? Then return the old code, if you want one code for each address.",
        "Otherwise get a new number, for example 2009215674938.",
        "Convert it: `zn9edcu`.",
        "Save number, code and address. Both columns that you search by need an index.",
      ),
      text("Should the same address get the same code? If each customer wants separate statistics, no."),
      heading("Using a link"),
      steps(
        "The load balancer picks any web server. They hold no state.",
        "The server looks in the cache: code to address.",
        "If it is not there, it asks the database and fills the cache.",
        "Not there either: answer 404. Keep this \"not there\" in the cache for a short time as well, or somebody with random codes will keep your database busy.",
        "Send the redirect.",
      ),
      heading("If there is time left"),
      list(
        "A limit on creating links for each person or address, against floods.",
        "Copies of the database for reading, and pieces by code when it grows.",
        "Statistics through a queue: when, from where, on which device.",
        "How links are deleted, and what happens to their codes. Never give a used code to somebody else.",
      ),
    ],
    check: {
      question: "Seven hexadecimal digits of a hash are used as codes. Why are there clashes so early?",
      options: ["Hash functions are random", "There are only about 268 million such codes, and repeats appear long before all are used", "The addresses are too long", "Base 62 is wrong"],
      answer: 1,
      why: "16^7 is small. With a few million entries, thousands already share a code. This is the birthday problem.",
    },
  },
  {
    slug: "a-web-crawler-in-detail",
    title: "A web crawler in detail",
    summary: "Walk one address through eleven stations, build the two rows of queues, and read a robots file as a crawler must.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A crawler looks like three lines of code: load a page, collect its links, repeat. The web makes it hard. It is huge, partly broken, partly hostile, and it belongs to other people."),
      heading("What it is for"),
      list(
        "Search: collect pages for an index.",
        "Archives: national libraries keep the web of their country.",
        "Mining: read thousands of yearly reports and compare the numbers.",
        "Watching: find copies of protected pictures or brands.",
      ),
      text("Each purpose changes the design. An archive keeps old versions, a search index wants the newest."),
      heading("Four qualities"),
      text("Scalable (many machines side by side), robust (bad pages do not stop it), polite (it harms nobody), extensible (new kinds of files can be added)."),
      heading("Numbers"),
      code("One billion pages a month", `
pages per second     1 billion / 2.6 million s    = about 400, peak 800
storage              1 billion x 500 KB           = 500 TB a month
kept for 5 years     500 TB x 60                  = 30 PB`),
      heading("The eleven stations"),
      steps(
        "Start addresses go into the frontier, the store of addresses to visit.",
        "The downloader takes some.",
        "It asks DNS for the machine's address and loads the page.",
        "The parser checks the page. It is a separate part, because it is slow and would hold up the download.",
        "The page goes to \"content seen?\".",
        "A fingerprint is compared with all known ones. Known content is dropped. A large share of pages exists more than once, one study says 29 percent.",
        "The link extractor takes out links and completes them: `/about` on `https://example.org` becomes `https://example.org/about`.",
        "The filter drops unwanted kinds of files, broken links and blocked sites.",
        "The rest goes to \"address seen?\".",
        "A Bloom filter or a table answers. Known addresses are dropped.",
        "New ones go into the frontier.",
      ),
      text("How do you choose start addresses? For one university, its main page. For the whole web, divide it: by country, or by topic such as sport, shopping, health."),
      heading("Broad, not deep"),
      text("Links form a graph. Going deep first follows one path without end. So crawlers go broad, with a queue: first in, first out. A plain queue has two faults:"),
      list(
        "Most links on a page lead to the same site. Many workers would hit that site at once.",
        "All addresses count the same, the front page of a newspaper and a forgotten comment.",
      ),
      text("Two rows of queues repair this."),
      heading("The front row: importance"),
      text("A part called the prioritiser gives each address a rank, by links that point to it, visits, and how often it changes. Each rank has a queue. A chooser takes from the important queues more often, but sometimes from the others, so that nothing waits for ever."),
      heading("The back row: politeness"),
      code("Which site is in which queue", `
example.org     queue 1
example.com     queue 2
example.net     queue 3`),
      list(
        "A router puts each address into the queue of its site, by this table.",
        "Each worker has one queue. It loads one page, pauses, and loads the next.",
      ),
      text("So one site is never asked by two workers at the same time."),
      heading("The rules of the house"),
      code("robots.txt", `
User-agent: *
Disallow: /search
Allow: /search/about`),
      text("The most specific rule wins: `/search/about` may be loaded, `/search?q=tea` may not. The standard, RFC 9309, says more:"),
      list(
        "Do not use a stored copy for longer than 24 hours.",
        "An answer from 400 to 499 for this file means: no rules, you may go on.",
        "An answer from 500 to 599 means: assume that everything is forbidden for now.",
      ),
      text("The file is a request, not a lock. Whoever has private pages needs a login."),
      heading("Fresh again"),
      text("Pages change. Loading everything again is too expensive. Look at how often a page changed in the past, and visit important ones more often."),
      heading("Where hundreds of millions of addresses live"),
      text("Memory alone is too small and forgets. Disk alone is too slow. So most lie on disk, with a buffer in memory for adding and one for taking, and the buffer is written to disk regularly."),
      heading("Quicker"),
      list(
        "Divide sites among many machines. Consistent hashing makes adding a machine cheap.",
        "Remember DNS answers. One lookup takes 10 to 200 ms, and simple programs stand still meanwhile.",
        "Place machines near the sites.",
        "Give up on slow servers after a short time.",
      ),
      heading("Sturdier"),
      list(
        "Save the state often. After a crash, load it and go on.",
        "Catch errors for each page, and check data before you store it.",
      ),
      heading("New abilities"),
      text("After \"content seen?\", hang in further parts: one loads pictures, one looks for copied brands. The rest does not change."),
      heading("Rubbish and traps"),
      list(
        "Repeated content: fingerprints.",
        "Traps: `/a/b/a/b/a/b/…` without end. Limit the length of an address. Sites with unusually many pages deserve a look by a person, who can block them.",
        "Noise: advertising, code, spam. Leave it out.",
      ),
      text("Some pages are empty until a script has run. They must be opened in a real browser first, called rendering. It costs many times more, so do it only where needed."),
    ],
    check: {
      question: "robots.txt answers with status 503. What does the crawler do?",
      options: ["It ignores the file", "It treats the site as fully forbidden for now and tries again later", "It loads only the front page", "It deletes all stored pages"],
      answer: 1,
      why: "The server has trouble, and the rules are unknown. A 404 would be different: there are no rules.",
    },
  },
  {
    slug: "a-notification-service-in-detail",
    title: "A notification service in detail",
    summary: "Follow a push message to the phone, store devices and wishes, and learn what each queue, template and number is for.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The task: 10 million push messages, 5 million emails and 1 million texts a day, soon but not to the second. People can switch each kind off."),
      heading("Who really delivers"),
      text("You never talk to a phone directly."),
      code("Four ways out", `
iPhone       your server -> APNs (Apple)            -> phone
Android      your server -> FCM (Google)            -> phone
text         your server -> a provider for texts    -> phone
email        your server -> a provider for emails   -> mailbox`),
      text("You could run your own mail server, but providers have experience in not being taken for spam. Keep the providers behind an interface of your own. In some countries, one of them does not work, and prices change."),
      heading("What a push message contains"),
      code("For an iPhone", `
{
  "aps": {
    "alert": { "title": "Your parcel", "body": "It arrives today between 2 and 4." },
    "badge": 1
  }
}`),
      text("It goes to the address of one device, the device token. The app gets this token from the system and sends it to you. Some facts from Apple's documentation:"),
      list(
        "The content may have 4,096 bytes at most. So send a short text and an id, and let the app load the rest.",
        "Delivery is best effort. If the phone is off, only one message for each app is kept, usually the newest.",
        "With an expiry time you say how long a message still makes sense.",
        "With a collapse id, a new message replaces the one before, such as the score of a match.",
      ),
      heading("Where addresses come from"),
      text("When somebody installs the app or registers, your interface saves the data."),
      code("Tables", `
person    (id, email, phone, country_code, created_at)
device    (id, person_id, token, last_seen_at)
wish      (person_id, kind, allowed)              kind: push, sms, email
message   (id, person_id, kind, state, created_at)`),
      text("One person has several devices, so tokens have a table of their own. Tokens also die, for example when the app is removed. Then the provider answers \"unregistered\", with status 410 at Apple. Delete the token, or you will send to nobody for years."),
      heading("First version, and its three faults"),
      text("One server takes requests, builds messages and waits for providers. If it fails, everything stops. It can only grow as a whole. And waiting for providers blocks it at the busiest hour."),
      heading("Second version"),
      steps(
        "Other services call your interface: orders, billing, a timer. Only they may, never the open internet.",
        "Your servers check the request, load person, devices, wishes and the template from a cache or the database.",
        "They put a job into the queue of its kind: one for iPhone, one for Android, one for texts, one for email.",
        "Workers take jobs, fill in the template and call the provider.",
        "If that fails, the job goes back, a limited number of times, then an alarm.",
        "The state is written down at each step.",
      ),
      text("Four queues, because a provider that is down should stop only its own kind."),
      heading("Never lose, seldom repeat"),
      text("Save the message before you accept it. It may come late, it may come in a different order, but it may not vanish."),
      text("\"Exactly once\" is not possible over a network. A worker sends, and crashes before it notes this. Nobody knows, so the message goes out again. Reduce it: give each event an id, and skip ids that you have seen."),
      heading("Templates"),
      code("A template", `
key:   back-in-stock
title: {product} is back
body:  Available until {date}. Tap to order.`),
      text("Same look, fewer mistakes, and translations in one place. Test templates with long names and missing values. \"Hello null\" has been sent to millions of people before."),
      heading("Do not get on people's nerves"),
      text("Look at the wishes before each message. And limit how many a person gets a day, whatever the wishes say. Whoever is annoyed switches everything off, and then you cannot send the important ones either."),
      heading("Who may send?"),
      text("Each calling service has a key and a secret, or a token, and only the kinds of message it needs. A stolen key to your notification service is a tool for fraud in your name."),
      heading("What to watch"),
      list(
        "Length of each queue and the age of its oldest job. If it grows, add workers.",
        "The share of failures for each provider.",
        "What happens to messages: waiting, sent, delivered, opened, tapped, or switched off. Statistics about opening are personal data in many countries, so ask for permission where the law wants it.",
      ),
    ],
    check: {
      question: "A provider for texts is down for an hour. What should happen to emails?",
      options: ["They wait, too, to keep the order", "They are sent as texts", "Nothing, since they have their own queue and workers", "They are deleted"],
      answer: 2,
      why: "Separate queues keep a failure in its own lane.",
    },
  },
  {
    slug: "a-news-feed-in-detail",
    title: "A news feed in detail",
    summary: "Publish a post and open a feed step by step, put five kinds of data into caches, and handle people whom you have muted.",
    level: "advanced",
    minutes: 11,
    body: [
      text("10 million people a day, up to 5,000 friends each, text, pictures and video, newest first."),
      heading("Two requests"),
      code("The interface", `
POST /v1/me/feed     {"text": "Hello"}        publish
GET  /v1/me/feed?limit=20&before=8812         read
Authorization: Bearer ...`),
      text("The login belongs in a header, not in the address, because addresses are written to logs. `before` holds the last id seen, so that a new post does not shift the pages."),
      heading("Publishing"),
      steps(
        "The load balancer passes the request to a web server. It checks the login and how often this person posts.",
        "The post service saves the post in database and cache.",
        "The spreading service (fan-out) brings it to the friends.",
        "The notification service tells those who want it.",
      ),
      heading("What the spreading service does"),
      steps(
        "It gets the ids of the friends. Relations such as \"friend of a friend\" fit well in a graph database.",
        "It gets their settings from a cache, and removes some: people who muted the author, and people whom the author has excluded.",
        "It puts a job into a queue: post id, and list of friends.",
        "Workers take jobs and add the post id to the list of each friend.",
      ),
      code("The lists in the cache", `
person 17   ->  [9120, 9114, 9101, ...]
person 23   ->  [9120, 9088, ...]`),
      text("Only ids, never whole posts. A post of 1 KB copied to 5,000 lists would be 5 MB. As an id of 8 bytes, it is 40 KB. Cut the lists at some hundred entries. Whoever scrolls further is served from the database, slower."),
      heading("Write early or read late?"),
      code("Compared", `
                     copy when writing        collect when reading
opening the feed     very quick               slow
a post by a star     millions of writes       one write
people who never     work for nothing         no work
come back`),
      text("Mixed: copy for normal people. For stars, copy nothing, and let the reader's service fetch their latest posts and mix them in. For people who have not opened the app for a month, do not copy either. Build their list when they return."),
      heading("Opening the feed"),
      steps(
        "Request, load balancer, web server.",
        "The feed service reads the list of ids.",
        "It fetches posts and authors for these ids from their caches, many at once.",
        "It checks again whether the reader may see each post. Settings may have changed since the copying.",
        "It returns the complete feed. Pictures are only addresses, and the phone loads them from the delivery network.",
      ),
      text("Filling ids with content is often called hydration."),
      heading("Five kinds of cache"),
      list(
        "Feed: lists of ids.",
        "Content: posts, with the hot ones in a separate, faster part.",
        "Relations: who follows whom.",
        "Actions: did I like this, did I answer?",
        "Counters: likes, answers, followers.",
      ),
      text("They are separate because they behave differently. A counter changes a thousand times a minute, a post hardly ever."),
      heading("Deleting"),
      text("A deleted post stands in thousands of lists. Do not search for it there. Mark the post as deleted, and leave it out in step 4 of opening. The ids disappear from the lists by themselves with time."),
      heading("Things to add at the end"),
      text("Copies and pieces of the database, servers without state, a second region, and what you would measure: requests a second at the peak, and how long it takes to open the feed."),
    ],
    check: {
      question: "Why does the feed cache hold ids and not whole posts?",
      options: ["Ids are secret", "It needs far less memory, and a changed or deleted post must be changed in one place only", "Posts cannot be cached", "To keep the order"],
      answer: 1,
      why: "The same post stands in thousands of lists. As an id, it costs a few bytes in each.",
    },
  },
  {
    slug: "a-chat-in-detail",
    title: "A chat in detail",
    summary: "Compare three ways to hear from a server, trace a message between two people, and keep phone and laptop in step.",
    level: "advanced",
    minutes: 13,
    body: [
      text("50 million people a day, one-to-one and groups up to 100, text only, several devices, history for ever. Up to 100,000 letters per message."),
      heading("How does a phone hear something new?"),
      text("With HTTP, only the client can begin. Sending is therefore easy. Receiving is the problem."),
      code("Three ways", `
polling        "News?" "No." "News?" "No." "News?" "Yes, one."
long polling   "News?" ... the server waits up to 30 s ... "Yes, one."  "News?" ...
WebSocket      one connection stays open, both sides speak when they like`),
      list(
        "Polling asks mostly for nothing.",
        "Long polling is better. But the message may arrive at another server than the one where the receiver waits. The server hardly notices when a client has gone. And quiet people still ask again and again.",
        "A WebSocket begins as an HTTP request, then both sides agree to switch. It uses the usual ports 80 and 443, so most firewalls let it pass. Use it for sending as well, then there is only one way to build.",
      ),
      text("Everything else, such as login, profile and groups, stays ordinary HTTP."),
      heading("Three groups of services"),
      list(
        "Without state: login, profile, groups, and the directory of chat servers. Behind a load balancer.",
        "With state: chat servers and presence servers. Each client stays connected to one.",
        "Foreign: push messages for people whose app is closed.",
      ),
      text("A million open connections with 10 KB each need 10 GB of memory. One machine could hold them, and one failure would throw a million people out. Name the single machine as a beginning, never as the end."),
      heading("Getting a chat server"),
      steps(
        "Asha logs in through the load balancer.",
        "The directory chooses a chat server, by region and load. ZooKeeper and similar tools keep such lists of living servers.",
        "Asha gets the name of the server and connects by WebSocket.",
      ),
      text("If the server dies, its clients ask the directory for another one. They should wait a random moment first, or a hundred thousand clients come at once."),
      heading("Which store?"),
      text("Profiles and friends: a relational database. Messages are different: a huge amount, mostly the newest are read, sometimes a jump or a search, and about as many writes as reads. A key-value or wide-column store fits: it grows by adding machines and answers quickly."),
      code("Two tables", `
message         key: message_id
                from, to, text, created_at
group_message   key: group_id, then message_id
                from, text, created_at`),
      text("`group_id` decides on which machine a row lies, so that one conversation stays together. `message_id` sorts within it."),
      heading("Numbers for messages"),
      text("Two messages can have the same time, so time does not sort them. The id must be unique and rise. A counter for the whole world is possible but unnecessary. A counter for each conversation is enough, because nobody compares messages from different conversations."),
      heading("From Asha to Ravi"),
      steps(
        "Asha's phone sends the message to chat server 1.",
        "The server gets an id for it.",
        "It puts it into the queue of Ravi, his inbox.",
        "The message is stored.",
        "Ravi is connected to chat server 2: it goes there and down his WebSocket. Ravi is away: a push message goes out.",
      ),
      text("Give each message an id on the phone, too. If the phone sends again after a lost answer, the server recognises it."),
      heading("Phone and laptop"),
      text("Each device remembers the largest message id it has: the phone 653, the laptop 842. When connecting, it asks for everything for this person that is larger. So each catches up by itself, and no device needs to know of the others."),
      heading("Groups"),
      text("With a small group, copy the message into the inbox of each member. Each client looks only into its own inbox, which is simple. With 100 members, 99 copies are cheap. With 100,000 members, they are not. Then store it once, and let clients fetch it. Some large messengers limit groups to a few hundred for this reason."),
      heading("Online or not"),
      list(
        "Login: the presence server notes \"online\" and the time.",
        "Logout: \"offline\".",
        "A lost connection: do nothing at first. In a tunnel, the network goes and comes. The app sends a heartbeat every 5 seconds. Only after 30 seconds without one is the person \"offline\".",
      ),
      text("Who is told? For each pair of friends, there is a channel, and the friend listens to it. With 300 friends, that is fine. In a group of 100,000, one change would cause 100,000 messages. So load the state only when somebody opens the group."),
      heading("More to talk about"),
      list(
        "Pictures: store them separately, make them smaller, send a preview.",
        "Encryption from end to end: only the devices can read. Searching on the server is then impossible.",
        "Keep messages on the device, to load less.",
        "Sending again when something gets lost, with growing pauses.",
      ),
    ],
    check: {
      question: "Why is the time of a message not enough to sort a conversation?",
      options: ["Time needs too much space", "Two messages can have the same time, and clocks of servers differ a little", "Time cannot be stored in such a database", "People live in different time zones"],
      answer: 1,
      why: "An id that rises within the conversation gives one clear order.",
    },
  },
  {
    slug: "search-suggestions-in-detail",
    title: "Search suggestions in detail",
    summary: "Grow from one SQL query to a tree with ready answers, build it anew each week, and divide it by real numbers.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Up to five suggestions for the beginning of a word, sorted by how often people search for them, in less than a tenth of a second. Small letters only, no spelling help. 10 million people a day."),
      heading("Numbers"),
      code("Each letter is a question", `
10 M people x 10 searches x 20 letters / 86,400 s   = about 23,000 a second, peak 46,000
new text: 10 M x 10 x 20 bytes x 20 % new           = 0.4 GB a day`),
      text("Little data, very many questions. That decides everything."),
      heading("Version 1: a table"),
      code("Searches and how often", `
tea          50
team         70
tennis       35
ten          20
two          90`),
      code("Suggestions for \"te\"", `
SELECT query FROM searches
WHERE query LIKE 'te%'
ORDER BY frequency DESC
LIMIT 5;`),
      text("It works, and for a small shop it is the right answer. An index can find the rows that begin with `te`. But all of them must be read and sorted, for each letter that somebody types."),
      heading("Version 2: a tree of beginnings"),
      text("A trie, spoken \"try\", has one level per letter. The root is the empty text. Each node stands for a beginning."),
      code("Part of the tree", `
(root)
  t
    te
      tea   50
        team   70
      ten   20
        tenn ... tennis   35
    tw
      two   90`),
      text("To answer:"),
      steps(
        "Go down to the node of the beginning, p steps for p letters.",
        "Visit everything below it, c nodes.",
        "Sort what you found, about c x log c steps.",
      ),
      text("For `t`, step 2 visits nearly the whole tree. Two changes make it quick:"),
      list(
        "Nobody types 200 letters. Cut at 50, and step 1 has a fixed limit.",
        "Store the five best at each node beforehand. Steps 2 and 3 disappear.",
      ),
      code("Answers stored at the nodes, two in place of five", `
t      two 90, team 70
te     team 70, tea 50
ten    tennis 35, ten 20`),
      text("It costs memory: each search is repeated at many nodes. Memory is cheaper than waiting people."),
      heading("Collecting the searches"),
      text("Updating the tree at each search would slow it down for all, and the best five hardly change in an hour."),
      steps(
        "Log: each search is added to a file, with the time. Never changed, no index.",
        "Adding up: once a week, or each hour if news matter.",
        "Result: search, week, count.",
        "Workers build a new tree from it.",
        "The tree is saved, and the caches load it.",
      ),
      code("From log to sums", `
log                              sums
tea   Mon 22:01:01               tea   week 41   12,000
team  Mon 22:01:05               tea   week 42   15,000
tea   Mon 22:01:30               team  week 41    8,500`),
      text("You need not log everything. One of 100 searches gives nearly the same order."),
      heading("Saving a tree"),
      list(
        "As one document: turn the whole tree into a file and store it.",
        "As a table of keys and values: the beginning is the key, and the ready list is the value.",
      ),
      code("The tree as a map", `
"t"    -> ["two", "team"]
"te"   -> ["team", "tea"]
"ten"  -> ["tennis", "ten"]`),
      text("With this form you hardly need a tree any more. Any key-value store can answer."),
      heading("Answering"),
      steps(
        "The browser asks in the background, without loading the page again.",
        "Load balancer, server, cache with the tree.",
        "If a cache machine has lost its part, the server loads it from the store.",
      ),
      text("Let the browser keep answers: `Cache-Control: private, max-age=3600`. \"private\" means that only this browser may keep them, no shared cache in between. \"3600\" are seconds, one hour."),
      heading("Changing"),
      list(
        "Normally: build a new tree and switch over. The old one stays until the new one is ready, so you can go back.",
        "One value directly: change the node, then every node above it up to the root, because they all may hold this search in their best five. Slow, but fine for a small tree.",
        "Taking something away: a filter in front of the cache works at once, for hateful or dangerous words. The next build leaves them out of the data.",
      ),
      heading("When one machine is not enough"),
      text("By the first letter: a to m here, n to z there. With 26 letters, you can have 26 machines, and then go on with the second letter, `aa` to `ag` and so on. But many more searches begin with \"s\" than with \"x\". So look at real counts and draw the borders where the load is equal. A small directory knows which machine has which beginnings. If \"s\" has as many as \"u\" to \"z\" together, each gets one machine."),
      heading("Questions at the end"),
      list(
        "Other languages: nodes hold Unicode signs, not only 26 letters.",
        "Other countries: a tree for each country, close to the people.",
        "Something happens now: the weekly tree does not know it. Count the last minutes as a stream, give recent searches more weight, and mix both lists.",
      ),
    ],
    check: {
      question: "Why is a node's ready list a good trade?",
      options: ["It saves memory", "It costs memory once and saves visiting and sorting a whole branch at each letter", "It makes building the tree quicker", "It corrects spelling"],
      answer: 1,
      why: "Many more people ask than build. So do the work once, when building.",
    },
  },
  {
    slug: "a-video-site-in-detail",
    title: "A video site in detail",
    summary: "Bring a video from the phone to a million screens: upload in pieces, convert by plan, deliver near, and pay less.",
    level: "advanced",
    minutes: 13,
    body: [
      text("5 million people a day, 30 minutes each, on phones, computers and televisions, all over the world. Videos up to 1 GB. We may use what cloud providers offer."),
      heading("Do not build everything"),
      text("File storage and delivery networks take years to build. Even very large companies rent them. In an interview, say \"object storage\" and \"delivery network\" and use your time for what is special here."),
      text("Three big parts: the player, the delivery network for the film itself, and your servers for everything else."),
      heading("Uploading: two things at the same time"),
      code("The film                                   The facts about it", `
1. phone -> storage for originals          phone -> server: name, size, format
2. converters fetch it                     server -> database and cache
3. finished versions -> second storage
   and a note "finished" -> queue
4. versions -> delivery network
5. a worker reads the note                 -> database: "ready to watch"`),
      text("The queue at step 3 separates converting from bookkeeping. If the database is slow, the converters go on."),
      heading("Watching"),
      text("Nobody waits for the whole film. The player loads a few seconds, plays them and loads the next. A streaming protocol sets the rules, for example HLS or MPEG-DASH. Different players understand different ones, so choose by your devices. The pieces come from the machine of the delivery network closest to the viewer."),
      heading("Why convert at all?"),
      list(
        "An hour of raw film in high quality can be hundreds of gigabytes.",
        "Devices understand different formats.",
        "A fast line gets a large picture, a slow one a small one. The player switches during the film if the train enters a tunnel.",
      ),
      text("Two words: the container is the box with picture, sound and facts, seen in endings such as `.mp4` or `.mov`. The codec is the method that makes the picture small, such as H.264, HEVC or VP9. The bitrate tells how many bits a second of film needs."),
      heading("A plan with dependencies"),
      text("One creator wants a watermark, another brings their own preview picture. So do not program one fixed order. Describe the steps and what each waits for:"),
      code("A plan as a graph", `
original -> picture -> check      -> versions 360p, 480p, 720p, 1080p, 4k ->\\
                    -> preview picture                                        -> join
                    -> watermark                                            ->/
         -> sound   -> convert sound                                        ->/
         -> facts`),
      text("Such a graph has arrows and no circles. It is called a DAG, a directed acyclic graph. Whatever is not connected by an arrow may run at the same time."),
      heading("Who does the work?"),
      list(
        "The preparer cuts the film into groups of pictures (GOP), pieces of a few seconds that can be played alone. It reads the plan from configuration, and keeps the pieces for a while in case a step must be repeated.",
        "The planner divides the graph into stages. Stage 1: separate picture, sound and facts. Stage 2: convert, preview, sound.",
        "The manager has three queues: jobs by urgency, workers by how free they are, and what is running. It takes the most urgent job, chooses the best worker, notes both, and removes the note at the end.",
        "Workers do one kind of job each: watermark, convert, preview, join.",
        "Temporary storage: facts in memory because they are small and often needed, film pieces in object storage. All is deleted at the end.",
      ),
      heading("Quicker"),
      list(
        "The phone cuts the film itself and sends several pieces at once. After a break, only missing pieces are sent.",
        "Upload to a place nearby. The delivery network can take uploads, too.",
        "Put a queue between any two steps. Then converting does not wait for the download of the whole film, but takes the next finished piece.",
      ),
      heading("Safer"),
      code("Uploading with a signed address", `
1. phone  -> server    may I upload?
2. server -> phone     an address, valid for 10 minutes, for exactly this file
3. phone  -> storage   the film`),
      text("The storage accepts only this one address. Against copying of films there are three means: DRM systems, which control playing on the device, encryption with a check of who gets the key, and a visible watermark. None is perfect. Whoever can watch can film the screen."),
      heading("Cheaper"),
      text("A few films get most views, and very many get nearly none. This is called a long tail."),
      steps(
        "Only popular films go to the delivery network. Your own servers send the rest.",
        "Rare films exist in few versions, and others are made when somebody asks.",
        "A film that is popular in one country stays there.",
        "The largest companies put their own machines at internet providers.",
      ),
      text("Look at real viewing numbers before you decide."),
      heading("When something fails"),
      code("Fault                           What to do", `
one piece fails to convert      try again a few times, then report
the file is broken              stop at once, tell the creator
old app cannot cut films        cut on the server
worker dies                     give the job to another
queue of the manager is lost    use its copy
web server dies                 another takes over, no state is lost
cache machine dies              ask another copy, start a new one
primary database dies           a copy takes over`),
      text("The first question is always: can it work if we try again? A broken file will still be broken the fifth time."),
      heading("Live"),
      text("A live broadcast is also uploaded, converted and delivered, but within seconds. The pieces are small already, so there is less to do side by side. And there is no time for long repetitions: a lost second is left out."),
      text("Also plan how films are taken down that break the law or somebody's rights. Some are found during the upload, others are reported by viewers."),
    ],
    check: {
      question: "Which work may run at the same time in the plan?",
      options: ["Joining and converting", "Making the preview picture and converting the sound", "Cutting and joining", "Nothing, the order is fixed"],
      answer: 1,
      why: "Neither waits for the other. Joining must wait for all the versions.",
    },
  },
  {
    slug: "a-file-drive-in-detail",
    title: "A file drive in detail",
    summary: "Begin with one folder on one server, repair each weak point, and follow an upload and a download arrow by arrow.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Add files, load them, keep them the same on all devices, see old versions, share, and be told of changes. Files up to 10 GB, all stored encrypted. 10 million people a day."),
      text("What matters most, in this order: nothing is ever lost, devices agree quickly, little data is sent, and it keeps working."),
      heading("Begin small"),
      text("One web server, one database for the facts, one folder."),
      code("On the disk", `
drive/
  asha/
    recipes/soup.txt
  ravi/
    photo.jpg`),
      text("Each person has a root folder, a namespace. Person and path together name one file."),
      code("Three requests", `
POST /files/upload?type=resumable
GET  /files/download?path=/recipes/soup.txt
GET  /files/revisions?path=/recipes/soup.txt&limit=20`),
      text("Small files are sent in one go. Large ones resumable: ask for an upload address, send the parts, ask after a break which part is missing, and go on from there."),
      heading("The disk is full"),
      text("\"10 MB free of 1 TB.\" You could divide people over several disks. But if one disk dies, its files are gone. So the files move to object storage, which keeps copies, also in a second region. The database gets its own machine with copies, and a load balancer spreads requests over several servers. Now nothing hangs on one machine."),
      heading("Two people save at the same time"),
      text("The first that arrives wins. The second gets a conflict, and sees both files: the version of the server, and their own as `plan (Ravi, conflict).txt`. They merge, or choose. Never overwrite silently."),
      heading("Send only what changed"),
      text("Block servers stand between client and storage."),
      steps(
        "Cut the file into blocks, at most 4 MB each.",
        "Compress each block, with a method that fits the kind of file. A photo is compressed already.",
        "Encrypt each block.",
        "Store it under its hash.",
      ),
      code("A changed file of ten blocks", `
old   a1 b2 c3 d4 e5 f6 g7 h8 i9 j0
new   a1 X2 c3 d4 Y5 f6 g7 h8 i9 j0
sent     X2       Y5                    2 of 10`),
      text("This is called delta sync. Cutting at fixed places has a weakness: one letter added at the start shifts everything, and all hashes change. Better methods choose the cutting places by the content."),
      heading("The facts"),
      code("Tables", `
person        (id, name, email)
device        (id, person_id, push_id, last_seen)
folder_root   (id, owner_id, shared)
file          (id, root_id, path, is_folder, latest_version, checksum)
file_version  (id, file_id, device_id, number, changed_at)     only added, never changed
block         (version_id, position, hash, size)`),
      text("Any version can be put together: take its blocks in their order."),
      text("Here the truth matters more than speed. Two devices must not see different lists. So use a relational database with transactions. When something is written, remove it from the cache."),
      heading("An upload, arrow by arrow"),
      text("Two things start at the same time."),
      code("The facts                                    The content", `
1. laptop -> server: new file                1. laptop -> block servers: the file
2. server -> database: state "pending"       2. block servers -> storage: blocks
3. server -> notifications                   3. storage -> server: "all there"
4. notifications -> phone:                   4. server -> database: "uploaded"
   "a file is coming"                        5. notifications -> phone: "ready"`),
      text("The state protects others from loading half a file."),
      heading("A download, arrow by arrow"),
      steps(
        "The phone hears that something changed. If it was off, the note waits for it.",
        "It asks the server for the facts, and gets the list of blocks.",
        "It compares the hashes with what it already has.",
        "It loads the missing blocks and puts the file together.",
      ),
      heading("How the phone hears of it"),
      text("A WebSocket would work. But news come seldom and only in one direction. Long polling is enough: the phone asks, and the server answers when there is something, or after a while with nothing. Then the phone asks again."),
      heading("Space"),
      list(
        "Equal blocks only once for each account. Across accounts would save more. But then somebody could find out whether another person has a certain file, by seeing that nothing had to be sent. Also, each account can no longer have its own key.",
        "Not every version. Limit the number, and keep recent ones closer together: of today every one, of last month one per day.",
        "What nobody opened for months goes to cold storage: much cheaper, slower to fetch.",
      ),
      heading("What if…"),
      list(
        "the load balancer fails: a second one listens to its heartbeat and takes over.",
        "a block server fails: another one takes its unfinished jobs.",
        "storage in one region fails: read from the other.",
        "a web server fails: no state, so the next one answers.",
        "a cache machine or the primary database fails: copies take over, and new ones are started.",
        "a notification server fails: this one hurts. It may hold a million open connections. All clients must connect again, and that takes time, so they come back in random order.",
        "the queue of waiting news fails: its copy goes on, and readers subscribe again.",
      ),
      heading("Another way: without block servers"),
      text("The client could cut, compress, encrypt and upload directly to storage. Quicker, because the data travel once. The price: the same difficult code for each kind of device, and a changed app could send wrong data. If the client encrypts with a key that only the person has, not even you can read the files, and you can no longer offer search or a new password without loss."),
      text("Who is online could become a service of its own, which the chat can use, too."),
    ],
    check: {
      question: "Why does the database show \"pending\" before the blocks have arrived?",
      options: ["To save space", "So that other devices know of the file but do not load it half finished", "Because the database is slow", "To count uploads"],
      answer: 1,
      why: "Facts and content travel separately. The state joins them.",
    },
  },
];
