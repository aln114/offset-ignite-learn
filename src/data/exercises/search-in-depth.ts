import type { ExerciseSet } from "../types";

export const searchInDepth: ExerciseSet = {
  "search-from-zero": [
    {
      task: "Write the short form of a request that reads only the document 5 from the index `trails`, and only its field `name`.",
      answer: "`GET /trails/_doc/5?_source_includes=name`. No search is needed, because you know the ID.",
    },
    {
      task: "A colleague runs the practice command without `127.0.0.1:` in front of the port on a computer in a café network. What is the danger?",
      answer: "Docker then opens the port on all network addresses. Security is off, so others in the network could read, change and delete all data.",
    },
    {
      task: "Search for the word `forest` in the field `text`. Which document do you expect?",
      answer: "Document 4, Fox Forest Path.",
      code: `
GET /trails/_search
{"query": {"match": {"text": "forest"}}}`,
    },
  ],
  "documents-step-by-step": [
    {
      task: "You send `PUT /notes/_doc/1` with `{\"done\": true}` only. What does the document contain afterwards?",
      answer: "Only the field `done`. A `PUT` replaces the whole document. For one field, use `POST /notes/_update/1` with `doc`.",
    },
    {
      task: "A program reads a document with `_seq_no` 8 and `_primary_term` 2, changes the price, and wants to be sure that nobody else changed it. Write the first line of the request.",
      answer: "`PUT /notes/_doc/1?if_seq_no=8&if_primary_term=2`, followed by the complete new document.",
    },
    {
      task: "When is `retry_on_conflict` a bad idea?",
      answer: "When the new value depends on what the person saw, for example a text edited in a form. A blind retry would write over the other change. It fits work where the order does not matter, such as adding to a counter.",
    },
  ],
  "where-a-document-lives": [
    {
      task: "Your answer to a write contains `\"_shards\":{\"total\":3,\"successful\":3}`. How many replicas does the index have?",
      answer: "Two. The total counts the primary and its replicas.",
    },
    {
      task: "You have an index with 4 primary shards, and it is too small. A colleague wants to set `number_of_shards` to 8 in the settings. What do you answer?",
      answer: "The node refuses this, since the place of each document depends on the number. Create a new index with 8 shards and copy the data with `_reindex`, or use the split function, which also builds a new index.",
    },
    {
      task: "Name one advantage and one risk of your own routing value.",
      answer: "A search for one customer only asks one shard, which is fast. But a very large customer fills one shard much more than the others.",
    },
  ],
  "inside-a-shard": [
    {
      task: "A test stores a document and searches for it in the next line. It fails sometimes. Give two correct repairs.",
      answer: "Write with `?refresh=wait_for`, which waits until the next refresh has made it visible, or call `POST /index/_refresh` once before searching. Reading by ID would also work, but it tests something else.",
    },
    {
      task: "Which of these make data safe against a power cut: refresh, flush, the translog?",
      answer: "Flush and the translog. A refresh only makes documents visible.",
    },
    {
      task: "Your colleague runs `_forcemerge` every night on the index that gets new orders all day. What do you say?",
      answer: "Leave it out. The index still changes, so new small segments appear at once. The work loads the disks, and very large segments are later merged only rarely. Force a merge only on indexes that are finished.",
    },
  ],
  "mapping-by-hand": [
    {
      task: "Choose types for: customer number, price with two decimals, comment text, order state (open, paid, sent), day of delivery.",
      answer: "`keyword`, `scaled_float` with factor 100 (or whole cents as `long`), `text`, `keyword`, `date`.",
    },
    {
      task: "Why does `_source` still show 3.9 although the index works with 3?",
      answer: "`_source` is the original text that you sent. It is stored without change. The number for search and sorting is built from it separately.",
    },
    {
      task: "A program writes directly to `shop_v1`. What do you have to do once, before the trick with the alias works?",
      answer: "Change the program so that it uses the alias `shop` for reading and writing. Only then can you exchange the index behind it.",
    },
  ],
  "build-an-analyzer": [
    {
      task: "Write the filter list that turns `The Crème` into the single token `creme`, using the parts from this lesson.",
      answer: "`[\"lowercase\", \"asciifolding\", \"my_stop\"]`. After `lowercase`, the word \"the\" is in the stop list and is removed.",
    },
    {
      task: "A shop stores the category as `garden/tools/saws`. Customers click on `garden/tools` and want all products below it. Which tokenizer helps, and which query?",
      answer: "Index the field with `path_hierarchy` and `keyword` as search analyzer, so that the query stays one token. Then `match` or `term` for `garden/tools` finds all products below.",
    },
    {
      task: "You add a new stop word to the analyzer of a large index. Why do old documents still contain it?",
      answer: "They were analysed when they were stored. Only new documents pass the new chain. Copy the data into a new index.",
    },
  ],
  "exact-search-and-filters": [
    {
      task: "Write the condition \"level is easy or medium, and at most 10 km\".",
      answer: "Two entries under `filter`: `{\"terms\": {\"level\": [\"easy\",\"medium\"]}}` and `{\"range\": {\"km\": {\"lte\": 10}}}`.",
    },
    {
      task: "A page shows \"opened in the last 24 hours\" and uses `\"gte\": \"now-24h\"`. It is asked 500 times per second. What small change can help?",
      answer: "`now-24h/m` rounds to the minute. All requests in the same minute then ask for the same thing, and the result can be reused.",
    },
    {
      task: "A `term` search for `Heron Lake Loop` in the field `name` finds nothing. Name two repairs.",
      answer: "Search in `name.raw`, which holds the whole value as one token, or use `match` on `name` if single words are enough.",
    },
  ],
  "match-and-bool-worked": [
    {
      task: "Users type about five words. You want all words for up to two words, else 60 percent. Write the value.",
      answer: "`\"minimum_should_match\": \"2<60%\"`. For five words, 60 percent are three.",
    },
    {
      task: "Your test with ten documents and five shards shows a worse document in first place. What do you do before you change the query?",
      answer: "Repeat the test with one primary shard, or with `search_type=dfs_query_then_fetch`. The counts per shard are probably the reason.",
    },
    {
      task: "Write a query for trails that mention \"walk\", must be easy, and move up when they mention \"river\".",
      answer: "`walk` goes to `must`, `easy` to `filter`, `river` to `should`.",
      code: `
{"query": {"bool": {
  "must":   {"match": {"text": "walk"}},
  "filter": {"term": {"level": "easy"}},
  "should": {"match": {"text": "river"}}}}}`,
    },
  ],
  "bm25-by-hand": [
    {
      task: "Calculate the score of document 3 for \"lake\". It has 10 tokens, everything else is as above.",
      answer: "Length part = 0.25 + 0.75 * 10 / 10.1667 = 0.9877. tf = 1 / (1 + 1.2 * 0.9877) = 0.4576. Score = 0.6931 * 0.4576 = 0.3172. The server says 0.31719413.",
    },
    {
      task: "A word occurs in 5 of 100 documents. Calculate idf.",
      answer: "ln(1 + (100 - 5 + 0.5) / (5 + 0.5)) = ln(1 + 17.3636) = ln(18.3636) = 2.9104.",
    },
    {
      task: "A colleague shows the score with a percent sign to the customers. Explain in one sentence why this is wrong.",
      answer: "BM25 has no upper limit that means \"perfect\", and the value depends on the query and on all other documents, so it only gives an order.",
    },
  ],
  "several-fields-one-query": [
    {
      task: "The field `name` gives a document 2.0 points, `text` gives 1.0, `tags_text` gives 0.5. What is the score for `best_fields` with a `tie_breaker` of 0.2, and what for `most_fields`?",
      answer: "2.0 + 0.2 * (1.0 + 0.5) = 2.3 for `best_fields`. For `most_fields` it is 3.5.",
    },
    {
      task: "You search books by title, subtitle and author. One box is used for things like \"history cooking miller\". Which way do you choose?",
      answer: "The author and the title are different things, but the words of one search are spread over them. `cross_fields` with a weight on the title is a good start, or a `copy_to` field for finding plus a `should` on the title for the order.",
    },
    {
      task: "Why is `copy_to` a decision that you cannot change quickly?",
      answer: "It works while a document is stored. For the documents that are already there, you have to index again.",
    },
  ],
  "phrases-and-half-words": [
    {
      task: "The text is \"guide to old stone bridges\". Which `slop` does the phrase \"old bridges\" need at least?",
      answer: "1. The word \"bridges\" has to move one place, because \"stone\" stands between.",
    },
    {
      task: "Which tool do you take: a) part numbers that begin with \"AX-\", b) a search box with suggestions for 2 million products, c) quoted text in an archive of letters?",
      answer: "a) `prefix` on a `keyword` field. b) `search_as_you_type` or `edge_ngram`, because it is asked at each key press. c) `match_phrase`.",
    },
    {
      task: "Why is a rescore with a window of 100 often as good as a phrase over all hits?",
      answer: "People look only at the first pages. The good documents are already near the top after the cheap search, and the closer look only changes their order.",
    },
  ],
  "steer-the-ranking": [
    {
      task: "Calculate the added value of trail 2 with 95 likes, `factor` 0.1 and `log1p`. Add its text score 0.27296.",
      answer: "log10(1 + 9.5) = log10(10.5) = 1.0212. Together 1.2942, as the server says.",
    },
    {
      task: "`origin` is 100, `offset` 20, `scale` 50. Which value does a price of 170 get with `gauss` and the default `decay`?",
      answer: "170 is 100 + 20 + 50, so exactly 0.5.",
    },
    {
      task: "The shop wants products with a high profit first. What do you recommend?",
      answer: "Add a small, limited part for the profit to the text score, for example a weight with `max_boost`, and measure clicks. If profit wins over the text, people see things they did not search for and leave.",
    },
  ],
  "accents-stems-and-languages": [
    {
      task: "A visitor types \"señor\". Texts with \"señor\" should come first, and texts with \"senor\" after them. Describe the fields.",
      answer: "A main field with `asciifolding` finds both forms, and a subfield without folding gives extra points for the exact writing. Search both with `most_fields`.",
    },
    {
      task: "You have product texts in English, French and Italian, all three for each product. One index or three?",
      answer: "One index with three fields such as `text_en`, `text_fr`, `text_it`. Each has the analyzer of its language, and a search uses the field of the visitor's language.",
    },
    {
      task: "Why must a stemmer run on the search words as well?",
      answer: "Stored is `ski`. If the query stays `skis`, the tokens differ and nothing is found. Both sides need the same chain.",
    },
  ],
  "synonyms-stop-words-typos": [
    {
      task: "How many changes lie between \"granite\" and \"grantie\"? Will `AUTO` find it?",
      answer: "One, a swap of two neighbours. \"grantie\" has seven letters, so two are allowed. It is found.",
    },
    {
      task: "Write a rule so that a search for \"nyc\" also finds texts with \"new york city\", but not the other way round.",
      answer: "`nyc => nyc, new york city` in a `synonym_graph` filter at search time. A search for \"new york city\" does not touch the left side.",
    },
    {
      task: "Your search has `english` for a music shop. Fans complain that they cannot find the band \"The The\". Why, and what helps?",
      answer: "The analyzer removes \"the\" on both sides, so nothing is left. Add a subfield with the `standard` analyzer and search in it, too.",
    },
  ],
  "buckets-and-metrics-worked": [
    {
      task: "Write an aggregation: the highest number of likes per level.",
      answer: "A `terms` bucket on `level` and a `max` metric in it.",
      code: `
GET /trails/_search
{"size": 0, "aggs": {"per_level": {"terms": {"field": "level"},
   "aggs": {"most_likes": {"max": {"field": "likes"}}}}}}`,
    },
    {
      task: "100 measured times have a standard deviation of 40 ms. What is the standard error of the average?",
      answer: "40 / square root of 100 = 40 / 10 = 4 ms.",
    },
    {
      task: "The query finds 200 hits, and a `global` bucket shows 5,000. Is this a mistake?",
      answer: "No. `global` ignores the query and counts all documents in the index.",
    },
  ],
  "approximate-numbers-and-surprises": [
    {
      task: "In the group 30 of 100 use version 7.2, in the whole index 300 of 1,000. Is 7.2 significant?",
      answer: "No. The share is 30 percent in both. The value is frequent but not unusual.",
    },
    {
      task: "`doc_count_error_upper_bound` is 500, and the tenth group has 520 documents. What do you do?",
      answer: "Do not trust the lower end of the list. Repeat with a larger `shard_size`, until the error is small.",
    },
    {
      task: "Why can the 99th percentile of a week not be calculated from the seven values of the days?",
      answer: "The days have different numbers of visits, and a percentile depends on the order of all single values. The average of seven percentiles is not a percentile. Ask for the whole week in one request.",
    },
  ],
  "maps-and-distances": [
    {
      task: "Which tool: a) \"flats in the visible part of the map\", b) \"delivery possible to this address, the delivery area is a drawn line\", c) \"nearest five charging stations\"?",
      answer: "a) `geo_bounding_box`. b) Store the area as `geo_shape` and ask with the point of the address. c) Sort by `_geo_distance` with `size: 5`.",
    },
    {
      task: "Two shops have the geohashes `u0qnz` and `u0qpb`. Can you say that they are far apart?",
      answer: "No. They may lie on both sides of a border between two cells. Only a common beginning proves nearness, a different one proves nothing.",
    },
    {
      task: "Why does a circle search of 5 km first use a rectangle?",
      answer: "Comparing four border values is very cheap and removes nearly all points. The expensive distance is then calculated only for the few that are left.",
    },
  ],
  "relations-four-ways": [
    {
      task: "Two trails with 4 and 6 nested reviews are stored. What do `_count` and `_cat/indices` show?",
      answer: "`_count` shows 2. `_cat/indices` shows 12: two main documents and ten hidden ones.",
    },
    {
      task: "A shop copies the name of the supplier into 2 million products. The supplier gets a new name twice in ten years. Is copying a mistake?",
      answer: "No. Every search profits from the copy, and one large update in years is cheap.",
    },
    {
      task: "Why can a child document not simply get another parent by an update?",
      answer: "The new parent may live on another shard. The child must be deleted under the old routing and stored again with the new one.",
    },
  ],
  "grow-an-index": [
    {
      task: "You store 6 GB of logs per day, keep them for 90 days, and want about 30 GB per shard with one replica. Which period do you choose for one index, and how many shards are there in total?",
      answer: "A period of five days gives 30 GB, so one primary shard each. A week with 42 GB is also fine for logs. With five days there are 18 indexes, each with a primary and a replica, so 36 shards.",
    },
    {
      task: "Why does a template need the word `priority`?",
      answer: "Two templates can fit the same name. The one with the higher priority wins.",
    },
    {
      task: "A program forgets the filter on the customer once and shows foreign data. How can the design make this harder?",
      answer: "Give the program only the alias of the customer, which contains filter and routing, and take away its right to use the shared index directly.",
    },
  ],
  "three-nodes-hands-on": [
    {
      task: "Your index has 3 primary shards and 1 replica on 3 nodes. How many nodes may fail at the same time without lost data?",
      answer: "One for sure. If two fail at once, both copies of a shard may be gone. With 2 replicas, two nodes may fail.",
    },
    {
      task: "The status is yellow since you created an index on your laptop. What is the reason and the simplest repair?",
      answer: "The replica may not be on the same node as its primary. Set `number_of_replicas` to 0 for this test index.",
    },
    {
      task: "Somebody stopped all six nodes for new disks, and only four came back quickly. What does the setting `gateway.expected_data_nodes: 6` together with `gateway.recover_after_time: 5m` achieve?",
      answer: "The cluster waits for all six, at most five minutes, before it begins to build missing copies. So data is not copied around for nothing.",
    },
  ],
  "read-the-vital-signs": [
    {
      task: "The heap goes from 40 to 70 percent and back all day. Is this a problem?",
      answer: "No. This is the normal saw of filling and cleaning. It would be a problem if the low points rose or stayed above 75 percent.",
    },
    {
      task: "How many threads for writing and for searching do you expect on a node with 8 cores?",
      answer: "8 for writing, and 8 * 3 / 2 + 1 = 13 for searching.",
    },
    {
      task: "Write a request that shows the names of the nodes, their free disk and their heap, sorted by heap, highest first.",
      answer: "`GET /_cat/nodes?v&h=name,disk.avail,heap.percent&s=heap.percent:desc`.",
    },
  ],
  "going-live-and-backup": [
    {
      task: "A machine has 128 GB of memory. How large do you make the heap?",
      answer: "About 30 GB, not 64. Above about 32 GB, Java needs longer addresses. The rest helps as file memory. If the heap is really too small, run more nodes.",
    },
    {
      task: "Make a short list of five things that you check on the day before going live.",
      answer: "For example: security on and port closed to the outside, heap and swap set, three nodes that may become cluster manager, alerts for disk and heap, and a snapshot that was restored as a test.",
    },
    {
      task: "Why can you delete snapshot `one` without damage to snapshot `two`?",
      answer: "The cluster removes only files that no other snapshot uses. Files that `two` shares with `one` stay.",
    },
  ],
};
