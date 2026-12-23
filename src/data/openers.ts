import type { Opener } from "./types";

/** Keyed by lesson id. A lesson without an entry simply starts with its text. */
export const openers: Partial<Record<string, Opener>> = {
  "java/from-source-to-running-code": {
    story: "You cook a new dish with the recipe in your hand, reading every line. After the hundredth time, you do not need the recipe any more.",
    question: "What does Java do with a method that runs again and again?",
    options: ["Reads it line by line each time", "Translates it into something faster", "Skips it to save time"],
    answer: 1,
    why: "Java starts by reading your program step by step. When it sees that a method is busy, it translates that method while the program is running.",
    toy: "jvm", toyTitle: "Make a method fast",
  },
  "git/what-git-stores": {
    story: "It is Friday evening. You fixed a bug, and you also wrote some private notes in the same project.",
    question: "Can you save only the bug fix?",
    options: ["Yes, you choose what goes in", "No, Git saves everything at once", "Only if you delete the notes first"],
    answer: 0,
    why: "Between your files and the history there is one more place, where you collect what you want to save.",
    toy: "git", toyTitle: "Pack your first commits",
  },
  "sql/joins-without-guessing": {
    story: "Your manager wants a list of all customers with their orders. You write the query, and Ben is not on the list. Ben is a customer, but has never ordered anything.",
    question: "Where did Ben go?",
    options: ["The database deleted him", "His name is misspelled", "The join left him out"],
    answer: 2,
    why: "A plain JOIN only shows pairs that fit together. No order means no pair, and so no Ben.",
    toy: "sql", toyTitle: "Find Ben",
  },
  "spring-boot/beans-and-injection": {
    story: "In a restaurant, the cook does not go out to buy a knife and tomatoes. They are on the table before the cooking starts.",
    question: "Who puts the parts on the table in a Spring app?",
    options: ["Each class creates its own", "Spring does, before the first request", "The person using the app"],
    answer: 1,
    why: "A class only says what it needs. Spring builds the parts and hands them over when the app starts.",
    toy: "spring", toyTitle: "Start an app, and break it",
  },
  "kafka/logs-partitions-and-keys": {
    story: "A pizza shop gets thousands of messages: ordered, paid, in the oven, delivered. Several people read them at the same time.",
    question: "How does nobody read \"delivered\" before \"ordered\"?",
    options: ["Messages of one pizza stay in one lane", "All messages wait in one long line", "Everybody reads very slowly"],
    answer: 0,
    why: "One long line would be safe but slow. With many lanes, work goes on side by side, and each pizza still has its own order.",
    toy: "kafka", toyTitle: "Send some pizza messages",
  },
  "aws/permissions-with-iam": {
    story: "It is your first day in a big office. Your badge is new, and nobody has set it up yet.",
    question: "Which doors does it open?",
    options: ["All of them, until someone complains", "Only the front door", "None, until someone allows it"],
    answer: 2,
    why: "AWS works the same way. Whatever nobody has allowed is not possible.",
    toy: "iam", toyTitle: "Get past the guard",
  },
  "docker/images-and-containers": {
    story: "\"It works on my computer,\" says your friend. On yours, the same program crashes, because one small thing is a different version.",
    question: "What would solve this for good?",
    options: ["A longer installation guide", "Sending the program with everything it needs", "Buying the same computer"],
    answer: 1,
    why: "That package is called an image. Everybody starts the same one, so everybody gets the same result.",
    toy: "docker", toyTitle: "Start, delete and lose something",
  },
  "kubernetes/what-an-orchestrator-does": {
    story: "It is three in the morning, and one of the servers behind your shop dies. Everybody is asleep.",
    question: "What happens to your shop?",
    options: ["It repairs itself", "It is closed until morning", "Customers have to restart it"],
    answer: 0,
    why: "Kubernetes knows how many copies of the shop you want. It notices that one is missing and starts another somewhere else.",
    toy: "cluster", toyTitle: "Try to break the shop",
  },
};
