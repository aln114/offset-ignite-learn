For Kafka 4.4. Every command, file and program was run against a real Kafka 4.4.0. Kafka 4 needs no ZooKeeper, so older guides with it no longer fit.

## The idea

Kafka is a log for many computers. Programs write messages at its end, and other programs read them, each at its own speed. Reading deletes nothing.

::: flow | The one who writes and the one who reads do not know each other.
d 1,0 box Reports: a consumer
p 0,1 box Shop: a producer
t 1,1 strong Topic orders
c 2,1 box Mails: a consumer
q 1,2 box App: a producer
p > t
q > t
t > c
t > d
:::

| Word | Means |
| Topic | A named log, such as `orders` |
| Partition | A part of a topic. The order is kept only inside one partition |
| Offset | The number of a message in its partition |
| Key | Decides the partition. Messages with the same key stay in order |
| Broker | One Kafka server |
| Controller | A server that looks after the cluster. This is called KRaft |
| Cluster | All servers together |
| Producer, consumer | Writes, reads |
| Consumer group | Several consumers that share the work |
| Replica | A copy of a partition on another broker |
| Leader | The copy through which everything is written |
| ISR | The copies that are up to date (in-sync replicas) |
| Retention | How long messages stay |
| Lag | How many messages a group still has to read |

::: cells | Partition 1 of a topic. Producers write at the end. Two groups read at different places.
offset = 0 1 2 3 4 5 6 7 . ; mails@3 reports@6 next@8
:::

::: flow | The way of one message.
a 0,0 box Written by a producer
b 1,0 box Key chooses the partition
c 2,0 strong Leader stores it
d 3,0 box Copied to other brokers
e 4,0 box Read by each group
f 4,1 end Deleted by age
a > b
b > c
c > d
d > e
e > f
:::

### What it is used for

- Collect logs and clicks from many programs in one place.
- Tell other services what happened, without knowing them.
- Move data between systems, with Kafka Connect.
- Count and warn while the data comes in, with Kafka Streams.
- Take in values from many sensors.

## Start one on your computer

```bash With Docker
docker run -d --name kafka -p 9092:9092 apache/kafka:4.4.0
docker exec -it kafka bash
cd /opt/kafka                         # here is the folder bin
```

```bash Without Docker, with Java 17 or newer
tar -xzf kafka_2.13-4.4.0.tgz && cd kafka_2.13-4.4.0
ID=$(bin/kafka-storage.sh random-uuid)
bin/kafka-storage.sh format --standalone -t "$ID" -c config/server.properties
bin/kafka-server-start.sh config/server.properties
```

```bash The first message
B="--bootstrap-server localhost:9092"
bin/kafka-topics.sh $B --create --topic orders --partitions 3
echo "hello" | bin/kafka-console-producer.sh $B --topic orders
bin/kafka-console-consumer.sh $B --topic orders --from-beginning --max-messages 1
```

On Windows, the same programs are in `bin\windows` and end in `.bat`. All rows below need `--bootstrap-server localhost:9092`, here written as `$B`.

## Topics

`bin/kafka-topics.sh $B --create --topic orders --partitions 3 --replication-factor 1` :: Make one. On a real cluster, take 3 copies
`bin/kafka-topics.sh $B --create --topic orders --if-not-exists` :: No error if it is there
`bin/kafka-topics.sh $B --create --topic prices --config cleanup.policy=compact` :: With a setting
`bin/kafka-topics.sh $B --list` :: Which ones there are
`bin/kafka-topics.sh $B --describe --topic orders` :: Partitions, leaders and copies
`bin/kafka-topics.sh $B --describe --under-replicated-partitions` :: Where copies are missing. Empty is good
`bin/kafka-topics.sh $B --alter --topic orders --partitions 6` :: More partitions. Fewer is not possible
`bin/kafka-get-offsets.sh $B --topic orders` :: How far each partition is
`bin/kafka-topics.sh $B --delete --topic orders` :: Delete it, with all messages

```text What --describe shows
Topic: orders  Partition: 0  Leader: 1  Replicas: 1,2,3  Isr: 1,2,3
Topic: orders  Partition: 1  Leader: 2  Replicas: 2,3,1  Isr: 2,3      (broker 1 is behind)
```

> With more partitions, a key may go to another partition than before. Old messages stay where they are. If the order for each key matters, choose enough partitions at the beginning.

### How many partitions?

::: cells | Example: 100 MB each second must go through. One producer writes 20 MB, one consumer reads only 10 MB.
to write = 100 ÷ 20 = 5
to read = 100 ÷ 10 = 10*
:::

Take the larger number, here 10. In a formula: the largest of `target / producer speed` and `target / consumer speed`. Measure the speeds with the two test programs.

