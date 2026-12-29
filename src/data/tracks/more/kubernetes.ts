import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const kubernetesMore: Lesson[] = [
  {
    slug: "the-api-and-kubectl",
    title: "The API and kubectl",
    summary: "Work with objects, namespaces, contexts, labels and annotations, and see how the parts of a cluster cooperate.",
    level: "beginner",
    minutes: 8,
    body: [
      text("Everything in Kubernetes is an object that you describe in a file and send to one central interface, the API server. Learn how to read objects, and new kinds stop being frightening."),
      heading("Who does what"),
      list(
        "API server: the only door. It checks each request and stores objects.",
        "etcd: the database behind it. Losing it means losing the cluster's memory, so back it up.",
        "Scheduler: picks a machine for each new pod.",
        "Controllers: loops that compare what should be with what is, and act on the difference.",
        "Kubelet: runs on each machine, called a node, and starts the containers.",
        "Kube-proxy or a network plug-in: directs traffic for services.",
      ),
      code("Every object has the same frame", `
apiVersion: v1          # which part of the API
kind: Pod               # what it is
metadata:
  name: hello
  namespace: shop
  labels: { app: hello, tier: web }
spec:                   # what you want
  containers:
    - name: hello
      image: registry.example.com/hello:1.0`),
      heading("Commands for every kind"),
      code("Learn these eight", `
kubectl get pods -o wide
kubectl describe pod hello          # details, and recent events at the end
kubectl apply -f hello.yaml         # create or update
kubectl diff -f hello.yaml          # what would change?
kubectl delete -f hello.yaml
kubectl explain pod.spec.containers # the documentation, in your terminal
kubectl port-forward pod/hello 8080:8080
kubectl api-resources               # every kind this cluster knows`),
      text("`apply` with files is the declarative way. The files are the truth and live in Git. `kubectl create deployment` is quick for a test, but nobody can see later what was done."),
      heading("Namespaces"),
      text("A namespace divides a cluster, for example by team. Names must be unique only inside one. Rights and quotas can be set for each. It is a sorting box and no strong wall: pods in different namespaces can talk to each other unless you forbid it. Deleting a namespace deletes everything in it."),
      heading("Contexts"),
      text("A context joins a cluster, a user and a default namespace. Check which one is active before you change anything."),
      code("Where am I?", `
kubectl config get-contexts
kubectl config use-context test
kubectl config set-context --current --namespace shop`),
      heading("Labels and annotations"),
      text("Labels are for selecting: `kubectl get pods -l app=hello,tier!=db`. Services and Deployments find their pods this way, so changing a label can take a pod out of service. That is handy for examining a sick one. Annotations hold notes for people and tools and cannot be used for selecting."),
      note("Getting a cluster to practise on is easy: minikube, kind or the one inside Docker Desktop. For real work, a managed cluster from a cloud provider spares you the care of the control plane."),
    ],
    check: {
      question: "Which part decides on which node a new pod runs?",
      options: ["etcd", "The scheduler", "The kubelet", "The API server"],
      answer: 1,
      why: "The scheduler compares what the pod asks for with what the nodes have free.",
    },
  },
  {
    slug: "services-ingress-and-names",
    title: "Services, ingress and names",
    summary: "Give changing pods a stable address, bring in traffic from outside, and find the fault when a name does not resolve.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Pods come and go, and each new one has another address. A Service gives a group of them one name and one address that stay."),
      heading("Types of Service"),
      list(
        "ClusterIP: reachable only inside the cluster. The default.",
        "NodePort: opens the same port on every node, between 30000 and 32767.",
        "LoadBalancer: asks the cloud for a public load balancer. Each one costs money.",
        "ExternalName: only a DNS alias for something outside.",
        "Headless (`clusterIP: None`): no common address. DNS returns the pods themselves, which databases often need.",
      ),
      text("Behind a Service stands a list of ready pods, the EndpointSlice. A pod that fails its readiness probe leaves the list."),
      heading("Names"),
      text("The cluster has its own DNS. In the same namespace, `orders` is enough. From another one, use `orders.shop`. The full name is `orders.shop.svc.cluster.local`."),
      heading("Many sites, one entrance"),
      text("An Ingress describes rules for HTTP: this host and this path lead to that Service. It does nothing alone. An ingress controller, such as Traefik or one from your cloud, must run in the cluster and carry out the rules."),
      code("Two services behind one address", `
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
  ingressClassName: public
  tls:
    - hosts: [shop.example.com]
      secretName: shop-tls
  rules:
    - host: shop.example.com
      http:
        paths:
          - { path: /api, pathType: Prefix, backend: { service: { name: orders, port: { number: 80 } } } }
          - { path: /,    pathType: Prefix, backend: { service: { name: web,    port: { number: 80 } } } }`),
      text("The Gateway API is the newer way to do the same. It separates the entrance, which a platform team owns, from the routes, which each team writes. New projects should look at it first."),
      heading("When it does not answer"),
      steps(
        "Does the Service have pods? `kubectl get endpointslices -l kubernetes.io/service-name=orders`. An empty list means that the labels do not match or no pod is ready.",
        "Does the pod itself answer? Use `kubectl port-forward` to test it directly.",
        "Is `targetPort` the port on which the program really listens?",
        "Does the name resolve? `kubectl run tmp --rm -it --image=busybox:1.36 -- nslookup orders.shop`",
        "Does a network policy block the traffic?",
        "For an Ingress: does the controller run, and what does its log say?",
      ),
      note("A Service spreads connections, not single requests. With HTTP/2 or gRPC, one long connection sticks to one pod. A service mesh or balancing in the client solves this."),
    ],
    check: {
      question: "A Service exists, but its list of endpoints is empty. What is the likely cause?",
      options: ["DNS is broken", "The selector does not match the labels of ready pods", "The Ingress is missing", "The image is too large"],
      answer: 1,
      why: "The list is built from ready pods with matching labels.",
    },
  },
  {
    slug: "settings-jobs-and-daemons",
    title: "Settings, jobs and daemons",
    summary: "Separate settings from images, run work that ends, run one pod on every node, and add helper containers.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("A Deployment suits web services that run for ever. Other work has other needs, and the same image must run with different settings in test and production."),
      heading("ConfigMap and Secret"),
      code("As a variable and as a file", `
apiVersion: v1
kind: ConfigMap
metadata: { name: shop-config }
data:
  LOG_LEVEL: info
  application.yml: |
    shop:
      currency: INR
---
# inside the pod template
containers:
  - name: shop
    image: registry.example.com/shop:1.4
    envFrom:
      - configMapRef: { name: shop-config }
    volumeMounts:
      - { name: files, mountPath: /config }
volumes:
  - name: files
    configMap: { name: shop-config }`),
      text("Mounted files are updated after a minute or so. Variables are not, so the pods must be restarted: `kubectl rollout restart deployment/shop`. A better habit is a new name for each change, such as `shop-config-v2`, because then a rollback also brings back the old settings."),
      text("A Secret looks the same, but its values are only encoded with base64, which anyone can reverse. Turn on encryption in etcd, limit who may read secrets, and do not put them into Git unencrypted. An external secret store can hand them to the cluster."),
      heading("Work that ends"),
      code("Every night at two", `
apiVersion: batch/v1
kind: CronJob
metadata: { name: nightly-report }
spec:
  schedule: "0 2 * * *"
  timeZone: "Asia/Kolkata"
  concurrencyPolicy: Forbid         # do not start while the last one runs
  jobTemplate:
    spec:
      backoffLimit: 3               # tries before giving up
      ttlSecondsAfterFinished: 86400
      template:
        spec:
          restartPolicy: Never
          containers:
            - { name: report, image: registry.example.com/report:2.1 }`),
      text("A Job runs pods until enough of them succeed. `completions` says how many are needed and `parallelism` how many run at once. Workers that read from a queue are one common pattern. A job can run twice in rare cases, so make it safe to repeat."),
      heading("One on each node"),
      text("A DaemonSet places one pod on every node, or on those with a certain label. Collecting logs and measuring nodes are typical uses. New nodes get theirs automatically."),
      heading("What a Deployment really does"),
      text("A Deployment creates a ReplicaSet for each version, and that keeps the wanted number of pods alive. During an update, the new set grows while the old one shrinks. `maxSurge` says how many extra pods may exist, and `maxUnavailable` how many may be missing. The strategy `Recreate` stops everything first, for programs that cannot run in two versions at once."),
      heading("Helpers in the same pod"),
      list(
        "Init containers run one after another before the main one, for example to wait for a database.",
        "A sidecar runs beside it, for example to renew certificates. Containers of a pod share the address and can share a volume.",
      ),
      text("Put two containers in one pod only if they cannot work on different machines. A website and its database do not belong together, because they scale differently."),
    ],
    check: {
      question: "Is base64 in a Secret a protection?",
      options: ["Yes, it is encryption", "No, anyone can decode it", "Only for short values", "Only in the default namespace"],
      answer: 1,
      why: "Base64 is just another way to write the same bytes. Protection comes from access rules and encryption.",
    },
  },
  {
    slug: "storage-and-stateful-sets",
    title: "Storage and stateful sets",
    summary: "Request disks that outlive pods, and understand what StatefulSets add for databases and why they stay difficult.",
    level: "advanced",
    minutes: 7,
    body: [
      text("Files inside a container disappear with it. For anything worth keeping, a pod needs storage from outside."),
      heading("Three objects"),
      list(
        "PersistentVolume (PV): a piece of real storage, such as a cloud disk.",
        "PersistentVolumeClaim (PVC): a request: 20 GB, please. The pod refers to this.",
        "StorageClass: a kind of storage, such as fast or cheap, with the program that creates it on demand.",
      ),
      code("Ask, then use", `
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: uploads }
spec:
  accessModes: [ReadWriteOnce]
  storageClassName: fast
  resources: { requests: { storage: 20Gi } }
---
# in the pod
volumes:
  - name: uploads
    persistentVolumeClaim: { claimName: uploads }`),
      list(
        "`ReadWriteOnce`: writable from one node. Most cloud disks.",
        "`ReadWriteMany`: writable from many nodes. Needs a network filesystem.",
        "`ReadOnlyMany`: readable from many nodes.",
      ),
      text("The reclaim policy decides what happens when the claim is deleted. `Delete`, common with cloud disks, also removes the data. `Retain` keeps it for a person to handle. Storage systems connect through a standard called the Container Storage Interface, CSI."),
      heading("Pods with an identity"),
      text("The pods of a Deployment are interchangeable. A database copy is not, because each has its own data. A StatefulSet gives each pod:"),
      list(
        "a fixed name: `db-0`, `db-1`, `db-2`,",
        "its own claim, made from a template, to which it always returns,",
        "its own DNS name through a headless Service: `db-0.db.shop.svc.cluster.local`,",
        "an order: started one after the other, and stopped in reverse.",
      ),
      text("Claims are not deleted when you scale down, so that no data is lost by accident. Check for old ones, since they cost money."),
      heading("Should your database run here?"),
      text("A StatefulSet keeps names and disks. It knows nothing about choosing a new main copy, backups or upgrades. An operator is a program that knows these things for one product, and it extends Kubernetes with objects such as `PostgresCluster`. Without one, a managed database outside the cluster is the calmer choice."),
      text("To make an outside database look like a service inside, create an `ExternalName` Service. Test and production can then use the same name."),
      heading("Extending Kubernetes"),
      text("A custom resource definition, CRD, teaches the API a new kind of object, and a controller acts on it. Admission webhooks can check or change every object before it is stored. Many tools you install work this way."),
      note("Restore a backup into a second namespace once a month. A backup that nobody has ever restored is only a hope."),
    ],
    check: {
      question: "What does a StatefulSet give each pod that a Deployment does not?",
      options: ["More memory", "A fixed name and its own storage", "Automatic backups", "A public address"],
      answer: 1,
      why: "`db-1` keeps its name and gets the same disk again after a restart.",
    },
  },
  {
    slug: "securing-a-cluster",
    title: "Securing a cluster",
    summary: "Control who may do what, restrict pods and their traffic, and manage applications for several environments in Git.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Whoever controls the API controls everything in the cluster. Each request passes three gates: who are you, may you do this, and is the object acceptable?"),
      heading("Rights"),
      text("Role-based access control, RBAC, joins people and programs with permissions. A Role lists actions in one namespace, and a RoleBinding gives it to someone. ClusterRole and ClusterRoleBinding do so for the whole cluster. There are only permissions, no denials."),
      code("Reading pods in one namespace", `
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: pod-reader, namespace: shop }
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: support-reads-pods, namespace: shop }
subjects:
  - { kind: Group, name: support, apiGroup: rbac.authorization.k8s.io }
roleRef: { kind: Role, name: pod-reader, apiGroup: rbac.authorization.k8s.io }`),
      text("Test it with `kubectl auth can-i delete pods --as=asha --as-group=support -n shop`. Someone who may create pods can often read every secret in that namespace, so treat this right as a strong one."),
      text("Programs use service accounts. Give each application its own, and set `automountServiceAccountToken: false` for those that never call the API."),
      heading("What could go wrong?"),
      list(
        "Pretending to be someone: use short-lived tokens and TLS between all parts.",
        "Changing things: restrict access to etcd and to the registry, and sign images.",
        "Denying it later: keep the audit log somewhere else.",
        "Reading secrets: encrypt them and limit who can read them.",
        "Blocking the cluster: set quotas and limits for each namespace, and several control plane nodes.",
        "Gaining more rights: forbid root and privileged pods.",
      ),
      heading("Strict pods"),
      code("Label the namespace, and set this in the pod", `
kubectl label namespace shop pod-security.kubernetes.io/enforce=restricted

securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities: { drop: ["ALL"] }
  seccompProfile: { type: RuntimeDefault }`),
      heading("Who may talk to whom"),
      text("By default, every pod can reach every other one. A NetworkPolicy changes that, if the network plug-in supports it. Begin by refusing all incoming traffic in a namespace. Then allow one path at a time."),
      heading("The same application, several places"),
      list(
        "Keep all files in Git and let a tool such as Argo CD or Flux apply them. Changes then have a review and a history.",
        "Helm fills templates with values and handles versions of a package. Kustomize adds small patches for each environment on top of a common base.",
        "Move the same version through the stages. Bring it to one region first, watch, and then go on to the next.",
        "Hide unfinished features behind a switch, so that releasing and turning on are separate.",
      ),
      note("Update the cluster regularly. Each version is supported for about a year, and old API versions are removed. Check your files against the next version before you upgrade."),
    ],
    check: {
      question: "Does RBAC know rules that deny something?",
      options: ["Yes, and they win", "No, only permissions exist", "Only in ClusterRoles", "Only for groups"],
      answer: 1,
      why: "What no rule allows is refused. To take a right away, remove the binding that gives it.",
    },
  },
];
