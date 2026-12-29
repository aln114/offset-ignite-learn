For Kubernetes 1.38. Every example was checked by a real API server. Put one into a file, and run `kubectl apply -f file.yaml`. The commands are on the sheet kubectl.

## How a file is built

```yaml The four parts that almost every file has
apiVersion: apps/v1        # which part of Kubernetes, and which version
kind: Deployment           # what it is
metadata:                  # its name, and notes about it
  name: web
  namespace: shop
  labels:
    app: web
spec:                      # what you want
  replicas: 2
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: nginx:1.30
```

| Kind | `apiVersion` |
| Pod, Service, ConfigMap, Secret, Namespace, PersistentVolumeClaim, ServiceAccount | `v1` |
| Deployment, ReplicaSet, StatefulSet, DaemonSet | `apps/v1` |
| Job, CronJob | `batch/v1` |
| Ingress, NetworkPolicy | `networking.k8s.io/v1` |
| Gateway, HTTPRoute | `gateway.networking.k8s.io/v1` |
| HorizontalPodAutoscaler | `autoscaling/v2` |
| PodDisruptionBudget | `policy/v1` |
| Role, ClusterRole and their bindings | `rbac.authorization.k8s.io/v1` |

- Two spaces for each step. No tabs.
- `---` alone on a line separates two objects in one file.
- Put quotes around `"yes"`, `"no"`, `"on"` and numbers that are meant as text, such as `"8080"` in variables.
- `kubectl explain deployment.spec` shows every field.

### What you want, and what there is

You write `spec`. Kubernetes writes `status`: how many pods are ready, and what went wrong. Look at both with `kubectl get deployment web -o yaml`. A controller compares the two again and again until they fit.

### Labels, selectors and annotations

| Word | For | Example |
| Label | A note by which things are found | `app: web` |
| Selector | Finds everything with this label | `matchLabels:` with `app: web` below it |
| Annotation | A note for people and tools. Selectors do not see it | `example.com/team: shop` |

::: flow | How the most important kinds belong together.
i 0,0 box Gateway or Ingress
s 1,0 box Service
p 2,0 strong Pods
d 2,1 box Deployment makes pods
c 3,0 box ConfigMap and Secret
v 3,1 db Volume (PVC)
i > s
s > p
d > p
c > p
v > p
:::

### A place for your things

```yaml Namespace
apiVersion: v1
kind: Namespace
metadata:
  name: shop
```

All other examples stand in the namespace `shop`. If you leave out `namespace:`, it is the one that you chose with kubectl.

## Run a program

### Pod

One box with your program. You rarely make it yourself, because nobody replaces it when it is gone. Take a Deployment.

::: flow | Inside a pod. All containers have the same address, so they reach each other at localhost. They can share a folder.
a 0,0 strong Your program
b 2,0 box Sidecar
c 1,0 db Shared volume
a > c
b > c
:::

```yaml Pod
apiVersion: v1
kind: Pod
metadata:
  name: my-pod
  labels:
    app: my-app
spec:
  containers:
    - name: web
      image: nginx:1.30
      ports:
        - containerPort: 80
```

```yaml ReplicaSet: a number of equal pods. A Deployment makes it for you
apiVersion: apps/v1
kind: ReplicaSet
metadata:
  name: my-replicas
spec:
  replicas: 3
  selector:
    matchLabels:
      app: my-app
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
        - name: web
          image: nginx:1.30
```

| `restartPolicy` | When a container ends |
| `Always` | It starts again, always. The usual one, and the only one for a Deployment |
| `OnFailure` | It starts again only after an error. For jobs |
| `Never` | It stays as it is. For jobs, and for a try |

When it fails again and again, Kubernetes waits longer each time, up to five minutes. This is `CrashLoopBackOff`.

### Deployment

| | ReplicaSet | Deployment |
| Keeps the number of pods | yes | yes, with a ReplicaSet |
| New version step by step | no | yes |
| Back to the old version | no | yes |
| You write it yourself | hardly ever | yes |

Keeps the number of pods, and renews them step by step. This one has everything that a real program should have.

```yaml Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
  namespace: shop
spec:
  replicas: 3
  selector:
    matchLabels:
      app: shop                      # must be the same as below
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1                    # one more than needed, for a moment
      maxUnavailable: 0              # never fewer than needed
  template:
    metadata:
      labels:
        app: shop
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: shop
          image: registry.example.com/shop:1.0
          ports:
            - name: http
              containerPort: 8080
          env:
            - name: LOG_LEVEL
              value: info
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: shop-secret
                  key: password
          envFrom:
            - configMapRef:
                name: shop-config    # all keys as variables
          resources:
            requests:                # this much is kept free for it
              cpu: 250m
              memory: 256Mi
            limits:                  # more than this kills it
              memory: 512Mi
          startupProbe:              # is it up? 30 times 5 seconds
            httpGet:
              path: /health
              port: http
            periodSeconds: 5
            failureThreshold: 30
          readinessProbe:            # may it get requests?
            httpGet:
              path: /ready
              port: http
            periodSeconds: 5
          livenessProbe:             # is it stuck? Then start it again
            httpGet:
              path: /health
              port: http
            periodSeconds: 10
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: tmp
              mountPath: /tmp
      volumes:
        - name: tmp
          emptyDir: {}
```

