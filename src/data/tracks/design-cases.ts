import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { designCasesDetail } from "./detail/design-cases";

export const designCases: Track = {
  id: "design-cases",
  title: "System design cases",
  description: "Complete design exercises, from a rate limiter to a file drive, first in short and then in detail, with numbers and trade-offs.",
  lessons: [
    {
      slug: "estimates-and-a-rate-limiter",
      title: "Estimates and a rate limiter",
      summary: "Estimate load in your head, then design a limiter with five algorithms and a counter that many servers share.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("A design discussion needs numbers, but only rough ones. Being right within a factor of two is enough to see whether one machine will do or a hundred."),
        heading("Numbers to know"),
        code("Rough values", `
one day              = 86,400 s, about 100,000 s
1 million per day    = about 12 per second
peak                 = 2 to 5 times the average
memory read          about 100 ns
SSD read             about 100 us
within a data centre about 0.5 ms there and back
between continents   about 150 ms there and back
KB, MB, GB, TB, PB   = 10^3, 10^6, 10^9, 10^12, 10^15 bytes`),
        code("Example: a photo service", `
10 million users a day, each uploads 1 photo in 10 days, 2 MB each
writes : 1,000,000 a day      = 12 per second, peak about 50
storage: 1,000,000 x 2 MB     = 2 TB a day, about 730 TB a year
with 3 copies                 = about 2.2 PB a year`),
        text("Round freely, write the units, and say your assumptions aloud."),
        heading("The task: limit requests"),
        text("A rate limiter protects a service from too many requests, by accident or on purpose, and keeps costs down. Ask first: limit by user, address or key? One rule or many? Must the client be told? What if the limiter itself fails?"),
        heading("Five algorithms"),
        list(
          "Token bucket: tokens drip in at a fixed rate, each request takes one, and a full bucket allows a short burst. Little memory. The usual choice.",
          "Leaking bucket: requests wait in a queue and leave at a steady pace. Smooth, but a burst makes new ones wait.",
          "Fixed window: count per minute. Simple. At the border of two minutes, twice the limit can pass.",
          "Sliding log: store the time of each request. Exact, and it needs the most memory.",
          "Sliding counter: weigh the previous window by the part that still counts. Nearly exact and small.",
        ),
        code("A token bucket", `
final class Bucket {
    private final double capacity, perSecond;
    private double tokens;
    private long last = System.nanoTime();
    Bucket(double capacity, double perSecond) {
        this.capacity = tokens = capacity;
        this.perSecond = perSecond;
    }
    synchronized boolean tryTake() {
        long now = System.nanoTime();
        tokens = Math.min(capacity, tokens + (now - last) / 1e9 * perSecond);
        last = now;
        if (tokens < 1) return false;
        tokens--;
        return true;
    }
}`),
        heading("Many servers"),
        text("If each server counts alone, the real limit is multiplied. Keep the counters in a shared store such as Redis. Reading, adding and writing must be one step, or two requests both see the last free place. A small script inside Redis does this. Let old counters expire by themselves."),
        heading("What the client sees"),
        code("A clear refusal", `
HTTP/1.1 429 Too Many Requests
Retry-After: 12`),
        list(
          "Put the limiter in the gateway, so that every service has it.",
          "If the store is down, usually let requests through, and raise an alarm. For login attempts, refuse.",
          "In several regions, count locally and compare from time to time. A little too much is acceptable.",
          "Measure how many are refused. A rule that hits honest customers is wrong.",
        ),
      ],
      check: {
        question: "What is the weakness of a fixed window?",
        options: ["It needs much memory", "Up to twice the limit can pass around the border", "It cannot run in Redis", "It never allows bursts"],
        answer: 1,
        why: "A full load at the end of one window and at the start of the next lie close together.",
      },
    },
    {
      slug: "keys-values-and-unique-ids",
      title: "A key-value store and unique ids",
      summary: "Place keys with consistent hashing, keep copies in agreement, detect failures, and create ids without a central counter.",
      level: "advanced",
      minutes: 10,
      body: [
        text("A key-value store has two functions, `put` and `get`. On one machine it is a hash map. The interesting part begins when the data is larger than one machine and must survive the loss of several."),
        heading("Where does a key live?"),
        text("Imagine a ring of numbers. Every server is placed on it by the hash of its name, and every key by its own hash. A key belongs to the first server clockwise. If a server joins or leaves, only the keys of its neighbour move, on average one part in as many as there are servers."),
        text("With few servers, the distances are uneven. So each server gets many places on the ring, called virtual nodes. A stronger machine gets more."),
        code("A ring in a sorted map", `
final class Ring {
    private final TreeMap<Long, String> places = new TreeMap<>();
    void add(String server, int copies) {
        for (int i = 0; i < copies; i++) places.put(hash(server + "#" + i), server);
    }
    String serverFor(String key) {              // the ring must not be empty
        var next = places.ceilingEntry(hash(key));
        return (next != null ? next : places.firstEntry()).getValue();
    }
    private static long hash(String text) {
        try {
            byte[] bytes = MessageDigest.getInstance("SHA-256").digest(text.getBytes(UTF_8));
            return ByteBuffer.wrap(bytes).getLong();
        } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
}`),
        heading("Copies"),
        text("Store each key on the next three different servers of the ring, in different buildings. Ask for `w` confirmations when writing and `r` answers when reading. With three copies, two and two overlap. If speed matters more, one is enough, and old values are possible."),
        text("Two writes at the same time leave two versions. Version vectors show whether one replaces the other. If not, keep both and merge at the next read."),
        heading("When servers fail"),
        steps(
          "Notice it: servers tell a few random others whom they have heard from. If nobody has heard from one for a while, it counts as down. This is a gossip protocol.",
          "Short failure: a neighbour takes the writes and hands them back later. This is hinted handoff.",
          "Long failure: compare the copies through a tree of hashes, a Merkle tree. Equal roots mean equal data, and otherwise you go down only where they differ. So only differences travel.",
        ),
        heading("On each server"),
        text("Writes go to a log and to memory, then to sorted files. Reads look in memory first, and Bloom filters say which files can be skipped."),
        heading("Unique ids"),
        text("A counter in one database is simple and becomes a bottleneck. Alternatives:"),
        list(
          "UUID: 128 random bits, no coordination. Long, and the common version 4 has no order. Version 7 begins with the time.",
          "Several databases that count in steps: 1, 3, 5 and 2, 4, 6. Hard to extend.",
          "A ticket service that gives out blocks of a thousand.",
          "A 64-bit number made of parts, as below. Small, sortable by time, no coordination.",
        ),
        code("64 bits", `
| 1 unused | 41 bits: ms since a chosen start | 10 bits: machine | 12 bits: counter |
41 bits of milliseconds = about 69 years
12 bits                 = 4,096 ids per ms and machine`),
        text("Machine numbers must be unique, and clocks may jump back. If that happens, wait until the old time is reached again. Ids that rise with time also reveal how many orders you have."),
      ],
      check: {
        question: "One of ten servers leaves a consistent hash ring. Roughly how many keys move?",
        options: ["All", "Half", "A tenth", "None"],
        answer: 2,
        why: "Only the keys of the missing server need a new home.",
      },
    },
    {
      slug: "a-web-crawler",
      title: "A web crawler",
      summary: "Collect a billion pages a month politely, without going in circles, and restart it after a failure.",
      level: "advanced",
      minutes: 7,
      body: [
        text("A crawler starts with some addresses, loads the pages, takes out the links and continues with them. Search engines, archives and price comparisons need one."),
        heading("Questions and numbers"),
        code("For one billion pages a month", `
1,000,000,000 / 30 days / 86,400 s  = about 400 pages per second, peak 800
500 KB per page                     = 500 TB per month`),
        text("Ask what it is for, whether pages must be loaded again when they change, how long they are kept, and what to do with copies of the same content."),
        heading("The path of an address"),
        steps(
          "Start addresses go into the frontier, the list of what to visit.",
          "A worker takes one, looks up the host in DNS and loads the page.",
          "The parser checks the page and takes out text and links.",
          "Is this content known already? Compare a fingerprint, not the whole text.",
          "Clean up the links: complete them, remove what does not matter, filter unwanted types.",
          "Is this address known already? A Bloom filter answers cheaply, and may very rarely skip a new page.",
          "New addresses go to the frontier.",
        ),
        text("The web is a graph. Going deep first can lose you in one site for ever, so a crawler goes broad."),
        heading("Politeness"),
        text("Without care, all workers ask the same server at once, which feels like an attack. Give each host its own queue, with one worker per queue and a pause between requests. Read `robots.txt`, the file in which a site states what may be crawled, and store it for a day. Give your crawler a name with a way to reach you."),
        heading("What comes first?"),
        text("A front row of queues sorts by importance, for example how many others link to a page and how often it changes. A back row sorts by host. Between them, a chooser prefers important addresses, but not always, so that the others get a turn."),
        text("The frontier holds hundreds of millions of addresses. Keep most on disk and only the next ones in memory."),
        heading("Traps"),
        list(
          "Endless calendars and addresses that grow longer and longer: limit the length and the number of pages per site.",
          "Slow servers: a short time limit.",
          "Pages that JavaScript builds: load these in a real browser, which costs far more, so only when needed.",
          "Slow DNS: keep answers in a cache of your own.",
          "Spam and copies with small differences: compare with a method that finds similar texts.",
        ),
        heading("Growing and surviving"),
        list(
          "Divide hosts among machines with consistent hashing, so that each host stays with one machine.",
          "Place workers near the servers they visit.",
          "Save the state regularly, so that a restart goes on where it stopped.",
          "One broken page must not stop the whole. Catch the error, note it and move on.",
          "Make steps pluggable: later someone wants pictures too.",
        ),
      ],
      check: {
        question: "Why does each host get its own queue?",
        options: ["To save memory", "So that one server is not flooded with requests", "To find duplicates", "Because of DNS"],
        answer: 1,
        why: "One worker with a pause per host keeps the load on that site small.",
      },
    },
    {
      slug: "a-news-feed-and-a-chat",
      title: "A news feed and a chat",
      summary: "Decide whether to prepare feeds when people write or when they read, and deliver messages to people who may be offline.",
      level: "advanced",
      minutes: 10,
      body: [
        text("Both systems bring something from one person to others. In a feed, seconds do not matter. In a chat, they do."),
        heading("The feed"),
        text("Two actions: publish a post, and read the newest posts of friends. Reading happens far more often."),
        list(
          "Prepare when writing: copy the post's id into the list of every friend. Reading is instant. Someone with ten million followers causes ten million writes, and inactive people get lists that nobody opens.",
          "Collect when reading: ask for the posts of all friends and sort. Nothing is wasted, and opening is slow.",
          "Both: prepare for normal people, and add the posts of very popular ones when reading.",
        ),
        steps(
          "The post is checked and stored in the database and the cache.",
          "A message goes into a queue.",
          "Workers fetch the friends, remove those who muted the author, and add the id to their lists.",
          "On opening, the service takes the ids, fetches posts and names from caches, and returns the finished feed.",
        ),
        text("Store only ids in the lists, and only the newest few hundred. Hardly anyone scrolls further. Pictures come from a content delivery network."),
        heading("The chat"),
        text("Ask: one to one or groups, how large, on several devices, how long is history kept, is it encrypted between the people? Say 50 million users a day, and groups up to 100."),
        text("With ordinary HTTP, the server cannot begin. The phone could ask every second, called polling, which is mostly useless. In long polling, the server holds the question until there is news. A WebSocket stays open in both directions and fits best."),
        heading("Who is connected where?"),
        text("Login, profiles and groups are ordinary services without state. Chat servers hold open connections. With 10 KB each, a million connections need about 10 GB, but nobody puts all on one machine. A directory gives a new client a suitable chat server and remembers it."),
        steps(
          "Asha sends a message to her chat server.",
          "It gets an id and is stored. Only then does Asha see \"sent\".",
          "It goes into the queue of the receiver.",
          "If Ravi is connected, his server delivers it. If not, a push notification goes out.",
          "Each of Ravi's devices remembers the last id it has seen, and asks for everything after it.",
        ),
        heading("Storing"),
        text("Messages are mostly new, seldom old, and read in order within one conversation. A store with the conversation as partition key and the message id as sort key fits. The id only has to rise within a conversation, so a counter per conversation is enough. Do not sort by time, because two messages can have the same."),
        text("For small groups, copy the message into each member's queue. For very large ones, store it once and let members read from there."),
        heading("Who is online?"),
        text("The app sends a sign of life every few seconds. If none arrives for half a minute, the person counts as offline. Without this delay, the display would flicker in every tunnel. Report changes only to people who are looking at it."),
        note("With end-to-end encryption, only the devices hold the keys. The server then cannot search or show previews. Name such consequences in an interview."),
      ],
      check: {
        question: "Someone has ten million followers. How should their posts reach the feeds?",
        options: ["Copy into every list at once", "Add them when followers read", "Send them by email", "Not at all"],
        answer: 1,
        why: "Millions of writes per post are avoided, and one more lookup while reading is cheap.",
      },
    },
    {
      slug: "search-suggestions",
      title: "Suggestions while you type",
      summary: "Return the five most popular completions within a tenth of a second, and keep them fresh without slowing down.",
      level: "advanced",
      minutes: 7,
      body: [
        text("You type \"tr\" and see \"train times\" and \"translate\". The answer must arrive before the next letter, so within about 100 milliseconds."),
        heading("Questions and numbers"),
        code("Every letter is a request", `
10 million users x 10 searches x 20 letters = 2 billion requests a day
                                            = about 23,000 per second, peak 50,000`),
        text("Ask how many suggestions are shown, whether they depend on the user, which languages there are and whether spelling is corrected."),
        heading("A tree of letters"),
        text("A trie is a tree in which each step adds a letter. All words that begin with \"tr\" hang below that node. To find the best, you would have to search the whole branch. So store the five best at every node beforehand. Then an answer takes only as many steps as there are letters."),
        code("Look up a prefix", `
final class Node {
    final Map<Character, Node> next = new HashMap<>();
    List<String> best = List.of();          // filled when the tree is built
}
List<String> suggest(Node root, String prefix) {
    Node node = root;
    for (char letter : prefix.toCharArray()) {
        node = node.next.get(letter);
        if (node == null) return List.of();
    }
    return node.best;
}`),
        text("Limit the prefix to about 50 letters. A simpler form with the same effect is a plain table: prefix as key, five suggestions as value."),
        heading("Building it"),
        steps(
          "Write each search to a log. One of a hundred is enough for popular words.",
          "Add up per word and week.",
          "Build a new tree from it, for example every night.",
          "Store it, load it into the cache servers, and switch over.",
        ),
        text("Updating the tree with every search would be too slow and hardly useful, because yesterday's favourites are mostly today's. For breaking news, add a small separate list of words that have risen in the last minutes, counted by a stream processor, and mix both."),
        heading("Serving it"),
        list(
          "Let the browser keep answers for an hour: `Cache-Control: private, max-age=3600`.",
          "Wait about 100 ms after a letter before asking. Fast typists save half of the requests.",
          "Discard answers that arrive after a newer question.",
        ),
        heading("Growing"),
        text("One tree fits in memory for a long time. After that, divide by the first letters. Do not give every letter one machine, because many more words begin with \"s\" than with \"x\". Look at real numbers and combine rare letters."),
        heading("What must not appear"),
        text("Remove hateful, dangerous and private suggestions with a filter in front of the cache, which works at once. The word then disappears from the data at the next build. A search that only one person made must never be suggested, because it might contain a name or a number."),
        note("For each language, build a separate tree. For several countries, compare popularity within the country."),
      ],
      check: {
        question: "Why are the best suggestions stored at every node?",
        options: ["To save memory", "So that no branch has to be searched while the user waits", "To correct spelling", "To support languages"],
        answer: 1,
        why: "It costs memory and turns a search through many words into a simple lookup.",
      },
    },
    {
      slug: "video-and-file-drive",
      title: "A video site and a file drive",
      summary: "Move large files in pieces, convert video in parallel, and keep files the same on many devices despite conflicts.",
      level: "advanced",
      minutes: 10,
      body: [
        text("Large files change the rules. They should not pass through your application servers, and a broken upload must not start again from zero."),
        heading("Uploading"),
        steps(
          "The client tells your service about the file: name, size, type.",
          "The service checks the rights and returns signed addresses that are valid for a short time.",
          "The client uploads pieces directly to object storage, several at once.",
          "Missing pieces are repeated, and the finished ones stay.",
          "The storage reports that it is complete, and processing starts.",
        ),
        heading("Video: many versions"),
        text("Phones, televisions and slow lines need different sizes and formats. Changing a video is heavy work, so do it in parallel:"),
        list(
          "Cut the film into pieces of a few seconds that can be decoded alone.",
          "Describe the work as steps with dependencies: check, cut, convert in five qualities, create preview pictures, add a watermark, put together.",
          "A planner divides the steps among many workers, with queues between them, so that no step waits for another.",
          "If a piece fails, repeat only that piece. If the file itself is broken, stop and tell the user.",
        ),
        text("Viewers get the film from a content delivery network, in pieces, with the quality that suits their line."),
        heading("Keep the cost down"),
        text("Delivery is the most expensive part. A few films get most of the views, so put only these on the expensive network. Convert rarely watched ones into fewer versions, or only when asked. Keep films where people watch them."),
        heading("The drive: same files everywhere"),
        text("Now a file changes on the laptop and must appear on the phone. Sending 1 GB again for one changed sentence would be a waste."),
        list(
          "Cut files into blocks, for example of 4 MB, and calculate a hash for each.",
          "Upload only blocks with a new hash.",
          "Compress and encrypt blocks before they are stored.",
          "Blocks with the same hash are stored once, at least within one account.",
        ),
        code("What the database knows", `
file     (id, owner, folder, name, current_version)
version  (file_id, number, created_at, device)
block    (file_id, version, position, hash, size)`),
        text("The contents live in object storage, and the facts about them in a relational database with transactions. A list of files that is wrong would destroy trust, so use strong consistency here."),
        heading("Two people, one file"),
        text("The first save wins. The second gets a conflict, and both versions are kept: the one on the server and a copy with the name of the device. People decide. For text edited together live, other methods are needed that merge single keystrokes."),
        heading("Telling the devices"),
        text("Each client holds a long poll open to a notification service. If something changes, it learns about it and fetches the news: \"everything since version 118\". If a device is off, the changes wait."),
        heading("Saving space and staying safe"),
        list(
          "Limit the number of old versions, and keep more of the recent ones.",
          "Move files that nobody has opened for months to cheap storage.",
          "Store copies in a second region.",
          "Keep the order: blocks first, then the facts. A block without an entry can be cleaned up. An entry without a block is a lost file.",
        ),
      ],
      check: {
        question: "One sentence in a 1 GB file changes. What does the client upload?",
        options: ["The whole file", "Only the changed blocks", "Only the hash", "Nothing"],
        answer: 1,
        why: "The hashes show which blocks are new, and the others are already on the server.",
      },
    },
    ...designCasesDetail,
  ],
  questions: [
    { id: "design-cases-1", question: "Which rate limiting algorithm would you choose, and why?", answer: ["A token bucket for most interfaces: small, simple, and it allows short bursts while holding the average.", "If the limit must be exact, take a sliding log. If the work behind must be steady, take a leaking bucket."], followUp: "How do you keep the count right across twenty servers?" },
    { id: "design-cases-2", question: "What problem does consistent hashing solve?", answer: ["With `hash mod n`, almost every key moves when the number of servers changes. On a ring, only the neighbour's keys move.", "Virtual nodes keep the shares even."], followUp: "What does it not solve? Think of one very popular key." },
    { id: "design-cases-3", question: "How do you deliver a chat message to someone who is offline?", answer: ["Store it first and give it an id that rises within the conversation. Send a push notification.", "When the device returns, it asks for everything after the last id it has seen."], followUp: "What changes if the user has three devices?" },
    { id: "design-cases-4", question: "How do you spend 45 minutes on a design question?", answer: ["Up to ten minutes for questions and limits, ten to fifteen for a simple whole that both agree on, then one or two hard parts, and a few minutes for weak points and failures.", "Say assumptions aloud, and ask for a yes before going into detail."], followUp: "What do you do if you are stuck?" },
    { id: "design-cases-5", question: "301 or 302 for a link shortener?", answer: ["301 may be remembered by browsers: less load, but you no longer see visits. 302 brings every visit to you, so you can count, change and block.", "Most products need the second."], followUp: "How do you keep the count from slowing the redirect?" },
    { id: "design-cases-6", question: "Why not send notifications directly from the service that needs them?", answer: ["Each team would solve devices, wishes, templates, repeats and provider failures again. One service with a queue for each kind solves them once.", "The calling service saves its request and does not wait."], followUp: "Can you promise that nobody gets a message twice?" },
    { id: "design-cases-7", question: "How do you find out quickly where two copies with a billion keys differ?", answer: ["Hash buckets of keys and build a tree of hashes on both sides. Compare the roots and follow only the sides that differ.", "The work grows with the number of differences, not with the amount of data."], followUp: "What does it cost to keep the tree up to date?" },
    { id: "design-cases-8", question: "How does a drive avoid sending a whole file after a small change?", answer: ["Cut files into blocks and hash them. Send only blocks whose hash the server does not have.", "With fixed cutting places, an insertion at the start changes every block. Cutting by content avoids this."], followUp: "What happens if two devices change the same file?" },
  ],
};
