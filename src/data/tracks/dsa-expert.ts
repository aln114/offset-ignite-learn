import { code, easy, hard, heading, list, medium, note, steps, text } from "../blocks";
import type { Track } from "../types";

export const dsaExpert: Track = {
  id: "dsa-expert",
  title: "DSA 5: Expert topics",
  description: "Tools for hard problems and contests, still in simple words, and a plan for turning knowledge into skill.",
  lessons: [
    {
      slug: "searching-in-text",
      title: "Searching in text without going back",
      summary: "Find a word in a long text in one walk, with a number for each window or a memory of what already fitted.",
      level: "advanced",
      minutes: 10,
      body: [
        text("You look for \"abcabd\" in a long text. The simple way tries every starting place and compares letter by letter. Usually that is fine. But with a text like \"aaaaaaaaab\", you compare the same letters over and over. Two ideas avoid that."),
        heading("Idea one: a number for the window"),
        text("Turn the word into a number, called a hash. Then slide a window over the text, and keep the number of the window up to date: take out the letter on the left, add the letter on the right. That is one step, not a new calculation. Only if the numbers are equal do you compare the letters. This is the Rabin-Karp algorithm."),
        code("RabinKarp.java", `
static int find(String text, String word) {
    final long base = 256, mod = 1_000_000_007;
    int n = text.length(), m = word.length();
    if (m > n) return -1;
    long wanted = 0, window = 0, front = 1;
    for (int i = 0; i < m; i++) {
        wanted = (wanted * base + word.charAt(i)) % mod;
        window = (window * base + text.charAt(i)) % mod;
        if (i > 0) front = front * base % mod;            // worth of the first letter
    }
    for (int i = 0; ; i++) {
        if (wanted == window && text.startsWith(word, i)) return i;
        if (i + m >= n) return -1;
        window = (window - text.charAt(i) * front % mod + mod) % mod;
        window = (window * base + text.charAt(i + m)) % mod;
    }
}`),
        text("Two different windows can have the same number by chance. So the comparison at the end is needed. The idea also helps to find repeated parts, or to look for many words of the same length at once."),
        heading("Idea two: remember what fitted"),
        text("You have matched \"abcab\", and the next letter is wrong. Do you have to start from the beginning? No. The end \"ab\" is also the beginning of the word. So go on as if you had just matched \"ab\". The text never goes backwards. This is the KMP algorithm, named after Knuth, Morris and Pratt."),
        text("Prepare a small table: for each beginning of the word, how long is the longest end that is also a beginning?"),
        code("Table for abcabd", `
letter     a  b  c  a  b  d
fits       0  0  0  1  2  0`),
        code("Kmp.java", `
static int[] prepare(String word) {
    int[] fits = new int[word.length()];
    for (int i = 1, k = 0; i < word.length(); i++) {
        while (k > 0 && word.charAt(i) != word.charAt(k)) k = fits[k - 1];
        if (word.charAt(i) == word.charAt(k)) k++;
        fits[i] = k;
    }
    return fits;
}

static int find(String text, String word) {
    if (word.isEmpty()) return 0;
    int[] fits = prepare(word);
    for (int i = 0, k = 0; i < text.length(); i++) {
        while (k > 0 && text.charAt(i) != word.charAt(k)) k = fits[k - 1];
        if (text.charAt(i) == word.charAt(k)) k++;
        if (k == word.length()) return i - k + 1;
    }
    return -1;
}`),
        text("Each letter of the text moves k up by at most one, and k can only go down as often as it went up. So it is O(n + m), always."),
        heading("Nice things from the small table"),
        list(
          "Is a word made of a repeated part, such as \"abcabc\"? Then length minus the last value divides the length.",
          "The shortest palindrome by adding letters in front: put the word, a special sign and the reversed word together, and look at the last value.",
        ),
        note("In daily work, use `text.indexOf(word)`. It is simple and quick for normal texts. These algorithms are for special cases, interviews, and the pleasure of a beautiful idea."),
      ],
      check: {
        question: "Why does Rabin-Karp still compare the letters when the numbers are equal?",
        options: ["To make it slower", "Two different texts can have the same number", "The number is only a guess of the length", "Java needs it"],
        answer: 1,
        why: "There are more texts than numbers, so collisions are possible. The comparison makes the result certain.",
      },
      practice: [...easy(["find-the-index-of-the-first-occurrence-in-a-string", "Find the Index of the First Occurrence"], ["repeated-substring-pattern", "Repeated Substring Pattern"]), ...medium(["repeated-string-match", "Repeated String Match"]), ...hard(["shortest-palindrome", "Shortest Palindrome"], ["longest-happy-prefix", "Longest Happy Prefix"], ["longest-duplicate-substring", "Longest Duplicate Substring"])],
    },
    {
      slug: "range-questions",
      title: "Questions about ranges that change",
      summary: "Answer sums and minimums for any range while the numbers keep changing, with Fenwick and segment trees.",
      level: "advanced",
      minutes: 10,
      body: [
        text("Remember the running totals of your pocket money? Each question took one step. But if you correct the amount for Monday, all later totals are wrong. With many corrections and many questions, you need something in between."),
        heading("Team leaders"),
        text("Imagine 8 children with sweets. Every two have a leader who knows their sum. Every two leaders have a boss, and at the top is one head. If a child gets one more sweet, only the leaders above must be told: 3 people. If you want the sum of children 2 to 7, you ask a few leaders and not every child."),
        code("A tree of sums", `
                 36
          10             26
       3      7      11      15
     1   2  3   4  5   6   7   8`),
        text("This is a segment tree. Both changing and asking take O(log n)."),
        code("SegmentTree.java", `
static class Sums {
    final int n;
    final long[] tree;

    Sums(int[] values) {
        n = values.length;
        tree = new long[2 * n];
        for (int i = 0; i < n; i++) tree[n + i] = values[i];        // children at the bottom
        for (int i = n - 1; i > 0; i--) tree[i] = tree[2 * i] + tree[2 * i + 1];
    }

    void set(int place, long value) {
        int i = place + n;
        tree[i] = value;
        for (i /= 2; i >= 1; i /= 2) tree[i] = tree[2 * i] + tree[2 * i + 1];
    }

    long sum(int from, int to) {                                    // to is not included
        long result = 0;
        for (int l = from + n, r = to + n; l < r; l /= 2, r /= 2) {
            if (l % 2 == 1) result += tree[l++];
            if (r % 2 == 1) result += tree[--r];
        }
        return result;
    }
}`),
        text("Replace the plus by `Math.min`, and it answers, \"What is the smallest in this range?\" You only have to start with a very large number instead of 0."),
        heading("The small brother"),
        text("If you only need sums, a Fenwick tree is even shorter. It uses the last switch that is on, which you know from the lesson about bits."),
        code("Fenwick.java", `
static void add(long[] tree, int place, long more) {        // places start at 1
    for (int i = place; i < tree.length; i += i & -i) tree[i] += more;
}

static long sumUpTo(long[] tree, int place) {
    long sum = 0;
    for (int i = place; i > 0; i -= i & -i) sum += tree[i];
    return sum;
}`),
        text("`i & -i` leaves only the last switch that is on. For 12, which is 1100, that is 4. It says how many numbers this field is responsible for."),
        heading("Changing whole ranges"),
        text("\"Give everybody from 3 to 9 two more sweets.\" You could change each one. Or a leader writes a note, \"Everybody below me gets 2 more\", and passes it on only when somebody asks below. This is called lazy propagation. It makes the code longer, but the idea is only this note."),
        heading("Which one?"),
        list(
          "Nothing changes, only sums: running totals.",
          "Nothing changes, minimum or maximum: a sparse table with ready answers for all lengths 1, 2, 4, 8 and so on.",
          "Single values change, sums: Fenwick.",
          "Ranges change, or you need the minimum: segment tree.",
        ),
        note("Most jobs never need this. But databases and maps use the same principle: prepare answers for larger pieces, and put the pieces together."),
      ],
      check: {
        question: "Why are running totals bad when values change often?",
        options: ["They use too much memory", "One change makes all later totals wrong", "They only work with positive numbers", "They cannot be stored in an array"],
        answer: 1,
        why: "Changing the first value means correcting every total after it, which is n steps. A tree needs only log n.",
      },
      practice: [...easy(["range-sum-query-immutable", "Range Sum Query, Immutable"]), ...medium(["range-sum-query-mutable", "Range Sum Query, Mutable"], ["my-calendar-i", "My Calendar I"]), ...hard(["count-of-smaller-numbers-after-self", "Count of Smaller Numbers After Self"], ["reverse-pairs", "Reverse Pairs"], ["count-of-range-sum", "Count of Range Sum"], ["falling-squares", "Falling Squares"])],
    },
    {
      slug: "bridges-and-circles",
      title: "Bridges and circles in graphs",
      summary: "Find the one road whose loss cuts a town in two, and groups where everybody can reach everybody.",
      level: "advanced",
      minutes: 9,
      body: [
        text("A country has many roads. If one of them is closed, can you still get everywhere by another way? A road with no other way around it is called a bridge. In a computer network, such a line is a weak point."),
        heading("Finding bridges"),
        text("Walk through the graph in depth, and give each town a number in the order you reach it. For each town, ask: what is the earliest town that can be reached from here or from below, without using the road we came on? If from below there is no way back to you or further up, the road between is a bridge."),
        code("Bridges.java", `
static List<int[]> bridges(List<List<Integer>> roads) {
    List<int[]> result = new ArrayList<>();
    int[] number = new int[roads.size()], earliest = new int[roads.size()];
    int[] clock = { 0 };
    for (int town = 0; town < roads.size(); town++) {
        if (number[town] == 0) walk(roads, town, -1, number, earliest, clock, result);
    }
    return result;
}

static void walk(List<List<Integer>> roads, int here, int parent,
                 int[] number, int[] earliest, int[] clock, List<int[]> result) {
    number[here] = earliest[here] = ++clock[0];
    for (int next : roads.get(here)) {
        if (next == parent) continue;                              // not straight back
        if (number[next] == 0) {
            walk(roads, next, here, number, earliest, clock, result);
            earliest[here] = Math.min(earliest[here], earliest[next]);
            if (earliest[next] > number[here]) result.add(new int[] { here, next });
        } else {
            earliest[here] = Math.min(earliest[here], number[next]);   // a road back up
        }
    }
}`),
        text("This version assumes that there is at most one road between two towns. The same numbers also find towns whose loss cuts the country apart, called articulation points."),
        heading("One-way streets"),
        text("In a city with one-way streets, it is possible to get from A to B but not back. A group in which everybody can reach everybody is called a strongly connected component."),
        text("Kosaraju's method needs two walks. First, walk in depth and write down each place when you are finished with it. Then turn all arrows round, and start from the place that was finished last. What you reach is one group."),
        code("Groups.java", `
static int groups(List<List<Integer>> streets) {
    int n = streets.size();
    List<List<Integer>> turned = new ArrayList<>();
    for (int i = 0; i < n; i++) turned.add(new ArrayList<>());
    for (int from = 0; from < n; from++) {
        for (int to : streets.get(from)) turned.get(to).add(from);
    }
    List<Integer> finished = new ArrayList<>();
    boolean[] seen = new boolean[n];
    for (int i = 0; i < n; i++) if (!seen[i]) visit(streets, i, seen, finished);

    seen = new boolean[n];
    int groups = 0;
    for (int place : finished.reversed()) {
        if (!seen[place]) {
            groups++;
            visit(turned, place, seen, new ArrayList<>());
        }
    }
    return groups;
}

static void visit(List<List<Integer>> graph, int here, boolean[] seen, List<Integer> finished) {
    seen[here] = true;
    for (int next : graph.get(here)) if (!seen[next]) visit(graph, next, seen, finished);
    finished.add(here);
}`),
        text("Turning the arrows does not change the groups, because a circle stays a circle. But it closes the way from one group to the next."),
        heading("Where it is used"),
        list(
          "Weak lines in networks and power supply.",
          "Modules of a program that depend on each other in a circle. Tools that check architecture look for exactly this.",
          "Web pages that all link to each other.",
        ),
        heading("Using every street once"),
        text("Can a postman walk through every street exactly once? With streets in both directions, look at the crossings with an odd number of streets. There must be none, or exactly two. Euler found this in 1736 while thinking about the seven bridges of Königsberg, and graph theory was born."),
        note("In Java, a deep recursion over 100,000 towns can fail with a StackOverflowError. In contests, people start a thread with a larger stack or write the walk with their own stack."),
      ],
      check: {
        question: "When is a road a bridge?",
        options: ["When it is the longest", "When there is no other way between its two ends", "When it is a one-way street", "When it joins two circles"],
        answer: 1,
        why: "If a circle contains the road, you can go round the other way. Only a road that is in no circle is a bridge.",
      },
      practice: [...hard(["critical-connections-in-a-network", "Critical Connections in a Network"], ["reconstruct-itinerary", "Reconstruct Itinerary"]), ...medium(["find-eventual-safe-states", "Find Eventual Safe States"], ["maximal-network-rank", "Maximal Network Rank"])],
    },
    {
      slug: "useful-mathematics",
      title: "Useful mathematics",
      summary: "List prime numbers with a sieve, calculate enormous powers in a few steps, and count selections without overflow.",
      level: "advanced",
      minutes: 9,
      body: [
        text("You do not need much mathematics for programming. But four small tools come up again and again."),
        heading("A sieve for prime numbers"),
        text("Write down the numbers from 2 to 100. The first one, 2, is prime. Cross out all its multiples. The next one not crossed out is 3. Cross out its multiples. Go on. What remains is prime. Eratosthenes did this more than two thousand years ago."),
        code("Sieve.java", `
static List<Integer> primes(int limit) {
    boolean[] crossedOut = new boolean[limit + 1];
    List<Integer> primes = new ArrayList<>();
    for (int i = 2; i <= limit; i++) {
        if (crossedOut[i]) continue;
        primes.add(i);
        for (long j = (long) i * i; j <= limit; j += i) crossedOut[(int) j] = true;
    }
    return primes;
}`),
        text("You may start at i times i, because smaller multiples were already crossed out by smaller primes."),
        heading("Fast powers"),
        text("What is 3 to the power of 13? You could multiply 12 times. Or think of 13 as 8 + 4 + 1. Squaring gives you 3, 9, 81, 6561, and you only multiply the ones you need. For the power of a billion, that is about 30 rounds."),
        code("Power.java", `
static long power(long base, long exponent, long mod) {
    long result = 1;
    base %= mod;
    while (exponent > 0) {
        if ((exponent & 1) == 1) result = result * base % mod;
        base = base * base % mod;
        exponent >>= 1;
    }
    return result;
}`),
        heading("Clock arithmetic"),
        text("It is 10 o'clock. What time is it in 5 hours? 3. You calculated with the remainder of 12. Many problems say, \"Give the answer modulo 1,000,000,007.\" Then the numbers stay small. You may take the remainder after every plus, minus and times. After a minus, add the modulus once, so that nothing gets negative."),
        text("Dividing is different. Instead of dividing by a, multiply by its partner, the number that gives 1 together with a. If the modulus is prime, that partner is a to the power of mod - 2."),
        heading("How many teams?"),
        text("How many teams of 3 can you make from 5 children? Either Mira is in the team, and you choose 2 of the other 4. Or she is not, and you choose 3 of 4. That is 6 + 4 = 10. All these numbers form Pascal's triangle."),
        code("Choose.java", `
static long choose(int n, int k, long mod) {
    if (k < 0 || k > n) return 0;
    long top = 1, bottom = 1;
    for (int i = 1; i <= k; i++) {
        top = top * (n - k + i) % mod;
        bottom = bottom * i % mod;
    }
    return top * power(bottom, mod - 2, mod) % mod;      // mod must be prime and larger than n
}

static long power(long base, long exponent, long mod) {
    long result = 1;
    base %= mod;
    while (exponent > 0) {
        if ((exponent & 1) == 1) result = result * base % mod;
        base = base * base % mod;
        exponent >>= 1;
    }
    return result;
}`),
        heading("Fair shuffling"),
        text("Mix cards so that every order is equally likely: go from the last card to the first, and swap each one with a random card from the front up to and including itself."),
        code("Shuffle.java", `
static void shuffle(int[] cards, Random random) {
    for (int i = cards.length - 1; i > 0; i--) {
        int j = random.nextInt(i + 1);
        int help = cards[i]; cards[i] = cards[j]; cards[j] = help;
    }
}`),
        note("An `int` ends at about 2.1 billion and then silently becomes negative. If you multiply two ints, make one of them long first: `(long) a * b`. `Math.multiplyExact` throws an error instead of giving a wrong result."),
      ],
      check: {
        question: "How many rounds does the fast method need for a number to the power of 1,000?",
        options: ["10", "100", "500", "999"],
        answer: 0,
        why: "Each round halves the exponent. 1,000 becomes 0 after 10 halvings, because 2 to the power of 10 is 1,024.",
      },
      practice: [...medium(["count-primes", "Count Primes"], ["powx-n", "Pow(x, n)"], ["shuffle-an-array", "Shuffle an Array"], ["multiply-strings", "Multiply Strings"], ["random-pick-with-weight", "Random Pick with Weight"]), ...easy(["excel-sheet-column-number", "Excel Sheet Column Number"]), ...hard(["permutation-sequence", "Permutation Sequence"], ["max-points-on-a-line", "Max Points on a Line"])],
    },
    {
      slug: "designing-your-own-structures",
      title: "Designing your own structures",
      summary: "Combine simple parts into a cache, a set with random access, and other structures that interviewers like.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Some problems do not ask for an algorithm but for a thing: \"Build a cache with these functions, each in O(1).\" There is a simple method. For each function, ask which structure does it well. Then combine two, and keep them in step."),
        heading("A cache that forgets the oldest"),
        text("Your desk has room for three books. If you need a fourth, put away the one you have not touched for the longest time. This is an LRU cache: least recently used."),
        list(
          "Find a book at once: hash map.",
          "Know which was not used for the longest time, and move a book to the front: doubly linked list.",
        ),
        text("The map does not point to the value but to the node in the list. Then you can take the node out of the middle in one step."),
        code("Lru.java", `
static class Lru {
    private static class Book {
        int key, value;
        Book before, after;
    }

    private final int room;
    private final Map<Integer, Book> books = new HashMap<>();
    private final Book ends = new Book();                  // one node that closes the ring

    Lru(int room) {
        this.room = room;
        ends.before = ends.after = ends;
    }

    int get(int key) {
        Book book = books.get(key);
        if (book == null) return -1;
        takeOut(book);
        putFirst(book);
        return book.value;
    }

    void put(int key, int value) {
        Book book = books.get(key);
        if (book != null) {
            takeOut(book);
        } else {
            if (books.size() == room) {
                Book oldest = ends.before;
                takeOut(oldest);
                books.remove(oldest.key);
            }
            book = new Book();
            book.key = key;
            books.put(key, book);
        }
        book.value = value;
        putFirst(book);
    }

    private void takeOut(Book book) {
        book.before.after = book.after;
        book.after.before = book.before;
    }

    private void putFirst(Book book) {
        book.after = ends.after;
        book.before = ends;
        ends.after.before = book;
        ends.after = book;
    }
}`),
        text("The extra node `ends` is the dummy from the lesson about linked lists. Its neighbour on one side is the newest book, on the other side the oldest. No special cases are left."),
        heading("Pick one at random"),
        text("Adding, removing and drawing a random element should all take one step. A set cannot draw randomly, and a list cannot remove quickly from the middle. Together they can: the list holds the values, and the map says at which place each one is. To remove a value, put the last one into the gap."),
        code("RandomSet.java", `
static class RandomSet {
    private final List<Integer> values = new ArrayList<>();
    private final Map<Integer, Integer> places = new HashMap<>();
    private final Random random = new Random();

    boolean add(int value) {
        if (places.putIfAbsent(value, values.size()) != null) return false;
        return values.add(value);
    }

    boolean remove(int value) {
        Integer place = places.remove(value);
        if (place == null) return false;
        int last = values.removeLast();
        if (last != value) {                                // the last one fills the gap
            values.set(place, last);
            places.put(last, place);
        }
        return true;
    }

    int any() {
        return values.get(random.nextInt(values.size()));
    }
}`),
        heading("Other well-known combinations"),
        list(
          "Which element is used least often, LFU: a map to the element, and for each count a list of its own.",
          "The value at an earlier time: a map to a sorted list, and binary search in it.",
          "The latest messages of all people you follow: one list for each person, and a heap to join them.",
        ),
        note("In an interview, first write down the functions and the time you need for each. Then the choice of parts explains itself, and the interviewer can follow you."),
      ],
      check: {
        question: "Why does the map in the LRU cache point to list nodes and not to values?",
        options: ["Nodes are smaller", "So that a node can be taken out of the middle of the list in one step", "Values may change", "Maps cannot store numbers"],
        answer: 1,
        why: "With only the value, you would have to walk through the list to find its node. That would be O(n).",
      },
      practice: [...medium(["lru-cache", "LRU Cache"], ["insert-delete-getrandom-o1", "Insert Delete GetRandom O(1)"], ["time-based-key-value-store", "Time Based Key-Value Store"], ["design-twitter", "Design Twitter"], ["design-browser-history", "Design Browser History"], ["snapshot-array", "Snapshot Array"]), ...easy(["design-hashmap", "Design HashMap"]), ...hard(["lfu-cache", "LFU Cache"], ["all-oone-data-structure", "All O`one Data Structure"])],
    },
    {
      slug: "from-knowing-to-solving",
      title: "From knowing to solving",
      summary: "Follow a plan that turns lessons into skill, get unstuck on your own, and handle a coding interview.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("You can read ten books about swimming and still sink. Now it is time for the water. This lesson is about how to practise."),
        heading("Read the limits first"),
        code("How large is n, and what does that tell you?", `
n up to 10          every order: O(n!)
n up to 20          every selection: O(2ⁿ), bits
n up to 500         three loops: O(n³), interval DP, Floyd-Warshall
n up to 5,000       two loops: O(n²), DP with two indexes
n up to 1,000,000   O(n log n) or O(n): sorting, heap, window, hash map
larger              O(log n) or O(1): binary search, mathematics`),
        heading("Words that give it away"),
        list(
          "\"Sorted\": two pointers or binary search.",
          "\"Longest\" or \"shortest part\" of neighbours: sliding window.",
          "\"The k largest\": heap.",
          "\"Next larger\": monotonic stack.",
          "\"Fewest steps\": wide search.",
          "\"In which order\": topological order.",
          "\"Smallest value that is enough\": guess the answer with binary search.",
          "\"How many ways\" or \"the best\", with choices: dynamic programming.",
          "\"All possibilities\": backtracking.",
        ),
        heading("One problem, 45 minutes"),
        steps(
          "5 minutes: read, and work through a small example by hand. What about empty, one, equal, very large?",
          "10 minutes: say the slowest solution that works. Where does it repeat work?",
          "20 minutes: write the better one.",
          "5 minutes: go through your code with the example, line by line, before you run it.",
          "5 minutes: write one sentence into your notes. \"The trick was that ...\"",
        ),
        heading("When you are stuck"),
        text("After 30 minutes without a new idea, look at a solution. That is not cheating, it is learning. But then close it, and write the code without looking. Repeat the problem after three days, after a week and after a month. If it comes easily, you own it."),
        heading("A plan for three months"),
        list(
          "Weeks 1 to 3: part 1, and the easy problems of each lesson.",
          "Weeks 4 to 6: part 2. One pattern every two days, three problems each.",
          "Weeks 7 to 9: part 3, and every Sunday repeat ten old problems.",
          "Weeks 10 to 12: part 4, then mixed problems without knowing the pattern beforehand.",
          "Part 5 is for later, when medium problems feel normal.",
        ),
        text("One hour each day is better than seven hours on Sunday. About 150 problems that you really understand are worth more than 500 that you copied."),
        heading("In the interview"),
        text("Think aloud. The interviewer cannot see into your head. Say what you are trying and why you drop it. Ask about limits. If you get a hint, take it. Finish the simple solution first, because a simple program that works beats a clever one that is half done."),
        note("Everybody has days when nothing works. Take an easy problem, solve it, and stop for the day. Coming back tomorrow is the real skill."),
      ],
      check: {
        question: "A problem says that n is at most 20. What does that suggest?",
        options: ["The solution must be O(log n)", "Trying all selections may be fast enough", "You need a segment tree", "The input is sorted"],
        answer: 1,
        why: "2 to the power of 20 is about a million, which is quick. Such a small limit is a hint for selections or bits.",
      },
    },
  ],
  questions: [
    { id: "dsax-1", question: "How would you find a word in a text without ever going back in the text?", answer: ["Prepare for each beginning of the word how long its longest end is that is also a beginning. After a mismatch, continue from there instead of starting again.", "That is KMP, and it takes time proportional to both lengths. In normal code I would use `indexOf`, because it is simple and fast enough."], followUp: "What input makes the simple search slow?" },
    { id: "dsax-2", question: "Fenwick tree or segment tree?", answer: ["Both answer range questions and take changes in O(log n). A Fenwick tree is a few lines long and good for sums.", "A segment tree also handles minimum and maximum, and changes to whole ranges with lazy propagation. It costs more memory and code."], followUp: "What do you use if the values never change?" },
    { id: "dsax-3", question: "Design a cache that removes the least recently used entry, with O(1) for every operation.", answer: ["A hash map finds the entry, and a doubly linked list keeps the order of use. The map points to list nodes, so that an entry can move to the front in one step.", "When the cache is full, remove the last node of the list and its key from the map. For that, the node must also store its key."], followUp: "How would you add an expiry time for each entry?" },
    { id: "dsax-4", question: "How do you calculate a very large power, and why is it fast?", answer: ["Square the base in each round and halve the exponent. Multiply the result whenever the current last bit of the exponent is 1.", "The number of rounds is the number of bits, so about 30 for a billion. Take the remainder after each multiplication to avoid overflow."], followUp: "How can the same idea calculate Fibonacci numbers?" },
    { id: "dsax-5", question: "What do you do when you have no idea in a coding interview?", answer: ["Say what you see: the limits, the shape of the input, and the slowest solution. Work through a small example aloud and look for repeated work.", "Then try patterns one by one: would it help if it were sorted, if I remembered something, if I went backwards? Interviewers give hints to people who share their thoughts."], followUp: "When do you stop looking for a better solution and start writing?" },
  ],
};
