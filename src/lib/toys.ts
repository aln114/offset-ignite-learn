/** The rules behind the small simulations at the top of lessons. No drawing here, so that tests can run them. */

/* Kubernetes: a wish, servers, and pods. */
export interface Pod { id: number; server: number }
export interface Cluster { wish: number; broken: number[]; pods: Pod[]; made: number }
export const servers = [0, 1, 2];
export const newCluster: Cluster = { wish: 3, broken: [], pods: [{ id: 1, server: 0 }, { id: 2, server: 1 }, { id: 3, server: 2 }], made: 3 };
export const breakServer = (cluster: Cluster, server: number): Cluster => ({ ...cluster, broken: [...cluster.broken, server], pods: cluster.pods.filter((pod) => pod.server !== server) });
export const repairServer = (cluster: Cluster, server: number): Cluster => ({ ...cluster, broken: cluster.broken.filter((item) => item !== server) });
export const deletePod = (cluster: Cluster, id: number): Cluster => ({ ...cluster, pods: cluster.pods.filter((pod) => pod.id !== id) });
/** One turn of the controller: compare the wish with what is running, and take one step towards it. */
export function compare(cluster: Cluster): Cluster {
  if (cluster.pods.length > cluster.wish) return { ...cluster, pods: cluster.pods.slice(0, -1) };
  const load = (server: number) => cluster.pods.filter((pod) => pod.server === server).length;
  const target = servers.filter((server) => !cluster.broken.includes(server)).sort((a, b) => load(a) - load(b))[0];
  if (cluster.pods.length === cluster.wish || target === undefined) return cluster;
  return { ...cluster, made: cluster.made + 1, pods: [...cluster.pods, { id: cluster.made + 1, server: target }] };
}

/* AWS: does a set of policies allow a call? */
export interface Policy { id: string; name: string; effect: "Allow" | "Deny"; action: string; resource: string }
export interface AwsCall { name: string; action: string; resource: string }
export const policies: Policy[] = [
  { id: "read", name: "Allow downloading invoices", effect: "Allow", action: "s3:GetObject", resource: "arn:aws:s3:::invoices/*" },
  { id: "all", name: "Allow everything with the files", effect: "Allow", action: "s3:*", resource: "arn:aws:s3:::invoices/*" },
  { id: "keep", name: "Forbid deleting", effect: "Deny", action: "s3:DeleteObject", resource: "arn:aws:s3:::invoices/*" },
];
export const awsCalls: AwsCall[] = [
  { name: "Download an invoice", action: "s3:GetObject", resource: "arn:aws:s3:::invoices/may.pdf" },
  { name: "Delete an invoice", action: "s3:DeleteObject", resource: "arn:aws:s3:::invoices/may.pdf" },
  { name: "List all invoices", action: "s3:ListBucket", resource: "arn:aws:s3:::invoices" },
];
const fits = (pattern: string, value: string) => (pattern.endsWith("*") ? value.startsWith(pattern.slice(0, -1)) : pattern === value);
export function decide(active: Policy[], call: AwsCall): "allowed" | "forbidden" | "not mentioned" {
  const matching = active.filter((policy) => fits(policy.action, call.action) && fits(policy.resource, call.resource));
  if (matching.some((policy) => policy.effect === "Deny")) return "forbidden";
  return matching.length > 0 ? "allowed" : "not mentioned";
}

/* SQL: customers, orders, and where the condition stands. */
export const customers = [{ id: 1, name: "Asha" }, { id: 2, name: "Ben" }, { id: 3, name: "Chen" }];
export const orders = [{ id: 11, customer: 1, total: 50 }, { id: 12, customer: 1, total: 120 }, { id: 13, customer: 3, total: 80 }];
export type JoinKind = "JOIN" | "LEFT JOIN";
export type Condition = "none" | "where" | "on";
export interface JoinedRow { key: string; name: string; total: number | null }
export function join(kind: JoinKind, condition: Condition): JoinedRow[] {
  const large = (total: number | null) => total !== null && total > 100;
  const rows = customers.flatMap((customer): JoinedRow[] => {
    const pairs = orders.filter((order) => order.customer === customer.id && (condition !== "on" || large(order.total)));
    if (pairs.length === 0) return kind === "LEFT JOIN" ? [{ key: `${customer.id}-none`, name: customer.name, total: null }] : [];
    return pairs.map((order) => ({ key: `${customer.id}-${order.id}`, name: customer.name, total: order.total }));
  });
  return condition === "where" ? rows.filter((row) => large(row.total)) : rows;
}

/* Java: how a method gets faster the more it is called. */
export type Speed = "interpreted" | "compiled" | "optimised";
export const speedAfter = (calls: number): Speed => (calls >= 5000 ? "optimised" : calls >= 200 ? "compiled" : "interpreted");

/* Git: each file can have edits that are not staged, staged edits, or both. */
export interface GitFile { name: string; edited: boolean; staged: boolean }
export interface GitCommit { id: string; files: string[] }
export interface Repo { files: GitFile[]; commits: GitCommit[] }
export const newRepo: Repo = { files: [{ name: "Price.java", edited: false, staged: false }, { name: "Notes.txt", edited: false, staged: false }], commits: [] };
const change = (repo: Repo, name: string, next: Partial<GitFile>): Repo => ({ ...repo, files: repo.files.map((file) => (file.name === name ? { ...file, ...next } : file)) });
export const editFile = (repo: Repo, name: string) => change(repo, name, { edited: true });
export const stageFile = (repo: Repo, name: string) => change(repo, name, { edited: false, staged: true });
export function commit(repo: Repo): Repo {
  const files = repo.files.filter((file) => file.staged).map((file) => file.name);
  if (files.length === 0) return repo;
  let hash = 2166136261;
  for (const letter of `${repo.commits.at(-1)?.id ?? ""}${files.join()}${repo.commits.length}`) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  return { files: repo.files.map((file) => ({ ...file, staged: false })), commits: [...repo.commits, { id: (hash >>> 0).toString(16).padStart(8, "0").slice(0, 7), files }] };
}

/* Docker: a container's own layer is lost with it, a volume is not. */
export interface Container { id: number; volume: boolean; file: boolean }
export interface DockerHost { containers: Container[]; volumeFile: boolean; made: number; lost: boolean }
export const newHost: DockerHost = { containers: [], volumeFile: false, made: 0, lost: false };
export const startContainer = (host: DockerHost, volume: boolean): DockerHost =>
  host.containers.length >= 3 ? host : { ...host, lost: false, made: host.made + 1, containers: [...host.containers, { id: host.made + 1, volume, file: false }] };
export const hasFile = (host: DockerHost, container: Container) => (container.volume ? host.volumeFile : container.file);
export function writeFile(host: DockerHost, id: number): DockerHost {
  const container = host.containers.find((item) => item.id === id);
  if (container?.volume) return { ...host, volumeFile: true, lost: false };
  return { ...host, lost: false, containers: host.containers.map((item) => (item.id === id ? { ...item, file: true } : item)) };
}
export const removeContainer = (host: DockerHost, id: number): DockerHost =>
  ({ ...host, lost: host.containers.some((item) => item.id === id && item.file), containers: host.containers.filter((item) => item.id !== id) });
