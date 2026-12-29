For Kubernetes 1.38. Words such as `web` and `my-pod` stand for your own names. The files that go with it are on the sheet Kubernetes YAML.

## Why Kubernetes

Docker starts containers on one computer. With many containers on many computers, somebody must watch them day and night. This is what Kubernetes does.

| | Docker | Kubernetes |
| Good for | Build images, run containers on one computer | Run containers on many computers |
| A container crashes | It starts again, if you asked for it | It starts again, or a new one runs somewhere else |
| The computer fails | Everything on it is gone | The pods come back on other nodes |
| More visitors | You start more by hand | More copies, by itself if you want |
| A new version | Stop the old, start the new | Step by step, and back again if it is bad |

::: flow | From your code to a running program. Docker and Kubernetes work together: one builds, the other runs.
a 0,0 box Code
b 1,0 box Image
c 2,0 db Registry
d 3,0 strong Kubernetes
e 4,0 box Pods
a > b : build
b > c : push
d > e : starts
c ..> d : pull
:::

It also gives programs fixed names, shares the requests between the copies, keeps settings and secrets, and looks after disks.

## The idea

You say what you want, for example three copies of a program. Kubernetes compares this with what there is, again and again, and repairs the difference.

::: flow | kubectl talks only to the API server. It stores what you want, and the others make it real.
k 0,1 person You, with kubectl
a 1,1 strong API server
e 1,0 db etcd: the memory
s 2,0 box Scheduler: which node?
c 2,1 box Controllers: repair
n 2,2 box Kubelet on each node: starts pods
k > a
a > e
a > s
a > c
a > n
:::

| Word | Means |
| Cluster | All computers together |
| Node | One computer in it |
| Pod | One or a few containers that live together. The smallest part |
| Deployment | Keeps a number of equal pods, and renews them |
| Service | One fixed name and address for many pods |
| Namespace | A folder for names inside the cluster |
| Label | A small note such as `app=web`, by which things find each other |
| Context | Which cluster, which user and which namespace you use now |

::: flow | A deployment makes a replica set, which makes the pods. The service finds the pods by their label.
d 0,0 strong Deployment
r 1,0 box ReplicaSet
p 2,0 box Pod app=web
q 2,1 box Pod app=web
s 3,0 soft Service: app=web
d > r
r > p
r > q
s ..> p
s ..> q
:::

### The parts of a cluster

The control plane decides. The worker nodes do the work.

| Part | Where | Does |
| `kube-apiserver` | Control plane | The only door. Everybody talks to it, also the parts among themselves |
| `etcd` | Control plane | Remembers everything. Save it regularly |
| `kube-scheduler` | Control plane | Chooses a node for each new pod |
| `kube-controller-manager` | Control plane | Compares what you want with what there is, and repairs it |
| `kubelet` | Every node | Starts the pods of its node and reports how they are |
| Container runtime | Every node | Runs the containers: containerd or CRI-O. Docker itself needs the extra part `cri-dockerd` |
| `kube-proxy` | Nearly every node | Leads the requests for a Service to its pods. Some networks, such as Cilium, do it themselves |
| CoreDNS | As pods | Knows the names of the Services |

### What happens after kubectl apply

1. kubectl sends your file to the API server. It checks who you are, whether you may do this, and whether the file is right.
2. The API server stores the Deployment in etcd.
3. A controller sees it and makes a ReplicaSet, which makes three pods. They have no node yet.
4. The scheduler sees pods without a node, chooses one for each, and tells the API server.
5. The kubelet of that node sees its new pod, loads the image and starts it.
6. The kubelet reports back. Now `kubectl get pods` shows `Running`.

Nobody gives orders to anybody else. Each part watches the API server and does its own share. So the cluster also heals itself: if a pod disappears, step 3 starts again.

### How a command is built

`kubectl get pod my-pod -o yaml` :: What to do, which kind, which name, and options

| Kind | Short | Kind | Short |
| pods | `po` | namespaces | `ns` |
| deployments | `deploy` | nodes | `no` |
| services | `svc` | configmaps | `cm` |
| replicasets | `rs` | persistentvolumeclaims | `pvc` |
| statefulsets | `sts` | serviceaccounts | `sa` |
| daemonsets | `ds` | ingresses | `ing` |
| cronjobs | `cj` | networkpolicies | `netpol` |

