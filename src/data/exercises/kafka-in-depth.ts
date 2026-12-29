import type { ExerciseSet } from "../types";

export const kafkaInDepth: ExerciseSet = {
  "events-and-event-driven-design": [
    {
      task: "Say for each message whether it is an event or a command: \"Bike 12 was reported broken\", \"Reserve bike 9 for ten minutes\", \"Station 4 is full\".",
      answer: "Broken and full are events: facts from the past or about a state that was seen. Reserve is a command: one receiver has to act and may say no, for example because bike 9 is already rented.",
    },
    {
      task: "The map shows a free bike that was rented half a second ago. Is this a fault? Name a rule that keeps riders happy anyway.",
      answer: "It is normal, because the map is a view that is a little late. The decision must stay with the owner: when a rider taps on the bike, the ride program checks its own data and may answer \"somebody was faster\".",
    },
    {
      task: "Billing calls a bank that needs 3 seconds for each payment. In the rush hour, 5 rides end per second. What happens with direct calls, and what with events?",
      answer: "With direct calls, each ride program thread waits 3 seconds, so about 15 calls are open all the time and riders wait. With events, rides are written at once and billing falls behind. It catches up later or runs with several workers.",
    },
  ],
  "order-and-the-parts-of-a-record": [
    {
      task: "Three events: \"ride started\", \"ride finished\", \"station 3 was painted\". Draw the arrows of the causal order and say how many correct lines exist.",
      answer: "There is one arrow, from started to finished. The painting may stand before, between or after them, so three lines are correct.",
    },
    {
      task: "A partition shows a log start offset of 500 and a log end offset of 900. How many records can a reader get at most, and why only \"at most\"?",
      answer: "At most 400, namely the offsets 500 to 899. It can be fewer, because there may be gaps, and because records above the high watermark are not handed out yet.",
    },
    {
      task: "Billing needs the order of all rides of one rider, and the workshop the order of all rides of one bike. The key can only be one of them. What do you do?",
      answer: "Choose the key that belongs to the owner's meaning, for example the bike. For the other order, let a small program read the topic and write the same events into a second topic with the rider as key.",
    },
  ],
  "your-first-broker-step-by-step": [
    {
      task: "Create a topic `test` with 1 partition and try to give it 2 copies on your single node. What do you see?",
      answer: "Kafka refuses with an error about the replication factor, because it is larger than the number of brokers. Two copies on one machine would not protect anything.",
    },
    {
      task: "Write three records without a key into a topic with three partitions. Where do they land, and why is this surprising?",
      answer: "Often all in one partition. The producer keeps to one partition until a batch is full and then changes. It spreads records evenly only over a larger number.",
    },
    {
      task: "Two people on your team each start the console reader, one with `--group map`, the other with the same name. What does each of them see?",
      answer: "Together they form one group and share the partitions. Each sees only the records of its own partitions. To see everything, each needs an own group name.",
    },
  ],
  "moving-and-deleting-offsets": [
    {
      task: "Billing must repeat only partition 2 of `rides`, from the start. Write the command, first without doing it.",
      answer: "Stop billing, look first, then replace the last option by `--execute`.",
      code: `
./kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --group billing --topic rides:2 --reset-offsets --to-earliest --dry-run`,
    },
    {
      task: "A monthly report uses the group `report` with the default settings. It starts on the first of each month and reads nothing. Give the reason and a cure.",
      answer: "After seven days without members the positions are gone. The new start counts as a new group, and `latest` puts it at the end. Raise `offsets.retention.minutes`, or save the positions in the report's own database, or set the start by a date.",
    },
    {
      task: "You see a lag of 0 on all partitions, but riders complain that no invoices come. What can be wrong?",
      answer: "Lag shows only that positions were committed. The program may commit without having done the work, for example because it catches an error and only logs it. Look at the logs, and count finished invoices as well.",
    },
  ],
  "designing-topics-and-keys": [
    {
      task: "Choose keys for a topic with chat messages of a help desk. Readers want to show each conversation in order.",
      answer: "The number of the conversation. The number of the message is too fine, since order would be lost. The number of the help desk is too coarse, since one big desk would be one partition.",
    },
    {
      task: "One record takes 40 ms. The peak is 500 records per second. How many partitions do you choose at least, and how many would you create?",
      answer: "One member does 25 per second, so 20 members and 20 partitions are the minimum. With a reserve, 36 or 48 are sensible.",
    },
    {
      task: "Somebody adds two partitions to a topic with keys during the day. Which readers get wrong results, and why do they see no error?",
      answer: "Those that depend on the order for each key, for example a program that keeps the last state of a bike. Kafka delivers all records correctly. Only the relation between old and new records of one key is lost, and no program checks that by itself.",
    },
  ],
  "doing-the-work-once": [
    {
      task: "Change \"3 bikes were added to station 4\" so that a repeat does no harm.",
      answer: "Send the state after the change with a number that only grows: \"station 4, change 118, now 17 bikes\". A reader sets the value and ignores a change number that is not higher than the last one.",
    },
    {
      task: "What happens in the example if the process dies after `db.commit()` but before it reads the next record?",
      answer: "Nothing bad. The count and the position are both stored. The next owner of the partition reads the position and goes on with the following record.",
    },
    {
      task: "A colleague commits after each single record to avoid all repeats. Is the goal reached?",
      answer: "No. A crash between the work and the commit still repeats one record. There are only fewer repeats, and the program becomes slower because of many commits. The repeat must be harmless anyway.",
    },
  ],
  "a-thin-layer-around-the-clients": [
    {
      task: "Why is `com.example.rides.v3.RideFinishedDto` a bad content for the header `type`?",
      answer: "It ties all readers to one language and to the inner structure of one program. A move of the class into another package would then be a breaking change. A plain name such as `ride-finished` stays.",
    },
    {
      task: "Write the test double for the sender that business code can use without a broker.",
      answer: "Extract an interface with the method `send`, and collect in the test.",
      code: `
class RecordingSender implements Sender {
    final List<RideFinished> sent = new ArrayList<>();
    public CompletableFuture<Long> send(RideFinished e) {
        sent.add(e);
        return CompletableFuture.completedFuture((long) sent.size() - 1);
    }
}`,
    },
    {
      task: "A topic gets 5 broken records per day out of a million. The team wants to stop the consumer at each one. What do you ask them?",
      answer: "Who reacts at three in the morning, and what does that person do? If the answer is \"restart and skip\", then putting the record aside with an alarm gives the same result without the pause for all other riders.",
    },
  ],
  "finding-the-brokers": [
    {
      task: "Your team has three brokers in a private network, and one partner outside. How many advertised addresses do you need in total?",
      answer: "Six for clients: each of the three brokers has an inner and an outer address. The controller listener is extra and is not for clients.",
    },
    {
      task: "Somebody suggests to add the line `kafka1` with the right address to the `hosts` file of each laptop. Does it work, and is it good?",
      answer: "It works, because the advertised name can then be found. But each laptop must be changed, and nobody remembers it later. A second listener or a real DNS name is the better way.",
    },
    {
      task: "Which command shows if the addresses are right, and where must you run it?",
      answer: "`kafka-cluster.sh list-endpoints` with the bootstrap address, run on the machine or in the container where the program runs. Then test with a connection to each printed address.",
    },
  ],
  "settings-on-four-levels": [
    {
      task: "A topic keeps its records for 3 days although the file of each broker says 7 days. Name the command that finds the reason.",
      answer: "`kafka-configs.sh --topic <name> --describe`. It shows a value on the topic itself, or a changed value for all brokers, together with the levels below.",
    },
    {
      task: "You want to change `log.dirs` on three brokers without an outage. How?",
      answer: "It is read-only, so change the file and restart one broker after the other. Wait after each restart until all its partitions are in sync again. Then stop the next one.",
    },
    {
      task: "Why is it better to delete a topic setting than to set it to the default number?",
      answer: "A written number stays for ever, even if the brokers get another value later. A deleted setting follows the brokers again.",
    },
  ],
  "the-journey-of-a-sent-record": [
    {
      task: "A web request may take at most 2 seconds. It sends one record and waits for the result. Choose the settings.",
      answer: "All limits must fit into 2 seconds together.",
      code: `
max.block.ms=500
request.timeout.ms=700
delivery.timeout.ms=1400
linger.ms=0`,
    },
    {
      task: "Your log shows no errors, but records are missing now and then after a new release of the program. Name two places to look.",
      answer: "First, is there a callback or a check of the future? Second, does the program call `close()` when it stops? If not, records in memory are lost at each restart.",
    },
    {
      task: "A Java service and a Python script write about the same bikes with the bike number as key, both with default settings. The order for some bikes is wrong. Why, and how do you check it?",
      answer: "The two libraries turn the key into different partitions. Print key and partition for a few records with the console reader. If one bike appears in two partitions, set `murmur2_random` in the script.",
    },
    {
      task: "Why does `max.in.flight.requests.per.connection=1` no longer make sense for keeping the order?",
      answer: "The broker checks the count of each batch and refuses gaps, so the order is safe with up to five requests. With one request, the producer only waits more and sends less.",
    },
  ],
  "consumer-settings-in-depth": [
    {
      task: "A topic gets one small record every 20 ms, and twenty groups read it. The brokers are busy with tiny requests. Which two settings do you change?",
      answer: "Raise `fetch.min.bytes`, for example to 20,000, and keep `fetch.max.wait.ms` at 500. Each group then asks about twice per second and not fifty times.",
    },
    {
      task: "Calculate: `max.poll.records` is 500, a record takes between 0.2 and 1.5 seconds. Is the default for `max.poll.interval.ms` enough?",
      answer: "No. In the worst case 500 times 1.5 is 750 seconds, more than 300. With 150 records it is 225 seconds, which fits.",
    },
    {
      task: "When is `none` the right choice for `auto.offset.reset`?",
      answer: "When a gap and a repeat are both serious, for example for bank transfers. The program stops with an error, and a person decides about the position.",
    },
  ],
  "settings-that-cannot-be-misspelled": [
    {
      task: "Extend the class by a method `compressWith` that allows only existing methods of compression, with no text at all.",
      answer: "Use an enum. Its names in small letters are the values of Kafka.",
      code: `
enum Codec { NONE, GZIP, SNAPPY, LZ4, ZSTD }

ProducerSettings compressWith(Codec c) {
    return set(ProducerConfig.COMPRESSION_TYPE_CONFIG, c.name().toLowerCase(Locale.ROOT));
}`,
    },
    {
      task: "Why does the class throw an error when a value is set twice, instead of taking the last one?",
      answer: "Two places in the code want different things, and one of them would lose without knowing. At the start of the program an error is cheap. In production, a silently replaced value is not.",
    },
    {
      task: "Your team has eight services with the same settings class, copied. What is the danger, and what do you do?",
      answer: "A correction reaches only some of them. Put the class into a small shared library. Keep it tiny, so that a new version never forces a big change.",
    },
  ],
  "batches-and-compression-measured": [
    {
      task: "A producer writes 2 records per second into 12 partitions. `linger.ms` is 5. How full are the batches, and is this bad?",
      answer: "Each batch holds one record. It is not bad, because two requests per second cost nothing. Batches matter only when there is much to send.",
    },
    {
      task: "The topic has `compression.type=gzip`, the producer uses `lz4`. What does the broker do, and what do you change?",
      answer: "It unpacks each batch and packs it again. Set the topic back to `producer` by deleting its setting, and choose the method in the producer.",
    },
    {
      task: "A record contains a photo of 3 MB as text in JSON. Name three problems.",
      answer: "It is larger than the default limits. It fills memory in the producer, the brokers and the readers. And it hardly gets smaller. Store the photo as a file and put its address and size into the record.",
    },
  ],
  "copies-and-acknowledgements": [
    {
      task: "You have three copies and a minimum of 2. You restart the brokers one by one for an update. What do you check before each next restart?",
      answer: "That no partition is under-replicated. If a second broker goes down before the first one has caught up, some partitions have only one in-sync copy and refuse writes.",
    },
    {
      task: "Why does nobody run with five copies and a minimum of 5?",
      answer: "Every single failure would stop the writes, and each write would wait for the slowest of five. The minimum should leave room for at least one failure.",
    },
    {
      task: "A new fourth broker is idle after a day, while the others are full. Explain and help.",
      answer: "Existing partitions do not move by themselves. Make a plan with `kafka-reassign-partitions.sh`, which can also propose one with `--generate`. Run it with a limit and finish it with `--verify`.",
    },
  ],
  "segments-retention-and-compaction": [
    {
      task: "`retention.ms` is one day, but the disk still holds records that are five days old. Traffic is low. Explain.",
      answer: "The active segment is closed only after 7 days or 1 GB. As long as new records keep arriving in it, its newest record is young, and the whole file stays. Set `segment.ms` to a few hours.",
    },
    {
      task: "Write the settings for a topic with the prices of 300 stations: only the current price matters, and a deleted station should be visible to readers that were off for a weekend.",
      answer: "Compaction with a longer time for the deletion marks.",
      code: `
cleanup.policy=compact
delete.retention.ms=432000000      # 5 days
min.insync.replicas=2`,
    },
    {
      task: "A team writes events such as \"plus 2 bikes\" with the station as key into a compacted topic. What goes wrong?",
      answer: "After the cleaning, only the last change is left, and the sum can no longer be calculated. Either write the full number of bikes, or use deletion by age and keep all changes.",
    },
  ],
  "groups-old-and-new-protocol": [
    {
      task: "A member keeps a table in memory for each partition, and loading takes 40 seconds. Which two measures from this lesson help most?",
      answer: "A sharing rule that moves little, so cooperative sticky or the new protocol. And fixed names, so that a restart moves nothing at all.",
    },
    {
      task: "Sketch the listener for a program that saves positions by hand and has one open file for each partition.",
      answer: "In the call for new partitions, open the files.",
      code: `
onPartitionsAssigned -> open a file for each new partition
onPartitionsRevoked  -> flush, commitSync for these partitions, close files
onPartitionsLost     -> close files without commit`,
    },
    {
      task: "A group has 3 members and reads 5 topics with 2 partitions each, with the default rule. One member is idle. Name two cures.",
      answer: "Use cooperative sticky or the new protocol, which spread the ten partitions over all three. Or give the topics more partitions, at least three each.",
    },
  ],
  "slow-consumers-and-zombies": [
    {
      task: "200 records per call, 3 seconds for the slowest, limit 5 minutes. Show the problem and give two cures.",
      answer: "200 times 3 is 600 seconds, more than 300. Cure one: at most 80 records per call, which is 240 seconds. Cure two: work in a second thread with `pause`.",
    },
    {
      task: "A worker sets the state of a bike with a plain web call to another service. How can this service protect itself from zombies?",
      answer: "Send the offset or another growing number for the bike with each call. The service stores the highest number for each bike and ignores a call with a number that is not higher.",
    },
    {
      task: "Why is a lock with a run-out time of 30 seconds not enough if the work takes 1 second?",
      answer: "The process can be stopped for longer, for example by a pause of the virtual machine or a long memory cleaning. When it goes on, it still believes that it has the lock. Only a check at the storage finds this.",
    },
  ],
  "share-groups-as-queues": [
    {
      task: "A worker needs up to 90 seconds for a record, and the lock is 30 seconds. What happens, and what are two solutions?",
      answer: "After 30 seconds the record goes to another worker, and the work is done twice. Either raise the lock time of the group, for which the broker's upper limit of 60 seconds must be raised too, or confirm with `RENEW` regularly in explicit mode.",
    },
    {
      task: "Choose the answer: the address in the task is empty. The mail server refuses connections. The mail was sent.",
      answer: "Empty address: `REJECT`, because it will never work. Mail server: `RELEASE`, after a short wait. Sent: `ACCEPT`.",
    },
    {
      task: "Why should \"bike unlocked\" and \"bike locked\" not be handled by a share group that stores the last state?",
      answer: "Two workers could take both records at the same time, and the older one could be written last. The stored state would be wrong. This needs the order for each key, so a consumer group.",
    },
  ],
  "encryption-and-logins": [
    {
      task: "The team wants a listener for a partner with certificates and one for its own programs with passwords. How many ports are needed on each broker, and why not one?",
      answer: "Two listeners and two ports. Each listener has one protocol in the map: `SSL` for certificates, `SASL_SSL` for passwords. The controller listener comes on top on controller nodes.",
    },
    {
      task: "After the change to TLS, a client reports \"unable to find valid certification path\". Which file is missing where?",
      answer: "The client does not know the CA. Its trust store must contain the certificate of the CA, not the one of the broker and never a private key.",
    },
    {
      task: "Why must the first SCRAM user be created while formatting the storage and not with `kafka-configs.sh`?",
      answer: "The tool needs a running broker and a login. The broker itself must log in to the other brokers at its start. Without a stored user, nobody could begin.",
    },
  ],
  "who-may-do-what": [
    {
      task: "A rule allows `User:partner` to read the literal topic `partner.*`. The partner cannot read `partner.rides`. Correct it.",
      answer: "A star works only alone. Use the beginning.",
      code: `
./kafka-acls.sh $CONN --add --allow-principal User:partner \\
  --operation Read --topic partner. --resource-pattern-type prefixed`,
    },
    {
      task: "Which rules does a program need that reads `rides.events` in the group `pricing.main` and writes to `pricing.results`?",
      answer: "`Read` on the topic `rides.events`, `Read` on the group `pricing.main`, and `Write` on the topic `pricing.results`. If it uses transactions, also `Write` and `Describe` on its transactional identifier.",
    },
    {
      task: "Rule 1 denies `User:tom` everything on `prices`. Rule 2 allows `User:tom` to read `prices` and is newer and more exact. May Tom read?",
      answer: "No. A denial always wins, no matter when the rules were made.",
    },
  ],
  "quotas-for-a-shared-cluster": [
    {
      task: "Limit 1 MB per second, measured 1.2 MB per second, window 10 seconds. How long is the pause?",
      answer: "10 times 0.2 divided by 1, so 2 seconds.",
    },
    {
      task: "A producer has the default memory and a limit of 100 kB per second. Can records be lost under a long load? Calculate.",
      answer: "32 MB divided by 100 kB per second is about 335 seconds. That is more than 120, so records at the end of the queue run out of time. The memory should be below 12 MB, better around 1 MB.",
    },
    {
      task: "The cluster grows from 3 to 6 brokers. What happens to a quota of 2 MB per second that was meant as \"about 6 MB in total\"?",
      answer: "It becomes up to 12 MB in total, as soon as the partitions are spread over all six. Set it to 1 MB if the total should stay.",
    },
  ],
  "transactions-step-by-step": [
    {
      task: "A colleague sends an SMS inside the loop between `beginTransaction` and `commitTransaction`. The transaction is cancelled and repeated. What does the customer get, and what is better?",
      answer: "Two messages, because the SMS cannot be taken back. Better write a record \"send SMS\" with an identifier inside the transaction, and let another program send it and remember the identifiers.",
    },
    {
      task: "Why must `rewind` go to the saved positions and not simply skip the batch?",
      answer: "The transaction was cancelled, so neither the results nor the positions are valid. The batch has no result yet. If you go on, its records are never handled by this group.",
    },
    {
      task: "Three instances run as containers with changing names. How do they get stable values for `transactional.id`?",
      answer: "Use a platform feature that gives fixed numbers, for example a StatefulSet in Kubernetes with the names `pricing-0`, `pricing-1` and `pricing-2`, and build the setting from this name.",
    },
  ],
};
