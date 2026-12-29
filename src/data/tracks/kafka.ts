import { code, heading, list, note, text } from "../blocks";
import type { Track } from "../types";
import { kafkaMore } from "./more/kafka";
import { kafkaDetail } from "./detail/kafka";

export const kafka: Track = {
  id: "kafka",
  title: "Kafka",
  description: "Logs, partitions and offsets, from sending the first record to handling the one that keeps failing.",
  lessons: [
    {
      slug: "logs-partitions-and-keys",
      title: "Logs, partitions and keys",
      summary: "Learn how Kafka stores records, why ordering exists only inside a partition, and how a key picks the partition.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Kafka keeps records in logs. New records go on the end and existing ones never change. Reading does not remove anything, so many applications can read the same log at their own pace."),
        heading("Partitions"),
        text("A topic is split into partitions, and each partition is its own log. Every record gets a number called an offset, which is its position in that partition. Partitions can sit on different brokers, so a topic can grow beyond one machine."),
        note("Kafka keeps order inside a partition only. Across the whole topic there is no promised order."),
        heading("Keys decide the partition"),
        text("When a record has a key, the producer hashes it and uses the result to choose a partition. The same key always lands in the same partition, so everything about one order stays in sequence."),
        code("Sending with a key", `
producer.send(new ProducerRecord<>("shipments", order.id(), event));`),
        list(
          "Pick a key that matches the ordering you need. For order events, that is the order id.",
          "Avoid keys where one value dominates. If half your traffic shares a key, one partition does half the work.",
          "Without a key, the producer fills a batch for one partition and then moves to another. That is efficient, but gives no ordering between related records.",
        ),
        text("Adding partitions later changes the result of the hash calculation, so existing keys may move. Choose a partition count with some room to grow. You can watch this happen in the partition lab."),
      ],
      check: {
        question: "You need all events for one customer to be processed in order. What do you do?",
        options: ["Use a single broker", "Use the customer id as the record key", "Add a timestamp to each record", "Turn on compression"],
        answer: 1,
        why: "One key maps to one partition, and a partition is the only place where Kafka keeps order.",
      },
    },
    {
      slug: "producing-without-losing-records",
      title: "Producing without losing records",
      summary: "Understand acknowledgements, in-sync replicas and idempotent producers, and which settings keep your data safe.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("Each partition has one leader and some followers that copy it. Followers that keep up are called in-sync replicas. If the leader fails, one of them takes over."),
        heading("What counts as sent"),
        list(
          "`acks=0`: do not wait. Records can vanish without a trace.",
          "`acks=1`: the leader has it. It is lost if the leader dies before a follower copies it.",
          "`acks=all`: every in-sync replica has it. This is the default.",
        ),
        text("On its own, `acks=all` has a gap. If only the leader is still in sync, then \"all\" means one copy. Set `min.insync.replicas` to 2 on a topic with three replicas and Kafka refuses the write instead of accepting a weak one."),
        code("A safe starting point", `
# topic
replication.factor=3
min.insync.replicas=2

# producer (both are defaults in current versions)
acks=all
enable.idempotence=true`),
        heading("Retries without duplicates"),
        text("Suppose the broker stores a record but its reply is lost. The producer sends again. With idempotence on, each record carries a producer id and a sequence number, so the broker recognises the repeat and stores it once."),
        text("This covers the producer's own retries. If your application calls `send` twice for the same event, Kafka sees two different records."),
        note("`send` returns before the record is stored. Check the returned future or pass a callback, or you will never learn that a send failed."),
      ],
      check: {
        question: "A topic has three replicas and min.insync.replicas=2. Two brokers go down. What happens to a write with acks=all?",
        options: ["It succeeds with one copy", "It is rejected until another replica is back in sync", "It is stored on the client", "The topic is deleted"],
        answer: 1,
        why: "Only one in-sync replica remains, which is below the minimum, so Kafka chooses safety over accepting the write.",
      },
    },
    {
      slug: "consumer-groups-and-offsets",
      title: "Consumer groups and offsets",
      summary: "See how a group shares partitions, what committing an offset means, and where duplicates come from.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("Consumers with the same group id share the work. Kafka gives each partition to exactly one member of the group. With six partitions and three consumers, each gets two. A seventh consumer would have nothing to do."),
        text("Groups do not affect each other. Billing and analytics can read the same topic, each with its own place in the log."),
        heading("Your place in the log"),
        text("A group records its progress by committing an offset: the position of the next record to read. After a restart, it continues from there. The moment you commit decides what happens in a crash."),
        list(
          "Commit before processing: a crash skips records. This is called at most once.",
          "Commit after processing: a crash repeats records. This is called at least once, and is the usual choice.",
        ),
        code("Process first, commit second", `
while (running) {
    var records = consumer.poll(Duration.ofMillis(500));
    for (var record : records) {
        shipping.handle(record.value());   // must be safe to repeat
    }
    consumer.commitSync();
}`),
        text("This loop needs `enable.auto.commit=false`, because background commits are on by default. Make `handle` safe to repeat by storing the ids it has processed, or by writing in a way that gives the same result twice."),
        heading("Rebalances"),
        text("When a consumer joins, leaves or goes quiet, partitions are handed out again. A consumer that spends too long on one batch is treated as gone, and its records are given to someone else while it is still working on them. Keep batches small enough to finish within `max.poll.interval.ms`."),
        note("Watch consumer lag: the distance between the end of the log and the committed offset. Steady lag is fine. Growing lag means you are falling behind."),
      ],
      check: {
        question: "A topic has four partitions and a group has six consumers. How many are idle?",
        options: ["None", "One", "Two", "Four"],
        answer: 2,
        why: "Each partition goes to one member of the group, so four consumers work and two wait.",
      },
    },
    {
      slug: "when-a-record-keeps-failing",
      title: "When a record keeps failing",
      summary: "Handle bad records with retries and a dead letter topic, so that one of them cannot block a whole partition.",
      level: "advanced",
      minutes: 8,
      body: [
        text("A partition is read in order. If record 41 always throws an exception and you never move past it, record 42 waits forever. This is often called a poison record."),
        heading("Two kinds of failure"),
        list(
          "Temporary: the database was briefly unavailable. Trying again will help.",
          "Permanent: the JSON is malformed or a required field is missing. Trying again will never help.",
        ),
        text("Retry the first kind a few times with a growing delay. Send the second kind straight to a dead letter topic, which is an ordinary topic for records that need attention."),
        code("Spring Kafka", `
@Bean
DefaultErrorHandler errorHandler(KafkaTemplate<Object, Object> template) {
    var recoverer = new DeadLetterPublishingRecoverer(template);
    var handler = new DefaultErrorHandler(recoverer, new FixedBackOff(1000L, 3));
    handler.addNotRetryableExceptions(InvalidShipmentException.class);
    return handler;
}`),
        text("This tries a failing record three more times, one second apart, then publishes it to the dead letter topic and carries on. An `InvalidShipmentException` skips the retries."),
        text("The topic is called `shipments-dlt` unless you choose another name. The record goes to the same partition number as before, so create that topic with at least as many partitions as the original."),
        heading("The price of moving on"),
        text("Skipping a record breaks the order for its key. If \"address changed\" is set aside and \"shipped\" goes through, the parcel goes to the old address. Where order is critical, set aside later records for that key too, or stop and raise an alert."),
        note("A dead letter topic that nobody reads is a slow way to lose data. Alert on new arrivals and decide who handles them."),
      ],
      check: {
        question: "A record contains invalid JSON. What is the best response?",
        options: ["Retry until it works", "Restart the consumer", "Send it to the dead letter topic without retrying", "Delete the partition"],
        answer: 2,
        why: "The content will never become valid, so retrying only delays the records behind it.",
      },
    },
    {
      slug: "kafka-in-a-spring-boot-service",
      title: "Kafka in a Spring Boot service",
      summary: "Send and receive records with Spring Kafka, and set the few options that matter for safety and speed.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("Spring Kafka runs the polling loop for you. You write a method that handles one record, and Spring takes care of threads, offsets and errors."),
        code("Sending", `
@Service
class ShipmentPublisher {
    private static final Logger log = LoggerFactory.getLogger(ShipmentPublisher.class);
    private final KafkaTemplate<String, ShipmentEvent> kafka;

    ShipmentPublisher(KafkaTemplate<String, ShipmentEvent> kafka) { this.kafka = kafka; }

    void publish(ShipmentEvent event) {
        kafka.send("shipments", event.orderId(), event)
            .whenComplete((result, error) -> {
                if (error != null) log.error("Could not send {}", event.orderId(), error);
            });
    }
}`),
        text("The second argument is the key, so all events for one order stay in sequence. The callback matters, because `send` returns before the broker has answered. If losing an event is not acceptable, logging is not enough: use the outbox pattern."),
        code("Receiving", `
@KafkaListener(topics = "shipments", groupId = "customer-email", concurrency = "3")
void onShipment(ShipmentEvent event) {
    emails.sendShippingUpdate(event);
}`),
        text("`concurrency = \"3\"` starts three consumers in this instance. With two instances you have six, so the topic needs at least six partitions for all of them to have work."),
        heading("Settings worth knowing"),
        code("application.yml", `
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      value-serializer: org.springframework.kafka.support.serializer.JacksonJsonSerializer
    consumer:
      auto-offset-reset: earliest
      max-poll-records: 100
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JacksonJsonDeserializer
        spring.json.use.type.headers: false
        spring.json.value.default.type: com.acme.shipping.ShipmentEvent`),
        text("Without the two value settings, Spring Boot expects plain strings, and sending an event object fails. `JacksonJsonSerializer` belongs to Spring Kafka 4. Older projects use `JsonSerializer`."),
        list(
          "`auto-offset-reset` applies only when a group has no saved offset. `earliest` starts from the beginning of the log. `latest` skips everything sent before the group first joined.",
          "`max-poll-records` limits how much each poll returns. Lower it if each record takes long to handle.",
          "`ErrorHandlingDeserializer` catches records that are not valid JSON. Without it, such a record fails before your error handler can see it, and the consumer reads it again and again.",
          "A record that was not valid JSON arrives in the dead letter topic as base64 text, because the template turns its bytes into JSON. To keep the original bytes, give `DeadLetterPublishingRecoverer` a second template for `byte[]` that uses `ByteArraySerializer`.",
          "`spring.json.use.type.headers: false` makes the consumer use its own class, not the class name that the producer wrote into the record.",
        ),
        heading("When offsets are saved"),
        text("By default, Spring turns off Kafka's background commits and commits after the records from a poll have been handled. A crash in the middle means some are handled again, so the listener must be safe to repeat."),
        note("Do not hand records to your own thread pool inside a listener. The method returns at once, the offset is committed, and a crash loses whatever the pool had not finished."),
      ],
      check: {
        question: "A topic has four partitions. You run two instances with concurrency 3. How many consumers are busy?",
        options: ["Two", "Three", "Four", "Six"],
        answer: 2,
        why: "Six consumers share four partitions, and each partition goes to one consumer. Two of them sit idle.",
      },
    },
    {
      slug: "changing-events-safely",
      title: "Changing events safely",
      summary: "Evolve the format of your events so that old records stay readable, and use a schema registry to enforce the rules.",
      level: "advanced",
      minutes: 8,
      body: [
        text("An API answers and forgets. Kafka remembers. A consumer that starts today may read a record written two years ago, so a new format has to make sense next to every old one that is still in the log."),
        heading("Which direction?"),
        list(
          "Backward compatible: new consumers can read old records. Upgrade consumers first.",
          "Forward compatible: old consumers can read new records. Upgrade producers first.",
          "Fully compatible: both, in any order.",
        ),
        heading("Safe changes"),
        text("Add a field with a default value, and both directions work. A new consumer reading an old record gets the default. An old consumer reading a new record ignores the extra field."),
        code("Avro schema with a new optional field", `
{
  "type": "record",
  "name": "ShipmentEvent",
  "fields": [
    { "name": "orderId", "type": "string" },
    { "name": "status", "type": "string" },
    { "name": "carrier", "type": ["null", "string"], "default": null }
  ]
}`),
        text("Renaming a field amounts to removing one and adding another. Add the new one, fill in both for a while, and remove the old one after every consumer has moved."),
        heading("Let a registry check it"),
        text("A schema registry stores every version of a format and refuses one that breaks the rule you chose. Records carry only a small schema id. A mistake is then caught in the producer's build or at startup, not in someone else's consumer at night."),
        text("Avro and Protobuf both work this way and produce compact records. JSON is easier to read and needs more discipline, because nothing checks it unless you add a schema."),
        note("If a change truly cannot be compatible, create a new topic, such as `shipments-v2`. Publish to both until the last consumer has moved."),
      ],
      check: {
        question: "You add an optional field with a default. Who has to upgrade first?",
        options: ["All consumers", "All producers", "Either, because it works in both directions", "The brokers"],
        answer: 2,
        why: "New readers use the default for old records, and old readers ignore the extra field in new ones.",
      },
    },
    {
      slug: "choosing-a-messaging-platform",
      title: "Choosing a messaging platform",
      summary: "Compare Kafka with other messaging and event platforms, and match each to the kind of work it does best.",
      level: "advanced",
      minutes: 8,
      body: [
        text("Messaging and event platforms look alike from a distance. All of them let one service send something that another handles later. The differences appear when you ask what happens after a message has been read."),
        heading("Queue or log"),
        list(
          "In a queue, a message is a job. One worker takes it, confirms it, and it is gone.",
          "In a log, a record is a fact. It stays for a set time, and any number of readers can go through it at their own speed.",
        ),
        text("\"Resize this picture\" is a job. \"Order 81 was paid\" is a fact. That question alone settles most cases."),
        heading("Common platforms"),
        list(
          "Kafka: a log for large streams that several systems read, with replay and stream processing. It needs knowledge to run, or a managed service.",
          "RabbitMQ: a broker with flexible routing, priorities and confirmation of each message. Good for jobs and for requests between services.",
          "Amazon SQS and SNS: a queue and a distributor that need no servers and almost no care. Limited to AWS.",
          "Amazon Kinesis, Google Pub/Sub and Azure Event Hubs: managed services for streams. Event Hubs also accepts Kafka clients.",
          "Redis Streams: handy if you already run Redis and can live with its limits on durability.",
        ),
        heading("Questions to ask"),
        code("Before you choose", `
How many readers does each message have?        one: queue    many: log
Will someone want to read old messages again?   yes: log
Must order be kept?                             for each key: Kafka, SQS FIFO
Does each message need its own retry or delay?  yes: queue
Who will run it at 3 a.m.?                      nobody: managed service`),
        heading("Events that others can use"),
        text("Give every event an id, a type, a time and a source. CloudEvents is a common standard for these fields and works with any platform. Describe events in a shared catalogue, for example with AsyncAPI, so that teams can find out what already exists."),
        note("Do not hide the platform behind a library that supposedly works with all of them. You would lose the special strengths of each, and the differences in ordering and retries would still reach your code."),
      ],
      check: {
        question: "You need to send 5,000 emails, each retried separately if it fails. What fits best?",
        options: ["A Kafka topic with one partition", "A queue", "A database trigger", "A synchronous call for each email"],
        answer: 1,
        why: "Each email is an independent job for one worker. A queue handles retries for single messages without holding up the rest.",
      },
    },
    ...kafkaMore,
    ...kafkaDetail,
  ],
  questions: [
    { id: "kafka-1", question: "Why is Kafka fast even though it writes to disk?", answer: ["It appends to the end of files, and sequential writes are quick. It relies on the operating system's page cache, so recent records are usually served from memory.", "Records also travel and are stored in compressed batches, and a broker can often send data from the cache to the network without copying it through the application."], followUp: "Which producer settings trade a little delay for more throughput?" },
    { id: "kafka-2", question: "How would you choose the number of partitions for a topic?", answer: ["Start from the throughput you need and divide it by what one consumer can process. That gives the minimum number of consumers, and so of partitions. Then add room for growth.", "Do not go far beyond that. Partitions cost memory and lengthen recovery, and adding more later changes where keys land."], followUp: "How would you add partitions to a topic that depends on key order?" },
    { id: "kafka-3", question: "What does exactly-once mean in Kafka, and where does it stop?", answer: ["Within Kafka, a transaction can write output records and commit the input offsets together. A consumer set to `read_committed` then sees the results once, even after a crash.", "It does not reach outside Kafka. If your handler charges a card or writes to another database, you still need that step to be idempotent."], followUp: "How would you make a write to PostgreSQL safe to repeat?" },
    { id: "kafka-4", question: "Consumer lag is growing. How do you investigate?", answer: ["Check whether it affects every partition or only one. One partition suggests an uneven key or a stuck record. All of them suggest that processing is too slow or traffic has risen.", "Then look at the time spent per record. The cause is often a slow database call inside the handler. Adding consumers helps only while there are more partitions than consumers."], followUp: "What if you already have as many consumers as partitions?" },
    { id: "kafka-5", question: "What replaced ZooKeeper, and why?", answer: ["Kafka now stores its own metadata in an internal log managed by a group of controllers, an approach called KRaft. ZooKeeper support was removed in version 4.0.", "There is one system to run and secure instead of two, and a new controller can take over faster because it already follows the metadata log."], followUp: "What does a cluster that still uses ZooKeeper need to do before moving to 4.0?" },
    { id: "kafka-6", question: "What is log compaction and when would you use it?", answer: ["Compaction keeps at least the latest record for each key and removes older ones in the background. The topic becomes a table of current values that can be replayed.", "It suits data such as customer profiles or settings. It does not suit events where each one matters, such as payments."], followUp: "How do you delete a key from a compacted topic?" },
    { id: "kafka-7", question: "How does Kafka differ from a queue such as RabbitMQ or SQS?", answer: ["A queue hands each message to one worker and deletes it when the work is done. Kafka keeps records for a set time, and every consumer group reads them independently.", "Queues suit separate jobs that need individual retries. Kafka suits streams of events that several systems read, or that someone may want to replay."], followUp: "How would you retry a single record in Kafka without blocking the others?" },
    { id: "kafka-8", question: "How long does Kafka keep records?", answer: ["Until a limit on time or size is reached, set for each topic with `retention.ms` and `retention.bytes`. The default is seven days. Whether anybody has read the records makes no difference.", "Kafka deletes whole segment files, not single records, so some stay a little longer than the limit."], followUp: "What happens to a consumer that has been offline for longer than the retention time?" },
    { id: "kafka-9", question: "How do you replay records after fixing a bug in a consumer?", answer: ["Stop the group, move its offsets back with the `kafka-consumer-groups` tool, by time or by position, and start it again. Everything after that point is processed once more.", "First make sure that repeating is safe. Handlers that send emails or charge cards need a way to skip what they already did. A new group id is an alternative that leaves the old offsets alone."], followUp: "How would you replay without disturbing live processing?" },
    { id: "kafka-10", question: "What triggers a rebalance, and how do you limit its effects?", answer: ["A consumer joining, leaving, crashing or taking too long between polls, or a change in the number of partitions.", "Static membership, set with `group.instance.id`, lets a consumer restart briefly without triggering one. The newer group protocol, general since Kafka 4.0, moves partitions gradually and does not stop the whole group."], followUp: "How would you notice that a group is rebalancing constantly?" },
    { id: "kafka-11", question: "How would you send a very large payload through Kafka?", answer: ["Usually you do not. Store the file in object storage and send a record with its location. Brokers limit a record batch to about 1 MB by default, and large records slow down everyone who shares them.", "If records are only a little too big, try compression before raising limits, which must be changed for the broker or topic, the producer and the consumer."], followUp: "What if the file is deleted before a slow consumer reads the record?" },
    { id: "kafka-12", question: "What is Kafka Streams, and how does it compare with Flink?", answer: ["Kafka Streams is a library inside your own Java service. It reads topics, joins, counts and writes back to Kafka, and needs no extra cluster. Flink is a separate system for heavier jobs, with many sources, large state and strong support for time.", "Choose Streams for processing that belongs to one service, and Flink when data processing is a platform of its own."], followUp: "Where does Kafka Streams keep its state, and what happens when an instance fails?" },
    { id: "kafka-13", question: "What is Kafka Connect used for?", answer: ["It moves data between Kafka and other systems, such as databases, S3 or OpenSearch, through ready-made connectors. You write configuration and not code.", "It is ideal for copying. When rules or lookups are needed on the way, a small service or a stream processor is easier to test and maintain."], followUp: "How does change data capture with Debezium work?" },
  ],
};