`kubectl get --help` :: Help with examples
`kubectl explain pod.spec.containers` :: What may stand in the file, straight from your cluster. `--recursive` shows all
`kubectl api-resources` :: All kinds with their short names

```bash Tab key and a short name, in ~/.bashrc
source <(kubectl completion bash)
alias k=kubectl
complete -o default -F __start_kubectl k
```

```bash The same in ~/.zshrc
autoload -Uz compinit && compinit
source <(kubectl completion zsh)
alias k=kubectl
```

### A cluster to learn with

`minikube start` :: One node on your computer. `--nodes=2` makes two
`kind create cluster` :: The same inside Docker
Docker Desktop, Settings, Kubernetes :: Or the one that is already there
Amazon EKS, Azure AKS, Google GKE :: For real use. The cloud looks after the control plane, and you pay for it

`kubectl version --client` :: Is kubectl there?
`kubectl config get-contexts` :: Which clusters does it know? After `minikube start` or `kind create cluster`, the new one is already chosen
`kubectl get nodes` :: Do the nodes say `Ready`? Then you can start

## From nothing to a web server

```bash Try it
kubectl create namespace shop
kubectl config set-context --current --namespace=shop
kubectl create deployment web --image=nginx:1.30 --replicas=3
kubectl rollout status deployment/web
kubectl expose deployment web --port=80
kubectl get deployments,pods,services
kubectl port-forward service/web 8080:80      # open localhost:8080
kubectl delete namespace shop                 # everything is gone
```

### Commands or files?

| | Commands (imperative) | Files (declarative) |
| You say | What to do | What you want to have |
| Example | `kubectl create deployment web --image=nginx:1.30` | `kubectl apply -f web.yaml` |
| A second time | An error: it is already there | Nothing happens, or only what is different changes |
| Good for | A try, a quick look | Real work. The files are in Git, so everybody sees what changed |

## Where do I work?

`kubectl config current-context` :: Which cluster is it? Look before you change something
`kubectl config get-contexts` :: All of them
`kubectl config use-context staging` :: Change to another one
`kubectl config set-context --current --namespace=shop` :: From now on in this namespace
`kubectl config view --minify` :: The settings of the current one
`kubectl config set-cluster staging --server=https://203.0.113.10:6443` :: A new cluster in the file. `--proxy-url` if there is a proxy between
`kubectl config set-credentials mina --client-certificate=mina.crt --client-key=mina.key` :: A new user
`kubectl config set-context staging --cluster=staging --user=mina --namespace=shop` :: Put them together
`kubectl config unset users.mina` :: Delete an entry
`KUBECONFIG=~/.kube/config:~/.kube/other kubectl config view` :: Several files as one
`kubectl cluster-info` :: The address of the cluster
`kubectl version` :: Client and server
`kubectl auth whoami` :: Who am I for the cluster?

`kubectl get pods -n shop` :: Another namespace, only for this command
`kubectl get pods -A` :: All namespaces. The long form is `--all-namespaces`
`kubectl get namespaces` :: Which ones there are
`kubectl create namespace shop` :: A new one
`kubectl delete namespace shop` :: Delete it, with everything in it

## Look

`kubectl get pods` :: Short list. Works for every kind
`kubectl get pods -o wide` :: With address and node
`kubectl get pods -w` :: Stay and show each change
`kubectl get pods,services` :: Several kinds
`kubectl get all` :: Pods, services, deployments and some more. No ConfigMaps, no Secrets, no Ingresses
`kubectl get pod my-pod -o yaml` :: Everything, as a file
`kubectl describe pod my-pod` :: Easy to read, with the events at the end
`kubectl describe service web` :: The same for a service. Look at `Endpoints`: these are the pods behind it
`kubectl events --for pod/my-pod` :: Only its events
`kubectl events --types=Warning -A` :: All warnings
`kubectl get events -A --sort-by=.metadata.creationTimestamp` :: All events in order

### Filter and sort

`kubectl get pods -l app=web` :: With this label
`kubectl get pods -l 'app in (web, api),stage!=test'` :: More than one condition
`kubectl get pods --show-labels` :: Show the labels
`kubectl get pods -L app` :: One label as a column
`kubectl get pods --field-selector=status.phase=Running` :: Only running ones
`kubectl get pods --field-selector=spec.nodeName=node-1 -A` :: Only on this node
`kubectl get nodes -l '!node-role.kubernetes.io/control-plane'` :: Only the workers
`kubectl get services --sort-by=.metadata.name` :: By name
`kubectl get pods --sort-by='.status.containerStatuses[0].restartCount'` :: The one with most restarts last
`kubectl get pv --sort-by=.spec.capacity.storage` :: By size