| `strategy` | What happens | Good for |
| `RollingUpdate` | New pods come, old ones go, a few at a time. Both versions run for a while | Nearly everything |
| `Recreate` | First all old ones stop, then the new ones start. For a moment nobody answers | Programs of which two versions must never run together |

```yaml Deployment: first stop everything, then start
apiVersion: apps/v1
kind: Deployment
metadata:
  name: one-at-a-time
  namespace: shop
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: one-at-a-time
  template:
    metadata:
      labels:
        app: one-at-a-time
    spec:
      containers:
        - name: web
          image: nginx:1.30
```

| Check | Fails, then |
| `startupProbe` | The container starts again. Until it works once, the other two wait |
| `readinessProbe` | The pod gets no requests |
| `livenessProbe` | The container starts again. So never ask the database here |

::: flow | The startup check protects a slow start. After it, the other two run again and again, side by side.
a 0,0 box Container starts
b 1,0 box Startup check
c 2,0 box Readiness check
d 3,0 strong Gets requests
e 2,1 box Liveness check
f 1,1 soft Start again
a > b
b > c : up
c > d : ready
b > e
e ..> f : fails
f ..> a
:::

- Ask two different addresses. "I am alive" and "I am ready for work" are not the same.
- Give it time. A check that is too strict stops programs that are only slow.
- Keep the check cheap, because it runs every few seconds.

| | `requests` | `limits` |
| Who uses it | The scheduler: it looks for a node with this much left | The node, while the container runs |
| More processor time | Allowed, if some is left | The container is slowed down, but not stopped |
| More memory | Allowed, if some is left | The container is killed: `OOMKilled` |

| Number | Means |
| `cpu: 500m` | Half a processor. `1000m` is one |
| `memory: 256Mi` | 256 mebibytes. `Gi` is 1024 times as much |

### A clean end

::: flow | What happens when a pod is deleted. The 30 seconds count from the beginning, with the first step in them.
a 0,0 start Delete
b 1,0 box preStop runs
c 2,0 strong SIGTERM: please stop
d 3,0 box Up to 30 seconds
e 4,0 end SIGKILL
a > b
b > c
c > d
d > e : still there
:::

```yaml Time to finish the last requests
apiVersion: v1
kind: Pod
metadata:
  name: polite
  namespace: shop
spec:
  terminationGracePeriodSeconds: 45  # 30 if you say nothing
  containers:
    - name: web
      image: nginx:1.30
      lifecycle:
        postStart:                   # right after the start
          exec:
            command: ["sh", "-c", "echo started > /tmp/started"]
        preStop:                     # before SIGTERM
          sleep:
            seconds: 5
```

While the pod stops, the Service stops sending requests to it. Both begin at the same moment, so a few late requests can still arrive. The five seconds in `preStop` catch them.

> Kubernetes does not wait for `postStart` before the program begins. For work that must be done first, use an init container.

### Something before, and something beside

```yaml Init container: runs first, and must finish
apiVersion: v1
kind: Pod
metadata:
  name: with-init
spec:
  initContainers:
    - name: wait-for-db
      image: busybox:1.37
      command: ["sh", "-c", "until nc -z db 5432; do sleep 2; done"]
  containers:
    - name: web
      image: nginx:1.30
```

```yaml Sidecar: starts before the program, and stays
apiVersion: v1
kind: Pod
metadata:
  name: with-sidecar
spec:
  initContainers:
    - name: log-reader
      image: busybox:1.37
      restartPolicy: Always          # this makes it a sidecar
      command: ["sh", "-c", "tail -F /logs/app.log"]
      volumeMounts:
        - name: logs
          mountPath: /logs
  containers:
    - name: app
      image: busybox:1.37
      command: ["sh", "-c", "while true; do date >> /logs/app.log; sleep 5; done"]
      volumeMounts:
        - name: logs
          mountPath: /logs
  volumes:
    - name: logs
      emptyDir: {}
```

### On every node, and with fixed names

```yaml DaemonSet: one pod on each node
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: agent
spec:
  selector:
    matchLabels:
      app: agent
  template:
    metadata:
      labels:
        app: agent
    spec:
      containers:
        - name: agent
          image: busybox:1.37
          command: ["sleep", "infinity"]
```

```yaml StatefulSet: db-0, db-1, each with its own disk
apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None                    # gives db-0.db its own name
  selector:
    app: db
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db
  replicas: 2
  selector:
    matchLabels:
      app: db
  template:
    metadata:
      labels:
        app: db
    spec:
      containers:
        - name: postgres
          image: postgres:18
          env:
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: shop-secret
                  key: password
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 10Gi
```

> These are two separate databases. A StatefulSet does not copy data between them. For that, use an operator for your database.

### Once, or by the clock

