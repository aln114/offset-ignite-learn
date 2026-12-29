import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const ciCdDetail: Lesson[] = [
  {
    slug: "release-practice-in-detail",
    title: "Release practice in detail",
    summary: "Measure maturity, write acceptance tests in layers, test capacity, manage versions and satisfy auditors.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A pipeline is quickly built. Making it dependable takes many small decisions."),
      heading("Where do you stand?"),
      text("Look at six areas: building, environments and delivery, releases and rules, testing, data, and configuration. For each, ask: by hand and different each time, repeatable, the same everywhere, measured, or improved all the time? Improve the one that hurts most, one step, then measure again. A walking skeleton is a good first day: the smallest program that builds, tests and deploys itself."),
      heading("Before the build"),
      list(
        "Everything needed goes into version control: code, tests, scripts, settings, library versions. A new colleague should be able to build with one command.",
        "Settings fall into build, packaging, start and run time. As late as possible, and never one package for each environment.",
        "Rules for continuous integration: do not add to a red build, run tests before you send, do not go home while it is red, be ready to go back, set a time for repairs, and never switch tests off to get green.",
        "Build tools: some think in tasks and others in products and their age. Use the same script on every computer, with relative paths, and stop at the first error.",
      ),
      heading("Good stories"),
      text("Independent, negotiable, valuable, estimable, small, testable. Write examples as acceptance criteria: given, when, then."),
      heading("Acceptance tests that live long"),
      code("Three layers", `
criteria      Given a full cart, when I pay, then I get a receipt
language      shop.fillCart("pen"); shop.pay(); shop.assertReceipt();
driver        knows buttons, addresses or API calls`),
      text("Only the lowest layer changes when the page does. Each test makes its own data, waits for a condition and not for a number of seconds, and replaces other companies' systems. A few tests should still use the real ones."),
      text("Test doubles: a dummy only fills a place, a stub gives fixed answers, a spy also writes down what was called, a mock expects certain calls, and a fake really works in a simple way."),
      heading("More than functions"),
      list(
        "Capacity: record real use, replay and enlarge it on a system like production, and compare with a number agreed beforehand.",
        "Kinds: throughput, sudden peak, scaling, and longevity over days, which finds leaks.",
        "Write such wishes as stories, with numbers.",
      ),
      heading("Versions"),
      list(
        "Lock-based tools let one person edit a file, others merge. Distributed ones have the whole history everywhere. Stream-based ones pass changes on by themselves.",
        "Branch for a release, not for a feature or a team. Hide unfinished work behind a switch, or change behind an abstraction, step by step.",
        "Libraries: fixed versions, looked after by a store. Avoid circles. If A needs C 1 and B needs C 2, you have a diamond. Update often in small steps.",
        "Do not build again for later stages. Compare hashes to be sure.",
      ),
      heading("Environments"),
      text("Same operating system version, same scripts, same network settings. No changes by hand. Virtual machines and containers give copies in minutes and allow tests on many systems side by side. Put firewalls, DNS and monitoring into version control too."),
      heading("Release day"),
      text("Write a plan: steps, order, checks, way back, who is there. Practise it on a copy. Zero downtime needs several copies, compatible databases and slow draining. For programs that users install: update by themselves, remember the old version, and send reports of crashes."),
      heading("Rules and approval"),
      text("Auditors want to know who changed what, who agreed, and what was tested. A pipeline records all of it better than paper. Small changes carry little risk. Separate duties through required reviews, and lock direct access. A change board can approve standard kinds of change once."),
      text("Risks go into a list with probability and damage. Signs of trouble: builds red for days, bugs that pile up, releases at weekends."),
    ],
    check: {
      question: "The database tests take 2 hours. What is a sensible first step?",
      options: ["Delete them", "Keep quick ones in the first stage, run the rest side by side in a later one", "Run them yearly", "Forbid commits"],
      answer: 1,
      why: "The first answer must come within minutes, and the others are still required before release.",
    },
  },
  {
    slug: "terraform-in-every-detail",
    title: "Terraform in every detail",
    summary: "Loop, branch and move without surprises, keep secrets out, replace servers without a pause and test modules.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You know files, plan, apply and state. These are the details you meet in real projects."),
      heading("Which kind of tool?"),
      list(
        "Scripts: free, and not repeatable by themselves.",
        "Configuration tools (Ansible, Chef, Puppet): put software on existing servers.",
        "Templates (Packer, Docker): make finished images.",
        "Orchestrators (Kubernetes): run containers.",
        "Provisioning (Terraform, OpenTofu, CloudFormation, Pulumi): create servers, networks, databases.",
      ),
      text("Compare: change servers or replace them, describe steps or the goal, with a main server or agents or without, general language or its own. A common mixture is Packer for images, Terraform for the base, Kubernetes for the applications."),
      heading("Many of one kind"),
      code("Loops and decisions", `
variable "buckets" { type = set(string) }

resource "aws_s3_bucket" "b" {
  for_each = var.buckets
  bucket   = "shop-\${each.key}"
}

resource "aws_eip" "ip" {
  count = var.public ? 1 : 0        # there or not there
}

output "names" { value = [for b in aws_s3_bucket.b : b.bucket] }

locals {
  rows = templatefile("\${path.module}/users.tftpl", { users = ["asha", "ben"] })
}`),
      list(
        "`count` numbers things. If you remove the first, all others move up, and Terraform deletes and creates. `for_each` uses names, so prefer it.",
        "`dynamic \"ingress\"` repeats a block inside a resource. `%{ if }` and `%{ for }` work in templates.",
        "`count` and `for_each` must be known when planning, not only after creating.",
      ),
      heading("Data types and checks"),
      text("`string, number, bool, list, set, map, object({...})`. `validation` checks a variable, `precondition` before and `postcondition` after creating, and `check` reports without stopping. `sensitive = true` hides a value on the screen. In the state, it is still readable, so encrypt and protect the state."),
      heading("Life cycle"),
      list(
        "`create_before_destroy`: first the new one, then the old one goes.",
        "`prevent_destroy`: refuses to delete, for example a database.",
        "`ignore_changes`: something else controls this value.",
        "`depends_on` only if Terraform cannot see the connection.",
      ),
      text("Replacing servers without a pause: a new group starts beside the old one, waits until enough servers are healthy, then the old one goes. Cloud platforms also offer rolling instance refresh."),
      heading("Moving and adopting"),
      text("Rename with a `moved` block, or `terraform state mv`, or it will delete and create. `import` blocks take over existing things. If somebody changes something by hand, the next plan shows it. Decide: write it into the code or undo it."),
      text("Provisioners run commands on creation. Use them last, because Terraform does not know what they did. Better are finished images or `user_data`."),
      heading("Several regions and accounts"),
      code("Two providers of one kind", `
provider "aws" { region = "eu-west-1" }
provider "aws" {
  alias  = "us"
  region = "us-east-1"
}
resource "aws_s3_bucket" "copy" {
  provider = aws.us
  bucket   = "shop-copy"
}`),
      text("In a module, `configuration_aliases` asks for them. Do not put several regions into one state without need. If one region is down, you could not change anything."),
      text("Workspaces are for short experiments. For real environments, use folders with separate states. Tools such as Terragrunt save repetition: settings for state and versions in one place."),
      heading("Secrets"),
      list(
        "People: a password manager. Programs: short-lived roles, for example the pipeline proves itself with a signed token (OIDC) and gets rights for minutes.",
        "Values: from the environment, from an encrypted file (KMS, SOPS), or from a store such as Vault or a cloud's secret manager. The last one records who read what.",
        "Newer versions can keep some values completely out of the state (ephemeral).",
      ),
      heading("Good modules"),
      text("Small, joined together, with inputs and outputs, their own version, an example and a test. Fix versions of Terraform and providers, and commit the lock file."),
      code("Test levels", `
terraform fmt -check && terraform validate      seconds
tflint, checkov, policy rules (OPA)             seconds
terraform test, plan checks                     minutes
real creation in an empty account (Terratest)   many minutes, few of them`),
      text("Real tests need unique names, clean up at the end, and a job that removes forgotten things."),
      note("Eventual consistency: right after creating, a cloud may say \"not found\". A second `apply` helps. Plans can also succeed and apply fail, for example because a name is taken."),
    ],
    check: {
      question: "You use `count = length(var.users)` and remove the first of three names. What happens?",
      options: ["One is deleted", "Others are changed or replaced, because their numbers shift", "Nothing", "All stay, sorted anew"],
      answer: 1,
      why: "Number 0 is now the second name, and so on. `for_each` avoids this.",
    },
  },
  {
    slug: "builds-baselines-and-older-tools",
    title: "Builds, baselines and the tools before",
    summary: "Dependencies that disagree, tests under load, rules of auditors, and version control from the time before Git.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Delivery is older than containers. Much of what you find in companies was built before them, and the ideas still hold."),
      heading("Build tools"),
      text("A build tool knows tasks and what each needs. Product-oriented tools such as `make` compare files. Task-oriented ones such as Ant run steps. Maven works by convention: `src/main/java`, `src/test/java`, and the phases `validate`, `compile`, `test`, `package`, `verify`, `install`, `deploy`. Gradle describes tasks in a program and skips those whose inputs did not change."),
      text("The same script must build on every machine. Call it with a wrapper (`./mvnw`, `./gradlew`), so that the tool's own version is fixed too."),
      heading("Dependencies that disagree"),
      code("A diamond", `
your app -> library A -> logging 1.2
         -> library B -> logging 2.0        only one can be on the class path`),
      text("Maven takes the one closest to the root, Gradle the highest version. `mvn dependency:tree` shows it, and `dependencyManagement` or a BOM decides it in one place. Circles between components are worse: A needs B to build, and B needs A."),
      text("Snapshots change under the same name. Never release with one. Keep your own store for artifacts, and build a release so that it can be repeated."),
      heading("A baseline"),
      text("A baseline is a named set of versions that belong together: code, configuration, database scripts, environment. If you can name it, you can rebuild it. Test yourself: could you build last year's version exactly today?"),
      heading("Tests that speak the user's language"),
      text("Put a layer between test and screen. The test says `placeOrder(\"lamp\")`. A driver below knows whether this is a click or a request. When the screen changes, only the driver changes."),
      heading("Tests under load"),
      list(
        "Scalability: does twice the hardware give twice the work?",
        "Longevity: is it still fine after three days? Finds leaks.",
        "Throughput: how much at most? Load: is it fine at the expected peak?",
      ),
      text("Say the target as a number: \"200 orders per second with 95% under 300 ms\". Record real use and play it back many times. Check first that your load tool is not the limit."),
      heading("Data on the way"),
      text("Each change of the schema is a numbered script with a way back, as in Flyway or Liquibase. Between two releases, both versions of the program must work with the database. Tests create their own data, and clean up with a transaction that is undone."),
      heading("Older version control"),
      list(
        "RCS and CVS: a history for each file. A commit across several files could stop in the middle. Branches were painful.",
        "Subversion: whole commits with numbers, one central server.",
        "ClearCase: files from a virtual filesystem, configured by rules. Powerful and slow.",
        "Pessimistic locks: whoever edits a file locks it for others. Still useful for pictures, which cannot be merged. Optimistic: all work, conflicts are solved later.",
        "Stream-based systems: a stream passes its changes on to the ones below it.",
      ),
      text("Branch by release if you must support old versions. Branch by feature only for a day or two. Branch by team delays the pain. Trunk with switches is the calmest."),
      heading("Machines before the cloud"),
      text("A server got its system over the network (PXE), with Cobbler or Kickstart. Then Puppet, Chef or CFEngine described its state and corrected it every half hour. Ansible does this over SSH without an agent. Nagios checked services with small scripts. The rule is still valid: nobody changes a server by hand."),
      heading("Rules and proof"),
      text("Auditors ask: who changed what, who approved it, and is this what was tested? A pipeline answers better than paper: every change in version control, a second person in the review, only the pipeline may deploy, and each step is recorded. Write the approval into the tool in place of a form."),
      heading("How mature are you?"),
      text("Look at builds, environments, releases, tests, data and versions. Are they by hand, repeatable, measured, or always improving? Work on the weakest first, one step at a time."),
    ],
    check: {
      question: "Two of your libraries need different versions of a third one. What do you do first?",
      options: ["Delete one library", "Look at the dependency tree and choose one version on purpose", "Hope that it works", "Put both on the class path"],
      answer: 1,
      why: "A chosen version in one place can be tested. A random one cannot.",
    },
  },
  {
    slug: "terraform-changes-without-tears",
    title: "Terraform changes without tears",
    summary: "Rename, adopt and check resources, repeat blocks, and keep secrets out: the newer parts of the language.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Terraform compares your files with its notes. Most accidents happen when a name changes."),
      heading("Rename without destroying"),
      text("If you rename `aws_instance.web` to `aws_instance.shop`, Terraform plans to delete one and create the other. Tell it that they are the same:"),
      code("moved", `
moved {
  from = aws_instance.web
  to   = aws_instance.shop
}`),
      text("It works for modules too. The older way is `terraform state mv`, which changes the notes at once and is not reviewed."),
      heading("Adopt what exists"),
      code("import", `
import {
  to = aws_s3_bucket.logs
  id = "shop-logs-2026"
}`),
      text("`terraform plan -generate-config-out=logs.tf` writes a first version of the code. To let go of something without deleting it, use a `removed` block with `lifecycle { destroy = false }`."),
      heading("Repeat"),
      code("for_each, dynamic and for", `
resource "aws_iam_user" "team" {
  for_each = toset(var.names)
  name     = each.value
}

resource "aws_security_group" "web" {
  dynamic "ingress" {
    for_each = var.ports
    content {
      from_port   = ingress.value
      to_port     = ingress.value
      protocol    = "tcp"
      cidr_blocks = ["10.0.0.0/8"]
    }
  }
}

output "arns" { value = { for n, u in aws_iam_user.team : n => u.arn } }`),
      text("With `count`, each thing has a number. If you remove the first from the list, all others move one place, and Terraform changes or deletes them. With `for_each`, each has a name. Use `count` only for \"yes or no\": `count = var.enabled ? 1 : 0`."),
      text("The values must be known during the plan. You cannot repeat over something that is created in the same run."),
      heading("Check early"),
      code("Three moments", `
variable "env" {
  type = string
  validation {
    condition     = contains(["test", "prod"], var.env)
    error_message = "env must be test or prod."
  }
}

resource "aws_instance" "shop" {
  # ...
  lifecycle {
    precondition {
      condition     = data.aws_ec2_instance_type.x.free_tier_eligible
      error_message = "This type costs money."
    }
    postcondition {
      condition     = length(self.private_ip) > 0
      error_message = "No private address."
    }
  }
}`),
      text("Validation looks at input, a precondition before creating, a postcondition after it."),
      text("Tools: `terraform fmt`, `validate`, `tflint` for style, Checkov or Trivy for security, OPA or Sentinel for company rules on the plan, `terraform test` and Terratest for real tests in a separate account. Clean that account every night, for example with `cloud-nuke`."),
      heading("Several accounts and regions"),
      code("A second provider with its own name", `
provider "aws" {
  alias  = "us"
  region = "us-east-1"
}
resource "aws_acm_certificate" "cdn" {
  provider = aws.us
  # ...
}`),
      text("A reusable module does not define providers itself. It receives them from outside."),
      heading("State and secrets"),
      text("State contains passwords in clear text. Store it encrypted, with access for few, a lock and old versions. Separate environments by folders with their own state. Workspaces are easy to mix up. A data source `terraform_remote_state` reads results of another part."),
      text("Let the pipeline log in with short tokens (OIDC) in place of stored keys. Take secrets from a store such as Vault or Secrets Manager. New versions know ephemeral values, which never reach the state."),
      heading("Order of change"),
      text("Someone reviews the plan, the plan is saved (`-out`), and exactly this file is applied. Even a valid plan can fail, because the cloud says no: a name is taken, a limit is reached, a thing exists already. Then repair and apply again."),
      text("`create_before_destroy` avoids a gap, but needs names that may exist twice. OpenTofu is a free continuation of Terraform with nearly the same language."),
    ],
    check: {
      question: "You remove the first of three names from a list used with `count`. What does Terraform plan?",
      options: ["To delete one user", "To change or replace several, because the numbers move", "Nothing", "An error"],
      answer: 1,
      why: "With `for_each` only the removed name would be affected.",
    },
  },
];
