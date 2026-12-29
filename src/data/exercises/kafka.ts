import type { ExerciseSet } from "../types";

export const kafka: ExerciseSet = {
  "clients-in-java-step-by-step": [
    {
      task: "A topic has 6 partitions. How many consumers of a group can work at once? What do numbers 7 and 8 do?",
      answer: "6. The others wait and take over when one fails.",
    },
    {
      task: "Write in a few lines how to read again everything since yesterday noon.",
      answer: "For each assigned partition, put the time into a map, call `offsetsForTimes`, then `seek` to each result. If there is none, go to the end.",
    },
    {
      task: "Records for the same order arrive in the wrong order. Name three possible causes.",
      answer: "No key or different keys, the number of partitions was changed, or several worker threads handle them side by side.",
    },
  ],
  "sizing-replication-and-retention-in-detail": [
    {
      task: "5 MB/s, 3 days, 3 copies. How much space without reserve?",
      answer: "5 * 86,400 * 3 * 3 = 3,888,000 MB, about 3.9 TB.",
    },
    {
      task: "A compacted topic has in order: a=1, b=1, a=2, b=empty, c=1. What remains in the end?",
      answer: "a=2 and c=1. b disappears after the waiting time for its tombstone.",
    },
    {
      task: "Your program runs in Docker, connects, and then reports that `localhost:9092` cannot be reached. Why?",
      answer: "The broker advertises `localhost`, and inside the container that is the container itself. Advertise the name `kafka` for clients in the Docker network.",
    },
  ],
  "admin-tests-and-measurements": [
    {
      task: "How do you test that your service handles a failed `send`?",
      answer: "`new MockProducer<>(false, new StringSerializer(), new StringSerializer())`, call your method, then `producer.errorNext(new TimeoutException())`, and check what your code does.",
    },
    {
      task: "End offsets are 120 and 300, saved ones 100 and 300. What is the lag?",
      answer: "20 and 0, so 20 in total.",
    },
    {
      task: "Set the group `mail` back to the beginning. What is the order of steps?",
      answer: "Stop all members, then `kafka-consumer-groups.sh ... --group mail --topic orders --reset-offsets --to-earliest --execute`, start again. First try with `--dry-run`.",
    },
  ],
  "logs-partitions-and-keys": [
    {
      task: "Events of one customer must stay in order. Which key do you choose?",
      answer: "The customer's number. The same key goes to the same partition, and order holds there.",
    },
    {
      task: "80 % of events belong to one customer. What happens, and what can you do?",
      answer: "One partition is overloaded. Use a finer key, such as customer and account, if order is only needed there.",
    },
  ],
  "producing-without-losing-records": [
    {
      task: "Which settings do you use for payments, and which for clicks?",
      answer: "Payments: `acks=all`, idempotent, three copies with at least two in sync. Clicks: perhaps `acks=1` and large batches.",
    },
    {
      task: "`send` returns without an error. Is the record safe?",
      answer: "Not yet. It lies in the buffer. The callback or the `Future` tells you.",
    },
  ],
  "consumer-groups-and-offsets": [
    {
      task: "4 partitions and a group with 3 consumers. How are they shared? What if a second group comes?",
      answer: "2, 1, 1. The second group receives everything once more, independently.",
    },
    {
      task: "The program saves the position first and then works. What happens in a crash between? And the other way round?",
      answer: "A record is lost. In the other order, it is handled twice.",
    },
  ],
  "when-a-record-keeps-failing": [
    {
      task: "Sort: broken JSON; database down for a moment; customer does not exist yet.",
      answer: "Never succeeds, so put it aside; retry with pauses; retry a few times later, then put it aside.",
    },
    {
      task: "What do you store with a record in the dead letter topic?",
      answer: "Original topic, partition, offset, key, error text, time and number of attempts.",
    },
  ],
  "kafka-in-a-spring-boot-service": [
    {
      task: "Write a listener for the topic `orders` with the group `mail` and three threads.",
      answer: "`@KafkaListener(topics = \"orders\", groupId = \"mail\", concurrency = \"3\") void on(OrderPlaced event) { ... }`. It needs at least three partitions.",
    },
    {
      task: "How do you test it without a real cluster?",
      answer: "With a Kafka container in the test. Send a record, and wait until the expected effect is there.",
    },
  ],
  "changing-events-safely": [
    {
      task: "You add the field `currency`. Which rule makes this safe in both directions?",
      answer: "Give it a default. Old readers ignore it, and new readers of old events use the default.",
    },
    {
      task: "The type of `amount` changes from number to text. What do you do?",
      answer: "Do not change it. Add a new field `amountText` or a new topic, move all readers, then retire the old one.",
    },
  ],
  "choosing-a-messaging-platform": [
    {
      task: "Choose log or queue: resize pictures; feed five systems with the same events; rebuild a view from the past.",
      answer: "Queue, log, log.",
    },
    {
      task: "What makes an event useful for teams you do not know?",
      answer: "A clear name in the past tense, an id, a time, a described schema and an owner.",
    },
  ],
  "inside-the-brokers": [
    {
      task: "Three copies, and the leader fails. Who may take over?",
      answer: "One that is in sync. The controller chooses and tells the others.",
    },
    {
      task: "Why can Kafka be quick although it writes to disk?",
      answer: "It appends in order, in batches, uses the system's file cache, and sends data on without copying it through the program.",
    },
  ],
  "tuning-producers": [
    {
      task: "Many small records are slow. Which three settings do you try?",
      answer: "`linger.ms` 5 to 50, larger `batch.size`, and `compression.type`.",
    },
    {
      task: "Calculate: 1,000 records per second of 1 KB for a partition, and `linger.ms=20`. How large is a batch?",
      answer: "About 20 records or 20 KB.",
    },
  ],
  "the-poll-loop": [
    {
      task: "Handling one record takes 2 seconds, and `poll` returns 500. The limit between polls is 5 minutes. What happens?",
      answer: "1,000 seconds are longer than 300, so the consumer is thrown out. Take fewer than 150 at once, or work in another way.",
    },
    {
      task: "A new group should read old data, too. Which setting?",
      answer: "`auto.offset.reset=earliest`. It only counts when no position has been saved.",
    },
  ],
  "transactions-and-exactly-once": [
    {
      task: "Does a Kafka transaction protect against charging a card twice at another company?",
      answer: "No. It covers only Kafka. Send that company a number for recognising repeats.",
    },
    {
      task: "What does a reader see without `read_committed`?",
      answer: "Also records of transactions that were cancelled.",
    },
  ],
  "stream-processing": [
    {
      task: "Count orders per minute with late events up to 30 seconds. Which window and which setting?",
      answer: "A tumbling window of 1 minute by event time, with a grace period of 30 seconds.",
    },
    {
      task: "Orders shall get the customer's name from another topic. Which join?",
      answer: "Stream with table, both with the customer's number as key.",
    },
  ],
  "connect-and-mirroring": [
    {
      task: "You want new database rows in Kafka. Your own program or a connector?",
      answer: "A connector that reads the database's log. It handles restarts, positions and speed.",
    },
    {
      task: "Two data centres copy the topic `orders` to each other. How do you avoid a circle?",
      answer: "Copies get a prefix, such as `mumbai.orders`, and are not copied again.",
    },
  ],
  "securing-kafka": [
    {
      task: "Which three rights does a consumer need?",
      answer: "Read on the topic, read on the group, and permission to describe them.",
    },
    {
      task: "Encryption is on, but everyone may read. What is missing?",
      answer: "Authentication and access rules. Encryption only protects the way.",
    },
  ],
  "running-and-watching-kafka": [
    {
      task: "Find how far the group `mail` lags behind.",
      answer: "`kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group mail`, column `LAG`.",
    },
    {
      task: "\"Under-replicated partitions\" is above zero. What do you check?",
      answer: "Is a broker down, is a disk full, is the network slow?",
    },
  ],
};
