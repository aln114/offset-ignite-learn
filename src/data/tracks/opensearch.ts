import { code, heading, list, note, text } from "../blocks";
import type { Track } from "../types";
import { opensearchMore } from "./more/opensearch";
import { opensearchDetail } from "./detail/opensearch";

export const opensearch: Track = {
  id: "opensearch",
  title: "OpenSearch",
  description: "Ingestion, querying, alerting and index state management: how to get logs and documents in, find them again, and keep the cluster healthy.",
  lessons: [
    {
      slug: "getting-data-in",
      title: "Getting data in",
      summary: "Plan mappings, send documents in bulk and clean them on the way, so that ingestion stays fast and searchable.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("OpenSearch stores JSON documents in an index and prepares them for searching as they arrive. An index is divided into primary shards, and each can have replica copies on other nodes."),
        heading("Decide the mapping first"),
        text("A mapping gives every field a type. If you leave it out, OpenSearch guesses from the first document it sees. A wrong guess is hard to fix, because the type of an existing field cannot be changed. You have to create a new index and copy the data."),
        code("Create an index with a mapping", `
PUT /app-logs-test
{
  "mappings": {
    "properties": {
      "@timestamp": { "type": "date" },
      "service":    { "type": "keyword" },
      "level":      { "type": "keyword" },
      "message":    { "type": "text" },
      "durationMs": { "type": "integer" }
    }
  }
}`),
        text("The choice between `text` and `keyword` matters most. `text` is split into words, for searching inside sentences. `keyword` is kept whole, for exact filters, sorting and counting."),
        heading("Send in bulk"),
        text("One request for each document wastes most of its time on overhead. The bulk API takes many at once: one line that says what to do, then one line with the document. The body must end with a new line."),
        code("Two documents in one request", `
POST /app-logs-test/_bulk
{ "index": {} }
{ "@timestamp": "2026-03-01T09:00:00Z", "service": "orders", "level": "INFO", "message": "Order placed", "durationMs": 41 }
{ "index": {} }
{ "@timestamp": "2026-03-01T09:00:02Z", "service": "orders", "level": "ERROR", "message": "Payment declined", "durationMs": 412 }`),
        text("A bulk request can answer with status 200 even though some documents failed. Always check the `errors` field in the reply, and retry only the ones that were refused."),
        heading("Between your service and the cluster"),
        list(
          "A small agent, such as Fluent Bit, reads log files or container output and forwards it.",
          "A pipeline, such as OpenSearch Data Prepper, parses, enriches and removes fields.",
          "For large or uneven traffic, put Kafka in the middle. It holds the records while the cluster is slow or being upgraded.",
        ),
        note("New documents become searchable after a refresh, which happens about once a second by default. A test that writes and searches at once may find nothing. Ask for a refresh in the test, never in production code for each write."),
      ],
      check: {
        question: "You need to count errors per service. Which type should `service` have?",
        options: ["`text`", "`keyword`", "`integer`", "It makes no difference"],
        answer: 1,
        why: "Counting and exact filtering need the whole value. A `text` field is split into words, so it does not suit grouping.",
      },
    },
    {
      slug: "querying-and-aggregations",
      title: "Querying and aggregations",
      summary: "Combine full-text search with exact filters, and summarise millions of documents with aggregations.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("There are two kinds of question. \"How well does this match?\" needs a score. \"Does this match, yes or no?\" does not. Keeping them apart makes queries both faster and easier to read."),
        code("Errors about payments in the last hour", `
GET /app-logs-*/_search
{
  "size": 20,
  "query": {
    "bool": {
      "must":   [ { "match": { "message": "payment declined" } } ],
      "filter": [
        { "term":  { "level": "ERROR" } },
        { "range": { "@timestamp": { "gte": "now-1h" } } }
      ]
    }
  },
  "sort": [ { "@timestamp": "desc" } ]
}`),
        list(
          "`match` splits your words in the same way as the field and finds documents with any of them, best first.",
          "`term` looks for one exact value. Used on a `text` field it often finds nothing, because the stored words are in lower case.",
          "Conditions under `filter` do not affect the score, and OpenSearch can cache them.",
        ),
        heading("Aggregations"),
        text("An aggregation summarises instead of listing. Think of `GROUP BY` in SQL. Groups can contain further calculations."),
        code("Slowest requests by service", `
GET /app-logs-*/_search
{
  "size": 0,
  "query": { "range": { "@timestamp": { "gte": "now-1h" } } },
  "aggs": {
    "by_service": {
      "terms": { "field": "service", "size": 10 },
      "aggs": {
        "slowest": { "percentiles": { "field": "durationMs", "percents": [ 95, 99 ] } }
      }
    }
  }
}`),
        text("`\"size\": 0` leaves out the documents, because only the summary is wanted. Percentiles are estimates, and so are `terms` counts when there are many different values spread over many shards."),
        heading("Reading many pages"),
        text("Asking for page 5,000 with `from` and `size` forces every shard to collect all the earlier results too, and OpenSearch stops at 10,000 by default. Use `search_after`, which continues from the last result you received."),
        note("If a search is slow, first narrow the time range and the list of indexes. A pattern such as `*` asks every shard in the cluster."),
      ],
      check: {
        question: "Why put an exact condition under `filter` and not under `must`?",
        options: ["It returns more results", "It skips scoring and can be cached", "`must` accepts only text", "It sorts the results"],
        answer: 1,
        why: "An exact condition is either true or false, so a score adds nothing. Filters avoid that work.",
      },
    },
    {
      slug: "alerting-on-your-data",
      title: "Alerting on your data",
      summary: "Create a monitor that runs a query on a schedule, and shape its trigger so that every alert deserves attention.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("OpenSearch alerting has four parts. A monitor runs a query on a schedule. A trigger decides whether the result is a problem. An action sends a message. A notification channel says where, such as Slack or email."),
        code("A monitor for many errors in one service", `
POST _plugins/_alerting/monitors
{
  "type": "monitor",
  "name": "Orders: many errors",
  "monitor_type": "query_level_monitor",
  "enabled": true,
  "schedule": { "period": { "interval": 5, "unit": "MINUTES" } },
  "inputs": [ {
    "search": {
      "indices": [ "app-logs-*" ],
      "query": {
        "size": 0,
        "query": { "bool": { "filter": [
          { "term":  { "service": "orders" } },
          { "term":  { "level": "ERROR" } },
          { "range": { "@timestamp": { "gte": "now-5m" } } }
        ] } }
      }
    }
  } ],
  "triggers": [ {
    "name": "More than 50 errors in 5 minutes",
    "severity": "2",
    "condition": { "script": {
      "source": "ctx.results[0].hits.total.value > 50",
      "lang": "painless"
    } },
    "actions": []
  } ]
}`),
        text("This monitor records alerts, but sends nothing yet. Add an action that points to your channel once the trigger behaves as you want."),
        heading("Choosing the monitor type"),
        list(
          "Per query: one answer for the whole query. Good for \"is something wrong with this service?\"",
          "Per bucket: a separate alert for each group, such as each host or customer.",
          "Per document: an alert for every document that matches, such as a login from a blocked country.",
          "Composite: combines several monitors, so that you are told only when they fail together.",
        ),
        heading("A count is rarely the best signal"),
        text("Fifty errors are a disaster at night and nothing at noon. A share is steadier: errors divided by all requests. If you do use a count, look at a few weeks of history before you choose the limit."),
        text("Also watch for silence. If log collection stops, an error monitor sees zero errors and stays quiet. Add a second monitor that fires when a busy service sends no logs at all."),
        note("Throttle actions so that one problem does not send a message every five minutes. In the message, include what is wrong, since when, and a link to the page that explains what to do."),
      ],
      check: {
        question: "Log shipping breaks at 2 a.m. What does a monitor that counts errors do?",
        options: ["It fires at once", "It stays quiet, because it finds no errors", "It restarts the log agent", "It deletes old alerts"],
        answer: 1,
        why: "No data looks the same as no errors. That is why you need a separate alert for missing data.",
      },
    },
    {
      slug: "index-state-management",
      title: "Index state management",
      summary: "Let OpenSearch roll over, shrink and delete indexes by policy, so that old data never fills the disks.",
      level: "advanced",
      minutes: 10,
      body: [
        text("Logs keep arriving, and disks do not grow. When a node passes the disk limits, OpenSearch stops placing shards on it, and finally blocks writes. Index State Management, or ISM, handles the ageing of data for you."),
        heading("A policy is a set of states"),
        text("Each state has actions, which run when an index enters it, and transitions, which say when to move on."),
        code("Roll over, then delete after 30 days", `
PUT _plugins/_ism/policies/app-logs
{
  "policy": {
    "description": "Roll over daily or at 30 GB per shard, delete after 30 days",
    "default_state": "hot",
    "states": [
      {
        "name": "hot",
        "actions": [
          { "rollover": { "min_index_age": "1d", "min_primary_shard_size": "30gb" } }
        ],
        "transitions": [
          { "state_name": "delete", "conditions": { "min_rollover_age": "30d" } }
        ]
      },
      {
        "name": "delete",
        "actions": [ { "delete": {} } ],
        "transitions": []
      }
    ],
    "ism_template": [ { "index_patterns": [ "app-logs-*" ], "priority": 100 } ]
  }
}`),
        text("The rollover happens when either condition is met. A new index then takes over the writing, and the old one waits to be deleted. `ism_template` attaches the policy to new indexes whose names match."),
        text("The policy reaches only indexes that are created after it. So create the policy first, then the template below, and send data last."),
        heading("What a rollover needs"),
        text("Something must know which index is the current one. The simplest way is a data stream. You write to one name, such as `app-logs-orders`, and OpenSearch manages the numbered indexes behind it. A data stream only adds documents, so bulk requests to it use `create` where the earlier lesson used `index`."),
        code("An index template for a data stream", `
PUT _index_template/app-logs
{
  "index_patterns": [ "app-logs-*" ],
  "data_stream": {},
  "priority": 100,
  "template": {
    "settings": { "number_of_shards": 1, "number_of_replicas": 1 },
    "mappings": {
      "properties": {
        "@timestamp": { "type": "date" },
        "service":    { "type": "keyword" },
        "level":      { "type": "keyword" },
        "message":    { "type": "text" },
        "durationMs": { "type": "integer" }
      }
    }
  }
}`),
        text("The mapping belongs in the template, because every rollover creates a new index. Without it, OpenSearch would guess `text` for `service` and `level`. Grouping by `service` would then fail, and the exact filter on `ERROR` would find nothing."),
        heading("Things that surprise people"),
        list(
          "ISM checks its indexes on a timer, every five minutes by default. An index can grow a little past the limit.",
          "While this template exists, names that start with `app-logs-` are reserved for data streams. Creating a normal index such as `app-logs-test` from the first lesson is then refused.",
          "The error \"Missing rollover_alias\" comes from the older way, with an alias and numbered indexes. A data stream does not need that setting.",
          "Changing a policy does not change indexes that already use it. Apply the new version to them explicitly.",
          "`min_index_age` counts from creation and `min_rollover_age` from the rollover. For \"keep 30 full days\", the second is the safer choice.",
        ),
        code("See what ISM is doing", `
GET _plugins/_ism/explain/app-logs-*`),
        note("Deleting by policy cannot be undone. If the data matters, add a snapshot action before the delete state, and test restoring from it."),
      ],
      check: {
        question: "You update an ISM policy from 30 to 14 days. What happens to existing indexes?",
        options: ["They are deleted at once", "They keep the old version until you apply the new one", "They become read-only", "They are rolled over"],
        answer: 1,
        why: "Each managed index holds on to the policy version it was given. Use the change policy operation to move it.",
      },
    },
    ...opensearchMore,
    ...opensearchDetail,
  ],
  questions: [
    { id: "os-1", question: "What is an inverted index, and why does it make text search fast?", answer: ["It is a list of words, each with the documents that contain it. To find a word, the engine looks it up and reads the list. It never has to scan the documents themselves.", "The cost is paid when writing, because every document has to be split into words and added to the lists."], followUp: "Why does a search for `*error` with a leading wildcard lose this advantage?" },
    { id: "os-2", question: "How many shards should an index have?", answer: ["As few as keep each shard at a healthy size. A common guide is 10 to 50 GB each, nearer the lower end when search speed matters most.", "Each shard uses memory and file handles, so thousands of tiny shards slow down the whole cluster. The number of primaries is fixed at creation, and changing it means a shrink, split or reindex."], followUp: "How does a rollover help you avoid guessing?" },
    { id: "os-3", question: "What do the cluster colours green, yellow and red mean?", answer: ["Green means that every shard and copy is in place. Yellow means that all data is available, but at least one replica is not. Red means that at least one primary is missing, so some data cannot be reached.", "A cluster with one node is yellow as soon as an index wants a replica, because a copy may not live beside its original."], followUp: "Where would you look first when a cluster turns red?" },
    { id: "os-4", question: "The cluster refuses bulk writes with status 429. What do you do?", answer: ["The status means that the queue is full. Clients should wait, with growing pauses, and retry only the refused documents.", "Then find the cause: too many small requests, too many shards, heavy searches at the same time, or simply too little capacity. A buffer such as Kafka protects the data in the meantime."], followUp: "Why is making the queue longer rarely a solution?" },
    { id: "os-5", question: "Would you use OpenSearch as your main database?", answer: ["Usually not. It has no transactions across documents, and changes become visible with a short delay. Changing the structure often means copying all the data.", "Keep the truth in a database and copy it into OpenSearch for searching. If the index is lost or needs a new mapping, you can build it again."], followUp: "How would you keep the two in step?" },
    { id: "os-6", question: "What is the difference between `match` and `term`?", answer: ["`match` analyses the search text in the same way as the field and suits `text` fields. `term` looks for the exact value and suits `keyword` fields, numbers and dates.", "A `term` query for `Payment` on a `text` field often finds nothing, because the word was stored in lower case. That is one of the most common beginner's problems."], followUp: "How can one field support both full-text search and exact filters?" },
    { id: "os-7", question: "How do you change the type of a field in an existing index?", answer: ["You cannot change it in place. Create a new index with the right mapping, copy the documents with the reindex API, and compare the counts.", "Applications should use an alias and not the index name. You then point the alias to the new index in one step, without a new release."], followUp: "How do you handle documents that are written while the copy is running?" },
    { id: "os-8", question: "Search has become slow. Where do you look?", answer: ["Find out which queries are slow with the slow log and the profile API. Frequent causes are wildcards at the start of a word, aggregations over fields with very many values, and searches across far more indexes than needed.", "Then look at the cluster: the number and size of shards, memory pressure, and heavy indexing at the same time. Put exact conditions into `filter`, because it calculates no score and can be cached."], followUp: "Why does a time range in every query help so much with log data?" },
  ],
};
