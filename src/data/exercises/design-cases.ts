import type { ExerciseSet } from "../types";

export const designCases: ExerciseSet = {
  "forty-five-minutes-of-design": [
    {
      task: "For \"design a parking app\", write four questions. For each, note two answers that would lead to different designs.",
      answer: "For example: One car park or a whole city (one database or many places)? Reserve in advance or only find free places (transactions or just counters)? Pay in the app (payment, exact records) or not? Do sensors report, or do people (a stream of events or simple requests)?",
    },
    {
      task: "Your deep dive takes 20 minutes, and the clock shows 41. What do you do?",
      answer: "Stop at a sensible point, say what you would do next in one sentence, and use the last minutes for a summary, the weakest place and failures.",
    },
    {
      task: "Set a timer for 45 minutes and design a shared shopping list for families. Note at which minute you left each step.",
      answer: "There is no single right design. Check that you had written requirements before the first box, that one case was followed through the drawing, and that you named a weak place at the end.",
    },
  ],
  "estimates-worked-in-full": [
    {
      task: "A messenger has 50 million people a day, each sends 40 messages of 200 bytes. Give messages per second and storage per year with 3 copies.",
      answer: "2 billion a day, about 23,000 a second, peak around 50,000. 400 GB a day, 146 TB a year, and with 3 copies about 440 TB.",
    },
    {
      task: "A colleague writes: \"2 million photos a day of 2 MB are 4 GB a day.\" What is wrong?",
      answer: "2 M x 2 MB = 4 M MB = 4 TB. They are a thousand times too low. Checking the unit step by step (MB, GB, TB) shows it.",
    },
    {
      task: "A page asks a service in the same data centre 20 times and a service on another continent twice, all one after the other. Where does the time go?",
      answer: "20 x 0.5 ms = 10 ms, and 2 x 150 ms = 300 ms. Nearly everything is the distance. Join the two far calls into one, or keep a copy nearby.",
    },
  ],
  "a-second-data-centre": [
    {
      task: "Your cache restarts at noon and is empty. Describe the next minute and two ways to soften it.",
      answer: "All requests go to the database, which may break down. Soften it with several cache machines, so that only a part is lost, with a limit on how many ask the database for the same thing at once, and by filling the cache before traffic returns.",
    },
    {
      task: "Which key would you use to divide the orders of a marketplace: country, date, or customer? Name the weak point of your choice.",
      answer: "Customer: spreads well and keeps each person's orders together. Weak point: all orders of one seller are spread over all pieces, so sellers need a second copy sorted by seller.",
    },
    {
      task: "A person in Rome changes their address and is then sent to another region because Rome's region failed. They see the old address. Why, and what do you tell your manager?",
      answer: "Copying between regions runs a little behind, and the last changes had not arrived. Either accept a loss of some seconds, or wait at each save for the other region, which makes every save slower.",
    },
  ],
  "a-rate-limiter-in-detail": [
    {
      task: "Bucket size 10, refill 2 per second. It is full. A client sends 15 requests at once, and 5 more after 2 seconds. How many pass?",
      answer: "10 of the first 15. After 2 seconds there are 4 coins, so 4 of the next 5. Together 14.",
    },
    {
      task: "At most 100 per minute, sliding counter. Last minute 80, this minute 50, and 15 seconds of it have passed. Is one more allowed?",
      answer: "75 percent of the old minute still counts: 50 + 60 = 110. Refused.",
    },
    {
      task: "Your limiter's store does not answer. What do you do for a search page, and what for a login?",
      answer: "Search: let requests pass and raise an alarm, since a missing limiter is less bad than a closed shop. Login: refuse or use a strict local limit, because guessing passwords must not become free.",
    },
  ],
  "the-hash-ring-step-by-step": [
    {
      task: "Servers at 10, 35, 60, 85. Where do keys 5, 35, 36 and 99 go?",
      answer: "5 to the server at 10, 35 to the one at 35, 36 to the one at 60, 99 over the top to the one at 10.",
    },
    {
      task: "In the `% 4` and `% 3` example, which single key stayed at home, and was that skill or luck?",
      answer: "The one with hash 10. It was luck: 10 % 3 = 1, and the second of the remaining servers happens to be server 2.",
    },
    {
      task: "Write a program that puts 5 servers with 100 places each on a ring, adds a sixth, and counts how many of 50,000 keys move.",
      answer: "Expect about one sixth, some 8,000. Use a `TreeMap`, `ceilingEntry` and `firstEntry`, and compare the server of each key before and after. All moved keys must now lie on the new server. If not, your ring has a fault.",
    },
  ],
  "a-key-value-store-in-detail": [
    {
      task: "n = 5. You want each read to meet the newest write, and writing must survive two machines being down. Choose w and r.",
      answer: "w = 3 and r = 3. With two of five down, three can confirm, and 3 + 3 > 5.",
    },
    {
      task: "P is {X:3, Y:1}, Q is {X:2, Y:1, Z:1}. Compare, and give the vector after a merge written through Z.",
      answer: "P has the larger X, Q the larger Z: siblings. The merge takes the larger of each and raises Z: {X:3, Y:1, Z:2}.",
    },
    {
      task: "Build a hash tree over 8 strings in Java, change one, and print which comparisons you need to find it.",
      answer: "Root, then the two children, then two children of the different one, and so on: 1 + 2 + 2 + 2 = 7 comparisons in place of 8. With 1,024 it is 21 in place of 1,024. That is where the tree pays.",
    },
  ],
  "unique-ids-in-detail": [
    {
      task: "An id is 41 bits of time, 10 of machine, 12 of counter. Which shift and mask give the machine?",
      answer: "`(id >> 12) & 1023`. Shift the counter away, then keep the last ten bits.",
    },
    {
      task: "You need 200 machines, at most 1,000 ids a second each, and 200 years. Divide the 63 bits.",
      answer: "200 years are 6.3 x 10^12 ms, which needs 43 bits. 200 machines need 8. That leaves 12 for the counter, 4,096 a millisecond, much more than needed. For example 45 + 8 + 10 lasts over a thousand years.",
    },
    {
      task: "Run the class in two threads for a second and put all ids into a set. Is the set as large as the number of calls?",
      answer: "Yes, if both threads share one object, because `next` is `synchronized`. With two objects and the same machine number you will soon see repeats, which shows why machine numbers matter.",
    },
  ],
  "a-link-shortener-in-detail": [
    {
      task: "Convert 125 and 1,000,000 to base 62 by hand or by program.",
      answer: "125 = 2 x 62 + 1, so `21`. 1,000,000 is `4c92`.",
    },
    {
      task: "You expect 2 billion links in total. How many signs do you need, and how many do you choose?",
      answer: "Six give 56 billion, five only 916 million. Six are needed. Seven leave room, and they are harder to guess.",
    },
    {
      task: "Somebody asks for a million random codes in an hour. What do they want, and what do you do?",
      answer: "They are looking for private links. Limit requests by address, answer 404 from the cache, watch the share of 404 answers, and tell customers that a short link is not a secret.",
    },
  ],
  "a-web-crawler-in-detail": [
    {
      task: "Rules: `Disallow: /docs`, `Allow: /docs/public`. May you load `/docs/public/a.html`, `/docs/a.html` and `/about`?",
      answer: "Yes, no, yes. The longest matching rule wins, and what no rule mentions is allowed.",
    },
    {
      task: "400 pages a second, and each worker needs 1 second for the page and pauses 4 seconds. How many workers do you need at least?",
      answer: "Each does one page in 5 seconds, so 0.2 a second. 400 / 0.2 = 2,000 workers, on at least 2,000 different sites at any moment.",
    },
    {
      task: "Write a small crawler for your own local website with a queue, a set of seen addresses, a limit of 50 pages and a pause of one second. Which two stations are the hardest?",
      answer: "Usually completing and cleaning links (relative paths, `#parts`, the same page with and without a final slash) and errors in single pages. Keep to your own site, and stop at other hosts.",
    },
  ],
  "a-notification-service-in-detail": [
    {
      task: "Asha has a phone, a tablet and an old phone with a dead token. A push goes out. What happens in your system?",
      answer: "Three jobs, one for each token. Two are delivered. The third gets \"unregistered\", and the worker deletes the token, without trying again.",
    },
    {
      task: "5 million emails go out between 9 and 10. Each call takes 100 ms. How many calls must run at the same time?",
      answer: "5,000,000 / 3,600 = about 1,390 a second. Times 0.1 s = about 140 at once. Ask the provider whether that is allowed.",
    },
    {
      task: "Which messages may ignore a person's wishes? Write the rule for your team.",
      answer: "Only those the person needs for safety or that the law requires, such as a changed password. Advertising never. Write a short fixed list, and let somebody outside marketing approve changes.",
    },
  ],
  "a-news-feed-in-detail": [
    {
      task: "An average person has 300 friends, and 2 million posts are written a day. How many list entries are written per second, on average?",
      answer: "600 million a day, about 7,000 a second. This is why it happens in a queue with workers.",
    },
    {
      task: "Asha mutes Ravi. His older posts already stand in her list. When do they vanish?",
      answer: "At the next opening, if the check in step 4 looks at mutes. If you only filter while copying, the old ones stay. So check at both places, or at least when reading.",
    },
    {
      task: "How would you decide who counts as a star? Suggest a rule and its weak point.",
      answer: "For example, more than 100,000 followers. Weak point: somebody who crosses the line. Their older posts were copied, the newer ones are fetched. The mixing must remove doubles, and the limit should not switch to and fro.",
    },
  ],
  "a-chat-in-detail": [
    {
      task: "The phone has seen message 653, the laptop 842. Message 850 arrives while both are offline. What does each fetch on its return?",
      answer: "The phone everything larger than 653, the laptop everything larger than 842. Both end at 850.",
    },
    {
      task: "Heartbeat every 5 seconds, limit 30 seconds. A phone loses the network for 12 seconds. What do friends see? And after 40 seconds?",
      answer: "After 12 seconds nothing changed. After 30 seconds without a sign \"offline\" appears, and \"online\" again when the connection returns.",
    },
    {
      task: "A chat server with 100,000 clients restarts. Describe the first ten seconds and two measures.",
      answer: "All clients ask for a new server at once, log in and load missed messages. Measures: a random pause before connecting again, and draining before planned restarts, which means moving clients away in small groups.",
    },
  ],
  "search-suggestions-in-detail": [
    {
      task: "Give the two best for each beginning, from: car 40, cart 15, cat 60, dog 30. Beginnings: c, ca, car, d.",
      answer: "c: cat, car. ca: cat, car. car: car, cart. d: dog.",
    },
    {
      task: "\"cart\" suddenly has 70. Which nodes must change?",
      answer: "cart, car, ca, c, and the root if it keeps a list. All now have cart in first place.",
    },
    {
      task: "Write a method that turns a map of searches and counts into a map from beginning to the best five.",
      answer: "Sort the searches by count, highest first. Then every list fills in the right order:",
      code: `
static Map<String, List<String>> build(Map<String, Integer> counts) {
    Map<String, List<String>> best = new HashMap<>();
    counts.entrySet().stream()
        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
        .forEach(entry -> {
            String query = entry.getKey();
            for (int end = 1; end <= Math.min(50, query.length()); end++) {
                var list = best.computeIfAbsent(query.substring(0, end), key -> new ArrayList<>());
                if (list.size() < 5) list.add(query);
            }
        });
    return best;
}`,
    },
  ],
  "a-video-site-in-detail": [
    {
      task: "500,000 films a day, each needs 20 minutes of computing. How many converters must run all day?",
      answer: "10 million minutes a day. A day has 1,440 minutes, so about 7,000, and more for the peak.",
    },
    {
      task: "95 percent of all views go to 5 percent of the films. Delivery costs 150,000 a day when all come from the network. What do you save if the other films come from your own servers at a third of the price?",
      answer: "5 percent of the views cost 7,500. A third of it is 2,500, so you save 5,000 a day. That is little compared with the total. The larger saving here is smaller files for the popular films.",
    },
    {
      task: "Draw the graph for a sound file: check, cut into pieces, convert into two qualities, make a text of the speech, publish.",
      answer: "check -> cut -> quality 1, quality 2 and text side by side -> publish. If the text may come later, publishing need not wait for it.",
    },
  ],
  "a-file-drive-in-detail": [
    {
      task: "A file has 25 blocks of 4 MB. You change one letter in block 7 and add 1 MB at the end, where the last block is full. What is sent?",
      answer: "Block 7 and a new block 26: about 5 MB before compressing.",
    },
    {
      task: "The laptop crashes in the middle of an upload. What do you find in the database and in storage, and who tidies up?",
      answer: "A file in the state \"pending\" and some blocks. A regular job looks for old \"pending\" entries, and removes them and blocks that no version uses, after a safe delay.",
    },
    {
      task: "Two devices save the same file, both based on version 7. How does the server notice the conflict?",
      answer: "Each sends \"based on 7\". The first makes version 8. For the second, the latest version is 8 and not 7: conflict. In SQL, `UPDATE file SET latest_version = 8 WHERE id = ? AND latest_version = 7` changes no row.",
    },
  ],
  "estimates-and-a-rate-limiter": [
    {
      task: "1 KB per message, 100 million a day, 5 years. How much storage?",
      answer: "100 GB a day, about 180 TB in 5 years.",
    },
    {
      task: "5 allowed per minute with fixed windows. How many can pass within two seconds at the border?",
      answer: "10: five at the end of one and five at the start of the next.",
    },
  ],
  "keys-values-and-unique-ids": [
    {
      task: "n = 3, w = 2, r = 1. Can a read be old?",
      answer: "Yes, because 2 + 1 is not larger than 3.",
    },
    {
      task: "An id has 41 bits for milliseconds. How long does it last?",
      answer: "2^41 ms, about 69 years.",
    },
  ],
  "a-web-crawler": [
    {
      task: "A site has a calendar with endless pages. How do you protect the crawler?",
      answer: "Limit depth, length of addresses and pages for each site.",
    },
    {
      task: "1 billion pages a month. How many per second?",
      answer: "About 400.",
    },
  ],
  "a-news-feed-and-a-chat": [
    {
      task: "A star has 50 million followers. Write into all feeds when they post?",
      answer: "No. Fetch their posts when reading, and join them with the prepared feed.",
    },
    {
      task: "How does a phone fetch missed messages after a day without network?",
      answer: "It sends the number of the last one it knows, and gets everything after it.",
    },
  ],
  "search-suggestions": [
    {
      task: "Which words are offered for \"te\" if tea 50, ten 20, team 70, two 90, and only two are shown?",
      answer: "team, tea.",
    },
    {
      task: "Why not ask the server at each letter without delay?",
      answer: "Too many requests. Wait about 100 ms, and keep answers in the browser.",
    },
  ],
  "video-and-file-drive": [
    {
      task: "You change 1 MB in a 1 GB file. How much is sent with blocks of 4 MB?",
      answer: "About 4 MB, only the changed block.",
    },
    {
      task: "Two people change the same file offline. What does the system do?",
      answer: "The first stays, and the second is saved as a conflicting copy for a person to decide.",
    },
  ],
};
