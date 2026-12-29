import type { ExerciseSet } from "../types";

export const systemDesign: ExerciseSet = {
  "one-server-one-database": [
    {
      task: "200 requests per second, each 50 ms. How many are in progress at the same time?",
      answer: "200 x 0.05 = 10.",
    },
    {
      task: "What fails if this one server fails? Write the first two improvements.",
      answer: "Everything. A second application server behind a balancer, and backups with a copy of the database.",
    },
  ],
  "more-servers-behind-a-load-balancer": [
    {
      task: "Users are logged out at random after adding a second server. Why?",
      answer: "The login lies in the memory of the first. Put it into a shared store or a token.",
    },
    {
      task: "How does the balancer notice a sick server?",
      answer: "It asks a health address every few seconds, and stops sending after some failures.",
    },
  ],
  "find-it-faster-indexes-and-caches": [
    {
      task: "1,000 readings per second, 90 % from the cache. How many reach the database? And with 99 %?",
      answer: "100, and 10.",
    },
    {
      task: "Which data is good for a cache: product texts, account balance, exchange rate of the day?",
      answer: "The first and the third. The balance must be right.",
    },
  ],
  "copies-and-pieces-of-the-database": [
    {
      task: "After saving, a user sees the old name. What happened?",
      answer: "They read from a copy that is a little behind. Read own changes from the main one for a while.",
    },
    {
      task: "Choose a key for dividing chat messages, and name a drawback.",
      answer: "The chat's number. A very large group makes one piece hot.",
    },
  ],
  "big-files-close-to-the-user": [
    {
      task: "How do you upload 2 GB without loading your servers?",
      answer: "The server gives a signed address, and the browser sends directly to the store, in pieces.",
    },
    {
      task: "A picture was changed, but users see the old one. What is a lasting solution?",
      answer: "A new name for each version, for example with a hash.",
    },
  ],
  "queues-for-slow-work": [
    {
      task: "600 jobs per minute, each 2 seconds. How many workers at least?",
      answer: "10 per second x 2 = 20, plus reserve.",
    },
    {
      task: "What does the user see while the job waits?",
      answer: "\"Received\", a number and a state that is updated.",
    },
  ],
  "do-it-once-and-not-too-often": [
    {
      task: "A user presses \"pay\" twice. Draft the protection.",
      answer: "The page creates a number for this payment, and the server stores it with the result and returns the same for a repeat.",
    },
    {
      task: "Limit: 10 per minute. A bucket is full with 10 and fills evenly. What happens to 15 at once?",
      answer: "10 pass, 5 are refused with 429, and one more is possible every 6 seconds.",
    },
  ],
  "when-one-part-fails": [
    {
      task: "Two services with 99.9 % each are needed for a page. How available is it?",
      answer: "About 99.8 %.",
    },
    {
      task: "What does \"half open\" mean for a circuit breaker?",
      answer: "After a pause it lets a few calls through to see whether the other side is well.",
    },
  ],
  "the-whole-picture": [
    {
      task: "Which part helps: slow search; lost jobs in a crash; many equal readings; one server is too few?",
      answer: "Index, queue, cache, balancer with copies.",
    },
    {
      task: "Explain your own favourite app with five boxes.",
      answer: "For example: app, balancer, application, database, store for pictures, and the way of one action through them.",
    },
  ],
  "a-method-for-design-questions": [
    {
      task: "Estimate: 10 million users, each 10 requests a day. Average and peak per second?",
      answer: "100 million / 86,400 = about 1,200. Peak perhaps 3 times, 3,500.",
    },
    {
      task: "Write four questions you ask before drawing.",
      answer: "Who uses it, which three functions matter, how much data and load, what must never go wrong?",
    },
  ],
  "scaling-reads-and-writes": [
    {
      task: "95 % reading, 5 % writing. What do you do first?",
      answer: "Cache and copies for reading. Leave the writing alone.",
    },
    {
      task: "Writing is the limit. Name three ways.",
      answer: "Join small writes into batches, put a queue in front, divide the data.",
    },
  ],
  "worked-example-link-shortener": [
    {
      task: "How many codes are possible with 7 signs from 62?",
      answer: "62^7, about 3.5 trillion.",
    },
    {
      task: "301 or 302 if you want to count clicks?",
      answer: "302, because browsers remember a 301 and do not come back.",
    },
  ],
  "worked-example-notifications": [
    {
      task: "One million mails for advertising must not delay password mails. How?",
      answer: "Separate queues and workers.",
    },
    {
      task: "The provider answers \"too many\". What does the worker do?",
      answer: "Slow down, try again later with growing pauses, and note it.",
    },
  ],
};
