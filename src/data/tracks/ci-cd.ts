import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { ciCdMore } from "./more/ci-cd";
import { ciCdDetail } from "./detail/ci-cd";

export const ciCd: Track = {
  id: "ci-cd",
  title: "CI/CD and Terraform",
  description: "From a Git push to a running release: pipelines, container images, deployments to Kubernetes, and infrastructure written as code.",
  lessons: [
    {
      slug: "a-pipeline-from-git",
      title: "A pipeline that starts from Git",
      summary: "Build and test every change automatically, keep the pipeline quick, and protect the main branch with it.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Continuous integration means that everyone's work is combined and tested many times a day. Git starts the pipeline: a push or a pull request triggers it, and the result decides whether the change may be merged."),
        code(".github/workflows/build.yml", `
name: build
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: build-\${{ github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: 25
          cache: maven
      - run: ./mvnw --batch-mode verify`),
        list(
          "`permissions` gives the job only the right to read code. Add more only where a job needs it.",
          "`concurrency` stops an older run when you push again to the same pull request. On `main`, a run that has started is allowed to finish, but by default only one more can wait. A newer push replaces the waiting one, so not every commit gets its own run.",
          "`timeout-minutes` ends a job that hangs.",
          "`cache` keeps downloaded libraries between runs.",
        ),
        text("If the first run ends with `./mvnw: Permission denied`, the file was committed from Windows without the right to be executed. Run `git update-index --chmod=+x mvnw` once and commit the change."),
        heading("Put the quick checks first"),
        text("Order the steps by how fast they can say no: compile, unit tests, then slower tests with a real database. If the whole run takes more than about ten minutes, people start working around it. Split slow tests into jobs that run at the same time."),
        heading("Make it count"),
        text("A pipeline that can be ignored will be ignored. Set `main` to accept changes only through a pull request with a passing build. If a test fails at random, fix it or remove it the same day. Once people press \"run again\" without reading, the pipeline has lost its value."),
        note("Actions from other people run with access to your code and secrets. For any that are not from an organisation you trust, use the full commit hash and not a tag, because a tag can be moved."),
      ],
      check: {
        question: "A test fails about once in ten runs, for no clear reason. What is the best response?",
        options: ["Run the pipeline again until it passes", "Fix or remove the test soon", "Let the pipeline ignore failures", "Run the tests less often"],
        answer: 1,
        why: "An unreliable test teaches people to ignore red builds, and then a real fault slips through as well.",
      },
    },
    {
      slug: "build-once-and-release",
      title: "Build once, then release",
      summary: "Create one image per commit, move the same image through every environment, and release in small steps.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("If you build again for each environment, production runs something nobody has tested. A library may have changed between the two builds. Build once, give the result an exact name, and move that same image forward. Only the settings differ."),
        code("A second job in the same workflow", `
  image:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with: { distribution: temurin, java-version: 25, cache: maven }
      - run: ./mvnw --batch-mode package -DskipTests
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ghcr.io/acme/orders:\${{ github.sha }}`),
        text("The tag is the commit id. From any running container, you can find the exact code it was built from."),
        text("Two details often go wrong here. Without `context: .`, the action fetches a fresh copy of the repository, which does not contain the jar you just built. And if the push ends with `permission_denied: write_package`, either `packages: write` is missing, or the package was first pushed from somewhere else and must be connected to this repository in its settings."),
        heading("Delivery or deployment"),
        text("With continuous delivery, every good build could be released, and a person decides when. With continuous deployment, every good build is released automatically. The second needs strong tests, good monitoring and a quick way back."),
        heading("Ways to release"),
        list(
          "Rolling: replace copies one after another. Simple, and the usual default.",
          "Blue-green: start the new version beside the old one, then switch all traffic at once. Going back is just as quick, and for a while you pay for both.",
          "Canary: send a small share of traffic to the new version, compare the errors, then increase it.",
          "Feature flag: release the code switched off, and turn it on later for some users.",
        ),
        heading("The database moves separately"),
        text("During any of these, two versions run at the same time. The database must suit both. Add new columns first, release code that uses them, and remove the old ones in a later release."),
        note("Avoid storing cloud keys in the pipeline. GitHub, GitLab and others can prove their identity to the cloud through OpenID Connect and receive access that expires within the hour."),
      ],
      check: {
        question: "Why should production run the same image that was tested?",
        options: ["It saves storage", "A new build could contain different libraries from those you tested", "Registries require it", "It starts faster"],
        answer: 1,
        why: "Two builds of the same code can differ. Only the tested image carries the evidence that it works.",
      },
    },
    {
      slug: "deploying-to-kubernetes",
      title: "Deploying to Kubernetes from Git",
      summary: "Compare a pipeline that pushes with a tool that pulls from Git, and make every rollout checkable and reversible.",
      level: "advanced",
      minutes: 8,
      body: [
        text("There are two ways to bring a new version into a cluster. In the first, the pipeline has access to the cluster and pushes the change. In the second, a tool inside the cluster watches a Git repository and pulls it."),
        heading("Push"),
        code("The last steps of a pipeline", `
kubectl set image deployment/orders orders=ghcr.io/acme/orders:$GIT_SHA -n shop
kubectl rollout status deployment/orders -n shop --timeout=5m \\
  || { kubectl rollout undo deployment/orders -n shop; exit 1; }`),
        text("This is simple and works well for a few services. `rollout status` matters: without it, the pipeline turns green as soon as Kubernetes accepts the order, even if no new pod ever starts."),
        text("The weakness is that Git does not know what is running. A manual change in the cluster stays unnoticed, and the pipeline holds powerful credentials."),
        heading("Pull, also called GitOps"),
        text("A repository describes what should run. Argo CD or Flux compares it with the cluster and corrects any difference. To release, you change the image version in Git. To go back, you revert that commit."),
        code("An Argo CD application", `
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/acme/deployments.git
    targetRevision: main
    path: orders/production
  destination:
    server: https://kubernetes.default.svc
    namespace: shop
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    syncOptions: [ CreateNamespace=true ]`),
        list(
          "Every release has an author, a review and a time, because it is a commit.",
          "The cluster fetches changes itself, so the pipeline needs no access to it.",
          "`selfHeal` reverses manual changes. Tell the team before you turn it on.",
          "`prune` deletes from the cluster what you delete from Git.",
          "If an autoscaler sets the number of copies, leave `replicas` out of the files in Git. Otherwise Argo CD and the autoscaler keep undoing each other's work.",
        ),
        note("Keep the deployment files in a repository of their own. Otherwise each release adds a commit to the application's repository, which can start its pipeline again."),
      ],
      check: {
        question: "In a GitOps setup, how do you roll back a bad release?",
        options: ["`kubectl rollout undo`", "Revert the commit that changed the version", "Delete the pods", "Restart the pipeline"],
        answer: 1,
        why: "Git is the source of truth. A change made only in the cluster would be put back to the broken version.",
      },
    },
    {
      slug: "infrastructure-with-terraform",
      title: "Infrastructure with Terraform",
      summary: "Describe cloud resources in files, read a plan before you apply it, and treat the state file with care.",
      level: "advanced",
      minutes: 10,
      body: [
        text("Terraform reads files that describe the infrastructure you want, compares them with what exists, and works out the steps in between. OpenTofu is an open-source fork that works in much the same way."),
        code("main.tf", `
terraform {
  required_version = ">= 1.11"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
  backend "s3" {
    bucket       = "acme-terraform-state"
    key          = "orders/production.tfstate"
    region       = "eu-west-1"
    use_lockfile = true
  }
}

variable "environment" { type = string }

resource "aws_sqs_queue" "failed_orders" {
  name = "orders-\${var.environment}-failed"
}

resource "aws_sqs_queue" "orders" {
  name = "orders-\${var.environment}"
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.failed_orders.arn
    maxReceiveCount     = 5
  })
}`),
        text("The second queue mentions the first, so Terraform creates them in the right order. You never write the order yourself."),
        code("The working rhythm", `
terraform init                 # download providers, connect to the state
terraform fmt -check
terraform validate
terraform plan -out=tfplan     # what would change?
terraform apply tfplan         # do exactly that`),
        text("Read the plan to its last line. \"Must be replaced\" means delete and create again. For a queue that may be acceptable. For a database it is a disaster."),
        heading("State"),
        text("Terraform remembers what it created in a state file. Keep it in shared storage with locking, so that two people cannot apply at once. The setting `use_lockfile` does this with a small file beside the state. Older guides use a DynamoDB table for it, which is now deprecated. The bucket must exist before the first `terraform init`, and it should have versioning turned on. The state can contain passwords in plain text, and so can a saved plan file, so restrict who can read either of them."),
        heading("In a pipeline"),
        steps(
          "On a pull request, run `plan` and show the result to the reviewer.",
          "After the merge, make a new plan on `main` with `-out=tfplan`, let someone approve it for production, and apply exactly that file.",
          "Once a day, run `terraform plan -detailed-exitcode` with nothing changed. Exit code 2 means that there is a difference, usually because someone altered something by hand.",
        ),
        text("The plan from the pull request is only for the reviewer. If another change is applied first, Terraform refuses the old file with \"Saved plan is stale\"."),
        note("Protect what must not be lost with `prevent_destroy` in the resource's `lifecycle` block. It has a gap: if someone deletes the whole block, the protection goes with it. So turn on deletion protection in the cloud service as well."),
      ],
      check: {
        question: "A plan says that your production database \"must be replaced\". What does it mean?",
        options: ["It will be updated in place", "It will be deleted and created again", "Only its name will change", "Nothing will happen"],
        answer: 1,
        why: "Some settings cannot be changed on an existing resource. Terraform would remove it, with its data, and make a new one.",
      },
    },
    ...ciCdMore,
    ...ciCdDetail,
  ],
  questions: [
    { id: "cicd-1", question: "What is the difference between continuous integration, delivery and deployment?", answer: ["Integration means that all changes are combined and tested often. Delivery means that each good build is ready to release at any time. Deployment means that it is released without a person deciding.", "Each one builds on the one before. Many teams do well with delivery and one button."], followUp: "What would have to be true before you removed the button?" },
    { id: "cicd-2", question: "Your pipeline takes 40 minutes. How do you make it faster?", answer: ["Measure each step first. Common gains are caching libraries and image layers, running independent jobs at the same time, and dividing slow tests across several machines.", "Then ask whether every test must run on every push. Long tests can run after the merge or at night, as long as someone looks at the result."], followUp: "How do you make sure that caching does not hide a broken build?" },
    { id: "cicd-3", question: "How do you handle secrets in a pipeline?", answer: ["Keep them in the platform's secret store or a secrets manager, limit each to the environment that needs it, and never print them. Prefer short-lived access through OpenID Connect over stored keys.", "Be careful with pull requests from outside. A changed workflow must not be able to read your secrets."], followUp: "What do you do if a secret shows up in a build log?" },
    { id: "cicd-4", question: "When would you choose a canary release over blue-green?", answer: ["Choose a canary when you want to test with real traffic and limit the damage to a few users. It needs enough traffic to compare, and good metrics for each version.", "Blue-green is simpler to think about and gives an instant way back, but every user meets a fault at the same moment."], followUp: "Which numbers would stop a canary automatically?" },
    { id: "cicd-5", question: "How do you organise Terraform for several environments?", answer: ["Put shared parts in modules, and give each environment its own folder and its own state. A mistake in test then cannot touch production.", "Divide large setups by how often they change and who owns them, for example network, data and services. Small states make short, readable plans."], followUp: "How would you bring a resource that was created by hand under Terraform's control?" },
    { id: "cicd-6", question: "What is GitOps?", answer: ["The desired state of the system is stored in Git, and an agent in the cluster, such as Argo CD, keeps making reality match it. You release by merging a change.", "That gives you a history, reviews and a simple way back. The pipeline also needs no access to the cluster, because the agent pulls from inside."], followUp: "What happens when somebody changes the cluster by hand?" },
    { id: "cicd-7", question: "How do you deal with flaky tests?", answer: ["Treat them as faults. A test that fails at random teaches people to press the button again, and then real failures are ignored too. Measure which tests fail without a code change.", "Move a flaky test out of the required set at once, with an owner and a date, and repair or delete it. Typical causes are fixed waiting times, shared data and dependence on the order of tests."], followUp: "Is it a good idea to repeat failed tests automatically?" },
    { id: "cicd-8", question: "What is Terraform state, and why must it be protected?", answer: ["It is Terraform's record of which real resource belongs to which block of code. Without it, Terraform would try to create everything again.", "Store it remotely with locking, so that two runs cannot overwrite each other, and keep old versions. Limit who can read it, because it may contain passwords in plain text."], followUp: "How do you bring a resource that was created by hand under Terraform's control?" },
  ],
};
