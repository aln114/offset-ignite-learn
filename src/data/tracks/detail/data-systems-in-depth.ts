import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const dataSystemsInDepthLessons: Lesson[] = [
  {
    slug: "the-smallest-real-database",
    title: "The smallest database that deserves the name",
    summary: "Write a tiny database in Python: one file, one map, a mark for deleting, a check against half-written records, and a clean-up.",
    level: "beginner",
    minutes: 13,
    body: [
      text("This course opens the boxes. In each lesson you build a small working model of one part of a data system, or you use a real database in an unusual way, and then you break it on purpose. You need Python 3.11 or newer. For some lessons you also need Docker, because they use a real PostgreSQL. No earlier knowledge of databases is necessary."),
      text("Type the programs or copy them, then change numbers. The outputs in this course come from real runs. Your times will differ, and the rest should be close."),
      heading("The idea: only add at the end"),
      text("A database has two duties. It must keep what you give it, and it must give it back when you ask. The simplest way to keep something is to write it at the end of a file and never touch the old lines. Such a file is called a log. Here, a log is not a diary with messages for people. It is any file to which we only append."),
      text("Appending is quick, because the disk writes in one direction. It is also safe, because an accident can only hurt the end of the file and never the old data."),
      text("But how do you change a value? You append the key again with a new value. The last entry for a key is the valid one."),
      heading("One record in bytes"),
      text("Our example is a ferry company that stores the free seats of each ferry. A record gets a small head in front: a checksum, the length of the key and the length of the value. With the lengths, a value may contain anything, even commas or line breaks. A checksum is a number calculated from the content. If the content is damaged, the number no longer fits."),
      code("Part 1 of store.py: writing and reading", `
import os, struct, zlib

HEAD = struct.Struct(">IHi")            # checksum, key length, value length

class Store:
    def __init__(self, path):
        self.path, self.where = path, {}
        self.f = open(path, "a+b")
        self.load()

    def put(self, key, value):          # value None means: deleted
        k, v = key.encode(), b"" if value is None else value.encode()
        body = struct.pack(">Hi", len(k), -1 if value is None else len(v)) + k + v
        place = self.f.seek(0, os.SEEK_END)
        self.f.write(struct.pack(">I", zlib.crc32(body)) + body)
        self.f.flush()
        if value is None: self.where.pop(key, None)
        else: self.where[key] = place

    def read_at(self, place):
        self.f.seek(place)
        head = self.f.read(HEAD.size)
        if len(head) < HEAD.size: return None
        crc, klen, vlen = HEAD.unpack(head)
        rest = self.f.read(klen + max(vlen, 0))
        if zlib.crc32(head[4:] + rest) != crc: return None
        value = None if vlen < 0 else rest[klen:].decode()
        return rest[:klen].decode(), value, place + HEAD.size + len(rest)

    def get(self, key):
        place = self.where.get(key)
        return None if place is None else self.read_at(place)[1]`),
      text("The dictionary `where` is the index. For each key it holds the place in the file where its newest record begins. An index is extra data that is calculated from the main data. It makes reading quick, and every write must also keep the index up to date. This price appears in every database: more indexes, quicker reading, slower writing."),
      text("`struct` turns numbers into bytes. `>IHi` means: one number of 4 bytes, one of 2 bytes and one of 4 bytes with a sign. A value length of -1 is our mark for \"this key was deleted\". In databases, this mark is called a tombstone. We cannot simply cut the old record out of the middle of the file, so we write down that it is dead."),
      heading("Starting again and cleaning up"),
      text("The dictionary lives in memory and is gone after a restart. So the program reads the whole file once and builds it again. If the checksum of a record does not fit, it stops there and cuts the rest off."),
      code("Part 2: put these two methods into the class", `
    def load(self):                     # rebuild the map after a start
        place = 0
        while record := self.read_at(place):
            key, value, after = record
            if value is None: self.where.pop(key, None)
            else: self.where[key] = place
            place = after
        self.f.truncate(place)          # cut off a half-written end

    def compact(self):
        new = self.path + ".new"
        if os.path.exists(new): os.remove(new)
        small = Store(new)
        for key in self.where: small.put(key, self.get(key))
        os.fsync(small.f.fileno())
        os.replace(new, self.path)      # one step: old file or new file, never half
        self.f, self.where = small.f, small.where`),
      text("A file that only grows will fill the disk. `compact` writes a new file with only the newest value of each key. Then `os.replace` gives it the name of the old one. The operating system does this in one step. So after a crash you find the old file or the new file, but never a mixture."),
      text("Before the swap stands `os.fsync`. Normally, the operating system keeps written data in memory for some seconds, because this is quicker. `fsync` waits until the data is really on the disk. Without it, a power failure after the swap could leave you with a new name and no content."),
      heading("Use it, then hurt it"),
      code("Part 3: 100,000 changes for 1,000 ferries", `
import random, time
if os.path.exists("seats.db"): os.remove("seats.db")
db = Store("seats.db")
for i in range(100_000):
    db.put(f"ferry-{random.randrange(1000)}", f"free seats: {i % 300}")
print("after 100,000 writes:", os.path.getsize("seats.db"), "bytes,", len(db.where), "keys")
db.put("ferry-7", None)
print("deleted:", db.get("ferry-7"))
db.compact()
print("after compaction:   ", os.path.getsize("seats.db"), "bytes,", len(db.where), "keys")`),
      code("Part 4: a power failure in the middle of a write", `
db.put("ferry-8", "free seats: 12")
db.put("ferry-8", "free seats: 11")
size = os.path.getsize("seats.db")
os.truncate("seats.db", size - 4)       # as if the power had failed in the last write
db = Store("seats.db")
print("after the crash:", db.get("ferry-8"), "| repaired size:", os.path.getsize("seats.db"))`),
      code("What it printed", `
after 100,000 writes: 3352170 bytes, 1000 keys
deleted: None
after compaction:    33460 bytes, 999 keys
after the crash: free seats: 12 | repaired size: 33491
with map 0.7 us, whole file 84 ms`),
      list(
        "99 percent of the file was old values. After the clean-up, 33 KB of 3.3 MB remained.",
        "The last write was cut in half by us. The checksum noticed it, and the database went back to the value before: 12 seats, not 11.",
        "One read through the map took less than a microsecond (the file was in the memory of the operating system). A search through the whole file with 100,000 records took 84 milliseconds. You find this comparison as an exercise below.",
      ),
      heading("What is a promise, and what is not?"),
      text("Our `put` calls `flush`, but not `fsync`. If only our program crashes, nothing is lost, because the operating system already has the data. If the whole machine loses power, the last writes may be gone, although `put` had returned. A database that says \"saved\" before `fsync` makes a weaker promise than you may think. Many products let you choose, and it is worth looking up which choice yours has made."),
      heading("The limits"),
      list(
        "All keys must fit into memory. The values may be much larger than memory.",
        "\"All ferries from 100 to 200\" is not possible without looking at every key, because a dictionary knows no order.",
        "Only one program may write. Two writers would mix their bytes at the end of the file.",
      ),
      text("Even so, there are real engines with exactly this design. They suit data with few keys and very many changes, for example a counter for each video. A later lesson of this course removes the first two limits with sorted files."),
      note("Three words to remember: log (only append), index (derived, speeds up reading), compaction (throw away what is outdated)."),
    ],
    check: {
      question: "Why does our database write a tombstone instead of removing the record at once?",
      options: ["Python cannot delete bytes from a file", "The checksum would be wrong otherwise", "The file is only appended to, and after a restart the old record would come back to life without a mark", "Tombstones make reading quicker"],
      answer: 2,
      why: "When the map is built again from the file, the old value is read first. Only a later mark can say that it is no longer valid.",
    },
  },
  {
    slug: "waiting-time-measured-honestly",
    title: "Waiting time, measured honestly",
    summary: "Simulate a busy server, see why averages and polite load tests mislead, and add up percentiles from many machines correctly.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Before you choose a database or change one, you need a number that says how fast it is. This number is easy to get wrong. A small simulation shows the four most common mistakes."),
      heading("Three words"),
      list(
        "Service time: how long the server works on your request.",
        "Waiting time: how long the request stands in a queue before that.",
        "Response time: what the user feels. It is both together, plus the way through the network.",
      ),
      text("A percentile describes many measurements. Sort all response times. The p50, also called the median, is the one in the middle. The p99 is the value that 99 of 100 requests stay below. The average is less useful, because no real user has it, and a few huge values distort it."),
      heading("Mistake 1: forgetting the queue"),
      text("Our server needs 10 milliseconds for a request. One request in 100 is a heavy one and needs 200. The average service time is therefore about 11.9 ms. The server handles one request at a time."),
      code("busy.py: users arrive at random moments", `
import random
random.seed(4)

def service():                          # 1 request in 100 is slow
    return 200 if random.random() < 0.01 else 10          # milliseconds

def pct(values, p):
    values = sorted(values)
    return values[min(len(values) - 1, int(len(values) * p / 100))]

def open_test(gap, n=200_000):          # users come when THEY want
    now = free = 0.0
    seen = []
    for _ in range(n):
        now += random.expovariate(1 / gap)
        begin = max(now, free)          # wait until the server is free
        free = begin + service()
        seen.append(free - now)
    return seen

for gap in (40, 20, 15, 13):
    t = open_test(gap)
    print(f"busy {11.9 / gap:4.0%}",
          f" p50 {pct(t,50):5.0f}  p95 {pct(t,95):5.0f}  p99 {pct(t,99):5.0f} ms")`),
      text("`gap` is the average time between two users. `random.expovariate` makes the gaps irregular, as in real life: sometimes three users at once, sometimes a pause."),
      code("Output", `
busy  30%  p50    10  p95    96  p99   200 ms
busy  60%  p50    15  p95   200  p99   324 ms
busy  79%  p50    28  p95   326  p99   517 ms
busy  92%  p50   164  p95   859  p99  1219 ms`),
      text("The server did not become slower. Each request still takes 10 ms, or 200 for the heavy ones. But at 92 percent load, even the median user waits 164 ms, because quick requests stand behind slow ones. This is called head-of-line blocking."),
      text("So \"our database answers in 10 ms\" says little without the load at which it was measured. It also explains a common surprise: a system that was fine for years becomes unbearable with only 15 percent more visitors."),
      heading("Mistake 2: a tester that is too polite"),
      text("Many home-made load tests work like this: send a request, wait for the answer, send the next one. Then the server never has more than one request at a time, and no queue can form."),
      code("The same server, seen by a polite tester", `
def closed_test(gap, n=200_000):        # one loop: send, wait, sleep, send
    return [service() for _ in range(n)]
t = closed_test(15)
print(f"polite tester: p50 {pct(t,50)}  p95 {pct(t,95)}  p99 {pct(t,99)}  max {max(t)} ms")`),
      text("It printed `polite tester: p50 10  p95 10  p99 10  max 200 ms`. The same server shows a p99 of 517 ms to real users who arrive just as often. Real users do not wait for each other. A load generator must therefore send at fixed times, whether the last answer has arrived or not. In tools, look for a setting such as \"constant arrival rate\" or \"open model\"."),
      heading("Mistake 3: the average of percentiles"),
      text("You have two servers. A handled 9,000 requests quickly. B handled 1,000 and was sick. Each reports its own p99. What is the p99 of all?"),
      code("Two servers with different traffic", `
quick = [random.uniform(5, 20) for _ in range(9000)]     # server A
tired = [random.uniform(5, 900) for _ in range(1000)]    # server B
print("average of the two p99:", round((pct(quick, 99) + pct(tired, 99)) / 2))
print("p99 of all requests:   ", round(pct(quick + tired, 99)))`),
      text("This printed 454 for the average of the two, and 824 for the truth. A percentile has forgotten how many values stood behind it, so you cannot calculate with it any more. The same is true for time: the average of 60 values, each the p99 of one minute, is not the p99 of the hour."),
      text("The way out is to add up counts and not percentiles. Each server counts how many requests fell into each step of time. This is a histogram. Histograms can be added, number by number."),
      code("Steps that grow by 10 percent", `
def bucket(ms):                         # steps of 10 percent: 1, 1.1, 1.21 ...
    b, top = 0, 1.0
    while top < ms: top *= 1.1; b += 1
    return b
def histogram(values):
    h = {}
    for v in values: h[bucket(v)] = h.get(bucket(v), 0) + 1
    return h
def pct_from(h, p):
    need, seen = sum(h.values()) * p / 100, 0
    for b in sorted(h):
        seen += h[b]
        if seen >= need: return 1.1 ** b
a, b = histogram(quick), histogram(tired)
both = {k: a.get(k, 0) + b.get(k, 0) for k in a | b}
print("from added histograms: ", round(pct_from(both, 99)), "with", len(both), "numbers")`),
      text("The result was 869 instead of the exact 824, from only 56 numbers instead of 10,000. The error is at most one step, here 10 percent. Finer steps give a smaller error and more numbers. Monitoring systems store response times in this way."),
      heading("Mistake 4: \"only one percent\""),
      text("A slow percent sounds harmless. But one page often needs many calls, and the page is ready only when the last one has answered."),
      code("How many pages meet at least one slow call?", `
for calls in (1, 5, 20, 100):
    print(f"{calls:3} calls: {1 - 0.99 ** calls:.0%} of pages meet a slow one")`),
      code("Output", `
  1 calls: 1% of pages meet a slow one
  5 calls: 5% of pages meet a slow one
 20 calls: 18% of pages meet a slow one
100 calls: 63% of pages meet a slow one`),
      text("This is called tail latency amplification. It returns in this course when a search must ask all parts of a divided database."),
      heading("Describe the load as well"),
      text("A response time belongs to a load, and a load needs its own numbers. Choose those that really cause the work:"),
      list(
        "Requests per second, on average and in the busiest minute.",
        "The share of writes.",
        "The size of an answer. 100,000 requests per second of 1 KB and three requests per minute of 2 GB move the same amount of data, and need completely different systems.",
        "How far one event spreads. If one message goes to 75 readers, 4,600 messages per second become 345,000 writes into inboxes.",
      ),
      text("Then ask two questions. If the load doubles and the machines stay, how much slower does it get? And how many machines do you need to keep it as fast as today?"),
    ],
    check: {
      question: "Ten servers each report a p99. How do you get the p99 of the whole service?",
      options: ["Take the average of the ten numbers", "Take the largest of the ten numbers", "Multiply the median by ten", "Add up the histograms of the ten servers and read the p99 from the sum"],
      answer: 3,
      why: "A p99 no longer contains how many requests it stands for. Counts can be added, percentiles cannot.",
    },
  },
  {
    slug: "documents-and-tables-on-trial",
    title: "Documents and tables on trial",
    summary: "Store the same guides as documents and as rows in PostgreSQL, and measure renaming, small changes and a new column.",
    level: "beginner",
    minutes: 13,
    body: [
      text("A data model is the form in which you picture your data. It decides which questions are easy and which hurt. The two most common forms are documents and tables. PostgreSQL can hold both, so we can compare them in one place."),
      code("Start a PostgreSQL to play with", `
docker run -d --name lab -e POSTGRES_PASSWORD=x -p 5432:5432 postgres:19-alpine \\
  -c max_prepared_transactions=10
docker exec -it lab psql -U postgres`),
      text("The second command opens `psql`, where you type SQL. The option in the last line of the first command is needed only in a later lesson about distributed transactions. If port 5432 is already in use, write `-p 5433:5432`."),
      heading("A guide as a document"),
      text("A document keeps everything about one thing together, as a tree. `jsonb` is the type in PostgreSQL for JSON in a compact form."),
      code("Two hiking guides, saved by two versions of a program", `
create table guide_doc (id int primary key, doc jsonb);
insert into guide_doc values
 (1, '{"name": "Mira Holt", "region": "North Coast",
       "trips": [{"title": "Seal bay", "km": 9}, {"title": "Lighthouse", "km": 14}]}'),
 (2, '{"first": "Tom", "last": "Okoro", "region": "North Coast", "trips": []}');`),
      text("One read brings the guide with all trips. In tables you would need one table for guides and one for trips, and a join, which means that the database brings matching rows together. The spreading of one object over several tables is called shredding."),
      text("Look at the two documents. The older one has `name`, the newer one has `first` and `last`. Nobody complained. People call this \"without schema\", but that is not quite right. The form still exists, only now in the head of the reader:"),
      code("The reader must know both forms", `
select id, coalesce(doc->>'name', concat_ws(' ', doc->>'first', doc->>'last')) as name,
       jsonb_array_length(doc->'trips') as trips
from guide_doc;`),
      text("It returns Mira Holt with 2 trips and Tom Okoro with 0. `->>` takes a field out as text. `coalesce` takes the first value that is not empty. This way is called schema-on-read. A table with fixed columns is schema-on-write: the database refuses wrong data when it arrives."),
      text("Analogy: schema-on-write is like a language with static types, where the compiler complains early. Schema-on-read is like a language with dynamic types, where the error appears when the line runs."),
      text("You can also look into the tree:"),
      code("Trips longer than 10 km, returns Lighthouse", `
select t->>'title' as title
from guide_doc, jsonb_array_elements(doc->'trips') as t
where (t->>'km')::int > 10;`),
      heading("Trial 1: the coast gets a new name"),
      text("Both guides work on the \"North Coast\", written as text. Suppose there are 50,000 guides, and the region is renamed."),
      code("The same rename in both models", `
insert into guide_doc
select i, jsonb_build_object('name', 'Guide ' || i, 'region', 'North Coast')
from generate_series(10, 50009) as i;
create table region (id int primary key, name text);
insert into region values (1, 'North Coast');
\\timing on
update guide_doc set doc = jsonb_set(doc, '{region}', '"Nordic Coast"')
where doc->>'region' = 'North Coast';
update region set name = 'Nordic Coast' where id = 1;
\\timing off`),
      text("The documents needed 144 ms and 50,002 changed records. The table needed about 1 ms and one changed row. The time is not the main point. If the big update stops half-way in a program without transactions, or if one document says \"North coast\" with a small c, your data contradicts itself."),
      text("The rule behind this: store text that has a meaning for people in one place, and refer to it by a number that has no meaning. A number never has to change. You gain more than quick renaming:"),
      list(
        "one spelling for all",
        "no confusion between two places with the same name",
        "translation into other languages",
        "more facts about the region, for example its country, can be found through the number",
      ),
      text("The price is a join when you read. If a document database cannot join well, the join moves into your program, and there it becomes slower and more complicated."),
      heading("Trial 2: one more like"),
      text("Lena has 3,000 trips in her document. Somebody presses \"like\", and one number changes. How much must the database write?"),
      code("Measure the log that PostgreSQL writes", `
insert into guide_doc select 3, jsonb_build_object('name', 'Lena', 'likes', 0, 'trips',
  (select jsonb_agg(jsonb_build_object('title', 'Trip ' || md5(i::text), 'km', i))
   from generate_series(1, 3000) as i));
create table guide (id int primary key, name text, likes int);
insert into guide values (3, 'Lena', 0);
select pg_current_wal_insert_lsn() as a \\gset
update guide_doc set doc = jsonb_set(doc, '{likes}', '1') where id = 3;
select pg_current_wal_insert_lsn() as b \\gset
update guide set likes = 1 where id = 3;
select pg_current_wal_insert_lsn() as c \\gset
select pg_wal_lsn_diff(:'b', :'a') as document, pg_wal_lsn_diff(:'c', :'b') as one_row;`),
      code("Output", `
 document | one_row 
----------+---------
   139488 |     136`),
      text("PostgreSQL first writes every change into a log, and `pg_current_wal_insert_lsn` tells the place in it. The document cost 139,488 bytes and the row 136. The database replaced the whole document, about 1,000 times more work for one number. Most document stores behave in a similar way."),
      text("So a document is good when you usually need all of it, and when it stays small. Its strength is called locality: what belongs together lies together. A list that grows for ever, such as comments or measurements, does not belong inside."),
      heading("Trial 3: a new column for two million rows"),
      text("Many people choose documents because they fear changes to a big table. Is this fear justified?"),
      code("Two columns and one update", `
create table visit as select i as id from generate_series(1, 2000000) as i;
\\timing on
alter table visit add column rating int;
alter table visit add column stars int not null default 3;
update visit set rating = 5;
\\timing off`),
      text("The two `alter table` commands took about 1 ms each. PostgreSQL only notes the new column and its default. The rows stay as they are. The `update`, which touches every row, took almost 2 seconds, and on a real table with indexes it may take hours. So add the column quickly, treat empty values in the program, and fill old rows later in small portions."),
      text("This differs between products and versions. Older versions of MySQL copied the complete table for many changes. Today it can add a column without a copy. Test it on a copy of your own table before you believe any rule."),
      heading("How to decide"),
      list(
        "Is your data a tree that is loaded as a whole? A document fits.",
        "Do many things refer to the same things? Tables fit better.",
        "Do the items really differ, or does somebody else decide their form? Then a schema only disturbs, and a document helps.",
        "Is everything linked with everything? Then read the next lesson about graphs.",
      ),
      text("Today you do not have to choose one side. A common and healthy form is a table with fixed columns for what you search and join, and one `jsonb` column for the rest."),
      note("New data often begins as a tree and later grows links: a trip gets a second guide, a region gets a page of its own. Ask early which of your texts will become things."),
    ],
    check: {
      question: "Why did one \"like\" cost 139,488 bytes in the document version?",
      options: ["JSON numbers need more space than SQL numbers", "The database wrote the whole document again, although one number changed", "The index on the document had to be sorted", "PostgreSQL sent the document over the network twice"],
      answer: 1,
      why: "A document is stored and replaced as one unit. Small, frequent changes belong in their own column or row.",
    },
  },
  {
    slug: "any-number-of-steps",
    title: "Any number of steps: asking a network",
    summary: "Answer questions about places inside places with recursive SQL, and build a tiny engine that derives facts from rules.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Some questions have no fixed number of steps. \"Who was born in India and works in Europe?\" sounds simple. But one person is stored with a town, another with a region, a third with a country. You must climb from place to place, and you do not know how often. This lesson shows two ways: recursion in SQL, and rules."),
      heading("A network in two tables"),
      text("A network, also called a graph, consists of points and of lines between them. In tables you need no more than one for the points and one for the lines. Here each place has at most one line, to the place around it, so the line fits into a column."),
      code("Places and people (in psql)", `
create table place (id text primary key, inside text references place);
insert into place values ('world', null), ('europe', 'world'), ('asia', 'world'),
  ('norway', 'europe'), ('troms', 'norway'), ('tromso', 'troms'),
  ('india', 'asia'), ('kerala', 'india'), ('kochi', 'kerala');
create table person (name text primary key, born text references place,
  works text references place);
insert into person values
  ('Anu', 'kochi', 'tromso'), ('Per', 'tromso', 'norway'), ('Joy', 'kerala', 'asia');`),
      text("Tromso lies in a district, in a country, in a continent. Other countries have more or fewer levels. The table does not care. This is the strength of the model: anything may be connected with anything, and new kinds of lines need no new design."),
      heading("A query that calls itself"),
      code("Everything inside Europe", `
with recursive part_of(id) as (
  select 'europe'
  union
  select place.id from place join part_of on place.inside = part_of.id
)
select * from part_of;`),
      text("Read it as a small machine. The part before `union` gives the first set: Europe. The part after it runs again and again. Each time, `part_of` means the rows that were new in the last round. Round one finds Norway, round two Troms, round three Tromso, round four nothing, and the machine stops. The result is europe, norway, troms and tromso."),
      text("Now the question from the beginning. This time we note for every place all the places around it:"),
      code("Born in India, works in Europe", `
with recursive part_of(id, top) as (
  select id, id from place
  union
  select place.id, part_of.top from place join part_of on place.inside = part_of.id
)
select name from person
join part_of b on b.id = born  and b.top = 'india'
join part_of w on w.id = works and w.top = 'europe';`),
      text("The answer is Anu. Joy was born in India but works in \"asia\", and Per was not born there."),
      heading("What if there is a circle?"),
      text("Somebody makes a mistake and stores that the world lies inside Tromso. Then Europe is inside itself. Will the query run for ever? With `union`, no. It throws away rows that it already has, so a full round without new rows ends the work. In the test, the query then returned all 9 places and stopped."),
      text("With `union all`, nothing is thrown away, and the query never ends. So use `union` when circles are possible, or let the database watch for them with the clause `cycle id set is_cycle using path`. In a network of friends or roads, circles are normal and not a mistake."),
      heading("Rules instead of queries"),
      text("There is another way to think. You write down facts and rules, and a small engine derives new facts until there are no more. The language for this is called Datalog. It is old, and its idea lives on in tools that check access rights or analyse programs."),
      code("datalog.py, part 1: facts", `
facts = {("inside", "tromso", "troms"), ("inside", "troms", "norway"),
         ("inside", "norway", "europe"), ("inside", "kochi", "kerala"),
         ("inside", "kerala", "india"), ("inside", "india", "asia"),
         ("born", "Anu", "kochi"), ("works", "Anu", "tromso"),
         ("born", "Per", "tromso"), ("works", "Per", "norway")}`),
      code("Part 2: three rules", `
rules = [  # (what follows, [what must hold]); capital letters are unknowns
    (("within", "X", "Y"), [("inside", "X", "Y")]),
    (("within", "X", "Z"), [("inside", "X", "Y"), ("within", "Y", "Z")]),
    (("moved", "P", "A", "B"), [("born", "P", "S"), ("within", "S", "A"),
                                ("works", "P", "T"), ("within", "T", "B")]),
]`),
      text("Read the first rule as \"X is within Y if X is inside Y\". The second says \"X is within Z if X is inside Y and Y is within Z\". The rule for `within` uses `within` itself, and that is the recursion. The third says \"P moved from A to B if P was born in some S within A and works in some T within B\"."),
      code("Part 3: the engine", `
def fit(pattern, fact, known):
    if len(pattern) != len(fact): return None
    known = dict(known)
    for p, f in zip(pattern, fact):
        if len(p) == 1 and p.isupper():            # an unknown
            if known.setdefault(p, f) != f: return None
        elif p != f: return None
    return known

def solve(body, known):
    if not body: yield known; return
    for fact in list(facts):
        now = fit(body[0], fact, known)
        if now is not None: yield from solve(body[1:], now)

rnd = 0
while True:
    new = {tuple(k.get(x, x) for x in head) for head, body in rules for k in solve(body, {})}
    rnd += 1
    print("round", rnd, "new facts:", len(new - facts))
    if new <= facts: break
    facts |= new
print([f for f in facts if f[0] == "moved" and f[2] == "india" and f[3] == "europe"])`),
      text("`fit` compares one pattern with one fact. A capital letter is an unknown. The first time, it takes any value, and after that it must keep it. `solve` goes through the conditions one after another and carries what is known so far. The loop at the end applies all rules until a round brings nothing new."),
      code("Output", `
round 1 new facts: 6
round 2 new facts: 6
round 3 new facts: 6
round 4 new facts: 6
round 5 new facts: 0
[('moved', 'Anu', 'india', 'europe')]`),
      text("Each round climbs one step further. The loop ends because the number of possible facts is limited. This state, in which another round changes nothing, is called a fixpoint. You will meet it again in many places, for example when a computer calculates which pages of a website can be reached."),
      text("The nice thing about rules: each is small, can be used in other rules, and says nothing about how to search. A good engine would choose the order of the conditions, use indexes, and look only at facts that are new since the last round. Ours tries everything."),
      heading("Special languages for graphs"),
      text("Graph databases have a language in which you draw the pattern. In Cypher, any number of steps is written as a star behind the name of the line, such as `-[:INSIDE*0..]->`. What needs seven lines in SQL is one line there."),
      text("There are now two official standards. GQL, published in 2024, is a language for graph databases. SQL/PGQ is a part of the SQL standard of 2023 with which you can draw such patterns over normal tables. PostgreSQL 19 does not know it yet: in the test, `create property graph` was a syntax error. With `with recursive` you can already solve the same tasks."),
      heading("When is a graph database worth it?"),
      list(
        "If your questions have a fixed, small number of steps, joins are enough.",
        "If a few questions climb a tree, for example categories or departments, `with recursive` is enough.",
        "If most questions follow lines of many kinds over unknown distances, such as fraud between accounts or parts of a machine, a graph database makes the work clearer.",
      ),
      text("In all three cases, put an index on both ends of a line. Without it, each step looks at the whole table."),
    ],
    check: {
      question: "Why does the recursive query stop even if the places form a circle?",
      options: ["PostgreSQL stops every query after 100 rounds", "The table has a primary key", "`union` drops rows that were already found, so at some point a round brings nothing new", "A circle is refused when it is inserted"],
      answer: 2,
      why: "The number of different rows is limited. When a round finds none that is new, the work is done.",
    },
  },
  {
    slug: "sorted-files-and-bloom-filters",
    title: "A store of sorted files, built and measured",
    summary: "Build a log-structured merge tree in about 90 lines, with a Bloom filter and automatic merging, and count what each design choice costs.",
    level: "advanced",
    minutes: 14,
    body: [
      text("The database from the first lesson kept every key in memory and could not answer \"from A to C\". One idea removes both limits: keep the files sorted. This design is called a log-structured merge tree, or LSM tree. RocksDB, Cassandra and many others use it. We build a small one that really works, and then we measure it."),
      heading("The plan"),
      list(
        "New data goes into a dictionary in memory, the memtable, and also into a log, so that a crash loses nothing.",
        "When the memtable is full, we sort it and write it as a file. The file never changes again.",
        "When there are four files of about the same size, we merge them into one larger file.",
        "A read looks into memory first, then into the files, from the newest to the oldest.",
      ),
      heading("A filter that can say \"surely not\""),
      text("A read for a key that does not exist would have to look into every file. A Bloom filter prevents this. It is an array of bits. For each key, four positions are calculated from its hash, and these bits are set to 1. If one of the four is 0 when you ask, the key was surely never added. If all four are 1, the key is perhaps there, because other keys may have set the same bits."),
      code("lsm.py, part 1: ten bits for each key", `
import bisect, hashlib, json, os, random, time

class Bloom:                            # answers "surely not" or "perhaps"
    def __init__(self, n): self.size, self.bits = n * 10, bytearray(n * 10 // 8 + 1)
    def places(self, key):
        h = int.from_bytes(hashlib.blake2b(key.encode(), digest_size=16).digest())
        return [(h >> 32 * i & 0xFFFFFFFF) % self.size for i in range(4)]
    def add(self, key):
        for p in self.places(key): self.bits[p // 8] |= 1 << p % 8
    def perhaps(self, key):
        return all(self.bits[p // 8] >> p % 8 & 1 for p in self.places(key))`),
      heading("One sorted file"),
      text("Because the file is sorted, we need not remember every key. We note every 64th key and its place, which is called a sparse index. To find a key, we jump to the last noted key that is not larger, and read at most 64 lines from there."),
      code("Part 2: a file that never changes", `
class Table:                            # one sorted file that never changes
    def __init__(self, path, pairs, expect):
        self.path, self.keys, self.at, self.n = path, [], [], 0
        self.bloom = Bloom(expect)
        with open(path, "wb") as f:
            for key, value in pairs:
                if self.n % 64 == 0:            # remember every 64th key only
                    self.keys.append(key); self.at.append(f.tell())
                f.write(json.dumps([key, value]).encode() + b"\\n")
                self.bloom.add(key); self.n += 1
            self.bytes = f.tell()
        self.f = open(path, "rb")
    def get(self, key):
        i = bisect.bisect_right(self.keys, key) - 1
        if i < 0: return False, None
        self.f.seek(self.at[i])
        for _ in range(64):
            line = self.f.readline()
            if not line: break
            k, v = json.loads(line)
            if k == key: return True, v
            if k > key: break
        return False, None
    def __iter__(self):
        with open(self.path, "rb") as f:
            for line in f: yield json.loads(line)`),
      heading("Merging"),
      text("`heapq.merge` takes several sorted inputs and gives out one sorted stream. It holds only one entry of each input in memory, so the files may be larger than memory. We add the age of the file to each entry. For equal keys, the newest file comes first, and we skip the rest."),
      code("Part 3: many sorted files become one", `
import heapq
def merge(tables):                      # newest first; equal keys: the newest wins
    def tag(t, age): return ((k, age, v) for k, v in t)
    last = None
    for key, age, value in heapq.merge(*[tag(t, a) for a, t in enumerate(tables)]):
        if key != last: yield key, value
        last = key`),
      heading("The store"),
      code("Part 4: memory, log and levels", `
class Lsm:
    def __init__(self, folder, limit=5000, bloom=True):
        os.makedirs(folder, exist_ok=True)
        self.dir, self.limit, self.use_bloom = folder, limit, bloom
        self.mem, self.levels, self.n = {}, [[]], 0
        self.log = open(folder + "/log", "wb")
        self.user = self.disk = self.looked = 0
    def put(self, key, value):          # None is the mark for "deleted"
        line = json.dumps([key, value]).encode() + b"\\n"
        self.log.write(line)            # first the log, then the memory
        self.user += len(line); self.disk += len(line)
        self.mem[key] = value
        if len(self.mem) >= self.limit: self.flush()
    def write(self, pairs, expect):
        self.n += 1
        t = Table(f"{self.dir}/{self.n}.sst", pairs, expect); self.disk += t.bytes
        return t
    def flush(self):
        self.levels[0].insert(0, self.write(sorted(self.mem.items()), len(self.mem)))
        self.mem = {}; self.log.seek(0); self.log.truncate()
        for i, level in enumerate(self.levels):         # 4 files of one size: merge
            if len(level) == 4:
                if i + 1 == len(self.levels): self.levels.append([])
                big = self.write(merge(level), sum(t.n for t in level))
                self.levels[i + 1].insert(0, big); level.clear()
    def get(self, key):
        if key in self.mem: return self.mem[key]
        for level in self.levels:                       # from new to old
            for t in level:
                if self.use_bloom and not t.bloom.perhaps(key): continue
                self.looked += 1
                found, value = t.get(key)
                if found: return value`),
      text("A deleted key gets the value `None`. This mark must stay in the files as long as an older file might still contain the key. Only when the oldest files take part in a merge may the mark be thrown away. Our program never does that, and an exercise asks you why this matters."),
      heading("Measure"),
      code("Part 5: 200,000 writes, then 10,000 useless questions", `
import shutil; shutil.rmtree("lsm", ignore_errors=True); random.seed(1)
db, truth = Lsm("lsm"), {}
for i in range(200_000):
    key = f"meter-{random.randrange(150_000):06}"
    db.put(key, i); truth[key] = i
db.put("meter-000042", None); truth["meter-000042"] = None
print("files:", [[t.n for t in level] for level in db.levels])
print("same as a dict:", all(db.get(k) == v for k, v in truth.items()))
print(f"written by user {db.user/1e6:.1f} MB, to disk {db.disk/1e6:.1f} MB")
for bloom in (False, True):
    db.use_bloom, db.looked = bloom, 0
    t = time.perf_counter()
    for i in range(10_000): db.get(f"meter-{i:06}x")     # keys that do not exist
    print("bloom", bloom, "| files opened:", db.looked,
          f"| {(time.perf_counter() - t) * 100:.0f} us per key")`),
      code("Output", `
files: [[5000, 5000, 5000], [19013], [62804, 62816]]
same as a dict: True
written by user 4.9 MB, to disk 16.9 MB
bloom False | files opened: 60000 | 238 us per key
bloom True | files opened: 611 | 12 us per key`),
      list(
        "The files form steps: three of 5,000 entries, one of about 19,000 and two of about 63,000. The merged ones have less than 4 times the size, because repeated keys were thrown away.",
        "The user wrote 4.9 MB, and the disk got 16.9 MB. Each record was written to the log, to the first file, and again at every merge. This is write amplification, here 3.4 times. It uses the disk's time and wears out an SSD.",
        "Without the filter, every one of the 10,000 questions opened all six files. With it, only 611 files were opened in total. Of 60,000 chances, about 1 percent were false alarms, which is what 10 bits per key promise. The questions became 20 times quicker.",
      ),
      heading("Two ways to merge"),
      text("Our program waits until four files have a similar size. This is size-tiered compaction. The other common way is levelled compaction: the keys of each level are cut into many files that do not overlap, and a new file is merged only with those files of the next level that have the same range of keys."),
      list(
        "Size-tiered writes less. But a key may be in many files, and during a large merge you need free space for the old and the new files together.",
        "Levelled writes the same data more often. In return, a read looks into few files, and old values disappear sooner.",
      ),
      heading("LSM tree or B-tree?"),
      text("The other famous design is the B-tree, which divides its file into pages and changes them in place. It is described in the course on SQL performance. Two facts about it matter here."),
      list(
        "A page may be half-written when the power fails. So a B-tree also writes to a log first, and some engines write whole pages a second time just for this case.",
        "Changing 20 bytes may cause a whole page of 8 or 16 KB to be written. B-trees have write amplification, too.",
      ),
      text("As a rough guide: many random writes and little disk space speak for an LSM tree. Steady reading times and many range queries speak for a B-tree. Rough guides are often wrong for your data, so test with your own."),
      heading("The danger in operation"),
      text("Merging runs beside the normal work and uses the same disk. If new data arrives faster than merging can follow, small files pile up. Reads become slow, because they must look into all of them, and at last the disk is full. Modern engines slow the writers down before this happens, which your users see as sudden slow writes. So watch the number of files that wait for a merge, and raise an alarm early."),
      note("Sorted files that never change are easy to copy, to back up and to read from many threads, since nobody has to lock them. Many cloud databases are built on this fact."),
    ],
    check: {
      question: "The Bloom filter of a file says \"perhaps\" for a key. What does the store do?",
      options: ["It looks into the file, because the key may or may not be there", "It returns the value from the filter", "It skips the file, because the key is surely not there", "It rebuilds the filter"],
      answer: 0,
      why: "Only a \"no\" is certain. A \"perhaps\" costs one look, and in our test about 1 percent of these looks were useless.",
    },
  },
  {
    slug: "columns-squeezed-by-hand",
    title: "Columns, squeezed by hand",
    summary: "Save the same 400,000 rows by row and by column, compare the bytes that a report reads, and see how the sort order decides about size.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A shop system asks \"show me order 4711\". A report asks \"how many tickets did we sell from harbour 9 last year?\" The first needs one complete row. The second needs two columns of very many rows. Databases for reports therefore store data by column. In this lesson, you do it by hand."),
      heading("The data"),
      code("columns.py, part 1: a ferry ticket table", `
import random, time
from itertools import groupby
random.seed(2)
N = 400_000
rows = [(day, random.choice((3, 5, 5, 5, 9)), random.randrange(60), random.randrange(1, 9),
         "x" * 80) for day in range(100) for _ in range(N // 100)]
random.shuffle(rows)                    # day, harbour, ship, tickets, a long remark
names = ["day", "harbour", "ship", "tickets"]`),
      text("Each row has a day, a harbour, a ship, a number of tickets and a long remark. There are only three harbours, and harbour 5 is the most frequent one."),
      heading("Runs of equal values"),
      text("A column often repeats itself. Instead of `5 5 5 9` you can store \"three times 5, once 9\". This is called run-length encoding. How well it works depends on one thing only: how often the value changes from one row to the next."),
      code("Part 2: count the runs in three sort orders", `
def runs(column):                       # [5,5,5,9] -> [(5,3),(9,1)]
    return [(value, len(list(group))) for value, group in groupby(column)]
def size(table):
    return {n: len(runs([r[i] for r in table])) for i, n in enumerate(names)}
print("not sorted:            ", size(rows))
print("sorted by day, harbour:", size(sorted(rows)))
print("sorted by harbour, day:", size(sorted(rows, key=lambda r: (r[1], r[0]))))`),
      code("Output", `
not sorted:             {'day': 396052, 'harbour': 224035, 'ship': 393449, 'tickets': 349882}
sorted by day, harbour: {'day': 100, 'harbour': 300, 'ship': 18000, 'tickets': 125538}
sorted by harbour, day: {'day': 300, 'harbour': 3, 'ship': 393401, 'tickets': 349995}`),
      text("Without sorting, the day column needs 396,052 entries. Sorted by day, it needs 100. The next sort column, the harbour, is also tiny, and the effect gets weaker from column to column."),
      text("In the second line, the whole row was sorted, so the ship and the tickets were sorted, too. In the third line, only harbour and day were sorted. There, ship and tickets stayed almost as mixed as before."),
      text("An important rule hides here: you may sort the rows, but never each column by itself. The value number 1,000 of each column must belong to the same row. Otherwise you could not put a row together again."),
      text("So a good sort order begins with what people filter by, often the date, and with columns that have few different values. Some systems keep several copies of the data for safety anyway, and sort each copy differently. A question then goes to the copy that suits it best."),
      heading("How many bytes does the report read?"),
      code("Part 3: one file by row, one file for each column", `
rows.sort()
with open("rows.bin", "wb") as f:
    for r in rows: f.write(bytes(r[:4]) + r[4].encode())
for i, n in enumerate(names):
    with open(n + ".col", "wb") as f: f.write(bytes(r[i] for r in rows))`),
      code("Part 4: the same question twice", `
t = time.perf_counter()
total = 0
data = open("rows.bin", "rb").read()
for p in range(0, len(data), 84):
    if data[p + 1] == 9: total += data[p + 3]
print(total, "tickets, row file:   ", len(data), "bytes",
      f"{(time.perf_counter()-t)*1000:.0f} ms")
t = time.perf_counter()
h, k = open("harbour.col", "rb").read(), open("tickets.col", "rb").read()
total = sum(b for a, b in zip(h, k) if a == 9)
print(total, "tickets, two columns:", len(h) + len(k), "bytes",
      f"{(time.perf_counter()-t)*1000:.0f} ms")`),
      code("Output", `
359156 tickets, row file:    33600000 bytes 51 ms
359156 tickets, two columns: 800000 bytes 10 ms`),
      text("Both give the same sum. The row file made us read 33.6 MB, because the remark lies between the interesting bytes. The two columns had 0.8 MB, or 42 times less. Our data was already in the memory of the operating system, so the times differ only by a factor of 5. With data from a disk or from cloud storage, the bytes decide."),
      text("Here, the columns were not even compressed. With the runs from above, the harbour column would shrink from 400,000 bytes to about a thousand."),
      heading("Bits instead of rows"),
      text("For a column with few different values, there is one more trick: a bitmap. For each value, note one bit per row: 1 if the row has this value, and 0 if not."),
      code("Part 5: conditions become bit operations", `
def bitmap(column, value):              # one big number, one bit for each row
    return int("".join("1" if v == value else "0" for v in column), 2)
b3, b9 = bitmap(h, 3), bitmap(h, 9)
day = open("day.col", "rb").read(); d50 = bitmap(day, 50)
print("harbour 3 or 9 on day 50:", ((b3 | b9) & d50).bit_count(), "rows")`),
      text("It found 1,586 rows. \"Harbour 3 or 9\" is an OR of two bitmaps, and \"and on day 50\" is an AND. A processor does this for 64 rows and more in one step. Real engines also work on small blocks of a column that fit into the fast memory inside the processor. This is called vectorized execution."),
      heading("Sums in advance"),
      text("If the same totals are asked again and again, calculate them once. A cube holds the sum for every combination, including \"all\"."),
      code("Part 6: a small cube", `
cube = {}
for d, harbour, ship, tickets, _ in rows:
    for key in ((d, harbour), (d, "all"), ("all", harbour), ("all", "all")):
        cube[key] = cube.get(key, 0) + tickets
print("cube:", len(cube), "numbers;", cube["all", 9], cube[50, "all"])`),
      text("400,000 rows became 404 numbers, and each question about days and harbours is now a single look. But the cube knows nothing about ships. A question like \"on trips with more than five tickets\" cannot be answered from it. So keep the original data, and use cubes only to speed up known questions. A stored result that the database keeps for you is called a materialized view."),
      heading("How do new rows get in?"),
      text("In a sorted, compressed column, you cannot squeeze in one row in the middle. You would have to write all columns again. So new rows are collected in memory first and are written as a new sorted block when there are enough of them. Later, blocks are merged. This is the same idea as in the last lesson. For you as a user this means: load data in large portions. One insert per row is the slowest way to fill such a system."),
      heading("Where you meet it"),
      text("Parquet is a common file format of this kind. It cuts the table into groups of rows and stores the columns separately inside each group. For each part, it notes the smallest and the largest value. A reader who wants day 50 skips every group whose range does not contain it. This works well only if the data is sorted by day, which brings us back to the sort order."),
      text("Be careful with one word. Some databases speak of \"column families\". They store all columns of one family together, row by row. In spite of the name, they are not column stores in the sense of this lesson."),
      note("By row for \"everything about one thing\", by column for \"one thing about everything\"."),
    ],
    check: {
      question: "The table is sorted by day first. Which column profits most from run-length encoding?",
      options: ["The remark", "The column with the most different values", "All columns equally", "The day"],
      answer: 3,
      why: "Each day forms one single run. The later a column stands in the sort order, the more often its value changes.",
    },
  },
  {
    slug: "a-record-in-bytes-by-hand",
    title: "A record in bytes, by hand",
    summary: "Write the binary form of a small record yourself, understand each byte, and see how an old program keeps fields it does not know.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("In memory, a program has objects with pointers. A file or a network carries only a row of bytes. Turning objects into bytes is called encoding, and the way back is decoding. You will now write the encoding that Protocol Buffers uses. It is the most common binary format between services, and its rules become obvious once you have seen the bytes."),
      heading("Why not simply JSON?"),
      text("JSON is readable and works everywhere, and for many purposes it is right. It has three weak points."),
      list(
        "It repeats the names of the fields in every record.",
        "It cannot hold raw bytes. They must be written as text in base64, which makes them a third larger.",
        "It does not say how large a number may be. Python reads 9007199254740993 correctly. JavaScript gave us 9007199254740992 for the same text, because it keeps numbers with a precision of 53 bits. Send large ids as text.",
      ),
      text("Formats that only write JSON in a binary form, such as MessagePack, still carry all the names. The real step is to agree on the names beforehand, in a schema."),
      heading("Small numbers, few bytes"),
      text("Most numbers in real data are small. A fixed size of 8 bytes would waste space. A varint uses only as many bytes as needed. Each byte carries 7 bits of the number, and its top bit says whether another byte follows."),
      code("tagged.py, part 1: numbers of variable length", `
def varint(n):                          # 7 bits per byte, small end first
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)       # top bit 1: more bytes follow
        n >>= 7
    return bytes(out + bytes([n]))
def zigzag(n): return n * 2 if n >= 0 else -n * 2 - 1
for n in (1, 127, 128, 300): print(n, "->", varint(n).hex(" "))
print([(n, zigzag(n)) for n in (0, -1, 1, -2, 64)])`),
      code("Output", `
1 -> 01
127 -> 7f
128 -> 80 01
300 -> ac 02
[(0, 0), (-1, 1), (1, 2), (-2, 3), (64, 128)]`),
      text("Follow 300. In binary it is `10 0101100`. The lower seven bits are `0101100`. With the top bit set, this is `10101100`, or `ac`. The rest is `10`, which is `02`."),
      text("Negative numbers are a problem, because the computer stores them with many ones at the front. `zigzag` maps them to small positive numbers: 0, -1, 1, -2 become 0, 1, 2, 3. In Protocol Buffers, the type `sint32` does this. With the plain `int32`, a -1 needs 10 bytes for the number alone. So use `sint32` if negative values are frequent."),
      heading("Numbers instead of names"),
      text("Now to a record. Each field gets a number in the schema. In the bytes, each value stands behind a key. The key contains the number of the field and a small code for the kind: 0 means a varint, and 2 means \"a length, then that many bytes\"."),
      code("Part 2: a hotel guest in 17 bytes", `
import json
def encode(record, tags):               # tags: name -> (number, kind)
    out = b""
    for name, value in record.items():
        number, kind = tags[name]
        if kind == "int": out += varint(number << 3 | 0) + varint(value)
        else:
            raw = value.encode()
            out += varint(number << 3 | 2) + varint(len(raw)) + raw
    return out
V1 = {"guest": (1, "text"), "cabin": (2, "int")}
V2 = V1 | {"meal": (3, "text"), "nights": (4, "int")}
new = encode({"guest": "Oona", "cabin": 300, "meal": "fish", "nights": 2}, V2)
plain = json.dumps({"guest": "Oona", "cabin": 300, "meal": "fish", "nights": 2},
                   separators=(",", ":"))
print(len(plain), "bytes as JSON,", len(new), "bytes in binary")
print(new.hex(" "))`),
      text("It printed 53 bytes as JSON and 17 bytes in binary:"),
      code("The 17 bytes", `
0a 04 4f 6f 6e 61 10 ac 02 1a 04 66 69 73 68 20 02`),
      text("Take them apart:"),
      list(
        "`0a` is 1 times 8 plus 2: field 1, kind 2. `04` is the length, and `4f 6f 6e 61` is \"Oona\".",
        "`10` is 2 times 8 plus 0: field 2, a number. `ac 02` is 300.",
        "`1a 04` and four bytes: field 3, the text \"fish\".",
        "`20 02`: field 4, the number 2.",
      ),
      text("I compared this with the official library, with a schema of the same numbers. The bytes were identical. Nowhere do you find the words `guest` or `cabin`. That is why you may rename a field at any time, but may never change its number."),
      heading("An old program meets a new record"),
      text("Version 1 of the program knows only fields 1 and 2. The record was written by version 2. The kind in each key now pays off: even without knowing field 3, the old program can calculate where it ends, and step over it."),
      code("Part 3: read, and keep what is unknown", `
def read_varint(data, p):
    n = shift = 0
    while True:
        n |= (data[p] & 127) << shift
        if data[p] < 128: return n, p + 1
        shift += 7; p += 1
def decode(data, tags):
    names = {number: (name, kind) for name, (number, kind) in tags.items()}
    record, unknown, p = {}, b"", 0
    while p < len(data):
        begin = p
        key, p = read_varint(data, p)
        number, wire = key >> 3, key & 7
        value, p = read_varint(data, p)         # a number, or the length of the text
        if wire == 2: value, p = data[p:p + value], p + value
        if number in names:
            name, kind = names[number]
            record[name] = value.decode() if kind == "text" else value
        else: unknown += data[begin:p]          # keep what we do not understand
    return record, unknown
record, unknown = decode(new, V1)
print("old program sees:", record)
print("and keeps:       ", unknown)
record["cabin"] = 12                            # the old program changes something
again = encode(record, V1) + unknown
print("new program reads:", decode(again, V2)[0])`),
      code("Output", `
old program sees: {'guest': 'Oona', 'cabin': 300}
and keeps:        b'\\x1a\\x04fish \\x02'
new program reads: {'guest': 'Oona', 'cabin': 12, 'meal': 'fish', 'nights': 2}`),
      text("The old program changed the cabin and wrote the record back, and the meal survived. The one line `unknown += ...` made the difference. Remove it, and a harmless change by an old program silently deletes data of the new one."),
      text("This accident is common, also without binary formats. A program loads a JSON document into an object with fixed fields and saves the object again. Everything the object did not know is gone. In Protocol Buffers, unknown fields are kept in the binary form, but they are lost when you convert to JSON in between."),
      heading("What the bytes allow and forbid"),
      list(
        "Add a field with a new number: safe in both directions.",
        "Remove a field: safe, if you never use its number again. Write `reserved 3;` into the schema.",
        "Rename: safe in the binary form. In the JSON form of the same schema, the name counts.",
        "Change `int32` to `int64`: new programs can read old data. But an old program that receives a large number cuts it off without an error. In the test with the official library, 4,294,967,301 arrived as 5.",
        "Make an existing field \"required\" in your program: dangerous, because old records may lack it. The current version of the language has no such word for this reason.",
        "Old data, new code: a missing field gets a default, such as 0 or an empty text. So 0 may mean \"zero\" or \"not there\". Mark the field `optional` if you must tell them apart.",
      ),
      note("The schema is a promise between programs that never run at the same time. The numbers are the promise, and the names are only for people."),
    ],
    check: {
      question: "A colleague deletes field 3 (`meal`) and later gives number 3 to a new text field `phone`. What happens with old records?",
      options: ["They can no longer be opened", "Nothing, because the names are different", "The program shows \"fish\" as the phone number", "The library finds the mistake and leaves the field empty"],
      answer: 2,
      why: "The bytes contain only number 3 and a text. Nothing in them says that the meaning has changed.",
    },
  },
  {
    slug: "writer-schema-and-reader-schema",
    title: "Two schemas for one record",
    summary: "Read data with the writer's and the reader's schema, build a check that stops bad changes, and choose the order of an update.",
    level: "advanced",
    minutes: 12,
    body: [
      text("In the last lesson, each value carried the number of its field. There is another way, used by the format Avro: the bytes contain nothing but the values. That is the shortest form, and it works very differently. Whoever reads must know exactly how the writer wrote."),
      heading("Only values"),
      text("A schema is a list of fields with name, type and perhaps a default. The writer puts the values one after another, in the order of its schema. The reader walks through the bytes with the schema of the writer, and then translates the result into its own schema, by name."),
      code("two_schemas.py, part 1 (tagged.py is the file from the last lesson)", `
from tagged import varint, read_varint, zigzag
def unzig(n): return n // 2 if n % 2 == 0 else -(n + 1) // 2
def write(record, schema):              # only values, in the order of the schema
    out = b""
    for field in schema:
        value = record[field["name"]]
        if field["type"] == "int": out += varint(zigzag(value))
        else: out += varint(zigzag(len(value.encode()))) + value.encode()
    return out
def read(data, writer, reader):
    raw, p = {}, 0
    for field in writer:                # walk with the schema of the writer
        n, p = read_varint(data, p); n = unzig(n)
        if field["type"] == "int": raw[field["name"]] = n
        else: raw[field["name"]], p = data[p:p + n].decode(), p + n
    out = {}
    for field in reader:                # then translate to our own schema
        for name in [field["name"], *field.get("aliases", [])]:
            if name in raw: out[field["name"]] = raw[name]; break
        else:
            if "default" not in field: raise ValueError("no value for " + field["name"])
            out[field["name"]] = field["default"]
    return out`),
      text("In this format, every whole number uses zigzag, also the length of a text. The import runs `tagged.py` once, so its old output appears first."),
      code("Part 2: three versions of a schema", `
V1 = [{"name": "guest", "type": "text"}, {"name": "cabin", "type": "int"}]
V2 = [{"name": "cabin", "type": "int"}, {"name": "guest", "type": "text"},
      {"name": "nights", "type": "int", "default": 1}]
V3 = [{"name": "visitor", "type": "text", "aliases": ["guest"]}, {"name": "cabin", "type": "int"}]
old, new = write({"guest": "Oona", "cabin": 300}, V1), \\
           write({"guest": "Ravi", "cabin": 7, "nights": 4}, V2)
print(len(old), "bytes:", old.hex(" "))
print("new code, old data:", read(old, V1, V2))
print("old code, new data:", read(new, V2, V1))
print("wrong writer schema:", end=" ")
try: print(read(new, V1, V1))
except Exception as e: print(type(e).__name__)
print("renamed, old data: ", read(old, V1, V3))
try: read(write({"visitor": "Li", "cabin": 1}, V3), V3, V1)
except ValueError as e: print("old code, renamed: ", e)`),
      code("Output", `
7 bytes: 08 4f 6f 6e 61 d8 04
new code, old data: {'cabin': 300, 'guest': 'Oona', 'nights': 1}
old code, new data: {'guest': 'Ravi', 'cabin': 7}
wrong writer schema: IndexError
renamed, old data:  {'visitor': 'Oona', 'cabin': 300}
old code, renamed:  no value for guest`),
      text("Go through the lines."),
      list(
        "7 bytes for \"Oona, 300\". The form with field numbers would need 9.",
        "New code reads old data: `nights` is missing, so the default 1 is used. That the fields stand in another order is no problem, because they are matched by name.",
        "Old code reads new data: it does not know `nights` and leaves it out.",
        "With the wrong writer's schema, the bytes make no sense. We were lucky and got an error. It could also have been wrong data that looks right.",
        "A rename works in one direction. The new schema knows the old name as an alias. The old program has never heard of `visitor` and fails.",
      ),
      heading("Two directions of compatibility"),
      list(
        "Backward compatible: new code can read old data.",
        "Forward compatible: old code can read new data.",
      ),
      text("From the output, we can derive the rule for this format: a field may come or go only if it has a default. If you add one without a default, new code cannot read old data. If you remove one without a default, old code cannot read new data."),
      text("People who follow the rule by hand forget it one day. So let a program check it:"),
      code("Part 3: a gate for the build", `
def can_read(reader, writer):
    have = {f["name"] for f in writer}
    return all("default" in f or have & {f["name"], *f.get("aliases", [])} for f in reader)
def gate(old, new):
    return {"backward": can_read(new, old), "forward": can_read(old, new)}
print("V1 -> V2", gate(V1, V2))
print("V1 -> V3", gate(V1, V3))`),
      text("It printed that the step from V1 to V2 is fine in both directions, and that the step to V3 is only backward compatible. This gate looks at names only. A real one also checks the types. Run it in the build, before the new schema can reach anybody."),
      heading("Where does the reader get the writer's schema?"),
      list(
        "One large file with millions of records: write the schema once at the beginning. It costs nothing in relation to the rest.",
        "Single records in a database or in messages: write a version number before each record, and keep a list of all versions somewhere.",
        "A connection between two programs: they exchange their schemas once, when the connection opens.",
      ),
      code("Part 4: a number leads to the schema", `
schemas = {1: V1, 2: V2}
def pack(number, record): return bytes([number]) + write(record, schemas[number])
def unpack(data, reader): return read(data[1:], schemas[data[0]], reader)
shelf = [pack(1, {"guest": "Oona", "cabin": 300}),
         pack(2, {"guest": "Ravi", "cabin": 7, "nights": 4})]
for data in shelf: print(unpack(data, V2))`),
      text("Both records come out in the newest form, with `nights` as 1 and as 4. The old record was not changed. It was only read differently. Such a central list is called a schema registry. Keep every old version, because one record from years ago needs it."),
      heading("Which of the two forms?"),
      list(
        "Numbers in the bytes (Protocol Buffers): somebody gives out the numbers by hand. A record can be read roughly even without the exact schema.",
        "No numbers (Avro): the schema can be produced by a program. Suppose that you export 200 database tables every night. For each table, you create a schema from its columns, and if a column is new tomorrow, nobody has to give out numbers.",
      ),
      heading("Who must be updated first?"),
      text("During an update, old and new programs run side by side. Usually you replace the machines one after another, called a rolling upgrade. So for a while both directions are needed. Which one is needed where depends on how the data flows."),
      list(
        "Through a database: a new program writes, and an old one on another machine reads. You need both directions, for as long as old programs run. Backward compatibility is needed for ever, because old rows stay.",
        "Through a call between services: update the servers first and the clients after them. Then new servers must read old requests (backward), and old clients must read new answers (forward). If the clients belong to other companies, you cannot update them at all, and old versions live for years.",
        "Through messages: receivers first, if your change is only backward compatible. Senders first, if it is only forward compatible.",
      ),
      text("The rename to V3 is only backward compatible. So all readers must have V3 before the first writer uses it. The calmer way is this: add the new field, write both for some time, move the readers, and remove the old field at the end."),
      note("A row that was written five years ago is a message from an old program to one that did not exist yet. Data outlives code."),
    ],
    check: {
      question: "You add a field `phone` without a default to a schema of the kind without numbers. What breaks?",
      options: ["Old programs can no longer read new data", "New programs can no longer read old data", "Both directions", "Nothing, a missing value is always empty"],
      answer: 1,
      why: "The old record contains no phone, and the new schema offers no value for it. Old programs simply ignore the additional field.",
    },
  },
  {
    slug: "a-follower-that-lags",
    title: "A follower that lags behind",
    summary: "Run a leader and a follower on your own machine, slow the follower down, and give users back the changes they have just made.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A copy of a database keeps running when a machine dies, and it can share the reading. One server, the leader, takes all changes. It sends its log to the followers, which apply the same changes in the same order. The catch: a follower is always a little behind. You will now make this small delay large enough to see."),
      heading("Two servers in one container"),
      code("Start a container that only waits, and go inside", `
docker run -d --name pair --user postgres postgres:19-alpine sleep infinity
docker exec -it pair sh`),
      code("Inside: a leader on port 5432", `
initdb -D /tmp/a -U postgres
echo "wal_keep_size = '64MB'" >> /tmp/a/postgresql.conf
pg_ctl -D /tmp/a -o "-p 5432" -l /tmp/a.log start
psql -c "create table profile (id int primary key, name text)" \\
     -c "insert into profile values (1, 'Ada')"`),
      code("A follower on port 5433, three seconds late on purpose", `
pg_basebackup -p 5432 -U postgres -D /tmp/b -R
echo "recovery_min_apply_delay = 3s" >> /tmp/b/postgresql.auto.conf
pg_ctl -D /tmp/b -o "-p 5433" -l /tmp/b.log start`),
      text("`pg_basebackup` takes a snapshot of the running leader. The snapshot knows its place in the log, called LSN (log sequence number). From this place, the follower asks for everything that came later. So the leader never has to stop for a new follower. `-R` writes down that this copy is a follower and where its leader is."),
      text("Try to change something on the follower with `psql -p 5433 -c \"update profile set name = 'x'\"`. It answers `cannot execute UPDATE in a read-only transaction`."),
      heading("The user who does not trust the site"),
      code("Change on the leader, read on the follower", `
psql -p 5432 -c "update profile set name = 'Ada B.' where id = 1"
psql -p 5433 -Atc "select name from profile"      # Ada
sleep 4
psql -p 5433 -Atc "select name from profile"      # Ada B.`),
      text("Imagine a person who saves a new name, sees the page again with the old one, and saves once more, angrily. Nothing is broken. The page was simply read from the follower. A delay is normally a few milliseconds, but under load or after a network problem, it can grow to minutes."),
      text("So ask yourself about each page: what happens if the follower is an hour behind? If the answer is \"nobody minds\", you are done. If not, you need one of the following promises."),
      heading("Promise 1: I see my own changes"),
      list(
        "Read things that only the user can change, such as their own profile, from the leader.",
        "Or read from the leader for one minute after each change of this user.",
        "Or remember the place in the log of the last change, and wait until the follower has reached it.",
      ),
      text("The third way is exact. PostgreSQL 19 has a command for it:"),
      code("Wait for a place in the log", `
psql -p 5432 -c "update profile set name = 'Ada C.' where id = 1"
P=$(psql -p 5432 -Atc "select pg_current_wal_insert_lsn()")
psql -p 5433 -At -c "wait for lsn '$P'" -c "select name from profile"`),
      text("It answered `success` after 3 seconds and then `Ada C.`. In practice you add a limit: `wait for lsn '...' with (timeout '500ms', no_throw)`. The answer is then `timeout` instead of an error, and your program can ask the leader. In older versions, you compare `pg_last_wal_replay_lsn()` on the follower yourself."),
      text("Keep the place in the session of the user. If one person uses a phone and a laptop, the session must be shared between the two, or the laptop shows the old name."),
      heading("Promise 2: time does not run backwards"),
      text("With two followers, something stranger happens. The first request meets the quick follower and shows a new comment. The second request meets the slow one, and the comment is gone. The cure is simple: the same user always reads from the same follower, for example chosen by a hash of the user number. If that follower fails, the user goes to another one, and may then go back in time once."),
      heading("Promise 3: no answer before its question"),
      text("If the data is divided over several machines, each part has its own delay. Then a reader can see an answer whose question has not arrived yet. Followers of one single log do not have this problem, because they apply everything in order. So put things that depend on each other into the same part."),
      heading("Measure it"),
      code("On the leader", `
psql -x -c "select application_name, state, sync_state,
  pg_wal_lsn_diff(sent_lsn, replay_lsn) as bytes_behind, replay_lag
  from pg_stat_replication"`),
      text("In the test, it showed 152 bytes and about one second. Watch both. The bytes tell how much work is left, and the time tells what a user feels."),
      heading("Waiting on purpose"),
      text("You can also order the leader to wait before it says \"saved\". This is synchronous replication."),
      code("The leader waits for a follower", `
psql -c "alter system set synchronous_standby_names = '*'" -c "select pg_reload_conf()"
psql -c "insert into profile values (2, 'Bo')"`),
      text("This took only 5 ms. Why not three seconds? With the normal setting, the leader waits until the follower has the change safely on its disk, but not until it is visible there. With `set synchronous_commit = remote_apply`, it waits for that as well, and the insert took 3,002 ms."),
      text("Now stop the follower with `pg_ctl -D /tmp/b stop` and insert again. The command hangs. In the test, even `statement_timeout` did not free it, because at this point the change is already in the leader's own log. Only a returning follower helps, or a changed setting:"),
      code("From a second terminal", `
docker exec pair psql -c "alter system reset synchronous_standby_names" \\
  -c "select pg_reload_conf()"`),
      text("This shows the price: with one synchronous follower, two machines must live for a write. So people run two or more followers and demand an answer from any one of them, for example with `ANY 1 (b, c)`."),
      note("Leave this container running. The next lesson breaks it."),
    ],
    check: {
      question: "A user saves a text and immediately sees the old one. The leader is fine. What is the most exact cure?",
      options: ["Read everything from the leader for ever", "Reload the page after one second", "Remember the log position of the write, and read from a follower only when it has reached this position", "Choose a random follower for each read"],
      answer: 2,
      why: "Waiting for the position guarantees the user's own change and still allows reads from followers. A fixed pause is only a guess.",
    },
  },
  {
    slug: "when-the-leader-changes",
    title: "The day the leader changes",
    summary: "Cut the cable between two real servers, promote the follower, and see lost tickets, two leaders and a number given out twice.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A leader dies, and a follower takes over. This is called failover. In a drawing it is one arrow. In this lesson you do it by hand with the two servers of the last lesson, and you will see exactly what gets lost."),
      heading("Prepare"),
      text("If you ordered the leader to wait for a follower in the last lesson, take this back first, or the commands below will hang."),
      code("Inside the container: begin afresh, without the delay", `
pg_ctl -D /tmp/b stop; rm -rf /tmp/b
pg_basebackup -p 5432 -U postgres -D /tmp/b -R
pg_ctl -D /tmp/b -o "-p 5433" -l /tmp/b.log start
psql -c "create table ticket (id int generated always as identity, holder text)" \\
     -c "insert into ticket (holder) values ('Ines'), ('Omar')"`),
      text("Both servers now know two tickets."),
      heading("Cut the cable"),
      text("We tell the follower to forget the address of its leader. This looks the same as a broken network: both servers live, but they cannot hear each other."),
      code("Separate them, then sell one more ticket", `
psql -p 5433 -c "alter system set primary_conninfo = ''" -c "select pg_reload_conf()"
psql -p 5432 -c "insert into ticket (holder) values ('Vera')"`),
      text("Vera got her confirmation. The follower knows nothing about her."),
      heading("The follower takes over"),
      text("From the follower's side, the leader is silent. Is it dead, slow, or is only the cable broken? Nobody can tell from outside. So a time limit decides. We play the part of the monitoring system:"),
      code("Promote the follower, then sell on both sides", `
pg_ctl -D /tmp/b promote
psql -p 5433 -c "insert into ticket (holder) values ('Hugo')" -c "table ticket"
psql -p 5432 -c "insert into ticket (holder) values ('Lars')" -c "table ticket"`),
      code("The new leader, then the old one", `
  1 | Ines        1 | Ines
  2 | Omar        2 | Omar
 34 | Hugo        3 | Vera
                  4 | Lars`),
      text("We have two leaders, and both say yes. This is called split brain. Every minute, the two histories move further apart, and no program can join them afterwards without knowing what a ticket means."),
      heading("Why 34?"),
      text("Hugo got number 34, not 3. PostgreSQL writes into its log in advance that it may give out the next 32 numbers. After a crash or a change of leader, it begins behind this block. So gaps are normal, and they protect you: Vera has number 3, and nobody else gets it."),
      text("If you calculate numbers yourself, nothing protects you. In the test, both servers ran `insert into bill select coalesce(max(id), 0) + 1 ...`, and both gave out number 1."),
      text("This can be worse than lost data. Suppose that another system, such as a cache, has stored messages under the ticket number. The old number 3 was Vera. The new leader gives number 3 to somebody else, and this person now reads Vera's messages. So numbers that other systems keep should never come from a counter that can go back. Random ids with enough digits, such as UUIDs, avoid the problem."),
      heading("The old leader returns"),
      text("The cable is repaired. The old leader must not simply go on. It must become a follower, and its own history since the cut must go."),
      code("Turn the old leader into a follower", `
pg_ctl -D /tmp/a stop
psql -p 5433 -c checkpoint
pg_rewind -D /tmp/a --source-server "port=5433 user=postgres" -R
pg_ctl -D /tmp/a -o "-p 5432" -l /tmp/a.log start
psql -p 5432 -c "table ticket"`),
      code("Output of pg_rewind (shortened), then the table", `
pg_rewind: servers diverged at WAL location 0/03035BF8 on timeline 1
pg_rewind: Done!
  1 | Ines
  2 | Omar
 34 | Hugo`),
      text("`pg_rewind` looks for the place where the two histories parted, and replaces everything after it. Vera and Lars are gone, although both had a confirmation. The tool needs the old log files. In a first test without `wal_keep_size`, they had been deleted, and it refused. Then only a new complete copy helps."),
      text("Before you run it on real data, save the lost rows. A list of \"tickets sold after the cut\" is what your support team needs the next morning."),
      heading("Four decisions in every failover"),
      list(
        "When is a leader dead? A short limit leads to changes without need. A long limit means a long outage. An overloaded leader answers slowly, and a change adds more load, so a limit that is too short makes a bad day worse.",
        "Who becomes the new leader? The follower with the most complete log. Compare the positions.",
        "How is the old one stopped? Before anybody is promoted, it must be certain that the old leader cannot write any more: switch off its power, take away its disk or its network address. This is called fencing. If two machines try to switch each other off at the same time, you have none left, so a third party must decide.",
        "How do the clients find the new one? Through an address that moves, or through a service that they ask.",
      ),
      text("Because of these questions, some teams let a person decide. That is respectable when changes are rare and somebody is always awake. If a program decides, use a finished one that asks a majority of independent machines, and practise with it."),
      heading("How much may be lost?"),
      list(
        "Asynchronous followers: everything that had not been sent when the leader died, often less than a second.",
        "One synchronous follower that takes over: nothing that was confirmed.",
        "A majority must confirm every write: nothing, and the choice of the leader is safe as well. A later lesson builds this.",
      ),
      text("Write the amount down as a decision, and let the business sign it. \"We may lose up to one second\" is a fine answer for likes and a bad one for payments."),
      note("A confirmation from a leader without a synchronous copy means: \"I have it.\" It does not mean: \"It cannot get lost.\""),
    ],
    check: {
      question: "The old leader comes back after an hour and still believes that it leads. What is the first thing to secure?",
      options: ["It must not accept writes any more", "Its data must be copied over the new leader", "All clients must be restarted", "Its clock must be corrected"],
      answer: 0,
      why: "Each further write makes the two histories differ more. Only when it is shut out can you calmly compare, save and rebuild it.",
    },
  },
  {
    slug: "quorums-under-the-magnifier",
    title: "Counting votes with quorums",
    summary: "Simulate a store without a leader, count old answers and failed requests, and find the case in which even an overlap is not enough.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Some stores have no leader at all. The client sends each write to several copies and asks several copies when reading. Nobody has to be promoted when a machine dies. Whether a reader gets the newest value is then a question of counting, and counting can be simulated."),
      heading("Three letters"),
      list(
        "`n`: how many copies of a value exist.",
        "`w`: how many copies must confirm a write before it counts as done.",
        "`r`: how many copies a reader asks. It takes the answer with the highest version number.",
      ),
      text("The rule that you find in every manual: if `w + r > n`, the group of writers and the group of readers share at least one copy. This copy knows the newest value. With three copies, `w = 2` and `r = 2` satisfy it. Such a group is called a quorum."),
      heading("The simulation"),
      text("A write always goes to all copies that can be reached, but the client waits only for `w` of them. The others usually get it, too, and sometimes not. We assume that this happens in 70 of 100 cases before the next read."),
      code("quorum.py, part 1", `
import random
random.seed(7)

def run(n, w, r, rounds=100_000, away=0.0):
    """One key. Each write reaches w copies now, and each of the others with luck."""
    copies = [0] * n
    old = failed = 0
    for version in range(1, rounds + 1):
        up = [i for i in range(n) if random.random() >= away]
        if len(up) < max(w, r): failed += 1; continue
        now = set(random.sample(up, w))
        for i in up:                                # the other messages may be lost
            if i in now or random.random() < 0.7: copies[i] = version
        latest = version
        asked = random.sample(up, r)
        best = max(copies[i] for i in asked)
        if best < latest: old += 1
    return old / rounds, failed / rounds

for w, r in ((1, 1), (1, 2), (2, 1), (2, 2), (3, 1), (1, 3)):
    old, _ = run(3, w, r)
    print(f"w={w} r={r}  w+r>n: {str(w + r > 3):5}  old answers {old:.2%}")`),
      code("Output", `
w=1 r=1  w+r>n: False  old answers 20.03%
w=1 r=2  w+r>n: False  old answers 2.92%
w=2 r=1  w+r>n: False  old answers 9.89%
w=2 r=2  w+r>n: True   old answers 0.00%
w=3 r=1  w+r>n: True   old answers 0.00%
w=1 r=3  w+r>n: True   old answers 0.00%`),
      text("The table shows that the rule works. It also shows something that manuals rarely mention: without an overlap, the answers are not useless. With `w = 1, r = 2`, 97 of 100 are new. For a counter of views, this may be exactly right, because one confirmation comes back much sooner than two."),
      text("Compare the last two lines. The sum decides about the overlap, but how you divide it decides who pays. `w = 3, r = 1` makes reading cheap and writing expensive, and `w = 1, r = 3` does the opposite."),
      heading("What if machines fail?"),
      text("Now each copy cannot be reached in 5 of 100 cases."),
      code("Part 2: how often is no answer possible?", `
for n, w, r in ((3, 2, 2), (3, 3, 1), (5, 3, 3), (1, 1, 1)):
    old, failed = run(n, w, r, away=0.05)
    print(f"n={n} w={w} r={r}: no answer possible {failed:.3%}")`),
      code("Output", `
n=3 w=2 r=2: no answer possible 0.720%
n=3 w=3 r=1: no answer possible 14.283%
n=5 w=3 r=3: no answer possible 0.119%
n=1 w=1 r=1: no answer possible 4.825%`),
      list(
        "`n = 3, w = 3` is worse than a single machine. If all must confirm, each one can stop you.",
        "`n = 3` with 2 and 2 survives one failure. The chance that two of three are away is small.",
        "Five copies survive two failures, and cost five times the disk.",
        "Four copies would need 3 confirmations and also survive only one failure. This is why people use odd numbers.",
      ),
      text("This calculation assumes that failures are independent. Three copies in the same rack with one power cable fail together, and then the numbers mean nothing."),
      heading("The gap: a write in progress"),
      text("With the overlap, can you now rely on the newest value? Look at this moment:"),
      code("Part 3: two readers during one write", `
def race():
    copies = {"A": "old", "B": "old", "C": "old"}
    copies["A"] = "new"                 # a write to all three begins, A has it
    ask = lambda *names: "new" if "new" in [copies[x] for x in names] else "old"
    print("Mia asks A and B:", ask("A", "B"))
    print("Ben asks B and C:", ask("B", "C"), " (later than Mia!)")
    copies["B"] = copies["C"] = "new"   # now the write is complete
race()`),
      code("Output", `
Mia asks A and B: new
Ben asks B and C: old  (later than Mia!)`),
      text("Mia tells Ben: \"It has changed.\" Ben looks, later, and sees the old value. Both used `r = 2`. The write was sent to all three copies, but had only reached A. The formula is about writes that are finished, and says nothing about writes in progress."),
      text("A partial cure: a reader that notices different answers first writes the newest value back to the copies, waits until enough have it, and only then answers. This is a read repair in the foreground, and it costs a second trip through the network."),
      text("Even this does not give you an operation such as \"change it only if it is still free\". For this, copies must agree on an order, and not only overlap."),
      heading("Other holes"),
      list(
        "A write reaches one copy and then fails, because `w` was not met. The client hears \"failed\". But the one copy keeps the value, and later readers may see it. Nobody rolls it back.",
        "Two clients write at the same time. Copies receive them in a different order. If the clock decides, one of the confirmed writes disappears. The next lesson is about this.",
        "A copy with the new value breaks down and is restored from an old copy. Now fewer than `w` copies have the value.",
        "Keys that are never read are never repaired by reading. A background job must compare the copies.",
      ),
      heading("Guests take the write"),
      text("Some systems have a further option. If the home copies of a key cannot be reached, any other machines take the write and pass it on later. This is called a sloppy quorum."),
      code("Part 4: two confirmations from the wrong machines", `
home, guests = ["A", "B", "C"], ["D", "E"]
store = {x: "old" for x in home + guests}
for x in ("D", "E"): store[x] = "new"   # A, B, C cannot be reached; w=2 is "fulfilled"
print("read at home, r=2:", [store[x] for x in ("A", "B")])`),
      text("It printed `read at home, r=2: ['old', 'old']`. Two confirmations were counted, and two copies were read, but these were different groups. A sloppy quorum promises only that the write is stored somewhere. This is good for a shopping cart that must always accept something, and bad for a stock count. Look up which setting your store uses by default."),
      heading("Watch it"),
      text("A store with one leader can tell exactly how far behind a follower is, because there is one order. Here there is none. So measure what matters: write a test value every few seconds, read it with the normal settings, and record how long the old answer appears."),
      note("A quorum makes old answers rare. It does not turn many copies into one."),
    ],
    check: {
      question: "With n = 5, which setting gives an overlap and still accepts writes while two copies are down?",
      options: ["w = 4, r = 2", "w = 2, r = 3", "w = 3, r = 3", "w = 5, r = 1"],
      answer: 2,
      why: "3 + 3 is more than 5, and three copies are still there. With w = 4, two missing copies stop all writes, and 2 + 3 gives no overlap.",
    },
  },
  {
    slug: "carts-that-merge",
    title: "Two carts become one",
    summary: "Let a phone and a laptop change the same cart, keep both versions, merge them without losing anything, and build a set that can also forget.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Two devices change the same shopping cart at the same time, and neither knows of the other. This happens with several leaders, without a leader, and in each app that works offline. What should the cart contain afterwards? This lesson builds three answers, from bad to good."),
      heading("What does \"at the same time\" mean?"),
      text("The clock does not matter here. Two changes are called concurrent if neither knew about the other. If the laptop had seen the phone's change before it made its own, the second change builds on the first, even if only a millisecond lies between them. If it had not, they are concurrent, even if hours lie between them."),
      text("So we do not need exact clocks. We need a way to say what a client had seen."),
      heading("A server that keeps both"),
      text("The server counts versions. A client that reads gets the version number together with the values. When it writes, it sends the number back: \"I have seen up to version 3\"."),
      code("cart.py, part 1: one key on one server", `
class Shelf:                            # one key on one server
    def __init__(self): self.version, self.values = 0, {}      # version -> value
    def get(self): return self.version, [sorted(x) for x in self.values.values()]
    def put(self, value, seen):         # seen: the version the client has read
        self.version += 1
        self.values = {v: x for v, x in self.values.items() if v > seen}
        self.values[self.version] = value
        return self.get()`),
      text("The heart is the second line of `put`. The new value replaces everything that the client had seen. Values with a higher number stay, because the client did not know them."),
      code("Part 2: a phone and a laptop take turns", `
s = Shelf()
v1, got1 = s.put({"tent"}, seen=0)          # phone
print("phone: ", v1, got1)
v2, got2 = s.put({"rope"}, seen=0)          # laptop, has read nothing
print("laptop:", v2, got2)
mine = {"tent", "stove"}                    # phone knows only version 1
v3, got3 = s.put(mine, seen=v1)
print("phone: ", v3, got3)
both = set().union(*got2) | {"lamp"}        # laptop joins what it has seen
v4, got4 = s.put(both, seen=v2)
print("laptop:", v4, got4)
v5, got5 = s.put(set().union(*got4), seen=v4)
print("joined:", v5, got5)`),
      code("Output", `
phone:  1 [['tent']]
laptop: 2 [['tent'], ['rope']]
phone:  3 [['rope'], ['stove', 'tent']]
laptop: 4 [['stove', 'tent'], ['lamp', 'rope', 'tent']]
joined: 5 [['lamp', 'rope', 'stove', 'tent']]`),
      text("Follow it slowly, because this is the core."),
      list(
        "The phone writes a tent. The laptop has read nothing and writes a rope, so both values stay. They are called siblings.",
        "The phone knows only version 1. It adds a stove and says \"I have seen 1\". This replaces the tent alone, but not the rope from version 2.",
        "The laptop has seen version 2, with tent and rope. It joins them, adds a lamp, and replaces both. The stove from version 3 stays beside it.",
        "At last, somebody reads both siblings, joins them, and writes one value again.",
      ),
      text("Nothing was lost, although nobody waited for anybody."),
      text("With one server, one number is enough. With several copies that accept writes, you need one number for each copy. This is a version vector, and it answers the same question: does this value include the other one, or not?"),
      heading("The bad answer: the last one wins"),
      code("Part 3: only the clock decides", `
last = None
for time, cart in ((10.2, {"tent"}), (10.1, {"rope"}), (10.3, {"tent", "stove"})):
    if last is None or time > last[0]: last = (time, cart)
print("last write wins:", sorted(last[1]))`),
      text("The result is a tent and a stove. The rope is gone, although the laptop got a confirmation. Also, the laptop's clock was a tenth of a second slow, so the rope lost against an older value. \"Last write wins\" is acceptable only if each key is written once and never changed, for example measurements with their own random id, or if losing a value does not matter, as in a cache."),
      heading("Joining is not so simple"),
      text("Our join took everything from both sides. That works as long as people only add things. Now somebody removes the rope on the phone, while the laptop adds a lamp:"),
      code("Part 4: the rope comes back", `
a = {"tent", "rope"}
phone, laptop = a - {"rope"}, a | {"lamp"}
print("union after removing the rope:", sorted(phone | laptop))`),
      text("It printed lamp, rope and tent. The rope that was thrown out has returned. A union cannot know whether the rope is missing on the phone because it was removed or because it had never been there. Removing must leave a mark."),
      heading("A set that merges by itself"),
      text("In this version, each adding gets a unique mark: who did it, and a running number. Removing notes the marks that this device can see."),
      code("Part 5: a bag for several devices", `
class Bag:                              # adds carry a unique mark, removes name marks
    def __init__(self, who): self.who, self.n, self.adds, self.gone = who, 0, set(), set()
    def add(self, item): self.n += 1; self.adds.add((item, self.who, self.n))
    def remove(self, item): self.gone |= {a for a in self.adds if a[0] == item}
    def items(self): return sorted({a[0] for a in self.adds - self.gone})
    def merge(self, other):
        self.adds |= other.adds; self.gone |= other.gone
x, y = Bag("phone"), Bag("laptop")
x.add("tent"); x.add("rope"); y.merge(x)
x.remove("rope"); y.add("lamp")                  # both offline now
x.merge(y); y.merge(x)
print("bag:", x.items(), x.items() == y.items())
x.remove("tent"); y.add("tent")                  # at the same time
x.merge(y); y.merge(x)
print("removed here, added there:", x.items(), y.items())`),
      code("Output", `
bag: ['lamp', 'tent'] True
removed here, added there: ['lamp', 'tent'] ['lamp', 'tent']`),
      text("The rope stays away. In the second case, the phone removes the tent, and at the same time the laptop adds a tent again. The result is that the tent stays, on both devices. The new adding has a new mark, and the phone had never seen it, so it could not remove it. \"Adding wins\" is a decision. It fits a cart. For a list of people with access to a building, you would decide the other way round."),
      text("Data types that always merge to the same result are called CRDTs, conflict-free replicated data types. The merge must satisfy three rules:"),
      list(
        "The order of the two sides does not matter.",
        "With three or more sides, it does not matter which two you merge first.",
        "Merging the same thing twice changes nothing.",
      ),
      text("Then devices may exchange their states whenever they like, by any route, and also repeatedly."),
      code("Part 6: a counter with the same three rules", `
import itertools
class Counter:
    def __init__(self, who): self.who, self.parts = who, {}
    def add(self, k=1): self.parts[self.who] = self.parts.get(self.who, 0) + k
    def merge(self, other):
        for w, k in other.parts.items(): self.parts[w] = max(self.parts.get(w, 0), k)
    def value(self): return sum(self.parts.values())
ends = set()
for order in itertools.permutations(range(3)):
    cs = [Counter(w) for w in "abc"]
    cs[0].add(5); cs[1].add(2); cs[2].add(1)
    total = Counter("sum")
    for i in order: total.merge(cs[i]); total.merge(cs[i])    # each one twice
    ends.add(total.value())
print("any order, each twice:", ends)`),
      text("It printed `any order, each twice: {8}`. A single number would not work: from \"7 here, 9 there\" nobody can tell which additions are common to both. With one part for each device, `max` is always right, because each part is changed by only one device and only grows. Do you also need to subtract? Then use two such counters, one for plus and one for minus."),
      heading("The price"),
      text("The marks of removed things stay. After a year, the bag holds a tombstone for each thing that was ever removed. You may throw a mark away only when all devices have seen it, and a phone in a drawer may take months. Real systems set a limit, such as ten days, and treat a device that comes later as new."),
      text("And no data type knows your rules. Two people book the last seat on two copies. Both bookings merge without any conflict, and the seat has been sold twice. Rules about a total or a limit need agreement before the answer, or an apology after it."),
      note("First ask whether the conflict can be avoided: let all changes to one cart go to the same leader. Merging is for cases in which you cannot do that."),
    ],
    check: {
      question: "The laptop writes with \"I have seen version 2\". The server holds siblings with the versions 1, 2 and 3. What remains?",
      options: ["Only the new value", "The new value and the value of version 3", "All four values", "The versions 1 and 2"],
      answer: 1,
      why: "The writer knew 1 and 2 and replaces them. It did not know version 3, so the server must not throw it away.",
    },
  },
  {
    slug: "splitting-with-a-plan",
    title: "Splitting data with a plan",
    summary: "Choose a partition key by measuring load and reads, spread one hot key, let ranges split by themselves, and compare two kinds of index.",
    level: "advanced",
    minutes: 12,
    body: [
      text("If data does not fit on one machine, it is divided into partitions, also called shards. Another course on this site shows how keys move when machines are added. This lesson is about the decision before that: which key do you divide by? You will measure the consequences on ten partitions."),
      heading("The data"),
      text("500 boats send positions. We have 30 days with 1,000 messages each."),
      code("partitions.py, part 1", `
import bisect, collections, hashlib, random
random.seed(3)
def h(text): return int.from_bytes(hashlib.md5(text.encode()).digest()[:4])
events = [(f"2026-07-{day:02}", f"boat{random.randrange(500):03}", n)
          for day in range(1, 31) for n in range(1000)]`),
      text("A detail with large effects: we use `md5` and not Python's own `hash()`. For texts, `hash()` gives another number in each start of the program. Two servers would look for the same boat in different places. When you divide data, use a function that gives the same number in every program and every language."),
      heading("Three keys, two questions"),
      text("Question 1: how are today's writes spread? Question 2: how many partitions must we ask for the month of one boat?"),
      code("Part 2: compare three ways", `
def load(place, rows):
    c = collections.Counter(place(*e) for e in rows)
    return max(c.values()) / (len(rows) / 10), len(c)
today = [e for e in events if e[0] == "2026-07-30"]
by_day   = lambda day, boat, n: (int(day[-2:]) - 1) // 3
by_hash  = lambda day, boat, n: h(boat + day + str(n)) % 10
compound = lambda day, boat, n: h(boat) % 10          # inside: sorted by day
for name, place in (("range by day", by_day), ("hash of all", by_hash), ("hash of boat", compound)):
    busiest, used = load(place, today)
    one = {place(*e) for e in events if e[1] == "boat007"}
    print(f"{name:13} today's writes: {used:2} of 10 busy, worst {busiest:.1f}x"
          f" | one boat's month: {len(one)} partitions")`),
      code("Output", `
range by day  today's writes:  1 of 10 busy, worst 10.0x | one boat's month: 10 partitions
hash of all   today's writes: 10 of 10 busy, worst 1.1x | one boat's month: 10 partitions
hash of boat  today's writes: 10 of 10 busy, worst 1.4x | one boat's month: 1 partitions`),
      list(
        "Range by day: all writes of today hit one machine. It gets ten times its fair share, and nine machines are idle.",
        "Hash of everything: perfectly even, but the messages of a boat are scattered.",
        "Hash of the boat, and inside the partition sorted by day: nearly even, and a boat's month lies together on one machine, in order. \"Boat 7 from the 3rd to the 9th\" is one short read.",
      ),
      text("The third way is called a compound key. The first part decides the partition, and the rest decides the order inside. It is the usual answer whenever most questions name one customer, one device or one chat."),
      text("Its weak side: \"all boats on July 9\" must ask everybody. If this is an important question, keep a second copy of the data with another key."),
      heading("One boat is famous"),
      text("Now half of all writes concern one boat, because it takes part in a race."),
      code("Part 3: salt for one key", `
writes = ["boat000"] * 5000 + [f"boat{random.randrange(500):03}" for _ in range(5000)]
def worst(place):
    c = collections.Counter(place(k) for k in writes); return max(c.values()), len(c)
print("plain:  ", worst(lambda k: h(k) % 10))
print("salted: ", worst(lambda k: h(k + f"#{random.randrange(100):02}") % 10 if k == "boat000"
                        else h(k) % 10))`),
      code("Output", `
plain:   (5396, 10)
salted:  (1259, 10)`),
      text("The first number is the load of the busiest partition out of 10,000 writes. No hash function helps against a single hot key, because the same key always has the same hash. So we add a random number from 00 to 99 to this one key. The load of the busiest partition falls from 5,396 to 1,259."),
      text("Reading now costs more: to see this boat, you must ask for 100 keys and join the answers. So do this only for keys that are really hot. Somewhere you must also keep a list of them, and every reader must know it."),
      heading("Ranges that split"),
      text("Dividing by ranges is still useful, because neighbours stay together. But where do you cut? With names, \"S\" is full and \"X\" is empty. The solution: do not fix the borders, but let a partition split when it becomes too large."),
      code("Part 4: a new border appears where data is", `
class Ranges:                           # split a piece when it has more than 1000 keys
    def __init__(self): self.starts, self.parts = [""], [[]]
    def put(self, key):
        i = bisect.bisect_right(self.starts, key) - 1
        part = self.parts[i]; bisect.insort(part, key)
        if len(part) > 1000:
            half = len(part) // 2
            self.parts[i:i + 1] = [part[:half], part[half:]]
            self.starts.insert(i + 1, part[half])
r = Ranges()
for day, boat, n in random.sample(events, 20000): r.put(f"{boat}/{day}/{n}")
print(len(r.parts), "ranges, sizes", min(map(len, r.parts)), "to", max(map(len, r.parts)))
print("boat250 lives from:", r.starts[bisect.bisect_right(r.starts, "boat250") - 1])`),
      code("Output", `
32 ranges, sizes 575 to 667
boat250 lives from: boat247/2026-07-02/529`),
      text("The borders adapt to the data. A range may even begin in the middle of a boat. The trap is the beginning: a new, empty table has one single range, so one machine does all the work, however many you have bought. If you know your keys, give the first borders by hand. This is called pre-splitting."),
      heading("An index over all partitions"),
      text("Boats are divided by their name. But people also ask for \"all red boats\". There are two ways to build the index, and we try both."),
      code("Part 5: a local and a global index", `
parts = [dict() for _ in range(10)]                 # id -> colour
local = [collections.defaultdict(set) for _ in range(10)]
glob  = [collections.defaultdict(set) for _ in range(10)]
touched = collections.Counter()
def save(boat, colour):
    p = h(boat) % 10; old = parts[p].get(boat)
    parts[p][boat] = colour
    if old: local[p][old].discard(boat); glob[h(old) % 10][old].discard(boat)
    local[p][colour].add(boat); glob[h(colour) % 10][colour].add(boat)
    touched["local"] += 1
    touched["global"] += len({p, h(colour) % 10} | ({h(old) % 10} if old else set()))
colours = ["red", "blue", "white", "green"]
for i in range(1000): save(f"boat{i:03}", random.choice(colours))
for i in range(1000): save(f"boat{i:03}", random.choice(colours))
a = set().union(*(l["red"] for l in local)); b = glob[h("red") % 10]["red"]
print("same answer:", a == b, "| partitions asked: local 10, global 1")
print("partitions per write: local", touched["local"] / 2000, "global", touched["global"] / 2000)
print("chance that one of 10 answers is among the slowest 1%:", f"{1 - .99**10:.1%}")`),
      code("Output", `
same answer: True | partitions asked: local 10, global 1
partitions per write: local 1.0 global 2.2275
chance that one of 10 answers is among the slowest 1%: 9.6%`),
      list(
        "Local: every partition has an index of its own boats. A write touches one partition. A search must ask all ten and waits for the slowest one, so nearly every tenth search meets a slow answer.",
        "Global: the index itself is divided by colour. A search asks one partition. But a write must change the boat, remove it from the old colour, and add it to the new one. These are up to three machines.",
      ),
      text("Up to three machines for one write means: either a transaction over several machines, or an index that follows a moment later. Many systems choose the second. Then a boat that has just been painted red is missing from the red list for a short time. Read in the manual of your store which kind it uses."),
      heading("How many partitions?"),
      list(
        "Too few: you cannot use more machines than partitions, and each move is heavy.",
        "Too many: each one costs memory and files, and a search with a local index must ask more of them.",
      ),
      text("Plan with the machines you may have in a few years. When a partition moves to another machine, the old machine goes on answering until the copy is complete. Let a person confirm big moves: a machine that is overloaded may look dead, and moving its data away loads it even more."),
      note("Write down your five most frequent questions before you choose the key. A partition key is the hardest thing to change later."),
    ],
    check: {
      question: "Half of all requests concern the same customer. Why does a better hash function not help?",
      options: ["Hash functions are too slow for this", "The customer number is too short", "The partitions are of different size", "The same key always leads to the same partition, whatever the function is"],
      answer: 3,
      why: "Only dividing the key itself, for example with a random addition, can spread its load.",
    },
  },
  {
    slug: "row-versions-you-can-see",
    title: "Row versions you can see with your own eyes",
    summary: "Look at the hidden columns of PostgreSQL, watch a wrong total and a lost coin, write the visibility rule yourself, and see what a long reader costs.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A report runs for ten minutes while other people change the data. How can the report show one consistent state without stopping everybody? The answer is that the database keeps several versions of a row. PostgreSQL lets you look at them."),
      text("You need a running PostgreSQL (see the lesson about documents and tables) and the Python driver: `pip install \"psycopg[binary]\"`."),
      heading("Two people, one table"),
      code("versions.py, part 1 (DSN = \"host=127.0.0.1 user=postgres password=x\")", `
import psycopg
a = psycopg.connect(DSN, autocommit=True)
b = psycopg.connect(DSN, autocommit=True)
def ask(who, sql):
    cur = who.execute(sql)
    return cur.fetchall() if cur.description else None
def show(text, x): print(f"{text:26}", x)
ask(a, "drop table if exists jar")
ask(a, "create table jar (name text primary key, coins int)")
ask(a, "insert into jar values ('kitchen', 500), ('garage', 500)")
look = "select ctid, xmin, xmax, * from jar order by name"
show("at first", ask(a, look))
ask(a, "update jar set coins = coins - 100 where name = 'kitchen'")
show("after an update", ask(a, look))`),
      text("`a` and `b` are two connections, so they behave like two users. `ctid` is the place of the row in the file: page and position. `xmin` is the number of the transaction that made this version. `xmax` is the number of the one that ended it, or 0."),
      code("Output (kitchen row only)", `
at first          ('(0,1)', '710', '0', 'kitchen', 500)
after an update   ('(0,3)', '711', '0', 'kitchen', 400)`),
      text("The row has moved from position 1 to position 3. An update does not overwrite. It writes a new version and marks the old one as ended. Position 1 still holds 500 coins."),
      code("Part 2: a change that is not committed yet", `
ask(b, "begin")
ask(b, "update jar set coins = 0 where name = 'garage'")
show("b, not committed", ask(b, look)); show("a sees", ask(a, look))
ask(b, "rollback")
show("after rollback", ask(a, look))`),
      code("Output (garage row only)", `
b, not committed  ('(0,4)', '712', '0', 'garage', 0)
a sees            ('(0,2)', '710', '712', 'garage', 500)
after rollback    ('(0,2)', '710', '712', 'garage', 500)`),
      text("Both versions exist at the same time, and each user sees another one. After the rollback, nothing is cleaned up. The version at position 4 stays in the file, and `xmax` still says 712. But transaction 712 counts as failed, so everybody ignores what it did. This is why a rollback in PostgreSQL takes no time."),
      heading("The rule in 15 lines"),
      text("Which version may I see? Each transaction gets a number. At its beginning, it notes which others are still running. Then:"),
      code("mvcc.py, part 1: the visibility rule", `
class Db:
    def __init__(self): self.next, self.active, self.failed, self.rows = 1, set(), set(), []
    def begin(self):
        t = Tx(self, self.next, set(self.active)); self.active.add(self.next); self.next += 1
        return t
class Tx:
    def __init__(self, db, number, running): self.db, self.id, self.running = db, number, running
    def done_for_me(self, writer):      # does the work of that writer exist for me?
        if writer == self.id: return True
        return (writer < self.id and writer not in self.running
                and writer not in self.db.failed)
    def visible(self, row):
        value, made_by, ended_by = row[1], row[2], row[3]
        return self.done_for_me(made_by) and not (ended_by and self.done_for_me(ended_by))
    def get(self, key):
        return next((r[1] for r in self.db.rows if r[0] == key and self.visible(r)), None)
    def put(self, key, value):          # never overwrite: end the old one, add a new one
        for r in self.db.rows:
            if r[0] == key and self.visible(r): r[3] = self.id
        self.db.rows.append([key, value, self.id, None])
    def commit(self): self.db.active.discard(self.id)
    def rollback(self): self.db.active.discard(self.id); self.db.failed.add(self.id)`),
      text("Read `visible` aloud: I see a version if the transaction that made it is done for me, and the one that ended it is not. \"Done for me\" means: it has a smaller number than I, it was not running when I began, and it has not failed. My own work is always done for me."),
      code("Part 2: try it", `
db = Db()
t1 = db.begin(); t1.put("kitchen", 500); t1.commit()
reader = db.begin()
t3 = db.begin(); t3.put("kitchen", 400)
print("t3 itself:", t3.get("kitchen"), "| reader:", reader.get("kitchen"))
t3.commit()
print("after commit, old reader:", reader.get("kitchen"), "| new one:", db.begin().get("kitchen"))
t5 = db.begin(); t5.put("kitchen", 0); t5.rollback()
print("after a rollback:", db.begin().get("kitchen"))
for r in db.rows: print(r)`),
      code("Output", `
t3 itself: 400 | reader: 500
after commit, old reader: 500 | new one: 400
after a rollback: 400
['kitchen', 500, 1, 3]
['kitchen', 400, 3, 5]
['kitchen', 0, 5, None]`),
      text("The old reader still sees 500, although 400 has been committed for some time. This method is called MVCC, multi-version concurrency control. Readers never wait for writers, and writers never wait for readers."),
      heading("A total that never existed"),
      text("Kitchen and garage hold 500 coins each. While `a` adds them up, `b` moves 100 from one jar to the other."),
      code("versions.py, part 3: read skew", `
ask(a, "update jar set coins = 500")
for level in ("read committed", "repeatable read"):
    ask(a, f"begin isolation level {level}")
    first = ask(a, "select coins from jar where name = 'kitchen'")[0][0]
    ask(b, "begin"); ask(b, "update jar set coins = coins - 100 where name = 'garage'")
    ask(b, "update jar set coins = coins + 100 where name = 'kitchen'"); ask(b, "commit")
    second = ask(a, "select coins from jar where name = 'garage'")[0][0]
    ask(a, "commit")
    print(f"{level:16} sees {first} + {second} = {first + second}")`),
      code("Output", `
read committed   sees 500 + 400 = 900
repeatable read  sees 600 + 400 = 1000`),
      text("In the first case, 100 coins seem to be missing. Each single number was correct at its moment, but they belong to different moments. This is called read skew. In the level `read committed`, which is the default in PostgreSQL, each command gets a new snapshot. In `repeatable read`, the first command makes the snapshot for the whole transaction."),
      text("For one page on a screen, this hardly matters. It matters for a backup, for a long report, and for a check that compares two tables."),
      heading("A coin that disappears"),
      text("Now both read the number 10, and both write back 11."),
      code("Part 4: lost update", `
for level in ("read committed", "repeatable read"):
    ask(a, "update jar set coins = 10 where name = 'garage'")
    try:
        for who in (a, b): ask(who, f"begin isolation level {level}")
        x = ask(a, "select coins from jar where name = 'garage'")[0][0]
        y = ask(b, "select coins from jar where name = 'garage'")[0][0]
        ask(a, f"update jar set coins = {x + 1} where name = 'garage'"); ask(a, "commit")
        ask(b, f"update jar set coins = {y + 1} where name = 'garage'"); ask(b, "commit")
        print(level, "-> 10 + 1 + 1 =", ask(a, "select coins from jar where name='garage'")[0][0])
    except psycopg.Error as e:
        ask(b, "rollback"); print(level, "->", e.sqlstate, e.diag.message_primary)`),
      code("Output", `
read committed -> 10 + 1 + 1 = 11
repeatable read -> 40001 could not serialize access due to concurrent update`),
      text("With the default level, one coin vanished without any message. With `repeatable read`, PostgreSQL noticed that the row had changed since the snapshot, and stopped the second transaction. The error is good news: your program can try again, and then it will read 11."),
      text("Do not transfer this to other products without checking. In MySQL, the level with the same name does not stop the second write. MariaDB has had a setting for it, `innodb_snapshot_isolation`, which is switched on by default in newer versions. The best cure works everywhere: let the database calculate with `set coins = coins + 1`, and nothing has to be read first."),
      heading("What a long reader costs"),
      text("Old versions must be removed at some time. In PostgreSQL, `vacuum` does it, and normally it runs by itself. It may remove only what nobody can see any more."),
      code("Part 5: 20,000 updates of one row", `
import time
def many(text):
    for _ in range(20_000): ask(a, "update jar set coins = coins + 1 where name = 'garage'")
    ask(a, "vacuum jar"); time.sleep(1)
    show(text, ask(a, "select pg_relation_size('jar') as bytes, n_dead_tup from "
                      "pg_stat_user_tables where relname = 'jar'"))
ask(a, "vacuum full jar")
many("nobody reads:")
ask(b, "begin isolation level repeatable read"); ask(b, "select 1 from jar")
many("a long reader is open:")
ask(b, "commit"); ask(a, "vacuum jar"); time.sleep(1)
show("reader gone, vacuum:", ask(a, "select pg_relation_size('jar') as bytes, n_dead_tup from "
                      "pg_stat_user_tables where relname = 'jar'"))`),
      code("Output", `
nobody reads:              [(8192, 0)]
a long reader is open:     [(892928, 20000)]
reader gone, vacuum:       [(892928, 0)]`),
      text("A table with two rows fits into 8 KB. With one forgotten transaction in another window, it grew to 893 KB, and 20,000 dead versions could not be removed. After the reader had gone, `vacuum` made the space free for new rows, but the file did not shrink."),
      text("In real systems, the forgotten transaction is a program that opened one and then waits for an answer from the internet, or a colleague who typed `begin` and went to lunch. Set `idle_in_transaction_session_timeout`, and keep transactions short."),
      note("A snapshot costs nothing at the beginning. You pay for it as long as you hold it."),
    ],
    check: {
      question: "A transaction in `repeatable read` began before another one changed a row and committed. What does it see?",
      options: ["The old version of the row, until it ends", "The new version, because the other one has committed", "An error on every read", "Nothing, because the row is locked"],
      answer: 0,
      why: "Its snapshot notes who was finished at that time. The later change does not count for it.",
    },
  },
  {
    slug: "write-skew-in-four-runs",
    title: "Write skew in four runs",
    summary: "Send two lifeguards home at the same moment in PostgreSQL, compare four protections, and write the loop that tries again correctly.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A beach has one rule: at least one lifeguard must be on duty. Two are there, Ola and Kim. Both feel ill and press \"go home\" at the same moment. The program checks the rule each time. Can the beach end up empty? You will try it with a real database, four times."),
      heading("The trap"),
      code("beach.py, part 1 (DSN and driver as in the last lesson)", `
import psycopg, threading, time, random
from psycopg.errors import SerializationFailure, DeadlockDetected
def connect(): return psycopg.connect(DSN)
def fresh():
    with connect() as c:
        c.execute("drop table if exists lifeguard")
        c.execute("create table lifeguard (name text primary key, on_duty boolean)")
        c.execute("insert into lifeguard values ('Ola', true), ('Kim', true)")

def go_home(name, level, lock, meet):
    c = connect(); c.isolation_level = level
    try:
        n = c.execute("select name from lifeguard where on_duty" + lock).fetchall()
        meet()                                       # both have read before one writes
        if len(n) >= 2:
            c.execute("update lifeguard set on_duty = false where name = %s", [name])
            c.commit(); return "goes home"
        c.rollback(); return "stays"
    except (SerializationFailure, DeadlockDetected) as e: c.rollback(); return e.sqlstate
    finally: c.close()

def both(level, lock=""):
    fresh(); out = {}
    b = threading.Barrier(2)
    def meet():
        try: b.wait(0.5)
        except threading.BrokenBarrierError: pass    # the other one waits for a lock
    ts = [threading.Thread(target=lambda n=n: out.update({n: go_home(n, level, lock, meet)}))
          for n in ("Ola", "Kim")]
    for t in ts: t.start()
    for t in ts: t.join()
    with connect() as c:
        left = c.execute("select count(*) from lifeguard where on_duty").fetchone()[0]
    print(f"{level.name:16}{lock:12} {out['Ola']:10} {out['Kim']:10} still on duty: {left}")`),
      text("Each transaction counts who is on duty. If there are two or more, the person may go. `meet` makes sure that both have counted before one of them writes. In real life, this needs bad luck. With enough users, bad luck comes every week."),
      code("Part 2: four settings", `
L = psycopg.IsolationLevel
both(L.READ_COMMITTED)
both(L.REPEATABLE_READ)
both(L.READ_COMMITTED, " for update")
both(L.SERIALIZABLE)`),
      code("Output: what each was told, and who is left", `
READ_COMMITTED               goes home  goes home  still on duty: 0
REPEATABLE_READ              goes home  goes home  still on duty: 0
READ_COMMITTED   for update  goes home  stays      still on duty: 1
SERIALIZABLE                 goes home  40001      still on duty: 1`),
      list(
        "Run 1 and run 2: nobody is left. Every single transaction was correct: it counted two and sent one home. Only together do they break the rule.",
        "Run 3: `for update` locks the rows that were read. Kim had to wait until Ola was finished, then counted again and stayed.",
        "Run 4: PostgreSQL stopped one of the two with the error 40001. Which one it hits can change from run to run.",
      ),
      text("This error pattern is called write skew. In a lost update, both write the same row. Here, they write different rows, so the check of `repeatable read` does not see any conflict. The pattern is always the same: read something, decide because of it, and write something that would have changed the decision of the other one."),
      text("You find it in many places: the last administrator removes their rights while another one does the same. Two payments each check the balance. Two people choose the same user name."),
      heading("How can the fourth way know?"),
      text("The level `serializable` in PostgreSQL lets both work without waiting. Meanwhile it notes what each has read. If somebody writes what another one has read, it remembers: this one's knowledge is out of date. If these dependencies form a dangerous pattern, one transaction is stopped, at the latest at its commit. The method is called serializable snapshot isolation."),
      text("It works well if conflicts are rare and transactions are short. If everybody fights for the same row, many are stopped, and waiting with a lock is better."),
      heading("When there is nothing to lock"),
      text("Now two people want to rent the same boat at the same time. Each checks: is there a booking that overlaps with mine? No. So both insert one. This time `for update` cannot help, because it locks only rows that exist, and the check found none. A row that appears later and would have changed the answer is called a phantom."),
      code("The dangerous part of each booking", `
select count(*) from booking where boat = 7 and during && '[2026-07-04 10:00, 2026-07-04 12:00)';
-- 0 found, so:
insert into booking values (7, '[2026-07-04 10:00, 2026-07-04 12:00)', 'A');`),
      text("`&&` means \"overlaps\", and `during` has the type `tstzrange`, a range of time. I let two connections do this at the same moment, with three kinds of protection:"),
      code("Output", `
repeatable read: ['booked', 'booked']
serializable:    ['40001', 'booked']
exclusion rule:  ['23P01', 'booked']`),
      text("The third way puts the rule into the table itself:"),
      code("No two rows with the same boat and overlapping times", `
create extension if not exists btree_gist;
alter table booking add exclude using gist (boat with =, during with &&);`),
      text("Since PostgreSQL 18, there is also a shorter form for a primary key: `primary key (boat, during without overlaps)`. When both arrive at exactly the same time, the database may also stop one with 40P01, a deadlock. So your program should treat both errors as \"not possible now\"."),
      text("If your database has no such rule, there is an emergency solution: create a row for each boat and each quarter of an hour in advance, and lock these rows. You make something lockable out of nothing. It works but is ugly, so use it last."),
      heading("Which protection for which rule?"),
      list(
        "One row, one number: `update ... set n = n - 1 where n > 0`, and check whether a row was changed.",
        "A unique value: a unique constraint.",
        "No overlap: an exclusion rule.",
        "A rule about several rows that exist: `for update` on all of them, always in the same order.",
        "Anything else: `serializable` for all transactions that take part. One that uses a weaker level is not checked.",
      ),
      text("Prefer a rule in the table to one in the program. It also protects you from the next program that somebody writes, and from a person at the console."),
      heading("Trying again"),
      text("`serializable` is only complete with a loop that repeats a stopped transaction."),
      code("Part 3: repeat the whole work", `
def with_retry(work, tries=5):
    for n in range(tries):
        c = connect(); c.isolation_level = L.SERIALIZABLE
        try:
            answer = work(c); c.commit(); return answer, n + 1
        except (SerializationFailure, DeadlockDetected):
            c.rollback(); time.sleep(random.uniform(0, 0.02 * 2 ** n))
        finally: c.close()
    raise RuntimeError("gave up")
def leave(name):
    def work(c):
        n = c.execute("select count(*) from lifeguard where on_duty").fetchone()[0]
        time.sleep(0.05)
        if n < 2: return "stays"
        c.execute("update lifeguard set on_duty = false where name = %s", [name])
        return "goes home"
    return work
fresh()
ts = [threading.Thread(target=lambda n=n: print(n, *with_retry(leave(n)))) for n in ("Ola", "Kim")]
for t in ts: t.start()
for t in ts: t.join()`),
      text("In the test, Ola went home at the first try. Kim was stopped, and at the second try the answer was \"stays\". Five details matter:"),
      list(
        "Repeat everything, including the reading and the decision. The decision was based on old data.",
        "Repeat only for errors that pass: 40001 and 40P01. A violated rule will be violated again.",
        "Set a limit, and wait a random time before the next try, longer each time. Otherwise all come back at the same moment.",
        "Do nothing inside that cannot be undone, such as sending an email. Send it after the commit.",
        "If the connection breaks during the commit, you do not know whether it worked. Repeating could do it twice. A unique number for the request, stored in the same transaction, helps. A later lesson shows it.",
      ),
      note("Many libraries for databases do not repeat for you. They only pass the error on. Search your program for 40001 before a customer finds it."),
    ],
    check: {
      question: "Why does `repeatable read` in PostgreSQL stop a lost update but not write skew?",
      options: ["Write skew happens only in memory", "The level is not made for more than one table", "In write skew, the two transactions change different rows, and the level only checks whether the same row was changed", "Write skew needs three transactions"],
      answer: 2,
      why: "Two changes to one row are easy to notice. That a decision was based on rows which somebody else changed is noticed only by `serializable`.",
    },
  },
  {
    slug: "clocks-leases-and-frozen-programs",
    title: "Clocks, leases and frozen programs",
    summary: "Calculate how far clocks drift, see newer data lose against older data, freeze a real process while it holds a lock, and stop its late write.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Programs on several machines like to use the time: the later change wins, or a lock is valid for 30 seconds. Both depend on clocks and on programs that never sleep. In this lesson you break both assumptions."),
      heading("How wrong is a clock?"),
      text("A computer counts the swings of a small crystal. It runs a little too fast or too slow, depending on its temperature, among other things. Engineers calculate with up to 200 ppm, or 200 millionths. So the machine asks a time server regularly and corrects itself."),
      code("clock.py, part 1: a clock that drifts", `
import random
random.seed(5)
class Quartz:                           # runs a little wrong, set right now and then
    def __init__(self, ppm): self.ppm, self.off, self.at = ppm, 0.0, 0.0
    def now(self, true): return true + self.off + (true - self.at) * self.ppm / 1e6
    def sync(self, true): self.off, self.at = random.uniform(-0.005, 0.005), true
for hours in (0.01, 1, 24):
    print(f"{hours:5} h without sync at 200 ppm: {hours * 3600 * 200 / 1e6:8.4f} s wrong")`),
      code("Output", `
 0.01 h without sync at 200 ppm:   0.0072 s wrong
  1 h without sync at 200 ppm:   0.7200 s wrong
 24 h without sync at 200 ppm:  17.2800 s wrong`),
      text("Even right after a correction, a few milliseconds remain, because the answer of the time server needs time to arrive, and nobody knows exactly how long. We calculate with 5. If a firewall blocks the time server, nobody notices anything at first. The machine works perfectly, only its time slowly becomes wrong. So measure the difference between your machines, and take out a machine that is too far away."),
      heading("The newer value loses"),
      text("Two machines store changes. The change with the later time wins. Machine A runs a little fast, and B a little slow, which is an unlucky but quite possible pair. A writes first, and B writes shortly after it."),
      code("Part 2: how often is the newer value lost?", `
def lost(gap, every=600):               # B writes \`gap\` seconds after A
    a, b, bad = Quartz(150), Quartz(-150), 0
    for n in range(20_000):
        true = n * 10.0
        if true % every == 0: a.sync(true); b.sync(true)
        if b.now(true + gap) <= a.now(true): bad += 1
    return bad / 20_000
for gap in (0.001, 0.02, 0.1, 0.3):
    print(f"second write {gap * 1000:4.0f} ms later: newer value thrown away {lost(gap):.1%}")`),
      code("Output", `
second write    1 ms later: newer value thrown away 98.3%
second write   20 ms later: newer value thrown away 88.2%
second write  100 ms later: newer value thrown away 43.5%
second write  300 ms later: newer value thrown away 0.0%`),
      text("These clocks were synchronized every ten minutes, which many people would call good. Even so, a write that came 100 ms later was lost in almost half of the cases. Neither the user nor the log shows an error. The value simply is not there."),
      text("To order changes, use a counter that everybody sees and not a clock: a version number in the row, or the place in a log."),
      heading("A time is a range"),
      text("An honest clock would not say \"10.000\", but \"between 9.996 and 10.004\"."),
      code("Part 3: compare honestly", `
def compare(t1, e1, t2, e2):            # a clock reading is a range: t - e to t + e
    if t1 + e1 < t2 - e2: return "first is older"
    if t2 + e2 < t1 - e1: return "second is older"
    return "cannot say"
print(compare(10.000, 0.004, 10.020, 0.004), "|", compare(10.000, 0.050, 10.020, 0.050))`),
      text("It prints `first is older | cannot say`. With an error of 4 ms, two events with 20 ms between them can be put in order. With an error of 50 ms, they cannot. A few large databases use this idea: their machines have very exact clocks, and before a transaction reports success, it waits until its own range has surely passed. The better the clocks, the shorter the wait."),
      heading("A lock with an end"),
      text("Jobs often protect themselves with a lease, a lock that ends by itself after some time. If the owner dies, the next one can go on. The usual program looks like this: take the lease, check that it is still valid, write the file. What can happen between the check and the write?"),
      code("lease.py, part 1: a lock service and a storage in SQLite", `
import multiprocessing as mp, os, signal, sqlite3, time

def db(): return sqlite3.connect("lease.db", isolation_level=None, timeout=5)

def take(who, seconds):                 # the lock service: hands out rising numbers
    c = db(); c.execute("begin immediate")
    until, token = c.execute("select until, token from lease").fetchone()
    ok = time.time() > until
    if ok: c.execute("update lease set who=?, until=?, token=?",
                     (who, time.time() + seconds, token + 1))
    c.execute("commit")
    return (time.time() + seconds, token + 1) if ok else None

def save(text, token, check):           # the storage
    c = db()
    sql = "update file set body=?, seen=?" + (" where seen <= ?" if check else "")
    return c.execute(sql, (text, token) + ((token,) if check else ())).rowcount == 1

def job(who, check, ready):
    until, token = take(who, 0.3)
    if time.time() < until:             # "I still have the lock"
        ready.set()
        time.sleep(0.05)                # ... and here the process is frozen
        print(f"  {who} saves with number {token}:", save(f"by {who}", token, check))`),
      text("We now freeze the first job exactly at this point, with the signal SIGSTOP. For the process, this is like a long cleaning of memory, a virtual machine that is being moved, a laptop with a closed lid, or a disk that does not answer."),
      code("Part 2: freeze job 1, let job 2 work, wake job 1", `
def play(check):
    if os.path.exists("lease.db"): os.remove("lease.db")
    c = db()
    c.execute("create table lease(who, until, token)")
    c.execute("insert into lease values ('', 0, 0)")
    c.execute("create table file(body, seen)")
    c.execute("insert into file values ('empty', 0)")
    ready = mp.Event()
    one = mp.Process(target=job, args=("job 1", check, ready))
    one.start(); ready.wait()
    os.kill(one.pid, signal.SIGSTOP)    # stands for a long pause of the whole program
    time.sleep(0.5)                     # the lease of 0.3 seconds runs out
    job("job 2", check, mp.Event())
    os.kill(one.pid, signal.SIGCONT); one.join()
    print("  file is", c.execute("select body from file").fetchone()[0])

if __name__ == "__main__":
    mp.set_start_method("fork")
    print("storage trusts everybody:"); play(False)
    print("storage checks the number:"); play(True)`),
      code("Output", `
storage trusts everybody:
  job 2 saves with number 2: True
  job 1 saves with number 1: True
  file is by job 1
storage checks the number:
  job 2 saves with number 2: True
  job 1 saves with number 1: False
  file is by job 2`),
      text("In the first run, job 1 woke up and went on with the next line. From its view, no time had passed. It overwrote the work of job 2, although it had checked the lease. A second check before the write does not help either, since the pause can also come after the second check."),
      text("In the second run, the lock service gives a number with each lease, and each number is larger than the one before. The storage remembers the highest number that it has seen and refuses smaller ones. This is a fencing token. The important point: not the job checks itself, but the storage checks the job."),
      heading("If the storage cannot compare numbers"),
      list(
        "Many storage services can write under a condition: \"only if the version is still 17\". Then read the version before the work, and send it along when saving.",
        "Put the number into the name of the file, such as `report-000002.txt`, and let the reader take the highest one.",
        "In a database, one statement is enough: `update ... where seen <= 2`. This is exactly what our `save` does.",
      ),
      heading("Two kinds of clocks in your program"),
      list(
        "The time of day, in Python `time.time()`. Good for people and for logs. It may jump backwards when it is corrected.",
        "The monotonic clock, `time.monotonic()`. It only goes forward. Use it for durations and time limits. Its value has no meaning on another machine.",
      ),
      text("Our lease uses the time of day, because two processes must understand the same value. That is one more reason to need the token."),
      text("Another old trap is the leap second, an additional second that is inserted at times because the Earth does not turn evenly. It has stopped programs that did not expect a minute with 61 seconds. Many operators spread it over a whole day. In October 2026, the world conference on measures decided to end leap seconds in May 2027, so this trap will disappear."),
      note("A process cannot know that it was frozen. So each protection that depends on \"I still have the lock\" must be checked by somebody else."),
    ],
    check: {
      question: "Job 1 checks its lease directly before writing, and the lease is valid. Why is this not safe?",
      options: ["The clock of the lock service is always wrong", "Leases are only for reading", "SQLite does not support locks", "The process may be stopped between the check and the write, and the lease ends meanwhile"],
      answer: 3,
      why: "However small the gap is, a pause can fall into it. Only the receiver of the write can refuse it.",
    },
  },
  {
    slug: "does-it-look-like-one-copy",
    title: "Does it look like one copy?",
    summary: "Write a checker that judges a list of reads and writes, and use it to expose a system with a follower that lags.",
    level: "advanced",
    minutes: 12,
    body: [
      text("\"Strongly consistent\" stands in many brochures. What exactly does it promise, and how could you test it? There is a precise word: linearizable. A system is linearizable if nobody can tell it from a single copy, on which each operation happens at one exact moment. In this lesson, you write a program that decides whether this was true."),
      heading("An operation takes time"),
      text("A client sends a request at a certain time and gets the answer later. Somewhere between these two moments, the operation really happened. If two operations overlap in time, either may have been first. If one ended before the other began, the order is fixed."),
      text("So the question is: can we find one single order of all operations with these three properties?"),
      list(
        "If one operation ended before another one began, it also stands before it in the order.",
        "Each read returns the value of the last write before it.",
        "All clients are in the same order. There is no \"for me, it was different\".",
      ),
      text("If such an order exists, nobody could prove that there is more than one copy. If not, somebody has seen something impossible."),
      heading("The checker"),
      code("linear.py, part 1: try all orders that are possible", `
from collections import namedtuple
Op = namedtuple("Op", "who start end kind value")

def legal(history):
    """Is there ONE order that respects real time and explains every read?"""
    def search(left, value, order):
        if not left: return order
        first_end = min(op.end for op in left)
        for op in left:
            if op.start > first_end: continue       # another one ended before it began
            if op.kind == "read" and op.value != value: continue
            now = op.value if op.kind == "write" else value
            found = search([o for o in left if o is not op], now, order + [op])
            if found: return found
    return search(list(history), "empty", [])

def judge(name, *history):
    order = legal(history)
    text = " > ".join(f"{o.who} {o.kind}s {o.value}" for o in order or [])
    print(f"{name:22}", text or "NOT linearizable")`),
      text("`search` chooses the next operation in the order. It may not take one that began after another waiting operation had already ended. A read must fit to the present value. If a choice leads to a dead end, it goes back and tries the next one."),
      heading("Five small stories"),
      text("Somebody writes \"goal\", the score of a match. The numbers are the start and the end of each operation."),
      code("Part 2: judge five histories", `
judge("overlap, new",  Op("Mia", 0, 5, "write", "goal"), Op("Ben", 1, 2, "read", "goal"))
judge("overlap, old",  Op("Mia", 0, 5, "write", "goal"), Op("Ben", 1, 2, "read", "empty"))
judge("back in time",  Op("Mia", 0, 9, "write", "goal"), Op("Ben", 1, 2, "read", "goal"),
                       Op("Ida", 3, 4, "read", "empty"))
judge("late reader",   Op("Mia", 0, 1, "write", "goal"), Op("Ben", 2, 3, "read", "empty"))
judge("two writers",   Op("Mia", 0, 5, "write", "A"), Op("Ben", 0, 5, "write", "B"),
                       Op("Ida", 6, 7, "read", "A"))`),
      code("Output", `
overlap, new           Mia writes goal > Ben reads goal
overlap, old           Ben reads empty > Mia writes goal
back in time           NOT linearizable
late reader            NOT linearizable
two writers            Ben writes B > Mia writes A > Ida reads A`),
      list(
        "The first two: while the write is running, a reader may see the new or the old value. Both are allowed.",
        "The third one is the interesting case. The write is still running. Ben has already seen the goal. Ida asks after Ben and sees the old score. This is forbidden: once somebody has seen the new value, nobody may see the old one later. The two may be sitting in the same room.",
        "The fourth is a simple case of old data.",
        "The fifth: two writes at the same time may take effect in any order, but there must be one.",
      ),
      text("Remember the lesson about quorums: Mia asked A and B and saw the new value, then Ben asked B and C and saw the old one. That was exactly the third story. So an overlap of readers and writers is not enough for linearizability."),
      heading("Test a running system"),
      text("Now we let three threads work with a system, note the times, and give the list to the checker. The first system has one copy with a lock. The second confirms a write at once and updates a second copy 3 milliseconds later, like a follower."),
      code("Part 3: 100 random runs for each system", `
import random, threading, time
def experiment(read, write, seed):
    rnd, log, t0 = random.Random(seed), [], time.monotonic()
    def client(who, r):
        for n in range(4):
            time.sleep(r.uniform(0, 0.004))
            a = time.monotonic() - t0
            if who == "w": v = f"v{n}"; write(v); kind = "write"
            else: v, kind = read(r), "read"
            log.append(Op(who, a, time.monotonic() - t0, kind, v))
    ts = [threading.Thread(target=client, args=(who, random.Random(rnd.random())))
          for who in ("w", "x", "y")]
    for t in ts: t.start()
    for t in ts: t.join()
    return legal(log) is not None

class OneCopy:
    def __init__(self): self.v, self.lock = "empty", threading.Lock()
    def read(self, r):
        time.sleep(0.001)
        with self.lock: return self.v
    def write(self, v):
        time.sleep(0.001)
        with self.lock: self.v = v
class Lagging:                          # the leader confirms, the follower is 3 ms late
    def __init__(self): self.v = ["empty", "empty"]
    def read(self, r): time.sleep(0.001); return self.v[r.randrange(2)]
    def write(self, v):
        self.v[0] = v
        threading.Timer(0.003, lambda: self.v.__setitem__(1, v)).start()
for system in (OneCopy, Lagging):
    good = 0
    for seed in range(100):
        s = system(); good += experiment(s.read, s.write, seed); time.sleep(0.004)
    print(system.__name__, "passed", good, "of 100 runs")`),
      code("Output", `
OneCopy passed 100 of 100 runs
Lagging passed 7 of 100 runs`),
      text("Note the seven runs. In them, the faulty system looked fine, because by chance nobody asked at the wrong moment. A test can prove that a system is not linearizable. It can never prove that it is. Professional testers use the same idea: random operations, a disturbed network, a checker for the history."),
      text("The checker has a weak side. The number of possible orders grows extremely quickly with the number of operations that overlap. For short histories and few clients this is fine."),
      heading("Not the same: serializable"),
      text("Two words are often mixed up."),
      list(
        "Linearizable is about single values and real time: after the write is confirmed, everybody sees it.",
        "Serializable is about transactions with several values: the result is as if they had run one after another, in some order. This order need not follow real time.",
      ),
      text("A database can offer serializable transactions on a snapshot that is a second old. Each transaction fits, and still you do not see the newest state. If you need both, look for the words \"strict serializable\"."),
      heading("Where do you need it?"),
      list(
        "Locks and the choice of a leader: two owners at the same time would be the end of the idea.",
        "Unique things: a user name, a seat, a file path.",
        "When there is a second way for information. Example: a program stores a new photo and puts a message into a queue. Another program reads the message and fetches the photo to make a small version. If the message overtakes the photo's copies, the program finds the old photo and makes the small version from it. The mistake stays for ever.",
      ),
      text("In the third case, you can also avoid the need: put the version of the photo into the message, and let the reader wait until it finds this version."),
      heading("What it costs"),
      list(
        "Every operation may have to ask other machines. In a network with changing delays, this can take long, and not only when something is broken.",
        "If the network is cut in two, the part without a majority cannot answer any more. It must refuse or give up the promise. This is the content of the well-known CAP theorem, and it is not more than that.",
      ),
      text("Many systems give up linearizability for speed and not because of failures. Even the cores of one processor do so: each has its own buffer, and without special instructions, one core may see an old value that another has already changed."),
      note("Ask the maker of a database: \"Is a read linearizable by default, or only with a special option?\" The answer is often \"with an option\"."),
    ],
    check: {
      question: "The write is still running. Ben reads the new value. After he is finished, Ida begins to read. What may Ida see?",
      options: ["The old or the new value, because the write is still running", "Only the new value", "Only the old value", "An error"],
      answer: 1,
      why: "Ben has seen the new value, so in the common order the write stands before Ben. Ida comes after Ben, so she comes after the write, too.",
    },
  },
  {
    slug: "a-promise-that-blocks",
    title: "The promise that blocks everybody",
    summary: "Move fuel between two real databases in two phases, kill the coordinator at the worst moments, and bring both sides back into agreement.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Within one database, a transaction happens completely or not at all. What if the change touches two databases? A commit in the first and a crash before the second would leave half the work. The classic answer is called two-phase commit. You will build it with PostgreSQL and see why many teams avoid it."),
      text("Do not confuse it with two-phase locking. That one is about isolation inside one database."),
      heading("The idea"),
      text("A coordinator, here our Python program, leads the work."),
      list(
        "Phase 1: it lets each database do its part and then prepare. \"Prepared\" is a promise: I can commit, even after a power failure, and I will not change my mind.",
        "The decision: if all have promised, the coordinator writes \"commit\" into its own file. From this moment, the result is fixed.",
        "Phase 2: it tells everybody the decision, and repeats this until all have done it.",
      ),
      text("Analogy: before a wedding is valid, both are asked \"do you?\". Until the last answer, each can still say no. After it, the marriage exists, even if one of them faints before hearing the final words."),
      heading("Two databases"),
      text("The databases `harbour` and `island` store fuel. In `n int check (n >= 0)`, the check forbids negative amounts. The server must run with `max_prepared_transactions` larger than 0, because the default switches this ability off. Our container from the lesson about documents was started that way."),
      code("two_phase.py, part 1 (SERVER = \"host=127.0.0.1 user=postgres password=x\")", `
import json, os, sys, psycopg
def on(db): return psycopg.connect(SERVER + f" dbname={db}", autocommit=True)
for name, start in (("harbour", 100), ("island", 0)):
    with psycopg.connect(SERVER, autocommit=True) as c:
        c.execute(f"drop database if exists {name}"); c.execute(f"create database {name}")
    with on(name) as c:
        c.execute("create table stock (item text primary key, n int check (n >= 0))")
        c.execute("insert into stock values ('fuel', %s)", [start])`),
      heading("The coordinator"),
      code("Part 2: ask, decide, tell, and repair", `
class Crash(Exception): pass
def move(gid, n, crash=None):
    work = {"harbour": -n, "island": n}
    try:
        for db, d in work.items():                          # phase 1: can you?
            with on(db) as c:
                c.execute("begin")
                c.execute(f"update stock set n = n + {d} where item = 'fuel'")
                c.execute(f"prepare transaction '{gid}-{db}'")  # now it is promised
        decision = "commit"
    except psycopg.Error as e:
        print("  a participant says no:", e.diag.message_primary); decision = "rollback"
    if crash == "before": raise Crash
    with open("decisions.log", "a") as f:                   # the point of no return
        f.write(json.dumps([gid, decision]) + "\\n"); f.flush(); os.fsync(f.fileno())
    if crash == "after": raise Crash
    finish(gid, decision)
def finish(gid, decision):                                  # phase 2, may be repeated
    for db in ("harbour", "island"):
        with on(db) as c:
            name = f"{gid}-{db}"
            if c.execute("select 1 from pg_prepared_xacts where gid = %s", [name]).fetchone():
                c.execute(f"{decision} prepared '{name}'")
def recover():
    known = dict(json.loads(x) for x in open("decisions.log"))
    with on("harbour") as c:
        waiting = {r[0].split("-")[0] for r in c.execute("select gid from pg_prepared_xacts")}
    for gid in waiting:
        decision = known.get(gid, "rollback")                # nothing written: roll back
        finish(gid, decision); print("  recovery:", decision, gid)
def total():
    return [on(db).execute("select n from stock").fetchone()[0] for db in ("harbour", "island")]`),
      list(
        "`prepare transaction` ends the work in this connection, but the transaction remains, under a name. Another connection can finish it later.",
        "The name must be unique in the whole server and not only in one database. In a first version, I used the same name twice, and the second one was refused.",
        "The file `decisions.log` is the point of no return. Before this line, everything can be taken back. After it, it must be done, whatever happens.",
        "`recover` asks only one database, because `pg_prepared_xacts` shows the prepared transactions of the whole server. With two servers, you would have to ask both.",
        "If there is no decision in the file, `recover` rolls back. That is safe, because nobody has been told to commit.",
      ),
      heading("Kill the coordinator"),
      code("Part 3: a success, a refusal and two crashes", `
open("decisions.log", "w").close()
move("m1", 30); print("m1:", total())
move("m2", 500); print("m2:", total())
for gid, when in (("m3", "before"), ("m4", "after")):
    try: move(gid, 10, when)
    except Crash: print(gid, "coordinator dies", when, "the decision:", total())
    with on("harbour") as c:
        c.execute("set lock_timeout = '1s'")
        try: c.execute("update stock set n = n + 1")
        except psycopg.Error as e: print("  another customer:", e.diag.message_primary)
        left = c.execute("select gid from pg_prepared_xacts order by gid").fetchall()
        print("  in doubt:", [r[0] for r in left])
    if "--stop" in sys.argv: sys.exit()
    recover(); print("after recovery:", total())`),
      code("Output", `
m1: [70, 30]
  a participant says no: new row for relation "stock" violates check constraint "stock_n_check"
m2: [70, 30]
m3 coordinator dies before the decision: [70, 30]
  another customer: canceling statement due to lock timeout
  in doubt: ['m3-harbour', 'm3-island']
  recovery: rollback m3
after recovery: [70, 30]
m4 coordinator dies after the decision: [70, 30]
  another customer: canceling statement due to lock timeout
  in doubt: ['m4-harbour', 'm4-island']
  recovery: commit m4
after recovery: [60, 40]`),
      list(
        "m2: the harbour has only 70 and cannot give 500. It said no, so both were rolled back.",
        "m3: the coordinator died after the promises, but before its decision. Both databases are now \"in doubt\".",
        "m4: it died directly after the decision. The databases know nothing about it. Recovery reads the file and commits.",
      ),
      heading("In doubt"),
      text("Look at the line \"another customer\". While a prepared transaction waits, it keeps its locks. Somebody who only wants to add one litre of fuel in the harbour is stopped, although this has nothing to do with the island."),
      text("Can the harbour decide alone? No. If it rolls back, the island may have received a commit. If it commits, the island may have rolled back. After its promise, it can only wait for the coordinator."),
      text("Does a restart help? I tried it. After `docker restart`, both prepared transactions were still there, and the row was still locked. This has to be so, since the promise was \"even after a power failure\"."),
      code("What an administrator sees, and the emergency exit", `
select gid, prepared, database from pg_prepared_xacts;
rollback prepared 'm3-harbour';`),
      text("The second line decides by hand. If the coordinator had written \"commit\", you have now broken the \"all or nothing\" that you wanted. Do it only when you have read the coordinator's file. Forgotten prepared transactions also stop `vacuum` from cleaning, so check this view regularly."),
      heading("The price"),
      list(
        "The coordinator is a machine that must not be lost. If its file is gone, all open transactions are orphans.",
        "If the coordinator lives inside your application server, this server can no longer be thrown away and replaced at will.",
        "One slow or dead participant stops all the others. With ten participants, the chance that one of them has a problem is about ten times higher.",
        "Each participant must write safely to the disk several times, and locks are held during several trips through the network.",
      ),
      text("There is a common standard for this between products of different makers, called XA. It has all these properties. In addition, no single participant can see a deadlock that goes across two systems."),
      heading("When is it all right?"),
      text("Inside one distributed database, the same makers control all sides. There, the coordinator is itself copied to several machines by majority vote, so its death does not block anybody for long. Two-phase commit is then a normal part of the machine."),
      text("Between separate services, there are calmer ways: one writes, and the others follow a log. The lesson \"Moving money without a common transaction\" builds one."),
      note("A participant that has said \"yes\" has given away its freedom. The time between \"yes\" and the decision should be as short as possible."),
    ],
    check: {
      question: "A database has prepared a transaction, and the coordinator does not answer. What may the database do?",
      options: ["Roll back after a time limit", "Commit after a time limit", "Ask the user", "Wait and keep the locks, until it learns the decision or an administrator intervenes"],
      answer: 3,
      why: "The decision may have been made and carried out elsewhere. Any choice of its own could contradict it.",
    },
  },
  {
    slug: "one-log-decides",
    title: "One log that everybody believes",
    summary: "Let two servers compete for a user name through a common log, then copy the log to three machines and repair it after a change of leader.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Many difficult questions, such as \"who gets this name?\", \"who is the leader?\" and \"which write was first?\", are the same question in disguise. All of them are solved if every machine sees the same messages in the same order. This is called total order broadcast, and its result is simply a log. In this lesson, you use such a log first, and then you look at how three machines agree on one."),
      heading("Why a counter alone does not help"),
      text("You may know Lamport clocks: each machine counts, sends its counter along with each message, and jumps forward when it sees a larger one. If two people want the name \"captain\", the smaller number could win. But when the server must answer, it does not know whether somebody with a smaller number is asking on another machine at the same moment. The order of the numbers is complete only when all machines have reported. The user waits now."),
      heading("A name through the log"),
      text("The trick: do not decide. Write your wish into the log, wait until you read it there yourself, and look who came first."),
      code("names.py, part 1", `
class Log:                              # stands for a log agreed by a majority
    def __init__(self): self.entries = []
    def append(self, entry): self.entries.append(entry); return len(self.entries) - 1
class Node:
    def __init__(self, name, log): self.name, self.log, self.at, self.owner = name, log, 0, {}
    def step(self):                     # apply one entry; the first claim wins
        _, wish, user = self.log.entries[self.at]
        self.owner.setdefault(wish, user); self.at += 1
    def claim(self, wish, user):
        place = self.log.append(("claim", wish, user))
        while self.at <= place: self.step()          # wait until my own entry is back
        return self.owner[wish] == user, place
log = Log(); north, south, slow = Node("north", log), Node("south", log), Node("slow", log)
print("north, Ravi:", north.claim("captain", "Ravi"))
print("south, Lena:", south.claim("captain", "Lena"))
print("slow node before:", slow.owner)
while slow.at < len(log.entries): slow.step()
print("slow node after: ", slow.owner, slow.owner == south.owner)`),
      code("Output", `
north, Ravi: (True, 0)
south, Lena: (False, 1)
slow node before: {}
slow node after:  {'captain': 'Ravi'} True`),
      list(
        "`claim` writes the wish and then applies all entries up to its own one. If somebody else stands before it, the wish has failed.",
        "The two servers never spoke to each other. They came to the same result, because they apply the same rule to the same entries.",
        "A server that was asleep reads the log later and arrives at exactly the same state.",
      ),
      text("This is called state machine replication: same start, same order, same rules, same result. It works only if the rule depends on nothing but the entries. If `step` used the present time, a random number, or the order of a set in Python, the servers would drift apart without any error. So the one who writes the entry puts the time or the random number into it."),
      text("The same log gives you more:"),
      list(
        "A lock: the first one to write \"I take it\" has it, and the place in the log is a fencing token, because it only grows.",
        "A read that is guaranteed to be new: write a mark \"I am reading\" into the log, wait until it comes back, and then answer.",
      ),
      heading("Who writes the log?"),
      text("In our program, the log was one Python list. If the machine with this list dies, everything stops. So we need the log on three machines, one of which leads. Now the difficult part begins: the leader may die, and entries may have reached some machines and not others."),
      text("We build the core of the method Raft in a simplified form. Each time somebody becomes leader, a new number begins, called the term. Every entry in the log carries the term in which it was written."),
      code("raft.py, part 1: three rules", `
class Member:
    def __init__(self, name): self.name, self.term, self.log, self.up = name, 0, [], True
    def last(self): return (self.log[-1][0] if self.log else 0, len(self.log))
    def vote(self, term, last):         # only for somebody who knows at least as much
        if not self.up or term <= self.term or last < self.last(): return False
        self.term = term; return True
    def accept(self, term, at, before, entries):
        if not self.up or term < self.term: return False
        self.term = term
        if at > len(self.log) or (at and self.log[at - 1][0] != before): return False
        self.log[at:] = entries         # a wrong tail is thrown away
        return True
class Leader:
    def __init__(self, me, group):
        self.me, self.group, term = me, group, me.term + 1
        votes = sum(m.vote(term, me.last()) for m in group)
        print(f"{me.name} asks for term {term}: {votes} of {len(group)} votes")
        self.ok, self.term = votes > len(group) // 2, term
    def add(self, command):
        self.me.log.append((self.term, command)); stored = 0
        for m in self.group:
            if m is self.me: stored += 1; continue
            at = len(self.me.log) - 1
            while at >= 0:              # go back until the logs fit together
                before = self.me.log[at - 1][0] if at else 0
                if m.accept(self.term, at, before, self.me.log[at:]): stored += 1; break
                at -= 1
        print(f"  {command}: {stored} copies,", "committed" if stored > len(self.group) // 2
              else "not committed")`),
      text("The three rules are hidden in short lines:"),
      list(
        "`vote`: I vote at most once in each term, and only for somebody whose log is at least as complete as mine.",
        "`accept`: I take new entries only if the entry before them is the same in both logs. If not, the leader tries one place earlier. What stands behind the common part in my log is thrown away.",
        "`add`: an entry counts as decided, called committed, when a majority has stored it.",
      ),
      heading("Play a failure"),
      code("Part 2: A leads, is cut off, dies and returns", `
a, b, c = group = [Member(x) for x in "ABC"]
one = Leader(a, group); one.add("x=1")
b.up = c.up = False; one.add("x=2"); a.up = False      # A is alone, then dies
b.up = c.up = True
two = Leader(b, group); two.add("x=3")
a.up = True
print("A still has:", a.log)
Leader(a, group)                                      # tries to come back
two = Leader(b, group); two.add("x=4")
print("A now has:  ", a.log, a.log == b.log == c.log)`),
      code("Output", `
A asks for term 1: 3 of 3 votes
  x=1: 3 copies, committed
  x=2: 1 copies, not committed
B asks for term 2: 2 of 3 votes
  x=3: 2 copies, committed
A still has: [(1, 'x=1'), (1, 'x=2')]
A asks for term 2: 1 of 3 votes
B asks for term 3: 3 of 3 votes
  x=4: 3 copies, committed
A now has:   [(1, 'x=1'), (2, 'x=3'), (3, 'x=4')] True`),
      text("Follow the entry `x=2`. A wrote it alone. It never got a majority, so nobody received a confirmation. B became leader with two votes and wrote `x=3`. When A came back, it wanted to lead again, but got only its own vote, because the others were already in term 2. In term 3, B sent its entries, A noticed that they did not fit, and threw `x=2` away. At the end, all three logs are equal."),
      text("Is it bad that `x=2` disappeared? No, because nobody had promised it. The client got no answer. For the client this means \"unknown\", and it must ask or repeat."),
      text("Could `x=1` or `x=3` disappear? Each is stored on a majority. Whoever wants to lead needs votes from a majority. Two majorities of the same group always share a member. This member knows the entry and refuses to vote for anybody who does not. So a decided entry survives every change of leader."),
      text("Our version leaves out much: real messages, time limits, storing term and vote on the disk before answering, and a careful rule about when entries of an earlier term count as decided. Never use such a program for real work. Use a tested library or service."),
      heading("Compare it with two-phase commit"),
      list(
        "There, all must say yes. Here, a majority is enough, so one dead machine stops nobody.",
        "There, the coordinator is given. Here, a new leader can be elected at any time.",
        "There, a participant in doubt must wait. Here, the new leader puts the others right.",
      ),
      heading("What it costs"),
      list(
        "Every write waits for the quicker half of the other machines.",
        "Three machines survive one failure, five survive two. Four are no better than three.",
        "If a majority is missing, nothing is decided any more. This is on purpose, because otherwise two halves could decide differently.",
        "If time limits are too short for the network, the machines are busy with elections instead of work.",
      ),
      text("Therefore, people do not send all their data through such a log. Small and important things go there: who leads, who is alive, which machine holds which part of the data. Services such as etcd and ZooKeeper offer this. The large data follows the leader that was chosen there."),
      note("Agreement, a common log, a lock, and unique names are the same problem. If you have solved one of them, you can build the others from it."),
    ],
    check: {
      question: "Entry `x=2` is stored only on the old leader when it dies. What happens to it?",
      options: ["The new leader fetches it from the old one", "It may be thrown away, because no majority had it and nobody had a confirmation", "It is executed twice", "All machines stop until the old leader is back"],
      answer: 1,
      why: "Only entries on a majority are decided. Anything else may survive or disappear, depending on who becomes leader.",
    },
  },
  {
    slug: "joining-files-larger-than-memory",
    title: "Joining files larger than memory",
    summary: "Sort a file in pieces, join two files in one pass, split a hot key over ten workers, and publish a result so that you can take it back.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A nightly job has to answer: how many minutes were our rental bikes ridden, per town? The rides are in one file, the towns of the bikes in another, and both could be larger than memory. A batch job reads complete inputs that no longer change and writes a complete output. You will build the methods that all large batch systems use, on one machine."),
      heading("Two files"),
      code("batch.py, part 1: 600,000 rides and 39,999 bikes", `
import collections, heapq, os, random, time
random.seed(8)
with open("rides.txt", "w") as f:                       # bike, minutes
    for _ in range(600_000):
        bike = 1 if random.random() < 0.3 else random.randrange(2, 40_000)
        f.write(f"{bike:06} {random.randrange(5, 90)}\\n")
with open("bikes.txt", "w") as f:                       # bike, town
    ids = list(range(1, 40_000)); random.shuffle(ids)
    for b in ids: f.write(f"{b:06} town{b % 9}\\n")`),
      text("Bike 1 is special. It gets 30 percent of all rides."),
      text("A tempting solution: for each ride, ask the bike database for the town. This would be 600,000 questions through a network, and it would slow the database down for its real users. Also, the answers could change during the job, so a repeated job would give another result. It is better to take a copy of the bike table as a file and to join file with file."),
      heading("Sorting without enough memory"),
      text("Read as much as fits, sort it, write it out as a piece. At the end, merge all pieces. This is called external sorting, and the command `sort` in Linux works in the same way."),
      code("Part 2: sort in pieces of 100,000 lines", `
def sort_file(name, out, limit=100_000):
    parts = []
    with open(name) as f:
        while piece := [line for _, line in zip(range(limit), f)]:
            parts.append(f"{out}.{len(parts)}")
            with open(parts[-1], "w") as p: p.writelines(sorted(piece))
    files = [open(p) for p in parts]
    with open(out, "w") as o: o.writelines(heapq.merge(*files))
    for f, p in zip(files, parts): f.close(); os.remove(p)
    return len(parts)
print("sorted pieces:",
      sort_file("rides.txt", "rides.sorted"), sort_file("bikes.txt", "bikes.sorted"))`),
      text("The rides became 6 pieces and the bikes 1. `heapq.merge` holds only one line of each piece in memory. The numbers were written with leading zeros, so that the order as text is the same as the order as numbers."),
      heading("Two ways to join"),
      code("Part 3: merge join and hash join", `
def merge_join():
    minutes = collections.Counter()
    with open("bikes.sorted") as bikes, open("rides.sorted") as rides:
        bike, town = next(bikes).split()
        for line in rides:
            key, m = line.split()
            while bike < key: bike, town = next(bikes).split()     # both only go forward
            if bike == key: minutes[town] += int(m)
    return minutes
def hash_join():
    town = dict(line.split() for line in open("bikes.txt"))        # the small side in memory
    minutes = collections.Counter()
    for line in open("rides.txt"):
        key, m = line.split()
        if key in town: minutes[town[key]] += int(m)
    return minutes
for join in (merge_join, hash_join):
    t = time.perf_counter(); r = join()
    print(join.__name__, f"{time.perf_counter() - t:.2f} s", r.most_common(2))
print("same:", merge_join() == hash_join())`),
      code("Output", `
merge_join 0.15 s [('town1', 10655354), ('town3', 2211926)]
hash_join 0.19 s [('town1', 10655354), ('town3', 2211926)]
same: True`),
      list(
        "Merge join: both files are sorted by bike. The program goes through both like a zip and never back. It needs almost no memory, but sorting comes before it, and this time is not in the 0.15 seconds.",
        "Hash join: the small file goes into a dictionary in memory, and the large one is read once in any order. No sorting is needed. This works only if the small side fits into memory.",
      ),
      text("With many machines, the same two ways exist. For the first, each record is sent to a worker that is chosen by the hash of its key, and is sorted there. So all rides of a bike meet their bike on the same worker. This sending and sorting is called the shuffle, and it is the most expensive step. For the second, each worker gets the complete small table. This is called a broadcast join."),
      heading("The one bike that is too popular"),
      text("Let ten workers share the rides by bike number:"),
      code("Part 4: how much does the busiest worker get?", `
def load(place):
    c = collections.Counter(place(int(l[:6])) for l in open("rides.txt")); return max(c.values())
print("busiest of 10 workers, plain:   ", load(lambda b: b % 10))
print("busiest of 10 workers, hot split:",
      load(lambda b: random.randrange(10) if b == 1 else b % 10))`),
      text("It printed 221,850 for the plain way and 60,274 for the split. With ten workers, a fair share is 60,000. In the plain way, nine workers are finished early and wait for the tenth, and the whole job takes almost four times as long as necessary. This is called skew."),
      text("If rides of bike 1 go to any of the ten workers, each of them needs the record of bike 1. So this one record from the small side is copied to all ten. For sums, there is another way without a join: add up in two stages."),
      code("Part 5: part sums first", `
first = [collections.Counter() for _ in range(10)]
for line in open("rides.txt"):
    b, m = line.split(); first[random.randrange(10)][b] += int(m)      # stage 1: anywhere
final = collections.Counter()
for part in first: final.update(part)                                  # stage 2: few numbers left
print("bike 1:", final["000001"], "minutes from", sum("000001" in p for p in first), "part sums")`),
      code("Output", `
bike 1: 8447138 minutes from 10 part sums`),
      text("The first stage makes 10 small numbers out of about 180,000 rides, and the second adds these up. It works for sums, counts, minimum and maximum. It does not work directly for the median, as you saw in the lesson about percentiles."),
      heading("The output: complete, or not at all"),
      text("A job may fail in the middle, or run twice. If it writes single results into a live database as it goes, users see half of the new and half of the old, and the database is overloaded. Better: write a new file next to the old one, and switch to it at the end in one step."),
      code("Part 6: publish, notice a mistake, go back", `
def publish(result):
    new = "result-" + str(time.time_ns())
    with open(new, "w") as f:
        for town, m in sorted(result.items()): f.write(f"{town} {m}\\n")
        f.flush(); os.fsync(f.fileno())
    if os.path.lexists("next"): os.remove("next")
    os.symlink(new, "next"); os.replace("next", "current")             # one atomic step
    return new
old = publish(merge_join()); new = publish(collections.Counter(town0=1))     # a wrong run
print("live:", open("current").readline().strip())
os.symlink(old, "next"); os.replace("next", "current")
print("back:", open("current").readline().strip())`),
      code("Output", `
live: town0 1
back: town0 2181254`),
      text("A wrong run was live for a moment, and one switch brought back the good result. This is the great comfort of batch jobs: the input was not touched, so you can repair the program and run it again. An error by a person, the most frequent kind, becomes cheap. Compare it with a program that has changed a million rows in place."),
      text("Two rules keep this comfort:"),
      list(
        "Never change the input.",
        "The same input must give the same output. Avoid the present time, random numbers and data from live systems. Our worker choice with `random` is allowed, because the sums do not depend on it.",
      ),
      heading("When machines disappear"),
      text("In large clusters, a task is often stopped because more important work needs the place. Suppose the chance is 5 percent for each task in an hour, and your job consists of 100 tasks of 10 minutes each. The chance that at least one is stopped is about 57 percent. So a system that starts the whole job again after every loss would hardly ever finish. It must be able to repeat single tasks. Some systems write every step to disk for this. Newer ones keep results in memory and calculate only the missing part again from its inputs."),
      note("Choose the join by a question: does one side fit into memory? If yes, hash. If no, sort and merge, or cut both sides into parts by the same key until one part fits."),
    ],
    check: {
      question: "Both files are already sorted by bike number, and neither fits into memory. Which join fits best?",
      options: ["A hash join with the larger file in memory", "One question to the database for each ride", "A merge join", "None, one file must be made smaller first"],
      answer: 2,
      why: "The expensive part, sorting, is already done. A merge join reads both files once and needs almost no memory.",
    },
  },
  {
    slug: "two-writes-or-one-log",
    title: "Two writes or one log",
    summary: "Show how a database and a search index drift apart, build an index that follows a log, and count events in the right minute.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Most systems keep the same facts in several places: a database, a search index, a cache, a report. How do they stay equal? In this lesson you first do it in the obvious, wrong way, and then with a log."),
      heading("The obvious way"),
      text("The program saves the new text into the database and then into the search index. Two people change the same text at the same moment, through two copies of the program."),
      code("streams.py, part 1: mix the steps of two programs", `
import random
random.seed(6)
def dual_writes(n):
    wrong = 0
    for _ in range(n):
        steps = [("app1", "db"), ("app1", "search"), ("app2", "db"), ("app2", "search")]
        order = []                      # mix the two programs, each keeps its own order
        a, b = steps[:2], steps[2:]
        while a or b: order.append((a if a and (not b or random.random() < 0.5) else b).pop(0))
        store = {}
        for app, where in order: store[where] = app
        wrong += store["db"] != store["search"]
    return wrong / n
print(f"two writers at the same moment: {dual_writes(10_000):.0%} end different")`),
      text("It printed `two writers at the same moment: 25% end different`. For example: program 1 writes to the database, program 2 writes to the database and to the index, and then program 1 writes to the index. Now the database holds the text of program 2, and the index holds the text of program 1. No step failed. No log shows an error. They remain different until somebody changes the text again."),
      text("And this is only half of the danger. The program can also crash between the two writes."),
      heading("One log, and followers"),
      text("The cure: write to one place only. This place decides the order. Everybody else reads its changes in this order. Reading a database's changes in this way is called change data capture."),
      code("Part 2: a table with a log, and a search index that follows", `
class Table:
    def __init__(self): self.rows, self.log = {}, []
    def put(self, key, value): self.rows[key] = value; self.log.append((key, value))
    def delete(self, key): self.rows.pop(key, None); self.log.append((key, None))
class Search:                           # word -> ids, built only from the change log
    def __init__(self): self.at, self.docs, self.words = 0, {}, {}
    def start_from(self, rows, position):
        for k, v in rows.items(): self.change(k, v)
        self.at = position
    def change(self, key, value):
        for w in (self.docs.pop(key, None) or "").split(): self.words[w].discard(key)
        if value is not None:
            self.docs[key] = value
            for w in value.split(): self.words.setdefault(w, set()).add(key)
    def follow(self, log):
        for key, value in log[self.at:]: self.change(key, value); self.at += 1
t = Table(); t.put(1, "red tent"); t.put(2, "blue tent")
photo, position = dict(t.rows), len(t.log)              # a snapshot AND its place in the log
t.put(2, "blue boat"); t.delete(1); t.put(3, "red boat")
s = Search(); s.start_from(photo, position); s.follow(t.log)
print({w: sorted(k) for w, k in sorted(s.words.items())}, "| behind:", len(t.log) - s.at)`),
      code("Output", `
{'blue': [2], 'boat': [2, 3], 'red': [3], 'tent': []} | behind: 0`),
      text("Three details decide whether this works."),
      list(
        "A new follower begins with a complete copy, the snapshot. The snapshot must know its place in the log, here `position`. If you begin to follow too late, changes are missing. If you begin too early, old changes come again.",
        "A deletion must be in the log as an entry of its own, here with the value `None`.",
        "The follower stores its place `at` together with its data. After a crash, it goes on from there.",
      ),
      text("Do you recognize it? A follower of a database is made in exactly the same way. So is an index: the database copies the table, then catches up with what was changed meanwhile. A search index beside the database is an index too, only in another program."),
      text("If you want to change the index, build a second one from the log next to the first. Compare them, let a few users try the new one, and then switch over. At any time, you can go back."),
      text("The price: the index is a moment behind. If a person must see their own change at once, show it from the program's own knowledge."),
      heading("In which minute did it happen?"),
      text("A stream is a list of events that never ends. We want to know how many events happened in each minute. Two events per second come from phones, most arrive after about two seconds, and 3 in 100 stay in a tunnel for 25 seconds."),
      code("Part 3: count by arrival or by event", `
events = []                             # (when it happened, when it arrived), in seconds
for n in range(600):
    delay = random.expovariate(1 / 2) + (25 if random.random() < 0.03 else 0)
    events.append((n * 0.5, n * 0.5 + delay))
events.sort(key=lambda e: e[1])
def by_arrival():
    c = {}
    for happened, arrived in events: c[int(arrived // 60)] = c.get(int(arrived // 60), 0) + 1
    return c
def by_event(patience):                 # watermark = newest event time seen - patience
    open_, done, newest, late = {}, {}, 0, 0
    for happened, arrived in events:
        w = int(happened // 60)
        if w in done: late += 1
        else: open_[w] = open_.get(w, 0) + 1
        newest = max(newest, happened)
        for x in [x for x in open_ if (x + 1) * 60 <= newest - patience]: done[x] = open_.pop(x)
    done.update(open_)
    return done, late
print("by arrival:         ", by_arrival())
for p in (0, 10, 30): print(f"by event, wait {p:2} s:", *by_event(p))`),
      code("Output", `
by arrival:          {0: 116, 1: 118, 2: 120, 3: 120, 4: 121, 5: 5}
by event, wait  0 s: {0: 118, 1: 115, 2: 119, 3: 117, 4: 120} 11
by event, wait 10 s: {0: 119, 1: 120, 2: 120, 3: 118, 4: 120} 3
by event, wait 30 s: {0: 120, 1: 120, 2: 120, 3: 120, 4: 120} 0`),
      text("The truth is 120 in each of five minutes. Counting by arrival is wrong, and it even invents a sixth minute. Imagine that the program is stopped for ten minutes for an update: counting by arrival would then show a gap and after it a huge peak, although the users behaved as always."),
      text("Counting by event time raises a question: when is a minute complete? You never know. So the program makes an assumption: \"Nothing older than the newest event minus the waiting time will come.\" This limit is called a watermark. The last number in each line is the count of events that came too late. Waiting for 30 seconds lost nothing, but every result came half a minute later. You choose between quick and complete. In both cases, count the late ones, so that you notice when they become more."),
      text("The clock of a phone may be wrong. Let the phone send two times: when it happened, and when it was sent. The server notes the arrival. The difference between sending and arrival shows roughly how wrong the clock is."),
      heading("Joining with something that changes"),
      text("Clicks on adverts are paid. The rate was 10 percent and rose to 20 percent at time 50."),
      code("Part 4: which rate is valid?", `
rates, clicks = [(0, 0.10), (50, 0.20)], [(10, "a", 100), (49, "b", 100), (51, "c", 100)]
def rate_at(time): return [r for t, r in rates if t <= time][-1]
print("with the rate of today:  ", [round(p * rates[-1][1]) for _, _, p in clicks])
print("with the rate of its time:", [round(p * rate_at(t)) for t, _, p in clicks])`),
      code("Output", `
with the rate of today:   [20, 20, 20]
with the rate of its time: [10, 10, 20]`),
      text("If you calculate again next month with the rate of that day, you get other numbers, and nobody can explain the difference. So keep each version of the rate with the time from which it is valid, or store the rate that was used in the event itself."),
      heading("What if one program does everything twice?"),
      text("Such a follower may crash after its work and before it has noted its place. Then it repeats some entries. This does no harm if repeating changes nothing: \"the text of 2 is now blue boat\" can be written ten times. \"Add 1 to the counter\" cannot. For counters, store the place in the log in the same transaction as the counter. When an entry comes with a place that you have already passed, skip it."),
      note("Ask for each piece of data: is it the original, or can it be calculated from something else? The original needs protection. The rest needs a recipe."),
    ],
    check: {
      question: "The search index was built from a snapshot of 12:00, but follows the log only from 12:05. What is the result?",
      options: ["The index is only slower", "Changes between 12:00 and 12:05 are missing for ever, without an error", "All entries appear twice", "The database repeats the changes by itself"],
      answer: 1,
      why: "The follower must begin exactly at the place in the log that belongs to the snapshot.",
    },
  },
  {
    slug: "money-without-a-common-transaction",
    title: "Moving money without a common transaction",
    summary: "Move money between two partitions with one log and one id for each request, survive repeated messages, and let an audit find a broken number.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The accounts of Ana and Ben are on one machine, those of Cid and Dia on another. How do you move money from one side to the other without the blocking of a two-phase commit, and without losing or doubling a coin? You need three things: a log, one number for each request, and an audit."),
      heading("The problem that nobody can switch off"),
      text("Ana presses \"send 20 coins\". The phone waits, and no answer comes. Was the order lost, or only the answer? Ana presses again. If the system now sends 40, nobody can blame Ana."),
      text("Many people think that the network prevents this. TCP does remove doubled packets, but only within one connection. The second press is a new connection. A database transaction does not help either: both orders are complete and correct transactions. Only something that goes from one end to the other can help: a number that the phone creates when the form is opened, and that every step passes on to the last one. This idea is known as the end-to-end argument. Lower layers can make mistakes rarer, but only the ends can rule them out."),
      code("The simplest use, within one database", `
create table request (id uuid primary key, account text, amount int);
-- in one transaction: first this line, then the change of the balance
insert into request values ('0b3f...', 'ana', 20);`),
      text("If the same number comes a second time, the primary key refuses it, and the whole transaction is rolled back."),
      heading("Two machines, one order"),
      text("Now the money goes to another machine. The trick is to cut the work into two steps, each of which touches only one partition:"),
      list(
        "The left partition reads the order \"r7: 20 from Ana to Cid\". It checks the balance, takes 20 away, and writes a new message \"r7/in: 20 for Cid\" into the log. All this is one local transaction.",
        "The right partition reads this message and adds 20 to Cid.",
      ),
      code("transfer.py, part 1: a network that repeats messages", `
import collections, hashlib, json, random
random.seed(9)
def deliver(messages):                  # a network that repeats some messages
    for m in messages:
        yield m
        while random.random() < 0.3: yield m`),
      code("Part 2: one partition", `
class Partition:                        # one thread, one log, accounts of one group
    def __init__(self, accounts): self.money, self.done = dict(accounts), set()
    def apply(self, op):
        if op["id"] in self.done: return []             # seen before: no effect
        self.done.add(op["id"])                         # same transaction as the change
        out = []
        if op["kind"] == "ask":
            if self.money[op["from"]] < op["sum"]: return []
            self.money[op["from"]] -= op["sum"]
            out = [{"id": op["id"] + "/in", "kind": "in", "to": op["to"], "sum": op["sum"]}]
        elif op["kind"] == "in": self.money[op["to"]] += op["sum"]
        return out
left  = Partition({"ana": 100, "ben": 100})
right = Partition({"cid": 100, "dia": 100})`),
      text("Each partition works on its messages one after another on one thread. So two orders cannot both spend the last coin. The set `done` holds the numbers that have already been worked on. In a real system, it is a table in the same database as the money, and both are changed in the same transaction."),
      code("Part 3: 50 orders, many of them repeated", `
asks = [{"id": f"r{n}", "kind": "ask", "from": random.choice(["ana", "ben"]),
         "to": random.choice(["cid", "dia"]), "sum": random.randrange(1, 30)} for n in range(50)]
arrived, between = 0, collections.deque()
for op in deliver(asks):
    arrived += 1; between.extend(left.apply(op))
print("asked 50, arrived", arrived, "| on the way:", len(between), "credits,",
      sum(o["sum"] for o in between), "coins")
print("before:", sum(left.money.values()) + sum(right.money.values()))
for op in deliver(between): right.apply(op)
print("after: ", sum(left.money.values()) + sum(right.money.values()), left.money, right.money)`),
      code("Output", `
asked 50, arrived 69 | on the way: 18 credits, 198 coins
before: 202
after:  400 {'ana': 1, 'ben': 1} {'cid': 198, 'dia': 200}`),
      text("50 orders arrived 69 times. The balances allowed only 18 of them. At the end, there are 400 coins, as at the beginning."),
      text("But in the middle, the accounts held only 202 coins together. 198 were on the way, taken away on the left and not yet added on the right. Is this a mistake? No. Nothing is lost, because the messages are safe in the log. But a report that adds up the accounts at this moment must also count the money that is on the way."),
      text("The new number `r7/in` is made from the old one. If the left side repeats its step after a crash, it produces the same number again, and the right side recognizes it. A random number would be wrong here."),
      heading("Late is not the same as wrong"),
      text("Two different promises hide in the word \"consistent\":"),
      list(
        "Timely: you see the newest state. If this is broken, waiting helps.",
        "Whole: nothing is missing, nothing is double, the totals are right. If this is broken, no waiting helps.",
      ),
      text("A bank statement that lacks today's payment is normal. A statement whose lines do not add up is a scandal. Our transfer gives up the first for a moment and never the second. Two-phase commit protects both, and makes everybody wait for it."),
      heading("Rules that may be broken for a moment"),
      text("Two people buy the last lamp at the same time, each on another machine. Must this be prevented? Often there is already a procedure for it: the shop apologises, refunds, and offers another lamp. It needs this anyway, because a lamp can fall from the shelf. Then the check may come after the purchase. Count how often it happens and what each apology costs. If apologies are cheaper than waiting, let the system go on. For things that cannot be repaired, such as a published secret, check before."),
      heading("Trust, and count"),
      text("Programs have bugs, and disks and memory sometimes flip a bit without any message. So check your data as if it were somebody else's. Two tools are simple."),
      text("First, seal the list of orders. Each seal is calculated from the entry and from the seal before it."),
      code("Part 4: a chain of seals", `
def link(before, event):
    text = before + json.dumps(event, sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()
def chain(events):
    seal, out = "", []
    for e in events: seal = link(seal, e); out.append((e, seal))
    return out
def check(book):
    seal = ""
    for n, (e, written) in enumerate(book):
        seal = link(seal, e)
        if seal != written: return f"entry {n} does not fit"
    return "all fit"
book = chain(asks); print("chain:", check(book))
book[17] = ({**book[17][0], "sum": 1}, book[17][1]); print("chain:", check(book))`),
      text("Somebody changed the sum in entry 17, and the check reported `entry 17 does not fit`. Whoever wants to hide a change must calculate all later seals anew. If you regularly store the last seal in another place, this is noticed, too. The chain shows that nothing was changed later. It does not show that the entry was right in the first place."),
      text("Second, calculate the state again from the beginning, and compare."),
      code("Part 5: an audit by repetition", `
def replay(ops):
    p = Partition({"ana": 100, "ben": 100})
    for op in ops: p.apply(op)
    return p.money
left.money["ben"] += 5                  # a bug or a bit flip
again = replay(asks)
print("audit:", {k: (left.money[k], again[k]) for k in again if left.money[k] != again[k]})`),
      code("Output", `
audit: {'ben': (6, 1)}`),
      text("Ben's account shows 6, but the orders result in 1. This is only possible because the orders were stored and the calculation depends on nothing else. If you store only balances, you may notice that a total is wrong, but you cannot find out which one is right."),
      text("The same thinking applies to backups. A backup that has never been restored is a hope."),
      note("Carry one number from the button to the last database. This is less work than any clever protocol, and it protects from more."),
    ],
    check: {
      question: "Why does the right partition need the check for repeated numbers, although the left one already has it?",
      options: ["The left one checks only the balance", "The two partitions use different clocks", "The message between them can also arrive twice, for example if the left side repeats a step after a crash", "The right one does not trust the user"],
      answer: 2,
      why: "Each step that changes something can receive its message again, so each one must recognize it.",
    },
  },
  {
    slug: "people-behind-the-rows",
    title: "The people behind the rows",
    summary: "Watch a fair-looking rule make people unequal, test errors for each group, and design systems that can forget.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Most rows in your tables stand for a person. The techniques of this course can help these people or harm them. This is not only a question for lawyers, because many decisions are made in a table design or in a rule that you write. This lesson makes three of them measurable."),
      heading("A rule that proves itself right"),
      text("A bank gives loans if a score is at least 50. Two parts of a town, hill and dale, have the same kind of people. But old files treated dale unfairly, so its people start 6 points lower on average. Whoever gets a loan and pays it back rises. Whoever is refused falls a little, since they cannot show anything."),
      code("people.py, part 1: twenty years with one rule", `
import random
random.seed(10)
def town(rule, years=20, people=4000):
    folk = []
    for n in range(people):             # equal people, but the old files were unfair to dale
        area = "hill" if n % 2 else "dale"
        folk.append([area, random.gauss(50 if area == "hill" else 44, 10)])
    def mean(area): return sum(s for a, s in folk if a == area) / (people / 2)
    gap, refused, back = mean("hill") - mean("dale"), None, set()
    for year in range(years):
        yes = {i for i, (a, score) in enumerate(folk) if rule(score)}
        if refused is None: refused = set(range(people)) - yes
        back |= refused & yes
        for i, p in enumerate(folk):    # a loan paid back helps the score, a no hurts it
            p[1] = max(0, min(100, p[1] + (random.gauss(3, 4) if i in yes else -2)))
    return gap, mean("hill") - mean("dale"), len(back) / len(refused)
def show(name, rule):
    a, b, back = town(rule)
    print(f"{name:17} gap {a:.0f} -> {b:.0f} points,",
          f"refused at first and later accepted: {back:.0%}")
show("score only", lambda score: score >= 50)
show("5% second chance", lambda score: score >= 50 or random.random() < 0.05)`),
      code("Output", `
score only        gap 6 -> 23 points, refused at first and later accepted: 0%
5% second chance  gap 6 -> 20 points, refused at first and later accepted: 63%`),
      text("This is an invented model with invented numbers, but it shows a mechanism that is real. The rule never asks where somebody lives. Even so, the gap between the two parts grows from 6 to 23 points, and nobody who was refused in the first year is ever accepted. The bank looks at its data and sees: \"People with a low score never became good customers.\" Of course, because they never got the chance. This is called a feedback loop: the result of a decision becomes the input of the next one."),
      text("In the second line, 5 percent of the refused get a loan anyway, at random. It costs the bank a little. In return, 63 percent of the first refused people were accepted at some time, and the bank learns whether its rule is right. The gap still grows, so chance alone does not repair an old injustice."),
      text("Think about the whole system, including the people in it. Ask: whom does it make stronger, and whom weaker?"),
      heading("81 percent correct, for whom?"),
      code("Part 2: count mistakes for each group", `
def rates(cases):                       # (group, said no, would have paid back)
    for g in ("hill", "dale"):
        good = [no for group, no, ok in cases if group == g and ok]
        print(f"  {g}: {sum(good)} of {len(good)} good customers refused",
              f"= {sum(good) / len(good):.0%}")
cases = ([("hill", False, True)] * 90 + [("hill", True, True)] * 10 + [("hill", True, False)] * 20 +
         [("dale", False, True)] * 42 + [("dale", True, True)] * 28 + [("dale", True, False)] * 10)
right = sum(no != ok for _, no, ok in cases)
print(f"decisions correct: {right} of {len(cases)} = {right/len(cases):.0%}"); rates(cases)`),
      code("Output", `
decisions correct: 162 of 200 = 81%
  hill: 10 of 100 good customers refused = 10%
  dale: 28 of 70 good customers refused = 40%`),
      text("One total number hid that good customers from dale were refused four times as often. So always count errors for each group, and each kind of error by itself. You cannot do this if you do not know the groups. Leaving out a column such as origin does not make a model fair. The postcode, the first name or the shopping times often say almost the same."),
      text("A prediction is about many people and never certain for one. \"People like you often do not pay\" is not a statement about you. Everybody who is refused should therefore learn the reason, be able to correct wrong data, and reach a person who can decide differently. In the European Union, the General Data Protection Regulation gives people rights in connection with decisions made only by machines. There is also a law for artificial intelligence, the AI Act, with special duties for areas such as loans and jobs. These duties were postponed in 2026 and are now planned to begin in December 2027, so ask your legal department about the present state."),
      text("Technically, you need: the version of the model, the input data and the reason for every decision, stored so that you can calculate it again."),
      heading("Would you still build it under another name?"),
      text("A simple test for plans: replace the word \"data\" with \"surveillance\". \"We collect surveillance about our users in real time and keep it in our surveillance warehouse.\" If the sentence sounds bad, think again."),
      list(
        "Did people really have a choice? If everybody in a school class uses a service, \"then do not use it\" is no choice.",
        "Do they understand what they agreed to? Long texts that nobody reads are not real consent.",
        "Does it also concern people who never agreed, such as contacts in an address book?",
      ),
      text("Privacy does not mean that everything is secret. It means that each person decides what to show to whom."),
      heading("Data as a danger"),
      text("Data has value, but it is also like a dangerous material in the cellar. It can be stolen, a colleague can misuse it, the company can be sold together with its data, and a future government may demand it. What you have not collected cannot leak. So write down the purpose for each column, and delete it when the purpose has ended."),
      text("Often a coarser value is enough:"),
      code("Part 3: who stands alone in the crowd?", `
people = [("1984", "F", "4021"), ("1981", "M", "4022"), ("1988", "F", "4021"),
          ("1971", "F", "4035"), ("1973", "M", "4031"), ("1979", "F", "4035")]
from collections import Counter
def alone(rows): return sum(n == 1 for n in Counter(rows).values())
print("alone in their group:", alone(people), "->", 
      alone([(year[:3] + "x", area[:3] + "x") for year, _, area in people]))`),
      text("It printed `alone in their group: 6 -> 0`. With birth year, sex and postcode, each of the six people was unique, although no name was stored. With the decade and a larger area, nobody was. Do not rely on this alone. If somebody combines it with a second list, people can often be found again."),
      heading("How can a log forget?"),
      text("Several lessons praised logs that are never changed. But a person has the right to be deleted. How does this fit together? One way: encrypt the entries of each person with a key of their own, and keep the keys in a small table that can be changed."),
      code("Part 4: forget the key (pip install cryptography)", `
from cryptography.fernet import Fernet, InvalidToken
keys, log = {}, []                      # keys: a small table; log: never changed, many copies
def note(person, text):
    key = keys.setdefault(person, Fernet.generate_key())
    log.append((person, Fernet(key).encrypt(text.encode())))
def read():
    for person, secret in log:
        yield (person, Fernet(keys[person]).decrypt(secret).decode()) if person in keys \\
              else (person, "(forgotten)")
note("p1", "bought insulin"); note("p2", "bought bread"); note("p1", "moved to Bergen")
print(list(read()))
del keys["p1"]                          # "please delete my data"
print(list(read()))`),
      code("Output", `
[('p1', 'bought insulin'), ('p2', 'bought bread'), ('p1', 'moved to Bergen')]
[('p1', '(forgotten)'), ('p2', 'bought bread'), ('p1', '(forgotten)')]`),
      text("The log with all its copies and backups stayed untouched, and still the entries of p1 cannot be read any more. The table of keys must itself be well protected, and old backups of it must also disappear after a short time. Do not forget everything that was calculated from the data: search indexes, reports, caches, trained models. A list of what is derived from what, which you need for operation anyway, helps here, too."),
      heading("A short list for each project"),
      list(
        "Which columns are about people, and for which purpose?",
        "When is each of them deleted, and who checks it?",
        "Who is harmed if the rule is wrong, and how does this person object?",
        "Could I explain this use to the person, face to face?",
      ),
      note("Technology has no opinion, but every default value is a decision that somebody has made. Here, it is you."),
    ],
    check: {
      question: "A bank removes the column \"origin\" from its data. Is the model now fair?",
      options: ["Yes, it cannot know the origin any more", "Yes, if the total accuracy stays the same", "No, because models need all columns", "Not necessarily, because other columns such as the postcode can stand for it, so you must count errors for each group"],
      answer: 3,
      why: "Related columns carry the same information. Only the results, separated by group, show whether people are treated differently.",
    },
  },
];
