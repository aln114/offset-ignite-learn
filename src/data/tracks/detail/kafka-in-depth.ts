import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const kafkaInDepthLessons: Lesson[] = [
  {
    slug: "events-and-event-driven-design",
    title: "Events: letting programs react instead of ask",
    summary: "See why programs that announce facts are easier to change than programs that call each other, and what it costs.",
    level: "beginner",
    minutes: 10,
    body: [
      text("This course builds everything on one small story: a city rents out bikes. People unlock a bike, ride, and lock it at another station. You need no Kafka knowledge to start."),
      heading("Four ways to connect programs"),
      text("When a ride ends, several programs care. Billing wants to charge the rider. The map wants to show a free bike. The workshop wants to know that bike 7 has done 400 kilometres. How do they find out?"),
      list(
        "One big program does all of it. That is simple at first. But every team changes the same code, and one bad fault stops everything.",
        "The ride program calls the others, one after the other. Now it must know them all. A new report means a change in the ride program.",
        "The others read the tables of the ride program. Now nobody can change a column without asking everybody.",
        "The ride program announces \"ride 881 has finished\". Whoever is interested listens.",
      ),
      text("The last way is called event-driven design. An event is a fact that has happened, written down with its time and its details. Because it lies in the past, nobody can change it. You can only write down a new event later, such as \"ride 881 was corrected\"."),
      heading("Who knows whom"),
      text("The important difference is the direction of knowledge. With calls, the ride program knows its readers. With events, the readers know the ride program, but it does not know them."),
      code("The same need, two directions", `
calls     rides -> billing.charge(ride)
          rides -> map.show(bike)
          rides -> workshop.add(km)

events    rides -> "ride finished"
                      ^ billing reads
                      ^ map reads
                      ^ workshop reads`),
      text("Next month somebody wants a carbon dioxide report. With calls, the ride team must change and release its program. With events, the report team starts one more reader, and the ride team may not even notice."),
      text("This is called loose coupling. Coupling means how much one part must know about another part."),
      heading("When a part fails"),
      text("Imagine that billing is down for ten minutes. With direct calls, the ride program waits, times out and perhaps fails too. Riders cannot lock their bikes because of a fault in billing."),
      text("With events that are stored safely, the ride program goes on writing. Billing starts again later and reads what it missed. The fault stays where it began."),
      text("There is a second, slower kind of failure. A program is not dead, only overloaded. Callers get no answer in time, so they ask again. The repeated questions make the overload worse, and the answers become even rarer. This is called congestive collapse. A stored stream of events avoids it, because the slow reader takes the next event only when it is ready."),
      note("Events move the waiting out of the caller. The work still has to be done, and the reader may be behind. \"Later\" must be acceptable."),
      heading("Event or command"),
      text("Two messages look alike and are not."),
      list(
        "\"Ride finished\" is an event. It tells what happened. The sender does not expect anything.",
        "\"Charge this rider\" is a command. It asks one receiver to act, and the receiver may refuse.",
      ),
      text("The difference decides who owns the message. The format of an event belongs to the sender, because only the sender knows what happened. The format of a command belongs to the receiver, because only the receiver knows what it can do."),
      text("A common mistake is a command that is dressed as an event, such as \"rider must be charged\". It names the reader again, and the loose coupling is gone."),
      heading("One owner for each fact"),
      text("In a system with events, several programs hold copies of the same data. The map keeps its own list of free bikes. Which list is right?"),
      text("The usual rule is: every piece of data has exactly one owner, and only the owner may change it. The rides program owns rides. All others keep their own view, built from events, and never write back into the original."),
      text("If the map needs a change, it sends a command to the owner. The owner decides, changes its data and announces a new event. This way there is one place where the rules are checked."),
      text("The views are a little late. A rider may lock a bike, and the map shows it free 200 milliseconds later. This is called eventual consistency: if no new events come, all views reach the same state in the end."),
      heading("What a stream of events needs"),
      text("A queue in memory is not enough for this. The channel that carries events should have these properties."),
      list(
        "Durable: what was accepted survives a restart.",
        "Ordered: \"locked\" must not overtake \"unlocked\" for the same bike.",
        "Unbounded: there is no last event. Readers must work with a list that never ends.",
        "Unchangeable: written events are not edited.",
        "Delivered at least once: after a fault, a reader may see an event twice, but it does not miss one.",
      ),
      text("Apache Kafka is a program that offers such streams. It is a server, or better a group of servers, that keeps events in files and lets many readers go through them, each at its own speed. The rest of the course is about how it does this and where the traps are."),
      heading("When events are the wrong tool"),
      list(
        "The user waits for an answer: \"Is this card valid?\" is a question. Ask it with a direct call.",
        "One small program with one team: the extra server costs more than it gives.",
        "A change must be visible everywhere at the same moment: events are always a bit late.",
      ),
      text("Most real systems mix both. The rider's app calls the ride program and gets an answer. The ride program then announces the event for everybody else."),
    ],
    check: {
      question: "The ride team renames its message from \"ride finished\" to \"send invoice\". The content stays the same. What gets worse?",
      options: ["Nothing, because a name has no meaning for a program", "The messages can no longer be stored safely", "The sender now names one reader's task, so other uses no longer fit and the coupling is back", "Readers can no longer read it twice"],
      answer: 2,
      why: "An event states a fact and leaves the reaction to the readers. A command points at one receiver. With the new name, the workshop and the map would read an order that is not meant for them.",
    },
  },
  {
    slug: "order-and-the-parts-of-a-record",
    title: "Order, and the parts of a record",
    summary: "Understand which events have an order at all, and how topic, partition, key and offset express it.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Kafka's design follows from one question: which events really need an order? If you understand the answer, most of the later settings explain themselves."),
      heading("Order is not always there"),
      text("Take these events from two bikes."),
      code("What happened", `
A  bike 7 unlocked
B  bike 7 locked
C  bike 9 unlocked
D  bike 9 locked`),
      text("A must come before B, and C before D. But does A come before C? Nobody cares. The two bikes have nothing to do with each other."),
      list(
        "Total order: each event has a fixed place compared with every other one. A, B, C, D stand in one line.",
        "Partial order: only some pairs have an order. A before B, C before D, and no statement about the rest.",
      ),
      text("A partial order allows several correct lines: A B C D, or C A D B, or A C B D. All keep both rules. What it buys is freedom: two workers can handle the bikes at the same time."),
      text("A total order over everything forces one line, and one line means one worker. That is why Kafka does not promise a total order for a whole stream."),
      heading("Cause and effect"),
      text("How do you know which pairs need an order? Ask whether one event could have caused the other. A bike can only be locked because it was unlocked before. This is called causal order."),
      text("Events without such a relation are concurrent. That does not mean \"at the same moment\". It means that neither could have influenced the other."),
      note("Be careful with clocks. Two servers can differ by some milliseconds, so the later time stamp is not proof of the later event."),
      heading("Topics and partitions"),
      text("Kafka calls a stream a topic, for example `rides`. A topic is divided into partitions. A partition is a list on disk to which Kafka only appends at the end."),
      text("Inside one partition there is a total order. Between partitions there is none. So a topic with six partitions is exactly the partial order from above: six lines that are independent of each other."),
      text("The task of the designer is now clear: events that need an order must land in the same partition. Kafka does this through the key."),
      heading("What a record contains"),
      text("An entry in a partition is called a record. It has these parts."),
      list(
        "Key: decides the partition. For rides, the bike number is a good key. It may be empty.",
        "Value: the content, usually the event as JSON or in a binary format. For Kafka it is only bytes.",
        "Headers: small pairs of name and value for technical details, such as the type of the event.",
        "Timestamp: set by the sender, or by the server if the topic is configured that way.",
        "Partition and offset: where the record was stored. The server fills in the offset.",
      ),
      text("The word key misleads people who know databases. A Kafka key is not unique. Thousands of records have the key `bike-7`. What identifies a record is the triple of topic, partition and offset."),
      heading("From key to partition"),
      text("The producer, which is the program that writes, calculates a hash of the key. A hash is a number computed from bytes. The rest after dividing by the number of partitions is the partition."),
      code("The rule in the Java client", `
partition = positive(murmur2(key bytes)) % number of partitions`),
      text("I calculated it for some keys with the code of the Java client:"),
      code("Same key, other number of partitions", `
key       with 3   with 4   with 6
bike-1       1        2        4
bike-7       1        2        4
bike-9       0        2        0`),
      text("Two things are visible. First, different keys can share a partition. `bike-1` and `bike-7` do so in every column. That is harmless. Second, the partition changes when the number of partitions changes. With 10,000 keys, a change from 6 to 8 partitions moved 7,513 of them. After such a change, the old records of a bike lie in one partition and the new ones in another, and the order between them is gone."),
      heading("Offsets and their marks"),
      text("The offset is the number of a record in its partition. It only grows, but it can have gaps. Kafka removes records and uses some offsets for its own marks. So never count records by subtracting offsets if the exact number matters."),
      text("Four positions have names that you will meet in tools and error messages."),
      list(
        "Log start offset: the oldest record that is still there. Old records are deleted after a while.",
        "High watermark: the end of the part that is safely copied to the other servers. Readers get records only up to here.",
        "Log end offset: the place where the next record will be written. It can be ahead of the high watermark for a moment.",
        "Last stable offset: the place where the first open transaction begins. It matters only for readers that skip unfinished transactions.",
      ),
      heading("Order while sending"),
      text("A partition keeps the order in which records arrived. It cannot repair an order that was lost before. Two rules follow."),
      list(
        "All records of one key should come from one producer. If two servers write about bike 7, the network decides which record arrives first.",
        "One thread should send them. Two threads in one program race against each other too.",
      ),
      text("Analogy: a guest book keeps the order in which people wrote into it. It does not know who came through the door first."),
    ],
    check: {
      question: "A topic has 6 partitions and the key is the bike number. Which statement is guaranteed?",
      options: ["All records of the topic are read in the order of their timestamps", "Records of one bike, sent by one producer, are read in the order in which they were sent", "Each bike has a partition of its own", "Records of two bikes that share a partition are mixed up inside each bike"],
      answer: 1,
      why: "One key goes to one partition as long as the number of partitions does not change, and a partition keeps its order. Sharing a partition does no harm to the order of either bike.",
    },
  },
  {
    slug: "your-first-broker-step-by-step",
    title: "Your first broker, step by step",
    summary: "Start Kafka 4.4 in a container, create a topic, write and read records, and see the files behind them.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Now you run a real server. You need Docker. All commands were tried with version 4.4.0, released in October 2026."),
      heading("The parts of a cluster"),
      text("A running Kafka server is called a node. Together, the nodes form a cluster. A node has one or both of two roles."),
      list(
        "Broker: stores partitions and answers producers and consumers.",
        "Controller: keeps the list of all topics, partitions, nodes and settings, and decides which broker leads which partition.",
      ),
      text("The controllers agree among themselves by majority. This built-in way is called KRaft. In production, three controllers are common, so that one may fail."),
      text("Older texts describe a second product, ZooKeeper, that had to run next to Kafka. Kafka 4.0 removed it. If a guide tells you to start ZooKeeper or to use an option `--zookeeper`, it is out of date."),
      heading("Start one node"),
      code("One node with both roles", `
docker run -d --name bikes -p 9092:9092 apache/kafka:4.4.0
docker exec -it bikes bash
cd /opt/kafka/bin`),
      text("The image prepares the storage folder by itself. Without the image you do it once by hand, because each cluster needs an identity: `kafka-storage.sh random-uuid` gives you one, and `kafka-storage.sh format` writes it into the folder. A broker refuses a folder that belongs to another cluster."),
      text("All tools below are in the folder `/opt/kafka/bin`. Each needs to know where a broker is. That is the option `--bootstrap-server`."),
      heading("Create a topic"),
      code("A topic with three partitions", `
./kafka-topics.sh --bootstrap-server localhost:9092 --create \\
  --topic rides --partitions 3 --replication-factor 1
./kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic rides`),
      text("The replication factor is the number of copies of each partition. With one node, only 1 is possible. The second command shows a line for each partition with its leader, which is the broker that takes the writes."),
      text("By default, Kafka creates a missing topic by itself when somebody uses its name. That sounds friendly. But a spelling mistake then gives you a new, empty topic with default settings, and no error. Set `auto.create.topics.enable=false` on shared brokers."),
      heading("Write and read"),
      code("Write with keys", `
./kafka-console-producer.sh --bootstrap-server localhost:9092 --topic rides \\
  --reader-property parse.key=true --reader-property key.separator=:
>bike-7:unlocked
>bike-9:unlocked
>bike-7:locked`),
      text("End the input with Ctrl+D. Then read:"),
      code("Read with key, partition and offset", `
./kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic rides \\
  --from-beginning --group billing \\
  --formatter-property print.key=true \\
  --formatter-property print.partition=true \\
  --formatter-property print.offset=true`),
      code("What it printed on my cluster", `
Partition:0  Offset:0  bike-9  unlocked
Partition:1  Offset:0  bike-7  unlocked
Partition:1  Offset:1  bike-7  locked`),
      text("The records of bike 7 are in order. `bike-9` was written second and appeared first. This is no fault: it lies in another partition, and there is no order between partitions."),
      text("Stop the reader with Ctrl+C. Many older pages call the options `--property`. That still works in 4.4 but is marked as old since version 4.2."),
      heading("Reading does not remove"),
      text("Start the reader again with another name, `--group map`. It prints everything again. A record stays in the topic until its time is over, no matter how many have read it. That is the main difference to a classic message queue."),
      text("Start it again with `--group billing`. It prints nothing, because this group has already been there. Kafka remembers the position of each group. A group is simply a name that readers share."),
      code("Where does each group stand?", `
./kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --describe --group billing`),
      text("The column CURRENT-OFFSET is the saved position of the group. LOG-END-OFFSET is the end of the partition. LAG is the difference: the work that still waits."),
      heading("A look at the disk"),
      code("Files of partition 1", `
ls /tmp/kraft-combined-logs/rides-1
./kafka-dump-log.sh --print-data-log \\
  --files /tmp/kraft-combined-logs/rides-1/00000000000000000000.log`),
      text("There is one folder for each partition, named after topic and number. The file ending in `.log` holds the records, and its name is the first offset in it. The second tool shows them. It also shows that records are stored in groups, called batches."),
      note("The container image uses this folder if you give no settings. On a real server, set `log.dirs` to a disk that is not cleaned at a restart."),
      heading("Look at the settings that count"),
      text("When a broker starts, it writes all its effective settings into its log, defaults included. This is the fastest way to find out what is really in force."),
      code("Which value is in use?", `
docker logs bikes 2>&1 | grep -E "auto.create|log.dirs|num.partitions"`),
      heading("Clean up"),
      code("Remove the topic, then the server", `
./kafka-topics.sh --bootstrap-server localhost:9092 --delete --topic rides
exit
docker rm -f bikes`),
      text("The command for a topic only asks for the deletion. The files disappear a little later in the background. So a test that deletes a topic and creates it again at once with the same name can fail now and then. Give each test run its own topic name instead, for example with a random part."),
    ],
    check: {
      question: "You read a topic with `--group map`, and all records appear. You start the same command again and see nothing. Why?",
      options: ["Kafka deleted the records after they were read", "The option `--from-beginning` works only once per day", "The group has a saved position at the end, and `--from-beginning` counts only when no position is saved", "The consumer needs a new topic for each start"],
      answer: 2,
      why: "Records stay in the topic. The position belongs to the group name. With another group name, or with a reset of the position, you see them again.",
    },
  },
  {
    slug: "moving-and-deleting-offsets",
    title: "Positions of groups: read again, skip, delete",
    summary: "Learn how groups remember their place, and how to move it safely when you must repeat or skip work.",
    level: "beginner",
    minutes: 11,
    body: [
      text("A consumer is a program that reads. A consumer group is a set of consumers with the same name, the `group.id`. This lesson is about the memory of a group."),
      heading("What is saved"),
      text("For each partition, a group saves one number: the offset of the next record it wants. If it has handled offset 41, it saves 42. This saving is called a commit."),
      text("The numbers go into a topic of their own, `__consumer_offsets`. Kafka stores its own memory in the same way as your data."),
      text("One number for a partition means: \"everything before this is done\". A group cannot say \"41 is done but 40 is not\". If the program commits 42 although 40 failed, then 40 is lost for this group."),
      heading("Queue or broadcast"),
      text("The same topic can work in two ways, and only the group name decides."),
      list(
        "Same group name: the readers share the partitions. Each record goes to one of them. This is how you divide work.",
        "Different group names: each group gets all records. This is how several programs listen to the same facts.",
      ),
      text("Both at once is normal: three instances of billing share the work, and the map reads everything for itself."),
      text("A partition is given to one member of a group only. With 3 partitions and 5 members, two members have nothing to do. They are not useless: they take over when another one fails."),
      heading("Reading the state"),
      code("The state of a group", `
./kafka-groups.sh --bootstrap-server localhost:9092 --list
./kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --describe --group billing
./kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --describe --group billing --members --verbose`),
      text("The first command shows all groups with their type. The second shows position and lag for each partition. The third shows which member has which partition."),
      text("Look at the lag of each partition, not only at the sum. A sum of 9,000 can mean that all are a bit behind. Or eight partitions are fine, and one is stuck at a record that always fails."),
      heading("Read again"),
      text("Billing had a bug yesterday. It is fixed, and the rides since ten o'clock must be read again. First stop all members of the group. Kafka moves the position only for a group without active members."),
      code("First look, then do", `
./kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --group billing --topic rides \\
  --reset-offsets --to-datetime 2026-12-23T10:00:00.000 --dry-run

# the same again with --execute at the end`),
      text("With `--dry-run` the tool only prints the new positions. Without one of the two options, version 4.4 also only prints, and warns that version 5.0 will demand a decision."),
      text("The time without a zone counts as UTC. Add `+01:00` if you mean another zone."),
      text("Other targets are:"),
      list(
        "`--to-earliest` and `--to-latest`: to the start or the end",
        "`--shift-by -100`: a hundred back for each partition, or forward with a positive number",
        "`--by-duration PT2H`: to two hours ago",
        "`--to-offset 41`, together with `--topic rides:1`, for one partition only",
      ),
      text("The tool protects you a little. On my cluster I shifted an empty partition by -1. It answered \"New offset (-1) is lower than earliest offset\" and set the value to 0."),
      note("Reading again means doing again. Will billing charge the riders twice? Move positions only if the program recognises work that it has already done."),
      heading("Skip a record"),
      text("One record makes the consumer crash each time. After a restart it reads the same record and crashes again. Such a record is often called a poison record. In an emergency you can jump over it: stop the group, set the position of this one partition to one higher, start again."),
      text("Write down topic, partition and offset first. The record is still in the topic, and somebody must look at it later. A better program puts it aside by itself."),
      heading("Forget a group"),
      code("Remove saved positions", `
# only for one topic
./kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --group billing --delete-offsets --topic rides
# the whole group
./kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --group billing --delete`),
      text("After that, the group begins as if it were new. Where a new group begins is decided by the consumer setting `auto.offset.reset`. Its default is `latest`, so it sees only records that come after its start. This surprises many people in tests."),
      text("Positions also disappear by themselves. When a group has had no members for seven days, its positions are deleted. The broker setting is `offsets.retention.minutes`. A program that runs once per month will lose its place with this default."),
      heading("Delete records early"),
      text("Sometimes records must go before their time, for example because test data went to the wrong topic. You cannot delete single records. You can only cut off the beginning of a partition."),
      code("Cut partition 1 before offset 1", `
echo '{"partitions":[{"topic":"rides","partition":1,"offset":1}],"version":1}' > cut.json
./kafka-delete-records.sh --bootstrap-server localhost:9092 \\
  --offset-json-file cut.json`),
      text("The answer was `low_watermark: 1`. Readers no longer get offset 0. When I opened the file on the disk, the record was still inside it. Kafka only moves the start mark and deletes whole files later. So this is not a safe way to destroy a secret at once."),
      heading("Readers without a group"),
      text("A consumer can also choose its partitions by itself with `assign`, without any group. Then nobody shares work with it, nobody takes over, and it must find its own starting point."),
      text("This is right for a program that needs all records at each start, such as one that builds a table in memory. It begins at the start of every partition, reads to the end, and then follows. It is also right for answers: a program that sends a question and waits for the reply on a reply topic wants to see all replies and pick out its own by an identifier in a header."),
    ],
    check: {
      question: "A group has handled the offsets 0 to 9 and commits correctly. Which number is saved?",
      options: ["9, the last record that was handled", "10, the next record that it wants", "0, because the group started there", "The number of records in the topic"],
      answer: 1,
      why: "The saved value is a position, not a memory of single records. If you save 9, record 9 is handled again after a restart.",
    },
  },
  {
    slug: "designing-topics-and-keys",
    title: "Designing topics: owner, key and width",
    summary: "Decide who owns a topic, choose keys that carry the right order, and plan the number of partitions.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A topic is easy to create and hard to change. Three decisions deserve an hour of thought: who owns it, what the key is, and how many partitions it has."),
      heading("Who owns the topic"),
      text("Somebody must decide about the format of the records, the time they are kept and the number of partitions. There are two cases."),
      list(
        "Events, read by many: the writer owns the topic. The rides team describes its own facts. A new reader accepts the format as it is.",
        "Commands, handled by one: the receiver owns the topic. The payment team says how a payment order must look, because it has to carry it out. All senders follow.",
      ),
      text("If ten writers each send events of the same kind into one topic, nobody really owns it. Give each writer a topic, or agree on one owner of the shared format."),
      text("Write the owner into the name or into a list. A pattern such as `rides.finished` or `payments.orders` also helps later, because access rights can be given for a beginning such as `rides.`."),
      heading("When readers want something else"),
      text("The map wants only two fields. The report wants amounts in cents, not in euros. A partner must not see rider names. Should the rides team build all this into its events?"),
      text("No. The event would grow with each wish, and the rides team would again know all its readers. Put a small program in between instead. It reads the common topic, filters, renames or removes fields, and writes into a topic for this reader."),
      code("A conditioning step", `
rides.finished -> [strip names, keep 4 fields] -> partner.rides -> partner`),
      text("The step belongs to the reader who needs it. If two readers need the same form, they can share one step. It also limits damage: when the rides team changes its format, only the steps must follow and not every reader."),
      heading("Choosing the key"),
      text("The key decides which records keep their order. Look for the thing whose life the events describe, and which exists longer than the events. For rides, it is the bike or the ride."),
      list(
        "Too fine: a random number for each record. No order at all is left between related events.",
        "Too coarse: the city as key. Everything is in order, but one partition gets all the work of the biggest city.",
        "Right: the smallest thing inside which the order matters.",
      ),
      text("A test: can a reader rebuild what happened from the records of one partition alone? \"Bike moved to the workshop\" and \"bike repaired\" need the same key, or a reader could see the repair first and leave the bike in the workshop for ever."),
      text("A key that is far more frequent than others makes a hot partition. If one customer produces half of all events, no number of partitions helps. Then ask if this customer really needs one order for everything. Perhaps the order per contract is enough."),
      heading("Order over a wider area"),
      text("Sometimes one reader needs a wider order than all others. The workshop needs the order for each bike. The league table of a cycling event needs the order over all teams."),
      text("Do not make the key coarse for everyone. Let a step read the topic, and write it again with the wider key into a topic of its own. Only the reader who needs the wide order pays with a slow, narrow topic."),
      text("Sorting on the side of the reader is much harder than it looks. The reader never knows if a missing earlier record is still coming, and how long to wait."),
      heading("How many partitions"),
      text("The number of partitions limits how many members of a group can work at the same time. Begin with the work."),
      code("A small calculation", `
expected at the peak      600 records per second
one consumer handles       50 records per second
members needed             12
reserve for growth          x 2
partitions                 24`),
      text("The time for one record is usually the time of a database call or a web request. Kafka itself is rarely the limit."),
      text("More partitions are not free. Each has files on several brokers, memory in each producer, and one more leader to move when a broker fails. A few dozen for a busy topic is fine. Thousands for a topic that sees ten records per minute is waste."),
      text("Numbers with many divisors, such as 12 or 24, are practical. They divide evenly among 2, 3, 4, 6 or 12 members."),
      heading("Adding partitions later"),
      text("Kafka can add partitions at any time and never removes one. An attempt to go from 3 to 2 ends with \"The topic rides currently has 3 partition(s); 2 would not be an increase.\""),
      text("Adding is quick, but keys then map to other partitions. In a test with 10,000 keys, this is what moved:"),
      code("Keys that change their partition", `
from 3 to 4      7,508 of 10,000
from 6 to 8      7,513
from 6 to 12     4,998`),
      text("For a topic without keys, this does not matter. For a topic with keys, the order of a bike is broken at this moment: old records wait in partition 1 while new ones are already read from partition 4."),
      heading("A clean way to widen a topic with keys"),
      steps(
        "Create a new topic with the right number of partitions, for example `rides-v2`.",
        "Let the writer stop for a moment, or let it finish its last record in the old topic and continue in the new one.",
        "Let each group read the old topic to its end. The lag must be 0.",
        "Start the group on the new topic, from the earliest record.",
        "Delete the old topic when no group reads it any more.",
      ),
      text("If readers also need the old records, copy them into the new topic first. Offsets are different in the new topic, so a group cannot take its positions along."),
      text("Because this is work, it is better to choose some more partitions at the beginning."),
      heading("More work inside one member"),
      text("Partitions are not the only way to work in parallel. A consumer can hand records to several threads. If the hash of the key chooses the thread, the order for each key is still kept. This helps when one member mostly waits for a slow service. The price is a harder commit, which has a lesson of its own later in this course."),
      note("A topic without keys and without need for order can also be read by a share group. There the number of partitions does not limit the number of workers. See the lesson about share groups."),
    ],
    check: {
      question: "The rides team is asked to put a field `discountCodeForPartnerX` into its event. What is the better answer?",
      options: ["Add it, because one more field costs almost nothing", "Let partner X write into the topic of the rides team", "Let a small step, owned by the partner side, build a topic with the wanted form", "Create one topic for each partner and send every event several times from the ride program"],
      answer: 2,
      why: "The owner describes its own facts. Wishes of single readers belong into a step between the common topic and this reader.",
    },
  },
  {
    slug: "doing-the-work-once",
    title: "At least once, and how work still counts once",
    summary: "Place the commit correctly and store your position together with the result, so repeats do no harm.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Kafka promises that a reader misses nothing. It does not promise that it sees each record only once. This lesson shows where repeats come from and how to make them harmless."),
      heading("Two places for the commit"),
      text("A consumer does two things with a record: the work and the commit. A crash can hit between them. The order decides what happens then."),
      list(
        "Commit first, work later: after a crash, the record is marked as done but nobody did it. This is at most once.",
        "Work first, commit later: after a crash, the record is read again and done twice. This is at least once.",
      ),
      text("There is no third order. So \"exactly once\" cannot come from Kafka alone, as soon as the work happens outside of Kafka."),
      text("For lossy measurements, at most once can be enough. Losing one temperature of a thousand hurts nobody. For almost everything else choose at least once and make the repeat harmless."),
      heading("What automatic commits do"),
      text("By default, `enable.auto.commit` is `true`. Many people think that a background clock commits every five seconds, no matter what the program does. In truth the commit happens inside `poll`, the call that fetches the next records. When you call `poll` again, everything from the last call counts as done."),
      text("If you handle all records in the same thread before the next `poll`, this is correct and gives at least once."),
      text("It is wrong as soon as you give the records to other threads and call `poll` at once. Then Kafka marks records as done that are still waiting in your queue. After a crash they are lost."),
      code("Commit by hand, after the work", `
props.put("enable.auto.commit", "false");
...
while (running) {
    var records = consumer.poll(Duration.ofMillis(500));
    for (var r : records) handle(r);
    if (!records.isEmpty()) consumer.commitSync();
}`),
      heading("Effects that repeat well, and others"),
      text("An operation is idempotent if doing it twice has the same effect as doing it once."),
      list(
        "\"Set the status of bike 7 to free\": harmless twice.",
        "\"Add 1 to the rides of bike 7\": wrong twice.",
        "\"Send an e-mail\": the second one is seen by the customer.",
      ),
      text("The first trick is to change the kind of event. \"The meter shows 412.6 km\" can be repeated. \"Add 3.1 km\" cannot. If you design the event yourself, send the new state, not only the difference."),
      heading("Remember what is done"),
      text("If the effect goes into a database, let the database remember the position. Write the result and the position in one transaction. Then both are there or none."),
      text("Two tables are enough: `progress(part, next_offset)` and `ride_count(bike, rides)`. The table `progress` starts with one row for each partition and the value 0."),
      code("Work and position in one transaction", `
static boolean store(Connection db, ConsumerRecord<String, String> r)
        throws SQLException {
    try (var step = db.prepareStatement(
            "update progress set next_offset = ? where part = ? and next_offset <= ?");
         var work = db.prepareStatement(
            "insert into ride_count values (?, 1) on conflict (bike) "
            + "do update set rides = ride_count.rides + 1")) {
        step.setLong(1, r.offset() + 1);
        step.setInt(2, r.partition());
        step.setLong(3, r.offset());
        if (step.executeUpdate() == 0) return false;   // somebody was faster
        work.setString(1, r.key());
        work.executeUpdate();
        return true;
    }
}`),
      text("The caller commits the transaction when the answer is `true` and rolls back otherwise. The update has the condition `next_offset <= ?`. If this record was already counted, no row matches, and nothing happens."),
      text("There is a second gain. If two consumers believe that they own the same partition, the row in `progress` is locked by the first one. The second waits, then finds a higher number and changes nothing."),
      heading("Start from the position in the database"),
      text("The saved position in the database is the true one. So the consumer jumps there when it gets a partition."),
      code("Jump to the stored position", `
consumer.subscribe(List.of("rides"), new ConsumerRebalanceListener() {
    public void onPartitionsRevoked(Collection<TopicPartition> gone) { }
    public void onPartitionsAssigned(Collection<TopicPartition> mine) {
        for (var tp : mine) consumer.seek(tp, nextOffset(db, tp));
    }
});`),
      text("I ran this with PostgreSQL, stopped it, and ran it again. The counts stayed the same: `bike-4=2 bike-7=1 bike-9=2`. Without the condition, the second run would have doubled them if the positions in Kafka had been lost."),
      heading("When the effect is not in your database"),
      text("A payment provider does not take part in your transaction. Then send an identifier with each call that is the same for each repeat, for example `ride-881-charge`. Many providers accept such an identifier and answer a repeated call with the old result. Build the identifier from the event, never from a random number at the time of the call."),
      text("If the other side offers nothing like this, note \"started\" before the call and \"finished\" after it. When you find \"started\" without \"finished\", a person or a query must find out what happened. There is no trick that removes this gap."),
      heading("Repeats made by the writer"),
      text("There is a second source of repeats. The ride program sends an event, gets no answer, and its own code sends it again. Now the topic contains two records with different offsets. The table `progress` cannot see that they mean the same."),
      text("For this case, put an identifier into the event itself, such as the number of the ride, and let the reader remember identifiers. The producer removes only the repeats that it makes by itself while it retries. A later lesson shows the limits."),
      note("The reader and everything behind it must play along. If billing is careful but writes a second topic without identifiers, the next reader has the same problem again."),
    ],
    check: {
      question: "A consumer uses automatic commits, puts records into a queue for ten worker threads and calls `poll` again. The process dies. What can happen?",
      options: ["Records that still waited in the queue are lost for this group", "All records are read a second time, but none is lost", "Nothing, because automatic commits wait for the workers", "Kafka gives the records of the queue to another member"],
      answer: 0,
      why: "The next `poll` commits everything that the last one returned. Kafka does not know that the work is still waiting in the queue.",
    },
  },
  {
    slug: "a-thin-layer-around-the-clients",
    title: "Serializers and a thin layer around the clients",
    summary: "Turn objects into bytes and back, survive broken records, and keep Kafka out of your business code.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("For Kafka, keys and values are only bytes. Somebody must turn an object into bytes and back. This lesson shows a clean place for this work and what to do with bytes that make no sense."),
      heading("The two small interfaces"),
      text("A serializer turns an object into bytes. A deserializer does the opposite. The client has ready ones for text, numbers and raw bytes. You name them in the settings, once for the key and once for the value."),
      text("There is a trap. If you name the classes in the settings, the compiler cannot check them. A producer with the types `<String, Integer>` and a text serializer for the value compiles well. It fails when the first record is sent, with an error about a wrong class."),
      text("If you pass the objects to the constructor instead, the compiler sees the types."),
      code("Checked by the compiler", `
var consumer = new KafkaConsumer<>(settings,
        new StringDeserializer(), new RideDeserializer());`),
      heading("One place that knows the format"),
      text("Business code should say \"send this ride\", not \"build a record with a key, two headers and JSON\". So write one small class for each topic. It holds the rules that must be true for every record."),
      code("The sender for one topic", `
CompletableFuture<Long> send(RideFinished e) throws JsonProcessingException {
    var out = new ProducerRecord<>(topic, e.bike(), json.writeValueAsString(e));
    out.headers().add("type", "ride-finished".getBytes());
    out.headers().add("version", "1".getBytes());
    var result = new CompletableFuture<Long>();
    producer.send(out, (meta, error) -> {
        if (error != null) result.completeExceptionally(error);
        else result.complete(meta.offset());
    });
    return result;
}`),
      text("The key is chosen here and only here. If a second program part could forget the key, the order would break now and then, and nobody would find the reason."),
      text("In tests, business code gets a sender that only collects events in a list. No broker is needed."),
      text("Use a neutral name such as `ride-finished` for the type. The name of a Java class does not belong in the data. It changes with the next refactoring, and a reader in Python has no use for it. It can even be dangerous, if a reader creates any class whose name comes from outside."),
      heading("A deserializer must not throw"),
      text("What does a consumer do with bytes that are not valid JSON? With a deserializer that throws an error, this happens:"),
      code("From my test with a wrong deserializer, topic renamed", `
RecordDeserializationException: Error deserializing VALUE for partition
rides-0 at offset 0. If needed, please seek past the record to continue`),
      text("The next `poll` fails at the same record, and the one after it too. One broken record stops the partition."),
      text("It is better to return a value in each case: either a good event or a description of the problem."),
      code("Good or bad, but never an exception", `
sealed interface Decoded {
    record Good(RideFinished event) implements Decoded { }
    record Bad(byte[] raw, String reason) implements Decoded { }
}

class RideDeserializer implements Deserializer<Decoded> {
    private final JsonMapper json = new JsonMapper();

    @Override public Decoded deserialize(String topic, byte[] bytes) {
        if (bytes == null) return new Decoded.Bad(null, "empty value");
        try {
            return new Decoded.Good(json.readValue(bytes, RideFinished.class));
        } catch (IOException e) {
            return new Decoded.Bad(bytes, e.getClass().getSimpleName());
        }
    }
}`),
      code("The reader must handle both", `
switch (r.value()) {
    case Decoded.Good g -> count(g.event());
    case Decoded.Bad b  -> putAside(r, b.reason());
}`),
      text("Because the interface is sealed, the compiler complains if you forget one of the two cases. My test topic held two lines of plain text and one correct ride. The output was two bad records with `JsonParseException` and one good ride, and the consumer went on."),
      heading("What to do with a bad record"),
      text("There are three honest answers. Choose one for each topic and write it down."),
      list(
        "Stop: right when each record is money and somebody is on call.",
        "Put aside: write the original bytes with topic, partition and offset into a second topic, and go on. Somebody must look there, so set an alarm.",
        "Drop and count: right for measurements where one more or less does not matter.",
      ),
      text("The worst answer is a `catch` that logs a line and goes on without anybody ever reading the log."),
      heading("Skip early with headers"),
      text("One topic can hold several types of events, for example `ride-started` and `ride-finished`. A reader that needs only one of them should not parse the rest."),
      text("A program can look at the headers without parsing the value. A look at the header `type` costs almost nothing, while parsing a big JSON text costs time. For this, take the value as raw bytes, look at the header first and parse only what you need."),
      text("This saves time in the reader, not in the network. All records still travel to it. If a reader throws away 99 of 100 records, a step that writes the wanted ones into a topic of their own is better."),
      heading("Hooks for technical work"),
      text("Sometimes a technical task concerns every record of every topic: counting, tracing, adding a header. For this, the client offers interceptors. An interceptor is a class that the producer calls before a record is turned into bytes, and again when the answer has come."),
      code("Count and mark records", `
public final class CountingInterceptor implements ProducerInterceptor<Object, Object> {
    static final LongAdder sent = new LongAdder(), stored = new LongAdder(),
                           failed = new LongAdder();

    @Override public ProducerRecord<Object, Object> onSend(ProducerRecord<Object, Object> r) {
        sent.increment();
        r.headers().add("sent-by", "rides-app".getBytes());
        return r;
    }
    @Override public void onAcknowledgement(RecordMetadata meta, Exception error) {
        (error == null ? stored : failed).increment();
    }
    @Override public void configure(Map<String, ?> settings) { }
    @Override public void close() { }
}`),
      text("You switch it on with the setting `interceptor.classes`. After five records, my test printed `5 5 0`: five sent, five stored, none failed. Consumers have a counterpart."),
      list(
        "An error in an interceptor is logged and swallowed. It cannot stop a record.",
        "The second method usually runs in the background thread. Slow code there slows down all records.",
        "Business rules do not belong here. Nobody sees an interceptor when reading the business code.",
      ),
      heading("Versions"),
      text("Formats change. A new optional field is harmless if readers ignore fields that they do not know. A renamed field breaks them. Let the header `version` count such breaking changes, and let a reader treat an unknown version as a bad record and not as a guess."),
      note("With more than a few teams, use a schema registry and a format such as Avro or Protobuf. Then a breaking change is refused before it reaches the topic."),
    ],
    check: {
      question: "The deserializer throws an exception for a broken record. What does the consumer see at the next `poll`?",
      options: ["The next good record, because Kafka skips broken ones", "Nothing, because the group is deleted", "The same error again, because its position is still at this record", "The broken record as `null`"],
      answer: 2,
      why: "The position does not move on by itself. Either the program jumps over the record with `seek`, or the deserializer returns a value that means \"broken\".",
    },
  },
  {
    slug: "finding-the-brokers",
    title: "Finding the brokers: bootstrap and advertised addresses",
    summary: "Understand why a client connects and then fails, and set up listeners for inside and outside.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("\"The first connection works, and then it times out.\" This is probably the most common problem with Kafka in Docker or in the cloud. After this lesson you can explain it in one sentence."),
      heading("A client talks to many brokers"),
      text("Each partition has one leader, and only this broker takes its writes. With 12 partitions on 3 brokers, a producer needs a connection to all three. So it must know the address of each broker and which one leads what. This knowledge is called metadata."),
      text("Where does it get the metadata from? It asks any broker. The setting `bootstrap.servers` holds a few addresses for this first question only."),
      steps(
        "The client connects to one address from the list.",
        "It asks for the metadata and gets the addresses of all brokers.",
        "It opens new connections to those addresses.",
      ),
      text("Analogy: you call the reception of a hotel to get the direct number of a room. Afterwards you call the room."),
      text("The point is step 3. The client does not go on with the address that you gave it. It uses what the broker says about itself. This is the advertised address."),
      note("The first connection proves only that the bootstrap address is right. Everything after it depends on the advertised addresses."),
      heading("The trap, live"),
      text("I ran a broker in a container. Outside, on my machine, its port was 19194, so it was told to advertise `localhost:19194`. Tools on my machine worked. Then I started a tool inside the same container with the inner port 9094."),
      code("The answer inside the container", `
Connection to node 1 (localhost/127.0.0.1:19194) could not be established.
Node may not be available.`),
      text("The bootstrap address 9094 was fine. The broker then said \"I am at localhost:19194\". Inside the container, nobody listens there. The same thing happens with `localhost` on another computer: each machine looks for the broker in itself."),
      text("Look at the address in the message. If it is not the one that you configured in the client, it came from the broker."),
      heading("Three settings"),
      list(
        "`listeners`: where the broker really opens a port. An empty host such as `://:9092` means all network cards.",
        "`advertised.listeners`: what the broker tells clients to use. It must be reachable from the place of the client.",
        "`listener.security.protocol.map`: what kind of connection each listener has, for example open, or encrypted.",
      ),
      text("Each listener has a name that you choose. The names connect the three settings."),
      heading("Two doors for two kinds of clients"),
      text("Programs inside the private network and programs outside need different addresses. So give the broker two listeners."),
      code("Broker 1: one door inside, one outside", `
listeners=INSIDE://:9092,OUTSIDE://:9094,CONTROLLER://:9093
advertised.listeners=INSIDE://kafka1:9092,OUTSIDE://localhost:19091
listener.security.protocol.map=INSIDE:PLAINTEXT,OUTSIDE:PLAINTEXT,CONTROLLER:PLAINTEXT
inter.broker.listener.name=INSIDE
controller.listener.names=CONTROLLER`),
      text("The rule is simple: a client gets back the addresses of the door through which it came. Who asks on port 9092 hears `kafka1:9092`. Who asks on port 9094 hears `localhost:19091`."),
      list(
        "`inter.broker.listener.name` says which door the brokers use among themselves.",
        "`controller.listener.names` names the door of the controllers. It is not advertised to normal clients and must not be reachable for them.",
      ),
      text("All brokers need the same listener names, because a client that came through OUTSIDE needs the OUTSIDE address of every broker."),
      text("In the example all doors use `PLAINTEXT`, which means no encryption and no login. That is for a test on your own machine only."),
      heading("The same in Docker"),
      text("The container image takes settings from environment variables: `KAFKA_` in front, capital letters, and an underscore for each dot."),
      code("One broker with two doors", `
docker network create bikes
docker run -d --name kafka1 --network bikes -p 19091:9094 \\
  -e KAFKA_NODE_ID=1 \\
  -e KAFKA_PROCESS_ROLES=broker,controller \\
  -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@kafka1:9093 \\
  -e KAFKA_LISTENERS=INSIDE://:9092,OUTSIDE://:9094,CONTROLLER://:9093 \\
  -e KAFKA_ADVERTISED_LISTENERS=INSIDE://kafka1:9092,OUTSIDE://localhost:19091 \\
  -e KAFKA_LISTENER_SECURITY_PROTOCOL_MAP=INSIDE:PLAINTEXT,OUTSIDE:PLAINTEXT,CONTROLLER:PLAINTEXT \\
  -e KAFKA_INTER_BROKER_LISTENER_NAME=INSIDE \\
  -e KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER \\
  -e KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \\
  apache/kafka:4.4.0`),
      text("Other containers in the network `bikes` use `kafka1:9092`. Programs on your machine use `localhost:19091`. Kafka has no way to share one outer port between several brokers, so a second broker needs its own, for example 19092."),
      heading("What a broker says about itself"),
      code("Ask for the advertised addresses", `
./kafka-cluster.sh list-endpoints --bootstrap-server localhost:19091`),
      text("The command prints a line for each broker with host and port. Run it from the place where your program runs. If you cannot open a connection to these addresses from there, your program cannot either."),
      heading("A good bootstrap list"),
      list(
        "Name two or three brokers, not one. A single one may be down at the moment when your program starts.",
        "Or use a DNS name that points to several brokers. The client tries all addresses behind a name, one after the other. This is the default setting `client.dns.lookup=use_all_dns_ips`.",
        "Do not put a normal load balancer in front of all brokers. It would send the client to any broker, but the client needs one certain broker.",
      ),
      text("If all known brokers are gone, a client of version 4 starts again with the bootstrap list. So a stable name there is worth more than a list of numbers that change."),
      text("When a leader moves, the client still asks the old broker for a moment and gets an error such as `NOT_LEADER_OR_FOLLOWER`. It fetches new metadata and tries again. A few of these lines in the log are normal."),
    ],
    check: {
      question: "A program on another computer uses the right bootstrap address. The log then shows failed connections to `localhost:9092`. What must change?",
      options: ["The bootstrap list of the program, because it contains `localhost`", "The firewall of the program's computer", "The setting `advertised.listeners` of the broker", "The number of partitions of the topic"],
      answer: 2,
      why: "The address in the log was sent by the broker. It must advertise a name that the other computer can reach.",
    },
  },
  {
    slug: "settings-on-four-levels",
    title: "Broker and topic settings on four levels",
    summary: "Know where a value comes from, change it without a restart, and undo a change properly.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A broker has more than 300 settings. You will touch perhaps twenty. More important than knowing them all is to know where a value comes from and how to change it safely."),
      heading("Where a value can come from"),
      text("For a broker setting, Kafka looks in this order and takes the first value it finds."),
      steps(
        "A changed value for this one broker.",
        "A changed value for all brokers.",
        "The file `server.properties`.",
        "The built-in default.",
      ),
      text("The first two are called dynamic. They are stored in the cluster itself and need no restart. A topic can add one more level on top: its own value wins over all brokers for this topic."),
      text("Some broker settings and topic settings have different names for the same thing. The topic calls it `retention.ms`, the broker `log.retention.ms`. If you set something on a topic, look up the topic name of the setting."),
      heading("What can change without a restart"),
      text("Each setting has one of three kinds, written in the documentation."),
      list(
        "`read-only`: only in the file, with a restart. Examples are `node.id`, `log.dirs` and `process.roles`.",
        "`per-broker`: may be changed at run time for one broker, such as listeners and key stores.",
        "`cluster-wide`: may be changed at run time for one broker or for all.",
      ),
      text("A try with the wrong kind gives a clear answer: `Cannot update these configs dynamically: [log.dirs]`."),
      heading("A change in small steps"),
      text("The setting `num.io.threads` is the number of threads that handle requests. The default is 8. Suppose the disks are fast and you want 12. Try it on one broker first, and look at the effect."),
      code("One broker first", `
./kafka-configs.sh --bootstrap-server localhost:9092 \\
  --entity-type brokers --entity-name 1 \\
  --alter --add-config num.io.threads=12`),
      text("If all is well, set it for all, and then remove the special value of broker 1."),
      code("Then all, then clean up", `
./kafka-configs.sh --bootstrap-server localhost:9092 \\
  --entity-type brokers --entity-default \\
  --alter --add-config num.io.threads=12
./kafka-configs.sh --bootstrap-server localhost:9092 \\
  --entity-type brokers --entity-name 1 \\
  --alter --delete-config num.io.threads`),
      text("People forget the last step often. Then broker 1 keeps its own value. Half a year later somebody changes the value for all and wonders why one broker behaves differently."),
      text("I also tried to go to 20 at once. Kafka refused: the value \"should not be greater than double the current value 8\". Halving is the limit in the other direction. This protects you from a typing mistake."),
      heading("Reading the levels"),
      code("Which value wins, and what lies under it", `
./kafka-configs.sh --bootstrap-server localhost:9092 \\
  --entity-type brokers --entity-name 1 --describe`),
      text("In my test, broker 1 had 12 and all brokers had 10:"),
      code("The answer, shortened", `
num.io.threads=12 synonyms={DYNAMIC_BROKER_CONFIG:num.io.threads=12,
  DYNAMIC_DEFAULT_BROKER_CONFIG:num.io.threads=10,
  DEFAULT_CONFIG:num.io.threads=8}`),
      text("Read the list from left to right: the first entry is in force, the others are waiting behind it. Without `--all`, the tool shows only values that somebody changed at run time. With `--all` it shows every setting."),
      note("For a broker, the tool accepts a name that does not exist. I set `node.idd=4`, got \"Completed updating config\", and saw `node.idd=null` afterwards. Always read the value back."),
      heading("Settings for a topic"),
      text("Topics are stricter. A wrong name gives `Unknown topic config name: retention.msx`, and a wrong value is refused as well."),
      code("Keep the records of one topic for one hour", `
./kafka-configs.sh --bootstrap-server localhost:9092 --topic rides \\
  --alter --add-config retention.ms=3600000
./kafka-configs.sh --bootstrap-server localhost:9092 --topic rides --describe`),
      text("Values can also be given at creation with `--config retention.ms=3600000`. To go back to the value of the broker, delete the setting. Do not write the default value by hand, because then the topic no longer follows later changes."),
      text("Good reasons for a value of its own are the time that records are kept, `min.insync.replicas` for important data, and the largest record size. Bad reasons are \"we always do it\" and \"to be safe\"."),
      heading("Two fine traps"),
      list(
        "`flush.messages=1` forces the disk write after each record. It sounds safer and costs a lot of speed. Kafka protects data by copies on several brokers and not by this setting.",
        "A setting for all brokers does not reach a broker that has its own value. The order of the levels always wins, not the time of the change.",
      ),
      heading("Keep it reproducible"),
      text("Changes at run time are easy, and that is the danger: after a year nobody knows why a value is there. Keep the wished settings of brokers and topics in files under version control, and let a script or a tool compare and apply them. Do changes by hand only in an emergency, and write them into the files afterwards."),
    ],
    check: {
      question: "Broker 2 has its own value 16 for a setting. You then set 12 for all brokers. Which value does broker 2 use?",
      options: ["16, because a value for one broker wins over a value for all", "12, because the last change wins", "8, because two values cancel each other", "It keeps 16 until the next restart and then uses 12"],
      answer: 0,
      why: "The levels have a fixed order. The time of the change plays no role. Delete the special value if broker 2 should follow the others.",
    },
  },
  {
    slug: "the-journey-of-a-sent-record",
    title: "Producer settings: the journey of a sent record",
    summary: "Follow one record from `send` to the answer, and learn which waiting time each setting limits.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("`producer.send(record)` looks like one step. In truth the record passes several stations, and each has its own limit. If you know the stations, the names of the settings are easy to remember."),
      heading("The stations"),
      code("From send() to the answer", `
send()          find the partition, copy into a batch      max.block.ms
in the batch    wait for more records                      linger.ms, batch.size
ready           wait for a free connection                 max.in.flight...
on the way      wait for the broker's answer               request.timeout.ms
after an error  pause, then try again                      retry.backoff.ms
----------------------------------------------------------------------------
from the batch to the final result                         delivery.timeout.ms`),
      text("The first line runs in your thread. All others run in a background thread of the producer."),
      heading("Station 1: the call itself"),
      text("`send` normally returns at once. It can block in two cases: the producer does not know the partitions of the topic yet, or its memory is full."),
      text("The memory is `buffer.memory`, 32 MB by default. The longest block is `max.block.ms`, 60 seconds by default. I sent a record to an address where nobody listens, with a limit of 2 seconds. `send` came back after 2,001 ms, and the error was inside the returned future: \"not present in metadata after 2000 ms\"."),
      text("For a web server, 60 seconds of a blocked request thread is far too long. Set a value that fits your answer time."),
      heading("Station 2: collecting"),
      text("Records for the same partition go into a batch together. A batch leaves when it holds `batch.size` bytes, 16 KB by default, or when `linger.ms` has passed. Since version 4.0 the default of `linger.ms` is 5. Before, it was 0. The lesson about batches measures the effect."),
      heading("Station 3 and 4: on the way"),
      text("Up to five requests may be under way to one broker without an answer. The setting is `max.in.flight.requests.per.connection`. If no answer comes within `request.timeout.ms`, 30 seconds by default, the producer counts the try as failed."),
      text("Then it tries again. The number of retries is practically without limit. What ends the whole thing is time: `delivery.timeout.ms`, two minutes by default, measured from the moment when the record is in the batch."),
      note("Do not tune `retries`. Set `delivery.timeout.ms` to the time after which a record is no longer useful, and let the producer use this time."),
      text("The limit must be long enough for at least one full try. I set 30 seconds and got this at the start:"),
      code("A limit that is too short", `
ConfigException: delivery.timeout.ms should be equal to or larger than
linger.ms + request.timeout.ms`),
      text("5 ms plus 30,000 ms is more than 30,000 ms. With 45 seconds it worked. For shorter limits, make the request timeout smaller too."),
      heading("Always two outcomes"),
      text("Each `send` ends in success or in failure, and your program must handle both. The usual mistake is a call without a callback and without looking at the future. Then lost records leave no trace."),
      code("Know what became of it", `
producer.send(record, (meta, error) -> {
    if (error != null) problems.add(record, error);
});`),
      text("The callback runs in the background thread. Do nothing slow there, or all other records wait."),
      text("If you call `get()` on the future after each `send`, you wait for each single record, and batches never fill. Better send a group of records first, then check all futures."),
      text("Close the producer at the end. `close()` sends what is still in memory. A program that just exits loses it."),
      heading("Repeats without doubles"),
      text("Suppose the broker stored a batch, but its answer was lost. The producer sends the batch again. Without protection, it is stored twice."),
      text("The protection is called the idempotent producer and is on by default since version 3.0. The producer gets a number from the broker and counts its batches for each partition. The broker sees a known count and stores the batch only once. It also refuses a gap in the count. So the order is kept even with five requests on the way."),
      text("It needs `acks=all` and at most five requests under way. If you set `acks=1`, the protection is switched off without an error. If you write `enable.idempotence=true` next to it, the producer refuses to start: \"Must set acks to all in order to use the idempotent producer\"."),
      heading("Where the protection ends"),
      list(
        "A new start: the producer gets a new number, so nobody recognises batches from before.",
        "Your own repeat: if your code calls `send` again, this is a new record for Kafka.",
        "The end of `delivery.timeout.ms`: the error tells you that no answer came. It does not tell you that nothing was stored. The record may be there.",
      ),
      text("The last point is easy to miss. After a timeout you have three choices: repeat and risk a double, give up and risk a gap, or stop and ask a person. An identifier inside the record makes the first choice harmless."),
      heading("Who chooses the partition"),
      steps(
        "If the record names a partition, this one is used. That is rare.",
        "Otherwise, the hash of the key decides.",
        "Without a key, the producer chooses. It keeps to one partition until about `batch.size` bytes have been sent there, and then changes. A slow broker gets fewer records.",
      ),
      text("So records without a key are spread evenly over thousands, but not over ten. Small tests look strange for this reason."),
      text("You can write a partitioner of your own. Mostly a better key does the same, and everybody understands it. With an own rule, every writer of the topic must use the same class, also the small script that sends a correction."),
      text("This is a real trap between languages. The Java client uses the hash `murmur2`. Libraries built on `librdkafka`, used by many clients for Python, Go and C#, have another default, based on `CRC32`. I compared both for 10,000 keys and 6 partitions: 8,369 keys got a different partition. The cure in such a client is the setting `partitioner=murmur2_random`."),
      note("Agree on the rule for partitions as part of the topic, next to the key and the format."),
      heading("A name for the producer"),
      text("Give each program a `client.id`, such as `rides-app`. It appears in the logs of the broker, in measurements and in quota rules. Without it you see `producer-1` from twenty programs."),
      heading("In tests and scripts"),
      text("A broker in a container needs some seconds until it answers. Do not add a fixed pause. Ask a harmless question in a loop, for example for the list of topics, with a short timeout, until it succeeds or a minute has passed."),
    ],
    check: {
      question: "`send` returns a future that fails with a timeout after two minutes. What do you know for certain?",
      options: ["The record was not stored", "The record was stored exactly once", "No confirmation came in time, and the record may or may not be stored", "The broker has deleted the topic"],
      answer: 2,
      why: "The answer may have been lost after the broker stored the record. Only an identifier in the record, or a look into the topic, can tell.",
    },
  },
  {
    slug: "consumer-settings-in-depth",
    title: "Consumer settings: fetching and starting points",
    summary: "Tune how much is fetched, understand where a consumer starts, and avoid silent gaps.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A consumer looks passive, but it has settings that decide between fast and slow, and between complete and silently incomplete."),
      heading("How records reach you"),
      text("The consumer asks the brokers for data and keeps the answers in its own memory. `poll` hands out records from this memory. While your program works, the next answers already arrive in the background."),
      text("So two kinds of limits exist: how much travels over the network, and how much one `poll` returns."),
      heading("Limits for the network"),
      list(
        "`fetch.min.bytes`, default 1: the broker answers as soon as it has at least this much.",
        "`fetch.max.wait.ms`, default 500: but it waits no longer than this.",
        "`max.partition.fetch.bytes`, default 1 MB: at most this much for one partition in one answer.",
        "`fetch.max.bytes`, default 50 MB: at most this much for one answer.",
      ),
      text("With the defaults, a single waiting record is sent at once. That is good for speed and costs many small requests when a topic has a thin flow of records. If a second of delay does not matter, 50,000 bytes and 500 ms save much work on both sides."),
      text("The upper limits are soft. If a single batch is larger, it is sent anyway, because otherwise the consumer could never get past it."),
      heading("The limit for one poll"),
      text("`max.poll.records`, default 500, is a limit inside the client only. A smaller number changes nothing in the network. The rest simply waits in memory for the next call."),
      text("What it does change is the time between two calls. This time has a limit, `max.poll.interval.ms`, five minutes by default. If 500 records need one second each, you need more than eight minutes, and the group believes that you have stopped. Then use fewer records for each call."),
      code("A simple check", `
records per poll  x  slowest time per record  <  max.poll.interval.ms
100               x  2 s                      =  200 s   <  300 s     fine`),
      heading("Where does a consumer start?"),
      text("If the group has a saved position, the consumer starts there. If not, or if the position no longer exists, `auto.offset.reset` decides."),
      list(
        "`latest`, the default: at the end. Only new records are seen.",
        "`earliest`: at the oldest record that is still there.",
        "`by_duration:PT24H`: at the point 24 hours ago. This is new since version 4.0.",
        "`none`: throw an error and let the program decide.",
      ),
      text("There are three situations in which this happens, and they feel very different."),
      steps(
        "A new group. This is the case that everybody thinks of.",
        "The saved position has expired, because the group was empty for more than seven days.",
        "The position points to records that were deleted. The group was slower than the time for which the topic keeps its records.",
      ),
      text("In the second and third case, `latest` jumps over everything that is still there. No error, no line in your business log, only missing invoices. With `earliest`, the consumer reads some records again, which a careful program can bear."),
      note("For data that matters, use `earliest` or `none`. Choose `latest` only if old records are worthless, for example for a live map."),
      text("There is one more surprise with `latest`. A record that is written between the start of your program and its first position is not seen. Tests that send a record right after the start of the consumer fail now and then for this reason."),
      heading("The signs of life"),
      text("Two clocks watch each member."),
      list(
        "A background thread sends a heartbeat every few seconds. If it stops for 45 seconds, the member counts as dead. This catches crashed processes and broken networks.",
        "The time between two calls of `poll`. This catches a program that is alive but stuck.",
      ),
      text("With the older group protocol you set the first clock in the client, with `session.timeout.ms` and `heartbeat.interval.ms`. With the new one the broker decides for all members, and the client settings do not apply. The lesson about groups explains both."),
      text("Before version 3.0 the default of the first clock was 10 seconds. If old notes speak of frequent rebalances after short pauses, this was often the reason."),
      heading("Automatic or manual commit"),
      text("The default commits automatically inside `poll`, at most every five seconds. This is correct if you finish all records in the same thread before you call `poll` again."),
      text("Switch it off if you use other threads, if you store positions in your own database, or if you want to commit in the middle of a long list."),
      text("`commitSync` waits for the answer and repeats if needed. `commitAsync` does not wait and does not repeat, because a late repeat could overwrite a newer position. A common mix is `commitAsync` during work and one `commitSync` before closing."),
      heading("Reading only finished transactions"),
      text("`isolation.level` is `read_uncommitted` by default. The consumer then also gets records of transactions that were cancelled. If a writer uses transactions, set `read_committed`. The last lesson shows this in detail."),
      heading("One thread, one consumer"),
      text("A consumer must be used by one thread only. A second thread gets a `ConcurrentModificationException`. The one exception is `wakeup()`, which another thread may call to end a waiting `poll`, for example when the program shuts down."),
      code("A clean end", `
Runtime.getRuntime().addShutdownHook(new Thread(() -> {
    consumer.wakeup();
    waitUntil(loopHasEnded);
}));
try {
    while (true) handle(consumer.poll(Duration.ofSeconds(1)));
} catch (WakeupException e) {
    // expected when the program ends
} finally {
    consumer.close();
}`),
      text("`close()` tells the group that this member leaves. Without it, the others wait until the heartbeat clock runs out."),
    ],
    check: {
      question: "A group was stopped for two weeks. The topic keeps its records for 30 days, and the consumer uses default settings. What happens at the restart?",
      options: ["It continues where it stopped, because the records are still there", "It starts at the end, and two weeks of records are skipped without an error", "It starts at the oldest record of the topic", "It refuses to start and prints an error"],
      answer: 1,
      why: "After seven days without members, the saved position is deleted. Then the default `latest` decides. Keep positions longer or use `earliest`.",
    },
  },
  {
    slug: "settings-that-cannot-be-misspelled",
    title: "Client settings that cannot go wrong silently",
    summary: "Find out what Kafka checks and what it only mentions in the log, and build a small safe class for settings.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Most examples pass settings as a map from text to anything. This is short, and it hides mistakes. This lesson shows which mistakes, and a small class that finds them."),
      heading("Three kinds of mistakes"),
      text("I tried them with the Java client 4.4."),
      list(
        "A wrong type or a value that is not allowed: an error at the start. Good.",
        "Two settings that do not fit together: mostly an error at the start. Good.",
        "A name that does not exist, such as `linger.msec`: at most a line in the log about an unknown setting. The producer starts and uses the default. Bad.",
      ),
      text("In my own test, the log level was set to warnings, and I saw nothing at all. A program can run for years with a \"tuned\" value that never had an effect."),
      text("There is a fourth kind. `acks=1` is allowed, but it switches off the protection against doubles without a word. Each value is correct, and the result is not what you expected."),
      heading("First step: use the constants"),
      text("Each client class has a list of constants, for example `ProducerConfig.LINGER_MS_CONFIG`. The compiler finds a wrong constant, and the editor shows the text about it. This removes most mistakes of the third kind."),
      text("It does not help with values, and nobody stops you from using a constant of the consumer for the producer. It also does not help if settings come from a file."),
      heading("Second step: a class that checks"),
      text("The Kafka classes can tell you all their names. So check against this list."),
      code("A builder for producer settings", `
final class ProducerSettings {
    private final Map<String, Object> values = new TreeMap<>();

    ProducerSettings(String bootstrapServers, String clientId) {
        set(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        set(ProducerConfig.CLIENT_ID_CONFIG, clientId);
        set(ProducerConfig.ACKS_CONFIG, "all");
        set(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
    }

    ProducerSettings giveUpAfter(Duration total) {
        return set(ProducerConfig.DELIVERY_TIMEOUT_MS_CONFIG,
                   Math.toIntExact(total.toMillis()));
    }

    ProducerSettings set(String name, Object value) {
        if (!ProducerConfig.configNames().contains(name))
            throw new IllegalArgumentException("unknown producer setting: " + name);
        if (values.putIfAbsent(name, value) != null)
            throw new IllegalArgumentException("set twice: " + name);
        return this;
    }

    Map<String, Object> asMap() { return Map.copyOf(values); }
}`),
      text("Four ideas are inside."),
      list(
        "What every producer needs is in the constructor. Nobody can forget the address or the name.",
        "The two values for safety are written down, although they are the defaults. If somebody later adds `acks=1`, the class refuses it: `set twice: acks`.",
        "Times are given as `Duration`. Nobody has to guess if 45 means seconds or milliseconds.",
        "The general method `set` stays open for rare settings, but it checks the name.",
      ),
      code("How it is used", `
var settings = new ProducerSettings("kafka1:9092,kafka2:9092", "rides-app")
        .giveUpAfter(Duration.ofSeconds(45))
        .set(ProducerConfig.COMPRESSION_TYPE_CONFIG, "lz4");`),
      heading("Unknown names are sometimes wanted"),
      text("An interceptor or a serializer of your own may read its own settings from the same map. Kafka hands the whole map to such classes, and this is the reason why it does not refuse unknown names."),
      text("If you need this, add a second method, `setOwn(name, value)`, and require a prefix such as `rides.`. Then a wrong Kafka name cannot hide among your own."),
      heading("Test the settings, not only the class"),
      text("Build the real client once in a test, with an address where nobody listens. Creating a producer does not need a broker. All checks of values and combinations run in the constructor."),
      code("A test without a broker", `
@Test void settingsFitTogether() {
    var map = new HashMap<>(settings.asMap());
    map.put("bootstrap.servers", "localhost:1");
    new KafkaProducer<>(map, new StringSerializer(), new StringSerializer())
        .close(Duration.ZERO);
}`),
      text("With a limit of 30 seconds, this test finds the mistake from the lesson about the producer: the delivery time must not be shorter than one full try."),
      heading("Where the values come from"),
      text("Addresses, names and passwords differ between test and production. They belong into the environment or into a secret store, not into the class. Values such as `acks` do not differ. Keep them in the code, so that a changed environment cannot switch off the safety."),
      text("A framework such as Spring Boot gives you typed settings for the common names and a free map for the rest. Mistakes in this free part stay as silent as before. A test that compares the names with `configNames()` is worth its five lines there too."),
      note("At the start, the client writes all its settings into the log at level INFO. Keep this output. In a search for a fault, it is the proof of what was really used. Passwords are shown as hidden."),
    ],
    check: {
      question: "A producer starts without errors with `linger.msec=20`. What is the linger time?",
      options: ["20 ms, because Kafka accepts small spelling differences", "0 ms, because the setting is wrong", "5 ms, the default, because the unknown name has no effect", "The producer cannot send any records"],
      answer: 2,
      why: "The client ignores names that it does not know. A check against `ProducerConfig.configNames()` makes the mistake visible.",
    },
  },
  {
    slug: "batches-and-compression-measured",
    title: "Batches and compression, measured",
    summary: "See with real numbers why small batches cost space and time, and when compression pays off.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Kafka is fast for simple reasons: it writes to the end of files, and it handles records in groups. This lesson measures the second reason."),
      heading("Why files are fast enough"),
      text("A disk is slow if it must jump. It is fast if it reads or writes one long piece. A partition only grows at the end, and most readers read near the end one record after the other. So Kafka mostly avoids jumps."),
      text("The operating system also keeps the last written parts of files in memory. A reader that is close to the end gets its data from there, and the disk is not even asked."),
      text("What remains expensive is everything that happens once for each request: a trip over the network, a header, a check, an answer. If you send 100 records in one request, these costs are shared by 100."),
      heading("The batch"),
      text("The producer collects records for the same partition. This package is called a batch. The broker stores the batch as it is and sends it to readers as it is. It is not taken apart on the way. So one decision in the producer helps the network, the disk, the copies and the readers."),
      list(
        "`batch.size`: the largest size, 16 KB by default.",
        "`linger.ms`: how long the producer waits for more records, 5 ms by default.",
      ),
      text("The first limit that is reached sends the batch. Under high load, batches fill at once, and the waiting time plays no role. Under low load, each record waits 5 ms, which nobody notices."),
      heading("The measurement"),
      text("I sent 20,000 rides as JSON, about 120 bytes each, at a moderate speed to a test cluster on one machine. All values are from this run. Yours will differ, but the pattern will be similar."),
      code("No compression, different waiting times", `
linger.ms   records per request   average batch   bytes on disk
0                   41               5,375 B        2,628,215
5                  121              15,849 B        2,615,136
50                 125              16,344 B        2,615,058`),
      text("A wait of 5 ms gave three times as many records in each request. 50 ms gave nearly nothing more, because the batches were already full. This is why the default was changed from 0 to 5 in version 4.0."),
      heading("Compression works on the whole batch"),
      text("JSON repeats itself. Each ride contains the words \"station\", \"minutes\" and \"battery\". One record alone offers little to save. A batch of 150 rides repeats each word 150 times, and a compressor writes it only once."),
      code("With linger.ms = 50", `
method     bytes on disk    share of the original
none         2,615,058          100 %
lz4            872,313           33 %
snappy         846,930           32 %
gzip           516,124           20 %
zstd           486,182           19 %`),
      text("And the influence of the batch size, with the best method of this test:"),
      code("zstd with different waiting times", `
linger.ms = 0     517,310 bytes     68 records per request
linger.ms = 5     488,645 bytes    167 records per request`),
      text("The waiting time makes only a small difference here, because even the smaller batches hold dozens of similar records. If your topic gets one record per second, compression brings nearly nothing."),
      heading("Which method?"),
      list(
        "`lz4` and `snappy`: little work for the processor, medium result. A safe first choice.",
        "`zstd`: a better result for somewhat more work. Often the best choice for JSON.",
        "`gzip`: a similar result, but usually more work. Choose it if an old client in another language knows nothing else.",
      ),
      text("Since version 3.8 you can also set a level for `gzip`, `lz4` and `zstd`, for example `compression.zstd.level`. Measure with your own data before you change it."),
      text("Do not compress what is already compressed, such as pictures. And encrypted values cannot be compressed, because good encryption looks like random bytes. If you encrypt values yourself, compress them before that."),
      heading("Who does the work"),
      text("The producer compresses and the consumer unpacks. The broker stores the packed batch. So the servers have less to do, and the clients a little more."),
      text("The topic also has a setting `compression.type`. Its default is `producer`: keep what the producer sent. If you set another method there, the broker must unpack each batch and pack it again. This costs processor time on the server, where it hurts most."),
      text("The names differ in one point. No compression is called `none` in the producer and `uncompressed` in the topic."),
      note("Before you switch on a method, check that every reader knows it. A reader without support for `zstd` gets an error and not a slower answer."),
      heading("Larger batches"),
      text("When many records flow, larger batches help, for example 64 KB or 128 KB with a wait of 10 or 20 ms. Two limits come next."),
      list(
        "Each partition with open records reserves a whole batch of memory. With 200 partitions and 128 KB, that is 25 MB of the 32 MB.",
        "The largest request is `max.request.size`, 1 MB by default. The topic has its own limit, `max.message.bytes`, also about 1 MB. It counts for the compressed batch.",
      ),
      text("For single large objects, do not raise all limits. Store the file somewhere else and send its address."),
      heading("How to see it in your own system"),
      text("The producer measures itself. The numbers `batch-size-avg`, `records-per-request-avg` and `compression-rate-avg` tell you if batches fill. The Kafka tools contain a test program that needs no code of yours."),
      code("A quick load test", `
./kafka-producer-perf-test.sh --topic load --num-records 100000 \\
  --record-size 200 --throughput -1 --bootstrap-server localhost:9092 \\
  --command-property linger.ms=5 --command-property compression.type=lz4`),
      text("Its built-in records are not your data. For a decision about compression, feed it a file with real records through `--payload-file`."),
    ],
    check: {
      question: "Why does compression bring more with full batches than with single records?",
      options: ["Because the broker compresses each record a second time", "Because single records may not be compressed", "Because the words that repeat in many records are stored only once per batch", "Because the consumer skips the headers"],
      answer: 2,
      why: "The method looks for repeats inside one batch. A single short ride has few. A hundred similar rides have many.",
    },
  },
  {
    slug: "copies-and-acknowledgements",
    title: "Copies, leaders and what an answer promises",
    summary: "Follow a broker failure step by step and see what `acks`, in-sync replicas and the minimum really mean.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A broker will fail one day. This lesson shows what is lost then, which is nothing if three settings fit together. I tried all of it on a cluster with three nodes."),
      heading("Leader and followers"),
      text("Each partition has several copies, called replicas, on different brokers. One of them is the leader. It takes all writes and usually serves the reads. The others are followers. They fetch new records from the leader, much like a consumer does."),
      code("A partition with three copies", `
Topic: payments  Partition: 0  Leader: 1  Replicas: 1,2,3  Isr: 1,2,3`),
      text("Broker 1 leads. The copies are on 1, 2 and 3. The word `Isr` means in-sync replicas: the copies that are up to date, with the leader itself included."),
      text("A follower falls out of this list if it has not caught up for 30 seconds. The setting is `replica.lag.time.max.ms`. When it has caught up, it comes back by itself."),
      heading("What the producer waits for"),
      list(
        "`acks=0`: for nothing. The producer does not even learn if the broker was there.",
        "`acks=1`: until the leader has the record. If the leader dies a moment later, the record is gone although you got a yes.",
        "`acks=all`, the default: until all in-sync replicas have it.",
      ),
      text("Look closely at the last point. \"All\" means all that are in sync at this moment. If two of three brokers are down, \"all\" is the leader alone, and `acks=all` promises no more than `acks=1`."),
      heading("The minimum"),
      text("The topic setting `min.insync.replicas` closes this gap. It says how many in-sync replicas must exist, or the leader refuses writes with `acks=all`. Its default is 1, which protects nothing."),
      text("The common rule: three copies, a minimum of 2, `acks=all`. Then one broker may fail and everything goes on. If two fail, writing stops, but no confirmed record is lost."),
      code("Create a topic for important data", `
./kafka-topics.sh --bootstrap-server localhost:9092 --create --topic payments \\
  --partitions 6 --replication-factor 3 --config min.insync.replicas=2`),
      text("A minimum equal to the number of copies is a mistake: each failure and each restart stops the writes. I created a topic with two copies and a minimum of 2 and stopped one broker:"),
      code("Two copies, minimum 2, one broker down", `
Leader: 1  Replicas: 1,3  Isr: 1
NotEnoughReplicasException: Messages are rejected since there are fewer
in-sync replicas than required.`),
      text("At the same time, `payments` with three copies took records as before."),
      note("The answer to a write does not mean that the data is on a disk. It means that enough brokers have it, perhaps only in memory. Brokers must therefore not share one power line."),
      heading("A leader dies"),
      text("I killed the leader of `payments` without a warning. A few seconds later:"),
      code("Before, after, and when broker 1 was back", `
Leader: 1  Replicas: 1,2,3  Isr: 1,2,3
Leader: 2  Replicas: 1,2,3  Isr: 2,3
Leader: 2  Replicas: 1,2,3  Isr: 1,2,3`),
      text("The controller chose the next in-sync replica in the order of the list. Producers got an error, asked for new metadata and went on with broker 2. After its restart, broker 1 fetched what it had missed and joined the in-sync list again."),
      text("But broker 2 stayed the leader. The first broker in the list is only the preferred one. The controller checks every five minutes if the load is uneven and moves leaders back. You can also ask for it:"),
      code("Back to the preferred leader", `
./kafka-leader-election.sh --bootstrap-server localhost:9092 \\
  --election-type preferred --topic payments --partition 0`),
      heading("When no in-sync copy is left"),
      text("Suppose the in-sync copies die one after the other. The last one to die has records that the others may lack. Now an old copy comes back first. May it lead?"),
      text("By default no. The partition waits. If you set `unclean.leader.election.enable=true`, the old copy becomes the leader, and all confirmed records that it lacks are lost for ever. Use this only for data where a gap is better than a pause."),
      text("Newer clusters have a better way to help here. The controller remembers copies that left the in-sync list but are still guaranteed to have all confirmed records. They are called eligible leader replicas, and `--describe` shows them as `Elr`. In my test with one copy only, a stopped broker gave `Leader: none ... Elr: 3`: the cluster knew who may lead as soon as it is back. New clusters since version 4.1 have this switched on."),
      heading("Move or add copies"),
      text("The number of copies can be changed later. You write down which brokers each partition should have."),
      code("From one copy to three", `
echo '{"version":1,"partitions":[
 {"topic":"onecopy","partition":0,"replicas":[2,3,1]}]}' > plan.json
./kafka-reassign-partitions.sh --bootstrap-server localhost:9092 \\
  --reassignment-json-file plan.json --execute --throttle 20000000
./kafka-reassign-partitions.sh --bootstrap-server localhost:9092 \\
  --reassignment-json-file plan.json --verify`),
      list(
        "`--execute` prints the old state first. Save it as the way back.",
        "`--throttle` limits the copying to 20 MB per second here, so that normal traffic is not disturbed.",
        "`--verify` does two things: it shows if the work is finished, and it removes the limit. If you forget it, the limit stays, and followers may fall behind months later.",
      ),
      text("You need the same tool after adding a broker. A new broker gets only new partitions by itself. The old ones stay where they are until you move them. Before you remove a broker, move its partitions away."),
      heading("What to watch"),
      code("Partitions with missing copies", `
./kafka-topics.sh --bootstrap-server localhost:9092 \\
  --describe --under-replicated-partitions
./kafka-topics.sh --bootstrap-server localhost:9092 \\
  --describe --under-min-isr-partitions`),
      text("Both lists should be empty. An entry in the first is a warning. An entry in the second means that writers get errors now."),
    ],
    check: {
      question: "A topic has three copies, `min.insync.replicas=1`, and the producer uses `acks=all`. Two brokers are down. The producer gets a yes, and then the last broker loses its disk. Is the record safe?",
      options: ["Yes, `acks=all` means that three brokers had it", "Yes, because the other two brokers get it when they return", "No, only one copy existed, because \"all\" means all in-sync replicas at this moment", "No, because `acks=all` works only with two copies"],
      answer: 2,
      why: "With one in-sync replica, the leader alone confirms. A minimum of 2 would have refused the write, and the producer would have kept the record.",
    },
  },
  {
    slug: "segments-retention-and-compaction",
    title: "How long records stay: segments, retention, compaction",
    summary: "Look into the files of a partition, delete old records on purpose, and keep only the last state for each key.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A topic would fill every disk if nothing were removed. Kafka has two ways to remove records. Both work on files and not on single records, and that explains their strange moments."),
      heading("A partition is a row of files"),
      text("In the folder of a partition, the records are divided into segments. A segment is a file with a part of the log. Its name is the offset of its first record."),
      code("A partition with two segments", `
00000000000000000000.log         records 0 to 9
00000000000000000000.index       offset -> place in the file
00000000000000000000.timeindex   time -> offset
00000000000000000010.log         records from 10 on, still growing`),
      text("Only the last segment is written to. It is called the active segment. Kafka starts a new one when the active one reaches 1 GB (`segment.bytes`) or is 7 days old (`segment.ms`)."),
      text("To find offset 7, Kafka picks the right file by its name, looks up a near place in the index, and reads on from there. The index does not know every record, only one entry for about every 4 KB. So it stays small."),
      text("The time index does the same for a time. The tool that moves a group to ten o'clock uses it."),
      heading("Deleting by age or size"),
      text("This is the default way, `cleanup.policy=delete`."),
      list(
        "`retention.ms`: how long, 7 days by default.",
        "`retention.bytes`: how much for each partition. By default there is no limit.",
      ),
      text("Whichever limit is reached first counts. Note \"for each partition\": 10 GB with 12 partitions and 3 copies is 360 GB on the disks."),
      text("Kafka deletes whole segments. A segment may go only when its newest record is too old. So records often live longer than you think."),
      code("Retention of 5 days, new segment after 2 days", `
day 0      first record goes into a segment
day 2      the segment is closed
day 7      its newest record is now 5 days old: delete
the first record lived 7 days, not 5`),
      text("If you must delete personal data after 30 days, choose both values so that their sum is below 30, and add a margin for the check, which runs every five minutes."),
      note("If a topic keeps less than a reader may be away, records are lost for this reader. A retention of 24 hours does not survive a weekend."),
      heading("Keeping the last state"),
      text("For some topics, age is the wrong rule. Take a topic `bike-status`. The map wants to know the last state of each bike, no matter if that is from today or from last year. Older states of the same bike are useless."),
      text("This is called compaction: for each key, Kafka keeps at least the newest record. The policy is `cleanup.policy=compact`. I tried it with settings that make it happen within seconds."),
      code("Written: six records, later one more", `
0 bike-7 free     1 bike-9 free     2 bike-7 rented
3 bike-7 free     4 bike-9 broken   5 bike-4 free     6 bike-1 free`),
      code("Read again after the cleaning", `
3 bike-7 free
4 bike-9 broken
5 bike-4 free
6 bike-1 free`),
      text("Three things are important."),
      list(
        "Offsets do not change. 0, 1 and 2 are simply missing now.",
        "The order stays.",
        "\"At least the newest\" is the promise. A reader may see older states too, because the active segment is never cleaned. So a reader must accept several records for one key.",
      ),
      heading("Deleting a key"),
      text("How does a bike disappear that was sold? You write a record with the key and the value `null`. This is called a tombstone. After the cleaning, all older records of `bike-9` were gone, and only the tombstone was left. After a further time, it goes away too."),
      text("The time is `delete.retention.ms`, 24 hours by default. It gives readers the chance to see the deletion. A reader that is behind for longer than this may keep the bike for ever, because it never learns that it is gone."),
      heading("The right content for such a topic"),
      text("Each record must contain the whole state. \"Battery now 80 percent\" alone is not enough. If the record before it is cleaned away, the reader does not know at which station the bike stands."),
      text("A key is required. A compacted topic refuses records without one."),
      text("A program that starts builds its table in one run: read from the beginning to the current end, set the value for each key, and remove keys with `null`. Then it follows the new records in the same way."),
      heading("When does the cleaning run?"),
      list(
        "Only closed segments are cleaned. A topic with little traffic can wait 7 days for the end of its active segment.",
        "A background thread takes the partition with the largest share of new, uncleaned data. The share must be above `min.cleanable.dirty.ratio`, 0.5 by default.",
        "`max.compaction.lag.ms` forces a cleaning after a certain time, `min.compaction.lag.ms` prevents it for new records.",
      ),
      text("So compaction saves space, but it is no clock. If the law demands that a person's data is gone by a certain day, set `max.compaction.lag.ms` and test it."),
      text("Both ways can be combined with `cleanup.policy=compact,delete`: the last state for each key, but nothing older than the retention."),
      heading("Old advice about test settings"),
      text("Many examples make segments of a few bytes, so that something happens at once. Since version 4.0, `segment.bytes` must be at least 1 MB. For a test, use a short `segment.ms` such as 2000 and write one more record afterwards. The new record closes the old segment."),
    ],
    check: {
      question: "A compacted topic has the key `bike-7` ten times in a closed segment and once in the active one. What can a reader get after the cleaning?",
      options: ["Exactly one record for `bike-7`, always", "At least the newest record, and possibly an older one as well", "No record, because the active segment was not cleaned", "Eleven records, because compaction works only with `null`"],
      answer: 1,
      why: "The cleaning leaves the newest record of the closed part. The one in the active segment comes on top. Readers must treat a later record as a replacement.",
    },
  },
  {
    slug: "groups-old-and-new-protocol",
    title: "How a group shares its partitions, old and new",
    summary: "Understand what happens when members come and go, and switch from the classic to the new group protocol.",
    level: "advanced",
    minutes: 13,
    body: [
      text("When a member joins or leaves, partitions must move. This is called a rebalance. It is normal, but it can be cheap or expensive. Kafka 4 has two protocols for it, and you will meet both."),
      heading("Who leads a group"),
      text("For each group, one broker is the coordinator. It knows the members, takes their signs of life and stores their positions. Which broker it is depends on the group name: its hash picks a partition of the topic `__consumer_offsets`, and the leader of that partition does the job."),
      text("So the name of a group is more than a label. A rebalance of one group never disturbs another one."),
      heading("The classic protocol"),
      text("It is still the default of the Java client in 4.4. The calculation happens in the clients."),
      steps(
        "A change is seen. All members are asked to join again.",
        "The coordinator waits until everyone has answered, and makes one member the group leader.",
        "This member calculates who gets what and sends the plan to the coordinator.",
        "The coordinator hands each member its part.",
      ),
      text("The slowest member decides how long this takes. In the oldest form, everyone gives back everything first, and nobody works during the time. This is called stop the world."),
      text("The better form is called cooperative. Members keep their partitions and give back only those that must move. The price is a second round."),
      heading("Rules for sharing"),
      text("The setting `partition.assignment.strategy` names the rule. I gave a topic with 8 partitions to a group that grew from 1 to 4 members and counted the partitions that got a new owner."),
      code("Partitions that moved", `
rule                    1 to 2   2 to 3   3 to 4
range                     4        3        5
round robin               4        4        5
cooperative sticky        4        2        2`),
      list(
        "Range: divides each topic by itself. With four topics of two partitions each and three members, the third member got nothing at all, because each topic began again with the first member.",
        "Round robin: spreads evenly over all topics, but moves much.",
        "Cooperative sticky: evenly, and everyone keeps as much as possible.",
      ),
      text("The default list contains range and cooperative sticky, and range is used first. To change to the better rule, set the list to cooperative sticky alone and restart the members one after the other. This works because all members already know both rules."),
      text("Moving a partition is expensive when the member keeps something for it, such as a cache or an open file. For a program without memory, the rule hardly matters."),
      text("Range has one real use: a program that joins two topics by key needs partition 3 of both in the same member."),
      heading("The new protocol"),
      text("Since version 4.0 the calculation can happen in the broker. You switch it on in the consumer:"),
      code("One line in the consumer", `
group.protocol=consumer`),
      text("Each member talks only to the coordinator, through its heartbeat. There it hears \"give back partition 4\" or \"take partition 7\". No member waits for all others, and there is no moment when everybody stops."),
      text("Some settings of the client no longer count, because the broker decides:"),
      list(
        "`partition.assignment.strategy`: the broker offers `uniform`, the default, and `range`. A client may ask for one with `group.remote.assignor`.",
        "`session.timeout.ms` and `heartbeat.interval.ms`: now `group.consumer.session.timeout.ms`, 45 seconds, and `group.consumer.heartbeat.interval.ms`, 5 seconds, on the broker.",
      ),
      text("If you set the old names together with the new protocol, the consumer does not start: \"session.timeout.ms cannot be set when group.protocol=CONSUMER\"."),
      code("Two members in the new protocol, shortened", `
GROUP  CLIENT-ID         #PARTITIONS  CURRENT-EPOCH  CURRENT-ASSIGNMENT
gm     console-consumer  1            3              rides:2
gm     console-consumer  2            3              rides:0,1`),
      text("The epoch is a counter for the state of the group. A member with an old number can no longer save positions."),
      heading("Switching a running group"),
      text("You can restart the members one after the other with the new line. When the first new member joins, the coordinator changes the group and serves both kinds until the last old member is gone. The way back works in the same way. A rule of your own, written as a class in the client, does not work any more. That is the main reason to stay with the old protocol for now."),
      text("There is a proposal to make the new protocol the default in version 5.0. It was still under discussion when this lesson was written. For new programs, start with the new protocol."),
      heading("React to a move"),
      text("A listener tells you about the changes."),
      list(
        "`onPartitionsAssigned`: these partitions are new for you. Load what you need.",
        "`onPartitionsRevoked`: you must give these back. You still own them during this call. Finish, save positions, close files.",
        "`onPartitionsLost`: these are already gone, and somebody else may be working on them. Do not save anything, only clean up.",
      ),
      text("If you do not write the third method, it calls the second. Then your program tries to save positions that it no longer owns. So write it."),
      text("With cooperative sharing and with the new protocol, `onPartitionsAssigned` gets only the partitions that were added, not the full list. Code that clears everything there is wrong."),
      heading("Members with a fixed name"),
      text("During an update, each member stops and starts again within seconds. Two moves of partitions for each of them are wasted work."),
      text("Give each instance a fixed name with `group.instance.id`, for example `billing-0` and `billing-1`. Kafka then keeps its partitions reserved after a stop until the time for signs of life runs out. If the instance is back before that, nothing moves."),
      list(
        "The time must be longer than a restart.",
        "After a real crash, the partitions also wait for this long.",
        "Two instances with the same name are a mistake. With the classic protocol, the older one is thrown out with a `FencedInstanceIdException`. With the new one, the newer is refused with an `UnreleasedInstanceIdException`.",
        "If you reduce the number of instances for good, the partitions of the missing one wait too.",
      ),
      note("A group that rebalances every few minutes is ill. Mostly a member needs too long between two calls of `poll`. Look there first, and not at the protocol."),
    ],
    check: {
      question: "A group uses the new protocol. A colleague sets `session.timeout.ms=10000` in the client to find crashed members faster. What is the right advice?",
      options: ["It works, but only for this one member", "The broker sets this time for the group now, so the setting belongs there", "Increase the number of partitions", "Use the range rule, because it finds crashes faster"],
      answer: 1,
      why: "In the new protocol, the client does not control the time for signs of life. The group's own setting is `consumer.session.timeout.ms`. By default the broker allows only 45 to 60 seconds. For 10 seconds, its lower limit `group.consumer.min.session.timeout.ms` must be changed first.",
    },
  },
  {
    slug: "slow-consumers-and-zombies",
    title: "Slow consumers and zombies",
    summary: "See what happens when a record takes too long, and stop a replaced member from doing harm.",
    level: "advanced",
    minutes: 14,
    body: [
      text("A consumer that needs too long is declared dead, but it does not know this and goes on. Such a process is called a zombie. This lesson shows one in action and how to live with it."),
      heading("The experiment"),
      text("Consumer A gets a record and works on it for 20 seconds. The limit between two calls of `poll` is set to 5 seconds. Consumer B waits in the same group. This is the log, with seconds in front."),
      code("Classic protocol", `
 4.1  A starts bike-7
 9.2  B gets the partition, starts bike-7
 9.2  B is done and commits
24.1  A is done
24.1  A: CommitFailedException
24.1  A: partitions lost`),
      code("New protocol", `
32.9  A starts bike-7
46.7  B gets the partition, starts bike-7
46.8  B is done and commits
52.9  A is done
52.9  A: CommitFailedException`),
      text("In both cases the work for bike 7 was done twice, and for some seconds both worked at the same time. In my run, the new protocol gave the partition away later than the classic one. So do not build on an exact moment."),
      text("The usual sentence \"a partition has only one consumer in a group\" is true for the plan of the group. It is not true for the work."),
      heading("First, avoid it"),
      text("The limit is `max.poll.interval.ms`, five minutes by default. The time between two calls is the number of records times the time for each."),
      list(
        "Return fewer records per call with `max.poll.records`.",
        "Give every outside call a time limit of its own. A web request that waits for ever is the most common reason.",
        "Raise the limit only if single records really need long. The price: a program that is truly stuck is found later.",
      ),
      heading("Fetch and work in two threads"),
      text("If records need long, let one thread call `poll` and another one work. The poll thread stays alive and never exceeds the limit. Kafka's consumer may only be used by one thread, so the worker must not touch it."),
      text("The method `pause` helps here: a paused partition gives no records, but `poll` still counts as a sign of life."),
      code("The step that the poll thread repeats", `
void step(Consumer<ConsumerRecord<String, String>> work) {
    var records = consumer.poll(Duration.ofMillis(100));
    for (var tp : records.partitions()) {
        consumer.pause(List.of(tp));              // no more until this batch is done
        var batch = records.records(tp);
        running.put(tp, worker.submit(() -> {
            for (var r : batch) {
                work.accept(r);
                done.put(tp, new OffsetAndMetadata(r.offset() + 1));
            }
        }));
    }
    running.entrySet().removeIf(e -> {
        if (!e.getValue().isDone()) return false;
        if (e.getValue().state() == Future.State.FAILED)
            throw new IllegalStateException(e.getValue().exceptionNow());
        consumer.resume(List.of(e.getKey()));
        return true;
    });
    if (!done.isEmpty()) {
        var ready = Map.copyOf(done);
        consumer.commitSync(ready);
        ready.forEach(done::remove);              // keep entries that grew meanwhile
    }
}`),
      text("`done` is a `ConcurrentHashMap`, because two threads use it. The worker only notes finished offsets. The poll thread saves them."),
      text("I ran it with 38 records of 200 ms each and a limit of only 2 seconds. The batch took almost 8 seconds, and no rebalance happened."),
      text("What is missing for real use: when a partition is revoked, wait shortly for its worker, save its last position and forget its entries."),
      text("A simple queue between the threads has a trap. If the queue is full and the poll thread waits for a free place, it does not call `poll`, and you are back at the start. `pause` avoids this."),
      heading("A record that never works"),
      text("Some records need too long each time. You have these choices."),
      list(
        "Wait without limit: the order is kept, and one record stops the partition.",
        "Set a deadline of your own below the limit of Kafka, and put the record aside when it is reached.",
        "Put it into a second topic with a counter, try again later, and give up after some attempts.",
      ),
      text("The second and third way break the order for this key. If \"locked\" is put aside and \"unlocked\" goes on, the state is wrong. Then put aside all later records of this key too."),
      text("A retry topic must belong to one group only. If billing writes a failed record back into the common topic, the map sees the ride twice."),
      heading("Stop the zombie"),
      text("Kafka refuses the zombie's commit. It cannot refuse its writes to your database or its calls to a payment provider. The protection must stand where the effect happens."),
      text("The best place is a database transaction. The lesson about doing work once showed the update with `next_offset <= ?`. The second worker finds that the position has moved on and changes nothing."),
      text("If the effect is somewhere else, people use a lock in a third system: take the lock for bike 7, check if the work is done, do it, note it, release the lock. A lock alone is not enough. Locks run out, and a process can stop for a long time between \"I have the lock\" and \"I write\"."),
      text("So give a growing number with each lock. The place that stores the result remembers the highest number and refuses lower ones. This is called fencing. A zombie comes with an old number and is sent away."),
      code("The storage refuses old numbers", `
A gets lock, number 33
A stops for a minute, the lock runs out
B gets lock, number 34, writes with 34     accepted
A wakes up, writes with 33                 refused, 34 was seen`),
      heading("A health check for the loop"),
      text("A process can answer \"I am alive\" while its loop is stuck. So let the loop note the time of its last `poll`. The health address answers with an error if this time is too long ago. The platform then restarts the process, and the zombie is gone."),
      text("The limit of the health check should be a little shorter than `max.poll.interval.ms`. Do not make it too short, or a slow moment ends in a chain of restarts."),
      note("If a member finds a record that is already done, it should simply go on with the next. Leaving the group at this point only causes one more rebalance."),
    ],
    check: {
      question: "A consumer gets a `CommitFailedException` after ten minutes of work on a batch. What is true about the batch?",
      options: ["It was not handled, because the commit failed", "Kafka has undone all changes of the consumer", "The work was done here and is probably done again by another member", "The records are deleted from the topic"],
      answer: 2,
      why: "Only the saving of the position was refused. The partition has a new owner, and it started at the last saved position. The effects of both workers remain, unless something stops the second one.",
    },
  },
  {
    slug: "share-groups-as-queues",
    title: "Share groups: Kafka as a work queue",
    summary: "Let many workers take single records from one partition, confirm each one, and collect hopeless ones.",
    level: "advanced",
    minutes: 11,
    body: [
      text("In a normal group, one partition belongs to one member. If one record hangs, all behind it wait. For independent tasks this is a pity. Share groups were made for them. They are ready for production since version 4.2."),
      heading("The difference"),
      code("Two kinds of groups", `
consumer group    partition -> one member, position moves on as one number
share group       record    -> any member, each record is confirmed by itself`),
      text("In a share group, several members read from the same partition at the same time. Each record is lent to one member for some time. So ten workers can share a topic with one partition."),
      text("The price is the order. Two records with the same key can be with two workers at once. Use share groups for tasks that do not depend on each other: send an e-mail, create a preview picture, repair a tyre."),
      heading("The life of a record"),
      steps(
        "A member gets the record. It is locked for this member for 30 seconds.",
        "The member answers, or the lock runs out.",
        "Depending on the answer, the record is done, or it is available again, or it is given up.",
      ),
      text("The answers are:"),
      list(
        "`ACCEPT`: done.",
        "`RELEASE`: not now, give it to somebody else or to me again.",
        "`REJECT`: this record will never work, do not try again.",
        "`RENEW`: I am still working, extend my lock.",
      ),
      text("Kafka counts the deliveries of each record. After 5 of them it gives up. The broker setting is `group.share.delivery.count.limit`."),
      heading("A worker"),
      code("Confirm each record by itself", `
var settings = Map.<String, Object>of(
    "bootstrap.servers", "localhost:9092",
    "group.id", "workshop",
    "share.acknowledgement.mode", "explicit",
    "key.deserializer", StringDeserializer.class,
    "value.deserializer", StringDeserializer.class);

try (var consumer = new KafkaShareConsumer<String, String>(settings)) {
    consumer.subscribe(List.of("repairs"));
    while (running) {
        for (var r : consumer.poll(Duration.ofSeconds(1))) {
            consumer.acknowledge(r, repair(r));   // ACCEPT, RELEASE or REJECT
        }
        consumer.commitSync();
    }
}`),
      text("Note the class: `KafkaShareConsumer`, not `KafkaConsumer`. There are no partitions to assign and no `seek`."),
      text("Without the line for the mode, the consumer works implicitly: the next `poll` confirms everything from the last one. This is short, but it cannot refuse a single record. In explicit mode you must answer for each record before the next `poll`, or it throws an `IllegalStateException`."),
      heading("What happened in my test"),
      text("One partition, eight repairs, two workers. The program released bike 3 each time and rejected bike 5."),
      code("Shortened output", `
Ben offset 1 bike-2 delivery 1 -> accept
Ana offset 0 bike-1 delivery 1 -> accept
Ben offset 2 bike-3 delivery 1 -> release
Ana offset 3 bike-4 delivery 1 -> accept
Ben offset 2 bike-3 delivery 2 -> release
Ana offset 4 bike-5 delivery 1 -> reject
...
Ben offset 2 bike-3 delivery 5 -> release`),
      text("Both workers took records from the same partition. Bike 3 came back five times, while all others went on. In a normal group, bike 3 would have blocked bikes 4 to 8."),
      text("`RELEASE` gives the record back at once. If a service is down for ten minutes, five tries are used up within seconds. Wait a moment before you release, or stop fetching while the service is down."),
      heading("A place for hopeless records"),
      text("Since version 4.4 the broker can write given up records into a dead letter topic. It is switched on for each group by naming the topic."),
      code("Settings of the group", `
./kafka-topics.sh --bootstrap-server localhost:9092 --create \\
  --topic dlq.repairs --partitions 1 \\
  --config errors.deadletterqueue.group.enable=true
./kafka-configs.sh --bootstrap-server localhost:9092 --alter \\
  --entity-type groups --entity-name workshop --add-config \\
  share.auto.offset.reset=earliest,errors.deadletterqueue.topic.name=dlq.repairs`),
      code("What was in the topic afterwards", `
errors.offset=4  delivery.count=1  Offset rejected by client.
errors.offset=2  delivery.count=5  Offset delivery count exceeded the threshold.`),
      text("The details are in the headers of the record. Key and value were empty in my test: by default, only the origin is noted. With `errors.deadletterqueue.copy.record.enable=true` the content is copied too. Otherwise you must fetch the original by topic, partition and offset before its retention ends."),
      text("Clusters that were updated from an older version need the feature `share.version` at level 2 first."),
      heading("Settings that matter"),
      list(
        "`share.auto.offset.reset`: a new share group starts at the end by default. The setting belongs to the group and not to the client.",
        "`share.record.lock.duration.ms`: 30 seconds by default, and by default at most 60. It must be longer than the normal work on what one `poll` returns. A lock begins when the record is fetched, not when you start with it.",
        "`max.poll.records`: by default only a wish, because whole batches are handed out. With `share.acquire.mode=record_limit` it becomes strict. That is right for long tasks.",
      ),
      text("A cluster with fewer than three brokers needs two settings for its internal topic, `share.coordinator.state.topic.replication.factor=1` and `share.coordinator.state.topic.min.isr=1`."),
      heading("Look at the group"),
      code("State of a share group", `
./kafka-share-groups.sh --bootstrap-server localhost:9092 \\
  --describe --group workshop`),
      text("The column START-OFFSET is the first record that is not finished. Behind it, some can already be done."),
      note("A record can still be handled twice: the lock runs out, somebody else takes it, and the first worker finishes anyway. The rules for work that counts once stay the same."),
      heading("Which one should I take?"),
      list(
        "Order for each key is needed, or a table is built from the events: consumer group.",
        "Many independent tasks, different in length, more workers than partitions: share group.",
        "Both on the same topic is possible. Each group is independent.",
      ),
    ],
    check: {
      question: "Tasks in a topic with 2 partitions take between 1 second and 2 minutes and do not depend on each other. You want 20 workers. What fits?",
      options: ["A consumer group with 20 members on the 2 partitions", "A share group with 20 members and a lock time that fits the long tasks", "20 consumer groups with one member each", "A share group, but only if the topic gets 20 partitions"],
      answer: 1,
      why: "In a consumer group, 18 members would be idle. With 20 groups, each task would be done 20 times. A share group lends single records to any number of workers.",
    },
  },
  {
    slug: "encryption-and-logins",
    title: "Encryption and logins, set up by hand",
    summary: "Give a broker a certificate, let programs log in with a password or a certificate, and know what each part protects.",
    level: "advanced",
    minutes: 14,
    body: [
      text("A fresh Kafka cluster is open. Whoever reaches the port can read, write and delete everything. This lesson adds encryption and logins, and the next one adds rights. All of it ran on one test broker with version 4.4."),
      heading("What can happen"),
      list(
        "Somebody in the network listens to the traffic and reads records and passwords.",
        "Somebody connects and pretends to be the billing program.",
        "Somebody writes false events, and all readers believe them.",
        "Somebody reaches a port that no client needs, such as the controller or the monitoring port.",
      ),
      text("Each needs its own answer: encryption, login, rights, and closed doors in the network. None of them replaces the others."),
      heading("First the network"),
      list(
        "Clients need only the client listener of the brokers. Close the controller listener for everybody but the nodes.",
        "Close the monitoring port (JMX) or protect it with a login. It has no protection by itself.",
        "Whoever has a shell on a broker can read all files. Kafka does not encrypt its files. If you need this, use an encrypted disk or encrypt values in the producer.",
      ),
      heading("Encryption with TLS"),
      text("TLS encrypts a connection and proves who the server is. The proof is a certificate: a public key and a name, signed by a certificate authority, short CA. The client trusts the CA and checks the name."),
      text("For a test, you can be your own CA. In a company, use the existing one."),
      code("A test CA and a certificate for the broker", `
openssl req -x509 -newkey rsa:3072 -nodes -days 365 \\
  -keyout ca.key -out ca.crt -subj "/CN=Bikes Test CA"
openssl req -newkey rsa:3072 -nodes -keyout broker.key -out broker.csr \\
  -subj "/CN=broker1.bikes.test"
echo "subjectAltName=DNS:broker1.bikes.test,DNS:localhost" > broker.ext
openssl x509 -req -in broker.csr -CA ca.crt -CAkey ca.key -CAcreateserial \\
  -days 90 -out broker.crt -extfile broker.ext
openssl pkcs12 -export -in broker.crt -inkey broker.key -certfile ca.crt \\
  -out broker.p12 -passout pass:storepass
keytool -importcert -noprompt -alias ca -file ca.crt \\
  -keystore trust.p12 -storetype PKCS12 -storepass storepass`),
      text("The names in `subjectAltName` must be the ones in `advertised.listeners`. When I used the address 127.0.0.1 and not the name, the client stopped with \"No subject alternative names matching IP address 127.0.0.1 found\"."),
      note("The setting `ssl.endpoint.identification.algorithm=` with an empty value switches this check off. Many guides suggest it. Then any certificate of the same CA is accepted, and a false broker is not noticed. Correct the certificate and not the check."),
      text("Two kinds of stores are often confused. A key store holds your own private key and certificate. A trust store holds the CAs that you trust. Kafka also reads plain PEM files, the text format of `openssl`."),
      heading("Two ways to log in"),
      list(
        "With a password: the listener uses `SASL_SSL`. SASL is a frame for several login methods.",
        "With a certificate: the listener uses `SSL`, and the client must show a certificate too. This is called mTLS.",
      ),
      code("The broker settings, shortened", `
listeners=CONTROLLER://localhost:9093,LOGIN://:9094,CERT://:9095
listener.security.protocol.map=CONTROLLER:SSL,LOGIN:SASL_SSL,CERT:SSL
inter.broker.listener.name=LOGIN
ssl.keystore.type=PKCS12
ssl.keystore.location=/sec/broker.p12
ssl.keystore.password=storepass
ssl.truststore.type=PKCS12
ssl.truststore.location=/sec/trust.p12
ssl.truststore.password=storepass
listener.name.controller.ssl.client.auth=required
listener.name.cert.ssl.client.auth=required
sasl.enabled.mechanisms=SCRAM-SHA-512
sasl.mechanism.inter.broker.protocol=SCRAM-SHA-512
listener.name.login.scram-sha-512.sasl.jaas.config=\\
  org.apache.kafka.common.security.scram.ScramLoginModule required \\
  username="broker" password="broker-secret";`),
      text("A setting that begins with `listener.name.` counts for one listener only. The name is written in small letters there."),
      heading("Login with SCRAM"),
      text("Several methods exist. `PLAIN` sends the password itself and is safe only inside TLS. `SCRAM` never sends it. Both sides prove with a calculation that they know it, and the cluster stores only values derived from it. Still, use TLS with it, or somebody can record the exchange and guess weak passwords in peace."),
      text("The brokers log in too. So their user must exist before the first start. It is created together with the storage folder."),
      code("The first users, then one more later", `
./kafka-storage.sh format -t "$ID" -c server.properties \\
  --add-scram 'SCRAM-SHA-512=[name=broker,password=broker-secret]' \\
  --add-scram 'SCRAM-SHA-512=[name=ops,password=ops-secret]'

./kafka-configs.sh --bootstrap-server localhost:9094 \\
  --command-config ops.properties --alter \\
  --entity-type users --entity-name rides-app \\
  --add-config 'SCRAM-SHA-512=[password=rides-secret]'`),
      code("ops.properties, the settings of a client", `
security.protocol=SASL_SSL
sasl.mechanism=SCRAM-SHA-512
sasl.jaas.config=org.apache.kafka.common.security.scram.ScramLoginModule \\
  required username="ops" password="ops-secret";
ssl.truststore.type=PEM
ssl.truststore.location=/sec/ca.crt`),
      text("A wrong password gives a clear message: \"Authentication failed during authentication due to invalid credentials with SASL mechanism SCRAM-SHA-512\". The client does not try again for ever."),
      heading("Login with a certificate"),
      text("The client gets its own certificate, and the name in it is the user. Without a certificate, my client got the alert `certificate_required`."),
      text("By default, the user name is the whole subject, for example `CN=billing,OU=finance`. This is clumsy in rules. A mapping makes it short:"),
      code("Whole name to short name", `
listener.name.cert.ssl.principal.mapping.rules=\\
  RULE:^CN=([a-z0-9-]+),OU=finance$/$1/,DEFAULT`),
      text("Now the user is `billing`. Two warnings. The CA must check who may have which name, because the name is the identity. And Kafka has no simple way to block a single stolen certificate. So let certificates live for days or weeks, renew them automatically, and take away the rights of a user in an emergency."),
      heading("Company logins and short tokens"),
      text("Many companies have a central login service that speaks OAuth. Kafka supports it with the method `OAUTHBEARER`: the client gets a signed token from the service, and the broker checks the signature with the public keys of the service. Out of the box, this method accepts tokens without any signature. That is for tests only. Set the address of the keys, the expected audience and the issuer."),
      text("For many short-lived workers there are delegation tokens. One program logs in normally, asks the cluster for a token, and hands it to its workers. The token ends after 24 hours unless it is renewed, and after 7 days at the latest. So the real password stays in one place."),
      heading("Passwords in files"),
      text("A setting such as `password=\"rides-secret\"` in a file is still a secret. Read it from a secret store or from the environment, limit the rights of the file, and never put it into version control. Each program gets its own user. When a program is switched off, delete its user on the same day."),
      heading("Switch a running cluster"),
      steps(
        "Add the secure listener next to the open one, and restart the brokers one after the other.",
        "Move all clients to the new listener. The broker's logs show who still uses the old one.",
        "Move the traffic between brokers with `inter.broker.listener.name`.",
        "Remove the open listener and close its port.",
      ),
    ],
    check: {
      question: "A listener uses `SSL` with `ssl.client.auth=none`. What does this give you?",
      options: ["Every client must log in with a certificate", "The data on the disk is encrypted", "The traffic is encrypted, but the broker does not know who the client is", "Only clients with a password can connect"],
      answer: 2,
      why: "TLS alone proves the server to the client. For the other direction you need a client certificate or a login with SASL.",
    },
  },
  {
    slug: "who-may-do-what",
    title: "Access rules: who may do what",
    summary: "Write rules for topics and groups, read them correctly, and avoid the rules that nobody meant.",
    level: "advanced",
    minutes: 11,
    body: [
      text("After the login, Kafka knows who somebody is. Now it needs rules about what this user may do. The word for a user here is principal, and it is written as `User:rides-app`."),
      heading("Switch it on"),
      code("In the settings of every node", `
authorizer.class.name=org.apache.kafka.metadata.authorizer.StandardAuthorizer
super.users=User:broker;User:ops`),
      text("The rules are stored in the cluster itself. Super users are never checked. Note the semicolon between them: names from certificates may contain commas."),
      text("From now on, everything is forbidden that no rule allows. For a change-over, there is `allow.everyone.if.no.acl.found=true`. It opens everything that has no rule yet. Remove it as soon as all rules exist."),
      heading("What a rule says"),
      text("A rule is called an ACL, an entry in an access control list. It has six parts: a user, allowed or denied, an operation, a kind of resource, its name, and the address of the client."),
      text("The most important operations are `Read`, `Write`, `Create`, `Delete`, `Alter` and `Describe`. The resources are topics, groups, the cluster, transactional identifiers and some more."),
      heading("A producer"),
      text("Without a rule, the ride program got this:"),
      code("No rule yet", `
TopicAuthorizationException: Not authorized to access topics: [rides.events]`),
      code("Allow writing to all topics that begin with rides.", `
./kafka-acls.sh --bootstrap-server localhost:9094 --command-config ops.properties \\
  --add --allow-principal User:rides-app --operation Write \\
  --topic rides. --resource-pattern-type prefixed`),
      text("Now it worked. `Write` includes the right to see the description of the topic. The idempotent producer needs nothing extra. Older guides also allow the operation `IdempotentWrite`. That was needed for brokers before version 2.8."),
      heading("A consumer needs two rules"),
      text("I gave the user `billing` the right to read the topic. The next error was a different one:"),
      code("The topic is allowed, the group is not", `
GroupAuthorizationException: Not authorized to access group: billing.main`),
      text("A consumer reads a topic, and it also changes the positions of a group. So it needs `Read` on both."),
      code("Both rules for a consumer", `
./kafka-acls.sh $CONN --add --allow-principal User:billing \\
  --operation Read --topic rides.events
./kafka-acls.sh $CONN --add --allow-principal User:billing \\
  --operation Read --group billing. --resource-pattern-type prefixed`),
      text("Here `$CONN` stands for the two options about the server and the login. The rule for the group matters. If everyone may use every group name, a foreign program can join the group of billing and take a part of its records."),
      text("A consumer that chooses its partitions itself and saves nothing in Kafka needs only the rule for the topic."),
      heading("Exact, by beginning, or all"),
      list(
        "`literal`: exactly this name. This is the default. The single name `*` means all.",
        "`prefixed`: all names that begin with this text.",
      ),
      text("A star works only alone. `rides.*` as a literal name is not a pattern. It is a topic with a star in its name, so the rule is useless."),
      text("Good topic names make short rules. If all topics of a team begin with its name and a dot, one prefixed rule is enough. Keep the dot: `ride` as a beginning would also match `riders.private`."),
      heading("Deny wins"),
      text("If one rule allows and another denies, the answer is no. It does not matter which rule is more exact or newer. I allowed writing for `rides.` and denied it for `rides.events`, and writing to `rides.events` failed at once."),
      text("Use this for \"everybody except one\". All known users may read the price list, but not the guest account:"),
      code("Everybody except guest", `
./kafka-acls.sh $CONN --add --allow-principal 'User:*' \\
  --operation Read --topic prices
./kafka-acls.sh $CONN --add --deny-principal User:guest \\
  --operation Read --topic prices`),
      text("The quotes around the star are needed. Without them, the shell may replace the star with file names. Apart from such exceptions, avoid deny rules. They make it hard to see what is really allowed."),
      heading("Reading the rules"),
      text("The question is usually \"which rules touch this topic?\". The simple list does not answer it."),
      code("Three ways to ask for rides.events", `
--list --topic rides.events
      only rules with exactly this name: billing may read
--list --topic rides.events --resource-pattern-type any
      the same name, literal or prefixed
--list --topic rides.events --resource-pattern-type match
      all rules that have an effect: billing may read, rides-app may write`),
      text("Only `match` also showed the prefixed rule for `rides.`. Use it when you search for a reason. You can also list by user with `--principal User:rides-app`."),
      text("Use the list before you remove something, too. `--remove` with the same filter deletes all rules that match and does not show them first."),
      heading("Traps"),
      list(
        "Kafka does not check if a user or a topic exists. A rule for `User:biling` is accepted and has no effect. Test with the real login of the program.",
        "Rules for the address of the client take only IP addresses, and since version 4.4 also ranges such as `10.20.0.0/16`. Network borders belong into the firewall first.",
        "There are no user groups and no roles in Kafka itself. Keep the list of rules in a file under version control and let a script apply it.",
        "`Read` on a topic for everybody is quickly given. Think of names, addresses and movements of riders in the values.",
        "An operator's daily user should not be a super user. Use a second login for the rare cases.",
      ),
      note("Test a rule in both directions. Check that the program works, and check that a foreign user is refused."),
    ],
    check: {
      question: "The user `map` has `Read` on the topic `rides.events` and gets a `GroupAuthorizationException`. What is missing?",
      options: ["The operation `Write` on the topic", "An entry in `super.users`", "`Read` on the consumer group that the program uses", "A partition for this user"],
      answer: 2,
      why: "A consumer in a group stores its position there and joins as a member. That needs a right of its own on the group.",
    },
  },
  {
    slug: "quotas-for-a-shared-cluster",
    title: "Quotas: a fair share for everyone",
    summary: "Limit how much each program may send or use, understand the pauses, and stop them from losing records.",
    level: "advanced",
    minutes: 12,
    body: [
      text("One cluster often serves many teams. One wrong loop in one program can take all of the network, and everyone else suffers. Quotas set a limit for each user or program."),
      heading("What can be limited"),
      list(
        "Bytes per second for writing: `producer_byte_rate`.",
        "Bytes per second for reading: `consumer_byte_rate`.",
        "Time on the broker's threads: `request_percentage`. 100 means one whole thread, 200 means two.",
        "Creation and deletion of topics and partitions: `controller_mutation_rate`.",
        "New connections per second from one address: `connection_creation_rate`, set for `ips`.",
      ),
      text("Bytes alone do not catch everything. A program that asks for one byte ten thousand times per second moves little data and keeps the brokers busy. The third limit finds it."),
      heading("Set and show"),
      code("Limit one user, then look", `
./kafka-configs.sh $CONN --alter --entity-type users --entity-name rides-app \\
  --add-config 'producer_byte_rate=200000'
./kafka-configs.sh $CONN --describe --entity-type users --entity-name rides-app`),
      text("The change counts at once, without a restart. `$CONN` stands for the options about server and login."),
      note("A quota counts on each broker. With 200 kB per second and 3 brokers, a program can reach 600 kB per second if its partitions are spread. If you add brokers, all limits grow. Calculate them again."),
      heading("Who is matched"),
      text("A rule can name the user, the `client.id`, both, or \"the default\" for either of them. Kafka takes the most exact rule that fits, and only this one. The rough order:"),
      steps(
        "user and client",
        "user and default client",
        "user alone",
        "default user, with the same three steps",
        "client alone, then default client",
      ),
      text("One detail surprises many. Compare these two rules for the user `rides-app`:"),
      list(
        "User alone, 200 kB: all programs of this user share 200 kB.",
        "User and default client, 100 kB: each `client.id` of this user gets 100 kB of its own.",
      ),
      text("I tested both with two programs at the same time. With the first rule they reached 101 and 99 kB, together 200. With the second, each reached 98."),
      text("The `client.id` is chosen by the client. So a rule for clients alone is a help for honest teams and not a protection. Whoever wants more writes another name into the settings. For protection, bind the rule to the user."),
      code("See rules for the combination", `
./kafka-configs.sh $CONN --describe --entity-type users --entity-type clients`),
      text("Rules for the combination do not appear if you ask for users only."),
      heading("How the brake works"),
      text("Kafka does not refuse a program that is too fast. It makes it wait. The broker measures over a window of 11 samples of one second each. If the average is above the limit, it calculates a pause."),
      code("The length of the pause", `
pause = window x (measured - limit) / limit

limit 50 kB/s, measured 65 kB/s, window 10 s
pause = 10 x 15 / 50 = 3 s`),
      text("The records are stored before the pause. The broker answers at once, tells the client the length of the pause, and does not read from this connection until it is over."),
      text("This gives an uneven flow. In my run with 200 kB per second and records of 5 kB, the first second passed 435 records. Then it fell, and for ten seconds only 3 records passed each second, because the long average had to sink. After about eleven seconds the wave came again."),
      code("Seconds and records per second", `
1: 435    2: 9    3 to 12: 3 each    13: 396    14: 18    15 to 23: about 3`),
      text("Over a long time the average fits the limit. For a user who watches a live display, the waves are ugly. Then the program itself should send evenly."),
      heading("Slow turns into lost"),
      text("Now the dangerous part. The producer has 32 MB of memory for waiting records. At 200 kB per second, a full memory needs about 160 seconds. But a record is thrown away after `delivery.timeout.ms`, 120 seconds."),
      text("I repeated the run with a timeout of 12 seconds. 858 records arrived, and 11,433 failed: \"Expiring 3 record(s) for rides.events-0: 12000 ms has passed since batch creation\"."),
      text("There are two ways out."),
      list(
        "A longer timeout, if late is better than never.",
        "A smaller `buffer.memory`. Then `send` blocks as soon as the memory is full, and the brake reaches your program. With 200,000 bytes, no record was lost, and single calls of `send` took a little more than one second.",
      ),
      code("The rule behind it", `
buffer.memory / allowed bytes per second  <  delivery.timeout.ms
200,000       / 200,000                   =  1 s, far below 120 s`),
      text("The blocking also has a limit, `max.block.ms`. Plan what your program does while it waits. A web request should not hang there."),
      heading("Do I notice the brake?"),
      text("The client writes a warning such as \"Connection to node 1 is throttled for 1074 ms\". It also has numbers for it: `produce-throttle-time-avg` and `produce-throttle-time-max`, and the same with `fetch` for consumers. Put them into your monitoring. Then a slow program has a visible reason."),
      text("For records of different importance, use two producers with different users or names. If they share one memory, a flood of unimportant records blocks the important one."),
      heading("Choosing limits"),
      list(
        "Measure for some weeks first. Set the limit well above the normal peak.",
        "Give every user a default limit, so that a new program cannot surprise you: `--entity-type users --entity-default`.",
        "Add the limits of all. If the sum is above what the brokers can carry, a bad day can still hurt everyone.",
        "Quotas protect against mistakes and greedy programs. They do not stop an attack from outside. That is work for the network and the login.",
      ),
    ],
    check: {
      question: "The user `rides-app` has one rule: user alone, 300 kB per second. It runs three programs with different `client.id` values. How much may each of them send?",
      options: ["300 kB each, because the names are different", "Together 300 kB on each broker", "100 kB each, divided by Kafka in a fixed way", "As much as they want, because the rule names no client"],
      answer: 1,
      why: "A rule for the user alone is one common pot. A rule with user and default client gives each name its own pot. The pot counts for each broker.",
    },
  },
  {
    slug: "transactions-step-by-step",
    title: "Transactions under the hood",
    summary: "Write several records and a position together or not at all, and see markers, waiting readers and fencing.",
    level: "advanced",
    minutes: 14,
    body: [
      text("A program reads minutes, calculates a price and writes it to another topic. If it crashes between writing and saving its position, the price appears twice. This lesson closes exactly this gap."),
      heading("Where the double comes from"),
      text("Look at the points where the process can die."),
      steps(
        "Before the price is written: no harm, the record is read again.",
        "After the price is written, before the position is saved: the price is written a second time after the restart.",
        "After the position is saved: no harm.",
      ),
      text("Only the second point hurts. In a database, the reader could check if the result is already there. A topic cannot be searched by content. So writing and saving must become one step."),
      heading("The idea"),
      text("Saving a position is also a write into a topic, `__consumer_offsets`. So Kafka needs only one thing: several writes to several partitions that become valid together. That is a transaction."),
      text("A broker plays the coordinator for each transactional name. It notes in the internal topic `__transaction_state` which partitions take part and how the transaction ended. At the end, it writes a marker into each of these partitions: finished or cancelled."),
      code("The loop", `
out.initTransactions();
in.subscribe(List.of("minutes"));
while (running) {
    var batch = in.poll(Duration.ofMillis(500));
    if (batch.isEmpty()) continue;
    try {
        out.beginTransaction();
        var next = new HashMap<TopicPartition, OffsetAndMetadata>();
        for (var r : batch) {
            out.send(new ProducerRecord<>("prices", r.key(), 100 + 15 * r.value()));
            next.put(new TopicPartition(r.topic(), r.partition()),
                     new OffsetAndMetadata(r.offset() + 1));
        }
        out.sendOffsetsToTransaction(next, in.groupMetadata());
        out.commitTransaction();
    } catch (ProducerFencedException | InvalidProducerEpochException e) {
        throw e;                                  // another instance took over: stop
    } catch (KafkaException e) {
        out.abortTransaction();
        rewind(in);
    }
}`),
      text("The consumer has `enable.auto.commit=false` and never commits by itself. The producer does it inside the transaction."),
      text("`rewind` is easily forgotten. After a cancelled transaction, the consumer in memory is already behind the batch. It must go back to the last saved positions with `seek`, or the batch is skipped."),
      text("I ran this with ten records and forced half of the transactions to fail. A normal reader saw 20 prices, some of them three times. A reader of finished transactions saw exactly 10, one for each."),
      heading("The reader must want it"),
      text("Records of a transaction are written to the partition at once. Cancelled ones stay there too. Kafka does not delete them. The reader decides what it sees, with `isolation.level`."),
      list(
        "`read_uncommitted`, the default: everything, even cancelled records.",
        "`read_committed`: only finished ones.",
      ),
      code("One partition, two readers", `
state                    read_uncommitted      read_committed
transaction open         one, two              nothing
finished                 one, two              one, two
next one cancelled       one, two, wrong       one, two`),
      text("If only the writer uses transactions and the reader keeps the default, nothing is gained. This is the most common mistake."),
      heading("Offsets with gaps"),
      text("The markers need offsets of their own. After two records and the end of the transaction, the end of the partition was 3 and not 2. So a lag of 1 may remain in some tools although everything is read, and counting by offsets is wrong."),
      heading("An open transaction holds up others"),
      text("A reader with `read_committed` gets records only up to the first open transaction. This border is the last stable offset. In my test, a transaction was open, and another program wrote the normal record \"plain\" behind it. The reader did not get \"plain\" until the transaction had ended."),
      text("So a hanging writer stops all careful readers of the partition. The limit is `transaction.timeout.ms`, 60 seconds by default. Then the coordinator cancels the transaction. The broker allows at most 15 minutes. After such a cancellation, my late commit failed with `InvalidTxnStateException`."),
      text("Do not confuse this with `transactional.id.expiration.ms`. This one, seven days by default, only says how long an unused name is remembered."),
      text("Keep transactions short: one batch from `poll`, and no slow calls inside."),
      heading("The name and the zombie"),
      text("The setting `transactional.id` is the name of the writer across restarts. `initTransactions()` does two things with it: it ends a transaction that an earlier process with this name left open, and it raises a counter, the epoch."),
      text("I started a second producer with the same name while the first had an open transaction. The first one then got `InvalidProducerEpochException` for its next record. Its records were never seen by careful readers. This is fencing again: the old number is refused."),
      list(
        "The same name for all instances: they throw each other out all the time.",
        "A random name at each start: nobody ends the open transaction of the crashed process, and careful readers wait until its time runs out.",
        "Right: a stable name for each instance, for example `pricing-0` and `pricing-1`.",
      ),
      text("Older texts demand one producer for each input partition, with the partition in its name. That was needed before version 2.5. Today `in.groupMetadata()` tells the coordinator which member is writing. If its partitions have moved to another member, the position is refused and the transaction fails. One producer for each process is enough."),
      heading("Since version 4.0"),
      text("The epoch now rises with every transaction and not only at the start. This stops a rare fault in which a late record of an old transaction slipped into the next one. You have to do nothing for it. It needs brokers and clients of version 4."),
      heading("What it does not do"),
      list(
        "It ends at the border of Kafka. An e-mail or a row in a database is not part of the transaction. If the batch is repeated, they happen again.",
        "It works inside one cluster and with one producer.",
        "A reader of two partitions does not see both parts at the same moment. \"All or nothing\" is not \"all at once\".",
        "If old records are deleted or compacted, a part of a transaction may be gone.",
      ),
      text("If your results go into a database, you do not need Kafka transactions. Store the position with the result there. If all readers recognise repeats by an identifier, you do not need them either. They are worth it for a chain of programs from topic to topic. Kafka Streams, a library for such chains, does all the steps of this lesson by itself with `processing.guarantee=exactly_once_v2`."),
    ],
    check: {
      question: "A writer uses transactions correctly. A report still counts prices of cancelled transactions. What is the reason?",
      options: ["The coordinator forgot to delete the records", "The topic needs `cleanup.policy=compact`", "The report reads with the default `read_uncommitted`", "The writer needs a random `transactional.id`"],
      answer: 2,
      why: "Cancelled records stay in the partition. Only readers with `read_committed` skip them.",
    },
  },
];