```yaml Job
apiVersion: batch/v1
kind: Job
metadata:
  name: my-job
spec:
  backoffLimit: 3                    # try again three times
  ttlSecondsAfterFinished: 3600      # then clean up
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: job
          image: busybox:1.37
          command: ["echo", "Hello"]
```

```yaml CronJob
apiVersion: batch/v1
kind: CronJob
metadata:
  name: my-cronjob
spec:
  schedule: "0 6 * * *"              # every day at 6
  timeZone: Europe/Berlin
  concurrencyPolicy: Forbid          # never two at once
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: job
              image: busybox:1.37
              command: ["echo", "Good morning"]
```

### Which of them do I need?

| Kind | For | Names of the pods | Runs |
| `Deployment` | A website or an API. All pods are equal | By chance | Always |
| `StatefulSet` | A database, Kafka | Fixed: `db-0`, `db-1`, each with its own disk | Always, started one after the other |
| `DaemonSet` | A program for each node, such as one that collects logs | By chance | Always, one on each node that fits |
| `Job` | One task, such as changing the tables | By chance | Until it is done |
| `CronJob` | A task by the clock, such as a nightly backup | By chance | Makes a new Job each time |

## Reach a program

Every pod has its own address, and pods can talk to each other directly. But a new pod gets a new address. So put a Service in front. Its name and address stay the same.

::: flow | The Service finds the pods by their label and shares the requests between those that are ready.
a 0,1 box Other program
b 1,1 strong Service: shop
c 2,0 box Pod 10.0.1.4
d 2,1 box Pod 10.0.2.7
e 2,2 box Pod 10.0.3.2
a > b : port 80
b > c
b > d
b > e
:::

~ `port` :: The port of the Service. Others call this one
~ `targetPort` :: The port on which your program listens in the container. If it is wrong, nobody answers. nginx listens on 80, many Java programs on 8080
~ `nodePort` :: The port on every node, only for `NodePort` and `LoadBalancer`

| Type of Service | From where |
| `ClusterIP` | Only inside the cluster. The usual one |
| `NodePort` | Also from outside, on one port of every node |
| `LoadBalancer` | From outside, through a load balancer of the cloud |
| `ExternalName` | Only another name for an address outside |

```yaml Service: ClusterIP
apiVersion: v1
kind: Service
metadata:
  name: shop
  namespace: shop
spec:
  selector:
    app: shop                        # the label of the pods
  ports:
    - port: 80                       # of the service
      targetPort: http               # of the container, name or number
```

```yaml Service: NodePort
apiVersion: v1
kind: Service
metadata:
  name: shop-node
  namespace: shop
spec:
  type: NodePort
  selector:
    app: shop
  ports:
    - port: 80
      targetPort: 8080
      nodePort: 30009                # 30000 to 32767
```

```yaml Service: LoadBalancer
apiVersion: v1
kind: Service
metadata:
  name: shop-public
  namespace: shop
spec:
  type: LoadBalancer
  selector:
    app: shop
  ports:
    - port: 80
      targetPort: 8080
```

Inside the cluster, the first one is called `shop` in its own namespace, and `shop.shop` from another one. The full name is `shop.shop.svc.cluster.local`.

### Names and paths from the internet

An Ingress or a Gateway needs a program in the cluster that does the work, called a controller. The well-known ingress-nginx ended in March 2026, so choose another one. For new things, the Gateway API is the better way.

```yaml Ingress
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: shop
spec:
  ingressClassName: traefik
  tls:
    - hosts: [shop.example.com]
      secretName: shop-tls
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shop
                port:
                  number: 80
```

::: flow | One door for two programs. The path decides which Service gets the request.
a 0,0 person Internet
b 1,0 strong Controller
c 2,0 box Service: api
d 2,1 box Service: web
e 3,0 box Pods
f 3,1 box Pods
a > b : HTTPS
b > c : /api
b > d : /
c > e
d > f
:::

```yaml Ingress: two programs under one name
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: two-programs
  namespace: shop
spec:
  ingressClassName: traefik
  rules:
    - host: app.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80
```

The longest fitting path wins. The program gets the whole path, so `api` sees `/api/orders` and not `/orders`.

| | Service | Ingress or Gateway |
| Task | One fixed address for some pods | A way in from outside, by name and path |
| Understands | TCP and UDP, every program | Mostly HTTP and HTTPS |
| Needs | Nothing more | A controller, and Services behind it |

```yaml Gateway and HTTPRoute: the newer way
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: public
  namespace: shop
spec:
  gatewayClassName: traefik
  listeners:
    - name: https
      port: 443
      protocol: HTTPS
      tls:
        certificateRefs:
          - name: shop-tls
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop
  namespace: shop
spec:
  parentRefs:
    - name: public
  hostnames: ["shop.example.com"]
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /
      backendRefs:
        - name: shop
          port: 80
```

### Who may talk to whom

Without a rule, everybody may talk to everybody. As soon as one rule chooses a pod, only what a rule allows is allowed.

```yaml First close everything
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: close-all
  namespace: shop
spec:
  podSelector: {}
  policyTypes: [Ingress]
```

