import type { ExerciseSet } from "../types";

export const aws: ExerciseSet = {
  "permissions-with-iam": [
    {
      task: "One rule allows `s3:*`, another denies `s3:DeleteObject`. May the user delete?",
      answer: "No. An explicit deny always wins.",
    },
    {
      task: "Write in words the smallest right for a program that only reads pictures from one bucket.",
      answer: "Allow `s3:GetObject` on `arn:aws:s3:::shop-pictures/*`, through a role.",
    },
  ],
  "networks-and-security-groups": [
    {
      task: "Where do you put the load balancer, the application and the database?",
      answer: "Public subnet, private, private. The database accepts only the application's security group.",
    },
    {
      task: "The application in a private subnet cannot reach a payment provider. What is missing?",
      answer: "A way out, usually a NAT gateway and a route to it.",
    },
  ],
  "choosing-where-to-run": [
    {
      task: "Choose: a job of 20 seconds, five times a day; a steady API; old software with its own driver.",
      answer: "Lambda, Fargate, EC2.",
    },
    {
      task: "Why does a job of 40 minutes not fit into Lambda?",
      answer: "The limit is 15 minutes. Use a container task.",
    },
  ],
  "queues-topics-and-streams": [
    {
      task: "One order must inform mail, warehouse and statistics. What do you build?",
      answer: "An SNS topic with an SQS queue for each. Then each works at its own speed.",
    },
    {
      task: "A message is handled twice. Is this a fault?",
      answer: "No, a standard queue may do so. Make the work repeatable.",
    },
  ],
  "storing-files-in-s3": [
    {
      task: "A user should download an invoice for ten minutes. How?",
      answer: "The bucket stays private, and the program creates a signed link with 10 minutes.",
    },
    {
      task: "Plan the life of log files: 30 days quick, a year cheap, then gone.",
      answer: "A lifecycle rule: after 30 days to a cheaper class, delete after 365.",
    },
  ],
  "logs-metrics-and-alarms": [
    {
      task: "Name the four figures for an ordering service, with an example.",
      answer: "Traffic: orders per minute. Errors: share of 5xx. Time: 99th percentile. Fullness: connections in use.",
    },
    {
      task: "Improve the alarm \"one error in 5 minutes\".",
      answer: "\"More than 2 % errors in 3 of 5 minutes\", so that single ones do not wake anyone.",
    },
  ],
  "comparing-cloud-platforms": [
    {
      task: "Who is responsible with a managed database: updates of the machine, backups switched on, access rights, weak passwords?",
      answer: "The provider for the first. You for the other three.",
    },
    {
      task: "The bill doubled. Where do you look first?",
      answer: "Costs by service and by label, then unused machines and disks, traffic between zones, and logs.",
    },
  ],
};
