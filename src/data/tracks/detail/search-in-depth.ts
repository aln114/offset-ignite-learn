import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const searchInDepthLessons: Lesson[] = [
  {
    slug: "search-from-zero",
    title: "From nothing to your first search",
    summary: "Start OpenSearch on your own computer, store one document, find it again, and read every part of the answer.",
    level: "beginner",
    minutes: 13,
    body: [
      text("Start here if you have never used a search engine from the inside. All later lessons use the node and the small data set from this lesson. Every answer you see in this course came from a real node with version 3.10.1, the current version in December 2026. Long answers are shortened."),
      heading("What a search engine does for you"),
      text("Imagine a website with 50,000 hiking trails. A visitor types \"easy walk lake\". A normal database can look for exact values very well, but here you need more. You want trails that contain some of the words, you want the best ones first, and you want them in a few milliseconds."),
      text("OpenSearch does this job. It is a server program that stores your data as documents and prepares every word for fast search. You talk to it over HTTP, the same protocol that your browser uses. You send text in the JSON format, and you get JSON back."),
      text("OpenSearch began in 2021 as a copy of Elasticsearch 7.10, so the two look alike. Since then they have grown apart. Old tutorials for one often work for the other, but newer features differ. Inside both works Lucene, a Java library that does the real searching."),
      heading("Start one node"),
      text("A running OpenSearch program is called a node. The easiest way to get one is Docker. If you do not know Docker yet, copy the command and learn the details later."),
      code("One node for practice, bash on Linux or Mac", `
docker network create search-net
docker run -d --name search --network search-net -p 127.0.0.1:9200:9200 \\
  -e discovery.type=single-node \\
  -e DISABLE_SECURITY_PLUGIN=true \\
  -e "OPENSEARCH_JAVA_OPTS=-Xms512m -Xmx512m" \\
  opensearchproject/opensearch:3.10.1`),
      list(
        "`docker network create` makes a small private network, so that a second container can find this one by its name.",
        "`single-node` tells the node not to look for others.",
        "`127.0.0.1:9200` means that only your own computer can reach it.",
        "`-Xms512m -Xmx512m` gives it 512 megabytes of memory for its objects. This is enough for practice.",
        "`DISABLE_SECURITY_PLUGIN` switches off passwords and encryption.",
      ),
      note("Switch security off only on your own computer with test data. A server without it gives everybody on the network all data. A normal installation asks for a user and uses `https`."),
      text("The start takes up to a minute. Then ask who is there:"),
      code("Is it awake?", `
curl http://localhost:9200

"cluster_name" : "docker-cluster",
"version" : { "distribution" : "opensearch", "number" : "3.10.1",
              "lucene_version" : "10.6.0" }`),
      text("If `curl` says that the connection was reset, the node is still starting. Wait and try again."),
      heading("The shape of a request"),
      text("Every request has up to four parts: a method, a path, parameters after a question mark, and a body."),
      code("The same request in two forms", `
curl -X PUT "http://localhost:9200/start/_doc/1?refresh=true" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Heron Lake Loop", "km": 6.5}'

PUT /start/_doc/1?refresh=true
{"name": "Heron Lake Loop", "km": 6.5}`),
      text("The second form is shorter, and this course uses it. You can type it in Dev Tools, a page of OpenSearch Dashboards. Dashboards is the web interface, a second program:"),
      code("The web interface", `
docker run -d --name dash --network search-net -p 127.0.0.1:5601:5601 \\
  -e 'OPENSEARCH_HOSTS=["http://search:9200"]' \\
  -e DISABLE_SECURITY_DASHBOARDS_PLUGIN=true \\
  opensearchproject/opensearch-dashboards:3.10.0`),
      text("After a minute, open `http://localhost:5601/app/dev_tools`. Type a request on the left, press the small arrow beside it, and read the answer on the right. Without Dashboards, `curl` works for everything: add the server address, the header line and the quotes."),
      text("Now the parts:"),
      list(
        "`PUT` stores something at an address that you choose. `POST` lets the server decide or starts an action. `GET` reads, `DELETE` removes.",
        "`start` is the index. An index is a named collection of documents. It appears by itself when you store the first document.",
        "`_doc` is a fixed word for \"one document\". In old tutorials you see a changing name here, the type. Types no longer exist.",
        "`1` is the identifier of the document, its ID.",
      ),
      heading("Read it back, then search"),
      code("By its ID", `
GET /start/_doc/1

{"_index":"start","_id":"1","_version":1,"_seq_no":0,"_primary_term":1,
 "found":true,"_source":{"name":"Heron Lake Loop","km":6.5}}`),
      text("Names that begin with an underscore are metadata, facts about the document. Your own data is in `_source`, exactly as you sent it."),
      text("Getting by ID is no search. You already knew the address. Now ask with a word:"),
      code("Search", `
GET /start/_search
{"query": {"match": {"name": "lake"}}}`),
      text("The word is written small here and large in the document, and it is still found. A later lesson shows why."),
      heading("The practice data"),
      text("Delete the first try with `DELETE /start`. Then create the index for this course. The part `mappings` says which kind of data each field holds. For now, only copy it."),
      code("The index", `
PUT /trails
{"settings": {"number_of_shards": 1, "number_of_replicas": 0},
 "mappings": {"properties": {
  "name": {"type": "text", "fields": {"raw": {"type": "keyword"}}},
  "text": {"type": "text"},      "region": {"type": "keyword"},
  "level": {"type": "keyword"},  "km": {"type": "float"},
  "climb_m": {"type": "integer"},"opened": {"type": "date"},
  "tags": {"type": "keyword"},   "likes": {"type": "integer"},
  "start": {"type": "geo_point"}}}}`),
      text("Then store the six trails and make them visible for search with the last line. Dev Tools can send all of it at once if you select the whole block."),
      code("Six documents", `
PUT /trails/_doc/1
{"name":"Heron Lake Loop","text":"Flat path around the lake with a wooden bridge.",
 "region":"north","level":"easy","km":6.5,"climb_m":40,"opened":"2019-04-12",
 "tags":["lake","family"],"likes":320,"start":"47.52,8.60"}

PUT /trails/_doc/2
{"name":"Old Mill Walk","text":"A quiet walk along the river, past an old mill and a small lake.",
 "region":"north","level":"easy","km":4.2,"climb_m":60,"opened":"2020-05-03",
 "tags":["river","family"],"likes":95,"start":"47.55,8.66"}

PUT /trails/_doc/3
{"name":"Granite Ridge","text":"Steep ridge path with chains. The lake is far below.",
 "region":"south","level":"hard","km":14.8,"climb_m":1250,"opened":"2018-06-20",
 "tags":["ridge","views"],"likes":410,"start":"46.60,8.55"}

PUT /trails/_doc/4
{"name":"Fox Forest Path","text":"Shady forest walk on soft ground.",
 "region":"east","level":"easy","km":5.1,"climb_m":120,"opened":"2021-03-28",
 "tags":["forest","family","dogs"],"likes":60,"start":"47.40,9.30"}

PUT /trails/_doc/5
{"name":"Two Lakes Traverse",
 "text":"Long day between two mountain lakes, with a steep climb in the middle.",
 "region":"south","level":"medium","km":17.3,"climb_m":820,"opened":"2019-07-01",
 "tags":["lake","views"],"likes":275,"start":"46.65,8.61"}

PUT /trails/_doc/6
{"name":"Chapel Hill","text":"Short climb to a chapel with a wide view.",
 "region":"east","level":"medium","km":3.4,"climb_m":310,"opened":"2022-05-14",
 "tags":["views"],"likes":18,"start":"47.36,9.41"}

POST /trails/_refresh`),
      heading("Read a search answer"),
      code("Which trails mention a mill?", `
GET /trails/_search?_source=name,km
{"query": {"match": {"text": "mill"}}}

{"took": 2, "timed_out": false,
 "_shards": {"total": 1, "successful": 1, "skipped": 0, "failed": 0},
 "hits": {"total": {"value": 1, "relation": "eq"}, "max_score": 0.60663104,
  "hits": [{"_index": "trails", "_id": "2", "_score": 0.60663104,
            "_source": {"km": 4.2, "name": "Old Mill Walk"}}]}}`),
      list(
        "`took`: milliseconds that the search needed inside the server.",
        "`_shards`: how many parts of the index were asked, and how many failed. A search can answer although a part failed, so look at `failed` in your programs.",
        "`total`: how many documents match. `eq` means the number is exact. For more than 10,000 hits you get `gte`, \"at least\", unless you ask with `track_total_hits`.",
        "`hits`: the documents, best first. Without the parameter `size` you get ten.",
        "`_score`: how well the document fits. Higher is better.",
      ),
    ],
    check: {
      question: "A search returns `\"total\": {\"value\": 10000, \"relation\": \"gte\"}`. What does it say?",
      options: ["Exactly 10,000 documents match", "The index holds 10,000 documents", "The search stopped because of an error", "At least 10,000 documents match, and OpenSearch did not count further"],
      answer: 3,
      why: "`gte` means greater than or equal. Counting every hit costs time, so the exact count is only made when you ask for it.",
    },
  },
  {
    slug: "documents-step-by-step",
    title: "Create, change and delete documents safely",
    summary: "Store, update and delete documents, avoid lost changes between two users, and send many documents at once.",
    level: "beginner",
    minutes: 13,
    body: [
      text("You need the running node from the first lesson. All requests here use a new index with the name `notes`."),
      heading("A document never changes"),
      code("Store, then store again under the same ID", `
PUT /notes/_doc/1
{"title": "Buy boots", "done": false}
{"_id":"1","_version":1,"result":"created","_seq_no":0,"_primary_term":1}

PUT /notes/_doc/1
{"title": "Buy hiking boots", "done": false}
{"_id":"1","_version":2,"result":"updated","_seq_no":1,"_primary_term":1}`),
      text("The first answer says `created`, the second `updated`. It sounds as if the document was edited. In fact, OpenSearch wrote a completely new document and marked the old one as deleted. This matters: when you send a `PUT` with only one field, all other fields are gone."),
      text("If the ID is not important to you, let the server invent one with `POST /notes/_doc`. The answer then contains something like `\"_id\":\"To88q6IBkSxtCETLVGE1\"`. This is also the fastest way, because no old version must be looked up."),
      text("If a document must not exist yet, use `_create`. For ID 1 the server refuses with status 409 and the reason `document already exists`. The number 409 means conflict."),
      heading("Why does search not see it at once?"),
      text("Store a new document and search for it in the same moment. You often get zero hits, while `GET /notes/_doc/1` finds it. Reading by ID is always current. Search sees new data only after a refresh, which normally happens every second. People call this near real time."),
      text("In a test you can add `?refresh=true` to the write. In production, do not do this for every document. It creates much extra work."),
      heading("Change only one field"),
      code("A partial update", `
POST /notes/_update/1
{"doc": {"done": true}}
{"_version":3,"result":"updated"}

(the same request again)
{"_version":3,"result":"noop"}`),
      text("You send only the new part. The server reads the old document, merges your part into it, and writes the new document. This all happens on the shard, so the data does not travel over the network twice. `noop` means \"no operation\": nothing was different, so nothing was written."),
      text("Objects are merged, but arrays are replaced as a whole. To add one element to an array, use a script."),
      heading("Count with a script"),
      code("A counter that creates itself", `
POST /notes/_update/visits?retry_on_conflict=3
{"script": {"source": "ctx._source.count += params.n",
            "params": {"n": 1}},
 "upsert": {"count": 1}}`),
      text("Send it twice, and `GET /notes/_source/visits` returns `{\"count\":2}`."),
      list(
        "The script is written in Painless, a small safe language of OpenSearch. `ctx._source` is the document.",
        "Values go into `params`. Then the script text stays the same, and the server compiles it only once.",
        "`upsert` is the document for the case that nothing exists yet.",
        "`retry_on_conflict` repeats the work when another request changed the document in between. For a counter this is right, because the order of additions does not matter.",
      ),
      heading("Two people, one document"),
      text("Mara and Jon open the same note. Mara saves, then Jon saves. Jon never saw Mara's change, and now it is lost. This is called a lost update."),
      text("Some databases lock the row while someone edits it. This is the pessimistic way. OpenSearch takes the optimistic way: it expects that conflicts are rare, and only checks when you write."),
      text("For this check, every write gets a sequence number, `_seq_no`. It counts all changes in the shard. `_primary_term` counts how often the main copy of the shard had to be replaced. Together they name one exact state."),
      code("Write only if nothing has changed since I read it", `
PUT /notes/_doc/1?if_seq_no=2&if_primary_term=1
{"title": "Buy hiking boots", "done": true, "size": 43}
{"result":"updated","_seq_no":4}

PUT /notes/_doc/1?if_seq_no=2&if_primary_term=1
{"title": "late"}
409  version conflict, required seqNo [2], primary term [1].
     current document has seqNo [4] and primary term [1]`),
      text("Your own numbers may differ, because all writes to this shard are counted. The second writer gets the status 409. The program must now read the document again, apply the change again or ask the person, and write with the new numbers."),
      text("Old texts use the parameter `version` for this. That way is gone for internal versions. But there is a second use that still works."),
      heading("When the truth is in another database"),
      text("Often a database holds the original, and OpenSearch is a searchable copy. Changes can arrive in the wrong order. If the database has its own growing version number or a time stamp, send it along:"),
      code("The higher number wins", `
PUT /notes/_doc/7?version=20&version_type=external
{"title": "from db"}
(created with "_version": 20)

PUT /notes/_doc/7?version=19&version_type=external
{"title": "old"}
409  current version [20] is higher or equal to the one provided [19]`),
      text("Now a late message cannot overwrite newer data. The program can simply ignore this 409."),
      heading("Many documents in one request"),
      text("One request per document wastes time on the way through the network. The bulk request puts many orders together."),
      code("Three orders, one fails", `
POST /_bulk
{"index":{"_index":"notes","_id":"10"}}
{"title":"Water bottle"}
{"create":{"_index":"notes","_id":"1"}}
{"title":"Already there"}
{"delete":{"_index":"notes","_id":"10"}}

{"took":35,"errors":true,"items":[
 {"index":  {"_id":"10","status":201}},
 {"create": {"_id":"1", "status":409,"error":{"type":"version_conflict_engine_exception"}}},
 {"delete": {"_id":"10","status":200}}]}`),
      text("The whole request has the HTTP status 200, although one part failed. A bulk request is no transaction. Each line stands alone. So always check `errors`, and then go through `items`."),
      text("The odd format has a reason. Each JSON object is on one line, and the last line ends with a line break. The node can cut the text at the line breaks and pass the pieces to the right shards without reading the whole JSON. This saves memory."),
      text("How large should one bulk request be? Think in megabytes, not in documents. Begin with 5 to 15 MB, measure, and stop growing when the speed no longer improves."),
      heading("Read many, delete one, delete by search"),
      list(
        "`GET /_mget` with a list of IDs reads many documents in one go. For a missing one, you get `\"found\":false` in its place, and the others still come.",
        "`HEAD /notes/_doc/1` only answers 200 or 404. Use it to ask whether a document exists.",
        "`DELETE /notes/_doc/7` answers `deleted`, a second time 404 with `not_found`.",
        "`POST /notes/_delete_by_query` deletes everything that a query finds, and `_update_by_query` changes it.",
      ),
      note("For deleting a huge part of an index, `_delete_by_query` is slow, because each document is marked one by one. Dropping a whole index takes a moment. Later you will learn to cut data into several indexes for this reason."),
    ],
    check: {
      question: "A nightly job sends 5,000 documents with `_bulk` and gets HTTP status 200. What must it do next?",
      options: ["Nothing, 200 means that all documents are stored", "Look at `errors` and check each failed entry in `items`", "Send the same request again to be safe", "Call `_refresh`, because only then errors appear"],
      answer: 1,
      why: "A bulk request is answered with 200 even when single entries fail. The truth stands in `errors` and `items`.",
    },
  },
  {
    slug: "where-a-document-lives",
    title: "Follow a write and a search through the cluster",
    summary: "Trace how OpenSearch finds the shard of a document, copies it, and collects results from many shards.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("You can use OpenSearch without this knowledge. But most questions about speed, paging and missing data are answered here. Some examples use an index `visits` that I filled with 30,000 page visits on three shards. You do not have it. Just read along there."),
      heading("Four words first"),
      list(
        "Node: one running OpenSearch program.",
        "Cluster: several nodes with the same cluster name that share the work.",
        "Shard: one part of an index. Each shard is a complete small search engine.",
        "Replica: a copy of a shard on another node. The original is the primary shard.",
      ),
      text("One node is elected as cluster manager. It decides where shards live and keeps the list of all indexes. It does not stand in the way of your data, because every node knows this list, too. Old texts call it the master."),
      text("You can send any request to any node. The node that receives it is called the coordinating node for this request. It passes the work on and collects the answers."),
      heading("Which shard gets the document?"),
      text("The node must find the place again later without searching everywhere. So it calculates it:"),
      code("The rule, simplified", `
shard = hash(routing) % number_of_primary_shards`),
      text("`routing` is normally the ID of the document. The hash function turns it into a large number. The remainder after division gives the shard number."),
      text("This is why you cannot simply change the number of primary shards. With another divisor, the same ID would lead to another shard, and old documents would seem lost. My node refuses the try with `Can't update non dynamic settings`. The current default is one primary shard and one replica. Old texts say five."),
      text("You can also set the routing yourself. All documents with the same routing value go to the same shard. A search with this value then asks only this one shard:"),
      code("Ask which shards would work", `
GET /visits/_search_shards?routing=u5
(one entry: shard 2 of index visits, although the index has three)`),
      heading("The way of a write"),
      steps(
        "Your program sends the document to any node. This node calculates the shard.",
        "It passes the document to the node that holds the primary shard.",
        "The primary checks the document, gives it a sequence number, and stores it.",
        "The primary sends it to all replicas that are in good order, at the same time.",
        "When all of them have answered, your program gets its answer.",
      ),
      text("In the answer, `\"_shards\":{\"total\":2,\"successful\":1,\"failed\":0}` tells you how this went. Two copies are wanted, one was written. On my single node, the replica has no place to live, because a copy on the same node would protect nothing. So the number is 1, and this is no error."),
      code("Demand more living copies before the write starts", `
PUT /trails/_doc/2?wait_for_active_shards=4&timeout=2s
503  Not enough active copies to meet shard count of [4] (have 1, needed 4)`),
      text("The normal value is 1: only the primary must be there. A higher value lowers the risk that you write while copies are missing. It is only a check before the write, no promise that all copies got the data afterwards. Old texts call a similar option `consistency`."),
      text("A partial update takes the same way. The primary reads the old document, applies the change, and sends the complete new document to the replicas, not only the change. So the copies cannot drift apart when messages overtake each other."),
      heading("The way of a read by ID"),
      text("Reading one document needs one copy, primary or replica. The coordinating node takes turns between them. This is why replicas make reading faster when they are on other machines."),
      text("For a very short time, a replica may not have a new document yet, while the primary has it. Your program gets a confirmed write only after the replicas have it, too."),
      heading("The way of a search"),
      text("A search does not know where good documents are. It must ask one copy of every shard. This happens in two rounds."),
      steps(
        "Query phase: each shard finds its own best hits and returns a short list. The list holds only IDs and the values for sorting.",
        "The coordinating node merges the lists and picks the best ones of all.",
        "Fetch phase: it asks only the shards that own these winners for the complete documents.",
      ),
      text("So with three shards and `size` 10, 30 short entries travel, but only 10 whole documents."),
      heading("Why page 1,000 is expensive"),
      text("You ask for `from` 9,990 and `size` 10. Each shard does not know which of its hits will survive. So each must send its best 10,000 entries. With three shards, the coordinating node sorts 30,000 entries and throws away 29,990. The cost grows with the number of shards times the depth."),
      code("The brake", `
GET /trails/_search?from=10000&size=10
400  Result window is too large, from + size must be less than or
     equal to: [10000] but was [10010].`),
      text("Do not just raise the limit. People rarely read page 1,000. If a program needs all hits, there is a better way."),
      heading("Read all hits with a point in time"),
      text("A point in time, short PIT, freezes the view of the index. New data does not disturb your reading. Then you ask for \"the next ones after this value\" and not for page numbers. Each shard can jump to the place, so page 1,000 costs as much as page 1."),
      code("Page through 4,447 hits", `
POST /visits/_search/point_in_time?keep_alive=2m
{"pit_id": "p5y9QQMG..."}

GET /_search
{"size": 2, "query": {"term": {"page": "map"}},
 "pit": {"id": "p5y9QQMG...", "keep_alive": "2m"},
 "sort": [{"ms": "desc"}, {"_shard_doc": "asc"}]}
sort values of the hits: [3988, 8589942067]  [3946, 8589935914]

(next page: the same request, plus the values of the last hit)
 "search_after": [3946, 8589935914]`),
      text("`_shard_doc` is a number that is different for every document. It is needed because many documents can have the same value in `ms`. Without it, hits with equal values could be skipped at the border between two pages."),
      text("Delete the PIT with `DELETE /_search/point_in_time` when you are done. It keeps old files alive. Older programs use `scroll` for the same purpose. It still works, but it is bound to one query."),
      heading("The result that jumps"),
      text("Sort by a value that many hits share, press reload, and the order may change. One time the primary answers, the next time the replica, and each may break ties in another way. A search with `?preference=some-text` sends requests with the same text to the same copies. Use the session name of the user, for example. Or add a second sort field with different values."),
    ],
    check: {
      question: "An index has 5 primary shards. How many entries does the coordinating node have to sort for `from=900` and `size=100`?",
      options: ["100", "1,000", "5,000", "500"],
      answer: 2,
      why: "Each shard must send its best 900 + 100 = 1,000 entries, because it cannot know which ones the others have. Five shards make 5,000.",
    },
  },
  {
    slug: "inside-a-shard",
    title: "Inside a shard: segments, refresh and merge",
    summary: "Watch how a shard writes small files that never change, why deleted documents stay for a while, and how data survives a crash.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("The site's lessons name refresh, translog and merge. Here you make them visible, one request at a time."),
      heading("Files that never change"),
      text("A shard does not keep one large index file. It keeps many small ones, the segments. Each segment is a complete little index: a list of words, and for each word the documents that contain it. Once written, a segment never changes."),
      text("This sounds like a strange limit, but it brings much:"),
      list(
        "No locks are needed. Many searches can read the same file at the same time.",
        "The operating system can keep the file in memory, because it never gets old.",
        "Things calculated from the file, such as filter results, stay right forever.",
        "The data can be packed tightly.",
      ),
      text("The price is that every change needs a new segment. The rest of this lesson shows how OpenSearch deals with that."),
      heading("An index without automatic refresh"),
      code("Switch the automatic refresh off", `
PUT /seg
{"settings": {"number_of_shards": 1, "number_of_replicas": 0,
              "refresh_interval": "-1"}}

PUT /seg/_doc/1
{"t": "one"}

GET /seg/_count      ->  "count": 0
GET /seg/_doc/1      ->  "found": true

POST /seg/_refresh
GET /seg/_count      ->  "count": 1`),
      text("New documents wait in a buffer in memory. A refresh turns the buffer into a new segment and opens it for search. Before that, search cannot see them. Reading by ID works, because the node knows about documents that are still waiting."),
      text("Normally the refresh runs every second. There is one exception. If you never set `refresh_interval` yourself, and nobody searched a shard for 30 seconds, it stops refreshing by itself. The next search wakes it up. So a quiet index saves work."),
      heading("What deleting really does"),
      text("Now add two documents, and then write document 1 again. Each write uses `?refresh=true`, so each makes its own segment."),
      code("Look at the segments", `
GET /_cat/segments/seg?v&h=segment,docs.count,docs.deleted

segment docs.count docs.deleted
_0               0            1
_1               1            0
_2               1            0
_3               1            0`),
      text("The segment `_0` held the first version of document 1. It could not be changed. So OpenSearch only noted in an extra small file: this document is deleted. A search still finds it in the segment and then leaves it out. The new version is in `_3`."),
      text("So an update is a delete plus a new document. Disk space is not freed at once."),
      heading("Merge: tidy up in the background"),
      text("A search must look into every segment, one after the other. Hundreds of tiny segments would be slow. So the shard takes some small segments from time to time, writes them together into a larger one, and then throws the old ones away. Documents marked as deleted are normally left behind."),
      text("You do not have to start this. But you can force it:"),
      code("Merge to one segment", `
POST /seg/_forcemerge?max_num_segments=1
POST /seg/_refresh
GET /_cat/segments/seg?v&h=segment,docs.count,docs.deleted

segment docs.count docs.deleted
_4               3            1`),
      text("Four segments became one. In my test, the deleted document was still counted. The shard keeps the newest deletions for a while, so that a copy that was away for a short time can catch up without copying everything."),
      note("Use `_forcemerge` only for an index that gets no more writes, such as the log of last month. It needs much disk traffic. And it can build a segment so large that the normal merge does not touch it for a long time."),
      text("Old texts call this function `optimize`."),
      heading("What if the power fails?"),
      text("A refresh does not write safely to the disk. The new segment may still be only in the memory of the operating system. Forcing every segment onto the disk each second would be too slow."),
      text("So each shard keeps a diary, the translog. Every write goes into the buffer and also into the translog. By default, the translog is forced to the disk before you get your answer. After a crash, the node opens the last safe segments and plays the translog again."),
      text("From time to time the shard makes a flush: it writes all segments safely to the disk and begins a new, empty translog. By default this happens at the latest when the translog reaches 512 MB on my version. You never need to do it yourself, except perhaps before you stop a node."),
      code("The two safety settings", `
"index.translog.durability": "request"   (default: safe before each answer)
"index.translog.durability": "async"     (faster, every 5 seconds)`),
      text("With `async`, a crash can cost up to about five seconds of confirmed writes. Take it only for data that you can lose or load again."),
      heading("The four words side by side"),
      list(
        "Refresh: makes new documents visible to search. Cheap, but not free.",
        "Flush: makes data safe on disk and empties the translog.",
        "Merge: joins small segments and removes deleted documents.",
        "Translog: the diary for everything since the last flush.",
      ),
      text("Analogy: you write notes on loose sheets. Refresh is laying a sheet on the table so that others can read it. Flush is locking the sheets into the cupboard. Merge is copying ten sheets neatly onto one page. The translog is a line in your pocket diary at the moment you write."),
      heading("Settings for a large import"),
      text("When you load many millions of documents and nobody searches yet, two settings help:"),
      code("Before and after the import", `
PUT /seg/_settings
{"index": {"refresh_interval": "-1", "number_of_replicas": 0}}

... load everything with _bulk ...

PUT /seg/_settings
{"index": {"refresh_interval": null, "number_of_replicas": 1}}`),
      text("Without replicas, each document is analysed only once. Afterwards the finished files are copied to the replica, which is cheaper. `null` sets a value back to its default. During the import there is only one copy, so keep the original data until the end."),
    ],
    check: {
      question: "You overwrite a document of 1 MB a hundred times within a minute. Why does the index grow for a while?",
      options: ["The translog can never be emptied", "Each version is a new document, and the old ones disappear only in a merge", "Each refresh copies the whole index", "OpenSearch keeps all versions forever"],
      answer: 1,
      why: "Segments never change. Old versions are only marked as deleted, and a later merge leaves them out.",
    },
  },
  {
    slug: "mapping-by-hand",
    title: "Decide the field types yourself",
    summary: "Read a mapping, see what OpenSearch guesses wrongly, write your own rules, and change a type without a pause for users.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A mapping is the plan of an index. It says which fields exist and what kind of data each one holds. If you do not write one, OpenSearch guesses."),
      heading("Let it guess once"),
      code("One document, no plan", `
PUT /m1/_doc/1
{"code": "2024-05-01", "n": 3, "tags": ["a", "b"],
 "who": {"name": "Ana Lopes", "age": 31}, "nothing": null, "empty": []}

GET /m1/_mapping
"code": {"type": "date"},
"n":    {"type": "long"},
"tags": {"type": "text", "fields": {"keyword": {"type": "keyword", "ignore_above": 256}}},
"who":  {"properties": {"age":  {"type": "long"},
                        "name": {"type": "text", ...}}}`),
      list(
        "`code` looked like a date, so it became a `date`, although it may be a product code.",
        "A whole number becomes `long`, a number with a point becomes `float`.",
        "A text becomes two things at once: `text` for search by words, and under it `keyword` for the exact value.",
        "For an array, the type of its elements counts. There is no array type. Every field may hold one value or many.",
        "`nothing` and `empty` do not appear. Without a value, there is nothing to guess.",
      ),
      heading("The guess becomes law"),
      text("The first document decides. Now send others:"),
      code("Two errors and one surprise", `
PUT /m1/_doc/2
{"code": "not a date"}
400  failed to parse field [code] of type [date]

PUT /m1/_doc/4
{"n": "twelve"}
400  failed to parse field [n] of type [long]

PUT /m1/_doc/5
{"n": 3.9}
201  created`),
      text("The last one is the dangerous one. It is accepted, but the index stores the number 3. Your `_source` still shows 3.9, while a search for values above 3.5 does not find it. OpenSearch tries to fit values into the type. The setting `\"coerce\": false` at a field turns this off, and you get an error instead."),
      text("And you cannot repair the type:"),
      code("Too late", `
PUT /m1/_mapping
{"properties": {"n": {"type": "keyword"}}}
400  mapper [n] cannot be changed from type [long] to [keyword]`),
      text("Adding a new field is always possible. Changing an existing type is not, because the files on disk are already built for the old one."),
      heading("text or keyword?"),
      text("This is the most important choice."),
      list(
        "`text`: the value is cut into words, and the words are made similar, for example small letters. Right for titles and descriptions that people search with words.",
        "`keyword`: the value stays one piece. Right for codes, states, tags, e-mail addresses, countries. Needed for exact search, sorting and counting.",
        "Both: a multi-field. The same value is indexed twice, as `name` and as `name.raw`. The name after the point is your choice.",
      ),
      text("The field `name` in our `trails` index is such a multi-field. Search in `name`, sort by `name.raw`."),
      text("Old mappings contain `\"type\": \"string\"` with `analyzed` or `not_analyzed`. The first is `text` today, the second is `keyword`."),
      heading("Say no to unknown fields"),
      text("A small typing mistake creates a new field, and nobody notices. With `strict`, the index refuses it:"),
      code("A strict index with one open corner", `
PUT /m2
{"mappings": {"dynamic": "strict", "properties": {
   "name":  {"type": "text"},
   "extra": {"type": "object", "dynamic": true}}}}

PUT /m2/_doc/1
{"name": "x", "nmae": "typo"}
400  mapping set to strict, dynamic introduction of [nmae] within [_doc] is not allowed`),
      list(
        "`true` (the default): add new fields.",
        "`false`: keep them in `_source`, but do not index them. You can see them, but not search them.",
        "`strict`: refuse the document.",
      ),
      heading("Rules for fields that you do not know yet"),
      text("Sometimes you know a pattern, but not the names. A dynamic template says: if a new field looks like this, map it like that."),
      code("Two patterns", `
PUT /m3
{"mappings": {
  "date_detection": false,
  "dynamic_templates": [
    {"ids_are_exact": {"match": "*_id", "mapping": {"type": "keyword"}}},
    {"german": {"match": "*_de", "match_mapping_type": "string",
                "mapping": {"type": "text", "analyzer": "german"}}}]}}`),
      text("Now I store `{\"shop_id\": 4711, \"title_de\": \"Zwei schöne Häuser\", \"day\": \"2024-05-01\"}`. The mapping shows `shop_id` as `keyword`, `title_de` as `text` with German rules, and `day` as plain text, because `date_detection` is off. The first matching template wins, so put special rules above general ones."),
      note("A number that you never calculate with is better a `keyword`. Order numbers, postcodes and phone numbers are names made of digits. Exact search on a keyword is also usually faster."),
      heading("Too many fields"),
      text("Each field costs memory in the whole cluster. So an index accepts at most 1,000 by default. If keys come from users, for example one field per visited web page, you reach this soon and get `Limit of total fields has been exceeded`. The limit protects you. Do not raise it, change the shape:"),
      list(
        "Make the name a value: a list of `{\"page\": \"home\", \"count\": 3}` and not a field `home`.",
        "Or map the whole object as `flat_object`. It counts as a single field. You can search exact values in it, for example with `counts.page_b`, but every value is treated as a keyword.",
      ),
      heading("Change a type without a pause"),
      text("Since a type is fixed, you build a second index and move the users over. The trick is an alias, a second name for an index. The program only knows the alias."),
      code("From shop_v1 to shop_v2 behind the name shop", `
PUT /shop_v1
{"mappings": {"properties": {"sku": {"type": "text"}}}, "aliases": {"shop": {}}}

PUT /shop_v2
{"mappings": {"properties": {"sku": {"type": "keyword"}}}}

POST /_reindex
{"source": {"index": "shop_v1"}, "dest": {"index": "shop_v2"}}

POST /_aliases
{"actions": [
  {"remove": {"index": "shop_v1", "alias": "shop"}},
  {"add":    {"index": "shop_v2", "alias": "shop"}}]}`),
      text("Before, the exact search for `AB-17` in `shop` found nothing. After the switch, it finds the document. Both alias actions happen in the same moment, so no search falls into a gap."),
      text("Documents that are written to the old index while `_reindex` runs are missing in the new one. Stop the writers for that time, or let them write to both, or repeat the copy for documents with a newer time stamp."),
      text("Start every project with an alias. It costs one line, and it saves you a night later."),
    ],
    check: {
      question: "The first document has `\"size\": 10`, the second has `\"size\": 10.5`. No mapping was written. What happens?",
      options: ["The second document is refused", "The field changes to `float`", "The second document is accepted, but it is searched as 10", "A new field `size_1` is created"],
      answer: 2,
      why: "The field became `long` with the first document. The decimal part is cut off for the index, while `_source` still shows 10.5.",
    },
  },
  {
    slug: "build-an-analyzer",
    title: "Build and test an analyzer",
    summary: "Take apart how text becomes words, build your own chain of three parts, and find out why a search word does not match.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("OpenSearch does not search in your text. It searches in a list of words that an analyzer made from the text. If a search fails and you do not know why, look at these words first."),
      heading("Ask the analyzer"),
      code("What does the default do?", `
POST /_analyze
{"analyzer": "standard", "text": "The 2 QUICK Brown-Foxes' tails!"}`),
      text("The answer lists the tokens. A token is one entry for the list of words, together with its position. Here are the results of five built-in analyzers for the same sentence:"),
      list(
        "`standard`: the, 2, quick, brown, foxes, tails",
        "`simple`: the, quick, brown, foxes, tails (only letters count)",
        "`whitespace`: The, 2, QUICK, Brown-Foxes', tails! (cuts only at spaces)",
        "`keyword`: the whole sentence as one token",
        "`english`: 2, quick, brown, fox, tail (drops \"the\", cuts endings)",
      ),
      text("There is no best one. For names of people, `english` would do harm. For a program log, `whitespace` can be right."),
      heading("Both sides must agree"),
      text("At index time, the analyzer cuts the document. At search time, it cuts the words of the query. A hit needs the same token on both sides."),
      text("This explains a classic trap. The field `name` was analysed, so the index holds `granite`. The query type `term` does not analyse your input:"),
      code("Same word, two results", `
GET /trails/_search
{"query": {"term": {"name": "Granite"}}}      0 hits

GET /trails/_search
{"query": {"match": {"name": "Granite"}}}     1 hit`),
      text("`match` turned `Granite` into `granite` first. So use `match` for `text` fields and `term` for `keyword` fields."),
      heading("Three stations"),
      text("Every analyzer is a chain of three parts."),
      steps(
        "Character filters change the raw text. There can be none or several. Example: remove HTML tags.",
        "One tokenizer cuts the text into tokens.",
        "Token filters change, remove or add tokens. They run in the order in which you list them.",
      ),
      text("Now build your own. It should remove HTML, read the sign `&` as \"and\", ignore accents, and drop two small words:"),
      code("An index with its own analyzer", `
PUT /a1
{"settings": {"analysis": {
  "char_filter": {"signs": {"type": "mapping", "mappings": ["& => and", "+ => plus"]}},
  "filter": {"my_stop": {"type": "stop", "stopwords": ["the", "a"]}},
  "analyzer": {"trail_text": {
    "type": "custom",
    "char_filter": ["html_strip", "signs"],
    "tokenizer": "standard",
    "filter": ["lowercase", "asciifolding", "my_stop"]}}}},
 "mappings": {"properties": {"title": {"type": "text", "analyzer": "trail_text"}}}}

POST /a1/_analyze
{"analyzer": "trail_text", "text": "<b>The Café</b> & a Mill"}
cafe (position 1), and (position 2), mill (position 4)`),
      text("First you define the parts and give them names. Then you put them together in `analyzer`. Finally a field uses it."),
      text("Look at the positions: 0 and 3 are missing. These were \"the\" and \"a\". The gap stays, so that a phrase search still knows that something stood between."),
      note("The order of the filters matters. If `my_stop` stood before `lowercase`, the word \"The\" with a large letter would pass, since the list only knows \"the\"."),
      heading("Watch each station"),
      text("With `\"explain\": true`, the answer shows the tokens after every single part. It is the fastest way to find the station that breaks a word. You can also test a chain without any index:"),
      code("A chain on trial", `
POST /_analyze
{"tokenizer": "standard", "filter": ["lowercase"], "text": "Red RED", "explain": true}`),
      text("And you can ask for a field: `{\"field\": \"title\", \"text\": \"The CAFÉ\"}` uses exactly the analyzer of this field. This is the test that you want when a search surprises you."),
      heading("Tokenizers for special text"),
      text("The `standard` tokenizer follows the Unicode rules for word borders. It works for most languages with spaces. But look what it does with addresses:"),
      code("Mail and web addresses", `
"tokenizer": "standard"
Mail, anna, example.org, or, see, https, example.org, a

"tokenizer": "uax_url_email"
Mail, anna@example.org, or, see, https://example.org/a`),
      text("Another useful one is `path_hierarchy`. From `/photos/2025/alps` it makes three tokens: `/photos`, `/photos/2025` and `/photos/2025/alps`. Then a simple exact search for `/photos/2025` finds everything in all folders below it. The same works for categories in a shop, such as `garden/tools/saws`."),
      heading("An analyzer for keyword fields"),
      text("You want exact values, but `Zürich`, `ZÜRICH` and `zurich` should be the same. A `keyword` field takes no analyzer, since it must stay one token. It takes a normalizer: a chain with only such filters that change letters."),
      code("City names", `
"analysis": {"normalizer": {"plain": {"type": "custom", "filter": ["lowercase", "asciifolding"]}}}
"city": {"type": "keyword", "normalizer": "plain"}`),
      text("A `term` search for `zurich` now finds the document with `Zürich`. A count by city shows the changed form `zurich`. The original is still in `_source`. This is also the way to sort names without looking at large and small letters."),
      heading("Which analyzer is used?"),
      text("You can give a field two of them: `analyzer` for indexing and `search_analyzer` for the query. Usually you want the same, so you set only the first. The lesson about half-typed words shows a good reason for two."),
      text("If a field names none, the index looks for one called `default` in its own settings. If there is none, `standard` works."),
      text("Changing an analyzer does not change old documents. Their tokens are already in the files. So the way is the one from the last lesson: new index, `_reindex`, switch the alias."),
    ],
    check: {
      question: "A title contains `C++`. A user searches for `C++` with `match` and gets every document that contains the single letter C as a word. Why?",
      options: ["`match` ignores short words", "The plus sign is an operator in `match`", "Titles must be `keyword` fields", "The `standard` tokenizer drops the plus signs, so both sides become `c`"],
      answer: 3,
      why: "Ask `_analyze` and you see only the token `c`. A `mapping` character filter such as `C++ => cplusplus` before the tokenizer solves it.",
    },
  },
  {
    slug: "exact-search-and-filters",
    title: "Yes or no: filters for exact values",
    summary: "Ask questions with a clear yes or no, combine them, handle missing values, and know why filters are fast.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Many conditions have nothing to do with \"fits better\". A trail is in the north, or it is not. For such conditions you use filters."),
      heading("Two ways to ask"),
      text("Every query runs in one of two contexts."),
      list(
        "Query context: how well does the document fit? The result is a score, a number for the order.",
        "Filter context: does it fit, yes or no? No score is calculated, and results can be kept for later.",
      ),
      code("The same condition in both contexts", `
GET /trails/_search
{"query": {"term": {"region": "north"}}}
documents 1 and 2, score 1.0

GET /trails/_search
{"query": {"bool": {"filter": [{"term": {"region": "north"}}]}}}
documents 1 and 2, score 0.0`),
      text("The documents are the same. The score 1.0 in the first case is useless work. In old code you find a query named `filtered`. The node answers `unknown query [filtered]` today. Write `bool` with `filter`."),
      heading("The tools"),
      list(
        "`term`: the field contains exactly this token.",
        "`terms`: it contains at least one from a list.",
        "`range`: between two borders. `gte` is \"greater or equal\", `gt` is \"greater\", `lte` and `lt` for the other side.",
        "`exists`: the field has some value.",
        "`ids`: the document has one of these IDs.",
      ),
      code("Trails of 4 to 7 km, opened since 2020, no dogs", `
GET /trails/_search
{"query": {"bool": {
  "filter": [
    {"range": {"km": {"gte": 4, "lt": 7}}},
    {"range": {"opened": {"gte": "2020-01-01"}}}],
  "must_not": [{"term": {"tags": "dogs"}}]}}}
-> document 2`),
      text("All entries under `filter` must be true, like AND. Under `must_not`, none may be true. For OR, use `should` inside a further `bool`:"),
      code("North, or an easy trail in the east", `
{"query": {"bool": {"filter": [{"bool": {"should": [
   {"term": {"region": "north"}},
   {"bool": {"filter": [{"term": {"region": "east"}}, {"term": {"level": "easy"}}]}}
]}}]}}}`),
      text("Read it from the inside: first the small groups, then the OR around them. If a `bool` has only `should` and nothing in `must` or `filter`, at least one of the entries must be true."),
      heading("Contains is not the same as equals"),
      text("`{\"term\": {\"tags\": \"lake\"}}` finds documents 1 and 5. Document 1 has the tags `lake` and `family`. So `term` means \"contains\", not \"is exactly this list\"."),
      text("If you want documents that have only this one tag, store the number of tags in an extra field, for example `tag_count`, and ask for both. To demand that all terms of a list are present, write one `term` for each of them under `filter`."),
      heading("Dates can calculate"),
      text("In a range on a date field, you may write small sums:"),
      code("From April until the end of July 2019", `
{"query": {"range": {"opened": {
   "gte": "2019-04-12||/M",
   "lt":  "2019-04-12||+4M/M"}}}}
-> documents 1 and 5`),
      list(
        "`||` ends the date and begins the sum.",
        "`+4M` adds four months, `-1d` takes away one day.",
        "`/M` rounds down to the start of the month.",
        "`now` is the present time, for example `now-7d/d` for the start of the day a week ago.",
      ),
      text("Dates are stored in UTC. If \"today\" should begin at midnight in Zurich, add `\"time_zone\": \"Europe/Zurich\"` to the range."),
      text("Ranges on `keyword` fields work, too, but they compare letter by letter. There, `\"10\"` comes before `\"9\"`."),
      heading("Nothing is stored for nothing"),
      text("What is a missing value? I stored five documents with the field `tag`:"),
      code("Five cases", `
1: ["a"]      2: null      3: []      4: ["a", null]      5: ""

{"query": {"exists": {"field": "tag"}}}
-> 1, 4, 5

{"query": {"bool": {"must_not": {"exists": {"field": "tag"}}}}}
-> 2, 3`),
      text("`null` and an empty list leave nothing in the index. An empty text is a value, so document 5 exists. There is no query named `missing` any more. Turn `exists` around with `must_not`, as you see here."),
      text("Sometimes you must tell \"unknown\" from \"not filled in\". Then give the field a stand-in: `\"null_value\": \"UNKNOWN\"` in the mapping. A search for `UNKNOWN` finds the documents that were sent with `null`. Documents that did not mention the field at all are not found by it."),
      heading("Why filters are fast"),
      text("For a filter, OpenSearch can remember the result of a segment as a row of bits: one bit per document, 1 for yes and 0 for no. Two such rows are combined with AND in a moment, even for millions of documents."),
      text("A segment never changes, so this row stays right until the segment is merged away. OpenSearch decides itself what to keep. By default it needs to see a filter several times, and it skips very small segments. You do not switch this on. Old texts show an option `_cache`, which no longer exists."),
      text("You can help in two ways:"),
      list(
        "Put every yes-or-no condition into `filter`, not into `must`.",
        "Round `now`. The value `now` is different in every millisecond, so the result cannot be used twice. `now/h` stays the same for an hour.",
      ),
      text("You do not need to sort the filters by speed. The engine looks at how many documents each condition will leave, and begins with the rare one."),
    ],
    check: {
      question: "You need all documents whose field `email` is not filled. Which query is right?",
      options: ["`{\"term\": {\"email\": null}}`", "`bool` with `must_not` and `exists` for `email`", "`{\"term\": {\"email\": \"\"}}`", "`{\"missing\": {\"field\": \"email\"}}`"],
      answer: 1,
      why: "A missing value leaves no token in the index, so no `term` can find it. `missing` was a query in very old versions.",
    },
  },
  {
    slug: "match-and-bool-worked",
    title: "From one word to a good query",
    summary: "Control how many words must match, reward extra words, look at the rewritten query, and avoid a surprise in small tests.",
    level: "beginner",
    minutes: 11,
    body: [
      text("The `match` query is the workhorse for text. It looks simple. This lesson shows what happens inside, so that you can steer it."),
      heading("Three words are three questions"),
      code("Three words", `
GET /trails/_search
{"query": {"match": {"text": "steep lake path"}}}

3  Granite Ridge       1.2595315   (steep, lake, path)
1  Heron Lake Loop     0.8216479   (lake, path)
5  Two Lakes Traverse  0.42011225  (steep)
2  Old Mill Walk       0.27296305  (lake)`),
      text("The words in brackets are my own note. OpenSearch cuts your text into three tokens and asks for each one. Every document with at least one hit is in the result. The scores of the single words are added, so more matching words usually give a higher place."),
      text("Document 5 has the word \"lakes\", but the token `lakes` is not `lake`. The default analyzer does not know word forms. A later lesson solves this."),
      heading("All words, or most of them"),
      code("Stricter", `
{"query": {"match": {"text": {"query": "steep lake path", "operator": "and"}}}}
-> only 3

{"query": {"match": {"text": {"query": "steep lake path", "minimum_should_match": "75%"}}}}
-> 3 and 1`),
      text("With `and`, one forgotten word brings an empty page. With the default `or`, a long list of weak hits follows. `minimum_should_match` lies between. 75 percent of three words is 2.25, and it is rounded down to 2."),
      text("You can also combine: `\"2<75%\"` means: up to two words, all are needed; from three words on, 75 percent. This is a good start for a search field."),
      heading("The same thing as a bool query"),
      text("Inside, `match` becomes a `bool` query with one `should` per token. You can ask the server to show it:"),
      code("Show me what you understood", `
GET /trails/_validate/query?explain=true
{"query": {"match": {"text": {"query": "Steep Lake Path", "minimum_should_match": 2}}}}

"explanation": "(text:steep text:lake text:path)~2"`),
      text("You see the field, the tokens after the analyzer, and `~2` for \"at least two\". This request finds also typing mistakes in the query itself: for `mach`, it answers `did you mean [match]?`."),
      text("Use it whenever a query does something that you did not expect. It costs nothing, because it does not search."),
      heading("Build your own bool"),
      text("`bool` has four boxes. Two change the score, two do not."),
      list(
        "`must`: has to match, and adds to the score.",
        "`should`: may match, and adds to the score if it does.",
        "`filter`: has to match, no score.",
        "`must_not`: must not match, no score.",
      ),
      code("About lakes, better with a bridge or a mill, not hard", `
GET /trails/_search
{"query": {"bool": {
  "must":     {"match": {"text": "lake"}},
  "should":   [{"match": {"text": "bridge"}}, {"match": {"text": "mill"}}],
  "must_not": {"term": {"level": "hard"}}}}}

1  Heron Lake Loop  1.0652786
2  Old Mill Walk    0.8795941`),
      text("Since there is a `must`, no `should` entry is needed. They only lift documents. This is a useful pattern: `must` or `filter` decide who may take part, `should` decides the order."),
      text("If you want that at least one of the wishes is fulfilled, add `\"minimum_should_match\": 1`."),
      heading("Give one wish more weight"),
      text("Each entry can carry a `boost`, a factor for its score."),
      code("The mill is more important than the bridge", `
"should": [
  {"match": {"text": {"query": "bridge"}}},
  {"match": {"text": {"query": "mill", "boost": 2}}}]`),
      text("A boost of 2 does not mean \"always first\". It only doubles this part of the sum. Try values between 1 and 10 and look at real searches of your users. If you need 1,000, something else is wrong."),
      heading("Which condition brought this hit?"),
      text("Give your conditions names with `_name`, and each hit tells you which ones were true:"),
      code("Named conditions", `
{"query": {"bool": {"should": [
  {"match": {"text": {"query": "lake", "_name": "has_lake"}}},
  {"term":  {"tags": {"value": "views", "_name": "has_view"}}}]}}}

3  matched_queries: ["has_lake", "has_view"]
5  matched_queries: ["has_view"]
1  matched_queries: ["has_lake"]`),
      text("You can show this in the page: \"found because of the view\"."),
      heading("The surprise of the small test"),
      text("The score of a word depends on how rare it is. By default, each shard counts only its own documents. With few documents on several shards, this gives strange results. I put six short documents on two shards. The word \"lake\" was in all three on the first shard, but only in one of three on the second:"),
      code("Same text length, same word, different scores", `
GET /two/_search
0.44583148   0.06069608   0.06069608   0.06069608

GET /two/_search?search_type=dfs_query_then_fetch
0.20083305   0.20083305   0.20083305   0.20083305`),
      text("On the second shard, \"lake\" looked rare, so it got seven times as many points. With `dfs_query_then_fetch`, the shards first exchange their counts, and all documents are treated alike."),
      text("In a real index with many documents, words spread evenly over the shards, and the difference is tiny. So do not use this option in production. For tests, simply use one shard."),
      heading("The search field for visitors"),
      text("There is a query named `query_string` with its own small language: `lake AND (level:easy)`. It is made for experts. If a visitor forgets a bracket, the whole search fails with status 400. And a visitor can use it to look into fields that you did not want to offer."),
      text("For a public search field, take `match` or `multi_match`. If you like signs such as `+` and quotes, take `simple_query_string`. It never fails because of wrong signs. I sent `lake +bridge (level:easy` with the missing bracket, and it answered normally."),
    ],
    check: {
      question: "A `bool` query has one `filter` and two `should` entries. How many `should` entries must match?",
      options: ["None, they only change the score", "One", "Two", "It depends on the number of shards"],
      answer: 0,
      why: "As soon as `must` or `filter` is present, `should` is optional. You can demand more with `minimum_should_match`.",
    },
  },
  {
    slug: "bm25-by-hand",
    title: "Calculate one score yourself",
    summary: "Work out a BM25 score with a pocket calculator, compare it with the answer of the server, and learn what the numbers mean.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("The score looks like magic until you have calculated one. You need a pocket calculator with the key `ln`, the natural logarithm. The formula is called BM25. It is the default in OpenSearch."),
      heading("Three ideas"),
      text("You search for one word. Which document should come first? People agreed on three simple ideas:"),
      steps(
        "A rare word says more than a common one. If \"lake\" is in half of all trails, it helps little. If \"chapel\" is in one, it helps much.",
        "A document that contains the word more often fits better. But the tenth time says less than the second time.",
        "The same word in a short text counts more than in a long text.",
      ),
      text("The formula turns each idea into a number. Then it multiplies."),
      heading("The numbers of our example"),
      text("We search for `lake` in the field `text` and calculate the score of document 1, \"Flat path around the lake with a wooden bridge.\""),
      list(
        "N, the number of documents that have this field: 6",
        "n, the number of documents that contain the token `lake`: 3 (documents 1, 2 and 3)",
        "freq, how often `lake` is in document 1: 1",
        "dl, the length of document 1 in tokens: 9",
        "avgdl, the average length over all documents: 61 tokens in 6 documents, so 10.1667",
        "k1 = 1.2 and b = 0.75, two fixed knobs",
      ),
      text("Document 5 has \"lakes\" with an s. This is another token, so n is 3 and not 4."),
      heading("Step 1: how rare is the word?"),
      text("This part is named idf, inverse document frequency."),
      code("idf", `
idf = ln(1 + (N - n + 0.5) / (n + 0.5))
    = ln(1 + (6 - 3 + 0.5) / (3 + 0.5))
    = ln(1 + 3.5 / 3.5)
    = ln(2)
    = 0.6931`),
      text("If only one document had the word, it would be ln(1 + 5.5 / 1.5) = 1.5404. If all six had it, only ln(1 + 0.5 / 6.5) = 0.0741. The additions of 0.5 and 1 keep the result above zero in every case."),
      heading("Step 2: how strong is it in this document?"),
      code("tf", `
length part = 1 - b + b * dl / avgdl
            = 0.25 + 0.75 * 9 / 10.1667
            = 0.9139
tf = freq / (freq + k1 * length part)
   = 1 / (1 + 1.2 * 0.9139)
   = 1 / 2.0967
   = 0.4769`),
      text("The text is a little shorter than the average, so the length part is a little below 1. This makes the lower part of the fraction smaller, and the result larger."),
      heading("Step 3: multiply"),
      text("0.6931 * 0.4769 = 0.3306. Now ask the server:"),
      code("The server explains itself", `
GET /trails/_explain/1
{"query": {"match": {"text": "lake"}}}

"value": 0.33058622, "description": "score(freq=1.0), computed as boost * idf * tf"
  0.6931472   idf   n = 3, N = 6
  0.47693515  tf    freq = 1.0, k1 = 1.2, b = 0.75, dl = 9.0, avgdl = 10.166667`),
      text("It is the same number. The `_explain` request also works for a document that does not match. Then it tells you why not. For all hits of a search, add `\"explain\": true` to the search. This is slow and long, so use it only while you develop."),
      text("Document 2 has 14 tokens. With dl = 14, you get tf = 0.3938 and the score 0.2730. Same word, same frequency, but a longer text."),
      heading("What happens with several words?"),
      text("For the search \"steep lake path\", the server calculates each word alone and adds the results. That is all. For document 3 the sum of three words was 1.2595."),
      text("Old versions used another formula, TF/IDF, with extra factors for the whole query. If you read about `queryNorm` or `coord`, you are reading about these. They are gone."),
      heading("Repeating a word does not help much"),
      text("Take the length part as 1 and put in different frequencies:"),
      code("tf for growing frequency, with k1 = 1.2", `
freq  1   ->  1 / 2.2    = 0.455
freq  2   ->  2 / 3.2    = 0.625
freq  5   ->  5 / 6.2    = 0.806
freq 20   -> 20 / 21.2   = 0.943`),
      text("The value comes near to 1, but never reaches it. So a page that repeats \"lake\" a hundred times does not win a hundred times as many points. This is called saturation."),
      text("The knob k1 sets how fast this happens. A small k1 means that the second and third time hardly matter."),
      heading("The length can be switched off"),
      text("The knob b goes from 0 to 1. With 0, length has no effect. I made a field with b = 0 and stored two documents, \"lake\" alone and \"lake\" with nine more words:"),
      code("A field with its own formula settings", `
"settings": {"index": {"similarity": {"flat": {"type": "BM25", "b": 0}}}}
"t": {"type": "text", "fields": {"flat": {"type": "text", "similarity": "flat"}}}

search in t:       short 0.3081991    long 0.13239539
search in t.flat:  short 0.21363801   long 0.21363801`),
      text("This can be right for very short fields, such as product names, where \"longer\" does not mean \"less exact\". If you do not need any score from a field, `\"norms\": false` in the mapping saves the space for the lengths."),
      note("Change k1 and b last. Better analyzers, better fields and better queries bring much more. The default values fit most collections."),
      heading("What a score is not"),
      list(
        "It is not a percentage. A score of 3 is not \"30 percent\".",
        "You cannot compare scores of two different queries.",
        "A fixed limit such as \"hide everything below 0.5\" breaks when the data changes, because idf changes with each new document.",
      ),
      text("Use the score only for the order within one result."),
    ],
    check: {
      question: "Overnight, 10,000 trails without the word \"lake\" are added. The document 1 stays the same. What happens to its score for \"lake\"?",
      options: ["It stays the same, because the document did not change", "It rises, because the word is now rare", "It falls, because there are more documents", "It becomes zero"],
      answer: 1,
      why: "N grows while n stays 3, so idf grows. The average length may also change a little. Scores depend on the whole collection.",
    },
  },
  {
    slug: "several-fields-one-query",
    title: "One search box, several fields",
    summary: "Search a name and a description together, choose between three ways of adding up, and find words spread over fields.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A visitor types into one box. Your documents have a name, a text, perhaps an author and a city. Which field counts? There is no single right answer. It depends on what the words mean in your data."),
      heading("The simple case: you know the fields"),
      text("If your page has a box for the name and a box for the region, you know which word belongs to which field. Then write a `bool` query with one entry per field. The rest of this lesson is about the hard case: one box for everything."),
      heading("Best field: one place should fit well"),
      text("`multi_match` sends the same words to several fields."),
      code("The default way", `
GET /trails/_search
{"query": {"multi_match": {"query": "lake path", "fields": ["name", "text"]}}}

1  Heron Lake Loop  0.8216479
3  Granite Ridge    0.78836286
4  Fox Forest Path  0.6661384
2  Old Mill Walk    0.27296305`),
      text("How does document 1 get its score? I asked for each field alone: `name` gives 0.6661384 for \"lake\", and `text` gives 0.8216479 for \"lake\" and \"path\". The result is simply the larger number. The type of this behaviour is `best_fields`. Inside, it is a query named `dis_max`, which means \"the maximum of the single results\"."),
      text("Why not add them? Think of a search for \"red shoes\". A document with both words in the title is a red shoe. A document with \"red\" in the title and \"shoes\" in the text could be a red cloth to clean shoes. The best single field is the more honest sign."),
      heading("Give the others a little credit"),
      text("Sometimes two documents are equally good in their best field, and one is also good elsewhere. A `tie_breaker` adds a part of the other fields:"),
      code("The best field plus 30 percent of the rest", `
{"query": {"multi_match": {"query": "lake path", "fields": ["name", "text"],
                           "tie_breaker": 0.3}}}
1  Heron Lake Loop  1.0214894`),
      text("Check it: 0.8216479 + 0.3 * 0.6661384 = 1.0214894. With 0, only the best counts. With 1, all are added. Values from 0.1 to 0.4 are usual."),
      heading("Most fields: the same content in several forms"),
      text("You often index one text several times: once with word endings removed, once exactly, once without accents. Then a document that matches in more of these forms is a better one. Here adding is right. This is the type `most_fields`."),
      code("All fields are added", `
{"query": {"multi_match": {"query": "lake path", "fields": ["name", "text"],
                           "type": "most_fields"}}}
1  Heron Lake Loop  1.4877863      (0.6661384 + 0.8216479)`),
      text("A typical use is a main field that finds much, and a second form that lifts the exact hits. The next lessons build such pairs."),
      heading("The trap: words spread over fields"),
      text("Now somebody searches \"heron wooden\" and wants both words. The name has \"Heron\", the text has \"wooden\". Document 1 is what they want."),
      code("Both words are required", `
{"query": {"multi_match": {"query": "heron wooden", "fields": ["name", "text"],
                           "operator": "and"}}}
0 hits`),
      text("Why? For `best_fields` and `most_fields`, `and` means: all words in the same field. No single field has both. This happens all the time with first name and last name, or with street, number and town."),
      text("There is a second, quieter problem. Rarity is counted per field. The word \"Smith\" is common as a last name, but very rare as a first name. So a person with the first name Smith gets far too many points when somebody looks for Peter Smith."),
      heading("Cross fields: treat them as one"),
      code("All fields as one large field", `
{"query": {"multi_match": {"query": "heron wooden", "fields": ["name", "text"],
                           "type": "cross_fields", "operator": "and"}}}
1  Heron Lake Loop  1.4693848`),
      text("The question is now asked per word: is \"heron\" in any of the fields, and is \"wooden\" in any of them? The explanation of the server shows this:"),
      code("The same two words, seen from the server", `
GET /trails/_validate/query?explain=true     (for "lake path" with cross_fields)
+blended(terms:[name:lake, text:lake]) +blended(terms:[name:path, text:path])`),
      text("\"Blended\" means that the rarity of a word is mixed over the fields. So the first name Smith is no longer a sensation."),
      note("This works only among fields with the same analyzer. Fields with different analyzers form separate groups, and with `and`, all words must be found within one group. Do not mix exact fields such as `region` into a `cross_fields` query."),
      heading("Or build the large field yourself"),
      text("You can decide this already when storing. `copy_to` copies the value of a field into another one for the index:"),
      code("One field for everything", `
"name": {"type": "text", "copy_to": "all_words"},
"text": {"type": "text", "copy_to": "all_words"},
"all_words": {"type": "text"}`),
      text("Then a simple `match` on `all_words` is enough. It is the fastest at search time, and the numbers for rarity are right by nature. The price is a larger index, and you can no longer give the name more weight in this field. The copied text does not appear in `_source`."),
      text("In very old versions, every index had such a field named `_all`. It no longer exists."),
      heading("Weights per field"),
      text("A hit in the name is usually worth more than one in the long text:"),
      code("The name counts three times", `
{"query": {"multi_match": {"query": "walk", "fields": ["name^3", "text"]}}}
2  Old Mill Walk    1.998415
4  Fox Forest Path  0.562281`),
      text("The sign `^3` is a boost for this field. Field names may also contain a star, such as `title_*`. Take care that the star does not catch number or date fields. The query then fails for text input, unless you add `\"lenient\": true`."),
      heading("Which one shall I take?"),
      list(
        "Different fields with their own meaning, such as title and body: `best_fields` with a small `tie_breaker`.",
        "The same content in different forms: `most_fields`.",
        "One thing cut into pieces, such as a person or an address: `cross_fields` or `copy_to`.",
      ),
      text("Then try real searches of your users. Write down 20 of them with the document that should be on top, and test after each change. A feeling is not enough."),
    ],
    check: {
      question: "A search for \"Anna Berg\" with `best_fields` and `operator: and` over `first_name` and `last_name` finds nobody, although she exists. Why?",
      options: ["`multi_match` cannot search names", "Both fields must have the type `keyword`", "`tie_breaker` is missing", "With this type, both words would have to be in the same field"],
      answer: 3,
      why: "Use `cross_fields`, which asks for each word whether it is in any of the fields, or copy both into a field `full_name`.",
    },
  },
  {
    slug: "phrases-and-half-words",
    title: "Phrases, near words and half-typed words",
    summary: "Find words side by side, reward nearness, answer after every key press, and keep these searches fast.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("So far a document was a bag of words. Their order did not matter. But \"hot dog\" and \"dog in a hot car\" are not the same. For this, the index also keeps the position of each word."),
      heading("Words side by side"),
      code("A phrase", `
GET /trails/_search
{"query": {"match_phrase": {"text": "wooden bridge"}}}      -> 1
{"query": {"match_phrase": {"text": "bridge wooden"}}}      -> nothing`),
      text("A phrase needs all words, and each position must be one higher than the one before. The positions come from the analyzer. In document 1, \"wooden\" has position 7 and \"bridge\" has 8."),
      heading("A little space: slop"),
      text("`slop` is the number of steps by which words may be moved to make the phrase fit."),
      code("Two steps allowed", `
{"query": {"match_phrase": {"text": {"query": "bridge wooden", "slop": 2}}}}   -> 1`),
      text("To change the order of two neighbours, one word must go over the other. This takes two steps. The phrase \"path lake\" with `slop` 2 also finds document 1. There, the text says \"path around the lake\", so \"lake\" has to move two places."),
      text("With a large `slop`, almost any distance is allowed, but near words get more points:"),
      code("Near words win", `
{"query": {"match_phrase": {"text": {"query": "path lake", "slop": 50}}}}
1  "path around the lake"             0.40156198
3  "path with chains. The lake is"    0.3000821`),
      heading("Lists and the gap of 100"),
      text("A field with several values could give false phrases. `[\"Anna Berg\", \"Paul Weber\"]` must not match \"Berg Paul\". So OpenSearch leaves a gap of 100 positions between two values. My node shows anna 0, berg 1, paul 102, weber 103. The setting is called `position_increment_gap`. Keep your `slop` below 100, then the values stay apart."),
      heading("Nearness as a wish, not as a rule"),
      text("A phrase as a rule loses good documents, because one missing word is enough. A better pattern: a normal `match` decides who takes part, and the phrase only lifts."),
      text("Phrases are more expensive than single words, since positions must be compared. So let them look only at the best hits. This is called rescoring:"),
      code("First search everything, then look closer at the best 10 of each shard", `
GET /trails/_search
{"query": {"match": {"text": "lake"}},
 "rescore": {"window_size": 10, "query": {
    "rescore_query": {"match_phrase": {"text": {"query": "path lake", "slop": 20}}},
    "rescore_query_weight": 2}}}`),
      text("Nobody looks at hit number 3,000. So it does not matter that it was not checked."),
      heading("Pairs of words as tokens"),
      text("There is another way: do the work when storing. The filter `shingle` makes tokens from neighbours. \"the red fox jumps\" becomes \"the red\", \"red fox\", \"fox jumps\". Then a search for a pair is a simple lookup."),
      text("I stored \"The dog chased the cat\" and \"The cat chased the dog\". For \"cat chased\", a normal `match` gives both exactly the same score, 0.16574687. With a second field of pairs as a wish, the right one goes up:"),
      code("Main field plus pairs", `
{"query": {"bool": {
   "must":   {"match": {"t": "cat chased"}},
   "should": {"match": {"t.pairs": "cat chased"}}}}}
2  "The cat chased the dog"   0.48081374
1  "The dog chased the cat"   0.16574687`),
      text("In contrast to a phrase, three searched words also profit when only two of them stand together."),
      heading("Search while typing, the quick way"),
      text("The visitor has typed \"two la\". The last word is not finished."),
      code("The last word may be longer", `
{"query": {"match_phrase_prefix": {"name": "two la"}}}     -> 5  Two Lakes Traverse`),
      text("The server looks for words that begin with \"la\" and puts them into the phrase. It takes at most 50 of them, set by `max_expansions`. This needs no preparation, but it is slow in large indexes, because one letter can stand for thousands of words."),
      text("Related tools for `keyword` fields are `prefix` (begins with), `wildcard` (`*` and `?`) and `regexp` (patterns). A star at the beginning is the worst case, since the whole word list must be read. If you really need parts in the middle, there is a field type named `wildcard` that is built for it."),
      note("All these tools compare whole tokens. On a `text` field, `prefix` looks at single words and not at the whole text."),
      heading("Search while typing, the prepared way"),
      text("Store the beginnings of each word as tokens. The filter `edge_ngram` does it:"),
      code("Prepared for half words", `
"filter":   {"front": {"type": "edge_ngram", "min_gram": 2, "max_gram": 10}},
"analyzer": {"typed": {"tokenizer": "standard", "filter": ["lowercase", "front"]}}

"name": {"type": "text", "analyzer": "typed", "search_analyzer": "standard"}`),
      text("\"Heron\" is stored as he, her, hero, heron. A search for \"her\" is then a plain, fast lookup."),
      text("Here you need two analyzers. If the search side also cut the word, \"hex\" would become he and hex, and \"he\" would match everything that begins with he. I tried it: \"hex\" found all three test documents. With `standard` for the search side, it found none."),
      text("The index becomes larger, because each word is stored many times. That is the usual trade: space and work when storing, for speed when searching."),
      heading("The ready-made field type"),
      text("You do not have to build this yourself. The type `search_as_you_type` creates the pairs and the beginnings:"),
      code("Three names, typed: \"heron la\"", `
"name": {"type": "search_as_you_type"}

{"query": {"multi_match": {"query": "heron la", "type": "bool_prefix",
   "fields": ["name", "name._2gram", "name._3gram"]}}}
1  Heron Lake Loop   2.3991747
2  Hermit Lane       1.0
3  Lakeside Heroes   1.0`),
      text("`bool_prefix` treats all words as complete, except the last one. The words may come in any order."),
      heading("Long compound words"),
      text("German, Dutch or Finnish glue words together. \"Wanderwegkarte\" is a map of hiking paths, but a search for \"karte\" does not find it. A filter with a word list can take it apart: `dictionary_decompounder` with wander, weg and karte gave me the whole word plus the three parts. Another way is to store all pieces of three letters with `ngram` and to demand that most of them match."),
    ],
    check: {
      question: "You add an `edge_ngram` analyzer to a field and forget `search_analyzer`. What will users notice?",
      options: ["Nothing is found any more", "Only complete words are found", "Far too many hits that share only the first letters", "Storing documents fails"],
      answer: 2,
      why: "The query is cut into beginnings, too. Its shortest piece then matches every word that starts with the same two letters.",
    },
  },
  {
    slug: "steer-the-ranking",
    title: "Mix popularity, distance and freshness into the ranking",
    summary: "Add likes, dates, distance and business rules to the score, calculate the result by hand, and keep control over the effect.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Text is not everything. Of two equally good texts, people prefer the popular one, the near one or the new one. This lesson builds these wishes into the score."),
      heading("Say \"less of this\" softly"),
      text("`must_not` removes documents. Often you only want to push them down. The query `boosting` does this:"),
      code("Hard trails may appear, but lower", `
GET /trails/_search
{"query": {"boosting": {
  "positive": {"match": {"text": "lake"}},
  "negative": {"term": {"level": "hard"}},
  "negative_boost": 0.5}}}

1  0.33058622      2  0.27296305      3  0.15859707`),
      text("Document 3 had 0.31719413 before. It is multiplied by 0.5 and falls from the second to the third place."),
      heading("When rarity means nothing"),
      text("A holiday flat has features: wifi, garden, pool. Here it is not important how rare a feature is. You want one point per wish, and three for the important one:"),
      code("Points instead of BM25", `
{"query": {"bool": {"should": [
  {"constant_score": {"filter": {"term": {"tags": "lake"}},   "boost": 1}},
  {"constant_score": {"filter": {"term": {"tags": "family"}}, "boost": 1}},
  {"constant_score": {"filter": {"term": {"tags": "views"}},  "boost": 3}}]}}}

5  4.0     3  3.0     6  3.0     1  2.0     2  1.0     4  1.0`),
      text("Trail 5 has \"lake\" and \"views\", so it gets 1 + 3. You can explain every place in the list to a customer."),
      heading("Popularity, but tamed"),
      text("`function_score` takes a query and changes its score with functions. First the naive way, with the field `likes`:"),
      code("Multiply by the likes", `
{"query": {"function_score": {
   "query": {"match": {"text": "lake"}},
   "field_value_factor": {"field": "likes"}}}}
3  130.04959     1  105.78759     2  25.93149`),
      text("The likes crush the text. A bad hit with a million likes would always win. Two changes help. The logarithm makes the first likes important and the later ones less so. And we add instead of multiplying:"),
      code("A logarithm, added", `
   "field_value_factor": {"field": "likes", "modifier": "log1p", "factor": 0.1},
   "boost_mode": "sum"
3  1.9404434     1  1.8491001     2  1.2941524`),
      text("Check trail 1: log1p means the logarithm to the base 10 of (1 + factor * value). So log10(1 + 0.1 * 320) = log10(33) = 1.5185. Plus the text score 0.3306 gives 1.8491."),
      text("Two settings are easy to mix up:"),
      list(
        "`score_mode` says how several functions are joined with each other.",
        "`boost_mode` says how the result is joined with the text score. The default is `multiply`. Others are `sum`, `max`, `min`, `avg` and `replace`.",
      ),
      text("If some documents have no likes, add `\"missing\": 0`. Without it, the search fails for them. And with `max_boost` you limit what the functions can do."),
      heading("The closer, the better"),
      text("A filter is a hard wall: 4.9 km is fine, 5.1 km is out. People do not think like this. A decay function gives 1 in the ideal zone and falls softly outside:"),
      code("Around 5 km, easy ones count double", `
{"query": {"function_score": {
   "query": {"match_all": {}},
   "functions": [
     {"filter": {"term": {"level": "easy"}}, "weight": 2},
     {"gauss": {"km": {"origin": 5, "offset": 1, "scale": 3}}}],
   "score_mode": "multiply", "boost_mode": "replace"}}}

2  4.2 km  2.0         4  5.1 km  2.0        1  6.5 km  1.9618602
6  3.4 km  0.97265494  3 14.8 km  0.002569   5 17.3 km  0.0000536`),
      list(
        "`origin`: the ideal value.",
        "`offset`: how far around it everything is still perfect. Here from 4 to 6 km.",
        "`scale`: at this distance after the offset, the value has fallen to `decay`. The default for `decay` is 0.5.",
      ),
      text("So at 9 km (5 + 1 + 3) a trail gets 0.5. Trail 1 is 0.5 km outside the perfect zone. The curve `gauss` gives 0.5 to the power of (0.5 / 3)², which is 0.98093. It is easy, so times 2 is 1.9618602."),
      text("There are three curves. `gauss` falls slowly, then fast, then slowly. `exp` falls fast at once. `linear` is a straight line that ends at zero."),
      heading("Distance and age"),
      text("The same functions understand places and dates:"),
      code("Near to me, and not too old", `
{"gauss": {"start":  {"origin": "47.50,8.62", "offset": "2km", "scale": "5km"}}}
{"exp":   {"opened": {"origin": "now", "offset": "30d", "scale": "365d"}}}`),
      text("In my test with only the first function, trail 1 (2.7 km away) got 0.987, trail 2 (6.3 km) got 0.596, and those far away practically zero. Notice what this means: when you multiply, a value near zero kills even a perfect text hit. If far trails should still appear in a sensible order, add the values, or give them a base weight."),
      heading("The same shuffle for one person"),
      text("You have 40 flats with the same quality and want to be fair to all owners. `random_score` mixes them. But the order must not change when the visitor opens page 2. A `seed` keeps it stable:"),
      code("Mixed, but stable per visitor", `
"random_score": {"seed": 42, "field": "_seq_no"}`),
      text("Use a number made from the visitor's session as seed. A document gets a new place when it is changed, because its `_seq_no` changes."),
      heading("Your own formula"),
      text("If nothing fits, write a script:"),
      code("Half the points for more than 1,000 m of climb", `
{"query": {"script_score": {
  "query": {"match": {"text": "lake"}},
  "script": {"source": "_score * (doc['climb_m'].value > params.max ? 0.5 : 1)",
             "params": {"max": 1000}}}}}`),
      text("`doc['climb_m']` reads the value from the column storage of the index. Never read from `_source` in a score script, that is very slow. The script runs for every hit, so filter first. The result must not be negative."),
      heading("How to change a ranking safely"),
      steps(
        "Collect real searches and note which documents should be near the top.",
        "Change one thing.",
        "Compare the lists before and after, not only the one search that annoyed you.",
        "Watch what people click after the change.",
      ),
      text("Every rule that helps one search can harm ten others. For step 3, OpenSearch has the `_rank_eval` request, which calculates a quality number for a list of searches with judged documents."),
    ],
    check: {
      question: "You multiply the text score by a `gauss` function of the distance. A perfect text hit 300 km away disappears at the end of the list. What is the reason?",
      options: ["`gauss` removes documents outside of `scale`", "The function gives almost zero there, and anything times zero is zero", "Text scores are ignored in `function_score`", "The distance is calculated only for the first page"],
      answer: 1,
      why: "Decay functions do not remove anything, but multiplication by nearly zero pushes the document to the end. Use `sum` or add a constant weight.",
    },
  },
  {
    slug: "accents-stems-and-languages",
    title: "Accents, word forms and many languages",
    summary: "Make café and cafe equal, reduce words to their stem without damage, and plan an index for several languages.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Two people mean the same word but write it in different ways: with or without accent, one or many, large or small. The index must bring these forms together. But if it brings too much together, the results become vague."),
      heading("Accents"),
      code("Fold letters to plain ones", `
POST /_analyze
{"tokenizer": "standard", "filter": ["lowercase", "asciifolding"],
 "text": "Übergröße à la crème señor"}
ubergrosse, a, la, creme, senor`),
      text("`asciifolding` turns letters with marks into plain Latin letters. People who type without accents now find everything."),
      text("But a mark can carry meaning. In Spanish, \"ano\" is a part of the body and \"año\" is a year. So do not throw the exact form away. With `\"preserve_original\": true`, the filter keeps both tokens. Or use two fields: `title` with folding for finding, `title.exact` without it for the order. With `most_fields`, a document that matches exactly gets points twice."),
      heading("Two forms that look the same"),
      text("There is a trap that you cannot see. The letter é can be one character, or an e followed by a separate accent sign. On the screen, both look the same. In the computer they are different."),
      code("Stored with one character, searched with two", `
{"query": {"match": {"w": "cafe\\u0301"}}}     0 hits
{"query": {"match": {"w": "caf\\u00e9"}}}      1 hit`),
      text("File names from a Mac and copied text often contain the second form. The remedy is normalisation: turn all text into the same form before it is stored and before it is searched. In OpenSearch, the additional plugin `analysis-icu` has filters for this. ICU is a widely used library for the scripts of the world. Many programming languages can do it as well, for example `unicodedata.normalize(\"NFC\", text)` in Python."),
      heading("Word forms: stemming"),
      text("\"Walk\", \"walks\" and \"walking\" should find each other. A stemmer cuts endings by rules until a stem is left. The stem does not have to be a real word."),
      code("The built-in English analyzer", `
POST /_analyze
{"analyzer": "english",
 "text": "The organization organizes organic skiing skis universities universe"}
organ, organ, organ, ski, ski, univers, univers`),
      text("It worked for skiing. But organization, organizes and organic now have the same stem, and so do university and universe. This is called overstemming: different words fall together. The opposite is understemming: forms of one word stay apart. English \"feet\", \"mice\" and \"went\" stay as they are, since the rules know no exceptions."),
      text("A softer stemmer does less harm:"),
      code("The light one", `
"filter": ["lowercase", {"type": "stemmer", "language": "light_english"}]
organization, organize, organic, ski, ski, university, universe`),
      text("Start with the lightest one that does the job. For German there is `light_german`, for Spanish `light_spanish`, and so on."),
      heading("Correct single words"),
      text("Every stemmer needs exceptions. Put these filters before it:"),
      code("Protect and correct", `
"filter": ["lowercase",
  {"type": "keyword_marker",   "keywords": ["skis"]},
  {"type": "stemmer_override", "rules": ["feet => foot", "mice => mouse"]},
  "porter_stem"]

"feet mice skis walks"  ->  foot, mouse, skis, walk`),
      text("`keyword_marker` protects words from the stemmer. `stemmer_override` sets your own stem."),
      text("Stemmers with a dictionary also exist, under the name `hunspell`. They know irregular forms, but only the words in their dictionary, and they need memory. For most languages, the simple ones are good enough."),
      heading("Keep the exact form as well"),
      text("If someone searches \"skiing\", a text with \"skiing\" should come before one with \"skis\". The clean way is a multi-field again:"),
      code("Two forms of one text", `
"text": {"type": "text", "analyzer": "english",
         "fields": {"exact": {"type": "text", "analyzer": "standard"}}}

{"query": {"multi_match": {"query": "skiing", "type": "most_fields",
                           "fields": ["text", "text.exact"]}}}`),
      text("There is a second way within one field: `keyword_repeat`, then the stemmer, then `remove_duplicates`. \"walking lake\" becomes walking, walk, lake. This saves a field, but you can no longer give the two forms different weights."),
      heading("Several languages"),
      text("About 30 languages have a ready analyzer: `german`, `french`, `hindi` and many more. The German one makes \"Die Häuser am schönen See\" into haus, schon, see. Never use one for text in another language. The rules would cut the wrong things, and small words of one language are important words in another: \"die\" is an article in German."),
      text("There are three situations."),
      steps(
        "Each document has one language. Make one index per language, such as `posts-en` and `posts-de`, with the same field names and different analyzers. A search over `posts-*` asks all.",
        "Each document has the same text in several languages. Make one field per language: `title_en`, `title_de`. A dynamic template can set the analyzer from the ending of the name.",
        "One text mixes languages. Then no stemmer fits. Use a field with the simple `standard` analyzer and folding, and perhaps a second field with pieces of three letters (`ngram`).",
      ),
      text("How do you know the language? Best is that the source tells you, for example the language of the page. Guessing works for long texts, but badly for search words: \"gift\" is a present in English and poison in German. Ask the user, or use the language of the interface."),
      note("Do not put many languages into one field. The counts for rarity get mixed. A German word looks rare among English texts and gets far too many points."),
      heading("Languages without spaces"),
      text("Chinese, Japanese and Thai do not put spaces between words. The `standard` tokenizer cuts Chinese and Japanese into single signs and leaves a Thai sentence whole:"),
      code("What the default does", `
"向日葵 สวัสดีครับ"   ->  向, 日, 葵, สวัสดีครับ
analyzer "cjk"        ->  向日, 日葵     (pairs)`),
      text("Pairs are better than single signs. A real solution needs a dictionary. Additional plugins exist: `analysis-kuromoji` for Japanese, `analysis-smartcn` for Chinese, `analysis-nori` for Korean. The tokenizer of `analysis-icu` also knows Thai words. Plugins are installed with `opensearch-plugin install <name>` on every node, followed by a restart."),
      heading("Sorting names"),
      text("By default, a `keyword` field sorts by the numbers of the characters. All large letters come before all small ones, and \"Ä\" comes after \"z\". For a list that people read, use at least a normalizer with `lowercase` and `asciifolding`. For the exact order of a language, as in a phone book, the ICU plugin brings the field type `icu_collation_keyword`."),
    ],
    check: {
      question: "The `english` analyzer puts \"organic\" and \"organization\" into the same stem. A shop for organic food gets hits from a page about its organization. What is the best first step?",
      options: ["Remove the stemmer from all fields", "Add \"organization\" to the stop words", "Use a lighter stemmer, or protect or override this word", "Increase the boost of the field"],
      answer: 2,
      why: "This is overstemming. A light stemmer or a single exception repairs it without losing the useful cases. Test the result with `_analyze`.",
    },
  },
  {
    slug: "synonyms-stop-words-typos",
    title: "Synonyms, small words and typing mistakes",
    summary: "Teach the search that hut and cabin are the same, decide about small words, and forgive typing mistakes without noise.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Your visitors do not know your words. They write \"cabin\" where you wrote \"hut\", and \"brigde\" where you wrote \"bridge\". This lesson closes these gaps."),
      heading("Synonyms: when to use them"),
      text("A synonym rule makes two words equal for the search. Start without any. Collect searches with zero hits from your logs, and write rules only for real cases. Every rule finds more, but it can also bring wrong hits."),
      text("There are two kinds of rules:"),
      list(
        "`hut, cabin, refuge`: all are equal.",
        "`sbb => swiss federal railways`: the left side is replaced by the right side.",
      ),
      heading("A synonym filter for the search side"),
      code("Rules that work when searching", `
PUT /syn
{"settings": {"analysis": {
   "filter": {"places": {"type": "synonym_graph",
                         "synonyms": ["hut, cabin, mountain refuge"]}},
   "analyzer": {"with_syn": {"tokenizer": "standard", "filter": ["lowercase", "places"]}}}},
 "mappings": {"properties": {"t": {
   "type": "text", "analyzer": "standard", "search_analyzer": "with_syn"}}}}`),
      text("I stored \"A mountain refuge with ten beds\", \"The cabin at the pass\" and \"Refuge for birds, no mountain here\". A search for `hut` finds the first two. The third is correctly left out, since the server searches this:"),
      code("What the server makes of \"hut path\"", `
(t:cabin t:"mountain refuge" t:hut) t:path`),
      text("The two-word synonym became a phrase. For this, the filter must be `synonym_graph`. It knows that \"mountain refuge\" is a way of two steps beside the one step \"hut\". The older filter `synonym` cannot keep this apart and gives strange phrase hits."),
      heading("At search time or when storing?"),
      list(
        "Search time: you can change rules without storing the documents again. The index stays small. This is the usual choice.",
        "Storing: the search is a little faster, but each change of a rule means a complete new index. And the rarity gets wrong: if every \"hut\" is also stored as \"cabin\", rare words become common.",
      ),
      text("To change rules without closing the index, put them into a file in the `config` folder of every node. The filter then gets `\"synonyms_path\": \"syn.txt\"` and `\"updateable\": true` in place of the list. After a change, call the reload:"),
      code("New rules from the file, then forget old answers", `
POST /_plugins/_refresh_search_analyzers/syn
POST /syn/_cache/clear?request=true`),
      text("The second request matters. In my test, `_count` still gave the old number from its cache until I sent it."),
      text("One case is good for storing: general terms. With the rule `puppy => puppy, dog, pet`, a document about puppies is also found under \"dog\" and \"pet\". But a search for \"puppy\" still finds only puppies."),
      note("Rules see the tokens that the filters before them made. If `lowercase` runs before, write the rules in small letters. If a stemmer runs before, the rules are treated in the same way by the filter chain. After every change, test with `_analyze`."),
      text("Sometimes large letters matter. \"US\" is a country, \"us\" is a pronoun. Then put a small synonym filter before `lowercase`: `US => usa`."),
      text("Signs can have synonyms, too. The standard tokenizer drops `:(`. A character filter of the type `mapping` with `:( => feeling_sad` saves it: \"rain again :(\" becomes rain, again, feeling_sad."),
      heading("Small words: keep or remove?"),
      text("Stop words are very common words such as \"the\", \"is\" and \"to\". In the past, people removed them to save disk space. But then \"to be or not to be\" becomes empty, and \"not happy\" becomes \"happy\"."),
      text("Today, keep them in most cases. The scoring gives them few points anyway, and Lucene can skip documents that have no chance of getting into the first page. The default `standard` analyzer keeps them. The language analyzers, such as `english`, remove them."),
      text("Old advice names the `common` query or `cutoff_frequency` for this problem. My node still accepts both, but they are old. You do not need them for new work."),
      text("There is one special case left: phrases with many small words in large indexes, such as \"the hut is open\". The lists for \"the\" and \"is\" are very long, and their positions must be compared. The filter `common_grams` joins small words with their neighbours:"),
      code("Pairs with small words", `
stored:    the, the_hut, hut, hut_is, is, is_open, open
searched:  the_hut, hut_is, is_open          (with "query_mode": true)`),
      text("The pair `the_hut` is much rarer than `the`, so the search is much faster."),
      heading("Typing mistakes: count the changes"),
      text("How similar are two words? Count the smallest number of changes:"),
      list(
        "replace a letter: hut, hat",
        "add a letter: hut, hurt",
        "leave out a letter: hut, ht",
        "swap two neighbours: hut, htu",
      ),
      text("Most mistakes need only one change. OpenSearch allows at most two."),
      code("The visitor swapped d and g", `
{"query": {"match": {"text": "brigde"}}}                                     0 hits

{"query": {"match": {"text": {"query": "brigde", "fuzziness": "AUTO"}}}}
1  "... with a wooden bridge."   0.6122436
3  "Steep ridge path ..."        0.42295796`),
      text("`AUTO` depends on the length of the word: up to 2 letters no change, 3 to 5 letters one, more than 5 letters two. \"brigde\" has six letters, so two changes are allowed. That is why \"ridge\" is also found: leave out the b, then swap. This hit is noise, but it gets fewer points."),
      heading("Keep fuzzy search under control"),
      list(
        "`prefix_length: 1` means that the first letter must be right. People seldom get it wrong, and the search has far fewer words to compare.",
        "`max_expansions` limits how many similar words are used. The default is 50.",
        "Fuzzy works for `match` and for the types `best_fields` and `most_fields`. It does not work for phrases or `cross_fields`.",
      ),
      text("A good plan has two steps. First search exactly. Only if there are few or no hits, search again with `fuzziness`. Or put both into one `bool`: the exact `match` with a high boost, the fuzzy one with a low boost, both as `should`."),
      text("Do not use fuzzy search on numbers and codes. An order number with one wrong digit is another order."),
      heading("Did you mean ...?"),
      text("Instead of silently finding more, you can offer a correction:"),
      code("Suggestions", `
GET /trails/_search
{"size": 0, "suggest": {"s": {"text": "brigde ridgge", "term": {"field": "text"}}}}

brigde  ->  bridge  (score 0.8333333)
ridgge  ->  ridge   (score 0.8)`),
      text("For whole sentences, there is the `phrase` suggester, which looks at the neighbours as well."),
      heading("Words that sound alike"),
      text("Names are written in many ways: Meier, Maier, Meyer. Here, counting letters does not help much. The plugin `analysis-phonetic` turns words into a code for their sound. Methods such as `double_metaphone` give similar codes to similar sounds. Use such a field only to find more, with a very low weight, because many different words sound alike."),
    ],
    check: {
      question: "A synonym rule is used only at search time, and you add a new rule. What must happen to the stored documents?",
      options: ["They all have to be stored again", "They need a new `_version`", "Nothing, since only the search words are changed", "The index must be merged"],
      answer: 2,
      why: "With search-time synonyms, the index holds the original words. Only the analyzer of the query must learn the new rule. If the rules stand in the index settings, you close the index, change them and open it again.",
    },
  },
  {
    slug: "buckets-and-metrics-worked",
    title: "Aggregations step by step",
    summary: "Group documents, calculate numbers for each group, and read the nested answer without getting lost.",
    level: "beginner",
    minutes: 13,
    body: [
      text("A search answers \"which documents?\". An aggregation answers \"how many, how much, how is it spread?\". Every dashboard is built on it."),
      heading("Two building blocks"),
      list(
        "Bucket: a group of documents that share something. Example: all trails in the north. In SQL this is `GROUP BY`.",
        "Metric: a number calculated from a group. Example: the average length. In SQL this is `AVG(km)`.",
      ),
      text("You put them into each other. Inside a bucket you can have metrics and also further buckets."),
      heading("Group and calculate"),
      code("Trails per region, with numbers", `
GET /trails/_search
{"size": 0,
 "aggs": {"per_region": {
   "terms": {"field": "region"},
   "aggs": {
     "avg_km":    {"avg": {"field": "km"}},
     "per_level": {"terms": {"field": "level"}}}}}}`),
      text("Read the request like this. `size: 0` means: no documents, only numbers. `per_region` is a name that you invent. `terms` makes one bucket for each value of `region`. The inner `aggs` is done for each bucket again."),
      code("The answer, one bucket of three", `
"buckets": [
  {"key": "south", "doc_count": 2,
   "avg_km": {"value": 16.049999713897705},
   "per_level": {"buckets": [{"key": "hard",   "doc_count": 1},
                             {"key": "medium", "doc_count": 1}]}},
  ...]`),
      list(
        "`key` is the value of the group, `doc_count` the number of documents.",
        "Your own names appear again. So choose good ones.",
        "16.049999 and not 16.05: the type `float` stores numbers only approximately. Round for people. For money, use `scaled_float` or whole cents.",
      ),
      text("The order of the buckets is by `doc_count`, largest first, and you get ten. Change this with `size` inside `terms`."),
      heading("Why not group by a text field?"),
      code("A typical first error", `
{"size": 0, "aggs": {"bad": {"terms": {"field": "name"}}}}
400  Text fields are not optimised for operations that require per-document
     field data like aggregations and sorting ... use a keyword field instead.`),
      text("For search, the index goes from the word to the documents. For counting it needs the other direction: from the document to its value. This second structure is called doc values. It is stored on disk in columns, and nearly every type of field has it. The important exception is `text`."),
      text("You could force it for text with `fielddata: true`. Then everything is loaded into memory, and the groups are single words. \"New York\" gives one bucket `new` and one `york`. Use `name.raw`, the keyword part."),
      heading("Numbers in steps"),
      code("A histogram: steps of 5 km, with the sum of the climb", `
{"size": 0, "aggs": {"per_5km": {
   "histogram": {"field": "km", "interval": 5},
   "aggs": {"climb": {"sum": {"field": "climb_m"}}}}}}

key 0:  2 trails, 370 m      key 5:  2 trails, 160 m
key 10: 1 trail, 1250 m      key 15: 1 trail,  820 m`),
      text("The key is the lower border. 6.5 km falls into the bucket 5, which goes from 5 up to, but not including, 10."),
      text("For borders of your own, such as \"up to 5, 5 to 12, more\", take `range` instead."),
      heading("Time in steps, with the empty ones"),
      code("Opened per year", `
{"size": 0, "aggs": {"y": {"date_histogram": {
   "field": "opened", "calendar_interval": "year", "format": "yyyy",
   "min_doc_count": 0, "extended_bounds": {"min": "2017", "max": "2022"}}}}}

2017: 0   2018: 1   2019: 2   2020: 1   2021: 1   2022: 1`),
      list(
        "`calendar_interval` knows that months have different lengths. `fixed_interval`, such as `6h`, is always equally long. Old texts have only `interval`.",
        "`min_doc_count: 0` returns empty steps between the first and the last hit, too. For `date_histogram` this is already the default. Set it to 1 if you do not want them.",
        "`extended_bounds` adds empty steps before and after. Without it, 2017 would be missing, and a chart would begin too late.",
      ),
      text("An empty step is important information. A chart without it draws a line over a month in which nothing was sold."),
      heading("All numbers at once, and the standard error"),
      text("`stats` gives count, min, max, avg and sum in one go. `extended_stats` adds the standard deviation, which says how widely the values are spread:"),
      code("Length of all trails", `
"count": 6, "min": 3.4, "max": 17.3, "avg": 8.55, "std_deviation_sampling": 5.9527`),
      text("If your documents are only a sample, how sure is the average? For this, calculate the standard error: the deviation divided by the square root of the count. Here 5.9527 / 2.4495 = 2.43. With six trails, the average is quite uncertain. Some texts forget the square root and divide by the count. The error then looks much too small."),
      heading("Which documents take part?"),
      text("An aggregation works on the hits of the query. Sometimes you need other sets:"),
      code("South, compared with all", `
{"size": 0, "query": {"term": {"region": "south"}},
 "aggs": {
   "here": {"avg": {"field": "km"}},
   "all":  {"global": {}, "aggs": {"km": {"avg": {"field": "km"}}}},
   "hard_only": {"filter": {"term": {"level": "hard"}},
                 "aggs": {"km": {"avg": {"field": "km"}}}}}}

here 16.05      all 8.55      hard_only 14.8`),
      list(
        "Normal: the hits of the query.",
        "`global`: all documents of the index, the query is ignored.",
        "`filter`: only a part of the hits, for this one calculation.",
      ),
      heading("The filter that comes last"),
      text("A shop shows shoes and, at the side, the number of shoes per colour. The customer clicks on \"red\". The list should only show red shoes. But the numbers at the side should still show all colours, so that the customer can change the choice."),
      code("Hits filtered, numbers not", `
GET /trails/_search
{"query": {"match": {"text": "lake"}},
 "post_filter": {"term": {"region": "north"}},
 "aggs": {"regions": {"terms": {"field": "region"}}}}

hits: 1, 2         regions: north 2, south 1`),
      text("`post_filter` works after the aggregations. Use it only for this case. As a normal filter it is slower, because the query has already done the work for all the others."),
      heading("Sort the groups by a number"),
      code("The region with the longest trails first", `
"terms": {"field": "region", "order": {"avg_km": "desc"}},
"aggs": {"avg_km": {"avg": {"field": "km"}}}

south 16.05     north 5.35     east 4.25`),
      text("`_count` and `_key` are also allowed. Through a single inner bucket, you can go deeper with a sign: `\"order\": {\"easy>climb\": \"desc\"}` sorts by the metric `climb` inside of the filter bucket `easy`."),
      text("For \"the best document of each group\", put `top_hits` with `size: 1` into the bucket. If you only want to show one hit per region in a normal list, `\"collapse\": {\"field\": \"region\"}` in the search is simpler."),
    ],
    check: {
      question: "A chart should show January to December. The first order of the year came in March, and the chart begins in March. What is missing in the request?",
      options: ["`size: 0`", "`extended_bounds` with January and December", "`post_filter`", "A `terms` aggregation around it"],
      answer: 1,
      why: "Empty steps are filled only between the first and the last hit. `extended_bounds` adds the empty ones at both edges.",
    },
  },
  {
    slug: "approximate-numbers-and-surprises",
    title: "Fast estimates, outliers and what is unusual",
    summary: "Count distinct users in little memory, find slow requests that averages hide, and discover what is typical for a group.",
    level: "advanced",
    minutes: 13,
    body: [
      text("On a hundred million documents, some exact answers would need too much memory. OpenSearch gives very good estimates instead. You need to know where they can be wrong."),
      text("For this lesson I made 30,000 page visits in an index `visits` with three shards. Each has a `user`, a `page`, a time in `ms` and a date. I know the true values, so we can check the server."),
      heading("Choose two of three"),
      text("Large data, exact numbers, an answer at once: a system can give you two of these."),
      list(
        "Exact and at once: only for small data that fits into one machine.",
        "Large and exact: possible, but the job runs for minutes or hours.",
        "Large and at once: estimates. This is the place of OpenSearch.",
      ),
      text("Sums, averages, minimum and maximum are not affected. Each shard can calculate its part, and the parts are joined exactly. But distinct counts, percentiles and top lists cannot be joined so easily."),
      heading("How many different users?"),
      text("Each shard could send its list of users. But for millions, this is too much. `cardinality` uses a trick named HyperLogLog++. It turns each value into a random-looking number and remembers only the rarest patterns that it saw."),
      code("True value: 1082", `
GET /visits/_search
{"size": 0, "aggs": {
  "u":    {"cardinality": {"field": "user"}},
  "u100": {"cardinality": {"field": "user", "precision_threshold": 100}}}}

u: 1082      u100: 1115`),
      text("Up to about the value of `precision_threshold`, the result is nearly exact. The default is 3,000, the maximum 40,000. The memory is about 8 bytes times this number, for each bucket. With 100, I got an error of 3 percent for less than one kilobyte."),
      note("A cardinality inside a `terms` with 10,000 buckets needs the memory 10,000 times. Use a small threshold there."),
      heading("The average hides the pain"),
      text("Most of my visits took about 55 ms. But 3 percent took 1.5 to 4 seconds."),
      code("Average and percentiles", `
"aggs": {"avg": {"avg": {"field": "ms"}},
         "p":   {"percentiles": {"field": "ms", "percents": [50, 95, 99]}},
         "sla": {"percentile_ranks": {"field": "ms", "values": [100, 2000]}}}

avg 142.6
p50  54.98      p95 114.77      p99 3217.55
sla: 100 ms -> 92.75 percent     2000 ms -> 97.55 percent`),
      text("The average of 143 ms describes nobody. Nearly all are faster, a few are terribly slow. The percentiles show it: half were done in 55 ms, but the slowest one percent needed more than 3.2 seconds."),
      list(
        "`percentiles` answers: which time do 99 percent of the visits stay under?",
        "`percentile_ranks` answers the opposite: how many percent stay under 100 ms? This is what you need when you have promised a time to customers.",
      ),
      text("Sorted by myself, the true values are 55, 113 and 3,226. So the server was wrong by less than two percent. The method, TDigest, is most exact at the very ends, such as 99 or 99.9, and less so in the middle. You must not calculate the average of percentiles from several days. This number has no meaning. Ask again for the whole time."),
      heading("The top ten can be wrong"),
      text("For a `terms` list, each shard sends its own best values, and the coordinating node adds them. A value that is number 11 on every shard could be number 3 in total, and nobody would mention it."),
      text("So each shard sends more than you ask for: size * 1.5 + 10. And the answer tells you the possible error:"),
      code("The three most active users", `
"terms": {"field": "user", "size": 3}
u1 10232   u2 4304   u3 2476
"doc_count_error_upper_bound": 243, "sum_other_doc_count": 12988

"terms": {"field": "user", "size": 3, "shard_size": 3}
"doc_count_error_upper_bound": 2476`),
      text("In the worst case, a count could be too small by this number. If it is large compared with the counts, raise `shard_size`. `sum_other_doc_count` counts the documents in all groups that you do not see."),
      text("If you need all groups exactly, for example for an export, use `composite`. It gives page after page. Each page has an `after_key`, which you send with the next request."),
      heading("What is typical for this group?"),
      text("5,000 hikers have a list of trails they have done. People who did Granite Ridge: what else do they like?"),
      code("The popular and the special", `
GET /hikers/_search
{"size": 0, "query": {"term": {"done": "Granite Ridge"}},
 "aggs": {"popular": {"terms": {"field": "done"}},
          "special": {"significant_terms": {"field": "done"}}}}

popular:  Granite Ridge 234, Heron Lake Loop 182, Needle Peak 146, Old Mill Walk 124
special:  Granite Ridge 20.37, Needle Peak 6.51, Ice Gully 6.28, Old Mill Walk 0.02`),
      text("The popular list recommends Heron Lake Loop. But everybody goes there, 3,979 of all 5,000. This says nothing about climbers."),
      text("`significant_terms` compares two shares. In the group, 146 of 234 did Needle Peak, which is 62 percent. In the whole index, 273 of 5,000 did it, 5.5 percent. This difference is the news. For Ice Gully, it is 42 against 2.6 percent."),
      text("This is a simple recommendation engine. The same method helps with errors: take all failed requests and ask which server, version or country is unusually frequent in them. Or take all cards with reported fraud, and look for the shop in which unusually many were used before."),
      text("It needs enough data. With ten documents, everything looks unusual by chance."),
      heading("Groups in groups can explode"),
      text("Ask for the top 10 trails, and for each the 5 trails most often done by the same people. The answer has 50 numbers. But by default, the server first builds all pairs and then throws most away. With a hiker who did 100 trails, this makes 10,000 pairs for one document."),
      code("First the outer level, then the inner one", `
"terms": {"field": "done", "size": 10, "collect_mode": "breadth_first"},
"aggs":  {"with": {"terms": {"field": "done", "size": 5}}}`),
      text("With `breadth_first`, the server first finds the ten winners, and only then looks into them. For this, it must remember the documents of each group. So it fits many groups with few documents. For a few groups with millions of documents, such as months, the normal way `depth_first` is better. The server often chooses well itself. Set it when you see memory problems."),
      heading("Two guards against too much"),
      code("What the node says when it is enough", `
503  Trying to create too many buckets. Must be less than or equal to: [50] but was [2016].
429  [request] Data too large ... which is larger than the limit of [1024/1kb]`),
      text("I set both limits very low for this test. In reality, the first is 65,535 buckets. The second is a circuit breaker: the node estimates the memory of a request and stops it before the memory of the whole program is used up. One failed request is better than a dead node. If you see it, make the request smaller: fewer groups, a shorter time, no sub-level that you do not need. Raising the limit only moves the crash."),
    ],
    check: {
      question: "A page with an average time of 90 ms gets complaints about waiting. What do you look at first?",
      options: ["The sum of all times", "The minimum", "The 95th and 99th percentile", "The number of different users"],
      answer: 2,
      why: "A few very slow requests hardly change the average, but the high percentiles show them.",
    },
  },
  {
    slug: "maps-and-distances",
    title: "Places on a map",
    summary: "Store points and areas, find what is near, count per map cell, and avoid the famous mix-up of longitude and latitude.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Latitude says how far north or south a place is, from -90 to 90. Longitude says how far east or west, from -180 to 180. Zurich has about latitude 47.4 and longitude 8.5."),
      heading("Points"),
      text("A point needs the type `geo_point` in the mapping. OpenSearch does not guess it. Then you may write it in several ways:"),
      code("Three ways to write the same place", `
"start": "47.50,8.62"                    text:   latitude, longitude
"start": {"lat": 47.50, "lon": 8.62}     object: with names
"start": [8.62, 47.50]                   array:  longitude, latitude (!)`),
      text("The array has the other order, because it follows GeoJSON, a common standard for map data. I stored the same place with the numbers swapped in the array. There was no error, but the distance to the right place was 5,661 kilometres."),
      note("Prefer the object form. Nobody can mix it up. An error appears only when the latitude is impossible, for example 95."),
      heading("What is near me?"),
      code("Within 12 km, nearest first", `
GET /trails/_search
{"query": {"bool": {"filter": {
    "geo_distance": {"distance": "12km", "start": {"lat": 47.50, "lon": 8.62}}}}},
 "sort": [{"_geo_distance": {"start": "47.50,8.62", "order": "asc", "unit": "km"}}]}

1  Heron Lake Loop   sort: [2.683696976818002]
2  Old Mill Walk     sort: [6.319147410041878]`),
      text("The value in `sort` is the distance in the unit that you asked for. You can show it on the page, \"2.7 km away\"."),
      text("This is the distance through the air. A lake or a mountain between the points is not considered."),
      text("Sorting only by distance is often not the best. The nearest café may be closed or bad. Mix distance into the score with a `gauss` function, as in the lesson about ranking."),
      heading("What is on this part of the map?"),
      code("A rectangle", `
{"query": {"bool": {"filter": {"geo_bounding_box": {"start": {
    "top_left": "47.6,8.5", "bottom_right": "47.3,9.5"}}}}}}
-> 1, 2, 4, 6`),
      text("The server checks two simple ranges: is the latitude between bottom and top, and is the longitude between left and right? This is cheap. For a circle, it does the same first with a box around the circle, and then measures exactly only what is left."),
      text("When a user moves the map, ask for the visible rectangle and not for a circle. It is faster and fits the screen."),
      heading("Count in rings"),
      code("How many trails up to 10 km, up to 80 km, and beyond?", `
"aggs": {"ring": {"geo_distance": {
   "field": "start", "origin": "47.50,8.62", "unit": "km",
   "ranges": [{"to": 10}, {"from": 10, "to": 80}, {"from": 80}]}}}
2      2      2`),
      text("With this you can tell the visitor: \"2 results near you, 2 more within 80 km\"."),
      heading("Thousands of pins on a map"),
      text("A map with 20,000 pins is unreadable. Divide the world into cells, and show one circle with a number per cell."),
      text("A geohash is a short text for such a cell. The world is cut into 32 cells, each of them again into 32, and so on. Each letter more makes the cell smaller:"),
      list(
        "1 letter: about 5,000 km wide",
        "4 letters: about 39 km by 19.5 km",
        "6 letters: about 1.2 km by 0.6 km",
        "8 letters: about 38 m by 19 m",
      ),
      code("Count per cell of four letters", `
"aggs": {
  "grid": {"geohash_grid": {"field": "start", "precision": 4}},
  "box":  {"geo_bounds": {"field": "start"}}}

u0qt 2     u0qn 2     u0q1 2
box: top_left 47.55, 8.55    bottom_right 46.60, 9.41`),
      text("Two places with the same beginning are near each other. The opposite is not true: two neighbours on different sides of a cell border can have quite different texts."),
      text("`geo_bounds` gives the smallest rectangle around all hits. Use it to set the first view of the map. For web maps with square tiles, `geotile_grid` fits better. Its keys look like `8/134/89`: zoom level, column, row."),
      text("Always combine a fine grid with a rectangle for the visible part. Very small cells for the whole world would make millions of groups."),
      heading("Areas"),
      text("A nature reserve is not a point. For lines and areas, there is the type `geo_shape`. The form is again GeoJSON, always longitude first:"),
      code("An area, and an area with a hole", `
PUT /zones
{"mappings": {"properties": {"name": {"type": "keyword"}, "area": {"type": "geo_shape"}}}}

PUT /zones/_doc/reserve
{"name": "Reed reserve", "area": {"type": "polygon", "coordinates": [
  [[8.58,47.50],[8.64,47.50],[8.64,47.54],[8.58,47.54],[8.58,47.50]]]}}`),
      text("The last point repeats the first one to close the line. The many brackets have a meaning: a pair is a point, a list of pairs is a closed ring, and a list of rings is the polygon. The first ring is the outer border. Each further ring is a hole."),
      text("I also stored \"Quiet ring\", a larger rectangle whose hole is exactly the reserve. Then I asked in which area a hiker stands:"),
      code("Where am I?", `
GET /zones/_search
{"query": {"geo_shape": {"area": {"relation": "intersects",
   "shape": {"type": "point", "coordinates": [8.60, 47.52]}}}}}
-> reserve`),
      text("Quiet ring is not found, because the point lies in its hole. The relations are:"),
      list(
        "`intersects`: they touch or overlap. This is the default.",
        "`within`: the stored shape lies completely inside the searched one.",
        "`contains`: the stored shape contains the searched one.",
        "`disjoint`: they have nothing in common.",
      ),
      heading("Use a stored area again"),
      text("You do not need to send a long border line with every search. Store it once and point to it:"),
      code("All trails that start in the Quiet ring", `
GET /trails/_search
{"query": {"bool": {"filter": {"geo_shape": {"start": {
   "relation": "intersects",
   "indexed_shape": {"index": "zones", "id": "ring", "path": "area"}}}}}}}
-> 2  Old Mill Walk`),
      text("Trail 1 starts in the reserve, so in the hole, and is not found. Notice that `start` is a point field. The query for shapes also works on points."),
    ],
    check: {
      question: "You store `\"start\": [47.50, 8.62]` for a place near Zurich. What happens?",
      options: ["An error, because the latitude must come first", "The place is right", "The point lands far away, because arrays put longitude first", "The field becomes a list with two points"],
      answer: 2,
      why: "Arrays use longitude, latitude. 47.50 is a valid longitude and 8.62 a valid latitude, so nobody notices the mistake.",
    },
  },
  {
    slug: "relations-four-ways",
    title: "Relations without joins",
    summary: "Compare four ways to store things that belong together, try each one, and choose with clear reasons.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A database splits data into tables and joins them when you ask. OpenSearch has no general join for search. Each document stands alone, so it can live on any shard. This makes it fast. But trails have reviews, clubs have members, and orders have lines. There are four ways to handle this."),
      heading("Way 1: copy the data together"),
      text("Put everything that a search needs into one document. A review document then contains the name of the trail:"),
      code("Flat and fast", `
PUT /reviews/_doc/77
{"stars": 5, "text": "Quiet in the morning", "trail": {"id": 1, "name": "Heron Lake Loop"}}`),
      text("One search finds reviews by trail name. No join is needed. This is called denormalising, and it should be your first idea."),
      text("The price comes with changes. If the trail gets a new name, all its reviews must be changed, for example with `_update_by_query`. This does not happen in one moment, and it can stop halfway. So copy things that change seldom, and only the fields that you search or show."),
      heading("Way 2: ask twice"),
      text("Keep trails and reviews apart. First search for trails named \"lake\" and take their IDs. Then search for reviews with `{\"terms\": {\"trail_id\": [1, 5]}}`."),
      text("Nothing is stored twice, and a new name is changed in one place. It works well when the first search gives few IDs. With 100,000 IDs, the second search becomes huge. By default, a `terms` query takes at most 65,536 values."),
      heading("The trap with lists of objects"),
      text("Why not simply put the reviews into the trail as a list? Look:"),
      code("Mara gave 5 stars, Jon gave 2", `
PUT /flat/_doc/1
{"name": "Heron Lake Loop",
 "reviews": [{"by": "Mara", "stars": 5}, {"by": "Jon", "stars": 2}]}

GET /flat/_search
{"query": {"bool": {"must": [
  {"match": {"reviews.by": "Mara"}}, {"match": {"reviews.stars": 2}}]}}}
-> found!`),
      text("Nobody named Mara gave 2 stars. But the index does not know pairs. It stores `reviews.by: mara, jon` and `reviews.stars: 5, 2`. Which belongs to which is lost."),
      heading("Way 3: nested"),
      text("The type `nested` keeps each object as its own small, hidden document next to the main one."),
      code("The mapping and the question", `
"reviews": {"type": "nested", "properties": {
   "by": {"type": "keyword"}, "stars": {"type": "integer"}, "on": {"type": "date"}}}

GET /nest/_search
{"query": {"nested": {"path": "reviews", "query": {"bool": {"must": [
   {"term": {"reviews.by": "Mara"}}, {"term": {"reviews.stars": 2}}]}}}}}
-> 0 hits, correct`),
      text("You must use the `nested` query and name the `path`. Then both conditions are checked within one review."),
      list(
        "`score_mode` says how the points of several matching reviews are joined: `avg` (default), `max`, `sum`, `min`, `none`.",
        "`\"inner_hits\": {}` shows which review matched. Without it, you get the whole trail and do not know why.",
      ),
      text("You can see the hidden documents. Two trails with two reviews each: `_count` says 2, but `_cat/indices` says 6 documents."),
      heading("Sorting and counting inside nested"),
      text("Sort trails by their worst review. Without the word `nested`, the sort does not see the stars. In my test, both documents got the same huge value, 2147483647, which stands for \"nothing found\". The right way:"),
      code("The worst review since May first", `
"sort": [{"reviews.stars": {"order": "asc", "mode": "min",
   "nested": {"path": "reviews",
              "filter": {"range": {"reviews.on": {"gte": "2026-05-01"}}}}}}]
with the filter:     1 (2 stars), 2 (3 stars)
without the filter:  2 (1 star),  1 (2 stars)`),
      text("The sort does not know the conditions of your query. If you only want recent reviews, say it here once more."),
      text("For aggregations, step into the reviews with `nested`, and step out again with `reverse_nested`:"),
      code("Average stars per person, and the tags of their trails", `
"aggs": {"r": {"nested": {"path": "reviews"}, "aggs": {
  "by": {"terms": {"field": "reviews.by"}, "aggs": {
     "avg":  {"avg": {"field": "reviews.stars"}},
     "back": {"reverse_nested": {}, "aggs": {"tags": {"terms": {"field": "tags"}}}}}}}}}

Mara: 2 reviews, average 4.0, tags lake 1, ridge 1`),
      text("The price of nested: one new review means that the trail and all its reviews are written again. With 20 reviews this is fine. With 20,000 it is not. An index allows at most 10,000 nested objects per document by default."),
      heading("Way 4: parent and child"),
      text("The type `join` connects independent documents in the same index:"),
      code("A club and its members", `
"link": {"type": "join", "relations": {"club": "member"}}

PUT /club/_doc/c1
{"name": "Bern Walkers", "country": "CH", "link": "club"}

PUT /club/_doc/m1?routing=c1
{"name": "Lea", "hobby": "photos", "link": {"name": "member", "parent": "c1"}}`),
      text("A parent and its children must be on the same shard, otherwise they could not be connected quickly. That is why `routing` is required. Without it, the node answers `[routing] is missing for join field [link]`."),
      code("Questions in both directions", `
{"query": {"has_child": {"type": "member", "query": {"term": {"hobby": "birds"}}}}}
-> clubs c1, c2

{"query": {"has_child": {"type": "member", "min_children": 2, "query": {"match_all": {}}}}}
-> club c1

{"query": {"has_parent": {"parent_type": "club", "query": {"term": {"country": "CH"}}}}}
-> members m1, m2`),
      text("Now a new member is one small write, and the club stays untouched. But the search is clearly slower than nested, because the connection is made at search time. Use it only when there are many children for each parent and they change often. More than two levels are possible, but do not do it."),
      heading("How to choose"),
      steps(
        "Can I copy the few fields that I need? Then copy.",
        "Are the parts few, small, and always changed together with the main thing? Then `nested`.",
        "Is one side small and seldom changed? Then ask twice.",
        "Are there many children with many changes, and must I ask in one search? Then `join`.",
      ),
      text("If your data is all relations and little text, a relational database is the better main storage. Let OpenSearch hold a flat copy for the search."),
      heading("Changes that belong together"),
      text("A change to one document is complete or does not happen at all. For several documents there is no such promise. If you must avoid that two programs work on the same thing, you can use a document as a lock. `_create` works only once:"),
      code("Who comes first?", `
PUT /locks/_create/trail-3
{"owner": "job-17", "until": "2026-12-25T10:05:00Z"}      201 created

PUT /locks/_create/trail-3
{"owner": "job-18", "until": "2026-12-25T10:06:00Z"}      409 conflict`),
      text("When job 17 is done, it deletes the document. But what if it dies before? Then the lock stays forever. The field `until` helps others to see that it is too old. They still have to clean up half-finished work. This is hard to get right. If you need it often, do the changes in a database with transactions, and copy the result into OpenSearch."),
    ],
    check: {
      question: "An order has 3 to 10 lines. You search for orders with a line \"tent, more than 2 pieces\". The lines never change alone. What fits?",
      options: ["A plain list of objects", "A `nested` field", "Parent and child with `join`", "One index per order"],
      answer: 1,
      why: "Product and number must belong to the same line, so a plain list gives false hits. There are few lines, written together with the order, so nested is right.",
    },
  },
  {
    slug: "grow-an-index",
    title: "Plan shards and let an index grow",
    summary: "Find the right number of shards by measuring, cut data by time or by customer, and move old data to cheaper machines.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Everything works with 10,000 documents. This lesson is about the day when there are a hundred million, and about small decisions today that make this day easy."),
      heading("The shard is the unit of growth"),
      text("One primary shard lives on one node. It cannot be divided between two. So an index with one primary shard gains nothing for writing when you add a second machine. With two primary shards, the second machine takes one of them, and the work is halved. This happens by itself, while everything goes on."),
      text("Replicas help in another way. They answer searches, too. So more replicas on more machines mean more searches per second. But each replica does all the writing work again. And more replicas on the same machines bring no speed, only safety."),
      text("So why not 1,000 shards, just in case?"),
      list(
        "Each shard needs memory, files and a place in the list that all nodes share.",
        "A search has to ask every shard. A hundred shards on one machine fight for the same processor.",
        "Rarity is counted per shard. Many tiny shards give a poor ranking.",
      ),
      heading("How large, how many?"),
      text("The OpenSearch project recommends 10 to 30 GB per shard when search must answer quickly, and 30 to 50 GB for logs with many writes. This is only a start. Measure with your own data:"),
      steps(
        "Take one machine of the kind that you will use later.",
        "Create the index with your real mapping, one primary shard and no replica.",
        "Load real documents, and run real searches at the same time.",
        "Stop when the answers become slower than you accept. Note the size. This is the limit of one shard for you.",
        "Divide the expected data by it, and add some room for growth.",
      ),
      code("An example", `
expected in two years      240 GB
one shard stays fast to     30 GB
240 / 30 =                   8 primary shards
one replica each       ->   16 shards in total, for example on 4 nodes`),
      text("Do this test after you have cleaned up slow queries, not before. A bad query with a star at the beginning is not repaired by eight shards."),
      heading("When the number was wrong"),
      text("You cannot change `number_of_shards` in place. But there are helpers that build a new index:"),
      code("Split one shard into two", `
PUT /seg/_settings
{"index.blocks.write": true}

POST /seg/_split/seg2
{"settings": {"index.number_of_shards": 2}}`),
      list(
        "`_split` makes more shards. From 1 you can go to nearly any number, from 2 to 4, 8 or 16. My node refused to go from 2 to 6. Writing to the index must be blocked first, as in the example.",
        "`_shrink` makes fewer, for old indexes that no longer change.",
        "`_reindex` works for every number, and you can change the mapping at the same time. It needs the most work.",
      ),
      text("All three need free space on the disk. Do not wait until it is full."),
      heading("Two indexes are like one with more shards"),
      text("A search over 5 indexes with 1 shard each costs the same as over 1 index with 5 shards. So you can grow by simply beginning a new index. You need two aliases, one for reading and one for writing:"),
      code("Begin a new index without a new version of the program", `
POST /_aliases
{"actions": [
  {"add":    {"index": "posts-2", "alias": "posts-search"}},
  {"add":    {"index": "posts-2", "alias": "posts-write"}},
  {"remove": {"index": "posts-1", "alias": "posts-write"}}]}`),
      text("The search alias may point to many indexes. A write needs exactly one target. I tried to write through an alias with two indexes and got `no write index is defined for alias`."),
      heading("Data with a date: one index per period"),
      text("Logs, orders and measurements arrive all the time, and old ones lose their value. Cut them by day, week or month. The gains are large:"),
      list(
        "Deleting old data is one quick `DELETE /diary-2025.01`. Deleting single documents would only mark them.",
        "You decide the number of shards again for each new period.",
        "A search for today does not touch the old files.",
      ),
      text("The new index gets its settings from a template. It fits by the name:"),
      code("A template for all indexes that begin with diary-", `
PUT /_index_template/diary
{"index_patterns": ["diary-*"], "priority": 100,
 "template": {
   "settings": {"number_of_shards": 1, "number_of_replicas": 1},
   "mappings": {"properties": {"@timestamp": {"type": "date"}, "msg": {"type": "text"}}},
   "aliases":  {"diary-search": {}}}}`),
      text("Now store a document into `diary-2026.12`. The index appears by itself, with the right mapping, and it is already part of `diary-search`. With `POST /_index_template/_simulate_index/diary-2027.01`, you can see beforehand what a future index will get."),
      text("A template works only when an index is created. Existing ones do not change. For the daily work, the site's lesson on Index State Management shows how the change to a new index can be automated."),
      heading("Hot and warm machines"),
      text("Everybody searches the logs of today, few those of last month. Mark your nodes with a word of your choice in `opensearch.yml`, and tell the index where to live:"),
      code("The index of today on fast machines, then moved", `
node.attr.temp: hot                    (in the file of the fast nodes)

PUT /diary-hot/_settings
{"index.routing.allocation.require.temp": "hot"}

(a month later)
{"index.routing.allocation.require.temp": "warm"}`),
      text("In my cluster of three nodes, the shard lay on `n2` with the mark `hot`. After the second request, the cluster copied it to `n3` with the mark `warm`, without any pause."),
      text("When the old index gets no more writes, you can also merge it to one segment, close it, or put it into a snapshot and delete it. A closed index takes disk space but nearly no memory, and it can be opened again."),
      heading("Data with an owner: many customers"),
      text("A forum program hosts 5,000 clubs. One index per club would mean 5,000 shards at least, most of them nearly empty. Better: one large index for all, with a field `club`. Three things make it good:"),
      steps(
        "A filter on `club`, so that nobody sees foreign posts.",
        "`routing` by club, so that all posts of a club are on one shard and a search asks only this one.",
        "An alias that does both, so that the program cannot forget it.",
      ),
      code("The alias pretends to be an index of its own", `
POST /_aliases
{"actions": [{"add": {"index": "forum", "alias": "forum-bern",
   "routing": "bern", "filter": {"term": {"club": "bern"}}}}]}

GET /forum-bern/_search
{"query": {"match": {"text": "boots"}}}
-> 1 hit, "_shards": {"total": 1}        (the index itself has 4 shards)`),
      note("An alias with a filter is a comfort, not a protection. Whoever may use the index directly sees everything. Real protection needs the security plugin with rules per role."),
      text("One day, a club becomes very large and makes its shard hot. Then create an own index for it, copy its posts, move the alias `forum-bern` to the new index, and delete the old posts. The program notices nothing."),
      heading("What does not grow: the cluster state"),
      text("All nodes share one list with all indexes, fields, settings and shard places. This is the cluster state. Only the cluster manager may change it, and every change goes to every node. With thousands of indexes and hundreds of thousands of fields, it becomes slow. The most common reason is a mapping in which user data became field names. When one cluster has reached its limit here, take a second one. A search over both is possible with cross-cluster search."),
    ],
    check: {
      question: "You have one node, one index with one primary shard and no replica. Writing is too slow, and you add a second node. What happens?",
      options: ["Writing is twice as fast", "The shard is divided between both nodes", "Nothing for the writing speed, because one shard cannot be divided", "The index becomes red"],
      answer: 2,
      why: "Only more primary shards spread the writing work. A replica on the new node would bring safety and faster reading.",
    },
  },
  {
    slug: "three-nodes-hands-on",
    title: "Break a cluster of three nodes on purpose",
    summary: "Watch replicas move, stop the cluster manager, restart nodes one by one, and ask why a shard has no home.",
    level: "advanced",
    minutes: 13,
    body: [
      text("I started three nodes named n1, n2 and n3 on one machine, each with 512 MB of memory. Every answer below was really given by them. Reading how a cluster fails is good. Seeing it once is better."),
      heading("How three nodes become one cluster"),
      code("The important lines for the first node", `
cluster.name: trail-cluster
node.name: n1
discovery.seed_hosts: ["host1", "host2", "host3"]
cluster.initial_cluster_manager_nodes: ["n1", "n2", "n3"]`),
      list(
        "`cluster.name` must be the same everywhere. Change it from the default, so that a test machine does not join by mistake.",
        "`seed_hosts` are addresses to ask: \"do you know the others?\". Not all nodes must be listed.",
        "`initial_cluster_manager_nodes` is needed only for the very first start of a new cluster. Remove it afterwards.",
      ),
      text("Old texts talk of multicast, where nodes find each other by calling into the network, and of `minimum_master_nodes`. Both are gone."),
      code("Who is there?", `
GET /_cat/nodes?v&h=name,node.role,cluster_manager

name node.role cluster_manager
n3   dimr      *
n1   dimr      -
n2   dimr      -`),
      text("The letters are roles: d for data, i for ingest, m for cluster manager, r for remote cluster client. The star marks the elected cluster manager."),
      heading("Copies find their place"),
      text("I created the index `trails` with two primary shards and `number_of_replicas` 1:"),
      code("Two shards, two copies each", `
GET /_cat/shards/trails?v&h=shard,prirep,state,node&s=shard,prirep

shard prirep state   node
0     p      STARTED n3
0     r      STARTED n2
1     p      STARTED n1
1     r      STARTED n2`),
      text("`p` is primary, `r` is replica. A primary and its replica are never on the same node. With `number_of_replicas` 2, each node got a copy of each shard, and the status stayed green."),
      heading("Yellow, and the question why"),
      text("With three replicas, the status became yellow. Four copies need four nodes. Do not guess, ask:"),
      code("The most useful request for a sad cluster", `
GET /_cluster/allocation/explain
{"index": "trails", "shard": 0, "primary": false}

"can_allocate": "no"
n1: same_shard: a copy of this shard is already allocated to this node
n2: same_shard: ...
n3: same_shard: ...`),
      text("For each node, you get the rule that says no. On my first try, I met another rule without wanting it:"),
      code("A real surprise", `
disk_threshold: the node is above the low watermark cluster setting
[cluster.routing.allocation.disk.watermark.low=85%], using more disk space
than the maximum allowed [85.0%], actual free: [12.96%]`),
      text("The disk of my machine was 87 percent full. There are three marks:"),
      list(
        "85 percent, low: no new replicas and shards come to this node. (The primary shards of a new index are still allowed.)",
        "90 percent, high: the cluster tries to move shards away.",
        "95 percent, flood stage: every index with a shard there becomes read-only, except for deleting. This saves the node.",
      ),
      text("In production, the answer is more disk space or fewer data. On my test machine I switched the check off."),
      heading("Stop the cluster manager"),
      text("Now the exciting part. I stopped n3, which was the elected cluster manager and also held the primary shard 0. A few moments later I asked again:"),
      list(
        "`_cat/cluster_manager` said `n2`. The two others had elected a new one.",
        "The search still counted 2 documents, and `failed` was 0.",
        "A new document was stored. The answer showed `\"_primary_term\": 2`, before it was 1.",
      ),
      text("The number shows that shard 0 has a new primary: the replica on n2 was promoted. If the old node comes back and still thinks that it is the primary, its old number gives it away."),
      code("65 seconds after the stop", `
0     p      STARTED n2
0     r      STARTED n1        <- a new copy
1     p      STARTED n1
1     r      STARTED n2`),
      text("Why did the new copy take so long? The cluster waits one minute before it replaces lost replicas (`index.unassigned.node_left.delayed_timeout`). Often a node only restarts, and copying large shards twice would be a waste. After the start, n3 got one of the replicas back."),
      heading("The majority decides"),
      text("A cluster must not split into two halves that both accept writes. This is called split brain. So a decision needs more than half of the voting nodes: 2 of 3, or 3 of 5. The nodes count this themselves today."),
      text("I stopped two of three nodes. The last one alone is no majority:"),
      code("One node of three is left", `
GET /_cluster/health
503  cluster_manager_not_discovered_exception

GET /trails/_count
{"count": 3, "_shards": {"total": 2, "successful": 2, "failed": 0}}`),
      text("Reading still worked, since this node had a copy of both shards. But nothing can be changed. This is on purpose: standing still is better than two different truths."),
      text("With two nodes, OpenSearch lets only one of them vote. I tried it: when the node without a vote stopped, the other went on. When the node with the vote stopped, the other refused every change. So three nodes that may become cluster manager are the minimum. In large clusters, give this job to three small nodes of their own. Then heavy searches cannot disturb them."),
      heading("Restart nodes one after the other"),
      text("For an update, every node must restart, but the users should notice nothing. This is a rolling restart."),
      steps(
        "Take a snapshot and check that the cluster is green.",
        "Tell the cluster not to replace missing replicas. The request stands below.",
        "Call `POST /_flush`, so that the node starts faster.",
        "Stop one node, do the update, start it, and wait until `_cat/nodes` shows it again.",
        "Set `cluster.routing.allocation.enable` to `null`, which means the default.",
        "Wait for green: `GET /_cluster/health?wait_for_status=green&timeout=60s`.",
        "Go on with the next node. Take the elected cluster manager last.",
      ),
      code("The request for step 2: hold still, please", `
PUT /_cluster/settings
{"persistent": {"cluster.routing.allocation.enable": "primaries"}}`),
      text("In my test, the replica was `UNASSIGNED` with the reason `NODE_LEFT` during the stop. After step 5 the cluster was green in less than a second, because the files on n3 were still good. Nothing had to be copied."),
      note("Never go to the next node while the status is yellow. The copy on the node that you stop could be the last good one."),
      text("For a new version, read the rules first: a rolling update to 3.x starts from 2.19, and indexes from 1.x must be built again before. There is no way back to the older version, only the snapshot."),
      heading("What does red mean?"),
      text("Red says: at least one primary shard has no living copy. Searches answer with the rest and count the missing part under `failed`. Writes to this shard fail. Find the index with `GET /_cluster/health?level=indices`, and then ask `allocation/explain`. Often a node is gone and only has to come back. If the disk is lost and there was no replica, only a snapshot helps."),
    ],
    check: {
      question: "A cluster has only two nodes, both may become cluster manager. One dies, and the other does not accept changes any more. Why?",
      options: ["It has no replicas", "Its disk is full", "The node that died held the only vote", "It waits for one minute"],
      answer: 2,
      why: "With two nodes, only one votes, and nobody can say beforehand which one will fail. With three voting nodes, any one of them may fail.",
    },
  },
  {
    slug: "read-the-vital-signs",
    title: "Read the vital signs of a cluster",
    summary: "Check health, memory, queues and slow queries with a few requests, and know which numbers deserve your worry.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A node reports hundreds of numbers. Most of them are only interesting when something is wrong. This lesson picks the few that you should look at, in a good order."),
      heading("The cat interface: tables for people"),
      text("Most answers are JSON for programs. Requests that begin with `_cat` give a table for people:"),
      code("The first look every morning", `
GET /_cat/health?v

cluster       status node.total node.data shards pri relo init unassign
trail-cluster yellow          3         3     17   8    0    1        0`),
      list(
        "`?v` shows the names of the columns.",
        "`?help` lists all possible columns.",
        "`?h=name,cpu` picks columns, `?s=cpu:desc` sorts, `&bytes=mb` sets the unit.",
      ),
      code("The largest indexes first", `
GET /_cat/indices?v&h=index,health,pri,rep,docs.count,store.size&s=store.size:desc

index                        health pri rep docs.count store.size
top_queries-2026.12.25-19108 green    1   2          6    157.7kb
trails                       green    2   1          3     35.6kb
check_trails                 yellow   2   1          4     17.1kb`),
      text("Since it is plain text, you can also use `grep` and `sort` on it. Do not build programs on `_cat`. Its columns may change. Programs take the JSON requests."),
      heading("From large to small"),
      steps(
        "`_cluster/health`: is everything there? Look at `unassigned_shards` and at `relocating_shards`, the number of shards that are moving.",
        "`_cluster/health?level=indices`: which index is the problem?",
        "`_cluster/allocation/explain`: why?",
        "`_nodes/stats`: how is each machine?",
      ),
      text("Scripts can wait for a state: `GET /_cluster/health?wait_for_status=yellow&timeout=30s` comes back when it is reached. If the time is over, the answer has the status 408 and `\"timed_out\": true`. This is better than a fixed pause in a test."),
      heading("Memory: the heap"),
      text("Java programs keep their objects in the heap. When it gets full, the garbage collector removes what is no longer needed. For parts of this work the whole program stands still. If the heap is nearly full all the time, it stands still again and again. Other nodes may then think that this node is dead."),
      code("Heap and garbage collection of a node", `
GET /_nodes/n1/stats/jvm

"heap_used_percent": 41
"young": {"collection_count": 23, "collection_time_in_millis": 1053}
"old":   {"collection_count": 0,  "collection_time_in_millis": 0}`),
      list(
        "The used heap goes up and down like a saw. This is healthy. Look at the lowest points. If they rise from day to day, something fills the memory.",
        "Constantly above 75 percent is a warning, above 85 percent is trouble.",
        "Many collections of `young` are normal. The `old` ones should be rare and short.",
      ),
      text("All counters begin at zero when the node starts. One number alone says little. Store them every minute and look at the change."),
      heading("Queues: work that waits"),
      text("For each kind of work, a node has a group of threads, a thread pool. If all threads are busy, new work waits in a queue. If the queue is full, the node says no. This is the status 429."),
      code("Is somebody turned away?", `
GET /_cat/thread_pool/search,write?v&h=node_name,name,size,active,queue,queue_size,rejected

node_name name   size active queue queue_size rejected
n1        search    7      0     0       1000        0
n1        write     4      0     0      10000        0`),
      text("My machine has 4 processor cores. So there are 4 threads for writing, and for searching 4 * 3 / 2 + 1 = 7."),
      text("If `rejected` grows, the node is at its limit. This is no error of the server, but honest information. Do this in the program that loads data:"),
      steps(
        "Stop sending for a few seconds. Wait longer each time it happens again.",
        "Go through the bulk answer and collect only the entries with 429.",
        "Send only these again.",
      ),
      text("Do not make the queue longer. It does not make the machine faster. The work only waits longer and needs memory in that time. And do not set more threads than cores. They would only take turns and lose time while changing."),
      heading("Where is the time lost?"),
      text("In `_nodes/stats` and `_stats` you find counters under `indices`:"),
      list(
        "`search.query_time_in_millis` divided by `search.query_total`: average time of the query phase per shard. Watch the trend.",
        "`search.fetch_...`: if fetching takes more time than the query, the documents are very large, the pages too long, or the disk is slow.",
        "`merges`: large numbers mean much writing or many updates.",
        "`segments.count`: many hundreds per shard show that merging cannot follow.",
        "`query_cache.evictions` and `fielddata`: if something is thrown out all the time, the cache is too small or does not fit the queries.",
        "`http.total_opened`: if it rises quickly, a client opens a new connection for every request. Let it keep connections open.",
        "`breakers.*.tripped`: how often a request was stopped to protect the memory.",
      ),
      heading("Catch the slow queries"),
      text("The slow log writes down each query that takes longer than your limit. It is off by default. You set it per index:"),
      code("Warn from two seconds, note from half a second", `
PUT /visits/_settings
{"index.search.slowlog.threshold.query.warn": "2s",
 "index.search.slowlog.threshold.query.info": "500ms"}`),
      text("For a test I set the limit to 0 and got this line:"),
      code("A line of the slow log", `
[WARN ][i.s.s.query] [visits][0] took[681.7micros], total_hits[1534 hits],
search_type[QUERY_THEN_FETCH], total_shards[3],
source[{"query":{"term":{"page":{"value":"map","boost":1.0}}}}]`),
      text("You see the index, the shard, the time and the whole query. The time is for one shard and not for the whole search. Then repeat the query with `\"profile\": true` in the body. The answer shows which part needed the time."),
      note("The slow log contains what your users typed. This may be private. Protect the log files and delete them after a while."),
      text("Newer versions also collect the slowest queries themselves. The indexes with the names `top_queries-...` in the table above come from this function, Query Insights."),
      heading("Is the cluster manager busy?"),
      text("`GET /_cluster/pending_tasks` shows changes that wait for the cluster manager. It should nearly always answer `{\"tasks\":[]}`. If not, there are too many indexes, fields or changes of mappings."),
      heading("Look deeper for a moment"),
      text("To find an error, you can make one part of the program talk more:"),
      code("More detail, then back to normal", `
PUT /_cluster/settings
{"persistent": {"logger.org.opensearch.discovery": "DEBUG"}}

PUT /_cluster/settings
{"persistent": {"logger.org.opensearch.discovery": null}}`),
      text("No restart is needed. Do not forget the second request, or the disk fills with messages."),
      text("A node that is busy, although nobody knows why, can be asked with `GET /_nodes/hot_threads`. It shows what its threads are doing at this moment."),
      heading("A small daily list"),
      list(
        "Status green, no shard without a home.",
        "Free disk above 15 percent on every node.",
        "Lowest points of the heap stable.",
        "No new `rejected`, no new `tripped`.",
        "99th percentile of the search time normal.",
        "Last snapshot successful.",
      ),
      text("Let a program watch this and call you. Nobody looks at numbers every morning for years."),
    ],
    check: {
      question: "`rejected` of the pool `write` rises while a nightly import runs. What is right?",
      options: ["Raise the queue to 100,000", "Set 64 threads on 4 cores", "Let the import send slower and repeat only the refused entries", "Restart the node"],
      answer: 2,
      why: "The node is working at its limit. A longer queue only hides it, and more threads do not create more processor time.",
    },
  },
  {
    slug: "going-live-and-backup",
    title: "Going live: machine, settings and backup",
    summary: "Prepare machines and settings for real users, make a snapshot, and prove that you can restore it.",
    level: "advanced",
    minutes: 13,
    body: [
      text("On your laptop, OpenSearch is friendly and forgives a lot. As soon as other machines may reach it, it becomes strict and checks its surroundings. This lesson explains why, and what to prepare."),
      heading("The checks at the start"),
      text("If a node listens only on its own machine, it assumes a developer. If it listens on the network, it runs the bootstrap checks. When one fails, it does not start. These are real messages from my first tries:"),
      code("Two refused starts", `
ERROR: [1] bootstrap checks failed
max virtual memory areas vm.max_map_count [65530] is too low, increase to at least [262144]

ERROR: [1] bootstrap checks failed
max file descriptors [20000] for opensearch process is too low, increase to at least [65535]`),
      text("The first one is about reading files. Lucene maps its files into the memory area of the program, and Linux limits the number of such areas. The second is about open files and connections. Set both on every machine:"),
      code("On the Linux machine", `
sudo sysctl -w vm.max_map_count=262144
# and permanently: the line vm.max_map_count=262144 in /etc/sysctl.conf`),
      text("For the open files, a service under systemd takes `LimitNOFILE=65536`, a container takes `--ulimit nofile=65536:65536`. The value `discovery.type=single-node` from the first lesson makes these checks milder. It is meant for practice."),
      heading("Memory: half and half"),
      list(
        "Give the heap about half of the memory of the machine.",
        "Leave the other half to the operating system. It keeps the files of the index there, and Lucene reads them at the speed of memory. This memory looks \"free\", but it is at work.",
        "Stay below 32 GB of heap, better at 30. Up to about this limit, Java uses short addresses of 4 bytes. Above it, each address needs 8 bytes, and a heap of 35 GB holds fewer objects than one of 31 GB.",
        "Set the smallest and the largest size to the same value. Then the heap never has to grow while it works.",
      ),
      code("A machine with 32 GB of memory", `
-Xms16g
-Xmx16g`),
      text("Then switch swap off. Swap means that Linux moves memory to the disk. For a program that must look through its whole heap, this is a disaster: milliseconds become seconds. Use `sudo swapoff -a`, or set `bootstrap.memory_lock: true` and allow the service to lock memory."),
      note("Do not change other Java options, the garbage collector or the size of the thread pools without a measured reason. The standard values fit most clusters. If a cluster is strange, first remove all special settings."),
      heading("Machines"),
      list(
        "Memory is often the first thing to run short. Several machines with 32 or 64 GB are better than one giant.",
        "Use SSDs inside the machine. Avoid shared network drives. They are slow in bad moments, and all nodes depend on them.",
        "You do not need mirrored disks. The replicas are the second copy.",
        "More cores are better than a few faster ones.",
        "All nodes of a cluster belong close together. A slow line between two cities makes every write wait. For a second location, use a second cluster with cross-cluster replication.",
      ),
      heading("Settings to write yourself"),
      code("opensearch.yml, the lines that no default can guess", `
cluster.name: shop-prod
node.name: shop-prod-data-03
path.data: /var/lib/opensearch
path.logs: /var/log/opensearch
network.host: 10.0.4.13
discovery.seed_hosts: ["10.0.4.11", "10.0.4.12", "10.0.4.13"]
action.destructive_requires_name: true`),
      list(
        "Data must not lie in the folder of the program. Otherwise an update may delete it.",
        "A good node name tells you at once which machine to look at when something fails.",
        "The last line forbids deleting with a star. By default it is off in my version, so `DELETE /*` would be obeyed.",
        "Keep these files in a tool such as Ansible, not in your memory.",
      ),
      text("Many settings can be changed in the running cluster. `persistent` stays after a restart, `transient` is gone after a restart of the whole cluster. Take `persistent` always, and set a value to `null` to remove it. An API setting wins over the file."),
      text("And security: leave the security plugin on. Give each program its own user with only the rights that it needs. Do not open port 9200 to the internet. An open search server is found by scanners within a short time, and data is copied or deleted."),
      heading("Replicas are no backup"),
      text("A replica protects against a broken machine. It does not protect against `DELETE /orders` typed in the wrong window. All copies obey at once. For this you need a snapshot, a copy in another place."),
      text("First a repository, the place for snapshots. This can be a shared folder that every node can reach, or cloud storage such as S3 with a plugin."),
      code("A repository and two snapshots", `
PUT /_snapshot/safe
{"type": "fs", "settings": {"location": "/snap/safe"}}

PUT /_snapshot/safe/one?wait_for_completion=true
{"indices": "trails", "include_global_state": false}

(one more document is stored)
PUT /_snapshot/safe/two?wait_for_completion=true
{"indices": "trails", "include_global_state": false}`),
      text("A folder must be allowed in `opensearch.yml` with `path.repo`. Otherwise you read `location doesn't match any of the locations specified by path.repo`."),
      heading("Why the second one is small"),
      code("Ask for the details", `
GET /_snapshot/safe/two/_status
"incremental": {"file_count": 4,  "size_in_bytes": 4716},
"total":       {"file_count": 14, "size_in_bytes": 17335}`),
      text("Segments never change. So the second snapshot copied only 4 new files, and points to the old ones for the rest. Still, each snapshot is complete by itself."),
      text("Therefore, delete snapshots only with `DELETE /_snapshot/safe/one`. The cluster knows which files are still used by others. If you delete files by hand, you destroy several backups at once. Do not copy the data folder of a running node either. Such a copy is not consistent."),
      text("Snapshots can run on a plan. The Snapshot Management function of OpenSearch creates them every night and deletes old ones."),
      heading("Practise the restore"),
      text("A backup that nobody has restored is only a hope."),
      code("First the refusal, then the right way", `
POST /_snapshot/safe/two/_restore
{"indices": "trails"}
500  cannot restore index [trails] because an open index with same name already exists

POST /_snapshot/safe/two/_restore?wait_for_completion=true
{"indices": "trails", "rename_pattern": "(.+)", "rename_replacement": "check_$1"}

GET /check_trails/_count    ->  4
GET /trails/_count          ->  3      (one document was deleted meanwhile)`),
      text("The renaming lets you look at the old state next to the living one. You can then copy only the lost documents back with `_reindex`. Do this exercise every few months, with a clock, and write down the steps. In a real emergency you will be nervous."),
      text("A snapshot can be restored in the same or the next major version, not in an older one."),
      heading("Load data fast"),
      list(
        "Use `_bulk` from several threads, and spread the requests over all data nodes.",
        "Set `refresh_interval` to `-1` and replicas to 0 for the first large load, then back.",
        "Let the server invent the IDs, if you do not need your own.",
        "Own IDs should share a beginning, such as a time or a counter with leading zeros. Completely random ones pack badly.",
        "Change one thing at a time, and measure at least half an hour. Large merges come late.",
      ),
    ],
    check: {
      question: "Every index has two replicas on three nodes. A colleague says that a backup is therefore not needed. What is the best answer?",
      options: ["True, three copies are safe", "True, if the disks are mirrored", "Wrong: a deletion or a faulty program changes all copies at once", "Wrong: replicas lie on the same node"],
      answer: 2,
      why: "Replicas help against broken machines. Only a snapshot brings back a former state.",
    },
  },
];