```yaml Then open what is needed
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: shop-to-db
  namespace: shop
spec:
  podSelector:
    matchLabels:
      app: db
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: shop
        - ipBlock:
            cidr: 192.168.1.0/24
      ports:
        - protocol: TCP
          port: 5432
```

> The network of the cluster must know these rules, for example Calico or Cilium. Otherwise, nothing happens, and there is no error.

## Settings and secrets

The same image runs in test and in production. Only the settings are different, so they stay outside the image.

| | ConfigMap | Secret |
| For | Colours, addresses, switches | Passwords, keys, certificates |
| Written as | Plain text | base64, which everybody can turn back |
| `kubectl describe` | Shows the values | Shows only their size |

::: flow | Both reach the program in the same two ways.
c 0,0 box ConfigMap
s 0,1 box Secret
p 1,0 strong Pod
v 2,0 soft Variables or files
c > p
s > p
p > v
:::

```yaml ConfigMap
apiVersion: v1
kind: ConfigMap
metadata:
  name: shop-config
  namespace: shop
data:
  COLOUR: blue
  app.properties: |
    limit=20
    language=en
```

```yaml Secret
apiVersion: v1
kind: Secret
metadata:
  name: shop-secret
  namespace: shop
type: Opaque
stringData:                          # plain text, Kubernetes encodes it
  username: shop
  password: change-me
```

> With `data:` instead of `stringData:`, the values must be in base64. That is no protection: everybody can turn it back. Do not put this file into Git.

- Let only the programs and people read Secrets that need them. Who may start pods in a namespace can also read its Secrets.
- Ask whether your cluster encrypts Secrets in etcd. By itself, Kubernetes does not. With a cloud provider, this is often a setting.

```yaml Settings as files
apiVersion: v1
kind: Pod
metadata:
  name: with-files
  namespace: shop
spec:
  containers:
    - name: app
      image: busybox:1.37
      command: ["sh", "-c", "cat /etc/config/app.properties; sleep 3600"]
      volumeMounts:
        - name: config
          mountPath: /etc/config
          readOnly: true
        - name: secret
          mountPath: /etc/secret
          readOnly: true
  volumes:
    - name: config
      configMap:
        name: shop-config
    - name: secret
      secret:
        secretName: shop-secret
```

Files change by themselves after about a minute. Variables do not, so run `kubectl rollout restart` for them.

## Keep data

| Where | A container starts again | The pod is deleted |
| In the container itself | gone | gone |
| `emptyDir` | still there | gone |
| PersistentVolumeClaim | still there | still there |

::: flow | The pod asks for a disk with a claim. A storage class makes the disk for it.
p 0,0 strong Pod
c 1,0 box Claim (PVC)
v 2,0 db Disk (PV)
s 2,1 box StorageClass
p > c : volumes
c > v : bound
s ..> v : makes
:::

```yaml PersistentVolumeClaim: I need a disk
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
  namespace: shop
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 5Gi
```

```yaml PersistentVolume: a disk by hand, only to learn
apiVersion: v1
kind: PersistentVolume
metadata:
  name: my-disk
spec:
  capacity:
    storage: 5Gi
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  hostPath:
    path: /mnt/data
```

```yaml Pod with this disk
apiVersion: v1
kind: Pod
metadata:
  name: with-disk
  namespace: shop
spec:
  containers:
    - name: app
      image: busybox:1.37
      command: ["sleep", "infinity"]
      volumeMounts:
        - name: data
          mountPath: /data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: data
```

| `accessModes` | Who may use it |
| `ReadWriteOnce` | Pods on one node |
| `ReadWriteOncePod` | Only one pod |
| `ReadOnlyMany` | Many nodes, only reading |
| `ReadWriteMany` | Many nodes. Not every storage can do this |

Mostly you write only the claim. The StorageClass then makes the disk by itself, which is called dynamic provisioning. `kubectl get storageclass` shows which ones there are, and which one is taken if you name none.

```yaml StorageClass: a kind of disk, here for Amazon EBS
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast
provisioner: ebs.csi.aws.com
parameters:
  type: gp3
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
```

| `reclaimPolicy` | When you delete the claim |
| `Delete` | The disk and its data are deleted too. Usual for disks that were made by themselves |
| `Retain` | The disk stays, and you decide. Better for important data |

> A disk is not a backup. Whoever deletes the claim may delete the data too, so keep a copy somewhere else.

## Grow, and stay available

```yaml HorizontalPodAutoscaler: more pods
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: shop
  namespace: shop
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: shop
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70     # of what it requests
```

```yaml VerticalPodAutoscaler: larger pods. Must be installed first
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: shop
  namespace: shop
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: shop
  updatePolicy:
    updateMode: "Off"                # only advice. InPlaceOrRecreate does it
```

| | Changes | When |
| HorizontalPodAutoscaler | The number of pods | The pods have much to do |
| VerticalPodAutoscaler | The size of the pods | The requests do not fit what they need |
| Cluster Autoscaler, Karpenter | The number of nodes | A pod finds no node with room |