### Take out exactly what you need

| Option | Gives |
| `-o wide` | A few more columns |
| `-o name` | Only kind and name, for scripts |
| `-o yaml`, `-o json` | Everything |
| `-o kyaml` | YAML with brackets and quotes, so that spaces cannot break it |
| `-o jsonpath='...'` | Single values |
| `-o custom-columns=...` | Your own table |
| `-o go-template='...'` | A text of your own |

`kubectl get pods -o jsonpath='{.items[*].metadata.name}'` :: All names in one line
`kubectl get pod my-pod -o jsonpath='{.status.podIP}'` :: Its address
`kubectl get configmap app-config -o jsonpath='{.data.app\.properties}'` :: A key with a point in it
`kubectl get secret db -o jsonpath='{.data.password}' | base64 -d` :: A secret in plain text
`kubectl get secret db -o go-template='{{range $k,$v := .data}}{{$k}}: {{$v|base64decode}}{{"\n"}}{{end}}'` :: All values of a secret
`kubectl get pods -A -o custom-columns='NAME:.metadata.name,IMAGE:.spec.containers[*].image'` :: Which images run
`kubectl get nodes -o custom-columns='NAME:.metadata.name,READY:.status.conditions[?(@.type=="Ready")].status'` :: Which nodes are ready
`kubectl get nodes -o custom-columns='NAME:.metadata.name,TAINTS:.spec.taints[*].key'` :: Which nodes keep pods away
`kubectl get pods -o json | jq -c 'paths | join(".")'` :: All paths, if you look for a field

```bash Requests and limits of all pods
kubectl get pods -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.containers[*].resources.requests.cpu}{"\t"}{.spec.containers[*].resources.limits.memory}{"\n"}{end}'
```

## Create and change

`kubectl apply -f app.yaml` :: Create, or change to what the file says. The usual way
`kubectl apply -f folder/` :: All files of a folder. `-R` also those below
`kubectl apply -f a.yaml -f b.yaml` :: Several files
`kubectl apply -f https://example.com/app.yaml` :: From the web. Read it before
`kubectl apply -k folder/` :: With Kustomize
`kubectl diff -f app.yaml` :: What would change?
`kubectl apply -f app.yaml --dry-run=server` :: Let the cluster check it, but change nothing
`kubectl create -f app.yaml` :: Only create. An error if it is already there
`kubectl replace --force -f app.yaml` :: Delete and create again. The program stops meanwhile

### Let kubectl write the file

```bash A good start for each file
kubectl create deployment web --image=nginx:1.30 --dry-run=client -o yaml > web.yaml
kubectl run my-pod --image=nginx:1.30 --dry-run=client -o yaml > pod.yaml
kubectl create job hello --image=busybox:1.37 -- echo "Hello"
kubectl create cronjob hello --image=busybox:1.37 --schedule="*/5 * * * *" -- echo "Hello"
kubectl create configmap app-config --from-literal=COLOUR=blue --from-file=app.properties
kubectl create secret generic db --from-literal=username=shop --from-literal=password=change-me
kubectl create ingress web --rule="shop.example.com/*=web:80" --dry-run=client -o yaml
```

`kubectl create job try --from=cronjob/hello` :: Run a planned job now

### Small changes

`kubectl edit deployment web` :: In your editor. `KUBE_EDITOR=nano` chooses which one
`kubectl set image deployment/web nginx=nginx:1.31` :: Another image. `nginx` in front is the name of the container
`kubectl set env deployment/web COLOUR=blue` :: A variable
`kubectl set resources deployment/web --requests=cpu=100m,memory=128Mi --limits=memory=256Mi` :: How much it gets
`kubectl label pod my-pod stage=test` :: A label. `--overwrite` changes it, `stage-` takes it away
`kubectl annotate pod my-pod note="ask Mina"` :: A note
`kubectl patch deployment web -p '{"spec":{"replicas":2}}'` :: One field
`kubectl patch deployment web --type=json -p='[{"op":"replace","path":"/spec/replicas","value":3}]'` :: By its exact place. Also `add` and `remove`
`kubectl patch deployment web --subresource=scale --type=merge -p '{"spec":{"replicas":2}}'` :: Only the part for the number

