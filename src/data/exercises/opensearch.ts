import type { ExerciseSet } from "../types";

export const opensearch: ExerciseSet = {
  "words-in-every-language": [
    {
      task: "Which pieces do edge n-grams from 2 to 4 give for \"house\"?",
      answer: "\"ho\", \"hou\", \"hous\".",
    },
    {
      task: "A user types \"resume\" and wants to find \"résumé\". What do you set up, and how do you prefer exact spelling?",
      answer: "A field with `asciifolding` and a second one without. Search both with `multi_match` of type `most_fields`, and the exact one adds to the score.",
    },
    {
      task: "A shop finds \"organ\" when users search for \"organic\". Name two repairs.",
      answer: "Add \"organic\" to the words protected from stemming, or use a lighter stemmer. A field without stemming with more weight also moves good hits up.",
    },
  ],
  "fine-control-over-ranking": [
    {
      task: "`origin` today, `offset` 7d, `scale` 30d, default decay. What factor does a document get that is 5 days old? And 37 days?",
      answer: "1, because it lies within the offset. And 0.5 at 7 + 30 days.",
    },
    {
      task: "Used articles should come last but not vanish. Which query?",
      answer: "`boosting` with the search as `positive`, `condition: used` as `negative`, and `negative_boost` 0.2.",
    },
    {
      task: "Search for \"quick fox\": exact neighbours first, but others also. Write it in words.",
      answer: "`bool` with `must: match` on both words and `should: match_phrase` with a small `slop`. The phrase only adds to the score.",
    },
  ],
  "counting-and-places-in-detail": [
    {
      task: "A user filters shoes by \"red\". The list should show only red ones, the colour counts all. How?",
      answer: "The search without colour in `query`, the colour in `post_filter`. The aggregation then counts all colours.",
    },
    {
      task: "What is wrong with `\"place\": [18.52, 73.85]` for Pune?",
      answer: "Longitude must come first in an array, so this is another place in the world. Write `[73.85, 18.52]` or name both.",
    },
  ],
  "index-design-and-operations": [
    {
      task: "A `_bulk` call returns 200, but documents are missing. Why?",
      answer: "200 only says that the call was handled. Each line has its own status. Check `errors: true` and repeat only those with 429.",
    },
    {
      task: "200 GB of logs per day, kept for 30 days, shards of 40 GB. How many main shards per day, and how many in all with one copy?",
      answer: "5 per day, 150 for 30 days, 300 with copies.",
    },
    {
      task: "An order has several items with name and amount. A search for \"pen, amount 10\" finds an order with 10 books and 1 pen. Why, and what is the repair?",
      answer: "Simple objects in a list are flattened, and the connection is lost. Use the type `nested` and a `nested` query.",
    },
  ],
  "more-query-tools-and-inner-life": [
    {
      task: "Users type \"opnsearch\". What do you add so that the page can offer the right word?",
      answer: "A `suggest` part with `phrase` on the title field, and show its first proposal as a link.",
    },
    {
      task: "Build \"tell me about bikes under 100\". Which tool, and what is stored?",
      answer: "`percolate`. The user's question is stored as a document, and each new offer is sent against all questions.",
    },
    {
      task: "You load 50 million documents once. Which settings during and after?",
      answer: "During: no copies, `refresh_interval: -1`. After: refresh, copies back, and `_forcemerge` if nothing changes any more.",
    },
  ],
  "the-mathematics-of-search": [
    {
      task: "Customers complain that a product with \"lamp\" twenty times in its text is first. Which value do you change?",
      answer: "Lower `k` a little, so that repeats count less, or better, search mainly in the title. Then compare with a fixed set of queries.",
    },
    {
      task: "Search for \"Asha Rao\" in `first` and `last`. Why does `best_fields` with `and` find nothing?",
      answer: "It wants both words in the same field. Use `cross_fields`, or copy both into one field with `copy_to`.",
    },
  ],
  "words-relations-and-a-healthy-cluster": [
    {
      task: "Which pieces of three letters does \"search\" have?",
      answer: "\"sea\", \"ear\", \"arc\", \"rch\".",
    },
    {
      task: "Comments change often, articles seldom. A comment must be found with its article. Nested or parent and child?",
      answer: "Parent and child. A new comment does not rewrite the article and all other comments.",
    },
    {
      task: "A field `status` of type `text` cannot be sorted. What do you do?",
      answer: "Add a `keyword` field, for example `status.raw` as a second field, and fill the index again.",
    },
  ],
  "getting-data-in": [
    {
      task: "Choose types: title, order number, price, date, whether in stock.",
      answer: "`text` with a `keyword` part, `keyword`, `scaled_float` or a number of cents, `date`, `boolean`.",
    },
    {
      task: "Write the two lines of a bulk request that stores one document.",
      answer: "`{\"index\":{\"_index\":\"books\",\"_id\":\"1\"}}`, and in the next line `{\"title\":\"Tea\"}`. The last line ends with a line break.",
    },
  ],
  "querying-and-aggregations": [
    {
      task: "Search \"tea\" in the title, only in stock, cheaper than 20. What goes where?",
      answer: "`match` in `must`; `term` for stock and `range` for price in `filter`.",
    },
    {
      task: "Why should you not use `from: 100000`?",
      answer: "Each shard must collect and sort all of them. Use `search_after`.",
    },
  ],
  "alerting-on-your-data": [
    {
      task: "Write a condition for \"share of errors above 5 % for 5 minutes, only with more than 100 requests\".",
      answer: "Two counts in one query, divide them, and check both the share and the smallest number.",
    },
    {
      task: "The alarm comes every minute for the same fault. What do you set?",
      answer: "A pause (throttle) and an action only when the state changes.",
    },
  ],
  "index-state-management": [
    {
      task: "Plan the states for logs: 1 day writing, 7 days searching, 30 days cheap, delete.",
      answer: "hot with rollover, warm with fewer copies and one segment, cold, delete, each with a condition on age.",
    },
    {
      task: "The rollover does not happen. What do you check?",
      answer: "Is the write alias or data stream set, and what does the explain call for the policy say?",
    },
  ],
  "clusters-shards-and-documents": [
    {
      task: "3 servers, an index with 3 main shards and 1 copy each. How many shards are there? What if one server fails?",
      answer: "6. Nothing is lost, and missing copies are built anew on the others.",
    },
    {
      task: "Why can you not simply raise the number of main shards from 3 to 5?",
      answer: "The place is calculated from the id and this number. Every document would have to move, so build a new index or split.",
    },
  ],
  "how-text-becomes-searchable": [
    {
      task: "What does the standard analyzer make of \"The QUICK Brown-Foxes!\"?",
      answer: "`the`, `quick`, `brown`, `foxes`. With English stemming, also `fox`.",
    },
    {
      task: "`term` with \"Quick\" finds nothing in a `text` field. Why?",
      answer: "The index contains `quick`, and `term` does not change your word. Use `match`.",
    },
  ],
  "relevance-and-better-results": [
    {
      task: "Title hits should count three times. Write the fields.",
      answer: "`\"fields\": [\"title^3\", \"text\"]` in `multi_match`.",
    },
    {
      task: "How do you check whether a change makes results better?",
      answer: "A list of real questions with good answers, and a figure such as \"how often is it among the first three\", before and after.",
    },
  ],
  "aggregations-in-depth": [
    {
      task: "Average price for each brand, only the five largest brands. Describe the structure.",
      answer: "`terms` on `brand.keyword` with `size: 5`, and in it `avg` on `price`. Outside, `size: 0`.",
    },
    {
      task: "The number of different users is shown as 10,042, but it is 10,000. Is it broken?",
      answer: "No. `cardinality` estimates with little memory.",
    },
  ],
  "modelling-and-running-a-cluster": [
    {
      task: "Blog and comments: many comments, always shown apart. Which way of relating fits?",
      answer: "Two indexes with the post's id in each comment.",
    },
    {
      task: "You want to switch to a new mapping at noon without a break. Name the steps.",
      answer: "New index, copy, catch up on changes, move the alias in one call, keep the old one for a day.",
    },
  ],
};