::: flow | More pods come first. If they do not fit any more, another node follows.
m 0,0 box Metrics server
h 1,0 strong Autoscaler
d 2,0 box Deployment
p 3,0 box More pods
n 3,1 box Another node
m > h : 90 %, wanted 70 %
h > d : 4 instead of 3
d > p
p ..> n : no room
:::

> Without `requests`, the autoscaler cannot work out a percentage and does nothing. It also needs the metrics server.

> Do not let the first two act on the same measure, such as processor time. They would work against each other.

```yaml PodDisruptionBudget: never fewer than two while nodes are emptied
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: shop
  namespace: shop
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: shop
```

```yaml Spread the pods over the nodes
apiVersion: v1
kind: Pod
metadata:
  name: spread
  labels:
    app: spread
spec:
  topologySpreadConstraints:
    - maxSkew: 1
      topologyKey: kubernetes.io/hostname
      whenUnsatisfiable: ScheduleAnyway
      labelSelector:
        matchLabels:
          app: spread
  tolerations:                       # may also run on a node with this taint
    - key: gpu
      operator: Equal
      value: "true"
      effect: NoSchedule
  nodeSelector:
    kubernetes.io/os: linux
  containers:
    - name: web
      image: nginx:1.30
```

### On which node?

::: flow | How the scheduler finds a node.
a 0,0 start Pod without a node
b 1,0 box Take out nodes that do not fit
c 2,0 box Give points to the rest
d 3,0 strong Take the best
e 1,1 soft Pending
a > b
b > c : some left
c > d
b ..> e : none left
:::

| Tool | Says |
| `nodeSelector` | Only nodes with exactly this label |
| `nodeAffinity` | The same with more words: must, or would be nice |
| `podAffinity` | Near these other pods |
| `podAntiAffinity` | Not together with these other pods |
| `topologySpreadConstraints` | Evenly over nodes or zones |
| Taint on the node | Keep away, all of you |
| `tolerations` in the pod | I may go there anyway |

```yaml Must, would be nice, and not together
apiVersion: v1
kind: Pod
metadata:
  name: choosy
  labels:
    app: choosy
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:    # must
        nodeSelectorTerms:
          - matchExpressions:
              - key: kubernetes.io/arch
                operator: In
                values: [amd64, arm64]
      preferredDuringSchedulingIgnoredDuringExecution:   # would be nice
        - weight: 50
          preference:
            matchExpressions:
              - key: disk
                operator: In
                values: [ssd]
    podAntiAffinity:                                     # not two on one node
      requiredDuringSchedulingIgnoredDuringExecution:
        - topologyKey: kubernetes.io/hostname
          labelSelector:
            matchLabels:
              app: choosy
  containers:
    - name: web
      image: nginx:1.30
```

The long names mean: this counts while a node is chosen, and later changes are ignored. A pod that already runs stays where it is.

| Effect of a taint | Pods that do not tolerate it |
| `NoSchedule` | New ones do not come |
| `PreferNoSchedule` | New ones come only if there is no other place |
| `NoExecute` | New ones do not come, and running ones must go |

> A toleration only opens the door. It does not lead the pod to that node. For that, add a `nodeSelector` with a label of the node.

### Limits for a whole namespace

```yaml ResourceQuota: all together
apiVersion: v1
kind: ResourceQuota
metadata:
  name: quota
  namespace: shop
spec:
  hard:
    pods: "30"
    requests.cpu: "8"
    requests.memory: 16Gi
    limits.memory: 32Gi
```

```yaml LimitRange: for each container that says nothing
apiVersion: v1
kind: LimitRange
metadata:
  name: usual
  namespace: shop
spec:
  limits:
    - type: Container
      default:
        memory: 512Mi
      defaultRequest:
        cpu: 100m
        memory: 256Mi
```

## Who may do what (RBAC)

A role is a list of rights. A binding gives it to somebody.

::: flow | The way of each request. Every step can refuse it.
a 0,0 person Request
b 1,0 box Who are you?
c 2,0 strong May you? (RBAC)
d 3,0 box Admission: is it allowed here?
e 4,0 db Stored
x 2,1 end 401 or 403
a > b
b > c : known
c > d : yes
d > e
b ..> x : unknown
c ..> x : no
:::

::: flow | Who, how and what.
u 0,0 person User
g 0,1 person Group
s 0,2 box ServiceAccount
b 1,1 strong RoleBinding
r 2,1 box Role: list of rights
p 3,1 box Pods, services...
u > b
g > b
s > b
b > r
r > p : get, list
:::

| | In one namespace | In the whole cluster |
| List of rights | `Role` | `ClusterRole` |
| Gives them to somebody | `RoleBinding` | `ClusterRoleBinding` |

| Who | Is |
| `User` | A person. Kubernetes has no list of them: they come with a certificate or from a login such as OpenID Connect |
| `Group` | Many people together. Also from the certificate or the login |
| `ServiceAccount` | A program in the cluster. Kubernetes makes it |

- Rights only add up. No rule can forbid something.
- What a binding points to cannot be changed later. Delete the binding, and make a new one.
- A `RoleBinding` may point to a `ClusterRole`. Then its rights count only in this one namespace.

