import type { ExerciseSet } from "../types";

export const microservicesInDepth: ExerciseSet = {
  "what-a-small-service-is": [
    {
      task: "Add a service `members` on port 7003 that knows member `m5` with the name Ida. Let `loans` refuse a loan for an unknown member with status 422.",
      answer: "Copy the idea of `tools.py` with the address `GET /members/(.+)`. In `lend`, first call `members`. On 404, return `422, {\"error\": \"unknown member\"}`, on every other number except 200 return 503, and only then ask for the tool.",
    },
    {
      task: "`loans` uses the tool's name in its answer. Which fields of `tools` could disappear without harm today, and how would you find out in a larger system?",
      answer: "Only `deposit_cents`, because `loans` does not read it. In a larger system, you cannot know this from the code of `tools`. The callers must tell you, for example with contract tests, or you must measure who asks for what.",
    },
    {
      task: "Somebody proposes that `loans` should read the file in which `tools` keeps its data, to save a network call. What gets lost?",
      answer: "The freedom of `tools` to change its storage. The file would become part of the promise, but a hidden one that no tool checks. And both programs would then have to change together.",
    },
  ],
  "the-bill-before-you-split": [
    {
      task: "A request passes through six services in a row, each available 99.9 percent. How many hours a year does the whole fail at most, if the failures never overlap?",
      answer: "`0.999` six times multiplied is about `0.994`. The missing 0.6 percent of 8,760 hours are about 52 hours, compared with 9 hours for one service.",
    },
    {
      task: "A shop with four developers says: \"We want services because our code is untidy.\" Give a cheaper answer.",
      answer: "Make inner modules with checked borders, and give each module its own tables. The code gets tidy, one release stays, and later cuts become easy. Untidy code that is cut into services becomes untidy code with a network inside.",
    },
    {
      task: "A page calls the function `price(id)` in a loop for 300 products. The function will move into another service. What do you change first, still inside the one program?",
      answer: "The shape of the call. Make a function `prices(ids)` that takes all 300 numbers at once, and change the page to use it. When this function later goes over the network, it is one call and not 300.",
    },
    {
      task: "Your manager wants services to scale better. Which question do you ask, and what could you try first?",
      answer: "\"Which part is too slow, and at what load?\" Then try the simple things: a stronger machine, or three copies of the present program behind a load balancer. Divide only if one part needs something that the others do not.",
    },
  ],
  "the-owner-may-say-no": [
    {
      task: "Members want to reserve a tool. Add the needed steps to `STEPS`.",
      answer: "For example `\"reserve\": (\"free\", \"reserved\")`, `\"cancel\": (\"reserved\", \"free\")` and `\"hand over\": (\"reserved\", \"lent\")`. All rules stay in one place, and neither loans nor workshop has to change its own logic. A real solution would also store for whom it is reserved.",
    },
    {
      task: "Why does `ask` write `AND state=?` into the `UPDATE` and does not read the state first with a `SELECT`?",
      answer: "Between reading and writing, another request could change the row. Both would have read \"free\", and both would lend the drill. With the condition in the `UPDATE`, only the first one changes a row, and the second sees `rowcount` 0.",
    },
    {
      task: "Eight services read a table with opening hours that changes twice a year. A colleague wants a new \"opening hours service\" for them. What do you say?",
      answer: "The data is small, read-only for all and hardly changes, so a shared table or a file in each release is fine. A service would add a network call and a new part that can fail, and nobody would gain much.",
    },
  ],
  "finding-the-cuts-with-notes-and-numbers": [
    {
      task: "Run `heat.py` on a repository of your own. Which pair is at the top, and is there a harmless reason for it?",
      answer: "Your numbers are your own. Typical harmless reasons are a folder with tests that changes with each feature, documentation, or a file with version numbers. Leave such folders out and look again.",
    },
    {
      task: "The reminders of the tool bank could become a service. Give one argument from the notes and one from the numbers, and name the event it needs.",
      answer: "On the wall, \"reminder was sent\" is a result of something else and not the core of lending. In the history, `notices` changed 12 times, always alone. It needs the events \"loan started\", \"loan got longer\" and \"tool came back\" with the date and the member.",
    },
    {
      task: "The goal is \"the search must carry ten times the load\". A colleague shows the list of hot spots in Git and wants to take out `prices`. What do you answer?",
      answer: "The list answers another question, namely where changes happen often. For load, you need measurements: which part uses processor and database when many people come? Probably the search is the candidate, however rarely its code changes.",
    },
  ],
  "the-first-cut-behind-a-proxy": [
    {
      task: "Change the door so that the members `m1` and `m2` always go to the new side, for a first test with colleagues.",
      answer: "Add a set `FRIENDS = {\"m1\", \"m2\"}`, and write `chosen = who in FRIENDS or zlib.crc32(who.encode()) % 100 < percent`. Then you can keep the share at 0 and test in production with two people.",
    },
    {
      task: "Why is the member number a better base for the split than a random number for each request?",
      answer: "With random numbers, the same member sees the old side at one click and the new one at the next. Differences would confuse people, and faults would be hard to repeat. With the number of the member, a person stays on one side while the share does not change.",
    },
    {
      task: "The new service must calculate fees, and the old program does it today. Describe a comparison without danger.",
      answer: "For each request, the old side answers the member. A copy of the request goes to the new side in the background, and its result is only written down. A small report lists the cases with different amounts. When the list has been empty for a full month, including the special cases, start with a small share.",
    },
  ],
  "when-the-data-moves-out": [
    {
      task: "Replace `DELETE` and `INSERT` in `push` by \"insert or overwrite the row with the same key\". Then correct the day of loan 1 to `2026-12-01` and call `push` again. What is wrong?",
      answer: "The row `('2026-11', '17', 1)` stays, although no loan is left in November. Overwriting touches only keys that still appear. A full replacement in one transaction avoids this, and readers never see an empty table.",
    },
    {
      task: "Improve `compare` so that it notices a changed text.",
      answer: "Bring the content into the comparison, for example read `SELECT id, member, text FROM note ORDER BY id` from both sides in portions and compare the rows, or compare a check sum for each portion. It costs more reading, so let it run at night.",
    },
    {
      task: "A tool was sold, and its row was deleted. Now the yearly report fails with an error. Name a quick repair and a better one.",
      answer: "Quick: show \"(gone)\" when no name comes back. Better: tools never deletes a tool that was lent once, but sets `withdrawn_on`. Then names stay available, and new loans are refused by the owner.",
    },
  ],
  "calls-that-fail-in-five-ways": [
    {
      task: "Set the time limit in `fail5.py` to one second. Which line changes, and what does this teach about the choice of the limit?",
      answer: "`late` now gets its answer after about 800 ms with status 200, and `silent` waits a full second. A longer limit saves slow answers and makes all really dead ones more expensive. Take the usual time of a healthy call and add some room.",
    },
    {
      task: "Write a function `is_free(url)` that returns `True`, `False` or `None` for \"I do not know\", and treats all six cases of the zoo correctly.",
      answer: "Only a real truth value counts, and everything else becomes `None`:",
      code: `
def is_free(url):
    try:
        status, data = call("GET", url, timeout=.5)
    except ValueError:
        return None
    free = data.get("free") if status == 200 and isinstance(data, dict) else None
    return free if isinstance(free, bool) else None`,
    },
    {
      task: "A page asks for the member first and then for the bills of this member with a number from the first answer. The opening hours are independent. What is the best order?",
      answer: "Start the member and the opening hours at the same time. When the member is there, ask for the bills. The total is the longer of \"opening hours\" and \"member plus bills\".",
    },
  ],
  "events-and-the-sick-message": [
    {
      task: "A hospital fills up with 4,000 messages in an hour. All have the same reason: \"connection to the mail server refused\". What went wrong in the design?",
      answer: "These messages are healthy. The neighbour was ill. For such errors, the worker should pause and try again later without counting attempts. Only errors that belong to the message itself, such as a missing field, should lead to the hospital.",
    },
    {
      task: "Which facts would you want to see on the page of the hospital, and which buttons?",
      answer: "The type, the time, the reason, the number of attempts, the related loan and the version of the program. Buttons: show the content, change it, send it again, discard it with a note. Changes must be written down with the name of the person.",
    },
    {
      task: "The event \"member joined\" contains only the number of the member. Six services listen, and on the first of September 3,000 members join in one hour. What happens, and what do you change?",
      answer: "18,000 extra questions reach the service members, exactly when it is busy. Put the facts that most listeners need into the event, for example first name and type of membership, and leave the address to the one service that needs it.",
    },
  ],
  "is-this-change-safe": [
    {
      task: "Extend `safe.py` so that a list of allowed values is compared, for example the state `open`, `ended`. What breaks in an answer, and what in a question?",
      answer: "In a question, a value that disappears breaks callers who still send it, and a new value is safe. In an answer it is the other way round: a new value such as `paused` can surprise callers that know only two. A careful check reports both.",
    },
    {
      task: "Write `v4` with the field `items`, a list of tools, instead of one `tool`. What has to change in `v3`?",
      answer: "`v4` becomes the only real code. `v3` turns into a converter: it calls `v4(dict(q, items=[q[\"tool\"]]))` and gives back the fields of the old answer with `tool` taken from `items[0]`. `v2` and `v1` stay as they are.",
    },
    {
      task: "Your log shows no call to version 1 for two months. Name two reasons why switching it off could still hurt.",
      answer: "A yearly job may need it, for example the tax report in January. Or the log is incomplete, because one entrance does not write it. Switch it off for an hour on a quiet, announced day first, and see who calls.",
    },
  ],
  "share-less-and-find-services": [
    {
      task: "Five services use the same 30 lines that turn cents into a text such as \"12.50 EUR\". Library, service or copy?",
      answer: "A small library or a copy. It does no harm if one service uses an older version for some weeks. A service would add a network call for something that a processor does in a microsecond.",
    },
    {
      task: "A team wants to add \"join member and loans\" to the gateway, because it is only ten lines. Name a better place.",
      answer: "A small server part for exactly this screen, owned by the team of the screen. Or an address in `loans`, if it needs the names often. The gateway should stay the same for all, so that nobody needs a ticket for a new field.",
    },
    {
      task: "Extend `catalog.py` so that it ends with an error if a service has no owner, and use it in a pipeline.",
      answer: "At the end, add `sys.exit(any(not c.get(\"owner\") for c in cards.values()))`. `True` becomes the exit code 1, and the pipeline stops. Then nobody can add a service without naming an owner.",
    },
  ],
  "why-not-one-big-transaction": [
    {
      task: "How would you find forgotten prepared transactions older than ten minutes?",
      answer: "Ask the view and compare the time: `SELECT gid, database, prepared FROM pg_prepared_xacts WHERE prepared < now() - interval '10 minutes';`. Run it from your monitoring, and call a person if it returns a row.",
    },
    {
      task: "A shop wants to split \"order\" and \"order lines\" into two services, because there are ten times more lines. What do you advise?",
      answer: "Do not separate them. An order without its lines has no meaning, and the total must always fit the lines. They are one aggregate. If the table is too large, divide by order number or move old orders away.",
    },
    {
      task: "Which of these pairs may disagree for a minute: a) money taken from account A and money added to account B inside the same bank, b) a new membership and the welcome letter, c) a returned drill and the list \"free tools\" on the website?",
      answer: "b) and c) may, since nobody is harmed. For a), decide with the business. Within one bank, keep both bookings in one database and one transaction. Between two banks it takes time anyway, and an account \"on the way\" shows the state in between.",
    },
  ],
  "a-loan-in-steps": [
    {
      task: "Add a step \"print receipt\" that may fail without stopping the loan. How would you treat it?",
      answer: "It does not belong between the important steps. Put it last, retry it some times, and write \"receipt open\" if it still fails. A member can get the receipt later, so the loan should finish anyway.",
    },
    {
      task: "What happens in `saga.py` if the program crashes during the steps back, after \"paid back\" was done but before its note?",
      answer: "At the next start, `failed` is true, because a \"no\" stands in the notes. The deposit still has the state \"ok\", so its step back is asked again with the key `undo hold deposit`. The service recognises the key and does not pay twice. Then the copy is released.",
    },
    {
      task: "Give each step back in this trip a form that fits real life: book a seat, charge a card, send a confirmation letter.",
      answer: "Cancel the seat, perhaps for a fee after some days. Pay the money back as a new booking, not by deleting the first one. For the letter, send a second one that explains the cancellation. None of them restores the old state exactly.",
    },
  ],
  "repositories-builds-and-homes": [
    {
      task: "The last build of commit C failed. Commit D changes only a text file. Why must `affected.py` not be called with `HEAD~1`?",
      answer: "It would compare D with C and find nothing to build. The change in C would never be built again. Store the last good commit for each service, and use it as `since`.",
    },
    {
      task: "2,000 members open the page at once. Each call starts a function that opens a connection to a database with a limit of 100. Describe the failure and two remedies.",
      answer: "About 100 functions get a connection, and the others fail or wait, while each of them costs money. Remedies: limit how many run at the same time, and put a connection pool between functions and database. For writing, a queue in front also helps.",
    },
    {
      task: "Your team of six has eight repositories. Each feature needs three of them. What do you look at before you join the repositories?",
      answer: "Look at which services change together, for example with the script for hot spots. If three always move together, joining these services may be right. If the services are fine and only the handling is tiring, one repository for the team is a good answer.",
    },
  ],
  "test-only-what-you-own": [
    {
      task: "Add a test for \"tools is not running at all\".",
      answer: "Use an address where nobody listens. The simplest way: replace the call with `loans.call = lambda *a: (0, {})` inside one test, and expect 503. Better, make the address of tools a setting and point it to a free port, so that the real connection error is tested, too.",
    },
    {
      task: "Tools wants to remove the field `deposit_cents`. The contract of loans fails, although `loans.py` never uses the field. Who has to change something?",
      answer: "The team of loans. Its contract asks for more than it needs and so holds the other team back. Remove the field from the contract. A contract should contain only what the code really reads.",
    },
    {
      task: "A common test stage fails in 30 percent of the runs, and 9 of 10 failures disappear at the next start. What do you propose for the first week?",
      answer: "Move the unstable tests out of the blocking run, with a name and a date for each. Keep the five most important journeys. Then look for the causes of the others, and replace those that check only a border between two services by contracts.",
    },
  ],
  "secrets-zones-and-passes": [
    {
      task: "A colleague proposes one common database login for all services, \"to keep it simple\". Give three reasons against it.",
      answer: "One stolen login opens all data. Changing it touches all services on the same day. And the log of the database cannot show who asked a question. Separate logins also stop one service from reading the tables of another.",
    },
    {
      task: "Put these services into the zones: search for tools, reminder letters with names, card payments, a page with the weather.",
      answer: "Search and weather: public. Reminder letters: members, because of names and loans. Card payments: strict. If the letters also contained a card number, they would have to move into the strict zone, so leave it out.",
    },
    {
      task: "How would you prove today that your backup works?",
      answer: "Take the newest one, restore it on an empty machine by the written steps, start the service with it, and compare some numbers, for example loans for each month. Measure the time. This is how long a real loss would stop you at least.",
    },
  ],
  "time-budgets-and-planned-failure": [
    {
      task: "A page may take 800 ms. A call to photos usually takes 60 ms, and 99 of 100 finish within 120 ms. Propose a limit, retries and a replacement.",
      answer: "A limit of about 150 ms, one retry at most, and then a grey box. In the worst case, this takes about 300 ms plus a short pause and leaves room for the rest. Fetch the photos beside the other data and not before it.",
    },
    {
      task: "Write the table of missing services for a page \"return a tool\".",
      answer: "Tools missing: accept the return, note it and book it later, since a member at the counter should not wait. Money missing: promise the deposit \"within a day\" and put the payment in a queue. Members missing: work with the number on the card. Only loans is really needed here.",
    },
    {
      task: "You run three instances for safety. Name three single events that could still stop all of them.",
      answer: "For example a release with a fault that goes to all at once, a database that all use, and a certificate that ends for all on the same day. Also possible: the same host, the same data centre, or one wrong setting from a common store.",
    },
  ],
  "is-the-shop-open": [
    {
      task: "Write three sentences for an online ticket shop, and say how you would measure each.",
      answer: "\"Tickets can be bought\": sold tickets for each quarter of an hour compared with the same time last week. \"Buyers get their ticket by mail within five minutes\": time between payment and mail. \"Guests can enter\": successful scans at the doors on evenings with an event.",
    },
    {
      task: "Rewrite this alarm: \"DB conn pool exhausted (active=50, idle=0, pending=112)\".",
      answer: "For example: \"Lending takes longer than 10 seconds for most members since 14:05. All 50 connections of loans to its database are busy, and 112 requests wait. First step: page Database, section 2, look for a long-running query.\"",
    },
    {
      task: "Why is \"less than 50 percent of last week\" a poor rule on 26 December, and what can you do?",
      answer: "Holidays have other numbers than the same weekday before, so the rule would ring without reason or miss something. Keep a list of special days and compare with the same day of last year, or use only the made-up member on such days.",
    },
  ],
  "growing-in-four-directions": [
    {
      task: "In `shards.py`, use 8 boxes instead of 256 and look at the last line. What do you see?",
      answer: "`8 // 5 // 4` is 0, so no box moves, and the fifth database stays empty. With few boxes, the parts are coarse, and a fair division is impossible. Take many boxes from the start.",
    },
    {
      task: "Loans are divided by member. The workshop asks \"who has drill 17?\" fifty times a day. The website shows \"my loans\" ten times a second. Is the key right?",
      answer: "Yes. The frequent question contains the member and needs one database. The rare one can ask all four databases at the same time, or a small table \"tool to member\" can be kept by events.",
    },
    {
      task: "Saturdays from 9 to 13 o'clock you need 10 instances, otherwise 3. On some rainy Sundays you need 8 without a warning. Which rules do you set?",
      answer: "By the calendar, 10 instances from 8:30 to 13:30 on Saturdays. In addition, a rule by load with a smallest number of 3 and a largest number of 12, which adds two at a time and removes one only after some quiet time. The largest number protects the database and the bill.",
    },
  ],
  "caches-that-lie": [
    {
      task: "Change `ages.py` so that each cache passes on the birth time, and the next one keeps the value only until 60 seconds after its birth.",
      answer: "Let `read` return the value with its birth time. The lowest function returns `(truth, clock)`. A cache reloads when `clock - born >= seconds`, and it stores `born` from below instead of its own time. Then no answer is older than 60 seconds.",
    },
    {
      task: "The heartbeat comes every 10 seconds, and the copy doubts after 30. Why not after 11?",
      answer: "Small delays are normal. After 11 seconds, a short pause of the network would already cause doubt, and all copies would run to the service at once. Three missing beats are a usual compromise between false alarms and late notice.",
    },
    {
      task: "After a restart, the cache is empty, and the database breaks down under all the requests. Name two protections.",
      answer: "Fill the most important values before the instance takes requests. And let only one request at a time load the same value, while the others wait for it or get an old one. Restarting the instances one after another also helps.",
    },
  ],
  "one-screen-many-services": [
    {
      task: "Give each question in `bff.py` its own limit, 300 ms for loans and 100 ms for bills and member. What changes?",
      answer: "Add a parameter `limit` to `ask` and pass it to `call` as `timeout`. The screen no longer waits for the full 300 ms because of the bills. It now takes about 100 ms for the first three and 60 ms for the names, plus a little for the calls themselves.",
    },
    {
      task: "The rule \"members with open bills above 50 euros may not borrow\" is needed in the app and on the website. Where does it belong?",
      answer: "Into the service that lends, loans, or into money, which answers \"may borrow: yes or no\". The BFFs only show the result. Otherwise the rule exists twice and will soon differ.",
    },
    {
      task: "A team proposes to combine three frameworks on one page, one for each box. Which two questions do you ask?",
      answer: "\"How heavy does the page get on a cheap phone, and how long until it can be used?\" And \"what does this freedom bring the members?\". Often one common framework is a good compromise, with some months of time for each team to move to a new version.",
    },
  ],
  "who-owns-what": [
    {
      task: "Answer the five questions at the beginning for your own team or for a project that you know. Which \"no\" costs you the most?",
      answer: "Your answers are your own. Often the fourth one hurts most: releases on a common day. Look for the reason behind it, for example a shared database or a common test stage, and use this reason as the goal of your next step.",
    },
    {
      task: "Extend `guests.py` so that it names the team that should get the service.",
      answer: "The most frequent guest team is `guests[s].most_common(1)[0][0]`. Add it to the text: `f\"<- give to {guests[s].most_common(1)[0][0]}?\"`. If two guest teams have similar shares, a new owner would not help, and you should think about dividing the service.",
    },
    {
      task: "A platform team makes its tool a must, and usage rises to 100 percent. Why is this number now worth less than 70 percent of free users before?",
      answer: "Before, 70 percent said \"this helps me\". Now the number says only that people obey. The team has lost its best measuring instrument and will not hear of problems until teams build ways around the tool.",
    },
  ],
  "the-architect-as-town-planner": [
    {
      task: "Write a third rule for `rules.py`: no service prints a password. Search for lines with `print` and `password`.",
      answer: "For example as below. Then add it to `RULES` with the name `\"no secrets in logs\"`. It will not find everything, but it finds the most common mistake.",
      code: `
def no_secrets_in_logs(service, text):
    return [f"prints a secret: {line.strip()}" for line in text.splitlines()
            if "print(" in line and "password" in line.lower()]`,
    },
    {
      task: "Turn this wish into a principle, a practice and a check: \"Our system should be easier to understand for new people.\"",
      answer: "Principle: every service explains itself. Practice: each folder has a `service.json` with owner, purpose and instructions for the night, and a text that leads to a running service within an hour. Check: the build fails if a field is missing, and each new colleague notes how long the first start really took.",
    },
    {
      task: "A company with 12 developers has read about services and wants 30 of them within a year. Write your advice in four sentences.",
      answer: "\"First name the one problem that hurts you most, and measure it. Put clear borders and separate tables into the present program, because this is useful in any case. Then take out one part and run it for a quarter of a year. After that, you will know the cost for each service and can decide if the next one is worth it.\"",
    },
  ],
};
