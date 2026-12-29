import type { ExerciseSet } from "../types";

export const kubernetesStepByStep: ExerciseSet = {
  "kubernetes-from-zero": [
    {
      task: "Write down which of these are imperative and which are declarative: \"Copy the file to server 2\", \"Port 443 is open\", \"Restart the program\", \"There are two backups\".",
      answer: "Copy and restart are steps, so they are imperative. The open port and the two backups describe a state, so they are declarative. Only a described state can be checked again tomorrow.",
    },
    {
      task: "A colleague logs into a running container, corrects a wrong setting, and tells no one. Name two things that will go wrong.",
      answer: "The next replacement of the container starts from the image, so the correction is gone. Besides, the other copies still have the wrong setting, so users get different answers depending on the copy.",
    },
    {
      task: "Give one reason for and one against Kubernetes for your own project.",
      answer: "For example. For: we have eleven services, and each release needs a break at night. Against: we have one small website, and nobody has time to look after a cluster.",
    },
  ],
  "inside-the-cluster": [
    {
      task: "Put in order: the scheduler writes a node name, the kubelet starts a container, etcd stores the Deployment, a controller creates Pod objects.",
      answer: "etcd stores the Deployment, a controller creates Pod objects, the scheduler writes a node name, the kubelet starts a container.",
    },
    {
      task: "Your cluster has four control plane nodes with etcd. How many may fail? Is that better than three?",
      answer: "A majority of four is three, so only one may fail. With three nodes it is also one. The fourth adds cost and no safety.",
    },
    {
      task: "A Pod is `Pending`, and another one is `ContainerCreating`. Which part of the cluster do you look at in each case?",
      answer: "`Pending` mostly means that the scheduler has not found a node, so read the events for the reason. `ContainerCreating` means that a node was chosen and its kubelet is at work: image, volume or network.",
    },
  ],
  "your-own-practice-cluster": [
    {
      task: "The API server runs 1.35, your `kubectl` is 1.37. Is that a problem?",
      answer: "Yes, the distance is two minor versions, and only one is supported. Many things will still work, but new options may fail in confusing ways. Install 1.36 or 1.35.",
    },
    {
      task: "Create a kind cluster with one control plane node and three workers. Then find out on which node the DNS Pods run.",
      answer: "Add one more `role: worker` line to the file and create the cluster. `kubectl get pods -n kube-system -o wide` shows a column NODE. The DNS Pods have names that start with `coredns`.",
    },
    {
      task: "Name two things that a managed cluster does not take off your shoulders.",
      answer: "For example: choosing sensible memory limits, writing health checks, backing up your own data, restricting who may do what, updating your images, and deleting things that cost money.",
    },
  ],
  "kubectl-and-contexts": [
    {
      task: "Print only the name and the node of every Pod in all namespaces.",
      answer: "`kubectl get pods -A -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName`.",
    },
    {
      task: "You have the contexts `test` and `prod`. Which command shows the Pods of `prod` without switching?",
      answer: "`kubectl --context prod get pods`. The active context stays as it was.",
    },
    {
      task: "Create a file for a Deployment named `covers` with three copies, without typing YAML and without changing the cluster.",
      answer: "Let `kubectl` write it.",
      code: `
kubectl create deployment covers --image=nginx:1.29-alpine --replicas=3 \\
  --dry-run=client -o yaml > covers.yaml`,
    },
  ],
  "your-first-pod": [
    {
      task: "Write a Pod that prints the date once and then ends without being restarted. Which phase does it reach?",
      answer: "Set `restartPolicy: Never`. The phase is `Succeeded`, and the column STATUS shows `Completed`.",
      code: `
apiVersion: v1
kind: Pod
metadata: { name: date-once }
spec:
  restartPolicy: Never
  containers:
    - { name: date, image: busybox:1.37, command: ["date"] }`,
    },
    {
      task: "A Pod shows `ImagePullBackOff`. Name three possible causes and the command that tells you which one it is.",
      answer: "A wrong image name or version, a private registry without login data, or no connection to the registry. `kubectl describe pod NAME` shows the exact message in the events.",
    },
    {
      task: "Start a Pod, change its image to a version that does not exist, and then repair it without deleting the Pod.",
      answer: "`kubectl set image pod/catalog web=nginx:9.99-nope`, then look at the status, then `kubectl set image pod/catalog web=nginx:1.29-alpine`. The column RESTARTS has gone up, and the age of the Pod has not started again.",
    },
  ],
  "probes-and-resources-by-numbers": [
    {
      task: "`periodSeconds: 5`, `failureThreshold: 4`. After about how many seconds is a stuck program recognised at the latest?",
      answer: "After about 20 seconds plus the last time limit: the next question comes after at most 5 seconds, and three more follow at intervals of 5.",
    },
    {
      task: "A Pod has two containers with requests of 300m and 150m. A node has 400m left. Does the Pod fit?",
      answer: "No. The requests of all containers are added, 450m in this case. The Pod is not divided, because it always runs on one node as a whole.",
    },
    {
      task: "An application needs 90 seconds to start, sometimes 150. Afterwards, a stuck process should be found within 30 seconds. Which probes do you write?",
      answer: "A startup probe with a period of 5 and a threshold of 36, which allows 180 seconds. A liveness probe with a period of 10 and a threshold of 3. The liveness probe begins only when the startup probe has succeeded once.",
    },
  ],
  "helpers-inside-a-pod": [
    {
      task: "A Pod has been at `Init:1/3` for ten minutes. What do you know, and what do you do?",
      answer: "One of three init containers has finished, and the second has not. `kubectl describe pod` shows its name and state, and `kubectl logs POD -c NAME` shows what it is waiting for.",
    },
    {
      task: "Two containers in one Pod: the first web server uses port 80, the second one too. What do you see?",
      answer: "One of them ends with the message that the address is already in use, and its status becomes `CrashLoopBackOff`. READY shows `1/2`. Give one of them another port.",
    },
    {
      task: "Where does a cache of preview pictures belong, if it may be lost with the Pod but should survive a crash of the program?",
      answer: "In an `emptyDir` volume. The file system of the container itself would be new after each restart.",
    },
  ],
  "labels-and-namespaces": [
    {
      task: "Write a selector for all Pods of `catalog` that are not in production, without catching Pods that have no label `env`.",
      answer: "`-l 'app=catalog,env,env!=prod'`. The part `env` requires that the key exists.",
    },
    {
      task: "Which belongs in a label and which in an annotation: the team, the Git commit with a long message, the environment, the phone number for faults?",
      answer: "Team and environment are labels, because you will select by them. The commit message and the phone number are annotations. They are notes, and their characters would not be allowed in a label value.",
    },
    {
      task: "Team A and team B share a cluster. Name four things that you set up for each namespace.",
      answer: "Rights for the group of the team (RBAC), a ResourceQuota, a LimitRange with defaults, and a network policy that refuses calls from other namespaces unless they are allowed.",
    },
  ],
  "replicasets-and-deployments": [
    {
      task: "A ReplicaSet wants 4 copies with `app=covers`. You start a Pod with this label by hand, and then you remove the label from two Pods of the set. How many Pods run at the end?",
      answer: "Six. The Pod started by hand is too many and is removed, so there are 4. Two lose the label, so they no longer count, and two new ones start. Four in the set and two outside make six.",
    },
    {
      task: "Find out for one Pod which ReplicaSet and which Deployment stand above it.",
      answer: "Read `ownerReferences` of the Pod, then the one of the set.",
      code: `
kubectl get pod NAME -o jsonpath='{.metadata.ownerReferences[0].name}{"\\n"}'
kubectl get rs SETNAME -o jsonpath='{.metadata.ownerReferences[0].name}{"\\n"}'`,
    },
    {
      task: "How would you notice that somebody has changed the number of copies by hand?",
      answer: "`kubectl diff -f catalog.yaml` compares the cluster with your file and shows the line with `replicas`. Tools that keep a cluster in line with Git do the same all the time.",
    },
  ],
  "rolling-updates-with-numbers": [
    {
      task: "8 copies, the default values. How many Pods exist at most, and how many are available at least?",
      answer: "25 percent of 8 is exactly 2, so rounding changes nothing: at most 10 and at least 6.",
    },
    {
      task: "5 copies, the default values. Calculate again.",
      answer: "25 percent of 5 is 1.25. Surge is rounded up to 2, so at most 7. Unavailable is rounded down to 1, so at least 4.",
    },
    {
      task: "30 copies, surge 3, unavailable 0. Starting takes 40 seconds, and `minReadySeconds` is 20. How long does the update take, roughly?",
      answer: "Three per step, so 10 steps. Each takes about 60 seconds. That makes 10 minutes.",
    },
    {
      task: "A team has no readiness probe. The new version starts, but loads its data for 30 seconds and answers with errors in this time. What do the visitors see?",
      answer: "The Pods count as ready at once, so the old ones are stopped quickly. For about 30 seconds, many or all calls fail. A probe that succeeds only after loading prevents this.",
    },
  ],
  "rollback-and-strategies": [
    {
      task: "The history shows revisions 4, 6 and 7. You run `undo --to-revision=4`. What does the history show then?",
      answer: "6, 7 and 8. Revision 4 is taken into use again and gets the next number.",
    },
    {
      task: "Write a short script part for a pipeline: apply, wait, and go back if the update is not finished in time.",
      answer: "`rollout status` ends with an error when the deadline of the Deployment has passed.",
      code: `
kubectl apply -f catalog.yaml
if ! kubectl rollout status deployment/catalog --timeout=10m; then
  kubectl rollout undo deployment/catalog
  exit 1
fi`,
    },
    {
      task: "Which strategy do you choose? a) A public search with 20 copies. b) A program that locks one file for itself and runs once. c) A test environment with little memory.",
      answer: "a) Rolling, with no missing copies and some surge. b) Recreate, because the new copy would wait for the lock of the old one. c) Recreate, or rolling with a surge of 0, because there is no room for additional Pods.",
    },
  ],
  "services-step-by-step": [
    {
      task: "Pods have the labels `app: loans` and `env: prod`. A Service selects `app: loans` and `env: test`. What does its slice contain?",
      answer: "Nothing. All lines of a selector must fit, and `env` does not.",
    },
    {
      task: "A Service has `port: 80`, `targetPort: 3000`, `nodePort: 31000`. Which number does a Pod in the cluster use, and which one a browser outside?",
      answer: "The Pod calls the name of the Service on port 80. The browser calls the address of a node on port 31000. The program itself listens on 3000.",
    },
    {
      task: "You raise a Deployment from 3 to 6 copies, but one old client still sends everything to one Pod. Why?",
      answer: "It probably keeps one connection open. The Pod is chosen only when a connection is made. It must open new ones from time to time, or a balancer that understands the protocol must stand between.",
    },
  ],
  "finding-services-by-name": [
    {
      task: "Write the shortest name for the Service `covers` in the namespace `reading-room`, called from the namespace `default`.",
      answer: "`covers.reading-room`. The search list completes it to the full name.",
    },
    {
      task: "A Pod was started on Monday, a Service on Tuesday. The program reads `COVERS_SERVICE_HOST` and finds nothing. Give two solutions.",
      answer: "Replace the Pod, for example with `kubectl rollout restart`. Better: use the DNS name `covers`, which works for later Services too.",
    },
    {
      task: "`nslookup kubernetes.default.svc.cluster.local` works, but `nslookup covers.default.svc.cluster.local` does not. Is CoreDNS broken?",
      answer: "No, it answers. The Service `covers` is missing in the namespace `default`, or its name is spelled differently.",
    },
  ],
  "ingress-and-gateway-api": [
    {
      task: "You create an Ingress. No error appears, but each call returns 404. Name three things that you check.",
      answer: "The class: does `kubectl get ingressclass` list it? The host: does the call carry exactly this name? The path. After that, the Service and its endpoints, but a broken Service rather gives an error like 502 or 503.",
    },
    {
      task: "The page of `loans` appears without images. The controller removes `/loans`. The images have addresses like `/img/a.png`. Explain.",
      answer: "The browser asks for `/img/a.png` at the same host. This path does not begin with `/loans`, so it goes to the catalog. Use relative addresses, a base path, or a host of its own.",
    },
    {
      task: "One in four calls should reach `loans-next`. Which weights do you write?",
      answer: "For example 3 for `loans` and 1 for `loans-next`. Only the proportion counts.",
    },
  ],
  "volumes-and-claims": [
    {
      task: "Two Pods on different nodes must write into the same folder with book covers. Which access mode, and what does the storage need?",
      answer: "`ReadWriteMany`. The storage must be a shared file system over the network. A normal cloud disk usually cannot do this.",
    },
    {
      task: "Somebody deleted a claim of the class `keep` by mistake. Is the data lost? What are the next steps?",
      answer: "No, with `Retain` the PV is only `Released`. Remove its `claimRef`, create the claim again with `volumeName`, and start the Pod.",
    },
    {
      task: "After a test, `kubectl get pvc` is empty, but the bill of the cloud still lists disks. Why?",
      answer: "The class had `Retain`. Or a PV was deleted by hand. The real disks stay in both cases and must be deleted in the cloud.",
    },
  ],
  "configmaps-and-secrets": [
    {
      task: "A colleague says: \"The password is safe in Git, it is encrypted.\" You see `cGFzcw==`. What do you answer?",
      answer: "This is base64, not encryption. `echo cGFzcw== | base64 -d` prints `pass`. The password must be changed, because it stays in the history of Git.",
    },
    {
      task: "You mount a ConfigMap at `/etc/nginx`, and nginx no longer starts. What happened, and how do you mount only one file?",
      answer: "The volume hides all the files that the image has in this folder. Mount one file with `mountPath: /etc/nginx/nginx.conf` and `subPath: nginx.conf`, and remember that it then gets no updates.",
    },
    {
      task: "A Pod hangs in `CreateContainerConfigError`. Which two mistakes are most likely?",
      answer: "The ConfigMap or Secret does not exist in this namespace, or it has no entry with the wanted key. `kubectl describe pod` names it.",
    },
  ],
  "daemonsets-jobs-and-cronjobs": [
    {
      task: "A cluster has 40 nodes. A helper needs 20 seconds to start and has `minReadySeconds: 40`. How long does an update take with `maxUnavailable` 1, and with 4?",
      answer: "40 times 60 seconds is 40 minutes. With 4 at a time, about 10 minutes, but a faulty version also hits four nodes at once.",
    },
    {
      task: "A nightly report sometimes takes 26 hours. Which `concurrencyPolicy` prevents two at the same time, and what is the consequence?",
      answer: "`Forbid`. The next start is left out while the old one runs. `Replace` would stop the old one, so a slow report would never be finished.",
    },
    {
      task: "A Job writes \"charge one euro\" for each late book. Its node dies in the middle. What must the program do?",
      answer: "It must be able to run again without harm. For example, it notes each charge with the number of the loan and the date, and skips those that already exist.",
    },
  ],
  "statefulsets-step-by-step": [
    {
      task: "A set `mail` with a claim template `box` has 2 copies, in the namespace `office`, with the Service `mail`. Write the names of the Pods, the claims, and the full address of the first Pod.",
      answer: "Pods `mail-0` and `mail-1`, claims `box-mail-0` and `box-mail-1`, address `mail-0.mail.office.svc.cluster.local`.",
    },
    {
      task: "You scale from 5 to 3, and later to 5 again. Which Pods stop, in which order, and what is on the disks of the new ones?",
      answer: "First number 4, then number 3. The claims stay by default, so both find their old data again. The database must be able to catch up from this old state.",
    },
    {
      task: "After an update, `web-3` of four Pods hangs with `ErrImagePull`. The others run the old version. You correct the image. What do you still have to do?",
      answer: "Delete the Pod `web-3`. The set waits for it and does not replace the broken Pod by itself.",
    },
  ],
  "requests-rights-and-admission": [
    {
      task: "Write the command which lets the service account `reporter` of the namespace `loans` read the objects in `covers`, but no Secrets.",
      answer: "The built-in role `view` in a binding of the namespace `covers`.",
      code: `
kubectl create rolebinding reporter-view -n covers \\
  --clusterrole=view --serviceaccount=loans:reporter`,
    },
    {
      task: "A RoleBinding points at the ClusterRole `cluster-admin`, in the namespace `test`. What may the person do?",
      answer: "Everything within `test`, but nothing in other namespaces, and nothing with objects that belong to no namespace, such as nodes.",
    },
    {
      task: "A rule should allow only images from your own registry. At which gate is it checked, and with what?",
      answer: "At the third gate, admission. RBAC knows only who, what kind and which action, not the contents. A ValidatingAdmissionPolicy or a policy engine can read the image names.",
    },
  ],
  "the-api-and-your-own-objects": [
    {
      task: "Write the path for the list of all CronJobs in the namespace `loans`.",
      answer: "`/apis/batch/v1/namespaces/loans/cronjobs`. Group `batch`, version `v1`.",
    },
    {
      task: "An object hangs in `Terminating` for an hour. What do you look at?",
      answer: "At `metadata.finalizers`, and at the controller that should remove the entry. Repair or start this controller. Removing the entry by hand is the last way out, because then the clean-up does not happen.",
    },
    {
      task: "You want to store which reader borrowed which book. Is a CRD a good place?",
      answer: "No. This is data of the program, large and always changing. It belongs in a database. Own objects are for settings and for the operation of programs.",
    },
    {
      task: "Your controller creates objects. How do you make sure that they disappear together with the own object?",
      answer: "Set `ownerReferences` with kind, name and `uid` of the own object. Then the clean-up in Kubernetes deletes them.",
    },
  ],
  "threats-and-defence": [
    {
      task: "Name the kind of threat: a) somebody reads a backup of etcd, b) somebody deletes a namespace and denies it, c) a program starts thousands of processes.",
      answer: "a) Information disclosure. b) Repudiation. c) Denial of service.",
    },
    {
      task: "For which of the six is the audit log a defence, and what does it not do?",
      answer: "Mainly against repudiation. It also helps to notice other attacks. It prevents nothing by itself: somebody must look at it, or an alarm must react.",
    },
    {
      task: "A team writes `readOnlyRootFilesystem` into `spec.securityContext` of the Pod. The server answers `unknown field`. Somebody proposes `--validate=false`. What do you say?",
      answer: "No. The file would be accepted, but the setting would be lost, and nobody would notice. This field exists only in the `securityContext` of a container. For the whole Pod there are, for example, the user, the group and seccomp.",
    },
    {
      task: "A program must open port 443 itself, but shall not be root. What do you do?",
      answer: "Let it listen on 8443 and let the Service map port 443 to it. No capability is needed then.",
    },
  ],
  "security-in-daily-work": [
    {
      task: "After a rule \"nothing out\" for a namespace, a program reports \"unknown host\". Its database rule is correct. What is missing?",
      answer: "The permission for DNS: port 53, UDP and TCP, to the namespace `kube-system`.",
    },
    {
      task: "A company wants to run programs that customers upload. Are namespaces with quotas enough?",
      answer: "No. This code may be hostile, and all Pods of a node share the kernel. Use separate clusters, or at least a runtime with its own kernel and nodes of its own, together with strict Pod and network rules.",
    },
    {
      task: "A scan reports a critical hole in a library, but the program uses another function of it. What do you do?",
      answer: "Check and write down why it does not concern you, mark it with an end date, and update the library with the next release anyway. Do not switch off the whole scan.",
    },
  ],
  "many-clusters-and-clean-files": [
    {
      task: "`kubectl diff -k overlays/north` shows `-  replicas: 5` and `+  replicas: 3`. What happened, and what are your two choices?",
      answer: "Somebody scaled by hand to 5, and the files say 3. Either apply the files, or, if 5 is right, change the file and let it be checked. If an autoscaler controls the number, take `replicas` out of the file.",
    },
    {
      task: "You usually notice faults 30 minutes after a release. There are six regions. One is small, one is large. Make a plan.",
      answer: "Staging, then the small region, then the large one, then the other four, perhaps two at a time. Wait 60 to 90 minutes between the steps, and look at errors and response times before you go on.",
    },
    {
      task: "A blog keeps its database as a file in the Pod, and you scale it to three copies. What will visitors see?",
      answer: "Three different blogs. Each copy has its own file, and the Service sends each call to any of them. Move the data into one shared database first.",
    },
  ],
};
