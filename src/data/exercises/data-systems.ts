import type { ExerciseSet } from "../types";

export const dataSystems: ExerciseSet = {
  "models-and-query-languages": [
    {
      task: "Which model fits: blog post with its comments; friends of friends of friends; bookkeeping?",
      answer: "A document, with comments apart if there may be thousands; a graph; tables.",
    },
    {
      task: "Write \"Tom knows Asha, and Asha works at Orbit\" as triples.",
      answer: "`(tom, knows, asha)`, `(asha, worksAt, orbit)`.",
    },
    {
      task: "Find all places inside \"India\" from a table `place(id, name, parent_id)`.",
      answer: "`with recursive x as (select id, name from place where name = 'India' union all select p.id, p.name from place p join x on p.parent_id = x.id) select * from x`.",
    },
  ],
  "warehouses-columns-and-encodings": [
    {
      task: "Design a star for ticket sales of a cinema. Name the grain, three dimensions and two numbers.",
      answer: "One row per ticket sold. Dimensions: film, hall, date and time. Numbers: price paid and discount.",
    },
    {
      task: "The column `status` has values A A A A B B A A. Write it with counts.",
      answer: "4 x A, 2 x B, 2 x A. Sorted, it would be 6 x A, 2 x B.",
    },
    {
      task: "You add a required field without a default to an Avro schema. What breaks?",
      answer: "New code cannot read old data, because it knows no value for the field.",
    },
  ],
  "replication-and-partitions-in-detail": [
    {
      task: "Counters: write 1 has {a:2, b:1}, write 2 has {a:2, b:3}, write 3 has {a:3, b:1}. Compare them.",
      answer: "2 is newer than 1. 3 is newer than 1. 2 and 3 happened independently, so keep both.",
    },
    {
      task: "4 machines, key hash 14. Where is it with `mod 4`, and with 5 machines? What does this show?",
      answer: "14 mod 4 = 2 and 14 mod 5 = 4. It would move, as would about four fifths of all keys.",
    },
    {
      task: "A shopping cart exists twice after a conflict: {milk, eggs} and {milk, flour}. How do you merge, and what about a removed item?",
      answer: "The union: milk, eggs, flour. A removed item would return, so store a mark \"removed\" with it.",
    },
  ],
  "isolation-consistency-and-consensus": [
    {
      task: "Two lifeguards watch a pool. Each checks \"are there two?\" and then goes home. Which fault is this, and name two repairs.",
      answer: "Write skew. Use serializable isolation, or lock both rows with `select ... for update` before checking.",
    },
    {
      task: "7 machines agree by majority. How many may fail? Is 8 better?",
      answer: "3 of 7. With 8, the majority is 5, so also 3. Even numbers bring nothing.",
    },
    {
      task: "Linearizable or not: A writes x = 1, finished. Then B reads 1. Then C reads 0.",
      answer: "Not linearizable, because C goes back after B has seen the new value.",
    },
  ],
  "batch-and-stream-details": [
    {
      task: "Events at 10:01, 10:04, 10:07, 10:12. Count them in tumbling windows of 5 minutes, and in sessions with a pause of 4 minutes.",
      answer: "10:00 to 10:05: 2, 10:05 to 10:10: 1, 10:10 to 10:15: 1. Sessions: the first three belong together (gaps of 3), then a gap of 5, so the last is alone.",
    },
    {
      task: "A phone was offline and sends events two days later. Its clock is 5 minutes fast. How can you estimate the true time?",
      answer: "Compare the sending time by the device with the arrival at the server. The difference is about the clock error. Subtract it from the event time.",
    },
    {
      task: "Say in one sentence why the user's device should create the request number.",
      answer: "Only then does a repeated click or a repeated send carry the same number, so the last step can recognise it.",
    },
  ],
  "time-order-and-the-shape-of-systems": [
    {
      task: "Join a table of 2 billion clicks with 200 countries. Which method?",
      answer: "Broadcast hash. The countries fit into memory everywhere, and the clicks need not move.",
    },
    {
      task: "Give a rule for \"same time\" decisions with a shared shopping list, and name its weakness.",
      answer: "Join both lists. Weakness: something removed on one device comes back unless removals are recorded too.",
    },
  ],
  "names-and-numbers-of-data-systems": [
    {
      task: "How many failures do 7 nodes with consensus survive?",
      answer: "More than half of 7 is 4, so 3 may fail.",
    },
    {
      task: "A counter as a CRDT: node A has {A:3, B:1}, node B has {A:2, B:4}. Join them. What is the count?",
      answer: "Take the larger value for each node: {A:3, B:4}. The count is 7.",
    },
  ],
  "what-good-data-systems-promise": [
    {
      task: "Times: 10, 12, 11, 13, 900 ms. Average and median? Which is more honest?",
      answer: "189 and 12. The median tells the usual, and a high percentile the bad case.",
    },
    {
      task: "One page needs 10 calls, and each is slow in 1 % of cases. How often is the page slow?",
      answer: "1 - 0.99^10 = about 10 %.",
    },
  ],
  "how-databases-store-data": [
    {
      task: "LSM or B-tree: very many writes; many single readings with short, even times?",
      answer: "LSM, B-tree.",
    },
    {
      task: "Join two sorted files `a:1 c:3` and `a:9 b:2`, the second one newer.",
      answer: "`a:9 b:2 c:3`.",
    },
  ],
  "formats-that-survive-change": [
    {
      task: "New code writes a new field, and old code reads. Which compatibility is needed?",
      answer: "Forward: old code ignores what it does not know.",
    },
    {
      task: "Why both directions during a rolling update?",
      answer: "Old and new versions run side by side and read each other's data.",
    },
  ],
  "keeping-copies": [
    {
      task: "The leader fails, and the copy is 2 seconds behind. What can be lost?",
      answer: "The confirmed writes of the last 2 seconds, if copying is asynchronous.",
    },
    {
      task: "One leader, several, or none: a notes app that works offline?",
      answer: "Several: each device is like a leader, and conflicts must be merged.",
    },
  ],
  "dividing-data": [
    {
      task: "The key is the date, and you divide by range. What happens today?",
      answer: "All writes go to one piece. Put for example the sensor's number in front.",
    },
    {
      task: "Find all red cars with a local second index over 10 pieces. How many are asked?",
      answer: "All 10.",
    },
  ],
  "transactions-in-depth": [
    {
      task: "Two people each add 1 to a counter at 5 and both write 6. What is this called, and how do you prevent it?",
      answer: "A lost update. `set n = n + 1` in one statement.",
    },
    {
      task: "A report reads balances while a transfer runs, and 100 is missing. Which isolation helps?",
      answer: "Snapshot isolation: it sees one fixed moment.",
    },
  ],
  "clocks-failures-and-agreement": [
    {
      task: "No answer after 5 seconds. What three things may have happened?",
      answer: "The request was lost, the other side is slow or dead, or the answer was lost.",
    },
    {
      task: "How many of 5 must agree for a majority?",
      answer: "3.",
    },
  ],
  "batches-streams-and-derived-data": [
    {
      task: "Search index, cache and database get their data from your program one after another. What goes wrong?",
      answer: "If one step fails or the order differs, they disagree. Let the two others follow the database's log.",
    },
    {
      task: "Batch or stream: monthly bill; fraud warning?",
      answer: "Batch, stream.",
    },
  ],
};
