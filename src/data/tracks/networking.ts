import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { networkingDetail } from "./detail/networking";

export const networking: Track = {
  id: "networking",
  title: "Computer networking",
  description: "Follow data from an application down to the cable and back, layer by layer.",
  lessons: [
    {
      slug: "how-the-internet-fits-together",
      title: "How the internet fits together",
      summary: "See what hosts, routers and providers do, why data travels in packets, and where delay and loss come from.",
      level: "beginner",
      minutes: 9,
      body: [
        text("The internet is a network of networks. Computers at the edge, called hosts, run the applications. Between them, routers pass data along from link to link."),
        text("A protocol is an agreement on which messages are sent, in which order, and what each side does with them. Two people greeting each other follow one too."),
        heading("Getting connected"),
        text("Homes use fibre, cable, telephone lines or mobile networks. Companies use Ethernet and Wi-Fi. An internet provider, ISP, connects them. Small providers buy from larger ones, and many networks meet at exchange points to swap traffic directly. Large content companies run networks of their own."),
        heading("Packets"),
        text("A message is cut into packets, and each finds its way independently. Many users share a link, and each uses it only while sending. This is packet switching. The old telephone network reserved a line for the whole call, called circuit switching. That guarantees a rate, and wastes the line during silence."),
        heading("Four delays at each router"),
        list(
          "Processing: read the address and check for errors.",
          "Queueing: wait until the link is free. Varies most.",
          "Transmission: push all the bits onto the link. Packet size divided by link rate.",
          "Propagation: travel along the link. Distance divided by the speed of the signal, about 200,000 km per second in fibre.",
        ),
        code("A packet of 1,500 bytes over a 10 Mbit/s link of 1,000 km", `
transmission = 1500 * 8 bits / 10,000,000 bits per second = 1.2 ms
propagation  = 1,000 km / 200,000 km per second           = 5 ms`),
        text("Analogy: a long goods train leaves a station. Transmission is the time until the last wagon has left, and propagation is the ride of one wagon to the next station."),
        text("If packets arrive faster than they leave, the queue grows. As the load comes near the link's full rate, the waiting time rises steeply. When the queue is full, packets are lost."),
        heading("Throughput"),
        text("The rate from end to end is set by the slowest link on the way, the bottleneck. A fast connection at home does not help if the server's side is slow or shared by many."),
        heading("Five layers"),
        list(
          "Application: HTTP, DNS, email. The data is called a message.",
          "Transport: TCP and UDP, from program to program. A segment.",
          "Network: IP, from host to host. A datagram.",
          "Link: Ethernet, Wi-Fi, from one device to the next. A frame.",
          "Physical: bits on a wire or in the air.",
        ),
        text("Each layer uses the one below and adds its own header, like putting a letter into a larger envelope. Another model, OSI, has seven layers. It adds presentation and session above transport."),
        note("`traceroute example.com` shows the routers on the way with the time to each. The first few belong to you and your provider."),
      ],
      check: {
        question: "Which delay depends on the distance and not on the size of the packet?",
        options: ["Transmission", "Propagation", "Queueing", "Processing"],
        answer: 1,
        why: "Propagation is the travel time of the signal along the link.",
      },
    },
    {
      slug: "http-email-and-names",
      title: "HTTP, email and names",
      summary: "Look inside web requests, cookies and caches, follow an email, and see how a name becomes an address.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Applications talk through sockets. A socket is a door between a program and the network. To reach a program, you need the host's IP address and a port number, such as 443 for secure web pages."),
        heading("Two arrangements"),
        text("In client-server, one side is always on and waits for requests. In peer-to-peer, the users' computers serve each other. File sharing grows well that way, because every new user also brings capacity. BitTorrent cuts a file into pieces, fetches rare ones first and gives more to those who give."),
        heading("HTTP"),
        text("HTTP is stateless: the server does not remember earlier requests. A page needs many files, so connections are kept open and reused. HTTP/1.1 answers in order. HTTP/2 mixes several answers on one connection. HTTP/3 runs over QUIC, which uses UDP, so that one lost packet does not hold up the others."),
        list(
          "Cookies: the server sends `Set-Cookie`, and the browser returns the value each time. This is how a shop remembers your basket.",
          "Caching: `Cache-Control: max-age=600` lets a browser reuse the answer for ten minutes.",
          "Conditional requests: the browser asks \"has this changed since version X?\" and gets a short 304 if not.",
        ),
        text("A cache close to the users answers most requests. If 40 percent come from the cache, only 60 percent use the expensive line, and the queue there almost disappears."),
        heading("Email"),
        steps(
          "Your mail program hands the message to your provider's server.",
          "That server finds the receiver's mail server through DNS and sends it with SMTP.",
          "The receiver's server stores it in the mailbox.",
          "The receiver fetches it with IMAP, which leaves it on the server, or with POP3, which usually takes it away, or through a website.",
        ),
        text("SMTP pushes and HTTP pulls. Pictures travel as text in an encoding called base64."),
        heading("DNS"),
        text("The domain name system turns names into addresses. No single computer holds all names. The work is divided in a tree."),
        steps(
          "Your computer asks a resolver, usually your provider's or company's.",
          "The resolver asks a root server: who knows `.com`?",
          "It asks a `.com` server: who knows `example.com`?",
          "It asks the server responsible for `example.com`, and gets the address.",
          "It keeps the answer for as long as the record allows, its time to live.",
        ),
        list(
          "`A` and `AAAA`: address in IPv4 and IPv6.",
          "`CNAME`: another name for this one.",
          "`MX`: the mail server.",
          "`NS`: the responsible name server.",
          "`TXT`: free text, used to prove ownership.",
        ),
        code("Ask for yourself", `
dig example.com A +short
dig example.com MX
dig +trace example.com        # every step from the root
curl -v https://example.com   # the request and response headers`),
        note("Before you move a server, lower the time to live of its record a day earlier. Then the world follows quickly."),
      ],
      check: {
        question: "Which DNS record names the mail server of a domain?",
        options: ["`A`", "`CNAME`", "`MX`", "`NS`"],
        answer: 2,
        why: "MX stands for mail exchange. Other mail servers look it up before they deliver.",
      },
    },
    {
      slug: "reliable-delivery-with-tcp",
      title: "Reliable delivery with TCP",
      summary: "Build reliability from numbers, confirmations and timers, and see how TCP opens, controls and closes a connection.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("The network below may lose, repeat or reorder packets. Still, a download arrives complete. The transport layer makes the difference."),
        heading("UDP: almost nothing"),
        text("UDP adds port numbers and a checksum, a small calculated number that reveals damage. There is no connection, no repeat and no waiting. It suits DNS, games, calls and anything that builds its own rules on top."),
        heading("Making it reliable"),
        steps(
          "A checksum finds damaged packets.",
          "The receiver confirms what arrived, with an acknowledgement.",
          "A timer: if no confirmation comes, send again.",
          "Sequence numbers let the receiver notice repeats.",
        ),
        text("Sending one packet and waiting for its confirmation works, but wastes time. Over a distance of 30 ms, a fast line would be idle nearly always. So a sender keeps a window of several packets on the way."),
        list(
          "Go-back-N: the receiver accepts only in order. After a loss, everything from there on is sent again.",
          "Selective repeat: the receiver keeps later packets, and only the missing one is sent again.",
        ),
        text("TCP mixes both. It confirms the next byte it expects, and with an extension it reports later pieces that have arrived."),
        heading("Opening and closing"),
        code("Three steps to open", `
client -> server   SYN, my numbers start at 1000
server -> client   SYN + ACK, mine start at 5000, I expect 1001
client -> server   ACK, I expect 5001 (may carry data)`),
        text("To close, each side sends FIN and confirms the other's. The side that closes first waits a while in the state TIME_WAIT, so that late packets do not confuse a new connection. Many connections in this state are normal on a busy client."),
        heading("How long to wait?"),
        text("TCP measures the round-trip time all the time and sets its timer to the average plus a margin that grows with the variation. Three repeated confirmations for the same byte are a sign of loss, so it sends again without waiting for the timer. This is fast retransmit."),
        heading("Do not flood the receiver"),
        text("Every segment says how much room the receiver has left, the receive window. If a program reads slowly, the window shrinks to zero and the sender pauses. This is flow control. It protects the receiver, not the network."),
        heading("Many conversations"),
        text("A TCP connection is identified by four values: both addresses and both ports. So thousands of clients can use port 443 on one server at the same time."),
        code("A tiny server in Java", `
try (var server = new ServerSocket(8080)) {
    while (true) {
        Socket client = server.accept();
        Thread.startVirtualThread(() -> {
            try (client; var in = new BufferedReader(new InputStreamReader(client.getInputStream()));
                 var out = new PrintWriter(client.getOutputStream(), true)) {
                out.println("You said: " + in.readLine());
            } catch (IOException e) { /* the client left */ }
        });
    }
}`),
        note("TCP delivers a stream of bytes, not messages. One `write` may arrive in two reads. Send a length first, or a line end after each message."),
      ],
      check: {
        question: "What does flow control protect?",
        options: ["The routers", "The receiver", "The password", "The DNS server"],
        answer: 1,
        why: "The receive window says how much the receiver can still take. Protecting the network is congestion control.",
      },
    },
    {
      slug: "congestion-control",
      title: "Congestion control",
      summary: "Understand why networks collapse under load, how TCP finds a fair speed, and what loss and distance do to it.",
      level: "advanced",
      minutes: 7,
      body: [
        text("If everybody sends as fast as possible, queues fill, packets are lost, and the repeats make it worse. Useful traffic can fall almost to zero. TCP prevents this without a central controller."),
        heading("Feeling the way"),
        text("The sender keeps a congestion window: how much may be on the way without confirmation. The rate is roughly this window divided by the round-trip time. Confirmations mean \"more is possible\", and loss means \"too much\"."),
        steps(
          "Slow start: begin small and double the window in each round trip.",
          "Congestion avoidance: from a threshold on, add one segment per round trip.",
          "After three repeated confirmations: halve the window and go on. Something still gets through.",
          "After a timeout: go back to the very start. Nothing seems to get through.",
        ),
        code("The window over time, in segments", `
round trip   1  2  3  4   5   6   7   8 (loss)  9  10  11
window       1  2  4  8  16  17  18  19         9  10  11`),
        text("Growing slowly and falling quickly produces a saw-tooth. It has a pleasant effect: two connections on the same link drift toward equal shares. A program that opens ten connections gets ten shares, and UDP traffic without limits takes what it likes."),
        heading("Newer methods"),
        list(
          "CUBIC, the default in Linux, grows quickly back to the last good value, is careful around it and then explores. It depends less on distance.",
          "BBR measures the bottleneck's rate and the shortest round trip, and does not treat every loss as congestion.",
          "Explicit congestion notification lets routers mark packets before they have to drop them.",
        ),
        heading("Why it matters to you"),
        list(
          "A new connection is slow at first. For many small requests, reuse connections.",
          "A small first response, about 14 KB, fits into the first round trip.",
          "Long distances with some loss are slow, however fast the line is. Place content near the users.",
          "Large buffers in routers hide loss and add delay. This is called bufferbloat, and you feel it when a call stutters during an upload.",
        ),
        code("What the kernel knows about a connection", `
ss -ti dst example.com
#  cubic rtt:23.4/1.2 cwnd:10 retrans:0/2 ...`),
      ],
      check: {
        question: "What does TCP do after three repeated confirmations?",
        options: ["It closes the connection", "It halves its window and continues", "It doubles its window", "It starts from one segment"],
        answer: 1,
        why: "Later packets still arrive, so the network is only partly overloaded.",
      },
    },
    {
      slug: "addresses-and-routing",
      title: "Addresses and routing",
      summary: "Read IP addresses and prefixes, see how routers choose the next hop, and learn how routes are found worldwide.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("The network layer brings a datagram from one host to another across many networks. Two jobs are easy to confuse. Forwarding moves one packet to the right exit of one router. Routing works out the tables for it."),
        heading("Addresses"),
        text("An IPv4 address has 32 bits, written as four numbers. A prefix such as `/24` says how many bits name the network. The rest names the device."),
        code("How large is a network?", `
192.168.10.0/24    addresses .0 to .255; 254 usable for devices
10.0.0.0/8         about 16.7 million
10.1.2.64/26       .64 to .127; 62 usable
# usable = 2^(32 - prefix) - 2   (first: the network, last: broadcast)`),
        text("A router compares the destination with all prefixes in its table and takes the longest match. A route for `10.1.2.0/24` beats one for `10.0.0.0/8`. The route `0.0.0.0/0` matches everything and is the default."),
        heading("Getting an address"),
        steps(
          "A new device calls out to everybody: is there a DHCP server?",
          "The server offers an address.",
          "The device asks for it.",
          "The server confirms, and adds the mask, the default gateway, the DNS server and how long it is valid.",
        ),
        heading("One address for a whole house"),
        text("Private ranges, `10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16`, are not used on the internet. Network address translation, NAT, replaces the private address and port on the way out and remembers it for the answer. This saves addresses. It also means that nobody outside can start a connection to your laptop."),
        heading("IPv6"),
        text("IPv6 has 128 bits, for example `2001:db8::1`, so there is no shortage. The header is simpler, and routers no longer cut packets into pieces. Old and new networks run side by side, often on the same device."),
        heading("Too large, and other messages"),
        text("Each link has a largest packet size, the MTU, usually 1,500 bytes. ICMP carries messages about problems. `ping` uses it, and `traceroute` uses its \"time exceeded\" message: every router lowers the packet's life counter, TTL, and reports when it reaches zero."),
        heading("Finding routes"),
        list(
          "Link state: every router learns the whole map and calculates the cheapest ways with Dijkstra's algorithm. OSPF works like this.",
          "Distance vector: each router knows only its neighbours and what they claim. A failed link can make bad news travel slowly, because neighbours keep trusting each other's old values.",
          "Software-defined networking: a central controller calculates the tables and sends them to the switches.",
        ),
        text("The internet consists of autonomous systems, such as providers and large companies. Inside, each chooses its own method. Between them, BGP announces which prefixes can be reached and through whom. The choice follows contracts and policy more than speed. A wrong announcement can cut off whole countries."),
        note("One sender can also reach many receivers. Broadcast goes to everyone in a local network, multicast to a group, and anycast to the nearest of several hosts with the same address."),
      ],
      check: {
        question: "A router has routes for `10.0.0.0/8` and `10.1.2.0/24`. Which one is used for `10.1.2.9`?",
        options: ["The /8", "The /24", "Both in turn", "The default route"],
        answer: 1,
        why: "The longest matching prefix wins, because it is the most exact.",
      },
    },
    {
      slug: "the-local-network",
      title: "The local network",
      summary: "See how frames cross Ethernet and Wi-Fi, how switches learn, how errors are found, and what a VLAN separates.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("The link layer moves data across one step: from your laptop to the router, or from one switch to the next."),
        heading("Finding damaged bits"),
        list(
          "Parity: one extra bit makes the number of ones even. It notices one wrong bit.",
          "Checksum: add the numbers. Used in TCP and IP.",
          "Cyclic redundancy check, CRC: treat the bits as a number and send the remainder of a division. It catches almost everything and is easy in hardware. Ethernet uses it.",
        ),
        text("With parity in both rows and columns, you can even find and correct a single wrong bit."),
        heading("Sharing a channel"),
        list(
          "Divide it: fixed time slots or frequencies for each. Fair, but wasteful when few are talking.",
          "Take turns: a central station asks each one, or a token goes round.",
          "Random access: send, and handle collisions. Listen first, and if two collide, both wait a random time. The waiting range doubles after each collision.",
        ),
        heading("Two addresses"),
        text("A network card has a MAC address with 48 bits, which stays the same wherever you go. The IP address depends on the network. A postal address and an identity number differ in the same way."),
        text("To reach a neighbour, a device asks everybody with ARP: who has 192.168.1.1? The owner answers with its MAC address. For a destination outside, the frame goes to the router's MAC address, while the IP address stays that of the final host."),
        heading("Switches"),
        text("A switch learns by watching: whoever sends on port 3 lives behind port 3. If it does not know a destination, it sends the frame to all ports. Loops between switches would circulate frames for ever, so the spanning tree protocol switches some links off. A modern switched cable has no collisions, because both directions are separate."),
        text("A VLAN divides one switch into several separate networks, for example guests and accounting. Between them, traffic must go through a router, where rules apply. A link between switches carries a tag that says which VLAN each frame belongs to."),
        heading("In a data centre"),
        text("Servers stand in racks with a switch on top. These switches connect to several larger ones, so that there are many equal paths, and traffic is spread over them. Load balancers divide requests from outside."),
        heading("One page, all layers"),
        steps(
          "DHCP gives your laptop an address, the router and the DNS server.",
          "ARP finds the router's MAC address.",
          "DNS turns the name into an address.",
          "TCP opens a connection, and TLS makes it secret.",
          "HTTP asks for the page, and the browser shows it.",
        ),
        code("Look at your own", `
ip addr          # addresses of your cards
ip neigh         # known neighbours, from ARP
ip route         # the routing table`),
      ],
      check: {
        question: "Your laptop sends to a server on the internet. Whose MAC address is in the frame?",
        options: ["The server's", "The router's", "The DNS server's", "None"],
        answer: 1,
        why: "MAC addresses count only on the local step. The router takes the packet from there.",
      },
    },
    {
      slug: "wireless-and-mobile",
      title: "Wireless and mobile networks",
      summary: "Learn why radio is harder than cable, how Wi-Fi avoids collisions, and how a call survives while you move.",
      level: "intermediate",
      minutes: 7,
      body: [
        text("A cable is private and predictable. Radio is neither: signals fade with distance, walls reflect them, and everybody nearby shares the air."),
        heading("What is different"),
        list(
          "More bits arrive damaged, and more so far from the station. Devices change to a slower, sturdier way of sending when the signal is weak.",
          "Reflections arrive slightly late and blur the signal.",
          "Hidden devices: A and C both reach the station B, but do not hear each other. Both think that the air is free.",
        ),
        heading("Wi-Fi"),
        text("A device finds an access point through its regular announcements and joins it. A radio cannot listen well while it sends, so it cannot notice collisions. It avoids them instead:"),
        steps(
          "Listen. If the channel is free for a short time, send.",
          "If it is busy, choose a random waiting number and count down only while it is free.",
          "The receiver confirms each frame. No confirmation means try again with a longer range.",
          "For large frames, first ask \"may I send?\". The station answers so that everyone hears, including hidden devices.",
        ),
        text("Channels overlap in the 2.4 GHz band, where only 1, 6 and 11 are separate. The 5 and 6 GHz bands have more room and shorter reach."),
        heading("Protection"),
        text("The first method, WEP, was broken long ago. Use WPA3, or WPA2 with a long password. In companies, each person signs in alone. On open Wi-Fi, trust only encrypted connections."),
        heading("Mobile networks"),
        text("The land is divided into cells, each with a base station. The core network knows who you are from the SIM card, how much you may use and where you are. In 4G and 5G, everything is data packets, including calls."),
        text("When you move, your phone measures the neighbouring cells. The current station prepares the next one and hands you over, before the old connection breaks. Packets that arrive meanwhile are passed on."),
        heading("Keeping your address"),
        text("If your address changed with each step, every download would stop. So packets go to a fixed point in your home network, which sends them on through a tunnel to where you are. The way is a little longer, called triangle routing. Applications can also help themselves: QUIC identifies a connection by an id and not by the address, so it survives a change from Wi-Fi to mobile."),
        note("TCP takes every loss as congestion. On a poor radio link it slows down for nothing. This is why link layers repeat lost frames themselves, before TCP notices."),
      ],
      check: {
        question: "Why does Wi-Fi avoid collisions instead of detecting them?",
        options: ["It is cheaper", "A radio cannot hear others well while it sends", "Collisions do no harm", "The law requires it"],
        answer: 1,
        why: "Its own signal drowns the weak signals of others, and hidden devices cannot be heard at all.",
      },
    },
    {
      slug: "secret-and-signed",
      title: "Secret and signed",
      summary: "Understand encryption, hashes, signatures and certificates, and how TLS, VPNs and firewalls use them.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("On the way through the network, others can listen, change messages or pretend to be someone else. We want four things: secrecy, unchanged content, proof of who is speaking, and a service that stays available."),
        heading("Two kinds of keys"),
        list(
          "Symmetric: both sides share one key. Very fast. AES is the standard. How do you exchange the key safely?",
          "Asymmetric: a pair of keys. What the public one locks, only the private one opens. Slower. RSA and elliptic curves are examples.",
        ),
        text("In practice, both are combined. The slow kind agrees on a fresh key, and the fast kind protects the data."),
        text("Block ciphers work on pieces of fixed size. If equal pieces gave equal results, patterns would remain visible, so each piece is mixed with a changing value. Use a mode that also detects changes, such as AES-GCM. Never invent your own encryption."),
        heading("Fingerprints and signatures"),
        list(
          "A cryptographic hash, such as SHA-256, gives a short fingerprint. Nobody can find two texts with the same one. MD5 and SHA-1 are broken.",
          "A message authentication code, such as HMAC, mixes in a shared secret. Whoever knows the secret can check that nothing changed.",
          "A digital signature locks the fingerprint with a private key. Everybody can check it with the public one, and the signer cannot deny it.",
        ),
        heading("Whose key is this?"),
        text("Anyone can claim that a public key belongs to a bank. A certificate states whose it is, signed by a certificate authority that your browser trusts. The authority checks beforehand that the applicant controls the domain."),
        text("To prove who you are without sending a password, the other side sends a random number that is used once, a nonce. You sign it. An old recording is useless, because the number is new each time."),
        heading("TLS"),
        steps(
          "The browser says which methods it knows and sends its half of a key exchange.",
          "The server answers with its half, its certificate and a signature.",
          "The browser checks the name, the dates and the chain up to a trusted authority.",
          "Both calculate the same fresh key. From here on, everything is encrypted and checked.",
        ),
        text("The keys are thrown away afterwards. If the server's private key is stolen next year, old recordings stay secret. This is forward secrecy."),
        code("Look at a certificate", `
openssl s_client -connect example.com:443 -servername example.com </dev/null \\
  | openssl x509 -noout -subject -issuer -dates`),
        heading("Other places"),
        list(
          "Email: encrypt the text with a fresh key, and that key with the receiver's public key. PGP and S/MIME do this.",
          "IPsec protects whole packets between networks, as a virtual private network (VPN). WireGuard is a newer, simpler one.",
        ),
        heading("Guards at the border"),
        list(
          "A packet filter decides by address, port and direction.",
          "A stateful firewall also remembers which connections were opened from inside.",
          "An application gateway understands the protocol and can check users.",
          "An intrusion detection system looks for known patterns or unusual behaviour. An intrusion prevention system also blocks.",
        ),
      ],
      check: {
        question: "What does a certificate prove?",
        options: ["That a website is honest", "That a public key belongs to a certain name", "That the server is fast", "That the page has no viruses"],
        answer: 1,
        why: "It ties a key to a name. A dishonest site can have a valid certificate too.",
      },
    },
    {
      slug: "video-calls-and-management",
      title: "Video, calls and managing networks",
      summary: "See how streaming adapts to your line, why calls are harder, how traffic gets priority, and how networks are watched.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("A web page may take a second longer. A voice may not. Applications differ in what they can bear, and networks and programs have found ways to cope."),
        heading("Stored video"),
        text("A film is cut into pieces of a few seconds, and each piece is stored in several qualities. The player downloads a list of them and chooses for every piece: a good line gets a sharp picture, and a weak one a simpler picture without a pause. This is adaptive streaming over HTTP. A buffer of some seconds hides small delays."),
        text("A content delivery network, CDN, keeps copies in many places. DNS or anycast leads you to a near one. If a copy is missing there, it is fetched once and kept."),
        heading("Calls"),
        text("In a conversation, up to 150 ms of delay goes unnoticed, and above 400 ms people interrupt each other. There is no time to send lost pieces again."),
        list(
          "Variation in delay, jitter: the receiver plays every piece a little late, so that late ones still fit. The delay adapts to the network.",
          "Loss: send a little extra from which one missing piece can be calculated, or mix neighbouring pieces so that a loss leaves small gaps, or repeat the last sound.",
          "RTP numbers the pieces and adds time marks. RTCP reports the quality back.",
          "SIP finds the other person and agrees on formats. Browsers use WebRTC, which also gets through NAT.",
        ),
        heading("Priority"),
        text("The internet makes no promises and treats all packets alike, called best effort. Inside your own network, you can do more:"),
        list(
          "Mark packets by class, and serve urgent queues first.",
          "Weighted fair queueing gives every class a guaranteed share.",
          "A token bucket limits a sender: tokens drip in at a steady rate, each packet takes one, and a full bucket allows a short burst.",
          "Reserving a path end to end would guarantee quality, but needs every router's agreement, so it is rare.",
        ),
        text("Often the simplest answer is enough capacity."),
        heading("Managing a network"),
        text("With hundreds of devices, someone must notice faults, record settings, count usage, check speed and keep it secure. These are the five areas of network management."),
        list(
          "SNMP: a manager asks agents on the devices for values, and devices report urgent events by themselves, called traps. Use version 3, because earlier ones send passwords openly.",
          "The values are organised in a tree, the MIB, in which each has a number.",
          "NETCONF with YANG models changes settings in a safe, structured way.",
          "Flow records say who talked to whom and how much.",
        ),
        note("Compare a network with a car. You need a speedometer and a warning light long before you need the mechanic."),
      ],
      check: {
        question: "Why does a call not wait for lost packets to be sent again?",
        options: ["The repeat would arrive too late to be useful", "UDP forbids it", "It would cost money", "Voice packets are never lost"],
        answer: 0,
        why: "A piece that arrives after its moment cannot be played, so small gaps are hidden instead.",
      },
    },
    ...networkingDetail,
  ],
  questions: [
    { id: "networking-1", question: "What happens between typing an address and seeing the page?", answer: ["The browser looks in its caches and then asks DNS for the address. It opens a TCP or QUIC connection and agrees on keys with TLS. Then it sends an HTTP request, reads the answer and fetches the files that the page names.", "On the way, each router forwards packets by the longest matching prefix, and ARP finds the next device on the local network."], followUp: "Which of these steps are skipped on a second visit?" },
    { id: "networking-2", question: "When would you choose UDP over TCP?", answer: ["Choose UDP when a late answer is worthless, such as in calls and games, or when one small question gets one small answer, as in DNS.", "You then handle loss and overload yourself. QUIC shows that reliable transport can be built on UDP."], followUp: "What must a UDP protocol do so that it does not harm the network?" },
    { id: "networking-3", question: "What is the difference between flow control and congestion control?", answer: ["Flow control protects the receiver. It announces how much room it has.", "Congestion control protects the network. The sender guesses the available capacity from loss and delay. The smaller of the two windows decides."], followUp: "How would a slow reader on the server show itself?" },
    { id: "networking-4", question: "How does TLS stop someone from listening or pretending?", answer: ["A key exchange gives both sides a fresh secret that a listener cannot calculate. The server signs the exchange with the key from its certificate, which a trusted authority has signed.", "Every record is then encrypted and checked for changes."], followUp: "Why does a stolen private key not reveal old recordings?" },
  ],
};
