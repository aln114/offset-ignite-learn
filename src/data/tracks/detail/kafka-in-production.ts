import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const kafkaInProductionLessons: Lesson[] = [
  {
    slug: "three-brokers-on-your-desk",
    title: "Three brokers on your desk",
    summary: "Start a cluster of three nodes, switch nodes off on purpose, and see what stops, what goes on, and what comes back.",
    level: "beginner",
    minutes: 12,
    body: [
      text("This course is about running Kafka and building on it. You should know the words topic, partition, offset, producer and consumer from the course Kafka. Everything here was tried with version 4.4.0."),
      text("The example is a small power company. Its electricity meters send a value every few minutes. The topic is called `readings`, and the key is the name of the meter, such as `meter-17`."),
      heading("Why one node is not enough to learn"),
      text("A single broker behaves well until it stops, and then nothing works. Most questions of real operation begin with the second and third machine: Who takes over? What may be missing? Who decides? You can study all of this on a laptop, because three nodes in containers behave like three servers."),
      text("You need Docker and about 4 GB of free memory."),
      heading("Start the cluster"),
      text("Save this as `cluster.sh` and run it with `sh cluster.sh`."),
      code("cluster.sh: three nodes, each with both roles", `
docker network create power
ID=$(docker run --rm apache/kafka:4.4.0 /opt/kafka/bin/kafka-storage.sh random-uuid)
for i in 1 2 3; do
  docker run -d --name k$i --hostname k$i --network power -m 1g \\
    -p 127.0.0.1:2909$i:2909$i \\
    -e CLUSTER_ID=$ID \\
    -e KAFKA_NODE_ID=$i \\
    -e KAFKA_BROKER_RACK=zone-$i \\
    -e KAFKA_PROCESS_ROLES=broker,controller \\
    -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@k1:9093,2@k2:9093,3@k3:9093 \\
    -e KAFKA_LISTENERS=IN://:9092,OUT://:2909$i,CONTROLLER://:9093 \\
    -e KAFKA_ADVERTISED_LISTENERS=IN://k$i:9092,OUT://localhost:2909$i \\
    -e KAFKA_LISTENER_SECURITY_PROTOCOL_MAP=IN:PLAINTEXT,OUT:PLAINTEXT,CONTROLLER:PLAINTEXT \\
    -e KAFKA_INTER_BROKER_LISTENER_NAME=IN \\
    -e KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER \\
    -e KAFKA_DEFAULT_REPLICATION_FACTOR=3 \\
    -e KAFKA_MIN_INSYNC_REPLICAS=2 \\
    -e KAFKA_AUTO_CREATE_TOPICS_ENABLE=false \\
    -e KAFKA_JMX_PORT=9999 -e KAFKA_JMX_HOSTNAME=k$i \\
    apache/kafka:4.4.0
done`),
      text("Two things must be right, or the nodes do not form one cluster."),
      list(
        "`CLUSTER_ID` is the same for all. It says \"we belong together\".",
        "`KAFKA_NODE_ID` is different for each. It says \"this is me\". Two nodes with one number cannot live in the same cluster.",
      ),
      text("The line with `JMX` opens a door for measuring. A later lesson uses it."),
      text("On real servers, choose numbers that match the machine names, for example 12 for `kafka12`. At three in the morning, nobody wants to look up which machine is broker 7. In old configurations the setting is called `broker.id`. The present name is `node.id`."),
      text("Inside the container network, the nodes are `k1`, `k2` and `k3` with port 9092. Programs on your own computer use `localhost:29091`, `localhost:29092` and `localhost:29093`."),
      heading("Two short helpers"),
      text("All tools are in the folder `/opt/kafka/bin` of each container. Two lines save much typing."),
      code("For your shell session", `
k() { docker exec -i -w /opt/kafka/bin k1 "$@"; }
B="--bootstrap-server k1:9092,k2:9092,k3:9092"`),
      text("The rest of the course uses `k` and `$B`. So `k ./kafka-topics.sh $B --list` means: run this tool in the container `k1` and ask any of the three brokers."),
      code("The first topic", `
k ./kafka-topics.sh $B --create --topic readings --partitions 6
k ./kafka-topics.sh $B --describe --topic readings`),
      code("Shortened answer", `
Partition: 0  Leader: 1  Replicas: 1,2,3  Isr: 1,2,3
Partition: 1  Leader: 2  Replicas: 2,3,1  Isr: 2,3,1
Partition: 2  Leader: 3  Replicas: 3,1,2  Isr: 3,1,2
Partition: 3  Leader: 2  Replicas: 2,3,1  Isr: 2,3,1
Partition: 4  Leader: 3  Replicas: 3,1,2  Isr: 3,1,2
Partition: 5  Leader: 1  Replicas: 1,2,3  Isr: 1,2,3`),
      text("Each partition has a leader, which takes the writes, and two more copies. `Isr` lists the copies that are up to date. Each broker leads two partitions, so the work is shared evenly. That is a good reason to choose a number of partitions that is a multiple of the number of brokers."),
      heading("One node goes"),
      code("Stop node 2", `
docker stop k2
k ./kafka-topics.sh $B --describe --under-replicated-partitions
k ./kafka-topics.sh $B --describe --under-min-isr-partitions`),
      text("The first command lists all six partitions, because each of them lacks a copy. Partitions 1 and 3 have a new leader now, broker 3. The second command prints nothing: every partition still has the two copies that `min.insync.replicas=2` demands. So writing goes on. Try it:"),
      code("Write a value", `
echo "meter-17:0.4" | k ./kafka-console-producer.sh $B --topic readings \\
  --reader-property parse.key=true --reader-property key.separator=:`),
      text("This is the state for which clusters are built. One machine is away, planned or not, and no program notices more than a short pause."),
      heading("Two nodes go"),
      code("Stop node 3 as well, then write again", `
docker stop k3`),
      text("The same write now ends like this:"),
      code("From my run, shortened", `
Got error produce response ... retrying (0 attempts left). Error: NOT_ENOUGH_REPLICAS
NotEnoughReplicasException: Messages are rejected since there are fewer
in-sync replicas than required.`),
      text("Broker 1 is alive and has all data. It still refuses, because a record with one copy only could be lost with the next fault. This is wanted."),
      text("Something else is broken too, and it is easier to miss. Our nodes are also the controllers, the part that keeps the list of topics and chooses leaders. Controllers decide by majority. One of three is no majority. In my test, creating a topic ended after one minute with a `TimeoutException`."),
      note("Remember the sum: 3 controllers survive the loss of 1, and 5 survive the loss of 2. A fourth controller adds no safety over three, because 4 also survive only 1."),
      text("For important systems, run brokers and controllers on separate machines. Then heavy traffic on a broker cannot disturb the decisions, and you can restart brokers without thinking about the majority. Nodes with both roles are fine for tests and small installations."),
      heading("Back again"),
      code("Start both, wait some seconds, look", `
docker start k2 k3
k ./kafka-topics.sh $B --describe --topic readings`),
      text("All copies are in the list `Isr` again. The brokers fetched what they had missed, and nobody had to help. But look at the leaders: in my run, all six were on broker 1. The other two brokers copied and did nothing else."),
      text("Kafka calls the first broker in the list `Replicas` the preferred leader. Every five minutes a background task looks for an uneven spread and repairs it. You do not have to wait:"),
      code("Give the leaders back", `
k ./kafka-leader-election.sh $B --election-type PREFERRED --all-topic-partitions`),
      text("The answer named partitions 1, 2, 3 and 4, and afterwards the leaders were 1, 2, 3, 2, 3, 1 again, as on the first day."),
      text("This is worth remembering for later. After every restart, check the leaders before you search for the reason why one broker is so busy."),
      heading("Keep it or clean up"),
      text("The next lessons use this cluster. `docker stop k1 k2 k3` puts it to sleep with its data, and `docker start k1 k2 k3` wakes it up. To remove everything:"),
      code("Remove all", `
docker rm -f k1 k2 k3
docker network rm power`),
    ],
    check: {
      question: "Three nodes have both roles. Two of them are switched off. A producer uses `acks=all`, and the topics have three copies and a minimum of 2. What works?",
      options: ["Everything, because the last node has a copy of all data", "Writing works, but reading does not", "Topics can still be created, but the new ones have only one copy", "Neither writing nor creating topics, because there are too few copies and the controllers have no majority"],
      answer: 3,
      why: "A write needs two copies in sync, and a decision of the controllers needs two of three voices. One node has neither.",
    },
  },
  {
    slug: "sizing-a-cluster",
    title: "How big must the cluster be?",
    summary: "Calculate disks, network, partitions and brokers from a few figures, and plan enough reserve for a failure.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("\"How many brokers do we need?\" sounds like a question for experts. In truth it is a small calculation. Four things can run out: disk space, network, the number of partition copies, and processor time. Calculate each one, and take the largest answer."),
      heading("Collect the figures"),
      text("Write down these figures first. If you do not know them, estimate them and write \"estimated\" next to them."),
      list(
        "How many bytes arrive per second, on average and at the peak?",
        "How many groups read each topic?",
        "How long must records stay?",
        "How many copies are kept?",
      ),
      code("Our power company", `
arriving, average            10 MB per second
arriving, peak               40 MB per second (each evening)
reading groups               3
retention                    7 days
copies                       3`),
      text("The figures are after compression, because that is what travels and what is stored."),
      heading("Disk space"),
      code("Space for one week", `
10 MB x 86,400 seconds x 7 days  =   6.0 TB
x 3 copies                       =  18.1 TB
+ 10 % for indexes and others    =  20.0 TB
disks at most 70 % full          =  28.5 TB to buy`),
      text("Use the average here, not the peak, because a disk collects over days. The free part is not waste. You need it when a reader asks for longer retention, when a broker must take over partitions of another one, and when traffic grows."),
      text("Remember that Kafka deletes whole files, so old records stay longer than the retention says. For topics with little traffic, this can double their size."),
      note("Limits by size count for each partition. If `retention.bytes` is 10 GB and you go from 6 to 12 partitions, the topic may use twice as much space. Nobody will have changed the limit."),
      heading("Network"),
      text("Data comes in once and goes out several times."),
      code("Bytes through the network at the peak", `
in from producers       40 MB per second
copies to followers     40 x 2  =   80 out, and 80 in again on the other brokers
to three groups         40 x 3  =  120 out
-----------------------------------------
all brokers, in        120 MB per second
all brokers, out       200 MB per second`),
      text("The number of readers is the multiplier that people forget. A new group that reads everything adds another 40 MB per second."),
      text("A network card with 1 Gbit per second carries about 120 MB per second in each direction. So the whole cluster needs at least two such cards for the outgoing data, and then nothing is left. With 10 Gbit cards, the network is hardly a topic for this company. When a network card is full, the copies fall behind first, and the cluster loses its safety at the worst moment."),
      text("Copying to a second data centre counts as one more reader."),
      heading("Copies per broker"),
      text("Each copy of a partition costs open files, memory and work when a broker fails."),
      code("Partition copies", `
60 topics x 12 partitions x 3 copies  =  2,160
on 4 brokers                          =    540 for each`),
      text("That is little. Guides with old limits, such as 4,000 copies per broker, were written for clusters with ZooKeeper. Later advice for well tuned clusters went up to about 14,000 per broker, and KRaft clusters hold many more partitions in total. But the limit is not a goal. After a hard stop, a broker with 10,000 copies needs much longer to be ready than one with 500."),
      heading("How many partitions for one topic"),
      text("The slowest reader decides, because one partition is handled by one member of a group."),
      code("From the reader to the partitions", `
peak of the topic                     40 MB per second
one member writes to a database at     4 MB per second
partitions                            40 / 4 = 10, with reserve 12 or 18`),
      text("If you have no figures at all, a rule of thumb helps: one partition should not collect more than about 6 GB per day. Our topic would collect 864 GB per day. That is an example where the rule of thumb gives 144, much more than the calculation. A calculation always beats a rule of thumb."),
      text("Further points for the number:"),
      list(
        "In the cloud, a disk may allow only a fixed number of operations per second. Many small partitions cause many small operations.",
        "A program that mirrors to another cluster handles a partition in one piece too. A single giant partition can be the bottleneck there.",
        "With keys, more partitions later change the place of the keys. So calculate with the traffic that you expect in two years.",
      ),
      heading("Brokers: take the largest answer"),
      code("The four answers for machines with 8 TB and 10 Gbit", `
disk         20 TB / (8 TB x 70 %)          =  3.6  ->  4
network      200 MB / about 800 MB usable   =  0.3  ->  1
copies       2,160 / 4,000                  =  0.6  ->  1
three copies in three zones                         ->  3 at least`),
      text("The largest answer is 4, from the disk. Now ask the most important question: what if one is missing? With 4 brokers and one away, the other three must carry everything: 200 MB per second is no problem for them, and the missing space does not have to be replaced during a short failure. So 4 is enough. If the calculation says that three machines would be at 95 percent, buy a fifth."),
      text("More, smaller machines or fewer, larger ones? With 4 brokers, a failure takes away a quarter of the strength. With 12 smaller ones, it is a twelfth, and refilling a replaced machine takes less time. But you have more machines to care for. For most companies, between 3 and 10 brokers is the right region."),
      heading("Copies and the minimum"),
      text("Kafka refuses writes if fewer than `min.insync.replicas` copies are in sync. So the number of copies must be larger than this minimum."),
      list(
        "One more than the minimum: one broker may be away. The usual case is 3 copies with a minimum of 2.",
        "Two more than the minimum: one broker is away for maintenance, and another one may fail at the same time. This is 4 copies with a minimum of 2.",
      ),
      text("The second form costs a third more disk and network than the first. It is worth it for few topics, not for all. The number of copies can be chosen for each topic."),
      heading("Old data can move out"),
      text("In our calculation, the disk decided the number of brokers. If a team now wants 90 days, you would need 13 times the space and many brokers that do nothing but hold disks. For this case there is tiered storage, which moves old files into cheap object storage. A later lesson shows it."),
      heading("Check with a load test"),
      text("Calculation finds the size, and a test finds the mistakes. Kafka brings two programs for it."),
      code("Write and read as fast as possible", `
k ./kafka-topics.sh $B --create --topic load --partitions 12
k ./kafka-producer-perf-test.sh $B --topic load --num-records 1000000 \\
  --record-size 500 --throughput -1
k ./kafka-consumer-perf-test.sh $B --topic load --num-records 1000000`),
      text("Test with your number of copies, your record size, your compression and encryption. Then stop one broker during the test and look again. A cluster that is fast only on good days is too small."),
      text("Three containers on one laptop share one disk and one processor. Their figures say nothing about real servers."),
    ],
    check: {
      question: "A cluster receives 20 MB per second, keeps 3 copies, and 4 groups read everything. How much data leaves the brokers per second?",
      options: ["20 MB", "80 MB", "120 MB", "240 MB"],
      answer: 2,
      why: "2 copies to the followers and 4 groups, so 6 times 20 MB. The first copy comes from the producers and does not leave a broker.",
    },
  },
  {
    slug: "tuning-the-machine-under-a-broker",
    title: "Preparing a machine for a broker",
    summary: "Set memory, disks, limits and network of a Linux server for Kafka, and know why each value helps.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Kafka runs on a fresh Linux server without any tuning. For a test this is fine. Under heavy load, a handful of settings decide whether the server stays calm. This lesson explains each one, so that you can judge advice from the internet yourself."),
      text("Run Kafka on Linux. Windows and macOS are good enough for a developer's machine, and on Windows a container or the Linux subsystem WSL is the way."),
      heading("Two kinds of memory"),
      text("A broker uses memory in two very different ways."),
      list(
        "The heap: memory of the Java process. The broker keeps its lists and requests there. 5 to 6 GB are enough for most brokers.",
        "The page cache: memory in which Linux keeps parts of files. It is all memory that nobody else uses.",
      ),
      text("New records go into the page cache first, and Linux writes them to disk a little later. A reader that is near the end gets its records from the same memory. The disk is not touched at all."),
      text("So on a server with 64 GB, give 6 GB to Java and leave the rest free. A common mistake is a heap of 40 GB: Java gets memory that it does not need, and the page cache shrinks."),
      code("How much cache is needed? A rough rule", `
data written per second x 30 seconds
200 MB x 30 = 6 GB`),
      text("With this, all readers that are less than half a minute behind are served from memory. Do not put other large programs on the same machine, because they take the cache away."),
      heading("Start options for Java"),
      code("In the environment of the broker", `
export KAFKA_HEAP_OPTS="-Xms6g -Xmx6g"`),
      text("The same value for the first and the largest size avoids surprises later. The start script adds fitting options for the garbage collector by itself. The garbage collector is the part of Java that finds memory which is no longer used. The script chooses G1, a collector that works in small steps, with these goals:"),
      list(
        "`-XX:MaxGCPauseMillis=20`: pauses should be about 20 ms. The normal goal of Java is 200 ms.",
        "`-XX:InitiatingHeapOccupancyPercent=35`: start to clean up when the heap is 35 percent full, not 45. Early and small is better than late and large.",
      ),
      text("You need to change them only if you have measured long pauses."),
      note("The container image is an exception. It replaces these options with its own. On my test cluster with 1.2 GB per container, Java chose the simplest collector: the log said `Using Serial`. That is good for a laptop and bad for a server."),
      text("If you run the image in production, give the options yourself in the variable `KAFKA_JVM_PERFORMANCE_OPTS`, and look at the first lines of the file `kafkaServer-gc.log` in the broker's log folder."),
      text("For the version of Java: brokers need 17 or newer, and the Kafka documentation recommends 25. Client programs work from Java 11 on."),
      heading("Never swap"),
      text("Swapping means that Linux moves memory of a process to the disk to make room. If a part of the broker's memory comes back from a disk, everything waits."),
      code("/etc/sysctl.d/90-kafka.conf, part 1", `
vm.swappiness = 1`),
      text("A low value tells Linux: rather give up page cache than swap. Why 1 and not 0? On old kernels, 0 meant \"only in the greatest need\". Since kernel 3.5 it means practically never. Then the system may kill a process when the memory is full. With 1, there is a last way out before that."),
      heading("When written data goes to the disk"),
      text("Changed pages in the page cache that are not on the disk yet are called dirty pages. Two values control them. Both are percentages of the available memory."),
      code("/etc/sysctl.d/90-kafka.conf, part 2", `
vm.dirty_background_ratio = 5
vm.dirty_ratio = 60`),
      list(
        "At the first limit, Linux begins to write in the background. A lower value than the usual 10 starts earlier, so the disk gets an even flow.",
        "At the second limit, programs that write must wait until enough is on the disk. A higher value than the usual 20 lets Kafka get through short peaks without such a stop.",
      ),
      text("The price: more data is only in memory. If the power fails, this server loses it. That is acceptable only because other brokers have copies. With one copy, leave the second value alone."),
      text("Watch the real numbers under load before you change anything:"),
      code("Look at the dirty pages", `
grep -E "^nr_(dirty|writeback)" /proc/vmstat`),
      code("My laptop during a load test", `
nr_dirty 75102
nr_writeback 0
nr_dirty_threshold 585258
nr_dirty_background_threshold 292272`),
      text("The unit is a page, mostly 4 KB. 75,102 pages are about 290 MB, far from both limits."),
      text("Do not try to help with `flush.messages` or `flush.ms` in Kafka. Many small forced writes slow the broker down, and the copies protect the data better."),
      heading("Files and maps"),
      text("Each segment, that is each file with a part of a partition, needs several open files. The broker keeps them all open, also the old ones. Each client connection needs one more."),
      code("Allow many open files, in the systemd unit of the broker", `
[Service]
LimitNOFILE=100000`),
      text("There is a second limit that is easy to forget. The index files are mapped into memory, two maps for each segment. Linux usually allows about 65,000 maps for one process."),
      code("When does it break?", `
65,530 maps / 2 per segment  =  about 32,000 segments
4,000 partition copies with 10 segments each  =  40,000 segments: too many`),
      code("/etc/sysctl.d/90-kafka.conf, part 3", `
vm.max_map_count = 400000`),
      text("Without this, a growing broker one day stops with an error about memory although plenty is free."),
      heading("Disks and file system"),
      list(
        "Give Kafka disks of its own. The system and the log files of programs live elsewhere.",
        "Use XFS as the file system. Ext4 works too, but needs risky options to be as fast.",
        "Mount with `noatime`. Otherwise Linux notes the time of each read, which means a write for each read. Kafka never looks at that time.",
        "Several disks in one server: name one folder per disk in `log.dirs`, separated by commas.",
      ),
      text("With several folders, know this rule: a new partition goes to the folder with the fewest partitions. Kafka does not look at the free space. One disk with three huge partitions and another with three tiny ones look equal to it. A partition can also never be split between two disks. The tool `kafka-log-dirs.sh` shows the sizes, and `kafka-reassign-partitions.sh` can move a copy from one disk to another."),
      text("SSDs are right for many clients and short delays. Classic hard disks are cheaper for much data that is rarely read. In the cloud, use disks that outlive the machine. A disk that belongs to a virtual machine can be empty after a move."),
      heading("Network"),
      text("The memory for each connection is small by default. That hurts most over long distances, for example when you copy to another data centre."),
      code("/etc/sysctl.d/90-kafka.conf, part 4", `
net.core.wmem_max = 2097152
net.core.rmem_max = 2097152
net.ipv4.tcp_wmem = 4096 65536 2048000
net.ipv4.tcp_rmem = 4096 65536 2048000
net.ipv4.tcp_max_syn_backlog = 4096
net.core.netdev_max_backlog = 5000`),
      text("The three numbers are the smallest, the first and the largest size in bytes. The last number must not be above the value of `net.core`. The two backlogs are waiting rooms: one for new connections, one for packets that the kernel has not handled yet. `sysctl --system` loads all parts."),
      heading("Racks and power"),
      text("Kafka can protect you from the loss of a rack only if it knows the racks. Give each broker the setting `broker.rack`, with the name of the rack or of the zone in the cloud. New partitions then get their copies in different racks."),
      text("This happens only at the creation. If you move partitions by hand later, you can put all copies into one rack, and Kafka does not warn. Check it after each move. Tools such as Cruise Control do this for you."),
      text("Also ask what the racks share: one power line, one switch? Then they fail together, whatever their names are."),
      heading("After a crash"),
      text("After a clean stop, a broker starts within seconds. After a crash, it must check the last files of each partition. The number of helpers for this is `num.recovery.threads.per.data.dir`. The default is 2 for each folder in `log.dirs`. With 3 folders and a value of 8, 24 threads work at the start. For brokers with thousands of partitions, this can save hours, and it costs nothing in normal operation."),
    ],
    check: {
      question: "A server has 64 GB of memory and runs only a broker. Readers are usually a few seconds behind. What is a good plan for the memory?",
      options: ["56 GB heap, because more heap is always faster", "32 GB heap and 32 GB swap space", "About 6 GB heap, and leave the rest to Linux for the page cache", "1 GB heap, because Kafka does not use the heap"],
      answer: 2,
      why: "The broker needs little heap. The free memory keeps the newest parts of the files, and readers near the end get their data from there.",
    },
  },
  {
    slug: "the-admin-client-in-java",
    title: "The admin client: topics from your own program",
    summary: "Create and check topics, read settings and avoid blocking, with the admin client of the Java library.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Everything that the command line tools do, a program can do as well. The Java library contains the interface `Admin` for this. The tools themselves are built on it."),
      text("Typical uses are a program that checks its topics at the start, an internal web page where teams order topics, and small rescue tools for a bad night."),
      heading("Open and close"),
      code("One client for the whole program", `
Admin admin = Admin.create(Map.<String, Object>of(
    "bootstrap.servers", "localhost:29091,localhost:29092",
    "client.id", "tariffs"));`),
      text("The client may be used by many threads. Close it at the end. `close()` waits until all open requests are answered, `close(Duration.ofSeconds(5))` waits no longer than that."),
      text("Old examples use the class `AdminClient`. It still exists, and `Admin` is the present name."),
      text("There are few settings. The important one is time: a call gives up after `default.api.timeout.ms`, one minute by default, repeats included. For a single call you can pass a shorter limit, as shown below."),
      heading("Every answer is a promise"),
      text("No method of this client waits. `createTopics` sends a request and returns at once with an object that contains futures. A future is a promise of a later result. You wait for it with `get()`."),
      code("All futures of a call together", `
admin.deleteTopics(List.of("old-tariffs")).all().get();`),
      text("Two things follow from this design."),
      text("First: if you do not look at the future, you do not see the error. A line without `get()` that fails leaves no trace."),
      text("Second: \"finished\" means that the controller has accepted the change. The brokers hear of it a moment later. So a list of topics directly after a creation can miss the new one. Do not build a program that breaks on this. Ask again after a short pause."),
      heading("The real error is one level deeper"),
      text("When the server answers with an error, `get()` throws an `ExecutionException`. This is only the wrapping. The reason is inside, and you reach it with `getCause()`."),
      code("What came out in my tests", `
org.apache.kafka.common.errors.TopicExistsException: Topic 'prices' already exists.
org.apache.kafka.common.errors.InvalidReplicationFactorException: The target replication
factor of 5 cannot be reached because only 3 broker(s) are registered ...`),
      heading("A program that checks its topics"),
      text("Many programs depend on the form of a topic. A table of tariffs needs a compacted topic, because old tariffs of living customers must not disappear. If somebody creates the topic with the default settings, everything looks fine for seven days. Then the records vanish."),
      text("So let the program say what it needs, create the topic if it is missing, and complain if it looks different."),
      code("Create or compare", `
record Wish(String topic, int partitions, Map<String, String> configs) { }

static List<String> ensure(Admin admin, Wish w) throws Exception {
    try {
        admin.createTopics(List.of(
            new NewTopic(w.topic(), Optional.of(w.partitions()), Optional.empty())
                .configs(w.configs()))).all().get(20, TimeUnit.SECONDS);
        return List.of();
    } catch (ExecutionException e) {
        if (!(e.getCause() instanceof TopicExistsException)) throw e;
    }
    var problems = new ArrayList<String>();
    var found = admin.describeTopics(List.of(w.topic()))
        .topicNameValues().get(w.topic()).get();
    if (found.partitions().size() != w.partitions())
        problems.add("partitions: " + found.partitions().size());
    var id = new ConfigResource(ConfigResource.Type.TOPIC, w.topic());
    var config = admin.describeConfigs(List.of(id)).all().get().get(id);
    w.configs().forEach((name, value) -> {
        if (!config.get(name).value().equals(value))
            problems.add(name + ": " + config.get(name).value());
    });
    return problems;
}`),
      text("I called it three times. The first call created the topic, the second found it as wanted, and the third asked for something else:"),
      code("The three answers", `
[]
[]
[partitions: 3, cleanup.policy: compact]`),
      text("Look at three decisions in this code."),
      list(
        "It does not first ask for a list and then create. Between the two steps, a second instance could create the topic. \"Try, and handle `TopicExistsException`\" has no such gap. It also does not load thousands of names to find one.",
        "The number of copies is `Optional.empty()`. That means \"use the default of the cluster\". A developer's laptop with one broker and the real cluster can both run the same code.",
        "It reports differences and repairs nothing. Changing a topic of other people without asking is a bad habit for a program.",
      ),
      text("If you only want to know whether a creation would work, use `new CreateTopicsOptions().validateOnly(true)`. The cluster checks everything and creates nothing. That is useful in a form where a team orders a topic."),
      note("Some companies forbid programs to create topics. Then keep only the second half: compare, and stop with a clear message."),
      heading("Reading and changing settings"),
      text("`describeConfigs` returns each setting with its value and its origin. `isDefault()` is true only if nobody has changed it, neither for the topic nor for the brokers."),
      text("Changes go through `incrementalAlterConfigs`, with one of four operations."),
      list(
        "`SET`: write this value.",
        "`DELETE`: remove the own value, so that the default counts again.",
        "`APPEND`: add an entry to a list.",
        "`SUBTRACT`: take an entry out of a list.",
      ),
      code("Compact, and also delete very old entries", `
var id = new ConfigResource(ConfigResource.Type.TOPIC, "prices");
admin.incrementalAlterConfigs(Map.of(id, List.of(
    new AlterConfigOp(new ConfigEntry("cleanup.policy", "delete"), OpType.APPEND),
    new AlterConfigOp(new ConfigEntry("retention.ms", "86400000"), OpType.SET)
))).all().get();`),
      text("Before, the policy was `compact`. Afterwards it was `compact,delete`. All other settings of the topic stay as they are."),
      text("Reading settings can also save a night. If the settings file of a broker is lost, ask one of the other brokers for its settings with `ConfigResource.Type.BROKER` and build the file from the answer."),
      heading("Do not block a server"),
      text("In a script, `get()` is fine. In a web server, a blocked thread is expensive. Kafka's futures take a function that runs when the answer is there."),
      code("Answer later", `
admin.describeTopics(List.of(name), new DescribeTopicsOptions().timeoutMs(2000))
    .topicNameValues().get(name)
    .whenComplete((topic, error) -> {
        if (error != null) reply(504, "no answer: " + error.getMessage());
        else reply(200, topic.partitions().size() + " partitions");
    });`),
      text("Here `reply` stands for the way in which your web server sends an answer. The program goes on at once, and a hundred requests can wait without a hundred threads."),
      text("In my test, the function ran in a thread with the name `kafka-admin-client-thread | adm`. This thread does all the work of the client. So keep the function short, and never call `get()` in it: the thread would wait for an answer that only it can receive."),
      heading("Testing without a cluster"),
      text("`Admin` is an interface. In a unit test you can pass an object of your own, or one from a library such as Mockito, and check which calls your code makes. For the behaviour itself, start a real broker in a container. It takes seconds, and it knows rules that your imitation does not have."),
      text("Older texts recommend the class `MockAdminClient` from the test package of the Kafka clients. I looked into this package for version 4.4, and the class is not in it. It was never a promised part of the library."),
    ],
    check: {
      question: "A program calls `admin.createTopics(...)` without looking at the result. The user of the program has no right to create topics. What happens?",
      options: ["The call throws an exception at once", "The topic is created with default settings", "Nothing visible: the error is inside a future that nobody asks", "The client stops the whole program"],
      answer: 2,
      why: "The method only sends the request. Errors arrive in the future and are seen only by code that calls `get()` or registers a function.",
    },
  },
  {
    slug: "admin-client-for-repairs",
    title: "Repair tools with the admin client",
    summary: "Write small programs for lag, for starting again at a time, for deleting old records and for moving copies.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Tools on the command line are enough for one topic. When you have 80 groups or a rule from the law, you want a program. This lesson contains four small ones. Practise them on your three brokers, not in the middle of a failure."),
      heading("Lag of a group"),
      text("Lag is the distance between the saved position of a group and the end of the partition. The admin client gives both numbers."),
      code("Lag for each partition", `
static Map<TopicPartition, Long> lag(Admin admin, String group) throws Exception {
    var saved = admin.listConsumerGroupOffsets(group)
        .partitionsToOffsetAndMetadata().get();
    var ask = new HashMap<TopicPartition, OffsetSpec>();
    saved.keySet().forEach(tp -> ask.put(tp, OffsetSpec.latest()));
    var ends = admin.listOffsets(ask).all().get();
    var lag = new HashMap<TopicPartition, Long>();
    saved.forEach((tp, place) ->
        lag.put(tp, ends.get(tp).offset() - place.offset()));
    return lag;
}`),
      text("This works also when no member of the group is alive. That is its advantage over the numbers that a consumer reports about itself: a dead consumer reports nothing."),
      text("Old programs read the topic `__consumer_offsets` directly. Do not do that. Its format is an internal matter of Kafka and may change."),
      text("A partition is missing in the answer if the group has never saved a position for it. For a new topic, this is the most interesting case. So compare the answer with the full list of partitions."),
      heading("Listing groups without surprises"),
      text("`admin.listGroups()` returns all kinds of groups, with type and state. The answer can be read in three ways."),
      list(
        "`all()`: fails completely if one broker did not answer.",
        "`valid()`: only the good part. Errors are swallowed.",
        "`errors()`: the list of the problems.",
      ),
      text("A monitoring program should use `valid()` for the numbers and also write down `errors()`. Otherwise groups disappear from your chart, and it looks as if they were deleted."),
      heading("Start again at a point in time"),
      text("`listOffsets` can search by time: `OffsetSpec.forTimestamp(ms)` gives the first record that is as young as this time or younger."),
      code("Set a stopped group to a time", `
static void restartAt(Admin admin, String group, String topic, Instant time)
        throws Exception {
    var parts = admin.describeTopics(List.of(topic))
        .topicNameValues().get(topic).get().partitions();
    var byTime = new HashMap<TopicPartition, OffsetSpec>();
    var end = new HashMap<TopicPartition, OffsetSpec>();
    for (var p : parts) {
        var tp = new TopicPartition(topic, p.partition());
        byTime.put(tp, OffsetSpec.forTimestamp(time.toEpochMilli()));
        end.put(tp, OffsetSpec.latest());
    }
    var found = admin.listOffsets(byTime).all().get();
    var ends = admin.listOffsets(end).all().get();
    var target = new HashMap<TopicPartition, OffsetAndMetadata>();
    found.forEach((tp, info) -> target.put(tp, new OffsetAndMetadata(
        info.offset() >= 0 ? info.offset() : ends.get(tp).offset())));
    admin.alterConsumerGroupOffsets(group, target).all().get();
}`),
      text("Two traps are hidden here."),
      list(
        "If no record is that young, the answer is -1 and not an error. This happens in quiet partitions. Without the check in the code, you would try to save the position -1.",
        "The time is in milliseconds since 1970. A program that passes seconds asks for a moment in January 1970, and gets the oldest record of the topic. I tried it: the answer was offset 0, without any warning.",
      ),
      text("I tested the method with 300 records, one per minute, spread over 3 partitions. Set back by one hour, the lag was 20 in each partition."),
      text("The group must be stopped. While members are active, the cluster refuses with an `UnknownMemberIdException`. The name is strange, but logical: somebody who is not a member tries to save a position. The admin client has no command that stops the group. You must stop the program itself."),
      text("Do not delete the positions with the idea that the group then starts at the beginning. After a deletion, the setting `auto.offset.reset` of the consumer decides, and its default jumps to the end. Set the wished position openly."),
      note("A group that keeps sums must also set back its sums. If you repeat the readings since 3 o'clock and add them to a total that already contains them, everything is counted twice."),
      heading("Delete everything before a day"),
      text("Kafka's retention deletes whole files, so single records can stay longer than allowed. If a law says \"not older than 30 days\", let a program cut the partitions each night."),
      code("Forget what is older than a time", `
static void forgetBefore(Admin admin, List<TopicPartition> parts, Instant time)
        throws Exception {
    var ask = new HashMap<TopicPartition, OffsetSpec>();
    for (var tp : parts) ask.put(tp, OffsetSpec.forTimestamp(time.toEpochMilli()));
    var cut = new HashMap<TopicPartition, RecordsToDelete>();
    admin.listOffsets(ask).all().get().forEach((tp, info) ->
        cut.put(tp, RecordsToDelete.beforeOffset(info.offset())));
    admin.deleteRecords(cut).all().get();
}`),
      text("Here the answer -1 is welcome. For `beforeOffset`, -1 means \"up to the end\", and that is right: if no record is young enough, all may go. In my test, a cut one hour before the end moved the start of each partition from 0 to 80. With a time in the future, the start moved to 100, and the partitions were empty."),
      text("Readers no longer get these records from this moment. The files on the disk disappear later, in the background, when a whole file is behind the mark. If the content must be destroyed for certain, encrypt it with a key for each person, and destroy the key."),
      text("The method does not work for topics that are only compacted."),
      heading("Choose the leader"),
      text("`electLeaders` starts an election for certain partitions. There are two kinds."),
      list(
        "`ElectionType.PREFERRED`: give the leadership back to the first broker in the list. It is safe. If there is nothing to do, you get an `ElectionNotNeededException`. Treat it as success.",
        "`ElectionType.UNCLEAN`: a copy that is not up to date may lead. All records that it lacks are lost. This is the last way out when no good copy will ever return.",
      ),
      text("With `null` for the partitions, the call concerns all partitions of the cluster. For the second kind, never do that."),
      heading("Move copies"),
      text("A machine is to be replaced, or one broker has too much work. Then partitions must get other places. You give a complete new list of brokers for each partition."),
      code("Partition 0 to the brokers 3, 2 and 1", `
var tp = new TopicPartition("proof", 0);
admin.alterPartitionReassignments(Map.of(
    tp, Optional.of(new NewPartitionReassignment(List.of(3, 2, 1))))).all().get();
admin.listPartitionReassignments().reassignments().get();   // what is running?
admin.alterPartitionReassignments(Map.of(tp, Optional.empty())).all().get();   // cancel`),
      list(
        "The first broker in the list becomes the preferred leader. If you write 1 in front everywhere, broker 1 will do all the work.",
        "A longer list adds copies, a shorter one removes them.",
        "An empty `Optional` cancels a move that is still running and brings back the old state. If nothing is running, you get a `NoReassignmentInProgressException`.",
        "Large partitions fill the network. The command line tool can limit the speed. Your program would have to set the settings for this itself, so for big moves the tool is better.",
      ),
      heading("Who am I talking to?"),
      text("`describeCluster()` gives the identity of the cluster and the list of brokers. Compare the identity with an expected value at the start of each dangerous tool. A rescue program that runs against the wrong cluster is worse than the failure."),
      text("The answer also names a \"controller\". With KRaft, do not read much into it. In my cluster it named broker 3 while node 1 was the active controller. The brokers name some broker there that will pass on your requests. The true answer comes from `describeMetadataQuorum()`."),
      heading("Partitions only grow"),
      code("Two more partitions for a topic with 6", `
admin.createPartitions(Map.of("readings", NewPartitions.increaseTo(8))).all().get();`),
      text("The number is the new total and not the difference. You know the price already: keys change their place."),
    ],
    check: {
      question: "A program calls `listOffsets` with `OffsetSpec.forTimestamp` for ten o'clock. In partition 4, the last record is from nine o'clock. What does it get for partition 4?",
      options: ["The offset of the record from nine o'clock", "An exception", "The offset -1", "The offset 0"],
      answer: 2,
      why: "There is no record from ten o'clock or later. The answer is -1, and the program must decide what this means for its task.",
    },
  },
  {
    slug: "the-way-of-a-request",
    title: "Inside a broker: the way of a request",
    summary: "Follow writes and reads through threads, queues and waiting rooms, and learn which setting belongs to which station.",
    level: "advanced",
    minutes: 12,
    body: [
      text("When a cluster is slow, somebody asks: \"Is it the network, the disk, or the other brokers?\" The broker measures each station of a request separately. To read these numbers, you must know the stations."),
      heading("Everything is a request"),
      text("Clients and brokers speak a binary protocol. The client always begins: it opens a connection, sends a request and gets an answer. The broker never calls a client. Followers and controllers use the same protocol."),
      text("Each request has the same header with four parts."),
      list(
        "The type, such as Produce for writing, Fetch for reading, Metadata for the question who leads what.",
        "The version of this type.",
        "A number, the correlation id, which comes back in the answer. It appears in log lines, so you can match a question with its answer.",
        "The `client.id`, the name that the program gave itself.",
      ),
      text("Requests of one connection are handled in the order in which they came. This is the base of all promises about order in a partition."),
      heading("Old and new versions together"),
      text("A client from last year and a broker from today must understand each other. So the client first asks which versions the broker knows, and both use the highest common one. For each request type, the broker supports several versions."),
      text("This is why you can update brokers and clients at different times. The usual order is brokers first. There is a limit, though. Kafka 4.0 removed very old versions: brokers of version 4 need clients of version 2.1 or newer, and Java clients of version 4 need brokers of version 2.1 or newer."),
      code("What does this broker know?", `
k ./kafka-cluster.sh api-versions $B`),
      text("In older versions, the tool for this is `kafka-broker-api-versions.sh`."),
      heading("The stations"),
      steps(
        "An acceptor thread waits at the port and takes new connections. There is one for each listener.",
        "It gives each connection to a network thread. This thread reads requests and writes answers. Setting: `num.network.threads`, 3 for each listener.",
        "The network thread puts the request into the request queue. Setting: `queued.max.requests`, 500. If the queue is full, the network threads stop reading.",
        "An I/O thread takes the request and does the work: check the rights, write to the file, read from the file. Setting: `num.io.threads`, 8.",
        "If the answer must wait for something, the request goes into the purgatory. That is a waiting room, so that no thread is blocked.",
        "The answer goes into the response queue of the network thread, which sends it.",
      ),
      text("Analogy: in an office, the front desk takes the papers and puts them on a pile. Clerks work through the pile. Papers that need a second signature lie in a tray until the signature is there. The clerk does not stand next to the tray."),
      text("From this you can see what a slow answer means. A long time in the request queue says: too few I/O threads, or they wait for slow disks. A long time in the waiting room is something else, and often it is no problem at all."),
      heading("A write"),
      text("The I/O thread first asks some questions. May this user write here? Is this broker the leader? With `acks=all`: are enough copies in sync? If one answer is no, the client gets an error, and nothing is written."),
      text("Then the records go to the end of the file. In truth they go into the page cache, the memory in which Linux keeps parts of files. The broker does not wait for the disk."),
      text("With `acks=1`, the answer is ready now. With `acks=all`, the request goes into the waiting room until all copies in sync have the records."),
      text("How does the leader learn that a follower has them? The follower asks: \"give me everything from offset 501\". This question proves that it has everything up to 500. No extra confirmation is needed. When the slowest copy in sync asks for a place behind our records, the write is confirmed."),
      text("I measured this on a test cluster. While a program wrote 3,000 records per second, I stopped another broker the hard way."),
      code("Time of write requests on one broker, in ms", `
whole request   middle 3    99 of 100 below 32    longest 6,537
own work                                          longest   118
waiting for others                                longest 6,534`),
      text("The longest request waited more than six seconds, but not for its own disk. It waited for the dead follower, until the controller took that broker out of the list. After this, the rest went on at normal speed."),
      heading("A read"),
      text("A consumer asks: \"partition 0 from offset 53, partition 3 from offset 64, at most this many bytes\". The broker checks that the offset exists. A place that was deleted long ago or that lies in the future gives an error."),
      text("Then the broker sends the data straight from the page cache to the network card, without copying it through its own memory. This is called zero copy. It works because the format in the file is the same as on the network. With TLS it does not work, because the broker must encrypt the bytes first."),
      text("A consumer gets only records that all copies in sync have, up to the high watermark. A follower gets everything. It must, because otherwise nothing would ever be copied."),
      text("If there is no new data, the request goes into the waiting room for up to 500 ms, the default of `fetch.max.wait.ms`. In my test the middle time of consumer requests was 501 ms, and 501 ms of that was waiting. Nothing is slow here. The consumer was up to date."),
      note("Never set an alarm on the total time of consumer requests. A quiet topic would ring all night."),
      heading("The list that is sent only once"),
      text("A consumer with 2,000 partitions would have to name 2,000 places in each request, although only five have news. So both sides keep a session: the consumer sends the full list once, and afterwards only the changes. The broker answers only for partitions with news."),
      text("The broker has 1,000 places for such sessions by default, `max.incremental.fetch.session.cache.slots`. Followers and readers of many partitions are preferred. Who gets no place sends full lists, which is slower but correct."),
      heading("Reading from a nearer copy"),
      text("Normally, consumers read from the leader. In the cloud, traffic between zones often costs money. A consumer may therefore read from a copy in its own zone."),
      code("What both sides need", `
broker    broker.rack=zone-2
          replica.selector.class=org.apache.kafka.common.replica.RackAwareReplicaSelector
consumer  client.rack=zone-2`),
      text("I read 60,000 records with and without this line in the consumer:"),
      code("Bytes from each broker", `
without client.rack      285,000    198,000    304,000
with client.rack=zone-2    1,000    786,000      1,000`),
      text("The small rest is needed because the consumer still asks the leaders where to go. The price is a little delay. A follower learns only with its next question how far the records are confirmed. If each millisecond counts, read from the leader."),
      heading("Who leads what"),
      text("Each broker knows the leaders of all partitions, so a client may ask any of them. The client keeps this list and renews it every five minutes (`metadata.max.age.ms`), and at once after an error such as `NOT_LEADER_OR_FOLLOWER`."),
      text("The brokers themselves get the list from the controllers. The controllers keep a log, `__cluster_metadata`, in which each change is a record: \"topic created\", \"partition 2 has a new leader\". Each broker reads this log like a consumer and remembers its place. So a new controller does not have to load anything when it takes over. It has read the same log all the time."),
      code("Read the diary of the cluster", `
docker exec k1 sh -c '/opt/kafka/bin/kafka-dump-log.sh --cluster-metadata-decoder \\
  --files $(ls /tmp/kraft-combined-logs/__cluster_metadata-0/*.log | head -1)' | tail -3`),
      code("One line from my cluster, shortened", `
{"type":"PARTITION_CHANGE_RECORD","version":2,"data":{"partitionId":2,...,"isr":[1,2,3]}}`),
      text("Two protections belong here. A controller has a number that grows with each election, so orders of an old one are ignored. And a broker that lost contact with the controllers is fenced: it stays in the list but gets no leadership. So nobody writes to a broker that does not know that it was replaced."),
      text("A stopped broker stays registered. If the machine is gone for ever, start a new one with the same `node.id` and an empty disk. It takes over the same partitions and copies them from the others. If there will be no replacement, move its partitions away first, and then remove it with `kafka-cluster.sh unregister`."),
    ],
    check: {
      question: "A broker reports for write requests: 2 ms own work, 900 ms waiting for others. Where do you look?",
      options: ["At the disk of this broker", "At the number of network threads", "At the followers of its partitions, their disks, their load and the network between them", "At the consumers, because they read too slowly"],
      answer: 2,
      why: "The leader is done after 2 ms. With `acks=all` it waits until all copies in sync have the records. One slow follower slows down the writes of many leaders.",
    },
  },
  {
    slug: "inside-the-files-of-a-partition",
    title: "Inside the files of a partition",
    summary: "Open the files with a tool, read a batch header, see how indexes find a record, and learn what compaction costs.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You already know that a partition is a folder with segments. This lesson opens the files. It answers questions such as: What does a single small record really cost? What may I delete in an emergency? Why does compaction not keep up?"),
      heading("One folder"),
      code("A partition on my cluster, shortened", `
00000000000000000000.log        8,436,084
00000000000000000000.index     10,485,760
00000000000000000000.timeindex 10,485,756
00000000000000026126.snapshot          10
leader-epoch-checkpoint                16
partition.metadata                     43`),
      list(
        "`.log`: the records.",
        "`.index`: from offset to a place in the `.log` file.",
        "`.timeindex`: from time to offset.",
        "`.snapshot`: which producers have written, with their last numbers. The broker needs it to recognise repeats after a restart.",
        "`leader-epoch-checkpoint`: which leadership began at which offset. A returning broker uses it to find out what it must cut off.",
        "`partition.metadata`: the identity of the topic. If you delete a topic and create a new one with the same name, this number differs, and a broker does not mix them up.",
      ),
      text("Do not be afraid of the 10 MB index. The file of the active segment is reserved in full size, but the disk is used only for what is really written. `du` shows the truth."),
      heading("Look into a batch"),
      code("Print the records of a segment", `
docker exec k1 sh -c '/opt/kafka/bin/kafka-dump-log.sh --print-data-log \\
  --files /tmp/kraft-combined-logs/readings-5/00000000000000000000.log' | head -5`),
      code("One batch with two records, shortened", `
baseOffset: 0 lastOffset: 1 count: 2 baseSequence: 0 lastSequence: 1
producerId: 2000 producerEpoch: 0 partitionLeaderEpoch: 0 isTransactional: false
isControl: false CreateTime: 1798136608052 size: 107 compresscodec: none crc: 2655086735
| offset: 0 keySize: 7 valueSize: 9 sequence: 0 key: meter-2 payload: {"kwh":2}
| offset: 1 keySize: 7 valueSize: 9 sequence: 1 key: meter-4 payload: {"kwh":4}`),
      text("Read the header from left to right."),
      list(
        "The first and the last offset. The producer sends 0, and the leader writes the real number. So the leader does not have to touch the single records.",
        "Sequence, producer id and epoch. With them, the broker recognises repeats and old producers.",
        "The epoch of the leader that accepted the batch.",
        "Two marks: does it belong to a transaction, and is it a control batch? A control batch carries no data of yours. It says \"transaction finished\" or \"cancelled\", and it takes one offset. That is why numbers are missing sometimes.",
        "A checksum, `crc`, over the content. Broken bytes on the disk or the network are noticed.",
      ),
      text("Inside the batch, a record stores only differences: \"offset +1, time +1 ms\". This saves much space."),
      heading("What a small record costs"),
      code("The sum for the batch above", `
batch header                       61 bytes
2 records of 7 + 9 bytes           32 bytes
extras, 7 bytes for each record    14 bytes
total                             107 bytes`),
      text("If each of the two records were sent alone, each would need 61 + 23 = 84 bytes, together 168. In a batch of 100, the header is less than one byte for each record. So small records are cheap only when they travel together."),
      heading("How an offset is found"),
      text("A consumer asks for offset 100. The broker does not read the file from the start."),
      code("The first lines of an index on my cluster", `
offset: 63   position: 16349
offset: 95   position: 32698
offset: 127  position: 49047`),
      steps(
        "The names of the files say which segment contains offset 100.",
        "In the index, find the last entry that is not above 100. That is 95, with the place 32,698.",
        "Read the `.log` file from there, batch by batch, until offset 100 appears.",
      ),
      text("The index has an entry only for about every 4 KB of data, and at most one for each batch. Here the batches have 16 KB, so there is one entry for each. This keeps the index so small that it stays in memory."),
      text("A search by time takes one step more: the time index gives an offset, and then the search goes on as above. It uses the timestamp in the records. If a program writes wrong times, for example from the year 2030, the search by time gives strange answers. The deletion by age suffers too, because the segment looks young for years."),
      note("For topics with untrusted clocks, set `message.timestamp.type=LogAppendTime`. Then the broker writes its own time."),
      heading("What may be deleted by hand?"),
      text("Index files can be lost without harm. I deleted the index of a partition and restarted the broker. The file was there again, built from the `.log` file. For a broker with thousands of large segments, building them again takes long."),
      text("Never delete a `.log` file by hand to get space, not even of old segments. If a disk is full, use Kafka's own ways: set a shorter `retention.ms` for the largest topic for some time, or cut the partitions with `kafka-delete-records.sh`. Files go away by themselves a minute after that, because first they are renamed and then deleted, which is controlled by `file.delete.delay.ms`."),
      heading("Where a new partition goes"),
      text("Kafka chooses the brokers of a new topic by a simple rule, roughly like this. It takes a random broker for the first leader and goes on in a circle for the next ones. The copies of a partition are on the brokers behind its leader. With racks, it orders the circle so that neighbours are in different racks."),
      code("Six brokers, two racks A and B", `
A: 1 2 3     B: 4 5 6
circle: 1 4 2 5 3 6
partition 0: leader 1, copies 4 and 2`),
      text("What the rule does not look at is more important: free space, present load, and the size of partitions. A new, empty broker gets nothing from old topics. A new disk in an old broker gets all new partitions, because it has the fewest. So after each growth of a cluster, somebody must move partitions, by hand or with a tool."),
      heading("How compaction works"),
      text("For a compacted topic, Kafka keeps the last value of each key. The part of the partition that was cleaned already is called clean, the newer part is called dirty. A cleaner thread does this:"),
      steps(
        "It takes the partition with the largest share of dirty data.",
        "It reads the dirty part and builds a table in memory: hash of the key, and the last offset of this key.",
        "It goes through the segments from the oldest on and copies each record to a new file, except if the table knows a newer record for its key.",
        "It puts the new file in the place of the old one.",
      ),
      text("Each key costs 24 bytes in the table, 16 for the hash and 8 for the offset. The memory for all tables together is `log.cleaner.dedupe.buffer.size`, 128 MB by default. That is enough for about 5 million different keys."),
      code("When does the memory matter?", `
memory 128 MB, 1 cleaner thread      about 5,000,000 keys in one run
memory 128 MB, 4 cleaner threads     about 1,250,000 keys for each thread`),
      text("The memory is shared by the threads. If you add threads, raise the memory too. If the table is too small for the whole dirty part, the cleaner works in several rounds, and with a table that is too small for a single segment it can give up on the partition."),
      text("A cleaner that has died is a silent fault. Nothing fails, but the topics grow and grow, and programs that load them at the start need longer each week. Watch the size of compacted topics and the log file `log-cleaner.log`."),
      heading("Two topics that you never created"),
      text("`__consumer_offsets` and `__transaction_state` are compacted topics of Kafka itself. If you list all topics, `--exclude-internal` hides them. Names that begin with two underscores are for internal use, so do not choose such names yourself."),
      text("One more rule for names: do not use both dots and underscores. In the names of measurements, Kafka turns dots into underscores, and then `meter.raw` and `meter_raw` look the same. The tool warns when you create such a topic."),
    ],
    check: {
      question: "A program sends each reading alone, 16 bytes of key and value. Roughly how much is stored for one record?",
      options: ["16 bytes", "20 bytes", "More than 80 bytes, because each batch has a header of 61 bytes", "16 KB, because a batch always has its full size"],
      answer: 2,
      why: "The header is paid once for each batch. Alone, a record pays all of it. In a full batch, the share is tiny.",
    },
  },
  {
    slug: "tiered-storage",
    title: "Tiered storage: keep months, not disks",
    summary: "Let brokers move old segments to cheap storage, read them back as usual, and know the limits before you switch it on.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A team wants to keep readings for a year. With 10 MB per second and three copies, that is almost a petabyte on the disks of the brokers. Most of it would be read once, or never. Tiered storage gives such data a cheaper place."),
      heading("Why large disks make a cluster stiff"),
      text("Without tiered storage, a broker is a computer and a store in one. If the store is full, you must buy another computer, even if the processors are bored. And everything that moves partitions takes long: adding a broker, replacing a broken one, moving load away. A partition with 2 TB must be copied in full."),
      text("There is a third problem. A program that reads old records fills the page cache with them. The new records are pushed out of memory, and all normal readers suddenly need the disk."),
      heading("The idea"),
      text("A partition gets two parts."),
      list(
        "Local: the newest segments, on the disks of the brokers as always.",
        "Remote: older, closed segments in another system, usually an object store such as S3. Kafka stores them there once, because the object store makes its own copies.",
      ),
      text("As soon as a segment is closed, the leader copies it to the remote store. The local file stays for a while and is then deleted. A consumer notices nothing: it asks its broker for an offset, and if the offset is no longer on the disk, the broker fetches the piece from the remote store."),
      code("The offsets of a partition", `
0 ........................ 15,000 ............ 20,000
|---- only remote ---------|-- both places ----|-- active segment, only local`),
      heading("Two retention times"),
      list(
        "`retention.ms`: how long a record exists at all. This is still the main setting.",
        "`local.retention.ms`: how long it stays on the disks of the brokers. The default -2 means \"the same as `retention.ms`\". Then nothing is saved, so set it.",
      ),
      code("A calculation for one year", `
10 MB per second, 3 copies, everything local    365 days   946 TB of disks
with 1 day local                                  1 day    2.6 TB of disks
and remote, stored once                         365 days   315 TB of object storage`),
      text("Choose the local time longer than the longest normal pause of your readers. One or two days are a good start. Then a group that was down over night still reads from the local disk."),
      heading("What you need"),
      text("Kafka itself contains the mechanism, but no connection to a certain store. You need a plugin, which is a class that can copy, read and delete segments in your store. Such plugins exist for the common object stores as open projects, and managed Kafka services have their own."),
      code("In the settings of each broker", `
remote.log.storage.system.enable=true
remote.log.storage.manager.class.name=...the class of the plugin...
remote.log.storage.manager.class.path=/opt/plugins/tiered/*
remote.log.metadata.manager.listener.name=INTERNAL`),
      text("Where which segment lies is noted in a topic of its own, `__remote_log_metadata`. The last line names the listener through which the brokers reach this topic. All settings that begin with `rsm.config.` are handed to the plugin."),
      text("Then each topic decides for itself:"),
      code("Switch it on for one topic", `
k ./kafka-topics.sh $B --create --topic archive --partitions 1 \\
  --config remote.storage.enable=true \\
  --config local.retention.ms=86400000 \\
  --config retention.ms=31536000000`),
      heading("My small test"),
      text("To see it work without a cloud, I wrote a plugin of 50 lines that \"uploads\" into a folder. The interface asks for five actions: copy a segment, read a segment from a certain byte on, read an index, delete a segment, and take settings. Then I created a topic with segments of 1 MB and a local time of 5 seconds, and wrote 20,000 records."),
      text("Half a minute later, the folder of the plugin held ten segments, 10 MB in total. On the brokers, the partition had shrunk to an empty active segment."),
      code("What was stored for each segment", `
log                 1,046,336 bytes
OFFSET              the index for offsets
TIMESTAMP           the index for times
PRODUCER_SNAPSHOT   the numbers of the producers
LEADER_EPOCH        the list of leaderships`),
      text("The tool for offsets knows the new borders:"),
      code("Four questions about one partition", `
k ./kafka-get-offsets.sh $B --topic archive --time earliest         archive:0:0
k ./kafka-get-offsets.sh $B --topic archive --time earliest-local   archive:0:20000
k ./kafka-get-offsets.sh $B --topic archive --time latest-tiered    archive:0:19999
k ./kafka-get-offsets.sh $B --topic archive --time latest           archive:0:20000`),
      text("Read them like this: the partition still begins at 0. On the disks it begins only at 20,000. The last record in the remote store is 19,999. A normal consumer with `--from-beginning` got all 20,000 records and needed no special setting."),
      heading("What changes for speed"),
      list(
        "Writing: the leader has a little more to do, because it also uploads. The delay for producers rises slightly.",
        "Reading new records: as before, from memory.",
        "Reading old records: the first answer takes longer, because an object store needs some ten to hundred milliseconds. After that, the flow is good.",
        "The others: they are better protected. Old data does not pass through the page cache, so it does not push out the new records.",
        "Moving a partition: only the local part must be copied. This is perhaps the greatest gain. A new broker is ready in minutes and not in hours.",
      ),
      text("Uploads and downloads can be limited with `remote.log.manager.copy.max.bytes.per.second` and `remote.log.manager.fetch.max.bytes.per.second`. By default there is no limit, so set one before a team reads a whole year at once."),
      heading("Limits and traps"),
      list(
        "Compacted topics do not work. When I tried, the broker answered: \"Remote log storage only supports topics with cleanup.policy=delete or cleanup.policy being an empty list.\"",
        "The segments must be closed. A quiet topic keeps its active segment for up to seven days, so nothing is uploaded before that. Set a shorter `segment.ms` if you need it.",
        "Consumers should use a client of version 3.0 or newer.",
        "Object stores also charge for requests and for traffic. A nightly job that reads the full year can cost more than the storage.",
        "The remote store needs rights, encryption and monitoring like any other database. Whoever can read the bucket can read your topics, without any rule of Kafka.",
      ),
      note("If the remote store is not reachable, new records go on normally. But the local segments cannot be deleted before they are uploaded, so the disks fill up. Watch the amount of data that waits for its upload, and keep free space for some hours."),
      heading("Switching it off"),
      text("Switching off is a decision with two very different versions. A simple `remote.storage.enable=false` was refused: \"It is invalid to disable remote storage without deleting remote data.\""),
      list(
        "Keep and stop: `remote.storage.enable=true` together with `remote.log.copy.disable=true`. Nothing new is uploaded, and the old remote segments stay readable until their time is over.",
        "Delete: `remote.storage.enable=false` together with `remote.log.delete.on.disable=true`. All remote records are gone.",
      ),
      text("Before you switch it off for the whole cluster, do it for each topic first."),
      heading("Do you need it?"),
      text("Not if your topics keep a few days, or if the disks are cheap and half empty. Then it is one more system that can fail at night. It is worth it when disk space decides the number of your brokers, when moving partitions takes days, or when programs often read old records and disturb the others."),
      text("Compare it with the other classic way: a connector writes everything into files for the data analysts. Then the old data is in open formats that other tools can read. Remote segments of tiered storage can only be read through Kafka."),
    ],
    check: {
      question: "A topic has `retention.ms` of 90 days, `remote.storage.enable=true`, and nothing else is set. Disk usage does not go down. Why?",
      options: ["The records are too young for S3", "Compaction must be switched on as well", "`local.retention.ms` has its default, which means the same time as `retention.ms`", "Consumers must confirm the upload first"],
      answer: 2,
      why: "The segments are uploaded, but the local copies stay for the full 90 days too. Only a shorter local time frees the disks.",
    },
  },
  {
    slug: "small-client-settings",
    title: "Fine points of producers and consumers",
    summary: "Give a giant customer its own partition, send larger records, repeat commits safely and test clients without a broker.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("The earlier courses explained the main settings of the clients. This lesson collects smaller things that you need only sometimes. Each one has cost somebody a long evening."),
      heading("A partition for a giant"),
      text("In our power company, the railway sends half of all readings. With the normal rule, its partition gets the readings of the railway and also of some small customers, who then wait behind it."),
      text("Your own partitioner can give the giant a partition alone and spread all others over the rest."),
      code("The last partition belongs to the big ones", `
public class BigCustomerPartitioner implements Partitioner {
    private Set<String> big = Set.of();

    public void configure(Map<String, ?> settings) {
        big = Set.of(settings.get("big.customers").toString().split(","));
    }
    public int partition(String topic, Object key, byte[] keyBytes,
                         Object value, byte[] valueBytes, Cluster cluster) {
        if (keyBytes == null) throw new InvalidRecordException("a key is needed");
        int n = cluster.partitionCountForTopic(topic);
        if (n == 1 || big.contains(key)) return n - 1;
        return Utils.toPositive(Utils.murmur2(keyBytes)) % (n - 1);
    }
    public void close() { }
}`),
      code("Switch it on", `
partitioner.class=BigCustomerPartitioner
big.customers=rail-7,mill-2`),
      text("I sent 1,000 records, half of them for `rail-7`, to 6 partitions. Partition 5 got exactly 500, and the others got between 91 and 114 each."),
      text("Three details matter."),
      list(
        "The names of the giants come from the settings, not from the code. Next year there will be another giant.",
        "`Utils.toPositive` is not decoration. A hash can be negative, and `Math.abs` fails for the smallest number of all, because it has no positive partner.",
        "All programs that write into this topic must use the same rule.",
      ),
      heading("No key, or a key that should not decide"),
      text("Two small settings help when the order does not matter."),
      list(
        "`partitioner.ignore.keys=true`: the key stays in the record, but does not choose the partition. The producer spreads the load by itself, as for records without a key.",
        "`partitioner.class=...RoundRobinPartitioner`: strictly in turn. It is even for small amounts, too, but the batches stay small.",
      ),
      code("3,000 records with the same key, 12 partitions", `
normal rule          all 3,000 in partition 6
ignore.keys=true     between 74 and 382 in each partition
round robin          250 in each partition`),
      heading("When a record is too large"),
      text("The limit is about 1 MB, but it exists in several places. A record of 1.2 MB showed me two different errors."),
      code("First from the producer itself, then from the broker", `
The message is 1200089 bytes when serialized which is larger than 1048576,
which is the value of the max.request.size configuration.

The request included a message larger than the max message size the server will accept.`),
      list(
        "`max.request.size` in the producer looks at the size before compression.",
        "`message.max.bytes` on the broker, or `max.message.bytes` on the topic, looks at the batch after compression.",
      ),
      text("So with compression, the same record was accepted as soon as I raised only the first setting. If you raise the limit of the broker as well, think of the followers (`replica.fetch.max.bytes`) and the memory of the consumers."),
      text("Such an error is final. The producer does not try again, because the record will not become smaller. The same is true for missing rights and for values that cannot be turned into bytes. Errors of the other kind, such as a missing leader, are repeated by the producer. By the time your code sees an error, simply calling `send` again is rarely the right answer."),
      text("What is the right answer? Decide it before the first failure: write the record into a local file, stop reading from the source, or count it and go on."),
      heading("Does acks=1 make things faster?"),
      text("The producer gets its answer sooner. But a consumer sees a record only when all copies in sync have it, and that takes the same time in every case. So if you care about the way from the producer to the consumer, a weaker `acks` gains nothing."),
      heading("Choose the total time by the cluster"),
      text("`delivery.timeout.ms` should be longer than the time that your cluster needs after a crash until all partitions have a leader. Measure it once: stop a broker the hard way and look how long writes fail. If the producer gives up before that, each crash of a broker becomes a loss of records."),
      heading("Over long distances"),
      text("A line to another continent has a long delay. A sender may only have a limited amount of data under way without an answer. With 200 ms of delay and 64 KB under way, not more than 320 KB per second can pass, even on a fast line. For such clients, raise `send.buffer.bytes` and `receive.buffer.bytes`, or set them to -1, so that the operating system decides. The limits of the system must be high enough as well."),
      heading("Repeat a failed commit, but only the newest"),
      text("`commitAsync` does not repeat anything by itself. An old commit that arrives late could overwrite a newer one. With a counter, you can repeat safely."),
      code("Repeat only if nothing newer was sent", `
class Committer {
    private final Consumer<String, String> consumer;
    private long newest = 0;

    Committer(Consumer<String, String> consumer) { this.consumer = consumer; }

    void commit(Map<TopicPartition, OffsetAndMetadata> places) {
        long mine = ++newest;
        consumer.commitAsync(places, (offsets, error) -> {
            if (error instanceof RetriableCommitFailedException && mine == newest)
                commit(offsets);
        });
    }
}`),
      text("The answer arrives during a later `poll`, in the same thread. So the counter needs no lock."),
      text("Do not commit after each record. All commits of a group go to one broker, and each is a write with several copies."),
      heading("Subscribe to a pattern"),
      text("A program for all topics that begin with `alarms.` does not need a list."),
      code("New topics are found by themselves", `
consumer.subscribe(new SubscriptionPattern("alarms\\\\..*"));`),
      text("This form lets the broker compare the names. It needs `group.protocol=consumer`. With the classic protocol I got an `UnsupportedOperationException`. There you pass a `java.util.regex.Pattern`, and then the client loads the names of all topics again and again. In a cluster with ten thousands of partitions, this alone is noticeable load. In both cases, the user needs the right to see the topics."),
      text("A new topic is found with the next refresh of the metadata, up to five minutes later. For a new topic, `auto.offset.reset=latest` can lose its first records. Use `earliest`."),
      heading("Reading without a group"),
      text("With `assign`, you name the partitions yourself. Nobody shares them with you, and nobody tells you when the topic grows. Such a program must ask from time to time:"),
      code("Is there a new partition?", `
int now = consumer.partitionsFor("tariffs").size();
if (now > known) startAgainWithAllPartitions();`),
      heading("Add headers without touching a program"),
      text("A producer interceptor is a class that sees each record before it is sent. The tools can load one too. That is handy to mark test data or to count."),
      code("The console producer with an interceptor", `
docker cp Audit.class k1:/tmp/ic/
docker exec -i -e CLASSPATH=/tmp/ic -w /opt/kafka/bin k1 ./kafka-console-producer.sh $B \\
  --topic alarms --command-property interceptor.classes=Audit`),
      text("In my test, each record got the header `source:console`, and at the end the class printed the number of records."),
      text("Headers are also the right place for facts that others need while the value is encrypted: where the record comes from, which key opens it, to which country it belongs."),
      heading("Test clients without a broker"),
      text("`MockProducer` keeps the records in memory, and you decide how each send ends."),
      code("A unit test for the failure", `
var fake = new MockProducer<>(false, null, new StringSerializer(), new StringSerializer());
var alarms = new Alarms(fake);
alarms.send("meter-17", "no power");
alarms.send("meter-18", "no power");
fake.completeNext();
fake.errorNext(new TimeoutException("nobody answered"));
assertEquals("meter-17", fake.history().get(0).key());
assertEquals(1, alarms.lost.get());`),
      text("`Alarms` is your own small class. It gets a `Producer` in its constructor and counts errors in the callback. The first argument `false` means: do not answer by yourself. So you can test the path that normally happens once a year. For consumers, there is `MockConsumer`."),
    ],
    check: {
      question: "A record has 3 MB of text and shrinks to 400 KB with `zstd`. All limits have their defaults. What happens?",
      options: ["It is accepted, because the compressed size counts everywhere", "The broker refuses it", "The producer refuses it, because `max.request.size` looks at the size before compression", "It is split into three records"],
      answer: 2,
      why: "The producer checks the size of the record before it goes into a batch. Raise `max.request.size`. The limit of the broker is met after compression.",
    },
  },
  {
    slug: "proving-that-nothing-is-lost",
    title: "Proving that nothing is lost",
    summary: "Test your settings against real failures, count what was confirmed and what arrived, and compare both in daily operation.",
    level: "advanced",
    minutes: 12,
    body: [
      text("\"Our Kafka is safe, we have three copies.\" Is that a fact or a hope? In this lesson you break the cluster on purpose and count. In my own test, one wrong word in the settings lost 6,067 confirmed records within seconds."),
      heading("What Kafka promises"),
      list(
        "Records from one producer keep their order inside a partition.",
        "A record counts as committed when all copies in sync have it.",
        "A committed record is not lost as long as one of these copies lives.",
        "Consumers see only committed records.",
      ),
      text("Everything else depends on settings and on your code. A chain is as reliable as its weakest member: the producer, the topic, the brokers, the consumer, and what the consumer does with the result."),
      text("Three layers need a proof: the settings, your program, and the daily operation."),
      heading("Layer 1: the settings alone"),
      text("Kafka has two tools that count for you. One writes growing numbers and prints a line for each confirmed record. The other reads and prints what it got."),
      code("Write 24,000 numbers, 2,000 per second, from a container of its own", `
k ./kafka-topics.sh $B --create --topic weak --replica-assignment 3:2:1
docker run --rm --network power apache/kafka:4.4.0 \\
  /opt/kafka/bin/kafka-verifiable-producer.sh $B --topic weak \\
  --max-messages 24000 --throughput 2000 --acks 1 > sent.txt`),
      text("The assignment `3:2:1` means: one partition, copies on 3, 2 and 1, and broker 3 leads. So we know whom to kill."),
      text("While the tool runs, do this in a second window:"),
      code("Freeze both followers, then kill the leader", `
docker pause k1 k2
sleep 3
docker kill k3
docker unpause k1 k2`),
      text("Freezing imitates a short network problem. For three seconds, the followers do not copy anything. Then the leader dies. This is rare, but in a large cluster rare things happen every month."),
      text("When the tool has finished, start `k3` again, and read:"),
      code("Read everything", `
docker start k3
k ./kafka-console-consumer.sh $B --topic weak --from-beginning \\
  --timeout-ms 10000 > read.txt`),
      text("Each confirmed record has a line with the name `producer_send_success` and its value. Compare these values with the lines in `read.txt`. I did the test twice:"),
      code("The same failure, two settings", `
                        --acks 1     --acks -1 (all)
confirmed                 23,975          23,938
error reported                25              62
read                      17,908          23,950
confirmed, but missing     6,067               0`),
      text("With `acks=1`, the leader had said yes for three seconds, alone. The new leader did not know these records, and they are gone. No error, no warning. The producer was told that all is well."),
      text("With `acks=all`, the producer simply got no answers during the freeze. Afterwards it went on, and nothing confirmed was missing."),
      text("Look at the last column again. 23,950 were read, but only 23,938 confirmed. Twelve records are in the topic although the producer got an error for them. This is normal: the record was stored, and only the answer was lost. So \"error\" means \"unknown\" and not \"not stored\"."),
      heading("One good run proves nothing"),
      text("Before this, I had only killed the leader, without freezing the followers. Then `acks=1` lost nothing either, because the followers were never more than a moment behind. If I had stopped there, I would have believed that the weak setting is good."),
      text("So choose failures that really hit the weak point, and repeat them. Write down what you expect before you start. Without an expectation, each result looks fine."),
      code("A list of failures and what I expect with good settings", `
kill the leader                     a pause of seconds, no loss
restart the active controller       writes go on, new topics wait shortly
restart all brokers one by one      small delays, no loss
stop two of three brokers           writes are refused, no loss
let a disk run full                 the broker stops, others take over`),
      text("The verifiable tool does not repeat a failed send by itself. So it shows more errors than your program would. For testing it is right: you see each hole."),
      heading("Layer 2: your program"),
      text("Now test the program with its own code for errors, commits and restarts. Run it against real brokers, not against an imitation, and create these situations:"),
      list(
        "One broker is not reachable, but only from this program.",
        "The line is slow, for example 300 ms of delay for each packet.",
        "The disk of a broker hangs. It does not fail, it only does not answer. This is worse than a crash, because nobody takes over at once.",
        "The program itself is killed in the middle of a batch.",
        "All instances are updated one after the other.",
      ),
      text("For delay and lost packets, Linux has the command `tc`, and proxies such as Toxiproxy do it in containers. Kafka's own project uses a tool named Trogdor, which is part of the download."),
      text("A good expectation has a number: \"When I kill one instance, at most 500 readings are handled twice, and none is missing.\" The 500 comes from your settings: a commit after each `poll`, and `max.poll.records` is 500. If the test shows 3,000 repeats, your commits do not work as you think."),
      note("Put a test number into each record, growing for each sender. With it, gaps, repeats and wrong order are easy to find. Without it, you can only compare sums."),
      heading("Layer 3: every day"),
      text("Tests cover what you thought of. Real life has more ideas. So count all the time."),
      steps(
        "Each producer counts the records that were confirmed, for each minute of the record's timestamp.",
        "Each consumer counts the records that it has finished, for the same minutes.",
        "A small job compares the two numbers after some minutes. A difference is an alarm.",
        "The consumer also measures the age: now, minus the timestamp of the record.",
      ),
      text("The comparison finds missing records. The age finds slow ones. Lag alone finds neither: a consumer that throws away each second record has no lag at all."),
      text("Three further numbers show trouble early."),
      list(
        "`record-error-rate` of the producer. It should be zero.",
        "`record-retry-rate`. It is rarely zero, but when it rises, something is wrong between the client and the brokers.",
        "On the brokers, `FailedProduceRequestsPerSec` and `FailedFetchRequestsPerSec`. A short rise during a restart is normal, because clients ask the old leader. A rise without a reason is not.",
      ),
      text("In the log of a producer, look for lines with \"retrying (0 attempts left)\". This is the last try. The next line will be a loss."),
      heading("A consumer with a memory"),
      text("One more case needs care. A program calculates an average over the last hours and keeps it in memory. After a restart, its position is right, but the average is gone."),
      text("Write the average into a result topic, together with the position up to which it is valid. At the start, read the last result and continue from its position. If both are written in one transaction, they always fit together. This is work that Kafka Streams does for you, as later lessons show."),
    ],
    check: {
      question: "With `acks=all`, the producer reports an error for record 9,120. What do you know?",
      options: ["The record is not in the topic", "The record is in the topic twice", "It may be in the topic or not, only the confirmation is missing", "The topic has lost its leader for ever"],
      answer: 2,
      why: "In the test, 12 records with an error were readable. The answer can get lost after the record was stored.",
    },
  },
  {
    slug: "first-steps-with-kafka-connect",
    title: "First steps with Kafka Connect",
    summary: "Start two Connect workers, copy a file into a topic and back, and see what happens when a worker dies.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Somebody wants the diary of the control room in Kafka. It is a text file that grows by a few lines a day. You could write a small program. But soon the program also needs settings, a memory of the last line it read, retries, a second copy for bad days, and somebody who watches it."),
      text("Kafka Connect is a program that has all of this already. It comes with Kafka. You give it settings, and it copies data into Kafka or out of Kafka."),
      heading("Four words"),
      list(
        "A connector is a job, for example \"read this file into that topic\".",
        "A task does the copying. A connector can split its job into several tasks.",
        "A worker is a process in which connectors and tasks run. Workers with the same group name form a Connect cluster.",
        "A plugin is the code for one kind of system, for example files, a database or a search engine.",
      ),
      text("A source connector brings data into Kafka. A sink connector takes data out."),
      text("Analogy: Connect is a removal company. The worker is the truck, the connector is the order, and the tasks are the people who carry the boxes."),
      heading("Settings for a worker"),
      text("Make a folder `bridge` and put two files into it. The container's user must be allowed to write there."),
      code("bridge/worker.properties", `
bootstrap.servers=k1:9092,k2:9092,k3:9092
group.id=bridge
plugin.path=/opt/kafka/libs/connect-file-4.4.0.jar
key.converter=org.apache.kafka.connect.storage.StringConverter
value.converter=org.apache.kafka.connect.storage.StringConverter
config.storage.topic=bridge-configs
offset.storage.topic=bridge-offsets
status.storage.topic=bridge-status
listeners=http://:8083
scheduled.rebalance.max.delay.ms=20000`),
      code("Prepare the folder and start two workers", `
printf 'door open\\ndoor closed\\n' > bridge/diary.txt
chmod -R a+rwX bridge
for i in 1 2; do
  docker run -d --name c$i --hostname c$i --network power -v "$PWD/bridge":/work \\
    -p 127.0.0.1:808$i:8083 apache/kafka:4.4.0 \\
    /opt/kafka/bin/connect-distributed.sh /work/worker.properties
done`),
      text("The worker keeps nothing on its own disk. It stores its memory in three topics, which it creates itself."),
      list(
        "`bridge-configs`: the settings of all connectors. It must have exactly one partition, so that all changes have one order.",
        "`bridge-offsets`: how far each source connector has read.",
        "`bridge-status`: which connector and task runs where.",
      ),
      text("All three are compacted: Kafka keeps the newest value of each key. Never let two Connect clusters share the same group name or the same three topics."),
      note("The start script `connect-standalone.sh` runs one worker alone and keeps the positions in a local file. It is fine for a test, or for a job that is tied to one machine."),
      heading("Is it alive?"),
      text("You talk to Connect over HTTP. Every worker answers, and passes a request on when another worker has to do it."),
      code("Ask the first worker", `
curl -s localhost:8081/
curl -s localhost:8081/connector-plugins`),
      code("The first answer", `
{"version":"4.4.0","commit":"1156b2752aaa28ea","kafka_cluster_id":"5L6g3nShT-eMCtK--X86sw"}`),
      text("The second answer lists the connectors on the `plugin.path`: here the file source, the file sink and three for copying between Kafka clusters. Add `?connectorsOnly=false`, and you also see the converters and other small parts."),
      text("A real plugin is a folder full of jar files. Put each plugin into its own folder below a directory on the `plugin.path`, and restart the workers. Connect then loads each one apart from the others, so that two plugins may bring different versions of the same library."),
      heading("Copy the diary into a topic"),
      text("First ask whether your settings are complete. This changes nothing."),
      code("Check the settings", `
curl -s -X PUT -H 'Content-Type: application/json' \\
  -d '{"connector.class":"FileStreamSource"}' \\
  localhost:8081/connector-plugins/FileStreamSource/config/validate`),
      text("The long answer describes every setting, with its type and its default. It also holds the errors, here for example `Missing required configuration \"topic\" which has no default value.`"),
      text("Now start the job. Our cluster does not create topics by itself, so do that first."),
      code("Create the topic and the connector", `
k ./kafka-topics.sh $B --create --topic diary --partitions 3
curl -s -X PUT -H 'Content-Type: application/json' -d '{
    "connector.class": "FileStreamSource", "tasks.max": "3",
    "file": "/work/diary.txt", "topic": "diary"
  }' localhost:8081/connectors/read-diary/config
curl -s localhost:8081/connectors/read-diary/status`),
      code("Part of the status", `
"connector":{"state":"RUNNING","worker_id":"172.19.0.8:8083"},
"tasks":[{"id":0,"state":"RUNNING","worker_id":"172.19.0.8:8083"}]`),
      text("We allowed three tasks and got one. `tasks.max` is only an upper limit. The connector decides how its job can be split, and one file cannot be split."),
      text("A `PUT` to `/connectors/NAME/config` creates the connector or replaces all its settings. So you can keep the settings in a file in version control, and send it again after each change."),
      note("Topics made by a source connector can also be created by Connect. Set `topic.creation.default.replication.factor` and `topic.creation.default.partitions` in the connector."),
      heading("What it remembers"),
      code("Ask for the positions", `
curl -s localhost:8081/connectors/read-diary/offsets`),
      code("At first, and a minute later", `
{"offsets":[]}
{"offsets":[{"partition":{"filename":"/work/diary.txt"},"offset":{"position":30}}]}`),
      text("These are not Kafka offsets. A source connector chooses its own words for \"where\" and \"how far\". Here they are the file name and the byte position. For a database table, they could be the table name and a time."),
      text("The worker sends the records first. When the brokers have confirmed them, it saves the position, by default once a minute (`offset.flush.interval.ms`). If the worker dies in between, the next one starts from the older position and sends some lines again. So a source copies at least once."),
      text("A sink works the other way round. It is a normal consumer with the group name `connect-` plus the name of the connector. All tools for lag work with it."),
      heading("Copy it out again"),
      code("A sink connector", `
curl -s -X PUT -H 'Content-Type: application/json' -d '{
    "connector.class": "FileStreamSink", "tasks.max": "3",
    "topics": "diary", "file": "/work/copy.txt"
  }' localhost:8081/connectors/write-diary/config`),
      text("Note the plural `topics`. A sink can read several, also by a pattern with `topics.regex`. After a few seconds `bridge/copy.txt` holds all lines."),
      text("This time all three tasks run, because the topic has three partitions. More tasks than partitions would have nothing to do. In my test, tasks 0 and 1 ran on the second worker and task 2 on the first."),
      note("The two file connectors are teaching tools. They have no protection against several problems of real files, such as rotation. For daily work choose a maintained connector."),
      heading("Kill a worker"),
      code("Remove the second worker suddenly", `
docker kill c2
curl -s "localhost:8081/connectors?expand=status"`),
      text("Ten seconds later, the status still said that two tasks were running on the dead worker. The status is only the last report, and a dead worker cannot send a new one. At the next look, 20 seconds after the kill, all tasks ran on the first worker."),
      text("The others wait on purpose. Often a worker comes back quickly, for example after an update, and then nobody has to move. The longest wait is `scheduled.rebalance.max.delay.ms`. The default is five minutes; we set 20 seconds. If five minutes without copying are too long for you, lower it."),
      heading("Pause, stop, delete"),
      list(
        "`PUT /connectors/NAME/pause`: the tasks stay in memory and do nothing. `PUT .../resume` goes on.",
        "`PUT /connectors/NAME/stop`: the tasks are removed, the settings stay. In this state you may also change the positions with `PATCH .../offsets` or forget them with `DELETE .../offsets`.",
        "`DELETE /connectors/NAME`: the settings are gone, too. The positions stay. A new connector with the same name goes on where the old one stopped, which can be a surprise.",
      ),
      heading("Connect or your own client?"),
      list(
        "Use your own producer or consumer when you can change the program that has or needs the data.",
        "Use Connect for systems whose code is not yours: databases, storage, search engines.",
        "Keep the changes on the way small. Others may need the field that you throw away today, and it is cheaper to clean later than to load everything again.",
      ),
      text("Run Connect on machines of its own, not on the brokers, and with at least two workers."),
    ],
    check: {
      question: "You set `tasks.max` to 8 for a sink that reads one topic with 3 partitions. How many tasks do useful work?",
      options: ["8, each with a part of every partition", "1, because a sink is never split", "At most 3, one for each partition", "24, eight for each partition"],
      answer: 2,
      why: "The tasks of a sink form a consumer group. A partition belongs to one member, so the other five stay idle.",
    },
  },
  {
    slug: "transforms-errors-and-secrets",
    title: "Changes on the way, bad records and secrets",
    summary: "Use small transforms in Connect, send broken records aside, and keep passwords out of the settings.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("The office wants a file with the meter readings, but without the names of the customers. One of the records is broken, too. This lesson builds that copy job, and shows what Connect does when something goes wrong."),
      heading("The way of one record"),
      text("In a sink connector, each record passes these stations."),
      list(
        "The converter turns the bytes from Kafka into a value with fields.",
        "The transforms change this value, one after the other.",
        "The task writes the result to the other system.",
      ),
      text("In a source, the order is reversed: task, transforms, converter. So a transform never sees bytes. It works the same way, whichever format lies in the topic."),
      heading("JSON with or without a description"),
      text("The `JsonConverter` has a setting that surprises almost everybody. By default, it writes a description of the data, a schema, into every single record."),
      code("One line of the diary with the default setting", `
{"schema":{"type":"string","optional":false},"payload":"door open"}`),
      text("When it reads, it expects exactly this shape. If your own programs write plain JSON, set `value.converter.schemas.enable=false`. The names work by prefix: everything after `value.converter.` goes to the value converter, and `key.converter.` does the same for keys."),
      text("Without a schema, some sinks cannot work. A database sink, for example, needs the type of every column. Then use a format with a schema registry, such as Avro, Protobuf or JSON Schema. Its records carry only a small number instead of the whole description."),
      heading("A bad record stops the task"),
      text("The topic `kwh-lines` holds three records. The second is not JSON."),
      code("Three records, and a simple sink", `
meter-1  {"kwh":1.5,"owner":"Ada","at":1767222000000}
meter-2  this is not json
meter-3  {"kwh":0.7,"owner":"Cy","at":1767225600000}

{
  "connector.class": "FileStreamSink",
  "topics": "kwh-lines",
  "file": "/work/office.txt",
  "value.converter": "org.apache.kafka.connect.json.JsonConverter",
  "value.converter.schemas.enable": "false"
}`),
      code("The status after a few seconds, shortened", `
"connector":{"state":"RUNNING"},
"tasks":[{"id":0,"state":"FAILED","trace":"...ConnectException: Tolerance exceeded..."}]`),
      text("Two details are worth remembering."),
      list(
        "The connector says `RUNNING`, although its only task has failed. An alarm must look at the tasks.",
        "A failed task stays down. Connect does not start it again by itself. You repair the cause and restart it.",
      ),
      code("Restart only what has failed", `
curl -X POST "localhost:8081/connectors/office/restart?includeTasks=true&onlyFailed=true"`),
      text("Here the restart did not help. The same record failed again, because the position of the group stands before it."),
      heading("Send bad records aside"),
      code("Add these settings to the sink", `
"errors.tolerance": "all",
"errors.deadletterqueue.topic.name": "kwh-errors",
"errors.deadletterqueue.topic.replication.factor": "3",
"errors.deadletterqueue.context.headers.enable": "true",
"errors.log.enable": "true"`),
      text("Now the broken record goes to another topic, the dead letter queue, and the task goes on. The value in it is the original one, byte for byte. The headers tell the rest."),
      code("Some of the headers of the record in kwh-errors", `
__connect.errors.topic:kwh-lines
__connect.errors.partition:0
__connect.errors.offset:1
__connect.errors.stage:VALUE_CONVERTER
__connect.errors.exception.class.name:org.apache.kafka.connect.errors.DataException`),
      text("Know the limits of this safety net."),
      list(
        "`errors.tolerance=all` without a queue throws bad records away. With `errors.log.enable`, you at least see a line in the log.",
        "The queue exists only for sinks. A source has no Kafka record yet that could be put aside.",
        "The net covers the converters and the transforms. Errors while writing are covered only if the connector supports it.",
        "`errors.retry.timeout` repeats steps that may work a moment later. The default is 0, so nothing is repeated.",
        "Somebody must own the queue. Set an alarm for the first record in it.",
      ),
      note("If every record is bad, for example because of a wrong converter, tolerance moves the whole topic into the queue, and everything looks healthy. Start a new connector without tolerance, and add it when the first good records have arrived."),
      heading("Small changes in a chain"),
      text("A single message transform changes one record and knows nothing about the others. You give each step a name, and list the names in the order in which they run."),
      code("The changes for the office", `
"transforms": "noGone,time,hide,name",
"transforms.noGone.type": "org.apache.kafka.connect.transforms.Filter",
"transforms.noGone.predicate": "gone",
"transforms.time.type": "org.apache.kafka.connect.transforms.TimestampConverter$Value",
"transforms.time.field": "at",
"transforms.time.target.type": "string",
"transforms.time.format": "yyyy-MM-dd HH:mm",
"transforms.hide.type": "org.apache.kafka.connect.transforms.MaskField$Value",
"transforms.hide.fields": "owner",
"transforms.hide.replacement": "hidden",
"transforms.name.type": "org.apache.kafka.connect.transforms.ReplaceField$Value",
"transforms.name.renames": "kwh:energy",
"predicates": "gone",
"predicates.gone.type": "org.apache.kafka.connect.transforms.predicates.RecordIsTombstone"`),
      code("office.txt", `
{owner=hidden, at=2025-12-31 23:00, energy=1.5}
{owner=hidden, at=2026-01-01 00:00, energy=0.7}`),
      text("Read the chain from the top."),
      list(
        "`noGone` drops tombstones, that is, records without a value. A predicate is a question with the answer yes or no. The step runs only when the answer is yes. With `\"transforms.noGone.negate\": \"true\"`, it would run only for no.",
        "`time` turns milliseconds into a readable time. It is UTC: our first record was written at midnight in Berlin.",
        "`hide` replaces the owner. Without a replacement, it writes an empty value of the same type.",
        "`name` changes the name of a field. The order matters: a later step must use the new name.",
      ),
      text("The ending `$Value` says that the step works on the value. Most have a twin `$Key`."),
      heading("What else is in the box"),
      list(
        "`Cast` changes a type, `Flatten` turns nested fields into one level, `ExtractField` keeps a single field.",
        "`InsertField` adds a fixed text, or the topic, partition, offset or time of the record.",
        "`InsertHeader`, `HeaderFrom` and `DropHeaders` work on headers. A header \"came from connector X\" costs little and answers many questions later.",
        "`ValueToKey` builds a key from fields of the value. Many sources send no key at all.",
        "`RegexRouter` changes the topic by a pattern, `TimestampRouter` by the date, for example one table for each month.",
      ),
      text("Predicates can look for a tombstone, for a header (`HasHeaderKey`) or at the name of the topic (`TopicNameMatches`)."),
      text("These steps cannot add up, join or remember anything. For that you need Kafka Streams, which comes later in this course. Also ask who else reads the topic. If a source hides a field, it is hidden for everybody and for ever. If the sink hides it, only this one target misses it. For personal data, the first may be exactly right."),
      heading("Where does the password live?"),
      text("Connectors need logins. The settings of a connector are stored in the topic `bridge-configs`, and everybody who may use the HTTP interface can read them. So a password in the settings is a password on the notice board."),
      text("The way out is a config provider. The settings hold only a placeholder, and the worker fills it in when it starts the task."),
      code("In worker.properties", `
config.providers=file
config.providers.file.class=org.apache.kafka.common.config.provider.FileConfigProvider
config.providers.file.param.allowed.paths=/work/secrets`),
      code("In the connector", `
"connection.password": "\${file:/work/secrets/office.properties:password}"`),
      text("The parts are the name of the provider, the file and the key in this file. I looked into the topic and asked the HTTP interface: both show only the placeholder."),
      text("The line with `allowed.paths` is easy to forget. Without it, anybody who may create a connector can ask for any file that the worker can read. I tried a file outside. The worker logged `The path /etc/passwd is not allowed to be accessed`, and used the placeholder as plain text. So a strange value such as `${file:...}` in the target system means: the provider could not deliver."),
      text("There are also `EnvVarConfigProvider` for environment variables and `DirectoryConfigProvider` for folders with one file per secret, as Kubernetes makes them. For secret stores, there are plugins by others."),
      heading("Close the front door"),
      text("The HTTP interface of Connect has no login by default. Whoever reaches it can create connectors, and so read and write with the rights of the worker."),
      list(
        "Let only an inner network reach the port, or put a proxy with a login in front of it.",
        "Use TLS on the listener, with client certificates if you can.",
        "Give the workers their own Kafka user with rights for only the topics they need.",
        "`connector.client.config.override.policy` decides whether a connector may replace client settings, for example the login. The default `All` permits it. Choose `None` if different teams share the workers.",
      ),
    ],
    check: {
      question: "A sink task meets a record that is not valid JSON. The settings are `errors.tolerance=all` and nothing else about errors. What happens?",
      options: ["The task fails and waits for a restart", "The record goes to a topic with the ending `-dlq`", "The record is skipped, and nobody is told", "The worker repeats the record for five minutes"],
      answer: 2,
      why: "Tolerance only says \"go on\". The queue and the log line are separate settings.",
    },
  },
  {
    slug: "your-own-connector",
    title: "Write your own connector",
    summary: "Read meter files with your own source connector, split the work into tasks, and add an own transform and converter.",
    level: "advanced",
    minutes: 13,
    body: [
      text("For most systems, somebody has already written a connector. But our power company has old meter stations that drop small files into folders, and nobody else has those. This lesson writes a source connector in three small classes, and shows the decisions behind them."),
      code("Two folders with one file each: meter and kilowatt hours", `
north/mon.csv   meter-1;1.234
                meter-2;2.05
south/mon.csv   meter-3;0.449`),
      heading("Decide two things first"),
      list(
        "What can be copied independently? Connect calls this a source partition. For us, it is a file. It has nothing to do with the partitions of a topic.",
        "What is a position in it? Connect calls this a source offset. For us, it is the number of lines that are done.",
      ),
      text("These two choices decide almost everything else. Independent parts can be spread over tasks. A clear position allows a restart at the right place. If a source has no stable position, for example a stream of messages that cannot be read again, then no code can save you from losses."),
      heading("The connector splits the work"),
      text("The connector class does not copy anything. It checks the settings, and it writes one set of settings for each task."),
      code("The important method of MeterFolderConnector", `
public List<Map<String, String>> taskConfigs(int maxTasks) {
    List<String> folders = new AbstractConfig(DEF, settings).getList("folders");
    int n = Math.min(maxTasks, folders.size());
    List<Map<String, String>> result = new ArrayList<>();
    for (List<String> part : ConnectorUtils.groupPartitions(folders, n)) {
        Map<String, String> one = new HashMap<>(settings);
        one.put("folders", String.join(",", part));
        result.add(one);
    }
    return result;
}`),
      text("With two folders and `tasks.max` set to 4, we get two tasks. A task gets the settings of the connector, but only its share of the folders. `DEF` is a `ConfigDef`: the list of allowed settings with type, importance and help text. Connect uses it for the check of settings, so a missing `folders` is reported before anything starts."),
      text("The other methods are short: `start` keeps the settings, `taskClass` names the task class, and `config` returns `DEF`."),
      note("A connector may watch its source. If a new folder appears, it calls `context.requestTaskReconfiguration()`, and Connect asks for the tasks again."),
      heading("The task copies"),
      code("The heart of MeterFolderTask", `
static final Schema READING = SchemaBuilder.struct().name("Reading")
    .field("meter", Schema.STRING_SCHEMA)
    .field("kwh", Schema.FLOAT64_SCHEMA).build();
private String[] folders;
private String topic;
private final Map<String, Long> next = new HashMap<>();   // file -> next line

public void start(Map<String, String> s) {
    folders = s.get("folders").split(",");
    topic = s.get("topic");
}
public List<SourceRecord> poll() throws InterruptedException {
    for (String folder : folders) {
        try (var files = Files.newDirectoryStream(Path.of(folder), "*.csv")) {
            for (Path file : files) {
                List<SourceRecord> found = read(file);
                if (!found.isEmpty()) return found;
            }
        } catch (IOException e) {
            throw new RetriableException("cannot read " + folder, e);
        }
    }
    Thread.sleep(1000);
    return null;                                          // nothing new
}
private List<SourceRecord> read(Path file) throws IOException {
    Map<String, String> partition = Map.of("file", file.toString());
    long from = next.computeIfAbsent(file.toString(), f -> {
        var saved = context.offsetStorageReader().offset(partition);
        return saved == null ? 0L : (Long) saved.get("line");
    });
    List<String> lines = Files.readAllLines(file);
    List<SourceRecord> found = new ArrayList<>();
    for (long i = from; i < lines.size(); i++) {
        String[] f = lines.get((int) i).split(";");
        Struct value = new Struct(READING)
            .put("meter", f[0]).put("kwh", Double.valueOf(f[1]));
        found.add(new SourceRecord(partition, Map.of("line", i + 1), topic,
            Schema.STRING_SCHEMA, f[0], READING, value));
    }
    next.put(file.toString(), (long) lines.size());
    return found;
}`),
      text("Go through it slowly."),
      list(
        "Connect calls `poll` again and again. It returns records, or `null` if there is nothing new. Do not wait for long inside it, because a stop has to wait, too.",
        "`READING` is a schema: names and types of the fields. The task builds a `Struct`, a value that fits the schema. It does not build JSON. Turning the value into bytes is the job of the converter.",
        "Each `SourceRecord` carries its source partition and the position after it. Connect stores that position when the brokers have confirmed the record.",
        "At the first contact with a file, the task asks for the stored position. After that it keeps its own number in `next`.",
        "Positions are kept as JSON, and every whole number comes back as a `Long`. So use `Long` here, not `Integer`.",
      ),
      heading("Two kinds of errors"),
      text("The folder may be on a network drive that is away for a minute. That is worth another try, so the task throws a `RetriableException`. Connect logs it and calls `poll` again."),
      text("Every other exception stops the task for good. I added the line `meter-4;x7` to the southern file."),
      code("The status, shortened", `
task 0  RUNNING
task 1  FAILED   java.lang.NumberFormatException: For input string: "x7"`),
      text("The north went on, and the south stood still until somebody came. For meter readings, this may be right. For other data, you would write a warning and go on. Decide it on purpose."),
      text("There is a trap in the first kind. After a `RetriableException`, the same task object goes on, with everything it remembers in `next`. An earlier version of this class read all folders in one `poll`. The first folder was read and its number moved on. Then the second folder failed, and the records of the first were thrown away with the exception. The number said \"done\", but nothing had been returned. That is why this version returns after each file. The number may move only for records that you really hand over."),
      heading("A transform of your own"),
      text("The kilowatt hours have too many digits. A transform for this needs one real method."),
      code("The heart of RoundField", `
public R apply(R r) {
    if (!(r.value() instanceof Struct old)) return r;
    Struct copy = new Struct(old.schema());
    for (Field f : old.schema().fields()) copy.put(f, old.get(f));
    copy.put(field, Math.round(old.getFloat64(field) * 10) / 10.0);
    return r.newRecord(r.topic(), r.kafkaPartition(), r.keySchema(), r.key(),
        r.valueSchema(), copy, r.timestamp());
}`),
      text("Never change the record that you got. Make a copy and return a new record. If you return `null`, the record is dropped. Values without a schema arrive as a `Map` and not as a `Struct`. This version passes them on unchanged; a good public one handles both."),
      heading("A converter of your own"),
      text("A converter has two directions. `fromConnectData` makes bytes for the topic, and `toConnectData` makes a value for a sink. You rarely need your own, because JSON, Avro and Protobuf exist. Ours writes `meter-1|1.2`, because an old program in the control room wants it so."),
      code("One direction of PipeConverter", `
public byte[] fromConnectData(String topic, Schema schema, Object value) {
    if (value == null) return null;                       // tombstone
    if (!(value instanceof Struct s))
        throw new DataException("need a Struct, got " + value.getClass());
    StringJoiner line = new StringJoiner("|");
    for (Field f : schema.fields()) line.add(String.valueOf(s.get(f)));
    return line.toString().getBytes(StandardCharsets.UTF_8);
}`),
      text("The first line is important in every converter. A record without a value has a meaning in a compacted topic: it deletes the key."),
      heading("Pack and start"),
      text("The jar needs small text files that name your classes. Then Connect finds them quickly, without searching through every class."),
      code("Files in the jar, each with one class name as its content", `
META-INF/services/org.apache.kafka.connect.source.SourceConnector
META-INF/services/org.apache.kafka.connect.storage.Converter
META-INF/services/org.apache.kafka.connect.transforms.Transformation`),
      text("Compile against `connect-api`, but do not pack it into the jar. The worker brings it. I put the jar into `bridge/plugins/meter`, added `/work/plugins` to the `plugin.path` and restarted the workers."),
      code("The settings of the connector", `
{
  "connector.class": "MeterFolderConnector",
  "tasks.max": "4",
  "folders": "/work/north,/work/south",
  "topic": "folder-readings",
  "exactly.once.support": "required",
  "value.converter": "PipeConverter",
  "transforms": "round",
  "transforms.round.type": "RoundField",
  "transforms.round.field": "kwh"
}`),
      code("The topic, and the stored positions", `
meter-3|0.4
meter-1|1.2
meter-2|2.1

{"partition":{"file":"/work/north/mon.csv"},"offset":{"line":2}}
{"partition":{"file":"/work/south/mon.csv"},"offset":{"line":1}}`),
      heading("Exactly once into Kafka"),
      text("Normally, Connect writes the records first and the positions a little later. A crash in between brings duplicates. With one more setting, both go into the same Kafka transaction."),
      list(
        "In all workers: `exactly.once.source.support=enabled`. In a running cluster, first set `preparing` on all workers, one after the other, and then `enabled` in a second round.",
        "In the connector class: the method `exactlyOnceSupport` returns `SUPPORTED`. This is a promise by the author that the positions are precise.",
        "In the settings of the connector: `exactly.once.support=required`. Then it refuses to start if the promise is missing.",
      ),
      text("Readers must use `isolation.level=read_committed`, or they also see records of cancelled transactions."),
      text("For a sink, there is no such switch. The target system decides. Write with a key that is the same at each repetition, for example topic, partition and offset, or store the position in the same database transaction as the data. In the second case, the task tells Connect in `open` where to go on."),
      heading("What a real one needs more"),
      list(
        "Tests of the task without Kafka. Give it a small fake context, call `poll`, and compare the records.",
        "Limits. Ours reads whole files into memory, every second. A real one reads from a byte position and returns at most a few thousand records at once.",
        "Finished files. Move them away or remember them, or the list grows for ever.",
        "A version number and a page about all settings.",
      ),
    ],
    check: {
      question: "A source task stores the position of a file as a line number. When does Connect keep a new position?",
      options: ["When `poll` returns the record", "When the last line of the file was read", "After the brokers have confirmed the record", "After a consumer has read the record"],
      answer: 2,
      why: "Only then is the record safe. If the position came first, a crash could lose the record.",
    },
  },
  {
    slug: "change-data-capture",
    title: "Every change of a database table",
    summary: "Read the change log of PostgreSQL into Kafka, understand each field of the events, and avoid the traps.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The tariffs of our power company live in a PostgreSQL table. The billing program, the website and the app all want to know when a price changes. Nobody wants to change the old office program that writes the table."),
      heading("Asking again and again"),
      text("The simple way is a connector that asks the database every few seconds: give me all rows with a newer `changed_at`. It works, but it misses things."),
      list(
        "A deleted row is simply gone. No question finds it.",
        "If a price changes twice between two questions, you see only the last value.",
        "A long transaction can commit late, with an old time in its rows. The question has already passed that time.",
        "Every question costs work, even when nothing has changed.",
      ),
      heading("Reading the diary of the database"),
      text("A database writes every change into a log before it changes the table. PostgreSQL calls it the write-ahead log, or WAL. Change data capture, short CDC, reads this log. It sees inserts, updates and deletes, in the order in which they were committed."),
      text("Analogy: the first way looks into a room every hour and compares the furniture. The second way reads the notebook of the doorman."),
      text("Debezium is a well-known family of source connectors for this. Each kind of database has its own connector, because each has its own log."),
      heading("Prepare PostgreSQL"),
      list(
        "Start the server with `wal_level=logical`. With the default, the log does not hold enough to rebuild the rows.",
        "Use a user of its own for the connector, with the right `REPLICATION` and the right to read the tables. For my short test I used the administrator; do not do this in daily work.",
      ),
      code("The test table", `
create table tariff(
  id int primary key, name text not null, cents numeric(6,2) not null);
insert into tariff values (1,'day',31.50),(2,'night',24.90);`),
      code("The connector, with the important settings", `
{
  "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
  "database.hostname": "pg", "database.port": "5432", "database.dbname": "power",
  "database.user": "\${file:/work/secrets/pg.properties:user}",
  "database.password": "\${file:/work/secrets/pg.properties:password}",
  "plugin.name": "pgoutput",
  "slot.name": "tariff_slot",
  "publication.name": "tariff_pub",
  "publication.autocreate.mode": "filtered",
  "table.include.list": "public.tariff",
  "topic.prefix": "power",
  "decimal.handling.mode": "string",
  "key.converter": "org.apache.kafka.connect.json.JsonConverter",
  "key.converter.schemas.enable": "false",
  "value.converter": "org.apache.kafka.connect.json.JsonConverter",
  "value.converter.schemas.enable": "false",
  "topic.creation.default.replication.factor": "3",
  "topic.creation.default.partitions": "3",
  "topic.creation.default.cleanup.policy": "compact"
}`),
      list(
        "`pgoutput` is the decoder that comes with PostgreSQL. Nothing has to be installed there.",
        "A publication is a list of tables whose changes may leave. With `filtered`, it holds only our table.",
        "A slot is a bookmark in the log, kept by the database. More about it below.",
        "The topic gets the name `prefix.schema.table`, here `power.public.tariff`.",
        "Without `decimal.handling.mode`, exact numbers arrive in a packed form that surprises every reader of JSON.",
      ),
      heading("The events"),
      text("At the first start, the connector copies the rows that exist already. This is the snapshot. Then it goes on with the log, without a gap. I changed a price, added a tariff in a transaction and rolled it back, added another one, and deleted the first."),
      code("The events, without the technical fields", `
{"id":1}  {"before":null,"after":{"id":1,"name":"day","cents":"31.50"},"op":"r"}
{"id":2}  {"before":null,"after":{"id":2,"name":"night","cents":"24.90"},"op":"r"}
{"id":2}  {"before":null,"after":{"id":2,"name":"night","cents":"25.40"},"op":"u"}
{"id":4}  {"before":null,"after":{"id":4,"name":"solar","cents":"18.00"},"op":"c"}
{"id":1}  {"before":{"id":1,"name":"","cents":"0.00"},"after":null,"op":"d"}
{"id":1}  null`),
      list(
        "`op` is the kind of change: `r` for read in the snapshot, `c` for create, `u` for update, `d` for delete.",
        "The key is the primary key of the table. So all changes of one row stay in one partition and in order.",
        "The transaction that was rolled back is not there.",
        "After the delete comes a second record without a value, a tombstone. It allows a compacted topic to forget the row.",
        "Each event also has a part `source`: the place in the log, the transaction and the time. Use this time, not the time of the copy.",
      ),
      text("Look at the delete. Was the name of the tariff really empty, and the price 0.00? No. By default, PostgreSQL logs only the primary key of the old row. The connector fills columns that may not be null with an empty value. Never read `before` as the truth without the next setting."),
      code("Log the whole old row", `
alter table tariff replica identity full;`),
      text("After it, an update showed `\"before\":{\"id\":4,\"name\":\"solar\",\"cents\":\"18.00\",\"green\":null}`. This makes the log larger, so use it only for tables where somebody needs the old values."),
      text("I had also added the column `green` while the connector ran. It appeared in the next event by itself. A removed or renamed column does the same, and that can break your readers. Agree on changes of the table as on changes of an interface."),
      heading("Only the new row, please"),
      text("Many readers want just the row. A transform by Debezium does that."),
      code("Unpack the event", `
"transforms": "unwrap",
"transforms.unwrap.type": "io.debezium.transforms.ExtractNewRecordState"`),
      code("The same table with this step", `
{"id":2}  {"id":2,"name":"night","cents":"25.40"}
{"id":1}  null`),
      text("Put this step into the source. I first tried it in a sink behind a topic of plain JSON, and nothing happened, without an error. The step looks at the schema of the record to recognise its own events, and plain JSON has none."),
      heading("The slot can fill the disk"),
      text("The database keeps its log until the slot has been read. That is good for you, and dangerous for the database. I stopped the connector, and another program wrote 100,000 rows into a table that we do not even copy."),
      code("Ask how much log is kept", `
select slot_name, active,
  pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) as kept
from pg_replication_slots;`),
      code("The answer", `
 tariff_slot    | f      | 44 MB`),
      text("That was a few seconds of work. If a connector fails before a long weekend, the disk of the main database can fill up, and then the office program stands still."),
      list(
        "Watch this number, and wake somebody early.",
        "Set `max_slot_wal_keep_size` in PostgreSQL. The default is without a limit. With a limit, the database survives, and the slot becomes useless; then you need a new snapshot.",
        "Since version 18, `idle_replication_slot_timeout` can also give up slots that nobody has used for a long time.",
        "Deleting the connector does not delete the slot. Do it yourself with `select pg_drop_replication_slot('tariff_slot')`.",
      ),
      text("There is a stranger case. The connector runs, the noise goes on, but nobody changes a tariff. No event reaches Kafka, so no new position is stored, and the slot does not move. The worker warns about it: \"Received 10001 events which were all filtered out, so no offset could be committed.\" The setting `heartbeat.interval.ms` helps. It sends a small record regularly, and with it the position."),
      heading("Events that you design yourself"),
      text("A copy of a table shows your inner columns to the whole company. Often you want to publish something with meaning instead, such as \"customer renamed\". A second table helps, the outbox. The program writes its change and the event in one transaction."),
      code("One transaction for both", `
begin;
update customer set name = 'Cyra' where id = 3;
insert into outbox(aggregatetype, aggregateid, type, payload)
  values ('customer', '3', 'CustomerRenamed', '{"id":3,"name":"Cyra"}');
delete from outbox;
commit;`),
      text("A connector reads only the table `outbox`. The transform `io.debezium.transforms.outbox.EventRouter` sends each row to a topic with the name from `aggregatetype`, with `aggregateid` as the key and only `payload` as the value."),
      code("The topic customer.events", `
3    {"id":3,"name":"Cyra"}`),
      text("Do you wonder about the `delete`? The row is gone before anybody could see it in the table. But the insert stands in the log, and that is enough. So the outbox never grows. In real code, delete only the row that you have just written."),
      heading("What to expect in daily work"),
      list(
        "The events come at least once. After a crash, some are repeated. Let readers overwrite by key, or compare the place in the log.",
        "A snapshot of a large table takes hours and can be very heavy. Plan it for the night, or read about incremental snapshots, which work in small pieces.",
        "There is only one task for each PostgreSQL connector, because there is one log. More workers bring safety, not speed.",
        "After a switch to a standby server, the slot must exist there, too. PostgreSQL 17 and newer can copy slots to the standby. Test it before you need it.",
      ),
    ],
    check: {
      question: "The connector for `tariff` was deleted last week. Now the disk of the database is almost full of old log. What is the first thing to do?",
      options: ["Delete old files in the folder of the log by hand", "Start the snapshot again", "Drop the slot that nobody reads any more", "Switch `wal_level` back to `replica` while the server runs"],
      answer: 2,
      why: "The slot belongs to the database and stays when the connector goes. Files deleted by hand can make the database unusable, and `wal_level` needs a restart.",
    },
  },
  {
    slug: "kafka-in-several-data-centres",
    title: "One Kafka, several data centres",
    summary: "Choose between one stretched cluster and several copied ones, and plan the day on which a data centre fails.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Our power company opens an office with a data centre in the east. Some programs there need the meter readings of the west. And the boss asks: \"What if the west burns down?\" These are two different questions, and they can lead to two different designs."),
      heading("What the distance changes"),
      text("Inside a data centre, an answer takes far less than a millisecond, and the network is wide and cheap. Between two cities, all of this changes."),
      list(
        "Each answer takes longer, by a time that no money can remove.",
        "The line is narrower, and its speed changes from minute to minute.",
        "You often pay for each gigabyte that leaves a data centre.",
        "The line breaks sometimes, while both sides are healthy.",
      ),
      text("Kafka's default timeouts and buffers were made for short distances. From this follow three rules of thumb."),
      list(
        "Give each distant data centre its own cluster. Programs talk to the cluster near them.",
        "Send each record over the long line only once. Do not let ten programs in the east each read the same topic from the west.",
        "If a program must cross the line, let it read and not write. A reader that is cut off simply goes on later; the records wait safely in the other cluster. A writer that is cut off has records in its hands and nowhere to put them.",
      ),
      text("Copying between clusters is called mirroring, to keep it apart from replication inside a cluster. The usual tool is MirrorMaker 2, which has the next lesson."),
      heading("Hub and spoke"),
      text("Each place has its own cluster, and one central cluster gets a copy of everything. The regional programs work with regional data, and the reports for the whole company run in the centre."),
      text("This is easy to build and to watch, because data flows in one direction. It also fits small stations with a poor line: they collect, and the centre gets the data when the line is up."),
      text("The limit shows when data does not stay in its region. A customer from the west walks into the shop in the east. The shop looks into its own cluster and finds nobody. So use this form only for data that really belongs to one place."),
      heading("Both sides active"),
      text("Programs write in both data centres, and each side gets the data of the other. Users are served nearby, and if one side fails, the other is already in use. The price is that both sides change things at the same time."),
      list(
        "A customer changes the address in the west, and the next click goes to the east, where the old address is still shown. So keep each customer on one side as long as possible.",
        "Two changes of the same thing meet. In the west, somebody chose the night tariff, and in the east, somebody chose the solar tariff, within the same second. Both sides must decide by the same rule, or they differ for ever. \"The later time wins\" is a simple rule. For some data, a human has to look.",
        "Records must not go round in circles. If the west copies to the east, and the east copies back, one record would travel for ever.",
      ),
      text("The usual answer to the last problem is a name. The readings of the west are called `west.readings` in the east. Copied topics are not copied again. A program that wants everything subscribes to `readings` and `west.readings`, or to a pattern."),
      heading("One side waits"),
      text("One cluster does all the work, and a second one holds a copy for the bad day. This works with every kind of program, because nobody has to think about conflicts."),
      text("It has two weak points."),
      list(
        "The second cluster costs money and does nothing. Some companies make it much smaller. Then nobody knows whether it can carry the load on the day it matters. Better, give it real work that only reads, for example the reports.",
        "The switch is harder than it looks. The rest of this lesson is about it.",
      ),
      heading("Two numbers for the boss"),
      list(
        "The recovery point says how much data you may lose, measured in time: \"the last ten seconds\".",
        "The recovery time says how long the service may be down: \"one hour\".",
      ),
      text("Copies between clusters always run a little behind. At 20,000 records per second and a delay of half a second, 10,000 records exist only in the west. If the west burns down, they are gone. So a recovery point of zero is not possible with mirroring. It needs a stretched cluster."),
      text("A recovery time of a few minutes is not possible if somebody must be woken up, find the document and restart forty programs. It needs automation, or programs that know both addresses."),
      heading("The day of the switch"),
      text("Suppose the west is gone. These questions wait for you."),
      list(
        "How do programs find the other cluster? A DNS name that you can point to the other side is the simple way. The programs need a restart after the change.",
        "Where do readers start? Offsets in the two clusters are not equal. The next section shows the choices.",
        "Is the copy complete in itself? If an order and its lines lie in two topics, the lines may have arrived without the order. The programs must be able to live with that.",
        "Which data was lost? Somebody will ask.",
      ),
      text("In a planned switch, you can do better. Stop the writers, wait until everything is copied, then move the readers and at last the writers. Nothing is lost."),
      note("A plan that was never tried is only a wish. Switch over for real several times a year. After every larger change of programs or versions, the plan may be out of date."),
      heading("Where readers go on"),
      list(
        "From the end. This is simple, but everything that came during the switch is skipped.",
        "From the beginning. Nothing is missed, but everything old comes again.",
        "From a time. If the trouble began at 04:05, start at 04:03. You repeat about two minutes, and everybody in the company understands the rule. The programs must be stopped while you set it.",
        "From translated positions. The mirroring tool keeps notes such as \"495 in the west is 500 in the east\", and moves the positions of the groups. It is the most exact way, but still with some repeats.",
      ),
      code("Start all topics of a group at 04:03 UTC", `
kafka-consumer-groups.sh $B --group billing --reset-offsets --all-topics \\
  --to-datetime 2026-12-24T04:03:00.000 --execute`),
      text("All four can repeat or miss something. So the real protection sits in the programs: a reader that can take the same record twice makes this day much easier."),
      heading("The way back"),
      text("The west is repaired, and it holds the 10,000 records that never reached the east. In the meantime, the east has gone on. If you simply turn the copying round, the west has those extra records in the middle, and the two sides are never equal again."),
      text("The clean way is: save the lost records in case somebody needs them, empty the topics in the west, and copy everything from the east. When both are level, do a planned switch back. Or leave things as they are, and let the west be the one that waits."),
      heading("One cluster, stretched"),
      text("A stretched cluster is one normal cluster whose brokers stand in different data centres. There is no copying tool, and no translation of offsets. Give each broker its place as `broker.rack`, and Kafka spreads the replicas."),
      text("With three nearby data centres, three replicas and `min.insync.replicas=2`, every confirmed record exists in two places. One place can fail, and work goes on. In a cloud, the three zones of a region are made for exactly this."),
      text("Two conditions are hard."),
      list(
        "The places must be close to each other, with a steady line. Every write waits for another data centre.",
        "You need three places. The controllers decide by majority. With two places, one of them holds the majority, and if that one fails, everything stops. Some companies use a small third place with only one controller in it.",
      ),
      text("With two places for the data, count carefully. Four replicas, two on each side, and `min.insync.replicas=3` make sure that a confirmed record is on both sides. But when one side fails, only two replicas are left. Then nobody can write until you lower the number to 2."),
      text("A stretched cluster protects against the loss of a building. It does not protect against a wrong delete command or a broken upgrade. These hit all places at once. Companies with strict needs therefore have both: a stretched cluster and a copy far away."),
      heading("A short guide"),
      list(
        "Reports over all regions: hub and spoke.",
        "A disaster plan, and a few lost seconds are acceptable: one side waits.",
        "No confirmed record may be lost, and the places are close: a stretched cluster.",
        "Users in distant regions who write everywhere: both sides active, with rules for conflicts.",
      ),
    ],
    check: {
      question: "The west fails suddenly. The readers continue in the east with translated positions. What must the programs still be ready for?",
      options: ["For records in a new partition order", "For some records twice, and for the last ones missing", "For a different format of the values", "For nothing, because translated positions are exact"],
      answer: 1,
      why: "Copying runs a little behind, so the last records can be lost. The translation chooses an earlier place when it is not sure, so some come again.",
    },
  },
  {
    slug: "mirrormaker-step-by-step",
    title: "Copy a cluster with MirrorMaker 2",
    summary: "Mirror topics and group positions from west to east, read the translated offsets, and move a reader across.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The last lesson was about plans. Now we copy. The west is our cluster with three brokers. The east is a small cluster with one broker, on the same computer."),
      code("Start the east", `
docker run -d --name e1 --hostname e1 --network power \\
  -e KAFKA_NODE_ID=1 -e KAFKA_PROCESS_ROLES=broker,controller \\
  -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@e1:9093 \\
  -e KAFKA_LISTENERS=PLAINTEXT://:9092,CONTROLLER://:9093 \\
  -e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://e1:9092 \\
  -e KAFKA_LISTENER_SECURITY_PROTOCOL_MAP=PLAINTEXT:PLAINTEXT,CONTROLLER:PLAINTEXT \\
  -e KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER \\
  -e KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \\
  -e KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR=1 \\
  -e KAFKA_TRANSACTION_STATE_LOG_MIN_ISR=1 apache/kafka:4.4.0
e() { docker exec -i -w /opt/kafka/bin e1 "$@"; }
E="--bootstrap-server e1:9092"`),
      heading("What it is made of"),
      text("MirrorMaker 2 is a set of three source connectors for Kafka Connect."),
      list(
        "`MirrorSourceConnector` copies the records. Each of its tasks holds a consumer for one cluster and a producer for the other.",
        "`MirrorCheckpointConnector` translates the positions of consumer groups.",
        "`MirrorHeartbeatConnector` writes a small sign of life every second.",
      ),
      text("You can run them in a Connect cluster that you already have. Or you use the start script `connect-mirror-maker.sh`, which starts workers for just this job. We do the second."),
      heading("One file for all directions"),
      code("mirror/mirror.properties", `
clusters=west,east
west.bootstrap.servers=k1:9092,k2:9092,k3:9092
east.bootstrap.servers=e1:9092

west->east.enabled=true
west->east.topics=meter-readings
west->east.groups=billing|report
west->east.sync.group.offsets.enabled=true
tasks.max=4

# one broker in the east: only one copy of the inner topics
replication.factor=1
checkpoints.topic.replication.factor=1
heartbeats.topic.replication.factor=1
east.config.storage.replication.factor=1
east.offset.storage.replication.factor=1
east.status.storage.replication.factor=1

# shorter waits for the test
west->east.sync.group.offsets.interval.seconds=10
west->east.emit.checkpoints.interval.seconds=10
west->east.refresh.topics.interval.seconds=20
west->east.refresh.groups.interval.seconds=20`),
      text("The names `west` and `east` are free. Use them as prefixes to say what a setting is for: `west.` for one cluster, `west->east.` for one direction, and nothing for everything. The closer prefix wins."),
      text("`topics` and `groups` are patterns. The default copies everything, and that is rarely wise. My first try was `meter.*`, and the east also got two inner topics of a Kafka Streams program."),
      heading("Copy"),
      text("For the test, `meter-readings` has 3 partitions, 30,000 records and a retention of one day. I also deleted the first 4,000 records of partition 0, as retention does in real life."),
      code("Prepare the topic", `
k ./kafka-topics.sh $B --create --topic meter-readings --partitions 3 \\
  --config retention.ms=86400000
seq 1 30000 | sed 's/.*/meter-&|&/' | k ./kafka-console-producer.sh $B \\
  --topic meter-readings --reader-property parse.key=true \\
  --reader-property 'key.separator=|'
echo '{"version":1,"partitions":[{"topic":"meter-readings","partition":0,"offset":4000}]}' |
  docker exec -i k1 sh -c 'cat > /tmp/cut.json'
k ./kafka-delete-records.sh $B --offset-json-file /tmp/cut.json`),
      code("Start the mirror and look into the east", `
docker run -d --name mirror --network power -v "$PWD/mirror":/work apache/kafka:4.4.0 \\
  /opt/kafka/bin/connect-mirror-maker.sh /work/mirror.properties --clusters east
e ./kafka-topics.sh $E --list`),
      code("Topics in the east, after a minute", `
__consumer_offsets
heartbeats
mm2-configs.west.internal
mm2-offsets.west.internal
mm2-status.west.internal
west.checkpoints.internal
west.meter-readings`),
      text("The copy is called `west.meter-readings`. It has 3 partitions, too, and the retention of the original. Every record stays in its partition, so the order by key is kept. New partitions in the west appear in the east by themselves."),
      text("The option `--clusters east` says: this process works for the east. Run it there. It then reads over the long line and writes nearby, as the last lesson recommended. An exception is a firewall that only lets connections go out of the west."),
      note("Not everything is copied. `min.insync.replicas` is left out, because the other cluster may be smaller. Permissions to write are left out, too, so that only the mirror writes into the copies. On the day of the switch, you must grant them."),
      heading("Offsets are not the same"),
      code("Ends of the partitions", `
west  meter-readings        0: 9982    1: 10041   2: 9977
east  west.meter-readings   0: 5982    1: 10041   2: 9977`),
      text("The first record that the mirror found in partition 0 had the offset 4,000. In the east it became 0. After repeats or cut-off records, the gap can change again. So a position from the west means nothing in the east until it is translated."),
      heading("Positions of a group"),
      text("In the west, the group `billing` read 12,000 records and stopped. A little later, I asked both clusters."),
      code("The group in both clusters", `
west   partition 0:  4000   1: 10041   2: 1959
east   partition 0:     0   1: 10041   2: 1`),
      text("Partitions 0 and 1 are right. But 1959 became 1. Is that a mistake?"),
      text("It is caution. The mirror does not write down every pair of offsets, because that would double the work. It keeps some pairs, close together near the end of the topic and far apart further back. For 1959, it had no near pair, so it took one that is surely not too late. A reader in the east would get 1,958 records again, but it would lose none."),
      text("Then the group read to the end in the west. After the next round, the east showed 5982, 10041 and 9977: exact. So for a group that keeps up, the translation is good. For a group that is far behind, expect many repeats."),
      heading("Move the reader"),
      text("I stopped the group in the west, sent one more record with the value `new`, and started the group in the east."),
      code("Go on in the east", `
e ./kafka-console-consumer.sh $E --topic west.meter-readings --group billing`),
      code("The answer", `
new`),
      text("It got only the new record. Note the name of the topic. The program must read `west.meter-readings` in the east and `meter-readings` in the west. Make the name a setting, or subscribe to a pattern such as `(west\\.)?meter-readings`."),
      note("The mirror writes positions only while the group has no running member in the east. So a test reader with the same name in the east stops the sync for this group, without any warning in your program."),
      heading("Names without a prefix"),
      text("For a pure standby, you may want the same names on both sides. The setting `replication.policy.class=org.apache.kafka.connect.mirror.IdentityReplicationPolicy` does it. But the prefix was the protection against circles. Never use this policy with two directions at the same time."),
      text("With the normal policy, two directions are easy: add `east->west.enabled=true` and its `topics` to the same file. Use the same file for all processes. A topic whose name starts with `west.` is not sent back to the west."),
      heading("Once, or at least once?"),
      text("After a crash, the mirror may copy some records twice. Since version 3.5, the start script can also use transactions."),
      code("Copy exactly once into the east", `
east.exactly.once.source.support=enabled
dedicated.mode.enable.internal.rest=true`),
      text("The second line lets the processes talk to each other, which this mode needs. If you run several processes, first give all of them `preparing`, and then `enabled` in a second round."),
      heading("Watch it"),
      list(
        "`replication-latency-ms` is the time from the creation of a record to its arrival in the copy. This is the number behind your recovery point.",
        "`record-age-ms`, `byte-rate` and `checkpoint-latency-ms` help to find the reason.",
        "MirrorMaker keeps its positions in the topic `mm2-offsets...` of the target. So do not search for a consumer group in the west with its lag, as old guides say.",
        "Send a test record every minute into a small topic in the west and read it in the east. This finds problems that no single number shows, for example a topic that nobody added to the pattern.",
        "From time to time, compare the number of records per hour on both sides.",
      ),
      heading("Make it faster"),
      text("First raise `tasks.max` step by step, and measure. The default 1 is too small for more than a test. Each task unpacks and packs the batches again, so watch the CPU as well."),
      text("Over a long line, one connection can carry only as much as its buffer holds while it waits for the answer. Raise `receive.buffer.bytes` of the consumer and the limits of Linux behind it (`net.core.rmem_max`, `net.core.wmem_max`). `-1` leaves the choice to the system. Give topics that must be fast their own mirror, so that a huge topic cannot slow them down."),
      text("The Kafka community has also agreed on a mirroring inside the brokers that keeps the offsets equal. It is not part of version 4.4. Some vendors sell similar functions already."),
    ],
    check: {
      question: "The group `billing` stands at 1959 in the west and at 1 in the east. What does this mean?",
      options: ["1,958 records were not copied", "The mirror had no close pair of offsets and chose a safe earlier place", "The group has started again from the beginning in the west", "The east has another number of partitions"],
      answer: 1,
      why: "The records are all there. The translation prefers repeats to gaps.",
    },
  },
  {
    slug: "security-changes-without-downtime",
    title: "Change locks while people work",
    summary: "Replace a certificate without a restart, throw out a stolen user at once, and hide values from the brokers.",
    level: "advanced",
    minutes: 10,
    body: [
      text("An earlier course showed how to encrypt the lines, log in with SCRAM or a certificate, and write access rules. This lesson is about the time after that. Certificates run out, passwords get stolen, and the cluster has to go on."),
      text("For the tests I used one broker, `g1`, with a listener `LOGIN` that uses `SASL_SSL` on port 9094. Its user `office` may write to the topic `meters`."),
      heading("What needs a restart?"),
      text("Many settings of a broker can be changed while it runs. For security, the border is not where you expect it."),
      list(
        "Without a restart: new users and passwords in SCRAM, access rules, and new certificate stores.",
        "With a restart: `advertised.listeners`, `super.users`, the list of login methods and the time limit for a login.",
      ),
      text("Older guides add a new listener to a running broker with `kafka-configs.sh`. In a cluster with KRaft, my try ended with \"Cannot update these configs dynamically: [advertised.listeners]\". So a new listener needs a rolling restart: one broker after the other, and each time wait until `--under-replicated-partitions` is empty."),
      heading("A new certificate, no restart"),
      text("The certificate of the broker ends in 30 days. The new one lies in `new.p12`, with the same password and signed by the same authority."),
      code("Swap the file, then tell the broker", `
cp new.p12 live.p12
k ./kafka-configs.sh $B --alter --entity-type brokers --entity-name 1 \\
  --add-config listener.name.login.ssl.keystore.location=/sec/live.p12`),
      code("What a client sees, asked with openssl s_client", `
after the copy      notAfter=Jan 23 23:02:05 2027 GMT
after the command   notAfter=Mar 24 23:02:06 2027 GMT`),
      text("The copy alone changed nothing, because the broker had read the file at its start. The command names the same path as before. That is enough: the broker sees a newer file and loads it again. Open connections stay as they are, and new ones get the new certificate."),
      text("Three points save trouble."),
      list(
        "Do it for each broker, because each has its own file. Then ask each one with `openssl s_client`, and do not trust the message of the tool alone.",
        "If the new certificate comes from another authority, teach the clients first. Put both authorities into their trust stores, wait until all have it, then change the brokers, and remove the old one at last.",
        "Set an alarm for the end date of every certificate, 30 days before. A forgotten certificate stops everything at once, on all brokers in the same minute.",
      ),
      heading("A new login method"),
      text("The same careful order helps when you change from PLAIN to SCRAM on one listener."),
      steps(
        "Create all users in SCRAM.",
        "Allow both methods in `sasl.enabled.mechanisms`, and restart the brokers one after the other.",
        "Move the clients, one program after the other.",
        "Move the traffic between the brokers, again with a rolling restart.",
        "Allow only the new method, with a last rolling restart.",
      ),
      text("The rule behind it: the side that accepts must always learn the new thing first, and forget the old thing last."),
      heading("A stolen password"),
      text("The password of `office` stands in a public chat. A thief may be connected already. The first idea is to delete the user."),
      code("Delete the login", `
k ./kafka-configs.sh $B --alter --entity-type users --entity-name office \\
  --delete-config SCRAM-SHA-512`),
      text("I had a producer running as `office`, with one record each second. New logins failed at once. But the old connection went on and on: 36 seconds later, at the end of my test, it was still writing. A broker checks the password only at the beginning of a connection."),
      code("So take away the rights first", `
k ./kafka-acls.sh $B --add --deny-principal User:office --operation All --topic '*'`),
      text("Now the producer stopped within about three seconds, most of it the start of the tool. Every single request is checked against the rules, and a deny rule beats every allow rule."),
      code("The line in kafka-authorizer.log on the broker, shortened", `
Principal = User:office is Denied operation = WRITE from host = 172.19.0.11
  on resource = Topic:LITERAL:meters for request = Produce`),
      text("So the order in an emergency is: deny, then delete the login, then look into this log to see what the thief tried. Do the same for the resource types group, transactional id and cluster if the user had rights there."),
      note("A name in `super.users` cannot be denied by a rule. It has to leave the list, and that needs a restart. So keep this list as short as you can, and use named users with rules for daily work."),
      heading("Log in again, please"),
      text("You can also limit how long one login is good."),
      code("In the settings of the broker", `
connections.max.reauth.ms=600000`),
      text("After this time, the client must log in again on the open connection. Normal clients do this by themselves, and nobody notices. I tested with ten seconds and deleted the user while the producer was running. Five seconds later came \"Authentication failed during re-authentication\", and the writing stopped."),
      text("With tokens from a company login, the shorter of the two times counts: the end of the token or this setting. For certificates, it does not work at all. A TLS connection stays open even when its certificate has run out. There, only a deny rule helps."),
      heading("Slow down the guessing"),
      text("A program that tries password after password should have to wait. After a failed login, the broker waits before it answers, `connection.failed.authentication.delay.ms`, by default 100 milliseconds. Together with limits for new connections per address, this also protects the broker: each TLS handshake costs its CPU real work."),
      heading("The broker should not read this"),
      text("TLS protects the line, and disk encryption protects a stolen disk. But inside the broker, the values lie open. An administrator, or the provider of your cloud, could read them. For health data or bank data, this can be too much."),
      text("Then the producer must encrypt the value before it sends it, and the consumer opens it. A good place is the serializer. The keys come from a key management system, never from the settings."),
      list(
        "Write the number of the encryption key into a header. After a change of keys, readers must still open old records.",
        "Compress first, then encrypt. Encrypted bytes look random, and nothing can make them smaller. Switch off the compression of the producer.",
        "The key of the record is needed for the partition and for compaction, so equal keys must stay equal. If a key is secret, too, send a keyed hash of it (HMAC), and put the encrypted original into a header. A plain hash is not enough: whoever can guess all meter numbers can hash them all.",
        "In a compacted topic, records can be years old. Plan how to encrypt them again before you delete an old key.",
      ),
      text("The price is high. Kafka Connect, the console tools and Kafka Streams see only noise, unless you give them the same key. Encrypt only the fields that need it."),
      heading("Who did it?"),
      list(
        "`kafka-authorizer.log` holds every refusal. Allowed requests appear there only at the level `DEBUG`, and that is a lot of text.",
        "`kafka-request.log` can show each request with user, address and times. Switch it on for minutes, not for days.",
        "Give each program its own user. If ten programs share one, the log tells you nothing, and you cannot block one without the other nine.",
        "Send these logs to a place where the administrators of Kafka cannot change them.",
      ),
    ],
    check: {
      question: "The user `office` was stolen. You deleted its password. What can still happen?",
      options: ["Nothing, all connections are closed at once", "The thief can log in again for ten minutes", "A connection that is already open can go on working", "The thief gets the rights of another user"],
      answer: 2,
      why: "The password is checked at the login. Until a new login is demanded or a deny rule stops the requests, the open connection keeps its rights.",
    },
  },
  {
    slug: "tools-for-the-daily-work",
    title: "A tool belt for the person on duty",
    summary: "Save and restore reading positions, move copies with a speed limit, and look at records the way the broker does.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("You are on duty for the Kafka cluster this week. Most days are quiet. Then three calls come in one morning. This lesson goes through them, with the tools that lie next to every broker."),
      text("Two habits first. Use tools of the same version as the cluster, best from a machine that is made for this work. And look before you change: nearly every tool has a `--describe`, a `--list` or a `--dry-run`."),
      heading("Find the topics that need you"),
      code("Six useful questions", `
k ./kafka-topics.sh $B --describe --topics-with-overrides
k ./kafka-topics.sh $B --describe --under-replicated-partitions
k ./kafka-topics.sh $B --describe --at-min-isr-partitions
k ./kafka-topics.sh $B --describe --under-min-isr-partitions
k ./kafka-topics.sh $B --describe --unavailable-partitions
k ./kafka-metadata-quorum.sh $B describe --status`),
      text("The first line finds topics with settings of their own. The next four go from harmless to serious: a copy is late; one more loss would stop the writing; writing has stopped; nobody can read or write. On a healthy cluster, these four print nothing."),
      text("The last one shows the controllers: who leads, and how far the slowest is behind. If a controller behaves strangely, restart the node that is named as `LeaderId`. The others then choose a new leader. Old books tell you to delete a node in ZooKeeper for this; that time is over."),
      heading("What is this topic set to?"),
      code("Only your own settings, or all of them", `
k ./kafka-configs.sh $B --describe --entity-type topics --entity-name meter-readings
k ./kafka-configs.sh $B --describe --all --entity-type topics --entity-name meter-readings`),
      code("One line of the second answer", `
min.insync.replicas=2 ... synonyms={DYNAMIC_DEFAULT_BROKER_CONFIG:min.insync.replicas=2,
  STATIC_BROKER_CONFIG:min.insync.replicas=2, DEFAULT_CONFIG:min.insync.replicas=1}`),
      text("The list `synonyms` tells where the value could come from. The first entry wins. Here the value was set for all brokers while they ran, it also stands in the file, and Kafka's own default would be 1."),
      note("In scripts, `--if-not-exists` is good when you create a topic. But do not use `--if-exists` when you change one. It hides that the topic is missing, and that is the very thing you want to know."),
      heading("Call one: \"Billing must read yesterday again\""),
      text("Before you touch the positions of a group, save them. This writes nothing to the cluster."),
      code("Save the present positions", `
k ./kafka-consumer-groups.sh $B --group billing --topic meter-readings \\
  --reset-offsets --to-current --dry-run --export > before.csv`),
      code("before.csv", `
meter-readings,1,10041
meter-readings,2,9977
meter-readings,0,9982`),
      text("The file is plain: topic, partition, next offset. Make a copy, change the numbers you want, and load it. All members of the group must be stopped, or they write their own positions over yours."),
      code("Load a file with only two changed partitions", `
docker cp after.csv k1:/tmp/after.csv
k ./kafka-consumer-groups.sh $B --group billing \\
  --reset-offsets --from-file /tmp/after.csv --execute`),
      text("If something goes wrong, load `before.csv`, and everything is as it was. Partitions that are not in the file keep their position."),
      text("Two more jobs of this tool:"),
      list(
        "`--delete-offsets --group billing --topic old-readings` forgets one topic that the program no longer reads. Otherwise its lag stays in every report for a while.",
        "`--delete --group test-7` removes a whole empty group. A group with members is refused.",
      ),
      heading("Call two: \"Does the program save its positions at all?\""),
      text("Positions are ordinary records in the topic `__consumer_offsets`. A formatter makes them readable."),
      code("Watch the commits as they come", `
k ./kafka-console-consumer.sh $B --topic __consumer_offsets \\
  --formatter org.apache.kafka.tools.consumer.OffsetsMessageFormatter`),
      code("One commit, shortened", `
{"key":{"type":1,"data":{"group":"billing","topic":"meter-readings","partition":2}},
 "value":{"version":4,"data":{"offset":9977,"commitTimestamp":1798153163546}}}`),
      text("Now you see how often a group commits, and when it did so last. In my cluster, one test group committed after every 500 records, another only once at the end."),
      text("The same consumer helps with single records. `--partition 2 --offset 9970 --max-messages 1` shows exactly one. `--formatter-property print.headers=true` adds the headers, and there is the same for key, partition, offset and timestamp. `--include 'meter.*'` reads all topics that match."),
      note("The options changed their names in version 4.2. `--formatter-property` was `--property`, and `--command-property` was `--consumer-property`. The old names still work and print a warning."),
      text("The console tools are made for looking. Do not build a real pipeline from them: they can lose records when they stop, and they do not tell your script about it."),
      heading("Call three: \"Broker 1 is full\""),
      text("A plan for moving copies is a JSON file with the wanted brokers for each partition. The first broker in each list is the preferred leader."),
      code("plan.json", `
{"version":1,"partitions":[
  {"topic":"meter-readings","partition":0,"replicas":[2,3]},
  {"topic":"meter-readings","partition":1,"replicas":[3,2]}]}`),
      code("Start with a limit of 20 MB per second, then look", `
k ./kafka-reassign-partitions.sh $B --reassignment-json-file /tmp/plan.json \\
  --execute --throttle 20000000
k ./kafka-reassign-partitions.sh $B --list
k ./kafka-reassign-partitions.sh $B --reassignment-json-file /tmp/plan.json --verify`),
      text("The number of entries is also the number of copies. So this plan reduces the copies from three to two, and the same tool can raise it again. A lower default for new topics never changes old ones."),
      text("Good to know before the first real move:"),
      list(
        "`--execute` prints the present state first. Save it. It is your way back.",
        "The limit counts for each broker. In a test with only 1,000 bytes per second, the small partition 0 was done at once, and partition 1 was still on its way when I looked.",
        "Run `--verify` until everything is complete. This last call also removes the speed limit. If you forget it, the limit stays, and it also slows down a broker that has to catch up after a restart, weeks later.",
        "A limit below the speed of new data never ends. The new copy falls further behind, not closer.",
        "`--cancel` stops a running move and goes back to the old brokers. In my test, the finished partition kept its new brokers, and only the running one went back. If you were moving away from a broken broker, that is not what you want.",
        "To empty a broker, restart it first. The leaders then move away, and the copying reads from several other brokers. For this time, switch off `auto.leader.rebalance.enable`, or the leaders come back.",
      ),
      heading("A record that kills the reader"),
      text("Sometimes the consumer cannot read a record, and you want to see what really lies on the disk. `kafka-dump-log.sh` reads the files without any deserializer."),
      code("Records of one segment, on the broker", `
k ./kafka-dump-log.sh --print-data-log --files \\
  /tmp/kraft-combined-logs/meter-readings-0/00000000000000000000.log`),
      text("You see the offset, the size of key and value, the headers and the payload as text. Note the bad offset, set the group behind it with a file as above, and keep the record for the team that sent it."),
      text("The tool can also check an index with `--index-sanity-check`. A damaged index is rarely your job: the broker checks and rebuilds it when it starts after a crash."),
      heading("Transactions that never end"),
      text("If readers with `read_committed` all stand still at the same place, somebody may have opened a transaction and gone away."),
      code("Search on one broker", `
k ./kafka-transactions.sh $B find-hanging --broker-id 1`),
      text("An empty table means that nothing is stuck there. Normally, the cluster ends such a transaction itself after the timeout. The tool can also abort one by hand. Do this only when you know that its producer is really dead."),
      heading("Deleting"),
      text("A topic is deleted in the background, a moment after the command. With large topics, take one or two at a time. There is no bin and no way back. A useful habit: first remove all rights on the topic, wait for a week, and delete it only if nobody called."),
    ],
    check: {
      question: "You moved partitions with `--throttle` last month and never ran `--verify`. A broker restarts today and needs hours to catch up. What is the likely reason?",
      options: ["The plan file has expired", "The controllers have no leader", "The speed limit of the move is still active", "Moved partitions are always slower"],
      answer: 2,
      why: "The limit counts for all copying of these partitions between brokers. Only the final check removes it.",
    },
  },
  {
    slug: "what-to-measure-on-a-broker",
    title: "Which numbers say that a broker is ill?",
    summary: "Read the numbers of a broker, tell alarms from clues, and find out whether one machine or the whole cluster suffers.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A broker offers thousands of numbers. If you put all of them on a screen, you see nothing. This lesson picks about a dozen, and shows what to do when one of them looks bad."),
      heading("Look at one number"),
      text("Kafka publishes its numbers through JMX, the measuring interface of Java. The start script from the first lesson opens it on port 9999, only inside the container network."),
      code("Ask broker 2 for one number", `
k ./kafka-jmx.sh --one-time --report-format properties \\
  --jmx-url service:jmx:rmi:///jndi/rmi://k2:9999/jmxrmi \\
  --object-name kafka.server:type=ReplicaManager,name=LeaderCount`),
      code("The answer", `
kafka.server:type=ReplicaManager,name=LeaderCount:Value=102`),
      note("On a real server, never open this port to the network without a login. JMX can not only read, it can also run code in the broker. The usual way is an agent that lives inside the broker process and offers the numbers over HTTP to your monitoring system, read only."),
      text("Do not let the monitoring depend on the cluster that it watches. If the numbers travel through Kafka, the screen turns empty in exactly the moment when you need it."),
      heading("Alarm, clue or history?"),
      text("Ask this for every number before you collect it."),
      list(
        "An alarm wakes somebody. There should be few, and each must mean that users suffer or will suffer soon. If alarms are often wrong, people stop reading them.",
        "A clue helps to find the cause after the alarm. You need many of them, kept for some weeks.",
        "History helps with planning: bytes per day, disk space, partitions. Keep it for years, and note when brokers were added.",
      ),
      text("Analogy: a car has one yellow light for \"go to the garage\". The hundreds of values behind it are for the mechanic."),
      heading("The numbers that must be right"),
      code("Three brokers, right after a load test", `
                               k1       k2       k3
UnderReplicatedPartitions      0        0        0
OfflinePartitionsCount         0        0        0
ActiveControllerCount          0        1        0
PartitionCount                 280      281      280
LeaderCount                    103      102      76
RequestHandlerAvgIdlePercent   0.997    0.998    0.998`),
      list(
        "`OfflinePartitionsCount` counts partitions without a leader. Nobody can use them. Above zero, wake somebody.",
        "`UnderMinIsrPartitionCount` counts partitions that refuse writers with `acks=all`. Wake somebody, too.",
        "`ActiveControllerCount`, added up over all controllers, must be 1. If it is 0 for more than a few seconds, nothing can be changed, and no new leader can be chosen.",
        "`UnderReplicatedPartitions` counts partitions with a copy that is behind. It is a good clue and a bad alarm, because each planned restart raises it.",
        "`PartitionCount` and `LeaderCount` should be nearly equal on all brokers. Here `k3` has fewer leaders. The usual reason is a restart, and then `kafka-leader-election.sh` repairs it in a second. So try that first. In my cluster it changed nothing: `k3` simply stands first in fewer lists of replicas. That needs a plan for moving partitions, or it can stay as it is.",
        "`RequestHandlerAvgIdlePercent` says how much of their time the working threads have nothing to do. In spite of its name, 1 means 100 percent. Above 0.3 is comfortable. Below 0.2 is a warning, and below 0.1 users feel it. Take its value `OneMinuteRate`.",
      ),
      note("In your cluster, each node is a broker and a controller. In a large cluster with separate controllers, ask the controllers for the numbers that begin with `kafka.controller`."),
      heading("Rates, and what they count"),
      text("Numbers such as `BytesInPerSec` come with several values. `OneMinuteRate` shows the present, `FifteenMinuteRate` is calmer, and `MeanRate` is the average since the start of the broker. After weeks, the last one hardly moves, so never set an alarm on it. `Count` only grows. A good monitoring system makes its own rates from it."),
      code("Broker 1 during a test with three copies and no reader, bytes per second", `
BytesInPerSec               649,432
BytesOutPerSec                    6
ReplicationBytesOutPerSec 1,299,217`),
      text("Two copies go to the other brokers, so twice the incoming bytes leave this broker. Kafka counts them apart from the bytes for readers. Many older texts say that `BytesOutPerSec` includes them. It does not."),
      text("You will not find a number for messages that go out. The broker sends whole batches and does not open them, so it does not know."),
      heading("Where does the time go?"),
      text("For each kind of request, the broker measures the time of each station. For writers, look at `request=Produce`."),
      code("Produce requests on broker 1, in milliseconds", `
                       half below   99 % below   longest
TotalTimeMs            1            12.4         205
RequestQueueTimeMs     0            0            4
LocalTimeMs            0            2            24
RemoteTimeMs           1            6            201
ThrottleTimeMs         0            0            0
ResponseQueueTimeMs    0            0            5
ResponseSendTimeMs     0            0            1`),
      text("The name with `99 % below` is the 99th percentile: of 100 requests, 99 were faster. The average alone hides the slow ones, so watch the average and one high percentile together."),
      text("Read the table from the top, then find the station that explains the total."),
      list(
        "A long queue: the working threads are busy. Compare with the idle number above.",
        "A long local time: the disk is slow, or the memory for reading is too small.",
        "A long remote time: the leader waits for the other copies. Look at the other brokers, not at this one.",
        "A throttle time: a quota is at work.",
      ),
      text("For `FetchConsumer`, a long remote time is normal. A reader without news waits up to half a second there, and that is how it should be."),
      text("The percentiles need a baseline. Write down what your cluster shows on a good day. An alarm on \"four times the usual\" is worth more than any number from a book."),
      heading("One broker or all of them?"),
      text("Suppose copies are behind, again and again. First ask: is there a pattern?"),
      code("Shortened answer of --describe --under-replicated-partitions", `
readings      Partition: 0   Leader: 1   Replicas: 1,2,3   Isr: 1,3
readings      Partition: 4   Leader: 3   Replicas: 3,2,1   Isr: 3,1
alarms        Partition: 1   Leader: 1   Replicas: 1,2,3   Isr: 1,3`),
      text("Broker 2 is missing in every line. So look at machine 2."),
      list(
        "The number is steady and equals the partitions of that broker: the machine is down.",
        "The number jumps up and down: the machine is slow. Suspect the disk first. Read `dmesg`, the health report of the disk (SMART), and the state of the battery on a disk controller. Then look for network errors, for another program that eats the CPU, and at last for a setting that differs from the other machines.",
      ),
      text("If there is no common broker, the whole cluster is short of something: CPU, network or disk. Compare the brokers. If two of them carry most of the bytes, move partitions. If all are equally busy, you need less load or more machines."),
      note("One slow disk can slow down everybody. Producers write to all brokers, and their memory fills up with records for the slow one. Then they also wait with the records for the healthy ones."),
      heading("Below Kafka"),
      list(
        "Free disk space, with an alarm early enough to act. A full disk stops the broker at once.",
        "`OpenFileDescriptorCount` against `MaxFileDescriptorCount` in `java.lang:type=OperatingSystem`.",
        "The pauses of the garbage collection, and swap: it should be zero.",
        "The network going out. With three copies and several groups, it can be many times the traffic coming in.",
        "The load average, divided by the number of CPUs. On Linux, it also counts threads that wait for the disk.",
      ),
      text("In the logs, keep an eye on `log-cleaner.log`. If the cleaning of compacted topics has stopped, no user notices anything, but the disks fill up week by week."),
    ],
    check: {
      question: "`RemoteTimeMs` of Produce requests on broker 1 rises from 2 to 80 milliseconds. All other stations stay the same. Where do you look first?",
      options: ["At the disk of broker 1", "At the quota of the producers", "At the brokers that hold the other copies", "At the number of network threads on broker 1"],
      answer: 2,
      why: "This time is spent waiting for followers. The leader itself has already done its work.",
    },
  },
  {
    slug: "client-metrics-and-lag",
    title: "Is the program keeping up?",
    summary: "Read the numbers of producers and consumers, judge lag by its direction, and test the whole way with a probe.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("The brokers are healthy, and still somebody calls: \"The bills are two hours late.\" The answer lies in the clients. They measure themselves, but you must know which numbers to trust."),
      heading("What a producer tells you"),
      text("Every Java client holds its numbers in memory. You can print them, or let your monitoring agent read them through JMX."),
      code("Print what you need", `
producer.metrics().forEach((name, metric) -> {
    if (name.group().equals("producer-metrics"))
        System.out.println(name.name() + " " + metric.metricValue());
});`),
      code("From my test with 20,000 records of 200 bytes and linger.ms=20", `
record-error-rate            0.0
record-retry-rate            0.0
request-latency-avg          4.4     ms
record-queue-time-avg       20.0     ms
batch-size-avg            6,017      bytes
records-per-request-avg     109.9
produce-throttle-time-avg    0.0     ms`),
      list(
        "`record-error-rate` must be zero. Anything else means that records were given up. Set an alarm.",
        "`request-latency-avg` is the time until the broker answers. Note the usual value, and set an alarm well above it. If it rises, look at the broker with the times of the last lesson.",
        "`record-retry-rate` may move a little during a restart of a broker. If it is never zero, something is wrong with the network or a broker.",
        "`record-queue-time-avg` is the time a record waits inside the producer. Here it is just the 20 milliseconds that I allowed with `linger.ms`. If it is much longer than your setting, the producer cannot get rid of its records.",
        "`produce-throttle-time-avg` above zero means that a quota slows you down. There is no error for this, so this number is the only sign.",
      ),
      text("The same numbers exist for each broker, in the group `producer-node-metrics`. If `request-latency-avg` is bad for one broker only, you have found the machine."),
      text("Give every program a `client.id` that a human understands, such as `billing-export`. It appears in the names of the numbers, in the logs of the broker and in quotas."),
      heading("What a consumer tells you"),
      list(
        "`records-consumed-rate` and `bytes-consumed-rate`: the work done. Do not set an alarm on a low value. At night, there may simply be nothing to read.",
        "`time-between-poll-avg`: the time from one `poll` to the next. If it comes near `max.poll.interval.ms`, the group will soon throw the member out.",
        "`poll-idle-ratio-avg`: the share of time spent waiting inside `poll`. Near 1, the consumer waits for records. Near 0, your own code is the slow part.",
        "`commit-latency-avg`: how long it takes to save a position.",
        "`assigned-partitions`: compare it between the members to see who carries too much.",
        "`rebalance-total`: how often the partitions were shared out again. In a quiet group, it stands still.",
        "`fetch-latency-avg`: hard to judge. On a quiet topic, the broker holds the answer back on purpose, up to half a second.",
      ),
      text("And then there is `records-lag-max`. It sounds like the number you want, but it has two holes. It shows only the worst of the partitions. And it comes from the consumer itself: a dead consumer reports nothing, and nothing looks like peace."),
      heading("Lag from outside"),
      text("So measure the lag from another process. It asks the brokers for two things: the end of each partition, and the position that the group has saved. The Admin client can do both."),
      text("But which lag is bad? For a topic with 100 records per hour, 5,000 is a disaster. For one with 100,000 per second, it is nothing. One limit for all groups cannot work."),
      text("Look at the direction instead. Take the lag several times, and ask three questions."),
      list(
        "Was the group level at any moment? Then it can keep up.",
        "Did its position move at all?",
        "Did the lag grow each time?",
      ),
      code("The rule in Java", `
record Look(long position, long end) { long lag() { return end - position; } }

static String verdict(List<Look> looks) {
    Look first = looks.getFirst(), last = looks.getLast();
    if (looks.stream().anyMatch(l -> l.lag() == 0)) return "ok";
    if (last.position() == first.position()) return "STANDS STILL";
    boolean grows = true;
    for (int i = 1; i < looks.size(); i++)
        grows &= looks.get(i).lag() > looks.get(i - 1).lag();
    return grows ? "FALLS BEHIND" : "ok";
}`),
      code("Collect one look at each partition of a group", `
var saved = admin.listConsumerGroupOffsets(group).partitionsToOffsetAndMetadata().get();
saved.values().removeIf(Objects::isNull);
var ends = admin.listOffsets(saved.keySet().stream()
    .collect(Collectors.toMap(p -> p, p -> OffsetSpec.latest()))).all().get();
saved.forEach((p, o) -> result.put(p, new Look(o.offset(), ends.get(p).offset())));`),
      text("I tried it with a topic under load and five looks, three seconds apart."),
      code("Three groups, partition 0", `
healthy group         lag 252, 1524, 774, 2282, 1217        ok
the same, stopped     lag 1127, 2249, 3639, 5467, 6308      STANDS STILL
group with a quota    lag 8478, 9276, 10706, 12523, 14696   FALLS BEHIND`),
      text("The healthy group was never at zero, and its lag went up and down. That is normal: positions are saved only every few seconds, so the end is always a little ahead. A fixed limit of 1,000 would have rung the bell three times for nothing."),
      text("For real use, look every minute over ten minutes or more. There are also ready-made open programs that judge groups in this way."),
      note("People understand time better than numbers of records. If the lag is 90,000 and the group works off 300 records per second more than arrive, it needs 300 seconds to be level again. Tell the caller \"five minutes\"."),
      heading("Lag that nobody sees"),
      list(
        "The group reads everything, but writes its results into a full database table and ignores the error. The lag is zero, and the bills are empty. So also count what comes out at the other end.",
        "The records are deleted by the retention before the group reads them. Then the lag even shrinks. Compare the lag with the age of the oldest record that you keep.",
        "With `read_committed`, an open transaction stops the reader, while the end of the partition runs on. The lag grows, although the program is healthy.",
      ),
      heading("The probe"),
      text("The best single test does what a user does. A small program writes a record with the present time every few seconds, reads it back, and measures the way."),
      list(
        "Use a topic of its own, with one partition led by each broker. Then you test every broker, not just one.",
        "Measure three things: could I write, could I read, and how long did both take?",
        "Run it where the users are, not on the broker. It then also notices a broken network or a certificate that has run out.",
        "Alarm if several probes in a row fail or are too slow. A single one may be bad luck.",
      ),
      heading("A promise you can measure"),
      text("\"Kafka must be fast\" cannot be checked. This can: \"99.9 percent of our probes in a week are written and read within 200 milliseconds.\" Such a target is called a service level objective, or SLO. The measured number behind it is the indicator, SLI. A contract with money behind it is an agreement, SLA."),
      text("Count good events and all events. Do not take the average of percentiles from several brokers, because such an average means nothing."),
      text("The target also gives you a calm alarm. Suppose 600,000 probes run in a week. Then 600 may be bad. If 6 fail in an hour, one percent of the budget is gone; at this speed, 100 hours are left. Look at it tomorrow. If 60 fail in an hour, the budget is empty in 10 hours. Now somebody must get up."),
      text("Promise only what you control. Whether the readings themselves are right is a matter for the team that sends them."),
    ],
    check: {
      question: "A consumer crashed at night. In the morning, the graph of its own `records-lag-max` shows no alarm. Why?",
      options: ["The lag was really zero all night", "The broker resets the lag when a member leaves", "The number comes from the consumer, and a dead one sends nothing", "The number is measured only for topics with one partition"],
      answer: 2,
      why: "That is why lag must be measured from outside. In addition, an alarm for missing numbers is useful.",
    },
  },
  {
    slug: "kafka-streams-first-topology",
    title: "Kafka Streams: from code to topology",
    summary: "Build a program that adds up numbers per street, read its plan, and find the tasks, stores and topics behind it.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("The electricity company wants to know, at any moment, how much power each street has used. A program at midnight could add it up. But then the answer is always from yesterday."),
      text("Stream processing means: calculate while the data arrives, without an end. An answer to a click needs milliseconds. A nightly job takes hours. Most business questions lie between the two: the result should be fresh, but nobody sits waiting for it. This is the place for Kafka Streams, a Java library that comes with Kafka. It needs no cluster of its own. Your program is an ordinary Java program."),
      heading("The project"),
      text("You need Java 17 or newer and Maven. In a new folder, create this `pom.xml`."),
      code("pom.xml", `
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>power</groupId>
  <artifactId>streets</artifactId>
  <version>1</version>
  <properties>
    <maven.compiler.release>17</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.apache.kafka</groupId>
      <artifactId>kafka-streams</artifactId>
      <version>4.4.0</version>
    </dependency>
    <dependency>
      <groupId>org.slf4j</groupId>
      <artifactId>slf4j-simple</artifactId>
      <version>1.7.36</version>
    </dependency>
  </dependencies>
</project>`),
      heading("The program"),
      text("Each meter sends its street and the energy since the last message, in watt-hours: the key is `meter-17`, the value is `elm-street 400`."),
      code("src/main/java/Totals.java", `
import java.util.*;
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.*;
import org.apache.kafka.streams.kstream.*;

public class Totals {
    static Topology topology() {
        var text = Serdes.String();
        var number = Serdes.Long();
        var builder = new StreamsBuilder();
        builder.stream("measured", Consumed.with(text, text))
            .filter((meter, value) -> value.matches("[a-z-]+ \\\\d+"))
            .map((meter, value) -> {
                String[] part = value.split(" ");
                return KeyValue.pair(part[0], Long.valueOf(part[1]));
            })
            .groupByKey(Grouped.with("by-street", text, number))
            .reduce(Long::sum, Materialized.as("wh-per-street"))
            .toStream()
            .mapValues(sum -> sum + " Wh")
            .to("street-totals", Produced.with(text, text));
        return builder.build();
    }

    public static void main(String[] args) {
        System.out.println(topology().describe());
        var settings = new Properties();
        settings.put("application.id", "street-totals-1");
        settings.put("bootstrap.servers", "localhost:29091,localhost:29092");
        settings.put("replication.factor", 3);
        settings.put("group.protocol", "streams");
        var app = new KafkaStreams(topology(), settings);
        Runtime.getRuntime().addShutdownHook(new Thread(app::close));
        app.start();
    }
}`),
      list(
        "A serde is a pair of serializer and deserializer. Wherever records are read or written, the library must know both types.",
        "`filter` lets only well-formed lines through. `map` makes the street the new key.",
        "`groupByKey` prepares the records by key, and `reduce` joins two numbers into one, again and again.",
        "`application.id` is the name of the program. It is the name of its group, the start of the names of its inner topics, and the name of its folder on the disk. It must be unique in the cluster.",
        "`group.protocol=streams` chooses the newer way in which the brokers share out the work. It is ready for production since version 4.2. The default is still `classic`.",
      ),
      code("Create the topics and start", `
k ./kafka-topics.sh $B --create --topic measured --partitions 6
k ./kafka-topics.sh $B --create --topic street-totals --partitions 6
mvn -q compile exec:java -Dexec.mainClass=Totals`),
      code("In a second terminal: send values, then watch the result", `
printf 'meter-17:elm-street 400\\nmeter-18:elm-street 250\\nmeter-31:lake-road 90
meter-17:broken\\nmeter-17:elm-street 350\\n' | \\
k ./kafka-console-producer.sh $B --topic measured \\
  --reader-property parse.key=true --reader-property key.separator=:
k ./kafka-console-consumer.sh $B --topic street-totals --from-beginning \\
  --formatter-property print.key=true`),
      text("The helpers `k` and `$B` are from the first lesson; set them in the second terminal too. After up to half a minute, this appears."),
      code("Result", `
lake-road   90 Wh
elm-street  1000 Wh`),
      heading("Why so late, and why only 1000?"),
      text("Three values came for Elm Street, but one result came out. The program keeps results in a cache in memory first. They go on when the program commits, every 30 seconds by default, or when the cache is full. So a busy key does not produce a new record for every small change."),
      text("I set `statestore.cache.max.bytes` to 0 and sent 100 and 50 more. Now every step came out at once."),
      code("Without the cache", `
elm-street  1050 Wh
elm-street  1150 Wh`),
      text("Two things are worth a look. The sum went on from 1000, although the program had been restarted. And the 50 was counted before the 100, although I sent it second. The two meters are in different partitions, and between partitions there is no order."),
      text("With `processing.guarantee=exactly_once_v2`, the program writes in transactions, and each record counts exactly once. Then it commits every 100 milliseconds by default. Older names of this setting, `exactly_once` and `exactly_once_beta`, are gone."),
      heading("The plan behind the code"),
      text("The program first prints its topology. That is the plan: a graph of steps, called processors. Here it is without the counter numbers."),
      code("Shortened output", `
Sub-topology: 0
  Source (topics: [measured]) --> FILTER --> MAP --> by-street-repartition-filter
  Sink: by-street-repartition-sink (topic: by-street-repartition)
Sub-topology: 1
  Source: by-street-repartition-source (topics: [by-street-repartition])
  --> REDUCE (stores: [wh-per-street]) --> TOSTREAM --> MAPVALUES
  Sink (topic: street-totals)`),
      text("Why two parts? The meters of one street are spread over all partitions of `measured`. To add them up, one place must see all of them. So the program writes the records into a topic of its own, with the street as the key. The second part reads this topic. This detour is called repartitioning."),
      text("The library noticed by itself that you changed the key. If you only change the value, use `mapValues` instead of `map`: then the key is surely the same, and the detour is not needed. Each detour writes all data once more through the network and onto the disks."),
      text("Both parts together are independent. If the second is slow, the first goes on, and the records wait in the topic between them."),
      code("Topics that the program created", `
street-totals-1-by-street-repartition
street-totals-1-wh-per-street-changelog`),
      heading("Tasks"),
      text("The work is cut into tasks. In each part there are as many tasks as its input has partitions: here 6 for the first and 6 for the second. A task has a name such as `1_4`: part 1, partition 4. It is the smallest unit that can move."),
      text("Threads carry the tasks. With `num.stream.threads=3`, one program uses three threads. If you start the same program on a second machine, the two share the twelve tasks between them. More than twelve threads in total are useless, because there is no thirteenth task. So the number of partitions decides how far the program can grow."),
      heading("Where the sum lives"),
      text("Each task keeps its sums in a store on the local disk, built with the embedded database RocksDB. Reading from it takes no trip through the network. The folder is `state.dir`, by default a folder below `/tmp`. On a server, choose a better place, because `/tmp` may be emptied."),
      text("Every change of the store also goes to the changelog topic. If the disk is lost, another program reads this topic from the start and has the sums again. The topic is compacted, so only the newest value of each key must stay."),
      note("Never keep a sum in an ordinary `HashMap` of your program. It works until the first restart, and then the numbers are wrong without any error."),
      heading("Answers over several parts"),
      text("\"Which five streets use the most?\" No single task can answer, because each sees only some of the streets. Work in two steps: first the sum per street, in many tasks. Then send only these sums to a topic with one partition, and let one task pick the best five. The second stream is tiny in comparison, so one task is enough."),
    ],
    check: {
      question: "Your topology has two parts. The input topic has 8 partitions, and the repartition topic also has 8. You run 5 programs with 4 threads each. How many threads have nothing to do?",
      options: ["None, since threads share one task", "12, because only 8 tasks exist", "4, because there are 16 tasks for 20 threads", "5, one for each program"],
      answer: 2,
      why: "Each part has 8 tasks. A task is never carried by two threads, so 4 of the 20 threads stay idle.",
    },
  },
  {
    slug: "time-windows-and-state",
    title: "Time, windows and late records",
    summary: "Choose the right time for each record, add up per hour, handle late values, and send one final result only.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A sum since the beginning of time interests nobody after a week. \"Per hour\" is what people want. But which hour does a value belong to if the meter had no signal and sent it 40 minutes later?"),
      heading("Which time does a record have?"),
      text("Every record in Kafka carries a timestamp. Normally the producer sets it when it creates the record. With the topic setting `message.timestamp.type=LogAppendTime`, the broker replaces it with the time of arrival."),
      text("What you usually want is event time: the moment when the value was measured. If the meter writes this moment into its message, tell the program to use it. A timestamp extractor does this. Here the values look like `400 2026-12-01T08:07:00Z`."),
      code("Take the time from the message", `
class MeterTime implements TimestampExtractor {
    public long extract(ConsumerRecord<Object, Object> record, long partitionTime) {
        String time = record.value().toString().split(" ")[1];
        return Instant.parse(time).toEpochMilli();
    }
}

builder.stream("in", Consumed.with(text, text)
    .withTimestampExtractor(new MeterTime()))`),
      text("The time at which your program sees the record, processing time, is the worst choice. If the program was off for two hours and then catches up, all old values would fall into one single hour."),
      text("Results get a time as well. If one record becomes one record, the time stays the same. A sum carries the latest time of the values in it. The same holds for a join of two streams, which the next lesson shows. If a stream meets a table, the time of the record from the stream counts."),
      heading("Hours"),
      code("The sum per meter and hour, with ten minutes for latecomers", `
builder.stream("readings", Consumed.with(text, number))
    .groupByKey()
    .windowedBy(TimeWindows.ofSizeAndGrace(
        Duration.ofHours(1), Duration.ofMinutes(10)))
    .reduce(Double::sum, Materialized.as("kwh-per-hour"))`),
      text("A window is a piece of time with its own result. The key of the result is no longer just the meter. It is the meter together with the start of the window."),
      text("The grace period says how long a window still takes late values. I sent seven records into this program, in this order. The test tool for it comes in the last lesson."),
      code("Record, and what came out", `
meter-1  08:10  1.0   ->  08:00 = 1.0
meter-1  08:50  2.0   ->  08:00 = 3.0
meter-1  09:05  0.5   ->  09:00 = 0.5
meter-1  08:55  4.0   ->  08:00 = 7.0     late, but accepted
meter-1  09:12  0.5   ->  09:00 = 1.0
meter-1  08:59  8.0   ->  nothing         too late, dropped
meter-2  10:20  1.0   ->  10:00 = 1.0`),
      text("The value of 08:55 arrived after the one of 09:05, and still it landed in the right hour. The result for 08:00 was simply sent again with a better number. So whoever reads the results must be ready for corrections. A database that overwrites the old row is fine. An e-mail cannot be corrected."),
      text("The value of 08:59 was lost. There was no error, only a metric: `dropped-records-total` went up to 1. Watch it."),
      heading("The clock that runs on records"),
      text("How did the program know that 08:59 was too late? It did not look at the clock on the wall. It keeps stream time: the highest timestamp that it has seen so far. At 09:12, the window that ended at 09:00 plus ten minutes of grace was over."),
      text("This has three effects."),
      list(
        "You can calculate last month again today, and the windows work just as they did then.",
        "If no records come, time stands still.",
        "One meter with a wrong clock that says \"tomorrow\" pushes the time forward. Then all correct values are too late. So check timestamps in the extractor, before they do harm. If the time makes no sense, return `partitionTime`, the highest time seen in this partition.",
      ),
      text("Each task has its own stream time, because it sees only its own partitions."),
      heading("One final result instead of many"),
      text("For a bill or an e-mail, you want one number, and only when the window is closed."),
      code("Hold back until the window is closed", `
    .suppress(Suppressed.untilWindowCloses(
        Suppressed.BufferConfig.unbounded()))`),
      code("The same seven records", `
09:12 arrives  ->  08:00 = 7.0
10:20 arrives  ->  09:00 = 1.0`),
      text("Look at the last line. The hour from 9 to 10 belongs to `meter-1`, but its result came out only when a record of `meter-2` moved the time forward. And the result for 10:00 is still held back. In a test with a few records, people often think that the program is broken. It only waits for the next record."),
      text("`unbounded` means that the waiting results may use all memory. With millions of keys, set a limit such as `BufferConfig.maxBytes(50_000_000).shutDownWhenFull()`, and give the program enough memory for it."),
      heading("Four kinds of windows"),
      list(
        "Tumbling: 8 to 9, 9 to 10. No overlap, so each value counts once.",
        "Hopping: 15 minutes long, a new one every 5 minutes. `TimeWindows.ofSizeWithNoGrace(Duration.ofMinutes(15)).advanceBy(Duration.ofMinutes(5))`. Each value counts in three windows, so three results are kept and written.",
        "Sliding: \"all values within 15 minutes of each other\". `SlidingWindows` makes a window only where the content changes. It suits questions such as \"three failures within 15 minutes, no matter when\".",
        "Session: values belong together until there is a pause. With a pause of 5 minutes, clicks at 8:00, 8:03, 8:20 and 8:22 give two sessions. When a session grows, the old result is deleted with an empty value, and a new one follows. Readers must understand that.",
      ),
      text("Why not always choose short steps? Long windows are calm, but they notice a change late. Short steps notice it early, but they cost more storage and more records."),
      text("Windows start at round times, counted from 1970 in world time, UTC, and not at the start of your program. For hours, this is what you expect. For days, it hurts: a window of one day runs from 1:00 to 1:00 in Berlin in winter, and from 2:00 to 2:00 in summer. For bills per local day, put the local date into the key and add up by key."),
      text("Old examples use `TimeWindows.of(...)`. It is gone, because its hidden grace of 24 hours surprised people. The present names make you say it."),
      heading("More than a sum"),
      text("`reduce` joins two values of the same type. For an average, you need a sum and a count, so the state has another form. This is a job for `aggregate`."),
      code("Count, sum and highest value together", `
record Stats(long count, long sum, long max) {
    Stats add(long wh) {
        return new Stats(count + 1, sum + wh, Math.max(max, wh));
    }
    double average() { return (double) sum / count; }
}

    .aggregate(() -> new Stats(0, 0, 0),
        (meter, wh, stats) -> stats.add(wh),
        Materialized.with(text, STATS_SERDE))`),
      text("The first function makes the empty start. The second takes the old state and the new value, and returns the new state. Never store the average itself: from an average alone, you cannot calculate the next one."),
      text("The state is written to disk and to Kafka, so your class needs a serde. A few lines are enough."),
      code("A simple serde, which writes for example 2;600;400", `
static final Serde<Stats> STATS_SERDE = Serdes.serdeFrom(
    (topic, s) -> s == null ? null
        : (s.count() + ";" + s.sum() + ";" + s.max()).getBytes(),
    (topic, bytes) -> {
        if (bytes == null) return null;
        String[] p = new String(bytes).split(";");
        return new Stats(Long.parseLong(p[0]), Long.parseLong(p[1]),
            Long.parseLong(p[2]));
    });`),
      text("In real programs, use JSON, Avro or Protobuf. Then you can add a field later without breaking the old state."),
    ],
    check: {
      question: "Hourly windows with ten minutes of grace and `suppress`. At night, the last record arrives at 23:58. Nothing comes until 06:00. When does the result for 23:00 come out?",
      options: ["At 00:00, when the window ends", "At 00:10, when the grace period is over", "At about 06:00, with the next record of that task", "Never, because the program forgets it"],
      answer: 2,
      why: "Stream time moves only with records. If you need the result on time, send a small record regularly into every partition.",
    },
  },
  {
    slug: "joining-streams-and-tables",
    title: "Joining streams and tables",
    summary: "Bring two topics together: look up a customer, find visits after an outage, and avoid the join that silently loses records.",
    level: "advanced",
    minutes: 11,
    body: [
      text("An alarm says \"meter-17, no power\". The person on the phone needs a name and an address. The alarm is in one topic, and the customer is in another. Bringing the two together is called a join."),
      heading("Do not ask the database for each record"),
      text("The first idea is to ask the customer database for every alarm. This works for ten alarms per hour. But one question takes several milliseconds. A stream with thousands of records per second gets slow, and the database gets a load for which it was not built. If the database is down, the stream stands still."),
      text("The better way is to bring the table to the program. The database sends its changes into a topic, as in the lesson on change data capture. The program keeps its own copy in a local store. It asks this copy, and that takes no trip through the network."),
      heading("A stream meets a table"),
      code("Give each alarm a name", `
KTable<String, String> customers =
    builder.table("customers", Consumed.with(text, text));

builder.stream("alarms", Consumed.with(text, text))
    .leftJoin(customers, (alarm, name) ->
        alarm + " / " + (name == null ? "unknown" : name))
    .to("named-alarms", Produced.with(text, text));`),
      text("A `KStream` is a series of events, and each one counts. A `KTable` shows only the newest value of each key. Both topics have the meter as their key here."),
      code("What I sent, and what came out", `
alarm     no power       ->  no power / unknown
customer  Ada            ->  nothing
alarm     power back     ->  power back / Ada
customer  (empty value)  ->  nothing
alarm     no power       ->  no power / unknown`),
      list(
        "Only the stream causes results. A change in the table causes none. The first alarm is not repaired when the customer arrives later.",
        "An empty value deletes the row in the table.",
        "`leftJoin` keeps alarms without a customer. `join` would drop them without a word. If you use `join`, count what is missing.",
      ),
      text("At the first start, the table should be filled before the alarms are read. The library helps: if records of both topics are waiting, it takes the one with the older timestamp first. If one side is empty, it does not wait long. Raise `max.task.idle.ms` if it should."),
      heading("The price at that time"),
      text("Tariffs change at noon. A value from 11:55 arrives late, at 12:03. A normal table knows only the newest price, so the join is wrong. A versioned store keeps older values for a while, together with their times."),
      code("Remember a week of old prices", `
KTable<String, String> tariffs = builder.table("tariffs",
    Consumed.with(text, text),
    Materialized.<String, String>as(Stores.persistentVersionedKeyValueStore(
            "tariffs-by-time", Duration.ofDays(7)))
        .withKeySerde(text).withValueSerde(text));`),
      code("Price 0.30 from 06:00, price 0.40 from 12:00", `
normal store      value of 11:55 at 0.40     wrong
versioned store   value of 11:55 at 0.30     right`),
      heading("The trap: different numbers of partitions"),
      text("Such a join happens inside one task. Task 4 gets partition 4 of the stream and partition 4 of the table. So a key must be in the same partition on both sides. This needs three things: the same key, the same number of partitions, and the same way of choosing the partition."),
      text("I broke the rule on purpose: 6 partitions for the stream, 3 for the table. Both topics held the same 30 meters."),
      code("Result", `
group.protocol=streams   stops:  Following topics do not have the same number
                                 of partitions: [{six=6, three=3}]
group.protocol=classic   runs without an error, 13 of 30 records joined`),
      text("With the classic protocol, which is still the default, 17 records were lost and the state was `RUNNING`. The lag was zero. No normal alarm would have told you. So compare the numbers yourself before the start, with the Admin client or a test."),
      text("Also be careful if one side is written by a program in another language. Many of those choose the partition with another formula. Then the counts agree, and the keys still do not meet."),
      text("If the topics do not match, send one side through `.repartition(Repartitioned.numberOfPartitions(6))`, or create the topic again."),
      heading("Small tables everywhere"),
      text("With a `GlobalKTable`, each program holds the whole table, not only its own partitions. Then the numbers of partitions do not matter. You may also look up by any part of the record, not only by its key."),
      code("Look up a price by a word in the value", `
GlobalKTable<String, String> tariffs =
    builder.globalTable("tariffs", Consumed.with(text, text));

readings.join(tariffs,
    (meter, value) -> value.split(" ")[1],
    (value, price) -> value + " at " + price)`),
      code("Result for the value \"400 night\"", `
400 night at 0.20`),
      text("This is right for some thousand tariffs. It is wrong for ten million customers, because each program must store and load all of them. And such a table does not wait for the right time: it always answers with its newest state."),
      heading("A table meets a table"),
      text("Two tables can be joined as well. The result is a table again, and it changes when either side changes. No time window is involved."),
      text("The keys may even differ. Here one table says which customer owns a meter, and the other holds the names of the customers."),
      code("Join by a value instead of the key", `
meters.join(customers, customer -> customer,
    (customer, name) -> name + " (" + customer + ")",
    Materialized.with(text, text))`),
      code("Two meters belong to c-5", `
name of c-5 is Ada             meter-17 = Ada (c-5)        meter-18 = Ada (c-5)
name changes to Ada Berg       meter-17 = Ada Berg (c-5)   meter-18 = Ada Berg (c-5)
meter-17 now belongs to c-6    meter-17 is deleted, since c-6 has no name yet`),
      text("One change of a name causes one result for each meter. Behind this stand three inner stores and two inner topics, so do not use it carelessly for very busy tables."),
      heading("A stream meets a stream"),
      text("After a power cut, an electrician should come within two hours. Outages are in one topic, visits in the other, and the street is the key of both. Which outages stayed without a visit?"),
      text("Both sides never end, so you must say how far apart two events may be."),
      code("Outages with the visits in the two hours after them", `
outages.leftJoin(visits,
    (outage, visit) -> outage + " -> " + (visit == null ? "NOBODY CAME" : visit),
    JoinWindows.ofTimeDifferenceAndGrace(Duration.ofHours(2), Duration.ofMinutes(5))
        .before(Duration.ZERO),
    StreamJoined.with(text, text, text))`),
      text("Without `before(Duration.ZERO)`, the window would also reach two hours back. Then a visit before the outage would count as help."),
      code("What came out, and when", `
08:00  street-1 dark       ->  nothing
08:10  street-2 dark       ->  nothing
09:30  Kim at street-1     ->  dark 8:00 -> Kim 9:30
12:00  Lee at street-2     ->  dark 8:10 -> NOBODY CAME`),
      text("The complaint about Street 2 came only at 12:00, not at 10:15. Again, time moves only with records. \"Nobody came\" is certain only when the window and its grace period are over. Old versions reported it at once, and corrected it later."),
      text("If two visits follow one outage, there are two results. A join of streams returns every pair."),
      text("Both sides must be stored for the length of the window. Two hours of outages are nothing. Two hours of all clicks of a large shop are a full disk."),
      heading("Which join for which question?"),
      list(
        "\"What is known about this thing now?\" A stream with a table.",
        "\"What is the present state of two things together?\" A table with a table.",
        "\"Did B happen soon after A?\" A stream with a stream.",
        "\"Small list of codes, needed by all\": a global table.",
      ),
    ],
    check: {
      question: "A join of alarms and customers runs without errors, and the lag is zero. But many alarms have no name, although the customers exist. What do you check first?",
      options: ["Whether the cache is too small", "Whether both topics have the same number of partitions and are filled in the same way", "Whether the grace period is long enough", "Whether the program has enough threads"],
      answer: 1,
      why: "A join of a stream and a table looks only into the partition with the same number. The cache and the threads only change the speed.",
    },
  },
  {
    slug: "testing-and-running-streams",
    title: "Testing and running a Streams program",
    summary: "Test the plan without a broker, decide what a broken record may do, survive a crash, and bring out a new version.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The program from the lesson about topologies works on your desk. Before it may run at night, alone, a few questions must be answered."),
      heading("A test in a third of a second"),
      text("The class `TopologyTestDriver` runs a topology without brokers. You push records in, and results fall out at once. Add this to the `pom.xml` from before."),
      code("Below the other dependencies, and after the end of the list", `
    <dependency>
      <groupId>org.apache.kafka</groupId>
      <artifactId>kafka-streams-test-utils</artifactId>
      <version>4.4.0</version>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>5.13.4</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build><plugins><plugin>
    <artifactId>maven-surefire-plugin</artifactId>
    <version>3.5.4</version>
  </plugin></plugins></build>`),
      code("src/test/java/TotalsTest.java, start it with: mvn test", `
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
import org.apache.kafka.common.serialization.*;
import org.apache.kafka.streams.*;
import org.junit.jupiter.api.Test;

class TotalsTest {
    @Test
    void addsUpPerStreetAndSkipsBrokenLines() {
        var settings = new Properties();
        settings.put("application.id", "test");
        settings.put("bootstrap.servers", "nowhere:1");
        try (var driver = new TopologyTestDriver(Totals.topology(), settings)) {
            var in = driver.createInputTopic("measured",
                new StringSerializer(), new StringSerializer());
            var out = driver.createOutputTopic("street-totals",
                new StringDeserializer(), new StringDeserializer());
            in.pipeInput("meter-17", "elm-street 400");
            in.pipeInput("meter-18", "elm-street 250");
            in.pipeInput("meter-17", "broken");
            assertEquals(List.of(
                KeyValue.pair("elm-street", "400 Wh"),
                KeyValue.pair("elm-street", "650 Wh")), out.readKeyValuesToList());
            assertEquals(650L, driver.getKeyValueStore("wh-per-street").get("elm-street"));
        }
    }
}`),
      text("That is why `topology()` is a method of its own: the test and the real program use the same plan. For windows, give `pipeInput` a third value, an `Instant`. So you can move through a whole day in one test."),
      text("The driver has limits. There is one partition only, no cache, no crash and no network. The trap with 6 and 3 partitions stays invisible. So also run a few tests against a real broker in a container."),
      heading("One broken record"),
      text("Imagine a value that your code cannot handle. By default, the thread stops, and the client goes into the state `ERROR`. In my test, the process was still alive, but it did nothing any more. A check that asks only \"is the process running?\" stays green."),
      text("There are two decisions to make."),
      text("First: may one record stop everything? For money, yes. For a sensor, perhaps not. Then log the record, put it aside and go on."),
      code("Put broken records into a topic of their own", `
settings.put("processing.exception.handler",
    LogAndContinueProcessingExceptionHandler.class);
settings.put("errors.dead.letter.queue.topic.name", "readings-dead");`),
      code("What stood in readings-dead, shortened", `
key    meter-2       value  abc
__streams.errors.exception   java.lang.NumberFormatException
__streams.errors.message     For input string: "abc"
__streams.errors.topic       lines2
__streams.errors.partition   0
__streams.errors.offset      1`),
      text("My input topic for this test was `lines2`. Create the topic for broken records yourself, and count its records in your monitoring. For records that cannot even be deserialized, there is a setting of the same kind, `deserialization.exception.handler`."),
      text("Second: what happens after an unexpected error?"),
      code("Choose the reaction, before start()", `
app.setUncaughtExceptionHandler(error ->
    StreamThreadExceptionResponse.REPLACE_THREAD);`),
      text("`REPLACE_THREAD` starts a new thread. That is right for a short network problem. With a broken record it is an endless loop: the new thread reads the same record and dies again. `SHUTDOWN_CLIENT` is the default. `SHUTDOWN_APPLICATION` stops all instances together. After an `ERROR`, end the process, so that your platform starts it again and somebody notices."),
      heading("One of two instances dies"),
      text("An instance is one running copy of the program. I ran two and ended one of them. How long did its partitions stand still?"),
      code("Until the other instance had all tasks", `
normal close(), protocol classic              48 seconds
close with LEAVE_GROUP, protocol classic       3 seconds
normal close(), protocol streams               1 second
kill -9, protocol streams                     about 45 seconds`),
      text("In the classic protocol, a member does not say goodbye when it closes. This is meant for restarts: the program returns within 45 seconds, finds its store on the disk, and nothing moves. If you really take a machine away, say so."),
      code("Leave for good", `
app.close(CloseOptions.groupMembershipOperation(
    CloseOptions.GroupMembershipOperation.LEAVE_GROUP));`),
      text("When a task moves, the new place needs its store. Without a copy, it reads the whole changelog topic first. With millions of keys, this takes minutes, and in this time the partition gives no results. A standby replica is a second copy of the store on another instance, which is always kept up to date."),
      code("One standby copy", `
classic:  settings.put("num.standby.replicas", 1);
streams:  k ./kafka-configs.sh $B --alter --entity-type groups \\
            --entity-name street-totals-1 --add-config streams.num.standby.replicas=1`),
      text("With the new protocol, the brokers share out the tasks, so the number is stored there. `kafka-streams-groups.sh --describe --members` shows who carries what."),
      heading("Did it count correctly?"),
      text("After `kill -9`, I looked up the sum of one meter. The right answer was 30."),
      code("The same crash, two settings", `
at_least_once (default)    39.0
exactly_once_v2            30.0`),
      text("With the default, the crash came before the positions were saved. The other instance read some values again and added them again. For a sum, this is simply wrong. So choose `exactly_once_v2` for everything that counts. A plain conversion can live with a duplicate."),
      heading("Ask the program for a value"),
      text("The sums already lie in the stores. A web page can ask for them directly, without a second database. This is called an interactive query."),
      code("Find the instance, then the value", `
settings.put("application.server", "10.0.0.5:7001");   // address of this instance

var where = app.queryMetadataForKey("wh-per-street", "elm-street", new StringSerializer());
ReadOnlyKeyValueStore<String, Long> store = app.store(StoreQueryParameters
    .fromNameAndType("wh-per-street", QueryableStoreTypes.keyValueStore()));
Long sum = store.get("elm-street");`),
      text("Each instance knows only its own keys. `where.activeHost()` names the right one, and you must send the question there yourself, for example by HTTP. The library does not do it for you."),
      heading("A new version of the program"),
      text("Inner stores and topics get their names from a counter, if you do not name them. In a test, I put one harmless filter before a count."),
      code("Name of the store, before and after", `
KSTREAM-AGGREGATE-STATE-STORE-0000000001
KSTREAM-AGGREGATE-STATE-STORE-0000000002`),
      text("A new name means a new, empty store. All counts begin at zero, and there is no error. So give every store and every grouping a name, as in `Materialized.as(\"wh-per-street\")`. With `ensure.explicit.internal.resource.naming=true`, the program refuses to start if you forgot one."),
      text("If the calculation itself changes, the old results are wrong as well. There are two ways."),
      list(
        "Side by side, the safe way. Start the new version with a new `application.id` and a new output topic, reading from the beginning. Compare the results, then move the readers over. If something is wrong, move them back.",
        "Reset. Stop all instances, set the positions back to the start, and delete the inner topics and the local folders. The old results are gone at once.",
      ),
      code("Reset with the streams protocol: first a look, then for real", `
k ./kafka-streams-groups.sh $B --reset-offsets --group street-totals-1 \\
  --all-input-topics --to-earliest --dry-run
k ./kafka-streams-groups.sh $B --reset-offsets --group street-totals-1 \\
  --all-input-topics --to-earliest --execute --delete-all-internal-topics`),
      text("In my test, the inner topics stayed if I left the last option out. For the classic protocol, use `kafka-streams-application-reset.sh`. In both cases, delete the folder under `state.dir` too, or call `app.cleanUp()` before `start()`. Otherwise old sums are mixed with new ones."),
      text("Both ways need the old input. If `measured` keeps its records for seven days, you can calculate again for seven days, no longer."),
      heading("What to watch"),
      list(
        "`client-state` must be `RUNNING`, and `failed-stream-threads` must be 0.",
        "The lag of the group, for the input topics and for the repartition topics.",
        "`dropped-records-total`: too late, or without a usable key or time.",
        "The free space on the disk below `state.dir`.",
      ),
      heading("When not to use it"),
      text("To copy data between systems, take Kafka Connect. For an answer in a few milliseconds, take an ordinary request to a service. For large analyses with many sources and long history, look at a system with its own cluster, such as Flink. Kafka Streams fits when the data is in Kafka and your team can run Java programs."),
    ],
    check: {
      question: "A new version of a program has one more filter before a count without a name. After the start, all counts begin at zero. Why?",
      options: ["The filter removed the old records", "The store has a new name, so the program starts with an empty one", "The new version has no permission to read the changelog", "Counts always begin at zero after a restart"],
      answer: 1,
      why: "Names from a counter move with every new step. With a fixed name, the new version finds the old store.",
    },
  },
];