`bin/kafka-producer-perf-test.sh $B --topic orders --num-records 100000 --record-size 1000 --throughput -1` :: How fast can one write?
`bin/kafka-consumer-perf-test.sh $B --topic orders --num-records 100000` :: How fast can one read?

- More partitions let more consumers work at the same time.
- But they need more open files and memory, and after a broker fails, it takes longer until all have a new leader.

## Write and read by hand

`bin/kafka-console-producer.sh $B --topic orders` :: Each line is a message. Ctrl+C ends it
`bin/kafka-console-producer.sh $B --topic orders --reader-property parse.key=true --reader-property key.separator=:` :: With a key: `mina:book`
`bin/kafka-console-producer.sh $B --topic orders --command-property acks=all --compression-codec lz4` :: With settings
`bin/kafka-console-consumer.sh $B --topic orders` :: Only new messages
`bin/kafka-console-consumer.sh $B --topic orders --from-beginning` :: All of them
`bin/kafka-console-consumer.sh $B --topic orders --group mails` :: As a member of a group, which remembers its place
`bin/kafka-console-consumer.sh $B --topic orders --partition 0 --offset 5 --max-messages 10` :: From one exact place
`bin/kafka-console-consumer.sh $B --topic orders --from-beginning --formatter-property print.key=true --formatter-property print.partition=true --formatter-property print.offset=true --formatter-property print.timestamp=true --formatter-property print.headers=true` :: With everything around it

> Old guides write `--broker-list`, `--property`, `--producer.config` and `--consumer.config`. The first is gone. The others became `--reader-property` or `--formatter-property`, and `--command-config`.

## Groups

Each partition goes to exactly one consumer of a group. A second group gets everything once more.

::: flow | Five partitions, three consumers: two of them have two.
a 0,0 box P0
b 0,1 box P1
c 0,2 box P2
d 0,3 box P3
e 0,4 box P4
x 1,0 strong Consumer 1
y 1,2 strong Consumer 2
z 1,4 strong Consumer 3
a > x
b > x
c > y
d > y
e > z
:::

::: flow | Three partitions, four consumers: one has nothing to do.
a 0,0 box P0
b 0,1 box P1
c 0,2 box P2
x 1,0 strong Consumer 1
y 1,1 strong Consumer 2
z 1,2 strong Consumer 3
w 2,2 soft Consumer 4: waits
a > x
b > y
c > z
:::

`bin/kafka-consumer-groups.sh $B --list` :: All groups
`bin/kafka-consumer-groups.sh $B --describe --group mails` :: Its place, and the lag
`bin/kafka-consumer-groups.sh $B --describe --all-groups` :: All at once
`bin/kafka-consumer-groups.sh $B --describe --group mails --members --verbose` :: Who has which partitions
`bin/kafka-consumer-groups.sh $B --describe --group mails --state` :: Is it calm, or just being shared out anew?
`bin/kafka-consumer-groups.sh $B --group mails --topic orders --reset-offsets --to-earliest --dry-run` :: What would change?
`bin/kafka-consumer-groups.sh $B --group mails --topic orders --reset-offsets --to-earliest --execute` :: Read everything again. The group must be stopped
`bin/kafka-consumer-groups.sh $B --group mails --topic orders --reset-offsets --shift-by -10 --execute` :: Ten back in each partition
`bin/kafka-consumer-groups.sh $B --group mails --topic orders --reset-offsets --to-datetime 2026-12-01T00:00:00.000 --execute` :: To a time. Also `--to-latest`, `--to-offset 5`
`bin/kafka-consumer-groups.sh $B --delete --group mails` :: Forget the group

| Column | Means |
| `CURRENT-OFFSET` | Up to here, the group has read |
| `LOG-END-OFFSET` | The end of the partition |
| `LAG` | The difference. If it grows and grows, the consumers are too slow |
| `CONSUMER-ID`, `HOST` | Who reads this partition. A hyphen means nobody |

### When the partitions are shared out anew

This is called a rebalance. It happens when a consumer comes, goes or is too slow, and when a topic gets more partitions. For a short time, some consumers stand still.

The examples have two topics, A and B, with two partitions each, and three consumers.

::: cells | RangeAssignor: topic by topic. Good if A and B belong together by key, but the third has nothing.
consumer 1 = A0 B0
consumer 2 = A1 B1
consumer 3 = . .
:::

::: cells | RoundRobinAssignor: one after the other. All have work. When consumer 2 leaves, B0 and B1 also move.
consumer 1 = A0 B1
consumer 2 = A1 .
consumer 3 = B0 .
1, after 2 has left = A0 B0*
3, after 2 has left = A1* B1*
:::

