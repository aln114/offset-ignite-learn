import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const networkingInDepthLessons: Lesson[] = [
  {
    slug: "delay-in-milliseconds",
    title: "Delay in milliseconds",
    summary: "Calculate how long a packet needs, part by part, and see which part money can shorten and which part physics decides.",
    level: "beginner",
    minutes: 11,
    body: [
      text("This course looks at networks with numbers and small programs. You need Python 3.11 or newer and nothing else. Save all programs in one folder, because later ones use earlier ones. If words such as router, packet and protocol are new to you, read the course Computer networking first."),
      heading("Two units that people mix up"),
      text("Files are measured in bytes, and lines in bits per second. One byte is 8 bits. So a line of 40 Mbit/s carries at most 5 megabytes per second, not 40."),
      text("Small b means bit, large B means byte. M is a million, G is a thousand million. A millisecond, ms, is a thousandth of a second."),
      heading("Two times for each line"),
      text("A packet that crosses a line spends time in two ways:"),
      list(
        "Sending time: the computer pushes all bits onto the line, one after the other. It is the size in bits divided by the rate of the line.",
        "Travel time: each bit moves along the line. It is the length divided by the speed of the signal, about 200,000 km per second in glass and 300,000 km per second in the air.",
      ),
      text("A router receives a packet completely before it sends it on. This is called store and forward. So the sending time is paid again on each line of the way."),
      text("Queues add a third part. The next lesson is about them. Here, all lines are empty."),
      heading("Let Python add it up"),
      code("delay.py: a way of four lines", `
def path_delay(size_bytes, links):
    """links: list of (bits per second, metres, metres per second)"""
    total = 0
    for rate, metres, speed in links:
        send = size_bytes * 8 / rate
        travel = metres / speed
        print(f"send {send*1000:8.4f} ms   travel {travel*1000:8.4f} ms")
        total += send + travel
    return total

home_to_server = [
    (40e6, 30, 3e8),          # Wi-Fi in the flat, air
    (20e6, 4_000, 2e8),       # access line upwards, glass
    (10e9, 900_000, 2e8),     # long line of the provider
    (1e9, 100, 2e8),          # inside the data centre
]
one_way = path_delay(1200, home_to_server)
print(f"one way {one_way*1000:.3f} ms, there and back about {2*one_way*1000:.1f} ms")`),
      code("The output", `
send   0.2400 ms   travel   0.0001 ms
send   0.4800 ms   travel   0.0200 ms
send   0.0010 ms   travel   4.5000 ms
send   0.0096 ms   travel   0.0005 ms
one way 5.251 ms, there and back about 10.5 ms`),
      text("Read the table line by line. At home, the sending time counts and the distance does not. On the long line, it is the other way round."),
      heading("Which part can you buy away?"),
      text("Suppose you pay for an access line that is ten times as fast. The second row falls from 0.48 to 0.048 ms. The 4.5 ms of the long line stay. No contract changes the speed of light in glass."),
      text("So there are two different wishes, and two different remedies:"),
      list(
        "A large file shall arrive sooner: a faster line helps, because the sending time of the file is the largest part.",
        "A click shall be answered sooner: a shorter way helps, or fewer trips there and back.",
      ),
      text("Time there and back has its own name, round-trip time, short RTT. You will meet it in nearly every lesson."),
      text("Analogy: a wide motorway lets more lorries arrive per hour. It does not make the drive to the coast shorter."),
      heading("Satellites show it clearly"),
      text("Some satellites stand 36,000 km above the equator. Up and down is 72,000 km, which is 240 ms one way for the radio signal alone. A question and its answer need nearly half a second. Satellites at 550 km add only about 4 ms one way, if the ground station is near."),
      text("Both kinds may offer the same rate in Mbit/s. For a film, you notice no difference. In a phone call, you do."),
      heading("How much is on its way?"),
      text("Rate times travel time tells how many bits are inside the line at one moment. A line of 1 Gbit/s with 5 ms of travel time holds 5 million bits, or 625 kilobytes. This number is the bandwidth-delay product."),
      text("It matters because a sender that waits for an answer after each small packet leaves this large pipe nearly empty. The lesson about windows repairs that."),
      heading("Why packets are not huge"),
      text("Every packet needs a header with addresses, for example 400 bits. Few large packets would save headers. But store and forward punishes them, because the next line can only begin when the whole packet has arrived."),
      code("message.py: 5 megabytes over four lines of 50 Mbit/s", `
from math import ceil
def store_and_forward(file_bits, rates, payload_bits, header_bits):
    n = ceil(file_bits / payload_bits)
    packet = payload_bits + header_bits
    slowest = max(packet / r for r in rates)
    first = sum(packet / r for r in rates)
    return n, first + (n - 1) * slowest

rates = [50e6, 50e6, 50e6, 50e6]
file_bits = 40e6
for payload in (40e6, 4e6, 400e3, 12_000, 1_200, 120):
    n, t = store_and_forward(file_bits, rates, payload, 400)
    print(f"{n:7d} packets of {payload:10.0f} bits: {t:6.3f} s")`),
      code("The output", `
      1 packets of   40000000 bits:  3.200 s
     10 packets of    4000000 bits:  1.040 s
    100 packets of     400000 bits:  0.825 s
   3334 packets of      12000 bits:  0.828 s
  33334 packets of       1200 bits:  1.067 s
 333334 packets of        120 bits:  3.467 s`),
      text("In one piece, the file waits at every router until its last bit is there. In tiny pieces, the lines carry mostly headers. In between lies a wide, good area, and the usual 1,500 bytes (12,000 bits) are in it."),
      text("Small packets have two more advantages. A damaged one costs little to repeat, and a short voice packet does not have to wait behind a giant."),
      note("When somebody says \"the network is slow\", ask first: is it one large file, or many small answers? The first is a question of rate, the second a question of distance."),
    ],
    check: {
      question: "An office gets a line that is ten times as fast. Small requests to a server on another continent feel as slow as before. Why?",
      options: ["The new line is broken", "The server counts bytes, not bits", "Their time is almost only travel time, which the rate does not change", "Small packets always wait behind large ones"],
      answer: 2,
      why: "The sending time of a small packet was tiny before. The distance is the same.",
    },
  },
  {
    slug: "queues-you-can-measure",
    title: "Queues you can measure",
    summary: "Watch a queue grow in a small simulation, find the narrowest line, and read ping and traceroute without wrong conclusions.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Lines are rarely empty. This lesson shows what happens when many packets want the same line."),
      heading("Why there is a queue at all"),
      text("Suppose a line can send 100 packets per second, and on average 80 arrive. That sounds easy. But packets do not arrive evenly. Sometimes ten come at once, and then nothing for a while. Nine of the ten must wait. The free moment later cannot be saved up for the next crowd."),
      text("The load is the arriving amount divided by what the line can carry, here 0.8."),
      text("A queue also has only a limited number of places. If all are taken, the router throws the new packet away. This is the usual reason for loss on a cable. Damaged bits are rare there."),
      heading("A simulation in twenty lines"),
      code("queue1.py: random arrivals at one line", `
import random
def simulate(load, places, packets=200_000, seed=7):
    """One link. Sending a packet takes 1 time unit on average."""
    rng = random.Random(seed)
    now, done, lost, waited = 0.0, [], 0, 0.0
    free_at = 0.0
    for _ in range(packets):
        now += rng.expovariate(load)          # next arrival
        while done and done[0] <= now:        # packets that have left
            done.pop(0)
        if len(done) >= places:
            lost += 1
            continue
        start = max(now, free_at)
        waited += start - now
        free_at = start + rng.expovariate(1.0)
        done.append(free_at)
    return waited / (packets - lost), 100 * lost / packets

for load in (0.3, 0.6, 0.8, 0.9, 0.95, 1.2):
    big = simulate(load, 1000)
    small = simulate(load, 10)
    print(f"load {load:4.2f}  big queue: wait {big[0]:6.1f}, lost {big[1]:4.1f} %"
          f"   10 places: wait {small[0]:4.1f}, lost {small[1]:4.1f} %")`),
      text("`expovariate` gives random gaps, as they occur when many independent users send. `free_at` is the moment at which the line has finished everything accepted so far."),
      code("The output", `
load 0.30  big queue: wait    0.4, lost  0.0 %   10 places: wait  0.4, lost  0.0 %
load 0.60  big queue: wait    1.5, lost  0.0 %   10 places: wait  1.4, lost  0.3 %
load 0.80  big queue: wait    4.0, lost  0.0 %   10 places: wait  2.8, lost  2.4 %
load 0.90  big queue: wait    9.3, lost  0.0 %   10 places: wait  3.7, lost  5.3 %
load 0.95  big queue: wait   19.7, lost  0.0 %   10 places: wait  4.1, lost  7.0 %
load 1.20  big queue: wait  978.7, lost 16.6 %   10 places: wait  5.9, lost 19.0 %`),
      text("A wait of 9.3 means: as long as it takes to send 9.3 packets."),
      heading("What the numbers teach"),
      list(
        "From load 0.6 to 0.9, traffic grows by half, and the wait grows six times. For this kind of traffic, theory says `load / (1 - load)`. The simulation agrees.",
        "A large queue does not lose packets, but makes them wait. A small queue does the opposite. There is no size that avoids both.",
        "Above load 1, no queue helps. What does not fit is lost, sooner or later.",
      ),
      text("So a line that is 90 percent full on average is not \"still 10 percent free\". Plan for more room."),
      heading("When the buffer is too patient"),
      text("Routers at home sometimes have very large buffers. Suppose 1 megabyte waits in front of an upload line of 10 Mbit/s. That is 8 million bits, so a new packet waits 0.8 seconds. Nothing is lost, and yet every call stutters while somebody uploads photos. The name for this is bufferbloat."),
      text("The remedy is a router that keeps its queue short on purpose, with a method such as CoDel or CAKE. In many devices it is called smart queue management, SQM."),
      heading("The narrowest line decides"),
      text("How fast a file arrives depends on the slowest line of the way, the bottleneck. A home line of 100 Mbit/s does not help if the server can give each visitor only 5 Mbit/s."),
      text("Shared lines count with your share. If 40 downloads run over one line of 1 Gbit/s, each gets about 25 Mbit/s, even if everyone has a faster line at home."),
      text("You can even measure a bottleneck from the end. Send two packets directly behind each other. The narrowest line pulls them apart, because it needs longer for each. If 1,500 bytes each arrive 0.24 ms apart, the bottleneck has 12,000 bits / 0.24 ms = 50 Mbit/s."),
      heading("Reading ping"),
      text("`ping` sends small packets and measures the round-trip time. Look at three things: the smallest time, the spread and the loss."),
      list(
        "The smallest time is the way itself: distance and equipment, with empty queues.",
        "The difference between a usual time and the smallest one is mostly waiting in queues.",
        "Run it once while the line is quiet and once during an upload. If 12 ms become 600 ms, you have found bufferbloat.",
      ),
      heading("Reading traceroute"),
      text("`traceroute`, on Windows `tracert`, shows the routers on the way with three times for each. It looks simple and misleads many people:"),
      list(
        "Router 7 may show a smaller time than router 6. The packets did not travel backwards. Each line is its own measurement at another moment, and queues change.",
        "A star means that no answer came. Many routers answer such packets slowly or not at all, although they forward normal traffic well.",
        "High times at one router that disappear at the next are harmless. Only a rise that stays until the end tells you something.",
        "You see the way there. The way back can be another one, and its delay is part of the time as well.",
      ),
      note("Measure to a target before and behind the suspected place. One slow router in the middle of a good trace is not a fault."),
    ],
    check: {
      question: "In a traceroute, router 5 shows 80 ms and routers 6 to 9 show about 20 ms. What does this mean?",
      options: ["The line between 5 and 6 is overloaded", "Router 6 is nearer to you than router 1", "Router 5 answers slowly, but it forwards the traffic normally", "The target is down"],
      answer: 2,
      why: "If forwarding were slow at router 5, all routers behind it would show the delay as well.",
    },
  },
  {
    slug: "one-page-three-versions-of-http",
    title: "One page, three versions of HTTP",
    summary: "Write a tiny HTTP client, count the round trips of a page, and see what HTTP/2 and HTTP/3 change and what they do not.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A web page is not one file. It is a first document and often dozens of pictures, scripts and fonts. How they are fetched decides how long you wait."),
      heading("HTTP/1.1 is readable text"),
      text("You can speak it yourself. `sock` is an open TCP connection."),
      code("rawhttp.py: one connection, several requests", `
import socket
def get(sock, path):
    sock.sendall(f"GET {path} HTTP/1.1\\r\\nHost: localhost\\r\\n\\r\\n".encode())
    data = b""
    while b"\\r\\n\\r\\n" not in data:                 # the empty line ends the headers
        data += sock.recv(4096)
    head, body = data.split(b"\\r\\n\\r\\n", 1)
    lines = head.decode().split("\\r\\n")
    fields = {k.lower(): v.strip() for k, v in (l.split(":", 1) for l in lines[1:])}
    while len(body) < int(fields["content-length"]):
        body += sock.recv(4096)
    return lines[0], fields, body

with socket.create_connection(("127.0.0.1", 8123)) as s:
    for path in ("/tea.txt", "/nothing"):
        status, fields, body = get(s, path)
        print(status, "|", fields["content-type"], "|", len(body), "bytes")`),
      code("Start a server in a folder with tea.txt, then the client", `
python3 -m http.server 8123 --bind 127.0.0.1 --protocol HTTP/1.1
# HTTP/1.1 200 OK | text/plain | 10 bytes
# HTTP/1.1 404 File not found | text/html;charset=utf-8 | 335 bytes`),
      text("Three details are worth a look:"),
      list(
        "`Host` names the wanted website. One address can serve hundreds of sites, so the server needs it.",
        "`Content-Length` tells where the answer ends. Without it, the client could not find the beginning of the next answer on the same connection. The other way is `Transfer-Encoding: chunked`, where each piece brings its own length. Our small client does not know that one.",
        "Names of header fields may be written in any case. That is why the program makes them small.",
      ),
      heading("Count the trips"),
      text("Opening a connection costs time before the first useful byte. TCP needs one round trip, and TLS 1.3, which makes it secret, one more. Then the request itself needs one."),
      text("Take a line of 40 Mbit/s with a round trip of 50 ms. The page has 60 kB, and it needs 30 more files with 25 kB each. The model leaves out lost packets and the slow start of TCP."),
      code("page.py: six ways to fetch the same page", `
RTT, RATE = 0.050, 40e6                # 50 ms there and back, 40 Mbit/s
FIRST, OBJECTS, SIZE = 60_000, 30, 25_000   # bytes; the page needs 30 more files
send = lambda b: b * 8 / RATE

def http1(setup, parallel, reuse):
    total = (setup + 1) * RTT + send(FIRST)
    rounds = -(-OBJECTS // parallel)               # rounded up
    per_round = RTT if reuse else (setup + 1) * RTT
    opening = setup * RTT if reuse and parallel > 1 else 0   # the other connections
    return total + opening + rounds * per_round + OBJECTS * send(SIZE)

def multiplexed(setup):                            # HTTP/2 and HTTP/3
    return (setup + 1) * RTT + send(FIRST) + RTT + OBJECTS * send(SIZE)

print(f"new connection per file, one at a time {http1(2, 1, False):.2f} s")
print(f"new connection per file, six at once   {http1(2, 6, False):.2f} s")
print(f"six connections that stay open         {http1(2, 6, True):.2f} s")
print(f"HTTP/2, one connection, all at once    {multiplexed(2):.2f} s")
print(f"HTTP/3, one round trip less to set up  {multiplexed(1):.2f} s")
print(f"HTTP/3 with a remembered server        {multiplexed(0):.2f} s")`),
      code("The output", `
new connection per file, one at a time 4.81 s
new connection per file, six at once   1.06 s
six connections that stay open         0.66 s
HTTP/2, one connection, all at once    0.36 s
HTTP/3, one round trip less to set up  0.31 s
HTTP/3 with a remembered server        0.26 s`),
      text("Pure sending takes 0.16 s in every row. All the rest is waiting for round trips."),
      heading("What HTTP/2 changes"),
      text("The meaning stays: methods, fields and status codes are the same. The form on the wire is new. Messages are cut into small binary frames, and each frame carries the number of its stream. One stream is one request with its answer. Frames of many streams travel mixed over one connection. This is called multiplexing."),
      list(
        "A slow answer no longer blocks the ones after it, as it does on an HTTP/1.1 connection.",
        "Repeated header fields are sent as short numbers (HPACK), which saves much, because browsers send nearly the same fields each time.",
        "Old tricks do harm now. Spreading files over many host names costs extra connections.",
      ),
      text("You may read about server push, where the server sends files before anyone asks. Browsers have dropped it. Use `<link rel=\"preload\">` in the page instead."),
      heading("One lost packet"),
      text("HTTP/2 has a weak place below it. TCP delivers bytes strictly in order. If one packet is lost, everything behind it waits in the receiver's kernel, also frames of other files. This is head-of-line blocking."),
      text("HTTP/3 runs over QUIC. QUIC uses UDP and brings its own reliability, encryption and speed control. It keeps the order only within each stream. A model with nine packets for three files, where packet 1 is lost and arrives again at time 60:"),
      code("hol.py: when is each file complete?", `
def finish(arrivals, separate_streams):
    """arrivals: (time, stream, number within the whole connection)"""
    ready, waiting, expected = {}, {}, 0
    seen = {}
    for time, stream, number in sorted(arrivals):
        if separate_streams:
            seen.setdefault(stream, []).append(time)
            ready[stream] = max(seen[stream])
        else:
            waiting[number] = stream
            while expected in waiting:
                ready[waiting.pop(expected)] = time
                expected += 1
    return ready

arrivals = [(60 if n == 1 else n, "ABC"[n % 3], n) for n in range(9)]
print("one ordered byte stream:", finish(arrivals, False))
print("a stream per file:      ", finish(arrivals, True))
# one ordered byte stream: {'A': 60, 'B': 60, 'C': 60}
# a stream per file:       {'A': 6, 'C': 8, 'B': 60}`),
      text("Only file B has a gap, and only B waits. On a line without loss, there is no difference."),
      heading("How a browser finds HTTP/3"),
      text("The first visit often uses HTTP/2. The answer has a field such as `Alt-Svc: h3=\":443\"`, which says \"I also speak HTTP/3\". A DNS record of type `HTTPS` can say so even earlier. If UDP is blocked in a company network, the browser stays with HTTP/2."),
      text("The last row of the table, without any setup, is called 0-RTT. The client sends its request together with the first packet, protected by a key from the last visit. A recording of this packet could be sent again by someone else. So servers accept it only for requests that may safely happen twice, such as reading a page, and never for a payment."),
      heading("The fastest trip is none"),
      text("A cache nearby saves more than any version. An office makes 50 requests per second with 0.9 Mbit each on a line of 50 Mbit/s. The load is 0.9, and by the rule of the last lesson, an answer takes about ten times as long as on an empty line. If a cache answers 35 percent, the load falls to 0.585, and the factor falls from 10 to about 2.4. The line did not change."),
    ],
    check: {
      question: "A page loads over HTTP/2 on a mobile line that loses 2 percent of the packets. Why can HTTP/3 help?",
      options: ["It makes the files smaller", "UDP packets are never lost", "A lost packet stops only its own stream and not all others", "It needs no encryption"],
      answer: 2,
      why: "Loss happens in both. QUIC keeps the order per stream, so the other files go on.",
    },
  },
  {
    slug: "mail-that-proves-its-sender",
    title: "Mail that proves its sender",
    summary: "Follow a mail from server to server, tell envelope and letter apart, and set up SPF, DKIM and DMARC so that others trust your mail.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Mail is older than the web, and at first nobody checked who wrote it. This lesson shows how it travels, and how today's receivers decide whether to believe it."),
      heading("Four stations"),
      steps(
        "Your mail program hands the message to the outgoing server of your provider. This uses port 587 or 465, with a login and encryption.",
        "That server puts it into a queue. It looks up the `MX` record of the receiver's domain.",
        "It connects to that server on port 25 and hands the message over with SMTP.",
        "The receiving server checks the message and stores it. The receiver reads it with IMAP or on a website.",
      ),
      text("Why not send directly from your laptop to the receiver's server? That server may be down for an hour. Your provider's server stays on, tries again and again for some days, and then reports back to you."),
      text("A reply code decides what happens. Codes from 400 to 499 mean \"not now, try again later\". Codes from 500 to 599 mean \"no, never\". A program that sends mail must treat them differently."),
      heading("Envelope and letter"),
      text("SMTP has an envelope, and the message has its own header. They are independent."),
      code("One delivery, shortened (S server, C client)", `
S: 220 mx.post.example ready
C: EHLO out.tilda.example
S: 250-mx.post.example
S: 250 STARTTLS
   ... encryption begins, EHLO again ...
C: MAIL FROM:<bounce@tilda.example>
S: 250 ok
C: RCPT TO:<sam@post.example>
S: 250 ok
C: DATA
S: 354 go ahead
C: From: Bakery Tilda <orders@tilda.example>
C: To: sam@post.example
C: Subject: Your cake is ready
C:
C: Dear Sam, please come before six.
C: .
S: 250 queued`),
      text("`MAIL FROM` is the envelope. Error reports go there. `From:` is part of the letter, and this is what people see. Nothing in SMTP forces the two to agree. It is the same with paper: anyone can write any name at the top of a letter."),
      text("A line with a single dot ends the message. If your text has a line that begins with a dot, the program doubles that dot, and the receiver removes it again."),
      heading("Let a library build the message"),
      text("Mail was made for plain English letters. Pictures and other alphabets are packed into text. The rules for this are called MIME. Do not write them by hand:"),
      code("mailtest.py", `
from email.message import EmailMessage
from email import message_from_bytes, policy
m = EmailMessage()
m["From"] = "Bakery Tilda <orders@tilda.example>"
m["To"] = "sam@post.example"
m["Subject"] = "Your cake is ready \\N{BIRTHDAY CAKE}"
m.set_content("Dear Sam,\\nplease come before six.\\n")
m.add_attachment(b"%PDF-demo", maintype="application", subtype="pdf", filename="bill.pdf")
raw = m.as_bytes()
print(raw.decode()[:420])
back = message_from_bytes(raw, policy=policy.default)
print([part.get_content_type() for part in back.walk()])`),
      text("The subject becomes `Your cake is ready =?utf-8?q?=F0=9F=8E=82?=`. The last line prints `['multipart/mixed', 'text/plain', 'application/pdf']`. A mail with an attachment is a small tree of parts."),
      heading("Reading the way backwards"),
      text("Each server puts a `Received:` line on top. So the newest is first, and you read from the bottom up. But trust only the lines that your own provider's servers added. Everything below could have been written by the sender."),
      heading("Three checks"),
      list(
        "SPF: the owner of a domain lists in DNS which servers may send for it. The receiver compares this list with the address that connects. SPF looks at the envelope domain.",
        "DKIM: the sending server signs the message and some header fields with a private key. The public key is in DNS. The signature names its domain with `d=`.",
        "DMARC: it connects both with the visible `From:`. At least one of the two must pass and must belong to the same domain as `From:`. This is called alignment. The owner also says what shall happen with mail that fails.",
      ),
      code("Three TXT records of the bakery", `
tilda.example                  "v=spf1 ip4:192.0.2.25 include:mailer.example -all"
s1._domainkey.tilda.example    "v=DKIM1; k=rsa; p=MIIBIjANBgkq..."
_dmarc.tilda.example           "v=DMARC1; p=quarantine; rua=mailto:reports@tilda.example"`),
      text("`-all` says: nobody else. `p` can be `none` (only report), `quarantine` (put it into spam) or `reject`. To `rua`, receivers send daily reports."),
      heading("A model of the decision"),
      code("dmarc.py", `
def base(domain):                       # simplified: the last two labels
    return ".".join(domain.lower().split(".")[-2:])

def dmarc(from_domain, spf_ok, envelope_domain, dkim_ok, dkim_domain, policy):
    spf_counts = spf_ok and base(envelope_domain) == base(from_domain)
    dkim_counts = dkim_ok and base(dkim_domain) == base(from_domain)
    return "pass" if spf_counts or dkim_counts else f"fail, policy: {policy}"

shop = "tilda.example"
print("direct    ", dmarc(shop, True, "bounce.tilda.example", True, shop, "reject"))
print("forwarded ", dmarc(shop, False, "bounce.tilda.example", True, shop, "reject"))
print("newsletter", dmarc(shop, True, "mailer.example", True, "mailer.example", "reject"))
print("pretender ", dmarc(shop, True, "evil.example", False, "", "reject"))`),
      code("The output", `
direct     pass
forwarded  pass
newsletter fail, policy: reject
pretender  fail, policy: reject`),
      text("Look at the middle rows. A forwarded mail comes from an unknown server, so SPF fails. The DKIM signature travels with the message and saves it. The newsletter service passes both checks, but only for its own domain. The remedy is to let the service sign with `d=tilda.example`, for which it gives you a key to publish."),
      text("Real programs do not take the last two labels, because `shop.co.uk` would then belong to everybody under `co.uk`. They search upwards in DNS for the DMARC record."),
      heading("Put it into use step by step"),
      steps(
        "List everything that sends in your name: own server, shop system, newsletter, invoices.",
        "Publish SPF and turn on DKIM for each of them.",
        "Publish DMARC with `p=none` and read the reports for some weeks.",
        "When all honest senders pass, change to `quarantine` and later to `reject`.",
      ),
      text("Since 2024, large mail providers demand this. Whoever sends about 5,000 messages a day to private mailboxes there needs SPF, DKIM and DMARC, a matching name for the server's address, encryption, few complaints about spam, and for advertising an unsubscribe link that works with one click."),
      note("A domain that never sends mail needs protection, too: `v=spf1 -all` and `v=DMARC1; p=reject`."),
    ],
    check: {
      question: "A mail passes SPF for `mailer.example` and shows `From: orders@tilda.example`. There is no DKIM signature. What does DMARC say?",
      options: ["Pass, because SPF passed", "Nothing, because DMARC needs DKIM", "Fail, because the checked domain does not match the visible one", "Pass, if the subject is not empty"],
      answer: 2,
      why: "SPF passed for a domain that the reader never sees. Without alignment it does not count.",
    },
  },
  {
    slug: "a-dns-question-byte-by-byte",
    title: "A DNS question, byte by byte",
    summary: "Build a DNS question with your own hands, take the answer apart, and learn how resolvers protect themselves from false answers.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("DNS turns names into addresses. Most people know it only through tools. Writing a small client shows how simple the messages are, and where the weak places lie."),
      heading("The shape of a message"),
      text("Questions and answers have the same shape:"),
      list(
        "A header of 12 bytes: a number for this question, a field with flags, and four counters.",
        "The question: name, type and class.",
        "The answers, if there are any.",
        "Authority: which servers are responsible.",
        "Additional: helpful extra records, such as the addresses of those servers.",
      ),
      text("The usual transport is one UDP packet to port 53 and one back."),
      heading("Build a question"),
      text("A name is not written with dots. Each part, called a label, gets its length in front, and a zero ends the name."),
      code("dnsq.py", `
import struct
TYPES = {"A": 1, "NS": 2, "CNAME": 5, "MX": 15, "TXT": 16, "AAAA": 28}

def question(name, kind, number):
    header = struct.pack("!6H", number, 0x0100, 1, 0, 0, 0)
    labels = b"".join(bytes([len(p)]) + p.encode() for p in name.split("."))
    return header + labels + b"\\0" + struct.pack("!2H", TYPES[kind], 1)

if __name__ == "__main__":
    q = question("tea.example", "A", 0x2F5C)
    print(len(q), "bytes:", q.hex(" "))`),
      text("`\"!6H\"` means six numbers of 16 bits in network order, the large half first. The output:"),
      code("29 bytes, with notes", `
2f 5c  01 00  00 01  00 00  00 00  00 00     number, flags, 1 question, 0 0 0
03 74 65 61  07 65 78 61 6d 70 6c 65  00     3 "tea"  7 "example"  end
00 01  00 01                                 type A, class internet`),
      text("The flag `0100` has one bit set: \"please ask further for me\". Your computer asks a resolver this way, and the resolver does the walk through the tree. When the resolver itself asks other servers, it does not set this bit."),
      heading("Read a name with pointers"),
      text("Names repeat in an answer. To save room, a name may point to an earlier place in the message. A length byte of `c0` or more is not a length. The other 6 bits of this byte and the 8 bits of the next one form a position in the message."),
      code("dnsread.py, first half", `
import ipaddress, struct

def read_name(data, pos):
    labels, after, jumps = [], None, 0
    while data[pos]:
        if data[pos] >= 0xC0:                      # a pointer, not a length
            jumps += 1
            if jumps > 20:
                raise ValueError("pointer loop")
            if after is None:
                after = pos + 2
            pos = struct.unpack_from("!H", data, pos)[0] & 0x3FFF
        else:
            size = data[pos]
            labels.append(data[pos + 1:pos + 1 + size].decode("ascii"))
            pos += 1 + size
    return ".".join(labels) or ".", (after if after is not None else pos + 1)`),
      text("The counter for jumps is important. A broken or hostile answer may contain a pointer to itself. Without the limit, your program would run for ever. Every reader of data from the network needs such limits."),
      heading("Read the answer"),
      code("dnsread.py, second half", `
def read_answer(data):
    number, flags, nq, na, *_ = struct.unpack_from("!6H", data)
    print(f"id {number:#06x}, reply code {flags & 15}, answers {na}")
    pos = 12
    for _ in range(nq):
        _, pos = read_name(data, pos)
        pos += 4
    for _ in range(na):
        name, pos = read_name(data, pos)
        kind, _, ttl, size = struct.unpack_from("!HHIH", data, pos)
        pos += 10
        value = data[pos:pos + size]
        if kind in (1, 28):
            value = ipaddress.ip_address(value)
        elif kind == 5:
            value = read_name(data, pos)[0]
        print(name, "type", kind, "ttl", ttl, "->", value)
        pos += size`),
      text("Each record has a name, a type, a class, a time to live in seconds, a length and the value."),
      heading("Ask"),
      code("dnsask.py: python3 dnsask.py SERVER NAME TYPE", `
import secrets, socket, sys
from dnsq import question
from dnsread import read_answer

server, name, kind = sys.argv[1:4]
number = secrets.randbelow(65536)
with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
    s.settimeout(2)
    s.connect((server, 53))                 # take answers from this server only
    s.send(question(name, kind, number))
    data = s.recv(4096)
if int.from_bytes(data[:2]) != number:
    sys.exit("the answer belongs to another question")
read_answer(data)`),
      code("An answer from a small test server", `
id 0x3dc4, reply code 0, answers 2
tea.example type 5 ttl 300 -> shop.example
shop.example type 1 ttl 60 -> 192.0.2.33`),
      text("The first record is an alias, the second its address. Reply code 0 means fine, 3 means that the name does not exist, 2 means that the server had a problem. Ask your own resolver twice for the same name. The time to live is smaller the second time: you see the cache counting down."),
      text("\"Does not exist\" is kept in caches as well. If you ask for a new name before you have created it, you may have to wait until the old \"no\" expires."),
      heading("Two traps with records"),
      list(
        "An alias (`CNAME`) must stand alone at its name. The name of the zone itself, such as `tilda.example`, already has `NS` and `SOA` records, so no alias is allowed there. Some providers offer a special record type, often called `ALIAS` or `ANAME`, which looks up the address for you.",
        "Suppose the name server of `tilda.example` is `ns1.tilda.example`. To find its address, you would have to ask it itself. So the level above also hands out the address. This helping record is called glue.",
      ),
      heading("Large answers"),
      text("At first, answers over UDP could have 512 bytes. Today the client says how much it can take, usually 1,232 bytes, which fits into every normal packet without being cut. If an answer is larger, the server sets the flag `TC`, and the client asks again over TCP. So a firewall must let port 53 pass for both UDP and TCP."),
      heading("False answers, and what helps"),
      text("Anyone who answers faster than the real server, with the right number, could put a false address into a cache. This is cache poisoning. The defences are:"),
      list(
        "A random question number and a random source port, so that guessing is nearly hopeless.",
        "Accept records only for the domain for which the asked server is responsible.",
        "DNSSEC: the owner signs the records, and the resolver checks the chain of signatures from the root. It proves the content, but does not hide it.",
        "DNS over TLS (port 853) and DNS over HTTPS hide the way between you and the resolver from listeners.",
      ),
      note("Run your own resolver only for your own network. An open one answers forged questions from everywhere, and its large answers then flood a victim. Also limit the answers per second."),
    ],
    check: {
      question: "A resolver checks DNSSEC. Which problem does this solve?",
      options: ["Nobody can see which names you ask for", "A changed address in an answer is noticed", "Answers arrive faster", "The website behind the address is honest"],
      answer: 1,
      why: "DNSSEC signs records, so changes are found. Hiding the question needs encryption of the way.",
    },
  },
  {
    slug: "sockets-in-python",
    title: "Sockets in Python",
    summary: "Write a UDP and a TCP service, give messages a border, and handle silent, slow and rude partners.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A socket is the end of a conversation that belongs to your program. The operating system does the rest. We build one small service twice: it counts the words of a text."),
      heading("UDP: one call, one message"),
      code("udpserver.py", `
import socket
with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
    s.bind(("127.0.0.1", 9400))
    while True:
        data, sender = s.recvfrom(2048)        # one call, one whole message
        text = data.decode("utf-8", "replace")
        print(sender, text)
        s.sendto(str(len(text.split())).encode(), sender)`),
      text("`SOCK_DGRAM` means UDP. `bind` takes the port. There is no connection, so each message brings the address of its sender, and one socket serves everybody."),
      text("The client has a duty that TCP would do for you: messages can get lost."),
      code("udpclient.py", `
import socket
with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
    s.settimeout(1)
    for attempt in range(1, 4):
        s.sendto("three small words".encode(), ("127.0.0.1", 9400))
        try:
            answer, _ = s.recvfrom(2048)
            print("words:", answer.decode())
            break
        except TimeoutError:
            print("no answer to attempt", attempt)`),
      text("With the server running, it prints `words: 3`. Without the server, it prints \"no answer\" three times. Sending itself does not fail, because nobody promised you anything."),
      text("Think before you repeat. Counting words twice does no harm. \"Order one cake\" sent three times may bring three cakes. Then the message needs its own number, so that the server can recognise a repeat."),
      heading("TCP: a stream without borders"),
      text("TCP repeats and sorts for you. But it carries bytes, not messages. This little program shows the trap:"),
      code("stream.py", `
import socket
left, right = socket.socketpair()          # two ends of one stream
left.sendall(b"PAY 10")
left.sendall(b"0PAY 7")
left.close()
print(right.recv(4), right.recv(100), right.recv(100))
# b'PAY ' b'100PAY 7' b''`),
      text("Two sent pieces came out as two pieces with another border. Whoever reads \"PAY 10\" at the wrong moment has lost 90. The empty result at the end means that the other side has closed."),
      text("So the protocol must say where a message ends. The two usual ways are an end mark, such as a line break, or the length in front. We take the length:"),
      code("frames.py", `
import struct
LIMIT = 64_000

def read_exactly(sock, size):
    parts = bytearray()
    while len(parts) < size:
        piece = sock.recv(size - len(parts))
        if not piece:                      # the other side has closed
            raise EOFError("connection ended")
        parts += piece
    return bytes(parts)

def send_message(sock, text):
    data = text.encode()
    sock.sendall(struct.pack("!I", len(data)) + data)

def read_message(sock):
    size = struct.unpack("!I", read_exactly(sock, 4))[0]
    if size > LIMIT:
        raise ValueError("message too long")
    return read_exactly(sock, size).decode()`),
      list(
        "`recv(n)` returns at most n bytes, often fewer. So `read_exactly` asks until all are there.",
        "`sendall` repeats until everything is handed over. Plain `send` may take only a part.",
        "`LIMIT` protects you. Without it, a stranger could announce a message of 4 gigabytes, and your program would collect it.",
      ),
      heading("The TCP server"),
      code("tcpserver.py", `
import socket, threading
from frames import read_message, send_message

def serve(conn, address):
    with conn:
        conn.settimeout(30)                # a silent client may not stay for ever
        try:
            while True:
                text = read_message(conn)
                send_message(conn, f"{len(text.split())} words")
        except (EOFError, ValueError, OSError) as reason:
            print(address, "finished:", reason)

with socket.create_server(("127.0.0.1", 9401)) as server:
    while True:
        conn, address = server.accept()    # a new socket for each client
        threading.Thread(target=serve, args=(conn, address), daemon=True).start()`),
      code("tcpclient.py", `
import socket
from frames import read_message, send_message
with socket.create_connection(("127.0.0.1", 9401), timeout=5) as s:
    for text in ("good morning", "a b c d", "x" * 5000):
        send_message(s, text)
    for _ in range(3):
        print(read_message(s))`),
      text("The client prints `2 words`, `4 words`, `1 words`. It sent three messages before it read the first answer. That is allowed, and it saves round trips."),
      text("There are now two kinds of sockets on the server. The listening one only accepts. Each call of `accept` gives another one for exactly one client. All of them use port 9401. The kernel keeps them apart by four values: address and port of both sides. That is why one client can have several connections, and a million clients can share one port."),
      text("UDP is different. Its socket is found by the server's address and port alone, so all senders arrive at the same one."),
      heading("What can go wrong, and what you see"),
      list(
        "\"Connection refused\": the machine is there, but no program listens on this port. The answer comes at once.",
        "A timeout: nobody answers at all. The machine is off, or a firewall drops the packets silently.",
        "\"Connection reset\": the other program crashed or closed without reading everything.",
        "A connection that looks alive while the cable is cut. TCP notices nothing if you only wait. Therefore use timeouts, or send a small message now and then.",
        "\"Address already in use\" after a restart: old connections are still in their waiting state. `create_server` sets the needed option on Linux and macOS for you.",
      ),
      heading("Many clients"),
      text("One thread per client is easy to read and good for hundreds of clients. For many thousands of mostly silent ones, use `asyncio`. There, one thread waits for all sockets together. The question of message borders is the same, and `StreamReader.readexactly` does the job of our helper."),
      note("The address `127.0.0.1` is reachable only from the same computer. `0.0.0.0` means all network cards. Use it only when others shall reach the service, and then think about who they are."),
    ],
    check: {
      question: "A server calls `conn.recv(1000)` once per message. In the office it works. With customers it sometimes fails. Why?",
      options: ["Customers use another TCP", "1000 is not a power of two", "Over longer ways, a message often arrives in several pieces, and one call returns only the first", "`recv` loses bytes when the line is slow"],
      answer: 2,
      why: "Nothing is lost. The bytes come later, and the program must go on reading until the message is complete.",
    },
  },
  {
    slug: "reliable-delivery-from-nothing",
    title: "Reliable delivery from nothing",
    summary: "Begin with a line that loses, damages and repeats packets, and add one idea after the other until every text arrives complete.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("The network below may lose your packets. Still, a file must arrive without a gap. In this lesson you write a small protocol that can do this, and you break it on purpose to see why each part is needed."),
      heading("A bad line in a box"),
      text("First we need a line that misbehaves in a controlled way. The seed makes the bad luck repeatable, so that you can find faults."),
      code("channel.py", `
import random, zlib
class Channel:
    """Loses, damages and repeats packets, but keeps their order."""
    def __init__(self, seed, loss=0.2, damage=0.1, repeat=0.1):
        self.rng, self.loss, self.damage, self.repeat = random.Random(seed), loss, damage, repeat
    def carry(self, packet):
        if self.rng.random() < self.loss:
            return []
        if self.rng.random() < self.damage:
            i = self.rng.randrange(len(packet))
            packet = packet[:i] + bytes([packet[i] ^ 0x10]) + packet[i + 1:]
        return [packet] * (2 if self.rng.random() < self.repeat else 1)

def pack(number, data=b""):
    body = bytes([number]) + data
    return zlib.crc32(body).to_bytes(4) + body

def unpack(packet):
    body = packet[4:]
    if zlib.crc32(body) != int.from_bytes(packet[:4]):
        return None                                  # damaged
    return body[0], body[1:]`),
      text("`carry` returns a list: empty for a lost packet, two entries for a repeated one."),
      heading("Idea 1: notice damage"),
      text("`pack` puts a check number in front, calculated from the content. The receiver calculates it again. If the two differ, the packet is thrown away. So damage becomes the same as loss, and we have one problem less."),
      heading("Idea 2: confirm"),
      text("How does the sender know that a piece arrived? The receiver answers. This answer is called an acknowledgement, short ACK. The sender keeps a copy of the piece until the ACK is there."),
      text("One could also let the receiver say \"that was damaged, please again\". It is not needed: silence, or a repeated old ACK, tells the same."),
      heading("Idea 3: a clock"),
      text("If a packet is lost, the receiver does not know that something was sent, and it says nothing. Without a clock, both sides wait for ever. So the sender waits a limited time and then sends the piece again."),
      text("The sender cannot know which of three things happened:"),
      list(
        "The piece was lost.",
        "The piece arrived, but the ACK was lost.",
        "Both are only slow and still on their way.",
      ),
      text("In all three cases it does the same. In the last two, the receiver gets the piece twice."),
      heading("Idea 4: number the pieces"),
      text("Without numbers, the receiver would take the repeated piece for a new one, and the text would contain it twice. With a number in each packet, it sees the repeat. It throws the content away, but it confirms again, because the first ACK may have been lost."),
      text("How many different numbers are needed? Only one piece is on its way at a time. So the receiver only has to tell \"the next\" from \"the last one again\". Two numbers are enough: 0, 1, 0, 1. The ACK carries the number as well. Otherwise a late ACK for the old piece would be taken for the new one."),
      heading("The whole protocol"),
      code("stopwait.py", `
from channel import Channel, pack, unpack

class Receiver:
    def __init__(self):
        self.expected, self.text = 0, b""
    def take(self, packet):
        got = unpack(packet)
        if got is None:
            return None                              # say nothing, the clock will help
        number, data = got
        if number == self.expected:
            self.text += data
            self.expected ^= 1                       # 0, 1, 0, 1 ...
        return pack(number)                          # also confirm a repeated packet

def transfer(pieces, there, back):
    receiver, number, sent = Receiver(), 0, 0
    for data in pieces:
        confirmed = False
        while not confirmed:                         # each turn is one timeout
            sent += 1
            for packet in there.carry(pack(number, data)):
                answer = receiver.take(packet)
                if answer is None:
                    continue
                for ack in back.carry(answer):
                    confirmed |= unpack(ack) == (number, b"")
        number ^= 1
    return receiver.text, sent

text = b"Bring two loaves of rye bread and one jar of plum jam."
pieces = [text[i:i + 6] for i in range(0, len(text), 6)]
result, sent = transfer(pieces, Channel(3), Channel(4))
print(result == text, len(pieces), "pieces,", sent, "packets sent")
wrong = 0
for seed in range(2000):
    wrong += transfer(pieces, Channel(seed), Channel(seed + 9999))[0] != text
print("wrong results in 2000 runs:", wrong)`),
      code("The output", `
True 9 pieces, 14 packets sent
wrong results in 2000 runs: 0`),
      text("Nine pieces needed 14 packets, because the line is really bad. All 2,000 runs with different bad luck gave the correct text. Testing with many seeds is the best way to find rare mistakes in such code."),
      text("The model is simplified: there is no real time in it. One turn of the `while` loop stands for one run of the clock."),
      heading("Break it on purpose"),
      list(
        "In `take`, remove the line `if number == self.expected:` and add the data always. Some texts now contain a piece twice.",
        "Let `take` return `None` for a repeated piece. If the first ACK was lost, the sender now repeats for ever.",
        "Let `unpack` ignore the check number. Damaged letters appear in the result.",
      ),
      text("Each of these faults shows itself only sometimes. In a real network, you would see it once a week, and never while you watch."),
      heading("Correct, but slow"),
      text("Sender and receiver are right now, but they waste the line. A line of 1 Gbit/s has a round trip of 20 ms. A packet of 1,500 bytes needs 0.012 ms to be sent. Then the sender waits 20 ms for the ACK. The line is used for 0.012 / 20.012, which is 0.06 percent of the time. From 1,000 Mbit/s, about 0.6 remain."),
      text("The next lesson fills the line."),
      note("These four ideas come back everywhere: check number, confirmation, clock, and a number for each message. Message queues, payment services and your own retries need the same four."),
    ],
    check: {
      question: "The receiver gets a piece that it already has. Why must it still send an ACK?",
      options: ["To slow the sender down", "The earlier ACK may have been lost, and the sender would otherwise repeat for ever", "The check number demands it", "Only then may it store the piece twice"],
      answer: 1,
      why: "The sender goes on only after an ACK. The receiver discards the content, but answers.",
    },
  },
  {
    slug: "a-window-that-fills-the-line",
    title: "A window that fills the line",
    summary: "Send many packets before the first confirmation, compare two ways to repair a loss, and find the rule for the smallest set of numbers.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The protocol of the last lesson waits after each packet. The cure is to have several packets on their way at the same time. The allowed number of unconfirmed packets is the window."),
      heading("How large should it be?"),
      text("As large as the pipe. If sending one packet takes 1 time unit and the ACK returns after 40 more, 41 packets fill the line completely. With a smaller window, the use is the window divided by 41. With a larger one, the rest only waits in queues."),
      text("For a real line: rate times round trip. With 100 Mbit/s and 30 ms, it is 3 million bits, or 375 kilobytes."),
      heading("What the sender keeps"),
      list(
        "`base`: the oldest packet that is not yet confirmed.",
        "`next_new`: the next packet that was never sent.",
        "The window: packets from `base` up to `base + window - 1` may be sent.",
      ),
      text("When `base` moves on, the window slides, and new packets may go. That is why it is called a sliding window."),
      heading("Two ways to repair a loss"),
      text("Suppose packet 5 of 5 to 44 is lost."),
      list(
        "Go back: the receiver accepts only the next packet in order and throws away 6 to 44. Its ACK says \"I have everything up to 4\". After the timeout, the sender sends 5 to 44 again. The receiver is very simple and needs no memory for packets.",
        "Selective: the receiver keeps 6 to 44 and confirms each one alone. Only packet 5 is sent again. Then the receiver hands over 5 to 44 together. It needs a buffer, and the sender needs a clock for each packet.",
      ),
      text("In the first way, an ACK covers everything before it. So a lost ACK does no harm if a later one arrives. This is called a cumulative ACK."),
      heading("A simulation with both"),
      text("The program works with events: \"data arrives\", \"ACK arrives\", \"the clock rings\". A heap always gives the next event in time."),
      code("window.py", `
import heapq, random
SEND, TRIP, TIMEOUT = 1, 20, 60        # time units: send one packet, one way, clock

def run(count, window, selective, loss, seed=1):
    rng, events = random.Random(seed), []
    base = next_new = sent = order = 0         # sender
    acked, kept, expected = set(), set(), 0    # kept and expected belong to the receiver
    free = 0.0                                 # when the line is free again
    clock_id = {}

    def push(time, kind, value):
        nonlocal order
        order += 1
        heapq.heappush(events, (time, order, kind, value))

    def transmit(now, n):
        nonlocal free, sent
        start = max(now, free)
        free = start + SEND
        sent += 1
        if rng.random() >= loss:
            push(free + TRIP, "data", n)
        clock_id[n] = sent                     # makes an older clock for n invalid
        push(free + TIMEOUT, "clock", (n, sent))

    now = 0.0
    while base < count:
        while next_new < min(base + window, count):
            transmit(now, next_new)
            next_new += 1
        now, _, kind, value = heapq.heappop(events)
        if kind == "data":
            if selective:
                kept.add(value)
                answer = value                 # "I have this one"
            else:
                if value == expected:
                    expected += 1
                answer = expected - 1          # "I have all up to this one"
            if rng.random() >= loss:
                push(now + TRIP, "ack", answer)
        elif kind == "ack":
            if selective:
                acked.add(value)
                while base in acked:
                    base += 1
            else:
                base = max(base, value + 1)
        elif value[0] >= base and value[0] not in acked and clock_id[value[0]] == value[1]:
            again = [value[0]] if selective else range(base, next_new)
            for n in again:
                transmit(now, n)
    return now, sent

if __name__ == "__main__":
    for loss in (0, 0.01, 0.05):
        for name, window, selective in (("one at a time", 1, False), ("go back", 40, False),
                                        ("selective", 40, True)):
            runs = [run(1000, window, selective, loss, seed) for seed in range(30)]
            time, sent = (sum(column) / 30 for column in zip(*runs))
            print(f"loss {loss:4.2f}  {name:14s} time {time:6.0f}  packets sent {sent:5.0f}")`),
      code("The output: 1,000 packets, average of 30 runs", `
loss 0.00  one at a time  time  41000  packets sent  1000
loss 0.00  go back        time   1064  packets sent  1000
loss 0.00  selective      time   1064  packets sent  1000
loss 0.01  one at a time  time  42216  packets sent  1020
loss 0.01  go back        time   1684  packets sent  1399
loss 0.01  selective      time   1733  packets sent  1020
loss 0.05  one at a time  time  47543  packets sent  1107
loss 0.05  go back        time   4137  packets sent  2983
loss 0.05  selective      time   2684  packets sent  1107`),
      list(
        "The window brings a factor of nearly 40 when nothing is lost.",
        "With 1 percent loss, both repairs need about the same time. Go back pays with 40 percent more packets. They take room from others on the same line.",
        "With 5 percent, go back sends every packet three times on average.",
      ),
      text("The model for selective has a weakness: it waits for the clock, although later ACKs already show the gap. Real protocols react to that sign, as you will see in the next lesson."),
      heading("How many numbers are needed?"),
      text("Packet numbers have a fixed size in the header, so they start again at 0 after the last one. If there are too few, an old packet looks like a new one."),
      text("Take the numbers 0 to 3 and a selective receiver with window 3. Packets 0, 1 and 2 arrive, and all three ACKs are lost. The receiver now accepts 3, 0 and 1 as new. The sender's clock rings, and it sends packet 0 again. The receiver takes it for the fifth packet."),
      code("fewnumbers.py", `
def receive(window, numbers):
    """Selective repeat with few numbers. All confirmations of the first window are lost."""
    expected = window % numbers                   # the first window arrived completely
    allowed = {(expected + k) % numbers for k in range(window)}   # what may come next
    repeated = 0                                  # the sender's clock: packet 0 again
    return "taken as NEW data, wrong" if repeated in allowed else "seen as a repeat, right"

for window in (3, 2):
    print("4 numbers, window", window, "->", receive(window, 4))
# 4 numbers, window 3 -> taken as NEW data, wrong
# 4 numbers, window 2 -> seen as a repeat, right`),
      text("The rule: a selective window may be at most half as large as the set of numbers. For go back, one less than the set is enough, because its receiver accepts only a single number at any time."),
      text("There is a second danger. A packet may be delayed somewhere for seconds and appear after the numbers have gone round once. So real protocols use large numbers, a limit for the life of a packet, or a time stamp."),
      note("A good window is not the largest one. What does not fit into the pipe waits in a queue and makes everything slower for everybody."),
    ],
    check: {
      question: "A line has a round trip of 50 ms and a rate of 200 Mbit/s. The window is fixed at 125 kB. What rate do you reach?",
      options: ["200 Mbit/s", "125 Mbit/s", "About 20 Mbit/s, because one window leaves per round trip", "About 2 Mbit/s"],
      answer: 2,
      why: "125 kB are 1 million bits. One million bits per 50 ms is 20 Mbit/s. The pipe holds 1.25 megabytes.",
    },
  },
  {
    slug: "tcp-with-real-numbers",
    title: "TCP with real numbers",
    summary: "Follow the byte numbers of a connection, calculate its timer and checksum, and watch flow control stop a sender.",
    level: "advanced",
    minutes: 12,
    body: [
      text("TCP uses all ideas of the last two lessons. Its details decide how your programs behave, so we go through them with numbers."),
      heading("TCP counts bytes"),
      text("A segment is a TCP header with some data. Its sequence number is the number of its first byte. The ACK number is the next byte that the receiver wants. A segment usually carries at most 1,460 bytes, because 1,500 fit into an Ethernet frame, and the headers of IP and TCP need 20 each. This limit is the MSS, the maximum segment size."),
      code("A client sends 2,000 bytes. Its numbers begin at 7000, the server's at 3000", `
client > server   SYN       seq 7000
server > client   SYN ACK   seq 3000  ack 7001      SYN counts as one byte
client > server   ACK       seq 7001  ack 3001
client > server   data      seq 7001  1,460 bytes   bytes 7001 to 8460
client > server   data      seq 8461    540 bytes   bytes 8461 to 9000
server > client   ACK       ack 9001                "9001 is next"`),
      text("Suppose the first data segment is lost. The server gets 8461 and answers `ack 7001`, for the second time. With the option SACK (selective acknowledgement), it adds \"I also have 8461 to 9000\". So the sender knows exactly what is missing. Today practically all systems use SACK."),
      text("The first numbers are random. Otherwise somebody who cannot see the connection could guess them and slip in false data. And packets of an old connection could be mistaken for new ones."),
      heading("When to send again"),
      text("There are two signs of loss:"),
      list(
        "The same ACK arrives again and again. After three repeats, the sender does not wait any longer. This fast retransmit needs a little more than one round trip. Newer systems look at the times of the SACK reports instead (RACK).",
        "The clock rings, because nothing comes any more. This is slow, because the clock must be careful.",
      ),
      text("How long should the clock run? Round trips vary, so TCP keeps a smooth average and the usual spread. The timeout is the average plus four times the spread."),
      code("rto.py", `
def timer(samples, a=1/8, b=1/4):
    smooth, spread = samples[0], samples[0] / 2
    print("sample  smooth  spread  timeout")
    for i, r in enumerate(samples):
        if i:
            spread = (1 - b) * spread + b * abs(smooth - r)   # first the spread
            smooth = (1 - a) * smooth + a * r
        print(f"{r:6.0f} {smooth:7.1f} {spread:7.1f} {smooth + 4 * spread:8.1f}")
timer([80, 84, 78, 82, 80, 200, 190, 85, 80])`),
      code("The output in milliseconds", `
sample  smooth  spread  timeout
    80    80.0    40.0    240.0
    84    80.5    31.0    204.5
    78    80.2    23.9    175.7
    82    80.4    18.4    153.9
    80    80.4    13.9    135.9
   200    95.3    40.3    256.6
   190   107.2    53.9    322.8
    85   104.4    46.0    288.3
    80   101.3    40.6    263.6`),
      text("With steady times, the timeout moves closer to the average. One late answer raises it at once. The 200 came after a timeout of 135.9 had been planned, so a real sender would have repeated for nothing here. That is one reason why Linux never goes below about 200 ms."),
      text("Two rules belong to the clock. Before the first measurement, it is one second. After each timeout it doubles, so that a broken line is not hammered."),
      heading("Save on confirmations"),
      text("A receiver usually waits a moment before it sends an ACK, on Linux up to about 40 ms. Perhaps a second segment comes, or the program answers and the ACK can ride along. This is the delayed ACK."),
      text("Together with Nagle's rule, it can hurt. Nagle's rule holds back a small piece while an earlier one is unconfirmed. If your program writes a request in two small parts, the second waits for the ACK of the first, and the receiver delays exactly this ACK. The remedy: write the whole request with one call, or set the option `TCP_NODELAY`."),
      heading("The checksum is weak"),
      text("TCP, UDP and the IPv4 header use the same simple sum of 16-bit numbers:"),
      code("checksum.py", `
def checksum(data):
    if len(data) % 2:
        data += b"\\0"
    total = 0
    for i in range(0, len(data), 2):
        total += data[i] << 8 | data[i + 1]
        total = (total & 0xFFFF) + (total >> 16)     # the carry goes round to the front
    return ~total & 0xFFFF

if __name__ == "__main__":
    for text in (b"PAY 0150", b"PAY 0151", b"PAY 5001"):
        print(text, f"{checksum(text):04x}")
# b'PAY 0150' f13c
# b'PAY 0151' f13b
# b'PAY 5001' f13c`),
      text("\"0150\" and \"5001\" have the same sum, because a sum does not care about order. The checks of the cable are much better, but a broken router can damage data between two cables. So large files deserve a check of their own, such as SHA-256."),
      heading("Flow control, seen from a program"),
      text("The receiver says in each segment how many bytes it still has room for. If the program does not read, this window shrinks to zero."),
      code("full.py: nobody reads", `
import socket
with socket.create_server(("127.0.0.1", 0)) as server:
    sender = socket.create_connection(server.getsockname())
    reader, _ = server.accept()
    sender.setblocking(False)                 # do not wait, tell me when it is full
    def fill():
        total = 0
        while True:
            try:
                total += sender.send(b"x" * 10_000)
            except BlockingIOError:
                return total
    print("fits in while nobody reads:", fill())
    print("still fits:                ", fill())`),
      text("On my test machine, 3,946,560 bytes fitted in, and then 0. This is the sum of both buffers. The number is different on yours. So a successful `send` does not mean that the other program has the data. It means that your kernel has taken it."),
      text("If the window is zero, the sender asks with a tiny probe now and then whether there is room again. Otherwise a lost \"room again\" message would stop both for ever."),
      text("The field for the window has only 16 bits, so at most 65,535 bytes. With a round trip of 100 ms, this would limit you to about 5 Mbit/s. So both sides agree on a factor during the SYN (window scaling). If an old firewall removes this option, long lines are strangely slow."),
      heading("No answer or a rude answer"),
      list(
        "A SYN to a port without a program gets `RST` back: \"connection refused\". The port is closed.",
        "No answer at all: a firewall drops the packets, or the machine is off.",
        "Many SYNs without a third step may be an attack that fills the table of half-open connections. With SYN cookies, the server keeps nothing. It hides the needed facts in its own first number and finds them again in the client's ACK.",
      ),
      note("A number that a program prints after `send` says what was handed over, not what arrived. Only an answer from the other program proves that it was handled."),
    ],
    check: {
      question: "A receiver has bytes up to 5000. The segment with 5001 to 6460 is lost, the one with 6461 to 7920 arrives. Which ACK does it send?",
      options: ["5001 again, with a SACK note about 6461 to 7920", "7921", "6461", "None, until the missing part is there"],
      answer: 0,
      why: "The ACK names the next missing byte. The note about later data is an addition.",
    },
  },
  {
    slug: "finding-a-fair-speed",
    title: "Finding a fair speed",
    summary: "Model how TCP feels its way to the right speed, why two connections become equal, and why CUBIC and BBR were invented.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The receiver tells how much it can take. The network does not. Nobody tells a sender that a router on another continent is overloaded. It must find out by itself."),
      heading("What overload costs"),
      list(
        "Queues grow, so everything takes longer.",
        "Lost packets are sent again and use the lines twice.",
        "Impatient senders repeat packets that were only late.",
        "A packet that is dropped at the fifth router has used four lines for nothing.",
      ),
      text("In the worst case, all lines are full and almost nothing useful arrives. This really happened in 1986, and congestion control was the answer."),
      heading("The congestion window"),
      text("The sender keeps a second limit besides the window of the receiver: the congestion window, `cwnd`. The smaller of the two counts. The rate is about `cwnd` per round trip."),
      text("At the start it knows nothing. So it begins with about 10 segments and doubles in each round trip. This is called slow start, although it grows quickly. At a threshold or at the first loss, it becomes careful: one more segment per round trip, and half after a loss. Growing by adding and shrinking by dividing is called AIMD."),
      code("cc.py: the life of one connection", `
def life(limit, segments, ssthresh=64, window=10):
    """One flow. A round loses something when window > limit."""
    rounds, done, log = 0, 0, []
    while done < segments:
        rounds += 1
        log.append(int(window))
        if window > limit:
            done += limit
            ssthresh = window = max(window / 2, 2)      # fast recovery, simplified
        else:
            done += window
            window = min(window * 2, ssthresh) if window < ssthresh else window + 1
    return rounds, log

for kb in (14, 100, 1000, 5000):
    n = -(-kb * 1000 // 1460)
    rounds, log = life(90, n)
    print(f"{kb:5d} kB = {n:4d} segments: {rounds:3d} round trips", log[:12])`),
      code("The output, for a way that carries 90 segments at once", `
   14 kB =   10 segments:   1 round trips [10]
  100 kB =   69 segments:   3 round trips [10, 20, 40]
 1000 kB =  685 segments:  13 round trips [10, 20, 40, 64, 65, 66, 67, 68, 69, 70, 71, 72]
 5000 kB = 3425 segments:  53 round trips [10, 20, 40, 64, 65, 66, 67, 68, 69, 70, 71, 72]`),
      text("Small answers never leave the start. For them, the rate of the line hardly matters, only the number of round trips. This is why web pages try to put the important part into the first 14 kB, and why open connections are reused."),
      heading("Why two flows become equal"),
      text("Two connections share a line for 100 segments. A came first and has 90, B has 5. Both follow the same rules."),
      code("shares.py", `
def two_flows(capacity, a, b, rounds, up=1, down=0.5, show=()):
    for r in range(rounds + 1):
        if r in show:
            print(f"round {r:3d}:  A {a:5.1f}   B {b:5.1f}")
        if a + b > capacity:
            a, b = a * down, b * down          # both notice the loss
        else:
            a, b = a + up, b + up
two_flows(100, 90, 5, 400, show=(0, 10, 60, 120, 200, 400))`),
      code("The output", `
round   0:  A  90.0   B   5.0
round  10:  A  52.5   B  10.0
round  60:  A  34.4   B  23.8
round 120:  A  38.3   B  35.7
round 200:  A  39.2   B  38.8
round 400:  A  31.0   B  31.0`),
      text("Adding keeps the difference between A and B. Halving halves it. So after some losses the difference is gone, and nobody had to arrange it."),
      text("The fairness has limits. The model gives both the same round trip. With a shorter one, a flow adds more often and gets more. A program with ten connections gets ten shares. And a program that sends UDP without any control takes what it wants. If you build on UDP, you must add such a control, or use QUIC, which has one."),
      heading("Loss sets a ceiling"),
      text("For the classic rule there is a well-known estimate: rate = 1.22 * segment size / (round trip * square root of the loss)."),
      code("The ceiling in Mbit/s for segments of 1,460 bytes", `
loss              1 in 100   1 in 10,000   1 in 1,000,000
round trip 10 ms      14.2         142.5           1425.0
round trip 100 ms      1.4          14.2            142.5`),
      text("On the same route, a hundred times less loss gives ten times the rate. And ten times the distance costs nine tenths of it. A service on another continent stays slow with this rule, even on the best line."),
      heading("CUBIC"),
      text("A long fast line holds 4,000 segments. After a loss, the classic rule needs 2,000 round trips to come back. With 100 ms, that is more than three minutes. CUBIC, the standard in Linux, Windows and macOS, lets the window follow a curve that depends on the time since the last loss, not on the number of round trips. It falls only to 70 percent, returns quickly, becomes flat near the old limit, and then searches further."),
      code("growth.py: back to 4,000 segments, round trip 100 ms", `
def reno(start, rtts):
    w, out = start / 2, []
    for _ in range(rtts):
        out.append(w); w += 1
    return out
def cubic(start, rtts, rtt, c=0.4, beta=0.7):
    k = (start * (1 - beta) / c) ** (1 / 3)
    return [c * (i * rtt - k) ** 3 + start for i in range(rtts)]

full, rtt = 4000, 0.1                      # 4000 packets under way, 100 ms
r, q = reno(full, 20001), cubic(full, 20001, rtt)
for seconds in (0, 2, 5, 10, 15, 20, 200):
    i = round(seconds / rtt)
    print(f"{seconds:4d} s   Reno {min(r[i], full):6.0f}   CUBIC {min(q[i], full):6.0f}")`),
      code("The output (Reno is the name of the classic rule)", `
   0 s   Reno   2000   CUBIC   2800
   2 s   Reno   2020   CUBIC   3233
   5 s   Reno   2050   CUBIC   3665
  10 s   Reno   2100   CUBIC   3965
  15 s   Reno   2150   CUBIC   4000
  20 s   Reno   2200   CUBIC   4000
 200 s   Reno   4000   CUBIC   4000`),
      heading("Do not wait for loss"),
      text("Reno and CUBIC slow down only when packets are lost. By then, the queue is full, and everybody waits. Two other ways:"),
      list(
        "BBR measures the highest rate that arrives and the shortest round trip. From both it calculates what fits into the pipe, and sends at that pace. Single random losses, as on radio, do not frighten it. Large services use it. The standard is still a draft, and how fair it is to CUBIC flows is still being discussed.",
        "ECN: a router marks packets when its queue begins to grow. The receiver reports the mark, and the sender slows down before anything is lost.",
      ),
      code("See and choose on Linux", `
sysctl net.ipv4.tcp_available_congestion_control
sysctl net.ipv4.tcp_congestion_control
ss -ti            # cwnd, rtt and losses of each connection`),
      note("The choice is made by the side that sends. For downloads, it is the server's setting that counts, not yours."),
    ],
    check: {
      question: "Why do two TCP flows with the same round trip come to nearly equal shares?",
      options: ["The router counts and divides", "The slower one gets priority", "Both add the same amount, but halving takes more from the larger one", "They agree on a rate during the handshake"],
      answer: 2,
      why: "The difference stays while they add and halves with every loss.",
    },
  },
  {
    slug: "inside-an-ip-packet",
    title: "Inside an IP packet",
    summary: "Build and read an IPv4 header, cut a packet that is too large, and find a hidden size limit on the way.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Every packet carries a small label of 20 bytes in front, the IP header. Routers read little more than this label. We build one by hand, and after that no tool output will look strange to you."),
      heading("The fields"),
      list(
        "Version, 4 bits: 4 or 6.",
        "Header length, 4 bits, counted in words of 4 bytes. Usually 5, so 20 bytes.",
        "Service class: 6 bits for the treatment (DSCP) and 2 bits for congestion marks (ECN).",
        "Total length in bytes, with the header. 16 bits, so at most 65,535.",
        "Identification, flags and offset: only for packets that are cut in pieces.",
        "Time to live, TTL: each router subtracts 1. At 0, the packet is thrown away. So a packet cannot circle for ever.",
        "Protocol: who gets the content. 1 is ICMP, 6 is TCP, 17 is UDP.",
        "Checksum, only over the header. Each router calculates it anew, because the TTL has changed.",
        "Source and destination address, 4 bytes each.",
      ),
      heading("Build and read it"),
      code("ipread.py, uses checksum.py from the lesson TCP with real numbers", `
import ipaddress, struct
from checksum import checksum

def build(source, target, length, number, offset=0, more=False, life=64, protocol=17):
    flags = (0x2000 if more else 0) | offset // 8
    draft = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + length, number, flags, life, protocol, 0,
                        ipaddress.ip_address(source).packed, ipaddress.ip_address(target).packed)
    return draft[:10] + checksum(draft).to_bytes(2) + draft[12:]

def read(header):
    first, _, total, number, flags, life, protocol, _, src, dst = struct.unpack(
        "!BBHHHBBH4s4s", header)
    return dict(version=first >> 4, header=(first & 15) * 4, total=total, id=number,
                more=bool(flags & 0x2000), offset=(flags & 0x1FFF) * 8, ttl=life,
                protocol=protocol, src=str(ipaddress.ip_address(src)),
                dst=str(ipaddress.ip_address(dst)), intact=checksum(header) == 0)

if __name__ == "__main__":
    h = build("192.0.2.10", "198.51.100.7", 3000, 501)
    print(h.hex(" "))
    print(read(h))`),
      code("The 20 bytes, with notes", `
45 00 0b cc    version 4, 5 words; class 0; total 3020
01 f5 00 00    number 501; no flags, offset 0
40 11 80 e7    TTL 64; protocol 17 = UDP; checksum
c0 00 02 0a    192.0.2.10
c6 33 64 07    198.51.100.7`),
      text("The checksum has a nice property. If you calculate it over the finished header, including the checksum itself, the result is 0. That is how `intact` is found."),
      text("A first byte of `45` is a good sign in any recording: here begins an IPv4 packet without extra options."),
      heading("Too large for the line"),
      text("Every kind of line has a largest packet, the MTU (maximum transmission unit). On Ethernet, it is 1,500 bytes. Our packet has 3,020. In IPv4, a router may cut it. Each piece becomes a packet of its own with its own header, and only the final receiver puts them together."),
      code("pieces.py: 3,000 bytes of data, a line with an MTU of 1,280", `
def cut(data_bytes, mtu, header=20):
    room = (mtu - header) // 8 * 8          # offsets are counted in steps of 8 bytes
    offset, out = 0, []
    while offset < data_bytes:
        size = min(room, data_bytes - offset)
        out.append((offset, size, offset + size < data_bytes))
        offset += size
    return out
for offset, size, more in cut(3000, 1280):
    print(f"offset field {offset // 8:4d}  data {size:5d}  more to come: {more}")`),
      code("The output", `
offset field    0  data  1256  more to come: True
offset field  157  data  1256  more to come: True
offset field  314  data   488  more to come: False`),
      text("The offset field has only 13 bits. So it counts in units of 8 bytes, and every piece except the last must have a length that 8 divides. From 1,260 free bytes, only 1,256 can be used."),
      heading("Why cutting is avoided today"),
      list(
        "If one piece is lost, the whole packet is lost. With three pieces and 1 percent loss, nearly 3 percent of the packets fail.",
        "Only the first piece contains the ports. A firewall cannot judge the others.",
        "The receiver must reserve memory for unfinished packets. Attackers send pieces without an end to fill it, so systems limit the memory and the waiting time.",
      ),
      text("So TCP sets the flag \"do not fragment\". A router that cannot pass the packet on throws it away and answers with an ICMP message: \"too large, the next line takes 1,280\". The sender then makes smaller packets. This is path MTU discovery. IPv6 allows only this way. Its routers never cut."),
      heading("A fault that puzzles many"),
      text("Some firewalls block all ICMP messages, because somebody thought this was safe. Then the message \"too large\" never arrives. The effect is strange: the connection opens, small answers work, and every large page hangs. This is called an MTU black hole. It is common with VPNs, because the VPN header makes the room for the content smaller."),
      code("Find the limit by hand (Linux; example.com stands for your target)", `
ping -M do -s 1472 example.com      # 1472 + 8 ICMP + 20 IP = 1500
ping -M do -s 1372 example.com      # try smaller until it works
tracepath example.com               # finds the limit on the way by itself`),
      text("The remedies: let the ICMP type \"too large\" (type 3, code 4) pass, or set a smaller MTU on the VPN. Newer methods in QUIC and TCP test sizes with real packets and do not need the message."),
      heading("TTL as a tool"),
      text("`traceroute` sends packets with a TTL of 1, 2, 3 and so on. Each time, another router finds a zero and reports \"time exceeded\" with its own address. So the way becomes visible, although no router was asked for it."),
      text("The TTL also gives a hint about the distance. Many systems begin with 64 or 128. If a packet arrives with 52, it has probably crossed 12 routers."),
      note("Never block ICMP completely. Limit the amount if you must, but let error messages pass."),
    ],
    check: {
      question: "A VPN connects, and small commands work. Large outputs hang. What do you check first?",
      options: ["The password", "The DNS server", "The routing table of the target", "The packet size, and whether ICMP messages about it are blocked"],
      answer: 3,
      why: "Small packets pass and large ones vanish. That is typical for a size limit that the sender does not learn.",
    },
  },
  {
    slug: "cutting-address-space",
    title: "Cutting address space",
    summary: "Calculate networks with bits, plan subnets of different sizes, and write the lookup by the longest prefix.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Sooner or later you must decide which addresses an office, a cloud network or a cluster gets. The arithmetic is short once you see the bits."),
      heading("An address is one number"),
      text("`172.20.93.200` is only a friendly way to write 32 bits. A prefix `/20` says that the first 20 bits name the network. The mask has ones at these 20 places and zeros behind."),
      code("subnet.py", `
def to_number(text):
    parts = [int(p) for p in text.split(".")]
    if len(parts) != 4 or not all(0 <= p <= 255 for p in parts):
        raise ValueError(text)
    return parts[0] << 24 | parts[1] << 16 | parts[2] << 8 | parts[3]

def to_text(n):
    return ".".join(str(n >> shift & 255) for shift in (24, 16, 8, 0))

def subnet(text):
    address, length = text.split("/")
    length = int(length)
    mask = (1 << 32) - (1 << 32 - length)
    first = to_number(address) & mask
    last = first | ~mask & 0xFFFFFFFF
    usable = last - first - 1 if length < 31 else last - first + 1
    return to_text(mask), to_text(first), to_text(last), usable

if __name__ == "__main__":
    for text in ("172.20.93.200/20", "192.0.2.77/27", "10.8.0.5/30"):
        print(text, *subnet(text), sep="  ")`),
      code("The output: mask, first, last, usable", `
172.20.93.200/20  255.255.240.0  172.20.80.0  172.20.95.255  4094
192.0.2.77/27  255.255.255.224  192.0.2.64  192.0.2.95  30
10.8.0.5/30  255.255.255.252  10.8.0.4  10.8.0.7  2`),
      text("`address & mask` keeps the network part and sets the rest to zero. The first address names the network, the last is the broadcast address. So two are not for devices. A `/31` is an exception for a line between two routers, where both are used."),
      heading("Do it in your head"),
      text("Take `172.20.93.200/20`. The border lies in the third number, because 20 is between 16 and 24. Four bits of it belong to the network, so blocks there have a size of 2^(24-20) = 16. The largest multiple of 16 that is not above 93 is 80. So the network is `172.20.80.0`, and the next one begins at `172.20.96.0`."),
      text("A block may only begin at a multiple of its own size. `172.20.90.0/20` is not a network, only an address inside one. This mistake is the most common one in firewall rules."),
      heading("A plan with different sizes"),
      text("You get `172.20.8.0/22`, which has 1,024 addresses. You need networks for 290 devices in offices, 120 phones, 28 cameras and a line between two routers. The trick: begin with the largest. Then every block fits its border by itself, and no holes appear."),
      code("plan.py", `
from subnet import to_number, to_text
def plan(block, needs):
    start, length = block.split("/")
    free, end = to_number(start), to_number(start) + 2 ** (32 - int(length))
    for name, hosts in sorted(needs.items(), key=lambda item: -item[1]):
        bits = (hosts + 2 - 1).bit_length()          # two addresses are not for hosts
        if free + 2 ** bits > end:
            raise ValueError("the block is too small")
        yield name, hosts, f"{to_text(free)}/{32 - bits}", 2 ** bits - 2
        free += 2 ** bits
for row in plan("172.20.8.0/22", {"offices": 290, "phones": 120, "cameras": 28, "link": 2}):
    print(*row, sep="  ")`),
      code("The output: name, needed, network, possible", `
offices  290  172.20.8.0/23  510
phones  120  172.20.10.0/25  126
cameras  28  172.20.10.128/27  30
link  2  172.20.10.160/30  2`),
      text("The plan is correct, and yet not good. 28 cameras in a network for 30 leave no room. In practice, double the expected number. In private address space, room costs nothing, and renumbering later costs a weekend."),
      text("Two more rules save trouble. Choose ranges that your partners and your cloud networks do not use, because overlapping networks cannot simply be connected. And do not take the popular `192.168.0.0/24` or `192.168.1.0/24` for a company, because the homes of your colleagues use them, and their VPN then does not know which one is meant."),
      heading("One route for many networks"),
      text("Cutting works backwards as well. The four networks `172.20.8.0/24` to `172.20.11.0/24` together are exactly `172.20.8.0/22`. A router further away needs only this one entry. This is aggregation. Without it, routers in the internet would need far more than the million entries they have today."),
      heading("The longest prefix wins"),
      text("If several entries match, the most exact one counts. How does a router find it? It walks through the bits of the address in a tree and remembers the last entry it passed."),
      code("lookup.py", `
from subnet import to_number
class Table:
    def __init__(self):
        self.root = {}
    def add(self, prefix, port):
        address, length = prefix.split("/")
        node = self.root
        for bit in f"{to_number(address):032b}"[:int(length)]:
            node = node.setdefault(bit, {})
        node["port"] = port
    def find(self, address):
        node, best = self.root, self.root.get("port")
        for bit in f"{to_number(address):032b}":
            node = node.get(bit)
            if node is None:
                break
            best = node.get("port", best)      # a longer match replaces a shorter one
        return best

t = Table()
for prefix, port in (("0.0.0.0/0", "uplink"), ("172.20.0.0/16", "west"),
                     ("172.20.8.0/22", "campus"), ("172.20.10.64/27", "cameras")):
    t.add(prefix, port)
for a in ("172.20.10.70", "172.20.10.7", "172.20.200.1", "8.8.8.8"):
    print(a, "->", t.find(a))`),
      code("The output", `
172.20.10.70 -> cameras
172.20.10.7 -> campus
172.20.200.1 -> west
8.8.8.8 -> uplink`),
      text("At most 32 steps are needed, no matter how many entries there are. Fast routers do it in special memory (TCAM) that compares all entries at the same time. They have to hurry: at 100 Gbit/s, a packet of 64 bytes takes about 5 billionths of a second."),
      text("For daily work, Python's module `ipaddress` does the arithmetic: `ip_network(\"172.20.93.200/20\", strict=False)`. Without `strict=False`, it refuses an address that is not the beginning of a block. That is a good check for your own rules."),
    ],
    check: {
      question: "Which of these is a correct network?",
      options: ["`10.4.6.0/22`", "`10.4.5.0/23`", "`10.4.12.0/22`", "`10.4.10.128/24`"],
      answer: 2,
      why: "A `/22` begins in the third number at a multiple of 4. 12 is one, 6 is not. A `/23` needs an even number there, and a `/24` ends with 0.",
    },
  },
  {
    slug: "shared-addresses-and-ipv6",
    title: "Shared addresses and IPv6",
    summary: "Write a small NAT table, understand how calls get through it, and learn to read and use IPv6 addresses.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("About four thousand million IPv4 addresses are not enough for the world. Two answers exist: share an address, or take longer ones. Today you meet both, often on the same device."),
      heading("How a device gets its address"),
      text("With IPv4, a new device calls \"is there a DHCP server?\" to everybody in the local network. It has no address yet, so it uses `0.0.0.0` as sender and `255.255.255.255` as target. The server offers an address, the device asks for exactly this one, and the server confirms."),
      text("Why two rounds? Several servers may make an offer, and the request tells all of them which offer was taken. The address is only lent. At half of the time, the device asks to extend it."),
      text("If the server sits in another network, a relay in the router passes the messages on. If no server answers, many systems give themselves an address from `169.254.0.0/16`. When you see such an address, DHCP has failed."),
      heading("A NAT table in Python"),
      text("Network address translation, NAT, lets many private devices share one public address. The router changes address and port of each packet that goes out and remembers it."),
      code("nat.py", `
class Nat:
    def __init__(self, public):
        self.public, self.out, self.back, self.next = public, {}, {}, 40000
    def leave(self, inside, target):
        key = inside, target
        if key not in self.out:
            self.out[key] = self.next
            self.back[self.next] = key
            self.next += 1
        return (self.public, self.out[key]), target
    def enter(self, source, port):
        inside, expected = self.back.get(port, (None, None))
        return inside if source == expected else None      # None: throw away
nat = Nat("203.0.113.8")
web = ("198.51.100.20", 443)
print(nat.leave(("192.168.1.11", 51000), web))
print(nat.leave(("192.168.1.12", 51000), web))
print(nat.enter(web, 40001), nat.enter(("198.51.100.99", 443), 40001))`),
      code("The output", `
(('203.0.113.8', 40000), ('198.51.100.20', 443))
(('203.0.113.8', 40001), ('198.51.100.20', 443))
('192.168.1.12', 51000) None`),
      text("Both devices use the same port 51000. The router gives them different ports outside, so the answers can be told apart. A packet from a stranger finds no entry and is thrown away."),
      heading("What follows from the table"),
      list(
        "The table has limited room, and entries expire. A silent UDP conversation is often forgotten after 30 seconds to some minutes. Programs that want to stay reachable send a small packet regularly.",
        "After a restart of the router, the table is empty. Long connections then hang until a timeout.",
        "The server sees one address for a whole house or office. So blocking or counting by address hits many people at once.",
        "Many providers put a second NAT in front of their customers, with addresses from `100.64.0.0/10`. Then a rule for port forwarding in your own router does not help, because the public address is not yours.",
        "NAT is not a firewall. It drops surprise packets by accident, not by a rule.",
      ),
      heading("Calls through two NATs"),
      text("Two people behind NAT want to talk directly. Neither can start, because each router drops unexpected packets. The usual procedure is ICE:"),
      steps(
        "Each side asks a STUN server on the internet: \"from which address and port do you see me?\"",
        "They exchange these addresses over a server that both can already reach.",
        "Both send to each other at the same time. Each outgoing packet creates an entry in the own table, so the packets of the other side are now expected.",
        "If this fails, because a router uses a new port for each target, a TURN server passes everything on. This always works, but costs time and money.",
      ),
      heading("Reading IPv6 addresses"),
      text("An IPv6 address has 128 bits, written as eight groups of four hexadecimal digits. Two rules make it short: leave out zeros at the front of a group, and replace one single run of zero groups by `::`."),
      code("six.py", `
import ipaddress as ip
a = ip.ip_address("2001:0db8:0000:0000:0a00:00ff:fe00:0042")
print(a, a.exploded)
home = ip.ip_network("2001:db8:77:40::/60")
print("networks of size /64 in this /60:", len(list(home.subnets(new_prefix=64))))
print("addresses in one /64:", ip.ip_network("2001:db8:77:40::/64").num_addresses)
print(ip.ip_address("fe80::1").is_link_local, ip.ip_address("fd12::1").is_private)`),
      code("The output", `
2001:db8::a00:ff:fe00:42 2001:0db8:0000:0000:0a00:00ff:fe00:0042
networks of size /64 in this /60: 16
addresses in one /64: 18446744073709551616
True True`),
      list(
        "A normal local network is a `/64`. You no longer calculate how many devices fit. You only count networks. A provider gives a home, for example, a `/56`, which is 256 networks.",
        "`fe80::/10` are addresses for the own cable only. Every card has one, and the default route often points to such an address.",
        "`fc00::/7`, in practice `fd...`, is for private use, like `10.0.0.0/8`.",
        "In a web address, the number stands in brackets, because the colon already separates the port: `http://[2001:db8::7]:8080/`.",
      ),
      text("A device builds its address itself. The router announces the first 64 bits, and the device chooses the rest. This is SLAAC. For privacy, laptops and phones use random numbers there and change them regularly. DHCPv6 exists as well, but not every system uses it for addresses. ARP does not exist in IPv6. ICMPv6 messages called neighbour discovery do its work, one more reason not to block ICMP."),
      heading("The change is well on its way"),
      text("In spring 2026, a large search service measured for the first time that half of its visitors came over IPv6. During the change, there are helpers:"),
      list(
        "Dual stack: a device has both. A program asks DNS for `A` and `AAAA` and tries both with a short delay between them. The faster one wins (\"happy eyeballs\").",
        "Many mobile networks give phones only IPv6. A gateway translates to old servers (NAT64), and DNS invents a matching IPv6 address (DNS64).",
      ),
      note("With IPv6, every device may have a public address, and NAT no longer hides it by accident. The firewall in the router must refuse connections from outside. Write firewall rules for both versions, or one of them stays open."),
    ],
    check: {
      question: "Your home server is not reachable from outside, although you set up port forwarding. The router shows `100.72.3.9` as its address on the outside. Why?",
      options: ["The port is taken", "DNS is too slow", "The server uses UDP", "The provider uses a second NAT, so your router has no public address"],
      answer: 3,
      why: "`100.64.0.0/10` is reserved for this. Ask for a public address, use IPv6, or a tunnel to a machine outside.",
    },
  },
  {
    slug: "routes-from-a-map",
    title: "Routes from a map",
    summary: "Calculate shortest ways with Dijkstra's method, read the resulting table, and see why old maps cause loops.",
    level: "advanced",
    minutes: 11,
    body: [
      text("How does a router know where to send a packet? In one large family of methods, every router first gets the complete map. Then each one calculates alone."),
      heading("How everybody gets the same map"),
      text("Each router says hello to its neighbours every few seconds. It notes which ones answer and what the line to them costs. It writes this into a short message and gives it to all neighbours. They pass it on to theirs, except back to where it came from. This is flooding."),
      text("Flooding on a net with circles would never end. So each message has the name of its author and a number that grows with each new version. A router passes on only what is newer than what it has. After a moment, all have the same collection of messages, and this collection is the map."),
      text("The protocols of this family are OSPF and IS-IS. The method is called link state."),
      heading("Six routers"),
      text("The numbers are the costs of the lines, in both directions. Low is good. An administrator often sets them by the rate of the line."),
      code("The map", `
A-B 4    A-C 1    B-C 2    B-D 5    C-D 8
C-E 10   D-E 2    D-F 6    E-F 3`),
      heading("The idea of the calculation"),
      text("You stand at A. The cheapest neighbour is C with cost 1. Can there be a cheaper way to C over another router? No, because every other way begins with a line that costs more already. So C is fixed. From C you now see new ways. Again, the cheapest open one is fixed. Repeat until all are fixed. This only works because no line has a negative cost."),
      code("dijkstra.py", `
import heapq
ROADS = {("A", "B"): 4, ("A", "C"): 1, ("B", "C"): 2, ("B", "D"): 5, ("C", "D"): 8,
         ("C", "E"): 10, ("D", "E"): 2, ("D", "F"): 6, ("E", "F"): 3}

def neighbours(links):
    near = {}
    for (a, b), cost in links.items():
        near.setdefault(a, {})[b] = cost
        near.setdefault(b, {})[a] = cost
    return near

def shortest(links, start, show=False):
    near, best, first, done = neighbours(links), {start: 0}, {}, set()
    heap = [(0, start)]
    while heap:
        cost, node = heapq.heappop(heap)
        if node in done:
            continue                               # an old, worse entry
        done.add(node)
        if show:
            print("fixed", node, "cost", cost, "over", first.get(node, "-"))
        for other, step in near[node].items():
            if cost + step < best.get(other, float("inf")):
                best[other] = cost + step
                first[other] = other if node == start else first[node]
                heapq.heappush(heap, (cost + step, other))
    return best, first

if __name__ == "__main__":
    shortest(ROADS, "A", show=True)`),
      code("The output", `
fixed A cost 0 over -
fixed C cost 1 over C
fixed B cost 3 over C
fixed D cost 8 over C
fixed E cost 10 over C
fixed F cost 13 over C`),
      text("The direct line A to B costs 4, but the detour over C costs only 3. In this example, all ways of A begin with C."),
      heading("The table contains only the first step"),
      text("`first` is what the router really needs. It does not write the whole way into the packet. It sends the packet to the next router and trusts that this one continues sensibly. The whole way is the result of many independent decisions:"),
      code("spf.py, first part", `
from dijkstra import ROADS, neighbours, shortest
def walk(links, start, goal):
    path = [start]
    while path[-1] != goal and len(path) < 10:
        path.append(shortest(links, path[-1])[1][goal])
    return path
print(walk(ROADS, "A", "F"))
# ['A', 'C', 'B', 'D', 'E', 'F']`),
      text("Each router calculated alone, and yet the packet took the best way, because all used the same map."),
      heading("When maps differ"),
      text("The line B-D breaks. All routers know it, only C has not heard yet."),
      code("spf.py, second part", `
new = {k: v for k, v in ROADS.items() if k != ("B", "D")}
def next_hop(node, goal):
    return shortest(ROADS if node == "C" else new, node)[1][goal]
path = ["A"]
while path[-1] != "F" and len(path) < 7:
    path.append(next_hop(path[-1], "F"))
print(path)
# ['A', 'C', 'B', 'C', 'B', 'C', 'B']`),
      text("C still sends to B, as its old map says. B knows better and sends back to C. The packet goes to and fro until its TTL is used up. Such a loop lasts from some milliseconds to a few seconds, until the news has reached C. During this time, packets for this target are lost, and the line B-C is overloaded."),
      text("So networks try to be quick. They notice a broken line in milliseconds with a small protocol for this purpose (BFD), and they calculate a spare way in advance."),
      heading("Costs that follow the traffic"),
      text("It sounds clever to make a line expensive while it is busy. But then all routers move to another line at the same time. That one becomes busy, and all move back. The network swings and never rests. This is why costs are normally fixed, and load is spread in other ways, as a later lesson shows."),
      heading("Large networks"),
      list(
        "The map of thousands of routers is large, and every broken line lets all of them calculate again. So OSPF divides a network into areas. A router knows the map of its own area, and only distances into the others. All areas are joined to a central one, area 0.",
        "If two ways cost exactly the same, both are used. This is equal-cost multipath.",
        "The messages can be protected with a shared key, and you should turn this on. Otherwise anyone with a cable in the office could announce \"the best way to the bank leads through me\".",
      ),
      note("A sudden loop in a network often lasts only a second. If `traceroute` shows the same two routers in turn for a long time, the usual reason is a wrong entry that somebody wrote by hand."),
    ],
    check: {
      question: "Why does each message in flooding carry a growing number?",
      options: ["To encrypt it", "To measure the delay", "To count the routers", "So that a router passes on only news and the flood comes to an end"],
      answer: 3,
      why: "A router that already has this version, or a newer one, stays silent.",
    },
  },
  {
    slug: "routes-from-rumours",
    title: "Routes from rumours",
    summary: "Let routers learn ways only from their neighbours, watch bad news count slowly upwards, and stop it with a small lie.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Can routers find the best ways without a map? Yes. Each one only needs to hear from its neighbours how far they are from every target. The method is called distance vector."),
      heading("The rule"),
      text("Suppose you stand at a crossing and ask three neighbours: \"How far is it from you to the lake?\" You add the way to each neighbour and choose the smallest sum. That is all:"),
      code("The rule of every router", `
my cost to X = smallest value of (cost to neighbour + neighbour's cost to X)`),
      text("Whenever its own table changes, a router tells its neighbours. After some rounds, nothing changes any more. Nobody has seen the map, and yet all tables are right."),
      heading("The program"),
      code("dv.py", `
INF = 16                                      # "cannot be reached"

class Router:
    def __init__(self, name, links):
        self.name, self.links = name, dict(links)
        self.heard = {}                       # neighbour -> its last table
        self.table = {name: (0, name)}
    def recompute(self):
        targets = {self.name} | set(self.links)
        for table in self.heard.values():
            targets |= set(table)
        new = {self.name: (0, self.name)}
        for t in targets - {self.name}:
            ways = [(min(INF, cost + (0 if t == n else self.heard.get(n, {}).get(t, INF))), n)
                    for n, cost in self.links.items()]
            new[t] = min(ways, default=(INF, "-"))
        changed, self.table = new != self.table, new
        return changed
    def message(self, to, poison):
        return {t: INF if poison and via == to and t != to else cost
                for t, (cost, via) in self.table.items()}

def rounds(routers, poison=False, watch=None):
    count, changed = 0, True
    while changed:
        if watch:
            print(count, {r.name: r.table.get(watch) for r in routers.values()})
        for r in routers.values():
            for n in r.links:
                routers[n].heard[r.name] = r.message(n, poison)
        changed = any([r.recompute() for r in routers.values()])
        count += 1
    return count

def network(links):
    near = {}
    for (a, b), cost in links.items():
        near.setdefault(a, {})[b] = cost
        near.setdefault(b, {})[a] = cost
    routers = {n: Router(n, l) for n, l in near.items()}
    for r in routers.values():
        r.recompute()
    return routers`),
      text("`table` holds for each target the cost and the neighbour to use. Ignore the word `poison` for a moment. `INF` is 16, because the old protocol RIP uses this number for \"not reachable\"."),
      heading("Is it right?"),
      text("We take the six routers of the last lesson and compare with Dijkstra's method."),
      code("dvsame.py", `
from dijkstra import ROADS, shortest
from dv import network, rounds
net = network(ROADS)
print("rounds:", rounds(net))
for name, router in net.items():
    costs = {t: c for t, (c, _) in router.table.items()}
    assert costs == shortest(ROADS, name)[0]
print("both methods agree for all", len(net), "routers")
# rounds: 5
# both methods agree for all 6 routers`),
      text("Two quite different programs give the same numbers. Such a comparison is a very good test, also in your own work."),
      heading("Bad news travels slowly"),
      text("Now a line of three routers, P - Q - R, each step with cost 1. P reaches R over Q with cost 2. Then the cable between Q and R breaks."),
      code("Break a line and watch the way to R", `
from dv import network, rounds
net = network({("P", "Q"): 1, ("Q", "R"): 1})
rounds(net)
del net["Q"].links["R"], net["R"].links["Q"], net["Q"].heard["R"]
net["Q"].recompute()
rounds(net, watch="R")`),
      code("The output, some lines left out", `
0 {'P': (2, 'Q'), 'Q': (3, 'P'), 'R': (0, 'R')}
1 {'P': (4, 'Q'), 'Q': (3, 'P'), 'R': (0, 'R')}
2 {'P': (4, 'Q'), 'Q': (5, 'P'), 'R': (0, 'R')}
3 {'P': (6, 'Q'), 'Q': (5, 'P'), 'R': (0, 'R')}
   ...
13 {'P': (16, 'Q'), 'Q': (15, 'P'), 'R': (0, 'R')}
14 {'P': (16, 'Q'), 'Q': (16, 'P'), 'R': (0, 'R')}`),
      text("In row 0, Q has lost its line. But it remembers that P reaches R with cost 2. So Q thinks: \"then I go over P, that is 3\". It does not know that P's way leads through Q itself. P hears 3 and raises its own value to 4. Q hears 4 and says 5. They count up, step by step, until 16 is reached. Meanwhile, each packet for R jumps between P and Q."),
      text("This is called count to infinity. A small \"infinity\" ends it sooner, but then the network may not be larger than 15 steps."),
      heading("A small lie helps"),
      text("P could tell Q: \"I cannot reach R\", as long as P's way leads through Q. This is not true, but helpful, because Q can never use this way. It is called poisoned reverse. In the program, `poison=True` does it, both before and after the break:"),
      code("The output with poison=True", `
0 {'P': (2, 'Q'), 'Q': (16, 'P'), 'R': (0, 'R')}
1 {'P': (16, 'Q'), 'Q': (16, 'P'), 'R': (0, 'R')}`),
      text("One round instead of fourteen. A milder form is split horizon: P says nothing at all about R to Q."),
      text("The lie helps only between two neighbours. If the wrong idea goes round over three or more routers, no single one sees that its own way comes back. Such circles still count up."),
      heading("Where the idea lives on"),
      list(
        "RIP sends its whole table to the neighbours every 30 seconds, and declares a neighbour dead after 180 seconds of silence. You find it only in small or very old networks.",
        "EIGRP, also of this family, uses a different rule: change to a new neighbour only if its distance is smaller than your own best one has been. Then a circle cannot arise.",
        "BGP, the protocol between companies, repairs the problem in another way. A message contains not only the distance, but the whole list of networks on the way. Whoever sees its own number in the list refuses the message. This is called path vector and is the topic of the next lesson.",
      ),
      heading("Map or rumour?"),
      list(
        "News: with a map, one message about one line goes to all. With rumours, a change travels from neighbour to neighbour, and each step calculates anew.",
        "Memory: a map needs room for all lines. A table needs only one row for each target and neighbour.",
        "A faulty router: with a map, it can lie only about its own lines. With rumours, it can claim \"I reach everything with cost 0\" and draw all traffic to itself.",
      ),
      note("The same trap waits in software. If two services ask each other \"is it still there?\" and each answers from its memory, an old fact lives on. Say from whom you know something."),
    ],
    check: {
      question: "P's way to R leads through Q. Why does P tell Q that R cannot be reached?",
      options: ["To save a message", "Because P is broken", "So that Q never chooses a way that would come back to itself", "To make the way cheaper"],
      answer: 2,
      why: "Q can lose its own line at any time. Then it must not fall for P's old knowledge.",
    },
  },
  {
    slug: "routes-between-companies",
    title: "Routes between companies",
    summary: "Model how BGP chooses ways by contracts, why some ways are never offered, and how signed statements stop false claims.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The internet has about 78,000 networks that are run independently. Each is called an autonomous system, AS, and has a number. Nobody commands them all. BGP is the protocol in which they tell each other what can be reached."),
      heading("What a message says"),
      text("\"You reach `203.0.112.0/22` through me. The way is 64510, 64502, 64500.\" The list is the AS path. The last number is the owner of the addresses. If a network sees its own number in the list, it ignores the message, so circles cannot arise."),
      text("At the start of 2026, a complete table had about 1,050,000 entries for IPv4 and 242,000 for IPv6. Neighbours talk over a TCP connection on port 179. First they exchange everything, then only changes."),
      heading("Money decides"),
      text("Three kinds of relations explain most of the behaviour:"),
      list(
        "Customer and provider: the customer pays, and the provider delivers traffic to and from the whole internet.",
        "Peers: two networks of similar size exchange the traffic of their own customers, usually without payment. They often meet at an exchange point.",
      ),
      text("From this follow two rules of common sense:"),
      steps(
        "Which way do I choose? Best over a customer, because that brings money. Then over a peer, because it is free. Last over a provider, because it costs. Only among equals does the shorter path count.",
        "Whom do I tell? My customers hear everything. Peers and providers hear only about me and my customers. Otherwise I would carry traffic between two others, and nobody would pay me.",
      ),
      heading("A model of six networks"),
      text("Shop has two providers, Nord and Sued. School is a customer of Sued. Nord belongs under Big1, Sued under Big2. Big1 and Big2 are peers."),
      code("bgp.py", `
# customer -> its providers; the second list holds pairs of peers
PROVIDERS = {"Shop": ["Nord", "Sued"], "School": ["Sued"], "Nord": ["Big1"], "Sued": ["Big2"]}
PEERS = [("Big1", "Big2")]
RANK = {"own": 3, "customer": 2, "peer": 1, "provider": 0}

near = {}
for customer, providers in PROVIDERS.items():
    for p in providers:
        near.setdefault(p, {})[customer] = "customer"
        near.setdefault(customer, {})[p] = "provider"
for a, b in PEERS:
    near[a][b] = near[b][a] = "peer"

def spread(origin):
    best = {origin: ("own", (origin,))}
    changed = True
    while changed:
        changed = False
        for me in sorted(near):
            if me == origin:
                continue
            offers = []
            for other, kind in near[me].items():
                if other not in best:
                    continue
                learned, path = best[other]
                # The neighbour tells customers all, and others only what customers told it.
                told = learned in ("own", "customer") or near[other][me] == "customer"
                if told and me not in path:                   # my own name: a circle
                    offers.append((kind, (me,) + path))
            if offers:
                choice = max(offers, key=lambda o: (RANK[o[0]], -len(o[1]), o[1]))
                if best.get(me) != choice:
                    best[me], changed = choice, True
    return best

for origin in ("School", "Nord"):
    print("routes to", origin)
    for name, (kind, path) in spread(origin).items():
        print(f"  {name:7s} from {kind:9s}", " ".join(path))`),
      code("The output", `
routes to School
  School  from own       School
  Sued    from customer  Sued School
  Big2    from customer  Big2 Sued School
  Shop    from provider  Shop Sued School
  Big1    from peer      Big1 Big2 Sued School
  Nord    from provider  Nord Big1 Big2 Sued School
routes to Nord
  Nord    from own       Nord
  Big1    from customer  Big1 Nord
  Big2    from peer      Big2 Big1 Nord
  Shop    from provider  Shop Nord
  Sued    from provider  Sued Big2 Big1 Nord
  School  from provider  School Sued Big2 Big1 Nord`),
      text("Look at the way from Nord to School: Nord, Big1, Big2, Sued, School. There is a shorter one over Shop: Nord, Shop, Sued, School. It does not appear, because Shop does not offer it. Shop is a customer of both and will not carry other people's traffic through its two lines."),
      text("So the shortest way on the map is often not the real way. Every way in this model goes up over providers, at most once across between peers, and then down over customers."),
      heading("How a real router decides"),
      text("It goes through a list and stops at the first difference:"),
      steps(
        "The highest local preference. This is a number that the network sets by its own rules. Here sits the money.",
        "The shortest AS path.",
        "Some finer comparisons, for example a wish of the neighbour if there are two lines to it.",
        "The exit that is nearest inside the own network. This is called hot potato: get rid of the packet quickly.",
      ),
      text("Because of the last rule, the way there and the way back are often different."),
      text("A customer with two lines can influence the way in only a little. It may put its own number into the path several times, so that this way looks longer. Whoever has set a preference does not care."),
      text("Within a large network, the border routers also tell each other their outside routes with BGP. This is iBGP. OSPF or IS-IS then finds the way to the right border."),
      heading("When somebody claims too much"),
      text("BGP was built on trust. Two faults happen again and again, mostly by mistake:"),
      list(
        "A network announces addresses that are not its own. If it announces a more exact prefix, the longest match draws the traffic to it from everywhere.",
        "A route leak: a customer passes on routes from one provider to the other. Suddenly a small line must carry the traffic of half a continent.",
      ),
      text("The first remedy is a signed statement, a ROA: \"`203.0.112.0/22` belongs to AS 64500, and prefixes up to /23 are allowed\". Networks check each route against these statements."),
      code("roa.py", `
from ipaddress import ip_network as net
ROAS = [(net("203.0.112.0/22"), 23, 64500)]     # block, longest allowed prefix, owner's AS

def check(prefix, origin):
    route, covered = net(prefix), False
    for block, longest, asn in ROAS:
        if route.subnet_of(block):
            covered = True
            if route.prefixlen <= longest and origin == asn:
                return "valid"
    return "invalid" if covered else "not found"

print(check("203.0.112.0/22", 64500))
print(check("203.0.112.0/22", 64999), "- wrong origin")
print(check("203.0.113.0/24", 64500), "- more exact than allowed")
print(check("198.51.100.0/24", 64500), "- nobody has signed anything")`),
      code("The output", `
valid
invalid - wrong origin
invalid - more exact than allowed
not found - nobody has signed anything`),
      text("By the end of 2026, about seven of ten IPv4 routes had such a statement. Many large networks throw invalid routes away."),
      text("A ROA checks only the last number of the path. Somebody could put the right owner at the end and still lie about the rest. A newer kind of statement, ASPA, lists the providers of a network, so that impossible paths are noticed. In early 2026, only about 0.5 percent of the networks had published one."),
      note("If you have own addresses: sign ROAs, allow no longer prefix than you really announce, and watch from outside who announces your blocks. If you have two providers, filter what you pass on."),
    ],
    check: {
      question: "Shop has two providers. Why does it not tell Nord that it can reach School over Sued?",
      options: ["BGP forbids it", "The way would contain a circle", "It would then carry traffic between its providers and pay for it", "Nord knows it already"],
      answer: 2,
      why: "A network tells providers only about itself and its own customers.",
    },
  },
  {
    slug: "programmable-switches-and-equal-paths",
    title: "Programmable switches and equal paths",
    summary: "Look inside a router, steer packets with rules of any field, and spread traffic over many equal lines in a data centre.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Routers were once closed boxes: the maker decided what they could do. In data centres and clouds, programs decide today. This lesson shows the parts."),
      heading("Two jobs in one box"),
      list(
        "The data plane moves packets. For each one, it looks into a table and sends it to an exit. This happens in hardware, in billionths of a second.",
        "The control plane fills the table. It talks to other routers and calculates. This is software and takes milliseconds or seconds.",
      ),
      text("A packet comes in, is looked up, crosses the inside of the box to an exit and waits there in a queue. Two effects are worth knowing:"),
      list(
        "If three entrances send to one exit at the same time, the queue grows there. No inside, however fast, can prevent that.",
        "If packets wait at the entrance in one single line, a packet at the front whose exit is busy stops all behind it, although their exits are free. This is head-of-line blocking again. The cure is a separate queue for each exit at every entrance.",
      ),
      heading("How much buffer?"),
      text("An old rule says: rate times round trip. For 100 Gbit/s and 40 ms, that is 500 megabytes, which is expensive in such fast memory. If many flows share the line, they do not slow down at the same moment, and much less is enough: the same value divided by the square root of the number of flows. With 10,000 flows, 5 megabytes do."),
      heading("One controller, many simple switches"),
      text("In software-defined networking, SDN, the control plane leaves the box. A program, the controller, knows the whole network, calculates, and writes rules into the switches. In practice, it runs on several machines, because it must not fail."),
      text("A rule has a priority, a pattern and an action. The pattern may use fields of several layers together: entrance, MAC address, IP address, port. So the same box can be a router, a firewall or a load balancer."),
      code("flow.py", `
from ipaddress import ip_address, ip_network
class Switch:
    def __init__(self):
        self.rules = []
    def rule(self, priority, match, action):
        self.rules.append([priority, match, action, 0])
        self.rules.sort(key=lambda r: -r[0])
    def handle(self, packet):
        for r in self.rules:
            if all(self.fits(packet.get(k), v) for k, v in r[1].items()):
                r[3] += 1                                  # each rule counts its packets
                return r[2]
        return "ask the controller"
    @staticmethod
    def fits(value, wanted):
        if isinstance(wanted, str) and "/" in wanted:
            return ip_address(value) in ip_network(wanted)
        return value == wanted

s = Switch()
s.rule(10, {"dst": "10.1.0.0/16"}, "port 1")
s.rule(20, {"dst": "10.1.0.0/16", "dport": 443}, "port 2")
s.rule(30, {"src": "10.9.9.9"}, "drop")
print(s.handle({"src": "10.2.0.4", "dst": "10.1.3.3", "dport": 443}))
print(s.handle({"src": "10.2.0.4", "dst": "10.1.3.3", "dport": 22}))
print(s.handle({"src": "10.9.9.9", "dst": "10.1.3.3", "dport": 443}))
print(s.handle({"src": "10.2.0.4", "dst": "10.7.0.1", "dport": 443}))`),
      code("The output", `
port 2
port 1
drop
ask the controller`),
      text("The second packet goes to the same address as the first and yet takes another line, because its port is different. Ordinary routing by destination cannot do that."),
      text("The last case is dangerous. If every unknown packet goes to the controller, anyone can overload it with random addresses. So controllers write the rules in advance, and the last rule is usually \"drop\"."),
      text("OpenFlow made this idea known. Today you meet it in other clothes: in the virtual networks of the clouds, in Open vSwitch, in Kubernetes networks with eBPF, and in switches whose packet handling is itself written in a language such as P4."),
      heading("A network on top of another"),
      text("Two virtual machines of one customer believe that they are in the same local network. In reality, they run in different racks. The host packs the whole Ethernet frame into a UDP packet, sends it to the other host, and that one unpacks it. A common form is VXLAN. It has 24 bits for the number of the virtual network, so 16 million customers fit, while a VLAN tag has room for about 4,000."),
      text("The packing costs 50 bytes per packet with IPv4. If you forget it, you get the size problems from the lesson about IP packets."),
      heading("Leaf and spine"),
      text("In a rack stand, for example, 40 servers with 25 Gbit/s each. The switch at the top is called a leaf. Each leaf has a line to every spine switch. So between any two racks there are as many equal ways as there are spines, and each is two steps long."),
      text("With 4 spines and lines of 100 Gbit/s, a leaf can send 400 Gbit/s upwards, while its servers could send 1,000. This ratio of 2.5 to 1 is called oversubscription. It is fine as long as not all send at once. More capacity is easy to add: buy more spines."),
      heading("Choose a line with a hash"),
      text("Which of the four ways does a packet take? Not in turn, because packets of one flow could overtake each other, and TCP would take this for loss. The switch calculates a hash of addresses, protocol and ports. All packets of one flow give the same number and take the same way. This is ECMP, equal-cost multipath."),
      code("ecmp.py", `
import hashlib, random
def way(flow, ways):
    return int.from_bytes(hashlib.sha256(repr(flow).encode()).digest()[:4]) % ways
rng = random.Random(4)
def spread(flows, ways=4):
    load = [0] * ways
    for size in flows:
        flow = ("10.0.1.5", "10.0.9.7", 6, rng.randrange(32768, 61000), 443)
        load[way(flow, ways)] += size
    return load
print("4000 small flows of 1:", spread([1] * 4000))
print("8 large flows of 500: ", spread([500] * 8))`),
      code("The output", `
4000 small flows of 1: [979, 1001, 949, 1071]
8 large flows of 500:  [1000, 1500, 500, 1000]`),
      text("The total is the same. Many small flows spread well. Few large ones do not: one line carries three times as much as another. This happens with backups and with the training of large models. Then one uses several connections for each copy, or switches that react to the load and not only to the hash."),
      note("Look at the fullest line, not at the average. Four lines with an average of 50 percent may contain one with 100 percent."),
    ],
    check: {
      question: "A copy between two servers over one TCP connection reaches at most 100 Gbit/s, although four such lines lead there. Why?",
      options: ["One flow has one hash and takes only one line", "TCP cannot be faster than 100 Gbit/s", "Three lines are reserved for faults", "The spine switches take turns"],
      answer: 0,
      why: "Equal paths help many flows. A single one stays on its line, so that its packets keep their order.",
    },
  },
  {
    slug: "frames-and-check-bits",
    title: "Frames and check bits",
    summary: "Build an Ethernet frame, calculate a CRC by hand and by program, and find out why 1 Gbit/s never gives you 1 Gbit/s.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Below IP, bits must cross one single cable. The unit there is called a frame. We build one, and then look at how damage is noticed."),
      heading("An Ethernet frame"),
      list(
        "Target MAC address, 6 bytes. `ff:ff:ff:ff:ff:ff` means everybody in the local network.",
        "Sender MAC address, 6 bytes.",
        "Type, 2 bytes: `0800` for IPv4, `86dd` for IPv6, `0806` for ARP.",
        "Content, 46 to 1,500 bytes. Shorter content is filled with zeros.",
        "Check number, 4 bytes, a CRC-32.",
      ),
      text("The first three bytes of a MAC address belong to the maker of the card. If the second digit is 2, 6, a or e, the address was not given by a maker but chosen locally. Phones do this for each Wi-Fi network, so that shops cannot recognise them."),
      code("frame.py: an ARP question, packed", `
import struct, zlib
mac = lambda text: bytes.fromhex(text.replace(":", ""))
ip = lambda text: bytes(int(p) for p in text.split("."))

def ethernet(target, source, kind, content, vlan=None):
    tag = struct.pack("!HH", 0x8100, vlan) if vlan is not None else b""
    body = mac(target) + mac(source) + tag + struct.pack("!H", kind) + content.ljust(46, b"\\0")
    return body + zlib.crc32(body).to_bytes(4, "little")

def who_has(my_mac, my_ip, wanted_ip):
    arp = struct.pack("!HHBBH", 1, 0x0800, 6, 4, 1)         # Ethernet, IPv4, question
    return arp + mac(my_mac) + ip(my_ip) + bytes(6) + ip(wanted_ip)

me = "02:00:00:aa:00:01"
question = who_has(me, "192.0.2.10", "192.0.2.1")
plain = ethernet("ff:ff:ff:ff:ff:ff", me, 0x0806, question)
tagged = ethernet("ff:ff:ff:ff:ff:ff", me, 0x0806, question, vlan=30)
print(len(question), len(plain), len(tagged))
print(plain[:14].hex(" "))
print(tagged[:18].hex(" "))`),
      code("The output", `
28 64 68
ff ff ff ff ff ff 02 00 00 aa 00 01 08 06
ff ff ff ff ff ff 02 00 00 aa 00 01 81 00 00 1e 08 06`),
      text("ARP asks \"who has 192.0.2.1? Tell 192.0.2.10\". The question has only 28 bytes and is filled up to 46, so the frame has the smallest size of 64. The second frame carries the tag of VLAN 30. `81 00` announces the tag, and `1e` is 30. The next lesson uses it."),
      text("In a recording made with Wireshark, the check number is usually missing, because the card removes it before the program sees the frame."),
      heading("Why a rest is a good check"),
      text("Imagine you send the number 1,000 and agree on the divisor 7. The rest of 1000 / 7 is 6. You send 1000 and 6. If the other side calculates another rest, something was damaged."),
      text("A CRC does the same with bits, with a simpler kind of calculation: there is no carry, and minus is XOR. XOR gives 1 if two bits are different, and 0 if they are equal. The divisor is called the generator."),
      code("crc.py, first part", `
def divide(bits, generator):
    work = list(bits)
    for i in range(len(bits) - len(generator) + 1):
        if work[i]:
            for j, g in enumerate(generator):
                work[i + j] ^= g
    return work[-(len(generator) - 1):]

G = [1, 0, 0, 1, 1]
data = [1, 1, 0, 1, 0, 1, 1]
rest = divide(data + [0] * 4, G)
print("check bits", rest)
frame = data + rest
print("arrives whole", divide(frame, G))
frame[2] ^= 1
print("one bit wrong", divide(frame, G))
# check bits [0, 0, 1, 1]
# arrives whole [0, 0, 0, 0]
# one bit wrong [0, 1, 0, 1]`),
      text("The generator has 5 bits, so the rest has 4. The sender adds four zeros, divides, and puts the rest in their place. The receiver divides everything. A rest of zero means \"whole\"."),
      heading("The same by hand"),
      code("Write the generator under the first 1, XOR, repeat", `
11010110000      data with four zeros
10011
01001110000      first result
 10011
00000010000      second result
      10011
00000000011      the last four bits are the rest: 0011`),
      text("Do it once on paper with the program next to you. After that, the word CRC is no longer a secret."),
      heading("How good is it?"),
      text("CRC-32 finds every single wrong bit, and every damaged stretch of up to 32 bits. Of all other damage, about one case in four thousand million slips through. The simple sum of TCP is far weaker:"),
      code("crc.py, second part: two 16-bit words change places", `
import random, zlib
from checksum import checksum
rng, missed_crc, missed_sum = random.Random(5), 0, 0
for _ in range(100_000):
    block = rng.randbytes(64)
    bad = bytearray(block)
    a, b = rng.sample(range(0, 64, 2), 2)              # two 16-bit words change places
    bad[a:a+2], bad[b:b+2] = bad[b:b+2], bad[a:a+2]
    if bytes(bad) != block:
        missed_crc += zlib.crc32(bad) == zlib.crc32(block)
        missed_sum += checksum(bytes(bad)) == checksum(block)
print("swapped words missed by CRC-32:", missed_crc, " by the checksum:", missed_sum)
# swapped words missed by CRC-32: 0  by the checksum: 100000`),
      text("But a CRC protects only against accidents. Whoever changes the data on purpose can calculate a new CRC. Against people, you need a key, as in the lesson about records."),
      heading("Find or repair?"),
      text("Ethernet throws a damaged frame away and says nothing. TCP repeats it later. That is good if errors are rare. Where they are frequent, or where a repeat takes too long, one sends so many extra bits that the receiver can repair the damage itself. This is forward error correction. Radio uses it, and so do fast Ethernet lines from about 25 Gbit/s on, disks and QR codes."),
      heading("Where the rest of the gigabit goes"),
      text("Between two frames, the line needs a mark for the beginning (8 bytes) and a pause (12 bytes). For full packets:"),
      code("What remains for your file", `
on the wire: 8 + 14 + 1500 + 4 + 12 = 1538 bytes
your data:   1500 - 20 (IP) - 20 (TCP) = 1460 bytes, often 1448 with a time stamp
1448 / 1538 = 94.1 percent    ->  about 941 Mbit/s on a line of 1 Gbit/s`),
      text("So 940 in a speed test is a perfect result. With tiny packets, the loss is much higher. Some data centres allow frames of 9,000 bytes (jumbo frames). Then every device in this local network must agree, or large frames disappear."),
    ],
    check: {
      question: "A program compares only the CRC-32 of a downloaded file. Which danger remains?",
      options: ["A single wrong bit", "A lost end of the file", "Ten wrong bits next to each other", "Somebody changed the file on purpose and made the CRC fit"],
      answer: 3,
      why: "A CRC has no secret. Use a signature, or a SHA-256 value from a trusted place.",
    },
  },
  {
    slug: "switches-that-learn",
    title: "Switches that learn",
    summary: "Follow a frame through a learning switch, see why circles are dangerous, and divide one switch into separate networks.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A switch connects the devices of a local network. You plug it in and it works. This lesson shows how it can know where everybody is."),
      heading("Learn from the sender"),
      text("A switch has a table: MAC address, port, time. It fills the table by reading the sender of each frame. It uses the table by reading the target."),
      code("switch.py", `
class Switch:
    def __init__(self, ports, keep=300):
        self.ports, self.keep, self.table = ports, keep, {}
    def frame(self, now, port, source, target):
        self.table[source] = (port, now)                    # learn who is behind this port
        known = self.table.get(target)
        if known is None or now - known[1] > self.keep:
            return [p for p in self.ports if p != port]     # not known: to all others
        return [] if known[0] == port else [known[0]]

s = Switch([1, 2, 3, 4])
ALL = "ff:ff:ff:ff:ff:ff"
print("Ada asks all      ", s.frame(0, 1, "ada", ALL))
print("Ben answers Ada   ", s.frame(1, 3, "ben", "ada"))
print("Ada to Ben        ", s.frame(2, 1, "ada", "ben"))
print("Ada to Ben, later ", s.frame(900, 1, "ada", "ben"))`),
      code("The output: the ports on which the frame leaves", `
Ada asks all       [2, 3, 4]
Ben answers Ada    [1]
Ada to Ben         [3]
Ada to Ben, later  [2, 3, 4]`),
      text("The names stand for MAC addresses. After 300 seconds without a sign of life, an entry is old, and the switch sends to all ports again. This is called flooding. It is not a fault: the target is reached in any case, and its answer fills the table again."),
      heading("Two tables that work together"),
      text("Your computer knows the IP address of the next device, but the frame needs a MAC address. So it asks everybody with ARP and keeps the answer for some minutes. Follow one packet from `192.0.2.10` to `198.51.100.7`:"),
      steps(
        "The target is not in the own network `192.0.2.0/24`. So the packet must go to the router, `192.0.2.1`.",
        "The computer asks by ARP for the MAC address of the router. It does not ask for the final target.",
        "The frame leaves with the MAC address of the router and the IP address of the final target.",
        "The router removes the frame, lowers the TTL and builds a new frame for the next line, with other MAC addresses.",
      ),
      text("So the MAC addresses change on every line, and the IP addresses stay (if there is no NAT). When you look at a recording, this tells you on which line it was made."),
      heading("The danger of circles"),
      text("Two switches with two cables between them seem safer than with one. But a frame to everybody would go over the first cable and come back over the second, again and again. Frames have no TTL. In a few seconds, copies fill all lines, and every computer is busy with reading them. This is a broadcast storm. Often a single cable with both ends in the same office network is enough."),
      text("The spanning tree protocol prevents it. The switches agree on one of them as the root. Each keeps only its best way to the root. The other lines wait in reserve."),
      code("tree.py", `
from collections import deque
CABLES = [(1, 2), (2, 3), (3, 1), (3, 4), (2, 4)]       # switches by number
def tree(cables):
    root = min(min(c) for c in cables)                  # the smallest number is the root
    used, seen, queue = [], {root}, deque([root])
    while queue:
        here = queue.popleft()
        for other in sorted({a if b == here else b for a, b in cables if here in (a, b)}):
            if other not in seen:
                seen.add(other); queue.append(other); used.append((here, other))
    return used
used = tree(CABLES)
print("in use:", used)
print("waiting:", [c for c in CABLES if c not in used and c[::-1] not in used])
left = [c for c in CABLES if c != (1, 3) and c != (3, 1)]
print("after 1-3 breaks:", tree(left))`),
      code("The output", `
in use: [(1, 2), (1, 3), (2, 4)]
waiting: [(2, 3), (3, 4)]
after 1-3 breaks: [(1, 2), (2, 3), (2, 4)]`),
      text("When a cable breaks, a waiting one takes over. The present form, RSTP, needs about a second or less for this. The first form needed up to 50 seconds."),
      text("Three practical points:"),
      list(
        "Set the root yourself, with a priority. Otherwise an old switch in a corner may become the centre of your network.",
        "Two cables between the same switches can also be bundled into one logical line (LACP). Then both carry traffic.",
        "If the learning table shows one address jumping between two ports many times per second, look for a circle.",
      ),
      heading("One switch, several networks"),
      text("A VLAN is a separate local network inside the same switches. The administrator gives each port a number, for example 10 for offices, 20 for guests, 30 for cameras. A frame from port 20 never leaves on a port of VLAN 10, not even when it is flooded."),
      text("On a cable between two switches, all VLANs travel together. There, each frame gets a tag with its number. Such a port is called a trunk. The computers know nothing of it, because the switch removes the tag before it hands over the frame."),
      text("Between VLANs, a router or a switch with router functions is needed. That is the purpose: there you can write rules, such as \"cameras may reach only the recorder\"."),
      text("Twelve bits hold the number, so values from 1 to 4,094 can be used. Clouds need more. They use VXLAN, from the lesson on programmable switches."),
      heading("Trust inside the local network"),
      text("ARP and DHCP believe every answer. A device in the same network could claim to be the router or hand out wrong settings. Managed switches can prevent it:"),
      list(
        "DHCP snooping: only the port of the real server may send DHCP answers.",
        "ARP inspection: answers must fit the addresses that DHCP has given out.",
        "Port security: a limited number of MAC addresses per port. This also protects the learning table, which would otherwise overflow and turn the switch into one that floods everything.",
        "802.1X: a device must sign in before the port works at all.",
      ),
      text("You recognise such trouble by one IP address that suddenly has another MAC address, or by two DHCP servers that answer."),
      note("Encrypted protocols remain the real protection. Then a false neighbour can disturb you, but not read along."),
    ],
    check: {
      question: "Ada sends to a server on another continent. Which MAC address does her frame carry as its target?",
      options: ["That of the server", "`ff:ff:ff:ff:ff:ff`", "That of the router in her network", "That of the switch"],
      answer: 2,
      why: "The frame ends at the next IP device. The switch only passes it on and does not appear in it.",
    },
  },
  {
    slug: "many-speakers-one-channel",
    title: "Many speakers, one channel",
    summary: "Simulate stations that share one channel, see what listening brings, and learn why Wi-Fi sends many frames at once.",
    level: "advanced",
    minutes: 11,
    body: [
      text("On a cable to a switch, both directions are free at any time. In the air, all devices nearby share one channel. If two send at once, both signals are destroyed. Who may speak, and when?"),
      heading("Without listening"),
      text("The simplest rule: time has slots, and each station that has data sends in a slot with probability p. A slot is useful only if exactly one sends."),
      text("With n stations, the best p is 1/n. Even then, about 37 percent of the slots are useful if there are many stations. Another 37 percent stay empty, and in the rest there are collisions."),
      heading("With listening"),
      text("A better rule: listen first, and send only when it is quiet. If two begin at the same moment, both stop and wait a random time. After each further collision, the range for this random time doubles: 0 to 1, 0 to 3, 0 to 7 slots, and so on. So the stations adapt to the crowd, although nobody counts it."),
      code("share.py", `
import random
def careless(stations, p, slots=100_000, seed=2):
    """Slotted: every station sends in each slot with probability p."""
    rng, good = random.Random(seed), 0
    for _ in range(slots):
        good += sum(rng.random() < p for _ in range(stations)) == 1
    return good / slots

def listening(stations, frame=50, slots=200_000, seed=2):
    """Everyone listens first; after a collision each waits a random time."""
    rng, now, good = random.Random(seed), 0, 0
    wait, tries = [0] * stations, [0] * stations
    while now < slots:
        gap = min(wait)
        now += gap
        wait = [w - gap for w in wait]
        senders = [i for i, w in enumerate(wait) if w == 0]
        if len(senders) == 1:
            now, good = now + frame, good + frame
            tries[senders[0]] = 0
        else:
            now += 1                                   # noticed at once, all stop
            for i in senders:
                tries[i] += 1
        for i in senders:
            wait[i] = rng.randrange(2 ** min(tries[i], 10)) + (len(senders) == 1)
    return good / now

for n in (2, 10, 50):
    print(f"{n:3d} stations: careless with p=1/n {careless(n, 1/n):.2f}"
          f"   with p=2/n {careless(n, min(1, 2/n)):.2f}   listening {listening(n):.2f}")`),
      code("The output: useful part of the time", `
  2 stations: careless with p=1/n 0.50   with p=2/n 0.00   listening 0.98
 10 stations: careless with p=1/n 0.39   with p=2/n 0.27   listening 0.98
 50 stations: careless with p=1/n 0.37   with p=2/n 0.27   listening 0.98`),
      text("Listening wins clearly here, because the frame is 50 times as long as the moment in which a collision is noticed. The model is kind: everybody hears everybody at once. If the signal needs long to reach the others, for example to a satellite, listening tells you little, because you hear the past."),
      text("There is also a hidden unfairness. Whoever has just sent waits a short time and may be first again, while the others still sit out their long pauses. In old Ethernet, one station could keep the channel for a while in this way."),
      text("You know the doubling from another place: programs that repeat a failed request should do the same, a random pause from a growing range."),
      heading("Why Wi-Fi cannot do this"),
      text("A radio is deaf while it speaks, because its own signal is far stronger than any other. So it does not notice a collision. And it may not hear a station on the other side of the building at all. The consequences:"),
      list(
        "A station waits a random time before every frame, not only after a collision. While others send, it stops its countdown.",
        "The receiver confirms each frame after a very short pause. If the confirmation is missing, the frame is repeated with a larger range.",
        "Each frame says in its header how long the exchange will last. All who hear it keep silent for so long, without having to listen.",
        "Before long frames, a station may ask first: \"request to send\". The access point answers \"clear to send\", and this answer reaches also those who could not hear the question.",
      ),
      heading("What the waiting costs"),
      code("airtime.py: one sender, no collisions, times in microseconds", `
WAIT, GAP, PREAMBLE, ACK = 34 + 67.5, 16, 40, 28     # listen + mean backoff, short pause
def real_rate(rate_mbps, payload_bytes, frames_together=1):
    bits = (payload_bytes + 40) * 8 * frames_together
    time = WAIT + PREAMBLE + bits / rate_mbps + GAP + ACK
    return payload_bytes * 8 * frames_together / time
for rate in (54, 600, 2400):
    print(rate, *(f"{real_rate(rate, 1500, n):7.0f}" for n in (1, 16, 64)))`),
      code("The output in Mbit/s, for 1, 16 and 64 frames in one go", `
54      29      50      52
600      58     374     512
2400      63     717    1494`),
      text("Read the first column. From 54 to 2,400 Mbit/s, the radio became 44 times as fast, and yet a single frame at a time gains only from 29 to 63. The pauses do not become shorter. So modern Wi-Fi packs many frames into one long transmission and lets the receiver confirm them together. This is aggregation."),
      text("The values are simplified. But they explain two things that you can observe: the number on the box is never reached, and many small packets, as in calls and games, use the air badly."),
      heading("Newer ways to share"),
      list(
        "Wi-Fi 6 (802.11ax) can divide a channel among several devices in the same transmission. The access point decides who gets which part. This helps with many small packets.",
        "With 6E and 7, the band at 6 GHz was added, which old devices do not disturb.",
        "Wi-Fi 7 (802.11be, published in 2025) allows channels of 320 MHz, and a device can use several bands at the same time. Then a frame takes the band that is free first.",
      ),
      heading("Good Wi-Fi in practice"),
      list(
        "One slow, distant device harms all. For the same data, it occupies the air many times as long.",
        "More access points help only with different channels and with less power. On the same channel, they wait for each other.",
        "In 2.4 GHz, use only channels 1, 6 and 11, and 20 MHz.",
        "What does not move belongs on a cable: televisions, printers, desktop computers. This frees the air for the rest.",
      ),
      note("A full signal shows how well you hear the access point. It does not show how many others want to speak."),
    ],
    check: {
      question: "A new access point promises 2,400 Mbit/s. A single small packet at a time is hardly faster than before. Why?",
      options: ["The cable to the router is too long", "Small packets are not encrypted", "The laptop counts in bytes", "Listening, pauses and the confirmation take the same time as before"],
      answer: 3,
      why: "Only the sending of the bits became faster. Long bundles of frames make use of it.",
    },
  },
  {
    slug: "radio-by-numbers",
    title: "Radio by numbers",
    summary: "Calculate what a radio channel can carry, share a cell among phones, and see how codes let several speak at once.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Why does 5G reach a gigabit in one street and hardly ten megabits in the next? Three numbers explain most of it: the width of the channel, the strength of the signal, and how many share it."),
      heading("Signal and noise"),
      text("A receiver always hears noise as well. What counts is the ratio of signal to noise, SNR. It is given in decibels, dB, a scale for ratios: 10 dB is ten times, 20 dB a hundred times, 30 dB a thousand times. 3 dB is about twice."),
      text("There is a limit that no technology can break: rate = width * log2(1 + ratio)."),
      code("radio.py, first part", `
from math import log2
def shannon(width_hz, snr_db):
    return width_hz * log2(1 + 10 ** (snr_db / 10))
for width in (20e6, 80e6, 320e6):
    print(f"{width/1e6:4.0f} MHz:", *(f"{shannon(width, db)/1e6:7.0f}" for db in (5, 15, 25, 35)))`),
      code("The limit in Mbit/s for 5, 15, 25 and 35 dB", `
  20 MHz:      41     101     166     233
  80 MHz:     165     402     665     930
 320 MHz:     658    1609    2659    3721`),
      list(
        "A channel four times as wide carries four times as much.",
        "A signal ten times as strong adds only a fixed step, here about 66 Mbit/s for 20 MHz. Doubling the power therefore brings little.",
        "So new systems look for wide channels. They exist only at high frequencies, and there the reach is short and walls stop more.",
      ),
      text("A second way out is several antennas. With them, several streams can use the same channel at once, because each arrives a little differently at each antenna (MIMO)."),
      heading("Change the way of speaking"),
      text("A sender can put more or fewer bits into one step of the signal. With a good signal, 12 bits per step are possible (4096-QAM), with a poor one only 1 or 2. Many levels are harder to tell apart, so noise causes errors."),
      text("Devices therefore change all the time. When you walk away from the access point, the rate falls in steps before the connection breaks. This is rate adaptation, and it is why the shown rate jumps."),
      heading("Who gets how much in a cell?"),
      text("A base station serves several phones. One is near and could take 200 Mbit/s, one 100, and one at the edge only 5. There are two simple ideas of fairness:"),
      code("radio.py, second part", `
def cell(rates, equal_data):
    """Several phones in turn. Give each the same data, or each the same time?"""
    if equal_data:
        t = [1 / r for r in rates]
        return [round(1 / sum(t), 1)] * len(rates)
    return [round(r / len(rates), 1) for r in rates]
rates = [200, 100, 5]
print("same data", cell(rates, True), "sum", round(sum(cell(rates, True)), 1))
print("same time", cell(rates, False), "sum", round(sum(cell(rates, False)), 1))`),
      code("The output in Mbit/s", `
same data [4.7, 4.7, 4.7] sum 14.1
same time [66.7, 33.3, 1.7] sum 101.7`),
      text("If all get the same data, the phone at the edge pulls everybody down. If all get the same time, the cell carries seven times as much, and the weak phone gets a little less. Base stations use the second idea, and in addition they serve each phone at moments when its signal happens to be good. This is called proportional fair."),
      text("Unlike Wi-Fi, a mobile network plans. The base station tells every phone in which tiny part of time and frequency it may send. There are no collisions for normal data, and quality can be promised. The price is that everything needs a central plan and licensed frequencies."),
      heading("Several at once with codes"),
      text("There is a third way beside time and frequency. Each sender multiplies its bits with its own pattern. All send at the same moment on the same frequency, and the signals add up in the air."),
      code("codes.py", `
A, B = [1, 1, -1, -1], [1, -1, 1, -1]
def spread(bits, code):
    return [(1 if b else -1) * c for b in bits for c in code]
def read(air, code):
    n = len(code)
    sums = [sum(a * c for a, c in zip(air[i:i + n], code)) for i in range(0, len(air), n)]
    return [int(s > 0) for s in sums], sums
air = [x + y for x, y in zip(spread([1, 0, 1], A), spread([1, 1, 0], B))]
print("in the air", air)
print("with code A", read(air, A))
print("with code B", read(air, B))`),
      code("The output", `
in the air [2, 0, 0, -2, 0, -2, 2, 0, 0, 2, -2, 0]
with code A ([1, 0, 1], [4, -4, 4])
with code B ([1, 1, 0], [4, 4, -4])`),
      text("The receiver multiplies the sum with one pattern and adds up. The other sender cancels out, because the two patterns fit together: multiplied and added, they give 0. Such patterns are called orthogonal. 3G worked with this method. Satellite navigation still does: the GPS satellites send on the same frequency, and your phone tells them apart by their codes."),
      text("Analogy: in a room full of conversations, you can follow the one in your own language."),
      heading("Moving on"),
      text("When you travel, your phone reports how well it hears the neighbouring cells. The network decides when to change, prepares the next cell and passes on packets that arrive during the change. The address of your phone stays the same, because all its packets go through a fixed point in the core network, in 5G called the user plane function, UPF."),
      text("If you change from mobile to Wi-Fi, the address does change. TCP connections then break. QUIC keeps them, because it names a connection by its own number."),
      heading("Radio, TCP and the battery"),
      list(
        "Radio loses more. If TCP saw all of it, it would slow down for no good reason. So the radio layer repeats lost pieces itself, within a few milliseconds. TCP sees no loss, but varying delay.",
        "A phone turns its radio off whenever it can. After a silent time, the first packet needs a moment longer, often some tens of milliseconds or more, because the connection must be woken up.",
        "So an app should collect small messages and send them together. One packet every ten seconds keeps the radio awake and empties the battery.",
      ),
      note("Test an app also with a bad connection. Loss, changing delay and a change of address are normal on the way to work."),
    ],
    check: {
      question: "A company doubles the power of its access point. The signal rises by 3 dB. What happens to the largest possible rate of a good connection?",
      options: ["It doubles", "It becomes four times as large", "It falls", "It grows a little, by about one bit per second for each hertz of width"],
      answer: 3,
      why: "The logarithm turns doubling into a fixed step. A channel of double width would double the rate.",
    },
  },
  {
    slug: "records-nobody-can-change",
    title: "Records nobody can change",
    summary: "Build a login that cannot be replayed and records that show every change, then read a real TLS 1.3 connection.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Encryption alone is not enough. An attacker who cannot read a message may still repeat it, swap it, cut it off or change it. This lesson shows how protocols notice each of these."),
      heading("Prove it without saying it"),
      text("A door shall open only for somebody who knows a secret. If the visitor sends the secret, a listener learns it. If the visitor sends it encrypted, always in the same way, a listener can record this and send it again later. This is a replay."),
      text("The cure is a question that is new each time:"),
      code("login.py", `
import hashlib, hmac, secrets
shared = secrets.token_bytes(32)
def answer(role, number):
    return hmac.new(shared, role + number, hashlib.sha256).digest()

class Door:
    def ask(self):
        self.number = secrets.token_bytes(16)          # used once
        return self.number
    def check(self, reply):
        return hmac.compare_digest(reply, answer(b"client", self.number))

door = Door()
reply = answer(b"client", door.ask())
print("owner of the key:", door.check(reply))
door.ask()                                             # next visit, a new number
print("a recorded reply:", door.check(reply))
# owner of the key: True
# a recorded reply: False`),
      list(
        "The number that is used only once is called a nonce.",
        "HMAC mixes a key and a text into a check value. Without the key, nobody can calculate it. Do not build it yourself by putting key and text into a plain hash. With common hashes, others could append text and calculate a fitting value without knowing the key.",
        "The word `client` is part of the calculation. Otherwise somebody could give the door its own question back, get the answer from it, and use that.",
        "`compare_digest` always takes the same time. A normal comparison stops at the first difference, and the time tells an attacker how far they were right.",
      ),
      heading("Records with numbers"),
      text("Now two sides send many messages. Each one is a record: data and a check value. The number of the record goes into the calculation, but it need not be sent, because both sides count."),
      code("records.py", `
import hashlib, hmac
KEY = {"to server": b"k1" * 16, "to client": b"k2" * 16}   # a key for each direction

def seal(direction, number, data):
    text = number.to_bytes(8) + data
    return data, hmac.new(KEY[direction], text, hashlib.sha256).digest()

class Reader:
    def __init__(self, direction):
        self.direction, self.next = direction, 0
    def open(self, record):
        data, tag = record
        good = seal(self.direction, self.next, data)[1]
        if not hmac.compare_digest(good, tag):
            return "refused"
        self.next += 1
        return data.decode()

a, b, end = (seal("to server", i, d) for i, d in enumerate((b"pay 5", b"pay 70", b"END")))
print("in order ", [r.open(x) for r in [Reader("to server")] for x in (a, b, end)])
print("swapped  ", [r.open(x) for r in [Reader("to server")] for x in (b, a)])
print("repeated ", [r.open(x) for r in [Reader("to server")] for x in (a, a)])
print("changed  ", Reader("to server").open((b"pay 9", a[1])))
print("mirrored ", Reader("to client").open(a))`),
      code("The output", `
in order  ['pay 5', 'pay 70', 'END']
swapped   ['refused', 'pay 5']
repeated  ['pay 5', 'refused']
changed   refused
mirrored  refused`),
      text("Each line of defence has its reason:"),
      list(
        "The check value finds changes.",
        "The number finds swapping, repeating and gaps.",
        "A key for each direction stops others from sending you your own records back.",
        "The last record says \"this is the end\". If a connection closes without it, something may have been cut off.",
      ),
      text("These fixed keys are only for the demonstration, and the data here is readable. Real protocols use a cipher that hides and checks in one step, such as AES-GCM or ChaCha20-Poly1305 (AEAD). In your own programs, use TLS and do not build this."),
      heading("What the first Wi-Fi protection did wrong"),
      text("WEP is a good lesson in what to avoid. Its nonce had only 24 bits, so it repeated within hours in a busy network. The same key stream was then used twice, which reveals the content. And instead of a check with a key, it used a CRC, which anyone can correct after a change. WPA2 repaired this. WPA3 also makes sure that a recorded login does not help to guess the password."),
      heading("The handshake of TLS 1.3"),
      text("Where do the keys come from? Both sides create fresh ones for each connection:"),
      steps(
        "The client sends the methods it knows and its half of a key exchange.",
        "The server sends its half. From here on, both can calculate the same keys, and the rest is encrypted.",
        "In the same flight, the server sends its certificate, a signature over the whole conversation so far, and a check value.",
        "The client checks the name, the dates, the chain to a trusted authority and the signature. It sends its own check value, together with the first request.",
      ),
      text("So one round trip is enough. The signature over the whole conversation has a purpose: if somebody on the way had removed the strong methods from the first message, the two sides would have seen different conversations, and the check would fail."),
      text("The old way, in which the client encrypted a secret with the server's RSA key, no longer exists in version 1.3. Whoever stole that key later could read all recordings. With fresh halves, that is not possible."),
      heading("Prepared for new computers"),
      text("A large quantum computer could break today's key exchanges. It does not exist yet, but recordings can wait. So browsers and servers now combine an old method with a new one, X25519 with ML-KEM. Both must be broken before anybody can read along. At the end of 2026, one large network counted this for about 73 percent of the secure connections of its human visitors."),
      heading("Look at a real connection"),
      code("tlslook.py: python3 tlslook.py HOST PORT [CA-FILE]", `
import socket, ssl, sys
host, port, ca = sys.argv[1], int(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else None
context = ssl.create_default_context(cafile=ca)
context.minimum_version = ssl.TLSVersion.TLSv1_2
with socket.create_connection((host, port), timeout=5) as raw:
    with context.wrap_socket(raw, server_hostname=host) as s:
        cert = s.getpeercert()
        print(s.version(), s.cipher()[0], "until", cert["notAfter"])`),
      text("My test server with its own certificate gave `TLSv1.3 TLS_AES_256_GCM_SHA384 until Jan 24 13:23:50 2027 GMT`. Without the file that says \"trust this certificate\", the program stopped with `CERTIFICATE_VERIFY_FAILED`. This is exactly right. Never repair such an error by turning the check off. Give the program the right authority, or the server a right certificate."),
      note("Encryption hides the content, not the fact. An observer still sees which address you talk to, when, and how much."),
    ],
    check: {
      question: "Why is the number of a record part of its check value?",
      options: ["To make the record shorter", "So that swapped, repeated or missing records are noticed", "To hide how many there are", "Because HMAC needs a number"],
      answer: 1,
      why: "Each record alone would be valid. Only its place in the order shows that somebody has played with it.",
    },
  },
  {
    slug: "voice-and-video-by-numbers",
    title: "Voice and video by numbers",
    summary: "Choose a waiting time for speech, repair a lost packet with XOR, let a player adapt its quality, and serve queues by weight.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A film may begin a second later. A sentence in a call may not. Both need their data in time, and both solve it with a buffer. How large should it be?"),
      heading("Waiting for late packets"),
      text("A phone program sends a packet every 20 ms. The packets need different times, which is called jitter. The receiver plays each packet a fixed time after it was sent. What comes later is useless."),
      code("playout.py", `
import random
rng = random.Random(11)
# 3000 packets, one every 20 ms. Delay: 60 ms at least, plus a varying part.
delays = [60 + rng.expovariate(1 / 12) for _ in range(3000)]

print("fixed waiting:")
for q in (70, 90, 110, 140):
    late = sum(d > q for d in delays)
    print(f"  play {q:3d} ms after sending: {100 * late / len(delays):4.1f} % too late")

d, v, u, late = delays[0], 0.0, 0.01, 0
play = delays[0] + 20
for i, delay in enumerate(delays):
    if i % 100 == 0 and i:                        # a new spurt of speech begins
        play = d + 4 * v
    late += delay > play
    d = (1 - u) * d + u * delay
    v = (1 - u) * v + u * abs(delay - d)
print(f"adaptive: last plan {play:.0f} ms, {100 * late / len(delays):.1f} % too late")`),
      code("The output", `
fixed waiting:
  play  70 ms after sending: 42.8 % too late
  play  90 ms after sending:  8.5 % too late
  play 110 ms after sending:  1.9 % too late
  play 140 ms after sending:  0.1 % too late
adaptive: last plan 106 ms, 3.1 % too late`),
      text("Each step costs delay and saves gaps. Up to about 150 ms one way, people do not notice the delay, so 110 or 140 would be good here. But the program does not know the network beforehand. So it estimates average and spread, as TCP does for its timer, and changes the waiting time only in a pause between two sentences."),
      heading("Repair without asking"),
      text("There is no time to ask for a lost packet again. But the sender can add an extra packet to each group: the XOR of the others."),
      code("fec.py", `
from functools import reduce
def xor(parts):
    return bytes(reduce(lambda a, b: a ^ b, column) for column in zip(*parts))
group = [b"one ", b"two ", b"thre", b"four"]
extra = xor(group)
arrived = [group[0], group[1], group[3], extra]   # the third is lost
print(xor(arrived))
# b'thre'`),
      text("For four packets, this costs 25 percent more data and up to 80 ms more waiting. It repairs one loss per group. If two are lost directly after each other, it does not help. Modern codecs for speech do it more cleverly: each packet also carries a rough copy of the one before."),
      heading("The price of small packets"),
      text("Speech with 64 kbit/s gives 160 bytes every 20 ms. The headers of RTP (12 bytes), UDP (8) and IPv4 (20) add 40 bytes. So 200 bytes every 20 ms are 80 kbit/s. With a modern codec of 16 kbit/s, the content is only 40 bytes, as much as the headers. Longer packets would save headers, but the sender would have to wait until they are full."),
      heading("Films: choose the quality anew each time"),
      text("A film is cut into pieces of some seconds, and each piece exists in several qualities. The player decides for every piece. The model has four qualities and a tunnel between second 40 and 80 in which the line is weak."),
      code("player.py", `
RATES = [0.6, 1.5, 3.0, 6.0]                       # Mbit/s, four versions of one film
PIECE = 4                                          # seconds of film in one piece

def play(line, choose, pieces=30):
    clock = buffer = frozen = 0.0
    chosen = []
    seen = 1.0                                     # careful first guess for the line
    for _ in range(pieces):
        rate = choose(seen, buffer)
        speed = line(clock)
        took = rate * PIECE / speed
        clock += took
        if chosen:                                 # the film is running already
            frozen += max(0, took - buffer)
            buffer = max(0, buffer - took)
        buffer += PIECE
        if buffer > 24:                            # full: pause before the next request
            clock += buffer - 24
            buffer = 24
        seen = 0.7 * seen + 0.3 * speed
        chosen.append(rate)
    return chosen, frozen

line = lambda t: 8.0 if t < 40 or t > 80 else 1.2  # a tunnel between second 40 and 80
always_best = lambda seen, buffer: RATES[-1]
def careful(seen, buffer):
    fits = [r for r in RATES if r <= 0.8 * seen] or RATES[:1]
    return fits[-1] if buffer > 8 else fits[0]
for name, rule in (("always the best", always_best), ("careful", careful)):
    chosen, frozen = play(line, rule)
    print(f"{name}: picture stood still for {frozen:.0f} s")
    print("  ", *chosen)`),
      code("The output, long rows shortened", `
always the best: picture stood still for 19 s
   6.0 6.0 6.0 6.0 6.0 ...
careful: picture stood still for 0 s
   0.6 0.6 0.6 3.0 3.0 3.0 3.0 3.0 6.0 6.0 ... 6.0 0.6 3.0 0.6 0.6 0.6 1.5 0.6 1.5 3.0 ...`),
      text("The careful rule looks at two things: the measured rate and how much is in the buffer. It begins low, so that the film starts soon. In the tunnel it becomes modest and never stops. It is not perfect: the jump between 0.6 and 3.0 would annoy viewers. Real players avoid such jumps, and this is where most of their work lies."),
      text("Sound and picture are stored separately. With 4 qualities of each, that is 8 files. Mixed together, it would be 16."),
      heading("Who goes first?"),
      text("In your own network, you can treat packets differently. Voice packets are small and few, and data comes in crowds. In this model, sending one packet takes one time unit:"),
      code("queues.py", `
# name, arrival, class; sending takes 1 time unit
ARRIVALS = [("d1", 0, "data"), ("d2", 0, "data"), ("d3", 0, "data"), ("v1", 1, "voice"),
            ("d4", 1, "data"), ("v2", 2, "voice"), ("d5", 2, "data"), ("v3", 3, "voice")]

def serve(choose):
    waiting, order, now, rest = [], [], 0, list(ARRIVALS)
    state = {"voice": 0, "data": 0}                # how much each class was served
    while waiting or rest:
        waiting += [p for p in rest if p[1] <= now]
        rest = [p for p in rest if p[1] > now]
        if waiting:
            p = choose(waiting, state)
            waiting.remove(p)
            state[p[2]] += 1
            order.append(p[0])
        now += 1
    return order

fifo = lambda w, s: w[0]
priority = lambda w, s: min(w, key=lambda p: p[2] != "voice")
WEIGHT = {"voice": 1, "data": 2}
fair = lambda w, s: min(w, key=lambda p: (s[p[2]] + 1) / WEIGHT[p[2]])
for name, rule in (("first come", fifo), ("priority", priority), ("weights 1:2", fair)):
    print(f"{name:12s}", *serve(rule))`),
      code("The output: the order of sending", `
first come   d1 d2 d3 v1 d4 v2 d5 v3
priority     d1 v1 v2 v3 d2 d3 d4 d5
weights 1:2  d1 d2 v1 d3 d4 v2 d5 v3`),
      text("With priority, voice waits at most for the packet that is just being sent. But if there were a lot of voice, data would get nothing. Weights give each class a sure share. In practice, voice gets priority together with a limit on its amount, and the rest is served by weights."),
      note("Priorities do not create room. They only decide who suffers. In a line that is not full, they change nothing."),
    ],
    check: {
      question: "A call has a delay of 60 ms on the way and little jitter, but 5 percent of the packets are lost singly. What helps most?",
      options: ["A larger buffer of 400 ms", "TCP in place of UDP", "Extra packets from which single losses can be calculated", "A higher sound quality"],
      answer: 2,
      why: "The packets are not late, they are missing. More waiting does not bring them back.",
    },
  },
  {
    slug: "finding-the-faulty-layer",
    title: "Finding the faulty layer",
    summary: "Test a connection step by step from name to answer, watch counters correctly, and change a network without breaking it.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("\"The network is broken\" can mean twenty things. In this last lesson, you use the layers of the course as a list of questions, and let a program ask them."),
      heading("One request, four steps"),
      text("Every secure web request has the same steps: find the address, open TCP, agree on keys, ask. If you measure each step alone, the fault almost shows itself."),
      code("layers.py: python3 layers.py HOST PORT [CA-FILE]", `
import socket, ssl, sys, time

def check(host, port=443, path="/", ca=None):
    start = time.perf_counter()
    def done(step, note):
        print(f"{(time.perf_counter() - start) * 1000:7.1f} ms  {step:8s} {note}")
    step = "name"
    try:
        found = socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)
        done(step, ", ".join(sorted({f[4][0] for f in found})))
        step = "connect"
        sock = socket.create_connection((host, port), timeout=5)
        done(step, f"to {sock.getpeername()[0]}")
        step = "tls"
        sock = ssl.create_default_context(cafile=ca).wrap_socket(sock, server_hostname=host)
        done(step, sock.version())
        step = "http"
        sock.sendall(f"GET {path} HTTP/1.1\\r\\nHost: {host}\\r\\nConnection: close\\r\\n\\r\\n".encode())
        done(step, sock.recv(200).split(b"\\r\\n")[0].decode())
    except OSError as error:                       # also timeouts, DNS and TLS errors
        done(step, f"FAILED: {error}")

check(sys.argv[1], int(sys.argv[2]), "/", *sys.argv[3:])`),
      code("Four runs against a test server on my own machine, times left out", `
name     127.0.0.1
connect  to 127.0.0.1
tls      TLSv1.3
http     HTTP/1.0 200 OK

tls      FAILED: [SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: self-signed ...
connect  FAILED: [Errno 111] Connection refused
name     FAILED: [Errno -2] Name or service not known`),
      text("The first run was complete. The second had an unknown certificate, the third a wrong port, the fourth an unknown name."),
      heading("What each result means"),
      list(
        "Name fails: DNS, or a spelling mistake. Try the address directly. If that works, the rest of the network is fine.",
        "Name is slow: often the first resolver in the list does not answer, and the second is asked only after some seconds.",
        "Connect fails at once with \"refused\": the machine is reachable, but the program does not run there or listens on another address.",
        "Connect runs into the timeout: a firewall, a wrong route or a machine that is off.",
        "TLS fails: the name in the certificate, its date, a missing certificate in the chain, or a wrong clock on your computer.",
        "TLS hangs, although connect was quick: large packets do not get through. Think of the MTU.",
        "HTTP is slow, and all before was quick: the network is innocent. The program on the server is thinking.",
      ),
      text("Run it from several places: from the same machine, from the same network and from outside. The step between \"works\" and \"does not work\" is where you search."),
      heading("Below: is my own side right?"),
      code("Questions from the bottom up (Linux)", `
ip -s link              # is the card up? do errors or drops grow?
ip addr                 # have I an address, or only 169.254...?
ip route get 192.0.2.9  # which router and which card would be used?
ip neigh                # is the router's MAC address known?
ss -tlnp                # which programs listen, and on which address?`),
      text("`FAILED` or `INCOMPLETE` in the neighbour list for the router means that ARP got no answer: a wrong VLAN, a wrong address or a cable. These commands are for looking only and change nothing."),
      heading("Counters without mistakes"),
      text("Devices count bytes, packets and errors since their start. A counter alone says nothing. You need two readings and the time between them. And a counter has an end: after the largest value, it begins at 0 again."),
      code("counter.py", `
def rate(old, new, seconds, bits=32):
    """Bytes counted at two moments, in bit/s. One jump over the end is repaired."""
    return (new - old) % 2 ** bits * 8 / seconds
print(rate(4_294_900_000, 120_000, 60))
for speed in (100e6, 1e9, 10e9):
    print(f"{speed/1e6:6.0f} Mbit/s: a 32-bit byte counter is full after "
          f"{2**32 * 8 / speed:6.1f} s, 64 bits after {2**64 * 8 / speed / 31_557_600:8.0f} years")`),
      code("The output", `
24972.8
   100 Mbit/s: a 32-bit byte counter is full after  343.6 s, 64 bits after    46763 years
  1000 Mbit/s: a 32-bit byte counter is full after   34.4 s, 64 bits after     4676 years
 10000 Mbit/s: a 32-bit byte counter is full after    3.4 s, 64 bits after      468 years`),
      text("The `%` repairs one jump. If you read a 32-bit counter every minute on a line of 1 Gbit/s, it may have gone round twice, and nobody can tell. So use the 64-bit counters. They have names such as `ifHCInOctets`. If a device was restarted, the value also falls to a small number. A look at its running time tells the two cases apart."),
      text("Averages hide much. A line that shows 30 percent over five minutes can be completely full for ten seconds of each minute. So also collect the dropped packets. They tell of moments that the average does not show."),
      heading("What to collect before trouble comes"),
      list(
        "For each line: bytes, errors and drops in both directions.",
        "Round-trip time and loss to a few fixed targets, near and far.",
        "Flow records: who talked with whom, how much and when, without the content. Often one packet in a thousand is enough. Take care, because these are personal data.",
        "The normal picture. \"90 ms\" is a fault only if it is usually 20.",
      ),
      text("Devices are asked in two ways. With SNMP, a manager reads values at fixed intervals (use version 3 with login and encryption). With streaming telemetry, for example gNMI, the device sends its values by itself every few seconds. In both cases, let it also report urgent events at once. Such a message may get lost, so do not rely on it alone."),
      heading("Change a network safely"),
      text("Most large failures begin with a change, not with a broken part."),
      steps(
        "Keep the wanted settings of all devices as text in version control. Do not type them into single devices.",
        "Let a program check them before: overlapping networks, missing rules, double addresses.",
        "Change one device first, then a few, then the rest.",
        "Measure before and after with the same tests.",
        "Use a way back that works by itself. Protocols such as NETCONF know \"confirmed commit\": if you do not confirm the change within some minutes, the device returns to the old settings. That saves you when the change has cut off your own access.",
      ),
      note("Keep one way to your devices that does not depend on the network itself, for example a mobile connection to a console. Otherwise the fault also locks out the people who could repair it."),
    ],
    check: {
      question: "In `layers.py`, name, connect and TLS are done after 30 ms, and the first answer comes after 4 seconds. Where do you search?",
      options: ["In the DNS server", "In the cable", "In the certificate", "In the program on the server and what it waits for, such as its database"],
      answer: 3,
      why: "All steps of the network were quick. After the request was sent, only the server worked.",
    },
  },
];
