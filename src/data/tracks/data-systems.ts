import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { dataSystemsDetail } from "./detail/data-systems";

export const dataSystems: Track = {
  id: "data-systems",
  title: "Data systems",
  description: "How databases store, copy, divide and agree on data, and what that means for the systems you build.",
  lessons: [
    {
      slug: "what-good-data-systems-promise",
      title: "What good data systems promise",
      summary: "Describe reliability, load and performance in clear numbers, and choose between tables, documents and graphs.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Most applications are limited by their data and not by their calculations. They store it, cache it, search it and pass it on. Three questions help you judge any design."),
        heading("Reliable"),
        text("Does it work correctly when something goes wrong? A fault is one part that fails. A failure is the whole that stops. Good systems turn faults into nothing worse than a note in the log."),
        list(
          "Hardware: a disk lasts for years, but with 10,000 disks, one dies about every day. Have copies.",
          "Software: a bug hits every copy at the same moment. Test, isolate and measure.",
          "People: most outages begin with a wrong setting. Make the right thing easy, practise in a safe copy, and allow a quick way back.",
        ),
        heading("Able to grow"),
        text("First describe the load with the numbers that matter for you: requests per second, share of writes, followers per user. Then ask: if this doubles, what must I add to stay as fast?"),
        text("An example is a social feed. You can collect posts when somebody opens the page, which makes reading slow. Or you copy each post into every follower's list when it is written, which makes writing slow for people with millions of followers. Large services mix both."),
        heading("Averages hide pain"),
        text("Sort all response times. The one in the middle is the median, p50. The value that 99 percent stay below is p99. The slowest requests often belong to your best customers, because they have the most data. If a page needs ten calls, a slow one among them becomes likely."),
        heading("Easy to live with"),
        text("Most cost comes after the first release. Make it easy to run, easy to understand and easy to change."),
        heading("Three shapes of data"),
        list(
          "Tables: good for many relations between things. Joins are natural.",
          "Documents: a tree in one piece, such as a CV with its jobs. Everything arrives in one read. Links between documents are harder.",
          "Graphs: things and connections, when everything may be linked with everything, such as people, places and roads.",
        ),
        text("A document database is often called schemaless. In truth, the schema is in the code that reads it. Tables check the shape when writing, and documents leave it to the reader."),
        code("The same question to a graph: friends of friends", `
MATCH (me:Person {name: 'Asha'})-[:KNOWS]->()-[:KNOWS]->(other)
WHERE other <> me
RETURN DISTINCT other.name`),
        text("SQL and such graph languages are declarative: you say what you want, and the database finds the way. A program that walks through records step by step is imperative, and leaves the database less freedom to improve it."),
      ],
      check: {
        question: "What does a p99 of 800 ms mean?",
        options: ["The average is 800 ms", "One percent of requests take longer than 800 ms", "99 requests failed", "The fastest request took 800 ms"],
        answer: 1,
        why: "99 percent are at or below this value, and the slowest one percent are above it.",
      },
    },
    {
      slug: "how-databases-store-data",
      title: "How databases store data",
      summary: "Build a tiny storage engine in your mind, compare log-structured and B-tree storage, and see why reports use columns.",
      level: "advanced",
      minutes: 9,
      body: [
        text("The simplest database adds every write to the end of a file and searches the whole file to read. Writing could not be quicker, and reading could not be slower. All real engines improve on this idea."),
        heading("A log with a map"),
        text("Keep a hash map in memory: for each key, the place in the file of its newest value. Reads now need one jump. From time to time, copy the file and leave out old values. This works well if all keys fit in memory, but it cannot answer \"all keys from A to C\"."),
        heading("Sorted files: the LSM tree"),
        steps(
          "Collect writes in memory in a sorted tree, and also append them to a log for safety.",
          "When it is full, write it to disk as a sorted file that never changes.",
          "To read, look in memory first, then in the newest file, then in older ones.",
          "In the background, merge files, as in a merge sort, and keep only the newest value.",
        ),
        text("Because files are sorted, a small index with one entry per block is enough. A Bloom filter, a compact structure that says \"certainly not here\" or \"perhaps\", saves useless reads. Cassandra and RocksDB work like this. It is called a log-structured merge tree."),
        heading("Pages: the B-tree"),
        text("A B-tree divides the file into pages of a fixed size, often 4 to 16 KB, and overwrites them in place. Each page points to hundreds of others, so a few levels cover huge amounts. When a page is full, it splits. A crash in the middle would leave damage, so every change is first written to a write-ahead log. Most relational databases use B-trees."),
        heading("Compared"),
        list(
          "LSM trees usually handle more writes and compress better. Merging can disturb other work at bad moments.",
          "B-trees read predictably, and each key exists in one place, which makes locks simple.",
          "Both write the same data several times. This is write amplification, and it wears out SSDs.",
        ),
        heading("Everything in memory"),
        text("In-memory databases are quick less because they avoid the disk, since other databases cache too. They save the work of converting data into a form for the disk. They still write a log or make copies, so that a restart loses nothing."),
        heading("Two kinds of work"),
        list(
          "Transactions (OLTP): many small reads and writes by key, from users.",
          "Analysis (OLAP): few large questions over millions of rows, from staff.",
        ),
        text("Reports therefore get their own store, a data warehouse, filled by a regular process that extracts, transforms and loads. In its middle is a table of facts, such as sales, surrounded by tables that describe them: product, shop, date. The picture gives it the name star schema."),
        heading("Columns"),
        text("A report reads three columns of a hundred. If each column is stored by itself, only those three are read. Similar values side by side compress very well, for example \"15 times the same\". Sorting by date helps even more. Writes are collected first and merged later, as in an LSM tree."),
      ],
      check: {
        question: "What can a Bloom filter say with certainty?",
        options: ["That a key is present", "That a key is not present", "The value of a key", "The number of keys"],
        answer: 1,
        why: "It never misses a key that exists, but it sometimes says \"perhaps\" for one that does not.",
      },
    },
    {
      slug: "formats-that-survive-change",
      title: "Formats that survive change",
      summary: "Compare JSON with binary formats, and keep old and new versions of a program able to read each other's data.",
      level: "intermediate",
      minutes: 7,
      body: [
        text("Data lives longer than code. During an update, old and new versions run at the same time, and files from five years ago still have to open. So formats need two abilities."),
        list(
          "Backward compatible: new code reads old data.",
          "Forward compatible: old code reads new data, and ignores what it does not know.",
        ),
        heading("Formats tied to one language"),
        text("Java serialization and similar tools are convenient and a trap. They lock you to one language, handle change poorly and can be attacked. Use them for nothing that lasts."),
        heading("Text formats"),
        text("JSON, XML and CSV are readable everywhere. They have gaps: JSON does not separate whole numbers from decimals, and large ids lose digits in JavaScript, so send them as text. Binary data must be written as base64. CSV has no agreed rules for commas inside values."),
        heading("Binary formats with a schema"),
        code("Protocol Buffers: the numbers are what counts", `
message Customer {
  int64  id    = 1;
  string name  = 2;
  repeated string phones = 3;
  // 4 was used for "fax". Never use it again.
  reserved 4;
}`),
        text("The data contains only the field numbers, not the names. That is why it is small. The rules follow: you may rename a field, add a new one with a new number and remove an optional one. You may never change or reuse a number."),
        text("Avro stores neither names nor numbers. The reader gets the schema of the writer and compares it with its own by name. A new field needs a default value. This fits well when schemas are created automatically, for example from database tables."),
        heading("Where data flows"),
        list(
          "Through a database: a value written today is read by code from next year. Beware: old code that reads and writes back a row may drop a field it does not know.",
          "Through calls: servers are usually updated first, so requests must be backward compatible and answers forward compatible. Remote calls are not local calls. They can time out, and you do not know whether they happened.",
          "Through messages: keep unknown fields when you pass a message on.",
        ),
        note("Keep schemas in one place where a build checks each change. It costs a minute there and a night in production."),
      ],
      check: {
        question: "Old code receives a message with a new field and simply ignores it. What is this ability called?",
        options: ["Backward compatibility", "Forward compatibility", "Idempotence", "Normalization"],
        answer: 1,
        why: "The old program can deal with data from the future.",
      },
    },
    {
      slug: "keeping-copies",
      title: "Keeping copies",
      summary: "Copy data with one leader, several leaders or none, and handle the strange effects of copies that lag behind.",
      level: "advanced",
      minutes: 10,
      body: [
        text("Copies keep data near users, survive a broken machine and share the reading. The difficulty is only that data changes."),
        heading("One leader"),
        text("All writes go to one copy, the leader. It sends the changes to the followers, which answer reads. If the leader waits for a follower, nothing is lost when it dies, but one slow follower stops all writes. So usually one follower is synchronous and the rest are not."),
        text("To add a follower, take a snapshot, copy it, and then catch up from the position in the log. If the leader fails, a follower takes over. This is the delicate moment:"),
        list(
          "Changes that had not been copied are lost.",
          "Two machines may both believe they are the leader, called split brain. The old one must be shut out.",
          "Wait too short, and you switch for nothing. Wait too long, and the outage grows.",
        ),
        text("What travels is either the statements (dangerous with random values and the time), the low-level disk changes (ties both to the same version), or the changed rows, called a logical log. The last is also useful for other systems."),
        heading("When followers lag"),
        list(
          "You save your profile, reload and see the old one. Read your own data from the leader for a while.",
          "You see a comment, reload and it is gone, because another follower answered. Keep each user on one copy.",
          "You see an answer before its question. Keep writes that belong together in one partition.",
        ),
        heading("Several leaders"),
        text("Each data centre has its own leader, or each phone that works offline. Writing is fast everywhere, and conflicts appear: two people change the same title. Ways out:"),
        list(
          "Avoid them: all changes to one record go through the same leader.",
          "The last write wins: simple, and it silently throws data away. Clocks differ, too.",
          "Keep both and let the application or the user merge.",
          "Data types made for merging, called CRDTs, for example counters and lists in shared documents.",
        ),
        heading("No leader"),
        text("The client writes to several copies and reads from several. With `n` copies, `w` confirmations for a write and `r` answers for a read, `w + r > n` means that the two groups overlap, so at least one answer is new."),
        code("Three copies", `
n = 3, w = 2, r = 2      2 + 2 > 3: overlap, one machine may be down
n = 3, w = 1, r = 1      fast, but reads may be old`),
        text("Old copies are repaired when a read notices them, and by a background process. Even with overlap, rare cases give old values, for example when a write succeeded only on some copies."),
        text("To tell whether one change came after another or both happened independently, each value carries version numbers, one per copy, called a version vector. If neither includes the other, they are concurrent and need merging."),
      ],
      check: {
        question: "With 5 copies, which setting guarantees that a read meets the newest confirmed write?",
        options: ["w = 2, r = 2", "w = 3, r = 3", "w = 1, r = 4", "w = 2, r = 3"],
        answer: 1,
        why: "Only 3 + 3 is larger than 5, so the two groups must share a copy.",
      },
    },
    {
      slug: "dividing-data",
      title: "Dividing data",
      summary: "Split data over machines by range or hash, avoid hot spots, keep indexes in step and move parts without a stop.",
      level: "advanced",
      minutes: 8,
      body: [
        text("When data or traffic is too much for one machine, split it. Each piece is called a partition or shard, and each has its own copies."),
        heading("Which piece does a key belong to?"),
        list(
          "By range: A to C here, D to F there, like the volumes of an encyclopedia. Range queries are easy. If the key is the time, all of today's writes hit one machine.",
          "By hash: a calculated number spreads keys evenly. Neighbouring keys end up far apart, so a range query must ask everyone.",
          "Both: hash the first part of the key and sort by the rest. All messages of one user are then together and in order of time.",
        ),
        text("One famous person can still overload one partition. Add a random number from 0 to 9 to that key, and writes spread over ten places. Every read must then collect ten pieces, so do it only for such keys."),
        heading("Indexes on other fields"),
        list(
          "Local index: each partition indexes its own data. Writing touches one place, and a search must ask all partitions. The slowest one decides the time.",
          "Global index: the index is divided by the indexed value. A search asks one place, and a write touches several, usually a moment later.",
        ),
        heading("Adding machines"),
        text("Do not calculate `hash(key) mod number_of_machines`. If ten machines become eleven, nearly every key moves. Better ways:"),
        list(
          "Many fixed partitions: create 1,000 at the start for ten machines. A new machine takes over some of them whole.",
          "Split when large: a partition that grows beyond a limit becomes two. A new, empty database starts with one, so all load is there at first.",
          "In proportion to machines: a fixed number for each machine.",
        ),
        text("Moving data loads the network. A fully automatic system may see an overloaded machine as dead and begin to move data, which makes things worse. Let a person confirm."),
        heading("Finding the right machine"),
        steps(
          "Ask any machine, and it passes the request on.",
          "Or ask a routing layer that knows the map.",
          "Or let the client know the map itself.",
        ),
        text("In every case, somebody must keep the map current. Many systems use a coordination service such as ZooKeeper or etcd. Others let the machines tell each other, called gossip."),
        note("Choose the key by your most frequent question. If nearly every request is for one customer, divide by customer."),
      ],
      check: {
        question: "Why is a timestamp a poor first key for range partitions?",
        options: ["It is too long", "All new writes go to one partition", "It cannot be sorted", "It is not unique"],
        answer: 1,
        why: "The present is always at the end, so one machine takes every write.",
      },
    },
    {
      slug: "transactions-in-depth",
      title: "Transactions in depth",
      summary: "Tell apart the anomalies of parallel work, from dirty reads to write skew, and see how each isolation level prevents them.",
      level: "advanced",
      minutes: 10,
      body: [
        text("A transaction hides a whole class of problems: crashes in the middle, and other people working at the same time. The letters ACID stand for four promises, and the meaning of the I varies most between products."),
        heading("What can go wrong"),
        list(
          "Dirty read: you see data that is not yet confirmed and may be taken back.",
          "Dirty write: you overwrite such data.",
          "Read skew: you read account A before a transfer and account B after it, and money seems to be missing.",
          "Lost update: two people read 10, both add 1, and both write 11.",
          "Write skew: a shop must keep one till open. Two cashiers both see two open tills, and each closes their own. Each step was fine, and together they break the rule.",
          "Phantom: a new row appears that would have changed your decision.",
        ),
        heading("Read committed"),
        text("You see only confirmed data and overwrite only confirmed data. The database keeps the old value for readers until the change is confirmed. This is the default in many products, and it allows read skew and lost updates."),
        heading("Snapshot isolation"),
        text("Each transaction sees the state from its beginning. The database keeps several versions of a row, and each carries the number of the transaction that wrote it. So reading and writing do not hold each other up. This is ideal for backups and long reports. Some products call it repeatable read, so read the manual."),
        heading("Against lost updates"),
        code("Three ways", `
-- 1. let the database calculate
UPDATE counter SET value = value + 1 WHERE id = 1;

-- 2. lock the row before you decide
SELECT * FROM game WHERE id = 7 FOR UPDATE;

-- 3. change only if nothing changed meanwhile
UPDATE page SET body = 'new', version = 8 WHERE id = 3 AND version = 7;`),
        heading("Against write skew"),
        text("A lock on the rows you read helps, if there are rows. When you check that something does not exist, such as a booking for a room, there is nothing to lock. A constraint in the database is the best answer if it can express your rule. Otherwise use the strictest level."),
        heading("Serializable"),
        text("The result is the same as if all transactions had run one after another. Three ways to achieve it:"),
        list(
          "Really one after another, on a single thread. Works if each is short and all data is in memory. The whole transaction is sent as a stored procedure.",
          "Two-phase locking: readers block writers and writers block readers, until the end. Correct, but slow, with frequent deadlocks.",
          "Serializable snapshot isolation: go on optimistically, watch for reads that have become outdated, and cancel at the end if needed. PostgreSQL does this. Your program must be ready to try again.",
        ),
        note("Trying a cancelled transaction again is right, but only with a limit, with a pause, and without repeating outside effects such as emails."),
      ],
      check: {
        question: "Two cashiers each check that another till is open, then both close their own. Which anomaly is this?",
        options: ["Dirty read", "Lost update", "Write skew", "Read skew"],
        answer: 2,
        why: "They read the same rows and change different ones, so no single write conflicts.",
      },
    },
    {
      slug: "clocks-failures-and-agreement",
      title: "Clocks, failures and agreement",
      summary: "Learn why a remote answer may never come, why clocks mislead, and what consensus can and cannot guarantee.",
      level: "advanced",
      minutes: 11,
      body: [
        text("On one computer, things work or fail. With many, some parts fail while others go on, and nobody can be sure which."),
        heading("No answer means nothing"),
        text("You sent a request and heard nothing. The request may be lost, waiting, or done with the answer lost. The other side may be dead or only slow. All you can do is wait for a while and decide. No waiting time is exactly right."),
        heading("Clocks"),
        list(
          "A time-of-day clock can jump, even backwards, when it is corrected. Never measure a duration with it.",
          "A monotonic clock only goes forward. Use it for durations: `System.nanoTime()` in Java. It cannot be compared between machines.",
          "Two machines may differ by many milliseconds. Ordering events by their clocks can throw away the newer one.",
        ),
        text("To order events, count them. In a Lamport clock, each message carries the highest number seen, and the receiver continues from there. The result respects cause and effect, but you learn the final order only afterwards."),
        heading("Pauses"),
        text("A program can stop for seconds, for garbage collection or because its virtual machine was moved. It wakes up and believes that no time has passed. If it held a lock with a time limit, that may have run out, and someone else has it now."),
        code("A fencing token stops the sleeper", `
lock service -> report job 1:  the lock is yours, number 7
report job 1 sleeps, and the lock expires
lock service -> report job 2:  the lock is yours, number 8
report job 2 -> storage: save, number 8     accepted
report job 1 -> storage: save, number 7     refused, 8 was already seen`),
        heading("How strong a promise?"),
        list(
          "Eventual consistency: the copies agree some day, if nobody writes.",
          "Causal consistency: nobody sees an answer before its question. The strongest promise that still works when the network is cut.",
          "Linearizability: it looks as if there were only one copy. After one person has seen the new value, nobody sees the old one. Needed for locks and unique names. It costs time on every call.",
        ),
        heading("Agreeing"),
        text("Consensus means that several machines decide on one value, all on the same one, and never change their mind. Choosing a leader and keeping a log in the same order on all machines are the same problem in disguise."),
        steps(
          "Someone asks for votes for a new, higher round number.",
          "Whoever gets a majority leads this round.",
          "Before anything counts, a majority must have stored it.",
          "Two majorities always share a member. So an old leader notices that it has been replaced.",
        ),
        text("Raft, Paxos and Zab work this way. They need a majority, so with three machines one may fail, and with five two may. A shaky network can lead to constant elections and little work."),
        heading("Two-phase commit"),
        text("To confirm one change in several databases, a coordinator first asks all: can you? If all promise, it orders the commit. If the coordinator dies in between, the others sit and hold their locks, unable to decide alone. Avoid it across services."),
        note("Do not build this yourself. Use a coordination service for leaders, locks and small settings, and keep large data out of it."),
      ],
      check: {
        question: "How many of five members may fail before a consensus group stops deciding?",
        options: ["1", "2", "3", "4"],
        answer: 1,
        why: "Three of five are a majority. With three gone, only two are left.",
      },
    },
    {
      slug: "batches-streams-and-derived-data",
      title: "Batches, streams and derived data",
      summary: "Process large files and endless events, keep caches and indexes in step from one log, and think about people.",
      level: "advanced",
      minutes: 9,
      body: [
        text("One database is rarely enough. The same facts also live in a cache, a search index and a warehouse. It helps to separate the original, called the system of record, from everything that can be calculated from it, the derived data."),
        heading("Batch"),
        text("A batch job reads a large input that does not change and writes a new output. Unix pipes show the idea: small tools, one simple format, input left alone. If a job was wrong, delete the output, repair the code and run it again."),
        steps(
          "Map: read each record and give out a key with a value.",
          "Shuffle: sort by key, and bring equal keys to the same machine.",
          "Reduce: go through all values of one key.",
        ),
        text("This is MapReduce. Joins work by giving both inputs the same key. If one side is small, load it into memory on each machine instead. For one very frequent key, spread it over several machines. Newer engines, such as Spark, keep intermediate results in memory and plan the whole job at once."),
        heading("Streams"),
        text("A stream is a batch that never ends. With a classic message queue, a message is gone after it was handled. A log keeps it, so new readers can start from the beginning."),
        heading("Keeping everything in step"),
        text("If your program writes to the database and then to the search index, two parallel writes can arrive in a different order, or the second may fail. The stores then differ for ever. Write to one place, and let the others follow its log of changes, in order."),
        text("Event sourcing goes a step further. You store what happened, such as \"seat 12 was given back\", instead of the current state. The state is calculated. You can explain every result and build new views later. Deleting personal data needs a plan, for example an own key per person that you destroy."),
        heading("Correct in the end"),
        list(
          "At least once plus safe repetition gives the effect of exactly once. Give each operation an id, from the browser to the database.",
          "Timeliness is seeing the newest. Integrity is that nothing is wrong or missing. A late statement is annoying, and a wrong one is terrible. Protect integrity first.",
          "Some rules may be broken for a moment if you can apologise. Airlines sell more seats than they have, and pay for it.",
          "Check. Read data back and compare the totals, instead of trusting that all is well.",
        ),
        heading("People in the data"),
        text("Data is about people. A model trained on unfair decisions repeats them and looks neutral. Someone refused by a machine needs a person who can listen. Collect only what you need, say why, and delete it when the purpose is gone. A useful test: would you explain this use to the person concerned, face to face?"),
      ],
      check: {
        question: "What is the safest way to keep a search index in step with a database?",
        options: ["Write to both from the application", "Let the index follow the database's log of changes", "Rebuild it once a year", "Write to the index first"],
        answer: 1,
        why: "One log gives all followers the same order, and a follower that was down simply catches up.",
      },
    },
    ...dataSystemsDetail,
  ],
  questions: [
    { id: "data-systems-1", question: "When would you choose an LSM tree over a B-tree?", answer: ["Choose it for heavy writing. It writes in order and compresses well.", "B-trees give steadier read times and simpler locking, so they suit classic transactional work. Measure with your own data."], followUp: "What happens if merging cannot keep up with the writes?" },
    { id: "data-systems-2", question: "Users sometimes do not see their own change. Why, and what do you do?", answer: ["They read from a replica that lags behind the leader.", "Read a user's own data from the leader for a short time after a change, or wait until the replica has reached the position of that write."], followUp: "What if the user changes the phone in one place and looks on a laptop?" },
    { id: "data-systems-3", question: "What does linearizable mean?", answer: ["The system behaves as if there were one copy and each operation happened at one moment. Once a new value was read, no later read returns the old one.", "It is different from serializable, which is about whole transactions and their order."], followUp: "Where would you insist on it, and where not?" },
    { id: "data-systems-4", question: "Why is a distributed lock with a time limit not enough?", answer: ["The holder may pause, for example for garbage collection, and go on after the lock has expired.", "The storage must check a rising number, the fencing token, and refuse older ones."], followUp: "What can you do if the storage cannot check tokens?" },
  ],
};
