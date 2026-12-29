import type { Diagram } from ".";

export const kubernetes: Diagram[] = [
  {
    lesson: "what-an-orchestrator-does",
    after: "The parts",
    caption: "Everything goes through the API server. The others watch it and act.",
    alt: "kubectl to API server; API server to etcd: wishes and state; Scheduler: where? to API server; Controllers: compare to API server; kubelet on each node to API server; kubelet on each node to Pods",
    nodes: [
      { id: "k", shape: "person", col: 0, row: 0, label: "kubectl" },
      { id: "a", shape: "strong", col: 1, row: 0, label: "API server" },
      { id: "e", shape: "db", col: 2, row: 0, label: "etcd: wishes and state" },
      { id: "s", shape: "box", col: 0, row: 1, label: "Scheduler: where?" },
      { id: "c", shape: "box", col: 1, row: 1, label: "Controllers: compare" },
      { id: "n", shape: "box", col: 2, row: 1, label: "kubelet on each node" },
      { id: "p", shape: "soft", col: 3, row: 1, label: "Pods" },
    ],
    links: [
      { from: "k", to: "a" },
      { from: "a", to: "e" },
      { from: "s", to: "a" },
      { from: "c", to: "a" },
      { from: "n", to: "a" },
      { from: "n", to: "p" },
    ],
  },
  {
    lesson: "what-an-orchestrator-does",
    after: "The objects you use most",
    caption: "From the wish to the running program, and the way of a request.",
    alt: "Ingress to Service: fixed name; Service: fixed name to Pod; Service: fixed name to Pod; Deployment to ReplicaSet; ReplicaSet to Pod",
    nodes: [
      { id: "i", shape: "box", col: 0, row: 0, label: "Ingress" },
      { id: "s", shape: "box", col: 1, row: 0, label: "Service: fixed name" },
      { id: "p", shape: "strong", col: 2, row: 0, label: "Pod" },
      { id: "q", shape: "strong", col: 2, row: 1, label: "Pod" },
      { id: "r", shape: "box", col: 1, row: 1, label: "ReplicaSet" },
      { id: "d", shape: "box", col: 0, row: 1, label: "Deployment" },
    ],
    links: [
      { from: "i", to: "s" },
      { from: "s", to: "p" },
      { from: "s", to: "q" },
      { from: "d", to: "r" },
      { from: "r", to: "q" },
    ],
  },
];
