import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const kubernetesDetail: Lesson[] = [
  {
    slug: "workloads-in-detail",
    title: "Workloads in detail",
    summary: "Write complete Deployments, control updates and scaling, use helper containers, and know every status a Pod can show.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Every object has the same four parts: `apiVersion`, `kind`, `metadata`, `spec`. The cluster adds `status`."),
      heading("A thorough Deployment"),
      code("With the important fields", `
apiVersion: apps/v1
kind: Deployment
metadata: { name: shop }
spec:
  replicas: 4
  revisionHistoryLimit: 5
  progressDeadlineSeconds: 300
  minReadySeconds: 10
  strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
  selector: { matchLabels: { app: shop } }
  template:
    metadata: { labels: { app: shop } }
    spec:
      terminationGracePeriodSeconds: 40
      topologySpreadConstraints:
        - { maxSkew: 1, topologyKey: topology.kubernetes.io/zone, whenUnsatisfiable: ScheduleAnyway, labelSelector: { matchLabels: { app: shop } } }
      containers:
        - name: shop
          image: registry.example.com/shop:1.4
          resources: { requests: { cpu: 250m, memory: 512Mi }, limits: { memory: 512Mi } }
          readinessProbe: { httpGet: { path: /ready, port: 8080 } }`),
      list(
        "`maxSurge` more than wanted, `maxUnavailable` fewer. `Recreate` stops all first.",
        "`kubectl rollout status`, `history`, `undo --to-revision=3`, `pause`, `restart`.",
        "A Deployment makes a ReplicaSet for each version, and that makes Pods. Labels connect them. Remove a label from a sick Pod, and it stays for examination while a new one takes its place.",
      ),
      heading("Several containers in one Pod"),
      list(
        "Init containers run first, one after the other, for example to wait or to prepare files.",
        "A sidecar runs beside it: an init container with `restartPolicy: Always` starts first and stops last.",
        "They share address and volumes. Do not put things together that scale separately.",
      ),
      heading("Changing numbers"),
      list(
        "The horizontal autoscaler: `wanted = current * measured / target`, rounded up. It needs requests and a metrics service. Own metrics and queue lengths are possible (KEDA).",
        "The vertical one adjusts requests. The cluster autoscaler adds machines when Pods find no place.",
        "A disruption budget says how many must stay during maintenance.",
      ),
      heading("Where does it run?"),
      text("`nodeSelector`, affinity (attract), anti-affinity (keep apart), taints on machines with tolerations on Pods. `kubectl cordon`, `drain`, `uncordon` for maintenance. Priorities decide who gives way."),
      text("Classes of quality: guaranteed (requests equal limits), burstable, best effort. When memory runs out, the last go first."),
      heading("Jobs"),
      text("`completions`, `parallelism`, `backoffLimit`, `ttlSecondsAfterFinished`. A CronJob has `schedule`, `timeZone`, `concurrencyPolicy: Forbid`."),
      heading("Reading a status"),
      list(
        "`Pending`: no place, or a volume is missing. `ContainerCreating`: image, volume or network.",
        "`ImagePullBackOff`: name, tag or login. `CrashLoopBackOff`: it ends again and again, so `kubectl logs --previous`.",
        "`CreateContainerConfigError`: a ConfigMap or Secret is missing. `OOMKilled`, `Evicted`, `Terminating` with a finalizer that nobody handles.",
      ),
      code("Tools", `
kubectl describe pod X
kubectl get events --sort-by=.lastTimestamp
kubectl debug -it X --image=busybox --target=shop
kubectl explain deployment.spec.strategy
kubectl diff -f app.yaml`),
    ],
    check: {
      question: "4 Pods, measured CPU 90 %, target 60 %. How many does the autoscaler want?",
      options: ["4", "5", "6", "8"],
      answer: 2,
      why: "4 * 90 / 60 = 6.",
    },
  },
  {
    slug: "storage-network-and-access-in-detail",
    title: "Storage, network and access in detail",
    summary: "Choose volumes, headless services, routes with certificates, and exact rights for people and programs.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Three areas cause most questions after the first Deployment."),
      heading("Storage"),
      list(
        "The claim asks, the class creates, the volume is the real thing.",
        "Access: `ReadWriteOnce` (one machine), `ReadWriteOncePod` (one Pod), `ReadOnlyMany`, `ReadWriteMany` (needs a shared filesystem).",
        "`reclaimPolicy`: `Delete` or `Retain`. `volumeBindingMode: WaitForFirstConsumer` waits until the Pod's zone is known. `allowVolumeExpansion` allows growing.",
        "Snapshots exist as objects too. Drivers follow a common interface (CSI).",
        "Others: `emptyDir` lives as long as the Pod, `hostPath` is risky, `projected` joins several sources.",
        "ConfigMaps as files are updated after a while. As environment variables, only at the next start. `immutable: true` protects them. A Secret is only encoded in Base64, so encrypt the cluster's store and limit reading.",
      ),
      text("A StatefulSet gives fixed names `db-0`, `db-1`, a claim for each, and starts in order. With a headless service (`clusterIP: None`), each has its own name: `db-0.db.shop.svc.cluster.local`."),
      heading("Network"),
      list(
        "Each Pod has an address, and all reach each other without translation. A plug-in does it (CNI).",
        "A Service has a fixed address, and rules on every machine lead to ready Pods, listed in EndpointSlices.",
        "`ClusterIP`, `NodePort` (30000 to 32767), `LoadBalancer`, `ExternalName`.",
        "An Ingress needs a controller. Types of path: `Prefix` and `Exact`. The Gateway API is its successor, with separate objects for the entrance and the routes.",
        "Certificates: cert-manager requests and renews them by itself, for example at Let's Encrypt.",
        "Network policies: without any, everything is allowed. As soon as one selects a Pod, only what is listed is. Remember DNS on port 53.",
        "A service mesh adds encryption, retries and measurements between services, through sidecars or per machine. It costs work and resources.",
      ),
      heading("The way of a request to the API"),
      text("Who are you (certificate, token, external login)? May you (RBAC)? Admission: change it, then check it. Then store it."),
      code("Only read Pods in one namespace", `
kind: Role
apiVersion: rbac.authorization.k8s.io/v1
metadata: { namespace: shop, name: pod-reader }
rules:
  - { apiGroups: [""], resources: ["pods", "pods/log"], verbs: ["get", "list", "watch"] }
---
kind: RoleBinding
apiVersion: rbac.authorization.k8s.io/v1
metadata: { namespace: shop, name: read }
subjects: [{ kind: ServiceAccount, name: helper, namespace: shop }]
roleRef: { kind: Role, name: pod-reader, apiGroup: rbac.authorization.k8s.io }`),
      list(
        "`ClusterRole` for everywhere. Rights only add up, and there is no \"deny\".",
        "`kubectl auth can-i delete pods --as=system:serviceaccount:shop:helper -n shop`.",
        "Whoever may create Pods can read all Secrets of the namespace.",
        "`automountServiceAccountToken: false` if a Pod does not call the API.",
      ),
      heading("Threats, one by one"),
      text("Pretending to be another, changing, denying, spying, blocking, gaining rights. Remedies: certificates everywhere, few rights, protected and encrypted etcd, audit log, limits and quotas, and the strict Pod standard: not root, no privilege, no host access, all capabilities dropped. Scan images, sign them, separate environments by cluster and tenants at least by namespace."),
    ],
    check: {
      question: "A network policy allows only traffic to the database. The app now cannot even find the database's name. Why?",
      options: ["The Service is wrong", "Port 53 for DNS is not allowed any more", "The policy is too new", "Pods have no names"],
      answer: 1,
      why: "The name must be looked up first. Allow UDP and TCP 53 to the DNS service.",
    },
  },
  {
    slug: "building-and-extending-clusters",
    title: "Building and extending clusters",
    summary: "Set up a cluster, back it up, package applications with Helm, and add your own kinds of objects.",
    level: "advanced",
    minutes: 11,
    body: [
      text("You will rarely build a cluster by hand, but knowing how explains its behaviour."),
      heading("Set one up"),
      list(
        "For learning: `kind`, `minikube`, or the one in Docker Desktop.",
        "Managed: the provider looks after the control plane, and you after machines and applications.",
        "By hand with kubeadm:",
      ),
      code("The main steps", `
kubeadm init --pod-network-cidr=10.244.0.0/16
kubectl apply -f network-plugin.yaml
kubeadm join 10.0.0.5:6443 --token ... --discovery-token-ca-cert-hash sha256:...`),
      text("Three control machines survive one failure. Save etcd: `etcdctl snapshot save`. Update one minor version at a time, first the control plane, then machine by machine. Look for removed API versions before."),
      text("What runs where: API server, scheduler, controllers, etcd above. On each machine: kubelet, a container runtime, and usually kube-proxy."),
      text("Everything works by control loops: look at the wish, look at reality, take one step. If you delete a Pod, the loop makes a new one."),
      heading("Helm and Kustomize"),
      code("A chart", `
shop/Chart.yaml  values.yaml  templates/deployment.yaml
replicas: {{ .Values.replicas }}
helm upgrade --install shop ./shop -f prod.yaml --rollback-on-failure
helm rollback shop 3
helm template ./shop | kubectl diff -f -`),
      text("`--rollback-on-failure` goes back to the last working release when the new one does not start. In Helm 3 this option is called `--atomic`."),
      text("Kustomize needs no templates: a base and small patches for each environment, `kubectl apply -k overlays/prod`."),
      heading("Own kinds of objects"),
      list(
        "A CustomResourceDefinition teaches the API a new word, such as `Backup`, with a schema for checking. Finalizers let you clean up before deletion.",
        "A controller watches these objects and acts. Together this is an operator, for example for databases: install, save, repair.",
        "Write one only if no existing one fits. Libraries such as Kubebuilder or the Java Operator SDK help. The loop must be safe to run again and again.",
        "Admission webhooks may change or refuse objects. If yours does not answer, nothing can be created, so set `failurePolicy` and a time limit thoughtfully. Many rules can be written without a server, with CEL expressions.",
      ),
      text("From a program: use a client library, watch for changes and do not ask every second, and run with a ServiceAccount."),
      heading("Example: a complete application"),
      text("Web page, API and database: a Deployment and Service for each of the first two, a StatefulSet for the third, a ConfigMap for settings, a Secret for the password, an Ingress in front, an autoscaler for the API, and a network policy that lets only the API reach the database. Order does not matter, because the loops try again."),
      heading("Keep order"),
      text("One folder per application in Git, a tool such as Argo CD that compares cluster and Git, common labels (`app.kubernetes.io/name`, `version`), several clusters by region or stage, quotas for each team, and logs and metrics outside the cluster."),
      note("Treat a cluster as something you can create anew. If that is frightening, something is not in Git yet."),
    ],
    check: {
      question: "What does an operator do?",
      options: ["Draws dashboards", "Watches its own kind of objects and brings reality in line with them", "Replaces Helm", "Trains people"],
      answer: 1,
      why: "It is a control loop with knowledge about one application.",
    },
  },
  {
    slug: "pod-patterns-and-a-cluster-by-hand",
    title: "Pod patterns and a cluster by hand",
    summary: "Helpers beside your container, safe maintenance, facts about the pod itself, and building a small cluster with kubeadm.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Two containers in one pod share network and volumes. This allows some clean patterns."),
      heading("Four roles of a second container"),
      list(
        "Init container: runs before the others and ends, for example to wait for a database or prepare files.",
        "Sidecar: adds something beside the main one, such as fetching new content or sending logs. A container under `initContainers` with `restartPolicy: Always` starts first and stops last.",
        "Ambassador: stands between your program and the outside. The program talks only to `localhost`, and the ambassador finds the right server.",
        "Adapter: turns the output into a common form, for example your numbers into the format of Prometheus.",
      ),
      text("If the two could live on different nodes, they should be two pods."),
      heading("Facts about yourself"),
      text("The downward API gives a container information about its own pod."),
      code("Name and limits as variables", `
env:
  - name: POD_NAME
    valueFrom: { fieldRef: { fieldPath: metadata.name } }
  - name: MEMORY_LIMIT
    valueFrom: { resourceFieldRef: { resource: limits.memory } }`),
      heading("Maintenance without a gap"),
      text("`kubectl drain node3 --ignore-daemonsets` moves the pods away, and `kubectl uncordon node3` opens the node again. A PodDisruptionBudget protects you:"),
      code("At least two must stay", `
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: shop }
spec:
  minAvailable: 2
  selector: { matchLabels: { app: shop } }`),
      text("It holds for planned work only, not when a machine dies."),
      heading("Services without a selector"),
      text("Give an old database outside the cluster a name inside: a Service of type `ExternalName`, or a Service without a selector with an EndpointSlice that you write yourself. When the database moves in, only this changes."),
      heading("Your own cluster"),
      code("With kubeadm, on three Linux machines", `
# on all: containerd, kubeadm, kubelet, kubectl; swap off
sudo kubeadm init --pod-network-cidr=10.244.0.0/16      # on the first
kubectl apply -f <the manifest of a network plugin, such as Flannel or Cilium>
sudo kubeadm join ...                                   # the printed line, on the others
kubectl get nodes`),
      text("Without a network plugin, the nodes stay `NotReady`. A pod network such as Flannel gives each node a range and packs the traffic between them into VXLAN. For learning, kind, minikube or k3s are quicker. For work, a managed cluster (EKS, GKE, AKS) saves you the control plane."),
      heading("Threats, by letters"),
      list(
        "Spoofing: pretending to be somebody. Answer: TLS between all parts, short-lived tokens for service accounts.",
        "Tampering: changing data. Answer: read-only filesystems, signed images.",
        "Repudiation: \"it was not me\". Answer: audit logs.",
        "Information disclosure: reading secrets. Answer: encrypt etcd, few rights.",
        "Denial of service. Answer: limits and quotas.",
        "Elevation of privilege: gaining rights. Answer: no root, no extra capabilities, seccomp, SELinux or AppArmor.",
      ),
      text("Admission controllers check every object before it is stored. Tools such as Gatekeeper or Kyverno let you write your own rules, and Pod Security Standards bring three ready levels."),
    ],
    check: {
      question: "Your program must reach a database that has a different address in each environment. Which pattern hides this?",
      options: ["Adapter", "Ambassador", "Init container", "DaemonSet"],
      answer: 1,
      why: "The program always talks to `localhost`, and the ambassador knows the way.",
    },
  },
];
