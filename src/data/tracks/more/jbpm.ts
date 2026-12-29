import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const jbpmMore: Lesson[] = [
  {
    slug: "events-gateways-and-subprocesses",
    title: "Events, gateways and subprocesses",
    summary: "Go beyond the basic BPMN symbols: messages, signals, errors, compensation, event gateways and repeated steps.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Business process model and notation, BPMN for short, is a set of symbols for describing work. With the basics known, these extra ones let a diagram say what really happens when things go differently."),
      heading("Reading an event"),
      text("An event is a circle. A thin border starts a process, a double border stands in the middle, and a thick border ends a path. An empty symbol inside means that the process waits for it, and a filled one means that the process causes it."),
      list(
        "Message (envelope): sent to one particular receiver.",
        "Signal (triangle): announced to everybody who listens.",
        "Timer (clock): a date, a waiting time or a repetition.",
        "Error (lightning): a known problem ends the step and continues on another path.",
        "Escalation (arrow up): tells the level above, and the work may go on.",
        "Conditional: waits until something is true.",
        "Compensation (rewind): undoes finished steps, such as cancelling a flight that was already booked.",
        "Link: jumps within a large diagram.",
        "Terminate (filled circle): ends the whole process at once, including parallel paths.",
      ),
      heading("On the edge of a task"),
      text("An event on the border of a task reacts while the task is running. With a solid border, it interrupts the task. With a dashed one, the task continues and a second path starts beside it. A reminder after two days should not interrupt. A cancellation should."),
      heading("Gateways"),
      list(
        "Exclusive (X): exactly one path. Give it a default path, so that no case gets stuck.",
        "Parallel (+): all paths, and the joining gateway waits for all of them.",
        "Inclusive (O): one or several paths. Joining is harder to follow, so use it rarely.",
        "Event-based: waits for whichever happens first, for example an answer or three days of silence.",
      ),
      text("Think of a token that walks along the lines. A parallel split makes two tokens. If you then join with an exclusive gateway, both pass and the next step runs twice. If you split with an exclusive gateway and join with a parallel one, the process waits for ever."),
      heading("Doing it again"),
      text("A loop marker repeats a task while a condition holds. Three small bars mean multiple instances: once for every item of a list, either at the same time (standing bars) or one after another (lying bars)."),
      heading("Subprocesses"),
      list(
        "Embedded: groups steps in the same diagram. An event on its border applies to all of them.",
        "Call activity: starts another, reusable process and passes data to it.",
        "Event subprocess (dotted border): sleeps inside a process until its event happens.",
        "Transaction: several steps that succeed together or are compensated.",
      ),
      code("A timer on the edge, in the file", `
<bpmn2:boundaryEvent id="reminder" attachedToRef="approve" cancelActivity="false">
  <bpmn2:timerEventDefinition>
    <bpmn2:timeDuration>P2D</bpmn2:timeDuration>
  </bpmn2:timerEventDefinition>
</bpmn2:boundaryEvent>`),
      note("Engines support different parts of the notation. Check that yours can run a symbol before you design around it."),
    ],
    check: {
      question: "A path splits with a parallel gateway and joins with an exclusive one. What happens to the next step?",
      options: ["It runs once", "It runs once for each path", "It never runs", "The process stops with an error"],
      answer: 1,
      why: "An exclusive gateway lets every token through at once, so each path triggers the step.",
    },
  },
  {
    slug: "models-people-understand",
    title: "Models people understand",
    summary: "Draw processes at three levels, use pools and lanes well, and keep diagrams readable for business and developers.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("Managing processes is a cycle: find out how work is done, describe it, look for weak points, improve it, put it into practice and measure. A diagram is useful only if the people in that cycle can read it."),
      heading("Three levels"),
      list(
        "Strategic: about eight steps on one page, for people who need the overview. Leave out special cases. It does not have to be complete.",
        "Operational: how the work is done, including who does what and where the system takes over.",
        "Executable: every detail that the engine needs, such as data, errors and time limits.",
      ),
      text("Do not try to serve everyone with one drawing. Take care that the operational and the executable level describe the same flow, or discussions will go in circles."),
      heading("Pools and lanes"),
      text("A pool is one participant that controls its own process, such as a company. A lane inside it is a role or a system. The normal flow stays inside one pool. Between pools, only messages travel, drawn as dashed lines."),
      text("An engine controls one pool. So give the people and the engine their own pools if the work outside the system matters. A pool whose inside you do not know is drawn closed, as a black box."),
      heading("Style that helps"),
      list(
        "Name tasks with a verb and an object: \"Check invoice\".",
        "Name events as something that is true: \"Invoice paid\".",
        "Write the question at a gateway, and the answers on its lines.",
        "Draw the good case as a straight line from left to right.",
        "Use a gateway to split and another one to join. Two lines leaving a task run in parallel, which many readers miss.",
        "Use more than one end event, so that a reader sees how a case turned out.",
        "If the page is full, move a part into a subprocess.",
      ),
      heading("One process, several teams"),
      text("Do not press the whole company into one large diagram in one engine. Each team should own its process and offer clear messages to the others. Order handling asks for \"payment\", and how payment works stays inside that team."),
      heading("Bringing it in"),
      steps(
        "Pick one process that hurts and can be finished in a few months.",
        "Watch and ask the people who do the work. The official description is rarely what happens.",
        "Improve it on paper, and test the picture with real cases.",
        "Automate, measure waiting times and errors, and show the result.",
        "Only then write rules for the whole company, based on what worked.",
      ),
      note("Measure waiting time and working time separately. A request that takes nine days often contains twenty minutes of work."),
    ],
    check: {
      question: "How do two pools communicate?",
      options: ["With the normal flow line", "With message flows", "With lanes", "With a parallel gateway"],
      answer: 1,
      why: "Each pool controls its own flow, so only messages cross the border.",
    },
  },
  {
    slug: "decisions-with-dmn",
    title: "Decisions with DMN",
    summary: "Take business rules out of gateways and code, write them as decision tables, and pick the right hit policy.",
    level: "intermediate",
    minutes: 7,
    body: [
      text("Ten gateways in a row usually hide one decision with many rules. Decision model and notation, DMN, gives such rules their own place. Business people can read them, and an engine can run them."),
      heading("A decision table"),
      text("Columns on the left are inputs, and columns on the right are results. Each line is one rule. All conditions of a line must be true, and an empty cell, written `-`, means \"does not matter\"."),
      code("Shipping cost, hit policy U", `
U | order total | country   | shipping
1 | < 50        | "IN"      | 5
2 | >= 50       | "IN"      | 0
3 | < 100       | not("IN") | 20
4 | >= 100      | not("IN") | 10`),
      heading("Which rule counts?"),
      list(
        "U, unique: exactly one rule may match. The safest choice, because overlaps are reported.",
        "F, first: the first match from the top. The order then carries meaning, which is easy to break.",
        "A, any: several may match, if they give the same result.",
        "P, priority: the most important result wins.",
        "C, collect: gather all results. `C+` adds them up, `C>` takes the largest, and `C<` the smallest.",
      ),
      heading("Conditions"),
      text("The small language in the cells is called FEEL. Useful forms are `[18..65]` for a range that includes both ends, `(18..65)` for one that includes neither, `\"gold\", \"silver\"` for one of several, and `not(...)`."),
      heading("Decisions that need decisions"),
      text("A requirements diagram shows how decisions depend on each other and on input data. \"Accept the customer\" may need \"risk class\", which needs age and history. Several small tables are easier to check than one with twelve columns."),
      heading("Together with a process"),
      text("In the process, use one business rule task that calls the decision. Then place one gateway that reads the result. The process says what happens next, and the decision says how to choose. Rules change every month and the process perhaps once a year, so both can be released separately."),
      list(
        "Give every table a test case for each line, plus the borders: exactly 50, exactly 100.",
        "Look for gaps. What if the country is missing?",
        "Store the version of the table with each result, so that you can explain a decision later.",
      ),
      note("If a table grows to hundreds of lines with a pattern, a formula may be better. If nobody can explain a rule, ask whether it is still needed."),
    ],
    check: {
      question: "Which hit policy adds up the results of all matching rules?",
      options: ["U", "F", "C+", "A"],
      answer: 2,
      why: "C collects all matches, and the plus sign asks for their sum.",
    },
  },
];