### More or fewer copies

`kubectl scale deployment/web --replicas=5` :: Five copies
`kubectl scale deployment/web --current-replicas=5 --replicas=3` :: Only if there are five now
`kubectl autoscale deployment web --cpu=80% --min=2 --max=10` :: By itself. Needs the metrics server
`kubectl get hpa` :: What the autoscaler does

> Older guides write `--cpu-percent=80`. Today it is `--cpu=80%`, and `--memory` works the same way.

## A new version, and back

::: flow | Kubernetes starts new pods, waits until they are ready, and only then stops old ones.
a 0,0 box 3 old
b 1,0 box 3 old, 1 new
c 2,0 box 2 old, 2 new
d 3,0 box 1 old, 3 new
e 4,0 strong 3 new
a > b
b > c
c > d
d > e
:::

`kubectl rollout status deployment/web` :: Wait until it is done
`kubectl rollout history deployment/web` :: Earlier versions
`kubectl rollout history deployment/web --revision=2` :: What was in version 2
`kubectl rollout undo deployment/web` :: Back to the one before
`kubectl rollout undo deployment/web --to-revision=2` :: Back to version 2
`kubectl rollout restart deployment/web` :: Start all pods new, for example after a changed ConfigMap
`kubectl rollout pause deployment/web` :: Collect several changes
`kubectl rollout resume deployment/web` :: And now all of them together

## Look into pods

`kubectl logs my-pod` :: What it has written
`kubectl logs -f my-pod` :: And everything new
`kubectl logs my-pod --previous` :: Of the container that crashed before
`kubectl logs my-pod -c sidecar` :: Of this container, if the pod has several
`kubectl logs deployment/web --all-pods` :: Of all pods of a deployment
`kubectl logs -l app=web --all-containers --prefix` :: Of all with this label, with the name in front
`kubectl logs my-pod --tail=50 --since=1h` :: The last 50 lines, not older than an hour

`kubectl exec my-pod -- ls /` :: One command inside. The two hyphens belong there
`kubectl exec -it my-pod -- sh` :: A shell. `-c sidecar` for another container
`kubectl exec deployment/web -- env` :: In any pod of the deployment
`kubectl debug my-pod -it --image=busybox:1.37 --target=nginx` :: A second container with tools beside it, if the image has no shell
`kubectl debug node/node-1 -it --image=busybox:1.37` :: On a node. The disk of the node is at `/host`
`kubectl run tmp --rm -it --image=busybox:1.37 --restart=Never -- sh` :: A pod only for a try
`kubectl attach my-pod -it` :: Connect to the running program

`kubectl port-forward pod/my-pod 8080:80` :: Port 8080 of your computer leads into the pod
`kubectl port-forward service/web 8080:80` :: The same through a service. It takes one pod
`kubectl cp my-pod:/tmp/log.txt log.txt` :: Copy out. Needs `tar` in the image
`kubectl cp config.txt shop/my-pod:/tmp/` :: Copy in, with the namespace in front

`kubectl top pods --sort-by=memory` :: Who needs how much? Also `cpu`. Needs the metrics server
`kubectl top pod my-pod --containers` :: For each container
`kubectl top nodes` :: For each node

## Network, storage and settings

`kubectl expose deployment web --port=80 --target-port=8080` :: A service: port 80 leads to 8080 in the pods
`kubectl get endpointslices -l kubernetes.io/service-name=web` :: Which pods stand behind the service. Empty means that the labels do not fit
`kubectl get ingress` :: Ways in from outside
`kubectl describe ingress web` :: Which path leads to which service
`kubectl get networkpolicies` :: Who may talk to whom
`kubectl run tmp --rm -it --image=busybox:1.37 --restart=Never -- wget -qO- web` :: Does the service answer inside the cluster?
`kubectl run tmp --rm -it --image=busybox:1.37 --restart=Never -- nslookup web` :: Is the name known?

> Older guides use `kubectl get endpoints`. This is outdated, and EndpointSlices take its place.

`kubectl get pv,pvc,storageclass` :: Disks, requests for disks, and kinds of disks
`kubectl describe pvc data` :: Why is it still Pending?
`kubectl get configmap app-config -o yaml` :: Settings
`kubectl describe secret db` :: Only names and sizes, not the values

