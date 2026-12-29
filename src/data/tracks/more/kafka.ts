import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const kafkaMore: Lesson[] = [
  {
    slug: "inside-the-brokers",
    title: "Inside the brokers",
    summary: "Follow a record through leaders, followers and files on disk, and see why Kafka is fast and what happens when a broker fails.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A broker is one Kafka server, and a cluster is a group of them. You can use Kafka without knowing its inside, but faults and settings make sense only with this picture."),
      heading("Leaders and followers"),
      text("Each partition has several copies, called replicas, on different brokers. One is the leader. Producers write to it, and consumers normally read from it. The others are followers, which keep asking the leader for new records."),
      text("Followers that keep up form the in-sync replicas, or ISR. One that falls behind for longer than `replica.lag.time.max.ms`, 30 seconds by default, leaves the group. A record counts as committed when every in-sync replica has it, and consumers see only committed records. The end of the committed part is called the high watermark."),
      heading("The controller"),
      text("One broker role, the controller, watches the others. When a leader disappears, the controller names an in-sync follower as the new leader. Since version 4.0, the controllers store their data in Kafka itself, with a method called KRaft. Older clusters used a separate system, ZooKeeper, and many guides still describe it."),
      text("If no in-sync replica is left, there are two choices. Wait for one to return, or accept a copy that is behind and lose records. The second is unclean leader election, which is off by default."),
      heading("How a request is handled"),
      steps(
        "A network thread reads the request and puts it in a queue.",
        "A worker thread writes to or reads from the partition.",
        "A write with `acks=all` waits in a holding area, called purgatory, until the followers have it.",
        "A read may also wait there until enough data has arrived. This is long polling, and it saves empty round trips.",
      ),
      text("Clients ask any broker for metadata, which says who leads which partition. If they ask the wrong one, they get an error and refresh their list."),
      heading("On disk"),
      text("A partition is a folder of segment files. Kafka only appends to the last one. A small index next to each segment helps to find an offset, and another one helps to find a time."),
      list(
        "Writing in order is quick even on simple disks.",
        "Kafka leaves caching to the operating system, which keeps recent data in free memory.",
        "Records go from the file to the network without being copied through the program, which is called zero copy. Encryption with TLS prevents this shortcut.",
        "Batches stay compressed from producer to consumer.",
      ),
      heading("Deleting old data"),
      list(
        "Delete: whole old segments go after `retention.ms` or beyond `retention.bytes`. The size applies to each partition. The active segment is never deleted, so a quiet topic can keep data longer than you expect.",
        "Compact: keep at least the latest record for each key. This suits current states, such as a customer's address. A record with an empty value, called a tombstone, removes the key after a while.",
        "Both together: compact, and also drop what is very old.",
      ),
      note("Tiered storage moves old segments to cheap object storage, while recent ones stay on the brokers. It makes long retention affordable."),
    ],
    check: {
      question: "When can a consumer read a new record?",
      options: ["As soon as the leader has it", "When all in-sync replicas have it", "After one second", "When the segment is closed"],
      answer: 1,
      why: "Only committed records are shown. Otherwise a consumer could see a record that vanishes with the leader.",
    },
  },
  {
    slug: "tuning-producers",
    title: "Tuning producers",
    summary: "Understand batching, compression, partitioners, serializers and the time limits that decide how long a send may take.",
    level: "advanced",
    minutes: 8,
    body: [
      text("A producer that sends each record alone spends most of its time on overhead. This lesson shows what happens between `send` and the broker, and which settings are worth changing."),
      heading("The path of a record"),
      steps(
        "Interceptors may look at or change the record.",
        "Serializers turn the key and the value into bytes.",
        "The partitioner picks a partition. With a key, it uses a hash of the key. Without one, it fills a batch for one partition and then moves on.",
        "The record joins a batch in memory.",
        "A background thread sends full batches to the leaders.",
      ),
      code("Three ways to send", `
producer.send(record);                         // fire and forget: errors go unnoticed

producer.send(record, (meta, error) -> {       // usual: react when the answer arrives
    if (error != null) log.error("Not stored: {}", record.key(), error);
});

producer.send(record).get();                   // wait each time: safe and slow`),
      text("The callback runs on the producer's own thread, so keep it short. One producer can be shared by many threads. Close it at the end, or the last batches are lost."),
      heading("Batches"),
      list(
        "`batch.size`: the largest size of a batch in bytes, 16 KB by default.",
        "`linger.ms`: how long to wait for more records. Since version 4.0 the default is 5 milliseconds. A little waiting often makes the whole system quicker.",
        "`compression.type`: `lz4` and `zstd` are good choices. Whole batches are compressed, so larger ones shrink better.",
        "`buffer.memory`: when it is full, `send` blocks for up to `max.block.ms`.",
      ),
      heading("How long can it take?"),
      text("`delivery.timeout.ms`, two minutes by default, limits the whole time from `send` to success or final failure, including all retries. Set this instead of counting retries. `request.timeout.ms` limits one attempt."),
      text("With `enable.idempotence=true`, the default, the broker recognises repeats and keeps the order, even with five requests under way."),
      heading("Keys and hot partitions"),
      text("If one customer creates half of all records, one partition does half of the work. You can write your own partitioner to spread that customer, but then you lose the order for it. Adding partitions later changes which partition a key belongs to, so plan the number early."),
      heading("Bytes and headers"),
      text("Use a serializer with a schema, such as Avro, Protobuf or JSON Schema, together with a registry. Headers are small named values beside the record, useful for a trace id or the source. The body stays untouched."),
      note("Kafka is not made for large records. The limit is about 1 MB by default. Put a video in object storage and send its address."),
    ],
    check: {
      question: "Which setting limits the total time for a send, including retries?",
      options: ["`linger.ms`", "`request.timeout.ms`", "`delivery.timeout.ms`", "`batch.size`"],
      answer: 2,
      why: "It covers waiting, sending and every retry. When it runs out, the callback gets the error.",
    },
  },
  {
    slug: "the-poll-loop",
    title: "The poll loop",
    summary: "Write a consumer that commits at the right time, stays in its group, handles rebalances and stops cleanly.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Spring hides the consumer loop from you. When a consumer drops out of its group again and again, you need to know what happens underneath."),
      code("The heart of every consumer", `
consumer.subscribe(List.of("orders"), new ConsumerRebalanceListener() {
    public void onPartitionsRevoked(Collection<TopicPartition> parts) {
        consumer.commitSync(done);              // save our place before we lose them
    }
    public void onPartitionsAssigned(Collection<TopicPartition> parts) { }
});
try {
    while (true) {
        for (var record : consumer.poll(Duration.ofMillis(200))) {
            handle(record);
            done.put(new TopicPartition(record.topic(), record.partition()),
                     new OffsetAndMetadata(record.offset() + 1));  // the next one to read
        }
        consumer.commitAsync(Map.copyOf(done), null);
    }
} catch (WakeupException stop) {
    // another thread called consumer.wakeup() to end the loop
} finally {
    try { consumer.commitSync(done); } finally { consumer.close(); }
}`),
      text("A consumer belongs to one thread. Only `wakeup()` may be called from another."),
      heading("Two signs of life"),
      list(
        "Heartbeats: a background thread sends them. If they stop for `session.timeout.ms`, the group assumes a crash.",
        "Polling: if your code takes longer than `max.poll.interval.ms`, five minutes by default, between two polls, the consumer leaves the group. The process lives, but it seems stuck.",
      ),
      text("If handling is slow, fetch fewer records with `max.poll.records` or do the slow part elsewhere. You can also `pause` partitions and keep polling, which keeps the membership alive."),
      heading("Saving your place"),
      list(
        "Automatic commits save the position every five seconds, during a poll. Records may be handled twice after a crash.",
        "`commitSync` waits and retries. `commitAsync` does not wait and does not retry, because a later commit may already be done.",
        "A usual mix is async in the loop and sync at the end.",
        "If your results go to a database, you can store the offset there in the same transaction, and use `seek` after a restart.",
      ),
      heading("Sharing partitions"),
      text("When members come or go, partitions are handed out again. The range and round-robin strategies differ in how evenly they spread. The sticky one changes as little as possible. In the cooperative version, consumers keep working on partitions that do not move."),
      text("Version 4 adds a newer protocol, `group.protocol=consumer`, in which the broker plans the assignment. A fixed `group.instance.id` lets a member restart quickly without any redistribution."),
      heading("Where to begin"),
      text("`auto.offset.reset` matters only if the group has no saved position. `latest` starts with new records, and `earliest` reads everything that is kept. A consumer without a group can use `assign` to pick partitions itself."),
      note("If a rebalance happens every few minutes, first check how long one batch takes. Slow handling is the most common cause."),
    ],
    check: {
      question: "A consumer handles one batch for ten minutes with default settings. What happens?",
      options: ["Nothing", "It is removed from the group", "The broker stops", "The topic is deleted"],
      answer: 1,
      why: "It did not poll within `max.poll.interval.ms`, so its partitions go to someone else.",
    },
  },
  {
    slug: "transactions-and-exactly-once",
    title: "Transactions and exactly once",
    summary: "See what exactly-once really covers, how transactions tie reading and writing together, and where the promise ends.",
    level: "advanced",
    minutes: 7,
    body: [
      text("\"Exactly once\" sounds like magic. In Kafka it means something precise: read from a topic, calculate and write to a topic, so that the result looks as if each record was processed one time."),
      heading("First part: no doubles from retries"),
      text("An idempotent producer gets an id and numbers its records in each partition. If a broker sees the same number again, it does not store it twice. This works for one producer in one session. It does not notice if your program sends the same order twice."),
      heading("Second part: all or nothing"),
      text("A transaction groups writes to several partitions with the saved positions of the consumer. Either all become visible, or none do."),
      code("Read, calculate, write", `
producer.initTransactions();                       // uses transactional.id
while (running) {
    var records = consumer.poll(Duration.ofMillis(200));
    if (records.isEmpty()) continue;
    producer.beginTransaction();
    try {
        for (var record : records) producer.send(calculate(record));
        producer.sendOffsetsToTransaction(nextOffsets(records), consumer.groupMetadata());
        producer.commitTransaction();
    } catch (ProducerFencedException e) {
        throw e;                                   // another copy took over: stop
    } catch (KafkaException e) {
        producer.abortTransaction();
        resetToLastCommitted(consumer);            // read the same records again
    }
}`),
      text("Consumers of the result need `isolation.level=read_committed`. Otherwise they also see records of cancelled transactions."),
      heading("The zombie problem"),
      text("A process may freeze, get replaced and then wake up and go on writing. The `transactional.id` stays the same across restarts. When a new process registers with it, the broker refuses the old one. This is called fencing."),
      heading("Behind the scenes"),
      text("A coordinator on a broker keeps the state of each transaction in an internal topic. At the end it writes a marker into every partition involved. Readers wait before the first open transaction, so a very long one delays them."),
      heading("What it does not cover"),
      list(
        "An email or a call to a payment provider cannot be taken back.",
        "A database is outside the transaction. Use a unique key, or store the offset with the data.",
        "Copying to a second cluster is outside as well.",
      ),
      text("The cost per transaction hardly depends on its size, so put more records into each one. Kafka Streams gives you all of this with one setting, `processing.guarantee=exactly_once_v2`."),
      note("For many systems, \"at least once\" with handling that is safe to repeat is simpler and just as good. Choose transactions for pipelines that go from Kafka to Kafka."),
    ],
    check: {
      question: "Your consumer sends an email inside a Kafka transaction, which is then aborted. What happens to the email?",
      options: ["It is recalled", "It has still been sent", "Kafka sends it later", "It is marked as spam"],
      answer: 1,
      why: "Transactions cover Kafka's own topics and offsets, and nothing outside.",
    },
  },
  {
    slug: "stream-processing",
    title: "Stream processing",
    summary: "Count, join and window endless data, tell event time from processing time, and build a first Kafka Streams program.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A report at night looks at a finished day. Stream processing calculates while the data arrives, and the data never ends."),
      heading("Three kinds of time"),
      list(
        "Event time: when it happened, for example when the customer paid. Usually the right one.",
        "Log append time: when the broker stored it.",
        "Processing time: when your program saw it. It changes with every delay and rerun.",
      ),
      heading("Streams and tables"),
      text("A stream is a list of changes, and a table is the current state. Your bank statement is a stream, and your balance is a table. Play the changes from the start and you get the table. Record every change to the table and you get the stream."),
      heading("Windows"),
      text("To count \"per five minutes\", you need borders."),
      list(
        "Tumbling windows follow each other without overlap.",
        "Hopping windows overlap: the last five minutes, calculated every minute.",
        "Session windows end after a pause in activity.",
      ),
      text("Records arrive late, for example from a phone that was in a tunnel. A grace period says how long a window still accepts them. After that they are dropped, so choose it on purpose."),
      heading("A first program"),
      code("Payments per shop and five minutes", `
StreamsBuilder builder = new StreamsBuilder();
builder.stream("payments", Consumed.with(Serdes.String(), paymentSerde))
       .filter((shop, payment) -> payment.cents() > 0)
       .groupByKey(Grouped.with(Serdes.String(), paymentSerde))
       .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(5), Duration.ofMinutes(1)))
       .count(Materialized.as("payments-per-shop"))
       .toStream((window, count) -> window.key() + "@" + window.window().startTime())
       .to("payment-counts", Produced.with(Serdes.String(), Serdes.Long()));
new KafkaStreams(builder.build(), settings).start();`),
      text("Kafka Streams is a library, so this is an ordinary Java program. Start it several times and the copies share the partitions. Counts live in a local store, and each change is also written to a topic. If one copy dies, another rebuilds its store from there."),
      heading("Common shapes"),
      list(
        "One record at a time: filter or convert. No memory needed.",
        "Local state: sums per key. All records of a key must reach the same copy.",
        "Repartition: change the key, write to a new topic, continue with a second step.",
        "Enrich: join a stream with a table, such as clicks with customer data. Keep the table locally instead of asking a database for every click.",
        "Join two streams: match a search with a click within a few seconds.",
        "Reprocess: run a new version from the start into a new topic, compare, then switch.",
      ),
      text("For joins, both topics need the same key and the same number of partitions."),
      heading("Which tool?"),
      text("Kafka Streams suits a Java service whose data is already in Kafka. Flink suits large jobs with many sources, and it needs its own cluster. For simple conversions, a plain consumer is enough."),
    ],
    check: {
      question: "A phone was offline for ten minutes and then sends its clicks. Which time puts them in the right window?",
      options: ["Processing time", "Event time", "Log append time", "The broker's start time"],
      answer: 1,
      why: "Event time says when the click happened, whatever the delay was.",
    },
  },
  {
    slug: "connect-and-mirroring",
    title: "Connect and mirroring",
    summary: "Move data between Kafka and other systems with ready-made connectors, and copy topics between clusters.",
    level: "advanced",
    minutes: 8,
    body: [
      text("Most companies need the same bridges: database to Kafka, Kafka to storage, Kafka to search. Kafka Connect runs them, so that you write settings and no code."),
      heading("The parts"),
      list(
        "A worker is a process that runs connectors. Several workers share the work and take over when one fails.",
        "A connector knows one kind of system and splits the job into tasks.",
        "A source brings data in, and a sink takes it out.",
        "A converter turns records into bytes, for example as Avro or JSON.",
        "A transform makes small changes on the way, such as masking a field.",
      ),
      code("Send this to the Connect REST API", `
{
  "name": "orders-to-search",
  "config": {
    "connector.class": "io.aiven.kafka.connect.opensearch.OpensearchSinkConnector",
    "topics": "orders",
    "connection.url": "https://search.example:9200",
    "tasks.max": "3",
    "errors.tolerance": "all",
    "errors.deadletterqueue.topic.name": "orders-to-search-failed"
  }
}`),
      text("Change data capture reads the database's own log and turns every change into an event. Debezium is a well-known set of connectors for it. It sees deletes too, and it does not load the tables with queries."),
      heading("Before you build a pipeline"),
      list(
        "How fresh must the data be, and how much arrives at peak times?",
        "May records be lost or doubled?",
        "Who changes the format, and how do readers learn about it?",
        "Clean up early or late? If you throw fields away at the start, nobody can use them later. Keep raw data where the law allows it.",
        "Which passwords does it need, and where do personal data end up?",
      ),
      text("Use Connect for systems you do not control. Use a producer or consumer when you can change the application yourself."),
      heading("More than one cluster"),
      text("Reasons for several clusters are distance, disasters, laws about where data may be stored, and moving to the cloud."),
      list(
        "Hub and spoke: each region has a cluster, and a central one collects everything.",
        "Active-active: users write in every region. You must handle conflicts and stop records from being copied in circles.",
        "Active-standby: a second cluster waits for a disaster. Simple, but test the switch, or it will fail when needed.",
        "Stretched: one cluster over three nearby data centres. No copying, but the connections must be fast.",
      ),
      text("Copying is normally asynchronous, so the last few records can be lost in a disaster. Agree on two numbers: how much data you may lose, called the recovery point, and how long you may be down, the recovery time."),
      text("MirrorMaker 2 runs on Connect and copies topics, settings and permissions. It also translates consumer positions, because offsets differ between clusters. By default it adds the name of the source cluster to a topic, which prevents circles. Run it near the target cluster."),
    ],
    check: {
      question: "What does change data capture read?",
      options: ["The application's log file", "The database's log of changes", "All tables every minute", "The browser history"],
      answer: 1,
      why: "The database already records each change in order. Reading that log catches everything, including deletes.",
    },
  },
  {
    slug: "securing-kafka",
    title: "Securing Kafka",
    summary: "Encrypt traffic, prove who a client is, allow only what it needs, and stop one client from starving the rest.",
    level: "advanced",
    minutes: 8,
    body: [
      text("A new Kafka installation trusts everybody who can reach it. That is fine on your computer and nowhere else."),
      heading("How clients find the brokers"),
      text("A client starts with one or two addresses, the bootstrap servers. A broker answers with a list of all brokers and the addresses they advertise. From then on, the client uses those. This is the reason for a famous puzzle: the first connection works, and the next one goes to `localhost` and fails."),
      code("One address for each kind of visitor", `
listeners=INTERNAL://0.0.0.0:9092,EXTERNAL://0.0.0.0:9094
advertised.listeners=INTERNAL://kafka-1:9092,EXTERNAL://kafka-1.example.com:9094
listener.security.protocol.map=INTERNAL:SASL_SSL,EXTERNAL:SASL_SSL
inter.broker.listener.name=INTERNAL`),
      text("`listeners` says where the broker listens, and `advertised.listeners` says what it tells clients. In Docker, containers need the container's name, and programs on your computer need `localhost`. So you need two listeners."),
      heading("Four protocols"),
      list(
        "`PLAINTEXT`: no protection.",
        "`SSL`: encryption, and clients can prove themselves with a certificate.",
        "`SASL_PLAINTEXT`: a login without encryption. Avoid it.",
        "`SASL_SSL`: a login over an encrypted connection. The usual choice.",
      ),
      heading("Who are you?"),
      list(
        "SCRAM: user name and password, stored as salted hashes. New users need no restart.",
        "PLAIN: a simple password check. Only over TLS, and better connected to a real user store.",
        "OAUTHBEARER: short-lived tokens from an identity provider.",
        "GSSAPI: Kerberos, common in older company networks.",
        "Mutual TLS: a certificate for each client.",
      ),
      heading("What may you do?"),
      text("Access rules are called ACLs. Each says that a user may or may not do something with a resource. A denial beats a permission. Without a matching rule, access is refused, once an authorizer is switched on."),
      code("A consumer needs the topic and its group", `
kafka-acls.sh --bootstrap-server kafka-1:9092 --command-config admin.properties \\
  --add --allow-principal User:billing \\
  --operation Read --topic orders --group billing`),
      heading("Fair shares"),
      text("A quota limits the bytes per second, or the share of processing time, for a user or client. The broker does not return an error. It delays answers until the client is back within its limit. Watch the throttle time in the client's metrics, or this looks like a mysterious slowness."),
      heading("The rest of the house"),
      list(
        "Kafka does not encrypt its files. Use encrypted disks, or let producers encrypt sensitive fields.",
        "Keep passwords out of plain settings files, with a configuration provider that reads a secret store.",
        "Close the ports of brokers and controllers to everyone who does not need them.",
        "Write refused access to a log, and look at it.",
      ),
    ],
    check: {
      question: "The first connection works, then the client tries `localhost:9092` on another machine and fails. Which setting is wrong?",
      options: ["`listeners`", "`advertised.listeners`", "`acks`", "`group.id`"],
      answer: 1,
      why: "The broker tells clients the advertised address, and `localhost` means the client itself.",
    },
  },
  {
    slug: "running-and-watching-kafka",
    title: "Running and watching Kafka",
    summary: "Use the command line tools, move partitions safely, and watch the few numbers that show whether a cluster is healthy.",
    level: "advanced",
    minutes: 8,
    body: [
      text("Someone has to create topics, answer \"why is it slow?\" and add brokers without stopping anything."),
      heading("Tools on the command line"),
      code("The ones you use every week", `
kafka-topics.sh --bootstrap-server k1:9092 --create --topic orders \\
  --partitions 6 --replication-factor 3 --config min.insync.replicas=2
kafka-topics.sh --bootstrap-server k1:9092 --describe --under-replicated-partitions
kafka-configs.sh --bootstrap-server k1:9092 --alter --entity-type topics \\
  --entity-name orders --add-config retention.ms=259200000
kafka-consumer-groups.sh --bootstrap-server k1:9092 --describe --group billing
kafka-consumer-groups.sh --bootstrap-server k1:9092 --group billing --topic orders \\
  --reset-offsets --to-datetime 2026-03-01T00:00:00.000 --dry-run
kafka-console-consumer.sh --bootstrap-server k1:9092 --topic orders \\
  --from-beginning --max-messages 5 --formatter-property print.key=true`),
      text("A reset works only while the group is stopped. Replace `--dry-run` with `--execute` after reading the plan. In Java, the `Admin` client does the same jobs. Its calls return futures, and changes reach all brokers a moment later."),
      heading("Settings at three levels"),
      text("A topic's own setting beats the broker's, and that beats the built-in default. Many can be changed while the cluster runs. Partitions can be added but never removed."),
      heading("How large?"),
      list(
        "Partitions: divide the wanted throughput by what one consumer manages, and add some room.",
        "Disk: data per day, times days kept, times replicas, plus a reserve.",
        "Memory: mostly for the operating system's cache. Kafka's own heap can stay small.",
        "Network: every byte goes out again for each replica and each group.",
      ),
      heading("Moving partitions"),
      text("A new broker gets no old partitions by itself. `kafka-reassign-partitions.sh` makes a plan, carries it out and verifies it. Set a limit on the copying speed, or it takes the network away from your users. Move everything off a broker before you switch it off for good."),
      heading("What to watch"),
      list(
        "Under-replicated partitions: should be zero. One broker with many points at that broker. Changing numbers on all of them point at overload.",
        "Offline partitions: must be zero. Nobody can read or write them.",
        "Active controllers: exactly one in the cluster.",
        "Idle time of the request handlers: below 20 percent is a warning.",
        "Bytes in and out per broker, and an even spread of leaders.",
        "Free disk space. A full disk stops the broker.",
      ),
      heading("From the user's side"),
      text("Lag is how many records a group is behind. A steady lag is harmless, and a growing one means that readers cannot keep up. Measure it from outside, because a crashed consumer reports nothing. Producers should watch their error rate and the time of a request."),
      text("The best check sends a small record every few seconds and reads it back. It notices what single numbers miss."),
      note("Test reliability before you need it. Stop a broker, stop a leader, restart them all one by one, and watch whether records are lost or doubled."),
    ],
    check: {
      question: "Which value should always be zero?",
      options: ["Bytes in", "Consumer lag", "Offline partitions", "Active controllers"],
      answer: 2,
      why: "An offline partition has no leader, so nobody can use it.",
    },
  },
];