::: cells | StickyAssignor and CooperativeStickyAssignor: everybody keeps what they have. Only A1 moves.
consumer 1 = A0 B1
consumer 2 = A1 .
consumer 3 = B0 .
1, after 2 has left = A0 B1
3, after 2 has left = B0 A1*
:::

| Setting | Does |
| `partition.assignment.strategy` | Which one. `CooperativeStickyAssignor` is a good choice: the others go on working |
| `group.protocol=consumer` | The new way: the broker shares out, and only what must move stops. Then the line above must be left out |
| `group.instance.id` | A fixed name. A quick restart then causes no rebalance |

> What a consumer keeps in memory for a partition is worthless after it has lost it. Save it outside in time, with a `ConsumerRebalanceListener`.

### Share groups: like a queue

In a share group, several consumers read the same partition, and each message is confirmed by itself. More consumers than partitions are useful here. The order is not kept.

`bin/kafka-console-share-consumer.sh $B --topic orders --group work` :: Read as a share group
`bin/kafka-share-groups.sh $B --describe --group work` :: How far it is
`bin/kafka-configs.sh $B --alter --group work --add-config share.auto.offset.reset=earliest` :: Begin with the oldest

## In Java

```xml pom.xml
<dependency>
  <groupId>org.apache.kafka</groupId>
  <artifactId>kafka-clients</artifactId>
  <version>4.4.0</version>
</dependency>
```

```java Write
import java.util.Properties;
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.serialization.StringSerializer;

public class Write {
  public static void main(String[] args) {
    var settings = new Properties();
    settings.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    settings.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
    settings.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class);

    try (var producer = new KafkaProducer<String, String>(settings)) {
      var message = new ProducerRecord<>("orders", "mina", "one book");
      producer.send(message, (place, error) -> {
        if (error != null) {
          System.err.println("Not sent: " + error.getMessage());
        } else {
          System.out.println("Partition " + place.partition() + ", offset " + place.offset());
        }
      });
    }                                  // close() waits until all is sent
  }
}
```

```java Read, and confirm only after the work
import java.time.Duration;
import java.util.*;
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.errors.WakeupException;
import org.apache.kafka.common.serialization.StringDeserializer;

public class Read {
  public static void main(String[] args) {
    var settings = new Properties();
    settings.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    settings.put(ConsumerConfig.GROUP_ID_CONFIG, "mails");
    settings.put(ConsumerConfig.GROUP_PROTOCOL_CONFIG, "consumer");
    settings.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
    settings.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
    settings.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
    settings.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);

    var consumer = new KafkaConsumer<String, String>(settings);
    var main = Thread.currentThread();
    Runtime.getRuntime().addShutdownHook(new Thread(() -> {
      consumer.wakeup();               // the only method another thread may call
      try { main.join(); } catch (InterruptedException e) { }
    }));

    try (consumer) {
      consumer.subscribe(List.of("orders"));
      while (true) {
        for (var message : consumer.poll(Duration.ofSeconds(1))) {
          System.out.println(message.key() + ": " + message.value());
        }
        consumer.commitSync();         // now the work is done
      }
    } catch (WakeupException stop) {
      System.out.println("Stopped");
    }
  }
}
```

```java Make a topic
import java.util.*;
import org.apache.kafka.clients.admin.*;

public class MakeTopic {
  public static void main(String[] args) throws Exception {
    try (var admin = Admin.create(Map.<String, Object>of("bootstrap.servers", "localhost:9092"))) {
      var topic = new NewTopic("payments", 3, (short) 1)
          .configs(Map.of("retention.ms", "86400000"));
      admin.createTopics(List.of(topic)).all().get();
      System.out.println(admin.listTopics().names().get());
    }
  }
}
```

```java All or nothing: read, change and write in one transaction
import java.time.Duration;
import java.util.*;
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.*;
import org.apache.kafka.common.serialization.*;

public class Copy {
  public static void main(String[] args) {
    var text = new StringSerializer();
    var read = new StringDeserializer();
    Map<String, Object> out = Map.of(
        "bootstrap.servers", "localhost:9092",
        "transactional.id", "copy-1");        // a fixed name for each copy of the program
    Map<String, Object> in = Map.of(
        "bootstrap.servers", "localhost:9092",
        "group.id", "copy",
        "auto.offset.reset", "earliest",
        "enable.auto.commit", false,
        "isolation.level", "read_committed"); // see only finished transactions

    try (var producer = new KafkaProducer<>(out, text, text);
         var consumer = new KafkaConsumer<>(in, read, read)) {
      producer.initTransactions();
      consumer.subscribe(List.of("orders"));
      while (true) {
        var messages = consumer.poll(Duration.ofSeconds(1));
        if (messages.isEmpty()) continue;
        producer.beginTransaction();
        try {
          for (var m : messages) {
            producer.send(new ProducerRecord<>("invoices", m.key(), m.value().toUpperCase()));
          }
          producer.sendOffsetsToTransaction(messages.nextOffsets(), consumer.groupMetadata());
          producer.commitTransaction();
        } catch (KafkaException e) {
          producer.abortTransaction();
          throw e;                            // start again from the last finished place
        }
      }
    }
  }
}
```

