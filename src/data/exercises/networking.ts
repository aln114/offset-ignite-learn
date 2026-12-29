import type { ExerciseSet } from "../types";

export const networking: ExerciseSet = {
  "networks-access-and-switching": [
    {
      task: "3 packets of 8,000 bits go over 2 lines of 2 Mbit/s. How long, without travel time?",
      answer: "L/R = 4 ms. (2 + 3 - 1) * 4 ms = 16 ms.",
    },
    {
      task: "What takes longer: sending 1,000 bytes at 1 Gbit/s, or travelling 1,000 km?",
      answer: "Sending takes 8 µs, travelling about 5 ms. Here distance decides.",
    },
    {
      task: "Look at your own connection with `traceroute` (Windows: `tracert`). What do the lines and stars mean?",
      answer: "Each line is a router with three measured times to it and back. A star means no answer in time, often because the router does not answer such packets. If later lines come, the way works.",
    },
  ],
  "files-swarms-and-sockets": [
    {
      task: "How many round trips does it take to load a page with 3 small pictures over plain HTTP, one after another, first without and then with a persistent connection?",
      answer: "Without: 4 objects x 2 = 8. With: 1 for opening + 4 = 5.",
    },
    {
      task: "Extend the server above so that a client may send many lines and end with \"bye\".",
      answer: "Read in a loop: `String line; while ((line = in.readLine()) != null && !line.equals(\"bye\")) out.println(line.toUpperCase());`",
    },
    {
      task: "Write a small UDP client that measures ten round trips and counts losses.",
      answer: "Send a number and the time, call `socket.setSoTimeout(1000)`, then `receive`. A `SocketTimeoutException` counts as lost. Print smallest, average and largest time.",
    },
  ],
  "reliability-step-by-step": [
    {
      task: "Numbers from 0 to 7. What is the largest window for go-back-N, and for selective repeat?",
      answer: "7, one less than the numbers, and 4, one half.",
    },
    {
      task: "Slow start begins at 1, `ssthresh` is 8. List the window for round trips 1 to 6 without loss.",
      answer: "1, 2, 4, 8, 9, 10.",
    },
    {
      task: "Average 100 ms, variation 5 ms, sample 120 ms. Calculate the new waiting time. First update the variation with the old average.",
      answer: "Variation = 0.75*5 + 0.25*20 = 8.75. Average = 0.875*100 + 0.125*120 = 102.5. Wait = 102.5 + 35 = 137.5 ms.",
    },
  ],
  "inside-routers-and-routing-algorithms": [
    {
      task: "How many usable addresses does a /27 have, and what is the broadcast address of 192.168.5.64/27?",
      answer: "32 - 2 = 30, and 192.168.5.95.",
    },
    {
      task: "Calculate the distances from A by hand: A-B 1, A-C 4, B-C 2, B-D 6, C-D 1.",
      answer: "B 1, C 3 through B, D 4 through B and C.",
    },
    {
      task: "A packet of 4,000 bytes (20 header) goes through a line with 1,500. How large are the pieces, and what are the positions?",
      answer: "3,980 bytes of data: 1,480, 1,480 and 1,020, each with a 20-byte header. Positions 0, 185, 370.",
    },
  ],
  "links-errors-and-shared-channels": [
    {
      task: "Two parity bits by rows and columns for `1011 / 0110 / 1100`, even parity. Give the row bits and column bits.",
      answer: "Rows: 1, 0, 0. Columns: 1+0+1=0, 0+1+1=0, 1+1+0=0, 1+0+0=1, so 0001.",
    },
    {
      task: "After the third collision, from which numbers does Ethernet choose? What is the chance for 0?",
      answer: "0 to 7, so 1/8.",
    },
    {
      task: "Describe what happens from `ping 192.168.1.7` to the first answer in a local network with an empty ARP table.",
      answer: "The computer sees that the address is in its own network, asks by broadcast, receives the MAC address, sends the ping in a frame, and the switch learns both ports on the way.",
    },
  ],
  "wireless-mobile-and-media-in-detail": [
    {
      task: "Tokens come at 100 per second, the bucket holds 50. How many packets can pass in the first 2 seconds?",
      answer: "100*2 + 50 = 250.",
    },
    {
      task: "Packets leave at 0, 20, 40, 60 ms and arrive at 50, 95, 90, 140 ms. Playing begins 60 ms after sending. Which are too late?",
      answer: "Times to play: 60, 80, 100, 120. The second (95) and the fourth (140) are too late.",
    },
    {
      task: "For three packets, one XOR packet is added. What does it cost, and what can it repair?",
      answer: "One third more data. It repairs one lost packet of the group, and the receiver must wait for the whole group.",
    },
  ],
  "network-security-and-tools-in-detail": [
    {
      task: "In the toy RSA, encrypt the message 2.",
      answer: "2^7 = 128, and 128 mod 33 = 29.",
    },
    {
      task: "Use p = 11, g = 2, secrets 3 and 4. What is the shared secret?",
      answer: "2^3 = 8 and 2^4 = 16 mod 11 = 5. Then 5^3 mod 11 = 4 and 8^4 mod 11 = 4.",
    },
    {
      task: "Write three firewall rules for an office: web allowed outwards, DNS outwards, everything else closed.",
      answer: "Allow out TCP to ports 80 and 443 and answers with an existing connection. Allow out UDP and TCP to port 53 and answers. Deny all others. The order matters, and the last rule closes.",
    },
  ],
  "write-your-own-client-and-server": [
    {
      task: "Send texts that may contain line breaks. How do you mark the end?",
      answer: "Send the length first. `DataOutputStream.writeInt(length)` and then the bytes. The other side uses `readInt` and `readNBytes(length)`. Refuse lengths that are too large.",
    },
    {
      task: "Write a client that sends ten UDP packets and measures the time of each answer.",
      answer: "Take the time before sending, wait at most one second, and count what is lost.",
      code: `
for (int i = 0; i < 10; i++) {
    long start = System.nanoTime();
    socket.send(packet);
    try { socket.receive(answer); System.out.printf("%d: %.2f ms%n", i, (System.nanoTime() - start) / 1e6); }
    catch (SocketTimeoutException e) { System.out.println(i + ": lost"); }
}`,
    },
  ],
  "older-networks-and-what-they-taught": [
    {
      task: "A cell of ATM has 53 bytes with 5 for the header. What share is lost? Compare with 1,500 bytes of data with 18 bytes of Ethernet header and end.",
      answer: "5 / 53 is about 9.4%. 18 / 1,518 is about 1.2%.",
    },
    {
      task: "A picture of 200 kilobytes goes through one channel of an E1 line, and the setup takes 0.3 s. How long does it take?",
      answer: "One of 32 channels has 2,048 / 32 = 64 kbit/s. 200 kilobytes are 1,600 kilobits. 1,600 / 64 = 25 s, plus 0.3 s is 25.3 s.",
    },
  ],
  "quality-for-voice-and-video": [
    {
      task: "A token bucket has r = 100 packets per second and b = 50. How many packets can pass at most in 2 seconds?",
      answer: "100 * 2 + 50 = 250.",
    },
    {
      task: "Packets 1 to 4 and an XOR packet are sent. Packet 3 is lost. How do you get it back?",
      answer: "XOR of 1, 2, 4 and the extra packet. Everything that appears twice cancels itself, and packet 3 remains.",
    },
  ],
  "watching-and-steering-networks": [
    {
      task: "Which byte order writes 1 as `00 00 00 01`?",
      answer: "Big-endian, the order used on the network. Little-endian writes `01 00 00 00`.",
    },
    {
      task: "Interface counter: 1,000,000 bytes at 10:00:00 and 76,000,000 at 10:01:00. How busy is a line with 100 Mbit/s?",
      answer: "75 MB in 60 s are 1.25 MB/s, which is 10 Mbit/s, so 10%.",
    },
  ],
  "how-the-internet-fits-together": [
    {
      task: "Sort by layer: HTTP, IP, TCP, Ethernet, light in a fibre.",
      answer: "Application, network, transport, link, physical.",
    },
    {
      task: "The slowest of three lines has 5 Mbit/s. How quickly can a file of 10 MB arrive at best?",
      answer: "80 Mbit / 5 = 16 seconds.",
    },
  ],
  "http-email-and-names": [
    {
      task: "Look at a page with `curl -v https://example.com`. Name three things you see.",
      answer: "The address found, the encrypted connection, and request and answer headers with status 200.",
    },
    {
      task: "Which kind of DNS record do you need for mail, and which for another name of the same server?",
      answer: "MX and CNAME.",
    },
  ],
  "reliable-delivery-with-tcp": [
    {
      task: "Sender starts at 1000 and sends 500 bytes. Which number does the receiver confirm?",
      answer: "1500, the next one it expects.",
    },
    {
      task: "UDP or TCP: a file; a live conversation; a single DNS question?",
      answer: "TCP, UDP, usually UDP.",
    },
  ],
  "congestion-control": [
    {
      task: "The window is 20 and three repeated confirmations arrive. What is it afterwards?",
      answer: "About 10, then growing by one each round trip.",
    },
    {
      task: "Why does a new connection begin slowly?",
      answer: "It does not know the free capacity, so it feels its way, doubling each time.",
    },
  ],
  "addresses-and-routing": [
    {
      task: "Is 192.168.1.200 in 192.168.1.128/25?",
      answer: "Yes. The range is 128 to 255.",
    },
    {
      task: "Two devices at home open the same website. How does the router keep the answers apart?",
      answer: "It gives each connection its own port outside, and remembers it in a table.",
    },
  ],
  "the-local-network": [
    {
      task: "Which address changes on the way through three routers, IP or MAC?",
      answer: "MAC, anew on each link. IP stays, except with NAT.",
    },
    {
      task: "What does a switch do with an address it does not know yet?",
      answer: "It sends the frame to all other ports, and learns from the answer.",
    },
  ],
  "wireless-and-mobile": [
    {
      task: "Why does Wi-Fi get slower with many devices, although all have full signal?",
      answer: "They share one channel and take turns.",
    },
    {
      task: "You go from Wi-Fi to mobile, and the download breaks. Why?",
      answer: "Your address changes, and TCP ties the connection to it.",
    },
  ],
  "secret-and-signed": [
    {
      task: "Which key does whom: Ben wants to send Asha a secret; Asha wants to sign?",
      answer: "Asha's public one; Asha's private one.",
    },
    {
      task: "The certificate is right, but for another name. Should you go on?",
      answer: "No. You may be talking to somebody else.",
    },
  ],
  "video-calls-and-management": [
    {
      task: "Voice packets arrive at different times. What evens it out, and what is the price?",
      answer: "A small buffer. A longer delay.",
    },
    {
      task: "Which goes first in a queue with priority: voice or backup?",
      answer: "Voice.",
    },
  ],
};
