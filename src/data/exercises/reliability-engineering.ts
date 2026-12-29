import type { ExerciseSet } from "../types";

export const reliabilityEngineering: ExerciseSet = {
  "what-reliability-costs": [
    {
      task: "A ticket service got 5,000,000 requests in a month, and 1,500 failed. What is its availability, and how many failures would four nines allow?",
      answer: "1,500 of 5,000,000 is 0.03 percent, so it reached 99.97 percent. Four nines allow 0.01 percent, which is 500 failures.",
    },
    {
      task: "Change `avail.py`: the shop needs a database with 99.9 percent. How much do you gain when there are two databases and one of them is enough?",
      answer: "`serial(0.9995, 0.999)` gives about 99.85 percent, or 65 minutes. `serial(0.9995, either(0.999, 0.999))` gives about 99.95 percent, or 22 minutes. This only holds if both do not fail for the same reason, for example the same wrong setting, and if switching costs no time.",
    },
    {
      task: "Name one part of a shop that should not be needed for an order, and what to do without it.",
      answer: "Recommendations, reviews or the counter of visitors. The page simply leaves the box out. The order is stored, and a mail can be sent later.",
    },
  ],
  "a-target-that-people-trust": [
    {
      task: "Rewrite this target so that it can be checked: \"Uploads must be reliable and quick.\"",
      answer: "For example: \"In 28 days, 99 percent of uploads up to 20 MB end successfully within 10 seconds, measured in the app from the tap to the confirmation.\" Size, time, place and period are fixed now.",
    },
    {
      task: "A photo service promises 99.9 percent and reached 100 percent for a year. Name one danger.",
      answer: "Others rely on perfection and no longer prepare for a failure. It may also mean that the team spends too much on caution and delivers too little.",
    },
    {
      task: "In `bursts.py`, change the share of slow answers from 5 to 0.5 percent. What does the 99th percentile show now, and what follows?",
      answer: "It looks good again, because only 1 of 200 answers is slow. A higher percentile, such as 99.9, would show them. Which one you need depends on how many people such a small share is in your case.",
    },
  ],
  "the-budget-as-a-contract": [
    {
      task: "A service gets 6,000,000 requests in 30 days and has a target of 99.95 percent. How large is the budget? A faulty release makes 1 percent of all requests fail for 6 hours. What part of the budget is used?",
      answer: "The budget is 3,000 requests. In 6 hours there are 6,000,000 / 720 * 6 = 50,000 requests, and 1 percent of them is 500. That is about 17 percent of the budget.",
    },
    {
      task: "In `ledger.py`, add an event on day 26 with 12,000 failures by a database. What does the program say, and which rule of the policy applies?",
      answer: "The budget goes over 100 percent on day 26, and the end of the month shows 129 percent. The rule \"Empty\" applies. The event alone is 30 percent of the budget, so it also gets a written review.",
    },
    {
      task: "The policy allows exceptions. Why must an exception have an end date?",
      answer: "Without a date it becomes the new rule. With a date, two people have to decide again and say why.",
    },
  ],
  "alarms-tested-on-paper-outages": [
    {
      task: "Add an outage \"half fails, 10 min\" with a share of 0.5. Which rules ring, and how much of the budget is spent before the bell?",
      answer: "Add the line `\"half fails, 10 min\": (5000, 10, 0.5),` and run it. All four rules ring. The three rules that wake people ring after 1 or 2 minutes, with 1.2 to 2.3 percent spent. The ticket pair follows after 7 minutes.",
    },
    {
      task: "A rule rings when the processor of any server is above 90 percent for 5 minutes. Check it against the four questions.",
      answer: "Users may feel nothing, because a well-used server can answer quickly. Often there is nothing to do at once. So it should not wake anyone. Better: ring when answers are too slow or fail, and keep the processor on a graph for the search for the cause.",
    },
    {
      task: "Your service gets 30 requests an hour at night. Design a rule for it.",
      answer: "For example, a test request each minute from outside, and an alarm when 5 in a row fail. This rings after 5 minutes at any hour and does not depend on visitors.",
    },
  ],
  "toil-and-automation-with-limits": [
    {
      task: "Is it toil? a) Every Friday you copy sales numbers into a table. b) You write the first restore guide. c) You take part in a planning meeting.",
      answer: "a) Yes: by hand, repeated, and no lasting value. b) No, it is done once and has lasting value. c) No, it is a normal cost of teamwork.",
    },
    {
      task: "Add a limit to `wipe.py`: no more than 5 servers per call, so that somebody can look between the groups.",
      answer: "Let the plan be made in full, then work in groups. The program could ask for a confirmation before each further group.",
      code: `
def groups(names, size=5):
    for i in range(0, len(names), size):
        yield names[i:i + size]

for group in groups(plan("r3")):
    print([wipe(name) for name in group])`,
    },
    {
      task: "Take the example sheet. The number of customers doubles. How many hours does the toil then need, if nothing changes?",
      answer: "Restarts and accounts grow with the customers: 4.5 hours become 9. The other two stay at 2.1. Together 11.1 hours a week, more than a quarter of one person's time.",
    },
  ],
  "a-rota-people-can-live-with": [
    {
      task: "A service has a target of 99.95 percent. How many minutes of total outage does a quarter with 90 days allow? Is an answer time of 30 minutes possible?",
      answer: "90 days have 129,600 minutes, and 0.05 percent of them are about 65 minutes. With 30 minutes until the first reaction, one event with a quick repair fits, a second one does not. Automatic help for the most frequent cause is a good idea.",
    },
    {
      task: "In the last 13 weeks there were 71 alarms from 26 events. What do you see?",
      answer: "2 events per week is a healthy number. But there are 2.7 alarms per event. Group alarms that belong together, or remove rules that only repeat others.",
    },
    {
      task: "Write the handover note for a week in which you moved traffic away from one site and did not move it back.",
      answer: "Under \"Changed by hand\": which site, since when, who may move it back and what to check before. Under \"Expect this week\": less spare room, because one site does no work.",
    },
  ],
  "changes-in-small-doses": [
    {
      task: "Your service gets 20,000 requests an hour. How long must 1 percent run until it is likely that a fault in one of 1,000 requests shows itself three times? Use the function `chance`.",
      answer: "One percent is 200 requests an hour. `chance(20_000 * 24, 0.01, 1000)` gives about 86 percent after 24 hours, because 4,800 requests bring 4.8 failures on average. After 8 hours it is only about 22 percent.",
    },
    {
      task: "A new version writes prices with a missing digit. The first step is stopped after an hour. Which work is still left?",
      answer: "Find all prices that the new version wrote in this hour, repair them from a log or a backup, and check who already used them. The failures of the next days may come from this data.",
    },
    {
      task: "Which check in `config.py` could stop a correct change, and how do you allow it?",
      answer: "The rule against shrinking, for example after a planned clean-up. Allow it with a separate field such as a confirmed new length, for this one change and with a second person. Do not raise the general limit.",
    },
  ],
  "tests-that-buy-reliability": [
    {
      task: "You have one day for a service without tests that sells train tickets. What do you write?",
      answer: "A smoke test that searches a journey, puts it into the basket and pays with a test card. Then tests for the price calculation with children, discounts and refunds. Then a test for the last fault that customers reported.",
    },
    {
      task: "A fault appeared in about 1 of 10 runs. How many green runs in a row do you need so that luck has less than 5 percent?",
      answer: "0.9 to the power of 29 is about 4.7 percent. So 29 green runs. Change the 0.95 in `flaky.py` to 0.9 to try it.",
    },
    {
      task: "The comparison of settings finds a difference on one server of forty. What do you do first?",
      answer: "Find out who changed it and why, for example in the incident notes. It may be a repair by hand that keeps the server alive. Then either put the change into the file for all, or take it back on purpose.",
    },
  ],
  "clues-that-mislead": [
    {
      task: "Name a test that separates these two ideas: \"the new version is slow\" and \"the new machines are slow\". Both came on the same day.",
      answer: "Run the old version on a new machine, or the new version on an old machine. One such run shows which of the two stays slow.",
    },
    {
      task: "A program has 200 changes between a good and a bad version. How many tests do you need at most when you always cut in half?",
      answer: "Eight, because 2 to the power of 7 is 128 and to the power of 8 is 256.",
    },
    {
      task: "You find the sentence \"the cache did not help\" in an old document. Which three facts are missing?",
      answer: "The load and the share of repeated questions in the test, the measured numbers before and after, and the reason, for example that every user asks for different things.",
    },
  ],
  "leading-an-incident": [
    {
      task: "Write the first message to customers for the example. You do not know the cause.",
      answer: "For example: \"Since 13:52, some orders in the north are not accepted. Your data is safe as far as we know. We are moving the work to other machines. Next message at 15:00.\" It says what they notice, what is being done and when they hear more, without guessing about the cause.",
    },
    {
      task: "You are alone at night, and the shop is down. Which roles do you have, and what do you give away first?",
      answer: "All four. Give away the messages or the command first, so that you can work on the system. So call the second person at once and not after an hour.",
    },
    {
      task: "Close the example incident. Which steps are open?",
      answer: "Turn the night jobs on again, put the limit of site 3 back when site 1 works, tell customers and support that it is over, keep the page, and name a person for the written review.",
    },
  ],
  "a-postmortem-worth-reading": [
    {
      task: "Rewrite without blame: \"The new colleague forgot to renew the certificate.\"",
      answer: "For example: \"The certificate was renewed by hand each year. The reminder went to one person who was on holiday, and no alarm looked at the date.\" Now three actions are visible: automatic renewal, a reminder for the team, and an alarm 21 days before the end.",
    },
    {
      task: "In the example, which action would have shortened the outage the most?",
      answer: "The alarm on falling orders. It would have rung at about 09:07 instead of the call at 09:21, so about 14 minutes sooner. The page with the way back would have saved about 20 more minutes.",
    },
    {
      task: "You have 60 closed alarms with tags: 22 `false-alarm`, 18 `cause:release`, 12 `cause:storage`, 8 others. What do you do first?",
      answer: "Repair or remove the rules behind the 22 false alarms, because this helps every shift at once. Then look at the releases: smaller first steps, better checks. Ask other teams whether storage troubles them, too.",
    },
  ],
  "traffic-at-the-edge": [
    {
      task: "Change `Edge.java` so that a server is added and none dies. What do you expect for both methods?",
      answer: "Let `before` hold 0 to 9 and `after` hold 0 to 10. With modulo, about 91 percent of the connections change. With the highest number, only about 9 percent change, and all of them go to the new server.",
    },
    {
      task: "You want to close a data centre at 18:00 for repairs. The TTL is 300 seconds. When do you change the DNS answer, and what do you check?",
      answer: "Clearly earlier, for example at 17:00. Then watch the traffic of the place fall. Some resolvers keep the old answer longer than allowed. Begin only when almost nothing arrives any more, and check that the other places have room.",
    },
    {
      task: "Users of one internet provider in the north are always sent to the data centre in the south. Give a likely reason.",
      answer: "Its resolver stands in the south, and you only see the address of the resolver. A map of resolvers with the places of their users helps, or the part of the user's address if the resolver sends it.",
    },
  ],
  "subsets-of-servers": [
    {
      task: "300 servers, pieces of 30, 90 clients. How many rounds are there, and how many clients does each server have?",
      answer: "300 / 30 = 10 clients per round, so 9 rounds. Each server has 9 clients.",
    },
    {
      task: "Change `byRounds` so that every round uses the same order. Which number in the output changes, and what gets worse although the output looks fine?",
      answer: "The connections per server stay perfectly equal. The danger is hidden: clients 0, 20, 40 share the same servers, so a failure of these servers takes away everything from a whole group of clients. A test that only counts connections does not see this.",
    },
    {
      task: "You have 6 clients and 12 servers. Should you use subsets of 3?",
      answer: "Better not. Six clients with 3 connections each are 18 connections for 12 servers, so half of the servers get twice as much work. With so few programs, connect everybody with everybody: 72 connections cost nothing.",
    },
  ],
  "weights-instead-of-turns": [
    {
      task: "In `weights.py`, change the number of requests from 55 to 40 a second. How do the slow answers \"in turn\" change, and why?",
      answer: "Now each server gets 4 requests a second, and the slow ones can handle 5. The queues no longer grow without end, so the slowest answers become much quicker. The rule was not better before; it only needs a lot of spare room.",
    },
    {
      task: "A load balancer has the setting \"a new server gets the full share at once\". Which problem do you expect with Java programs?",
      answer: "Right after the start, classes are still being loaded, the code is not yet compiled, and caches are empty. The first requests are slow and may run into time limits. A slow start over one or two minutes helps, or some practice requests before the server reports that it is ready.",
    },
    {
      task: "Why does the program let the reports forget 10 percent every second?",
      answer: "Without forgetting, an hour of good work would hide a new failure for a long time. With forgetting, the last ten seconds or so decide, and a repaired server gets its work back soon.",
    },
  ],
  "clients-that-hold-back": [
    {
      task: "A client wanted to send 600 requests in the last two minutes, and 200 were accepted. K is 2. With what chance does it refuse the next one? What if all 600 had been accepted?",
      answer: "(600 - 2 * 200) / 601 is about 33 percent. With 600 accepted ones, the number is negative, so the chance is 0.",
    },
    {
      task: "In `Throttle.java`, set the cost of a refusal to 0.02 instead of 0.2. What changes in the comparison of K = 2 and K = 1.1?",
      answer: "The gap between them almost disappears, because refusals are now cheap. This shows when the strict value is worth it: only when saying no is expensive.",
    },
    {
      task: "A service has four levels of importance. A colleague gives the top level to all requests of the new feature \"to be safe\". What happens in the next overload?",
      answer: "The service can no longer tell what matters. It must refuse requests by chance, and payments fail together with the new feature. The top level should be reserved for few actions and be reviewed.",
    },
  ],
  "the-point-of-no-return": [
    {
      task: "1,000 requests a second, normal ones take 80 milliseconds, 1 percent hang until the deadline of 20 seconds. How many threads are needed?",
      answer: "990 * 0.08 + 10 * 20 = 79 + 200 = about 279 threads. With a deadline of 1 second it would be 89.",
    },
    {
      task: "The cache answers 90 percent of 4,000 requests a second. The database can handle 1,500. Which kind of cache is it, and what do you do before the next restart?",
      answer: "Without the cache, 4,000 questions reach the database, more than twice what it can handle. So the service depends on it. Restart the servers in groups, keep a part of the cache filled, or let in only a third of the traffic until it is warm.",
    },
    {
      task: "Which step in the way back do people forget most, and why does it hurt?",
      answer: "Often it is switching off the restarts by the health check. The check kills servers that would have recovered in a few seconds, and each restart begins with an empty cache.",
    },
  ],
  "agreeing-on-one-leader": [
    {
      task: "Change `leader.py` so that a majority of 2 of 5 is enough, in the promise, in the count at the end and with the rule switched on. What do you expect?",
      answer: "Two leaders appear again, although the rule is on. Two groups of two need not share a voter, so the second candidate may not hear of the first decision.",
    },
    {
      task: "You have two data centres and want three voters. Where do you put them, and what can go wrong?",
      answer: "One place must hold two of the three. If this place fails, the other one has only one vote and stops. A third small place for one voter solves this. With only two places, no arrangement survives the loss of either one.",
    },
    {
      task: "A leader holds a lease for 10 seconds. The program is paused for 15 seconds by the machine and then continues to write. Which protection is left?",
      answer: "The number of the leader. The storage has already seen the next higher number from the new leader and refuses the old one. Without this check, both would write.",
    },
  ],
  "where-to-put-the-voters": [
    {
      task: "Use the times in `voters.py`. Leader \"here\", helpers in the city, in the south and overseas, and one more in the north. How long does an entry take, and how long if the city fails?",
      answer: "This is the last line: 18 milliseconds, because the second quickest helper is needed. Without the city, the second quickest is the south with 25.",
    },
    {
      task: "All voters run in one cluster, on three machines in the same rack. What does this protect against and what not?",
      answer: "Against the loss of one machine or one program. Not against the loss of the rack, its power or its switch, and not against a wrong setting for the whole cluster. Three racks would cost little more.",
    },
    {
      task: "A colleague says: \"We have five copies, so we need no backup.\" Answer in two sentences.",
      answer: "The copies protect against broken machines, but a wrong command reaches all five within milliseconds. Only an older state that is kept elsewhere can bring back what was deleted.",
    },
  ],
  "a-schedule-without-double-starts": [
    {
      task: "Which plan would you take for a job that switches off the heating in 40 schools, and why?",
      answer: "The careful one. Switching off twice does no harm, so a repetition is allowed, but skipping is expensive. The job itself should check at the end which schools did not answer.",
    },
    {
      task: "A job runs every 10 minutes and sometimes takes 25. Compare the settings `Forbid`, `Allow` and `Replace` of `concurrencyPolicy`.",
      answer: "`Forbid` skips the runs until the first has finished. `Allow` lets up to three run side by side, which may disturb each other. `Replace` stops the old one and starts a new one, so a job that always takes 25 minutes never finishes.",
    },
    {
      task: "The notebook of the scheduler is lost, and only a copy from yesterday exists. What can happen after the restart?",
      answer: "Yesterday's state does not know last night's jobs and may start them again. Fixed names in the cluster still protect you, as long as the cluster remembers the old jobs. Otherwise, let the scheduler begin with the next planned time and check the missing runs by hand.",
    },
  ],
  "pipelines-that-never-finish": [
    {
      task: "In `pipeline.py`, keep the separate file names but remove the check of the lease. Is the result still broken? What can still go wrong?",
      answer: "No broken file is accepted, because a dying worker never reports and nobody overwrites a finished file. But the late worker's report replaces the accepted one. This is a problem if the two results differ, for example because the settings changed in between.",
    },
    {
      task: "A job takes 40 minutes and is started every hour. The data grows by 5 percent a month, and the time grows with it. When does it collide with its next start?",
      answer: "40 * 1.05 to the power of n is larger than 60 from n = 9 on: 40 * 1.55 is about 62. So in about nine months. With one repeated run after a failure, it is already too late today.",
    },
    {
      task: "The largest of 5,000 customers has 30 percent of all the data. Adding workers no longer helps. What do you change?",
      answer: "Cut its data into several chunks, for example by customer and day, or by ranges of order numbers. The parts are added up at the end.",
    },
  ],
  "backups-you-have-restored": [
    {
      task: "Add a sixth copy to `recount.py`: 400 of the 5,000 orders are missing, all from one day. Does the check find it? Improve it.",
      answer: "4,600 orders are more than 90 percent, so it says \"good\". Compare the number of orders for each day with the numbers that were written down at the time of the backup.",
    },
    {
      task: "You have 6 terabytes and restore 200 megabytes per second. The service must be back after 4 hours. Is this enough?",
      answer: "6,000,000 / 200 = 30,000 seconds, which is more than 8 hours. No. Cut the data into at least three parts and restore them side by side, or restore the most important tables first and open the service with them.",
    },
    {
      task: "A program has set the price of one product in a hundred to zero since 3 April. It is 20 April. Which net helps, and what do you do?",
      answer: "Net three should have found it. Now you need a copy from before 3 April, so it must be kept for more than 17 days. Stop the program, restore the old copy in a new place, and take back only the prices that were changed by the fault.",
    },
  ],
  "a-launch-without-surprises": [
    {
      task: "In `capacity.py`, the servers in the west are delivered late, so only 2 are free there. What is the result for \"one site lost\"?",
      answer: "Set `\"west\": 2`. The largest place may be lost, so the two others must carry 8 servers of work. The west has only 2, so north and east would each need 6: the plan is 6, 6 and 2 for 166 a day instead of 140.",
    },
    {
      task: "An app has 300,000 users who are online in the evening. It asks for messages every 60 seconds. How many requests per second is that? What does a change to 15 seconds mean?",
      answer: "300,000 / 60 = 5,000 per second. With 15 seconds it is 20,000. This is a launch of its own with a calculation of machines, although it looks like one small number in the app.",
    },
    {
      task: "Turn \"Is the service well monitored?\" into a question for the list that asks for an action.",
      answer: "For example: \"Switch off one of the servers in the test system. Which alarm rings, after how many minutes, and on whose phone?\" The answer is a test with a date.",
    },
  ],
  "how-a-reliability-team-works": [
    {
      task: "Your team of six gets 50 tickets a week, handed out to everybody by chance. Suggest another way and one number to watch.",
      answer: "One person per week has all tickets, a second one helps above 40. The others are free for projects. Watch how many tickets come from the same cause, and remove the largest group each month.",
    },
    {
      task: "Prepare a game of 40 minutes from this case: \"The certificate of the payment provider ran out on Sunday at 02:00.\" What must the leader of the game know?",
      answer: "The first sign (payments fail since 02:00, all else works), what each graph would show, what a manual test call answers, who can be reached at the provider, and the correct first message to customers.",
    },
    {
      task: "A developer team wants to hand over a service on Friday, \"it is running well\". Which three questions do you ask?",
      answer: "Which target does it have, and was it reached in the last quarter? What were the last incidents, and which actions are still open? Which services does it need, and what do users see if one of them is missing? Then suggest a path with a shared time instead of one date.",
    },
  ],
};
