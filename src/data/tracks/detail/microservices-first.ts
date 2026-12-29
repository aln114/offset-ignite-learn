import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const microservicesFirstDetail: Lesson[] = [
  {
    slug: "signs-of-an-overgrown-monolith",
    title: "Signs of an overgrown monolith",
    summary: "Follow a bicycle rental from its first quick year to its slow tenth, and tell real reasons for a change from a bad mood.",
    level: "beginner",
    minutes: 9,
    body: [
      text("A small company rents bicycles. Its software is one program: customers, bookings, bicycles, workshop, payments. One archive is copied to one server. This is a monolith, and it was a good decision."),
      heading("Why one program is a good start"),
      list(
        "Everything opens in one editor window.",
        "A large change, even in the database, is one change and one release.",
        "One test can start the program and click through a whole booking.",
        "Releasing means copying one file.",
        "For more users, start the same program three times behind a load balancer.",
      ),
      text("Inside, it can be clean: the rules in the middle, and round them adapters for the web page, the phone app, the database and the payment provider. This shape is often called hexagonal. The adapters that receive are inbound, and those that call out are outbound."),
      heading("Ten years later"),
      text("The company is successful, so the program grew, and so did the team. Nothing dramatic happened. Yet each week is slower than the last."),
      code("What people say, and what is behind it", `
"Nobody understands all of it."        too large for one head; each fix adds confusion
"I start it and go for coffee."        editor, build and start take minutes
"We release on Saturday nights."       everyone's changes wait for each other
"The test run takes two days."         nobody knows what a change touches, so test all
"The workshop module ate the memory."  one process: one leak stops the bookings too
"We need big machines for one part."   picture work wants processors, search wants memory
"We are stuck on the old framework."   changing it means changing everything at once`),
      text("When the parts can no longer be told apart, developers speak of a big ball of mud."),
      heading("The circle"),
      text("These points feed each other. Hard to understand means more mistakes. More mistakes mean more testing. More testing means rarer releases. Rare releases are large, and large releases go wrong more often."),
      heading("What to do about it"),
      text("Structure hardly affects what a program can do. You can build any function in a ball of mud. It decides how fast and how safely you can change it. So ask which of these hurts, and try the cheap answers first:"),
      list(
        "Clear modules with checked borders inside the one program.",
        "Faster tests, and a pipeline that runs for every change.",
        "One part taken out, if only one part has special needs.",
      ),
      text("Good discipline slows the decay. It does not remove the problem of sixty people in one code base, or of the one old framework. Those are the honest reasons for services."),
      note("No tool is a miracle. Watch for sentences like \"X is dead\" or \"only Y scales\". New ideas are usually praised too much, then blamed too much, and only then understood. Ask for the drawbacks. Whoever cannot name any has not used it."),
    ],
    check: {
      question: "Which of these is the strongest reason to divide the program?",
      options: ["The code is ugly in some places", "Other companies do it", "Four teams wait for each other at every release", "There is a new framework"],
      answer: 2,
      why: "Independent releases are the thing one program cannot give. The others have cheaper answers.",
    },
  },
];
