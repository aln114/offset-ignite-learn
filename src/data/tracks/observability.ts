import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { observabilityMore } from "./more/observability";
import { observabilityDetail } from "./detail/observability";

export const observability: Track = {
  id: "observability",
  title: "Observability and SRE",
  description: "Logs, metrics and traces, service level objectives, and the site reliability habits that keep systems and people healthy.",
  lessons: [
    {
      slug: "logs-metrics-and-traces",
      title: "Logs, metrics and traces",
      summary: "Give a Spring Boot service all three signals, connect them with a trace id, and keep their cost under control.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Monitoring answers questions you thought of in advance. Observability means that you can also answer new ones, from the data you already collect, without releasing new code first."),
        list(
          "Metrics are numbers over time. They are cheap and quick, and suit alerts and trends.",
          "Traces follow one request through all services, with the time spent in each.",
          "Logs hold the details of a single event.",
        ),
        text("Use them in that order. A metric shows that checkout is slow. A trace shows that the time goes to the tax service. The log of that request shows why."),
        heading("One standard for all three"),
        text("OpenTelemetry defines how signals are named and sent, so you can change the tool that stores them without changing your code. In Spring Boot 4, the starter `spring-boot-starter-opentelemetry` brings the parts you need."),
        code("application.yml", `
management:
  tracing:
    sampling:
      probability: 0.1
  opentelemetry:
    tracing:
      export:
        otlp:
          endpoint: http://otel-collector:4318/v1/traces`),
        text("Ten percent of traces are usually enough to see patterns. The trace id is added to your log lines, so you can jump from a slow trace straight to its logs."),
        heading("Your own measurements"),
        code("Timing a business step", `
class Checkout {
    private final Timer payments;

    Checkout(MeterRegistry registry) {
        this.payments = Timer.builder("checkout.payment")
            .description("Time to charge a customer")
            .publishPercentileHistogram()
            .register(registry);
    }

    Receipt pay(Order order) {
        return payments.record(() -> charge(order));
    }
}`),
        heading("Beware of labels with many values"),
        text("Each combination of labels becomes its own series of numbers. A label for the country adds perhaps 50. A label with the customer id adds millions, and the monitoring system will become slow, expensive or unavailable. Put ids in traces and logs."),
        note("Decide how long you keep each signal. A common choice is days for traces, weeks for logs, and a year or more for metrics."),
      ],
      check: {
        question: "Which label should you not add to a metric?",
        options: ["HTTP status code", "Region", "Customer id", "Service name"],
        answer: 2,
        why: "Every customer would create a new series. High-variety values belong in traces and logs.",
      },
    },
    {
      slug: "service-level-objectives",
      title: "Service level objectives",
      summary: "Choose what reliable enough means in numbers, and use the error budget to decide between speed and safety.",
      level: "advanced",
      minutes: 9,
      body: [
        text("No service is always up, and trying to make it so costs more with every extra nine. The useful question is how reliable it has to be for users to be content."),
        list(
          "SLI, the indicator: what you measure, such as the share of requests answered successfully within 300 ms.",
          "SLO, the objective: the target you set, such as 99.9 percent over 30 days.",
          "SLA, the agreement: a contract with consequences, normally looser than your own objective.",
        ),
        heading("Measure what users notice"),
        text("Processor use is not an indicator, because no customer feels it. Good ones describe a result: the page loaded, the order was accepted, the report was ready by 7 a.m. Measure as close to the user as you can. A load balancer sees failures that a crashed service cannot report."),
        heading("The error budget"),
        text("If the target is 99.9 percent, then 0.1 percent may fail. That is your budget."),
        code("What 99.9 percent allows in 30 days", `
as time       30 days x 24 h x 60 min x 0.1%    = about 43 minutes
as requests   20,000,000 requests x 0.1%        = 20,000 failed requests`),
        text("The budget settles an old argument. While some is left, the team releases freely and takes sensible risks. When it is used up, reliability work comes first until the numbers recover. Agree on this rule before you need it."),
        heading("Alert on how fast it burns"),
        text("Burn rate is the speed at which you use the budget. At 1, it lasts exactly 30 days. At 14.4, two percent of it is gone within an hour, which is worth waking someone for. A slow leak can become a ticket for tomorrow."),
        code("Prometheus: a fast burn, seen in a long and a short window", `
(
  sum(rate(http_requests_total{service="orders", code=~"5.."}[1h]))
    / sum(rate(http_requests_total{service="orders"}[1h])) > 14.4 * 0.001
)
and
(
  sum(rate(http_requests_total{service="orders", code=~"5.."}[5m]))
    / sum(rate(http_requests_total{service="orders"}[5m])) > 14.4 * 0.001
)`),
        text("The long window shows that it matters. The short one makes the alert stop soon after the problem is over."),
        note("Start with one or two objectives for the most important journey. Twenty objectives that nobody looks at are worse than none."),
      ],
      check: {
        question: "The error budget is used up halfway through the month. What should the team do?",
        options: ["Lower the target without telling anyone", "Put reliability work ahead of new features", "Turn off the alerts", "Nothing until next month"],
        answer: 1,
        why: "That is the purpose of the budget: it changes the priorities by a rule that was agreed beforehand.",
      },
    },
    {
      slug: "on-call-without-burnout",
      title: "On call without burnout",
      summary: "Make every page worth waking up for, write runbooks that work at 3 a.m., and remove repeated manual work.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("People who are woken for nothing stop taking alerts seriously. Then the real one is missed. Protecting the attention of the person on call is a technical task, not a kindness."),
        heading("Three questions for every alert"),
        steps(
          "Do users notice, or will they soon?",
          "Does it need a person now, and not tomorrow morning?",
          "Is there something that person can do?",
        ),
        text("Three times yes makes it a page. Otherwise make it a ticket, put it on a dashboard, or delete it. After each week on call, go through the alerts and improve or remove the ones that did not help."),
        heading("Runbooks"),
        text("A runbook tells a tired person what to do. Link it from the alert. Begin with how to check that the problem is real, then how to limit the damage, and only then how to find the cause."),
        code("The start of a runbook", `
Orders: many failed payments

Check      Dashboard "Checkout". Is the failure rate above 2 percent?
Limit      Turn on the flag "payments-queue". Orders are accepted
           and charged later. Safe for up to 4 hours.
Look       Status page of the payment provider, then recent releases.
Get help   Payments team, phone list in the on-call tool.`),
        heading("Toil"),
        text("Toil is work that is manual, repeated and leaves nothing better behind: restarting a job every Monday, or creating accounts by hand. It grows with the number of users. Site reliability teams try to keep it below half of their time and use the rest to automate it away."),
        text("Write down what you did by hand this week and how long it took. The list usually shows two or three tasks that are worth automating first."),
        note("A healthy rota has enough people that each is on call about one week in four or less, a second person as backup, and time off after a bad night."),
      ],
      check: {
        question: "An alert fires every night, and the person on call always ignores it. What should happen?",
        options: ["Send it to more people", "Fix its condition or delete it", "Make it louder", "Ignore it as well"],
        answer: 1,
        why: "If nobody has to act, it is not an alert. It only trains people to overlook the ones that matter.",
      },
    },
    {
      slug: "preparing-for-failure",
      title: "Preparing for failure",
      summary: "Plan capacity, limit the effect of a fault, and practise recovery before you need it.",
      level: "advanced",
      minutes: 8,
      body: [
        text("Every part of a system fails at some point. Reliability comes from limiting how much each failure takes with it and from knowing that recovery works."),
        heading("Know your limits"),
        text("Test the service with growing load until it breaks. You learn two things: how much it can take, and what goes first. Keep enough spare capacity that losing one zone does not overload the others. With three zones, each should normally run at no more than about two thirds."),
        heading("Fail in a smaller way"),
        list(
          "Refuse extra work early. A quick \"try again later\" is better than answering everyone too late.",
          "Leave out what is optional. Show the product page without recommendations.",
          "Split users into groups that do not share resources, so that a fault reaches only one group.",
        ),
        heading("Most incidents follow a change"),
        text("Releases, settings and expired certificates cause more trouble than broken hardware. Release in small steps, watch the numbers after each, and make going back a single action. Treat a change of settings with the same care as a change of code."),
        heading("Practise"),
        text("A backup that was never restored is only a hope. Restore one regularly into an empty environment and time it. Two numbers guide the plan."),
        list(
          "RPO, recovery point objective: how much recent data you can afford to lose.",
          "RTO, recovery time objective: how long recovery may take.",
        ),
        text("Then practise failures on purpose. Start in a test environment with one question, such as \"what happens if the cache is gone?\" Write down what you expect. The surprises are the result."),
        note("Backups copy mistakes too. If someone deletes a table, a replica deletes it a moment later. You also need older copies that nobody can change."),
      ],
      check: {
        question: "Your backup runs every night. The database is lost at 6 p.m. What decides how much data is gone?",
        options: ["The RTO", "The time since the last backup, which should be within your RPO", "The size of the database", "The number of replicas"],
        answer: 1,
        why: "Everything since last night's backup is lost. If that is too much, you need more frequent backups or a continuous log.",
      },
    },
    ...observabilityMore,
    ...observabilityDetail,
  ],
  questions: [
    { id: "obs-1", question: "What is the difference between monitoring and observability?", answer: ["Monitoring watches for problems you already know. Observability is a property of the system: how well you can explain its behaviour from the outside, including behaviour you did not expect.", "In practice you need both. Alerts tell you that something is wrong, and rich data lets you ask why."], followUp: "What would you add first to a service that only writes text logs?" },
    { id: "obs-2", question: "How does a trace stay together across services?", answer: ["Each request carries a trace id and the id of the current step, normally in the `traceparent` header. Every service reads it, records its own part and passes it on.", "It breaks where the header is lost, often at a message queue or a hand-made HTTP client. Send it as a message header there."], followUp: "What is the difference between deciding on sampling at the start and at the end of a trace?" },
    { id: "obs-3", question: "Is 100 percent availability a good target?", answer: ["No. Users cannot tell it apart from a slightly lower value, because their own network and devices fail more often. The cost of each further nine rises steeply.", "It would also forbid every change, since each release carries some risk. A target below 100 leaves room to improve the product."], followUp: "How would you choose the first target for a new service?" },
    { id: "obs-4", question: "What is the difference between SRE and DevOps?", answer: ["DevOps is a way of working in which those who build a system also share responsibility for running it. SRE is one concrete way to do that, with engineers, error budgets and a limit on manual work.", "The names matter less than the result: whoever can change the system also feels the effect of its failures."], followUp: "What goes wrong when an SRE team is only a renamed operations team?" },
    { id: "obs-5", question: "Why are averages misleading for response times?", answer: ["A few very slow requests disappear in an average. Percentiles show them: at the 99th percentile, one request in a hundred is slower than the value.", "A page that makes 50 calls will often meet at least one of these slow ones, so rare cases reach many users. And percentiles from several servers cannot be averaged. You need to combine histograms."], followUp: "What share of pages with 50 calls would meet at least one of the slowest 1 percent?" },
    { id: "obs-6", question: "What is the difference between an SLI, an SLO and an SLA?", answer: ["An SLI is a measurement, such as the share of requests answered within 300 milliseconds. An SLO is the target you set for it. An SLA is a contract with a customer, with consequences if you miss it.", "Keep the internal target stricter than the contract. You then notice trouble before it costs money."], followUp: "Who should decide the target for a service?" },
    { id: "obs-7", question: "What are the four golden signals?", answer: ["Latency, traffic, errors and saturation. Together they show how long requests take, how many arrive, how many fail, and how full the system is.", "Measure the latency of failed requests separately. Errors that return quickly can make the average look better while the service is broken."], followUp: "Which of the four would warn you before users notice anything?" },
    { id: "obs-8", question: "Your team gets 200 alerts a week. What do you change?", answer: ["Sort them by what somebody did. An alert that led to no action should be deleted or turned into a report. Alert on what users feel, not on every high processor reading.", "Combine alerts with the same cause, and give each remaining one a runbook. Review the list regularly, because alerts are added more easily than they are removed."], followUp: "How do you convince a team to delete an alert that once caught a real problem?" },
  ],
};
