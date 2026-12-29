import type { ExerciseSet } from "../types";

export const networkingInDepth: ExerciseSet = {
  "delay-in-milliseconds": [
    {
      task: "You upload a photo of 500 kilobytes over 20 Mbit/s. The way takes 40 ms. When has the last bit arrived? And with 40 Mbit/s?",
      answer: "500,000 * 8 / 20,000,000 = 200 ms for sending, plus 40 ms, so 240 ms. With the double rate, 100 + 40 = 140 ms. The time does not halve, because the 40 ms stay.",
    },
    {
      task: "A van drives three hours with 20 disks of 10 terabytes each. What rate is this? Is it better than a line of 10 Gbit/s?",
      answer: "200 terabytes are 1.6 * 10^15 bits. Divided by 10,800 seconds, this is about 148 Gbit/s, so the van wins by far for the whole amount. But the first byte arrives after three hours. (Copying to the disks and back is not counted.)",
    },
    {
      task: "In `delay.py`, move the server to 9,000 km away. What does the way there and back cost now?",
      answer: "The long line now takes 45 ms, so one way is about 45.8 ms, and there and back about 91.5 ms.",
    },
  ],
  "queues-you-can-measure": [
    {
      task: "On each of 8 lines, 0.5 percent of the packets are lost. What part arrives at the end?",
      answer: "0.995 multiplied by itself 8 times is about 0.961. So nearly 4 percent are lost on the whole way, although each line looks good.",
    },
    {
      task: "A router forwards 500 packets per second, and each waits 40 ms on average. How many are in its queue on average?",
      answer: "Rate times waiting time: 500 * 0.040 = 20 packets. This rule holds for every queue, also in a shop.",
    },
    {
      task: "Ten packets arrive at an empty line at the same moment. Sending one takes 2 ms. What is the average waiting time?",
      answer: "The first waits 0 ms, the last 18 ms. The average is 9 ms.",
    },
    {
      task: "In the simulation, which queue would you choose for calls, and which for backups?",
      answer: "A short one for calls, because an old voice packet is worthless. For backups, a longer one, because only the total amount counts.",
    },
  ],
  "one-page-three-versions-of-http": [
    {
      task: "How many round trips does a page with 8 small files cost over HTTP/1.1 if each needs a new connection without TLS, one after the other? And over one connection that stays open?",
      answer: "Two trips each (open, fetch) for the page and 8 files: 18. With one open connection: 1 to open and 9 to fetch, so 10.",
    },
    {
      task: "In `page.py`, set the round trip to 5 ms. What happens to the differences?",
      answer: "They shrink to a few hundredths of a second for the better versions. New versions help most when the server is far away.",
    },
    {
      task: "Why must a client not simply read \"until nothing more comes\" to get an HTTP/1.1 answer?",
      answer: "The connection stays open, so the read would wait until a timeout. The end is known only from the length or the chunks.",
    },
  ],
  "mail-that-proves-its-sender": [
    {
      task: "Your program gets `451 try again later` from a mail server, and another time `550 no such user`. What should it do?",
      answer: "With 451, keep the message and try again after some minutes, then with longer pauses. With 550, stop, and remove the address from the list. Repeating it would harm your reputation.",
    },
    {
      task: "A colleague wants to begin with `p=reject` on the first day. What can go wrong?",
      answer: "Forgotten honest senders, such as the invoice system, are refused at once. Begin with `p=none` and find them in the reports.",
    },
    {
      task: "Why is encryption between servers not enough to prove the sender?",
      answer: "It protects the way, not the statement. Somebody can send a false `From:` over a perfectly encrypted line.",
    },
  ],
  "a-dns-question-byte-by-byte": [
    {
      task: "Write the bytes for the name `mail.tilda.example`. How many are they?",
      answer: "4 \"mail\", 5 \"tilda\", 7 \"example\", then 0: 1+4 + 1+5 + 1+7 + 1 = 20 bytes.",
    },
    {
      task: "An answer contains the two bytes `c0 0c` at the place of a name. What do they mean?",
      answer: "A pointer to position 12. This is directly after the header, so it is the name from the question.",
    },
    {
      task: "You move a shop to a new address tomorrow. The record has a time to live of 86,400. What do you do today?",
      answer: "Lower it to 300 today. After one day at most, all caches have the short time, and tomorrow's change is known everywhere within about five minutes. Raise it again later.",
    },
  ],
  "sockets-in-python": [
    {
      task: "Change the protocol so that a message ends with a line break. Which text can then no longer be sent as it is?",
      answer: "Text that contains a line break itself. You must forbid it or write it in another way, for example as `\\n` in JSON, which never contains a real line break inside a text.",
    },
    {
      task: "A client opens a connection, sends two bytes and then nothing more. What does our server do?",
      answer: "It waits for the other two bytes of the length. After 30 seconds without data, a timeout is raised, which is an `OSError`, and the thread ends. Without the timeout, it would stay for ever.",
    },
    {
      task: "How would you recognise a repeated order over UDP?",
      answer: "Each order gets a random number, made once by the client. The server keeps the numbers it has seen with their answers. A repeat gets the old answer and is not carried out again.",
    },
  ],
  "reliable-delivery-from-nothing": [
    {
      task: "A program sends \"add 10 euros to the account\" and repeats it after a timeout. Which of the four ideas is missing if the account sometimes gets 20?",
      answer: "The number. The receiver must recognise the repeat, not add again, and send the old answer once more.",
    },
    {
      task: "Why is it dangerous to set the clock shorter than the round trip?",
      answer: "Every piece is sent at least twice, although nothing was lost. The result stays correct, but half of the line is wasted, and in a crowded network this makes the crowd worse.",
    },
    {
      task: "For what part of the time is the line used with packets of 1,500 bytes, 10 Mbit/s and a round trip of 4 ms?",
      answer: "Sending takes 1.2 ms. 1.2 / (4 + 1.2) is about 23 percent.",
    },
  ],
  "a-window-that-fills-the-line": [
    {
      task: "Packets have 3-bit numbers. What is the largest window for go back and for selective?",
      answer: "There are 8 numbers. Go back can use 7, selective 4.",
    },
    {
      task: "In go back, the ACKs for 10, 11 and 12 are lost, and the one for 13 arrives. What does the sender do?",
      answer: "It moves `base` to 14 and sends nothing again. The ACK for 13 says that everything up to 13 is there.",
    },
    {
      task: "In `window.py`, set the window to 80. What changes without loss, and why?",
      answer: "The total time stays nearly the same, because about 41 packets already fill the line. The other packets stand in the queue of the sender.",
    },
  ],
  "tcp-with-real-numbers": [
    {
      task: "A segment has sequence number 40,000 and 1,200 bytes of data. Which ACK confirms it?",
      answer: "41,200, the number of the next byte.",
    },
    {
      task: "Sequence numbers have 32 bits. After how much time do they repeat at 10 Gbit/s? Why is that a problem?",
      answer: "2^32 bytes are about 34.4 billion bits, so after about 3.4 seconds. A delayed old segment could fit into the new round. A time stamp option in the header lets the receiver recognise it.",
    },
    {
      task: "Your program writes a header of 50 bytes, then a body of 60 bytes, and each request takes 40 ms too long. What do you suspect?",
      answer: "Nagle's rule together with the delayed ACK. Put both parts into one `sendall`, or set `TCP_NODELAY`.",
    },
  ],
  "finding-a-fair-speed": [
    {
      task: "A flow has a window of 24 segments after slow start has ended. Nothing is lost for 6 round trips, then three repeated ACKs arrive. What is the window with the classic rule?",
      answer: "24 + 6 = 30, then half: 15. From there it grows by 1 per round trip again.",
    },
    {
      task: "How many round trips does a file of 60 segments need at the start, with a first window of 10 and no loss? The opening of the connection is not counted.",
      answer: "10, then 20, then 30 of the allowed 40: 3 round trips.",
    },
    {
      task: "A download from far away reaches only 14 Mbit/s with a round trip of 100 ms, although both lines have 1 Gbit/s. Name two possible causes and two remedies.",
      answer: "A little loss (about 1 in 10,000 is enough for the classic rule), or a window that is too small. Remedies: a copy near the users, a sender with CUBIC or BBR, larger buffers, or several connections at once.",
    },
  ],
  "inside-an-ip-packet": [
    {
      task: "A header begins with `46`. How long is it, and what does that tell you?",
      answer: "Version 4 and 6 words of 4 bytes, so 24 bytes. It contains 4 bytes of options, which is rare.",
    },
    {
      task: "4,000 bytes of data shall cross a line with an MTU of 1,500. Give size and offset field of each piece.",
      answer: "The room is 1,480, which 8 divides. Pieces: 1,480 with offset 0, 1,480 with offset 185, 1,040 with offset 370.",
    },
    {
      task: "Why must every router calculate the header checksum anew, and why did IPv6 drop it?",
      answer: "The TTL changes at every router, and with it the sum. IPv6 saves this work, because the link below and TCP or UDP above check already.",
    },
  ],
  "cutting-address-space": [
    {
      task: "Which network does `10.66.77.88/21` belong to, and what is its last address?",
      answer: "Blocks of 8 in the third number. The multiple below 77 is 72, so `10.66.72.0/21`, and the last address is `10.66.79.255`.",
    },
    {
      task: "Can `172.20.10.0/24` and `172.20.11.0/24` be written as one route? And `172.20.11.0/24` with `172.20.12.0/24`?",
      answer: "The first pair is `172.20.10.0/23`. The second is not possible, because a `/23` cannot begin at 11.",
    },
    {
      task: "A table has `10.0.0.0/8` to A and `10.9.0.0/16` to B. The line to B fails, and the entry for B is removed. What happens to packets for `10.9.1.1`?",
      answer: "They follow the shorter prefix to A. If A does not know a way, it may send them back, and a loop arises until the TTL is used up. An entry that throws such packets away prevents this.",
    },
  ],
  "shared-addresses-and-ipv6": [
    {
      task: "Shorten `2001:0db8:0000:0012:0000:0000:0000:0007`.",
      answer: "`2001:db8:0:12::7`. Only one run may become `::`, and one takes the longest.",
    },
    {
      task: "Two laptops at home open the same website with the same source port. How does the router tell the answers apart?",
      answer: "It has given each connection its own outside port. The port in the answer leads to the right entry.",
    },
    {
      task: "A chat program loses its UDP connection when nobody writes for two minutes. What is the likely reason, and what helps?",
      answer: "The entry in the NAT table has expired. A small packet every 20 to 25 seconds keeps it alive.",
    },
  ],
  "routes-from-a-map": [
    {
      task: "Calculate the cost from A to every router if the line D-E is broken. Use paper first.",
      answer: "C 1, B 3, D 8, E 11 (over C directly), F 14 (over D).",
    },
    {
      task: "Between A and C there is a very slow line of cost 1, set by mistake. What do you see, and how do you correct it?",
      answer: "Nearly all traffic of A goes over the slow line, and queues grow there. Set the cost higher, for example to 20, on both sides.",
    },
    {
      task: "Why does the method fail with a negative cost?",
      answer: "It fixes a router as soon as it is the cheapest open one. A later line with a negative cost could still make a way to it cheaper, but fixed routers are not looked at again.",
    },
  ],
  "routes-from-rumours": [
    {
      task: "A router has neighbours X (cost 2) and Y (cost 5). X reports 9 to the target, and Y reports 4. What does the router enter?",
      answer: "Over X 11, over Y 9. It enters 9 over Y and tells the others 9.",
    },
    {
      task: "A line becomes cheaper instead of breaking. Why is that no problem?",
      answer: "A smaller value is correct for everyone who hears it and is taken over at once. After as many rounds as the network is wide, all know it.",
    },
    {
      task: "Add the line P-R with cost 10 to the example and break Q-R again without poison. Where does the counting end?",
      answer: "As soon as the false way costs more than the real one. P then goes directly to R with 10, and Q over P with 11. A spare way ends the counting, but only after many rounds.",
    },
  ],
  "routes-between-companies": [
    {
      task: "A network hears about the same prefix from a customer with 5 numbers in the path, and from a peer with 2. Which does it choose?",
      answer: "Usually the customer. The preference is compared before the length.",
    },
    {
      task: "Your ROA allows `/22` up to `/24`, but you announce only the `/22`. What is the danger?",
      answer: "Somebody can announce a `/24` out of it with your number as the origin. It counts as valid and wins by the longest match. Allow only what you announce.",
    },
    {
      task: "Users of one provider cannot reach you, all others can. Which data do you collect?",
      answer: "Traceroutes in both directions, the time of the beginning, and the path to your prefix as seen from that provider, for example from a public looking glass, a website where a network shows its table.",
    },
  ],
  "programmable-switches-and-equal-paths": [
    {
      task: "A rack has 32 servers with 10 Gbit/s and two lines upwards with 40 Gbit/s. What is the oversubscription? What happens if one of the lines fails?",
      answer: "320 to 80, so 4 to 1. After the failure, 320 to 40, so 8 to 1. The network still works, but large copies become slow.",
    },
    {
      task: "Write a rule for `flow.py` that lets only 10.2.0.0/16 reach port 22 of 10.1.0.0/16.",
      answer: "Two rules: priority 25 with `{\"src\": \"10.2.0.0/16\", \"dst\": \"10.1.0.0/16\", \"dport\": 22}` to `port 1`, and priority 22 with `{\"dst\": \"10.1.0.0/16\", \"dport\": 22}` to `drop`. The more exact one needs the higher priority.",
    },
    {
      task: "Why should all switches of a data centre not use exactly the same hash?",
      answer: "The flows that arrive at a second switch were already chosen by the first one's hash. With the same calculation, they would all get the same result again and use only one of its lines. So each switch mixes in a number of its own.",
    },
  ],
  "frames-and-check-bits": [
    {
      task: "Calculate the check bits for `1011` with the generator `1101`.",
      answer: "`1011000` divided by `1101`: the rest is `100`. So `1011100` is sent.",
    },
    {
      task: "How many frames of the smallest size (64 bytes) fit on a line of 1 Gbit/s per second?",
      answer: "On the wire, each needs 64 + 8 + 12 = 84 bytes, or 672 bits. That gives about 1.49 million frames per second.",
    },
    {
      task: "A cable has been bent. The connection works, but copies are slow. Which number do you look at?",
      answer: "The counter of frames with a wrong check number (`ip -s link` or `ethtool -S` on Linux, or the switch's own). If it grows, change the cable.",
    },
  ],
  "switches-that-learn": [
    {
      task: "Three switches stand in a row, 1 - 2 - 3. A computer at switch 1 has never sent anything. Another one at switch 3 sends to it. What do the switches do?",
      answer: "All flood the frame, because nobody knows the target. But all of them learn where the sender is. The answer then goes straight back.",
    },
    {
      task: "The guests' Wi-Fi shall not reach the printer in the office network. How do you do it?",
      answer: "Put guests into their own VLAN, let the router send them only to the internet, and allow nothing from this VLAN to the office VLAN.",
    },
    {
      task: "Suddenly the whole office network is slow, and all lamps on the switches flicker without a pause. What do you do first?",
      answer: "Suspect a circle. Look at which ports the learned addresses jump, and pull the cable that was plugged in last. Then turn on the spanning tree protection for office ports.",
    },
  ],
  "many-speakers-one-channel": [
    {
      task: "Three stations have collided for the third time in a row. From which range does each choose its pause in the model?",
      answer: "From 0 to 7 slots, because the range is 2^3.",
    },
    {
      task: "In `listening`, set `frame=2`. What do you expect, and why?",
      answer: "The useful part falls to about 0.65, because each collision and each pause now costs about as much as a frame.",
    },
    {
      task: "A phone at the edge gets 6 Mbit/s, a laptop near the access point 600. Both load the same amount in turn, frame by frame. Who uses the air?",
      answer: "The phone, for nearly all of the time, because its frames take 100 times as long. The laptop becomes slow as well.",
    },
  ],
  "radio-by-numbers": [
    {
      task: "How much is 25 dB as a ratio?",
      answer: "10^(25/10), about 316.",
    },
    {
      task: "Two senders use the codes [1, 1] and [1, -1]. In the air you hear [0, 2]. Which bits were sent?",
      answer: "With the first code: 0 + 2 = 2, so 1. With the second: 0 - 2 = -2, so 0.",
    },
    {
      task: "A sensor sends 20 bytes every five seconds over mobile. What would you change, and what is the price?",
      answer: "Collect values and send them once every few minutes. The battery lasts longer, and headers cost less. The price is that values arrive later.",
    },
  ],
  "records-nobody-can-change": [
    {
      task: "A device opens a garage with a fixed secret code sent by radio. What is the weakness, and what is the remedy?",
      answer: "Somebody can record the code and send it again. Let the garage ask with a fresh random number, or use a counter that both sides check and that never goes back.",
    },
    {
      task: "A connection carries \"pay all invoices\" and then breaks off without the closing record. What should the receiver do?",
      answer: "Not trust that the message was complete. It treats the missing end as an error, and carries out only complete requests.",
    },
    {
      task: "A colleague writes `verify=False` because a test server has its own certificate. What do you suggest?",
      answer: "Give the program the certificate of the own authority as a trusted file. With the check off, anyone on the way can pretend to be the server, and such lines tend to reach production.",
    },
  ],
  "voice-and-video-by-numbers": [
    {
      task: "Four packets of 4 bits are 1010, 0110, 0001 and 1111. What is the extra packet? The second is lost. How do you get it back?",
      answer: "1010 xor 0110 = 1100, xor 0001 = 1101, xor 1111 = 0010. The lost one is the XOR of the rest: 1010 xor 0001 xor 1111 xor 0010 = 0110.",
    },
    {
      task: "A meeting has 6 people, each sending 2 Mbit/s of video. What does each one send and receive without a server, and with a server that passes the streams on?",
      answer: "Without: send 5 * 2 = 10, receive 10. With a server: send 2, receive 10. Upload is often the narrow side, so meetings use a server.",
    },
    {
      task: "A film has 3 Mbit/s and the line brings 2. The player begins when 60 megabits are stored. How long is it until the start, and how long does the film then run without a stop?",
      answer: "60 / 2 = 30 s until the start. While it plays, the store shrinks by 1 Mbit per second, so it lasts 60 s.",
    },
  ],
  "finding-the-faulty-layer": [
    {
      task: "The counter of a card shows 4,294,960,000, and 10 seconds later 40,000. The counter has 32 bits. How many bytes were counted, and what is the rate?",
      answer: "(40,000 - 4,294,960,000) modulo 2^32 = 47,296 bytes. That is about 38 kbit/s.",
    },
    {
      task: "From the server itself, `layers.py` works with `127.0.0.1`. From another machine, connect is refused at once. What do you suspect?",
      answer: "The program listens only on `127.0.0.1`. `ss -tlnp` shows it. Let it listen on the address of the network card and check the firewall rules at the same time.",
    },
    {
      task: "Name the layer for each: \"no route to host\", \"connection refused\", \"name not known\", \"404\".",
      answer: "Network layer (or ARP on the last line), transport layer, application layer with DNS, application layer with HTTP.",
    },
  ],
};
