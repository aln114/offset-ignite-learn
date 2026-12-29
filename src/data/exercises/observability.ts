import type { ExerciseSet } from "../types";

export const observability: ExerciseSet = {
  "budgets-alerts-and-toil-in-numbers": [
    {
      task: "20 million requests per month and a goal of 99.9 %. 6,000 have failed. How much of the budget is used?",
      answer: "Allowed: 20,000. Used: 30 %.",
    },
    {
      task: "Rate the alarm \"CPU above 80 %\" by the four questions.",
      answer: "Often neither urgent nor important, because users may notice nothing. Put it on a dashboard, and alarm on slow answers.",
    },
    {
      task: "A team restarts a service by hand 12 times a week, 10 minutes each. How much time per year, and what would you do first?",
      answer: "About 104 hours. First find out why it needs restarting, then let a health check restart it until the cause is repaired.",
    },
  ],
  "load-consensus-and-jobs-at-scale": [
    {
      task: "A client sent 100 requests in two minutes and 40 were accepted. With which probability does it refuse the next by itself?",
      answer: "(100 - 80) / 101, about 20 %.",
    },
    {
      task: "Three levels each try 3 times. How often can one click reach the database?",
      answer: "3 x 3 x 3 = 27 times. That is why only one level should retry.",
    },
    {
      task: "Which jobs may run twice, and which may be skipped: monthly invoices, refresh of a cache, deleting old logs?",
      answer: "The cache and the deletion bear both. Invoices bear neither, so give each a number per month that prevents a second.",
    },
  ],
  "events-traces-and-sampling-in-detail": [
    {
      task: "Kept: 4 errors with rate 1, 10 good ones with rate 200. What share really failed?",
      answer: "4 of 2,004, about 0.2 %.",
    },
    {
      task: "Choose five fields that you would add to an event for \"video upload\".",
      answer: "Size, format, customer's plan, version of the app, time for conversion. Also useful are region and number of retries.",
    },
    {
      task: "Why can sampling at the head miss rare slow requests?",
      answer: "The decision falls at the start, when nobody knows that it will be slow. Deciding at the end repairs that.",
    },
  ],
  "storage-ai-agents-and-culture": [
    {
      task: "You mostly filter by service and time. In which order do you sort the table?",
      answer: "Service, then time. Then all rows of one service and hour lie next to each other.",
    },
    {
      task: "Write three rules for an agent that helps with incidents.",
      answer: "Only reading, at most 30 questions and 5 minutes, and each statement with a link to its data.",
    },
    {
      task: "Build, buy or drop: a log store; the rule for your prices; an unused report?",
      answer: "Buy, build, drop.",
    },
  ],
  "balancing-and-shedding-in-detail": [
    {
      task: "A client sent 100 requests in two minutes and 30 were accepted. Which share does it reject itself, with K = 2?",
      answer: "(100 - 60) / 101 is about 40%.",
    },
    {
      task: "A calls B, B calls C, and C calls D. Each of the three callers tries up to three times. How many requests can reach D for one request to A?",
      answer: "3 * 3 * 3 = 27.",
    },
  ],
  "from-first-look-to-flame-graph": [
    {
      task: "A chart shows slow requests at every full hour. What do you compare?",
      answer: "The slow ones of the minute after the hour with those of other times: endpoint, customer, host, database statement. Often a scheduled job loads the same database.",
    },
    {
      task: "The CPU profile is almost empty, but requests take 3 seconds. What next?",
      answer: "The program waits. Take a profile of waiting time or a thread dump, and look at the trace for long gaps.",
    },
  ],
  "teams-reviews-and-classic-failures": [
    {
      task: "How many minutes of failure does 99.95% allow in 30 days?",
      answer: "30 * 24 * 60 = 43,200 minutes. 0.05% of this is 21.6 minutes.",
    },
    {
      task: "Name the failure: \"The report worked for years. After the merger it takes all memory.\"",
      answer: "Unbounded result. Add a limit, read in pages, and stream to a file.",
    },
  ],
  "logs-metrics-and-traces": [
    {
      task: "Which one answers: how many errors since noon; why did order 7 fail; which service was slow?",
      answer: "Metric, log, trace.",
    },
    {
      task: "Turn \"Order 7 of user 12 failed: timeout\" into a structured line.",
      answer: "`{\"event\":\"order_failed\",\"orderId\":7,\"userId\":12,\"reason\":\"timeout\"}` plus time and trace number.",
    },
  ],
  "service-level-objectives": [
    {
      task: "99.5 % in 30 days. How many hours may it fail?",
      answer: "3.6 hours.",
    },
    {
      task: "Write an SLO for a search page.",
      answer: "\"99 % of searches in 28 days return a right answer within 400 ms, measured at the load balancer.\"",
    },
  ],
  "on-call-without-burnout": [
    {
      task: "Rate: \"disk will be full in 3 days\", \"payments fail for 20 % of users\", \"one server restarted\".",
      answer: "Ticket, wake somebody, only record.",
    },
    {
      task: "Write the headings of a runbook.",
      answer: "What users notice, how to check, first measures, way back, whom to ask, links.",
    },
  ],
  "preparing-for-failure": [
    {
      task: "A sale will bring five times as many visitors. What do you do beforehand?",
      answer: "Measure the limit with a load test, enlarge, prepare what can be switched off, and freeze risky changes.",
    },
    {
      task: "Which three parts of a shop can be dropped first under load?",
      answer: "Recommendations, reviews, live stock figures. Never paying.",
    },
  ],
  "wide-events-and-unknown-problems": [
    {
      task: "Add five useful fields to an event for a search.",
      answer: "Number of hits, time in the database, version, customer's plan, length of the question.",
    },
    {
      task: "1 % of requests are slow. How do you find what they have in common?",
      answer: "Compare them with the quick ones over all fields, and look for the one that differs most.",
    },
  ],
  "keeping-telemetry-affordable": [
    {
      task: "You keep 1 of 20 events and see 300. How many were there?",
      answer: "About 6,000.",
    },
    {
      task: "What should you never sample away?",
      answer: "Errors, very slow ones and rare but important actions such as payments.",
    },
  ],
  "overload-and-cascading-failures": [
    {
      task: "One of five servers with 80 % load each fails. What is the load of the others?",
      answer: "100 %. The next one will fall soon.",
    },
    {
      task: "The service recovers and falls again at once. What do you do?",
      answer: "Let in only a small part of the traffic, warm up, and increase slowly.",
    },
  ],
  "data-you-can-trust": [
    {
      task: "Your backup has run for a year without an error. Are you safe?",
      answer: "Only after you have restored it. Do so in a test, and measure the time.",
    },
    {
      task: "Name one check for a pipeline of orders.",
      answer: "Compare the number and sum of yesterday's orders in the source and at the end.",
    },
  ],
  "launches-teams-and-learning": [
    {
      task: "Write five questions for a launch checklist.",
      answer: "How much load? What if a dependency fails? How do we go back? Who is called? What do we measure?",
    },
    {
      task: "How can a new colleague practise being on call without danger?",
      answer: "Accompany someone, play old incidents on paper, and break a test system on purpose.",
    },
  ],
};
