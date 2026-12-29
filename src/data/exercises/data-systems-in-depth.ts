import type { ExerciseSet } from "../types";

export const dataSystemsInDepth: ExerciseSet = {
  "the-smallest-real-database": [
    {
      task: "Measure the search without a map. Write a function `slow(key)` that starts at place 0, goes from record to record with `read_at`, and returns the last value of the key.",
      answer: "Start with `place, found = 0, None`. Then loop `while record := db.read_at(place):`, set `found = record[1]` if `record[0] == key`, and go on with `place = record[2]`. In the test it needed 84 ms for 100,000 records and grew with the file, while the map needed the same time for any size.",
    },
    {
      task: "Reading the whole file at each start becomes slow with a large file. How can you start quicker?",
      answer: "Save the dictionary to a second file from time to time, together with the place up to which it is valid. At the start, load it and read only the records after that place. The saved map is derived data. If it is lost or damaged, you still have the slow way.",
    },
    {
      task: "Compaction as written stops all other work. How could a real engine go on writing meanwhile?",
      answer: "It cuts the log into several files, called segments. Only the newest is written to. The older ones never change, so a background thread can merge them, while reads go on using the old ones. When the merged file is ready, the reads switch over and the old files are deleted.",
    },
  ],
  "waiting-time-measured-honestly": [
    {
      task: "Change `service` so that no request is heavy, but all take 11.9 ms. Compare the p99 at 79 percent load.",
      answer: "The average is the same, but the p99 drops a lot, because the long blocks disappear. Not only the load decides about waiting, but also how unequal the requests are. This is why it helps to send heavy reports to another machine than quick lookups.",
    },
    {
      task: "A colleague reports: \"The new version has an average of 40 ms instead of 60.\" What do you ask?",
      answer: "At which load? What are p50, p95 and p99? Was the load generator waiting for answers? And who has the slow requests: often it is the customers with the most data, and they may be the most important ones.",
    },
    {
      task: "A page needs 30 calls in parallel. At most 5 percent of the pages may meet a slow one. Which percentile of a single call must be fine?",
      answer: "The chance that all 30 are fine is the single chance multiplied by itself 30 times. It must be 0.95, so the single chance must be about 0.9983. So you must look at the p99.8 of a single call and not at the p95.",
    },
  ],
  "documents-and-tables-on-trial": [
    {
      task: "Write a query that finds all guides whose document still has the old form with `name`.",
      answer: "`select id from guide_doc where doc ? 'name';` The operator `?` asks whether a key exists. Such a query is how you find out whether you may remove the code for the old form.",
    },
    {
      task: "A shop stores the price inside each order document, as a copy of the product price. A colleague says that this is a duplicate and must go. Is that right?",
      answer: "No. The price at the time of the order is its own fact and must not change when the product changes. It only looks like a duplicate. A copy is a problem when both should always be equal.",
    },
    {
      task: "A chat stores all messages of a room in one document. What happens after a year, and what do you change?",
      answer: "Each new message rewrites the whole growing document, and two people who write at the same time get into each other's way. Give each message its own row or document with the room number and a time.",
    },
  ],
  "any-number-of-steps": [
    {
      task: "Change the first query so that it returns how many steps each place is away from Europe.",
      answer: "Add a second column: begin with `select 'europe', 0` and go on with `select place.id, part_of.steps + 1`. Attention: with a circle, the rows now differ in the number, so `union` no longer stops it. Add `where part_of.steps < 20` or use `cycle`.",
    },
    {
      task: "Add a rule to the Datalog program: two people are neighbours if both work within the same place directly around their town.",
      answer: "`((\"near\", \"P\", \"Q\", \"Y\"), [(\"works\", \"P\", \"S\"), (\"inside\", \"S\", \"Y\"), (\"works\", \"Q\", \"T\"), (\"inside\", \"T\", \"Y\")])`. It also says that everybody is near themselves, because P and Q may be the same person. Real Datalog has a comparison \"is not equal\" for this.",
    },
    {
      task: "Why did older databases, in which programs followed pointers from record to record, disappear?",
      answer: "The path was fixed in the program. If the data was arranged differently, or the question was new, somebody had to write the path anew. With a declarative query, the database chooses the path, and an improved database makes old queries quicker.",
    },
  ],
  "sorted-files-and-bloom-filters": [
    {
      task: "Add a method `scan(first, last)` that returns all keys in a range.",
      answer: "Take the sorted items of the memtable as the newest input and all files from new to old, and give them to `merge`. Skip keys below `first`, stop after `last`, and leave out entries whose value is `None`. To begin quickly, use the sparse index of each file to jump near `first`. This question was impossible with the store from lesson one.",
    },
    {
      task: "A colleague changes `merge` so that it drops every deletion mark at once, to save space. What goes wrong?",
      answer: "A merge of the newest files drops the mark for a key, while an older file, which did not take part, still holds the old value. After the merge the read finds that value, and the deleted record is back. The mark may go only when no older file can contain the key.",
    },
    {
      task: "Our log is cut to zero after each flush. In which order must a safe engine do things here?",
      answer: "First write the sorted file completely and make sure with `fsync` that it is on the disk. Then note in a small list that this file now belongs to the store. Only then empty the log. If it is done the other way round, a crash in between loses the memtable. Our short program leaves out two things: it does not call `fsync`, and it does not read the log and the files again at the start. Both are good exercises.",
    },
  ],
  "columns-squeezed-by-hand": [
    {
      task: "Two reports are common: one filters by day, the other by harbour. Your system keeps two copies of all data. What do you do?",
      answer: "Sort one copy by day and the other by harbour. Both contain all rows, so each can replace the other after a failure, and each report reads the copy that is sorted for it. The price is that every new block must be sorted twice.",
    },
    {
      task: "Calculate how many bytes the bitmaps for a column with 3 values and 400,000 rows need, and how many for a column with 50,000 values.",
      answer: "One bit for each row and value. With 3 values: 3 times 400,000 bits, or 150,000 bytes. With 50,000 values: 2.5 billion bytes, far more than the column itself. Such bitmaps are almost only zeros, so they must be compressed, or you use another method.",
    },
    {
      task: "Why is `select *` a bad habit on a column store?",
      answer: "It forces the system to read every column and to put the rows together again. The whole advantage was to read only few columns. Name the columns that you need.",
    },
  ],
  "a-record-in-bytes-by-hand": [
    {
      task: "How many bytes does the number 1,000,000 need as a varint?",
      answer: "Seven bits per byte: 2 bytes reach up to 16,383 and 3 bytes up to 2,097,151. So 3 bytes. Check it with `len(varint(1_000_000))`.",
    },
    {
      task: "Why do people give the numbers 1 to 15 to the most frequent fields?",
      answer: "The key is the number times 8 plus the kind. Up to number 15 this is at most 127 and fits into one byte. From 16 on, every key needs two bytes in every record.",
    },
    {
      task: "Extend `encode` and `decode` for a field that may appear several times, such as phone numbers.",
      answer: "Write the same key once for each element. When reading, append to a list instead of replacing the value. An old program that expects only one value simply keeps the last one. For lists of numbers, real Protocol Buffers uses a packed form: one key, one length, and then all numbers.",
    },
  ],
  "writer-schema-and-reader-schema": [
    {
      task: "Your messages have been in a topic for 30 days, and any reader may start again from the beginning. Which direction of compatibility do you need, and against how many versions?",
      answer: "Backward compatibility, and not only with the last version but with all versions of the last 30 days. Checking each step only against the one before is not enough: a field with a default may be removed in step 2 and come back with another type in step 3. In registries, this check is usually called \"transitive\".",
    },
    {
      task: "Extend `can_read` so that it also checks types, and allow a reader with type `text` for a writer with type `int`.",
      answer: "For each field of the reader, look for the writer's field with the same name or an alias. If there is one, accept it if the types are equal or if the pair (writer int, reader text) is in a small set of allowed pairs. The function `read` must then convert the number to text. If there is none, a default is needed.",
    },
    {
      task: "A team converts all old rows to the newest form with each release. Is this a good idea?",
      answer: "Rarely. It is expensive for large tables and dangerous if something goes wrong in the middle. Reading old forms with a default costs almost nothing. But when you make a complete copy anyway, for example for a warehouse, write the copy in the newest form.",
    },
  ],
  "a-follower-that-lags": [
    {
      task: "Your followers are used for reading by a search robot, too. Which of the three promises does the robot need?",
      answer: "None of them for a normal page. It writes nothing, and a page from one minute ago is good enough. This is why it is useful to decide for each kind of reader and not once for the whole system.",
    },
    {
      task: "A follower was switched off for two days. What can happen when it comes back, and how do you prevent it?",
      answer: "It asks for the log from its last position. The leader may have deleted that part, because it keeps only a limited amount. Then the follower must be created again. A replication slot makes the leader keep everything the follower still needs. But then the leader's disk can fill up if the follower never returns, so set `max_slot_wal_keep_size` as well.",
    },
    {
      task: "Why does the leader send its log and not the SQL commands?",
      answer: "A command such as `insert ... values (now(), random())` would give another result on each server, and so would commands with triggers or without a fixed order. The log contains the results. The disadvantage: this kind of log fits only the same major version. For an update between versions, there is logical replication, which sends changed rows.",
    },
  ],
  "when-the-leader-changes": [
    {
      task: "Write a query that finds the tickets that will be lost, before you run `pg_rewind`.",
      answer: "Take a list from each server, for example with `psql -p 5432 -Atc \"select id, holder from ticket order by id\" > old.txt` and the same for port 5433, and compare them with `diff old.txt new.txt`. Rows that only the old leader has will disappear. For large tables, use a column with the time of the change and compare only the time after the cut.",
    },
    {
      task: "Your monitoring sends a heartbeat every second and declares the leader dead after 2 missing ones. Every night at 2:00, when the backup runs, a failover happens. What do you change?",
      answer: "The leader is alive but slow. Measure how long the longest pauses are in normal operation, and set the limit clearly above it, for example 10 to 30 seconds. Also move the backup to a follower or limit its speed.",
    },
    {
      task: "Would two synchronous followers have prevented the split brain?",
      answer: "They would have prevented the damage. Without an answer from a follower, the old leader cannot confirm Vera's and Lars's tickets, so nobody is promised anything. But both servers would still think that they lead. The old one must be shut out in any case.",
    },
  ],
  "quorums-under-the-magnifier": [
    {
      task: "Change 0.7 to 0.95 in the simulation, so the other copies are nearly always reached. What happens to `w = 1, r = 1`?",
      answer: "The old answers drop from about 20 percent to about 3 percent: two of three copies lag in 5 percent of the cases, so 2/3 of 5 percent. In a healthy data centre, weak settings look perfect. The problems show themselves only when the network is bad, so test exactly then.",
    },
    {
      task: "Your data lives in two cities with three copies each. A write should not wait for the other city. What do you choose?",
      answer: "A quorum within the city: 2 of the 3 local copies confirm, and the other city gets the write in the background. Readers in the same city see new values. Readers in the other city may see old ones for some time, and if a whole city is lost, its last writes are lost, too.",
    },
    {
      task: "A client gets the answer \"write failed\" and shows the user an error. The user looks again and sees the new value. Explain it.",
      answer: "Fewer than `w` copies confirmed, but at least one has stored the value. \"Failed\" here means \"unknown\". The client should repeat the same write with the same version or id, so that the result becomes certain.",
    },
  ],
  "carts-that-merge": [
    {
      task: "Two people change the title of the same document offline. Which of the three methods from this lesson do you use?",
      answer: "Keep both and show them to a person. A title cannot be joined sensibly, and taking the later one loses work without telling anybody. For the text of the document, there are data types that merge single letters, and ready libraries for them.",
    },
    {
      task: "A counter of likes is a single number that each copy increases and then sends to the others. Why does it go wrong?",
      answer: "Suppose that both copies have 7 and each adds 1. Both send 8. With \"the larger one wins\", the result is 8 and not 9. If each sends \"plus 1\" instead, a message that arrives twice counts twice. The counter with one part for each copy solves both problems.",
    },
    {
      task: "Change `Bag` so that removing wins over adding at the same time. What becomes difficult?",
      answer: "Then a removal must also hit additions that it has not seen. So you would mark the thing itself and not the single adding. But afterwards nobody can ever add a tent again, unless each new adding is able to say \"I know about this removal\". You need a version for each thing, and must compare what was seen, as our first server did.",
    },
  ],
  "splitting-with-a-plan": [
    {
      task: "A chat system divides by the number of the chat room and sorts by time. Which question is cheap, and which is expensive?",
      answer: "\"The last 50 messages in this room\" is cheap: one partition, one short read in order. \"All messages of one person in all rooms\" is expensive, because it must ask all partitions. If it is needed often, keep a second list that is divided by person.",
    },
    {
      task: "You salt a hot key with only 10 numbers and use 10 partitions. Try it. Is the load spread over all ten?",
      answer: "Usually not. The hash of `boat000#00` to `boat000#09` falls on ten places at random, and some partitions get two or three of them while others get none. With 100 numbers, the spread is better, and reading costs more.",
    },
    {
      task: "A global index is updated a moment later. A program paints a boat and immediately searches for red boats. What do you advise?",
      answer: "Do not use the search as a check of its own change. The program knows what it has written and can add it to the list it shows. For everybody else, a delay of a moment is fine. If a rule depends on the search, such as \"at most three red boats\", this index is the wrong basis.",
    },
  ],
  "row-versions-you-can-see": [
    {
      task: "In the model, `put` does not check for a lost update. Add the check.",
      answer: "In `put`, before ending the old version `r`, look at `r[3]`. If it is set and that writer has not failed, somebody has already ended the version that I still see. If the writer is not me, raise an error, and the caller must begin again. PostgreSQL does the same, but if the other one is still running, it waits first to see whether it commits.",
    },
    {
      task: "Find out who holds old versions in your database.",
      answer: "`select pid, state, xact_start, left(query, 40) from pg_stat_activity where xact_start is not null order by xact_start limit 5;` The oldest entry is the suspect, especially if its state is `idle in transaction`. Replication slots and prepared transactions can also hold old versions.",
    },
    {
      task: "Transaction numbers in PostgreSQL have 32 bits, so about 4 billion exist. What must happen before they run out?",
      answer: "Very old versions are marked as \"visible to everybody\", which is called freezing. After that, their number is not needed any more and can be used again. `vacuum` does this too. If it is blocked for a very long time, the database warns and at last refuses new writes to protect your data.",
    },
  ],
  "write-skew-in-four-runs": [
    {
      task: "A user may have at most three open orders. The program counts and then inserts. Name two protections.",
      answer: "Lock the row of the user with `select ... from customer where id = 5 for update` before counting. This row always exists, so the two requests wait for each other. Or run the transaction as `serializable` with a retry loop. Locking the orders is not enough, because the fourth order does not exist yet.",
    },
    {
      task: "Run the program 20 times in the serializable mode. Is it always the same person who gets 40001? What does this mean for a test?",
      answer: "No, it changed between my runs. A test must therefore not check who wins. It must check the rule: exactly one is still on duty.",
    },
    {
      task: "Some databases run all transactions one after another on one thread. Write skew cannot happen there. Why does this not work for everybody?",
      answer: "Each transaction must be very short, or all others wait. So it may not wait for a user or a network, and the whole work must be sent to the database as one procedure. The data should be in memory. And one processor core is the limit, unless the data can be divided so that most transactions touch only one part.",
    },
  ],
  "clocks-leases-and-frozen-programs": [
    {
      task: "Your lease lasts 30 seconds, and the clocks of two machines differ by up to 2 seconds. When may the second machine take over?",
      answer: "Not before 32 seconds, and the first should stop at 28 seconds. Better: the lock service alone measures the time, and the machines only ask it. This removes the difference between the clocks, but not the danger of a pause. The token stays necessary.",
    },
    {
      task: "Measure how evenly your own program runs. Write a loop that sleeps 1 ms and notes the longest time between two rounds.",
      answer: "`last = time.monotonic()`, then in the loop `time.sleep(0.001); now = time.monotonic(); worst = max(worst, now - last); last = now`. Start other heavy programs meanwhile. You will see pauses of many milliseconds on a normal computer, without any fault.",
    },
    {
      task: "Ids of a well-known kind consist of a time, a machine number and a counter. Can you use them to find out which of two events caused the other?",
      answer: "No. On one machine, a larger id is newer, as long as the clock does not jump back. Between two machines, the order is only as exact as their clocks. The answer to a message can have a smaller id than the message itself.",
    },
  ],
  "does-it-look-like-one-copy": [
    {
      task: "Add a story in which two readers overlap with a write and see different values, and the result is still linearizable.",
      answer: "Mia writes from 0 to 9. Ida reads \"empty\" from 1 to 4, and Ben reads \"goal\" from 2 to 3. The two reads overlap, so Ida may stand before the write and Ben after it. If Ida had begun only at 3.5, it would be forbidden.",
    },
    {
      task: "Extend the checker with an operation `cas`, \"change it from X to Y only if it is X\".",
      answer: "Give `Op` a value such as the pair (X, Y) and note whether it succeeded. In `search`, a successful `cas` is only allowed if the present value is X, and the value after it is Y. A refused one is only allowed if the present value is not X. With this operation, you can test whether a lock can have two owners.",
    },
    {
      task: "Why must the times in the history come from one clock?",
      answer: "The rule \"this ended before that began\" compares times of different clients. If the clocks differ by 5 ms, the checker may report mistakes that never happened or miss real ones. In our test, all threads use the same monotonic clock of one machine.",
    },
  ],
  "a-promise-that-blocks": [
    {
      task: "Move the line that writes the decision behind the call of `finish`. Which crash is now dangerous?",
      answer: "A crash between the two databases in `finish`. The harbour has committed, the island is still prepared, and the file is empty. `recover` finds no decision and rolls the island back. Fuel has disappeared. So the decision must be on the disk before anybody hears of it.",
    },
    {
      task: "Why does `finish` first check whether the prepared transaction still exists?",
      answer: "It may be called again after a crash in phase 2, when one database is already done. A second `commit prepared` for the same name would be an error. With the check, `finish` can be repeated as often as needed. This property is called idempotent.",
    },
    {
      task: "Someone suggests: \"The databases could ask each other when the coordinator is away.\" When does this help, and when not?",
      answer: "It helps if one of them knows the decision or has never promised. Then the others can follow. If all have promised and none knows the decision, they are stuck as before, because the coordinator may have decided just before it died.",
    },
  ],
  "one-log-decides": [
    {
      task: "Change the play so that B also receives `x=2` before A dies. What happens then?",
      answer: "Now A and B have it, so a majority, and `add` calls it committed. C cannot become leader, since B refuses its vote: C's log is shorter. Only B can win the next election, and it carries `x=2` on. This shows why the comparison of the logs in `vote` is necessary.",
    },
    {
      task: "Why does nobody need a log for \"which colour should the button have for this user\"?",
      answer: "Only one person changes this value, and if two devices disagree for a second, nobody is harmed. Agreement costs a trip to other machines for every write. Keep it for things that exist only once.",
    },
    {
      task: "A team runs five voting machines, three of them in the same building. What happens when this building loses power?",
      answer: "Two are left, no majority, so nothing can be decided. The five machines survive two single failures, but not this one. With three places and the division 2, 2, 1, every single place can fail.",
    },
  ],
  "joining-files-larger-than-memory": [
    {
      task: "Change the job so that rides of unknown bikes are not dropped silently.",
      answer: "In the merge join, count and write out each ride for which `bike != key`, for example to a file `unknown.txt`. Also take care when the bike file ends before the rides, because `next(bikes)` then raises `StopIteration`. Stop the job if more than, say, 1 percent are unknown, because then something is wrong with the input.",
    },
    {
      task: "You want the longest ride of each person, and the names of the persons. In which order do you group and join?",
      answer: "Group first. It turns millions of rides into one row for each person, and the join with the names is then small. Reducing data early is the most useful habit in batch work.",
    },
    {
      task: "Why is it useful to sort the bike record before the rides of the same bike when both are sent to a worker?",
      answer: "Then the worker reads the town first, remembers this one value, and handles all rides as they come. If the bike came last, the worker would have to keep all its rides in memory, and with a popular bike this may be impossible.",
    },
  ],
  "two-writes-or-one-log": [
    {
      task: "Your log keeps everything for ever and becomes too large. What may be deleted?",
      answer: "For a follower that needs only the last state, the newest entry for each key is enough. Older entries for the same key can go. This is called log compaction. Deletion marks must stay long enough for all followers to see them. If the entries tell a story, such as \"seat given back\", you cannot shorten the log in this way without losing the story.",
    },
    {
      task: "A cache is updated from the log. For a short time it shows old prices. How would you explain to a shop owner that this is not wrong?",
      answer: "The price in the cache is late, but it will be corrected by itself. Nothing is lost, and nothing is invented. At the moment of buying, the program checks the price in the database. Late is a small problem as long as the decision uses the original.",
    },
    {
      task: "Change `Search` so that a program error in `change` can be repaired later.",
      answer: "Do not repair the data. Correct the program, create a new `Search` with empty contents, let it read a snapshot and then the log, compare a few words, and switch the readers over. The faulty one is then deleted.",
    },
  ],
  "money-without-a-common-transaction": [
    {
      task: "In our program, Ana does not hear why an order was refused. Extend `apply`.",
      answer: "In both cases, put a message with the result into the output, such as `{\"id\": op[\"id\"] + \"/result\", \"kind\": \"result\", \"ok\": False}`. The phone waits for the message with its number. If the order comes again, the result must be the same, so store it next to the number in `done` and send it again.",
    },
    {
      task: "Where must the number of the request be created: in the browser, in the web server or in the database?",
      answer: "In the browser, or at the latest when the form is delivered. If the web server creates it when the request arrives, then two presses get two numbers, and the protection is gone.",
    },
    {
      task: "The set `done` grows for ever. When may you delete old numbers?",
      answer: "When a repetition can no longer arrive. Decide on a limit, for example 7 days, reject older orders, and delete numbers after 8 days. Without the rejection, a very late repetition would be executed again.",
    },
  ],
  "people-behind-the-rows": [
    {
      task: "A shop shows more expensive products to people with expensive phones. Find a feedback loop.",
      answer: "These people see fewer cheap products, so they buy fewer cheap products. The data then says that they prefer expensive ones, and the rule becomes stronger. A small part of visitors with random suggestions would show whether the assumption is true.",
    },
    {
      task: "Look at a table in one of your projects. Find one column about people that nobody has read for a year. What do you do?",
      answer: "Ask for its purpose. If there is none, stop collecting it first, then delete the old values, also in copies and reports. Write down the decision. Often such a column exists only because somebody thought that it might be useful one day.",
    },
    {
      task: "Your team stores for each search what a person was shown. Name one good reason and one danger, and a compromise.",
      answer: "Good: you can explain and improve the results, and find errors. Danger: searches tell very private things, such as illnesses. Compromise: keep the full entries for a short time, for example 30 days, then keep only counts without persons.",
    },
  ],
};
