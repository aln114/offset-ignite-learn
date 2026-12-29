import type { ExerciseSet } from "../types";

export const n8n: ExerciseSet = {
  "what-n8n-does": [
    {
      task: "Describe in nodes: every Monday at 8, send the weather by mail.",
      answer: "Schedule trigger, HTTP request, perhaps edit fields, send email.",
    },
    {
      task: "Workflow or code: 40 rules with exceptions; joining three services?",
      answer: "Code, workflow.",
    },
  ],
  "items-and-expressions": [
    {
      task: "The previous node gives `{ \"name\": \"asha\" }`. Write \"Hello ASHA\" as an expression.",
      answer: "`Hello {{ $json.name.toUpperCase() }}`.",
    },
    {
      task: "A node receives 5 items. How often does it run its action?",
      answer: "Usually five times, once for each.",
    },
  ],
  "testing-and-publishing": [
    {
      task: "Your test works, but nothing happens at night. What did you probably forget?",
      answer: "To publish or activate the workflow, or the time zone is wrong.",
    },
    {
      task: "How do you find out what happened last night?",
      answer: "In the list of executions. Open the red one, and look at the input and output of each node.",
    },
  ],
  "keys-and-web-requests": [
    {
      task: "Where do you store an API key, and why not in the field for the address?",
      answer: "In a credential. Otherwise, it appears in exports and logs.",
    },
    {
      task: "Which method and body do you need to create something?",
      answer: "Mostly `POST` with JSON. The documents of the service say it exactly.",
    },
  ],
  "waiting-for-slow-jobs": [
    {
      task: "Draw the loop for a job that takes minutes.",
      answer: "Start, wait, ask, If finished: yes goes on, no back to wait, with a counter that stops after 20.",
    },
    {
      task: "When is a callback address better?",
      answer: "If the service can call you. No waiting and no useless questions.",
    },
  ],
  "your-first-ai-agent": [
    {
      task: "Name the three parts, and what each does.",
      answer: "Model thinks, memory keeps the conversation, tools act.",
    },
    {
      task: "How do you prevent the agent from sending mail to strangers?",
      answer: "Fix the receiver in the tool or require approval. A sentence in the prompt is not enough.",
    },
  ],
  "two-kinds-of-memory": [
    {
      task: "\"What did I say a moment ago?\" and \"What does our handbook say?\" Which memory for each?",
      answer: "The conversation's memory, and a store of documents.",
    },
    {
      task: "You changed the handbook, and the answers are old. What is missing?",
      answer: "Load the store again: delete the old pieces, and insert the new ones.",
    },
  ],
  "project-a-daily-news-digest": [
    {
      task: "Add: no news about sport. Where?",
      answer: "In a filter node before the model. It is exact and free.",
    },
    {
      task: "One source fails. Should the digest still come?",
      answer: "Yes. Let that node continue on error, and mention the missing source.",
    },
  ],
  "project-a-slack-assistant": [
    {
      task: "The bot answers itself without end. Which condition helps?",
      answer: "Stop if the message has a `bot_id` or comes from its own user.",
    },
    {
      task: "Test: what does it do with a picture without text?",
      answer: "Decide beforehand, for example a friendly sentence, and check it.",
    },
  ],
  "project-pictures-and-video": [
    {
      task: "A video costs 0.40, and a loop makes 50 by mistake. How do you prevent it?",
      answer: "Limit the items before the expensive node, ask for approval, and set a limit at the provider.",
    },
    {
      task: "Improve the request \"a dog\".",
      answer: "Say what it does, where, light, style, view and format.",
    },
  ],
  "errors-and-small-workflows": [
    {
      task: "Build an alarm for all workflows. Which trigger?",
      answer: "An error trigger in its own workflow, chosen in the settings of the others.",
    },
    {
      task: "Three workflows use the same five nodes. What do you do?",
      answer: "Put them into one of their own and call it.",
    },
  ],
  "cloud-or-your-own-server": [
    {
      task: "You run it yourself. List what you must look after.",
      answer: "Updates, backups, encryption key, HTTPS, access, monitoring.",
    },
    {
      task: "You lost the encryption key, but have the database. What is the result?",
      answer: "The workflows are there, and all stored credentials are unreadable.",
    },
  ],
};
