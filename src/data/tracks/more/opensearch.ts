import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const opensearchMore: Lesson[] = [
  {
    slug: "clusters-shards-and-documents",
    title: "Clusters, shards and documents",
    summary: "See how an index is spread over machines, how a document finds its shard, and why new data takes a second to appear.",
    level: "beginner",
    minutes: 9,
    body: [
      text("OpenSearch stores documents, which are pieces of JSON, and finds them quickly by their content. It began as a branch of Elasticsearch, so most ideas and many commands are the same in both."),
      heading("The words"),
      list(
        "Index: a named collection of similar documents.",
        "Node: one running server. Nodes with the same cluster name work together.",
        "Shard: a piece of an index. Each shard is a complete small search engine.",
        "Replica: a copy of a shard on another node. It protects against loss and answers searches.",
      ),
      code("Store, read and change", `
PUT /products/_doc/7
{ "name": "Green tea", "price": 4.5 }

GET /products/_doc/7

POST /products/_update/7
{ "doc": { "price": 4.9 } }

DELETE /products/_doc/7`),
      heading("Which shard?"),
      text("The shard is calculated from the document's id: a hash, divided by the number of primary shards, and the remainder decides. So the number of primary shards cannot simply change later. You create a new index and copy the data. Replicas can be added at any time."),
      text("Any node accepts a request and passes it on. A write goes to the primary shard first and then to the replicas. A read may go to any copy."),
      heading("Two people change the same document"),
      text("Documents are never changed in place. An update writes a new version and marks the old one as deleted. Each document has a sequence number. Send back the number you read, and the write fails if someone was quicker. Then read again and retry."),
      code("Only if nothing changed in between", `
PUT /products/_doc/7?if_seq_no=12&if_primary_term=1
{ "name": "Green tea", "price": 5.1 }`),
      heading("Why a second?"),
      steps(
        "A new document goes to memory and to a safety log, the translog.",
        "Once per second, a refresh makes the new documents searchable as a small segment.",
        "From time to time, a flush writes everything firmly to disk and empties the log.",
        "In the background, small segments are merged into larger ones, and deleted documents really disappear.",
      ),
      text("Reading by id shows a new document at once. Searching shows it after the refresh. For a large import, switch the refresh off and turn it on again at the end."),
      heading("The state of the cluster"),
      list(
        "Green: every shard and every replica is in place.",
        "Yellow: all data is there, but a copy is missing. Normal on a single node.",
        "Red: some data is not available. Act now.",
      ),
      note("Inside a segment is an inverted index: for each word, the list of documents that contain it. It is like the index at the end of a book, and it is why searching text is quick."),
    ],
    check: {
      question: "You stored a document, and a search half a second later does not find it. Why?",
      options: ["It was lost", "The index has not been refreshed yet", "The replica is missing", "The id is wrong"],
      answer: 1,
      why: "By default, new documents become searchable once per second.",
    },
  },
  {
    slug: "how-text-becomes-searchable",
    title: "How text becomes searchable",
    summary: "Learn what analyzers do with words, endings, accents and synonyms, and how to find words that are misspelt.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A person who types \"running shoes\" also wants \"Run Shoe\". The computer sees different letters. Text analysis closes that gap before anything is stored."),
      heading("Three stages"),
      steps(
        "Character filters clean the raw text, for example by removing HTML.",
        "The tokenizer cuts it into words, called tokens.",
        "Token filters change tokens: lower case, no accents, word stems, synonyms.",
      ),
      text("The same steps must run on the stored text and on the query. Most puzzles of the kind \"it is there but not found\" come from a difference between the two."),
      code("Ask what an analyzer does", `
POST /_analyze
{ "analyzer": "english", "text": "The runners were running" }`),
      heading("Exact or full text"),
      text("A `text` field is analyzed. A `keyword` field is kept as it is, for filters, sorting and counting. Many fields need both. Searching a `text` field with `term` often finds nothing, because the stored tokens are in lower case."),
      code("One field, two uses, and an analyzer of your own", `
PUT /products
{
  "settings": { "analysis": {
    "filter": { "shop_words": { "type": "synonym_graph", "synonyms": ["tv, television"] } },
    "analyzer": {
      "shop":        { "tokenizer": "standard", "filter": ["lowercase", "asciifolding"] },
      "shop_search": { "tokenizer": "standard", "filter": ["lowercase", "asciifolding", "shop_words"] }
    } } },
  "mappings": { "properties": {
    "name": { "type": "text", "analyzer": "shop", "search_analyzer": "shop_search",
              "fields": { "raw": { "type": "keyword" } } }
  } }
}`),
      heading("Endings"),
      text("A stemmer cuts words to a common stem by rules, so \"jumping\" becomes \"jump\". It is quick and sometimes wrong. A dictionary-based filter knows real forms such as \"mice\" and \"mouse\", and needs more memory. If exact forms matter, keep a second field without stemming and give it more weight."),
      heading("Languages"),
      text("There are ready-made analyzers for many languages. If you know the language of a document, use a field or index per language. If one text mixes languages, a neutral analyzer is safer. Chinese and Japanese need special tokenizers, because words are not separated by spaces."),
      heading("Common words"),
      text("Words such as \"the\" are called stop words. Removing them saves little today and breaks searches such as \"to be or not to be\". Usually leave them in. The scoring gives them little weight."),
      heading("Synonyms"),
      text("Applying synonyms at search time lets you change the list without storing everything again. Keep the list short and check it with real queries, since every synonym also brings wrong hits."),
      heading("Typing mistakes"),
      text("Fuzzy search accepts a small edit distance, which is the number of letters to add, remove, change or swap. `\"fuzziness\": \"AUTO\"` allows none for very short words, one for medium ones and two for long ones. Set `prefix_length` so that the first letters must match. It is much quicker."),
      note("For names, a phonetic filter from a plug-in matches by sound. Use it as an extra field with a low weight, because it finds a great deal."),
    ],
    check: {
      question: "Which field type suits filtering by an exact status such as `NEW`?",
      options: ["`text`", "`keyword`", "`long`", "`geo_point`"],
      answer: 1,
      why: "A keyword is stored unchanged, so an exact comparison works.",
    },
  },
  {
    slug: "relevance-and-better-results",
    title: "Relevance and better results",
    summary: "Understand how scores arise, search several fields, reward words that stand together, and mix in popularity.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A database says whether a row matches. A search engine also says how well. The score decides whether people find what they want on the first page."),
      heading("Where a score comes from"),
      text("The default formula is called BM25. It uses three ideas:"),
      list(
        "How often does the word appear in this field? More is better, with less effect each time.",
        "How rare is the word overall? \"Saffron\" says more than \"tea\".",
        "How long is the field? A match in a short title counts more than one in a long text.",
      ),
      text("Add `\"explain\": true` to a search to see the calculation. Scores from different queries cannot be compared. Each shard counts by itself, so with very little test data the order may look odd."),
      heading("Must, should, filter"),
      code("A typical product search", `
GET /products/_search
{
  "query": { "bool": {
    "must":   { "multi_match": { "query": "green tea", "fields": ["name^3", "description"] } },
    "filter": [ { "term": { "in_stock": true } }, { "range": { "price": { "lte": 10 } } } ],
    "should": [ { "match_phrase": { "name": { "query": "green tea", "slop": 1 } } } ]
  } }
}`),
      text("A `filter` only says yes or no. It gives no score and can be cached, so put every exact condition there. A `should` raises the score of those that match. `^3` makes the name three times as important."),
      heading("Several fields"),
      list(
        "`best_fields`: the best single field counts. Good when words belong together, as in a title.",
        "`most_fields`: matches in more fields add up. Good for the same text analyzed in several ways.",
        "`cross_fields`: treats several fields as one. Good for a person's first and last name.",
      ),
      heading("All words or some"),
      text("By default, one matching word is enough. `\"operator\": \"and\"` asks for all of them. `\"minimum_should_match\": \"75%\"` lies between, and tolerates one odd word in a long query."),
      heading("Words side by side"),
      text("`match_phrase` wants the words in order. `slop` allows gaps. Use it as a bonus in `should`, not as a condition, or you lose good results. To make this cheap on large data, store word pairs, called shingles."),
      heading("While typing"),
      text("`match_phrase_prefix` works at once but can be slow. For heavy use, store the beginnings of words, called edge n-grams: \"t\", \"te\", \"tea\". The field type `search_as_you_type` prepares this for you. Search with a normal analyzer, or the query is cut up as well."),
      heading("More than text"),
      text("A `function_score` query mixes in popularity, freshness or distance. Use a gentle curve such as a logarithm, so that one bestseller does not win every search."),
      note("Collect fifty real searches with the results you expect, and run them after each change. Otherwise you repair one search and damage five others without noticing."),
    ],
    check: {
      question: "Where does an exact condition such as \"in stock\" belong?",
      options: ["In `must`", "In `filter`", "In `should`", "In the analyzer"],
      answer: 1,
      why: "It needs no score, and filters can be cached.",
    },
  },
  {
    slug: "aggregations-in-depth",
    title: "Aggregations in depth",
    summary: "Nest groups and measures, understand approximate counts, find unusual terms and search by place.",
    level: "advanced",
    minutes: 8,
    body: [
      text("Aggregations answer questions about many documents at once. They consist of two kinds of parts, and you combine them like building blocks."),
      heading("Buckets and metrics"),
      list(
        "A bucket groups documents: by term, by month, by price range.",
        "A metric calculates something for each group: average, sum, maximum, percentiles.",
        "Pipeline aggregations calculate with results, such as the change from month to month.",
      ),
      code("Revenue per month, and the best brands in each", `
GET /sales/_search
{
  "size": 0,
  "query": { "range": { "sold_at": { "gte": "now-1y/d" } } },
  "aggs": {
    "per_month": {
      "date_histogram": { "field": "sold_at", "calendar_interval": "month", "min_doc_count": 0 },
      "aggs": {
        "revenue": { "sum": { "field": "price" } },
        "brands":  { "terms": { "field": "brand", "size": 3, "order": { "income": "desc" } },
                     "aggs": { "income": { "sum": { "field": "price" } } } }
      }
    }
  }
}`),
      text("`min_doc_count: 0` keeps empty months, so that a chart has no gaps."),
      heading("What is counted"),
      text("Aggregations use the documents that the query finds. A `global` bucket ignores the query, for \"this brand against all brands\". A `post_filter` narrows the hits after the calculation. A shop uses it to show other colours beside the chosen one."),
      heading("Close, but not exact"),
      list(
        "`terms` asks each shard for its best entries and combines them. An entry that is fourth everywhere can be missed. Raise `shard_size` for more accuracy.",
        "`cardinality` estimates how many different values there are, with small memory and an error of a few percent.",
        "`percentiles` are estimated too, and most accurate near the ends such as 99 percent.",
      ),
      heading("Unusual instead of frequent"),
      text("`significant_terms` compares a group with everything else. The most frequent word in complaints may be \"the\". The most unusual may be \"cracked\"."),
      heading("Memory"),
      text("Sorting and grouping read values by column, from a structure on disk called doc values. That is why `keyword` and numbers work and analyzed `text` does not. Beware of nesting several `terms` with many values, because the numbers multiply. A `composite` aggregation walks through all combinations page by page."),
      heading("Places"),
      list(
        "`geo_point` stores latitude and longitude. Filter by box, by distance or by shape, and sort by distance.",
        "A geohash is a short text for a cell of the map. Longer texts mean smaller cells, and neighbours usually share the beginning. A `geohash_grid` counts points per cell for a map.",
        "`geo_shape` stores areas, and answers whether shapes touch or contain each other.",
      ),
      note("Two orders of coordinates are in use. An object has names, `lat` and `lon`. An array is `[lon, lat]`. Mixing them up puts your shops in the sea."),
    ],
    check: {
      question: "Why can a `terms` aggregation be slightly wrong?",
      options: ["It rounds prices", "Each shard reports only its own top entries", "It ignores replicas", "It uses old data"],
      answer: 1,
      why: "A value that just misses the list on several shards may be missing or counted too low.",
    },
  },
  {
    slug: "modelling-and-running-a-cluster",
    title: "Modelling and running a cluster",
    summary: "Handle related data without joins, plan shards for growth, and prepare a cluster for production.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A search engine is not a relational database. It is fast because everything a search needs is already inside one document."),
      heading("Four ways to relate things"),
      list(
        "Copy the data: store the author's name in every article. Reading is quick. A new name means many updates.",
        "Join in the application: search the authors first, then articles with those ids. Fine for few authors.",
        "Nested objects: keep a list of small objects together. Needed when two values must belong to the same item.",
        "Parent and child: separate documents on the same shard. Children can change alone, but searches are slower.",
      ),
      text("Why nested? A plain list of comments is flattened into a list of all names and a list of all stars. A search for \"Asha with 5 stars\" then also finds a product where Asha gave 1 and someone else gave 5."),
      code("Keep each comment together", `
"comments": { "type": "nested", "properties": {
  "name": { "type": "keyword" }, "stars": { "type": "integer" } } }`),
      heading("How many shards?"),
      text("A shard costs memory even if it is empty, and a search asks all of them. Aim for sizes between roughly 10 and 50 GB. Measure with your own documents. For data with a date, create a new index per day or month, or roll over by size. Deleting a whole index is much cheaper than deleting documents."),
      heading("Change without a break"),
      text("Let applications use an alias, which is a second name for an index. To change the mapping, build a new index, copy with `_reindex`, and switch the alias in one step."),
      code("The switch", `
POST /_aliases
{ "actions": [
  { "remove": { "index": "products_v1", "alias": "products" } },
  { "add":    { "index": "products_v2", "alias": "products" } } ] }`),
      text("For one very large customer and many small ones, share an index and use the customer as the routing value, so that a search needs only one shard. Move the large one to its own index."),
      heading("Before production"),
      list(
        "Use three nodes that may become cluster manager, so that a majority can always decide.",
        "Give the Java heap about half of the memory and stay below 32 GB. The rest serves as file cache.",
        "Switch off swapping, raise the limit for open files and use fast disks.",
        "Turn on TLS and logins. Never put a cluster openly on the internet.",
        "Set disk limits. At 95 percent full, indexes become read-only.",
      ),
      heading("Watch and maintain"),
      list(
        "`GET _cluster/health` for the state, and `GET _cat/shards?v` to see where shards are.",
        "`GET _cluster/allocation/explain` tells you why a shard is not placed.",
        "High heap use, long garbage collection and rejected requests are early warnings.",
        "The slow log shows searches that take too long.",
        "Take snapshots to other storage, and practise restoring them. Replicas are no backup, because a wrong delete is copied too.",
      ),
      steps(
        "For a restart one node at a time, stop the reallocation of replicas.",
        "Restart the node and wait until it is back.",
        "Allow reallocation again, wait for green, and take the next node.",
      ),
    ],
    check: {
      question: "Why are replicas not a backup?",
      options: ["They are too slow", "Mistakes are copied to them as well", "They are not encrypted", "They hold only half of the data"],
      answer: 1,
      why: "A wrong deletion reaches every copy within moments. A snapshot keeps the earlier state.",
    },
  },
];
