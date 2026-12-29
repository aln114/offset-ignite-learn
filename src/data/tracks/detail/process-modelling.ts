import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const processModellingLessons: Lesson[] = [
  {
    slug: "why-companies-draw-their-processes",
    title: "Why companies draw their processes",
    summary: "See what process work is for, which round it follows, who takes part, and where the standards came from.",
    level: "beginner",
    minutes: 10,
    body: [
      text("A process is all the work that begins with somebody's wish and ends when it is fulfilled. It crosses departments. A customer does not care which desk has the paper. So managing processes means looking at the whole way, from the first request to the result."),
      heading("Three reasons to begin"),
      list(
        "Improve something that exists, mostly with better software. This is the most common case.",
        "Describe what exists, for a certificate, an audit or new colleagues.",
        "Set up something new, such as a second way to sell.",
      ),
      text("Some companies begin because one process hurts now. Others want order in all of them. Both can work, but only in small steps, and each step must bring something that people notice. A plan to draw everything first and gain later usually dies before the gain."),
      heading("The round"),
      text("Every process goes through this round, at its own speed:"),
      steps(
        "Find out what happens. Where does it begin and end? What does the customer get?",
        "Describe it in a drawing of today's state.",
        "Analyse it, if there are weak points. What is the cause?",
        "Design the new state. Compare several ideas, perhaps by simulation.",
        "Put it into practice, with new rules for people, new software, or both.",
        "Watch it all the time. Small problems are corrected at once. Big ones start the round again.",
      ),
      text("A new process enters at step 4. Drawing is not one of the steps. It is the tool used in all of them."),
      text("Around the round stand the common rules: who decides, which method and which programs everybody uses."),
      heading("Who takes part"),
      list(
        "Process owner: carries the responsibility for the result, and has the budget. Often in top management.",
        "Process manager: runs it day by day, and reports to the owner.",
        "Participant: does part of the work, and usually belongs to a department with another boss. This crossing of two lines of command causes many conflicts, and no drawing solves them.",
        "Process analyst: finds out, draws and connects both worlds. The most important skill is listening, and then leaving out what the listener does not need.",
        "Process engineer: makes it run in software.",
      ),
      text("A project manager who wants quick results is seldom a patient analyst. Give the two jobs to two people if you can."),
      heading("What an engine adds"),
      code("A request for a loan, before and after", `
before  paper is copied into program A, then B; the folder travels by post;
        "Where is my request?" needs three phone calls
after   the form starts a case; the engine asks A and B itself;
        a clerk sees one task with all facts; the state is visible at once`),
      text("The engine gives tasks to people, calls programs, and measures every step on its way. People still decide what needs judgement."),
      heading("Three standards"),
      list(
        "BPMN, for processes. First published in 2004. Version 2.0 of 2011 added exact rules for running a drawing, and since 2013 it is also an ISO standard.",
        "DMN, for decisions, such as \"how much discount?\".",
        "CMMN, for cases without a fixed order. It is little used today. Many teams describe the free part inside BPMN instead.",
      ),
      text("A standard means: you can change the program and keep the drawings, new people know the symbols already, and partners understand you."),
      note("Analogy: a process drawing is like sheet music. It does not play by itself, but everyone in the orchestra can read the same thing."),
    ],
    check: {
      question: "Where in the round does a completely new process enter?",
      options: ["When finding out what happens", "When describing today's state", "When designing the new state", "When watching it"],
      answer: 2,
      why: "There is no present state to find out or describe, so work begins with the design.",
    },
  },
  {
    slug: "one-request-from-form-to-answer",
    title: "One request, from form to answer",
    summary: "Follow a complete example with a rule, a decision by a person, a time limit and a second process.",
    level: "beginner",
    minutes: 9,
    body: [
      text("A university lends cameras to students. Let us read its process once from left to right. Every later lesson looks closer at one part of it."),
      heading("The story"),
      steps(
        "A student sends a form. The start event has an envelope, because a message begins the case.",
        "The task \"Assess risk\" is a business rule task. It asks a decision table.",
        "A diamond asks \"Risk?\". There are three answers: none, some, too high.",
        "None: the system reserves the camera and sends a confirmation.",
        "Too high: the system notes the refusal and sends a friendly mail.",
        "Some: a person at the desk decides. This is a user task, and it appears in a list on their screen.",
      ),
      heading("The table behind the rule"),
      code("Assess risk, hit policy C: collect every line that fits", `
  | value of camera | open loans | late before | reason           | colour
1 | > 3000          | -          | -           | "expensive"      | yellow
2 | -               | >= 3       | -           | "many loans"     | yellow
3 | -               | -          | true        | "was late"       | yellow
4 | > 3000          | -          | true        | "late, and dear" | red`),
      text("A student who was late once and wants a camera for 3500 fits lines 1, 3 and 4. The process then takes the worst colour: red. Collecting all lines is useful, because the clerk also sees every reason."),
      heading("When the desk does not answer"),
      text("A clock sits on the edge of the task \"Decide\". Its border is dashed, so it does not stop the task. After two days, a second path begins: the head of the desk gets the task \"Speed up the decision\". The first task stays open. Who decides first?"),
      text("The clerk does. The head only pushes. If you want the head to take over, use a solid border. Then the first task disappears."),
      heading("When something is missing"),
      text("The clerk may ask for a paper, such as a letter from the teacher. The same edge has a second event for that. It starts a call activity, which has a thick border. \"Ask for documents\" is a process of its own, and the library uses it too."),
      text("Whether the clerk asks at all is up to them. So this drawing has a fixed frame with freedom inside."),
      heading("The end"),
      text("The drawing has two end events: \"Camera reserved\" and \"Request refused\". Whoever looks at it sees at once how a case can turn out."),
      note("Read every drawing in this order: start, ends, the straight way between them, and only then the exceptions."),
    ],
    check: {
      question: "Why is the border of the clock dashed?",
      options: ["The time is only an estimate", "The task goes on while the second path runs", "It is not implemented yet", "The clock belongs to another process"],
      answer: 1,
      why: "Dashed means \"does not interrupt\". A solid border would remove the open task.",
    },
  },
  {
    slug: "follow-the-token",
    title: "Follow the token",
    summary: "Use an imaginary marble to find out how long a drawing takes, when it ends and why a step runs twice.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Whoever reads drawings needs one tool: the token. Imagine a marble that starts at the first circle and rolls along the arrows. All rules about gateways are rules about marbles."),
      text("A few words first. The drawing is the model. Each real case is an instance of it, and has its own marbles. One instance can have several marbles at the same time. To find the right case for a letter that arrives, you need a number that belongs to it. This is called correlation."),
      heading("One after the other"),
      code("A bicycle workshop", `
inspect 10 min → repair gears 30 → wash 20 → hand over 5      = 65 minutes`),
      heading("At the same time"),
      text("Put a parallel gateway (+) after \"inspect\", and another before \"hand over\". The first one turns one marble into two. The second one waits until both are there and makes one again."),
      code("Now", `
inspect 10 → repair 30 and wash 20 together → hand over 5     = 45 minutes
the marble of "wash" waits 10 minutes at the second gateway`),
      text("Parallel does not mean that both must happen at the same moment. It means that neither has to wait for the other. With a single mechanic, it still takes 65 minutes."),
      heading("Puzzle 1: the wrong join"),
      text("Somebody replaces the second + with an X. What happens?"),
      text("The X lets every marble through at once. After 30 minutes, \"wash\" is finished and \"hand over\" runs, though the gears are still open. Ten minutes later, the second marble arrives, and the bicycle is handed over again."),
      heading("Puzzle 2: two ends"),
      text("After a parallel split, \"Order part\" takes 30 days and \"Write bill\" takes 2. Each has its own end. How long does the case live?"),
      text("30 days. A case lives as long as one marble is left. The first end takes only its own marble away."),
      heading("Puzzle 3: join without a split"),
      text("An X sends the marble up or down. Further on, a + joins both ways. The + waits for a marble that was never made. The case hangs for ever, and there is no error message."),
      heading("Stop all of it"),
      text("Sometimes one branch makes the other pointless. You search for a spare part in the cellar and ask three shops at the same time. Once the part is in the cellar, the calls make no sense. End that branch with a terminate event, a circle with a black disc. It removes all marbles of the case."),
      heading("Without diamonds"),
      text("Lines may also leave a task directly. Two lines out of a task mean: both, like +. Two lines into a task mean: each marble passes, like X. So a loop back into a task needs no diamond. But waiting for two marbles is not possible without a +."),
      note("Test with your finger: put it on the start and follow one case. At every +, put down one more finger. If a finger gets stuck, the drawing has a mistake."),
    ],
    check: {
      question: "After a parallel split, two branches run straight into the same task, with no gateway. What happens?",
      options: ["The task waits for both", "The task runs twice", "The second marble disappears", "The drawing is not allowed"],
      answer: 1,
      why: "Two lines into a task act like an exclusive join. Every marble starts it once.",
    },
  },
  {
    slug: "joins-that-wait-and-joins-that-do-not",
    title: "Joins that wait, and joins that do not",
    summary: "Handle \"one or more\", \"three out of four\" and \"none of them\" without a case that hangs.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("X and + are easy. The trouble begins with sentences such as \"a bell, or lights, or both\"."),
      heading("One or several"),
      text("The inclusive gateway (O) checks every line, and takes all whose condition is true. At the join, the second O waits for exactly those marbles that are on their way."),
      code("The same with X and + only", `
split +  ─ "Bell wished?"   X yes → fit bell   ─ X ─┐
         └ "Lights wished?" X yes → fit lights ─ X ─ + join`),
      text("The long version is bigger, but there is a difference: here, the customer may choose nothing. With an O, at least one line must be true, or the case stops with an error."),
      heading("Why the join is hard"),
      text("Suppose a marble waits at the O join. May it go on? Only if no other marble can still arrive. Somebody must look at the complete drawing before the join to know that. That makes trouble in three places:"),
      list(
        "For a reader, when the split is on page 1 and the join on page 10.",
        "For a person who is responsible for the next step but cannot see the other branches.",
        "For an engine, which must search all ways after each step.",
      ),
      text("So keep split and join close together, in one view. If you need them far apart, use X and +."),
      heading("A trap: too short"),
      text("\"Pasta, or rice, or salad to go with it\" as a single O looks elegant. But it now allows seven combinations, also pasta with rice. Three lines give 2 × 2 × 2 - 1 = 7. If two of them exclude each other, they need their own X."),
      heading("When nothing fits"),
      text("A marble at an X whose conditions are all false cannot move. The standard calls this an error. Draw one line as the default, with a small stroke across its beginning. It is taken only if nothing else fits. It does not mean \"the usual way\". Yes and no do not need it. Three countries do, because a fourth will come."),
      heading("Not all of them"),
      text("Four friends are asked for a restaurant. Three answers are enough. No simple join can do that: + waits for four, and X goes on three times. The complex gateway, drawn with a star, lets you write your own rule beside it: \"go on after three answers\". The fourth marble is swallowed."),
      text("The same symbol solves \"search in two shops and take the first result\". But note that the other task keeps running. If it should stop, you need another construction, such as an event that ends the subprocess."),
      text("Because few engines know the star, people often write \"Ask friends\" as one task with several instances and a rule for when it is complete."),
      heading("Conditions on the lines"),
      text("A line that leaves a task can carry a small empty diamond and a condition. This saves a gateway, but:"),
      list(
        "Several may be true. So it is an O, not an X. Two true lines mean two marbles.",
        "You cannot ask a second question after the first without a gateway.",
        "You cannot join and wait.",
      ),
      note("If two people read your diamond differently, the shorter drawing was too short."),
    ],
    check: {
      question: "An O has the lines A, B and C, each of which may be true. How many different results are possible?",
      options: ["3", "6", "7", "8"],
      answer: 2,
      why: "Every combination except \"none\", which is an error: 2 × 2 × 2 - 1.",
    },
  },
  {
    slug: "events-that-get-lost",
    title: "Events that get lost",
    summary: "Learn when a process can hear an event, why the order matters, and how two starts become one case.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Tasks are done. Events happen. An event is not a condition that you can look up later. It is a knock at the door: if nobody is at home, it is gone."),
      heading("Waiting means standing there"),
      text("A catching event in the middle of the way works only while a marble stands on it. Look at this:"),
      code("Wrong", `
send the offer → wait: signed contract → wait: deposit paid → order material`),
      text("The customer pays first and signs later. When the money comes, the marble stands at \"signed contract\", and the payment is not noticed. After signing, the marble moves on and waits for a payment that has already come. For ever."),
      text("Right: a + split, one event on each branch, and a + join. Now the process listens for both, in any order."),
      text("In a sketch for people, nobody will misunderstand the first version. In a drawing that an engine runs, it is a real error. Some engines keep early messages in a box until a marble arrives. That is helpful, but it is not part of the standard. Write it as a comment if you rely on it."),
      heading("Two starts"),
      text("Two start events that lead into an X mean: either one begins a new case."),
      text("If a case needs both \"Form arrived\" and \"Photo arrived\", many people join them with +. It looks right and never works. Each event starts its own case, and each case waits for the other half."),
      text("The standard has a special gateway for this: a circle with a plus inside a diamond, called the parallel event-based gateway. The first event starts the case. The second finds that case by its number. A simpler way that all engines know: start with the form, and wait for the photo inside the process."),
      heading("On the edge"),
      text("An event on the border of a task listens only while the task is open. After that, it is deaf. With a dashed border, it may happen many times, and each time makes a new marble."),
      heading("Message, signal, condition"),
      list(
        "Message: has an address. A letter, a call, an order at a counter.",
        "Signal: for all who care. An advertisement, a fire alarm.",
        "Condition: something becomes true, whoever caused it. \"Oven has 180 degrees\". It can only be caught.",
        "Timer: a date, an interval, or a time before or after something: \"two days before departure\". It can also only be caught.",
      ),
      text("A message that the process sends itself can be drawn as a filled envelope or as a task. Choose the task: beginners overlook that a small circle does work. For receiving, choose the event. And never draw both \"Order wood\" and \"Wood ordered\" with a filled envelope behind it, because that means ordering twice."),
      heading("The first one wins"),
      text("After ordering, the event-based gateway waits for the delivery or for \"60 minutes over\". The marble takes the way of whichever comes first, and all others are then ignored. An ordinary X cannot do that, because nothing is known yet when the marble arrives."),
      text("In BPMN 2.0, the events directly behind this gateway may have no second line leading into them. If you must return, go back to the gateway."),
      heading("Rare ones"),
      list(
        "Link: a pair of arrows, to continue on another place or page.",
        "Multiple (pentagon): one of several has happened. Parallel multiple (plus): all have. Draw the events one by one instead. More circles, but nobody has to guess.",
      ),
    ],
    check: {
      question: "A process waits first for A and then for B. B happens before A. What follows?",
      options: ["Both are remembered", "The process goes on after A", "After A, the process waits for a B that has already gone", "The engine changes the order"],
      answer: 2,
      why: "A marble hears only the event on which it stands. Wait for both in parallel.",
    },
  },
  {
    slug: "loops-lists-and-undoing",
    title: "Loops, lists and undoing",
    summary: "Repeat a step, run it for every item, and undo finished work in the right cases only.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Three little marks at the lower border of a task save many diamonds."),
      heading("Again until it fits"),
      text("A curved arrow means: repeat. Write the condition beside it: \"until all agree\". You can draw exactly the same in four ways:"),
      code("Four pictures with one meaning", `
1  the mark on the task
2  X before the task, X after it, a line back
3  X after the task only, and the line goes straight back into the task
4  a line with a condition that leaves the task and returns to it`),
      text("Choose one for your team and stay with it. For readers without training, the third is the easiest."),
      text("Normally the task runs once and then asks. If it may be done zero times, say so: \"only while boxes are left\"."),
      heading("For every item"),
      text("Three standing bars mean: once for each item, all at the same time. Three lying bars mean: one after the other."),
      text("An example with a real gain: an invoice for office material covers orders of nine people. It travels from desk to desk, and each one signs their line. If it lies half a day on each desk, that is four and a half days. If all nine get it at the same moment, it is half a day, or as long as the slowest person needs. The step is the same. Only the bars were turned."),
      heading("Undoing"),
      text("You reserved a table and bought tickets. In the evening, nobody wants to go out. Now you have to cancel whatever you did. With diamonds: \"Did we reserve a table? Did we buy tickets?\" With compensation, you attach an undo task to every task that needs one. A single throwing event \"undo\" is then enough. The engine knows what was done."),
      text("Four rules make it special:"),
      list(
        "The event works inside its own process. It is not a message to somebody else.",
        "It works only on tasks that are finished. All other events on an edge work only while the task is running.",
        "The undo task hangs on a dotted line, not on an arrow, because it is outside the normal way. It carries the rewind mark.",
        "What was not done is not undone.",
      ),
      text("The marks can be joined: rewind and arrow means \"call the travel agent until they give in\". Rewind and bars means \"tell every guest\"."),
      heading("All or nothing"),
      text("A subprocess with a double border is a transaction. Inside it, a cancel end event means: undo all finished steps, and leave by the cancel event on the edge."),
      code("A trip", `
agree on a date      undo: call off the visit
book a hotel         undo: cancel the hotel
buy a cheap flight   cannot be undone
ask for leave        the boss may say no → cancel`),
      text("If the boss says no, the money for the flight is lost. So the drawing shows a mistake in the plan: put the step that cannot be undone at the very end, after everything that can still fail. This rule is worth more than the symbol, also in programs that call several services."),
    ],
    check: {
      question: "When does a compensation event on the edge of a task have an effect?",
      options: ["While the task is running", "After the task has been finished", "If the task fails", "Always"],
      answer: 1,
      why: "Only finished work can be undone. A task that failed needs an error event.",
    },
  },
  {
    slug: "subprocesses-and-who-reacts",
    title: "Subprocesses and who reacts",
    summary: "Choose between an inner and a shared subprocess, and decide on which side a problem is handled.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A subprocess hides steps behind one box with a plus. The marble of the outer process waits at the box until all marbles inside are gone. That is all, but it has three uses: hide details, share steps, and put a fence around steps so that one event covers them all."),
      heading("Inner or shared"),
      list(
        "Embedded: lives in one process only. It sees all data around it. It has an empty start circle, never an envelope or a clock, and no pool or lanes of its own.",
        "Shared, called by an activity with a thick border: a process of its own, for many callers. It may have its own lanes and its own people in charge. It sees nothing unless you hand it over.",
      ),
      text("Handing over sounds like a detail for programmers. It is not. If the accounts office writes bills for repair, sales and rent, it must tell all three what it needs: the address, the date, what was done, the price, and the time to pay. The list of inputs is an agreement between departments."),
      heading("A fence with an alarm"),
      text("\"Choose the recipe\" and \"Cook\" stand inside a subprocess. A message on its edge says \"We are invited\". It stops both, wherever the marble is. After the meal is cooked, the invitation no longer has an effect."),
      heading("Reports from inside"),
      text("Message, clock and condition come from outside. Error, escalation and cancel come from inside: the subprocess throws, and the edge of the box catches."),
      code("The shared process \"Get the book\" in a library", `
not in print any more   → error       stops "Get the book"
takes more than 3 weeks → escalation  it goes on, but the caller should know`),
      text("The two callers react differently:"),
      list(
        "The lending desk got a wish from a reader. On the error, it writes to the reader and removes the title. On the escalation, it only sends the reader a note.",
        "The yearly restocking has no reader. On the error, it takes the title off the list. It does not care about the delay.",
      ),
      text("So \"Get the book\" reports only what happened. What it means is decided by the caller. That is why the box can be shared."),
      text("Do not use a signal for this. A signal is for everybody. And do not use a message, because a message goes to another participant."),
      heading("Inside or outside?"),
      text("An event subprocess is a box with a dotted border inside another process. It sleeps until its start event happens. It can stop its surroundings (solid circle) or run beside them (dashed circle), and even many times. An event on the edge can do the same. What is the difference?"),
      list(
        "Who does it: inside, the team of the subprocess reacts. On the edge, the caller does.",
        "Sharing: what is inside comes along with every use. On the edge, each caller decides again, which can be good or tiresome.",
        "Data: inside, it sees all data. The caller of a shared process sees only what is given back.",
      ),
      text("Errors, too, can start an event subprocess, but they always interrupt."),
      heading("No order at all"),
      text("A tilde marks an ad-hoc subprocess. Its tasks can be done in any order, many times, or not at all. \"Prepare the trip: empty the fridge, give away the keys, water the plants.\""),
      list(
        "It must contain activities.",
        "It may contain arrows, gateways, data and events in the middle, for example \"draft before review\".",
        "It may not contain a start or an end event.",
      ),
      text("It is honest when experts decide by experience. It is also a warning sign if everybody just does it differently. And few engines run it."),
      heading("Not every box the same size"),
      text("People from older methods try to give all boxes on a page the same weight. There is no such rule. \"Tie shoes\" may stand beside \"Run the sales campaign\". A box is made where hiding, sharing or a fence helps."),
    ],
    check: {
      question: "A shared subprocess finds that the delivery will be late, but goes on working. Which event tells the caller?",
      options: ["Error", "Escalation", "Terminate", "Compensation"],
      answer: 1,
      why: "An error always ends the subprocess. An escalation may leave it running, if the event on the edge does not interrupt.",
    },
  },
  {
    slug: "pools-and-the-messages-between-them",
    title: "Pools and the messages between them",
    summary: "Find out who conducts a process, when partners need their own pools, and which connections are forbidden.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("In most notations, lanes are just columns with names. In BPMN there is more behind it, and it explains many arguments about drawings."),
      heading("One conductor for each pool"),
      text("A pool has an invisible conductor. As soon as Ana has finished step 1, the conductor gives step 2 to Ben. Ana does not need to know Ben. With an engine, the engine is the conductor."),
      text("In an office without an engine, Ana brings the folder to Ben. There is no conductor, only four people who send each other something. Strictly speaking, each has a pool, and the folder is a message."),
      text("That is a lot of paper for a simple picture. So be practical:"),
      list(
        "For an overview, use one pool with lanes and forget about the conductor.",
        "As soon as a drawing should run, or people argue about who waits for whom, separate the pools.",
      ),
      heading("The rules for messages"),
      text("Allowed: a dashed line from one pool to another, which begins or ends at a task, a subprocess, a message event, or the border of a pool."),
      code("Not allowed", `
- a solid arrow that leaves the pool
- a dashed line inside one pool
- a dashed line at a gateway, or at an event that is not a message
- an event that sends and receives
- a dashed line with an arrowhead on both sides`),
      heading("Two partners"),
      text("A repair service and its customer. If you put both into one pool, \"Wait for the mechanic\" looks like a task of the same boss. Better:"),
      code("Collaboration", `
customer   report fault ─────┐            ┌─> let mechanic in → pay → end
                          fault message   │            │
service    start (fault) → plan visit → drive there → repair → end`),
      text("Now you see two things that were hidden. The customer's question \"When do you come?\" ends at the border of the service's pool, because it changes nothing in its process. And \"pay\" was missing on the customer's side, though the mechanic waits for the money. A line that finds no partner shows a gap."),
      heading("Closed pools"),
      text("Often you do not know the inside of the other side, or it is none of your business. Then draw a closed pool: a bar with a name. Only the messages remain visible, and they are the agreement between you. If you close both, you see what is exchanged, but no longer when or under which condition."),
      heading("Many partners"),
      text("Three bars at the bottom of a pool mean: there are several of them. A broker asks five insurers. \"Get an offer\" has three bars too, and the messages of each go to another insurer."),
      text("The same thought finds errors. One job is advertised, 40 people apply, and one is hired. In a single pool with a lane for the applicant, the picture says that every application is hired. With pools, there is one case \"Job\", and there are 40 cases \"Application\". Whenever two things have different numbers, they are different processes."),
      heading("Lanes"),
      list(
        "A lane can be a post, a role, a department or a program. Do not mix these in one drawing.",
        "Lanes can lie inside other lanes.",
        "A task, event or gateway stands in exactly one lane. If three people eat together, draw three tasks, and a dashed frame around them if they do it together. If several share one task, put it in the lane of the person who answers for the result.",
        "In version 2.0 there is no line between the name of a lane and its content. Some programs draw it all the same.",
      ),
    ],
    check: {
      question: "Which line may end at the border of a closed pool?",
      options: ["The solid arrow", "The dashed message line", "Both", "Neither"],
      answer: 1,
      why: "The solid arrow never leaves its own pool. What the message does inside stays hidden.",
    },
  },
  {
    slug: "data-notes-and-other-notations",
    title: "Data, notes and other notations",
    summary: "Show documents and their states, and translate older drawings into BPMN without surprises.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("The arrows say what comes next. They do not say what is passed on. BPMN gives data its own symbols, but they never control the way."),
      heading("Papers and stores"),
      list(
        "A sheet: a data object. It can be a file, a form or a phone note. It lives as long as the case.",
        "Its state stands in square brackets: \"Contract [draft]\", \"Contract [checked]\", \"Contract [signed]\". Three sheets with the same name are one contract at three moments.",
        "A white arrow on the sheet: input of the whole process. A black arrow: its result.",
        "Three bars on the sheet: a list. If a list goes into a task with three bars, the task runs once for each entry.",
        "A cylinder: a store that outlives the case, such as a customer file.",
      ),
      text("Dotted lines connect them. If a sheet only goes from one task to the next, hang it on the solid arrow between the two. That is shorter and means the same."),
      code("Two lines that look alike", `
message       dashed, small circle at the beginning, closed white arrowhead
association   dotted, nothing at the beginning, open arrowhead or none`),
      heading("Notes, frames and own symbols"),
      text("A bracket holds text: times, a law, an explanation. A dashed frame groups things, even across pools: \"All of this happens in the cellar\". It has no effect on the way. Beginners take the frame for a subprocess, so introduce it late."),
      text("You may invent symbols, as long as they hang on a dotted line and not on an arrow. Useful ones: a small box for a program in use, a red triangle for a legal risk."),
      heading("Who talks to whom"),
      text("Two rare types of drawing show only the exchange:"),
      list(
        "Conversation: partners as boxes, joined by hexagons. One hexagon stands for all messages about one matter. For a first overview of many partners.",
        "Choreography: a flow of boxes, each with two names. The white name sends, the grey one receives. It shows the order of messages, but not what somebody does alone.",
      ),
      text("You will seldom find them in projects. Few people can read them, and each new kind of drawing costs patience."),
      heading("From an EPC"),
      text("An event-driven process chain has functions (rounded boxes), events (hexagons) and connectors."),
      steps(
        "Functions become tasks.",
        "The first and last events become start and end events.",
        "Events after a connector become the words on the lines of an X.",
        "Leave out trivial events such as \"Address was checked\". Keep one as a milestone only if somebody asks for it.",
        "Units and roles beside a function become lanes. Programs become your own symbol or a note.",
        "A connector that only joins \"xor\" lines can disappear if they lead into a task.",
      ),
      text("An EPC cannot tell a question about data from waiting for an event. So ask at every connector: does somebody know the answer now, or do we wait for it?"),
      heading("From a UML activity diagram"),
      steps(
        "Actions become tasks, and partitions become lanes.",
        "A bar that splits or joins becomes +, a diamond becomes X.",
        "Receiving a signal becomes a message event.",
        "A dashed region that can be interrupted becomes a subprocess with an event on its edge. An inner subprocess cannot have lanes, so if the region covers several, you must use a shared one or add the event in another way.",
        "A final node ends everything, so in theory it is a terminate event. If only one marble is left there, an ordinary end is clearer.",
      ),
      heading("From a plan with steps in a column"),
      text("Offices often write steps from top to bottom, with the doer inside each box and the correction loop beside it. Move the doers into lanes. A pause such as \"2 hours\" becomes a clock, but only if the pause is wanted by the process. If people are just busy, it is waiting time, and it belongs in the key figures."),
      note("Do not translate a drawing symbol by symbol and stop there. Old drawings hide questions that BPMN makes you ask. Those questions are the gain."),
    ],
    check: {
      question: "What does a black arrow on a sheet of paper mean?",
      options: ["The document was sent", "The document is a result of the whole process", "The document is an input", "The document is a list"],
      answer: 1,
      why: "White arrow: input of the process. Black arrow: output.",
    },
  },
  {
    slug: "time-and-rework-in-numbers",
    title: "Time and rework in numbers",
    summary: "Write times into a drawing, calculate the average case, and know what an engine cannot measure.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A drawing with numbers answers questions that a drawing alone cannot. You need only a pencil."),
      heading("Three times"),
      list(
        "Waiting time: the case lies there.",
        "Working time: somebody has it in their hands.",
        "Cycle time: both together, from start to end.",
      ),
      heading("The average case"),
      code("A request for a parking permit", `
check             waits 60 min, work 10
20% refused       write a letter      waits  0, work  5
80% accepted      print and book      waits 30, work 15

refused    60 + 10 +  0 +  5 =  75 minutes
accepted   60 + 10 + 30 + 15 = 115 minutes
average    0.2 × 75 + 0.8 × 115 = 107 minutes`),
      text("Write the times beside the tasks, the percentages on the lines, and the sums at the end events. Then ask: what if checking began at once? The average drops by 60. What if printing took half the time? By 6. Now everybody knows where to begin."),
      heading("Right the first time"),
      text("The share of cases that go through without correction is the first pass yield. Take a workshop that builds in 30 minutes, checks in 10 and hands over in 5. One in four has a fault, which costs 25 minutes."),
      code("Numbers", `
without a fault   30 + 10 + 5       = 45 minutes
with one fault    30 + 10 + 25 + 5  = 70 minutes
average           0.75 × 45 + 0.25 × 70 = 51.25 minutes`),
      text("This assumes that everything is right after one correction. If the piece is checked again, and again one in four fails, there are on average 0.25 / 0.75 = one third corrections for each piece, each with 25 + 10 minutes. The average is then 45 + 11.7 = 56.7 minutes."),
      text("The straight line of a drawing without any trouble is called the happy path. The first pass yield tells you how many cases are really so happy."),
      heading("What the engine sees"),
      text("An engine writes down when each task begins and ends, without any stopwatch. But it sees only what goes through it."),
      text("Mina has the task \"Write the description\". Something is unclear, so she phones the requester and waits for a call back until the next day. For the engine, she wrote for 26 hours. You have three choices:"),
      steps(
        "Accept it. You know that this one number is too high.",
        "Ask how often and how long, and write an estimate beside it.",
        "Turn the question into a task of the engine. Then it is measured. But people will go on using the phone, because it is quicker, and then your numbers are wrong in a new way.",
      ),
      text("So before you complain about a slow team, look at whether the drawing has a hidden loop inside a task."),
      heading("Who is to blame?"),
      text("When two departments blame each other for delays, do not look for the guilty one in a meeting. Agree that waiting is the problem, and let the new process record when a case arrives and when it leaves. Facts are quieter than people."),
    ],
    check: {
      question: "70% of cases take 20 minutes and the rest 60. What is the average?",
      options: ["40 minutes", "32 minutes", "24 minutes", "48 minutes"],
      answer: 1,
      why: "0.7 × 20 + 0.3 × 60 = 14 + 18 = 32.",
    },
  },
  {
    slug: "the-overview-on-one-page",
    title: "The overview on one page",
    summary: "Draw a process so that a busy manager understands it in one minute, and decide what to leave out.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Before anyone argues about details, everybody needs the same picture of the whole. This drawing is for the owner, the manager and new colleagues. It must be readable without a course."),
      heading("When you need it"),
      list(
        "To settle where the process begins and ends, and who is responsible.",
        "To find out which people, programs and other processes it touches.",
        "To write down numbers and known weak points.",
        "To show a rough idea of the new state.",
      ),
      heading("Size"),
      text("One page. No more than about ten tasks, events and gateways, and no more than eight notes, sheets and other extras. A manager's eye gives you a minute."),
      text("A table of all processes of a company is something else. It is a map, and it is drawn in another way, not in BPMN."),
      heading("Correct shapes, loose meaning"),
      text("Use the symbols correctly, or the first expert in the room will talk about nothing else. But the story may be simplified. One example is hiring:"),
      code("The overview", `
department:   job is free → report it
personnel:                              advertise → ........ check → hire
applicant:                                          apply`),
      text("Taken strictly, it is wrong. It looks as if one person applies and gets the job. The applicant is not conducted by the company. The department also takes part in checking. The head of personnel nods all the same: \"Yes, that is how we do it.\" That is the purpose. You will correct it in the next, more exact drawing."),
      text("Do not repair the overview with three pools and message lines. You would lose the person for whom you drew it. The exception is a customer from outside. Show them as a closed pool above, with \"order\" going in and \"goods\" coming out."),
      heading("Which symbols"),
      code("Overview                     Leave out", `
tasks, subprocesses          types of task (person, service, script)
a loop mark                  other marks
X and + to split, + to join  O, the star, conditions on lines
start, end, milestones       events on edges, event-based gateways
message, clock, condition    signal, error, undo and the rest
notes, sheets, own symbols   several open pools`),
      text("Some details:"),
      list(
        "Give every start a type. Is it a message, a time or a condition? If you cannot say, perhaps the process begins earlier than you thought.",
        "An empty circle in the middle is a milestone: \"Job advertised\". Owners like to measure between milestones.",
        "Let lines run into a task without an X. For newcomers that is clearer.",
        "Hang a sheet on an arrow to show how something is passed on: \"Notice (mail)\".",
        "Show only the good case. Several starts are the one reason for a diamond.",
      ),
      heading("Names"),
      text("Tasks: verb and object, \"Report job\". Subprocesses: a noun, \"Selection of applicants\". So people see the difference, and can say in a meeting: \"The selection takes too long.\""),
      heading("Layers"),
      text("Milestones, sheets and programs in one picture are too much for most readers. If your program can show and hide them, use it: today the version with programs for the technicians, tomorrow without. Hiding extras is easy, because they hang on dotted lines. Hiding steps leaves holes in the arrows."),
    ],
    check: {
      question: "Your overview shows one applicant who is always hired. What do you do?",
      options: ["Add pools, messages and three bars", "Leave it, and make it exact in the detailed drawing", "Delete the applicant", "Add a note about probability"],
      answer: 1,
      why: "The overview has to be understood quickly. Correct meaning belongs in the next drawing.",
    },
  },
  {
    slug: "a-workshop-that-finds-the-causes",
    title: "A workshop that finds the causes",
    summary: "Lead the first two meetings about a process: one to draw it, one to find out why it hurts.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Asking people one by one is calm but slow, and each tells another story. A workshop brings the stories together. People who drew the picture themselves also defend it later. It has its dangers: details, special cases and old quarrels."),
      heading("Meeting 1: the picture"),
      text("Draw two boxes, and someone will say: \"But not for foreign customers!\" Another: \"Since March we do that differently.\" After an hour you have half a process and a headache. Rules help. Say them at the beginning, and write them on the wall:"),
      steps(
        "We go from the start to the end in one go. Nothing is deepened before we are at the end.",
        "At most eight steps.",
        "Only the normal case. Exceptions go on a list.",
        "We draw who normally does it, not who stood in last summer.",
        "We draw how it is, not how it should be. Weak points and ideas go on a second list.",
      ),
      text("In 30 to 45 minutes you have a complete picture. It is rough, and every such picture is incomplete. The question is only whether it is useful. The lists are treated later, so nobody feels ignored."),
      heading("No computer at first"),
      text("With a program, only one person draws, and everybody else watches the mouse. A neat screen also looks finished, so people hold back their criticism. Take cards:"),
      list(
        "Large ones for tasks, small ones for events and diamonds. Laminated cards with magnets can be written on and wiped.",
        "Lay and move cards. Everyone may touch them.",
        "Draw lines, lanes and pools last. Once lines are there, moving is a pain.",
        "Put the result into the program afterwards, and send it to everybody the same day.",
      ),
      heading("Meeting 2: the causes"),
      text("Invite three sides: the manager, the people who do the work, and the customer of the process. The customer may be a colleague from another department. Hang up the picture. Then listen."),
      steps(
        "Collect the symptoms on red cards. \"It takes too long.\" \"Nobody knows where a case is.\" \"It is too complicated.\"",
        "For each one, ask why, and put that card below. Then ask again.",
        "Put each cause beside the step where it arises.",
        "Mark what nobody can prove with a question mark.",
      ),
      code("A chain of causes", `
takes too long
 ├─ too much typing by hand
 │   ├─ notice is copied to the website, then to three portals
 │   └─ letters are sorted by a person
 ├─ too many questions back
 │   └─ the notice is incomplete
 │       └─ the form does not say what must be filled in
 └─ ? cases lie around          (each side blames the other)`),
      text("Notice how the third level turns a complaint into something you can repair: a form with mandatory fields."),
      heading("When it gets hot"),
      text("\"Your people let it lie for days!\" \"Because you never answer!\" You will not find the truth here. Write: \"Cases lie around, reason open.\" Make measuring it one of the goals. Then go on."),
      heading("From causes to goals"),
      text("For the example: less typing by hand, fewer questions back, the state of every case visible, waiting times recorded. Four goals, and each comes from a chain on the wall. Only now is it time to speak about software. Sometimes a better form is enough."),
      note("You are the guest of the people who do the work. Every \"Why do you do it so stupidly?\" costs you ten honest answers."),
    ],
    check: {
      question: "Somebody says in the first meeting: \"We should automate this step.\" What do you do?",
      options: ["Discuss it at once", "Ignore it", "Write it on the list of ideas, and go on to the end of the process", "Add it to the picture"],
      answer: 2,
      why: "The first meeting shows how it is today, from start to end. The list keeps the idea safe.",
    },
  },
  {
    slug: "from-the-overview-to-each-role",
    title: "From the overview to each role",
    summary: "Turn one simple picture into exact processes for every person and for the engine, and show each reader only their own.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The overview is agreed. Now the drawing has to be exact, because people will work by it and an engine may run it. Three readers ask three questions:"),
      code("Who needs which view", `
participant   How do I do my work?      only their own pool
analyst       How is the work done?     all pools and messages
engineer      What must the engine do?  the engine's pool`),
      text("The answer is not three unrelated drawings. It is one drawing with several pools, of which each reader sees a part."),
      text("Do not try to refine the overview by adding details to it. Its meaning was loose. Begin a new drawing and keep the old one as it is. It hardly ever changes, and the detailed one often does."),
      heading("Step 1: lanes become pools"),
      text("Our example: a club wants to print a poster. The board member Tom orders it, the designer Lea makes it."),
      text("Ask both, one at a time."),
      text("Tom: \"I send my wish. Then I wait for a draft. I look at it, and either I ask for a change or I release it. Sometimes Lea has questions, so I answer them.\""),
      code("Tom's pool", `
start → send wish → ◇ first event?
                     ├─ question came → answer it ──────────┐ back to ◇
                     └─ draft came → look at it → X "Good?" │
                                        no  → ask for a change ─ back to ◇
                                        yes → release it → end "Poster released"`),
      text("Lea: \"A wish arrives. If it is unclear, I ask. Then I draw, send the draft and wait for a release or a change.\""),
      text("Each story is simple. Put side by side and joined by messages, they fill a page, and neither Tom nor Lea would like to read that. So Tom gets his pool, with Lea as a closed bar, and the reverse for Lea. Only the analyst sees all."),
      text("What must they know to read it? An event in the middle, the difference between \"somebody answers a question\" (X) and \"something happens\" (pentagon), and that dashed lines are messages. Half an hour and a sheet with the symbols are enough."),
      heading("Step 2: the engine joins in"),
      text("Now think of the engine as a third person who carries messages. Ask again: what do you want from it?"),
      text("Tom: \"I fill in a form in the portal. The draft should appear in my list there. When it is printed, a mail is enough.\""),
      text("Divide Tom's pool into two lanes, \"Portal\" and \"Other\". In \"Portal\" are the form, \"look at the draft\" and its two results. In \"Other\" are the answers to Lea's questions, which still go by phone, and the last mail."),
      text("In this view, a message event in the portal lane means \"a task appears in my list\". A task with a message going out means \"I press the button\"."),
      heading("Step 3: the engine's own pool"),
      text("The process of the engine now follows almost by itself. It has a lane for each kind of user, with user tasks, and a lane \"Automatic\" for calls and scripts."),
      code("The engine's pool", `
Lea        draw poster ──────────┐            ┌─ change poster ─┐
Tom                         look at draft → X "Good?"           └─ back to "look"
                                               yes
Automatic                               send to printer → mail to both → end`),
      heading("Who decides?"),
      text("Look at the diamonds. Lea decides whether she needs to ask. That diamond stands in her pool. The engine never hears of it. Tom decides whether the draft is good. The diamond in his pool is his thinking. The diamond in the engine's pool only reads which button he pressed."),
      text("Most trouble on the way from a business drawing to a running one comes from mixing these two. Somebody puts \"Is everything clear?\" into the engine's process, and the developer asks: \"How should the server know?\" The rule is: a diamond belongs in the pool of the one who decides."),
      heading("Check it"),
      list(
        "Does every message have a sender and a receiver?",
        "Can every person tell their story with their own pool?",
        "What happens if nobody answers? If no draft is ever good? Write such questions into empty tasks named \"To be clarified\", and go through them with both.",
      ),
      note("Some programs can open and close pools. Then one file serves everybody, and nothing is drawn twice."),
    ],
    check: {
      question: "\"Is the wish clear?\" is decided by Lea in her head. Where does this diamond belong?",
      options: ["In the engine's pool", "In Lea's pool", "In Tom's pool", "In all three"],
      answer: 1,
      why: "The one who decides owns the diamond. The engine only sees that Lea's task is open longer.",
    },
  },
  {
    slug: "what-can-go-wrong-at-each-step",
    title: "What can go wrong at each step",
    summary: "Search for problems from the end, and choose between a diamond, an error event and a flexible path.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Every drawing starts with the happy path. The value for daily work is in the rest. But \"anything can happen\" is no plan. Go through it in order."),
      heading("From the end to the start"),
      text("Take the process: receive an order, check that it is complete, check credit, find a delivery date, send a confirmation. Start with the result and ask at each step: why could we not get here? Take only what will really happen."),
      code("Six problems, two kinds", `
the order is incomplete             result is "no"        diamond
the handwriting cannot be read      result is "no"        diamond: it counts as incomplete
the credit is too low               result is "no"        diamond
the customer number does not exist  cannot be done        error event
the product is not made any more    cannot be done        error event
the address refuses the mail        cannot be done        error event, then find the address and try again`),
      heading("The rule"),
      text("Can the task be finished, but with an answer nobody likes? Put a diamond behind it. Can it not be finished at all? Put an error event on its edge. \"Check credit\" with the answer \"bad\" worked perfectly. \"Check credit\" without a customer number did not."),
      heading("Why not diamonds for everything?"),
      list(
        "When people describe a process, they think of checks and their answers. Later, a developer asks: \"And if this number does not exist?\" Those questions find their place on the edges, and nobody has to rebuild the middle.",
        "Often the answer leads to a new check further forward. If you check the stock first, the error at \"find a date\" disappears.",
        "An error event on a whole subprocess is a net for everything you did not think of.",
        "Diamonds also separate good cases, such as shoes and hats. In a drawing with diamonds only, nobody sees which way is the bad one.",
      ),
      heading("Let a case be changed on its way"),
      text("Customers do not wait politely until your process is ready. Four patterns help:"),
      steps(
        "Something changes. While \"Check the customer\" runs for days, the order is changed. Put a non-interrupting condition event on the edge, which starts \"Check the change\" beside it.",
        "The customer wants to cancel. Do not simply stop, because the product may be half finished. Use an event subprocess with a dashed message start: \"Can we still cancel?\". If no, tell the customer, and the order goes on undisturbed. If yes, adapt the plan and end with an error event. A second event subprocess, with a solid error start, catches it and ends the order.",
        "\"Where is my order?\" An event subprocess answers while the rest runs. It may also run every seven days by itself. For a plain question about the state, though, a small service that asks the engine is better than another path in the drawing.",
        "Somebody wants to start something extra, such as customs papers. This also is an event subprocess, started by an employee.",
      ),
      heading("White spots"),
      text("Some parts cannot be drawn. Either nobody knows yet how it is done, or people do it well from experience. Both are fine, if you say so. Draw an ad-hoc subprocess with the tasks that may occur, and go on. The first kind is a question to answer later. The second can stay."),
      text("The more exactly you prescribe, the less room people have. An assembly line is one end of the scale. Ask at every rule whom it helps."),
    ],
    check: {
      question: "\"Find the shelf\" is started, but the article number does not exist. What do you draw?",
      options: ["A diamond after the task", "An error event on the edge of the task", "A terminate event", "A signal"],
      answer: 1,
      why: "The task cannot be finished, so there is no result that a diamond could read.",
    },
  },
  {
    slug: "decision-tables-cell-by-cell",
    title: "Decision tables, cell by cell",
    summary: "Build a DMN table step by step, use ranges, dates and \"not\", and choose the hit policy with care.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A credit check depends on the kind of customer and the size of the order. Drawn with diamonds, it needs three, and nine lines. With one more customer type, somebody has to move half the page. And the offer department needs the same rule, so it is drawn twice."),
      text("There are two kinds of decision here:"),
      list(
        "Business decision: does this customer need a check? It may be as complicated as it likes. It belongs in a table.",
        "Routing decision: check, yes or no? It has as many answers as there are lines. It belongs at a diamond.",
      ),
      text("DMN is meant for decisions that are made every day: may this customer have this product, is the form complete, does this payment look strange, how much is the postage, who gets this task, what do we offer next. \"Should we open a shop in Rome?\" is made once, so a table does not help."),
      heading("The first table"),
      code("Which bicycle do we lend?", `
U | height     | tour
  | (cm)       |              | bicycle
1 | < 150      | -            | "small"
2 | >= 150     | "city"       | "city"
3 | >= 150     | "forest"     | "mountain"`),
      list(
        "Columns on the left are joined by \"and\". A dash means: does not matter.",
        "Commas inside a cell mean \"or\": `\"city\", \"lake\"`.",
        "Several result columns are allowed, such as bicycle and helmet.",
        "Cells with the same content below each other can be joined into one. That is only for the eyes.",
      ),
      text("Behind the heading \"height\" stands an input expression, such as `customer.height`. The heading of a result is the name under which the process gets it. In input cells, the standard wants plain tests, not calculations. In result cells, calculations are allowed. Some products allow more than that."),
      heading("What can stand in a cell"),
      code("FEEL, the language of the cells", `
"forest"                       text needs quotation marks
true   42   1.5                yes or no, numbers
< 150   >= 9                   comparison
[6..8]                         from 6 to 8, both included
(5..9)   ]5..9[                the ends are not included
2, 3, 5, [7..9]                any of these
not("city", "lake")            neither of the two
date("2027-12-31")             a day; without date() it is only text
duration("P1DT2H")             one day and two hours`),
      text("Three traps:"),
      list(
        "`summer` without quotation marks is a variable called summer. `\"summer\"` is a word.",
        "`not(\"city\"), not(\"lake\")` is always true, because everything is either not the one or not the other. Put both into one `not(...)`.",
        "You cannot join two tests in one cell by \"and\". Use a range, or a second column with the same input.",
      ),
      text("Outside of tables, FEEL can do more: `if guests > 20 and season = \"winter\" then \"hall\" else \"garden\"`. There, \"and\" is allowed."),
      heading("Which lines count"),
      text("The letter in the corner is the hit policy. Take the wish \"on New Year's Eve there is always fondue\"."),
      list(
        "U, unique: one line at most may fit. Then \"winter → stew\" must say \"but not on 31 December\". Every exception makes other lines longer. Good for discounts, or who is responsible.",
        "F, first: the exception goes to the top, the general rule below. Short, but nobody may sort the lines. Good for credit, with the clear cases on top.",
        "P, priority: the result column has an order, such as \"exception\" before \"normal\". The highest wins, and the order of lines does not matter. Good for \"the worst risk counts\". Harder to see which line beats which.",
        "A, any: several lines may fit, if all say the same.",
        "C, collect: a list of all results in no fixed order. For all reasons, all drinks, all mistakes in a form.",
        "`C+` adds them, `C<` takes the smallest, `C>` the largest, `C#` counts.",
        "R, rule order, gives the list in the order of the lines. O, output order, gives it by priority.",
      ),
      heading("Points"),
      code("Is this an unusual payment?  C+", `
  | country        | hour      | new receiver | points
1 | not("IN")      | -         | -            | 30
2 | -              | [0..5]    | -            | 20
3 | -              | -         | true         | 25
4 | -              | -         | false        | -10`),
      text("A payment abroad at 3 at night to a known receiver gets 30 + 20 - 10 = 40. A second, tiny decision says from how many points a person looks at it. So the limit can change without touching the points."),
      note("Write the letter in the corner even if it is U. Otherwise the reader must guess."),
    ],
    check: {
      question: "What does the cell `not(\"a\"), not(\"b\")` accept?",
      options: ["Neither a nor b", "Everything", "Only a and b", "Nothing"],
      answer: 1,
      why: "A comma means \"or\". Every value is either not a or not b.",
    },
  },
  {
    slug: "decisions-in-several-steps",
    title: "Decisions in several steps",
    summary: "Split a big decision, put its parts in order, and change rules in production without fear.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A table with twelve columns is a sign that several decisions are hiding in one."),
      heading("Which decision needs which"),
      text("In a requirements diagram, a rectangle is a decision, a rounded shape is an input, and an arrow points from what is needed to the one that needs it."),
      code("Drinks for a party", `
season, guests                      ─→ meal ──────────┐
children there?, someone never drinks ─→ no alcohol? ─┴→ drinks`),
      text("\"No alcohol?\" was first a column in the table \"drinks\". As its own decision it can grow, for example with \"it is lunch time\", and nobody touches the drinks. The dessert can use it too."),
      text("Behind each rectangle is a table or an expression. In a meeting, write two or three example lines for each. People argue about examples much better than about boxes. Not every input must be drawn. \"Order\" can stand for ten values."),
      heading("When the order matters"),
      text("\"When and where do we have the party?\" looks like one diagram. But a table cannot hold all dates of a year. And you need the weather only for the one day you choose. The diagram does not say what is done first. For that, draw a small process:"),
      steps(
        "A script lists all Saturdays in May and June.",
        "A rule task with three bars gives points to each date: holidays, other parties nearby, a football match.",
        "A script picks the best.",
        "A service asks for the weather on that day only.",
        "A rule task chooses: garden, balcony or hall.",
      ),
      text("This is a decision flow. Keep it as a process of its own, and call it from one box of the real process. Otherwise you mix \"how do we choose\" with \"what do we do\", and that is what we wanted to avoid."),
      heading("The funnel"),
      text("Many choices have the same form: a supplier, a technician, a flat."),
      code("From many to one", `
1 say what you look for          by hand, or a small table
2 fetch what fits                SQL, never a table: it may be millions
3 throw out what is not allowed  a table with hard rules
4 give points to the rest        a table, C+
5 take one                       usually the most points; in some tenders the second cheapest`),
      heading("The life of a decision"),
      steps(
        "Find out: talk, read, look at real cases.",
        "Analyse: draw what needs what, and write example lines early. Ask for every input: do we have it at that moment? Wishes often die here, and it is good that they die now. \"How angry is the customer?\" is a fine column if you know it.",
        "Design: fix the columns, and collect test cases, best in a sheet that the experts can read.",
        "Write all lines. The experts do this, or at least sign it. It is their decision.",
        "Test: single cases, borders, and last year's real cases.",
        "Bring it into production.",
        "Use it, watch it, and begin again when it no longer fits.",
      ),
      heading("Changing it live"),
      text("Lines are easy to change, columns are hard, because a new column needs a new value from somewhere. Many engines let you change lines with a button, at once, without a release. Before you press it, answer:"),
      list(
        "Who may press it? Does a second person look at it?",
        "Which tests run before?",
        "What happens to cases that are open?",
        "How do you go back in one minute?",
        "Can you say in a year which version decided?",
      ),
      heading("A condition that somebody watches"),
      text("\"As soon as the stock is low, order.\" Who notices? Not the process, because it does not exist yet. Something must look at the rule again and again, for example every minute or after each sale, and then start the process. In an office without software it is the same: somebody must have the job to notice. A rule that nobody watches is a wish."),
    ],
    check: {
      question: "Why is step 2 of the funnel not done with a decision table?",
      options: ["Tables cannot compare numbers", "Checking every row of a large set one by one is slow, and a database is made for it", "The standard forbids it", "Tables can only be used once"],
      answer: 1,
      why: "Let the database narrow it down. Then the table judges what is left.",
    },
  },
  {
    slug: "preparing-a-drawing-for-the-engine",
    title: "Preparing a drawing for the engine",
    summary: "Add what a running process needs, and decide what stays outside the drawing.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The engine's pool is drawn and agreed. It still cannot run. What is missing is mostly invisible in the picture."),
      heading("Beside the drawing"),
      text("Do not write everything into the drawing. Link it from the right place, so the process becomes the table of contents of all requirements."),
      code("What is written where", `
what it must do     calls, steps, calculations   at the task      stories, acceptance tests
how well            answer time, load, rights    at the pool      text with numbers
screens             fields, buttons, mails       at the task      sketches
data                fields, limits, formats      at the data      class or table diagram
rules               checks, calculations         at the task      decision tables`),
      text("The pools of the people help with the screens. If Tom's pool has \"release\" and \"ask for a change\", his screen needs these two buttons and a field for the change."),
      heading("Inside the file"),
      list(
        "Data: the variables with their types. The standard thinks of XML first, but most engines use Java or JSON types.",
        "Conditions: each line at a diamond needs an expression that the engine can calculate. The standard names XPath as default. Engines use their own, such as Java or FEEL.",
        "Calls: which service, with which values, and where the answer goes.",
        "Tasks for people: which group, which form, which deadline.",
        "Errors: what each error is called, and how often to try again.",
      ),
      heading("Which kind of call?"),
      list(
        "The answer comes at once: one service task. The marble waits in it.",
        "The answer comes later: send something, then wait for a message with a second task or event. The first call only confirms that the wish has arrived.",
        "The engine does it itself: a script. For a small change to data, not for a program.",
      ),
      heading("What stays outside"),
      list(
        "Calculations. Put them into a service and call it.",
        "Rules. A business rule task calls the decision.",
        "The order of screens inside one task. \"Next, next, back, finish\" is the business of the user interface. For the process, it is one task. If you draw it all the same, use a separate pool, or at least a subprocess.",
        "Converting data from one format to another. Do it in a service, or in the layer between systems.",
        "\"Where is my order?\" That is a question to the engine, not a step of the order.",
      ),
      text("Too much detail is the most common mistake after buying an engine. Everything is suddenly a box. Then the experts no longer understand it, and developers find it harder than code. Ask at each box: would somebody from the business miss it?"),
      heading("What decides where a thing goes"),
      list(
        "The engine: some can call Java directly, some only web services.",
        "What exists: if a nightly scheduler is already there, let it start the process.",
        "The team: people who write Java every day are quicker in Java.",
      ),
      heading("Without an engine"),
      text("You can also program the process by hand. Then the drawings are part of the specification. Each thing that a user does with the system, such as \"log in\" or \"find an article\", becomes a use case. In the user's process, it appears as a subprocess, and in another role's process again. Between them, the user decides what comes next. Nobody waits, reminds or measures. If you find that you need these three things, you are about to build an engine."),
      code("Log in, as two pools", `
user     enter name and password ─┐           ┌─ ◇ welcome page → end "logged in"
                                  ▼           │    error text   → end "refused"
system   start → look up user → X "Found?" ───┘`),
      heading("The way there"),
      steps(
        "Agree on the processes of the people.",
        "Choose the engine and the language.",
        "Make the engine's pool exact, together: analyst and engineer at one table.",
        "Each question that comes up goes back into the drawing, not into a mail.",
        "Test it like any other software.",
      ),
    ],
    check: {
      question: "A supplier answers a request after two days. How do you draw the call?",
      options: ["One service task that waits for two days", "Send the request, then wait for the message with the answer", "A script that asks every minute", "A user task"],
      answer: 1,
      why: "A service task is meant for answers that come at once. The process should rest while it waits, and hold no connection open.",
    },
  },
  {
    slug: "when-an-engine-pays-and-where-it-lives",
    title: "When an engine pays, and where it lives",
    summary: "Judge whether to use an engine, cut a process at the borders of services, and avoid three expensive promises.",
    level: "advanced",
    minutes: 12,
    body: [
      text("An engine does not do the work. It controls who does it next, keeps the state safe in a database, and writes down what happened. When is that worth the effort?"),
      heading("Four questions about the process"),
      list(
        "Does it run often? Ten times a year does not pay back the development.",
        "Does it mostly run the same way? If each case is different, look at cases and checklists.",
        "Is it about information? Letters, data and decisions suit a computer. Moving stones does not.",
        "Can steps run without people? The more, the bigger the gain.",
      ),
      heading("What you get"),
      list(
        "You can see it. The drawing is what runs. No archaeology in old code to find out what the program does. For an audit you can show both the rule and the proof.",
        "You can change it. Not by pressing a button, but you see beforehand which steps are affected.",
        "It is reliable. Deadlines are watched, old cases finish with the old version, and new ones begin with the new one. \"Where is it?\" is answered at once.",
      ),
      text("You could write all this yourself. You could also write your own database."),
      text("For decisions, an engine for rules adds three things: experts can read the rule, it can change without a release, and each answer can be explained: \"refused because of rule 7\". Write a rule as if a second department wanted to use it tomorrow. If \"Check credit\" talks about step 4 of your process, only you can use it."),
      heading("One engine in the middle?"),
      text("In the past, a company bought one big engine, and all processes ran there. Today, systems are split into services, each with one team. A process that reaches into the inside of five services has no owner. Whoever wants to change it must ask five teams. This is a process monolith."),
      code("Selling a ticket", `
wrong   one drawing: seat, price, three attempts at payment, cancel after 14 days, print, post
right   ticket service:   choose seat → ask for payment → wait: paid or failed → send ticket
        payment service:  try card → try again → remind → tell: paid or failed`),
      text("The ticket service does not know how often the card is tried. It only waits for the answer, with a time limit. Each service has its own small process, and, if it wants, its own light engine inside. From outside, nobody sees whether there is one."),
      text("Drawing the complete way once, in a workshop, is still useful. You find the borders by it. Then cut it up, and do not maintain the big one. If you have one team and one application, one drawing is quite all right."),
      heading("Promise 1: \"No developers needed\""),
      text("Tools promise that experts click the whole application together. In practice, the forms and helpers become so complicated that experts give up. Then developers take over, and find:"),
      list(
        "What they know does not count. They must learn this product, again and again.",
        "Tests, version control and other good habits do not fit in.",
        "You can only build what the maker thought of. Fine for holiday requests. Too little for what makes your company special.",
        "It is hard to connect with what exists.",
        "Few people know the product, and only the maker sells more of them.",
      ),
      text("A mixture works: the way is a drawing, and screens and special steps are ordinary code."),
      heading("Promise 2: \"You can change the engine any time\""),
      text("The file format is standard, and the drawings can move. The invisible part, calls, expressions, forms, is different in each product. SQL has existed for decades, and changing a database is still work. Do not pay a high price for a change that may never come."),
      heading("Promise 3: \"It has every feature\""),
      text("If you send makers a table with 200 questions, everybody answers \"yes\" as often as possible. An honest \"no\" loses points. Ask instead: can we extend it ourselves if something is missing? And let them build one of your own processes, in your own surroundings, with you beside them."),
      heading("Older names you may meet"),
      text("BPEL, from 2002, described processes between web services in XML. It was built from nested blocks, had no standard picture and was tied to web services. XPDL was a file format for processes. Both have nearly vanished since BPMN 2.0."),
    ],
    check: {
      question: "The order process knows that the invoice is sent again after 14 days. What is the problem?",
      options: ["14 days is too long", "Knowledge of the payment service stands in a foreign process", "Timers are not allowed there", "There is no problem"],
      answer: 1,
      why: "If payment changes its rules, the order process must change too. It should only wait for \"paid\" or \"failed\".",
    },
  },
  {
    slug: "data-messages-and-tests-while-it-runs",
    title: "Data, messages and tests while it runs",
    summary: "Store little, never miss a message, and prove with tests that a change broke nothing.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The first process runs. These three topics decide whether you can still sleep in a year."),
      heading("How much data belongs in the case?"),
      text("As little as possible, as much as needed. Store the order number, not the order. If a step needs the amount, it asks the order system. So it is always right, and there are no two versions of the truth."),
      text("There are good reasons for exceptions:"),
      list(
        "The other system is too slow to be asked each time.",
        "You need the data as it was at a certain moment, such as the price on the day of the order.",
        "Your engine can only fetch data with a visible task, and the drawing would be full of \"load order\".",
        "The data exists nowhere else, such as \"Tom said yes\".",
        "You want to keep a message exactly as it was sent, to send it again or to find a mistake.",
      ),
      heading("The answer that was too quick"),
      code("A race", `
ask for transport → write the invoice (a person, 2 hours) → wait: "transport has left"`),
      text("The lorry leaves after one hour. The message comes, and no marble stands at the event. What now?"),
      list(
        "The engine keeps it. Some can do that. Then somebody must decide what happens with messages that nobody ever fetches: a time limit, a list, an alarm. And write a note into the drawing, because the standard does it differently.",
        "Wait at the same time: + split after \"ask\", with \"write the invoice\" on one branch and the event on the other, then + join. This is right with every engine, but the picture gets bigger.",
      ),
      text("Even then a very quick answer can arrive before the engine has saved that it is waiting. Let the sender try again after a few seconds if it hears \"no such case\", or put a queue between the two."),
      text("Answer twice, too: the same message may arrive two times. The second must do no harm."),
      heading("Tests"),
      text("A drawing that runs is source code, so test it like source code."),
      steps(
        "Take a story: \"The draft is refused twice, then released.\"",
        "Replace the outside world by stand-ins that answer what you tell them.",
        "Start a case, complete the tasks, set the clock forward.",
        "Check which steps were taken, what was sent, and how it ended.",
      ),
      code("A list of stories for the poster", `
good case                               draw, look, print, mail
refused twice                           change runs 2 times
nobody reacts for 5 days                1 reminder, the task is still open
printer reports an error                goes to a person, no mail to the member
the decision table, every line          and the borders: 49999, 50000`),
      text("Such tests cost time once and run for nothing afterwards. Some people fear they make you slow. Without them, after a year nobody dares to change anything, and that is slow."),
      text("Tests written in tables or in plain sentences can be read by the experts. Let them add their own cases."),
      heading("After the start"),
      list(
        "Watch cases that stand still longer than usual, not only errors.",
        "An engine can abort a case, repeat a step or move cases to a new version. Practise this before you need it.",
        "Compare the drawing with reality twice a year. If people have found another way, ask why.",
      ),
    ],
    check: {
      question: "The process stores a copy of the complete customer record at the start. What is the main danger?",
      options: ["The engine cannot store it", "The copy gets old, and the process decides with wrong data", "Records are not allowed as variables", "The diagram gets too big"],
      answer: 1,
      why: "A long-running case may work with an address from last year. Store the number and ask when needed.",
    },
  },
  {
    slug: "bringing-modelling-into-a-company",
    title: "Bringing modelling into a company",
    summary: "Set goals that can be checked, find the right people, write a short guide, and choose the first project.",
    level: "advanced",
    minutes: 12,
    body: [
      text("One team draws with one program, the next with another, a third writes tables. So the management buys a tool for all. A year later there are 300 drawings in 300 styles. A tool does not solve it. Think in this order: goals, people, method, tools, routine."),
      heading("Goals"),
      text("\"We want transparent processes\" cannot be wrong, and so it cannot be reached. Make goals specific, measurable, acceptable, relevant and with a date:"),
      code("From a wish to a goal", `
wish   Our processes should be transparent.
goal   By 30 June, the 12 processes with customers are drawn as an overview on one page,
       approved by their owners, and can be found on the intranet.`),
      text("Then put the goals in order. If all are equally important, the documentation is always the one that is done quickly on the last Friday."),
      text("The goal decides everything else. A certificate needs different drawings than automation."),
      heading("People"),
      list(
        "A few experts who know the notation completely and like to explain it. They must be there every day, so hire no outsiders for this in the long run.",
        "In each department, a helper who knows the daily work, can draw well enough, and asks the experts when stuck.",
        "Everybody else. They need not love it. They must be able to read their own pool after a short explanation.",
      ),
      code("Who can do what", `
                         expert         helper         everybody
overview                 draw           draw           read, sketch
work of the people       draw           draw a little  read
process of the engine    help, read     read           a little`),
      text("Where do the experts belong, in the business or in IT? If one side owns it, the other will not play. Put both into one small group that serves all departments."),
      text("Experts learn like this: read, take a course, draw real things (a recipe is a good start), and let somebody check it. Everyone makes the well-known beginner's mistakes, even after hearing of them. They have to happen in your own drawing once."),
      heading("A short guide"),
      text("Write rules that fit your goal. Four parts are enough:"),
      steps(
        "Symbols: which ones we use at which level.",
        "Names: tasks as verb and object, events as object and state. A task named \"Application is fine\" after a diamond is an answer that has become a box. With the rule, the author notices.",
        "Layout: X always with its cross, main path from left to right.",
        "Alternatives: if two ways are right, which one is ours? For example, ends with the same meaning are drawn once, and ends with different meanings separately.",
      ),
      text("Give each rule one sentence, one reason, a good example and a bad one. People look at the examples first."),
      heading("Patterns"),
      text("For problems that come back, collect solutions. \"Ask, remind, give up\" is one:"),
      code("The library wants its book back: remind after 7 days, take the deposit after 14", `
A  loop     ask → ◇ book came, or 7 days → "reminded already?" no: remind, back to ◇; yes: take deposit
B  chain    ask → ◇ → 7 days → remind → ◇ → 7 days → take deposit
C  edge     task "wait for the book" with a dashed clock after 7 days and a solid clock after 14`),
      text("A is easy to change to five reminders. B shows the stages at a glance. C is short, and suits an engine that has no event-based gateway."),
      heading("Tools"),
      text("Do you need only drawings, or running processes? For running ones you need a place to draw, a place to program, the engine, and the rest of the application."),
      list(
        "Everything from one maker fits together and is quick to start. You depend on that maker.",
        "Parts from several makers give freedom, and need developers who put them together. With the source code, you can look inside, and you survive if the maker disappears.",
        "Rented in the cloud: the least work, and the strongest tie.",
      ),
      text("Take a program that knows all symbols. Which ones you leave out is your decision, not its. Try with a cheap one first."),
      heading("Routine"),
      text("Drawing drawings is a process too. For example: the manager draws, the experts check the form, the owner checks the content, the experts publish. Both checks can send it back. Write down who does it, and how often old drawings are looked at."),
      heading("The first project"),
      list(
        "Near the heart of the business, but not the heart itself.",
        "Big enough to impress, small enough for a few months.",
        "No battlefield between departments, and not much change for people at the same time. If they already have a task list, put the new tasks into it.",
        "With a result you can show in numbers.",
      ),
      text("Do not write the big rule book before it. Build, bring it into use, then look back and improve it. Correcting the first one is cheaper than trying to make it perfect. To practise, take something small and harmless: ordering pens, a holiday request, an incoming invoice."),
      note("Look for others on the same way: user groups, forums, other companies. Those who also answer get better answers."),
    ],
    check: {
      question: "Which is a goal in the sense above?",
      options: ["Customers should be happier", "We want modern processes", "By May, 90% of complaints get a first answer within 24 hours", "We introduce a tool"],
      answer: 2,
      why: "It says what, how much and by when, so everybody can check whether it was reached.",
    },
  },
];
