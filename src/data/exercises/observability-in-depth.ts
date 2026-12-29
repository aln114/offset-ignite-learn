import type { ExerciseSet } from "../types";

export const observabilityInDepth: ExerciseSet = {
  "what-your-system-can-tell-you": [
    {
      task: "Change the program so that user `u3` had version 8.1 in the last event. What does the line for `android 8.1` show now, and what do you learn about small groups?",
      answer: "It shows 995, the mean of 90 and 1900. The group has only two members, so one slow purchase changes everything. Always print the size of a group next to its average. A striking number from two events is only a hint.",
    },
    {
      task: "Give an example of a field with a cardinality of about 10, one of about 200 and one of over a million for the ferry company.",
      answer: "For example the payment method (about 10), the country of the customer (about 200) and the ticket number (over a million). The last one helps to find a single case, and the first one helps to compare groups.",
    },
    {
      task: "How many ways are there to choose at least one field out of 5, and what is the rule?",
      answer: "31. Each field is either used or not, which gives 2 x 2 x 2 x 2 x 2 = 32 choices, minus the one choice in which nothing is used.",
    },
  ],
  "one-wide-event-per-request": [
    {
      task: "Add the length of the answer in bytes to the event. Where must you do this so that errors have the field, too?",
      answer: "Decide on the answer before `finally` writes the event, for example `body = b\"ok\\n\" if status == 200 else b\"sorry\\n\"` as the first line in `finally`, then `event[\"response_bytes\"] = len(body)`. Later, send `body`.",
    },
    {
      task: "Write a query that shows the share of failed requests in percent.",
      answer: "Count the failed ones and divide by all.",
      code: `
SELECT round(100.0 * count(*) FILTER (WHERE status >= 400) / count(*), 1) AS failed_percent
FROM 'events.jsonl' WHERE main;`,
    },
    {
      task: "A colleague wants to write one event for each seat inside the loop as well. What do you answer?",
      answer: "For 40 seats this gives 40 almost equal lines that say little. Better are sums in the main event: the number of calls and their total time. If one seat can be very slow, add the longest single time as `db_max_ms`.",
    },
  ],
  "what-belongs-in-an-event": [
    {
      task: "The ferry app sends a voucher code with each booking. Name four fields that you would add for it.",
      answer: "For example the code itself, whether it was accepted, the discount in cents, and the place name of the refusal, such as `voucher-expired`. Perhaps also the time that the check took, if it asks another service.",
    },
    {
      task: "Someone builds the place name as `\"db-error-\" + table + \"-\" + customerId`. What is wrong?",
      answer: "It contains the customer number, so each customer creates a new group, and nobody can find the text in the code. Use a fixed name, and write the table and the customer into fields of their own.",
    },
    {
      task: "Your program starts again every 40 seconds, but every request succeeds. Which field shows it, and why does the error rate not?",
      answer: "The time since the start: it never goes above 40, or 1.6 as a logarithm. The error rate counts requests that produced an event. Requests that died with the process wrote none.",
    },
  ],
  "from-log-lines-to-a-trace": [
    {
      task: "Take the line with `add_header` out of `buy.py` and draw again. What do you see?",
      answer: "Two separate traces. `POST /charge` has no parent and becomes a root with a new trace number. Both are complete, but nothing says that they belong together. This is the usual picture when one library on the way does not pass on the header.",
    },
    {
      task: "The clock of the bank is 200 ms slow. How does the waterfall change, and which numbers stay correct?",
      answer: "The spans of the bank move to the left and seem to start before they were called. The durations stay correct, because each is measured on one machine. If a child starts before its parent, think of clocks first.",
    },
    {
      task: "Print for each span its own time: its duration minus the durations of its direct children. When is this calculation wrong?",
      answer: "`own = s[\"ms\"] - sum(c[\"ms\"] for c in children.get(s[\"span_id\"], []))`. It is wrong when children run at the same time, because their sum can be longer than the parent. Then you must join overlapping periods first.",
    },
  ],
  "how-context-travels": [
    {
      task: "The worker takes one message at a time, a few milliseconds after it was sent. Parent or link?",
      answer: "Both are possible. As a child, everything stands in one waterfall, which is easy to read. A link is safer if the queue can grow, because then the trace would become very long. Decide once for the whole company.",
    },
    {
      task: "Change `carry` so that it works for a `Callable`, which returns a value.",
      answer: "Read the value outside again, and return the result inside the `try`.",
      code: `
static <T> Callable<T> carry(Callable<T> work) {
    String mine = TRACE.get();
    return () -> {
        String before = TRACE.get();
        TRACE.set(mine);
        try { return work.call(); }
        finally { if (before == null) TRACE.remove(); else TRACE.set(before); }
    };
}`,
    },
    {
      task: "After a release, the service \"bank\" suddenly has thousands of traces with one span. The bank did not change. Where do you look?",
      answer: "At those who call it. Compare the versions of the calling service: one of them probably got a new HTTP client or sends its calls from a new pool, and the header is missing.",
    },
  ],
  "opentelemetry-with-python": [
    {
      task: "Add the plan of the customer to the booking span, and also to the span \"POST /charge\" in the bank. The bank does not know the plan. What are your options?",
      answer: "In the booking, one `set_attribute` is enough. The bank gets it as part of the JSON, or as baggage. Often you do not need it twice: both spans share the trace number, and a good tool can filter by a field of the root.",
    },
    {
      task: "Write a wrong port into `OTEL_EXPORTER_OTLP_ENDPOINT`. How do you notice it, and how would you notice it in production?",
      answer: "The bookings work, the store stays empty, and the log contains export errors. In production, set an alarm for \"service X has sent no telemetry for ten minutes\". Silence is a signal.",
    },
    {
      task: "Why does the Collector stand in between? The program could send to Jaeger directly.",
      answer: "It could, both speak OTLP. But with the Collector, there is one place for passwords of the store, for removing secret fields, for sampling and for repeated attempts. And you can change the store without touching any program.",
    },
  ],
  "opentelemetry-with-java": [
    {
      task: "Somebody moves `span.end()` before the line `span.setAttribute(...)`. What happens?",
      answer: "The attribute is lost. After the end, the span is closed and takes no changes. The program itself does not fail, so nobody notices it at once.",
    },
    {
      task: "Add an attribute that shows how long the work waited in the pool before a thread took it.",
      answer: "Read `long handed = System.nanoTime();` before `submit`, and calculate the difference at the beginning of the work. Set it as `ferry.pool.waited_ms` on the span. A large value means that the pool is too small or something blocks it.",
    },
    {
      task: "The two water levels are read at the same time. How would the trace look if somebody changed the code to `waterLevel(\"south\")` and then `waterLevel(to)`, without a pool?",
      answer: "The two children would stand one after the other, and the request would take about 120 ms instead of 90 ms. In a waterfall, you see such stairs at once. Stairs between steps that do not need each other are a chance to save time.",
    },
  ],
  "which-steps-deserve-a-span": [
    {
      task: "Write a test that fails when `ferry.store.ms` is missing or is a text instead of a number.",
      answer: "`assert isinstance(span.attributes[\"ferry.store.ms\"], int)`. If the attribute is missing, you get a `KeyError`, and the test fails, too.",
    },
    {
      task: "Your trace has a span \"do booking\", and its only child, \"do booking internal\", takes the same time. What do you do?",
      answer: "Remove one of them. A level that adds no time and no facts only makes the picture longer. If the inner one has useful attributes, move them to the outer one.",
    },
    {
      task: "The nightly job stops at harbour 1,400. Which of the four parts of the plan tells you this, and which one is missing?",
      answer: "The metric stands still at about 1,400, and the traces of the finished harbours are there. The summary event is missing. So set an alarm for \"no summary by six o'clock\". It also fires when the job never started.",
    },
  ],
  "compare-until-the-cause-stands-out": [
    {
      task: "Add a line to `compare.py` that prints nothing but a warning if fewer than 100 strange events exist.",
      answer: "After the two lists are built: `if len(inside) < 100: print(\"few events, differences may be luck\")`. It is better to print the warning and still show the list, because a small group with a difference of 100 points can be a real clue.",
    },
    {
      task: "The field `customer` never reaches the top, although customer C-0042 has only slow bookings. Why, and how could you find such a case?",
      answer: "The program sorts by the share of the strange events, and one customer is a tiny part of them. For this, turn the question round: for each customer with at least five events, calculate the share of slow ones, and sort by it.",
    },
    {
      task: "Use the tool on something good: what do bookings with 40 seats have in common?",
      answer: "`python3 compare.py 'e[\"seats\"] == 40' seats`. In this data, there is only chance. In real data, you might see that they come from companies, on Mondays, on computers. The method works for all differences, not only for faults.",
    },
  ],
  "metrics-beside-events": [
    {
      task: "Your histogram has the limits 100, 500 and 1000 ms. You promised \"95 of 100 within 300 ms\". Can you check it?",
      answer: "No. You know how many are below 100 and below 500, but nothing in between. Add a limit at 300. Old data cannot be repaired.",
    },
    {
      task: "A colleague wants the label `customer` on the counter for bookings, \"only for our 40 company customers\". Is it a good idea?",
      answer: "With 40 fixed values, it can work, but it multiplies all other label combinations by 40, and the list will grow. The events answer the question without any preparation. Use the label only if you need an alarm for each of these customers.",
    },
    {
      task: "A service gets no requests at night. In the morning, the first one fails. Which of the two, metric or event, could have warned you at night?",
      answer: "A metric could, for example a gauge for \"connection to the database is open\", which is reported every ten seconds. There were no events. The other way is to send an artificial booking every minute.",
    },
  ],
  "develop-with-production-in-view": [
    {
      task: "You change the text of an error message. What do you write under \"how will we know that it works\"?",
      answer: "For example: \"Fewer customers send the same form twice after this error. We look at the number of attempts per booking, by version.\" Even small texts have a purpose that you can see.",
    },
    {
      task: "Change `canary.py` so that the new build serves 10 percent. What happens to the numbers in the table?",
      answer: "The group of company invoices grows to about 60 requests, its ratio comes closer to the true +60%, and chance goes to about zero. More traffic gives more certainty, but also more affected customers.",
    },
    {
      task: "Why does the program use the median and not the average?",
      answer: "The median is the value in the middle. A single request with ten seconds would pull the average of 13 values far up. For the slow tail, look at a high percentile in addition, but this needs many more requests.",
    },
  ],
  "objectives-counted-from-events": [
    {
      task: "Write the function for this promise: \"The ticket arrives by mail within two minutes after the payment.\"",
      answer: "This is not one request but a journey. Write an event `ticket_mail` when the mail is accepted, with the field `since_payment_s`. Good is `e[\"since_payment_s\"] <= 120`. Tickets that never arrive write no event, so a check must also look for payments that are older than two minutes and have no mail.",
    },
    {
      task: "A customer waits three seconds and closes the app. Your server writes status 499 for closed connections. How do you count it?",
      answer: "As bad, if the time until then was above your limit. If the customer left after 50 ms, probably not: return None. If you ignore all of them, your indicator gets better the more patience people lose.",
    },
    {
      task: "In `windows.py`, change the share in the day hour from 0.07 to 0.04. What happens to both ways of counting?",
      answer: "In my run, the hour had 207 bad bookings, but only 6 bad minutes, those that went above 5 percent by chance. A steady small fault stays nearly invisible.",
    },
  ],
  "burn-alerts-that-look-ahead": [
    {
      task: "In the program, look back 24 hours instead of 2 and ahead 96 instead of 8. What do you expect at 03:00?",
      answer: "Of the last 24 hours, 22 were good, so the rate is tiny, below one percent. The forecast stays above zero and the alarm silent. For sudden faults, you need the short pair.",
    },
    {
      task: "Next Monday is a public holiday, and three times as many people will travel. What does `like_last_week` do wrong?",
      answer: "It expects too little traffic and warns too late. You can take the same holiday of last year, or multiply by an estimate. Even a rough guess is better than \"like just now\" at night.",
    },
    {
      task: "The bad release is taken back at 04:00. When does the alarm stop, and is this good?",
      answer: "After about two hours, when the look-back window holds only good events. Until then, the forecast is worse than the truth. A longer window would hold the alarm longer. A second, very short look-back of a few minutes can confirm that it still burns, and end the alarm sooner.",
    },
  ],
  "a-build-as-a-trace": [
    {
      task: "A build has no spans for the tests at all, although the step \"compile\" is there. What is the first thing you check?",
      answer: "Whether \"compile\" failed. If a step fails, everything after it never starts and writes nothing. Look at `exit`. Missing data is often a result of an earlier failure.",
    },
    {
      task: "Use `compare.py` on builds. What is \"strange\", and which fields could stand out?",
      answer: "Strange is, for example, longer than 12 minutes. Fields could be the runner, the cache hit, the branch, the time of day, or a changed file with libraries. The method is the same as for customers' requests.",
    },
    {
      task: "Why does the wrapper write its span only after the command, and what is lost if the machine is switched off in the middle?",
      answer: "Only at the end, the duration and the result are known. If the machine disappears, the running steps and the root are missing, and the finished ones become orphans. You could write a short note at the start as well. A start without an end is then a dead build.",
    },
  ],
  "a-tiny-column-store": [
    {
      task: "A developer creates a new field for each customer, named `visits_C_0042`, and so on. What happens in this store?",
      answer: "Each field becomes a file in each segment, thousands of them, and each contains almost nothing. The cost of a column is spread over its values, and here there is only one. Use one field `customer` and one field `visits`.",
    },
    {
      task: "New code adds the field `voucher`. Old events do not have it. Where does our store break, and how would you repair it?",
      answer: "`write` takes the fields from the first event of a segment, so a field that appears later is lost, and `row[field]` fails if one is missing. Collect the names from all rows, use `row.get(field)`, and in `read`, return None if a file does not exist.",
    },
    {
      task: "Run-length encoding stores \"card, 5000 times\" instead of 5000 codes. For which of our columns is it good, and when?",
      answer: "For `service`, `status` and `text`, which have long runs of the same value. For `payment`, only after sorting by it. For `trace`, never.",
    },
  ],
  "events-in-a-real-column-store": [
    {
      task: "A team sends each event with its own INSERT, 500 per second. What goes wrong, and what are two repairs?",
      answer: "Each insert creates a part, and the background work cannot keep up with merging. Collect events in the Collector and send them in large packets, or let the server collect them with the setting `async_insert`.",
    },
    {
      task: "Somebody wants to split the table by customer: `PARTITION BY customer`. Why not?",
      answer: "With 50,000 customers, you get at least 50,000 separate groups of files, and parts are never merged across them. Partitions are for coarse pieces such as days.",
    },
    {
      task: "The question about the language was 20 times faster after the change. Why not make a column of every field in the map?",
      answer: "Each column costs a little for every insert and merge, and many fields are asked for once a year. Look at which fields really appear in questions, and take out the ten most frequent ones.",
    },
  ],
  "sampling-with-correct-sums": [
    {
      task: "The values 80, 90 and 2,000 ms have the weights 1, 1 and 10. What is the median?",
      answer: "2,000 ms. Written out, there are twelve values, ten of which are 2,000. Half of the weight, 6, is reached there. Without weights, you would say 90.",
    },
    {
      task: "Your comparison program from the earlier lesson counts events. Change it for sampled data.",
      answer: "Instead of `Counter(...)` over events, add `e[\"weight\"]` for each value, and divide by the sum of the weights in the group. If all errors are kept and good ones are thinned out, the shares within each group are then right again.",
    },
    {
      task: "A colleague wants to keep \"exactly every hundredth event\". Why is chance better?",
      answer: "Regular patterns can meet other regular patterns. If a job sends 100 events in a fixed order, you would always see the same one of them. Chance has no such blind spots.",
    },
  ],
  "head-tail-and-the-double-count": [
    {
      task: "The rule \"slow\" has the limit 800 ms, and `decision_wait` is 5 seconds. A request takes 12 seconds, and its root arrives at the very end. What happens?",
      answer: "After five seconds, the decision is made with the spans that are there, perhaps all of them short. The trace is probably thrown away, although it is the slowest of all. Make the waiting time longer than your longest normal request, or give every request a time limit.",
    },
    {
      task: "The head keeps 1 of 10. After that, a tail rule keeps all errors and 1 of 20 of the rest. Which weights belong to the kept traces?",
      answer: "Errors: 10 times 1, so 10. The rest: 10 times 20, so 200. The two decisions follow one another and must be independent, so the chances are multiplied.",
    },
    {
      task: "Why does the formula with `max` not fit in the last exercise?",
      answer: "There, a trace needs both decisions, one after the other. `max` belongs to the case where one of two decisions is enough and both use the same number. First ask how a request gets through, and then calculate.",
    },
  ],
  "a-telemetry-pipeline": [
    {
      task: "Add a rule that removes the attribute `card_number`. How do you prove that it works, today and in a year?",
      answer: "`delete_key(span.attributes, \"card_number\")`. For the proof, a test in the build starts the Collector with this file, sends a span with an invented card number, and looks at the output. In addition, search the store every day for sequences of 16 digits.",
    },
    {
      task: "The security team wants all login events, for a year, without sampling. Your store keeps 14 days. What do you do?",
      answer: "Route a copy. A second pipeline with the same receiver filters for login events, does no sampling, and writes to a cheap long-term store. The programs that send do not change.",
    },
    {
      task: "Someone puts the filter for `/health` behind `span_metrics`. What changes?",
      answer: "If `span_metrics` sees the health checks, they are in the counters and histograms, and the times look better than they are. In our file, the filter comes first, so neither the store nor the metrics know them.",
    },
  ],
  "telemetry-from-devices-and-models": [
    {
      task: "The recorder reports after 15 seconds. A customer reads the page with conditions for two minutes before paying. What happens, and how do you improve it?",
      answer: "If `begin` is called when the page opens, a false alarm is sent. Let the wish begin with the tap on \"pay now\". For the reading time, use a wish of its own with another patience.",
    },
    {
      task: "The assistant asks a tool for the timetable, and the answer is cut off by a length limit. Which field shows it?",
      answer: "`gen_ai.response.finish_reasons` has a value for the length limit instead of the normal end. Add a comparison: do answers with this value help less often?",
    },
    {
      task: "An AI tool is to judge whether answers were helpful. How do you find out whether you can trust its judgement?",
      answer: "Let people judge a few hundred answers, too, without seeing the other judgement, and compare. Repeat this when the judging model or its instruction changes. Write the version of the judge into the event.",
    },
  ],
  "questions-for-teams-and-business": [
    {
      task: "Take the sentence \"the export hangs sometimes, just start it again\". What do you do with it?",
      answer: "Turn it into a question that the data must answer: which exports take longer than ten minutes, and what do they have in common? Then see which fields are missing, add them, and wait for the next case. Restart it for the customer in the meantime.",
    },
    {
      task: "Your manager asks: \"This costs 3,000 euros a month. What do we get?\" Give an answer that can be checked.",
      answer: "For example: \"In the last quarter, we needed 25 minutes on average to find a cause, and before that three hours. Of 14 faults, we saw 11 before a customer called.\" Use only numbers that you have really collected, and begin collecting before you introduce the system.",
    },
    {
      task: "Repair the rules in `fares.py`, and add a second promise.",
      answer: "`[\"adult\", 14, 65]` closes the gap. A second promise could be: a child never pays more than an adult for the same trip. `check` then compares the prices for all pairs of ages.",
    },
  ],
};
