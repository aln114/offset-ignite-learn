import { code, heading, list, text } from "../../blocks";
import type { Lesson } from "../../types";

export const kafkaDetail: Lesson[] = [
  {
    slug: "clients-in-java-step-by-step",
    title: "Clients in Java, step by step",
    summary: "Install a broker, write a producer and consumer by hand, share work within one program and avoid configuration traps.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Before using a framework, see the plain clients once."),
      heading("Start one"),
      code("With Docker", `
docker run -d --name kafka -p 9092:9092 apache/kafka:latest
docker exec kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic orders --partitions 3
docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic orders --reader-property parse.key=true --reader-property key.separator=:
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic orders --from-beginning --formatter-property print.key=true`),
      text("Old versions needed ZooKeeper beside it. Since version 4, only the broker's own controllers (KRaft) exist. Web tools such as Kafdrop or Kafka UI show topics, groups and records."),
      heading("Send"),
      code("Three ways", `
var props = new Properties();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
try (var producer = new KafkaProducer<String, String>(props)) {
    var record = new ProducerRecord<>("orders", "customer-7", "2 pens");
    producer.send(record);                                    // do not look back
    producer.send(record).get();                              // wait: slow
    producer.send(record, (meta, error) -> {                  // be told later
        if (error != null) log.error("lost", error);
    });
}`),
      text("One producer for the whole program is enough, and threads may share it."),
      heading("Receive"),
      code("The loop", `
consumer.subscribe(List.of("orders"));
try {
    while (true) {
        for (var r : consumer.poll(Duration.ofMillis(200))) handle(r);
        consumer.commitAsync();
    }
} catch (WakeupException stop) {
    // another thread called consumer.wakeup()
} finally {
    try { consumer.commitSync(); } finally { consumer.close(); }
}`),
      text("A consumer belongs to one thread. For more speed: more consumers, more partitions, or hand records to workers. With workers, keep order for each key, and save only up to the oldest unfinished one. `pause` and `resume` slow the inflow while still polling."),
      text("You can also read without a group: `assign` a partition, then `seekToBeginning`, `seek`, or find a time with `offsetsForTimes`. Then nobody shares the work."),
      heading("Order"),
      text("Within a partition, order is certain, and between partitions there is none. Equal keys go to the same partition as long as the number of partitions does not change. If two producers write the same key, nobody knows whose comes first."),
      text("Who is responsible? If the sender knows its receivers and tells them what to do, it is a command. If it only says what happened and receivers decide, it is an event. The second keeps them independent."),
      heading("Settings without tears"),
      list(
        "Unknown names only produce a warning, so a typing mistake goes unnoticed. Use constants such as `ConsumerConfig.GROUP_ID_CONFIG`, and refuse unknown names at the start.",
        "Order: what is set for one client, broker or topic wins over the general default. Broker settings are partly changeable while running: for one broker, for all, or only in the file.",
        "Do not copy settings. Ask of each what it protects.",
        "`linger.ms`, `batch.size`, `compression.type`: batches of records with the same shape shrink well. `zstd` is small, `lz4` quick.",
      ),
    ],
    check: {
      question: "A second thread should stop a consumer that waits in `poll`. What does it call?",
      options: ["`close()`", "`wakeup()`", "`commitSync()`", "`interrupt` on the broker"],
      answer: 1,
      why: "`wakeup` is the one method that another thread may call safely.",
    },
  },
  {
    slug: "sizing-replication-and-retention-in-detail",
    title: "Sizing, copies and retention in detail",
    summary: "Calculate partitions and disks, move copies safely, combine deletion with compaction, and set quotas.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Most decisions come from three figures: how much per second, how long to keep, how many copies."),
      heading("A calculation"),
      code("Example", `
10 MB/s, 7 days, 3 copies
10 * 86,400 * 7 * 3 = 18.1 TB, plus 30 % reserve = about 24 TB
partitions: goal 100 MB/s; one consumer manages 10 MB/s  ->  at least 10`),
      text("More partitions allow more at once and cost files, memory and time when a broker fails. Adding some later mixes up keys, and removing is not possible. So begin with a little more."),
      text("Disks: sequential writing suits even simple ones, but fast disks lower delays. Much memory helps as cache. `vm.swappiness=1`, XFS, `noatime`, many open files, G1 for garbage collection. Keep brokers in different racks (`broker.rack`)."),
      heading("Copies"),
      list(
        "3 copies, `min.insync.replicas=2`, `acks=all`. Then one can fail without loss or stop.",
        "\"In sync\" is a copy that has caught up in the last 30 seconds (`replica.lag.time.max.ms`). Readers see only what all of these have: up to the high-water mark.",
        "`unclean.leader.election.enable=false`: better stop than lose.",
        "After failures, leaders sit unevenly. The preferred election returns them to the first in the list.",
        "Changing the number of copies or emptying a broker: write a plan as JSON, `kafka-reassign-partitions.sh --execute --throttle 50000000`, then `--verify`, which also removes the brake.",
      ),
      heading("On disk"),
      text("A partition consists of segments: `.log`, `.index` (position), `.timeindex`. Only closed ones can be deleted, so data may stay longer than expected. `segment.bytes` or `segment.ms` closes them."),
      list(
        "`retention.ms`, `retention.bytes` (for each partition).",
        "`cleanup.policy=compact`: the last value of each key stays. An empty value is a tombstone, and deletes the key after `delete.retention.ms`. The active segment is never compacted.",
        "`compact,delete`: the newest per key, but not for ever.",
        "Old segments can move to cheap object storage (tiered storage).",
      ),
      heading("Groups"),
      text("A coordinator on a broker keeps the members, and one consumer, the leader, shares partitions. Ways: range (neighbours together, can be uneven), round robin (even), sticky, cooperative (only moved ones pause). Newer versions let the broker decide. `group.instance.id` makes a member permanent, so that a short restart does not cause a new sharing. Heartbeats show that it lives (`session.timeout.ms`), and `max.poll.interval.ms` that it gets on."),
      text("An expelled consumer may still be working. What it writes outside can collide with its successor. Use a growing number or steps that may be repeated."),
      heading("Quotas"),
      text("Limits for bytes in, bytes out and share of time, for each user, client or both. The most exact one wins. The broker does not refuse. It answers later. You see it in `produce-throttle-time-avg`. If it waits too long, the buffer fills up, and `send` blocks up to `max.block.ms`."),
      heading("How clients find it"),
      text("A client asks one known address and gets the list of all brokers with the addresses they advertise. If it receives `localhost`, it works only on that computer. Give two listeners, one inside and one outside:"),
      code("Inside and outside", `
listeners=INTERNAL://:29092,EXTERNAL://:9092
advertised.listeners=INTERNAL://kafka:29092,EXTERNAL://localhost:9092
listener.security.protocol.map=INTERNAL:PLAINTEXT,EXTERNAL:PLAINTEXT
inter.broker.listener.name=INTERNAL`),
    ],
    check: {
      question: "3 copies, `min.insync.replicas=2`, `acks=all`. Two brokers fail. What happens?",
      options: ["Data is lost", "Writing is refused until a second copy is back", "Everything goes on", "The topic is deleted"],
      answer: 1,
      why: "Only one copy is in sync. Kafka protects you by saying no.",
    },
  },
  {
    slug: "admin-tests-and-measurements",
    title: "Administration, tests and measurements",
    summary: "Create topics from a program, test clients without a cluster, connect with a login, and watch the right figures.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Your program can do nearly everything that the command line can."),
      heading("AdminClient"),
      code("Create a topic if it is missing", `
try (Admin admin = Admin.create(Map.of("bootstrap.servers", "localhost:9092"))) {
    if (!admin.listTopics().names().get().contains("orders")) {
        var topic = new NewTopic("orders", 6, (short) 3).configs(Map.of("min.insync.replicas", "2"));
        admin.createTopics(List.of(topic)).all().get();
    }
}`),
      text("All answers are futures, and the cluster may need a moment until all brokers know the change. The same client describes topics, changes settings (`incrementalAlterConfigs`), lists groups, moves their offsets (only while the group is stopped), deletes old records and starts leader elections."),
      text("Read the lag of a group: end offset minus saved offset, for each partition."),
      heading("Tests without a cluster"),
      list(
        "`MockProducer` remembers what was sent. `completeNext()` and `errorNext(...)` play success and failure.",
        "`MockConsumer` gets records that you add by hand.",
        "`TopologyTestDriver` runs a Kafka Streams program in memory: put records in, read results, move the clock.",
        "For administration code, test against a real broker in a container.",
      ),
      text("Also test the cluster itself before you trust it: change the leader, restart brokers one after another, cut a client off, and count sent and received records."),
      heading("Login"),
      code("User and password over an encrypted line", `
security.protocol=SASL_SSL
sasl.mechanism=SCRAM-SHA-512
sasl.jaas.config=org.apache.kafka.common.security.scram.ScramLoginModule required username="shop" password="...";
ssl.truststore.location=/etc/kafka/truststore.p12`),
      text("JAAS is Java's way of describing a login. Mechanisms: PLAIN, SCRAM (stored as a salted hash), GSSAPI for Kerberos, OAUTHBEARER for tokens. A keystore holds your own key and certificate, and a truststore holds those you trust. With `keytool`, you create both. With mutual TLS, the certificate itself is the login."),
      text("Rules name who, may or may not, what, on which object: `kafka-acls.sh --add --allow-principal User:shop --consumer --topic orders --group mail`. Super users pass everything."),
      heading("What to measure"),
      text("Values come by JMX, and exporters pass them on."),
      list(
        "Brokers: under-replicated partitions (must be 0), offline partitions, active controllers (exactly 1), idle share of handler threads (above 20 %), bytes in and out, time of requests at the 99th percentile split into waiting, local, remote and sending.",
        "Producers: `record-error-rate`, `request-latency-avg`, `batch-size-avg`, `produce-throttle-time-avg`.",
        "Consumers: `records-lag-max`, `fetch-rate`, rebalances. Better measure lag from outside too, because a dead consumer reports nothing.",
      ),
      heading("Connect in short"),
      text("A connector describes the job, tasks do it, workers run both, converters turn bytes into data, and small transformations change single records. Settings travel by REST: `POST /connectors`. Between data centres, MirrorMaker 2 runs as such connectors and also translates offsets."),
    ],
    check: {
      question: "The `active controllers` figure of the cluster is 2. What does this mean?",
      options: ["All is well, one is a reserve", "Something is wrong, two brokers believe they lead", "Two topics exist", "Two groups are active"],
      answer: 1,
      why: "There must always be exactly one. The older one has to be stopped.",
    },
  },
];