### The parts of a rule

| Part | Says | Example |
| `apiGroups` | Which part of the API. `""` is the core: pods, services, secrets | `["apps"]` |
| `resources` | Which kinds | `["pods", "pods/log"]` |
| `verbs` | What may be done | `["get", "list", "watch"]` |
| `resourceNames` | Only these objects | `["shop-config"]` |

| Verb | Command |
| `get`, `list`, `watch` | Read |
| `create` | `kubectl create`. For `pods/exec`, it opens a shell |
| `update`, `patch` | `kubectl edit`, `kubectl apply` |
| `delete`, `deletecollection` | Delete one, or many |

### An example: developers and operators

Two teams. The developers work in `dev`. The operators may look at everything, but change nothing.

```yaml 1. namespaces and accounts
apiVersion: v1
kind: Namespace
metadata:
  name: dev
---
apiVersion: v1
kind: Namespace
metadata:
  name: ops
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: dev-sa
  namespace: dev
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ops-sa
  namespace: ops
```

```yaml 2. the lists of rights
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: developer
  namespace: dev
rules:
  - apiGroups: ["", "apps"]
    resources: [pods, pods/log, services, deployments]
    verbs: [get, list, watch, create, update, patch, delete]
  - apiGroups: [""]
    resources: [configmaps]
    verbs: [get, list, create]
  - apiGroups: [""]
    resources: [pods/exec]
    verbs: [create]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: ops-viewer
rules:
  - apiGroups: [""]
    resources: [nodes, namespaces, pods, pods/log, services]
    verbs: [get, list, watch]
  - apiGroups: [apps]
    resources: [deployments, daemonsets, statefulsets]
    verbs: [get, list, watch]
  - apiGroups: [metrics.k8s.io]
    resources: [pods, nodes]
    verbs: [get, list]
```

```yaml 3. give them to somebody
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: dev-binding
  namespace: dev
subjects:
  - kind: ServiceAccount
    name: dev-sa
    namespace: dev
  - kind: Group                      # and all people of this group
    name: developers
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: developer
  apiGroup: rbac.authorization.k8s.io
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: ops-binding
subjects:
  - kind: ServiceAccount
    name: ops-sa
    namespace: ops
roleRef:
  kind: ClusterRole
  name: ops-viewer
  apiGroup: rbac.authorization.k8s.io
```

```yaml 4. a program that uses the account
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-app
  namespace: dev
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      serviceAccountName: dev-sa
      containers:
        - name: nginx
          image: nginx:1.30
```

```bash 5. check it
D=system:serviceaccount:dev:dev-sa
O=system:serviceaccount:ops:ops-sa
kubectl auth can-i list pods -n dev --as=$D             # yes
kubectl auth can-i create deployments -n dev --as=$D    # yes
kubectl auth can-i get secrets -n dev --as=$D           # no
kubectl auth can-i list nodes --as=$D                   # no
kubectl auth can-i list pods -A --as=$O                 # yes
kubectl auth can-i create deployments -n dev --as=$O    # no
```

```bash 6. clean up
kubectl delete namespace dev ops
kubectl delete clusterrolebinding ops-binding
kubectl delete clusterrole ops-viewer
```

> Who may create pods can use every Secret and every ServiceAccount of the namespace, because a pod can load them. So give this right with care, also when `get secrets` is forbidden.

### Ready-made roles

| ClusterRole | May |
| `view` | See most things, but no Secrets |
| `edit` | Change most things, also Secrets, but no roles |
| `admin` | Everything in a namespace, also roles |
| `cluster-admin` | Everything everywhere |

```yaml All rights everywhere: only for very few people
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: mina-is-admin
subjects:
  - kind: User
    name: mina
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: ClusterRole
  name: cluster-admin
  apiGroup: rbac.authorization.k8s.io
```

```yaml A ready-made role in only one namespace
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: team-can-edit
  namespace: shop
subjects:
  - kind: Group
    name: shop-team
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: ClusterRole
  name: edit
  apiGroup: rbac.authorization.k8s.io
```

### Accounts for programs

```yaml No key, if the program does not talk to Kubernetes
apiVersion: v1
kind: ServiceAccount
metadata:
  name: web
  namespace: shop
automountServiceAccountToken: false
```

```yaml A key that ends after an hour, only for one receiver
apiVersion: v1
kind: Pod
metadata:
  name: with-token
  namespace: shop
spec:
  serviceAccountName: web
  containers:
    - name: app
      image: busybox:1.37
      command: ["sleep", "infinity"]
      volumeMounts:
        - name: token
          mountPath: /var/run/tokens
  volumes:
    - name: token
      projected:
        sources:
          - serviceAccountToken:
              path: token
              audience: monitoring.example.com
              expirationSeconds: 3600
```

Kubernetes renews this key by itself. Old guides make a Secret of the type `service-account-token`. Such a key never ends, so avoid it.

### Good habits

