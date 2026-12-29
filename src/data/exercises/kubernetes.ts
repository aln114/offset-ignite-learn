import type { ExerciseSet } from "../types";

export const kubernetes: ExerciseSet = {
  "workloads-in-detail": [
    {
      task: "`replicas: 10`, `maxSurge: 2`, `maxUnavailable: 1`. How many Pods are there at least ready and at most in total during an update?",
      answer: "9 ready, 12 in total.",
    },
    {
      task: "Write the rule in words so that no two copies of a database run on the same machine.",
      answer: "`podAntiAffinity` as `requiredDuringSchedulingIgnoredDuringExecution`, with the database's label and `topologyKey: kubernetes.io/hostname`.",
    },
  ],
  "storage-network-and-access-in-detail": [
    {
      task: "Which access mode do you need for one folder that five web Pods on several machines write to?",
      answer: "`ReadWriteMany`, with storage that supports it, such as NFS. Often, object storage is the better solution.",
    },
    {
      task: "Give a build tool the right to change Deployments in `shop`, and nothing else. What do you write?",
      answer: "A Role with `apiGroups: [\"apps\"]`, `resources: [\"deployments\"]`, `verbs: [\"get\", \"list\", \"watch\", \"patch\", \"update\"]`, and a RoleBinding to its ServiceAccount.",
    },
  ],
  "building-and-extending-clusters": [
    {
      task: "Someone changed the number of copies by hand, although Argo CD manages it. What will happen?",
      answer: "It shows a difference and, if self-healing is on, sets the number back. The right way is a change in Git.",
    },
    {
      task: "Which order do you follow to go from version 1.31 to 1.33?",
      answer: "First 1.32, then 1.33. Each time: check removed APIs, back up etcd, control plane, then the machines one by one with drain and uncordon.",
    },
  ],
  "pod-patterns-and-a-cluster-by-hand": [
    {
      task: "`kubectl drain` does not finish. What may be the reason?",
      answer: "A PodDisruptionBudget that allows no pod to leave, for example `minAvailable: 1` with a single copy. Run two copies.",
    },
    {
      task: "Write an init container that waits for the service `db`.",
      answer: "It ends only when the port answers.",
      code: `
initContainers:
  - name: wait-for-db
    image: busybox:1.36
    command: ["sh", "-c", "until nc -z db 5432; do sleep 2; done"]`,
    },
  ],
  "what-an-orchestrator-does": [
    {
      task: "You delete a Pod of a Deployment with 3 copies. What happens?",
      answer: "A new one appears, because the wish is still 3.",
    },
    {
      task: "Which object: run 5 copies; a fixed name and address; settings?",
      answer: "Deployment, Service, ConfigMap.",
    },
  ],
  "deploying-a-service": [
    {
      task: "The Service has no endpoints. What is the most likely reason?",
      answer: "Its selector does not match the Pods' labels, or the Pods are not ready.",
    },
    {
      task: "Update the image to 1.5 and watch.",
      answer: "Change it in the file and `kubectl apply -f`, then `kubectl rollout status deployment/shop`.",
    },
  ],
  "health-limits-and-scaling": [
    {
      task: "The database is gone for a moment. Should the liveness probe fail?",
      answer: "No, or all Pods restart without use. At most, the readiness probe reports it.",
    },
    {
      task: "Request 200m CPU, and the target is 50 %. At which use does scaling begin?",
      answer: "Above 100m on average for each Pod.",
    },
  ],
  "when-a-pod-will-not-run": [
    {
      task: "What do you check for `ImagePullBackOff`, `CrashLoopBackOff`, `Pending`?",
      answer: "Name and login for the image; `kubectl logs --previous`; events about free places and volumes.",
    },
    {
      task: "The new version is faulty. Which command is first?",
      answer: "`kubectl rollout undo deployment/shop`. Search for the reason afterwards.",
    },
  ],
  "the-api-and-kubectl": [
    {
      task: "Show all Pods with the label `app=shop` in the namespace `test`.",
      answer: "`kubectl get pods -n test -l app=shop`.",
    },
    {
      task: "How do you avoid sending a command to the wrong cluster?",
      answer: "Look at `kubectl config current-context`, show it in the prompt, and use separate logins for production.",
    },
  ],
  "services-ingress-and-names": [
    {
      task: "What is the full name of the Service `api` in the namespace `shop`?",
      answer: "`api.shop.svc.cluster.local`. From the same namespace, `api` is enough.",
    },
    {
      task: "`shop.example.com/api` should lead to one service, and all else to another. What do you write?",
      answer: "An Ingress with two paths of type `Prefix`: `/api` and `/`.",
    },
  ],
  "settings-jobs-and-daemons": [
    {
      task: "Choose: a log collector on each machine; a clean-up each night; a one-time migration.",
      answer: "DaemonSet, CronJob, Job.",
    },
    {
      task: "You changed a ConfigMap used as environment variables, and nothing happens. Why?",
      answer: "They are read only at the start. `kubectl rollout restart deployment/shop`.",
    },
  ],
  "storage-and-stateful-sets": [
    {
      task: "The claim stays `Pending`. Name two reasons.",
      answer: "The storage class does not exist, or it waits until a Pod uses it.",
    },
    {
      task: "What is the name of the third Pod in the StatefulSet `db`?",
      answer: "`db-2`.",
    },
  ],
  "securing-a-cluster": [
    {
      task: "Check whether the account `helper` may delete Pods.",
      answer: "`kubectl auth can-i delete pods --as=system:serviceaccount:default:helper`.",
    },
    {
      task: "Which five fields make a container strict?",
      answer: "`runAsNonRoot`, `readOnlyRootFilesystem`, `allowPrivilegeEscalation: false`, `capabilities.drop: [ALL]`, `seccompProfile: RuntimeDefault`.",
    },
  ],
};
