import { animation, code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";

export const systemDesign: Track = {
  id: "system-design",
  title: "System design",
  description: "Let one small shop grow into a big system, part by part, then use a clear method for design interviews.",
  lessons: [
    {
      slug: "one-server-one-database",
      title: "One server and one database",
      summary: "Start with the smallest system that works, follow one request through it, and learn the two numbers that describe its speed.",
      level: "beginner",
      minutes: 7,
      body: [
        text("Every big system was small once. In the next lessons we take one online shop and let it grow. Each time something hurts, we add one part that fixes it. You will see why each part exists, and what it costs."),
        heading("The first version"),
        code("The whole shop", `
phone  ->  server  ->  database
phone  <-  server  <-  database`),
        steps(
          "A customer taps \"Buy\". The phone sends an HTTP request to the server.",
          "The server checks the input. Is the product real? Is the customer logged in?",
          "It writes the order into the database, which keeps it safe on disk.",
          "The database says \"saved\", and the server sends an answer to the phone.",
        ),
        text("Think of a small food stall. One person takes your order, cooks, and hands you the plate. That works very well for ten guests."),
        heading("Two numbers"),
        text("Latency is how long one guest waits. Throughput is how many guests you can serve in an hour. They are different things: a slow dish means high latency, but with many cooks the stall can still serve a lot of people."),
        code("An example measurement", `
latency       200 ms for one order
throughput    500 orders per second`),
        text("Do not look only at the average latency. If 99 guests wait one minute and one waits an hour, the average looks fine, but one guest is very angry. So people use percentiles. \"P99 is 800 ms\" means that 99 of 100 requests take 800 ms or less."),
        heading("How they are connected"),
        code("Work that is going on at the same moment", `
500 orders per second x 0.2 seconds = 100 orders in progress`),
        text("If your server can work on 100 orders at once, it is now full. The next order has to wait, and the latency grows for everybody. This simple sum is called Little's law, and it helps in many interviews."),
        note("Measure before you change anything. Without numbers you cannot tell whether your change made it better."),
      ],
      check: {
        question: "A server handles 200 requests per second, and each takes 0.5 seconds. How many are in progress at the same time?",
        options: ["40", "100", "200", "400"],
        answer: 1,
        why: "200 per second times 0.5 seconds is 100. If the server has room for fewer, a queue builds up.",
      },
    },
    {
      slug: "more-servers-behind-a-load-balancer",
      title: "More servers behind a load balancer",
      summary: "Add copies of the server instead of a bigger one, and learn what has to change so that any copy can serve any customer.",
      level: "beginner",
      minutes: 8,
      body: [
        text("The shop is on television. A thousand people arrive at once, and one server is not enough."),
        heading("Bigger or more?"),
        text("You can buy a bigger server. That is quick, and nothing in your code changes. But there is a biggest one that money can buy, and if it breaks, the shop is closed."),
        text("Or you can run several ordinary servers. If one breaks, the others carry on. You can add more in December and remove them in January. In our food stall, this means hiring more cooks instead of looking for one cook with eight arms."),
        heading("Who sends the guests to the cooks?"),
        text("A load balancer stands in front. Customers know only its address. It gives each request to one of the servers."),
        animation("load-balancer"),
        code("Three servers", `
                      ->  server 1  ->
phones -> balancer    ->  server 2  ->  database
                      ->  server 3  ->`),
        list(
          "Round robin: one after the other, like dealing cards.",
          "Least connections: the server with the least work gets the next request. This is better when some requests take much longer than others.",
        ),
        heading("Health checks"),
        text("Every few seconds the balancer asks each server, \"Are you well?\" If a server does not answer several times in a row, it gets no more requests. When it is well again, it comes back. Nobody has to wake up at night for this."),
        heading("Servers must not remember"),
        text("Here is a trap. Server 1 keeps your shopping basket in its own memory. Your next tap goes to server 2, which has never heard of you. Your basket is empty."),
        text("The fix is to make servers stateless, which means that they remember nothing between two requests. Baskets and logins go to a place that all servers share, such as Redis or the database. Then every server is as good as any other."),
        note("Some balancers can always send the same customer to the same server. This is called a sticky session. It hides the problem: when that server stops, its customers lose their baskets."),
        heading("What now?"),
        text("We have many servers, but still one database, and all of them ask it. That is where it will hurt next. The balancer must not be a single weak point either, so cloud providers run it on several machines for you."),
      ],
      check: {
        question: "Customers sometimes lose their basket since you added a second server. What is the best fix?",
        options: ["Remove the load balancer", "Keep baskets in a store that all servers share", "Buy a bigger server", "Ask customers to reload the page"],
        answer: 1,
        why: "When servers remember nothing themselves, it does not matter which one answers.",
      },
    },
    {
      slug: "find-it-faster-indexes-and-caches",
      title: "Find it faster: indexes and caches",
      summary: "Stop the database from reading everything, and stop asking it the same question a thousand times.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("The shop now has five million products, and the search has become slow. Two tools help, and they solve different problems."),
        heading("An index: find it without looking at everything"),
        text("Look for the word \"volcano\" in a thick book. You can read all pages, or you can open the index at the back, which is sorted, and go straight to page 212. A database index is the same idea."),
        code("With PostgreSQL", `
explain analyze select * from products where sku = 'P-1700';   -- reads every row

create index products_sku on products (sku);

explain analyze select * from products where sku = 'P-1700';   -- goes straight to the row`),
        text("On a large table, this can turn seconds into a few milliseconds. The price: each index takes space, and every new or changed row has to update it. So create indexes for questions you really ask."),
        heading("A cache: do not ask again"),
        text("Ten thousand people open the page of the same popular phone. The answer is the same each time, but the database works it out ten thousand times. A cache keeps the finished answer in fast memory. Redis is a common choice."),
        animation("cache"),
        steps(
          "Look in the cache. If the answer is there, use it. This is a hit.",
          "If not, ask the database. This is a miss.",
          "Put the answer into the cache with an end time, for example five minutes.",
        ),
        text("This way of working is called cache-aside, because the cache stands beside the database and your code looks after both."),
        heading("When the copy is old"),
        text("The price changes, but the cache still has yesterday's. There are two tools against this. An end time, called TTL, limits how old a copy can get. And when your code changes a product, it deletes the copy, so the next reader gets a fresh one."),
        text("Delete the copy rather than writing the new value into it. When two changes happen at the same moment, the older one could win and stay in the cache."),
        heading("When everybody misses at once"),
        text("The copy of the popular phone runs out, and in the same second a thousand requests ask the database. This is called a cache stampede. Let only one request fetch the new value while the others wait a moment or use the old one. Also add a few random seconds to each end time, so that not everything runs out together."),
        note("First the index, then the cache. A cache on top of a slow query hides the problem, and the first visitor still waits."),
      ],
      check: {
        question: "A page is slow because one query reads the whole table. What should you try first?",
        options: ["A cache with a long end time", "An index that fits the query", "Three more servers", "A second database"],
        answer: 1,
        why: "The index removes the cause. The cache would only hide it until the copy runs out.",
      },
    },
    {
      slug: "copies-and-pieces-of-the-database",
      title: "Copies and pieces of the database",
      summary: "Use replicas for more reading and for safety, shards for more writing, and consistent hashing to move little data.",
      level: "advanced",
      minutes: 10,
      body: [
        text("One database has two limits: how much it can read, and how much it can write. There is a different answer for each."),
        heading("Copies: replicas"),
        text("One database, the primary, takes all changes. It sends them on to copies, the replicas. Reading can go to any copy. It is like a teacher who writes on the board while thirty pupils copy it down. Then a friend who was ill can ask any of the thirty."),
        text("Replicas also help when the primary breaks. One of them takes over, which is called failover."),
        heading("The copy is a little behind"),
        text("A pupil needs a moment to copy the board. A replica does too, often some milliseconds, and in bad moments seconds. This is the replication lag. You change your address, the page loads again from a replica, and shows the old address. You think it was not saved."),
        list(
          "After a user has changed something, read that user's data from the primary for a short time. This is called read-your-writes.",
          "Watch the lag, and send no reading to a replica that is too far behind.",
          "Expect to lose the last changes if the primary breaks before they were copied. If that is not acceptable, let the primary wait until at least one copy has confirmed.",
        ),
        heading("Pieces: shards"),
        text("Replicas do not help with writing, because each copy has to write everything too. When one machine cannot keep up, split the data. Customers with some numbers go to database A, others to database B. Each piece is a shard."),
        text("Choose the key with care. If you split by country, the shard of the biggest country is full while the others are bored. Such a shard is called a hotspot. A customer number spreads much better, and the data of one customer stays together."),
        heading("Adding a shard without moving everything"),
        text("The simple way to choose a shard is `hash(key) % 4`. But when you add a fifth, the result changes for about 80 percent of all keys, and all that data has to move."),
        text("Consistent hashing moves only about 20 percent on average, which is the fair share of the new server. Imagine a round clock. Each server gets many places on it. A key gets a place too, and belongs to the next server clockwise. A new server takes over only the keys just before its places. Everything else stays."),
        code("Ring.java", `
class Ring {
    private final NavigableMap<Long, String> ring = new TreeMap<>();

    void add(String server) {
        for (int i = 0; i < 200; i++) {               // many places for each server
            ring.put(hash(server + "#" + i), server);
        }
    }

    String serverFor(String key) {
        Map.Entry<Long, String> next = ring.ceilingEntry(hash(key));
        return next != null ? next.getValue() : ring.firstEntry().getValue();
    }

    static long hash(String text) {
        try {
            byte[] digest = MessageDigest.getInstance("MD5").digest(text.getBytes(StandardCharsets.UTF_8));
            return ByteBuffer.wrap(digest).getLong();   // spreads well, no secrecy needed
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}`),
        code("100,000 keys, from four servers to five", `
hash % servers        80 % of the keys move
consistent hashing    17 % of the keys move`),
        note("Sharding makes everything harder: reports, joins, unique rules and transactions across pieces. Do it last, after indexes, caches, replicas and a bigger machine."),
      ],
      check: {
        question: "A user saves a new photo and still sees the old one for a second. What is the likely cause?",
        options: ["A missing index", "The page was read from a replica that is slightly behind", "Too many shards", "The load balancer is broken"],
        answer: 1,
        why: "Replicas receive changes a moment later. Read a user's own changes from the primary for a short time.",
      },
    },
    {
      slug: "big-files-close-to-the-user",
      title: "Big files, close to the user",
      summary: "Move pictures and videos out of your servers and database, and serve them from a place near each visitor.",
      level: "beginner",
      minutes: 7,
      body: [
        text("The shop has beautiful photos now, and the pages have become slow. A visitor in Australia waits twelve seconds, although your code answers quickly. The time goes into carrying big files around the world."),
        heading("Where files should live"),
        text("A database is made for small facts that you search and change. A photo is only stored and fetched. In the database, it makes backups huge and fills the memory. On the disk of one server, the other servers cannot see it."),
        text("Object storage, such as Amazon S3, is made for files. It is cheap, practically never full, and keeps several copies. The database stores only the name of the file."),
        code("In the database", `
product_id   name           photo
P-17         Desk lamp      products/P-17/front-8f3a.webp`),
        heading("Uploading without the detour"),
        steps(
          "The browser asks your server, \"May I upload a photo?\"",
          "Your server checks the login and answers with an address that works for a few minutes. It is called a presigned URL.",
          "The browser sends the file straight to the storage.",
          "The storage tells your system that the file has arrived.",
        ),
        text("Your servers never carry the heavy file. They only sign the permission slip."),
        heading("A shop around the corner"),
        text("Light needs time as well. From Europe to Australia and back takes about a quarter of a second, and loading a page needs many such trips. A content delivery network, or CDN, has machines in many cities. The first visitor in Sydney waits for the original. The CDN keeps a copy, and everybody after that gets it from around the corner."),
        heading("When a file changes"),
        text("Copies are everywhere now, so how do you replace them? Do not. Give the new file a new name, like `front-91c2.webp`, and point the page to it. Then the copies can stay for a year, and nobody ever sees an old one."),
        heading("Make files smaller too"),
        list("Use modern formats such as WebP or AVIF.", "Make several sizes, so that a phone does not load a poster.", "Load pictures further down only when the visitor scrolls to them."),
        note("Private files, such as invoices, do not belong in a public bucket. Give out short-lived signed links after you have checked who is asking."),
      ],
      check: {
        question: "Why does the browser upload a photo straight to object storage?",
        options: ["Because servers cannot read photos", "So that your servers do not have to carry the heavy file", "To avoid checking the login", "Because it makes the photo smaller"],
        answer: 1,
        why: "Your server only checks the permission and signs an address. The storage does the heavy work.",
      },
    },
    {
      slug: "queues-for-slow-work",
      title: "Queues for slow work",
      summary: "Answer the customer at once, do slow work in the background, and keep one broken job from blocking the rest.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("A football club posts a goal, and 200,000 fans should get a message. If sending one takes 50 milliseconds, one server needs almost three hours. The person who pressed the button cannot wait for that."),
        animation("queue"),
        heading("Write it on a slip"),
        text("In a restaurant, the waiter does not cook. They write your order on a slip, hang it up in the kitchen, and go to the next table. The cooks take one slip after another. A message queue works in the same way."),
        code("Two parts that no longer wait for each other", `
web server  ->  [ job | job | job | job ]  ->  worker 1
   "Accepted"                               ->  worker 2
   after 20 ms                              ->  worker 3`),
        text("The web server puts jobs into the queue and answers at once with status 202, which means \"accepted, but not finished\". Workers take the jobs out and do them."),
        heading("How many workers?"),
        code("Only a small sum", `
200,000 messages x 0.05 seconds  =  10,000 seconds of work
with 1 worker                    =  about 2 hours 47 minutes
with 50 workers                  =  about 3 minutes 20 seconds`),
        text("Look at the queue to know when to add workers. The best signal is the age of the oldest job. If it keeps growing, you need more hands. But check what stands behind them. If the message provider allows 500 messages a second, a thousand workers only produce errors."),
        heading("A job that can never work"),
        text("One job contains a broken phone number. The worker fails, the job goes back into the queue, the next worker fails, and so on forever. This is called a poison message."),
        text("Count the attempts. After five, for example, put the job into a separate queue, the dead letter queue. The others can go on, and a person looks at it later. Set an alert on that queue, or nobody ever will."),
        heading("What you pay"),
        list(
          "The work is finished later, so the screen has to say \"We are working on it\".",
          "Jobs can arrive in a different order, and sometimes twice. The next lesson deals with that.",
          "There is one more system to run and to watch.",
        ),
        note("Ask one question to decide: does the customer need the result to continue? If yes, do it now. If no, put it into a queue."),
      ],
      check: {
        question: "One broken job fails again and again and holds up a queue. What do you need?",
        options: ["More workers", "A limit on attempts and a dead letter queue", "A bigger queue", "A faster database"],
        answer: 1,
        why: "After a few attempts the broken job moves aside, and the healthy ones go on.",
      },
    },
    {
      slug: "do-it-once-and-not-too-often",
      title: "Do it once, and not too often",
      summary: "Make repeated requests harmless with unique keys, and stop anyone from sending too many with a token bucket.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("In a network, answers get lost. The phone does not know whether its payment arrived, so it sends it again. Queues also deliver a job twice from time to time. This is normal. Your system has to cope with it."),
        heading("Safe to repeat"),
        text("Press the button of a lift three times, and it still comes once. Press \"add 10 euros\" three times, and you have added 30. The lift button is idempotent: doing it again changes nothing. Try to make every action like the lift button."),
        code("Three ways in SQL", `
-- 1. Say the result, not the change
update orders set status = 'PAID' where id = 5021;

-- 2. Insert or update, called an upsert
insert into stock (product_id, amount) values ('P-17', 40)
on conflict (product_id) do update set amount = excluded.amount;

-- 3. Remember what you have done
create table payments (
  idempotency_key uuid primary key,
  order_id        bigint not null,
  amount          numeric(12, 2) not null
);`),
        text("In the third way, the phone creates a random key for each payment and sends the same key when it tries again. The database refuses a second row with that key, and you answer with the first result. The key and the work must be saved in one transaction. Otherwise the program can crash between them."),
        note("Do not check first with `select` and then `insert`. Two requests can look at the same moment, and both find nothing. Let the unique rule in the database decide."),
        heading("Not too often"),
        text("A script with a mistake sends a thousand requests per second. Without a limit, all other customers suffer. A rate limit is like the rule \"two sweets per child\"."),
        text("The token bucket is the most common way. Your bucket holds, for example, ten coins, and one new coin falls in each second. Every request costs one coin. If you have been quiet, you can make ten requests at once. After that, you get one per second. When the bucket is empty, the answer is no."),
        code("TokenBucket.java", `
class TokenBucket {
    private final double size;
    private final double perSecond;
    private double tokens;
    private long last = System.nanoTime();

    TokenBucket(double size, double perSecond) {
        this.size = size;
        this.perSecond = perSecond;
        this.tokens = size;
    }

    synchronized boolean allow() {
        long now = System.nanoTime();
        tokens = Math.min(size, tokens + (now - last) / 1e9 * perSecond);
        last = now;
        if (tokens < 1) return false;
        tokens -= 1;
        return true;
    }
}`),
        code("The polite refusal", `
HTTP/1.1 429 Too Many Requests
Retry-After: 5`),
        list(
          "Check the limit early, for example in the API gateway, before any expensive work.",
          "Count for each customer or key. Many people can share one internet address, for example in a school.",
          "With several servers, keep the bucket in a shared store such as Redis, or each server gives out its own coins.",
        ),
      ],
      check: {
        question: "Which action is safe to repeat without any extra work?",
        options: ["Add 10 to the balance", "Set the status to PAID", "Send an email", "Insert a row without a unique key"],
        answer: 1,
        why: "Setting a value gives the same result however often you do it. The other three change something each time.",
      },
    },
    {
      slug: "when-one-part-fails",
      title: "When one part fails",
      summary: "Keep a small fault from pulling everything down, and know the four signals that show trouble early.",
      level: "advanced",
      minutes: 9,
      body: [
        text("The service for product reviews is slow today. Reviews are nice to have, but suddenly nobody can buy anything. How can that be?"),
        heading("Like dominoes"),
        steps(
          "The review service takes 30 seconds to answer.",
          "The shop waits for it. Every waiting request holds a thread.",
          "Soon all threads are waiting. The shop cannot answer anybody, not even for payments.",
          "Customers press reload, which doubles the load.",
        ),
        text("One part pulls down the next. This is called a cascading failure. Four defences stop it."),
        heading("1. Timeouts: do not wait forever"),
        text("Decide how long you are willing to wait. If reviews usually come after 100 milliseconds, give up after 300. No call over a network should be without a timeout."),
        heading("2. Retries, with patience"),
        text("A second try often works. But if a thousand clients try again at the same moment, the poor service gets the next blow. So wait longer each time, which is called backoff, and add some chance, which is called jitter."),
        code("Waiting before each new try", `
try 2    random time between 0 and 200 ms
try 3    random time between 0 and 400 ms
try 4    random time between 0 and 800 ms, then stop`),
        text("Only repeat what is safe to repeat, and only in one layer. Three layers with three tries each turn one click into 27 calls."),
        heading("3. Circuit breaker: leave it alone for a while"),
        text("The fuse box at home switches off before the cable burns. A circuit breaker does the same for calls."),
        list(
          "Closed: everything is normal, calls go through.",
          "Open: too many calls failed. New ones are refused at once, without waiting.",
          "Half-open: after a pause, a few test calls are let through. If they work, the breaker closes. If not, it opens again.",
        ),
        heading("4. Less, but not nothing"),
        text("Show the page without reviews. Show the prices from five minutes ago. Say \"Your order is saved, the confirmation will come later\". This is called graceful degradation. Decide in advance which parts are essential and which are extras."),
        heading("See it coming"),
        text("Google's reliability engineers made four signals popular, the golden signals. If you can watch only four things, take these."),
        list(
          "Latency: how long do requests take? Look at P99, and look at failed requests separately.",
          "Traffic: how many requests arrive?",
          "Errors: how large is the share that fails?",
          "Saturation: how full is the system? Think of threads, connections, memory and queues.",
        ),
        text("P99 matters more than it seems. If one page makes 50 calls, and each is slow once in a hundred times, then about 40 percent of all pages have at least one slow call."),
        note("Try it before it happens. Switch the review service off in a test environment and see whether people can still buy."),
      ],
      check: {
        question: "A circuit breaker is half-open. What does it do?",
        options: ["It lets half of all requests through forever", "It lets a few test calls through to see whether the service is well again", "It waits for a person", "It refuses every call"],
        answer: 1,
        why: "The test calls decide. If they succeed, the breaker closes. If they fail, it opens for another pause.",
      },
    },
    {
      slug: "the-whole-picture",
      title: "The whole picture",
      summary: "Put all parts together, follow one order through them, and learn when to leave a part out.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("Our shop has grown up. Here is everything in one picture."),
        code("The shop today", `
customer
   |
  DNS  ->  CDN (pictures, scripts)  ->  object storage
   |
load balancer
   |
API gateway (login, rate limit)
   |
order service x 3  ->  Redis (cache, baskets)
   |          \\
   |           ->  queue  ->  workers (email, warehouse)
   |                 |
database             ->  dead letter queue
   |
replicas (reading, failover)`),
        heading("One order, from start to end"),
        steps(
          "DNS finds the address. The CDN delivers pictures from nearby.",
          "The load balancer picks a healthy machine.",
          "The gateway checks the login and the rate limit.",
          "The order service reads the product from the cache, or from the database if it is not there.",
          "It saves the order under its idempotency key, together with a note for the queue.",
          "The customer gets an answer. That took a fraction of a second.",
          "Workers send the email and inform the warehouse. If one fails, it tries again. If it never works, the job goes to the dead letter queue.",
        ),
        text("You can click through this journey, with faults included, on the request flow page."),
        heading("Which pain, which part?"),
        list(
          "One server is full, or must not be the only one: load balancer and more servers.",
          "One query is slow: index.",
          "The same question comes again and again: cache.",
          "Too much reading: replicas. Too much writing: shards.",
          "Big files, visitors far away: object storage and CDN.",
          "Slow work that nobody has to wait for: queue.",
          "Repeated requests: idempotency keys.",
          "Somebody asks too much: rate limit.",
          "A neighbour is ill: timeout, retry, circuit breaker.",
        ),
        heading("The most important rule"),
        text("Start simple. Add a part only when you can name the problem it solves. Each part can break, costs money, and has to be understood by somebody at three in the morning. A shop with a hundred orders a day needs one server, one database and a good backup."),
        text("This rule also wins interviews. Draw the small version first and say, \"This is enough until about 500 orders a second. Then the database will be the first problem, and I would do this.\" It shows that you know the parts and also when to leave them out."),
        note("Practise with systems you use. How would you build a school timetable, a parking app or a chat for your class? Start with one server and one database."),
      ],
      check: {
        question: "A new app has 200 users, and a colleague wants to start with sharding, Kafka and Kubernetes. What is the best answer?",
        options: ["Yes, so that we are ready", "Which problem do we have today that these would solve?", "Only Kafka", "Use a different cloud"],
        answer: 1,
        why: "Each part has a price. Add it when you can name the problem it solves, and measure whether it does.",
      },
    },
    {
      slug: "a-method-for-design-questions",
      title: "A method for design questions",
      summary: "Follow five steps in a system design interview so that you solve the right problem and leave time for the hard part.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("\"Design a ticket shop\" has no single right answer. The interviewer wants to see how you handle an unclear problem. The most common mistake is to start drawing boxes in the first minute."),
        heading("Five steps for a 45-minute interview"),
        steps(
          "Clarify, about 5 minutes. Agree on two or three things the system must do, and say what you are leaving out.",
          "Estimate, about 5 minutes. Work out rough traffic and storage, because they decide what kind of system you need.",
          "Define the interface and the data, about 5 minutes. Write down the main requests and the main tables.",
          "Draw the simplest design that works, about 10 minutes. Follow one request through it from start to end.",
          "Go deep, for the remaining time. Find the weakest part and improve it.",
        ),
        heading("Estimating"),
        text("Aim for the right number of zeros. A day has 86,400 seconds, and rounding that to 100,000 makes the arithmetic easy."),
        code("Ten million orders a day", `
average writes   10,000,000 / 100,000    = 100 per second
busy periods     about 5 times average   = 500 per second
storage          10,000,000 x 1 KB       = 10 GB per day, about 4 TB per year`),
        text("A single well-run relational database can often handle 500 small writes a second. That one line tells you not to begin with a complicated design."),
        heading("Say the trade-off out loud"),
        text("Each choice should come with a reason and a price. \"I would put a queue here so that a slow email provider does not delay checkout. The price is that the email may arrive a minute later.\" That sentence shows more than any product name."),
        note("Asking questions is part of the test, not a sign of weakness. If the interviewer says \"you decide\", state your assumption and continue."),
      ],
      check: {
        question: "What should you do before drawing any components?",
        options: ["Choose a database product", "Agree on what the system must do and roughly how much traffic it gets", "Decide the number of microservices", "Write the code for the main class"],
        answer: 1,
        why: "Requirements and scale decide the design. Without them you may solve a problem nobody asked about.",
      },
    },
    {
      slug: "scaling-reads-and-writes",
      title: "Scaling reads and writes",
      summary: "Grow a system step by step with stateless servers, caches, read replicas and sharding, and know what each one costs.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Growth usually hurts in one place first. Find that place before adding anything. Each step below solves one problem and brings a new one."),
        heading("Make the application easy to copy"),
        text("If a server keeps sessions or files on its own disk, users are tied to it. Move that state to a shared store and any server can answer any request. A load balancer can then spread traffic, and losing a server is no longer an emergency."),
        heading("More reads"),
        list(
          "Cache results that are read often and change rarely. The price is data that may be out of date.",
          "Add read replicas, which are copies of the database that answer queries. The price is a delay: a user may save something and not see it straight away.",
          "Serve images and scripts from a content delivery network, close to the user.",
        ),
        heading("More writes"),
        text("Replicas do not help here, since each one must apply every write. First, make the writes cheaper: batch them, drop unused indexes, and move slow work to a queue."),
        text("If one machine is still not enough, split the data across several databases. This is called sharding. Each customer's data lives on one shard, chosen from the customer id."),
        code("Choosing a shard", `
shard by customer id     one customer's data stays together
shard by date            all of today's writes hit the same shard
shard by country         one large country fills one shard`),
        text("Sharding is hard to undo. Queries across shards are slow, transactions across them are difficult, and moving data to a new shard takes planning."),
        note("Take these steps in order, and only when measurements ask for them. A bigger database server is unfashionable, and often the cheapest fix."),
      ],
      check: {
        question: "A system has too many writes for its database. Which step does not help?",
        options: ["Batching small writes", "Adding read replicas", "Removing unused indexes", "Sharding by customer"],
        answer: 1,
        why: "Every replica has to apply every write, so replicas add capacity for reads only.",
      },
    },
    {
      slug: "worked-example-link-shortener",
      title: "Worked example: a link shortener",
      summary: "Design a link shortener from requirements to scaling, and compare two ways to generate the short code.",
      level: "advanced",
      minutes: 10,
      body: [
        text("The service turns a long address into a short one, then sends visitors on to the original. It looks tiny, which is why it is a popular question: there is time to discuss every decision."),
        heading("Requirements and scale"),
        list(
          "Create a short link, and redirect visitors quickly.",
          "Links do not expire. Click counts may lag by a minute.",
          "One million new links a day, and 100 visits for each link created.",
        ),
        code("Rough numbers", `
new links    1,000,000 / 100,000 seconds   = 10 per second
visits       10 x 100                      = 1,000 per second
storage      1,000,000 x 500 bytes x 365   = about 180 GB per year`),
        text("Reads are a hundred times more common than writes, and the data is small. The design should make reading cheap."),
        heading("Generating the code"),
        text("Seven characters from a set of 62 letters and digits give about 3.5 trillion codes, which is plenty."),
        list(
          "Random: pick seven random characters and insert them under a unique constraint. On the rare clash, try again. Codes cannot be guessed in order.",
          "Counter: take the next number and write it in base 62. There are never clashes, but codes are predictable, so anyone can walk through every link.",
        ),
        code("Base62.java", `
static final String DIGITS =
    "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

static String encode(long number) {
    if (number == 0) return "0";
    var result = new StringBuilder();
    while (number > 0) {
        result.append(DIGITS.charAt((int) (number % 62)));
        number /= 62;
    }
    return result.reverse().toString();
}`),
        text("Random codes are the better default here, because private links should not be easy to discover."),
        heading("Redirecting"),
        text("Look in a cache first, then in the database by primary key. A few links get most of the visits, so even a small cache answers most requests."),
        text("The status code matters. With a permanent redirect (301), browsers may remember the target and never ask again, so you miss those clicks. A temporary one (302) sends each visit through you."),
        heading("Counting clicks"),
        text("Updating a counter during the redirect would add a write to every read. Send an event to a queue instead, and let a consumer add up the clicks in batches."),
        note("Mention abuse before you are asked. Short links hide their destination, so check new ones against lists of known harmful sites and limit how many one user can create."),
      ],
      check: {
        question: "Why send click events to a queue instead of updating a counter during the redirect?",
        options: ["Queues store data forever", "It keeps the redirect fast and avoids a database write for every visit", "Counters cannot be stored in SQL", "It makes the short code shorter"],
        answer: 1,
        why: "The visitor only needs the redirect. Counting can happen later, in batches, without slowing anyone down.",
      },
    },
    {
      slug: "worked-example-notifications",
      title: "Worked example: notifications",
      summary: "Design a service that sends email, SMS and push messages without losing any, repeating them or annoying people.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Many parts of a business need to tell customers something: an order has shipped, a password has changed, a sale has started. One shared service saves every team from solving the same problems."),
        heading("Requirements"),
        list(
          "Accept a request and send it by email, SMS or push.",
          "Never lose an accepted message, and avoid sending it twice.",
          "Respect each person's choices. A security code must not wait behind a million sale emails.",
        ),
        heading("The path of a message"),
        steps(
          "A caller sends the request with a unique key. The service stores it and answers at once.",
          "It checks the person's preferences and drops messages they have turned off.",
          "It places the message on a queue for its channel and priority.",
          "A worker fills in the template, calls the provider and records the result.",
        ),
        text("Storing before answering is what makes the promise possible. If a worker crashes, the message is still there."),
        heading("Separate queues"),
        text("Email, SMS and push use different providers that fail at different times. With a queue for each, a broken SMS provider does not delay email. Split by priority as well, so that security codes have their own workers."),
        heading("No duplicates, as far as possible"),
        text("Callers retry, so the unique key lets you recognise a repeated request. Workers can also crash after the provider accepted a message but before saving that fact. Pass your key to the provider if it supports one. If it does not, a rare duplicate is possible, and it is better to say so than to claim perfection."),
        heading("Limits"),
        text("Providers accept only so many messages a second. A rate limiter in front of each one slows workers down without failing messages. A second limit per person stops a faulty caller from sending someone 500 emails."),
        note("Plan for finding out what happened. Support staff will ask \"did this customer get the email?\", so keep the status of each message where they can search for it."),
      ],
      check: {
        question: "Why give security codes their own queue?",
        options: ["They are longer than other messages", "So that a large marketing send cannot delay them", "Queues can only hold one type of message", "To avoid storing them"],
        answer: 1,
        why: "In a shared queue, a code would wait behind everything ahead of it and could expire before it arrives.",
      },
    },
  ],
  questions: [
    { id: "design-1", question: "How would you design a rate limiter?", answer: ["A token bucket is a good start. Each user has a bucket that refills at a steady rate, and each request takes a token. This allows short bursts while holding the average.", "With several servers, keep the buckets in a shared store such as Redis and update them atomically. Return status 429 with a `Retry-After` header."], followUp: "Should requests pass or fail when the shared store is down?" },
    { id: "design-2", question: "What is consistent hashing and what problem does it solve?", answer: ["With `hash(key) % servers`, changing the number of servers moves nearly every key. Consistent hashing places keys and servers on a ring, and each key belongs to the next server along.", "Adding a server then moves only the keys next to it. Giving each server many positions on the ring evens out the load."], followUp: "What happens to a cache when most keys move at once?" },
    { id: "design-3", question: "How would you design a news feed?", answer: ["You can build each feed when it is read, or copy each post to followers' feeds when it is written. Reading is slow in the first and writing is expensive in the second.", "Most designs combine them: copy posts from ordinary accounts, and fetch posts from accounts with millions of followers at read time."], followUp: "How do you remove a deleted post from feeds that already have it?" },
    { id: "design-4", question: "How do you generate unique ids across many servers?", answer: ["Random UUIDs need no coordination, but they are scattered, which makes database indexes less efficient. Time-ordered ids, such as UUID version 7, keep new rows together.", "Another way combines a timestamp, a server number and a counter in 64 bits. It is compact and sortable, but relies on clocks and on unique server numbers."], followUp: "What goes wrong if a server's clock moves backwards?" },
    { id: "design-5", question: "How would you handle file uploads of several gigabytes?", answer: ["Do not send them through your application. Give the client a short-lived signed address and let it upload straight to object storage, in parts that can be retried.", "Your service records the upload and reacts when storage reports that it is finished, for example by scanning the file for malware."], followUp: "How do you clean up uploads that were never finished?" },
    { id: "design-6", question: "What do 99.9 and 99.99 percent availability mean in practice?", answer: ["99.9 percent allows close to nine hours of downtime a year. 99.99 percent allows about 53 minutes, which is hard to reach if a person has to wake up and fix things.", "Dependencies add up. A service that needs three others, each at 99.9 percent, can expect about 99.7 percent at best unless it can work without them."], followUp: "How would you decide which level a feature really needs?" },
    { id: "design-7", question: "How would you prevent overselling during a flash sale?", answer: ["Make the stock change atomic, with a conditional update that only succeeds while stock is left. That alone keeps the result correct.", "To survive the traffic, reserve stock for a few minutes during payment, put a waiting room in front, and return unpaid reservations when they expire."], followUp: "A single row for the stock count becomes a bottleneck. What can you do?" },
    { id: "design-8", question: "Polling, server-sent events or WebSockets: how do you choose?", answer: ["Polling is simplest and fine when a delay of some seconds is acceptable. Server-sent events push updates one way over ordinary HTTP, which suits dashboards and progress.", "WebSockets carry messages both ways and suit chat or games. They hold a connection open for each user, so scaling and deployment need more care."], followUp: "How does a message reach a user who is connected to a different server?" },
    { id: "design-9", question: "What is the difference between latency and throughput?", answer: ["Latency is how long one request takes. Throughput is how many requests a system finishes in a given time. A system can be good at one and bad at the other: batching raises throughput and makes each item wait longer.", "Requests in progress equal throughput times latency. At 500 requests a second and 200 milliseconds each, 100 are in progress. If the system has room for fewer, a queue grows and latency rises."], followUp: "Why is the average latency a poor number to look at?" },
    { id: "design-10", question: "Why should application servers be stateless?", answer: ["If a server keeps sessions or files for itself, only that server can answer certain users. You cannot remove it, replace it or spread the load evenly.", "Keep such data in a shared store. Then any server can answer any request, new copies help at once, and losing one is harmless."], followUp: "What do you lose with sticky sessions?" },
    { id: "design-11", question: "What is replication lag, and how do you hide it from users?", answer: ["A replica applies changes a moment after the primary. A user who saves something and reads it from a replica may see the old value.", "Read a user's own data from the primary for a short time after a change, or remember the position of the change and use only replicas that have reached it. Also take replicas that are far behind out of use."], followUp: "What happens to the newest changes if the primary fails?" },
    { id: "design-12", question: "What is a poison message, and what do you do about it?", answer: ["It is a message that fails every time, for example because its content is broken. Without a limit it is tried forever, and in an ordered queue it blocks everything behind it.", "Count attempts, wait longer between them, and move the message to a dead letter queue after a few. Watch that queue with an alert, fix the cause, and send the messages again."], followUp: "How do you decide between trying again and giving up at once?" },
    { id: "design-13", question: "How does one slow service bring down others, and how do you stop it?", answer: ["Callers wait, and every waiting call holds a thread or connection. When all are taken, the caller cannot answer anybody, and its own callers start to wait.", "Use short timeouts, a limit on calls that run at once, few retries with growing and random pauses, and a circuit breaker. Then decide what to show without that service."], followUp: "How do you choose the value of a timeout?" },
    { id: "design-14", question: "You may watch only four numbers of a service. Which ones?", answer: ["Latency, traffic, errors and saturation, known as the four golden signals. The first three describe what users feel. Saturation shows how close the system is to its limit.", "Look at percentiles instead of averages, and keep the latency of failed requests apart. Errors that come back quickly can make a broken service look fast."], followUp: "Which of these would wake somebody up at night, and at what value?" },
  ],
};
