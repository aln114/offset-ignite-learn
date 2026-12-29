import type { ExerciseSet } from "../types";

export const ciCd: ExerciseSet = {
  "release-practice-in-detail": [
    {
      task: "Sort: \"a payment service that always says yes\", \"a list in memory in place of a database\", \"an object that checks that `send` was called once\", \"null for an unused parameter\".",
      answer: "Stub, fake, mock, dummy.",
    },
    {
      task: "Write a capacity story with numbers.",
      answer: "\"With 200 orders per second for 30 minutes, 99 % of answers take less than 300 ms, and no order is lost.\"",
    },
    {
      task: "Two teams share a library, and one needs a new version. How do you avoid a stop?",
      answer: "Publish the new version beside the old one, keep the interface compatible as long as possible, let the pipeline of each team test against it, and set a date for the end of the old one.",
    },
  ],
  "terraform-in-every-detail": [
    {
      task: "You rename the resource `aws_s3_bucket.logs` to `aws_s3_bucket.audit`. How do you keep the bucket?",
      answer: "Add `moved { from = aws_s3_bucket.logs, to = aws_s3_bucket.audit }`, one per line, and check that the plan shows no deletion.",
    },
    {
      task: "Write a check that allows only `dev`, `stage` and `prod`.",
      answer: "In the variable: `validation { condition = contains([\"dev\",\"stage\",\"prod\"], var.env)`, `error_message = \"Use dev, stage or prod.\" }`.",
    },
    {
      task: "`terraform plan` shows a change you did not make. What are three possible causes?",
      answer: "Someone changed it by hand, the provider has a new version with other defaults, or another tool such as automatic scaling changes the value.",
    },
  ],
  "builds-baselines-and-older-tools": [
    {
      task: "Write a dependency rule in Maven that fixes `slf4j-api` for all modules.",
      answer: "Put it into `dependencyManagement` of the parent.",
      code: `
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.slf4j</groupId>
      <artifactId>slf4j-api</artifactId>
      <version>2.0.16</version>
    </dependency>
  </dependencies>
</dependencyManagement>`,
    },
    {
      task: "Which kind of load test finds: a memory leak, the point of collapse, the effect of a second server?",
      answer: "Longevity, throughput, scalability.",
    },
  ],
  "terraform-changes-without-tears": [
    {
      task: "You move a bucket into a module `storage`. Write the block that keeps it.",
      answer: "The new address contains the module.",
      code: `
moved {
  from = aws_s3_bucket.logs
  to   = module.storage.aws_s3_bucket.logs
}`,
    },
    {
      task: "Open port 22 only in the test environment.",
      answer: "Build the list with a condition: `ports = var.env == \"test\" ? [22, 443] : [443]`, and use it in the `dynamic` block.",
    },
  ],
  "a-pipeline-from-git": [
    {
      task: "Order: end-to-end tests, compile, unit tests, publish the package, check style.",
      answer: "Style, compile, unit tests, publish the package, end-to-end tests with this package.",
    },
    {
      task: "The pipeline takes 40 minutes. What do you look at first?",
      answer: "Which step takes longest, whether libraries are cached, and what can run side by side.",
    },
  ],
  "build-once-and-release": [
    {
      task: "Production has another package than the test. Why is this a problem?",
      answer: "You tested something else. Build once, and carry the same file with other settings.",
    },
    {
      task: "Choose the way of release: quick way back; test on 5 % of users; few machines.",
      answer: "Blue-green, canary, rolling.",
    },
  ],
  "deploying-to-kubernetes": [
    {
      task: "With GitOps, how do you go back to yesterday's version?",
      answer: "`git revert` on the change of the image. The tool in the cluster does the rest.",
    },
    {
      task: "Why use `shop:3f2a9c1` rather than `shop:latest`?",
      answer: "It is always clear what runs, and going back is possible.",
    },
  ],
  "infrastructure-with-terraform": [
    {
      task: "The plan says \"1 to add, 0 to change, 1 to destroy\" for your database. What do you do?",
      answer: "Stop. Find the setting that forces a replacement, and avoid it.",
    },
    {
      task: "Why should two people not run `apply` with a state on their own computers?",
      answer: "Each knows only part. Use a shared state with a lock.",
    },
  ],
  "releases-without-fear": [
    {
      task: "Releases happen twice a year and hurt. What do you suggest?",
      answer: "Smaller and more often, the same script for all environments, and practising on a copy.",
    },
    {
      task: "Name the four usual figures for delivery.",
      answer: "How often you deploy, time from commit to production, share of failed changes, time to recover.",
    },
  ],
  "your-service-on-the-internet": [
    {
      task: "What port does `server.port=${PORT:8080}` give on your laptop, and what port when `PORT` is 10000?",
      answer: "8080 on the laptop, where `PORT` is not set, and 10000 on the platform.",
    },
    {
      task: "You add three books online. The next morning the list is empty. Why, and what would help?",
      answer: "The free server slept and started again with a fresh disk. A database outside the container, or a paid disk, would keep them.",
    },
    {
      task: "A friend wants to use your public book service for the names and phone numbers of a club. What do you say?",
      answer: "No. There is no login, so anybody with the address could read them. It would first need users, passwords and a proper database.",
    },
  ],
  "tests-in-the-pipeline": [
    {
      task: "Sort by stage: unit test of a rule; a whole order through the page; 500 orders per second.",
      answer: "Commit stage, acceptance stage, capacity stage.",
    },
    {
      task: "A test fails one time in ten. What do you do?",
      answer: "Take it seriously: isolate it, find the cause (often time, order or shared data), repair or delete it.",
    },
  ],
  "branches-dependencies-and-data": [
    {
      task: "A feature takes three weeks. How do you still merge daily?",
      answer: "Hide it behind a switch, and merge small finished parts.",
    },
    {
      task: "Give the steps to split a column `name` into two without a stop.",
      answer: "Add the new ones, write both, copy old data, read the new ones, remove the old one.",
    },
  ],
  "terraform-state-and-modules": [
    {
      task: "You want three equal buckets with names from a list. `count` or `for_each`?",
      answer: "`for_each`, so removing one does not touch the others.",
    },
    {
      task: "Why separate states for network and application?",
      answer: "A mistake in one does not harm the other, and plans are quicker.",
    },
  ],
  "terraform-in-a-team": [
    {
      task: "A password is marked `sensitive`. Where is it still readable?",
      answer: "In the state. Encrypt it, and limit access.",
    },
    {
      task: "Describe the way of a change from idea to production.",
      answer: "Branch, format and check, plan in the pull request, review, apply in test, then the same version in production.",
    },
  ],
};
