import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const kubernetesStepByStepLessons: Lesson[] = [
  {
    slug: "kubernetes-from-zero",
    title: "Kubernetes from zero: why and what",
    summary: "Learn what an orchestrator does, why teams use Kubernetes, and what the words desired state, reconcile, node and Pod mean.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Start here if you know roughly what a container is and nothing about Kubernetes. A container is a program packed together with everything it needs. If that is new, take the first lesson of the Docker course before this one."),
      text("All lessons of this course use the same example: a town library with small programs named `catalog` (search for books), `loans` (who has which book) and `covers` (pictures)."),
      heading("The problem"),
      text("On one computer, you start a container and you are done. Now the library grows. The catalogue should run in ten copies on six computers, because one copy is too slow and one computer can break. New questions appear."),
      list(
        "Which computer has room for the next copy?",
        "Who notices at three in the morning that a copy has died, and who starts a new one?",
        "How do ten copies get a new version without a moment when the site is closed?",
        "How does `loans` find `catalog`, if the copies move from computer to computer?",
      ),
      text("A program that answers these questions is called an orchestrator. It deploys applications, watches them, repairs them, and changes their number. Kubernetes is the most used one."),
      text("Analogy: a football coach does not play. The coach gives every player a position, watches the game, and sends in a substitute when somebody is hurt. The players are the containers."),
      heading("Three words that you will hear"),
      list(
        "Containerised: the application is packed as a container image.",
        "Microservices: the application consists of several small programs. Each has one task, often its own team, and can be updated and enlarged alone.",
        "Cloud native: the application is built so that it can be scaled, repaired and updated while it runs. This describes how it behaves, not where it runs. It can also run in your own cellar.",
      ),
      heading("Say what, not how"),
      text("There are two ways to ask for something. An imperative instruction lists steps: start one, start another, start a third. A declarative description states the result: there are three copies."),
      text("Kubernetes works with the second way. You write the result into a text file, hand it over, and the cluster remembers it. What you asked for is the desired state. What really exists is the observed state, also called current or actual state. Kubernetes compares the two again and again and acts on the difference. This is called reconciling."),
      code("A wish as a file (you do not have to understand each line yet)", `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog
spec:
  replicas: 10
  selector:
    matchLabels:
      app: catalog
  template:
    metadata:
      labels:
        app: catalog
    spec:
      containers:
        - name: web
          image: nginx:1.29-alpine`),
      text("Suppose a computer with two of the ten copies loses power. Observed are 8, desired are 10, so two new copies start elsewhere. Nobody had to write an instruction for this case. If you change the number in the file to 6, four copies are stopped. If you change the image, all copies are exchanged step by step. It is always the same mechanism."),
      text("This has a side that surprises beginners: too many copies are also a difference. If somebody starts one more by hand and it counts as a member of the group, one is stopped again."),
      text("Three useful things follow from descriptions in files."),
      list(
        "You can read what will be there before you run anything.",
        "You can keep the files in Git, review a change, and see who changed what.",
        "Going back is simple: you state the old description again. A list of steps, in contrast, seldom contains the steps back.",
      ),
      heading("Replace, do not repair"),
      text("With older servers, people logged in, installed an update, and changed a setting. After two years, no one knew the exact state of the machine. This is mutable infrastructure: it is changed in place."),
      text("In Kubernetes, you do not change a running container. You build a new image with a new version number and replace the old container. Now there is a record of each version, and the old image still exists if you must go back. This is immutable infrastructure."),
      note("If you once have to change a running container to put out a fire, write the same change into the files right afterwards. Otherwise, the next replacement brings the fault back."),
      heading("The words for the parts"),
      list(
        "Cluster: a group of computers that Kubernetes treats as one.",
        "Node: one of these computers. It may be a real machine, a virtual one, or a small board such as a Raspberry Pi.",
        "Control plane: the part that decides. Analogy: the brain. The nodes are the muscles.",
        "Pod: the smallest thing that Kubernetes starts. It is a thin wrapper around one container, or around a few that belong closely together.",
        "Manifest: the text file with your description, mostly written in YAML.",
      ),
      heading("What a team gains"),
      list(
        "Speed without breaks: new versions during the day, because copies are exchanged one after the other.",
        "Scaling: more copies are one number in a file. The callers notice nothing, because they talk to a stable name in front of the copies.",
        "Room to share: the scheduler packs programs of several teams onto the same machines. Three teams with growth that is hard to guess are easier to plan together than one by one, because their surprises partly cancel out.",
        "Clear borders between people: one group looks after the machines, one after the cluster, and many after their own applications.",
        "Less dependence on one provider: the same files work in different clouds. This holds only as long as the application does not use special services of one cloud, such as its own database product.",
      ),
      text("Analogy: a courier. You pack the goods in a standard box and stick on a label. You do not choose the lorry or the road. In Kubernetes, the box is the image and the label is the manifest."),
      heading("A little history"),
      text("Google ran its own services in containers long before containers were popular, with internal systems named Borg and Omega. Kubernetes was written afresh with this experience and published in 2014. Version 1.0 came in July 2015, and the project went to a foundation, the Cloud Native Computing Foundation (CNCF). It is written in Go, and its licence is Apache 2.0."),
      text("The name is Greek for helmsman, the person who steers a ship. You will often see K8s: the 8 stands for the eight letters between K and s."),
      text("Docker and Kubernetes are not rivals. Docker is a common tool for building images. Kubernetes decides where containers run and keeps them running. To start them it uses a smaller program, usually containerd. Images that you build with Docker run there without a change."),
      note("Kubernetes is also work. For three small programs on one server, it is often too much. It pays off with many services, several teams, or a need to run without breaks."),
    ],
    check: {
      question: "The file says 5 copies. By mistake, a computer with 2 of them is switched off. What does Kubernetes do?",
      options: ["It waits until the computer is back", "It sends you a script with the steps for the repair", "It sees 3 instead of 5 and starts 2 elsewhere", "It lowers the desired number to 3"],
      answer: 2,
      why: "The desired state stays 5. The difference to the observed state is what the cluster works on.",
    },
  },
  {
    slug: "inside-the-cluster",
    title: "Inside the cluster: who does what",
    summary: "Follow one request through API server, etcd, controllers, scheduler and kubelet, and see what happens when a part fails.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A cluster has two kinds of computers. Control plane nodes decide and remember. Worker nodes run your applications. In a small practice cluster, one computer may do both."),
      heading("The control plane"),
      list(
        "API server (`kube-apiserver`): the only door. You, the nodes and all other parts talk to it over HTTPS, and never directly to each other. It checks who you are, what you may do, and whether your object is valid.",
        "etcd: the store. It keeps every object, with desired and observed state. It is the one part of the control plane with a memory, so it is the one that you must back up. Only the API server talks to it.",
        "Controllers (`kube-controller-manager`): one program that contains many loops, one for Deployments, one for nodes, one for Jobs and so on.",
        "Scheduler (`kube-scheduler`): chooses a node for each new Pod. It does not start anything itself.",
        "Cloud controller manager: exists only in a cloud. It connects the cluster with services of the provider, for example when you ask for a public load balancer.",
      ),
      heading("Each controller knows one thing"),
      text("All controllers follow the same loop."),
      steps(
        "Read what is wanted.",
        "Look at what exists.",
        "Find the difference.",
        "Take a step that makes the difference smaller.",
      ),
      text("The controller for Deployments knows nothing about disks, and the one for Jobs knows nothing about load balancers. Many small loops are easier to understand and to test than one large program. You will also meet the names control loop, watch loop and reconciliation loop. They mean the same."),
      heading("On every node"),
      list(
        "kubelet: the agent. It registers the node with its processors and memory, asks the API server for work, starts and watches the containers, and reports back.",
        "Container runtime: pulls images and starts containers. The kubelet talks to it through a standard, the Container Runtime Interface (CRI). Common ones are containerd and CRI-O. Until version 1.24, there was a special bridge to Docker, and it has been removed.",
        "kube-proxy: writes the network rules that lead a call to a Service to one of its Pods. Some network plugins do this job themselves, and then there is no kube-proxy.",
      ),
      text("A kubelet that cannot start something does not look for another node. It reports the problem, and the control plane decides."),
      text("One more part belongs to nearly every cluster: a DNS server, usually CoreDNS. It runs as normal Pods, and its fixed address is written into each container, so that programs find each other by name."),
      heading("The way of a wish"),
      text("You run `kubectl apply -f catalog.yaml`, and the file asks for three copies."),
      steps(
        "`kubectl` sends the object to the API server.",
        "The API server checks it and stores it in etcd. Only now do you see `created`. Nothing runs yet.",
        "The Deployment controller notices the new object and creates a ReplicaSet, an object that watches over a number of Pods. The ReplicaSet controller then creates three Pod objects, still without a node.",
        "The scheduler sees Pods without a node and writes a node name into each.",
        "The kubelet of that node sees a Pod with its own name on it, has the image pulled, and starts the container.",
        "The kubelet reports `Running`, and the API server stores this as the observed state.",
      ),
      text("No part calls the next one. Each only watches the API server and reacts to what it finds there. So any part can restart in the middle, and it simply continues."),
      heading("How the scheduler chooses"),
      text("First it filters. Nodes that cannot take the Pod drop out: too little free processor or memory, a port that is already taken, a node that is closed for normal work, or a rule in the Pod that excludes it."),
      text("Then it gives points to the rest, for example for free room, for the image already being there, and for not putting copies of the same application together. The node with the most points wins. If no node is left after the first step, the Pod stays `Pending`, and an event says why."),
      code("An event from a Pod that asked for 50 processors", `
0/3 nodes are available: 3 Insufficient cpu.`),
      heading("What survives which failure"),
      text("I switched off the only control plane node of a small cluster and then called a web server on another node directly. It still answered. The containers do not need the control plane to run. But for that time, nothing is repaired or changed, and `kubectl` cannot connect."),
      text("Therefore serious clusters have three or five control plane nodes. An odd number is best, because etcd needs a majority for each write. With three, one may fail. With five, two may fail. With two, none may fail, so two are no better than one."),
      text("If the majority is lost, etcd refuses to write. It prefers no change to two different truths. The applications continue in the meantime."),
      text("Now the other case: a worker node dies. Its kubelet no longer renews its sign of life, a small object called Lease."),
      code("A practice cluster with one node switched off", `
NAME     STATUS     ROLES           AGE     VERSION
node-a   Ready      control-plane   4m13s   v1.37.2+k3s1
node-b   Ready      <none>          4m4s    v1.37.2+k3s1
node-c   NotReady   <none>          4m2s    v1.37.2+k3s1`),
      text("In my test, the node was marked `NotReady` after about 45 seconds. For five more minutes, its Pods were still shown as `Running`, although the machine was off. This is the last known state, not the truth. Then they were marked for deletion, and new ones started on the other nodes. The five minutes are a default for each Pod: it tolerates a node that cannot be reached for 300 seconds. A short network fault should not move everything."),
      note("Do not run your own applications on control plane nodes of a real cluster. A hungry program there can slow down the part that repairs everything else."),
      heading("Look at the parts"),
      code("Everything with a view into the cluster itself", `
kubectl cluster-info
kubectl get --raw '/readyz?verbose'     # is the API server healthy?
kubectl get pods -n kube-system         # the parts that run as Pods
kubectl get lease -n kube-node-lease    # one sign of life per node
kubectl describe node node-b`),
      text("Older texts use `kubectl get componentstatuses`. It still answers, with the remark that it has been deprecated since 1.19."),
      text("What `describe node` shows is worth reading once from top to bottom."),
      list(
        "Conditions: `Ready` should be `True`. `MemoryPressure`, `DiskPressure` and `PIDPressure` should be `False`.",
        "Capacity is what the machine has. Allocatable is what remains for Pods after the reserve for the system.",
        "System Info: versions of kernel, runtime and kubelet.",
        "Non-terminated Pods and Allocated resources: who has reserved how much. The limits may add up to more than 100 percent.",
      ),
      text("In a managed cluster, you do not see the control plane at all. In a cluster built with `kubeadm`, its parts run as static Pods: the kubelet starts them from files in a folder, usually `/etc/kubernetes/manifests`, without asking anyone. This solves the question of who starts the API server when there is no API server yet."),
    ],
    check: {
      question: "The control plane is down for ten minutes. What do the visitors of your website notice?",
      options: ["All containers stop at once", "They get errors, because each request passes the API server", "Nothing, as long as no Pod or node fails in that time", "Only new visitors are served"],
      answer: 2,
      why: "Running containers and network rules stay as they are. Only changes and repairs have to wait.",
    },
  },
  {
    slug: "your-own-practice-cluster",
    title: "Your own practice cluster",
    summary: "Choose a way to a cluster, start one with several nodes on your laptop, check it, and see what building one by hand involves.",
    level: "beginner",
    minutes: 11,
    body: [
      text("You need a cluster to follow this course. It costs nothing and takes a few minutes."),
      heading("Four ways"),
      list(
        "On your laptop: kind, k3d, minikube, or the cluster inside Docker Desktop. Free, quick to delete, right for learning.",
        "In the browser: a playground such as Killercoda. Nothing to install, but your work is gone after a short time, and public load balancers and disks are missing.",
        "From a cloud: EKS at Amazon, AKS at Microsoft, GKE at Google, and many smaller ones. The provider runs the control plane. You pay for machines and disks, and often a fee per cluster.",
        "Built by yourself, with kubeadm, kops, or k3s for small machines. This gives full control and the most work.",
      ),
      text("For real work, many teams take a managed cluster, because looking after a control plane is a job of its own. The provider takes over a part of the care, not the responsibility for your application. It also limits you: you cannot change every setting of the API server, and new features may come later."),
      heading("Start with kind"),
      text("kind stands for Kubernetes in Docker. Each node is a container on your machine, so you can have several nodes on one laptop. Install Docker, `kubectl` and `kind` first. The commands for each system are on their websites."),
      code("Save as three-nodes.yaml", `
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker`),
      code("Create, look, delete", `
kind create cluster --name library --config three-nodes.yaml
kubectl cluster-info --context kind-library
kubectl get nodes
kind delete cluster --name library`),
      text("kind writes the access data into your `kubectl` settings and names the entry `kind-library`. Take several nodes, even for learning. On one node, you never see how copies are spread or what happens when a machine fails."),
      text("Your own image is not visible in there, because the nodes do not use the images of your Docker. Load it with `kind load docker-image shop:1.0 --name library`, or push it to a registry."),
      text("The alternatives are just as short: `k3d cluster create library --agents 2` or `minikube start`. In Docker Desktop, you switch Kubernetes on in the settings."),
      note("kind has no load balancer from a cloud. A Service of type LoadBalancer therefore keeps showing `<pending>` as its external address. That is normal here."),
      heading("Is it healthy?"),
      code("Three questions", `
kubectl version        # does the server answer, and which version is it?
kubectl get nodes      # are all nodes Ready?
kubectl get pods -A    # do the parts of the system run?`),
      text("This is the answer of the cluster on which the examples of this course were run."),
      code("kubectl get nodes", `
NAME     STATUS   ROLES           AGE   VERSION
node-a   Ready    control-plane   67s   v1.37.2+k3s1
node-b   Ready    <none>          58s   v1.37.2+k3s1
node-c   Ready    <none>          56s   v1.37.2+k3s1`),
      text("`<none>` under ROLES is no fault. It means that the node carries no label for a role, so it is a normal worker."),
      heading("Which versions fit together?"),
      text("A version such as 1.37.2 consists of major, minor and patch. The minor number is the important one, and a new minor version comes about three times a year."),
      list(
        "`kubectl` may be one minor version older or newer than the API server. For a server with 1.37, take 1.36, 1.37 or 1.38.",
        "A kubelet may be up to three minor versions older than the API server, but never newer. So you upgrade the control plane first and the nodes after it.",
        "Each minor version gets corrections for about 14 months. The three newest are looked after at any time.",
      ),
      heading("Building one by hand"),
      text("You will probably not do this for your work. But one time is instructive, because you see that a cluster is a handful of programs and certificates. You need two or more Linux machines, each with 2 GB of memory or more, and two processors for the first one. A few small boards also do. Give each machine its own name and a fixed address, and turn off swap, because by default the kubelet does not start with it."),
      steps(
        "On all machines: install a container runtime such as containerd, and `kubeadm`, `kubelet` and `kubectl` from the package source `pkgs.k8s.io`. The older source `apt.kubernetes.io` no longer exists.",
        "On the first one: `sudo kubeadm init --pod-network-cidr=10.244.0.0/16`. It creates certificates, starts the control plane, and prints a `kubeadm join` command.",
        "Copy the access file to your home folder, as the output explains.",
        "Install a network plugin, for example Flannel, Calico or Cilium.",
        "On each other machine: run the printed `kubeadm join` as root.",
      ),
      code("The shape of the join command", `
sudo kubeadm join 192.168.1.10:6443 --token TOKEN \\
  --discovery-token-ca-cert-hash sha256:HASH`),
      text("Between steps 2 and 4, `kubectl get nodes` shows `NotReady`. This confuses many people. The cluster is healthy so far, but Pods have no network yet. Kubernetes itself brings none; it only defines an interface for it, the Container Network Interface (CNI)."),
      text("The token in the join command is a secret: whoever has it can add a machine to your cluster. It expires after a day. `kubeadm token create --print-join-command` makes a new one."),
      text("The address range in step 2 belongs to the Pods. It must not overlap with the network of your machines or with the range for Services. Otherwise, some addresses exist twice, and the faults are hard to understand."),
      text("By default, the first node takes no applications. If you have only one machine, remove this block with `kubectl taint nodes --all node-role.kubernetes.io/control-plane-`. The minus at the end means remove."),
      heading("Rent one"),
      text("The steps are alike everywhere. Install the command line program of the provider, create the cluster, and fetch the access data."),
      code("For example at Google", `
gcloud container clusters create-auto library --region=europe-west1
gcloud container clusters get-credentials library --region=europe-west1`),
      list(
        "A regional cluster spreads its control plane over several zones. A zone is a data centre with its own power. A zonal one is lost for as long as its zone is.",
        "A cluster costs money while nobody uses it. Delete it after practice, and check in the console that load balancers and disks are gone too.",
      ),
    ],
    check: {
      question: "After `kubeadm init`, the node is `NotReady`. What is missing most likely?",
      options: ["A second control plane node", "The dashboard", "A network plugin", "A cloud account"],
      answer: 2,
      why: "Kubernetes leaves the Pod network to a plugin. As long as none is installed, the kubelet reports that the node is not ready.",
    },
  },
  {
    slug: "kubectl-and-contexts",
    title: "kubectl, contexts and objects",
    summary: "Learn the grammar of the command line, switch between clusters without accidents, and create, compare, change and delete objects.",
    level: "beginner",
    minutes: 13,
    body: [
      text("`kubectl` is the command line program for Kubernetes. It turns your command into a request to the API server and prints the answer. It has no secret powers: everything it does could be done with a web request."),
      heading("The grammar"),
      text("A command is a verb, a kind, and sometimes a name: `kubectl get pods`, `kubectl describe node node-b`, `kubectl delete deployment loans`. Singular, plural and short names mean the same, so `pod`, `pods` and `po` are equal."),
      code("Help is built in", `
kubectl api-resources                    # all kinds, with short names
kubectl explain pod.spec.restartPolicy   # the documentation of one field
kubectl explain pod --recursive          # only the tree of all fields
kubectl create deployment --help         # with examples
source <(kubectl completion bash)        # Tab completes names; also for zsh`),
      heading("Which cluster am I talking to?"),
      text("The access data are in a file, normally `~/.kube/config`, called the kubeconfig. It has three lists."),
      list(
        "clusters: the address of an API server and the certificate by which it is recognised.",
        "users: your credentials, for example a client certificate, a token, or a helper program that logs you in.",
        "contexts: a name that joins one cluster, one user, and a default namespace.",
      ),
      code("The shape of a kubeconfig", `
apiVersion: v1
kind: Config
clusters:
  - name: town
    cluster:
      server: https://10.0.0.5:6443
      certificate-authority: /home/asha/town-ca.crt
users:
  - name: asha
    user:
      client-certificate: /home/asha/asha.crt
      client-key: /home/asha/asha.key
contexts:
  - name: asha-in-town
    context: { cluster: town, user: asha, namespace: reading-room }
current-context: asha-in-town`),
      code("Look and switch", `
kubectl config view                      # secrets are hidden
kubectl config get-contexts              # the star marks the active one
kubectl config use-context asha-in-town
kubectl config set-context --current --namespace=reading-room
kubectl config set-context test --cluster=town --user=asha --namespace=test`),
      text("The last line creates a further context for the same cluster. It does not switch to it."),
      note("Deleting in the wrong cluster is a classic accident. Show the context in your prompt, or write it into dangerous commands: `kubectl --context test delete ...`. For production, a user with reading rights only is the best protection."),
      text("If the variable `KUBECONFIG` holds several files, they are merged. For one entry with the same name, the first file wins. Treat a kubeconfig like a password, and do not use one from a stranger: it may name a program that `kubectl` then runs on your machine."),
      heading("Namespaces in one paragraph"),
      text("A namespace is like a folder for objects. Without a further option you are in `default`. `-n kube-system` looks into another one, and `-A` into all of them. A later lesson has the details."),
      heading("Reading"),
      code("From short to complete", `
kubectl get pods
kubectl get pods -o wide           # with address and node
kubectl get pod catalog -o yaml    # the whole object
kubectl describe pod catalog       # for people, with events at the end
kubectl get pods --watch           # stays open and shows changes`),
      text("The whole object is longer than your file. My file had 12 lines, the answer had 140. Two things were added: default values for all that you did not say, and `status`, which is what the cluster observes. `spec` is the wish, `status` is the reality."),
      text("For scripts, do not cut columns out of the table with text tools. Ask for the field."),
      code("Exactly one value", `
kubectl get pod catalog -o jsonpath='{.status.podIP}{"\\n"}'
kubectl get pods -o custom-columns=NAME:.metadata.name,PHASE:.status.phase
kubectl get pods --no-headers | wc -l
kubectl get pods -A --sort-by=.metadata.creationTimestamp`),
      text("Every object has its own web address, and `-v=6` shows it."),
      code("kubectl get pod catalog -v=6 (the important part)", `
verb="GET" url="https://127.0.0.1:6443/api/v1/namespaces/default/pods/catalog" status="200 OK"`),
      heading("Changing"),
      code("With files", `
kubectl apply -f catalog.yaml            # create, or change what is different
kubectl apply -f folder/                 # all files in a folder
kubectl diff -f catalog.yaml             # what would change?
kubectl apply -f catalog.yaml --dry-run=server
kubectl delete -f catalog.yaml`),
      text("`apply` can be repeated as often as you like. If nothing is different, it says `unchanged`. That makes it suitable for scripts and pipelines."),
      list(
        "`--dry-run=client` checks only on your computer. `--dry-run=server` sends the object through all checks of the cluster and does not store it.",
        "`kubectl create deployment loans --image=nginx:1.29-alpine --dry-run=client -o yaml` prints a file for you to edit. That is faster than starting with an empty page.",
        "`kubectl edit deployment loans` opens the living object in an editor and stores it when you close it. It is practical for experiments, but your files know nothing about it.",
      ),
      text("The server also reads carefully. If you write `contaners`, the answer is `unknown field \"spec.contaners\"`. A name such as `Loan_Desk` is refused, because names consist of small letters, digits and minus signs."),
      text("How does `apply` know that you have removed a line from your file? It keeps a copy of your last file in a note on the object. `kubectl apply view-last-applied pod/catalog` shows it. So a field that you once set and then delete from the file disappears in the cluster too, while fields that others have added stay."),
      note("`kubectl delete` does not ask \"are you sure?\". It deletes at once. Deleting a namespace takes everything inside with it."),
      heading("Labels from the command line"),
      code("Set, change, remove", `
kubectl label pod catalog shelf=a
kubectl label pod catalog shelf=b               # refused: already has a value
kubectl label pod catalog shelf=b --overwrite
kubectl label pod catalog shelf-                # the minus removes it
kubectl annotate pod catalog note="checked on Friday"`),
      heading("Finding faults"),
      code("The daily tools", `
kubectl logs catalog                    # output of the program
kubectl logs catalog -f                 # keep following
kubectl logs catalog -c web             # one of several containers
kubectl exec -it catalog -- sh          # a shell inside
kubectl port-forward pod/catalog 8080:80
kubectl cp catalog:/etc/nginx/nginx.conf ./nginx.conf
kubectl top pods                        # processor and memory now
kubectl events --for pod/catalog`),
      list(
        "`port-forward` connects port 8080 of your computer with port 80 of the Pod, through the API server. Nothing becomes public. You may name a Service, but then you still reach only one of its Pods, so you cannot test the distribution of calls this way.",
        "`cp` needs the program `tar` inside the container.",
        "`top` needs the add-on metrics-server.",
        "`exec` runs in the first container if you do not name one with `-c`.",
      ),
      text("Graphical tools show the same objects: extensions for editors, terminal programs, and web pages. The old Kubernetes Dashboard is no longer developed, and the project now points to Headlamp."),
    ],
    check: {
      question: "You removed the line with an annotation from your file and ran `kubectl apply` again. What happens to the annotation in the cluster?",
      options: ["It stays, because apply only adds", "It is removed, because apply compares with your last file", "The whole object is created anew", "The command fails"],
      answer: 1,
      why: "apply remembers your previous file in a note on the object. What was in there and is missing now gets deleted.",
    },
  },
  {
    slug: "your-first-pod",
    title: "Your first Pod, from start to end",
    summary: "Write a Pod file, start it, read its phases, look inside, and see what happens when it fails, is changed, or is deleted.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Kubernetes never starts a container directly. It starts Pods. A Pod is a wrapper around one or more containers and adds what a bare container does not have: labels, a place on a node, rules for restarts, health checks, and limits."),
      text("The name comes from the animals on the Docker logo: a group of whales is called a pod."),
      heading("The file"),
      code("pod.yaml", `
apiVersion: v1
kind: Pod
metadata:
  name: catalog
  labels:
    app: catalog
spec:
  containers:
    - name: web
      image: nginx:1.29-alpine
      ports:
        - containerPort: 80`),
      text("Nearly every object has these four parts at the top level."),
      list(
        "`apiVersion`: which group and version of the API describes this kind. Pods belong to the oldest group, which has no name, so only `v1` stands here. Others have a group: `apps/v1`, `batch/v1`.",
        "`kind`: what it is.",
        "`metadata`: the name, the labels, and the namespace if it is not `default`.",
        "`spec`: what you want.",
      ),
      text("The indentation carries the meaning in YAML. Use spaces, never tabs. A minus begins an entry of a list. `containerPort` is only information for readers and tools. A program that listens on another port can be reached all the same."),
      text("An image without a server name comes from Docker Hub. For another registry, write its name in front: `registry.example.com/library/catalog:1.4`."),
      heading("Start and watch"),
      code("Four steps", `
kubectl apply -f pod.yaml
kubectl get pod catalog --watch      # stop with Ctrl+C
kubectl describe pod catalog
kubectl port-forward pod/catalog 8080:80`),
      text("First you see `ContainerCreating`: the node pulls the image and sets up the network. Then follows `Running`. READY shows `1/1`: one of one containers is ready. At `localhost:8080` you now see the welcome page of nginx."),
      text("At the end of `describe` stand the events. They tell the story in order."),
      code("The events of a healthy start", `
Normal  Scheduled  default-scheduler  Successfully assigned default/catalog to node-b
Normal  Pulled     kubelet            Container image "nginx:1.29-alpine" already present ...
Normal  Created    kubelet            Container created
Normal  Started    kubelet            Container started`),
      text("Events are objects of their own and disappear after about an hour. So look soon."),
      text("For a quick test, one line is enough: `kubectl run hello --image=nginx:1.29-alpine`. In old guides, the same command created a Deployment. Today it makes exactly one Pod."),
      heading("Look inside"),
      code("While it runs", `
kubectl logs catalog
kubectl exec catalog -- ps aux
kubectl exec -it catalog -- sh`),
      text("The two minus signs separate the options of `kubectl` from your command. Inside, `hostname` prints `catalog`: the container takes over the name of the Pod. This is one reason why Pod names must follow the rules for DNS names."),
      text("`logs` is good for one Pod and for now. When a Pod is deleted, its logs are gone too. Real clusters collect all output in a central place."),
      heading("Phases and states"),
      text("A Pod has one of five phases."),
      list(
        "`Pending`: accepted, but not all containers have started. No node was found, or an image is still on its way.",
        "`Running`: it is on a node, and at least one container runs or is being restarted.",
        "`Succeeded`: all containers ended with exit code 0 and will not start again.",
        "`Failed`: all have ended, and at least one of them with an error.",
        "`Unknown`: the node does not answer.",
      ),
      text("The column STATUS often shows something more precise than the phase. I started six Pods with typical problems and looked after 45 seconds."),
      code("kubectl get pods", `
NAME      READY   STATUS             RESTARTS      AGE
again     0/1     CrashLoopBackOff   2 (23s ago)   46s
bad       0/1     Error              0             46s
huge      0/1     Pending            0             45s
ok        0/1     Completed          0             46s
retry     0/1     Completed          0             46s
typo      0/1     ImagePullBackOff   0             45s`),
      list(
        "`again` ends with an error after two seconds, and its rule says restart always. The phase is `Running`, although nothing runs at the moment.",
        "`bad` ended with exit code 3, and its rule says never restart. Phase `Failed`.",
        "`huge` asks for 50 processors. No node has them.",
        "`ok` and `retry` have done their work. Phase `Succeeded`.",
        "`typo` has an image version that does not exist. Phase `Pending`.",
      ),
      heading("Who restarts what"),
      text("The field `restartPolicy` holds for the containers of the Pod. `Always` is the default and right for servers. `OnFailure` and `Never` are for work that ends."),
      text("The kubelet does the restarts, on the same node. It waits longer after each failure: 10 seconds, then 20, 40, up to 5 minutes. After 10 minutes without a problem, it starts counting afresh. This waiting is what `CrashLoopBackOff` means. The output of the run that crashed is in `kubectl logs again --previous`."),
      text("But the Pod itself never moves. If the node dies, a single Pod is lost, and nobody creates it again. For that you need a controller such as a Deployment, and this is why you almost never start bare Pods for real work."),
      note("A static Pod is something else: a file in a folder on a node that the kubelet starts by itself. Some texts use the word for every Pod without a controller. That is wrong."),
      heading("Changing a Pod"),
      text("Most fields cannot be changed after the start. An attempt to add a port gave this answer."),
      code("From the API server", `
The Pod "catalog" is invalid: spec: Forbidden: pod updates may not change fields other than
\`spec.containers[*].image\`, \`spec.initContainers[*].image\`, ...`),
      text("The image is an exception: `kubectl set image pod/catalog web=nginx:1.28-alpine` restarts the container in the same Pod. Processor and memory can also be changed, as the next lesson shows. Labels can always be changed. For everything else, create a new Pod. Do not install programs by hand in a running container and do not copy files into it as a permanent repair. The next replacement knows nothing of them."),
      heading("Saying goodbye"),
      text("When you delete a Pod, it goes to `Terminating` and stays there for a while."),
      steps(
        "The Pod is taken out of the traffic. At the same time, the main process of each container gets the signal SIGTERM.",
        "The program has time to finish, by default 30 seconds. The field is `terminationGracePeriodSeconds`.",
        "Whoever still runs then is ended with SIGKILL, which no program can refuse.",
      ),
      text("I tested two small shell scripts with a period of 8 seconds. The first reacts to the signal, saves, and ends itself. It was gone after 4 seconds. The second ignores the signal. It took 9 seconds, and it was killed."),
      code("A script that reacts", `
trap 'echo saving; sleep 2; echo bye; exit 0' TERM
while true; do sleep 1; done`),
      text("All files inside the containers are deleted with the Pod. What must stay belongs in a volume, which has its own lesson."),
    ],
    check: {
      question: "A single Pod without a controller runs on node-c. The node burns down. What happens?",
      options: ["The scheduler moves it to node-b", "It is lost, and no new one is created", "The kubelet of node-b starts it", "It continues in the control plane"],
      answer: 1,
      why: "The kubelet restarts containers only on its own node. Creating a replacement elsewhere is the work of a controller.",
    },
  },
  {
    slug: "probes-and-resources-by-numbers",
    title: "Probes and resources by numbers",
    summary: "Set health checks with sensible times, reserve and limit processor and memory, and understand exit code 137 with real measurements.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("Kubernetes notices by itself when the main process of a container ends. It does not notice when the process is there but does nothing useful, for example because all its threads wait for each other. And it does not know how much room the program needs. You must tell it both."),
      heading("Three questions"),
      list(
        "Liveness: is it still able to work, or does it need a restart?",
        "Readiness: should it get calls right now?",
        "Startup: has it finished starting? Until this one succeeds, the other two are not asked.",
      ),
      text("A failed liveness probe ends the container, and `restartPolicy` decides what follows. A failed readiness probe only takes the Pod off the list of the Service. Nothing is restarted, and the Pod comes back on the list as soon as the probe succeeds."),
      heading("Four ways to ask"),
      list(
        "`httpGet`: a web request. Every code from 200 to 399 is a success.",
        "`tcpSocket`: succeeds if a connection can be opened. Good for programs without HTTP, but it says little: a stuck program can still accept connections.",
        "`exec`: runs a command in the container. Exit code 0 is a success.",
        "`grpc`: asks the standard health service of a gRPC server.",
      ),
      code("A container with two probes", `
readinessProbe:
  httpGet: { path: /ready, port: 80 }
  periodSeconds: 2
livenessProbe:
  httpGet: { path: /alive, port: 80 }
  initialDelaySeconds: 5   # wait before the first question (default 0)
  periodSeconds: 10        # distance between questions (default 10)
  timeoutSeconds: 1        # how long an answer may take (default 1)
  failureThreshold: 3      # so many failures in a row count (default 3)`),
      text("From these numbers you can calculate how long a fault stays unnoticed. With a period of 10 and a threshold of 3, a stuck program is restarted after 20 to 30 seconds, plus the time limit of the last question. Shorter times find faults earlier, but they also punish a program that is only slow for a moment."),
      text("Readiness has one more number, `successThreshold`: how many successes are needed to come back. For liveness and startup it must be 1."),
      heading("See it happen"),
      text("I ran a web server whose readiness probe asks for the file `ready.txt`, which did not exist at first. The liveness probe asked for `index.html` every 3 seconds."),
      code("Three moments of the same Pod", `
NAME     READY   STATUS    RESTARTS     AGE
probed   0/1     Running   0            7s      # ready.txt is missing
probed   1/1     Running   0            12s     # file created
probed   0/1     Running   1 (8s ago)   27s     # index.html deleted, so restarted`),
      text("The restart started from the image. So `index.html` was there again, and `ready.txt`, which I had created by hand, was gone. `Running` with `0/1` is therefore no contradiction: the process lives, but it gets no calls."),
      note("Ask in the liveness probe only for things that a restart can repair. If it checks the database, one short fault of the database restarts all copies at once. A program without a good answer to this question is better off without a liveness probe."),
      heading("Request and limit"),
      code("For each container", `
resources:
  requests: { cpu: 100m, memory: 32Mi }
  limits:   { cpu: 500m, memory: 64Mi }`),
      list(
        "A request is reserved. The scheduler adds up the requests of all containers in the Pod and looks for a node with that much left.",
        "A limit is a ceiling that the kernel enforces on each container.",
      ),
      text("`100m` means 100 thousandths of a processor, so one tenth. `Mi` is a mebibyte, 1024 times 1024 bytes. Take care with the letter: `64m` of memory would be 0.064 bytes."),
      text("The scheduler counts what is reserved, not what is used. A node can be full with a load of 5 percent, because everyone has reserved too much. Compare `kubectl top pods` with your requests from time to time. Used divided by bought is called utilisation, and raising it is one of the reasons for running a cluster at all."),
      text("Requests may not exceed what the node has. Limits may, together, be higher than the machine. This is called overcommitment. It works as long as not all want their maximum at the same moment."),
      text("If you set only a limit, the request gets the same value. If you set nothing, the Pod may take everything that is free and is among the first victims when room gets short."),
      heading("Processor: shared in proportion"),
      text("Processor time can be taken away at any moment, so nobody must die for it. When there is enough, each program may use more than its request, up to its limit. When it is short, the kernel divides it in the ratio of the requests."),
      text("Take a machine with 2 processors and equal programs that each ask for half of one and compute without a pause."),
      list(
        "One of them alone gets 2 processors.",
        "Two get 1 each, three get 0.66 each.",
        "Four get the 0.5 that they asked for. A fifth does not find room here.",
      ),
      text("I checked the ratio with two containers on one single processor, using the values that Kubernetes sets for 100m and 300m. Within 10 seconds, the first got 2.65 seconds of processor time and the second 7.60. That is about 1 to 3."),
      text("A limit works in another way: it brakes even when the machine is idle. The kernel gives a budget for each period of 100 milliseconds. With a limit of 0.5, a busy thread used up its 50 milliseconds and then stood still. In my test, it got 5.1 of 10 seconds, and the longest pause was 52 milliseconds. Without the limit, the longest pause was 1 millisecond. For a program that has to answer quickly, such pauses hurt."),
      heading("Memory: no taking back"),
      text("Memory that a program uses cannot simply be taken away. Whoever goes over the limit is ended by the kernel. This is called OOM, out of memory."),
      text("I let a program with a limit of 64Mi ask for 5 MiB again and again."),
      code("What the program printed, and how it ended", `
5 10 15 20 25 30 35 40 45 50 55 60 command terminated with exit code 137`),
      text("137 is 128 plus 9, and 9 is the number of the signal SIGKILL. When this hits the main process, the Pod shows `OOMKilled`. The program gets no error that it could handle, and no time to save."),
      text("If the whole node runs short of memory, the kubelet itself removes Pods. This is called eviction. First come those that use more than they requested, with low priority before high. So an honest memory request is also a protection."),
      heading("Three classes"),
      text("Kubernetes derives a quality of service class from your numbers. You see it with `kubectl describe pod`."),
      list(
        "`Guaranteed`: every container has requests and limits for both, and they are equal. Goes last.",
        "`BestEffort`: nothing is set at all. Goes first.",
        "`Burstable`: everything in between.",
      ),
      heading("Changing the numbers while it runs"),
      text("Processor and memory can be changed in a running Pod without a new one. This is stable since version 1.35."),
      code("More memory without a restart", `
kubectl patch pod covers --subresource resize -p \\
  '{"spec":{"containers":[{"name":"app","resources":{"limits":{"memory":"128Mi"}}}]}}'`),
      text("In my test, the kernel limit was changed within three seconds, with 0 restarts. A wish that is larger than the node was refused at once. A change that would have turned `Burstable` into `Guaranteed` was refused too, because the class must stay the same. Many programs read their memory limit only at the start, for example Java. They do not notice the new value."),
      text("The change holds for this Pod only. Write it into the Deployment as well, or the next Pod has the old number again."),
      heading("A useful start"),
      steps(
        "Set a memory request and an equal memory limit, a little above the highest value that you have measured.",
        "Set a processor request near the normal use, and first no processor limit.",
        "Set a readiness probe for everything that gets calls.",
        "Set a liveness probe only if you know a fault that a restart cures.",
        "Measure for a week and correct the numbers.",
      ),
    ],
    check: {
      question: "A container has a request of 200m and no processor limit. The node is almost idle. How much can a busy program use?",
      options: ["200m", "400m, twice the request", "As much as is free on the node", "Nothing until a limit is set"],
      answer: 2,
      why: "A request is a reserved minimum, not a ceiling. Only a limit brakes a program on an idle machine.",
    },
  },
  {
    slug: "helpers-inside-a-pod",
    title: "Helpers inside a Pod: init containers and sidecars",
    summary: "Decide what belongs together, share files and addresses between containers, prepare a start, and run helpers in the right order.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Most Pods have one container. Some have more, because a helper must sit right next to the main program. This lesson shows what the containers of a Pod share and which kinds of helpers exist."),
      heading("One question decides"),
      text("Would the two still work correctly if they ran on different machines? If yes, make two Pods. If no, one Pod is right."),
      list(
        "A blog and its database: they talk over the network, so they can live apart. They must, too: you want five copies of the blog, but not five independent databases. One Pod for both is a common beginner's mistake.",
        "A web server and a program that fetches new pages and puts them into the same folder: they share files, so they belong together.",
      ),
      text("Why not put both programs into one container? Because each then has its own memory limit, its own image, its own logs and its own restart. If the fetcher has a memory leak, it dies alone, and the web server continues."),
      note("More containers in a Pod are no way to scale. To handle more visitors, start more Pods."),
      heading("What they share"),
      list(
        "The address and the ports. They reach each other at `localhost`. Two containers in one Pod therefore cannot both use port 80.",
        "The hostname, which is the name of the Pod.",
        "Volumes, if each of them mounts them.",
        "The node, always. A Pod is never divided over two.",
      ),
      text("Not shared are the files of the images and, by default, the list of processes. I tested it with a web server and a helper in one Pod. The helper could load the page from `localhost`, but it did not see `/etc/nginx`, and `ps` showed only its own processes. With `shareProcessNamespace: true` in the Pod, they would see each other's processes."),
      text("How does this work? On each node, a tiny container called pause belongs to the Pod. It does nothing except hold the common network. Your containers join it. So the address stays the same when one of them is restarted."),
      heading("Volumes: a folder that outlives the container"),
      text("A container that is restarted begins with the files of its image. A volume belongs to the Pod and is defined in two places: once in the Pod, and once in each container that wants to see it. Each one may use its own path."),
      list(
        "`emptyDir: {}` is an empty folder that lives as long as the Pod. It survives a crash of a container, but not the deletion of the Pod. Use it for sharing files and for a cache, for example of small preview pictures that can be calculated again.",
        "With `medium: Memory`, it lies in memory. It is fast and counts towards the memory limit.",
        "`hostPath` shows a folder of the node. Only agents that look after the node itself need it. For normal applications it is dangerous, because it opens the machine, and useless, because the next Pod may run on another node.",
        "An image can be mounted as a read-only volume too, stable since 1.36.",
        "Disks that outlive the Pod have their own lesson.",
      ),
      heading("Init containers: first prepare, then start"),
      text("Init containers run before the others, one after the other. The next starts only when the one before has ended with success. Only then do the main containers start."),
      code("Wait for another service, then start", `
spec:
  initContainers:
    - name: wait-for-catalog
      image: busybox:1.37
      command: ["sh", "-c",
        "until nslookup catalog.default.svc.cluster.local; do sleep 2; done"]
  containers:
    - name: app
      image: registry.example.com/loans:1.4`),
      text("The status shows the progress. `Init:0/2` means that none of two is finished. Then follows `PodInitializing`, and then `Running`. While it waits, `kubectl logs loans -c wait-for-catalog` tells you what for."),
      text("Other uses are to change the owner of files, to fetch data into a volume, or to run a check. The tools for that stay out of the main image, which keeps it small."),
      text("If an init container fails, it is repeated, and the status shows `Init:Error` and then `Init:CrashLoopBackOff`. It is also run again if the whole Pod has to be set up anew. So write it in such a way that a second run does no harm."),
      note("Do not solve everything by waiting. Services also disappear later, when the init container is long finished. The program itself must be able to connect again."),
      heading("Sidecars: running beside it"),
      text("A sidecar accompanies the main program for its whole life. It sends logs away, renews certificates, or handles the network traffic."),
      text("Earlier, people wrote it as a second entry under `containers`. This had two weak points. At the start, there was no order, so the main program could run before its helper. And a Job never ended, because the helper went on for ever."),
      text("Today there is a proper form, stable since version 1.33: an init container with its own `restartPolicy: Always`."),
      code("A log helper as a real sidecar", `
apiVersion: v1
kind: Pod
metadata: { name: loans }
spec:
  initContainers:
    - name: log-shipper
      image: busybox:1.37
      restartPolicy: Always
      command: ["sh", "-c", "touch /logs/app.log; tail -f /logs/app.log"]
      volumeMounts: [{ name: logs, mountPath: /logs }]
  containers:
    - name: app
      image: busybox:1.37
      command: ["sh", "-c", "while true; do date >> /logs/app.log; sleep 5; done"]
      volumeMounts: [{ name: logs, mountPath: /logs }]
  volumes:
    - name: logs
      emptyDir: {}`),
      list(
        "It starts before the main containers and stops after them.",
        "It may have probes. With a startup probe, the main program waits until the helper is really up.",
        "It counts in READY: this Pod shows `2/2`.",
        "It does not prevent a Job from ending.",
        "`kubectl logs loans -c log-shipper` prints what the main program has written into the file.",
      ),
      heading("Three patterns with names"),
      list(
        "Sidecar in general: extends the main program, for example by fetching new content.",
        "Adapter: translates the output into a form that others expect. A web server writes its numbers in its own format, and the adapter offers them in the format of your monitoring.",
        "Ambassador: speaks with the outside world. The main program connects to `localhost`, and the helper finds the right server, encrypts, and repeats.",
      ),
      text("All three have the same advantage: the main program stays simple, and the helper can be used again with others."),
    ],
    check: {
      question: "An application needs a database and a program that renews its certificate file. What goes into the Pod of the application?",
      options: ["Both", "The database only", "The certificate helper only", "Neither, helpers are always separate Pods"],
      answer: 2,
      why: "The helper shares a file with the application, so it must be beside it. The database is reached over the network and is scaled differently.",
    },
  },
  {
    slug: "labels-and-namespaces",
    title: "Labels, selectors and namespaces",
    summary: "Group objects by labels, select them exactly, note facts in annotations, and divide a cluster with namespaces and quotas.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A cluster soon holds hundreds of objects. Labels say what an object is, and namespaces say whose drawer it lies in. Both look simple and have a few traps."),
      heading("Labels"),
      text("A label is a pair of key and value on an object. You choose the keys. Useful ones are the application, the environment and the version."),
      code("In the metadata of any object", `
metadata:
  name: loans-7c9d
  labels:
    app: loans
    env: prod
    ver: "2"`),
      text("Why labels and not folders? A tree has only one order. If you sort by team first, the question \"everything in production\" becomes hard. With labels, you can ask in any direction, and a program may belong to several groups."),
      text("The rules for writing them:"),
      list(
        "The key may have a prefix with a slash, such as `library.example/shelf`. The prefix is a DNS name with at most 253 characters. The part after it has at most 63.",
        "The value has at most 63 characters and may be empty.",
        "Both consist of letters, digits, minus, underscore and dot, and begin and end with a letter or digit.",
        "The value is always text. Therefore `\"2\"` and `\"true\"` need quotes in YAML.",
      ),
      text("Prefixes such as `kubernetes.io/` belong to the project itself. There is a recommended set for applications: `app.kubernetes.io/name`, `app.kubernetes.io/version`, `app.kubernetes.io/part-of` and a few more. Tools can use it when all follow it."),
      heading("Asking by label"),
      code("Selectors on the command line", `
kubectl get pods -l app=loans,ver=2          # comma means "and"
kubectl get pods -l 'env in (test,staging)'
kubectl get pods -l 'env notin (prod)'
kubectl get pods -l canary                   # the key exists
kubectl get pods -l '!env'                   # the key does not exist
kubectl get pods -L app,env                  # show labels as columns
kubectl get pods --show-labels`),
      text("Put the expressions in quotes, because `!` and brackets mean something to the shell."),
      note("A trap: `env!=prod` and `env notin (prod)` also find objects that have no label `env` at all. In my test, five Pods without this label were in the result. If you delete with such a selector, add the existing key: `-l 'env,env!=prod'`."),
      heading("Selectors in files"),
      text("Objects find each other by labels, not by names or lists. Newer kinds, such as Deployment, ReplicaSet, Job and DaemonSet, know two forms."),
      code("matchLabels for equality, matchExpressions for the rest", `
selector:
  matchLabels:
    app: loans
  matchExpressions:
    - { key: ver, operator: In, values: ["1", "2"] }
    - { key: canary, operator: DoesNotExist }`),
      text("The operators are `In`, `NotIn`, `Exists` and `DoesNotExist`. All conditions must hold together. A Service is older and knows only equality, without the word `matchLabels`."),
      text("Labels tie much together: a Service to its Pods, a ReplicaSet to its Pods, a network policy to those it protects, and a Pod to nodes through `nodeSelector`. So a changed label can take a Pod out of the traffic. It is no comment, it is wiring."),
      text("A label on a Deployment does not reach its Pods. For the Pods, it must stand in the template, under `spec.template.metadata.labels`."),
      heading("Annotations"),
      text("An annotation is also a pair of key and value, but you cannot select by it. The value may be long, even a piece of JSON, and nobody checks its content. Use it for facts about the object: who built it from which commit, why it was changed, a link to a picture for a user interface, or settings for a tool."),
      text("If you are not sure, begin with an annotation. When you want to select by it later, make it a label. And do not misuse annotations as a database: all objects together lie in the store of the cluster."),
      heading("Namespaces"),
      text("A namespace is a drawer with its own names, rights and budgets. The name `loans` may exist once in each. Do not confuse them with the namespaces of the Linux kernel, which separate containers. The word is the same, the thing is not."),
      code("A new cluster has four", `
NAME              STATUS
default           Active     # yours, if you say nothing
kube-node-lease   Active     # signs of life of the nodes
kube-public       Active     # readable for everybody
kube-system       Active     # the parts of the cluster itself`),
      text("Not everything lies in a drawer. Nodes, volumes, storage classes and the namespaces themselves belong to the whole cluster. `kubectl api-resources --namespaced=false` lists them."),
      code("Create and use", `
kubectl create namespace branch-east
kubectl apply -f loans.yaml -n branch-east
kubectl config set-context --current --namespace=branch-east`),
      text("You can also write the namespace into the file under `metadata.namespace`. Then the file is safe from a forgotten option. If file and option say different things, `kubectl` refuses."),
      text("Each namespace gets a service account named `default` automatically. A service account is the identity that Pods use towards the API."),
      heading("A budget for each drawer"),
      text("A ResourceQuota limits the sum. A LimitRange sets default values for each container."),
      code("Budget and defaults", `
apiVersion: v1
kind: ResourceQuota
metadata: { name: budget, namespace: branch-east }
spec:
  hard: { pods: "3", requests.cpu: "1", requests.memory: 1Gi }
---
apiVersion: v1
kind: LimitRange
metadata: { name: defaults, namespace: branch-east }
spec:
  limits:
    - type: Container
      defaultRequest: { cpu: 100m, memory: 64Mi }
      default: { memory: 128Mi }`),
      text("With the quota alone, a Pod without numbers was refused: `failed quota: budget: must specify requests.cpu for: a; requests.memory for: a`. With both, it got the defaults."),
      text("Then I asked for five copies through a Deployment. The command succeeded, and only three Pods came. The Deployment showed `3/5` and no error. The reason stood in the events of the ReplicaSet, one level lower."),
      code("kubectl get events -n branch-east (shortened)", `
Warning  FailedCreate  replicaset/web-587bcb4dcb  Error creating: pods "web-587bcb4dcb-lkwst"
is forbidden: exceeded quota: budget, requested: pods=1, used: pods=3, limited: pods=3`),
      heading("What a namespace is not"),
      text("It is no wall. From a Pod in `default`, I could open the web page of a Pod in `branch-east` at once. All share the same nodes and the same kernel. For teams of one company, namespaces with rights, quotas and network policies are fine. For customers who do not trust each other, use separate clusters."),
      note("Deleting a namespace deletes everything in it, without a question. If your context still points to it afterwards, reading commands say `No resources found`, and creating commands say `namespaces \"branch-east\" not found`. Switch the context back."),
    ],
    check: {
      question: "A Deployment asks for 5 copies, and 3 are running. `kubectl describe deployment` shows no clear reason. Where do you look next?",
      options: ["In the logs of the running Pods", "In the events of its ReplicaSet, for example for an exceeded quota", "In the DNS settings", "In the image registry"],
      answer: 1,
      why: "The ReplicaSet creates the Pods, so refusals appear there. Quotas are checked when a Pod is created, not when the Deployment is stored.",
    },
  },
  {
    slug: "replicasets-and-deployments",
    title: "ReplicaSets and your first Deployment",
    summary: "Keep a fixed number of Pods alive, see how a set finds, adopts and releases its Pods, and learn why a Deployment stands above it.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A single Pod is lost when its node dies. For real work you want several equal copies. There are three reasons: one may fail without harm, more visitors can be served, and a large task can be divided."),
      text("Three objects are nested here. A Pod wraps containers. A ReplicaSet keeps a number of equal Pods alive. A Deployment manages ReplicaSets and brings new versions. You write only the Deployment. But to understand its behaviour, look at the middle one first."),
      heading("A cookie cutter and a number"),
      code("rs.yaml", `
apiVersion: apps/v1
kind: ReplicaSet
metadata: { name: catalog }
spec:
  replicas: 3
  selector:
    matchLabels: { app: catalog }
  template:
    metadata:
      labels: { app: catalog }
    spec:
      containers:
        - { name: web, image: nginx:1.29-alpine }`),
      text("Analogy: `template` is the cookie cutter, and `replicas` is how many cookies should lie on the table. The template is a complete Pod without a name. Each Pod gets the name of the set with a few random characters, such as `catalog-mzq7r`."),
      text("`selector` says which Pods are counted. It must fit the labels in the template. If it does not, the server refuses the object, because the set would create Pods for ever and never find them: `selector does not match template labels`."),
      text("The copies must be interchangeable. If the number goes down, the set chooses which ones go, preferring those that are not ready yet. So no copy may keep anything important for itself."),
      heading("It counts what fits, not what it made"),
      text("The set asks one question again and again: how many running Pods carry my labels? This leads to some surprising behaviour, and I tried it out."),
      list(
        "A Pod named `catalog` with the label `app=catalog` was already running. Then I created the set for three copies. It started only two and adopted the third.",
        "I started one more by hand with the same label. Two seconds later, it was gone. Four are too many, so one had to go.",
        "I changed the label of one Pod to `app=catalog-sick`. The set released it and started a new one.",
      ),
      text("The third case is useful. A copy that behaves strangely, but does not crash, can be taken out of the group. It gets no more calls from the Service and keeps running, so you can examine it in peace. The number of working copies stays right."),
      code("Put a sick copy aside, and delete it later", `
kubectl label pod catalog-mzq7r app=catalog-sick --overwrite
kubectl exec -it catalog-mzq7r -- sh
kubectl delete pod catalog-mzq7r`),
      text("Who is responsible for a Pod stands in the field `metadata.ownerReferences`. A Pod has at most one such owner."),
      code("Whose Pod is this, and which Pods belong to it?", `
kubectl get pod catalog-mzq7r -o jsonpath='{.metadata.ownerReferences[0].name}'
kubectl get pods -l app=catalog`),
      note("Never use the same labels for two different programs in one namespace. Two sets do not take Pods from each other as long as an owner is registered, but a Service would send calls to both."),
      heading("What it cannot do"),
      text("I changed the image in the template of the set. Nothing happened: all Pods kept the old version. Only when one was deleted did its replacement get the new one. The set watches the number, not the content. For new versions, there must be something above it."),
      heading("The Deployment"),
      code("catalog.yaml", `
apiVersion: apps/v1
kind: Deployment
metadata: { name: catalog }
spec:
  replicas: 3
  selector:
    matchLabels: { app: catalog }
  template:
    metadata:
      labels: { app: catalog }
    spec:
      containers:
        - name: web
          image: nginx:1.29-alpine
          readinessProbe:
            httpGet: { path: /, port: 80 }`),
      text("It looks nearly the same. Behind it, something more happens."),
      code("After kubectl apply -f catalog.yaml", `
kubectl get deployment,replicaset,pod -l app=catalog
# deployment.apps/catalog
# replicaset.apps/catalog-56f955ff4c
# pod/catalog-56f955ff4c-...  (three of them)`),
      text("The name of the set consists of the name of the Deployment and a hash, a kind of fingerprint of the template. The same value becomes a label of the Pods, `pod-template-hash`, and part of the selector of the set. Do not touch it. It keeps the Pods of different versions apart. It also prevents a Deployment from adopting Pods that you started by hand, although a plain ReplicaSet does so."),
      text("`kubectl get deployment` shows four numbers. READY is ready copies of wanted copies. UP-TO-DATE is how many already have the newest template. AVAILABLE is how many have been ready for long enough."),
      text("One Deployment has one template. An application with a web page and an API therefore needs two Deployments, each with its own number of copies and its own releases."),
      heading("Changing the number"),
      code("By hand, or in the file", `
kubectl scale deployment/catalog --replicas=5
# or change replicas in catalog.yaml and
kubectl apply -f catalog.yaml`),
      text("Now think of this story. On Monday, the site is slow, and Asha sets 10 copies by hand. All is well. In the file, there is still 5. On Thursday, Ben brings a new version. Ben changes the image in the file and applies it. The new version starts, and at the same moment, half of the copies disappear. The site goes down, and everybody looks for the fault in the new version."),
      text("So write each quick action into the file at once. If a horizontal autoscaler decides the number, remove `replicas` from the file completely. Two who both decide will fight."),
      text("Changing the ReplicaSet under a Deployment is useless. I set it to 3, and in an instant it was back at 10, because the Deployment is responsible for it."),
      heading("Deleting"),
      text("`kubectl delete deployment catalog` also deletes its sets and Pods. If only the upper object should go, use `--cascade=orphan`. The Pods stay and keep working, and a new object with a fitting selector can adopt them. In older guides, this option is written `--cascade=false`."),
      text("Use a Deployment even for a single copy. It costs nothing more and brings the Pod back if its node fails."),
      note("Copies protect against crashes, not against faults in the program. Ten copies with the same mistake make it ten times."),
    ],
    check: {
      question: "You change the image in the template of a plain ReplicaSet. What happens to the running Pods?",
      options: ["They are replaced one after the other", "They are all replaced at once", "Nothing, only Pods that are created later use the new image", "The change is refused"],
      answer: 2,
      why: "A ReplicaSet compares only the number. Exchanging versions is the task of the Deployment.",
    },
  },
  {
    slug: "rolling-updates-with-numbers",
    title: "Rolling updates, calculated and measured",
    summary: "Work out how many Pods exist during an update, choose surge and unavailable for your case, and recognise an update that is stuck.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("Changing the template of a Deployment starts an update, also called a rollout. The template is everything below `spec.template`: image, variables, limits, labels. Changing the number of copies is not an update."),
      text("The Deployment creates a second ReplicaSet with the new template. Then it lets the new one grow and the old one shrink. The old one stays afterwards with zero Pods, as a memory for going back."),
      heading("All the fields"),
      code("deploy.yaml", `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog
  annotations:
    kubernetes.io/change-cause: "nginx 1.29"
spec:
  replicas: 10
  revisionHistoryLimit: 5        # how many old sets are kept (default 10)
  minReadySeconds: 5             # so long must a new Pod stay ready (default 0)
  progressDeadlineSeconds: 60    # then the update counts as stuck (default 600)
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1                # so many more than wanted (default 25%)
      maxUnavailable: 1          # so many fewer than wanted (default 25%)
  selector:
    matchLabels: { app: catalog }
  template:
    metadata:
      labels: { app: catalog }
    spec:
      containers:
        - name: web
          image: nginx:1.29-alpine
          ports: [{ containerPort: 80 }]
          readinessProbe:
            httpGet: { path: /, port: 80 }
            periodSeconds: 2`),
      text("The selector cannot be changed later. The server answers `field is immutable`. If it must be different, create a new Deployment and delete the old one."),
      heading("Two borders"),
      text("During the whole update, two rules hold."),
      list(
        "Never more than `replicas + maxSurge` Pods exist (Pods that are just ending are not counted).",
        "Never fewer than `replicas - maxUnavailable` are available.",
      ),
      text("With 10, 1 and 1, this means at most 11 and at least 9. I watched the update from version 1.28 to 1.29."),
      code("Every change of the numbers, in seconds after the start (some lines left out)", `
 0 s: 11 total, 9 available, 2 new
 7 s: 11 total, 9 available, 4 new
14 s: 11 total, 9 available, 6 new
20 s: 11 total, 9 available, 8 new
27 s: 11 total, 9 available, 10 new
31 s: 10 total, 9 available, 10 new
33 s: 10 total, 10 available, 10 new`),
      text("Two are always exchanged at the same time, because the distance between 9 and 11 is 2. Each step takes a little more than 6 seconds: about one second for the start, plus 5 seconds of `minReadySeconds`. Five steps make about half a minute."),
      text("So you can estimate the time before a release: number of copies, divided by surge plus unavailable, times the time per step. With 100 copies, steps of 2 and 60 seconds each, that is 50 minutes."),
      heading("Percentages"),
      text("Both values may be percentages of the wanted number. Surge is rounded up, unavailable is rounded down. With 10 copies and the default of 25 percent, surge is 3 and unavailable is 2. The events confirmed it: the new set went from 0 to 3, the old one from 10 to 8, and the new one on to 5. Together that is 13, exactly the upper border."),
      text("Rounding matters for small numbers. With 3 copies, 25 percent of unavailable is 0. So nothing is stopped before a new Pod is ready."),
      heading("Choose for your case"),
      list(
        "Full strength all the time: `maxUnavailable: 0` and a surge above 0. You need room for the additional Pods. With 20 percent of 10, I saw 12 in total and never fewer than 10 available.",
        "No spare room: `maxSurge: 0` and unavailable above 0. The number shrinks for a while. Do this at quiet hours.",
        "Fast, with double room: `maxSurge: 100%` and `maxUnavailable: 0`. All new Pods start at once, and only when they are ready do the old ones go. With 4 copies, 8 existed for a moment. This comes near to what is called a blue-green release.",
        "Careful: small absolute numbers, and a long `minReadySeconds`.",
      ),
      text("Both cannot be 0, because then no step would be possible. The server refuses it."),
      text("An example with 4 copies and no surge: with 50 percent unavailable, two old ones stop, two new ones start, and then the same again. For a while, half of the strength is missing. With 25 percent, it goes one at a time. That takes twice as many steps, but three quarters are always there."),
      heading("Why the readiness probe is the key"),
      text("The update moves on when a new Pod is ready. Without a readiness probe, a Pod counts as ready as soon as its container runs. Then a version that starts and answers nothing would replace all the good ones within seconds."),
      text("`minReadySeconds` adds a time of observation. Some faults appear only after a while: memory that grows, or a mistake in one of a hundred calls. A Pod that becomes unready in this time does not count, and the update waits."),
      heading("An update that is stuck"),
      text("I released a version whose image does not exist, with a deadline of 20 seconds."),
      code("kubectl get rs (after 27 seconds)", `
NAME                 DESIRED   CURRENT   READY   AGE
catalog-694bc7b6bd   2         2         0       27s
catalog-798cfcdf6f   9         9         9       82s`),
      text("Two new Pods could not start. One old one had been stopped, which was allowed, and then the update stood still. Nine of ten copies went on working. Visitors noticed nothing."),
      code("Asking for the result", `
$ kubectl rollout status deployment/catalog
error: deployment "catalog" exceeded its progress deadline`),
      text("The command ends with exit code 1. So a pipeline can react to it. In the object, the condition `Progressing` is now `False` with the reason `ProgressDeadlineExceeded`."),
      list(
        "The deadline does not run from the beginning of the whole update. Each progress starts it again, for example a new Pod that becomes ready. A slow update of an hour is no fault.",
        "It is only a message. Kubernetes does not go back by itself. Your pipeline or a person must do that.",
        "Choose a deadline longer than image download, start and `minReadySeconds` together. The server requires at least more than `minReadySeconds`.",
      ),
      heading("Two versions side by side"),
      text("During the update, old and new Pods answer at the same time. This has a consequence that no setting removes."),
      text("A reader opens the page and receives a script from an old Pod. A minute later, this script calls the API and reaches a new Pod. So the new API must understand the old script, and it can also happen the other way round. Even with a hard switch from one moment to the next, browsers still have the old script open."),
      list(
        "An API may get new fields. It must not lose or rename any that old callers still use.",
        "For a change that breaks this, take several releases: first support both, then change all callers, then remove the old form.",
        "The same holds for tables in a database that both versions use.",
        "Programs should call each other through an API and a Service, not through a shared library that knows the inner details. Otherwise you must release all of them together.",
      ),
    ],
    check: {
      question: "6 copies, `maxSurge: 50%`, `maxUnavailable: 0`. Between which borders does the number move?",
      options: ["3 and 6", "6 and 12", "3 and 9", "6 and 9"],
      answer: 3,
      why: "Half of 6 is 3 more, so at most 9. Nothing may be missing, so at least 6 are available.",
    },
  },
  {
    slug: "rollback-and-strategies",
    title: "Going back, pausing and other strategies",
    summary: "Return to an earlier version the right way, read the history of a Deployment, pause an update, and know when Recreate is better.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A new version is out, and it has a fault. The first aim is not to understand the fault. The first aim is that visitors see a working site again."),
      heading("The history"),
      text("Each update has a number, the revision. The Deployment keeps the old ReplicaSets, and in them the complete old templates."),
      code("kubectl rollout history deployment/catalog", `
REVISION  CHANGE-CAUSE
1         first release, nginx 1.28
2         nginx 1.29
3         nginx 1.29.1`),
      text("The text on the right comes from the annotation `kubernetes.io/change-cause` on the Deployment itself. Write it into the file, next to the image, and change both together. The earlier option `--record`, which filled it automatically, is deprecated."),
      note("Put this annotation in the metadata of the Deployment, not into the template. A change in the template is an update, so a new comment would replace all Pods."),
      text("`kubectl rollout history deployment/catalog --revision=2` shows the whole template of one revision. The default is to keep 10 old ones. Set `revisionHistoryLimit` to what you really might go back to, for example 14 with daily releases and two weeks. With 0, you cannot go back at all."),
      text("Changing the number of copies does not create a revision."),
      heading("Back"),
      code("The previous one, or a certain one", `
kubectl rollout undo deployment/catalog
kubectl rollout undo deployment/catalog --to-revision=1
kubectl rollout status deployment/catalog`),
      text("Going back is an update like any other. Surge, unavailable and waiting times hold here too, so it also needs its time. It works in the middle of an update that is stuck."),
      text("Look at the history afterwards. I had revisions 1 to 4, where 4 was a broken version, and ran `undo`."),
      code("The history after going back", `
REVISION  CHANGE-CAUSE
1         first release, nginx 1.28
2         nginx 1.29
4         broken
5         nginx 1.29.1`),
      text("Number 3 has disappeared, and its template is now number 5. Kubernetes has not made a copy. It has taken the old ReplicaSet into use again and given it a new number. Then I went back to revision 1, and it became number 6. So never note \"3 is the good one\" for long. Look first."),
      heading("The better way back"),
      text("`undo` changes the cluster, but not your files. Since recent versions, `kubectl` even prints a warning about this. If somebody applies the file on the next day for another reason, the broken version returns."),
      steps(
        "In an emergency: `undo`, because it takes one command.",
        "Right after it: set the image in the file back too, and store it in Git.",
        "Without great hurry: only change the file, best with `git revert`, and apply it. Cluster and files then agree at every moment.",
      ),
      text("If a tool such as Argo CD keeps the cluster in line with Git, only the third way works."),
      text("Not everything goes back with it. The history holds the template of the Pods. A ConfigMap that you changed at the same time, a new column in the database, or a message that has already been sent stays as it is."),
      heading("Pause and continue"),
      code("Stop in the middle and look", `
kubectl rollout pause deployment/catalog
kubectl rollout resume deployment/catalog`),
      text("After a pause in the middle of an update, I had 5 new and 6 old Pods. The condition `Progressing` was `Unknown` with the reason `DeploymentPaused`. Both versions get calls, so you can compare their logs and numbers."),
      text("Two details from the test:"),
      list(
        "When I raised the number from 10 to 20 during the pause, the new Pods were spread over both versions: from 5 and 6 to 10 and 11. The ratio stays about the same.",
        "`undo` is refused during a pause: `you cannot rollback a paused deployment; resume it first`.",
      ),
      text("A pause also helps to combine several changes. Pause, change image and limits and variables, and resume. This gives one update instead of three."),
      heading("Restart without a change"),
      text("`kubectl rollout restart deployment/catalog` replaces all Pods step by step, by the same rules. It only writes the current time into an annotation of the template. Use it when settings have changed that the program reads only at the start."),
      heading("Recreate"),
      text("The second strategy is simple: first all old Pods stop, then all new ones start."),
      code("The other type", `
spec:
  strategy:
    type: Recreate`),
      text("In my test with 4 copies, no copy was available for about 3 seconds. With a program that needs a minute to start, it would be more than a minute."),
      text("It is right in a few cases: when two versions must not run at the same time, for example because both would write to the same files, or when a disk can only be attached to one machine. It is also fine for test environments. For everything that visitors use, take rolling updates."),
      heading("Release only to a few"),
      text("A canary is a small group that gets the new version first. The simple form needs no additional tool. Make two Deployments, `catalog` with 9 copies and `catalog-canary` with 1. Both have the label `app: catalog`, which the Service selects, and differ in a second label `track`. The selectors of the two Deployments must contain this second label too. About one call in ten now reaches the new version."),
      text("If the numbers are good, change the image in the large one and set the canary to 0. For shares without a connection to the number of Pods, such as 1 percent, you need something that divides requests: a Gateway route with weights, or a service mesh. Tools such as Argo Rollouts and Flagger watch the error rate and move the share by themselves."),
      note("Going back is only fast if the old version still fits the data. Therefore change databases in small steps that both versions can live with."),
    ],
    check: {
      question: "After `kubectl rollout undo`, you run `kubectl apply` with your unchanged file. What happens?",
      options: ["Nothing, undo has changed the file", "The faulty version comes back, because it still stands in the file", "apply refuses because of the undo", "The Deployment is deleted"],
      answer: 1,
      why: "undo only changes the object in the cluster. The file must be corrected separately.",
    },
  },
  {
    slug: "services-step-by-step",
    title: "Services, step by step",
    summary: "Give a group of Pods one lasting address, tell the port fields apart, open a Service to the outside, and see where the calls really go.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Pods come and go, and each new Pod has a new address. A program that wrote down the address of a Pod would soon call nobody. A Service is an object with a name and an address that stay. It passes each call to one of the Pods behind it."),
      text("Analogy: a library has one telephone number for the information desk. Who picks up today does not matter to the caller."),
      heading("The file"),
      code("svc.yaml", `
apiVersion: v1
kind: Service
metadata:
  name: catalog
spec:
  type: ClusterIP        # the default
  selector:
    app: catalog         # Pods with this label are meant
  ports:
    - name: http
      port: 8080         # callers use this port of the Service
      targetPort: 80     # the program in the Pod listens here`),
      list(
        "The selector knows only equality, and all lines must fit. A Pod may have more labels than that.",
        "`port` belongs to the Service, `targetPort` to the Pod. Without `targetPort`, the same number is taken.",
        "`targetPort` may also be the name of a port in the Pod file, such as `web`. Then a new version can use another number, and the Service stays unchanged.",
        "A Service with several ports needs a name for each.",
      ),
      text("`kubectl expose deployment catalog --port=8080 --target-port=80` makes the same object without a file. It copies the selector from the Deployment."),
      code("kubectl get svc -o wide", `
NAME         TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)    AGE   SELECTOR
catalog      ClusterIP   10.43.231.48   <none>        8080/TCP   3s    app=catalog
kubernetes   ClusterIP   10.43.0.1      <none>        443/TCP    17m   <none>`),
      text("The cluster IP is chosen when the Service is created. You can ask for a certain free one, but you cannot change it later: the server answers `may not change once set`. The Service `kubernetes` exists in every cluster and leads to the API server."),
      heading("The list behind it"),
      text("The Service does not know the addresses of the Pods. A controller looks for fitting Pods all the time and writes them into an object called EndpointSlice."),
      code("kubectl describe svc catalog (part)", `
Port:              http  8080/TCP
TargetPort:        80/TCP
Endpoints:         10.42.3.50:80,10.42.0.51:80,10.42.1.59:80`),
      text("Look at the slices with `kubectl get endpointslices -l kubernetes.io/service-name=catalog`. The older object `Endpoints` still exists, but it is deprecated. My cluster printed a warning about it."),
      text("This list is the heart of every search for faults. If it is empty, the selector fits no Pod, or the Pods have another label than you think."),
      heading("Who chooses the Pod?"),
      text("I let every web server answer with its own name, and called the Service 300 times. The three Pods got 104, 104 and 92 calls. So it is a draw, not a strict order."),
      text("There is no program in the middle that receives the calls. On every node, kube-proxy watches the Services and the slices, and writes rules into the network part of the Linux kernel. I looked at these rules on one node. For three Pods they say: take the first with probability 0.33333. Otherwise, take the second with probability 0.50000. Otherwise, take the third. The rule then replaces the address of the Service by the address of the Pod."),
      text("This explains some strange things."),
      list(
        "The cluster IP belongs to no network card. A `ping` to it lost 100 percent of its packets, while web calls worked.",
        "The choice is made once per connection. A program that keeps one connection open for hours sends everything to the same Pod. Long connections, as with gRPC, need a balancer that understands the protocol.",
        "A wrong `targetPort` gives `Connection refused`. I set it to 81: the list of endpoints looked fine, but nobody listened there.",
      ),
      text("The rules are written with iptables by default. The newer way, nftables, is stable since version 1.33. A third way, ipvs, is deprecated since 1.35."),
      heading("Only ready Pods"),
      text("A Pod whose readiness probe fails stays in the slice, but it is marked `ready: false`. I made one of three Pods unready and called 100 times: 40, 60 and 0. When the probe succeeds again, calls come back."),
      text("So a Pod can say \"not now\" without being killed. This is also the way to leave calmly during an update."),
      heading("Always the same Pod?"),
      text("With `sessionAffinity: ClientIP`, all calls from one address go to the same Pod. In my test, 50 of 50 calls reached one Pod. This memory lasts 3 hours by default (10,800 seconds)."),
      text("Use it only as a help for old programs. Many users behind one company address all land on the same Pod, and when the Pod dies, its memory of the visitors is gone. It is better to keep such data in a database or a cache."),
      heading("Three types, one inside the other"),
      list(
        "`ClusterIP`: reachable only inside the cluster.",
        "`NodePort`: a ClusterIP, and in addition one port on every node, normally from 30000 to 32767.",
        "`LoadBalancer`: a NodePort, and in addition a balancer that the cloud creates outside the cluster.",
      ),
      code("After changing the type to NodePort", `
catalog   NodePort   10.43.231.48   <none>   8080:30688/TCP`),
      text("So there are now three ports: 30688 on the node, 8080 on the Service, 80 in the Pod. Each of my three nodes answered on 30688, even one without a fitting Pod, because every node has the rules. You can set `nodePort` yourself, but then you must avoid double use."),
      text("Without a cloud, a LoadBalancer has nobody who creates it. `EXTERNAL-IP` shows `<pending>` and stays so. For your own machines there are add-ons for this, for example MetalLB. In a cloud, each such Service usually costs money. Delete it when a test is over."),
      text("Some clouds can create a balancer with an address only for the company network. This is switched on by an annotation, whose name depends on the cloud."),
      heading("Near or far"),
      text("A call to a node port may be sent on to a Pod on another node. The Pod then sees the address of the node, not of the caller. With `externalTrafficPolicy: Local`, a node passes calls only to its own Pods, and the address of the caller stays visible."),
      text("The price: I had one copy, on node-a. Only node-a answered, the two others gave no answer. A cloud balancer notices this with a health check and leaves these nodes out."),
      text("For calls inside, `trafficDistribution: PreferSameZone` or `PreferSameNode` asks to prefer near Pods. That saves time and, in many clouds, money for traffic between zones."),
      note("For a quick look, use `kubectl port-forward svc/catalog 8080:8080`. It chooses one Pod and stays with it, so it is no test of the distribution."),
    ],
    check: {
      question: "A Service exists and its cluster IP answers `Connection refused`, although the slice lists three ready Pods. What is the most likely reason?",
      options: ["The selector does not fit", "`targetPort` is not the port on which the program listens", "The Service has no node port", "The Pods are in another namespace"],
      answer: 1,
      why: "The list has Pods, so the selector fits. A refused connection means that nobody listens on this port at the address.",
    },
  },
  {
    slug: "finding-services-by-name",
    title: "Finding Services by name",
    summary: "Use the cluster's own name service, understand short and long names, reach things outside, and find a broken connection in a fixed order.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A program should not contain addresses. It should call `http://catalog:8080`, on your laptop and in every cluster. For this, each cluster has its own DNS. DNS is the service that turns names into addresses."),
      heading("Who answers?"),
      text("In the namespace `kube-system` runs a Deployment named `coredns`. In front of it stands a Service that is called `kube-dns` for historical reasons. CoreDNS watches the API. As soon as a Service exists, its name can be asked for. You do not have to register anything."),
      text("The kubelet writes the way there into each container."),
      code("cat /etc/resolv.conf (in a Pod)", `
search default.svc.cluster.local svc.cluster.local cluster.local
nameserver 10.43.0.10
options ndots:5`),
      list(
        "`nameserver` is the cluster IP of the Service `kube-dns`.",
        "`search` lists endings that are tried one after the other.",
        "`ndots:5` says: if a name has fewer than five dots, try the endings first.",
      ),
      heading("Short and long names"),
      text("The full name of a Service is `name.namespace.svc.cluster.local`. The last part is the usual domain, but a cluster can have another one. Because of the search list, you rarely write the full name."),
      text("I made two namespaces, `test` and `prod`, with a Service `hall` in each. Then I called from a Pod in `test`."),
      code("Calls from the namespace test", `
hall                           -> answer from test
hall.prod                      -> answer from prod
hall.prod.svc.cluster.local    -> answer from prod
halle                          -> wget: bad address 'halle'`),
      list(
        "In the same namespace, the name alone is enough.",
        "For another namespace, `name.namespace` is enough.",
        "So the same file works in test and in production, without a change: `hall` always means the own neighbour.",
      ),
      text("A namespace is no wall. The call to `prod` simply worked. If it must not, you need a NetworkPolicy."),
      text("The long search list has a price. A name outside, such as `api.example.com`, has only two dots. So the three endings are asked first, in vain. For programs that call outside very often, write a dot at the end (`api.example.com.`), or set a smaller `ndots` in `dnsConfig` of the Pod."),
      note("Trap: `nslookup` in the small busybox image does not use the search list. For `hall.prod` it said that the name does not exist, while `wget` in the same Pod worked. Ask with the full name."),
      heading("Every Pod by itself"),
      text("Normally, a Service name leads to one address, the cluster IP. With `clusterIP: None`, the Service is called headless. It has no own address, and DNS returns the addresses of all ready Pods. In my test these were three."),
      text("This is for programs that want to choose themselves, such as clients of a database with several copies. DNS answers are then as short-lived as the Pods. Some programs remember an answer for too long. Java, for example, has its own memory for names, with the setting `networkaddress.cache.ttl`. Behind a normal Service this does no harm, because the cluster IP stays."),
      heading("The older way: variables"),
      text("The kubelet also puts each Service of the namespace into the environment of a new container."),
      code("env (in a Pod, a part)", `
CATALOG_SERVICE_HOST=10.43.231.48
CATALOG_SERVICE_PORT=8080
CATALOG_PORT=tcp://10.43.231.48:8080`),
      text("There is a trap: only Services that existed before the Pod are there. If you create the Service later, the variables are missing until the Pod is replaced. DNS does not have this problem. With `enableServiceLinks: false` in the Pod, you switch the variables off. This helps when a program is confused by a variable like `CATALOG_PORT`."),
      heading("Things outside the cluster"),
      text("Perhaps the database runs on an old server and will stay there. Your programs should still use a cluster name. Then you can move the database later without touching them. There are two ways."),
      code("A name for a name", `
apiVersion: v1
kind: Service
metadata: { name: members-db, namespace: prod }
spec:
  type: ExternalName
  externalName: db1.library.example`),
      text("This only makes an alias in DNS. No traffic passes through Kubernetes. The other side sees the name `members-db` in the call, though. With HTTPS, the certificate will not fit this name, and a web server may not know it."),
      code("A name for an address", `
apiVersion: v1
kind: Service
metadata: { name: members-db, namespace: test }
spec:
  ports: [{ name: sql, port: 5432 }]
---
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: members-db-1
  namespace: test
  labels: { kubernetes.io/service-name: members-db }
addressType: IPv4
ports: [{ name: sql, port: 5432 }]
endpoints: [{ addresses: ["192.0.2.40"] }]`),
      text("This Service has no selector, so no controller fills the list. You write it yourself. The label connects both. Nobody checks whether the address is alive. If the server moves, you must change the slice."),
      text("Test and production can now use the same name for different things: a Pod with a test database here, the old server there."),
      heading("A fixed order for finding faults"),
      text("A call fails. Go from the caller to the Pod, one station at a time."),
      steps(
        "Is the name known? In a Pod: `nslookup catalog.default.svc.cluster.local`.",
        "Does the Service exist, in the namespace that you think? `kubectl get svc -A`.",
        "Has it Pods behind it? Look at the slices. If they are empty, compare the selector with `kubectl get pods --show-labels`.",
        "Are the Pods ready? If not, look at the probe and at the logs.",
        "Does a Pod answer directly? Call its own address and `targetPort`. If yes, the port of the Service is wrong. If no, the program is broken, or it listens only on 127.0.0.1.",
        "Does a NetworkPolicy forbid the call?",
      ),
      text("If no name works at all, look at DNS itself."),
      code("When all names fail", `
nslookup kubernetes.default.svc.cluster.local              # in a Pod: must always work
kubectl -n kube-system get pods,svc,endpointslices -l k8s-app=kube-dns
kubectl -n kube-system logs -l k8s-app=kube-dns
kubectl -n kube-system rollout restart deployment coredns  # new Pods for it`),
      text("Compare also the `nameserver` in the Pod with the cluster IP of `kube-dns`. They must be equal."),
      note("Keep a Pod with tools ready: `kubectl run desk --image=busybox:1.37 --restart=Never -- sleep 1d`. From there you see the network as your programs see it."),
    ],
    check: {
      question: "A program in the namespace `test` calls `http://loans`. A Service `loans` exists only in `prod`. What happens?",
      options: ["The call reaches `prod`, because names are unique in the cluster", "Kubernetes copies the Service to `test`", "The call waits until a Service exists", "The name is not found"],
      answer: 3,
      why: "The short name is completed with the own namespace. `loans.prod` would work.",
    },
  },
  {
    slug: "ingress-and-gateway-api",
    title: "Ingress and the Gateway API",
    summary: "Lead many host names and paths through one entrance, add TLS, avoid the traps with paths, and write routes in the newer Gateway API.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("With a LoadBalancer for each program, a library with 20 programs would pay for 20 balancers. But web calls contain more than an address. They name the host and the path. One entrance can read this and send each call to the right Service. This is called routing at layer 7, the layer of HTTP. A Service works at layer 4: it sees only addresses and ports."),
      heading("Two halves"),
      text("An Ingress is only an object with rules. A program must read the rules and do the work: the Ingress controller. It is not part of a normal cluster. You install one, and it stands behind a single LoadBalancer. Well-known ones are Traefik, HAProxy, and those of the clouds."),
      note("The most used one of the past, ingress-nginx, was retired in March 2026 and gets no more fixes, not even for security. If you find it in a cluster, plan the move. Other controllers with \"nginx\" in the name are different products."),
      code("ingress.yaml", `
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: library
spec:
  ingressClassName: traefik      # which controller shall do it
  rules:
    - host: library.test
      http:
        paths:
          - path: /loans
            pathType: Prefix
            backend: { service: { name: loans, port: { number: 80 } } }
          - path: /
            pathType: Prefix
            backend: { service: { name: catalog, port: { number: 8080 } } }`),
      text("`kubectl get ingressclass` shows the possible classes. One of them can be marked as the default. In old files the class stands in an annotation."),
      text("A class that nobody serves is no error. I tried it: the object was created without complaint, and every call got 404. So if nothing happens, check the class first."),
      heading("Which rule wins?"),
      list(
        "First the host must fit. A host may begin with a star, as in `*.library.test`. A rule without host fits all.",
        "Then the longest fitting path wins. With equal length, `Exact` wins before `Prefix`.",
        "If nothing fits, the controller answers itself, usually with 404. With `defaultBackend` you can name a Service for this case.",
      ),
      text("To test without real DNS, tell curl the address: `curl --resolve library.test:80:172.19.0.2 http://library.test/`. Or write the name into the file `hosts` of your computer."),
      heading("Traps with paths"),
      text("The path is not cut off. I called `/loans/`, and the program `loans` received `/loans/`, not `/`. If it has its pages directly at `/`, it answers 404. There are three ways out."),
      list(
        "The program knows its beginning, for example by a setting \"base path\". This is the cleanest way.",
        "The controller removes the part. In an Ingress, every controller has its own annotation for this.",
        "Each program gets its own host, such as `loans.library.test`. Then there is no beginning to remove.",
      ),
      text("If the controller removes the part, look at the links in the pages. An image with the address `/logo.png` is then asked for at the catalog, not at `loans`."),
      text("And controllers differ. By the rules, `Prefix` compares whole parts between the slashes, so `/loansome` does not belong to `/loans`. My controller, Traefik 3.6 with its default settings, sent it to `loans` all the same. Test such edges before you change the controller."),
      heading("Several files, one entrance"),
      text("Each team can have its own Ingress for the same host. The controller joins them. If two define the same host and path, the result is not laid down. Do not rely on it."),
      text("An Ingress may point only to Services of its own namespace. But anybody who may create an Ingress can claim any host. In a cluster with several teams, a policy should check which team may use which names."),
      heading("TLS"),
      text("TLS encrypts the way from the browser to the entrance. Key and certificate stand in a Secret of a special type."),
      code("Certificate and rule", `
kubectl create secret tls library-tls --cert=tls.crt --key=tls.key

# in the Ingress, below spec:
  tls:
    - hosts: [library.test]
      secretName: library-tls`),
      text("`kubectl get ingress` then showed the ports `80, 443`, and curl got an answer over HTTPS. If the Secret is missing or does not fit the host, most controllers show a certificate of their own, and browsers warn."),
      text("Certificates run out. An add-on such as cert-manager requests and renews them automatically. Between the entrance and the Pods the calls are normally not encrypted."),
      heading("Why a successor?"),
      text("The Ingress object knows only host, path and TLS. All else, such as redirects, rewriting, weights or timeouts, went into annotations that differ from controller to controller. It is frozen: it stays and works, but nothing new is added. New development happens in the Gateway API. Its kinds are not built in. They are installed as extensions, usually together with a controller."),
      text("The work is divided among three people."),
      list(
        "GatewayClass: which controller. The provider of the platform makes it.",
        "Gateway: which ports, which certificates, and who may attach routes. The people who run the cluster make it.",
        "HTTPRoute: which paths go to which Service. The team of the program makes it. For gRPC there is GRPCRoute.",
      ),
      code("gateway.yaml", `
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: front-door }
spec:
  gatewayClassName: traefik
  listeners:
    - name: web
      protocol: HTTP
      port: 8000
      allowedRoutes: { namespaces: { from: Same } }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: loans }
spec:
  parentRefs: [{ name: front-door }]
  hostnames: ["new.library.test"]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /loans } }]
      filters:
        - type: URLRewrite
          urlRewrite: { path: { type: ReplacePrefixMatch, replacePrefixMatch: / } }
      backendRefs:
        - { name: loans, port: 80, weight: 9 }
        - { name: loans-next, port: 80, weight: 1 }`),
      text("Here the rewriting is a normal field. A call to `/loans` reached the program as `/`. The weights divide the calls: of 200, 180 went to the old and 20 to the new version. That is a canary release without counting Pods."),
      heading("Ask the object"),
      text("Gateway objects report their state clearly. The Gateway shows `PROGRAMMED True` when it is ready. I also made a route in another namespace, which `from: Same` does not allow."),
      code("From the status of the HTTPRoute", `
type: Accepted   status: False   reason: NotAllowedByListeners`),
      text("An Ingress would have said nothing. So with a Gateway, `kubectl describe httproute` is the first step when a page is missing."),
    ],
    check: {
      question: "An Ingress has the paths `/` and `/loans`, both `Prefix`. Where does `/loans/new` go?",
      options: ["To `/`, because it is written first", "To `/loans`, because the longest fitting path wins", "To both in turn", "To neither, because the path is not equal"],
      answer: 1,
      why: "The order in the file does not matter. Both fit, and `/loans` is longer.",
    },
  },
  {
    slug: "volumes-and-claims",
    title: "Volumes, claims and storage classes",
    summary: "Give a Pod a disk that outlives it, let the cluster create disks by class, choose access modes, and keep data when a claim is deleted.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("The files in a container disappear with the container. A folder of the kind `emptyDir` disappears with the Pod. For a database, this is not enough. It needs a disk that is still there when the Pod has been replaced, perhaps on another node."),
      heading("Three objects"),
      list(
        "PersistentVolume (PV): the entry for one real disk or network folder. It belongs to no namespace.",
        "PersistentVolumeClaim (PVC): the wish of a program: \"1 GiB, writable\". It lives in a namespace, beside the Pod.",
        "StorageClass (SC): a kind of storage that the cluster can create itself, for example fast or cheap.",
      ),
      text("Analogy: the class is the catalogue of a furniture shop, the claim is an order, and the volume is the shelf that was delivered."),
      text("The real disk stands outside: in a cloud, in a storage system, or on a network server (NFS). A driver connects it. Drivers use a common interface called CSI (Container Storage Interface), and run as Pods in the cluster. Earlier, drivers were part of Kubernetes itself. Today each driver can be updated alone, without a new Kubernetes."),
      note("One real disk belongs to exactly one PV. You cannot cut a disk of 50 GiB into two PVs. And the storage must be reachable from the nodes: a disk of one cloud is of no use in another."),
      heading("The order"),
      code("claim.yaml", `
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: loans-data
spec:
  accessModes: [ReadWriteOnce]
  # storageClassName: fast     # without it, the default class is used
  resources:
    requests:
      storage: 1Gi`),
      code("The Pod names the claim, never the disk", `
spec:
  volumes:
    - name: data
      persistentVolumeClaim: { claimName: loans-data }
  containers:
    - name: main
      image: busybox:1.37
      command: [sh, -c, "echo written by $HOSTNAME >> /data/log; sleep 1d"]
      volumeMounts:
        - { name: data, mountPath: /data }`),
      text("So the Pod file says nothing about the kind of disk. It fits every cluster that has a class for it."),
      text("My cluster has one class, `local-path`, marked `(default)`. After I had made the claim, nothing happened."),
      code("kubectl describe pvc loans-data (end)", `
WaitForFirstConsumer   waiting for first consumer to be created before binding`),
      text("This is correct, no fault. The class waits for the first Pod. Only then is it known on which node, and in which zone, the disk must be. The other setting, `Immediate`, creates the disk at once. In a cloud with several zones, it can then lie in a zone where the Pod finds no room."),
      text("When I started the Pod, the claim became `Bound` within seconds, and a PV with a long name appeared. I deleted the Pod, and started another one with the same claim."),
      code("cat /data/log, in the second Pod", `
written by writer
written by writer2`),
      text("The data lives longer than the Pod."),
      heading("The class"),
      code("class.yaml", `
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: keep
provisioner: rancher.io/local-path        # which driver creates the disk
reclaimPolicy: Retain                     # default: Delete
volumeBindingMode: WaitForFirstConsumer   # default: Immediate
allowVolumeExpansion: true                # if the driver can do it
# parameters: { ... }                     # words that only this driver knows`),
      list(
        "One class stands for one kind of storage of one driver. For \"fast\", \"fast and copied twice\" and \"slow archive\" you need three.",
        "The values in `parameters` depend on the driver: the type of disk, encryption, speed. Its documentation lists them.",
        "The important fields cannot be changed later. The server answered `field is immutable`. Make a new class instead.",
        "With `allowVolumeExpansion`, you make a disk larger by writing a larger number into the claim. Smaller is not possible.",
        "Two more fields are rare: `allowedTopologies` limits the zones, and `mountOptions` passes options to the file system.",
        "Do not rely on the default class in production. Write the name into the claim.",
      ),
      text("The class itself does nothing. The driver watches the claims, creates the disk, and enters the PV."),
      heading("Who may write at the same time?"),
      list(
        "`ReadWriteOnce` (RWO): one node may use it for reading and writing.",
        "`ReadOnlyMany` (ROX): many nodes, only reading.",
        "`ReadWriteMany` (RWX): many nodes, all writing. This needs a file system over the network, such as NFS.",
        "`ReadWriteOncePod` (RWOP): only one Pod in the whole cluster.",
      ),
      text("Many people read RWO as \"one Pod\". This is wrong. I started two Pods with the same RWO claim on one node. Both ran and wrote into the same file. With RWOP, the second stayed `Pending`, and the reason named the claim as already in use. For a database, RWOP is the honest choice, if the driver supports it."),
      text("A claim and a volume always belong together, one to one. Several Pods can use one claim, but one volume never serves two claims."),
      heading("Keep or delete"),
      text("What happens when you delete the claim? This is decided by the reclaim policy of the volume."),
      list(
        "`Delete`: the PV and the real disk are deleted. The data is gone. This is the default for disks that a class created.",
        "`Retain`: both stay. The PV gets the state `Released`.",
      ),
      text("There is one protection. While a Pod uses the claim, the deletion waits. The claim showed `Terminating`, and went only after the last Pod had stopped."),
      text("With my class `keep`, I deleted the claim and made it again, with `volumeName` pointing at the old PV. It stayed `Pending`: `already bound to a different claim`. The PV still remembers the old claim, even if the new one has the same name. This is on purpose, so that nobody gets foreign data by accident."),
      code("Use a released volume again", `
kubectl get pv                    # STATUS Released
kubectl patch pv NAME --type=json \\
  -p '[{"op":"remove","path":"/spec/claimRef"}]'`),
      text("After that, the claim was `Bound`, and the old file was there. If you no longer need the data, delete the PV, and then also the real disk in the cloud. With `Retain`, nobody does this for you, and the disk goes on costing money."),
      note("Before you change anything important, look at `kubectl get pv`. You can switch a single existing volume to Retain: `kubectl patch pv NAME -p '{\"spec\":{\"persistentVolumeReclaimPolicy\":\"Retain\"}}'`."),
      heading("A disk that somebody made by hand"),
      text("Without a class, an administrator writes the PV. The claim finds it by size, mode and labels."),
      code("A folder on a network server", `
apiVersion: v1
kind: PersistentVolume
metadata:
  name: old-scans
  labels: { content: scans }
spec:
  capacity: { storage: 50Gi }
  accessModes: [ReadWriteMany]
  storageClassName: ""
  nfs: { server: 192.0.2.50, path: /scans }`),
      text("The claim then gets `storageClassName: \"\"` and a `selector` with the same label. The empty string matters: without it, the default class would create a new disk."),
      heading("A single database"),
      text("The simplest reliable database in a cluster is one Pod with one claim. A Deployment with `replicas: 1` and the strategy `Recreate` looks after it. Recreate means that the old Pod stops before the new one starts, so two never write into the same files. I did this with PostgreSQL, deleted the Pod, and found my row again in the new one."),
      text("This is not worse than one database on one machine. During a restart or an update it is away for a short time. If you cannot accept this, you need copies: a StatefulSet, an operator, or a database service of the cloud."),
      note("Disks on the node itself, as in my test cluster, are tied to that node. A Pod that I forced to another node stayed `Pending`: `didn't match PersistentVolume's node affinity`. If the node dies, the data is gone. And no kind of volume replaces a backup."),
    ],
    check: {
      question: "A claim shows `Pending`, and no Pod uses it yet. The class has `WaitForFirstConsumer`. What do you do?",
      options: ["Delete the class and create it again", "Create a PV by hand", "Nothing: start the Pod", "Change the access mode"],
      answer: 2,
      why: "The disk is created only when the first Pod needs it, so that it lies in the right place.",
    },
  },
  {
    slug: "configmaps-and-secrets",
    title: "ConfigMaps and Secrets",
    summary: "Keep settings out of the image, bring them into containers in three ways, know which way follows a change, and treat Secrets with care.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Imagine a program with its settings inside the image. For test and production you would build two images. Then you would test one, and release the other. A typo in the opening hours would mean a new image. And the image for production would contain the password."),
      text("So we separate the two: one image for all places, and the settings beside it. Kubernetes has two objects for settings. A ConfigMap holds normal ones. A Secret holds confidential ones."),
      heading("Making a ConfigMap"),
      text("It is a list of names and values. A value can be one word or a whole file."),
      code("From words and from a file", `
kubectl create configmap library-config \\
  --from-literal=LANGUAGE=en \\
  --from-literal=PAGE_SIZE=20 \\
  --from-file=hours.conf`),
      code("The same as a file", `
apiVersion: v1
kind: ConfigMap
metadata:
  name: library-config
data:
  LANGUAGE: en
  PAGE_SIZE: "20"          # numbers need quotes: all values are text
  hours.conf: |            # the line | begins a text of several lines
    open=9
    close=18`),
      list(
        "There is no `spec` and no `status`, because nothing is running here. The part is called `data`.",
        "With `--from-file`, the name of the file becomes the key. `--from-file=key=file` chooses another key. A whole folder works, too.",
        "Keys may contain letters, digits, `-`, `_` and `.`. A space was refused.",
        "Contents that are no text land in the field `binaryData`.",
        "All together may have at most 1 MiB. ConfigMaps are for settings, not for data.",
      ),
      heading("Three ways into the container"),
      code("reader.yaml (part)", `
containers:
  - name: app
    image: busybox:1.37
    command: [sh, -c, "echo started with $(LANGUAGE); sleep 1d"]    # 2
    env:
      - name: LANGUAGE                                              # 1
        valueFrom:
          configMapKeyRef: { name: library-config, key: LANGUAGE }
    volumeMounts:
      - { name: settings, mountPath: /etc/library }                 # 3
volumes:
  - name: settings
    configMap: { name: library-config }`),
      steps(
        "As a variable of the environment. To take all entries at once, use `envFrom` with a `configMapRef`.",
        "As part of the start command. Kubernetes itself replaces `$(NAME)` with round brackets by the variable.",
        "As files: each key becomes a file in the folder, here `/etc/library/hours.conf`. In the volume, a list `items` chooses single keys and gives them other file names.",
      ),
      text("The program does not notice that Kubernetes is there. It reads a variable or a file, as everywhere. A program could also ask the API for its settings, but then it runs only in Kubernetes."),
      heading("What happens after a change?"),
      text("I changed `LANGUAGE` and the opening hours in the running cluster."),
      list(
        "The file in the folder had the new contents after 82 seconds. The kubelet looks from time to time, so expect up to one or two minutes.",
        "The variable still had the old value. Variables are set only at the start of the container.",
        "A single file mounted with `subPath` also stayed old. `subPath` puts one file into a folder without hiding the other files there. The price is that it gets no updates.",
      ),
      text("The exchange of the files is clean. The folder contains a link `..data`, which is switched to a new folder in one step. So a program never sees half of the old and half of the new settings."),
      text("But nobody tells the program. It must watch the file, or be restarted. Many teams therefore choose a simpler and safer way: a new ConfigMap for each change, for example `library-config-v8`, and the new name in the Deployment. This starts a normal rolling update, and you can go back to the old settings. Tools such as Kustomize make such names automatically."),
      note("With `immutable: true`, the contents can no longer be changed. The server refused my change. This protects against accidents, and large clusters save work."),
      heading("When it is missing"),
      code("Two Pods that name a ConfigMap which does not exist", `
NAME       READY   STATUS                       RESTARTS   AGE
miss-env   0/1     CreateContainerConfigError   0          13s
miss-vol   0/1     ContainerCreating            0          13s`),
      text("`kubectl describe pod` shows the reason: `configmap \"nope\" not found`. As soon as you create it, the Pod goes on by itself. If the setting is not important, write `optional: true`. The object must be in the namespace of the Pod."),
      heading("Secrets"),
      text("A Secret looks and works in the same way. You use `secretKeyRef` and a volume of the kind `secret`."),
      code("Make one and look at it", `
kubectl create secret generic loans-db \\
  --from-literal=user=loans --from-literal=password='blue-Lamp-42'
kubectl get secret loans-db -o yaml
# data:
#   password: Ymx1ZS1MYW1wLTQy
#   user: bG9hbnM=`),
      text("This is not encrypted. It is base64, another way to write bytes, and everybody can turn it back with `base64 -d`. In your own file, you can write normal text under `stringData`; the server converts it."),
      text("So what is better than in a ConfigMap?"),
      list(
        "You can give rights for Secrets separately from those for settings.",
        "`kubectl describe` shows only the length.",
        "A node receives only the Secrets of its own Pods. It keeps the files in memory, not on the disk. In my Pod, `/etc/db` was a `tmpfs`, mounted for reading only.",
        "The cluster can encrypt them before it stores them. This is off by default in a cluster that you build yourself.",
      ),
      code("Files are better than variables here", `
volumes:
  - name: db
    secret: { secretName: loans-db, defaultMode: 0400 }   # only the owner may read`),
      text("A variable is easily printed into a log, or passed on to each program that is started."),
      heading("Special types"),
      list(
        "`kubernetes.io/tls`: a certificate and its key. With it, one proxy image can serve every environment, each with its own certificate.",
        "`kubernetes.io/dockerconfigjson`: the login to a private registry. Make it with `kubectl create secret docker-registry`, and name it in the Pod under `imagePullSecrets`. If you enter it in the service account, all its Pods get it.",
      ),
      text("In old clusters, each service account had a Secret with a token that never ended. Since version 1.24 this no longer happens. Pods now get a token that ends after a short time and is renewed."),
      heading("Rules for daily work"),
      list(
        "Never put a Secret with its contents into Git. Base64 protects nothing.",
        "To renew one from files: `kubectl create secret generic NAME --from-file=... --dry-run=client -o yaml | kubectl apply -f -`.",
        "Everybody who may start Pods in a namespace can also read its Secrets, by mounting them. Divide by namespaces.",
        "For high demands, keep the passwords in a separate vault or in the key service of the cloud. A driver or an operator brings them into the Pod.",
      ),
    ],
    check: {
      question: "You change a ConfigMap. The program reads its values from environment variables. When does it see the change?",
      options: ["At once", "After about one minute", "When its Pod is replaced", "Never, not even after a restart"],
      answer: 2,
      why: "Variables are set when the container starts. Only files in a volume follow later.",
    },
  },
  {
    slug: "daemonsets-jobs-and-cronjobs",
    title: "DaemonSets, Jobs and CronJobs",
    summary: "Run one helper on every node, let work run to its end once or many times, and start it by the clock, with the traps of each.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A Deployment is for programs that run for ever and do not care where. Three other controllers serve other wishes: one on each node, once until finished, and again and again by the clock."),
      heading("One on each node"),
      text("Some programs belong to a machine: they collect its logs, measure it, or connect it to the network. You need exactly one per node, and also on nodes that join tomorrow. A DaemonSet does this."),
      code("log-reader.yaml", `
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: log-reader
spec:
  minReadySeconds: 5
  updateStrategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 1 }
  selector:
    matchLabels: { app: log-reader }
  template:
    metadata:
      labels: { app: log-reader }
    spec:
      containers:
        - name: reader
          image: busybox:1.37
          command: [sh, -c, "ls /host/log | wc -l; sleep 1d"]
          resources:
            requests: { cpu: 50m, memory: 32Mi }
            limits: { memory: 64Mi }
          volumeMounts:
            - { name: logs, mountPath: /host/log, readOnly: true }
      volumes:
        - name: logs
          hostPath: { path: /var/log }      # a folder of the node itself`),
      text("There is no `replicas`. The number comes from the nodes. On my three nodes, three Pods appeared. When I deleted one, a new one came on the same node."),
      text("Every request here is multiplied by the number of nodes. So keep the helpers small."),
      text("A `hostPath` opens a door to the machine. Mount it for reading only, and only the folder that you need. Give the right to do so only to few people."),
      heading("Only on some nodes"),
      text("Give the wanted nodes a label, and ask for it in the template."),
      code("Only nodes with a fast disk", `
kubectl label node node-b disk=fast
# in the template, below spec:
#   nodeSelector: { disk: fast }
kubectl label node node-b disk-          # takes the label away`),
      text("With the label, one Pod started on node-b. When I removed the label, the Pod was removed as well."),
      text("A node can also refuse Pods with a mark called a taint. Such nodes get no Pod of the DaemonSet, unless the template contains a fitting `tolerations`. In my test, the wanted number fell from 3 to 2 after `kubectl taint node node-b only=scans:NoSchedule`. This is the usual reason why a helper is missing on control plane nodes. A cordoned node (closed for normal work with `kubectl cordon`), however, still gets its helpers: Kubernetes adds this permission itself."),
      heading("Updating the helpers"),
      text("A change of the template replaces the Pods node by node. By default, the old one stops first, and then the new one starts. So for a moment, the node has no helper. My three nodes with 5 seconds of `minReadySeconds` took 28 seconds, including the download of the image."),
      list(
        "Duration: about number of nodes, times start plus `minReadySeconds`, divided by `maxUnavailable`. Begin with 1. Raise it only when the time really disturbs.",
        "`kubectl rollout status`, `history` and `undo` work as with a Deployment.",
        "With `type: OnDelete`, a Pod changes only when you delete it.",
      ),
      text("Do not build \"one per node\" out of a Deployment with many placement rules. And do not use a DaemonSet for a web program: its number should follow the visitors, not the machines."),
      heading("Work that ends"),
      text("A Job starts Pods until the work has succeeded. Success means exit code 0. Use it for a change of database tables, an import, or a calculation. A bare Pod would not be replaced when its node dies."),
      code("scan.yaml", `
apiVersion: batch/v1
kind: Job
metadata:
  name: scan-shelves
spec:
  completions: 6              # so many successes are needed
  parallelism: 2              # so many at the same time
  completionMode: Indexed     # each Pod gets its own number
  backoffLimit: 3             # so many repetitions (default 6)
  activeDeadlineSeconds: 600  # stop after this time in any case
  ttlSecondsAfterFinished: 3600   # then delete the Job and its Pods
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: scan
          image: busybox:1.37
          command: [sh, -c, "echo shelf $JOB_COMPLETION_INDEX; sleep 3"]`),
      text("Two at a time, each more than 3 seconds: after 18 seconds, six Pods were `Completed`, and their logs said shelf 0 to shelf 5. The Job and its Pods stay, so that you can read the logs. `ttlSecondsAfterFinished` cleans up later."),
      heading("Three patterns"),
      list(
        "Once: leave out both numbers. Both are then 1.",
        "A fixed number of parts: set `completions` and `parallelism`. With `Indexed`, each Pod knows which part is its own.",
        "A queue: set only `parallelism`. Each Pod takes work from a queue until it is empty, and then ends with 0. As soon as one has succeeded, no new Pods are started, and the others may finish.",
      ),
      text("I tried the queue with 30 book covers in Redis and three workers. They finished 15, 8 and 7 of them. A fast worker simply takes more."),
      note("A simple \"take from the list\" loses the piece when the worker dies in the middle. Real queues give a piece back if nobody confirms it."),
      heading("When it fails"),
      text("`restartPolicy` must be `Never` or `OnFailure`. `Always` is refused, because then a Job would never end. I started two Jobs that always fail, with `backoffLimit: 2`."),
      list(
        "`Never`: three failed Pods lay there, and their logs could be read.",
        "`OnFailure`: the same Pod restarted its container. At the end, the Pod was gone, and with it the logs.",
      ),
      text("Both ended as `Failed` with the reason `BackoffLimitExceeded`. The waiting time between tries grows: 10, 20, 40 seconds. So `Never` is better for searching a fault, and `OnFailure` leaves less rubbish behind."),
      list(
        "A program that hangs does not fail. Set `activeDeadlineSeconds`, or a liveness probe.",
        "In rare cases, the same work runs twice, for example when a node loses its connection. So write the work in such a way that a second run does no harm. This is called idempotent.",
        "You need no labels. The Job gives its Pods a unique one, so that two Jobs never mix their Pods.",
      ),
      heading("By the clock"),
      code("reminders.yaml", `
apiVersion: batch/v1
kind: CronJob
metadata:
  name: reminders
spec:
  schedule: "30 6 * * 1-5"        # minute hour day month weekday: 6:30, Monday to Friday
  timeZone: "Europe/Berlin"       # else the clock of the control plane counts
  concurrencyPolicy: Forbid       # Allow (default), Forbid or Replace
  startingDeadlineSeconds: 600    # how late a missed start may be made up
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - { name: send, image: "registry.library.example/reminders:4" }`),
      text("At each time, the CronJob makes a Job, and the Job makes a Pod. `concurrencyPolicy` answers the question: what if the last one is still running? I let work of 80 seconds start each minute with `Forbid`. The event said `Not starting job because prior execution is running`."),
      list(
        "`*/15` means every 15th minute. An hour `*/5` does not mean \"every five hours\": it means 0, 5, 10, 15 and 20 o'clock, so the last gap is only four hours.",
        "Do not plan at 2:30 at night, if your time zone has summer time. This hour is missing on one night of the year, and comes twice on another.",
        "Try it now: `kubectl create job try-1 --from=cronjob/reminders`.",
        "Pause it: `kubectl patch cronjob reminders -p '{\"spec\":{\"suspend\":true}}'`.",
      ),
    ],
    check: {
      question: "A Job has `completions: 10` and `parallelism: 4`. One Pod fails once. How many Pods end with success?",
      options: ["4", "10", "9", "11"],
      answer: 1,
      why: "The Job goes on until ten have succeeded. The failed one is replaced and does not count.",
    },
  },
  {
    slug: "statefulsets-step-by-step",
    title: "StatefulSets, step by step",
    summary: "Give each copy a lasting name, address and disk, watch the order of start and stop, update from the top, and avoid stuck sets.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The Pods of a Deployment are all alike. Any can be replaced by any other. A database with several copies is different: one copy receives the writing, the others follow it. They must know each other by name, and each must find its own files again."),
      text("A StatefulSet gives three lasting things to each Pod: a name, a DNS address, and its own disk."),
      heading("The file"),
      code("archive.yaml", `
apiVersion: v1
kind: Service
metadata: { name: archive }
spec:
  clusterIP: None                 # headless: only names, no common address
  selector: { app: archive }
  ports: [{ name: web, port: 80 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: archive }
spec:
  serviceName: archive            # the Service above
  replicas: 3
  selector:
    matchLabels: { app: archive }
  template:
    metadata:
      labels: { app: archive }
    spec:
      terminationGracePeriodSeconds: 10
      containers:
        - name: web
          image: nginx:1.29-alpine
          ports: [{ name: web, containerPort: 80 }]
          readinessProbe: { httpGet: { path: /, port: web }, periodSeconds: 2 }
          volumeMounts: [{ name: data, mountPath: /usr/share/nginx/html }]
  volumeClaimTemplates:           # one claim for each Pod
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources: { requests: { storage: 100Mi } }`),
      text("In my test, each Pod wrote `I am` and its name into its own disk at the first start."),
      heading("In order"),
      code("The Pods while the set starts", `
archive-0 0/1 ContainerCreating
archive-0 1/1 Running   archive-1 0/1 Pending
archive-0 1/1 Running   archive-1 1/1 Running   archive-2 0/1 Pending`),
      text("The numbers begin with 0. The next Pod is created only when the one before is ready. So number 1 can rely on number 0 being there. When you make the set smaller, it goes the other way: the highest number stops first."),
      text("If your program does not need the order, set `podManagementPolicy: Parallel`. Then growing and shrinking happen at once. The names stay, and updates still go one by one."),
      heading("A name for each"),
      text("The headless Service in `serviceName` makes a DNS name for each Pod: `archive-1.archive` in the same namespace, or in full `archive-1.archive.default.svc.cluster.local`. The name `archive` alone returned the addresses of all three."),
      code("Asking for the names of all members (SRV records)", `
nslookup -type=srv _web._tcp.archive.default.svc.cluster.local
... service = 0 33 80 archive-0.archive.default.svc.cluster.local
... service = 0 33 80 archive-1.archive.default.svc.cluster.local
... service = 0 33 80 archive-2.archive.default.svc.cluster.local`),
      text("A SRV record contains the port and the name. So a program can find all members without a fixed list. It must be written for this."),
      text("Only ready Pods are listed. Some databases must find each other before they can become ready. For these, set `publishNotReadyAddresses: true` in the Service."),
      heading("A disk for each"),
      text("The claims are called template, set and number: `data-archive-0`, `data-archive-1`, `data-archive-2`. I deleted the Pod `archive-1`. Four seconds later there was a new one with the same name and a new address, and it still answered `I am archive-1` from its old disk."),
      text("Then I made the set smaller, from 3 to 1. All three claims stayed. When it grew to 3 again, `archive-2` found its old file."),
      text("This is careful, but the disks cost money. With `persistentVolumeClaimRetentionPolicy` you decide what happens: `whenScaled: Delete` removed the claim of a Pod that was no longer wanted, and `whenDeleted` does the same when the whole set is deleted. Both are `Retain` by default."),
      heading("Updates from the top"),
      text("A new template starts an update from the highest number down to 0, one at a time. Each must be ready before the next stops. The highest is therefore a natural first test."),
      code("First only number 2, then all", `
kubectl patch sts archive \\
  -p '{"spec":{"updateStrategy":{"rollingUpdate":{"partition":2}}}}'
kubectl set image sts/archive web=nginx:1.28-alpine
# archive-0, archive-1: 1.29      archive-2: 1.28`),
      text("With `partition: 2`, only Pods with the number 2 or higher get the new template. If it is good, set the value to 0, and the rest follows."),
      note("A trap that I met: a wrong image was released, and `archive-2` could not start. I went back to the good image, but the Pod went on hanging. The set waits until the broken Pod is ready, which will never happen. Delete this Pod by hand. Six seconds later, everything was fine."),
      heading("Stopping and deleting"),
      text("If one Pod is not ready, a smaller number has to wait. I made `archive-0` unready and asked for 2 instead of 3. Nothing was stopped until `archive-0` was ready again. This protects the data: two members should not be missing at the same time."),
      text("Deleting the set itself does not promise an order. If the order matters, scale to 0 first, then delete. The claims stay. Give the programs enough time to write everything: `terminationGracePeriodSeconds` should be at least 10, and for databases often much more."),
      text("Most fields cannot be changed later, for example `serviceName` or the templates for the claims. To change them, delete the set with `--cascade=orphan`, so that the Pods go on running, and create it again with the same selector."),
      heading("When a node is silent"),
      text("If a node no longer answers, nobody knows whether it is dead or only cut off. Its Pod may still be writing. A second Pod with the same name and the same disk could destroy the data. So the set does not start a replacement by itself."),
      text("A person must make sure that the machine is really off. Then you mark the node: `kubectl taint nodes node-b node.kubernetes.io/out-of-service=nodeshutdown:NoExecute`. After that, Kubernetes removes the Pods and the disks from it, and the set starts them elsewhere. Remove the mark when the node is back."),
      heading("What it does not do"),
      text("A StatefulSet gives names, disks and order. It does not copy any data. It does not choose a leader, and it makes no backup. This is the task of the database."),
      list(
        "The first setup, such as \"0 is the leader, the others join it\", needs a script. The script can decide by its host name. It comes from a ConfigMap and runs as an init container or in the program's own container.",
        "Better: take an operator for your database. This is a program that knows how to set up, repair and back up exactly this database.",
        "Even simpler: a database service of the cloud, or a single Pod with one disk, if a short pause is allowed.",
        "To write, a client must call the leader, for example `archive-0.archive`. To read, a normal second Service over all Pods is enough. A copy refuses writing.",
      ),
    ],
    check: {
      question: "Why does a StatefulSet need a headless Service?",
      options: ["To divide the calls evenly among the copies", "To be reachable from outside", "To give each Pod its own DNS name", "To store the claims"],
      answer: 2,
      why: "A normal Service hides the Pods behind one address. Members of a database must reach one certain other member.",
    },
  },
  {
    slug: "requests-rights-and-admission",
    title: "Requests, rights and admission",
    summary: "Follow a request through login, rights and checks, tell 401 from 403, write Roles and bindings, test them, and set own rules.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Everything that changes the cluster is a request to the API server: from kubectl, from a Pod, from a kubelet. Each one passes the same three gates, over an encrypted connection."),
      steps(
        "Authentication: who are you?",
        "Authorization: may you do this?",
        "Admission: is the content acceptable?",
      ),
      text("Analogy: at an airport you show your passport, then your ticket, and then your bag is checked."),
      heading("Gate 1: who are you?"),
      text("Kubernetes knows two kinds of callers."),
      list(
        "People and outside tools are users. There is no object \"user\" and no list of them. The cluster trusts an outside source: a certificate, or the login service of the company or cloud (OpenID Connect).",
        "Programs in the cluster are service accounts. These are objects: `kubectl create serviceaccount reporter`.",
      ),
      text("I made a certificate for Asha. In a certificate, the field CN is the user name, and each field O is a group."),
      code("Ask for a certificate, approve it, use it", `
openssl req -new -newkey rsa:2048 -nodes -keyout asha.key \\
  -subj "/O=loans-team/CN=asha" -out asha.csr
# put asha.csr (as base64) into an object CertificateSigningRequest,
#   signerName: kubernetes.io/kube-apiserver-client, expirationSeconds: 86400
kubectl certificate approve asha
kubectl auth whoami          # with the new certificate:
# Username   asha
# Groups     [loans-team system:authenticated]`),
      text("A certificate cannot be called back. It is valid until it ends. So let it be short, and prefer a central login for people."),
      code("Two different refusals (a part of each answer)", `
wrong token:   "message": "Unauthorized", "code": 401
Asha:          "message": "pods is forbidden: User \\"asha\\" cannot list resource
               \\"pods\\" in API group \\"\\" in the namespace \\"loans\\"", "code": 403`),
      text("401 means: I do not know who you are. Look at the certificate, the token, the clock. 403 means: I know you, but you may not. The message names exactly what is missing."),
      text("A request without any proof is called anonymous. In many clusters it gets the user `system:anonymous`, and may see little more than the version and the health. My cluster has this switched off, and answers 401."),
      heading("Gate 2: what may you do?"),
      text("The usual method is RBAC, rights by roles. It has only permissions, no prohibitions. What nobody allowed is forbidden."),
      list(
        "A Role lists rights in one namespace. A ClusterRole does the same without a namespace.",
        "A RoleBinding gives a role to people, groups or service accounts, in one namespace.",
        "A ClusterRoleBinding gives a ClusterRole in all namespaces.",
      ),
      code("Read only, in one namespace, for one group", `
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: read-apps, namespace: loans }
rules:
  - apiGroups: [""]               # "" is the oldest group: Pods, Services, Secrets
    resources: [pods, pods/log]
    verbs: [get, list, watch]
  - apiGroups: [apps]
    resources: [deployments]
    verbs: [get, list, watch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: read-apps, namespace: loans }
subjects:
  - { kind: Group, name: loans-team, apiGroup: rbac.authorization.k8s.io }
roleRef: { kind: Role, name: read-apps, apiGroup: rbac.authorization.k8s.io }`),
      list(
        "A right is group plus resource plus verb. `kubectl api-resources -o wide` lists all three.",
        "The verbs are `get`, `list`, `watch`, `create`, `update`, `patch`, `delete` and `deletecollection`. `kubectl edit` needs `get` and `patch`, `apply` mostly `get`, `create` and `patch`.",
        "`pods/log` and `pods/exec` are resources of their own. Without `pods/log`, Asha saw the Pods but not their logs.",
        "`list` on Secrets shows their contents, too. Not only `get`.",
        "The name is only text. If it is written differently from the login, nothing happens and no error appears.",
        "`roleRef` cannot be changed later. Delete the binding and make a new one.",
      ),
      heading("Write once, use often"),
      text("Write common rights as a ClusterRole, and give them with a RoleBinding. The binding limits them to its namespace."),
      code("The built-in role edit, only in the namespace covers", `
kubectl create rolebinding covers-edit -n covers \\
  --clusterrole=edit --group=loans-team
# create deployments in covers: yes     in loans: no`),
      text("Four built-in roles are meant for people: `view` (read, but no Secrets), `edit` (change programs, and read Secrets), `admin` (also give rights in the namespace), and `cluster-admin` (everything). `view`, `edit` and `admin` are put together from smaller roles by labels. If you add new kinds of objects, a small ClusterRole with the label `rbac.authorization.k8s.io/aggregate-to-edit: \"true\"` adds the rights to `edit`. The server restores the built-in roles at its start, so do not edit them directly."),
      text("Use groups and not single people. Whoever leaves the team leaves the group, and all rights are gone at once."),
      heading("Nobody can give more than they have"),
      text("Asha got the role `admin` in `covers`, which includes giving rights to others there. The next attempt went further: a binding of `cluster-admin` for Asha's own account."),
      code("The answer", `
rolebindings.rbac.authorization.k8s.io "mine" is forbidden: user "asha" ...
is attempting to grant RBAC permissions not currently held`),
      text("You can give away only what you have yourself. There are ways around this that you must know: whoever may start Pods in a namespace can use each of its service accounts and Secrets. The verbs `escalate`, `bind` and `impersonate`, and a star in `verbs` or `resources`, are equally strong. Give them to nobody without need."),
      heading("Test the rights"),
      code("Ask instead of trying", `
kubectl auth can-i create deployments -n loans
kubectl auth can-i list pods -n loans --as asha --as-group loans-team    # yes
kubectl auth can-i get pods --subresource=log -n loans --as asha
kubectl auth can-i --list -n loans`),
      text("`--as` asks for somebody else. It answered `no` for `--as asha` alone, because the right hangs on the group. Keep roles in Git, and bring them in with `kubectl auth reconcile -f rights.yaml`. First look with `--dry-run=client`."),
      heading("Gate 3: is the content good?"),
      text("Admission sees only requests that change something. Reading passes by. It has two rounds."),
      list(
        "First the changing round (mutating): it may fill in or correct. For example, it adds default limits or a sidecar.",
        "Then the checking round (validating): it says yes or no. One no is enough.",
      ),
      text("Several checks are built in. `LimitRanger` and `ResourceQuota` you know from namespaces. `NodeRestriction` keeps each kubelet to its own node. `AlwaysPullImages` forces a login at the registry for each Pod, so nobody can use a private image that happens to lie on the node."),
      text("You can write your own checks in one object, with a small language called CEL. No program is needed."),
      code("Each Deployment needs an owner", `
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: needs-owner }
spec:
  matchConstraints:
    resourceRules:
      - { apiGroups: [apps], apiVersions: [v1],
          operations: [CREATE, UPDATE], resources: [deployments] }
  validations:
    - expression: "has(object.metadata.labels) && 'owner' in object.metadata.labels"
      message: "write a label owner"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: needs-owner }
spec:
  policyName: needs-owner
  validationActions: [Deny]        # or [Warn, Audit] for the beginning
  matchResources:
    namespaceSelector: { matchLabels: { checked: "yes" } }`),
      text("A Deployment without this label was refused: `denied request: write a label owner`. In another namespace, without the label `checked`, it went through. With `Warn`, it was created, and kubectl showed a warning. Begin like this, so that nobody is stopped by surprise."),
      text("`kubectl apply --dry-run=server` passes all gates without storing anything. It showed the same refusal."),
      note("For larger rules, there are policy engines and webhooks: the API server asks your own program over HTTPS. If this program is down, it can stop every change in the cluster. So let at least two copies run, set a short timeout, and leave out `kube-system`."),
    ],
    check: {
      question: "A program in a Pod gets 403 for `list services`. What is the right first step?",
      options: ["Renew the certificate of the API server", "Give its service account a Role with `list` on `services`", "Give it the role `cluster-admin`", "Restart the Pod"],
      answer: 1,
      why: "403 means that the caller is known, but has no right. Give exactly the missing one.",
    },
  },
  {
    slug: "the-api-and-your-own-objects",
    title: "The API and your own kinds of objects",
    summary: "Speak to the API directly, read its paths and versions, define a new kind of object with checks, and write a small controller for it.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The API server offers everything over normal HTTP, in the style called REST. Each object has a path, and the methods of HTTP are the actions. kubectl is only one client among many."),
      heading("Look over the shoulder of kubectl"),
      code("Two ways to try it", `
kubectl get pods -v=8                 # shows each HTTP call of kubectl
kubectl get --raw /version

kubectl proxy --port=9000 &           # does the login for you, only on this computer
curl http://127.0.0.1:9000/api/v1/namespaces/default/pods`),
      list(
        "`POST` creates. The answer was 201. The same again gave 409: it exists already.",
        "`GET` reads one object or a list. An unknown name gives 404.",
        "`PUT` replaces the whole object, `PATCH` changes a part, `DELETE` deletes.",
        "`GET` with `?watch=1` stays open and sends each change as a line. All controllers live from this.",
      ),
      text("The answers are JSON. Between the parts of the cluster a more compact form is used, called Protobuf."),
      text("When I deleted a namespace in this way, the answer showed `\"phase\": \"Terminating\"` and a list `finalizers`. A finalizer is a note: \"wait, I still have to clean up\". The object disappears only when the list is empty. If something hangs in `Terminating` for a long time, the controller that should remove its finalizer is often missing."),
      note("`kubectl proxy` gives your rights to everybody who reaches this port. Do not open it to a network, and stop it afterwards."),
      heading("Groups and versions"),
      code("The structure of the paths", `
/api/v1/namespaces/loans/pods                           # the oldest group, without a name
/apis/apps/v1/namespaces/loans/deployments              # group apps, version v1
/apis/storage.k8s.io/v1/storageclasses                  # belongs to no namespace`),
      text("So `apiVersion: apps/v1` in your file is group and version. `kubectl api-resources` shows all kinds, `kubectl api-versions` all groups with versions, and `kubectl explain deployment.spec` the fields."),
      list(
        "`v1alpha1`: an experiment, switched off, may disappear at any time.",
        "`v1beta1`: tested, but still in motion. New beta versions are off by default since 1.24.",
        "`v1`: stable. If it is ever deprecated, it still stays for at least 12 months or three releases, whichever is longer. For beta it is nine months or three releases.",
      ),
      text("If you use a deprecated version, the server sends a warning. Take it seriously. After an upgrade, such files are refused."),
      heading("A kind of your own"),
      text("Suppose the library wants notices: small web pages with one text, such as \"Closed on Monday\". People shall not write Deployments. They shall write a `Notice`. A CustomResourceDefinition (CRD) teaches this word to the server."),
      code("crd.yaml", `
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: notices.library.example      # must be: plural.group
spec:
  group: library.example
  scope: Namespaced                  # or Cluster
  names: { plural: notices, singular: notice, kind: Notice, shortNames: [nt] }
  versions:
    - name: v1
      served: true                   # offered to callers
      storage: true                  # exactly one version is stored
      additionalPrinterColumns:
        - { name: Copies, type: integer, jsonPath: .spec.copies }
        - { name: Text, type: string, jsonPath: .spec.text }
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [text]
              properties:
                text: { type: string, maxLength: 80 }
                copies: { type: integer, minimum: 1, maximum: 5, default: 1 }
                size: { type: string, enum: [small, large], default: small }
              x-kubernetes-validations:
                - rule: "self.size != 'large' || self.copies <= 2"
                  message: "large notices: at most 2 copies"`),
      text("From now on, `kubectl get nt` works, also `explain`, `describe`, labels and RBAC. The schema does a lot of work:"),
      code("What the server answered", `
copies: 9            -> spec.copies in body should be less than or equal to 5
no text              -> spec.text: Required value
large and 3 copies   -> large notices: at most 2 copies
colour: red          -> unknown field "spec.colour"
only text given      -> stored with copies: 1 and size: small`),
      text("In the past, you had to write a webhook for defaults and for rules between fields. Today the schema is mostly enough."),
      text("But nothing happens yet. The object is only stored. It is data, until somebody acts on it."),
      heading("A controller"),
      text("A controller watches the objects and makes the world fit them. This one is a normal Python program."),
      code("controller.py (the core)", `
from kubernetes import client, config, watch

config.load_kube_config()              # inside a Pod: load_incluster_config()
custom = client.CustomObjectsApi()
apps = client.AppsV1Api()

def reconcile(notice):
    body = wanted(notice)              # builds a Deployment out of the Notice
    try:
        apps.create_namespaced_deployment("default", body)
    except client.ApiException as e:
        if e.status != 409:            # 409: it exists already
            raise
        apps.patch_namespaced_deployment(body["metadata"]["name"], "default", body)

for event in watch.Watch().stream(custom.list_namespaced_custom_object,
                                  "library.example", "v1", "default", "notices"):
    if event["type"] in ("ADDED", "MODIFIED"):
        reconcile(event["object"])`),
      text("I made the notice `holiday`, and a Deployment `notice-holiday` appeared. I changed `copies` to 3, and the Deployment grew. I deleted the notice, and the Deployment disappeared, although the program has no line for this. In `wanted`, the Deployment gets an `ownerReferences` entry that points at the notice. Kubernetes itself cleans up what has lost its owner."),
      text("Then I deleted only the Deployment. It did not come back. My program watches notices, not Deployments. A good controller also watches what it creates, looks at everything again from time to time, continues after a broken connection, and writes its result into `status`. If two copies run, only one may act."),
      text("So for real work take a framework that does this: Kubebuilder or Operator SDK for Go, the Java Operator SDK, or Kopf for Python. They keep a local copy of the objects that is filled by one watch, called an informer. This spares the API server."),
      heading("Three patterns"),
      list(
        "Only data: a tool reads the objects as settings, checked by the schema. No controller is needed. But do not misuse the cluster as a database for your program.",
        "Translator: one simple object becomes several normal ones, as with our notice. The normal controllers do the rest.",
        "Operator: in addition, it looks after the running thing. It makes backups, repairs, and upgrades in the right order. This is usual for databases.",
      ),
      heading("Clients in many languages"),
      text("There are official clients for Go, Python, Java, JavaScript, C#, Haskell and others, and good ones by the community. All read the same kubeconfig, and inside a Pod they take the token of its service account."),
      code("The same list in Java and JavaScript", `
// Java, library io.fabric8:kubernetes-client
try (var client = new KubernetesClientBuilder().build()) {
    client.pods().inNamespace("kube-system").list().getItems()
        .forEach(p -> System.out.println(p.getMetadata().getName()));
}

// JavaScript, package @kubernetes/client-node
import * as k8s from "@kubernetes/client-node";
const kc = new k8s.KubeConfig();
kc.loadFromDefault();
const api = kc.makeApiClient(k8s.CoreV1Api);
const pods = await api.listNamespacedPod({ namespace: "kube-system" });`),
      text("Both printed the same names as kubectl. Choose a version of the library that fits your cluster. A normal web program needs none of this. It should not even know that it runs in Kubernetes."),
      note("Extending a cluster is a matter for its administrators. A CRD is valid for all namespaces. A webhook sees the contents of the objects sent to it, perhaps even Secrets. Install only what you trust, in the same version in every cluster. If you delete a CRD, all its objects are deleted with it."),
    ],
    check: {
      question: "You create a CRD and an object of this kind. `kubectl get` shows it, but nothing else happens. Why?",
      options: ["The schema is wrong", "CRDs work only in kube-system", "The object needs a finalizer", "No controller acts on it"],
      answer: 3,
      why: "A CRD only teaches the server to store and check the objects. The behaviour comes from a controller.",
    },
  },
  {
    slug: "threats-and-defence",
    title: "Threats and how to defend against them",
    summary: "Go through six kinds of threat one by one, and set the matching defence in Kubernetes, with a strict Pod file that you can copy.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Security becomes manageable when you ask fixed questions. A well-known list has six kinds of threat, with the first letters STRIDE. For each kind you ask: how could this happen here, and what prevents it?"),
      text("No list finds everything. And no single measure is enough. So we put several layers behind each other: if one fails, the next still holds."),
      heading("Spoofing: pretending to be somebody else"),
      text("All parts of the cluster prove who they are with certificates, in both directions. This is called mutual TLS. Everything rests on the certificate authority (CA) of the cluster, which signs them."),
      list(
        "Guard the key of this CA like nothing else. Use the CA only inside the cluster. Do not add it to the trusted ones of other systems.",
        "Look at every certificate request before you approve it: `kubectl get csr`. Name and groups stand inside.",
        "For people, use the login of the company, not certificates of the cluster.",
      ),
      text("Each Pod normally gets a token of its service account, under `/var/run/secrets/kubernetes.io/serviceaccount`. Most programs never talk to the API. For them, switch it off with `automountServiceAccountToken: false`. In my test, the folder was then missing, so there was nothing to steal."),
      code("A token for one purpose only", `
volumes:
  - name: vault-token
    projected:
      sources:
        - serviceAccountToken:
            path: token
            audience: vault           # only this receiver accepts it
            expirationSeconds: 600    # then it is replaced (minimum 600)`),
      text("If programs must be sure who is calling them, they need certificates, too. A service mesh can do this for all of them."),
      heading("Tampering: changing something secretly"),
      list(
        "On the way, TLS protects. A changed message is noticed.",
        "On the disk: only few people may reach the control plane nodes and their files. Watch important files, such as programs and settings of the kubelet, with the audit service of Linux.",
        "After a download, compare the SHA-256 checksum. For images, use the digest (`image@sha256:...`), because a tag can be moved.",
        "In the container: make its file system read-only with `readOnlyRootFilesystem: true`. An intruder can then store no tools there. Folders that need writing get an `emptyDir`.",
      ),
      heading("Repudiation: \"it was not me\""),
      text("You must be able to prove who did what, and when. The API server can write an audit log. In a cluster that you build yourself, it is off until you give it a policy. One line for each request looks like this:"),
      code("From my audit log (shortened)", `
"verb": "create",  "stage": "ResponseComplete",
"user": { "username": "system:admin", "groups": ["system:masters", ...] },
"sourceIPs": ["127.0.0.1"],
"objectRef": { "resource": "secrets", "namespace": "shop", "name": "s1" },
"responseStatus": { "code": 201 },
"requestReceivedTimestamp": "2026-12-24T18:03:53.222075Z"`),
      list(
        "There are four levels: `None`, `Metadata` (who, what, when), `Request` (also the content sent), `RequestResponse` (also the answer).",
        "For Secrets, use only `Metadata`. At the level `Request`, my log contained the values of a ConfigMap in plain text. The same would happen with passwords.",
        "Send the logs away at once, to a place where the administrators of the cluster cannot change them. A DaemonSet collects also the logs of kubelet, runtime and programs.",
        "Personal logins only. If ten people share one admin file, the log proves nothing.",
      ),
      heading("Information disclosure: secrets leak out"),
      text("The whole state of the cluster is in etcd, also the Secrets. Without a setting, they are written there in plain text. Whoever gets a backup has all passwords."),
      text("Encryption at rest is a setting of the API server. My cluster had it on. I searched the database file for the password: not found, neither as text nor as base64. The key of a normal ConfigMap was found at once."),
      text("Where is the key? If it lies on the same machine as the data, a thief takes both. The better way is a key service (KMS) outside. It keeps the main key, and only this key can open the others. Use the interface version KMS v2."),
      text("After switching it on, write all Secrets anew, because old entries stay as they were: `kubectl get secrets -A -o json | kubectl replace -f -`."),
      heading("Denial of service: too much work"),
      list(
        "For every container, set limits for memory and processor. For every namespace, set a quota, also for the number of objects.",
        "Limit the number of processes per Pod with `podPidsLimit` in the settings of the kubelet. A program that copies itself without end then stops at this border, and the node lives on.",
        "Several copies on several nodes and zones. Three or five control plane nodes.",
        "The API server should not be open to the whole internet. Allow only known addresses. Watch the number of its requests.",
        "etcd is the narrow place. Only the control plane may reach it. Large clusters give it machines of its own with fast disks.",
        "Between Pods, a NetworkPolicy allows only the necessary calls. The next lesson shows how.",
      ),
      heading("Elevation of privilege: becoming more powerful"),
      text("On the API side, you have RBAC, and the special check for kubelets (`Node,RBAC`). On the side of the containers, we look at two Pods with the same image. One has no settings, the other has all the strict ones."),
      code("/proc/1/status and small tests in both Pods", `
                     loose                 strict
user                 uid=0 (root)          uid=1000
CapEff               00000000a80425fb      0000000000000000
NoNewPrivs           0                     1
Seccomp              0 (off)               2 (filter on)
write to /           works                 Read-only file system
change the owner     works                 Operation not permitted`),
      code("strict.yaml", `
apiVersion: v1
kind: Pod
metadata: { name: strict }
spec:
  automountServiceAccountToken: false
  securityContext:                       # for all containers
    runAsNonRoot: true
    runAsUser: 1000
    runAsGroup: 1000
    fsGroup: 1000                        # group for the files in volumes
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: app
      image: busybox:1.37
      command: [sh, -c, "sleep 1d"]
      securityContext:                   # only here, for each container
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: [ALL] }
      volumeMounts: [{ name: tmp, mountPath: /tmp }]
  volumes: [{ name: tmp, emptyDir: {} }]`),
      list(
        "User: root in a container is the same number 0 as root on the node. If a fault opens the container, the intruder is root there. A number for a container overrides the one of the Pod.",
        "`runAsNonRoot` is a check. With the normal nginx image, the Pod stopped with `container has runAsNonRoot and image will run as root`. Use an image that is made for a normal user.",
        "Different programs should have different numbers. Else one can change the files of the other in a shared volume.",
        "Capabilities are the single powers of root. Take all away, test, and add back only what is really missing. Test well: a rare function may need one.",
        "Seccomp filters the calls to the kernel. `RuntimeDefault` is a good beginning. In my cluster it was off without this line. An own profile is stricter, but breaks easily when you forget a call.",
        "`allowPrivilegeEscalation: false`: no child process gets more rights than its parent.",
        "Must a program be root inside? With `hostUsers: false`, its root becomes a powerless number on the node. This is called user namespaces, and is stable since version 1.36.",
      ),
      note("The opposite is `privileged: true`. Such a container can do nearly everything on the node. Only few system helpers need it."),
    ],
    check: {
      question: "Which measure helps when an attacker already runs commands in your container as a normal user, and wants to store more tools?",
      options: ["Encryption at rest", "An audit log", "A read-only file system", "A second control plane node"],
      answer: 2,
      why: "They cannot be written into the image's folders. Only the `emptyDir` stays writable, so keep it small.",
    },
  },
  {
    slug: "security-in-daily-work",
    title: "Security in daily work and as a rule",
    summary: "Lead images safely to production, enforce rules for Pods and networks, choose the right separation, and be ready for a break-in.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A single strict Pod file is good. But will everybody write it, every day? This lesson turns single measures into rules and habits."),
      heading("The way of an image"),
      text("Most dangerous code enters by the front door, as an image."),
      steps(
        "Offer a few base images that are checked and updated. If all programs stand on them, you repair a hole in one place. For a special wish, first try to extend an existing one.",
        "Keep your images in a private registry. Write down who may push and who may pull. A build system pushes to production, developers do not.",
        "Scan each image for known holes, in the build and later again, because new holes become known each day. Stop the build at the critical ones. A finding may not concern you, for example in a function that you never call. Then mark it with a reason and an end date.",
        "Review also Dockerfiles and YAML files. More than one private key was published in an image that anybody could download.",
        "Sign the image after the checks. The cluster checks the signature before it starts a Pod. Kubernetes does not do this itself: a policy engine at admission or the container runtime does.",
        "Allow the nodes to reach only the registries that they need.",
      ),
      text("Make this way easy. If it is a burden, people find a way around it."),
      heading("Rules for all Pods in a namespace"),
      text("Three standards are built in. `privileged` allows everything. `baseline` forbids the known dangerous settings. `restricted` demands the strict settings of the last lesson. You choose them by labels."),
      code("First warn, then enforce", `
kubectl label ns safe pod-security.kubernetes.io/warn=restricted
kubectl label ns safe pod-security.kubernetes.io/enforce=restricted`),
      text("A normal nginx Pod was then refused, with a list of what was missing:"),
      code("The refusal (shortened)", `
pods "bad" is forbidden: violates PodSecurity "restricted:latest":
  allowPrivilegeEscalation != false, unrestricted capabilities,
  runAsNonRoot != true, seccompProfile ...`),
      list(
        "Pods that already run are not stopped. When I set the label, the server only warned about them.",
        "The trap: I created a Deployment, and it was accepted with a warning. But no Pod came. The refusal is in the events of the ReplicaSet. With 0 of 1 ready, look there.",
        "The older object for this, PodSecurityPolicy, was removed in version 1.25. Do not follow guides that use it.",
      ),
      text("This check reads only the security fields. For rules such as \"only our registry\" or \"every program needs an owner\", use a ValidatingAdmissionPolicy, or a policy engine such as Kyverno or OPA Gatekeeper. Such engines can also change objects, and report old ones that break a rule. Keep the rules in Git and test them like code."),
      heading("Who may call whom?"),
      text("Without a rule, each Pod can reach every other, in all namespaces. A NetworkPolicy changes this for the Pods it selects. Begin with \"nothing\", and then allow single ways."),
      code("Three rules for the namespace shop", `
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: nothing }
spec: { podSelector: {}, policyTypes: [Ingress, Egress] }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: db-from-loans }
spec:
  podSelector: { matchLabels: { app: db } }
  policyTypes: [Ingress]
  ingress:
    - from: [{ podSelector: { matchLabels: { app: loans } } }]
      ports: [{ port: 80 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: loans-out }
spec:
  podSelector: { matchLabels: { app: loans } }
  policyTypes: [Egress]
  egress:
    - to: [{ podSelector: { matchLabels: { app: db } } }]
      ports: [{ port: 80 }]`),
      text("My small test database listened on port 80, therefore this number. I tested after each step. After the first rule, nobody reached anybody. After all three, `loans` reached the database by its address, but not by its name: `bad address 'db'`. The question to DNS was forbidden, too. This is the most frequent mistake. A fourth rule must allow port 53 (UDP and TCP) to `kube-system`. After that, `loans` worked, and a Pod from another namespace still stayed outside."),
      list(
        "Both sides count: the sender needs permission to send, the receiver to receive.",
        "The rules only add up. There is no rule that forbids something single.",
        "Your network add-on must support them. If it does not, the objects are stored and do nothing. So always test.",
      ),
      heading("How far apart?"),
      text("A namespace is an order, not a wall. All containers of a node share one kernel. Decide by trust."),
      list(
        "Teams of the same company that trust each other: namespaces, each with rights, quota, network rules and Pod standard.",
        "A program with special powers: nodes of its own, with labels and taints. A break-in then hits only its neighbours there.",
        "Code that you do not trust fully: a stronger runtime for these Pods, chosen by `runtimeClassName`. gVisor puts a second kernel between, Kata starts a small virtual machine for each Pod.",
        "Other customers, or production and tests: separate clusters.",
      ),
      heading("Networks and firewalls"),
      text("Many Pod networks pack each packet into another one, from node to node. Such a network is called an overlay. A firewall between the nodes then sees only the nodes, not the Pods. Other networks announce the addresses of the Pods openly to the routers, with a protocol called BGP. Then an old firewall can see them. Ask this before you choose."),
      text("And an address says little: tomorrow another Pod may have it. Logs of the network should therefore contain the names of Pods and namespaces."),
      heading("People"),
      list(
        "One central login. Whoever leaves the company loses all access with one step.",
        "A second factor for all with administrator rights, and also a safe computer: a kubeconfig on it opens the cluster.",
        "Hardly anybody needs SSH to the nodes. Keep it for emergencies, log it, and let a second person watch.",
        "Give strong rights only for the time of a task.",
      ),
      heading("Check, and be ready"),
      text("No system is completely safe. So prepare two questions: how do we notice a break-in, and how do we find out what happened?"),
      list(
        "Compare the nodes with the public checklist of the CIS (Center for Internet Security). The tool kube-bench does this. Keep its first report. After an incident, a second report shows what was changed.",
        "Pods disappear quickly, and their logs with them. Programs write to the standard output, and a collector stores it outside.",
        "Alarms for clear signs: a new ClusterRoleBinding, a shell in a production Pod, many 403 answers.",
        "Practise: isolate the Pod by a label and a NetworkPolicy, keep it for the investigation, and change its passwords.",
      ),
      text("An example from 2019: a fault in runc, the program that starts containers, let a root process in a container take over the node. A scan would have found the old version. A container without root was not affected. SELinux, a guard in some Linux systems, stopped it as well. This is why one builds several layers."),
      heading("Moving old programs"),
      text("Do not change everything at the same time. First write down how safe the program is today. Then move it as it is. When it runs, improve it step by step, beginning with unimportant programs: first TLS on one side, later on both."),
    ],
    check: {
      question: "You label a namespace with `enforce=restricted`. A Deployment is created, but stays at 0 Pods. Where is the reason?",
      options: ["In the logs of the Pod", "In the events of the ReplicaSet", "In the status of the node", "In the audit log of etcd"],
      answer: 1,
      why: "The Deployment object itself is allowed. The Pods, which the ReplicaSet wants to create, are refused.",
    },
  },
  {
    slug: "many-clusters-and-clean-files",
    title: "Clean files, whole programs, many clusters",
    summary: "Combine all objects into real programs, keep the files in order, release over several regions with care, and judge a service mesh.",
    level: "advanced",
    minutes: 10,
    body: [
      text("You now know the single objects. This last lesson is about the whole: which objects does a real program need, where do its files live, and what changes when there are ten clusters instead of one?"),
      heading("Three typical programs"),
      list(
        "A tool for a few people, for example a notebook for calculations. One Deployment in its own namespace. It prints a login token into its log. You read it with `kubectl logs`, and open the page with `kubectl port-forward`. No Service to the outside is needed.",
        "A website with content. The settings come from a ConfigMap, the password from a Secret. With a file database inside the Pod, only one copy is possible, and its data needs a claim. When the content moves into a separate database, you can run three copies, because they no longer keep anything themselves.",
        "A store with a leader and followers, such as Redis. A StatefulSet with a headless Service. All Pods have the same image and the same start script, and the name decides the part.",
      ),
      code("start.sh, from a ConfigMap", `
if [ "$HOSTNAME" = cache-0 ]; then
  exec redis-server --dir /data
else
  exec redis-server --dir /data --replicaof cache-0.cache 6379
fi`),
      text("I tried it with three Pods. Writing to `cache-2` was refused: `READONLY You can't write against a read only replica`. Writing to `cache-0` worked, and `cache-2` then had the value. But if `cache-0` fails, nobody becomes the new leader. For that you need a watcher, in Redis called Sentinel, or an operator."),
      heading("The files are the truth"),
      text("Commands such as `kubectl edit` are good for learning. In production, the rule is: the files in Git describe the cluster, and the cluster is only their picture."),
      list(
        "You see who changed what and why, and you can go back.",
        "A second person looks at each change. Most failures come from our own changes, often from a typing error.",
        "`kubectl diff -f folder/` shows the difference between files and cluster. It ends with 0 if there is none. After I had scaled by hand, it showed the 5 of the cluster against the 3 of the file.",
        "Tools like Argo CD or Flux compare all the time and bring the cluster back to the files. This is called GitOps.",
      ),
      text("Often the settings live in a Git repository of their own, apart from the program. For small projects one is enough."),
      text("A new function can be in the code long before it is finished, behind a switch (feature flag). Switching it on is then a small, checked change of the settings. If it causes trouble, you switch it off, and need no older version of the program."),
      heading("Order in the folders"),
      code("One folder for each part, one file for each object", `
library/
  base/
    catalog/   deployment.yaml  service.yaml  kustomization.yaml
    loans/     deployment.yaml  service.yaml  configmap.yaml  kustomization.yaml
  overlays/
    test/      kustomization.yaml
    north/     kustomization.yaml
    south/     kustomization.yaml`),
      text("Stages and regions should be nearly equal. Otherwise a good test says little about production. So the common part stands once, and each place names only its differences."),
      code("overlays/north/kustomization.yaml", `
namespace: north
resources: [../../base/catalog]
replicas: [{ name: catalog, count: 3 }]
images: [{ name: nginx, newTag: 1.28-alpine }]
configMapGenerator:
  - name: catalog-settings
    literals: [LANGUAGE=fr]`),
      text("`kubectl kustomize overlays/north` prints the result, and `kubectl apply -k overlays/north` applies it. The ConfigMap got the name `catalog-settings-dc4kktd672`, and the Deployment uses this name. When the contents change, the end of the name changes, and a rolling update starts. The other common way is Helm: templates with a file of values."),
      text("For versions, there are two ways. With Git tags, you mark a state as `v1.4`, and a repair for it goes on a branch. With folders, `v1` and `v2` lie beside each other. Choose one. In both cases, bring an important repair into all versions that are still running, not only into the newest."),
      heading("From stage to stage"),
      text("A version goes through fixed stages: newest state, development, staging, canary (a few real users), release. A stage is only a pointer to a version. So staging points at v5, release at v4, and moving on means changing the pointer. Do not copy the files for each stage."),
      text("An automatic test moves the pointer \"development\" forward each time it succeeds. So developers get a fresh state that at least starts."),
      heading("Around the world"),
      text("A cluster normally lives in one region. For several regions, you run several clusters, each with a complete copy of the program. A region is then just one more stage with its own values."),
      text("Do not release everywhere at once. New versions cause more failures than broken data centres."),
      steps(
        "Staging first.",
        "Then a region with few users. Early mistakes are often the worst, and few people meet them.",
        "Then one large region, to see the behaviour under load.",
        "Then the others, some at a time.",
      ),
      text("How long do you wait between two steps? Take the time that you usually need to notice a fault, and wait two or three times as long. If you normally notice faults after 2 hours, wait 4 to 6 hours. Keep to this plan also for small and urgent changes. Many failures began with \"this one is harmless\"."),
      text("Always know which version runs where. A page for this is enough. More than three versions at the same time (one in test, one coming, one going) is a sign of disorder."),
      text("Other reasons for several clusters are strict separation, laws about the place of data, and upgrades: you test the new version of Kubernetes in one cluster first. The price is more work, so all clusters should be built and filled by the same files. The data between regions stays the hardest question, and Kubernetes does not solve it."),
      heading("A service mesh"),
      text("With 50 services, the same questions come up in each: encrypted calls, repeated tries, time limits, measurements, 5 percent of the traffic for a new version. A service mesh takes this out of the programs. It puts proxies between them, which pass on all calls and are controlled from one place. Istio and Linkerd are well-known ones."),
      text("In the classic form, a proxy stands as a sidecar in each Pod. That costs memory and a little time for each Pod. A newer form uses one shared proxy per node for encryption, and adds others only where rules for HTTP are needed."),
      list(
        "Good reasons: encryption and proof of identity between all services, rules by path, equal measurements everywhere.",
        "Bad reasons: few services, or the hope to repair a bad program. A mesh is one more complex system that must be updated and understood.",
        "Try first what you have: NetworkPolicy, Gateway API with weights, and good time limits in the programs.",
      ),
    ],
    check: {
      question: "Region \"north\" runs v7 well. A small urgent repair v8 is ready. What do you do with it?",
      options: ["Release it everywhere at once, because it is small", "Apply it by hand with kubectl edit", "Send it through the same stages as each version", "Release it only in the largest region"],
      answer: 2,
      why: "Small and urgent changes break things, too. The fixed order limits the damage.",
    },
  },
];
