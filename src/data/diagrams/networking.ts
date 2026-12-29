import type { Diagram } from ".";

export const networking: Diagram[] = [
  {
    lesson: "how-the-internet-fits-together",
    after: "Five layers",
    caption: "Each layer adds its own envelope on the way out. The receiver opens them in reverse order.",
    alt: "Application: message to Transport: ports; Transport: ports to Network: IP address; Network: IP address to Link: frame; Link: frame to Cable or radio; Cable or radio to Link; Link to Network; Network to Transport; Transport to Application",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "Application: message" },
      { id: "b", shape: "box", col: 0, row: 1, label: "Transport: ports" },
      { id: "c", shape: "box", col: 0, row: 2, label: "Network: IP address" },
      { id: "d", shape: "box", col: 0, row: 3, label: "Link: frame" },
      { id: "e", shape: "box", col: 2, row: 0, label: "Application" },
      { id: "f", shape: "box", col: 2, row: 1, label: "Transport" },
      { id: "g", shape: "box", col: 2, row: 2, label: "Network" },
      { id: "h", shape: "box", col: 2, row: 3, label: "Link" },
      { id: "w", shape: "soft", col: 1, row: 3, label: "Cable or radio" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
      { from: "d", to: "w" },
      { from: "w", to: "h" },
      { from: "h", to: "g" },
      { from: "g", to: "f" },
      { from: "f", to: "e" },
    ],
  },
  {
    lesson: "http-email-and-names",
    after: "DNS",
    caption: "The resolver asks step by step and remembers the answers.",
    alt: "Browser to Resolver; Resolver to 1. Root: who has .com?; Resolver to 2. .com: who has example?; Resolver to 3. example.com: address",
    nodes: [
      { id: "u", shape: "box", col: 0, row: 0, label: "Browser" },
      { id: "r", shape: "strong", col: 1, row: 0, label: "Resolver" },
      { id: "a", shape: "box", col: 2, row: 0, label: "1. Root: who has .com?" },
      { id: "b", shape: "box", col: 2, row: 1, label: "2. .com: who has example?" },
      { id: "c", shape: "box", col: 2, row: 2, label: "3. example.com: address" },
    ],
    links: [
      { from: "u", to: "r" },
      { from: "r", to: "a" },
      { from: "r", to: "b" },
      { from: "r", to: "c" },
    ],
  },
  {
    lesson: "reliable-delivery-with-tcp",
    after: "Opening and closing",
    caption: "Three messages open a connection. Then data can flow both ways.",
    alt: "Client: SYN to Server: SYN and ACK (may I?); Server: SYN and ACK to Client: ACK; Client: ACK to Connection is open (thank you)",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "Client: SYN" },
      { id: "b", shape: "box", col: 2, row: 0, label: "Server: SYN and ACK" },
      { id: "c", shape: "box", col: 0, row: 1, label: "Client: ACK" },
      { id: "d", shape: "strong", col: 2, row: 1, label: "Connection is open" },
    ],
    links: [
      { from: "a", to: "b", label: "may I?" },
      { from: "b", to: "c" },
      { from: "c", to: "d", label: "thank you" },
    ],
  },
  {
    lesson: "secret-and-signed",
    after: "TLS",
    caption: "The handshake: agree on a key, check the name, then speak in secret.",
    alt: "Client: hello, key part to Server: key part, certificate; Server: key part, certificate to Client checks the certificate; Client checks the certificate to Encrypted data",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "Client: hello, key part" },
      { id: "b", shape: "box", col: 2, row: 0, label: "Server: key part, certificate" },
      { id: "c", shape: "box", col: 2, row: 1, label: "Client checks the certificate" },
      { id: "d", shape: "strong", col: 0, row: 1, label: "Encrypted data" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
    ],
  },
];
