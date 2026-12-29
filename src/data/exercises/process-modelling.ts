import type { ExerciseSet } from "../types";

export const processModelling: ExerciseSet = {
  "why-companies-draw-their-processes": [
    {
      task: "A company wants to \"draw all 400 processes in one year, and then improve them\". Say what is likely to go wrong, and propose something better.",
      answer: "The first drawings are out of date before the last is finished, and nobody sees a benefit for a year. Better: choose one process that hurts, draw, improve and measure it in about three months, then take the next.",
    },
    {
      task: "A nurse works in ward 3 and takes part in the process \"admission\", which another manager runs. Name the conflict and one way to lower it.",
      answer: "The head of the ward and the process manager may want different things at the same time. Agree on goals for the process with both, and let the process owner decide when they disagree.",
    },
  ],
  "one-request-from-form-to-answer": [
    {
      task: "A student with 4 open loans, never late, wants a camera for 500. Which lines fit, and what happens next?",
      answer: "Only line 2, so the colour is yellow. The diamond leads to the person at the desk, who sees the reason \"many loans\".",
    },
    {
      task: "The desk wants: if nobody decides within five days, the request is refused by itself. What do you add?",
      answer: "A second clock on the edge of \"Decide\", with a solid border and five days. Its path leads to \"Note the refusal\" and the refusal mail. The dashed one after two days stays.",
    },
  ],
  "follow-the-token": [
    {
      task: "Check 5 min, then in parallel: print 10, pack 25, and call the driver 15. Then load 5. How long does it take? How long if one person does everything?",
      answer: "5 + 25 + 5 = 35 minutes, because the longest branch counts. Alone: 5 + 10 + 25 + 15 + 5 = 60 minutes.",
    },
    {
      task: "Order 1 day. Then a parallel split: \"Build\" 20 days and an ordinary end, \"Test permission\" 12 days, and then the diamond \"Refused?\": yes to a terminate end, no to an ordinary end. How long does a case take?",
      answer: "Refused: 1 + 12 = 13 days, and the building stops. Not refused: 1 + 20 = 21 days.",
    },
  ],
  "joins-that-wait-and-joins-that-do-not": [
    {
      task: "\"Every parcel is weighed. Big ones also get a sticker, and ones that go abroad also get a customs paper.\" Which gateway, and which line makes sure that no parcel gets stuck?",
      answer: "An inclusive split with three lines: always \"weigh\", \"big\" and \"abroad\". The line that is always true keeps every parcel moving. Or weigh first, and then an O with a default line past the extra work.",
    },
    {
      task: "A drawing splits with + into A and B. After A, an X may lead to an ordinary end. After that, A and B are joined with +. Find the mistake and repair it.",
      answer: "If A ends early, the + waits for ever. Either end with a terminate event, if B is then useless, or lead the early exit to the join as well, and check its result after the join.",
    },
  ],
  "events-that-get-lost": [
    {
      task: "\"Search for the fault. If the caller reports that all is fine again, stop the search.\" Which event, where, and which border?",
      answer: "A message event on the edge of the task \"Search for the fault\", with a solid border, because the search should stop.",
    },
    {
      task: "A tea kitchen: \"Boil water. When it has 80 degrees, pour it on. After three minutes, or as soon as somebody calls you, take the bag out.\" Name the events.",
      answer: "A condition event \"80 degrees\" in the way. Then an event-based gateway with a timer \"3 minutes\" and a message \"somebody calls\". Both lead to \"Take the bag out\".",
    },
  ],
  "loops-lists-and-undoing": [
    {
      task: "Order the steps so that a \"no\" costs least: pay for the hall (no refund), ask the band, send the invitations, get permission from the city.",
      answer: "Get permission, ask the band, pay for the hall, send the invitations. The permission may fail and costs nothing. The payment comes only when nothing before it can fail. Invitations are embarrassing to take back, so they come last.",
    },
    {
      task: "Eight shops each count their goods, 3 hours each, and send a list. Then one person adds them up in 1 hour. How long does it take with standing and with lying bars?",
      answer: "Standing: 3 + 1 = 4 hours. Lying: 24 + 1 = 25 hours.",
    },
  ],
  "subprocesses-and-who-reacts": [
    {
      task: "While dinner is being cooked, guests may announce one more person, several times. If the food burns, order something. Draw it in words with event subprocesses.",
      answer: "In the subprocess \"Prepare dinner\": one event subprocess with a dashed message start \"One more guest\" and the task \"Add a portion\", and one with an error start \"Food burnt\" and the task \"Order food\", which interrupts.",
    },
    {
      task: "Three departments use \"Check the address\". Two want to call the customer if it is wrong, the third just refuses. Where do you handle the wrong address?",
      answer: "On the edge, in each caller. The shared process only throws \"address wrong\". Inside, all three would have to react in the same way.",
    },
  ],
  "pools-and-the-messages-between-them": [
    {
      task: "Find three mistakes: a solid arrow goes from the pool \"Shop\" to the pool \"Bank\". Inside \"Shop\", a dashed line connects two tasks. In \"Bank\", a message goes into a diamond.",
      answer: "Between pools, only messages go. Inside a pool, only solid arrows. A message must end at a task, a message event or the border. So the bank needs an event such as \"Payment order received\", followed by the diamond.",
    },
    {
      task: "One tender, 12 bids, one winner. Which pools and which marks?",
      answer: "A pool \"Buyer\" with one case for the tender. A pool \"Bidder\" with three bars. In the buyer's pool, \"Check bid\" has three bars. The message \"You have won\" goes to one bidder, and refusals go to the others.",
    },
  ],
  "data-notes-and-other-notations": [
    {
      task: "A repair bill is written by the mechanic, checked by the office and paid by the customer. Name the data object with its states.",
      answer: "\"Bill [written]\", \"Bill [checked]\", \"Bill [paid]\". It is one bill, drawn at three places.",
    },
    {
      task: "Turn this chain into BPMN: event \"Parcel is here\", function \"Check parcel\", xor with the events \"Parcel is fine\" and \"Parcel is damaged\", functions \"Store it\" and \"Complain\", event \"Parcel handled\".",
      answer: "Start event \"Parcel arrived\", task \"Check parcel\", X \"Damaged?\", no to \"Store parcel\", yes to \"Complain\", both to the end event \"Parcel handled\". The two events after the xor became the words on the lines.",
    },
  ],
  "time-and-rework-in-numbers": [
    {
      task: "Review: waits 4 hours, work 20 minutes. 10% go back for a correction, which takes 1 hour more, without a second review. What is the average in minutes?",
      answer: "240 + 20 = 260 without a correction, 320 with it. 0.9 × 260 + 0.1 × 320 = 234 + 32 = 266 minutes.",
    },
    {
      task: "A report says that \"Check contract\" takes 3 days. The clerk says 30 minutes. How can both be right?",
      answer: "The engine measures from the moment when the task appears until it is completed. It includes waiting in the list, nights and questions by phone. Measure \"claimed\" and \"completed\" separately, and ask about hidden loops.",
    },
  ],
  "the-overview-on-one-page": [
    {
      task: "Reduce this list to at most eight steps for an overview: open mail, print, stamp date, copy, check if complete, call customer, check price, ask boss, calculate discount, write offer, print, sign, post, file.",
      answer: "For example: receive request, check request, calculate price, write offer, approve offer, send offer. Printing, stamping, copying and filing are details. Calling the customer is an exception.",
    },
    {
      task: "Which type of start fits? \"Every Monday\", \"Stock is below 20\", \"A customer calls\".",
      answer: "Clock, condition, message.",
    },
  ],
  "a-workshop-that-finds-the-causes": [
    {
      task: "Symptom: \"Guests wait 20 minutes for the bill.\" Ask why three times and write a possible chain.",
      answer: "The waiter comes late, because he goes to the till three times. That is because the till prints only at the bar. That is because there is one printer. Repair: a second printer or a mobile till. Your chain may differ, but it must end with something that can be changed.",
    },
    {
      task: "Why is a detailed drawing of today's state often not worth it before the search for causes?",
      answer: "It takes weeks, and much of it will be replaced. The overview is enough to place the causes. Make a detailed drawing if people work by it, or if a certificate asks for it.",
    },
  ],
  "from-the-overview-to-each-role": [
    {
      task: "Tom says: \"If I hear nothing for five days, I want a reminder to go to Lea.\" Who has to do that, and what do you draw?",
      answer: "The engine. On \"draw poster\" in its pool, put a non-interrupting timer of five days that leads to an automatic task \"Remind Lea\". Lea's pool gets a message event \"Reminder\", if she should react to it.",
    },
    {
      task: "In the engine's pool, there is a lane \"Customer\" with the task \"Is happy\". What is wrong?",
      answer: "The engine cannot do or know it. It can send a user task \"Say whether you are happy\", and then read the answer. Being happy belongs, if anywhere, in the customer's own pool.",
    },
  ],
  "what-can-go-wrong-at-each-step": [
    {
      task: "\"Book a flight\": the price is higher than allowed; the website is down; the traveller has changed the date meanwhile. Choose a symbol for each.",
      answer: "Price: the search worked, so a diamond \"Within the limit?\". Website: the task cannot be finished, so an error event, perhaps with a later try. New date: a message event on the edge, interrupting, that leads back to the search.",
    },
    {
      task: "Cancelling is allowed until packing begins. How do you show this without a diamond?",
      answer: "Put all steps before packing into a subprocess, with an interrupting message event \"Cancelled\" on its edge. After it is left, the event no longer has an effect.",
    },
  ],
  "decision-tables-cell-by-cell": [
    {
      task: "Regular customers are checked above 300000, new ones from 50000, and class A never. Write the lines for hit policy U.",
      answer: "`\"A\"`, `-`, no. `\"regular\"`, `> 300000`, yes. `\"regular\"`, `<= 300000`, no. `\"new\"`, `>= 50000`, yes. `\"new\"`, `< 50000`, no. Five lines, and each case fits exactly one.",
    },
    {
      task: "How many points does a payment within India at 14:00 to a new receiver get? And one abroad at 14:00 to a new one?",
      answer: "25 points. 30 + 25 = 55 points.",
    },
  ],
  "decisions-in-several-steps": [
    {
      task: "Draw in words what \"Send a technician\" needs: free, near, has the right training, has the part in the car. Which are hard, and which give points?",
      answer: "Hard: free and trained. Points: distance, and the part in the car, because it saves a second trip. Fetch free technicians of the region from the database, remove the untrained ones, give points, take the best.",
    },
    {
      task: "Marketing changed a discount from 10 to 100 on Friday evening. Which of the questions above would have helped?",
      answer: "A second person and an automatic test with a border such as \"never more than 40\" before it goes live. And a quick way back to the last version for Saturday.",
    },
  ],
  "preparing-a-drawing-for-the-engine": [
    {
      task: "Sort: \"price with tax\", \"three screens to enter an address\", \"a manager releases the invoice\", \"change a date from 31.12. to 12/31\". What belongs in the process?",
      answer: "Only the release by the manager, as a user task. The tax is a service or a decision, the screens belong to the user interface, and the date to the data layer.",
    },
    {
      task: "Write a non-functional requirement for the process \"loan\" that one can test.",
      answer: "For example: \"With 200 open tasks for each clerk, the task list appears within 2 seconds in 95 of 100 calls.\"",
    },
  ],
  "when-an-engine-pays-and-where-it-lives": [
    {
      task: "Judge with the four questions: (a) 2000 damage reports a month, (b) moving the office, (c) thesis supervision.",
      answer: "(a) Often, alike, information, many checks can be automatic: yes. (b) Once: no. (c) A few dozen, each different, much personal talk: perhaps reminders for deadlines, but no engine for the whole.",
    },
    {
      task: "You may test an engine for one week. Write three goals for it.",
      answer: "For example: it calls our customer service with our login. A new developer writes and tests a small process in two days. A process with 10000 open cases can be changed to a new version.",
    },
  ],
  "data-messages-and-tests-while-it-runs": [
    {
      task: "Which of these do you store in the case: customer number, today's stock, the price promised in the offer, the manager's decision?",
      answer: "The number, the promised price and the decision. The stock changes all the time, so ask for it when needed.",
    },
    {
      task: "Write two stories for testing \"wait for payment, but at most 7 days, then cancel\".",
      answer: "Payment after 3 days: goods are sent, and no cancellation happens, even if the clock is then set to 8 days. No payment: after 7 days the order is cancelled, and a payment on day 8 is reported to a person.",
    },
  ],
  "bringing-modelling-into-a-company": [
    {
      task: "Write a rule for naming end events, in the form: sentence, reason, good, bad.",
      answer: "\"Name an end event by the state that is reached.\" Reason: readers see how a case can turn out. Good: \"Loan refused\". Bad: \"Refuse loan\", which is work and belongs in a task, or \"End\", which says nothing.",
    },
    {
      task: "Choose the first project: (a) the complete order process of a car maker, (b) ordering pens, (c) incoming invoices, 900 a month, often paid late.",
      answer: "(c). It is relevant, countable and of medium size. (a) takes years. (b) is good for practice, but it convinces nobody.",
    },
  ],
};
