import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const ciCdMore: Lesson[] = [
  {
    slug: "releases-without-fear",
    title: "Releases without fear",
    summary: "Learn why releases hurt, which habits make them boring, and why everything a system needs belongs in version control.",
    level: "beginner",
    minutes: 8,
    body: [
      text("If a release needs a weekend, a long document and one particular person, it will be done rarely. Rare releases are large, and large ones go wrong. The way out is to release small changes often and by machine."),
      heading("Signs of trouble"),
      list(
        "People copy files and type commands by hand.",
        "The software meets a production-like environment only at the very end.",
        "Servers were changed by hand, and nobody knows how.",
      ),
      heading("Principles"),
      list(
        "Make the process repeatable, and automate nearly all of it.",
        "Keep everything needed in version control: code, tests, scripts, settings, database changes and infrastructure.",
        "If it hurts, do it more often. Pain then becomes a reason to improve.",
        "Build quality in from the start. Testing is not a phase at the end.",
        "\"Done\" means that users have it.",
        "Everybody shares responsibility for delivery.",
      ),
      text("A good test: how long does it take to bring a change of one line to users, in the normal and safe way? This number is your cycle time. Shorten the longest wait first."),
      heading("Settings"),
      text("Settings can break a system just as code can, so give them the same care. Build one package and hand in settings from outside when it starts. Keep a list of all settings for each environment, check them at start-up, and stop with a clear message if one is missing. Passwords go into a secret store."),
      heading("Continuous integration"),
      steps(
        "Fetch the latest main branch and build it on your computer.",
        "Run the quick tests.",
        "Push a small change. At least once a day is a good rhythm.",
        "Wait until the build is green before you start something else.",
        "If it is red, repair it at once or take the change back. Nobody adds changes to a red build.",
      ),
      text("Never comment out a failing test to get a green light. Do not go home on a red build. If a fix takes longer than ten minutes, revert first and think afterwards."),
      heading("How well are we doing?"),
      list(
        "How often do you release?",
        "How long does a change take from commit to users?",
        "What share of releases causes a problem?",
        "How quickly do you recover?",
      ),
      text("Teams that are good at one of these tend to be good at all four. Speed and safety support each other, because small changes are easy to understand and to undo."),
      note("In regulated industries, a pipeline helps with audits. It records who changed what, who approved it, which tests ran and what was released."),
    ],
    check: {
      question: "Releases are painful. What is the recommended answer?",
      options: ["Release less often", "Release smaller changes more often", "Write a longer checklist", "Release only at night"],
      answer: 1,
      why: "Small, frequent releases carry less risk each and force you to remove the painful steps.",
    },
  },
  {
    slug: "your-service-on-the-internet",
    title: "Put your service on the internet",
    summary: "Give your own service a real web address, first for ten minutes from your laptop, then on a server that updates itself after each push.",
    level: "beginner",
    minutes: 11,
    body: [
      text("`localhost` means \"this computer\". Nobody else can open it. In this lesson your service gets an address that works on any phone in the world. You need a service in a container, such as the book service, and its code on GitHub or GitLab."),
      heading("What a public address needs"),
      list(
        "A computer that is always on and that others can reach. This is the server.",
        "A name instead of numbers, such as `books.example.com`.",
        "HTTPS, so that nobody on the way can read or change what is sent.",
      ),
      text("You could set up all three by hand. A hosting platform does it for you: you hand over the code, and it builds the image, starts it, and gives it a name with HTTPS."),
      heading("Before you open the door"),
      text("On the internet, strangers and their programs find each address, often within hours. The book service has no login, so everybody who knows the address can read and add books."),
      list(
        "Put only invented data in it. No real names, no addresses, nothing private.",
        "Search your project for passwords and keys. None may be in the code, and none in an older commit.",
        "Take it down when you no longer need it.",
      ),
      heading("Ten minutes from your laptop"),
      text("The quickest way needs no server. A tunnel is a small program on your computer that connects to a public server, and requests travel back through this connection. Cloudflare offers one without an account. Install `cloudflared` from its download page, start your service, and open a second terminal:"),
      code("A second terminal", `
cloudflared tunnel --url http://localhost:8080`),
      text("It prints an address that ends in `trycloudflare.com`. Add `/api/books` to it, and open it on your phone with the Wi-Fi turned off. The answer comes from your laptop."),
      text("Stop the program with Ctrl+C, and the address is dead. Each start gives a new one. This is for showing and testing, not for real users."),
      heading("The port comes from outside"),
      text("On your computer you choose the port. On a platform, the platform chooses it, and tells your program in the environment variable `PORT`. Spring Boot can read it with one line:"),
      code("src/main/resources/application.properties", `
server.port=\${PORT:8080}`),
      text("In words: take the value of `PORT`, and if there is none, take 8080. So the same image runs on your laptop and on the server. Try it before you go on:"),
      code("Act like the platform", `
docker build --tag book-service .
docker run --rm -e PORT=10000 -p 10000:10000 book-service
curl http://localhost:10000/api/books`),
      note("Type the `curl` line in a second terminal, because the container keeps the first one busy. Then commit the change and push it."),
      heading("A server that stays"),
      text("Many platforms can run a container. We take Render as the example, because it has a free plan and reads your `Dockerfile`. The words differ elsewhere, the steps hardly do."),
      steps(
        "Make an account, and connect it to GitHub or GitLab. Give it access to this one project only.",
        "Choose New, then Web Service, and pick your project.",
        "As the language, choose Docker. As the plan, choose Free.",
        "Press the button to deploy, and read the log. You will know the lines from your own terminal: the build, then the start of Spring Boot.",
        "Open the address at the top, which ends in `onrender.com`, with `/api/books` behind it.",
      ),
      text("Now change something small, such as a message, and push it to `main`. The platform sees the push, builds a new image and replaces the old one. That is continuous deployment. Your pipeline should be green first: platforms have a setting that waits for the checks."),
      heading("What free means"),
      list(
        "The service falls asleep after 15 minutes without a request. The next visitor waits about a minute.",
        "The disk is not kept. Books in an H2 file are gone after each new version, each restart and each sleep.",
        "A free database exists, but it ends after 30 days.",
      ),
      text("For a first service this is fine. For one that people rely on, you pay for a small server and a database outside the container. Compare prices on the day you need it, because they change. These limits are from December 2026."),
      heading("When it does not start"),
      list(
        "\"No open ports\": the program listens on another port. Check the `server.port` line, and that you pushed it.",
        "The build works on your laptop but not there: a file is missing in Git. Look at `git status`.",
        "It starts and is killed: there is too little memory. Read the last lines of the log.",
        "404 on the plain address: that is right, if your service has nothing at `/`. Add `/api/books`.",
      ),
    ],
    check: {
      question: "Your service runs well on your laptop on port 8080. On the platform it is reported as not reachable. What is the first thing to check?",
      options: ["Whether it reads its port from the variable `PORT`", "Whether the laptop is turned on", "Whether it has enough books", "Whether Java is installed on your phone"],
      answer: 0,
      why: "The platform chooses the port and sends requests there. A program that insists on 8080 never hears them.",
    },
  },
  {
    slug: "tests-in-the-pipeline",
    title: "Tests in the pipeline",
    summary: "Give each stage a purpose: fast commit checks, acceptance tests in the language of users, load tests and exploration.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("A pipeline is a series of filters. Each stage costs more than the one before and gives more confidence. A version that fails goes no further."),
      heading("Four kinds of questions"),
      list(
        "Did we build it right? Unit and component tests, automatic.",
        "Did we build the right thing? Acceptance tests, automatic, readable by the business.",
        "Does it feel right? Demonstrations and exploring by hand.",
        "Does it hold? Tests for speed, load and security.",
      ),
      heading("The commit stage"),
      text("It compiles, runs the unit tests, checks the style and creates the package. Aim for less than five minutes, and ten at most. Unit tests touch no database, no network and no screen. Replace the clock and other outside things with stand-ins. Report all failures at once, so that people do not find them one by one."),
      heading("The acceptance stage"),
      text("These tests run against the whole application, in an environment like production. Write them in three layers, or they break with every change to the screen:"),
      steps(
        "The rule: given a basket of 60 euros, when the customer orders, then shipping is free.",
        "The steps: `placeOrder(basket)`.",
        "The driver: knows the buttons and addresses, and is the only layer that changes with them.",
      ),
      text("Each test creates its own data and does not depend on the others. Do not wait with a fixed sleep. Ask again and again until a time limit is reached. Replace foreign systems with stand-ins that you control, and test the real connections separately."),
      heading("Qualities beyond function"),
      text("Write them as numbers: \"95 percent of searches answer within 300 milliseconds with 200 users\". Run load tests on machines like the real ones, with realistic behaviour, for long enough. Know your two targets: throughput is how much per second, and response time is how long each one waits. Compare results over time, since slow decline is easy to miss."),
      heading("Data for tests"),
      list(
        "Unit tests build their data in memory.",
        "Acceptance tests create it through the application's own interface.",
        "Load tests need large amounts, generated by a script.",
        "Never copy real customer data without making it anonymous.",
      ),
      heading("An old system without tests"),
      text("Do not try to catch up on everything. Protect the most valuable journeys with a few acceptance tests. Then add tests wherever you change something. A repaired bug always gets one."),
      note("Keep the package that passed. The last stage must release exactly the file that the first one built. Check it by its hash."),
    ],
    check: {
      question: "What belongs in the commit stage?",
      options: ["A two-hour load test", "Compiling and fast unit tests", "Exploring by hand", "A test with real customers"],
      answer: 1,
      why: "Developers wait for this stage, so it must be quick and catch most mistakes.",
    },
  },
  {
    slug: "branches-dependencies-and-data",
    title: "Branches, dependencies and data",
    summary: "Keep the main branch releasable, handle libraries and components, and change databases without stopping the service.",
    level: "advanced",
    minutes: 8,
    body: [
      text("Three things make frequent releases difficult: work that is not finished, parts that depend on each other, and data that cannot be rolled back."),
      heading("One main branch"),
      text("Branches delay the moment when you learn that two changes do not fit. The longer they live, the worse it gets. In trunk-based development, everybody works in tiny steps on the main branch or on branches that last a day."),
      list(
        "Hide unfinished features behind a toggle, and remove the toggle later.",
        "Break large changes into steps that each leave the system working.",
        "Branch by abstraction: put an interface in front of the old part, build the new one behind it, switch, remove the old.",
        "A release branch is fine: create it shortly before the release and accept only fixes. Make the fix on main first.",
        "A branch for each feature is acceptable if it is merged within a few days.",
      ),
      heading("Libraries"),
      list(
        "State exact versions, and commit the lock file. Otherwise the same code gives a different result tomorrow.",
        "The diamond problem: A needs C in version 1 and B needs C in version 2. Look at the whole tree with `mvn dependency:tree`, and decide on one.",
        "Avoid circles. If A needs B and B needs A, pull out what both share.",
        "Update a little every week with the help of a bot. Once a year is an adventure.",
      ),
      heading("Several components"),
      text("Split a code base into components when a part has its own users, team or rhythm, or when building everything takes too long. While parts always change together, keep them in one repository with one pipeline. If each has its own, a final pipeline must put the newest good versions together and test them as a whole."),
      heading("Databases"),
      text("Every change to the structure is a numbered script in version control, and the database remembers which ones have run. Flyway and Liquibase do this."),
      code("Splitting a name, over several releases", `
-- release 1: expand; old code keeps working
ALTER TABLE customer ADD COLUMN first_name VARCHAR(100);
ALTER TABLE customer ADD COLUMN last_name  VARCHAR(100);
-- the new version writes old and new columns; fill the old rows in batches

-- release 2: the code reads only the new columns

-- release 3: contract, when no old version is running
ALTER TABLE customer DROP COLUMN name;`),
      text("The old and new version of the program can then run side by side, and you can return to the old one without touching the data."),
      heading("Deploying"),
      list(
        "Use the same script for every environment, so that it has been tested many times before production.",
        "Ask a new version a few questions straight after the start: is it up, does it reach its database?",
        "Practise going back. Deploying the last good version again is often the simplest way.",
        "An emergency fix takes the same path as everything else. Shortcuts at midnight cause the next emergency.",
      ),
    ],
    check: {
      question: "Why is a column removed only in a later release?",
      options: ["Dropping is slow", "An older version of the program may still use it", "SQL requires it", "To save disk space"],
      answer: 1,
      why: "During an update, and after a rollback, the old code still needs the column.",
    },
  },
  {
    slug: "terraform-state-and-modules",
    title: "Terraform state and modules",
    summary: "Share the state file safely, separate environments, build reusable modules and use loops without surprises.",
    level: "advanced",
    minutes: 10,
    body: [
      text("Terraform turns descriptions into real servers and networks. Some tools set up software on existing machines, some build images, and some create the infrastructure. Terraform belongs to the last group. You describe the goal, and it works out the steps."),
      heading("What the state is for"),
      text("The state file connects your code with real things, for example `aws_instance.web` with a server id. It can contain passwords in plain text. A copy on one laptop leads to two people overwriting each other, so keep it in shared storage with encryption, old versions and a lock."),
      code("State in S3", `
terraform {
  backend "s3" {
    bucket       = "example-terraform-state"
    key          = "prod/network/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}`),
      text("The bucket has to exist before you can use it. Create it once with local state, then move the state into it."),
      heading("Keep damage small"),
      text("If everything shares one state, a mistake in test can hurt production. Use a separate folder and state for each environment and each layer: network, data, services. Workspaces are quick for experiments, but it is easy to forget which one is active."),
      heading("Modules"),
      text("A module is a folder with inputs, resources and outputs. Test and production use the same module with different values."),
      code("Call a fixed version of a module", `
module "shop" {
  source        = "git::https://git.example.com/infra/modules.git//service?ref=v1.3.0"
  name          = "shop"
  instance_type = "t3.small"
  min_size      = 2
}
output "address" { value = module.shop.address }`),
      text("Inside a module, `locals` names values that you use several times, and `path.module` finds files next to it. Try a new module version in test, and raise the number in production later."),
      heading("Loops and conditions"),
      code("Prefer for_each to count", `
resource "aws_sqs_queue" "this" {
  for_each = toset(["orders", "emails"])
  name     = "shop-\${each.key}"
}
resource "aws_cloudwatch_metric_alarm" "cpu" {
  count = var.enable_alarm ? 1 : 0
  # ...
}`),
      text("`count` numbers the copies. Remove the first item of a list, and all later ones move up, so Terraform wants to delete and create them again. `for_each` uses names and does not have this problem."),
      heading("Surprises"),
      list(
        "A valid plan can still fail, for example because a name is taken. Read the error, fix it and apply again.",
        "Renaming a resource in the code means deleting and creating. A `moved` block tells Terraform that it is the same thing.",
        "Things made by hand are unknown to Terraform. An `import` block takes them over.",
        "For a replacement without a gap, use `create_before_destroy`.",
        "Protect important data with `prevent_destroy`.",
        "Use `data` blocks to read things that others manage, such as the newest machine image.",
      ),
      note("The licence of Terraform changed in 2023. OpenTofu is a compatible, open continuation, and nearly everything here applies to both."),
    ],
    check: {
      question: "You remove the first name from a list used with `count`. What does the plan show?",
      options: ["One deletion", "Changes to all later items as well", "Nothing", "A syntax error"],
      answer: 1,
      why: "The items are identified by position, and every position after the first has shifted.",
    },
  },
  {
    slug: "terraform-in-a-team",
    title: "Terraform in a team",
    summary: "Handle secrets and several providers, test infrastructure code, and agree on a safe workflow from change to apply.",
    level: "advanced",
    minutes: 8,
    body: [
      text("Infrastructure takes longer than people expect. Beyond the server itself, you need networks, backups, monitoring, certificates, access rules and documentation. A checklist helps you decide on purpose what to leave out."),
      heading("Secrets"),
      list(
        "Never write a password in the code.",
        "Let the pipeline sign in to the cloud with short-lived tokens (OIDC) instead of stored keys.",
        "Read passwords from a secret store through a `data` block. Or let the database service create and keep its own.",
        "Mark values as `sensitive`, so that they are not shown. They are still in the state and in saved plans, so protect both. Newer versions offer ephemeral values that are never stored.",
      ),
      heading("Several providers"),
      text("A provider is a plug-in for one platform. State its version, and commit the lock file `.terraform.lock.hcl`. To work in two regions or accounts, give a provider an alias."),
      code("Two regions", `
provider "aws" { region = "ap-south-1" }
provider "aws" {
  alias  = "backup"
  region = "eu-west-1"
}
resource "aws_s3_bucket" "copy" {
  provider = aws.backup
  bucket   = "example-shop-copy"
}`),
      text("Do not define providers inside reusable modules. Pass them in from the root. Do not create a Kubernetes cluster and the things inside it in one step either, because the second provider needs a cluster that does not exist yet."),
      heading("Good modules"),
      list(
        "Small: do one thing. A module with 3,000 lines is slow, risky and unreadable.",
        "Combinable: take inputs and give outputs, without hidden effects.",
        "Checked: `validation` tests inputs, and `precondition` and `postcondition` test assumptions.",
        "With examples, which double as tests and documentation.",
      ),
      heading("Testing"),
      steps(
        "Seconds: `terraform fmt -check`, `terraform validate` and a linter.",
        "Seconds: policy checks on the plan, such as \"no public storage\".",
        "Minutes: `terraform test`, or Terratest in Go, creates real things in a separate account, checks them and removes them.",
        "Long: put all modules together and test the whole, rarely.",
      ),
      text("Use random names, so that two test runs do not collide. Clean the test account every night, because failed tests leave things behind."),
      heading("The way to production"),
      steps(
        "Change the code on a branch, and open a pull request.",
        "The pipeline adds the output of `plan`. A colleague reads the code and the plan.",
        "Merge.",
        "Apply the saved plan, first in test and then in production. Only the pipeline has the rights for it.",
        "If it fails, correct the code and go forward. There is no automatic rollback.",
      ),
      note("The rule that makes it work: once something is in Terraform, nobody changes it by hand. Otherwise the next plan will undo the change or stumble over it."),
    ],
    check: {
      question: "Does marking a value `sensitive` keep it out of the state file?",
      options: ["Yes", "No, it only hides it in the output", "Only in S3", "Only for passwords"],
      answer: 1,
      why: "The state still contains the value, so access to the state must be limited.",
    },
  },
];