```java Kafka Streams: count orders for each customer
import java.util.Properties;
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.*;
import org.apache.kafka.streams.kstream.*;

public class CountOrders {
  public static void main(String[] args) {
    var settings = new Properties();
    settings.put(StreamsConfig.APPLICATION_ID_CONFIG, "count-orders");
    settings.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    settings.put(StreamsConfig.DEFAULT_KEY_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
    settings.put(StreamsConfig.DEFAULT_VALUE_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);

    var plan = new StreamsBuilder();
    plan.<String, String>stream("orders")
        .groupByKey()
        .count()
        .toStream()
        .to("order-counts", Produced.with(Serdes.String(), Serdes.Long()));

    var streams = new KafkaStreams(plan.build(), settings);
    Runtime.getRuntime().addShutdownHook(new Thread(streams::close));
    streams.start();
  }
}
```

```java With Spring Boot (spring-boot-starter-kafka)
import org.springframework.kafka.annotation.*;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
class Orders {
  private final KafkaTemplate<String, String> kafka;

  Orders(KafkaTemplate<String, String> kafka) { this.kafka = kafka; }

  void send(String customer, String order) {
    kafka.send("orders", customer, order);
  }

  @RetryableTopic(attempts = "4")      // try again later, then the topic orders-dlt
  @KafkaListener(topics = "orders", groupId = "mails")
  void receive(String order) {
    System.out.println(order);
  }

  @DltHandler
  void failed(String order) {
    System.err.println("Given up: " + order);
  }
}
```

### How safe is a message?

| You want | Then | Price |
| At most once | Confirm before the work | Messages can be lost |
| At least once | Confirm after the work. The usual way | Some come twice, so doing it twice must do no harm |
| Exactly once | Transactions, or Kafka Streams with `processing.guarantee=exactly_once_v2` | Slower, and only from Kafka to Kafka |

## Settings

### Producer

| Setting | At first | Means |
| `acks` | `all` | Who must confirm. `all` is safe, `1` only the leader, `0` nobody |
| `enable.idempotence` | `true` | Trying again never writes a message twice |
| `linger.ms` | `5` | Wait so long for more messages, to send them together |
| `batch.size` | `16384` | Bytes that go together. 65536 or more is faster for many messages |
| `compression.type` | `none` | `lz4` or `zstd` saves network and disk |
| `delivery.timeout.ms` | `120000` | After this time, sending has failed |
| `max.request.size` | `1048576` | Largest message, about 1 MB |
| `max.in.flight.requests.per.connection` | `5` | With idempotence, the order still stays |

> With `acks=0`, you never learn that a message was lost.

### Consumer

| Setting | At first | Means |
| `group.id` | none | The name of the group |
| `auto.offset.reset` | `latest` | Where to begin if the group is new: `earliest` reads all |
| `enable.auto.commit` | `true` | Confirms every five seconds by itself. `false` is safer |
| `max.poll.records` | `500` | So many messages at once |
| `max.poll.interval.ms` | `300000` | If the work takes longer, the consumer is thrown out |
| `session.timeout.ms` | `45000` | No sign of life for so long: thrown out. Not used with the new protocol |
| `fetch.min.bytes` | `1` | More is faster in total, but slower for each message |
| `isolation.level` | `read_uncommitted` | `read_committed` hides unfinished transactions |

### Broker and topic

| Broker | Topic | At first | Means |
| `num.partitions` | | `1` | For topics that say nothing |
| `default.replication.factor` | | `1` | Take 3 |
| `min.insync.replicas` | the same | `1` | With `acks=all`, so many copies must have it. Take 2 |
| `log.retention.hours` | `retention.ms` | 7 days | How long messages stay. `-1` is for ever |
| `log.retention.bytes` | `retention.bytes` | no limit | How much stays, for each partition |
| `log.segment.bytes` | `segment.bytes` | 1 GB | Size of one file. Only whole files are deleted |
| `log.cleanup.policy` | `cleanup.policy` | `delete` | `compact` keeps the newest message of each key |
| `message.max.bytes` | `max.message.bytes` | about 1 MB | Largest message |
| `auto.create.topics.enable` | | `true` | Set it to `false`, or each typing mistake becomes a topic |

::: cells | Three copies, and min.insync.replicas=2. One broker may fail, and writing goes on. With two gone, Kafka refuses.
all well = leader* copy copy
one gone = leader* copy .
two gone = refused~ . .
:::

