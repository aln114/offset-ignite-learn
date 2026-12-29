import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const networkingDetail: Lesson[] = [
  {
    slug: "networks-access-and-switching",
    title: "Access, cables and switching",
    summary: "Compare the ways into the internet, the cables behind them, and two basic ways to share a line.",
    level: "beginner",
    minutes: 10,
    body: [
      text("Your data travels through very different things before it reaches the first real router."),
      heading("The way in"),
      list(
        "DSL uses the telephone line, with higher frequencies than the voice. Far from the exchange, it gets slow, and downloads are faster than uploads.",
        "Cable uses the television network. Fibre goes to the street, coaxial cable to the houses. Neighbours share the capacity.",
        "Fibre to the home. Often a splitter without electricity serves many houses.",
        "Mobile and satellite. A satellite high above the equator adds about 280 ms for up and down, and low ones far less.",
        "In companies: Ethernet through switches, and Wi-Fi.",
      ),
      heading("What carries it"),
      text("Twisted copper pairs are cheap, twisted so that they disturb each other less. Coaxial cable has two conductors around one axis. Glass fibre carries light, over long ways, and is hard to tap. Radio needs no cable but suffers from walls and reflections."),
      heading("Two ways to share a line"),
      text("Circuit switching reserves a part for the whole conversation, as old telephone networks did."),
      list(
        "By frequency: each gets a band of their own, like radio stations.",
        "By time: each gets a slot in every frame, over and over.",
      ),
      text("Packet switching sends when there is something to send. Each router stores a packet completely before it sends it on."),
      code("Why packets win for data", `
line: 1 Mbit/s, each user needs 100 kbit/s but is active only 10 % of the time
circuits:  1000 / 100 = 10 users at most
packets:   with 35 users, more than 10 are active at once with probability about 0.0004`),
      text("The price: queues, changing delays, and lost packets."),
      heading("A calculation"),
      text("Sending a packet of `L` bits over a line with `R` bit/s takes `L/R`. Over `N` lines in a row, it is `N * L/R`. For `P` packets one after the other, it is `(N + P - 1) * L/R`, because they follow each other as in a pipeline."),
      text("Add the travel time: distance divided by about 200,000 km per second in a cable."),
      text("Traffic intensity is `L * a / R`, where `a` is packets per second. Near 1, the queue grows without limit."),
      note("Analogy: transmission time is how long the cars need to pass the toll gate, and travel time is the drive to the next one."),
      heading("Short history"),
      text("Packet switching was invented in the early 1960s, the first network began in 1969 with four computers, TCP/IP became the common language in 1983, the web came around 1990, and later video, phones and clouds."),
    ],
    check: {
      question: "A line is used at 95 % on average. What do you expect?",
      options: ["No problem, 5 % are free", "Long queues, because traffic comes in bursts", "Exactly 5 % loss", "Faster packets"],
      answer: 1,
      why: "Averages hide the bursts. Waiting rises steeply as the load nears 1.",
    },
  },
  {
    slug: "files-swarms-and-sockets",
    title: "Files, swarms and your own protocol",
    summary: "Understand file transfer and peer-to-peer networks, read HTTP headers, and write programs that talk through sockets.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Web and mail are only two of many conversations."),
      heading("Programs and doors"),
      text("A socket is the door between your program and the network. The address leads to the computer, and the port to the program. A server listens on a known port, such as 80, 443, 25 or 53."),
      code("A server with TCP", `
try (var server = new ServerSocket(6000)) {
    while (true) {
        Socket client = server.accept();                  // a new socket for this client
        Thread.startVirtualThread(() -> answer(client));
    }
}

static void answer(Socket client) {
    try (client;
         var in = new BufferedReader(new InputStreamReader(client.getInputStream()));
         var out = new PrintWriter(client.getOutputStream(), true)) {
        out.println(in.readLine().toUpperCase());
    } catch (IOException e) {
        System.err.println("client lost: " + e.getMessage());
    }
}`),
      text("With UDP, there is no connection. You send a `DatagramPacket` with address and port through a `DatagramSocket`, and nobody promises that it arrives. TCP is a stream of bytes without borders between messages, so agree on a border, such as the end of a line or a length at the start."),
      heading("HTTP a little deeper"),
      list(
        "Without keeping the connection, each object costs two round trips: one to open, one to fetch. Browsers therefore opened several at once. Persistent connections save the first.",
        "Request: line, headers, empty line, body. Response: status line, headers, empty line, body.",
        "`If-Modified-Since` or `If-None-Match` asks whether a copy is still good. The answer 304 has no body.",
        "A cache near the users needs only a moderate hit rate to relieve a full line. Often that is cheaper than a faster one.",
        "Cookies: `Set-Cookie` in the answer, an entry in the browser, `Cookie` in each request, and a table on the server.",
      ),
      heading("Older neighbours"),
      list(
        "FTP uses two connections: one for commands, port 21, and one for each file. It remembers folder and login. It does not encrypt, so use SFTP.",
        "SMTP: `HELO`, `MAIL FROM`, `RCPT TO`, `DATA`, a line with only a dot, `QUIT`. Mail is pushed by the sender. IMAP and POP3 fetch it. MIME says how pictures and files are packed into text.",
      ),
      heading("Everyone helps"),
      text("With one server, the time grows with the number of receivers. In a swarm, everyone who receives also sends."),
      list(
        "A file is cut into pieces. A list or a tracker names others who have some.",
        "Fetch the rarest piece first, so that it spreads.",
        "Give to those who give you most, and look every ten seconds. Every thirty seconds, try somebody new.",
      ),
      text("A distributed hash table finds who has something without a central list. Each computer has a number on a circle and is responsible for keys next to it. With a few well-chosen shortcuts, each search needs about log n steps."),
      heading("DNS records"),
      text("`A` and `AAAA` name to address, `CNAME` alias, `NS` responsible server, `MX` mail server, `TXT` text. A question may be passed on (recursive), or the answer says \"ask there\" (iterative)."),
    ],
    check: {
      question: "A server uses `accept()` in a loop. What does it return?",
      options: ["The first line of text", "A new socket for exactly this client", "The port number", "An IP address"],
      answer: 1,
      why: "The listening socket stays open for others while the new one handles this conversation.",
    },
  },
  {
    slug: "reliability-step-by-step",
    title: "Reliability step by step",
    summary: "Build a reliable protocol from nothing, calculate its window, and follow TCP through its congestion states.",
    level: "advanced",
    minutes: 12,
    body: [
      text("How can two people agree through a bad telephone line? You will add one idea for each problem."),
      heading("The five ideas"),
      list(
        "Bits may flip: a checksum, and the answer \"received\" or \"please again\".",
        "The answer may be damaged: send again, and number the packets, so that a double is noticed. For one at a time, 0 and 1 are enough.",
        "Packets may vanish: a timer. If no answer comes, send again.",
      ),
      text("This stop-and-wait works, but the line is empty most of the time."),
      code("How empty?", `
L/R = 0.008 ms, round trip = 30 ms
use = 0.008 / 30.008 = 0.027 %
to fill the line you would need about 3,750 packets on their way`),
      text("So several are sent without waiting: a window."),
      list(
        "Go-back-N: the receiver accepts only the next in order. After a loss, everything from there comes again. Simple.",
        "Selective repeat: each is confirmed alone, and only missing ones come again. The receiver keeps early ones. The window may be at most half of the numbers, or old and new packets look the same.",
      ),
      text("TCP is between both: its confirmation names the next byte it waits for, and an option lists what has arrived beyond."),
      heading("How long to wait"),
      code("Estimate the round trip", `
average   = 0.875 * average   + 0.125 * sample
variation = 0.75  * variation + 0.25  * |sample - average|
wait      = average + 4 * variation`),
      text("Packets sent twice are not measured, because the answer could belong to either. After each timeout, the waiting time doubles. Three repeated confirmations are an earlier sign of loss: send at once."),
      heading("Opening and closing"),
      text("SYN, SYN-ACK, ACK. Both sides choose a random first number. Closing takes a FIN and an ACK in each direction, and one side waits a while in case the last ACK was lost. Attackers may send many SYN packets and never go on. The defence is a cookie: the server stores nothing and hides the needed facts in its own number."),
      heading("Congestion"),
      list(
        "Slow start: begin small and double each round trip, up to a limit called `ssthresh`.",
        "Then add one packet per round trip.",
        "Three repeated confirmations: `ssthresh` becomes half the window, and it goes on from there (Reno). The older Tahoe begins again at 1.",
        "Timeout: `ssthresh` half, window 1.",
      ),
      text("The result looks like the teeth of a saw. A rough rule: average speed = 1.22 * packet size / (round trip * square root of the loss rate). Long ways therefore need extremely low loss. CUBIC grows by a curve that depends on time and is quicker again near the last limit."),
      heading("Fair?"),
      text("If two connections add equally and both halve, they come to equal shares. But one with a short round trip wins, a program with ten connections gets ten shares, and UDP does not care. Newer routers can mark packets instead of dropping them, which is explicit notification."),
      note("The sender keeps three limits: what the receiver can take, what the network can take, and what your program has written."),
    ],
    check: {
      question: "Window 16 segments, three repeated confirmations with Reno. What next?",
      options: ["1", "8, then plus 1 per round trip", "16", "32"],
      answer: 1,
      why: "The network still delivers, so half is enough. (During recovery, 3 more are added for a moment.)",
    },
  },
  {
    slug: "inside-routers-and-routing-algorithms",
    title: "Inside routers and routing",
    summary: "See how a router moves a packet, cut addresses into networks, and let two algorithms find the shortest way.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A router does two things: it forwards each packet in billionths of a second, and it calculates routes in seconds."),
      heading("The way through"),
      list(
        "Input: receive, check, look up the longest matching entry.",
        "Inside: through memory, a shared bus, or a net of lines that carries several at once.",
        "Output: a queue, then the line.",
      ),
      text("If outputs are too slow, queues grow there. At inputs, a packet at the front whose exit is busy blocks those behind it, even if theirs is free."),
      text("Who goes next? First come first served, by priority, in turns, or in turns with weights, so that each class has a sure share. Which to drop? The last one, or a few by chance early on, as a warning."),
      heading("Cutting addresses"),
      code("A network divided", `
10.20.16.0/23   = 512 addresses, 10.20.16.0 to 10.20.17.255
   /24  10.20.16.0    254 usable
   /25  10.20.17.0    126 usable
   /26  10.20.17.128   62 usable
   /26  10.20.17.192   62 usable`),
      text("A provider can announce one large block for all its customers. If one moves away, the new provider announces the smaller block, and the longest match wins."),
      heading("Fragments and IPv6"),
      text("If an IPv4 packet is too long for a line, it is cut. The pieces have the same number, a position in units of eight bytes and a mark for \"more to come\". Only the receiver joins them. IPv6 leaves this to the sender, has a fixed 40-byte header, no checksum, and a next-header field. Between two IPv6 islands, packets travel inside IPv4 packets: a tunnel."),
      text("A device gets its address through four messages: discover, offer, request, acknowledge. Behind NAT, programs outside cannot simply call in. Open a port by hand or by UPnP, or meet through a server that both can reach."),
      heading("Link state"),
      text("Every router knows the whole map and calculates by Dijkstra's method."),
      code("From A: A-B 2, A-C 5, B-C 1, C-D 3", `
done {A}        B=2  C=5  D=?
done {A,B}      C=3 (via B)
done {A,B,C}    D=6`),
      text("If costs depend on the load, all may jump back and forth together. Let routers calculate at random moments."),
      heading("Distance vector"),
      text("Each knows only its neighbours and their distances: `my way to X = smallest of (cost to neighbour + neighbour's way to X)`. Good news travels fast. Bad news travels slowly, because two routers may believe that the other still has a way and count up to infinity. Remedy: tell the neighbour through whom you go that your way is infinite. This helps only against loops of two."),
      heading("Inside and between companies"),
      list(
        "Inside: RIP counts hops, at most 15, and tells neighbours every 30 seconds. OSPF sends link states to all, allows areas, several equal ways, and login.",
        "Between: BGP. It announces \"I can reach this network, through these companies\". Loops are visible, because one's own number is in the list. Choice: first own rules, then the shortest list, then the nearest exit (\"hot potato\"). A customer does not carry traffic between its two providers, so it simply does not announce it.",
      ),
      heading("To many"),
      text("A broadcast goes to all. To avoid floods, forward only what comes along the shortest way back from the sender, or use a spanning tree. Multicast goes to those who joined a group through IGMP. The same address at many places, anycast, leads to the nearest."),
      heading("Control from outside"),
      text("In software-defined networks, a central program calculates and gives each switch tables with \"match and act\": match fields of any layer, then forward, change or drop. ICMP carries messages such as \"not reachable\" and \"time exceeded\", which `traceroute` uses."),
    ],
    check: {
      question: "Entries: 10.0.0.0/8 to A, 10.1.0.0/16 to B. Where does 10.1.2.3 go?",
      options: ["A", "B", "Both", "Nowhere"],
      answer: 1,
      why: "Both match. The longer prefix is more precise and wins.",
    },
  },
  {
    slug: "links-errors-and-shared-channels",
    title: "Links, errors and sharing a channel",
    summary: "Find damaged bits, take turns on a shared line, and see how switches, virtual networks and labels work.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The lowest layers solve small, clear puzzles."),
      heading("Damaged bits"),
      list(
        "Parity: add a bit so that the number of ones is even. It notices one wrong bit, not two. Parity by rows and columns even finds which one, and can repair it.",
        "Checksum: add 16-bit numbers, then flip all bits. Cheap in software, used by TCP, UDP and IPv4.",
        "CRC: divide by an agreed pattern and send the remainder. It finds all bursts up to the length of the remainder, and cards do it in hardware.",
      ),
      code("A CRC by hand", `
data 110101, pattern 1011 (so 3 extra bits)
110101000 divided by 1011, with XOR in place of minus
remainder 111  ->  send 110101111`),
      heading("Taking turns"),
      list(
        "Divide: time slots, frequencies, or codes. With codes, all send at once, and each is recovered by its own pattern.",
        "By chance: slotted ALOHA sends with some probability in each slot. At best, 37 % of the slots are used well, and 18 % without slots.",
        "Listen first (CSMA). Even so, two may begin nearly together, because the signal needs time.",
        "Notice and stop (CSMA/CD): after the n-th collision, wait a random number of times between 0 and 2^n - 1. Old Ethernet did so.",
        "In turn: a master asks each one, or a token goes round.",
      ),
      heading("Ethernet and switches"),
      text("A frame has both MAC addresses, a type, up to 1,500 bytes and a CRC. Nobody confirms it. A switch learns: \"this address came from that port\". Unknown destinations go to all ports. Between switches with loops, a spanning tree switches some ports off. ARP asks everyone in the local network \"who has 192.168.1.7?\" and remembers the answer for some minutes."),
      text("Compared: a router looks at IP addresses, finds better ways, and stops broadcasts. A switch needs no setup and is quick."),
      heading("Networks within networks"),
      list(
        "VLAN: ports of one switch belong to different networks. Between switches, a tag of four bytes names the network. A router connects them.",
        "MPLS: a short label in front of the packet. Routers follow labels and can choose ways that IP would not.",
        "PPP: framing on a line between two points, with the special byte 01111110, which gets a mark if it is part of the data.",
        "Data centre: racks with a switch on top, several layers above, many equal ways, and a balancer at the entrance.",
      ),
    ],
    check: {
      question: "Which method can repair a single wrong bit by itself?",
      options: ["One parity bit", "Parity by rows and columns", "A checksum", "CRC as used in Ethernet"],
      answer: 1,
      why: "The wrong row and the wrong column cross at the damaged bit.",
    },
  },
  {
    slug: "wireless-mobile-and-media-in-detail",
    title: "Wireless, mobile and live media in detail",
    summary: "Follow a Wi-Fi frame and a moving phone, smooth out delays in calls, and give packets different treatment.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Radio brings two surprises: you cannot hear everybody, and you may move."),
      heading("Radio"),
      list(
        "The signal gets weaker with distance, meets others, and arrives by several ways.",
        "With a better ratio of signal to noise, more bits per symbol are possible. The device changes its speed all the time.",
        "Hidden station: A and C both reach B but do not hear each other.",
      ),
      heading("Wi-Fi"),
      list(
        "A station listens passively for beacons, or asks. Then it joins an access point. Channels 1, 6 and 11 do not overlap at 2.4 GHz.",
        "It cannot notice collisions while sending, so it avoids them: wait until quiet for a while, count down a random number, pausing whenever others send, then send. The receiver confirms after a short pause.",
        "For long frames, first ask \"may I send?\" (RTS). The answer (CTS) is heard by all around, also by the hidden one.",
        "A frame has up to four addresses: receiver, sender, router, and one for special cases.",
        "Bluetooth is a small net with one leader and time slots, jumping between frequencies. To save energy, a station sleeps, and the access point keeps its data until the next beacon.",
      ),
      heading("Cells"),
      text("A town is divided into cells, each with a base station. In 2G, frequency and time slots divided the voice. 3G added a packet network beside it, 4G uses packets for everything, and 5G adds higher frequencies, small cells and shorter delays."),
      text("When you drive on, the station decides on a handover, prepares the next one, and then switches. When you are called, your home network knows where you are. In mobile IP, a home agent sends packets on in a tunnel to where you are. If both sides then talk directly, the detour disappears. TCP takes losses on the radio link for congestion and slows down for no reason, so the link itself repeats lost frames."),
      heading("Calls over the internet"),
      list(
        "A sample every 20 ms, 160 bytes at 64 kbit/s. Up to 150 ms delay is not noticed, and above 400 ms it hurts.",
        "Packets arrive unevenly. Play each one a fixed time after it was made. The longer, the fewer come too late. Clever programs adapt at the beginning of each phrase.",
        "Losses: send an extra packet for every few, the XOR of them, or a thin copy of the previous one with each packet, or spread neighbouring sounds over several packets. Otherwise repeat the last sound.",
        "RTP carries number, time and kind of content. RTCP reports quality. SIP finds the other person, agrees on formats and ends the call.",
      ),
      heading("Video"),
      text("YouTube-like services send by HTTP. The film exists in several qualities, cut into pieces of a few seconds, and a list names them. The player measures and asks for the next piece in the quality that fits. Copies stand close to users, chosen through DNS."),
      heading("Different treatment"),
      list(
        "A bucket of tokens limits a stream: tokens drip in at rate `r`, at most `b` fit, and each packet takes one. In time `t`, at most `r*t + b` packets pass.",
        "Mark packets at the edge and treat them by class inside. That is simple and needs an agreement everywhere.",
        "Reserve for each stream: exact, but every router must remember each one.",
      ),
      note("When bandwidth is plentiful, no one notices the difference. That is why most networks simply build enough."),
    ],
    check: {
      question: "Why does Wi-Fi not notice collisions while sending?",
      options: ["It is too slow", "Its own signal drowns out the others, and hidden stations are not heard", "It has no CRC", "It is forbidden"],
      answer: 1,
      why: "So it avoids them and waits for a confirmation.",
    },
  },
  {
    slug: "network-security-and-tools-in-detail",
    title: "Ciphers, guards and looking at packets",
    summary: "Work through a small encryption example, compare protections on each layer, and record traffic with Wireshark.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Small numbers make the ideas visible. Real keys are hundreds of digits long."),
      heading("Secret by a shared key"),
      text("The oldest way moves letters. It falls quickly to counting letters. Modern block ciphers mix blocks of 128 bits with a key in many rounds. If equal blocks gave equal results, patterns would show. So each block is first mixed with the result of the one before it (CBC), and the first with a random start value. Today, modes that also notice changes, such as GCM, are preferred."),
      heading("Two keys"),
      code("RSA with toy numbers", `
p = 3, q = 11   n = 33   z = 20
e = 7 (no common factor with 20)   d = 3 (7*3 = 21 = 20 + 1)
message 5:  5^7 mod 33 = 14      14^3 mod 33 = 5`),
      text("Both directions work. Encrypting with the private key gives a signature that everyone can check. It is slow, so it only protects a fresh shared key or a hash."),
      heading("Agree in public"),
      code("Diffie-Hellman with toy numbers", `
public: p = 23, g = 5
A chooses 6: 5^6 mod 23 = 8       B chooses 15: 5^15 mod 23 = 19
A: 19^6 mod 23 = 2                B: 8^15 mod 23 = 2     same secret`),
      text("Alone, it does not say who is at the other end. That is why certificates sign it. With fresh numbers each time, old recordings stay closed even if a key is stolen later."),
      heading("Proving who you are"),
      text("\"I am Asha\" proves nothing. A password can be recorded, even if encrypted. So the other side sends a number never used before, and you answer with that number encrypted. A message code from hash and shared key (HMAC) shows that nothing was changed."),
      heading("On each layer"),
      list(
        "Mail: PGP signs the hash, encrypts text and signature with a fresh key, and this key with the receiver's public one.",
        "TLS: agree on methods, check the certificate, derive four keys, then numbered records. The number prevents swapping and repeating, and a closing message shows that nothing was cut off.",
        "IPsec: whole packets between two sites, inside a new packet. That is a VPN.",
        "Wi-Fi: the old WEP reused its short start values and can be broken in minutes. WPA2 and WPA3 are the present ones.",
      ),
      heading("At the border"),
      list(
        "Packet filter: rules by address, port and direction. \"Only answers to connections from inside\" is recognised by the ACK bit, or better by a table of connections.",
        "Application gateway: understands the content, one for each kind.",
        "Intrusion detection compares traffic with known signatures or with the usual picture. The first misses new attacks, and the second raises false alarms.",
        "Servers for the public stand in a zone between two walls (DMZ).",
      ),
      heading("Management"),
      text("A manager asks agents for values from a structured list, or an agent reports by itself (trap). SNMP version 3 adds login and encryption. ASN.1 describes data so that every computer reads it alike: type, length, value."),
      heading("Look for yourself"),
      text("Wireshark shows recorded packets in layers. Record only on your own network or with permission."),
      code("Filters to try", `
dns
http.request
tcp.flags.syn == 1 && tcp.flags.ack == 0
ip.addr == 192.168.1.7 && tcp.port == 443
tcp.analysis.retransmission`),
      text("\"Follow TCP stream\" shows the whole conversation. On the command line, `tcpdump -i eth0 -w file.pcap port 53` records."),
    ],
    check: {
      question: "Why is RSA not used for a whole film?",
      options: ["It is not secure", "It is very slow, so it only protects the shared key", "Films have no hash", "It needs a password"],
      answer: 1,
      why: "A fast shared-key cipher does the bulk.",
    },
  },
  {
    slug: "write-your-own-client-and-server",
    title: "Write your own client and server",
    summary: "Two small Java programs that talk with each other, first with UDP and then with TCP, and what each line does on the wire.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A socket is the door between your program and the network. You push bytes out, and the operating system does the rest."),
      heading("UDP: throw a letter"),
      code("UDP server and client", `
// server
try (var socket = new DatagramSocket(9000)) {
    byte[] buf = new byte[1500];
    while (true) {
        var in = new DatagramPacket(buf, buf.length);
        socket.receive(in);                                   // waits for a packet
        String text = new String(in.getData(), 0, in.getLength(), UTF_8);
        byte[] answer = text.toUpperCase().getBytes(UTF_8);
        socket.send(new DatagramPacket(answer, answer.length, in.getSocketAddress()));
    }
}
// client
try (var socket = new DatagramSocket()) {
    socket.setSoTimeout(1000);
    byte[] data = "hello".getBytes(UTF_8);
    socket.send(new DatagramPacket(data, data.length, InetAddress.getLoopbackAddress(), 9000));
    var in = new DatagramPacket(new byte[1500], 1500);
    socket.receive(in);                                       // SocketTimeoutException if it got lost
}`),
      text("There is no connection. Each packet carries the address. It can get lost, come twice, or in another order. One `receive` gives exactly one packet."),
      heading("TCP: a telephone call"),
      code("TCP server, one virtual thread for each caller", `
try (var server = new ServerSocket(9001)) {
    while (true) {
        Socket s = server.accept();                           // a new socket for this caller
        Thread.startVirtualThread(() -> {
            try (s; var in = new BufferedReader(new InputStreamReader(s.getInputStream(), UTF_8));
                 var out = new PrintWriter(s.getOutputStream(), true, UTF_8)) {
                String line;
                while ((line = in.readLine()) != null) out.println(line.toUpperCase());
            } catch (IOException e) { System.err.println(e.getMessage()); }
        });
    }
}`),
      code("TCP client", `
try (var s = new Socket("localhost", 9001);
     var in = new BufferedReader(new InputStreamReader(s.getInputStream(), UTF_8));
     var out = new PrintWriter(s.getOutputStream(), true, UTF_8)) {
    out.println("hello");
    System.out.println(in.readLine());                        // HELLO
}`),
      text("The server has one door for new callers and one more socket for each conversation. `new Socket` does the three-way handshake."),
      heading("A stream has no envelopes"),
      text("TCP keeps the order, but not the borders. Two `write` calls may arrive as one `read`, or one as three. So your protocol must say where a message ends: with a line break, or with the length in front."),
      heading("Who starts?"),
      text("The server must be running before a TCP client connects, or you get \"connection refused\". With UDP, the first packet simply disappears."),
      text("If you restart a server and see \"address already in use\", old connections are still in `TIME_WAIT`. `setReuseAddress(true)` before binding helps."),
      heading("Test without a client"),
      text("`nc localhost 9001` is a client for TCP, `nc -u localhost 9000` for UDP."),
    ],
    check: {
      question: "Your program sends \"ab\" and \"cd\" with two calls over TCP. What can the other side read at once?",
      options: ["Only \"ab\"", "\"abcd\", \"ab\" or even \"a\"", "Always both separately", "Nothing"],
      answer: 1,
      why: "TCP carries a stream of bytes and does not know your messages.",
    },
  },
  {
    slug: "older-networks-and-what-they-taught",
    title: "Older networks and what they taught us",
    summary: "X.25, frame relay, ATM, token ring, ISDN and others: how they worked, why they disappeared, and what lives on in them.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("You will find these names in books and in old buildings. Each solved a real problem, and its ideas came back."),
      heading("Circuits or packets?"),
      text("The telephone network reserved a line for each call. In one cable, calls were separated by frequency (each has its own band) or by time (each has its own slot). An American T1 line carried 24 calls in 1.544 Mbit/s, a European E1 line 32 channels in 2.048 Mbit/s. The bandwidth is certain, but wasted while nobody speaks. Packets share the line, and with many occasional users far more fit in."),
      code("A line of 4 Mbit/s; each user needs 500 kbit/s, but only for 5% of the time", `
circuits:  exactly 8 users
packets:   with 50 users, more than 8 are active at once in only about 0.1% of the time`),
      heading("Virtual circuits"),
      text("Between both lies a third way: packets that follow a prepared way. During the setup, each switch notes \"what arrives here with number 12 leaves there with number 22\". Packets then carry only a short number."),
      list(
        "X.25 (1970s): every switch checked and repeated damaged packets. Right for bad lines, slow for good ones.",
        "Frame relay (1990s): no repeating in the net. Companies connected their offices with it. You bought a committed rate, and what went beyond it was marked and dropped first.",
        "ATM: cells of exactly 53 bytes, 5 of them header. Small, equal pieces keep the voice smooth. It had classes from \"constant rate\" to \"what is left\". It was too complicated against cheap Ethernet, but lived for long inside DSL.",
        "MPLS lives today: a short label in front of the IP packet lets providers choose ways and build private networks for companies.",
      ),
      heading("Local networks"),
      list(
        "Token ring (IBM): stations form a ring, and only who holds the token may send. No collisions, and fair under load. FDDI did the same with glass fibre at 100 Mbit/s.",
        "ALOHA (Hawaii, 1970): everybody sends when they want, and repeats after a collision. At most 18% of the time is useful, and 37% with fixed slots.",
        "Old Ethernet: one shared cable. Listen first, stop at a collision, then wait a random time that doubles its range. Today every device has its own cable to a switch, so there are no collisions.",
      ),
      heading("Other families of protocols"),
      text("Before IP won, there were AppleTalk for Macs, IPX from Novell for file servers, NetBIOS from IBM and Microsoft, DECnet, and SNA for mainframes. The OSI model with its seven layers was planned as the world standard. Its protocols are gone, but its numbers remained: \"layer 7\" is the application, \"layer 4\" is transport, \"layer 3\" is IP, and \"layer 2\" is Ethernet."),
      heading("Getting home"),
      text("Modems turned bits into tones, up to 56 kbit/s. ISDN gave two digital channels of 64 kbit/s. DSL uses higher frequencies of the same telephone wire, so the length of the wire decides the speed. Cable networks share the television cable among neighbours. Glass fibre to the house now replaces all of them."),
      heading("What lives on"),
      list(
        "Labels and prepared ways: MPLS and software-defined networks.",
        "Turn-taking: Bluetooth and, for some traffic, new Wi-Fi.",
        "Random waiting: Wi-Fi, and every good retry in your code.",
        "\"Keep the net simple and repair at the ends\": TCP over IP.",
      ),
    ],
    check: {
      question: "Why did X.25 repeat packets at every switch, while the internet repeats only at the ends?",
      options: ["By mistake", "Its lines had many errors, so repairing close by saved time", "Computers were faster", "To save money"],
      answer: 1,
      why: "With good glass fibre, errors are rare, and the work at every switch costs more than it brings.",
    },
  },
  {
    slug: "quality-for-voice-and-video",
    title: "Quality for voice and video",
    summary: "Delay, jitter and loss, buffers that hide them, and routers that serve important packets first.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A file may arrive late. A voice may not. This lesson shows what helps when the network makes no promise."),
      heading("How much delay is too much?"),
      text("For a conversation, up to 150 ms one way is not noticed. Up to 400 ms is tolerable. Above that, people talk at the same time. Between 1% and 10% of lost packets can be hidden, depending on the codec."),
      heading("Jitter"),
      text("Packets leave every 20 ms but arrive unevenly. The receiver waits a little and plays from a buffer. Each packet has a number and a time stamp."),
      list(
        "Fixed delay: play each packet a time q after it was made. Larger q: fewer gaps, more waiting.",
        "Adaptive delay: estimate the average delay d and its variation v during the call, and start each new spurt of speech at `d + 4v`. The pauses between sentences grow or shrink a little, and nobody notices.",
      ),
      code("The estimate, renewed with every packet", `
d = (1 - u) * d + u * (arrival - sent)
v = (1 - u) * v + u * |arrival - sent - d|          u about 0.01`),
      heading("Hiding loss"),
      list(
        "Forward error correction: after every n packets, send one more with the XOR of them. One lost packet can be calculated. It costs 1/n more bandwidth, and waiting.",
        "A second stream in poor quality rides along with the next packet.",
        "Interleaving: each packet carries small pieces from different moments. A loss makes many tiny gaps in place of one large one. It costs no bandwidth, only time.",
        "Repeat the last piece more quietly.",
      ),
      heading("RTP and SIP"),
      text("RTP adds number, time stamp and kind of content to UDP. RTCP reports loss and jitter back. SIP sets up the call: `INVITE` with the codecs you speak, ringing, `200 OK`, `ACK`, and at the end `BYE`. A registrar knows at which address a person is now. In the browser, WebRTC does all of this."),
      heading("Routers with a sense of order"),
      text("The normal queue serves whoever comes first. Others:"),
      list(
        "Priority: voice always first. A flood of voice lets the others starve.",
        "Round robin: one from each class in turn. Weighted fair queuing gives each class a fixed share, and unused shares go to the others.",
        "Who is thrown out? Not always the last. RED drops some packets at random before the queue is full, so that senders slow down in time.",
      ),
      heading("Leaky and token bucket"),
      text("Tokens fall into a bucket with rate r, at most b of them. A packet needs a token to leave. So over a time t, at most `r*t + b` packets pass: an average and a burst. Together with fair queuing, the longest waiting time is known: about `b / R`, where R is the guaranteed rate."),
      text("The same bucket limits requests to your API."),
      heading("Two plans for a better net"),
      list(
        "Differentiated services: the edge marks packets, and the inside treats a few classes differently. Simple, and used inside companies and providers.",
        "Integrated services: each call reserves room in every router with the protocol RSVP. If there is none, the call is refused. A real promise, but too much bookkeeping for the whole internet.",
      ),
      text("In the open internet, neither holds from end to end. Enough bandwidth, content close to the user, and streams that adapt their quality have solved most of it."),
    ],
    check: {
      question: "Why does a video call not simply use TCP for the sound?",
      options: ["TCP cannot carry sound", "Waiting for a repeated packet is worse than a tiny gap", "UDP is encrypted", "TCP is more expensive"],
      answer: 1,
      why: "A packet that arrives after its moment is useless.",
    },
  },
  {
    slug: "watching-and-steering-networks",
    title: "Watching and steering networks",
    summary: "SNMP and its tables, a language for data, address translation of moving devices, and programmable networks.",
    level: "advanced",
    minutes: 10,
    body: [
      text("With one router, you log in and look. With a thousand, you need a system."),
      heading("Five tasks"),
      text("Faults, configuration, accounts of use, performance and security. In all of them, a manager asks many agents."),
      heading("SNMP"),
      text("Every device has an agent with a tree of values, the MIB. Each value has a number such as `1.3.6.1.2.1.1.3.0`, the time since the last start."),
      code("Ask a router", `
snmpget  -v3 -l authPriv -u watcher ... router1 sysUpTime.0
snmpwalk -v3 -l authPriv -u watcher ... router1 ifTable      # all interfaces with their counters`),
      list(
        "`GetRequest`, `GetNextRequest`, `GetBulkRequest` read. `SetRequest` changes. A `Trap` is sent by the device itself when something happens.",
        "Counters only grow, and start at 0 again when they are full. So look at the difference between two moments.",
        "Versions 1 and 2 have only a shared word in clear text. Use version 3, with login, encryption and views.",
      ),
      text("Newer devices send streams of values themselves, and are configured with NETCONF or gNMI. Prometheus can read SNMP through an exporter."),
      heading("One language for data"),
      text("Two machines may order the bytes of a number differently. Big-endian writes the large part first, little-endian the small. The network uses big-endian. ASN.1 describes data independently of a machine, and its encoding rule writes type, length, value."),
      code("The number 259 in type, length, value", `
02  02  01 03        type 2 = INTEGER, two bytes, 1*256 + 3`),
      text("Certificates still use ASN.1. The same idea lives in Protocol Buffers."),
      heading("Devices that move"),
      text("Your phone goes from one radio cell to the next, and the call goes on. How?"),
      list(
        "Every subscriber has a home network, which always knows where they are.",
        "A call goes to the home network first and is passed on (indirect), or the caller asks for the place and calls directly.",
        "During a handoff, the phone reports the strength of the neighbours, the old station prepares the new one, and only then does it switch. An anchor remains the fixed point of the way.",
      ),
      text("Mobile IP does the same for addresses: a home agent catches packets and sends them on in a tunnel. For the web it is hardly needed, because applications connect again, and QUIC keeps a connection by its own number when the address changes."),
      heading("Networks as a program"),
      text("In a classic router, one part finds ways and another moves packets. In software-defined networks, a central controller calculates the ways and writes tables into simple switches: \"if the packet looks like this, do that\". Clouds build their virtual networks this way."),
    ],
    check: {
      question: "A counter shows 4,294,967,000 and a minute later 1,200. What happened?",
      options: ["The device is broken", "It has run over its largest value and begun again", "Somebody deleted data", "Traffic became negative"],
      answer: 1,
      why: "Use the 64-bit counters, and let your tool correct the jump.",
    },
  },
];