- Begin with reading rights, and add only what is missing.
- No `*` in rules. It also allows what will be added later.
- Give rights to groups, not to single people.
- One namespace for each team and stage, each with its own bindings.
- Keep the files in Git, and let somebody look at each change.
- Look through all bindings from time to time: `kubectl get rolebindings,clusterrolebindings -A -o wide`.
- A backup needs very wide rights. Give them to its own ServiceAccount, and protect the backups as well as the cluster.

RBAC knows only kinds and verbs. For rules such as "no image without a version", there are the `ValidatingAdmissionPolicy` of Kubernetes itself, Kyverno, and Open Policy Agent with Gatekeeper.

```yaml No image with the tag latest
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: no-latest
spec:
  matchConstraints:
    resourceRules:
      - apiGroups: [apps]
        apiVersions: [v1]
        resources: [deployments]
        operations: [CREATE, UPDATE]
  validations:
    - expression: >-
        object.spec.template.spec.containers.all(c,
        c.image.contains(':') && !c.image.endsWith(':latest'))
      message: Please name a version of the image.
```

```yaml Where it counts
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: no-latest
spec:
  policyName: no-latest
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: shop
```

### OpenShift

OpenShift has the same roles and bindings, and some things more. A project is a namespace with extras. Security Context Constraints say what a pod may do on its node. Its own ready-made roles are `basic-user`, `self-provisioner` (may make projects), `cluster-reader` and `cluster-status`.

## Watch the cluster

::: flow | Numbers go to Prometheus, texts to Loki. Grafana shows both, and Alertmanager wakes you.
n 0,0 box Nodes and pods
p 1,0 strong Prometheus
a 2,0 box Alertmanager
m 3,0 person You
l 1,1 box Loki
g 2,1 box Grafana
n > p : numbers
n > l : logs
p > a : alert
a > m : mail
p > g
l > g
:::

### The four signals

| Signal | Question | A number for it |
| Latency | How long does an answer take? | `http_request_duration_seconds_bucket`, `apiserver_request_duration_seconds_bucket` |
| Traffic | How much comes in? | `http_requests_total`, `apiserver_request_total` |
| Errors | How much fails? | `http_requests_total{status=~"5.."}`, `kube_pod_container_status_restarts_total` |
| Saturation | How full is it? | `node_memory_MemAvailable_bytes`, `kubelet_volume_stats_used_bytes` |

### Install Prometheus, Alertmanager and Grafana

```bash With Helm
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm upgrade --install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring --create-namespace -f values.yaml
kubectl get pods -n monitoring
```

```bash Open them. Each command needs its own terminal
kubectl port-forward -n monitoring svc/prometheus-kube-prometheus-prometheus 9090
kubectl port-forward -n monitoring svc/prometheus-kube-prometheus-alertmanager 9093
kubectl port-forward -n monitoring svc/prometheus-grafana 3000:80
# the password of the user admin
kubectl get secret -n monitoring prometheus-grafana -o jsonpath='{.data.admin-password}' | base64 -d
```

### Questions for Prometheus

`100 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100` :: How busy each node is, in percent
`(1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100` :: How full the memory of each node is
`sum by (pod) (rate(container_cpu_usage_seconds_total{namespace="shop"}[5m]))` :: Processors for each pod
`increase(kube_pod_container_status_restarts_total[1h]) > 3` :: What starts again and again
`sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))` :: Which part of the requests fails
`histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))` :: 95 of 100 requests are faster than this

Take the same questions in Grafana: New dashboard, Add visualization, Prometheus.

### Alerts

An alert must say what happens, what to do, and who does it. If nobody has to do anything, it is no alert.

| Level | When | In Kubernetes |
| SEV1 | Everything is down. Act now | The API server or etcd does not answer |
| SEV2 | An important part is down or slow | Nodes are NotReady, disks stay Pending |
| SEV3 | Few are affected, there is a way around | A pod that is not important crashes |
| SEV4 | Only a blemish | Logs arrive late |

```yaml PrometheusRule: when to raise an alert
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: shop-rules
  namespace: monitoring
  labels:
    release: prometheus              # the name you gave to Helm
spec:
  groups:
    - name: shop
      rules:
        - alert: PodRestartsOften
          expr: increase(kube_pod_container_status_restarts_total[5m]) > 3
          for: 1m
          labels:
            severity: warning
            severity_level: sev2
          annotations:
            summary: "{{ $labels.pod }} starts again and again"
            description: "Run: kubectl logs -n {{ $labels.namespace }} {{ $labels.pod }} --previous"
        - alert: NodeIsBusy
          expr: 100 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100 > 90
          for: 10m
          labels:
            severity: warning
            severity_level: sev2
          annotations:
            summary: "{{ $labels.instance }} has been very busy for ten minutes"
```

