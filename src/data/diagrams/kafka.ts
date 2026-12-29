import type { Diagram } from ".";

export const kafka: Diagram[] = [
  {
    lesson: "logs-partitions-and-keys",
    after: "Partitions",
    caption: "The key chooses the partition. Within a partition, the order stays.",
    alt: "Producer to Partition 0; Producer to Partition 1; Producer to Partition 2; Partition 0 to Consumer A; Partition 1 to Consumer A; Partition 2 to Consumer B",
    nodes: [
      { id: "p", shape: "box", col: 0, row: 1, label: "Producer" },
      { id: "a", shape: "strong", col: 1, row: 0, label: "Partition 0" },
      { id: "b", shape: "strong", col: 1, row: 1, label: "Partition 1" },
      { id: "c", shape: "strong", col: 1, row: 2, label: "Partition 2" },
      { id: "x", shape: "box", col: 2, row: 0, label: "Consumer A" },
      { id: "y", shape: "box", col: 2, row: 1, label: "Consumer B" },
    ],
    links: [
      { from: "p", to: "a" },
      { from: "p", to: "b" },
      { from: "p", to: "c" },
      { from: "a", to: "x" },
      { from: "b", to: "x" },
      { from: "c", to: "y" },
    ],
  },
  {
    lesson: "inside-the-brokers",
    after: "Leaders and followers",
    caption: "Each partition has one leader. Followers copy from it and stand ready.",
    alt: "Producer to Broker 1: leader; Broker 1: leader to Broker 2: follower; Broker 1: leader to Broker 3: follower; Broker 1: leader to Consumer",
    nodes: [
      { id: "p", shape: "box", col: 0, row: 0, label: "Producer" },
      { id: "l", shape: "strong", col: 1, row: 0, label: "Broker 1: leader" },
      { id: "f", shape: "box", col: 2, row: 0, label: "Broker 2: follower" },
      { id: "g", shape: "box", col: 2, row: 1, label: "Broker 3: follower" },
      { id: "c", shape: "box", col: 0, row: 1, label: "Consumer" },
    ],
    links: [
      { from: "p", to: "l" },
      { from: "l", to: "f" },
      { from: "l", to: "g" },
      { from: "l", to: "c" },
    ],
  },
  {
    lesson: "when-a-record-keeps-failing",
    after: null,
    caption: "A record that fails is tried again later, and finally put aside for a person.",
    alt: "Topic to Consumer; Consumer to Done; Consumer to Retry topic, later (fails); Retry topic, later to Dead letter topic (again); Dead letter topic to Somebody looks",
    nodes: [
      { id: "t", shape: "box", col: 0, row: 0, label: "Topic" },
      { id: "w", shape: "strong", col: 1, row: 0, label: "Consumer" },
      { id: "o", shape: "end", col: 3, row: 0, label: "Done" },
      { id: "r", shape: "soft", col: 1, row: 1, label: "Retry topic, later" },
      { id: "d", shape: "soft", col: 2, row: 1, label: "Dead letter topic" },
      { id: "h", shape: "person", col: 3, row: 1, label: "Somebody looks" },
    ],
    links: [
      { from: "t", to: "w" },
      { from: "w", to: "o" },
      { from: "w", to: "r", label: "fails" },
      { from: "r", to: "d", label: "again" },
      { from: "d", to: "h" },
    ],
  },
];
