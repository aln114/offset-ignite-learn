import type { ExerciseSet } from "../types";

export const incidents: ExerciseSet = {
  "four-kinds-of-work-and-three-ways": [
    {
      task: "Sort: \"server crashed at night\", \"new payment page\", \"update the operating system\", \"move the build to containers\".",
      answer: "Unplanned work, business project, change, internal project.",
    },
    {
      task: "Someone is busy 95 % of the time. How long does a one-hour task wait on average, using this rule? What about 75 %?",
      answer: "95/5 = 19 hours, and 75/25 = 3 hours.",
    },
    {
      task: "One person repairs everything alone at night. Name three first steps.",
      answer: "All requests go through one list and not directly to them. A second person sits beside them and writes down each repair. The most frequent one becomes a script that others may run.",
    },
  ],
  "stability-traps-and-remedies": [
    {
      task: "Eight servers share the load equally and one fails. How much more does each of the others get? And with two servers?",
      answer: "From 1/8 to 1/7, about 14 % more. With two, 100 % more.",
    },
    {
      task: "The front has 200 threads and each request needs one of 20 database connections for 50 ms. How many requests per second are possible at most? What if queries take 500 ms?",
      answer: "20 / 0.05 = 400. With 500 ms it is 40, and soon all 200 threads wait.",
    },
    {
      task: "Plan a small failure experiment for a shop with a recommendation service.",
      answer: "Normal: orders per minute stay the same. Expectation: without recommendations, pages show a fixed list. Delay the service by 5 seconds for 1 % of users, watch orders and answer times, stop if orders fall by 2 %.",
    },
  ],
  "an-outage-hour-by-hour": [
    {
      task: "At 11:00, a shop's payment page fails. At 10:50, somebody changed the firewall. At 10:55, a new version of the shop went live. Write down how you test both guesses without changing anything.",
      answer: "Firewall: look for refused or silent connections from the shop to the payment provider in the firewall log, and check whether other systems that use the same rule fail, too. New version: look at the first error in the shop's log, compare its time with 10:55, and see whether a server that still runs the old version works. Only then undo the one that fits.",
    },
    {
      task: "Write the first message to the shops for the invoice outage. At most five lines.",
      answer: "Since 14:20, no invoices have gone out. Orders are safe and still accepted. Please do not send invoices by hand, because customers could get two. We are checking eight possible causes. Next message at 16:00, even if there is nothing new.",
    },
    {
      task: "Why is it useful to fix the time for the decision about plan B in the morning?",
      answer: "Later, everyone hopes that the repair is nearly ready and waits a little longer, until plan B is too late as well. A time agreed in calm needs no argument in the hurry.",
    },
  ],
  "changes-people-really-announce": [
    {
      task: "Sort these: a new firewall rule, the weekly list of prices, a change in a program from 1998 whose maker is gone, a larger memory limit for one web service.",
      answer: "Weekly prices are routine. The old program is fragile. The firewall rule is fragile in most companies, because it touches the network that all share. The memory limit belongs in the middle: ask the owners of the service and of the machine.",
    },
    {
      task: "The form asks for 40 fields, and most people leave them empty. What do you do?",
      answer: "Ask for each field who reads it and what they decide with it. Keep the ones with an answer. Usually who, what, when and one sentence remain, perhaps also the way back.",
    },
    {
      task: "60 percent of the cards were not done last week. Name three questions for finding the reason.",
      answer: "Which person or part was missing most often? Which cards were started and stopped halfway, and why? How many cards were pushed aside by an outage or a hurried request?",
    },
  ],
  "the-one-person-who-knows-everything": [
    {
      task: "Change the program: the second person needs 3 hours and not 5. How many jobs are finished with a limit of two? First guess, then run it.",
      answer: "Replace `{2, 5, 1}` by `{2, 3, 1}`. The narrowest place now takes 3 hours, so at most about 160 / 3 = 53 jobs are possible. The program says 52, because the first job needs two hours to arrive. Each job takes 6 hours on average.",
    },
    {
      task: "The boss wants to give the first person a faster computer, so that they need 1 hour and not 2. What do you say?",
      answer: "The second person still needs 5 hours for each job. No more jobs would be finished, only the pile in front of the second person would grow faster. The money helps more at the second place.",
    },
    {
      task: "Write the text for Kim's mailbox.",
      answer: "I am working on the new shop until the end of the month and do not read this mailbox. For faults and questions, please write to the operations desk. They decide what is urgent and can reach me.",
    },
  ],
  "anatomy-of-a-bad-release": [
    {
      task: "Which line of the list would have saved the tills?",
      answer: "\"Everything that shares a part with it was tested, too\", because the tills use the same database. The rehearsal with a clock would also have shown that the change takes days.",
    },
    {
      task: "Choose the last point of no return in your own project, for example when moving a database. How can you push it later?",
      answer: "Copy the data while the old system goes on working, and pass on new changes to both. Compare. Only the switch itself is then left, and it takes seconds. As long as the old one still receives all changes, the way back stays open.",
    },
    {
      task: "Rewrite this sentence so that it can be decided on: \"The new version is terrible, we must not release.\"",
      answer: "For example: The new version loses about one order in fifty in the test. With 2,000 orders a day, that is 40 angry customers a day. The repair takes three days. I suggest Thursday instead of Monday.",
    },
  ],
  "show-the-load-and-ask-for-a-decision": [
    {
      task: "You have 14 free hours a week and promises of 45 hours. How many weeks of work is one week of promises? What do you do first?",
      answer: "45 / 14 is a little more than 3 weeks. First stop accepting new tasks without taking one away. Then sort the promises with the boss and tell those who must wait.",
    },
    {
      task: "Make the calculation for yourself. Write down for one week what interrupted you and for how long.",
      answer: "There is no fixed answer. Most people are surprised by two things: how much time goes to interruptions, and that a few causes return again and again. Begin with the most frequent one.",
    },
    {
      task: "A friend in another department asks for \"just five minutes\" of help, for the third time today. What do you say in a friendly way?",
      answer: "For example: I would like to help, and I also want it not to get lost. Please write it to the help desk, two lines are enough. I am working on the shop until three, and then I look at the list.",
    },
  ],
  "what-auditors-look-for-in-it": [
    {
      task: "A log contains the complete card number and the three digits. What do you do, in which order?",
      answer: "Stop writing them first, by a quick change. Tell the security team, because this may have to be reported. Find out where copies of the log are: backups, search systems, mails. Remove the data there as the security team advises. Then add a test that looks for card numbers in logs.",
    },
    {
      task: "The auditor finds that a colleague who left in May could still log in in August. Write the answer in four lines.",
      answer: "Right: yes, the account was open until 12 August. We checked, and it was not used after May. Action: the personnel system closes all accounts on the last day by itself. Who and when: Tom, 1 October. Until then: each Monday, we compare the list of accounts with the list of employees.",
    },
    {
      task: "Which of your daily habits already produce proof? Name two.",
      answer: "For example: a review in each pull request shows who agreed, and the pipeline's history shows which version went live and when. Notes from an exercise with the backup show that it can be read.",
    },
  ],
  "during-an-incident": [
    {
      task: "Write an update for customers: payments have failed since 14:05, and the cause is unknown.",
      answer: "\"Since 14:05, payments have failed. Your orders are saved. We are working on it and will report again at 14:45.\"",
    },
    {
      task: "Who does what: commander, technician, communicator?",
      answer: "Decides and keeps the overview; changes the system; informs others.",
    },
  ],
  "finding-the-root-cause": [
    {
      task: "Ask \"why\" several times: the site was down because the disk was full.",
      answer: "Full of logs; not cleaned; rule was missing on the new server; built by hand; no script. So: a script and an alarm at 80 %.",
    },
    {
      task: "Improve the action \"be more careful\".",
      answer: "\"Until 15 May, Asha adds a check that stops a deployment without a tested way back.\"",
    },
  ],
  "agile-that-ships": [
    {
      task: "Split \"users can pay\" into small stories.",
      answer: "Pay by card for one product; error if refused; save the card; refund.",
    },
    {
      task: "Eight tasks are in progress with three people. What do you change?",
      answer: "Limit to three or four, and finish before starting.",
    },
  ],
  "how-systems-really-fail": [
    {
      task: "Your service calls a slow neighbour without a time limit. Describe the next ten minutes under load.",
      answer: "Threads wait, the pool fills up, new requests queue, health checks fail, and servers restart one after another.",
    },
    {
      task: "Name the fitting protection: neighbour is slow; one customer sends too much; one function uses all threads.",
      answer: "Time limit and circuit breaker; limit per customer; separate pools.",
    },
  ],
  "a-method-for-troubleshooting": [
    {
      task: "\"The site is slow.\" Which five questions do you ask first?",
      answer: "Since when, for whom, which pages, how slow, and what changed?",
    },
    {
      task: "Between browser and database lie five parts. How do you search quickly?",
      answer: "Test in the middle and continue in the faulty half.",
    },
  ],
  "work-that-flows": [
    {
      task: "Count last week's work of your team in the four kinds. What do you learn?",
      answer: "Often, a third or more is unplanned. That is where improvement pays most.",
    },
    {
      task: "Tasks wait three days for a review of ten minutes. Where do you begin?",
      answer: "At the waiting, not at the review: smaller changes and a fixed time each day.",
    },
  ],
};