```yaml values.yaml: who gets it, how long to keep data, and Loki in Grafana
alertmanager:
  config:
    global:
      smtp_smarthost: smtp.example.com:587
      smtp_from: alerts@example.com
      smtp_auth_username: alerts@example.com
      smtp_auth_password: change-me
      smtp_require_tls: true
    route:
      group_by: [alertname]
      group_wait: 30s                # collect before the first mail
      group_interval: 5m             # before a mail about new ones
      repeat_interval: 12h           # before the same mail again
      receiver: nobody
      routes:
        - matchers: ['severity_level="sev2"']
          receiver: team-mail
    receivers:
      - name: nobody
      - name: team-mail
        email_configs:
          - to: team@example.com
            send_resolved: true      # also when it is over
            headers:
              Subject: "[{{ .Status }}] {{ .CommonLabels.alertname }}"
    inhibit_rules:                   # a large fault hides the small ones
      - source_matchers: ['severity="critical"']
        target_matchers: ['severity="warning"']
        equal: [namespace, alertname]

prometheus:
  prometheusSpec:
    retention: 15d                   # delete what is older
    retentionSize: 40GB              # or if there is more than this
    storageSpec:
      volumeClaimTemplate:
        spec:
          accessModes: [ReadWriteOnce]
          resources:
            requests:
              storage: 50Gi

grafana:
  additionalDataSources:
    - name: Loki
      type: loki
      url: http://loki:3100
```

> A password does not belong in this file when it goes into Git. Put it into a Secret, and name it with `smtp_auth_password_file`.

For years of data, or many clusters, there are Thanos and Grafana Mimir on top of Prometheus.

### Logs with Loki

Numbers tell you that something is wrong. Logs tell you why. Loki keeps them, and Grafana Alloy brings them there. Older guides use Promtail, which ended in March 2026.

```bash Install both
helm repo add grafana https://grafana.github.io/helm-charts
helm repo add grafana-community https://grafana-community.github.io/helm-charts
helm repo update
helm upgrade --install loki grafana-community/loki -n monitoring -f loki.yaml
helm upgrade --install alloy grafana/alloy -n monitoring -f alloy.yaml
```

```yaml loki.yaml: one small Loki, to learn
deploymentMode: Monolithic
loki:
  auth_enabled: false
  commonConfig:
    replication_factor: 1
  storage:
    type: filesystem
  schemaConfig:
    configs:
      - from: "2024-04-01"
        store: tsdb
        object_store: filesystem
        schema: v13
        index:
          prefix: loki_index_
          period: 24h
  limits_config:
    retention_period: 168h
  compactor:
    retention_enabled: true
    delete_request_store: filesystem
singleBinary:
  replicas: 1
read: { replicas: 0 }
write: { replicas: 0 }
backend: { replicas: 0 }
chunksCache: { enabled: false }
resultsCache: { enabled: false }
```

```yaml alloy.yaml: bring the logs of all pods
controller:
  type: deployment
alloy:
  configMap:
    content: |
      discovery.kubernetes "pods" {
        role = "pod"
      }
      discovery.relabel "pods" {
        targets = discovery.kubernetes.pods.targets
        rule {
          source_labels = ["__meta_kubernetes_namespace"]
          target_label  = "namespace"
        }
        rule {
          source_labels = ["__meta_kubernetes_pod_name"]
          target_label  = "pod"
        }
        rule {
          source_labels = ["__meta_kubernetes_pod_container_name"]
          target_label  = "container"
        }
      }
      loki.source.kubernetes "pods" {
        targets    = discovery.relabel.pods.output
        forward_to = [loki.write.default.receiver]
      }
      loki.write "default" {
        endpoint {
          url = "http://loki:3100/loki/api/v1/push"
        }
      }
```

In Grafana, open Explore, choose Loki, and ask:

`{namespace="kube-system"} |= "error"` :: All lines with this word
`{namespace="shop", pod=~"web-.*"} != "health"` :: Of some pods, without the health checks
`sum by (pod) (count_over_time({namespace="shop"} |= "error" [5m]))` :: How many errors in five minutes

## Your own kinds

With a CustomResourceDefinition, Kubernetes learns a new kind. An operator is a program that then does something with it.

```yaml A new kind called Backup
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: backups.example.com          # plural and group
spec:
  group: example.com
  scope: Namespaced
  names:
    kind: Backup
    plural: backups
    singular: backup
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required: [target]
              properties:
                target:
                  type: string
                keep:
                  type: integer
                  minimum: 1
```

```yaml And one of them
apiVersion: example.com/v1
kind: Backup
metadata:
  name: nightly
  namespace: shop
  finalizers:
    - example.com/clean-up
spec:
  target: my-bucket
  keep: 7
```

> A finalizer holds back the deletion until a program has cleaned up and taken the finalizer away. If this program does not exist, the object stays in `Terminating` for ever.

## Before it goes live

- Each container has `requests`, and a limit for memory.
- Each program has a readiness check, and a startup check if it starts slowly.
- At least two pods, on different nodes, with a PodDisruptionBudget.
- A fixed version of the image, never `latest`.
- Passwords are in Secrets, and few may read them.
- Data that must stay is on a PersistentVolumeClaim, and a copy is somewhere else. You have tried to bring it back.
- Each program has its own ServiceAccount, with only the rights that it needs.
- NetworkPolicies say who may talk to whom.
- Somebody gets a message when it fails.