::: cells | cleanup.policy=compact: only the newest value of each key stays.
before = a:1 b:1 a:2 c:1 a:3 b:2
after = c:1 a:3 b:2
:::

`bin/kafka-configs.sh $B --describe --topic orders` :: What is set for this topic. `--all` also shows the usual values
`bin/kafka-configs.sh $B --alter --topic orders --add-config retention.ms=86400000` :: One day
`bin/kafka-configs.sh $B --alter --topic orders --delete-config retention.ms` :: Back to the usual
`bin/kafka-configs.sh $B --describe --broker 1 --all` :: All settings of a broker
`bin/kafka-configs.sh $B --alter --broker-defaults --add-config log.cleaner.threads=2` :: For all brokers, without a restart
`bin/kafka-configs.sh $B --alter --client-defaults --add-config producer_byte_rate=1048576` :: Nobody may write more than 1 MB each second

## Look after a cluster

`bin/kafka-metadata-quorum.sh $B describe --status` :: Which controller leads, and are the others up to date?
`bin/kafka-cluster.sh cluster-id $B` :: The number of the cluster
`bin/kafka-features.sh $B describe` :: Which abilities are switched on
`bin/kafka-features.sh $B upgrade --release-version 4.4` :: Switch on the new ones, after all brokers are renewed
`bin/kafka-log-dirs.sh $B --describe --topic-list orders` :: How much disk each partition needs
`bin/kafka-leader-election.sh $B --election-type preferred --all-topic-partitions` :: Give the lead back to the brokers that should have it
`bin/kafka-delete-records.sh $B --offset-json-file delete.json` :: Delete old messages up to an offset
`bin/kafka-dump-log.sh --print-data-log --files /tmp/kraft-combined-logs/orders-0/00000000000000000000.log` :: Look into a file of Kafka

```json delete.json: partition 0, everything before offset 3
{ "version": 1, "partitions": [{ "topic": "orders", "partition": 0, "offset": 3 }] }
```

### Move partitions to other brokers

A new broker is empty at first. You must move something to it.

```json topics.json
{ "version": 1, "topics": [{ "topic": "orders" }] }
```

```bash Three steps
# 1. let Kafka make a plan. Copy the last line of the output into plan.json
bin/kafka-reassign-partitions.sh $B --generate \
  --topics-to-move-json-file topics.json --broker-list "1,2,3"
# 2. do it, but leave room for the normal work (bytes each second)
bin/kafka-reassign-partitions.sh $B --execute \
  --reassignment-json-file plan.json --throttle 50000000
# 3. is it ready? This also takes the brake off
bin/kafka-reassign-partitions.sh $B --verify --reassignment-json-file plan.json
```

```json plan.json
{
  "version": 1,
  "partitions": [
    { "topic": "orders", "partition": 0, "replicas": [1, 2, 3] },
    { "topic": "orders", "partition": 1, "replicas": [2, 3, 1] }
  ]
}
```

### What to watch

| Number | Good | Means |
| Consumer lag | Small, and not growing | How far the readers are behind |
| `UnderReplicatedPartitions` | 0 | Copies are missing |
| `OfflinePartitionsCount` | 0 | Partitions without a leader. Nobody can write or read them |
| `ActiveControllerCount` | 1 in the whole cluster | Exactly one controller leads |
| `BytesInPerSec`, `BytesOutPerSec` | As always | How much goes through |
| `TotalTimeMs` of Produce and Fetch | A few milliseconds | How long an answer takes |
| Disk | Below 80 percent | A full disk stops the broker |

Kafka gives these numbers through JMX. The JMX exporter brings them to Prometheus, and Grafana shows them. The log of the broker is `logs/server.log`.

### When it does not work

| You see | Reason | Repair |
| `Connection to node -1 could not be established` | Wrong address, or Kafka does not run | Check `bootstrap.servers` and the port |
| It connects, and then looks for `kafka:9092` | The broker sends its own address, which you cannot reach | Set `advertised.listeners` |
| `NotLeaderOrFollowerException` | The leader has just changed | Goes away by itself. If not, look at the brokers |
| `OffsetOutOfRangeException` | The messages are already deleted | `auto.offset.reset`, or reset the group |
| `RecordTooLargeException` | The message is too large | `max.request.size`, and `max.message.bytes` of the topic. Better: send only a link |
| `NotEnoughReplicasException` | Fewer copies than `min.insync.replicas` | Bring the broker back |
| `TimeoutException` | Network or broker is too slow, or the topic does not exist | Look at the broker first, then at `delivery.timeout.ms` |
| `CommitFailedException` | The work took longer than `max.poll.interval.ms` | Smaller `max.poll.records`, or faster work |
| `TopicAuthorizationException` | A right is missing | `kafka-acls.sh` |
| `SslAuthenticationException` | The certificate does not fit | Name, date, and truststore |

