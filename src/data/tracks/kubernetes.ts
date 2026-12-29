import { code, heading, list, note, text } from "../blocks";
import type { Track } from "../types";
import { kubernetesMore } from "./more/kubernetes";
import { kubernetesDetail } from "./detail/kubernetes";

export const kubernetes: Track = {
  id: "kubernetes",
  title: "Kubernetes",
  description: "Container orchestration in practice: running services across many machines, keeping them healthy, and finding out why a pod will not start.",
  lessons: [
    {
      slug: "what-an-orchestrator-does",
      title: "What an orchestrator does",
      summary: "See why container orchestration exists, how Kubernetes keeps reality in line with your files, and what a pod is.",
      level: "beginner",
      minutes: 8,
      body: [
        text("One container on one machine is easy. Fifty containers on ten machines raise new questions. Where should each one run? What happens when a machine dies? How do you update without a gap? An orchestrator answers them."),
        heading("You describe, it compares"),
        text("You do not tell Kubernetes to start a container. You store a wish: \"three copies of this should exist.\" Controllers compare the wish with what is running and act on the difference, over and over. If a machine fails and one copy is lost, the count no longer matches, and a new one is started elsewhere."),
        text("This explains something that confuses beginners. If you delete a pod by hand, another takes its place. To stop it, change the wish."),
        heading("The parts"),
        list(
          "The API server receives every request and stores the wishes in etcd, a small database.",
          "The scheduler picks a node for each new pod.",
          "Controllers compare and correct.",
          "The kubelet on each node starts the containers and reports how they are doing.",
        ),
        heading("The objects you use most"),
        list(
          "Pod: one or more containers that share an address and live and die together. Usually it is a single container.",
          "Deployment: keeps a number of identical pods running and replaces them step by step on an update.",
          "Service: a stable name and address in front of pods that come and go.",
          "ConfigMap and Secret: settings, kept outside the image.",
          "Namespace: a way to divide a cluster between teams or environments.",
        ),
        code("Looking around", `
kubectl get pods -n shop
kubectl describe pod orders-7c9d -n shop    # details and recent events
kubectl explain deployment.spec.strategy    # built-in documentation`),
        note("Kubernetes is a large amount of machinery. For a handful of services, a managed container service such as ECS or Cloud Run needs far less care. Choose Kubernetes when you will use what it adds."),
      ],
      check: {
        question: "You delete a pod that belongs to a Deployment. What happens?",
        options: ["The service is gone for good", "A new pod is created to restore the requested number", "The Deployment is deleted too", "The node restarts"],
        answer: 1,
        why: "The Deployment still asks for the same number of copies, so the controller replaces the missing one.",
      },
    },
    {
      slug: "deploying-a-service",
      title: "Deploying a service",
      summary: "Write a Deployment and a Service for a Java application, and connect the two through labels.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("Two objects are enough to run a service inside the cluster: a Deployment for the pods, and a Service for a stable address."),
        code("deployment.yaml", `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  replicas: 3
  selector:
    matchLabels: { app: orders }
  template:
    metadata:
      labels: { app: orders }
    spec:
      containers:
        - name: orders
          image: registry.example.com/orders:1.8.2
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef: { name: orders-config }
            - secretRef: { name: orders-secrets }`),
        code("service.yaml", `
apiVersion: v1
kind: Service
metadata:
  name: orders
spec:
  selector: { app: orders }
  ports:
    - port: 80
      targetPort: 8080`),
        text("Labels hold everything together. The Service sends traffic to every ready pod that has the label `app: orders`. If the labels do not match, the Service exists and has nowhere to send anything."),
        code("Apply and check", `
kubectl apply -f deployment.yaml -f service.yaml
kubectl rollout status deployment/orders
kubectl get endpointslices -l kubernetes.io/service-name=orders`),
        text("Other pods in the same namespace now reach it at `http://orders`. From another namespace, the name is `orders.shop`, where `shop` is the namespace."),
        heading("Traffic from outside"),
        text("A Service like this one can be reached only inside the cluster. For HTTP from outside, use an entry point that routes by host and path. The Gateway API is the current standard for that. You will still meet the older Ingress in many clusters. The popular ingress-nginx controller was retired in March 2026, so do not choose it for something new."),
        heading("Settings and secrets"),
        text("Changing a ConfigMap does not restart the pods that read it as environment variables. Run `kubectl rollout restart deployment/orders`. A Secret is only encoded in base64, which anyone can reverse. Limit who can read secrets, turn on encryption in etcd, and never commit them to Git."),
        note("Always use an exact image version. With `latest`, two pods of the same Deployment may run different code, and a rollback has nothing to go back to."),
      ],
      check: {
        question: "A Service exists, the pods are running, but nothing answers. What do you check first?",
        options: ["Whether the Service's selector matches the pods' labels", "The size of the image", "The version of Kubernetes", "The number of nodes"],
        answer: 0,
        why: "A mismatch leaves the Service without any endpoints. Kubernetes reports no error, because an empty Service is allowed.",
      },
    },
    {
      slug: "health-limits-and-scaling",
      title: "Health checks, limits and scaling",
      summary: "Tell Kubernetes when a pod can take traffic, how much it needs, and when to add more copies.",
      level: "advanced",
      minutes: 10,
      body: [
        text("Kubernetes can only make good decisions if you tell it three things: whether a pod is healthy, what it needs, and what to scale on."),
        heading("Three probes"),
        code("Inside the container section", `
startupProbe:
  httpGet: { path: /actuator/health/liveness, port: 8080 }
  periodSeconds: 5
  failureThreshold: 24        # up to two minutes to start
readinessProbe:
  httpGet: { path: /actuator/health/readiness, port: 8080 }
  periodSeconds: 5
livenessProbe:
  httpGet: { path: /actuator/health/liveness, port: 8080 }
  periodSeconds: 10
  failureThreshold: 3`),
        list(
          "Startup: gives a slow starter time. The other two wait until it passes.",
          "Readiness: if it fails, the pod gets no traffic but keeps running.",
          "Liveness: if it fails, the container is restarted.",
        ),
        text("Do not check the database in the liveness probe. If the database has a bad minute, every pod would restart at once, and a small problem becomes a large one."),
        heading("Requests and limits"),
        code("Resources", `
resources:
  requests: { cpu: 250m, memory: 512Mi }
  limits:   { memory: 768Mi }`),
        text("A request is what the scheduler sets aside. A limit is what the kernel enforces. Going over the memory limit kills the container. Going over a processor limit only slows it down, which is hard to notice. Many teams therefore set no processor limit for services that must respond quickly."),
        heading("Scaling"),
        code("Between 3 and 12 copies", `
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: orders
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: orders }
  minReplicas: 3
  maxReplicas: 12
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 65 }`),
        text("The percentage refers to the request, so it means nothing without one. Before raising the maximum, check that the database can take the extra connections."),
        text("From now on the autoscaler decides the number of copies, so `replicas` must leave the Deployment file. If it stays, every `kubectl apply` sets the count back to 3, even in the middle of a busy hour. On a Deployment that is already running, first remove the line with `kubectl apply edit-last-applied deployment/orders`, then from your file. Otherwise the count drops to 1 for a moment."),
        heading("Stopping without errors"),
        text("When a pod is stopped, two things happen at the same time: the application receives SIGTERM, and the cluster begins to take the pod out of the traffic. The second can take a few seconds, so requests may still arrive at a pod that has already closed its door. A short pause before SIGTERM avoids that."),
        code("A pause before the stop signal", `
lifecycle:
  preStop:
    sleep: { seconds: 5 }`),
        note("After the pause, the application should finish the requests it has. Spring Boot does this by default in current versions. The pause and the shutdown together must fit into `terminationGracePeriodSeconds`, which is 30 seconds unless you change it. The `sleep` action is stable since Kubernetes 1.34."),
      ],
      check: {
        question: "The database is down for one minute. Which probe setup causes the most damage?",
        options: ["Readiness checks the database", "Liveness checks the database", "Startup has a long limit", "No processor limit is set"],
        answer: 1,
        why: "Every pod fails its liveness check and restarts, although none of them was broken.",
      },
    },
    {
      slug: "when-a-pod-will-not-run",
      title: "When a pod will not run",
      summary: "Read the pod's status, follow the evidence in a fixed order, and roll back while you investigate.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("The status in `kubectl get pods` already says what kind of problem you have. Learn five of them, and you can solve most cases."),
        list(
          "Pending: no node fits. Usually the requests are too high, or a volume or node label is missing.",
          "ImagePullBackOff: the image cannot be fetched. Check the name, the tag and the registry login.",
          "CrashLoopBackOff: the container starts and ends again and again. The reason is in its logs.",
          "OOMKilled: it used more memory than its limit.",
          "Running, but not ready: the readiness probe fails.",
        ),
        code("Always in this order", `
kubectl get pods -n shop
kubectl describe pod <name> -n shop          # read the events at the bottom
kubectl logs <name> -n shop --previous       # output of the run that crashed
kubectl get events -n shop --sort-by=.lastTimestamp`),
        text("`--previous` is the one people forget. After a restart, the normal logs show only the new attempt, and the error is in the old one."),
        heading("Looking inside"),
        code("Without changing the image", `
kubectl port-forward deployment/orders 8080:8080 -n shop
kubectl debug -it <name> -n shop --image=busybox --target=orders`),
        text("Port forwarding lets you call the service from your own computer and skips the Service and the gateway. If that works, the fault lies between them. `debug` adds a temporary container with tools, for images that have no shell."),
        heading("Roll back first"),
        code("Return to the last version", `
kubectl rollout undo deployment/orders -n shop`),
        text("If a release broke something, go back and then investigate. In a cluster managed through Git, undo the change in Git instead, or the tool will put the broken version back."),
        note("A Deployment replaces pods gradually and waits for new ones to be ready. A good readiness probe therefore stops a broken release before it reaches every copy."),
      ],
      check: {
        question: "A pod is in CrashLoopBackOff and its log looks empty. What next?",
        options: ["Delete the namespace", "Read the logs of the previous run with `--previous`", "Add more replicas", "Raise the processor limit"],
        answer: 1,
        why: "The current container may only just have started. The output of the crash belongs to the run before it.",
      },
    },
    ...kubernetesMore,
    ...kubernetesDetail,
  ],
  questions: [
    { id: "k8s-1", question: "What is the difference between a Deployment, a StatefulSet and a DaemonSet?", answer: ["A Deployment runs identical, replaceable pods. A StatefulSet gives each pod a fixed name and its own storage, and starts them in order, which suits databases and brokers. A DaemonSet runs one pod on every node, such as a log agent.", "For databases, consider a managed service first. A StatefulSet provides the storage, not the backups or the failover."], followUp: "What would a Job be used for?" },
    { id: "k8s-2", question: "How does a rolling update work, and what can still cause errors?", answer: ["New pods are started, and old ones are removed only when the new ones are ready. `maxSurge` and `maxUnavailable` control the pace.", "Errors come from a readiness probe that passes too early, an application that drops requests on SIGTERM, and versions that cannot run side by side, for example after a database change. A short `preStop` pause helps with requests that still arrive while the pod is being removed."], followUp: "How would you change a database column without downtime?" },
    { id: "k8s-3", question: "How do you control what one pod may reach?", answer: ["With network policies. By default, every pod can talk to every other. A policy can deny everything first and then allow the few connections that are needed.", "They work only if the network plugin supports them. Access to the Kubernetes API is a separate matter, handled by RBAC and service accounts."], followUp: "How would you check that a policy really blocks traffic?" },
    { id: "k8s-4", question: "What does Helm do, and what is the alternative?", answer: ["Helm turns YAML files into a package with settings, versions and upgrades. It suits software that others install with different values.", "Kustomize, which is built into `kubectl`, starts from plain files and adds changes for each environment. It is easier to read when you only run your own services."], followUp: "How would you see what an upgrade is going to change?" },
    { id: "k8s-5", question: "What is a PodDisruptionBudget for?", answer: ["It says how many pods must stay available during planned work, such as emptying a node for an upgrade. The upgrade waits if stopping another pod would break the rule.", "It does not help against a sudden failure. And if it allows no disruption at all, it blocks every upgrade of the node."], followUp: "How do you spread pods across zones as well?" },
    { id: "k8s-6", question: "What is the difference between a readiness and a liveness probe?", answer: ["A failing readiness probe takes the pod out of the traffic but leaves it running. A failing liveness probe restarts the container.", "Readiness may consider whether the pod can do useful work right now. Liveness should check only whether the process itself is stuck. If it checks the database, a short database outage restarts every pod at once."], followUp: "When do you also need a startup probe?" },
    { id: "k8s-7", question: "A pod was `OOMKilled`. What do you do?", answer: ["The container used more memory than its limit, so the kernel ended it. Compare its normal use with the limit. For Java, check how much of the limit the heap may take, because threads, metaspace and buffers need room too.", "Raise the limit if the need is real. If memory grows without end, find the leak first, because a higher limit only delays the next restart."], followUp: "How would you get a heap dump before the container is killed?" },
    { id: "k8s-8", question: "What is the difference between a ConfigMap and a Secret?", answer: ["Both hold settings for pods. A Secret is meant for sensitive values and can have stricter access rules, but its content is only encoded with base64, not encrypted by that.", "Turn on encryption for stored Secrets, limit who can read them, or fetch them from an external secrets manager. Never commit a Secret file with real values to Git."], followUp: "How does a running pod notice that a Secret has changed?" },
  ],
};
