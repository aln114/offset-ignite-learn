import type { ExerciseSet } from "../types";

export const kafkaInProduction: ExerciseSet = {
  "three-brokers-on-your-desk": [
    {
      task: "Stop only `k1`, and use the helper `k` afterwards. What happens, and how do you go on?",
      answer: "The helper runs the tools inside the container `k1`, so it fails, although the cluster is fine. Use another container, for example `docker exec -i -w /opt/kafka/bin k2 ./kafka-topics.sh --bootstrap-server k2:9092 --list`. The same is true for programs: name several brokers as the first address.",
    },
    {
      task: "Restart the three nodes one after the other without interrupting a producer. Which check do you make between two restarts?",
      answer: "Wait until `--under-replicated-partitions` prints nothing. Only then do all partitions have three copies in sync again. If you stop the next node too early, some partitions fall below the minimum, and writes are refused.",
    },
    {
      task: "A colleague wants four controllers \"to be safer than with three\". What do you answer?",
      answer: "A majority of four is three, so four controllers also survive the loss of only one. The fourth adds work and no safety. Take three, or five if two may fail at the same time.",
    },
  ],
  "sizing-a-cluster": [
    {
      task: "Calculate the disk space to buy for 5 MB per second on average, 3 days, 3 copies, 10 percent extra and disks at most 70 percent full.",
      answer: "5 MB x 86,400 x 3 = 1.3 TB. With 3 copies, 3.9 TB. With 10 percent, 4.3 TB. Divided by 0.7, about 6.1 TB.",
    },
    {
      task: "The peak of a topic is 90 MB per second. One member of the slowest group manages 6 MB per second. The topic has 12 partitions. What happens in the evening, and what do you do?",
      answer: "12 members manage 72 MB per second at most. In the evening, the lag grows, and at night it shrinks again. If that is acceptable, do nothing. Otherwise make the member faster, for example with writes in groups, or plan a new topic with 18 to 24 partitions.",
    },
    {
      task: "Your cluster has 3 brokers, and each uses 60 percent of its network at the peak. Is that enough?",
      answer: "No. If one fails, the other two must carry 180 percent together, so 90 percent each, and the followers of the returning broker will ask for a large amount of missed data on top. A fourth broker brings the normal load to 45 percent and the load with one failure to 60.",
    },
  ],
  "tuning-the-machine-under-a-broker": [
    {
      task: "On your Linux machine or in a container, show the present values of `vm.swappiness`, `vm.max_map_count` and the limit of open files. Which one would you change first for a broker with 3,000 partition copies?",
      answer: "Use `sysctl vm.swappiness vm.max_map_count` and `ulimit -n`. Often you see 60, about 65,000 and 1024. The limit of open files is the most urgent, because 3,000 copies with several files each are far above 1024. The maps come next, when the copies have more than about ten segments.",
    },
    {
      task: "A broker has two disks. One is 90 percent full, the other 20 percent. Both hold 40 partitions. How did this happen?",
      answer: "Kafka counts partitions, not bytes. The large topics happened to land on the first disk. Look at the sizes with `kafka-log-dirs.sh --describe`, and move some large copies to the other disk with `kafka-reassign-partitions.sh`, naming the folder in `log_dirs`.",
    },
    {
      task: "Why is a high `vm.dirty_ratio` dangerous for a topic with one copy, and harmless for one with three?",
      answer: "More records are only in memory for a while. After a power failure, they are gone on this server. With three copies in different racks, two other servers still have them.",
    },
  ],
  "the-admin-client-in-java": [
    {
      task: "Your program checks at the start whether its topic exists. If Kafka is not reachable, the start should not take longer than 5 seconds. What do you change?",
      answer: "Pass a limit to the call, for example `new DescribeTopicsOptions().timeoutMs(5000)`, catch the `ExecutionException`, and decide by the cause. For a `TimeoutException`, write a warning and go on, or check again later. For `UnknownTopicOrPartitionException`, stop with a clear message.",
    },
    {
      task: "Extend `ensure` so that a topic with more partitions than wished is not reported as a problem.",
      answer: "Change the comparison from `!=` to `<`. Think about keys first: more partitions do no harm to a program that only reads. If it calculates a partition by itself, the exact number matters.",
    },
    {
      task: "Why is `APPEND` better than reading the list, adding the entry and writing it with `SET`?",
      answer: "Between reading and writing, somebody else can change the list, and your `SET` would remove that change. With `APPEND`, the cluster adds the entry in one step.",
    },
  ],
  "admin-client-for-repairs": [
    {
      task: "Write in words how a program finds all groups that are more than 100,000 records behind.",
      answer: "Call `listGroups`, keep the consumer groups, and note the errors. For each group, call the method `lag` and add up the values. Print the groups above the limit. A fixed limit is only a start: 100,000 records are ten seconds of work for one group and a week for another.",
    },
    {
      task: "After a repair, `alterConsumerGroupOffsets` fails with `UnknownMemberIdException`, although you stopped the program a moment ago. What could be the reason?",
      answer: "The members did not say goodbye, for example after a hard kill. The group believes in them until the time for signs of life runs out, 45 seconds by default. Or a second instance runs somewhere else. Look with `kafka-consumer-groups.sh --describe --members`.",
    },
    {
      task: "Why is cutting with `deleteRecords` alone not enough to destroy a secret that somebody wrote into a topic?",
      answer: "The record is only hidden from readers. It stays in the file until the whole file is deleted, and other groups or mirrors may already have copies. Change the secret itself first, then cut, and check the copies.",
    },
  ],
  "the-way-of-a-request": [
    {
      task: "Which station fills up if all disks of a broker become slow? What does a client see?",
      answer: "The I/O threads wait for the disks, so the request queue grows. When it holds 500 requests, the network threads stop reading. Clients see long answer times on all topics of this broker, and in the end timeouts.",
    },
    {
      task: "Why does a follower not have to send a special message \"I have got it\"?",
      answer: "Its next question contains the offset that it wants. It would not ask for 501 if it did not have everything up to 500.",
    },
    {
      task: "A team wants a delay as small as possible and sets `client.rack` on its consumers. What do you tell them?",
      answer: "This setting saves traffic between zones and may even add a little delay, because a follower knows later which records are confirmed. For the smallest delay, read from the leader.",
    },
  ],
  "inside-the-files-of-a-partition": [
    {
      task: "The index has the entries 63 and 95. Which part of the file does Kafka read when somebody asks for offset 80?",
      answer: "The last entry that is not above 80 is 63. Kafka begins at the place of this entry and reads the following batches until the one that contains offset 80.",
    },
    {
      task: "A disk is 98 percent full at night. Name two steps that are allowed and one that is forbidden.",
      answer: "Allowed: shorten `retention.ms` of the largest topic for a while, or cut old records with `kafka-delete-records.sh` after asking the owner. You can also move copies to another broker, but this needs time. Forbidden: deleting `.log` files with `rm`.",
    },
    {
      task: "You add a seventh broker because the six old ones are full. After a week it is almost empty. Why?",
      answer: "Existing partitions do not move by themselves. Only new topics put copies there. Make a plan with `kafka-reassign-partitions.sh` or a balancing tool.",
    },
  ],
  "tiered-storage": [
    {
      task: "A group is normally at most ten minutes behind, but on weekends it stands still from Friday evening to Monday morning. Which local retention do you suggest?",
      answer: "About three days, plus a reserve for a holiday. With one day, the group would read two days from the remote store every Monday. This works too, but it is slower and may cost money for requests.",
    },
    {
      task: "Calculate the local and the remote space for 2 MB per second, 3 copies, 2 days local, 180 days in total.",
      answer: "Per day 2 x 86,400 = 173 GB. Local: 173 GB x 2 days x 3 copies = 1.04 TB. Remote: 173 GB x 180 days = 31 TB, stored once by Kafka. Without tiered storage it would be 93 TB of disks.",
    },
    {
      task: "Why is the active segment never uploaded?",
      answer: "It is still growing. A file in an object store cannot be continued record by record, and the newest records are the ones that everybody reads. So Kafka uploads only finished files.",
    },
  ],
  "small-client-settings": [
    {
      task: "Why should the partitioner in this lesson throw an error for a missing key and not choose a random partition?",
      answer: "In this topic, the key carries the order and the kind of customer. A missing key is a mistake in the program. An error shows it at once. A random partition would hide it.",
    },
    {
      task: "A producer on another continent reaches only 2 MB per second, although the line can do 100. What do you check first?",
      answer: "The delay of the line and the buffers. Bytes under way divided by the delay is the highest possible speed. With 200 ms and 100 MB per second, 20 MB must be under way. Raise the buffers of client and system, use larger batches, and use compression.",
    },
    {
      task: "Write a test for a class that must stop the whole program after three failed records.",
      answer: "Use `MockProducer` with `false`, send four records, call `errorNext` three times, and check that the class has set its stop mark. Then check that a further call of its send method is refused. No broker is needed.",
    },
  ],
  "proving-that-nothing-is-lost": [
    {
      task: "Repeat the test with `--acks -1` and a topic with `min.insync.replicas=1`. Freeze the followers for 40 seconds this time. What can happen, and why?",
      answer: "After 30 seconds without a sign, the followers leave the list of copies in sync. Then \"all\" is the leader alone, and it confirms by itself. If it dies now, these records are lost although `acks=all` was set. Use a minimum of 2.",
    },
    {
      task: "Your team says: \"Lag is zero, so everything was processed.\" Give an example in which this is false.",
      answer: "The consumer catches an error, writes a line in its log, and commits anyway. The position moves on, lag is zero, and the reading was never stored. Only a comparison of counted records shows it.",
    },
    {
      task: "Write an expectation for this test: a rolling restart of three consumers that commit after each `poll` with 100 records.",
      answer: "For example: \"During the restart, the age of the records rises to at most 30 seconds. No record is missing. Each restart repeats at most 100 records for each partition, because a clean stop commits before it closes.\" Then count the repeats.",
    },
  ],
  "first-steps-with-kafka-connect": [
    {
      task: "A colleague deletes the connector `read-diary`, creates it again with the same name, and expects all lines a second time. Nothing comes. Why, and what helps?",
      answer: "The positions survive the deletion, and they belong to the name. Stop the connector, delete its positions, and resume it. A new name would also start from the beginning.",
      code: `
C=localhost:8081/connectors/read-diary
curl -X PUT $C/stop
curl -X DELETE $C/offsets
curl -X PUT $C/resume`,
    },
    {
      task: "Why may the topic with the settings have only one partition?",
      answer: "Kafka keeps order only inside a partition. All workers must see the changes of settings in the same order, so that they agree about the newest state.",
    },
    {
      task: "One minute after `docker kill c2`, a dashboard shows every task as RUNNING, but no new lines arrive. The wait is set to the default. What do you suspect?",
      answer: "The dashboard shows the last report of the dead worker. For up to five minutes, the others wait for its return. Check whether the worker named in the status still answers, and watch the lag, not only the status.",
    },
  ],
  "transforms-errors-and-secrets": [
    {
      task: "The office asks for a column `source` with the text `meter-topic`. Which step do you add?",
      answer: "`InsertField$Value` with a static field and a static value. Its name also goes into the list `transforms`.",
      code: `
"transforms": "noGone,time,hide,name,origin",
"transforms.origin.type": "org.apache.kafka.connect.transforms.InsertField$Value",
"transforms.origin.static.field": "source",
"transforms.origin.static.value": "meter-topic"`,
    },
    {
      task: "How do you put the records from `kwh-errors` back after a repair?",
      answer: "Write a small program that reads the queue, repairs what can be repaired, and sends the result to the original topic from the header. Keep the key. Think about order: the repaired record arrives after newer ones of the same meter. Never send back automatically without a limit, or a broken record goes round for ever.",
    },
    {
      task: "A colleague says: \"The dashboard shows the connector as RUNNING, so the copy works.\" What do you answer?",
      answer: "The state of the connector says little. Each task has its own state, and even a running task can be far behind. Watch the failed tasks, the lag of the group `connect-office` and the number of records in the dead letter queue.",
    },
  ],
  "your-own-connector": [
    {
      task: "A station writes the last line of a file slowly: first `meter-5;1`, and two seconds later `2.5`. The topic shows 1.0 for this meter. Explain and repair.",
      answer: "The task saw half a line and took it for a whole one. Take the last line only if the file ends with a line break. Even better, the station writes to a file with another ending and renames it when it is complete.",
    },
    {
      task: "The company opens 40 more folders. `tasks.max` stays at 4, and there are two workers. What changes?",
      answer: "The connector must be told the new folders. It then makes four groups, and each task copies about ten or eleven folders. Connect spreads the four tasks over the two workers. More tasks help only if one task cannot keep up.",
    },
    {
      task: "Somebody wants to store the time of the last reading as the position, instead of the line number. What is the risk?",
      answer: "Two lines can have the same time, and a late line can have an older one. After a restart, some lines would be missing or come twice. A position must be exact and must only grow.",
    },
  ],
  "change-data-capture": [
    {
      task: "A reader reports: \"All deleted tariffs cost 0.00 and have no name.\" What happened, and what are two ways out?",
      answer: "It trusts `before` in a delete, but the log held only the key. Either set `replica identity full` for this table, or let the reader keep the last known row for each key and use that one.",
    },
    {
      task: "Why can the program not simply write to the database and then send the event with a producer?",
      answer: "The program can die between the two steps. Then the change exists without its event, or the other way round. The outbox puts both into one transaction, and the connector sends the event later, at least once.",
    },
    {
      task: "The website shows prices from the topic. For a few hours every night, it shows old ones. The connector says RUNNING. Where do you look?",
      answer: "Compare the time in `source` with the present time. Then look at the slot: does the kept log grow? A nightly job that changes millions of rows may keep the single task busy. Also check the lag of the website's own group.",
    },
  ],
  "kafka-in-several-data-centres": [
    {
      task: "The boss wants a recovery point of zero between two cities that are 800 kilometres apart. What do you say?",
      answer: "Zero means that each write waits for the other city, which costs many milliseconds every time, and a broken line stops all writes. Ask which data really needs this. Perhaps only the contracts do, and they are in a database with its own solution. For readings, a few seconds may be fine.",
    },
    {
      task: "Ten programs in the east read `readings` from the cluster in the west. The line is expensive and often full. What do you change?",
      answer: "Set up a cluster in the east and copy the topic once. The ten programs read the copy. The line carries the data once and not ten times, and a broken line only delays them.",
    },
    {
      task: "Three brokers stand in two data centres: two in A, one in B. All are also controllers. Which failure is harmless, and which is not?",
      answer: "If B fails, two of three controllers remain, and work goes on. If A fails, only one is left and has no majority, so the cluster stops. A third place with one more controller role solves it: one controller in A, one in B and one there.",
    },
  ],
  "mirrormaker-step-by-step": [
    {
      task: "After a week of quiet work, a new topic `alarms` is missing in the east. Which three things do you check?",
      answer: "Does the pattern in `topics` match the name? Is it excluded? Has enough time passed since the topic was created? By default, the mirror looks for new topics only every ten minutes. If all is fine, look for a missing permission in its log.",
    },
    {
      task: "A team tests its program in the east every day with the group `billing`. On the day of the switch, the positions there are weeks old. Why?",
      answer: "While the test runs, the group is active in the east, and the mirror does not touch its positions. The commits of the test itself also change them. Tests need a group name of their own.",
    },
    {
      task: "Somebody wants to delete old data in the west and asks whether the copy in the east shrinks, too.",
      answer: "No. The mirror copies records, not deletions of whole segments. The east deletes by its own retention, which was copied from the original as a setting. If a customer must be forgotten by law, you must do it on both sides.",
    },
  ],
  "security-changes-without-downtime": [
    {
      task: "You must change the password of a program that runs with 20 copies. No copy may fail. SCRAM knows only one password per user and method. How can you do it?",
      answer: "Set the new password, then restart the copies with it one after the other. Open connections of the old copies go on. But an old copy that loses its connection cannot come back. The safer way is a second user with the same rights: move the copies to it, and then delete the first one.",
    },
    {
      task: "The new broker certificate comes from a new company authority. Put these steps in order: change the brokers, remove the old authority from the clients, add the new authority to the clients.",
      answer: "First add the new authority to the clients, next to the old one. Then change the brokers. Remove the old authority last, when all brokers have new certificates. At every moment, each client can check each broker.",
    },
    {
      task: "A producer encrypts its values, and suddenly the topic needs five times the disk space. Why?",
      answer: "The producer compresses batches of encrypted bytes, and that gains nothing. Let the serializer compress the value before it encrypts it. A single value shrinks less than a whole batch, so expect more space than before in any case.",
    },
  ],
  "tools-for-the-daily-work": [
    {
      task: "A group must skip one broken record in partition 4 at offset 71,300. Write the file and the order of steps.",
      answer: "Stop all members. Export the present positions as a safety copy. Load a file with the line below. Start the members again. The number is the next offset to read, so it is one more than the broken one.",
      code: `
meter-readings,4,71301`,
    },
    {
      task: "You raise the copies of a topic from 2 to 3 for 60 partitions. Which two things do you check first?",
      answer: "The free disk space, because the topic grows by half. And the present load of disk and network, to choose a speed limit. The limit must be higher than the rate at which new data arrives, or the copies never get ready.",
    },
    {
      task: "A colleague wants to pipe `kafka-console-consumer.sh` into a script that fills a database. What do you say?",
      answer: "The consumer commits positions without knowing whether the script stored the records. If the script dies, records are lost. A sink connector or a small consumer that commits after the write does the job properly.",
    },
  ],
  "what-to-measure-on-a-broker": [
    {
      task: "A manager wants an alarm by phone for `UnderReplicatedPartitions > 0`. What do you suggest?",
      answer: "It would ring during every planned restart. Take the numbers that hurt users: partitions without a leader, partitions below the minimum of copies, and a test that writes and reads a record. Show the other number on the screen, or send a message if it stays above zero for an hour.",
    },
    {
      task: "Broker 3 shows half as many leaders as the others and the same number of partitions. It was restarted this morning. What happened, and what do you do?",
      answer: "During the restart, the leaders moved to the other brokers. They come back only with an election of the preferred leaders. The cluster does this itself every few minutes if the imbalance is large enough, or you start it with `kafka-leader-election.sh`.",
    },
    {
      task: "`MessagesInPerSec` stays equal, and `BytesInPerSec` doubles over a week. What do you conclude, and whom do you ask?",
      answer: "The records have become twice as large, or a producer no longer compresses them. Look at the same two numbers for each topic to find the one that changed. Then ask its team.",
    },
  ],
  "client-metrics-and-lag": [
    {
      task: "The producer shows `record-queue-time-avg` of 900 ms with `linger.ms=5`. `request-latency-avg` is 400 ms. Is the producer or the broker the problem?",
      answer: "Rather the broker or the way to it. Each answer takes 400 ms, so the producer may not send the next batches quickly enough, and records wait in its memory. Look at the latency for each broker, and then at the stations of the Produce requests there.",
    },
    {
      task: "A group has a lag of 1.2 million. It handles 5,000 records per second, and 3,000 per second arrive. When is it level? What if 5,500 arrive?",
      answer: "It gains 2,000 per second, so it needs 600 seconds, that is ten minutes. With 5,500 arriving, it loses 500 per second and is never level. It needs more members, more partitions or faster work for each record.",
    },
    {
      task: "The target is 99.9 percent of 600,000 probes per week. On Monday, a broker failure cost 450 bad probes. What do you do for the rest of the week?",
      answer: "Of 600 allowed failures, 150 are left. The target is still met. But put off risky changes, such as an upgrade, until the next week, because another small accident would break the promise.",
    },
  ],
  "kafka-streams-first-topology": [
    {
      task: "A colleague uses `map` to round a number and leaves the key as it was. What is the hidden price?",
      answer: "The library cannot know that the key is the same. It adds a repartition topic before the next grouping. With `mapValues`, this extra round through the brokers disappears.",
    },
    {
      task: "You start a second, quite different program with the same `application.id`. What goes wrong?",
      answer: "Both join one group, so the brokers share out the partitions between two programs with different plans. Each sees only a part of its input. Give each program its own name.",
    },
    {
      task: "You need a result for each street within one second. Which two settings do you look at?",
      answer: "`commit.interval.ms`, which is 30 seconds by default, and `statestore.cache.max.bytes`. A shorter interval or a cache of zero brings results sooner, and more records are written.",
    },
  ],
  "time-windows-and-state": [
    {
      task: "Meters sometimes send values up to three hours late. The bill is made once a day. How long should the grace period be, and what does it cost?",
      answer: "At least three hours, better a little more. The windows stay in the store for longer, and final results come later. For a daily bill, both are fine.",
    },
    {
      task: "A hopping window is one hour long and moves every minute. How many windows does each value touch? What would you suggest?",
      answer: "60 windows, so each value causes 60 updates. Ask whether a step of ten minutes is enough. That gives 6 updates. Sliding windows are another choice.",
    },
    {
      task: "After repairing the network, a program catches up on two hours of values. With event time, what do the hourly sums look like? And with processing time?",
      answer: "With event time, each value goes into the hour in which it was measured, as if nothing had happened. With processing time, there are two empty hours and then one enormous one.",
    },
  ],
  "joining-streams-and-tables": [
    {
      task: "The customer of a new meter arrives in Kafka two seconds after its first alarm. The result says \"unknown\". Name two ways out.",
      answer: "Set `max.task.idle.ms` so that the task waits a little for the other side. This helps only if the customer record has the older timestamp. Or read the topic of alarms as a table too: a join of two tables gives a corrected result when the customer arrives.",
    },
    {
      task: "You want to compare each payment with the exchange rate at the time of the payment. Which join and which store?",
      answer: "A stream joined with a table, and the table in a versioned store. The store must keep rates for as long as payments may be late.",
    },
    {
      task: "Two streams are joined with a window of 24 hours. Each brings 500 records per second of 300 bytes. How much must be stored, roughly?",
      answer: "2 x 500 x 300 x 86,400 is about 26 GB, plus overhead. The same amount goes to the changelog topics, and there each of the three replicas needs it.",
    },
  ],
  "testing-and-running-streams": [
    {
      task: "Two instances run with one standby copy. One is killed. Why does it still take about 45 seconds until the other takes over?",
      answer: "The brokers wait for the session timeout before they believe that a member is dead. The standby copy only shortens the time after that. A shorter timeout is possible, but then a short pause also looks like a death.",
    },
    {
      task: "Write a test for the driver which proves that a late value is dropped after the grace period. What do you check?",
      answer: "Send a value for 08:50, then one for 09:12, then one for 08:59, each with its time. With ten minutes of grace, the third must give an empty list from `readKeyValuesToList()`.",
    },
    {
      task: "A mistake in the program made all sums of the last three days wrong. The input is kept for 14 days. Which way do you choose?",
      answer: "Side by side. The repaired version gets a new `application.id` and a new output topic, and it reads from the beginning. Compare, then switch. The sums start with the oldest kept record, so total sums since the beginning of time need the old state or another source.",
    },
  ],
};