## With Docker Compose

```yaml One node, for programs on your computer and in other containers
services:
  kafka:
    image: apache/kafka:4.4.0
    ports:
      - "9092:9092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENERS: HOST://:9092,DOCKER://:19092,CONTROLLER://:9093
      KAFKA_ADVERTISED_LISTENERS: HOST://localhost:9092,DOCKER://kafka:19092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: HOST:PLAINTEXT,DOCKER:PLAINTEXT,CONTROLLER:PLAINTEXT
      KAFKA_INTER_BROKER_LISTENER_NAME: DOCKER
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_SHARE_COORDINATOR_STATE_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_SHARE_COORDINATOR_STATE_TOPIC_MIN_ISR: 1
      KAFKA_LOG_DIRS: /var/lib/kafka/data
    volumes:
      - data:/var/lib/kafka/data

  console:                             # look at everything in the browser
    image: docker.redpanda.com/redpandadata/console:v3.9.0
    ports:
      - "8080:8080"
    environment:
      KAFKA_BROKERS: kafka:19092
    depends_on: [kafka]

volumes:
  data:
```

::: flow | One Kafka, two names. Each side gets the name that it can reach.
a 0,0 box Program on your computer
k 1,0 strong Kafka
b 2,0 box Other container
a > k : localhost:9092
b > k : kafka:19092
:::

```yaml Three nodes
x-kafka: &kafka
  image: apache/kafka:4.4.0
x-all: &all
  CLUSTER_ID: 4L6g3nShT-eMCtK--X86sw   # your own: kafka-storage.sh random-uuid
  KAFKA_PROCESS_ROLES: broker,controller
  KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka1:9093,2@kafka2:9093,3@kafka3:9093
  KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
  KAFKA_LISTENERS: HOST://:9092,DOCKER://:19092,CONTROLLER://:9093
  KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: HOST:PLAINTEXT,DOCKER:PLAINTEXT,CONTROLLER:PLAINTEXT
  KAFKA_INTER_BROKER_LISTENER_NAME: DOCKER
  KAFKA_DEFAULT_REPLICATION_FACTOR: 3
  KAFKA_MIN_INSYNC_REPLICAS: 2
  KAFKA_LOG_DIRS: /var/lib/kafka/data

services:
  kafka1:
    <<: *kafka
    ports: ["9092:9092"]
    environment:
      <<: *all
      KAFKA_NODE_ID: 1
      KAFKA_ADVERTISED_LISTENERS: HOST://localhost:9092,DOCKER://kafka1:19092
    volumes: ["data1:/var/lib/kafka/data"]
  kafka2:
    <<: *kafka
    ports: ["9094:9092"]
    environment:
      <<: *all
      KAFKA_NODE_ID: 2
      KAFKA_ADVERTISED_LISTENERS: HOST://localhost:9094,DOCKER://kafka2:19092
    volumes: ["data2:/var/lib/kafka/data"]
  kafka3:
    <<: *kafka
    ports: ["9096:9092"]
    environment:
      <<: *all
      KAFKA_NODE_ID: 3
      KAFKA_ADVERTISED_LISTENERS: HOST://localhost:9096,DOCKER://kafka3:19092
    volumes: ["data3:/var/lib/kafka/data"]

volumes:
  data1:
  data2:
  data3:
```

> For real work, let three nodes only be controllers, and others only brokers.

## Make it safe

Without this, everybody who reaches the port may read and delete everything. Three things belong together.

::: flow | Three gates, one after the other.
a 0,0 person Program
b 1,0 box TLS: nobody listens in
c 2,0 box SASL: who are you?
d 3,0 box ACL: may you?
e 4,0 strong Topic
a > b
b > c
c > d
d > e
:::

| `security.protocol` | Encrypted | Asks for a name |
| `PLAINTEXT` | no | no |
| `SSL` | yes | only with a certificate of the client |
| `SASL_PLAINTEXT` | no | yes. Only inside a network that you trust |
| `SASL_SSL` | yes | yes. Take this one |

| `sasl.mechanism` | Name and password |
| `PLAIN` | Stand in the settings of the broker. A new user needs a restart |
| `SCRAM-SHA-512` | Are kept in Kafka, not in plain text. New users at any time |
| `OAUTHBEARER` | Come from a login service |
| `GSSAPI` | Come from Kerberos |

### 1. Certificates

