import type { ExerciseSet } from "../types";

export const springAi: ExerciseSet = {
  "your-first-model-call": [
    {
      task: "Ask for a list of three books with title and year as Java objects.",
      answer: "`record Book(String title, int year) {}` and `.call().entity(new ParameterizedTypeReference<List<Book>>() {})`. Check values afterwards.",
    },
    {
      task: "What do you do if the model's service does not answer?",
      answer: "Time limit, one or two repeats with a pause, then a clear message or a simple substitute.",
    },
  ],
  "answers-from-your-documents": [
    {
      task: "The answer is wrong. How do you find out whether search or model is to blame?",
      answer: "Look at the pieces found. If the fact is missing there, the search is to blame.",
    },
    {
      task: "Write the sentence that keeps the model to the documents.",
      answer: "\"Answer only from the text below. If the answer is not in it, say that you do not know. Name the source.\"",
    },
  ],
  "letting-a-model-use-your-code": [
    {
      task: "Describe a tool `orderStatus` for the model.",
      answer: "\"Returns the delivery state of one order of the logged-in user. Input: order number.\" The user comes from the login, not from the model.",
    },
    {
      task: "Which tool should ask a person first: read the weather, refund money?",
      answer: "Refund money.",
    },
  ],
  "conversations-that-remember": [
    {
      task: "Two users see each other's conversation. What was wrong?",
      answer: "The same conversation id for both. Build it from the login, not from the request.",
    },
    {
      task: "The conversation becomes too long. Name two ways.",
      answer: "Keep only the last messages, or summarise the older ones.",
    },
  ],
  "testing-ai-features": [
    {
      task: "Write three checks for a summary that need no second model.",
      answer: "Not longer than 100 words, contains the order number, valid form.",
    },
    {
      task: "The score falls from 88 to 85 after a new prompt. Do you release?",
      answer: "Look at the cases that got worse. Also measure how much the score varies without any change.",
    },
  ],
};