> A Secret is not encrypted, only written in another way (base64). Who may read it sees the password.

## Delete

`kubectl delete pod my-pod` :: Delete it. A deployment makes a new one at once
`kubectl delete -f app.yaml` :: Everything that stands in the file
`kubectl delete pods,services -l app=web` :: Everything with this label
`kubectl delete pods --all -n shop` :: All pods of a namespace
`kubectl delete pod my-pod --now` :: With only one second to finish
`kubectl delete pod my-pod --grace-period=0 --force` :: Do not wait. It may still run on the node for a while
`kubectl delete pods --field-selector=status.phase=Failed` :: Clean up what has failed

## Nodes

`kubectl get nodes -o wide` :: All nodes
`kubectl describe node node-1` :: What runs there, and how much is free
`kubectl cordon node-1` :: No new pods here
`kubectl drain node-1 --ignore-daemonsets --delete-emptydir-data` :: Move all pods away, for example before an update. Pods without a deployment need `--force`, and are lost
`kubectl uncordon node-1` :: Ready again
`kubectl taint nodes node-1 gpu=true:NoSchedule` :: Only pods that tolerate this. A hyphen at the end takes it away
`kubectl label node node-1 disk=ssd` :: A label, so that pods can choose this node
`kubectl cluster-info dump --output-directory=dump` :: Everything into files, to look for a fault

## Rights

`kubectl auth can-i create deployments` :: May I do this?
`kubectl auth can-i --list` :: Everything that I may do here
`kubectl auth can-i list secrets --as=system:serviceaccount:shop:web` :: May this program?
`kubectl create serviceaccount web` :: An identity for a program
`kubectl create role pod-reader --verb=get,list,watch --resource=pods` :: A set of rights in this namespace
`kubectl create rolebinding web-reads-pods --role=pod-reader --serviceaccount=shop:web` :: Give them to somebody
`kubectl create token web --duration=1h` :: A key for one hour

More about rights is on the sheet Kubernetes YAML.

## When it does not work

::: flow | Always in this order. Most faults show in the second step.
a 0,0 strong get pods
b 1,0 box describe pod
c 2,0 box logs --previous
d 3,0 box exec or debug
a > b
b > c
c > d
:::

### The five phases of a pod

| Phase | Means |
| `Pending` | Accepted, but not all containers were made yet. It waits for a node, a disk or an image |
| `Running` | It is on a node, and at least one container runs or is just starting. This does not mean that it works: look at `READY` |
| `Succeeded` | All containers have ended without an error. Normal for a Job |
| `Failed` | All containers have ended, and at least one with an error |
| `Unknown` | The node does not answer |

The column `STATUS` often shows something more exact, such as the reasons below.

### What the status tells you

| Status | Reason | What to do |
| `Pending` | No node has room, or a disk is missing | `kubectl describe pod`, look at the events |
| `ImagePullBackOff`, `ErrImagePull` | Wrong name of the image, or no right to load it | Check name and tag, and `imagePullSecrets` |
| `CrashLoopBackOff` | The program ends again and again | `kubectl logs my-pod --previous` |
| `OOMKilled` | It needed more memory than allowed | Raise the limit, or look for a leak |
| `CreateContainerConfigError` | A ConfigMap or Secret does not exist | `kubectl describe pod` names it |
| `Running`, but `0/1` | The readiness check fails | Look at path and port of the check |
| `Evicted` | The node had no room left | `kubectl describe node` |
| `Terminating` for ever | A finalizer waits, or the node is gone | `kubectl get pod my-pod -o yaml` |
| The service does not answer | The labels do not fit, or `targetPort` is wrong | Look at its EndpointSlices |
| `Forbidden` | A right is missing | `kubectl auth can-i` |

`kubectl get pods -v=6` :: Shows which addresses kubectl calls. `-v=8` shows the whole answers

### Five steps to the reason

1. What exactly is wrong? One pod, all pods, or only the way to them?
2. What has changed? `kubectl events` and `kubectl rollout history` know it.
3. What does the program say? `kubectl logs`, and `--previous` after a crash.
4. Does it get what it needs? Memory, settings, image, checks.
5. Do the others work? The database, a queue, another service.

> Do not simply start everything again. The fault often comes back, and the traces of it are gone.