```bash make-certificates.sh: into the folder secrets
#!/usr/bin/env bash
set -euo pipefail
password=change-me
mkdir -p secrets
cd secrets

# an authority of your own, which signs all others
openssl req -x509 -newkey rsa:4096 -nodes -days 3650 \
  -keyout ca.key -out ca.crt -subj "/CN=my-kafka-ca"
keytool -importcert -noprompt -alias ca -file ca.crt \
  -keystore truststore.p12 -storetype PKCS12 -storepass "$password"

for name in kafka producer consumer; do
  openssl req -newkey rsa:2048 -nodes \
    -keyout "$name.key" -out "$name.csr" -subj "/CN=$name"
  openssl x509 -req -in "$name.csr" -CA ca.crt -CAkey ca.key -CAcreateserial \
    -days 365 -out "$name.crt" \
    -extfile <(echo "subjectAltName=DNS:$name,DNS:localhost")
  openssl pkcs12 -export -name "$name" -in "$name.crt" -inkey "$name.key" \
    -certfile ca.crt -out "$name.p12" -passout "pass:$password"
done
chmod 644 ./*.p12                      # the user in the container must read them
```

> Keep `ca.key` in a safe place, away from the servers. Who has it can make a certificate for any name. Certificates end after a year here, so write down the date.

### 2. The broker

```properties config/server.properties
process.roles=broker,controller
node.id=1
controller.quorum.voters=1@localhost:29093
controller.listener.names=CONTROLLER
listeners=SECURE://:9093,CONTROLLER://:29093
advertised.listeners=SECURE://localhost:9093
listener.security.protocol.map=SECURE:SASL_SSL,CONTROLLER:SASL_SSL
inter.broker.listener.name=SECURE
log.dirs=/var/lib/kafka/data

# encryption
ssl.keystore.type=PKCS12
ssl.keystore.location=/etc/kafka/secrets/kafka.p12
ssl.keystore.password=change-me
ssl.key.password=change-me
ssl.truststore.type=PKCS12
ssl.truststore.location=/etc/kafka/secrets/truststore.p12
ssl.truststore.password=change-me
# clients must also show a certificate. Leave this line out if a password is enough
listener.name.secure.ssl.client.auth=required

# name and password
sasl.enabled.mechanisms=PLAIN
sasl.mechanism.inter.broker.protocol=PLAIN
sasl.mechanism.controller.protocol=PLAIN
listener.name.secure.plain.sasl.jaas.config=org.apache.kafka.common.security.plain.PlainLoginModule required \
  username="admin" password="admin-secret" \
  user_admin="admin-secret" \
  user_producer="producer-secret" \
  user_consumer="consumer-secret";
listener.name.controller.plain.sasl.jaas.config=org.apache.kafka.common.security.plain.PlainLoginModule required \
  username="admin" password="admin-secret" \
  user_admin="admin-secret";

# who may do what
authorizer.class.name=org.apache.kafka.metadata.authorizer.StandardAuthorizer
super.users=User:admin

# only because there is one broker
offsets.topic.replication.factor=1
transaction.state.log.replication.factor=1
transaction.state.log.min.isr=1
share.coordinator.state.topic.replication.factor=1
share.coordinator.state.topic.min.isr=1
```

`username` and `password` are what this broker uses to log in to others. Each `user_name="password"` is somebody who may log in here.

```yaml compose.yaml
services:
  kafka:
    image: apache/kafka:4.4.0
    ports:
      - "9093:9093"
    volumes:
      - ./config:/mnt/shared/config:ro
      - ./secrets:/etc/kafka/secrets:ro
      - data:/var/lib/kafka/data
volumes:
  data:
```

### 3. The clients

```properties admin.properties
security.protocol=SASL_SSL
ssl.truststore.type=PKCS12
ssl.truststore.location=secrets/truststore.p12
ssl.truststore.password=change-me
ssl.keystore.type=PKCS12
ssl.keystore.location=secrets/producer.p12
ssl.keystore.password=change-me
sasl.mechanism=PLAIN
sasl.jaas.config=org.apache.kafka.common.security.plain.PlainLoginModule required \
  username="admin" password="admin-secret";
```

Make two copies, `producer.properties` and `consumer.properties`, each with its own name, password and keystore.

```java The same in Java
import java.util.Properties;
import org.apache.kafka.clients.CommonClientConfigs;
import org.apache.kafka.common.config.*;

class Secure {
  static void add(Properties settings, String user, String password) {
    settings.put(CommonClientConfigs.SECURITY_PROTOCOL_CONFIG, "SASL_SSL");
    settings.put(SslConfigs.SSL_TRUSTSTORE_TYPE_CONFIG, "PKCS12");
    settings.put(SslConfigs.SSL_TRUSTSTORE_LOCATION_CONFIG, "secrets/truststore.p12");
    settings.put(SslConfigs.SSL_TRUSTSTORE_PASSWORD_CONFIG, "change-me");
    settings.put(SslConfigs.SSL_KEYSTORE_TYPE_CONFIG, "PKCS12");
    settings.put(SslConfigs.SSL_KEYSTORE_LOCATION_CONFIG, "secrets/" + user + ".p12");
    settings.put(SslConfigs.SSL_KEYSTORE_PASSWORD_CONFIG, "change-me");
    settings.put(SaslConfigs.SASL_MECHANISM, "PLAIN");
    settings.put(SaslConfigs.SASL_JAAS_CONFIG,
        "org.apache.kafka.common.security.plain.PlainLoginModule required username=\""
        + user + "\" password=\"" + password + "\";");
  }
}
```

> Old guides set `ssl.endpoint.identification.algorithm` to nothing. Then the client no longer checks whom it talks to. Put the right name into the certificate instead, as above.

### 4. Rights

As soon as the authorizer is on, only `super.users` may do anything. All others need a rule.

```bash Who may do what
A="--bootstrap-server localhost:9093 --command-config admin.properties"
bin/kafka-topics.sh $A --create --topic orders --partitions 3
bin/kafka-acls.sh $A --add --allow-principal User:producer --producer --topic orders
bin/kafka-acls.sh $A --add --allow-principal User:consumer --consumer --topic orders --group mails
bin/kafka-acls.sh $A --list --topic orders
```

`bin/kafka-acls.sh $A --add --allow-principal User:consumer --operation Read --topic shop- --resource-pattern-type prefixed` :: For all topics that begin with `shop-`
`bin/kafka-acls.sh $A --remove --allow-principal User:producer --producer --topic orders --force` :: Take it away

```bash Try it
S="--bootstrap-server localhost:9093 --topic orders"
echo "secret" | bin/kafka-console-producer.sh $S --command-config producer.properties
bin/kafka-console-consumer.sh $S --command-config consumer.properties \
  --group mails --from-beginning --max-messages 1
```

### Users without a restart: SCRAM

Add these two lines to `server.properties`, and restart once. The brokers go on with PLAIN among themselves, and people and programs use SCRAM.

```properties Two more lines for server.properties
listener.name.secure.sasl.enabled.mechanisms=PLAIN,SCRAM-SHA-512
listener.name.secure.scram-sha-512.sasl.jaas.config=org.apache.kafka.common.security.scram.ScramLoginModule required;
```

`bin/kafka-configs.sh $A --alter --user mina --add-config 'SCRAM-SHA-512=[password=mina-secret]'` :: A new user, or a new password
`bin/kafka-configs.sh $A --describe --user mina` :: Is the user there?
`bin/kafka-configs.sh $A --alter --user mina --delete-config SCRAM-SHA-512` :: Away again

In the settings of the client, change two lines: `sasl.mechanism=SCRAM-SHA-512`, and `org.apache.kafka.common.security.scram.ScramLoginModule` in place of the plain one.

## kafkactl

A small program that is quicker to type. It is not part of Kafka: github.com/deviceinsight/kafkactl.

`kafkactl get topics` :: All topics
`kafkactl create topic orders --partitions 3` :: Make one
`kafkactl describe topic orders` :: Look at it
`kafkactl alter topic orders --config retention.ms=86400000` :: Change it
`kafkactl delete topic orders` :: Delete it
`echo "mina#book" | kafkactl produce orders --separator=#` :: Write with a key
`kafkactl consume orders --from-beginning --exit --print-keys --print-timestamps -o yaml` :: Read all, then end
`kafkactl consume orders --from-beginning --exit --print-headers -o yaml` :: With headers
`kafkactl describe consumer-group mails --only-with-lag` :: Where is it behind?
`kafkactl reset consumer-group-offset mails --topic orders --oldest --execute` :: From the beginning
`kafkactl config use-context secure` :: Change the cluster

```yaml ~/.config/kafkactl/config.yml
contexts:
  default:
    brokers:
      - localhost:9092
  secure:
    brokers:
      - localhost:9093
    sasl:
      enabled: true
      mechanism: plaintext
      username: admin
      password: admin-secret
    tls:
      enabled: true
      ca: secrets/ca.crt
      cert: secrets/consumer.crt
      certKey: secrets/consumer.key
```

## Around Kafka

| Part | For |
| Kafka Connect | Bring data in and out without a program: databases, files, search |
| Kafka Streams | Count, join and change streams in Java |
| Schema Registry | Keeps the form of messages (Avro, Protobuf, JSON), and refuses changes that would break readers |
| MirrorMaker 2 | Copies topics to another cluster |
| Tiered storage | Old messages go to cheap storage, such as S3 |
| Quotas and ACLs | Several teams share one cluster without harm |
| Hosted Kafka | Confluent Cloud, Amazon MSK, Aiven and others run it for you |