| To watch | Answers | Often with |
| Metrics | How much, how often, how fast? Numbers over time | Prometheus and Grafana |
| Logs | What happened exactly? Lines of text | Loki, or Elasticsearch |
| Traces | Where did one request lose its time? Its way through all services | OpenTelemetry, with Tempo or Jaeger |
| Alerts | Must somebody look now? | Alertmanager |

## Packages with Helm

Most programs need several files that belong together. Helm makes one package of them, and you set only the values that are different.

~ Chart :: The package: templates and usual values
~ Values :: Your settings for it
~ Release :: A chart that is installed under a name. The same chart can be there several times
~ Repository :: A place that offers charts

::: flow | Helm puts the values into the templates and sends the result to the cluster.
t 0,0 box Templates
v 0,1 box values.yaml
h 1,0 strong Helm
m 2,0 box Finished YAML
r 3,0 box Release in the cluster
t > h
v > h
h > m
m > r
:::

```text The folder of a chart
shop-chart/
  Chart.yaml            name and version
  values.yaml           the usual values
  templates/
    deployment.yaml
    service.yaml
    _helpers.tpl        parts that several files use
```

```yaml Chart.yaml
apiVersion: v2
name: shop
version: 0.1.0          # of the chart
appVersion: "1.30"      # of the program
```

```yaml values.yaml
replicaCount: 3
image:
  repository: nginx
  tag: "1.30"
```

```yaml templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}
    spec:
      containers:
        - name: web
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
```

`helm create shop-chart` :: A new chart with examples
`helm lint shop-chart` :: Look for mistakes
`helm template shop shop-chart` :: Only show the finished YAML. Always look before you install
`helm install shop shop-chart` :: Install it under the name `shop`
`helm upgrade --install shop shop-chart` :: Install it, or change what is there. Good for scripts
`helm upgrade shop shop-chart --set replicaCount=5` :: With another value
`helm upgrade shop shop-chart -f values-prod.yaml` :: With a file of values
`helm list -A` :: What is installed
`helm history shop` :: All versions of a release
`helm rollback shop 1` :: Back to version 1. This makes a new version
`helm uninstall shop` :: Take it away

`helm repo add grafana https://grafana.github.io/helm-charts` :: Add a repository
`helm repo update` :: Load the newest lists
`helm search repo grafana` :: What is in it?
`helm show values grafana/alloy` :: Which values can I set?

> Values from an earlier `--set` can get lost at the next `helm upgrade`, if you give new ones. Keep all your values in one file in Git.

## Helpers

| Tool | For |
| `helm` | Install packages, see above |
| `k9s` | The whole cluster as a screen in the terminal |
| `kubectx`, `kubens` | Change cluster and namespace with one word |
| `kustomize` | Small differences between test and production. Built into `kubectl apply -k` |
| `krew` | Finds more commands for kubectl |

`kubectl krew install tree` :: Then `kubectl tree deployment web` shows what belongs together
`kubectl krew install neat` :: Then `kubectl neat` takes the clutter out of the YAML
`kubectl krew install ctx` :: `kubectl ctx` changes the cluster

- Give each application or team a namespace of its own.
- Put labels on everything, at least `app`.
- Set requests and limits, so that one program cannot starve the others.
- Give each program a readiness check.
- Keep all files in Git.

## Questions in interviews

~ What is Kubernetes? :: A system that runs containers on many computers. You say what you want, and it keeps it that way
~ Docker or Kubernetes? :: Not one or the other. Docker builds the image, and Kubernetes runs it on many computers
~ What is a pod? :: The smallest part: one or a few containers with one address and shared disks
~ Why not make pods yourself? :: Nobody replaces them. A Deployment does
~ Deployment or ReplicaSet? :: The ReplicaSet keeps the number. The Deployment makes ReplicaSets, and so it can also renew and go back
~ Why a Service? :: Pods come and go, and each new one has a new address. The Service has one name and one address that stay
~ What is in etcd? :: The whole state of the cluster. Without it and without a copy, the cluster has forgotten everything
~ What does the scheduler do? :: It chooses a node for a pod. It does not start it, the kubelet does
~ What happens when a node fails? :: After about five minutes, its pods are given up, and new ones start on other nodes
~ How do you go back to the old version? :: `kubectl rollout undo`. The old ReplicaSet is still there with 0 pods and grows again
