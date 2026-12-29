import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const interviewProblemsLessons: Lesson[] = [
  {
    slug: "from-first-idea-to-proof",
    title: "From a slow idea to a proven one",
    summary: "Take one small problem through all stages of an interview, and plan your practice for a weekend, a month or a season.",
    level: "beginner",
    minutes: 12,
    body: [
      text("This course walks through interview problems grouped by pattern. A pattern is an idea that solves a whole family of problems. Each lesson takes a few problems, starts with a simple solution, finds a better one, and says why the better one is right."),
      text("The other courses teach the basic patterns, such as two pointers, sliding windows and tables. Here you meet the problems that come after them. All code is Java 21. Nearly every method was compared with a slow and simple one on thousands of random inputs. The programs with threads were run many times."),
      heading("One problem, all stages"),
      text("\"Your pocket holds some coins. What is the smallest amount that you cannot pay exactly?\" With the coins 1, 2, 5, 12 and 25 the answer is 4."),
      text("Before you think about code, make sure that you understand the question. Ask: can a value occur twice? Yes. Can the pocket be empty? Yes, and then the answer is 1. Are all values positive? Yes."),
      heading("The slow idea"),
      text("Try the amounts 1, 2, 3 and so on. For each one, look at every selection of coins."),
      code("The simple solution, right but slow", `
static int slow(int[] coins) {
    for (int amount = 1; ; amount++) {
        boolean ok = false;
        for (int pick = 1; pick < 1 << coins.length; pick++) {
            int sum = 0;
            for (int i = 0; i < coins.length; i++) if ((pick >> i & 1) == 1) sum += coins[i];
            ok |= sum == amount;
        }
        if (!ok) return amount;
    }
}`),
      text("Say what it costs. With n coins there are 2 to the power n selections. For 40 coins that is about a thousand billion, so this is hopeless. But the method is short and surely right. Keep it, because it becomes your test."),
      heading("Look at small cases"),
      text("Sort the coins and add them one after the other. Write down which amounts you can pay so far."),
      code("What can be paid after each coin", `
coins      amounts that work
1          1
1 2        1 2 3
1 2 5      1 2 3   5 6 7 8         4 is missing`),
      text("After 1 and 2 you can pay everything from 1 to 3. Call this number the reach. The next coin is 5. Nobody can help with 4, because all other coins are even larger."),
      text("What if the next coin were 4? Then you could pay 4 alone, and 4 plus each old amount: 5, 6 and 7. So the reach would grow from 3 to 7, with no gap."),
      heading("The better idea"),
      text("The rule is now visible. A coin that is at most `reach + 1` makes the reach longer by its own value. A larger coin leaves a gap at `reach + 1`."),
      code("Sort, then one walk", `
static int firstGap(int[] coins) {
    int[] a = coins.clone();
    Arrays.sort(a);
    int reach = 0;                       // every amount from 1 to reach can be paid
    for (int c : a) {
        if (c > reach + 1) break;        // nothing can pay reach + 1 any more
        reach += c;
    }
    return reach + 1;
}`),
      text("The time is O(n log n) for the sorting. The memory is O(n) for the copy."),
      heading("Why it is right"),
      text("There is a sentence that is true before each round of the loop: \"with the coins used so far, exactly the amounts from 1 to `reach` can be paid\". Such a sentence is called an invariant."),
      steps(
        "At the start no coin is used, and `reach` is 0. The sentence is true.",
        "If a coin c is at most `reach + 1`, the new amounts c to `reach + c` join the old ones without a gap. The sentence stays true.",
        "If c is larger, neither the used coins nor the later ones can make `reach + 1`. So this is the answer.",
      ),
      text("Three short steps like these are a proof. In an interview, say them aloud. It takes half a minute, and few people do it."),
      heading("Compare both"),
      code("A test that needs no ideas", `
static void compare() {
    Random r = new Random(7);
    for (int round = 0; round < 20_000; round++) {
        int[] a = r.ints(r.nextInt(8), 1, 13).toArray();
        if (slow(a) != firstGap(a)) throw new AssertionError(Arrays.toString(a));
    }
}`),
      text("Small arrays with small numbers are best. They contain repeats and borders by themselves. If something fails, you can follow the case by hand."),
      heading("What does the interviewer write down?"),
      text("It helps to see the talk from the other side. Good interviewers choose a problem with several solutions, so that everybody can begin. They prepare hints in steps, from a soft question to a clear push, and they note how many you needed."),
      list(
        "A soft hint is a question, such as \"what happens if the coins are sorted?\". Take it at once and think aloud with it.",
        "If you are very sure of a wrong solution, they hand you an input that breaks it. Do not defend yourself. Run the input by hand.",
        "If your code grows beyond 50 or 60 lines, you are probably on a wrong way. Stop and say so.",
        "In a talk, short names and a small class with open fields are fine. Say what you would do differently in real code: check the input, hide the fields, write tests.",
      ),
      text("Some interviewers put you under pressure on purpose. Stay calm and polite. Return to the problem."),
      heading("A plan for the time you have"),
      list(
        "A weekend: one easy problem from each pattern, written out completely. Do not start new subjects.",
        "A week: two problems a day, and on the last two days repeat those that failed.",
        "A month: one pattern every two days. Each weekend, one practice talk with a friend.",
        "Four months: all patterns twice, plus system design and your own project stories.",
      ),
      text("Keep a list with three columns: problem, idea in one line, and what stopped you. Read the third column often. It shows your own typical mistake."),
      text("Record one practice talk with your phone, if the other person agrees. It is not pleasant to hear, but you will notice long silences and unfinished sentences that nobody tells you about."),
      heading("After the talks"),
      text("Write down the questions on the same day. If the answer is no, solve them at home and try somewhere else."),
      text("If the answer is yes, ask for the offer in writing: salary, bonus, start and holidays. If you want more, name a number and a reason, for example another offer. Stay friendly, because you are talking to your future colleagues. Do not say yes before you have read everything."),
      note("Practise finishing. A complete simple solution with a test is worth more than half of a brilliant one."),
    ],
    check: {
      question: "The coins used so far reach 11, and the next coin in sorted order is 13. What is the answer to the problem?",
      options: ["13", "24", "12", "11"],
      answer: 2,
      why: "All amounts up to 11 work. The coin 13 and all later ones are too large for 12.",
    },
  },
  {
    slug: "numbers-made-of-bits",
    title: "Numbers made of bits",
    summary: "Fold 64 bits into one, multiply without a multiply sign, turn digits around safely, and make a fair dice from a coin.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A `long` in Java is a row of 64 bits. Many small problems become easy when you treat the whole row at once and not bit by bit."),
      text("You need four signs: `&` keeps what both have, `|` keeps what one has, `^` (XOR) shows where two rows differ, and `>>>` moves everything to the right and fills up with zeros."),
      heading("Odd or even number of ones?"),
      text("\"Say whether a 64-bit number has an odd number of ones. You will be asked a billion times.\" An extra bit of this kind is called parity. Memory and disks use it to notice a flipped bit."),
      text("The first solution walks over the bits, 64 steps for each number. A better one removes one 1 in each step with `x &= x - 1`, so it needs as many steps as there are ones."),
      text("The best idea uses a property of XOR: the order does not matter. Fold the number in the middle and XOR the halves. Pairs of ones disappear, so odd stays odd and even stays even."),
      code("Fold six times, or four times and look up", `
static int parity(long x) {              // 1 if the number of ones is odd
    x ^= x >>> 32;
    x ^= x >>> 16;
    x ^= x >>> 8;
    x ^= x >>> 4;                        // the last 4 bits now stand for all 64
    return 0x6996 >>> (int) (x & 15) & 1;
}`),
      text("Follow the 8 bits `10110100`. Fold to 4 bits: `1011 ^ 0100 = 1111`. Four ones are an even number, as in the original."),
      text("For the last 4 bits there are only 16 cases, so the answers fit into the 16 bits of `0x6996`. This is the smallest lookup table that you will ever see. The time is O(log w) for w bits."),
      text("Another good answer for a billion questions is a table with 65,536 entries, one for each group of 16 bits. The interviewer may ask why not one table for 32 bits: it would have four billion entries."),
      heading("The nearest number with as many ones"),
      text("\"Given a positive number, find the closest other number with the same count of ones.\" Trying x + 1, x - 1, x + 2 and so on works, but it can take billions of steps."),
      text("If one 1 is turned off, one 0 must be turned on. Turning over the bits at places i and j, with i higher, changes the number by `2^i - 2^j`. This is smallest if j is just below i, and both are far to the right."),
      text("So walk from the right and swap the first two neighbours that differ."),
      code("Swap two bits only if they differ", `
static long exchange(long x, int i, int j) {
    if ((x >>> i & 1) == (x >>> j & 1)) return x;
    return x ^ (1L << i | 1L << j);      // turn both over
}`),
      code("Closest number with the same count of ones", `
static long nearestSameOnes(long x) {    // x > 0, and not all 63 bits are ones
    for (int i = 0; i < 62; i++)
        if ((x >>> i & 1) != (x >>> i + 1 & 1)) return exchange(x, i, i + 1);
    throw new IllegalArgumentException("no other number has as many ones");
}`),
      text("44 is `101100`. From the right, the bits at places 1 and 2 are the first neighbours that differ. After the swap we have `101010`, and this is 42."),
      heading("Multiply and divide with shifts"),
      text("\"Multiply without `*`.\" Think of the way you do it on paper, but in binary. Each 1 in b adds a shifted copy of a."),
      code("School multiplication in binary", `
static long times(long a, long b) {      // b must not be negative
    long sum = 0;
    for (; b != 0; b >>>= 1, a <<= 1)
        if ((b & 1) == 1) sum += a;
    return sum;
}`),
      text("Dividing is the opposite. Find the largest shifted copy of b that still fits into a, take it away, and note the bit."),
      code("Long division in binary", `
static int divide(int a, int b) {        // a >= 0, b > 0
    int result = 0;
    long part = (long) b << 31;          // b * 2^31, as a long
    for (int k = 31; k >= 0; k--, part >>>= 1)
        if (part <= a) { a -= (int) part; result |= 1 << k; }
    return result;
}`),
      text("Why a `long` for `part`? `b << 31` does not fit into an `int`. For 100 / 7, the copies 56, 28 and 14 fit in turn: 100 - 56 = 44, then 44 - 28 = 16, then 16 - 14 = 2. The result is 8 + 4 + 2 = 14."),
      text("Both methods need at most as many rounds as the number has bits. Subtracting b again and again would need two billion rounds for 2,000,000,000 / 1."),
      heading("Turn the digits around"),
      text("\"4070 becomes 704, and -25 becomes -52.\" The rest after a division by 10 gives the last digit. In Java, the rest of a negative number is negative, so the sign needs no extra line."),
      code("The result may be too large for int", `
static int turnDigits(int n) {           // 4070 -> 704, -25 -> -52, 0 if too large
    long out = 0;
    for (; n != 0; n /= 10) out = 10 * out + n % 10;
    return out == (int) out ? (int) out : 0;
}`),
      text("The trap is the size. 1,999,999,999 is a valid `int`, but turned around it is not. Calculate with `long` and compare at the end. Ask what the method shall do then. Here it returns 0."),
      text("\"Is the number the same from both sides, without making a text?\" Compare the first digit with the last one, and cut both off."),
      code("Compare the ends", `
static boolean sameBackwards(int n) {    // 7337 yes, 120 no
    if (n < 0) return false;
    int top = 1;
    while (n / top >= 10) top *= 10;
    for (; n != 0; n = n % top / 10, top /= 100)
        if (n / top != n % 10) return false;
    return true;
}`),
      text("With 7337, `top` is 1000. The first digit is 7337 / 1000 and the last one 7337 % 10. Then 33 remains with `top` 10. Dividing `top` by 100 is right, because two digits are gone."),
      heading("A dice from a coin"),
      text("\"You have a fair coin. Make a fair random number between low and high.\" Three throws give 8 equally likely numbers, 0 to 7. For a dice, use 0 to 5, and throw again for 6 and 7."),
      code("Throw until it fits", `
static int between(int low, int high, IntSupplier coin) {   // coin gives 0 or 1
    int kinds = high - low + 1;
    while (true) {
        int n = 0;
        for (int size = 1; size < kinds; size <<= 1) n = 2 * n + coin.getAsInt();
        if (n < kinds) return low + n;   // too large: forget it and throw again
    }
}`),
      text("Why is this fair? Every number from 0 to 7 is equally likely. If you throw away two of them, the other six are still equally likely."),
      text("Why not take the number modulo 6? Then 6 and 7 would become 0 and 1, and these two would come twice as often."),
      text("How long does it take? At least half of the numbers fit, so on average fewer than two rounds are needed. In my test with 600,000 numbers from 1 to 6, each came between 99,300 and 100,700 times, and one number cost 4.0 throws on average. That agrees with the theory: 3 throws, divided by the chance 6/8."),
      note("Always say aloud how large your numbers can get. \"Does it fit into an `int`?\" is the cheapest good question in this field."),
    ],
    check: {
      question: "Why does folding a number with XOR keep the parity?",
      options: ["XOR counts the ones", "Two ones at the same place vanish together, so the number of ones changes by an even amount", "The upper half is always empty", "It works only for numbers with few ones"],
      answer: 1,
      why: "A pair of ones becomes 0. Taking away two does not change odd or even.",
    },
  },
  {
    slug: "moving-things-in-place",
    title: "Moving things in place",
    summary: "Sort an array into sections, carry out a given order, and turn an array by any distance, all without a second array.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("\"In place\" means: use the array itself and only a few extra variables. The danger is always the same. You overwrite something that you still need. Three ideas help: sections, circles, and a write position that never overtakes the read position."),
      heading("A write position behind the read position"),
      text("\"A price list contains zeros for open prices. Move them to the end, and keep the order of the others.\" One index reads everything, a second one writes what we keep."),
      code("Keep the order, collect the rest", `
static void openLast(int[] price) {          // 0 = open price, goes to the end
    int write = 0;
    for (int p : price) if (p != 0) price[write++] = p;
    while (write < price.length) price[write++] = 0;
}`),
      text("Writing is never ahead of reading, so nothing unread is lost. The time is O(n)."),
      text("The same idea solves a stricter task: \"in a sorted array, keep each value at most m times\"."),
      code("At most m copies of each value", `
static int keepAtMost(int[] a, int m) {      // a is sorted
    int write = 0;
    for (int x : a)
        if (write < m || a[write - m] != x) a[write++] = x;
    return write;
}`),
      text("The question is only: is the value m places before the write position the same one? For `2 2 2 5 5 9` and m = 2, the result is `2 2 5 5 9`. Notice that the test looks at what was written, not at what was read."),
      heading("Sections by counting"),
      text("\"An array holds parcels for four trucks. Bring the parcels for each truck together.\" Sorting costs O(n log n), and it knows more than we need."),
      text("With three kinds, a famous walk with three borders solves it. With four or more kinds, those borders get confusing. Count instead."),
      steps(
        "Count how many parcels each truck gets.",
        "Now you know where each section begins and ends.",
        "Look at the first unfinished place of a section. The parcel there belongs somewhere. Swap it into the next free place of its own section.",
      ),
      code("Any number of kinds", `
static <T> void group(T[] a, int kinds, ToIntFunction<T> kind) {
    int[] next = new int[kinds + 1], end = new int[kinds];
    for (T x : a) next[kind.applyAsInt(x) + 1]++;
    for (int k = 0; k < kinds; k++) end[k] = next[k + 1] += next[k];
    for (int k = 0; k < kinds; k++)
        while (next[k] < end[k]) {
            T x = a[next[k]];
            int home = kind.applyAsInt(x);
            a[next[k]] = a[next[home]];      // swap x into its own section
            a[next[home]++] = x;
        }
}`),
      text("`next[k]` is the first place of section k that is not surely right. In each round of the `while` loop, at least one parcel reaches its final section, and then it never moves again. So there are at most n swaps, and the time is O(n + kinds)."),
      text("Example: the trucks are `2 0 1 0 2`. The counts are 2, 1, 2, so the sections begin at 0, 2 and 3. The first parcel, for truck 2, changes places with the one at place 3, which is for truck 0. This one is right at place 0. The next parcel is right as well, and the rest follows."),
      note("This method is not stable. Two parcels for the same truck can change their order. If the order matters, take a second array or a stable sort."),
      text("What the interviewer asks next: \"and if the kinds are not known before?\" Then collect the counts in a hash map in the first walk. If the sections shall come out in sorted order, take a `TreeMap`."),
      heading("Carry out an order"),
      text("\"The array `to` says where each word shall go. Do it in place.\" With a second array it is one line. In place, write down who moves where, and you will see circles."),
      code("Four words and their goals", `
place   0     1    2    3
word    kiwi  nut  oil  pea
to      2     3    1    0

circle  0 -> 2 -> 1 -> 3 -> 0`),
      text("Take the word at place 0 and put it at its goal 2. The word that was there comes back to place 0. Its own goal is now `to[2]`. Go on until place 0 has the right word."),
      code("Follow each circle by swapping", `
static void moveTo(String[] a, int[] to) {   // a[i] shall go to place to[i]
    for (int start = 0; start < a.length; start++) {
        while (to[start] != start) {
            int goal = to[start];
            String s = a[goal]; a[goal] = a[start]; a[start] = s;
            to[start] = to[goal]; to[goal] = goal;
        }
    }
}`),
      text("Each swap brings one word home, so there are at most n swaps. The result is `pea oil kiwi nut`. The price: the array `to` is destroyed. At the end it says that everybody is at home."),
      heading("And without changing the order array?"),
      text("Now it gets interesting. We cannot mark what is done. So how do we know that a circle was already handled?"),
      text("Agree on a leader. Each circle is handled exactly once, by its smallest place. Before you start, walk around the circle and check that no smaller place is in it."),
      code("Only the smallest place of a circle starts it", `
static void moveToWithoutMarks(String[] a, int[] to) {
    for (int start = 0; start < a.length; start++) {
        int i = to[start];
        while (i > start) i = to[i];         // is start the smallest of its circle?
        if (i < start) continue;             // no: this circle is done already
        String hand = a[start];
        do {
            i = to[i];
            String s = a[i]; a[i] = hand; hand = s;
        } while (i != start);
    }
}`),
      text("This costs time. If all n places form one circle, the check may walk far for many starts, up to O(n²) steps in total. You save memory and pay with time. Say this trade aloud."),
      text("There is a third way, if the numbers have a free sign: make `to[i]` negative as a mark, and repair all signs at the end. That is O(n) time, but it uses the array of the caller as a notebook."),
      heading("Turn an array by k places"),
      text("Turning means: every value moves k places to the right, and what falls off at the end comes in at the front. A well-known trick reverses three times, so each value moves twice. With circles, each value moves once."),
      text("The goal of place i is `(i + k) % n`. So this is the last problem again, with an order array that nobody has to store."),
      code("Turn by following circles", `
static void shiftRight(int[] a, int k) {
    int n = a.length;
    if (n == 0) return;
    k = Math.floorMod(k, n);
    for (int start = 0, moved = 0; moved < n; start++) {
        int hand = a[start], i = start;
        do {
            i = (i + k) % n;
            int s = a[i]; a[i] = hand; hand = s;
            moved++;
        } while (i != start);
    }
}`),
      text("How many circles are there? With 6 places and k = 4, the way is 0, 4, 2, 0. That is one circle of three, and place 1 begins the second one. In general, the number of circles is the greatest common divisor of n and k. The code does not calculate it. It simply counts the moved values and stops at n."),
      text("`Math.floorMod` also gives a right answer for a negative k, which means turning to the left. The operator `%` would give a negative rest."),
      text("Which way is better in practice? For a large array, the three reversals can win, because they walk through the memory in order, while circles jump. Fewer moves are not always less time."),
    ],
    check: {
      question: "In `moveTo`, each swap puts one word at its final place. What follows?",
      options: ["There are at most n swaps, although there is a loop inside a loop", "The time is O(n²) because of the two loops", "The words stay sorted", "The method works only if there is a single circle"],
      answer: 0,
      why: "Count the work and not the loops. A word that is at home never moves again.",
    },
  },
  {
    slug: "orders-and-random-picks",
    title: "Orders and random picks",
    summary: "Step from one order to the next, jump to any order directly, and pick at random with or without weights.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Three cards 1, 2, 3 can lie in six orders. Written in dictionary order they are `123 132 213 231 312 321`. An order of all elements is called a permutation. Interviewers like them, because the naive way costs an enormous amount of time."),
      heading("The next order"),
      text("\"Given one order, produce the one that follows it in the dictionary.\" The simple solution creates all orders, sorts them and looks for ours. For 12 cards that is 479,001,600 orders."),
      text("Look at `4 1 6 5 2` instead. What is the smallest possible change?"),
      list(
        "The tail `6 5 2` falls from left to right. So it is already the last order of these three cards. Changing only the tail cannot help.",
        "The card before the tail, 1, must become larger, but as little as possible. The tail offers 2, 5 and 6. Take 2.",
        "Now everything behind it should be as small as possible, so it must rise.",
      ),
      text("After the exchange we have `4 2 6 5 1`. The tail still falls. To make it rise, turn it around: `4 2 1 5 6`."),
      code("Three steps on one array", `
static boolean nextOrder(int[] a) {          // false: a was the last order
    int i = a.length - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;  // the falling tail ends here
    if (i < 0) return false;
    int j = a.length - 1;
    while (a[j] <= a[i]) j--;                // smallest larger one in the tail
    swap(a, i, j);
    for (int l = i + 1, r = a.length - 1; l < r; l++, r--) swap(a, l, r);
    return true;
}`),
      text("The time is O(n) and no extra memory is needed. Equal cards are no problem, because `>=` and `<=` skip them. If you begin with the sorted order and call this method until it returns false, you visit each different order exactly once, even with repeated cards."),
      text("What the interviewer asks next: \"and the order before?\" Turn every comparison around: find the tail that rises, exchange with the largest smaller card, and reverse the tail."),
      heading("Jump to order number k"),
      text("\"Which order of 1 to 13 stands at place one billion?\" Calling the first method a billion times works, but there is a direct way."),
      text("With 4 cards, there are 24 orders. The first 6 begin with 1, the next 6 with 2, and so on. So a division tells you the first card. The rest of the division is the number within this block, and the same question remains for 3 cards."),
      code("Each division gives one card", `
static List<Integer> order(int n, long number) {   // orders of 1..n, number from 0
    List<Integer> left = new ArrayList<>(), out = new ArrayList<>();
    long block = 1;
    for (int i = 1; i <= n; i++) { left.add(i); block *= i; }
    for (int size = n; size > 0; size--) {
        block /= size;                       // orders for each first element
        out.add(left.remove((int) (number / block)));
        number %= block;
    }
    return out;
}`),
      text("Take n = 4 and number 14, counted from 0. The blocks have 6 orders: 14 / 6 = 2, rest 2. Cards left are 1, 2, 3, 4, and the one at place 2 is 3. Next, blocks of 2: 2 / 2 = 1, rest 0, so from 1, 2, 4 take 2. Then 1 and 4 remain. The result is `3 2 1 4`."),
      text("The time is O(n²), because removing from a list moves the elements behind. For n up to 20 that does not matter, and 21! does not fit into a `long` anyway."),
      heading("Choose k of n without building n"),
      text("\"Draw 5 winners from ten million ticket numbers. Nobody may win twice.\" One way is to throw again when a number repeats. This is fine for 5, but bad if you need 9 million of 10 million."),
      text("The other known way shuffles only the first k places of an array: swap place i with a random place from i to the end. It is fair, but the array needs ten million cells for five winners."),
      text("Trick: most cells never change. Only store the cells that differ from their place number, in a hash map."),
      code("An array that exists only where it changed", `
static int[] choose(int n, int k, Random r) {      // k different numbers from 0..n-1
    Map<Integer, Integer> moved = new HashMap<>();
    int[] out = new int[k];
    for (int i = 0; i < k; i++) {
        int j = i + r.nextInt(n - i);
        out[i] = moved.getOrDefault(j, j);         // what lies at place j now?
        moved.put(j, moved.getOrDefault(i, i));    // the value of place i moves there
    }
    return out;
}`),
      text("`moved.getOrDefault(j, j)` reads the imagined array: if nothing was stored for j, the value there is still j. The time and the memory are O(k), no matter how large n is."),
      text("I drew two of five numbers 600,000 times. Each of the ten pairs should come 60,000 times. The rarest came 59,581 times and the most frequent one 60,423 times."),
      note("The idea of an imagined array with a map for the changes is useful in many tasks. Remember it whenever a huge array would be almost untouched."),
      heading("Random with weights"),
      text("\"A game wheel has fields of different sizes: 5, 1, 0 and 4. Return a field with a chance that fits its size.\""),
      text("A simple solution writes each field as many times into a list as its weight says: 0 0 0 0 0 1 3 3 3 3. Then it picks a random place. That fails for weights such as 0.37 or one million."),
      text("Better: put the fields side by side on a line. Field 0 covers 0 to 5, field 1 covers 5 to 6, field 2 nothing, field 3 covers 6 to 10. Throw a dart at a random point from 0 to 10, and search the field with binary search."),
      code("Sums up to here, then binary search", `
static final class Wheel {
    private final double[] upTo;
    private final Random random;
    Wheel(double[] weights, Random random) {
        upTo = weights.clone();
        for (int i = 1; i < upTo.length; i++) upTo[i] += upTo[i - 1];
        this.random = random;
    }
    int spin() {
        double x = random.nextDouble() * upTo[upTo.length - 1];
        int lo = 0, hi = upTo.length - 1;
        while (lo < hi) {                    // first i with upTo[i] > x
            int mid = (lo + hi) >>> 1;
            if (upTo[mid] > x) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
}`),
      text("Preparing costs O(n), and each spin O(log n). One million spins gave 499,420, 99,514, 0 and 401,066. The field with weight 0 never comes, because the search asks for a sum that is strictly larger than x."),
      text("Why is it right? The chance to hit a field is the length of the field divided by the total length. This is exactly the weight that was asked for."),
      text("The interviewer may ask: \"what if the weights change all the time?\" Then each change makes O(n) sums wrong. A tree of sums, such as a Fenwick tree, changes and searches in O(log n)."),
    ],
    check: {
      question: "Why does `nextOrder` reverse the tail and not sort it?",
      options: ["Reversing is needed for equal cards", "The tail falls even after the exchange, so reversing it already sorts it, in O(n)", "Sorting would give a different result", "The tail always has two elements"],
      answer: 1,
      why: "The new card in the tail takes the place of a value that lies between the same neighbours. A falling row reversed is a rising row.",
    },
  },
  {
    slug: "two-walks-over-an-array",
    title: "One walk forward, one walk back",
    summary: "Solve array problems that look quadratic with a second walk from the other side, or with one look at the opposite question.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Many array questions ask something about \"everything to the left\" and \"everything to the right\" of each place. Computing this again for every place costs O(n²). Two walks, one from each side, collect the same knowledge in O(n)."),
      heading("The product of all others"),
      text("\"For each place, give the product of all other numbers. You may not divide.\" With division it would be easy: total product divided by the number. But a 0 breaks it, and the interviewer forbids it."),
      text("For the numbers `2 5 3 4` look at place 2. The others are 2 * 5 on the left and 4 on the right. Both parts can be carried along."),
      code("Left part, then right part", `
static long[] productsOfOthers(int[] a) {
    long[] out = new long[a.length];
    long before = 1, after = 1;
    for (int i = 0; i < a.length; i++) { out[i] = before; before *= a[i]; }
    for (int i = a.length - 1; i >= 0; i--) { out[i] *= after; after *= a[i]; }
    return out;
}`),
      text("The result is `60 24 40 30`. Zeros need no special case. Say what can go wrong: 63 factors of 2 already are too much for a `long`."),
      text("A question that often follows: \"find the largest product of n - 1 numbers\". The array above answers it, or you think in signs: count the zeros and the negative numbers, and decide which single number to leave out."),
      heading("Fair stars"),
      text("\"Sellers stand in a row. Each gets at least one star. A seller who sold more than a direct neighbour must get more stars than this neighbour. Give out as few stars as possible.\""),
      text("Slow idea: start with one star each. As long as a pair breaks the rule, add stars. It ends with the right result, but it may walk over the row n times."),
      text("Each rule looks either to the left or to the right. So satisfy the left rules in one walk, and the right rules in a second walk back."),
      code("Two walks, take the larger demand", `
static int[] stars(int[] sold) {
    int n = sold.length;
    int[] s = new int[n];
    Arrays.fill(s, 1);
    for (int i = 1; i < n; i++)
        if (sold[i] > sold[i - 1]) s[i] = s[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (sold[i] > sold[i + 1]) s[i] = Math.max(s[i], s[i + 1] + 1);
    return s;
}`),
      code("Example", `
sold          30 50 40 20 20 60
after walk 1   1  2  1  1  1  2
after walk 2   1  3  2  1  1  2`),
      text("Why is it right? After the first walk every left rule holds. The second walk only raises numbers. Could it break a left rule? If `sold[i] > sold[i - 1]`, then the right neighbour of place i - 1 sold more, so the walk back does not raise place i - 1 at all. The left rule stays true."),
      text("Why is it the minimum? Look at the longest row of falling sales that begins at a seller, to the left or to the right. Each step needs one more star. The method gives exactly this length and nothing more."),
      heading("Two trades"),
      text("\"You know the prices of the next days. Buy and sell at most twice, one after the other. What is the best profit?\""),
      text("Cut the time into two parts. The first trade happens in the left part, the second in the right part. Trying all cuts and all pairs is O(n³) or worse. One walk forward stores the best trade within the first i days. The walk back finds the best trade that begins on day i, and adds the stored value."),
      code("Best before, best after", `
static int twoTrades(int[] price) {
    int n = price.length, best = 0;
    int[] first = new int[n + 1];            // first[i]: best trade within the first i days
    for (int i = 0, low = Integer.MAX_VALUE; i < n; i++) {
        low = Math.min(low, price[i]);
        first[i + 1] = Math.max(first[i], price[i] - low);
    }
    for (int i = n - 1, high = 0; i >= 0; i--) {
        high = Math.max(high, price[i]);     // buy on day i, sell at the best later day
        best = Math.max(best, high - price[i] + first[i]);
    }
    return best;
}`),
      text("For `8 5 11 7 6 13` the answer is 13: from 5 to 11, and from 6 to 13. The memory is O(n). With four variables it can be O(1), and the table for \"at most k trades\" in the course about dynamic programming gives the same."),
      heading("The best stretch on a ring"),
      text("\"Hours on a clock have gains and losses. Find the stretch with the largest sum. It may pass midnight.\""),
      text("A stretch that passes midnight is hard to describe. Ask the opposite question: what is left out? A normal stretch in the middle. So the best stretch over midnight is the total sum minus the worst normal stretch."),
      code("Best stretch, or all without the worst", `
static int bestInRing(int[] a) {             // an empty stretch counts as 0
    int all = 0, high = 0, best = 0, low = 0, worst = 0;
    for (int x : a) {
        all += x;
        high = Math.max(0, high + x); best = Math.max(best, high);
        low = Math.min(0, low + x);   worst = Math.min(worst, low);
    }
    return Math.max(best, all - worst);
}`),
      text("For `6 -9 2 -1 5` the total is 3 and the worst stretch is -9. So 3 + 9 = 12: start at 2, go on with -1 and 5, and end with 6. If all numbers are negative, the method returns 0 for the empty stretch. Ask if this is allowed."),
      note("\"What do we leave out?\" is a question that you should put to every problem with a circle or a \"rest\"."),
      heading("The longest stretch within a limit"),
      text("\"Bookings of an account are positive or negative. What is the longest run of bookings with a sum of at most 5?\" A sliding window fails here. When the sum is too large, a later negative number could repair it. So we may not shrink the window just because of the present sum."),
      text("Use sums from the start: `sum[j] - sum[i]` is the sum of the bookings i to j - 1. We look for a pair with a large distance and a small difference."),
      text("Walk from the back and store `least[j]`: the smallest sum at j or anywhere later. If `least[to] - sum[from]` is too large, no end from here on helps this start, and the start moves."),
      code("Smallest later sum makes the window honest again", `
static int longestWithin(int[] a, long limit) {    // values may be negative
    int n = a.length, best = 0;
    long[] sum = new long[n + 1], least = new long[n + 1];
    for (int i = 0; i < n; i++) sum[i + 1] = sum[i] + a[i];
    least[n] = sum[n];
    for (int i = n - 1; i >= 0; i--) least[i] = Math.min(sum[i], least[i + 1]);
    for (int from = 0, to = 0; to <= n; )
        if (least[to] - sum[from] <= limit) { best = Math.max(best, to - from); to++; }
        else if (from < to) from++;
        else to++;
    return best;
}`),
      text("For `4 6 -8 3 9 -2` and the limit 5, the first four bookings have the sum 5, so the answer is 4. When the test succeeds, an end at `to` or later exists, so the real stretch is at least as long as `to - from`. The variables only move forward, so the time is O(n)."),
    ],
    check: {
      question: "Why does a normal sliding window fail when numbers may be negative?",
      options: ["Negative numbers cannot be added up", "The array must be sorted first", "A sum that is too large may become small again with a later number, so shrinking at once loses answers", "It needs O(n²) memory"],
      answer: 2,
      why: "The window relies on the fact that a longer stretch never has a smaller sum. Negative numbers destroy this fact.",
    },
  },
  {
    slug: "texts-with-odd-rules",
    title: "Texts with odd rules",
    summary: "Write clean code for small text rules: column names, old numerals, addresses, counting out loud and full lines.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("These problems need no deep idea. The interviewer watches something else: whether you find the rule from examples, treat the borders, and keep the code short. So write three examples on the board before you write code."),
      heading("Column names of a sheet"),
      text("\"A spreadsheet names its columns A to Z, then AA, AB and so on. Turn a number into a name and back.\" It looks like base 26. But where is the zero? There is none: A stands for 1 and Z for 26."),
      text("From name to number is the usual rule: old value times 26 plus the new digit. For `AZ` that is 1 * 26 + 26 = 52."),
      text("The way back is where people fail. For 52, the division 52 / 26 has the rest 0, but no letter has the value 0. Subtract 1 before each division, so that the digits 1 to 26 become 0 to 25."),
      code("Base 26 without a zero", `
static String columnName(int n) {            // 1 = A, 26 = Z, 27 = AA
    StringBuilder s = new StringBuilder();
    for (; n > 0; n = (n - 1) / 26) s.append((char) ('A' + (n - 1) % 26));
    return s.reverse().toString();
}
static int columnNumber(String s) {
    int n = 0;
    for (char c : s.toCharArray()) n = 26 * n + (c - 'A' + 1);
    return n;
}`),
      text("For 52: 51 % 26 = 25, which is Z. Then 51 / 26 = 1, which gives A. The test goes through all numbers up to 800,000 and turns each one into a name and back."),
      text("Compare it with an ordinary change of base. Read the digits into a number, then write this number in the new base. There, 0 is a normal digit, and the text for the number 0 needs one digit, so a `do ... while` loop is right."),
      code("An ordinary change of base", `
static String rebase(String s, int from, int to) {     // bases 2 to 16, s not negative
    long n = 0;
    for (char c : s.toCharArray()) n = n * from + Character.digit(c, from);
    StringBuilder out = new StringBuilder();
    do out.append(Character.forDigit((int) (n % to), to)); while ((n /= to) > 0);
    return out.reverse().toString();
}`),
      heading("Old numerals"),
      text("Roman numerals add signs from large to small: XVI is 10 + 5 + 1. A smaller sign before a larger one is subtracted: IX is 9."),
      text("From text to number, walk from right to left. A sign that is smaller than its right neighbour is subtracted. All others are added."),
      text("From number to text, a table with 13 entries does the job, because it also contains the six pairs such as CM and IV."),
      code("Both directions", `
static String roman(int n) {                 // 1 to 3999
    int[] value = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    String[] sign = "M CM D CD C XC L XL X IX V IV I".split(" ");
    StringBuilder out = new StringBuilder();
    for (int i = 0; i < value.length; i++)
        for (; n >= value[i]; n -= value[i]) out.append(sign[i]);
    return out.toString();
}
static int fromRoman(String s) {
    int sum = 0, right = 0;                  // right: value of the sign to the right
    for (int i = s.length() - 1; i >= 0; i--) {
        int v = switch (s.charAt(i)) {
            case 'I' -> 1; case 'V' -> 5; case 'X' -> 10; case 'L' -> 50;
            case 'C' -> 100; case 'D' -> 500; case 'M' -> 1000;
            default -> throw new IllegalArgumentException(s);
        };
        sum += v < right ? -v : v;
        right = v;
    }
    return sum;
}`),
      text("Why does the greedy way give the correct text? Before the entry 900 is used, less than 1000 is left. After it, less than 100 is left, so 500 or 400 cannot follow. The table is built so that each entry leaves too little for a forbidden repetition."),
      text("Say what `fromRoman` does not do: it accepts wrong texts such as IIX. A short way to check a text is `roman(fromRoman(s)).equals(s)`."),
      heading("Where can the dots go?"),
      text("\"Somebody lost the dots in an IPv4 address: 172161. List all valid addresses.\" Each of the four parts has one to three digits, is at most 255, and has no leading zero, unless it is just 0."),
      text("Three nested loops for the three dots work: there are few places. The recursive form is shorter and also answers the next question: \"and with any number of parts?\""),
      code("Choose a part, solve the rest", `
static void addresses(String s, int from, int parts, String sofar, List<String> out) {
    int rest = s.length() - from;
    if (rest < parts || rest > 3 * parts) return;        // can never fit
    if (parts == 0) { out.add(sofar.substring(1)); return; }
    for (int len = 1; len <= 3 && len <= rest; len++) {
        String p = s.substring(from, from + len);
        if (len > 1 && p.charAt(0) == '0' || Integer.parseInt(p) > 255) return;
        addresses(s, from + len, parts - 1, sofar + "." + p, out);
    }
}`),
      text("The first `if` stops early: with 6 digits left for one part, nothing can work. This is called pruning, cutting off a branch before you walk along it. The call is `addresses(\"172161\", 0, 4, \"\", out)`, and it finds nine addresses, from `1.7.2.161` to `172.1.6.1`."),
      heading("Say what you see"),
      text("\"Begin with 1. Each next text reads the one before aloud: one 1, so 11. Then two 1s, so 21. Then one 2, one 1, so 1211.\" The task is to compute the text number n."),
      code("One loop inside the other, but linear", `
static String speak(String s) {              // "3311" -> "2321"
    StringBuilder out = new StringBuilder();
    for (int i = 0, j; i < s.length(); i = j) {
        for (j = i; j < s.length() && s.charAt(j) == s.charAt(i); j++) { }
        out.append(j - i).append(s.charAt(i));
    }
    return out.toString();
}`),
      text("The pattern is worth learning: i marks the beginning of a run, j looks for its end, and the next round starts at `i = j`. Both only move forward, so the two loops together cost O(length). Here the length itself grows quickly, by about 30 percent in each step."),
      text("Always use a `StringBuilder`. Adding to a `String` in a loop copies the whole text each time and makes the time quadratic."),
      heading("Lines of equal length"),
      text("\"Break a text into lines of exactly 16 signs. Put as many words as possible into each line. Spread the blanks evenly, and the left gaps get one more if it does not work out. The last line has single blanks.\""),
      text("This is a pure test of care. Split the task: how many words fit, how many blanks are free, how are they shared out?"),
      code("Collect a line, then share out the blanks", `
static List<String> justify(String[] words, int width) {     // no word is longer than width
    List<String> out = new ArrayList<>();
    for (int i = 0, j; i < words.length; i = j) {
        int letters = 0;
        for (j = i; j < words.length && letters + words[j].length() + (j - i) <= width; j++)
            letters += words[j].length();
        int gaps = j - i - 1, free = width - letters;
        StringBuilder line = new StringBuilder(words[i]);
        for (int k = 1; k <= gaps; k++) {
            int blanks = j == words.length ? 1 : free / gaps + (k <= free % gaps ? 1 : 0);
            line.append(" ".repeat(blanks)).append(words[i + k]);
        }
        out.add(line.append(" ".repeat(width - line.length())).toString());
    }
    return out;
}`),
      code("The result, with a sign at both ends", `
|the  quick  boat|
|takes       nine|
|people  over the|
|river           |`),
      text("Check the third line. The letters of `people`, `over` and `the` are 6 + 4 + 3 = 13. So 3 blanks are free for 2 gaps. Each gets 3 / 2 = 1, and the first `3 % 2 = 1` gap gets one more."),
      text("A line with a single word has no gaps. Then `free / gaps` would divide by zero, but the loop from 1 to `gaps` does not run at all. This is a border that you should mention."),
      note("For problems with many small rules, first write the comment lines, one for each rule. Then fill in the code below each comment."),
    ],
    check: {
      question: "Why does `columnName` use `n - 1` and not `n`?",
      options: ["Arrays begin at 0 in Java", "To avoid an overflow", "Because the loop runs from right to left", "The letters stand for 1 to 26 and there is no zero, so each digit must first be moved to 0 to 25"],
      answer: 3,
      why: "With plain n, the number 26 would need a digit 0 and a 1 before it, but the right answer is Z.",
    },
  },
  {
    slug: "rewiring-lists",
    title: "Rewiring linked lists",
    summary: "Turn groups around, fold a list, copy a list with extra links, and find where two lists meet, even with rings.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("In a linked list, nothing is moved. You only change which node follows which. So draw the boxes and arrows first, and give every arrow that you will still need a name before you cut it."),
      text("All methods here use this small class. `jump` is an extra link to any node of the same list, or null. Only the copy problem needs it."),
      code("A node with two links", `
static class Node {
    int value; Node next, jump;
    Node(int value, Node next) { this.value = value; this.next = next; }
}`),
      heading("Turn groups of k around"),
      text("\"Turn each group of k nodes around. If fewer than k are left at the end, leave them.\" For k = 3, `1 2 3 4 5 6 7 8` becomes `3 2 1 6 5 4 7 8`."),
      text("The simple solution puts the values into an array and changes them there. It costs O(n) memory, and it may be forbidden if the nodes hold more than a number."),
      text("Here is a trick that handles all borders: put a helper node in front of the head. Then every group has a node before it, even the first one."),
      text("Within a group, take the node behind `first` again and again, and put it to the front of the group."),
      code("One group with k = 3", `
before -> 1 -> 2 -> 3 -> rest       first is always the node 1
before -> 2 -> 1 -> 3 -> rest
before -> 3 -> 2 -> 1 -> rest`),
      code("Move the next node to the front", `
static Node turnGroups(Node head, int k) {
    Node start = new Node(0, head), before = start;
    while (true) {
        Node last = before;
        for (int i = 0; i < k && last != null; i++) last = last.next;
        if (last == null) return start.next;        // fewer than k are left: keep them
        Node first = before.next;
        while (before.next != last) {               // take the node behind first ...
            Node move = first.next;
            first.next = move.next;
            move.next = before.next;                // ... and put it in front
            before.next = move;
        }
        before = first;                             // first is now the end of its group
    }
}`),
      text("Each node is touched a fixed number of times: O(n) time and O(1) memory. The same inner loop solves \"turn around only the nodes from place 4 to place 9\": walk to the node before place 4 and do five moves."),
      heading("Fold a list"),
      text("\"Make `1 2 3 4 5` into `1 5 2 4 3`: first, last, second, second to last and so on.\" Looking for the last node each time costs O(n²)."),
      text("See the three known steps in it: find the middle with a slow and a fast pointer, turn the second half around, then take from both lists in turn."),
      code("Middle, turn around, zip together", `
static void fold(Node head) {
    if (head == null) return;
    Node slow = head, fast = head;
    while (fast.next != null && fast.next.next != null) { fast = fast.next.next; slow = slow.next; }
    Node back = null;
    for (Node n = slow.next; n != null; ) { Node t = n.next; n.next = back; back = n; n = t; }
    slow.next = null;                               // two lists: front half, turned back half
    for (Node n = head; back != null; ) {
        Node t = back.next;
        back.next = n.next; n.next = back;
        n = back.next; back = t;
    }
}`),
      text("Write such a problem as three steps before you write code. In an interview, you may ask: \"May I use a helper method for turning a list around?\" The answer is nearly always yes."),
      heading("Copy a list with extra links"),
      text("\"Each node also has a jump link to some node of the list. Make a full copy.\" The copied links must point to copied nodes. So for each old node, we must find its new partner."),
      text("A hash map from old to new node solves it: one walk makes the copies, a second one sets the links. That is O(n) time and O(n) memory, and it is what you should write in real code."),
      text("\"Can you do it without the map?\" Yes: let the list itself be the map. Put each copy directly behind its original. Then the partner of any node is simply `next`."),
      code("The list as its own map", `
static Node copy(Node head) {
    for (Node n = head; n != null; n = n.next.next) // 1. a copy behind each original
        n.next = new Node(n.value, n.next);
    for (Node n = head; n != null; n = n.next.next) // 2. the jumps
        if (n.jump != null) n.next.jump = n.jump.next;
    Node start = new Node(0, null), end = start;
    for (Node n = head; n != null; n = n.next) {    // 3. separate the two lists
        end = end.next = n.next;
        n.next = end.next;
    }
    return start.next;
}`),
      text("The third step separates the lists and repairs the old one. Do not forget this: a test should also check that the original is unchanged. While it runs, no other thread may read the list."),
      heading("Where do two lists meet?"),
      text("\"Two lists may run together from some node on. Find this node.\" Compare node objects with `==`, not their values. If there are no rings, the common part has the same length for both. So let the longer list go ahead by the difference in length, and then walk together until the nodes are the same."),
      text("And if the lists can have rings? The interviewer asks this to see whether you can order the cases."),
      steps(
        "Exactly one has a ring: they cannot meet, because after a meeting everything is shared.",
        "None has a ring: compare the lengths, as above.",
        "Both have rings and enter them at the same node: they meet there or before. Compare the lengths up to the ring.",
        "Both have rings but enter at different nodes: walk once around the first ring. If the second entrance is on it, the ring is shared, otherwise nothing is.",
      ),
      code("All four cases", `
static Node shared(Node a, Node b) {                // null: they share nothing
    Node ringA = ringStart(a), ringB = ringStart(b);
    if ((ringA == null) != (ringB == null)) return null;
    if (ringA != ringB) {                           // two different doors into a ring?
        Node n = ringA;
        do n = n.next; while (n != ringA && n != ringB);
        return n == ringB ? ringA : null;
    }
    int more = length(a, ringA) - length(b, ringB); // compare the ways up to the ring
    for (; more > 0; more--) a = a.next;
    for (; more < 0; more++) b = b.next;
    while (a != b) { a = a.next; b = b.next; }
    return a;
}
static int length(Node n, Node end) {
    int count = 0;
    for (; n != end; n = n.next) count++;
    return count;
}`),
      text("`ringStart` is the known method with a slow and a fast pointer, and it returns null if there is no ring. Cases 2 and 3 use the same code, because without a ring `length` counts up to null. The time is O(n + m), the memory O(1)."),
      text("In case 4 there is no single first common node: each list sees its own entrance first. Say this, and agree on what to return."),
      note("Before you hand over list code, run it in your head with an empty list, one node, two nodes, and k larger than the length."),
    ],
    check: {
      question: "Why does putting the copies between the originals replace a hash map?",
      options: ["Because the values are equal", "Because the list is sorted", "Because the copy of any node can then be reached in one step, as the node behind it", "Because the jump links are not needed any more"],
      answer: 2,
      why: "The map answers one question only: which copy belongs to this node? The place in the list answers it as well.",
    },
  },
  {
    slug: "stacks-that-look-back",
    title: "Stacks and queues that look back",
    summary: "Clean up paths, find who still has a view, measure matched brackets, keep a peak by time, and build a ring buffer.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A stack holds things that are still open. This one sentence helps to recognise most stack problems. Ask: which old elements can still matter later, and when is an element finished for ever?"),
      heading("Clean up a path"),
      text("\"Shorten a path: `/home/ada/../ben//./notes` becomes `/home/ben/notes`.\" One dot means this directory. Two dots mean one directory up."),
      text("The names that we are inside of are open. A name opens a directory, and `..` closes the last one."),
      code("A stack of directories", `
static String clean(String path) {
    boolean absolute = path.startsWith("/");
    Deque<String> way = new ArrayDeque<>();
    for (String step : path.split("/")) {
        if (step.isEmpty() || step.equals(".")) continue;
        if (!step.equals("..")) way.addLast(step);
        else if (!way.isEmpty() && !way.peekLast().equals("..")) way.removeLast();
        else if (!absolute) way.addLast("..");      // above the start: keep it
    }
    String s = String.join("/", way);
    return absolute ? "/" + s : s.isEmpty() ? "." : s;
}`),
      text("The hard part is `..` when nothing is open. In an absolute path, `/..` is just `/`. In a relative path, `../img` has a meaning, so the two dots must stay, and a second `..` must not remove the first one. My test compares the results with those of `Path.normalize()` in Java, which only differs for the empty result."),
      text("Security note: never decide by such a text whether a user may open a file. A link in the file system can lead elsewhere. Get the real path from the system and check that one."),
      heading("Who still sees the sea?"),
      text("\"Houses stand in a row that goes down to the sea in the east. You hear the heights from west to east. Which houses see the sea?\" A house sees it if all houses east of it are lower."),
      text("Store all heights and check each house: O(n²). Or walk from east to west and remember the highest: O(n). But the heights come from the west, one after the other, and there may be very many."),
      text("A house that is not higher than a newer one has lost its view for ever. Throw it away."),
      code("Remove what can never matter again", `
static List<Integer> seesSea(Iterable<Integer> heights) {      // from the hill to the sea
    Deque<int[]> open = new ArrayDeque<>();                    // {number, height}
    int number = 0;
    for (int h : heights) {
        while (!open.isEmpty() && open.peek()[1] <= h) open.pop();
        open.push(new int[] {number++, h});
    }
    List<Integer> out = new ArrayList<>();
    for (int[] house : open) out.add(house[0]);                // the nearest to the sea first
    return out;
}`),
      text("Each house is pushed once and removed at most once, so the whole time is O(n), although there is a loop in a loop. The memory only holds the houses that still have a view."),
      text("For `6 9 4 7 3 3` the houses 5, 3 and 1 remain. The two houses with height 3 show why `<=` is needed: the front one hides the one behind it."),
      heading("The longest matched piece"),
      text("\"In a text of round brackets, how long is the longest piece in which all brackets match?\" For `)(())()(` it is 6."),
      text("A stack can check one text. For a length we need places instead of brackets. Keep the places of the open brackets. When one closes, the piece reaches back to the place just behind the present top of the stack."),
      code("The stack holds walls and open brackets", `
static int longestMatched(String s) {
    Deque<Integer> open = new ArrayDeque<>(List.of(-1));       // place before a good piece
    int best = 0;
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == '(') { open.push(i); continue; }
        open.pop();
        if (open.isEmpty()) open.push(i);                      // no partner: a new wall
        else best = Math.max(best, i - open.peek());
    }
    return best;
}`),
      text("What is the -1 for? At the bottom of the stack there is always a wall: the last place that no good piece can contain. At first, it is the place before the text. When a closing bracket has no partner, it becomes the new wall."),
      text("A follow-up: \"with O(1) memory?\" Walk from left to right and count both kinds. When they are equal, note the length. When more are closed than opened, set both counts to 0. This misses pieces with too many open brackets, so do the same once from the right."),
      heading("The peak of the last minutes"),
      text("\"A server reports its load, each time with a time stamp. After each report, tell the largest load of the last 5 seconds.\" In the known window problem the window has a fixed number of elements. Here it has a fixed time, and the reports come irregularly."),
      text("The idea stays the same. An old report that is not larger than a new one can never be the peak again. So the values in the queue fall from front to back, and the peak is always at the front."),
      code("A queue whose values fall", `
static final class Peak {                    // largest value of the last \`span\` seconds
    record Load(long time, int value) { }
    private final Deque<Load> line = new ArrayDeque<>();
    private final long span;
    Peak(long span) { this.span = span; }
    int add(long time, int value) {          // times never go back
        while (!line.isEmpty() && line.peekLast().value() <= value) line.removeLast();
        line.addLast(new Load(time, value));
        while (line.peekFirst().time() <= time - span) line.removeFirst();
        return line.peekFirst().value();
    }
}`),
      text("Removing happens at both ends: at the back because something larger came, at the front because time has passed. Each report enters and leaves once, so the average cost is O(1) for each report."),
      text("Ask what \"last 5 seconds\" means at the border. Here a report that is exactly 5 seconds old does not count any more."),
      heading("Rain in one pass"),
      text("\"Water stands between columns. How much is it, if you hear each height only once, from left to right?\" With two walks from both sides it is easy, but here you may not go back."),
      text("Again: which columns are open? Those that wait for a wall on the right. Their heights fall from bottom to top of the stack."),
      code("Fill the water in layers", `
static long rain(Iterable<Integer> heights) {        // each height is read only once
    Deque<int[]> down = new ArrayDeque<>();          // {place, height}, falling
    long water = 0;
    int i = 0;
    for (int h : heights) {
        int floor = 0;
        while (!down.isEmpty() && down.peek()[1] <= h) {
            int[] wall = down.pop();
            water += (long) (i - wall[0] - 1) * (wall[1] - floor);
            floor = wall[1];
        }
        if (!down.isEmpty()) water += (long) (i - down.peek()[0] - 1) * (h - floor);
        down.push(new int[] {i++, h});
    }
    return water;
}`),
      text("When a higher column comes, it closes lower ones. Each closed column gives a flat layer of water: the width between the two walls, times the height from the old floor to the new one. For `4 1 0 3 2 5` the total is 10."),
      note("When you see \"the next larger\", \"still visible\" or \"since when\", think of a stack whose values only fall or only rise."),
    ],
    check: {
      question: "Why can a house be removed from the stack as soon as a house of the same or a greater height comes after it?",
      options: ["The stack would become too large", "The new house stands nearer to the sea and stays there, so the old one is hidden for ever", "The heights arrive in sorted order", "It is stored in a second list"],
      answer: 1,
      why: "New houses only come on the sea side. What is hidden once cannot become visible again.",
    },
  },
  {
    slug: "trees-without-a-stack",
    title: "Trees without a stack",
    summary: "Walk through a tree without recursion, rebuild it from two lists, link its levels and lock parts of it.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A recursive walk through a tree is short, but it uses memory for each open call. In a tree with height h, that is O(h). A degenerate tree with a million nodes in one line ends with a `StackOverflowError`. So interviewers like to ask: \"and without recursion? And without any extra memory?\""),
      text("All methods use this node. Not every problem needs all links."),
      code("A node with links for all problems", `
static class Node {
    int value; Node left, right, parent, next;
    Node(int value) { this.value = value; }
}`),
      heading("Your own stack"),
      text("\"List the children before their parent, without recursion.\" This order is called postorder. It is the hardest of the three orders, because a node is seen twice on the way: once from the left child, and once from the right one. Only the second time may it be listed."),
      text("The recursion remembers for us which side is finished. Without it, one variable is enough: the node that was finished last."),
      code("Postorder with a stack", `
static List<Integer> childrenFirst(Node root) {      // left, right, node
    List<Integer> out = new ArrayList<>();
    Deque<Node> way = new ArrayDeque<>();
    Node n = root, done = null;
    while (n != null || !way.isEmpty()) {
        for (; n != null; n = n.left) way.push(n);
        Node top = way.peek();
        if (top.right != null && top.right != done) n = top.right;
        else { out.add(top.value); done = way.pop(); }
    }
    return out;
}`),
      text("If the right child of the top node was just finished, the node itself is next. Otherwise its right side must be visited first. Each node is pushed once and removed once: O(n) time, O(h) memory. Now the stack lies on the heap, where there is much more room than on the thread stack."),
      heading("No stack at all"),
      text("\"Each node knows its parent. List the values in the order left, node, right (inorder), with O(1) extra memory.\""),
      text("Imagine walking around the tree with one hand on its edge. At each node, only one thing matters: where did I come from?"),
      steps(
        "From above: go to the left. If there is no left child, list the node and go to the right, or up again.",
        "From the left child: list the node, then go right, or up.",
        "From the right child: everything is done, go up.",
      ),
      code("Where do I come from?", `
static List<Integer> inOrder(Node root) {            // needs parent links, no stack
    List<Integer> out = new ArrayList<>();
    Node from = null, n = root;
    while (n != null) {
        Node go;
        if (from == n.parent) {                      // we come from above
            if (n.left != null) go = n.left;
            else { out.add(n.value); go = n.right != null ? n.right : n.parent; }
        } else if (from == n.left) {                 // the left side is finished
            out.add(n.value);
            go = n.right != null ? n.right : n.parent;
        } else go = n.parent;                        // both sides are finished
        from = n;
        n = go;
    }
    return out;
}`),
      text("Every edge is used twice, once down and once up. So the time is O(n). This is worth a note: O(1) memory did not cost more time here, because the parent links already hold what the stack would hold."),
      text("Even without parent links it is possible. The method of Morris links the last node of a left subtree to its ancestor for a while and removes this link later. Know the name and the idea."),
      heading("Rebuild a tree from two lists"),
      text("\"You get the preorder (node, left, right) and the inorder (left, node, right) of a tree with different values. Build the tree.\""),
      code("Who is the root?", `
preorder   8  3 1 5  9 12
inorder    1 3 5  8  9 12`),
      text("The first value of the preorder, 8, is the root. In the inorder, 1 3 5 stand left of 8, so they form the left subtree. 9 and 12 form the right one. The same question remains for both parts."),
      text("Searching the root in the inorder each time costs O(n) for each node, and up to O(n²) in total. A hash map with the places repairs this."),
      code("Preorder gives the root, inorder the sizes", `
static Node rebuild(int[] pre, int[] in) {           // all values are different
    Map<Integer, Integer> place = new HashMap<>();
    for (int i = 0; i < in.length; i++) place.put(in[i], i);
    return build(pre, new int[] {0}, 0, in.length, place);
}
static Node build(int[] pre, int[] at, int lo, int hi, Map<Integer, Integer> place) {
    if (lo == hi) return null;
    Node n = new Node(pre[at[0]++]);                 // the root comes first
    int mid = place.get(n.value);
    n.left = build(pre, at, lo, mid, place);         // everything left of it
    n.right = build(pre, at, mid + 1, hi, place);
    return n;
}`),
      text("The array `at` with one element is a counter that all calls share. This works because the calls take the values in exactly the order of the list: root, whole left side, whole right side."),
      text("Which other pairs are enough? Postorder with inorder works in the same way from the back. Preorder with postorder is not enough: for a node with only one child, you cannot see whether the child is left or right. One list alone is enough if it also writes a sign for each missing child."),
      heading("Link each level"),
      text("\"Give each node a link to its right neighbour on the same level.\" A queue solves it with O(n) memory. But when level 3 is linked, we can walk along it like a list and link level 4. The links that you have made are the queue."),
      code("One level is the list for the next", `
static void linkLevels(Node root) {
    for (Node level = root; level != null; ) {
        Node helper = new Node(0), end = helper;     // helper: before the next level
        for (Node n = level; n != null; n = n.next) {
            if (n.left != null) end = end.next = n.left;
            if (n.right != null) end = end.next = n.right;
        }
        level = helper.next;
    }
}`),
      text("The helper node saves the question \"is this the first node of the level?\". The time is O(n), the memory O(1), and the tree may have any shape. For full trees you will also see a version that links `left` to `right` and `right` to `next.left`."),
      heading("Lock a part of the tree"),
      text("\"Folders form a tree. A user locks a folder. This is only allowed if no folder above it and none below it is locked. Make it O(h).\""),
      text("Looking up is easy with parent links. Looking down could mean visiting thousands of folders. So each folder must know the answer beforehand: how many locked folders are below me?"),
      code("A counter instead of a search", `
static final class Item {
    final Item parent;
    private boolean locked;
    private int lockedBelow;
    Item(Item parent) { this.parent = parent; }
    boolean lock() {
        if (locked || lockedBelow > 0) return false;
        for (Item p = parent; p != null; p = p.parent) if (p.locked) return false;
        locked = true;
        for (Item p = parent; p != null; p = p.parent) p.lockedBelow++;
        return true;
    }
    void unlock() {
        if (!locked) return;
        locked = false;
        for (Item p = parent; p != null; p = p.parent) p.lockedBelow--;
    }
}`),
      text("This is a general design idea. If a question about a subtree is slow, store the answer in the node and update it on the way up after each change. Each change costs O(h) and each question O(1)."),
      text("The interviewer asks next: \"and with several threads?\" Then two users could check at the same time and both succeed. The simplest right solution is one lock for the whole tree."),
      note("Always say whether your \"O(1) memory\" counts the call stack. Recursion is never free."),
    ],
    check: {
      question: "What tells the walk with parent links what to do at a node?",
      options: ["The value of the node", "The depth of the node", "The direction from which it arrives: from above, from the left or from the right child", "A list of visited nodes"],
      answer: 2,
      why: "Together with the links this one fact replaces the whole stack.",
    },
  },
  {
    slug: "heaps-in-unusual-places",
    title: "Heaps in unusual places",
    summary: "Use a small heap to sort data that is nearly in order, to merge rising and falling runs, and to peek into a big heap.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A heap answers one question again and again: which of the present candidates is the smallest? Adding and removing cost O(log size). So the art is to keep the group of candidates small."),
      text("In all problems of this lesson, ask: who can be next? If only k elements can be next, a heap of about k elements is enough."),
      heading("Nearly sorted data"),
      text("\"Messages arrive with time stamps. Because of the network, a message can be out of place, but by at most k places. Put them in order.\""),
      text("Sorting everything costs O(n log n) and needs all messages before it begins. But think about the first place: only the first k + 1 messages can belong there."),
      code("A waiting room for k + 1 messages", `
static void sortNearly(int[] a, int k) {     // nobody is more than k places away from home
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    int write = 0;
    for (int x : a) {
        heap.add(x);
        if (heap.size() > k) a[write++] = heap.remove();
    }
    while (!heap.isEmpty()) a[write++] = heap.remove();
}`),
      text("When the heap holds k + 1 messages, the smallest of them must be the next one. Nothing that comes later can be smaller, because it would have to move more than k places."),
      text("The time is O(n log k) and the extra memory O(k). It also works for an endless stream, with a delay of k messages. This is how real systems treat late events, but they often limit the delay by time."),
      heading("Rising and falling runs"),
      text("\"A measured value goes up and down a few times: `3 8 14 9 5 7 20 11`. Sort it faster than from zero.\""),
      text("Look at the runs: `3 8 14` rises, `9 5` falls, `7 20` rises, and `11` is alone. A falling run read backwards is a rising one. So we have a few sorted lists, and merging sorted lists is a known use of a heap."),
      text("Copying the runs into new lists is not necessary. A small record remembers where to read next and in which direction."),
      code("Merge runs without copying them", `
static int[] sortWaves(int[] a) {
    record Head(int value, int at, int end, int step) { }
    PriorityQueue<Head> heap = new PriorityQueue<>(Comparator.comparingInt(Head::value));
    for (int i = 0, j; i < a.length; i = j) {
        boolean up = i + 1 < a.length && a[i] <= a[i + 1];
        for (j = i + 1; j < a.length && (a[j - 1] <= a[j]) == up; ) j++;
        if (up) heap.add(new Head(a[i], i, j, 1));
        else heap.add(new Head(a[j - 1], j - 1, i - 1, -1));     // read a falling run backwards
    }
    int[] out = new int[a.length];
    for (int w = 0; w < out.length; w++) {
        Head h = heap.remove();
        out[w] = h.value();
        int at = h.at() + h.step();
        if (at != h.end()) heap.add(new Head(a[at], at, h.end(), h.step()));
    }
    return out;
}`),
      text("With k runs, the time is O(n log k) and the heap holds at most k records. For two or three runs that is almost linear. The sorting of objects in Java works with the same observation: it looks for runs that exist already and merges them."),
      text("Test this method with equal neighbours, a single value, and an empty array. The end of a run is where mistakes happen."),
      heading("The largest k of a big heap"),
      text("\"A max-heap with a million numbers lies in an array. Give me the four largest numbers, but do not change the array.\""),
      text("Removing four times changes it. Copying a million numbers for four of them is a waste. Sorting is worse."),
      text("Use what the heap promises: no child is larger than its parent. The largest is at place 0. The second largest is a child of place 0. In general, a place can only be next after its parent was taken."),
      code("A heap of places in another heap", `
static List<Integer> largest(int[] heap, int k) {        // heap: a max-heap, not changed
    List<Integer> out = new ArrayList<>();
    PriorityQueue<Integer> open =                        // places, the largest value first
        new PriorityQueue<>((p, q) -> Integer.compare(heap[q], heap[p]));
    if (heap.length > 0) open.add(0);
    while (out.size() < k && !open.isEmpty()) {
        int p = open.remove();
        out.add(heap[p]);
        for (int child = 2 * p + 1; child <= 2 * p + 2; child++)
            if (child < heap.length) open.add(child);
    }
    return out;
}`),
      code("The heap 40 31 25 12 30 8 24, k = 4", `
take 40    open: 31 25
take 31    open: 30 25 12
take 30    open: 25 12        (30 has no children)
take 25    open: 24 12 8`),
      text("Each round takes one place and adds at most two. So the heap has at most k + 1 places, and the total time is O(k log k). The size of the big heap plays no role at all. This surprises many people, so say it."),
      text("The same idea finds the k smallest sums of two sorted lists, or the next pages of a search: begin with the best candidate, and after taking it, open only its direct followers."),
      heading("The k-th largest so far"),
      text("\"After each new number, tell the k-th largest of all numbers until now.\" Keep the k largest in a heap, with the smallest of them on top. The top is the answer."),
      code("The top is the weakest of the best", `
static List<Integer> kthSoFar(Iterable<Integer> numbers, int k) {
    PriorityQueue<Integer> best = new PriorityQueue<>();         // the k largest, smallest on top
    List<Integer> out = new ArrayList<>();
    for (int x : numbers) {
        if (best.size() < k) best.add(x);
        else if (x > best.element()) { best.remove(); best.add(x); }
        if (best.size() == k) out.add(best.element());
    }
    return out;
}`),
      text("Beginners often take a heap with the largest on top here. Then the element that must leave is hard to find. Remember it as a club with k seats: at the door you only need to know the weakest member."),
      text("The case \"fewer than k numbers so far\" must be agreed on. This version returns nothing for it."),
      note("For \"k smallest\" take a heap with the largest on top, and for \"k largest\" one with the smallest on top. It is the opposite of what one thinks first."),
    ],
    check: {
      question: "Why does finding the k largest numbers in a max-heap not depend on the size of the heap?",
      options: ["Because the array is sorted", "Because a place becomes a candidate only after its parent was taken, so at most about 2k places are looked at", "Because the heap is copied only once", "Because k is always smaller than 10"],
      answer: 1,
      why: "Everything below a place that was not taken cannot be larger than that place, so it needs no look.",
    },
  },
  {
    slug: "searching-beyond-sorted-lists",
    title: "Searching beyond sorted lists",
    summary: "Apply binary search to places, real numbers, endless files and two lists at once, and let XOR find a wrong number.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Binary search does not need a sorted array. It needs a question whose answer changes only once: no, no, no, yes, yes. Then you may always throw away one half. The work in an interview is to find this question."),
      heading("A value at its own place"),
      text("\"A sorted array has different whole numbers, also negative ones. Is there a place i with `a[i] == i`?\" One loop is O(n)."),
      text("Look at the difference `a[i] - i`. The place grows by 1 in each step, and the value by at least 1, because all are different. So the difference never falls. Perhaps it is negative at first. But once it is 0 or more, it stays so until the end. That is our question."),
      code("Search the first place that is not too small", `
static int fixedPoint(int[] a) {             // sorted, all different; -1 if there is none
    int lo = 0, hi = a.length;
    while (lo < hi) {                        // first i with a[i] >= i
        int mid = (lo + hi) >>> 1;
        if (a[mid] >= mid) hi = mid; else lo = mid + 1;
    }
    return lo < a.length && a[lo] == lo ? lo : -1;
}`),
      text("For `-5 0 2 7 9` the answer is 2. The method finds the first such place, because it does not stop at any hit but goes on to the left."),
      text("And if values may repeat? Then the difference can fall, and the argument is gone. The interviewer wants to hear exactly this. You have to look at more places, although after a look you can sometimes jump: if `a[i]` is larger than i, the places between i and `a[i]` can be skipped, because their values are at least `a[i]`."),
      heading("A square root with a comma"),
      text("\"Compute the square root of a number without `Math.sqrt`.\" The question is: is `mid * mid` still at most x?"),
      text("Two traps wait here. First, where do you begin? The root of 0.25 is 0.5, which is larger than 0.25. So for x below 1 the upper border is 1 and not x."),
      text("Second, when do you stop? \"Until the borders are closer than 0.000001\" is bad for tiny and for huge numbers. Between large neighbours of the type `double` there is more space than that, so the loop would never end. Here is a stop that is always right: when no other `double` lies between the borders."),
      code("Stop when no number is left between", `
static double root(double x) {               // x >= 0
    double lo = 0, hi = Math.max(1, x);
    while (true) {
        double mid = lo + (hi - lo) / 2;
        if (mid == lo || mid == hi) return lo;   // no double lies between them
        if (mid * mid <= x) lo = mid; else hi = mid;
    }
}`),
      text("In my test, 100,000 random numbers between e^-50 and e^50 gave results that differ from `Math.sqrt` by at most two steps in the last place."),
      heading("A list without a known end"),
      text("\"Records are numbered from 0. You can read any number, and behind the end you get a sign for nothing. Find the record x.\" You do not know the length, so there is no upper border."),
      text("Make one: look at place 1, 2, 4, 8 and so on, until the value is large enough or the end is reached."),
      code("Double the step, then halve", `
static final long END = Long.MAX_VALUE;
static long find(LongUnaryOperator read, long x) {       // read gives END behind the last value
    long hi = 1;
    while (read.applyAsLong(hi) < x) hi *= 2;
    long lo = hi / 2;
    while (lo < hi) {                                    // first place with a value >= x
        long mid = (lo + hi) >>> 1;
        if (read.applyAsLong(mid) >= x) hi = mid; else lo = mid + 1;
    }
    return read.applyAsLong(lo) == x ? lo : -1;
}`),
      text("If x stands at place p, both parts need about log p steps. So this can even be better than normal binary search, when the wanted value stands near the front. It is called exponential search."),
      heading("The k-th smallest of two lists"),
      text("\"Two sorted lists hold scores. Find the k-th smallest of all together.\" Merging takes O(k). With a million scores in each list, there is a much faster way."),
      text("Think of the k smallest as a group. Some of them, say m, come from the front of a, and the other k - m from the front of b. Which m is right?"),
      text("If the value `a[m]` is smaller than the last value taken from b, then we took too few from a. This answer changes only once while m grows. So we search m."),
      code("Search the number of values from a", `
static int kth(int[] a, int[] b, int k) {    // k-th smallest of both, 1 <= k <= n + m
    int lo = Math.max(0, k - b.length), hi = Math.min(k, a.length);
    while (lo < hi) {                        // how many of the k come from a?
        int mid = (lo + hi) >>> 1;
        if (a[mid] < b[k - mid - 1]) lo = mid + 1; else hi = mid;
    }
    int fromA = lo == 0 ? Integer.MIN_VALUE : a[lo - 1];
    int fromB = lo == k ? Integer.MIN_VALUE : b[k - lo - 1];
    return Math.max(fromA, fromB);
}`),
      text("For `3 8 9 20` and `1 4 12` with k = 4, m = 2 is right: 3 and 8 from a, 1 and 4 from b. The larger one of the two last values, 8, is the answer."),
      text("The time is O(log min(n, k)). The first two lines matter: m is at most k and n, and at least k minus the length of b. With k in the middle, this method gives the median of two lists."),
      heading("One twice, one missing"),
      text("\"A table should hold the numbers 0 to n - 1. By a mistake, one number is there twice and another one is missing. Find both, in O(n) time and O(1) memory.\""),
      text("XOR all values with all places. Every number that is right appears twice and disappears. What remains is `twice ^ missing`. Both are mixed, but every 1 in the result is a bit where they differ."),
      text("Take one such bit. Split all values and places into two groups: with this bit, and without it. In each group, only one of the two wanted numbers remains."),
      code("Mix, then split by one bit", `
static int[] twiceAndMissing(int[] a) {      // 0..n-1, one value twice, one missing
    int both = 0;
    for (int i = 0; i < a.length; i++) both ^= i ^ a[i];
    int bit = both & -both;                  // a place where the two differ
    int x = 0;
    for (int i = 0; i < a.length; i++) {
        if ((i & bit) != 0) x ^= i;
        if ((a[i] & bit) != 0) x ^= a[i];
    }
    for (int v : a) if (v == x) return new int[] {x, x ^ both};
    return new int[] {x ^ both, x};
}`),
      text("In the end, one more walk tells which of the two is in the table. A solution with sums also works: the sum shows the difference, and the sum of the squares gives a second equation. But these numbers can become too large. XOR never overflows."),
      note("Before you write a binary search, write its question as a sentence that is first false and then true. If you cannot, the search is wrong."),
    ],
    check: {
      question: "A sorted array may contain equal values. Why does the search for `a[i] == i` fail?",
      options: ["Equal values cannot be sorted", "The middle is computed wrongly", "The difference between value and place can fall again, so one look no longer excludes a half", "The array could be empty"],
      answer: 2,
      why: "With different values, the difference never falls. That was the reason for throwing a half away.",
    },
  },
  {
    slug: "maps-that-remember-places",
    title: "Maps that remember places",
    summary: "Store the last place of each word, find the shortest stretch that covers several words, and update a hash step by step.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A hash map often answers \"have I seen this before?\". It becomes stronger if it also stores where. In this lesson the value in the map is nearly always a place."),
      heading("The nearest repetition"),
      text("\"In a text, find the smallest distance between two equal words.\" Comparing all pairs is O(n²)."),
      text("Stand on a word and look back. Which earlier equal word can give the smallest distance? Only the last one. All older ones are farther away, now and for ever."),
      code("Only the last place matters", `
static int nearestRepeat(String[] w) {       // smallest distance of two equal words, or -1
    Map<String, Integer> last = new HashMap<>();
    int best = Integer.MAX_VALUE;
    for (int i = 0; i < w.length; i++) {
        Integer before = last.put(w[i], i);
        if (before != null) best = Math.min(best, i - before);
    }
    return best == Integer.MAX_VALUE ? -1 : best;
}`),
      text("`Map.put` returns the old value, so one call reads and writes. Take an `Integer` and not an `int` for it, because the first time it is null. The time is O(n), and the memory grows with the number of different words."),
      heading("The shortest stretch with all words, from a stream"),
      text("\"Find the shortest stretch of a text that contains red, green and blue in any order.\" With the text in an array, two pointers and counts solve it. But now the words arrive one by one, and you cannot go back to move the left pointer."),
      text("Think again about the last place of each wanted word. The shortest stretch that ends here begins at the oldest of these last places. So we need a map that also knows which entry is the oldest."),
      code("The oldest last place is the begin", `
static int shortestCover(Iterable<String> stream, Set<String> wanted) {
    LinkedHashMap<String, Integer> last = new LinkedHashMap<>();   // oldest entry first
    int best = Integer.MAX_VALUE, i = 0;
    for (String w : stream) {
        if (wanted.contains(w)) {
            last.remove(w);                  // so that put moves it to the end
            last.put(w, i);
            if (last.size() == wanted.size())
                best = Math.min(best, i - last.firstEntry().getValue() + 1);
        }
        i++;
    }
    return best == Integer.MAX_VALUE ? -1 : best;
}`),
      text("A `LinkedHashMap` keeps the order in which keys were put in. Putting an existing key again does not change its place, therefore the `remove` before it. `firstEntry` exists since Java 21. Before that, one had to ask the iterator."),
      text("The memory depends only on the number of wanted words, and each word costs O(1). For `red blue green red red green blue` the answer is 3, for example `red blue green`."),
      heading("The words in a given order"),
      text("\"Now red, green and blue must appear in exactly this order. Other words may stand between them.\""),
      text("A table with one value for each key helps. `start[k]` is the latest begin of a stretch that contains the keys 0 to k in order and ends at the last place of key k."),
      text("When key k appears at place i, the best stretch is the best one for the keys before it, extended to here. So it takes over the begin of `start[k - 1]`."),
      code("Hand the begin on to the next key", `
static int shortestInOrder(String[] text, String[] keys) {         // keys are all different
    Map<String, Integer> number = new HashMap<>();
    for (int k = 0; k < keys.length; k++) number.put(keys[k], k);
    int[] start = new int[keys.length];      // start[k]: latest begin of keys 0..k in order
    Arrays.fill(start, -1);
    int best = Integer.MAX_VALUE;
    for (int i = 0; i < text.length; i++) {
        Integer k = number.get(text[i]);
        if (k == null) continue;
        start[k] = k == 0 ? i : start[k - 1];
        if (k == keys.length - 1 && start[k] >= 0) best = Math.min(best, i - start[k] + 1);
    }
    return best == Integer.MAX_VALUE ? -1 : best;
}`),
      text("Why is the latest begin the right one to keep? All stretches in question end at the same place. The one that begins last is the shortest, and it can be continued just as well as the others."),
      text("The time is O(n + number of keys). A first solution that starts at every \"red\" and runs to the right needs O(n²) in bad cases."),
      heading("Built from given bricks"),
      text("\"You have bricks with texts of equal length, such as `pot` and `tea`. At which places does the text contain all bricks one after the other, in any order, each used once?\" In `teapotcuppottea` the places are 0 and 9."),
      text("Trying all orders of m bricks gives up to m! texts. But the order does not matter, so count: how many of each brick are left?"),
      code("Count down what is left", `
static List<Integer> builtFrom(String s, String[] bricks) {        // bricks of equal length
    int len = bricks[0].length();
    Map<String, Integer> need = new HashMap<>();
    for (String b : bricks) need.merge(b, 1, Integer::sum);
    List<Integer> out = new ArrayList<>();
    for (int i = 0; i + len * bricks.length <= s.length(); i++) {
        Map<String, Integer> left = new HashMap<>(need);
        int k = 0;
        while (k < bricks.length) {
            String piece = s.substring(i + k * len, i + (k + 1) * len);
            if (left.merge(piece, -1, Integer::sum) < 0) break;    // unknown or used up
            k++;
        }
        if (k == bricks.length) out.add(i);
    }
    return out;
}`),
      text("Because all bricks are equally long, there is only one way to cut the text for each start. If a piece is unknown, `merge` writes -1, and the loop ends as well. With m bricks of length len, the time is O(n * m * len)."),
      text("Without equal lengths, the cut is not clear any more, and the problem becomes much harder. Always ask whether such a simplifying condition holds."),
      heading("A fingerprint that follows each move"),
      text("\"A game program must recognise positions that it has already examined. The board has 64 cells. Compute a hash for each position, quickly.\" Hashing all cells for each position costs 64 steps, although one move changes only two cells."),
      text("Give each pair of cell and piece its own random 64-bit number. The hash of a position is the XOR of the numbers of all pieces on the board. Since `x ^ x` is 0, you take a piece away by the same operation with which you put it there."),
      code("Take out with XOR, put in with XOR", `
static final class Board {
    private final long[][] mark;             // one random number for each cell and piece
    private final int[] cell;                // 0 = empty
    private long hash;
    Board(int cells, int pieces, Random r) {
        mark = new long[cells][pieces + 1];
        for (long[] row : mark) for (int p = 1; p <= pieces; p++) row[p] = r.nextLong();
        cell = new int[cells];
    }
    void put(int at, int piece) {            // piece 0 empties the cell
        hash ^= mark[at][cell[at]] ^ mark[at][piece];
        cell[at] = piece;
    }
    void move(int from, int to) {
        int p = cell[from];
        put(from, 0);
        put(to, p);
    }
    long hash() { return hash; }
}`),
      text("Moving a piece costs a fixed number of steps, no matter how large the board is. If a move captures a piece, `put` removes the old one as well. A complete game also gives random numbers to the other facts of the position, such as who is to move."),
      text("Two different positions can have the same hash. With 64 random bits this is very rare, but a careful program compares the positions if the hashes are equal. This technique is called Zobrist hashing. The rolling hash for texts follows the same idea: repair the old value and do not compute a new one."),
      note("Do not use an object as a key and change it afterwards. The map will look in the wrong place and say that the key is not there. Records with unchangeable fields are good keys."),
    ],
    check: {
      question: "Why must the stream method remove a wanted word before it puts it into the `LinkedHashMap` again?",
      options: ["Otherwise the new place is not stored", "Otherwise the entry keeps its old rank, and the first entry is not the one with the oldest place", "Otherwise the map would contain the word twice", "To save memory"],
      answer: 1,
      why: "The value would be updated, but the order of the entries still shows the first time of putting in.",
    },
  },
  {
    slug: "sort-first-then-think",
    title: "Sort first, then think",
    summary: "See how sorting makes time spans, team photos and a fair salary limit simple, and learn to treat open and closed ends.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Sorting costs O(n log n). In return, a lot becomes visible: equal things stand together, neighbours are close, and everything smaller stands on one side. If your first idea is O(n²), ask what sorting would change. If the order of the input itself is the question, sorting does not help."),
      heading("Put one more booking into a plan"),
      text("\"A plan holds bookings in order. None of them touch each other. Add one more and join everything that touches.\" You could append it and call the known method that sorts and merges. This is O(n log n). But the plan is already in order, so one walk is enough."),
      text("There are three phases: bookings completely before the new one, bookings that touch it, and bookings after it."),
      code("Before, touching, after", `
record Span(int from, int to) { }            // both ends belong to it
static List<Span> insert(List<Span> plan, Span x) {      // plan: sorted, nothing touches
    List<Span> out = new ArrayList<>();
    int i = 0, from = x.from(), to = x.to();
    while (i < plan.size() && plan.get(i).to() < from) out.add(plan.get(i++));
    for (; i < plan.size() && plan.get(i).from() <= to; i++) {
        from = Math.min(from, plan.get(i).from());
        to = Math.max(to, plan.get(i).to());
    }
    out.add(new Span(from, to));
    while (i < plan.size()) out.add(plan.get(i++));
    return out;
}`),
      text("With the plan 1-3, 6-8, 10-12, 15-18 and the new booking 7-11, the second phase swallows 6-8 and 10-12, and the result is 1-3, 6-12, 15-18."),
      text("Why three loops and not one loop with many conditions? Each phase has one simple rule, and the reader can check the borders one by one. Do not insert into the middle of an `ArrayList` in a loop, since each insert moves the rest."),
      heading("Does the end belong to it?"),
      text("\"Join time spans whose ends can be open or closed.\" Closed means that the end point belongs to the span. An open end does not. So \"1 to 3, open\" and \"3 to 5, open\" leave a hole: the point 3 itself is in none of them."),
      text("Write down the three questions, and each has its own answer for equal numbers."),
      list(
        "Sorting: with the same begin, the closed one comes first, because it begins a little earlier.",
        "Joining: with the end of one equal to the begin of the next, they join if at least one of the two is closed.",
        "Extending: with equal ends, a closed end wins over an open one.",
      ),
      code("Three places where equality matters", `
record End(double at, boolean closed) { }
record Range(End from, End to) { }
static List<Range> union(List<Range> ranges) {
    List<Range> s = new ArrayList<>(ranges);
    s.sort(Comparator.comparingDouble((Range r) -> r.from().at())
            .thenComparing(r -> !r.from().closed()));    // closed begins come first
    List<Range> out = new ArrayList<>();
    for (Range r : s) {
        Range last = out.isEmpty() ? null : out.getLast();
        boolean joined = last != null && (r.from().at() < last.to().at()
                || r.from().at() == last.to().at() && (r.from().closed() || last.to().closed()));
        if (!joined) out.add(r);
        else if (r.to().at() > last.to().at()
                || r.to().at() == last.to().at() && r.to().closed())
            out.set(out.size() - 1, new Range(last.from(), r.to()));
    }
    return out;
}`),
      text("Many bugs in calendars come from this. For your own programs there is a simple convention: the begin belongs to it, the end does not. Then 9-10 and 10-11 follow each other without a gap and without an overlap, and the length is simply end minus begin."),
      heading("Peak load"),
      text("\"Each call uses a line with a certain bandwidth from one time to another. What is the largest load at any time?\" The load changes only when something begins or ends. So store the changes, sorted by time, and add them up."),
      code("Collect the changes, then add them up", `
record Call(int from, int to, int load) { }  // \`to\` does not belong to it any more
static int peak(List<Call> calls) {
    TreeMap<Integer, Integer> change = new TreeMap<>();
    for (Call c : calls) {
        change.merge(c.from(), c.load(), Integer::sum);
        change.merge(c.to(), -c.load(), Integer::sum);
    }
    int now = 0, best = 0;
    for (int d : change.values()) best = Math.max(best, now += d);
    return best;
}`),
      text("Changes at the same time are added in one entry of the `TreeMap`. So a call that ends at 10 and one that begins at 10 do not count together. If the end should belong to the call, this must be different: at equal times, first all begins and then all ends."),
      heading("One team behind the other"),
      text("\"Two teams of equal size are photographed. Each person in the back row must be taller than the person in front. The rows must be complete teams. Is it possible?\" Trying all orders costs n!."),
      text("Sort both teams and compare first with first, second with second and so on."),
      code("Smallest behind smallest", `
static boolean canStandBehind(int[] back, int[] front) {     // teams of equal size
    int[] b = back.clone(), f = front.clone();
    Arrays.sort(b);
    Arrays.sort(f);
    for (int i = 0; i < b.length; i++) if (b[i] <= f[i]) return false;
    return true;
}`),
      text("Why is this enough? Take any valid arrangement, and look at two pairs in which the front people are in the wrong order. Swap the two back people so that the shorter one stands behind the shorter one. Say the front people are 160 and 170, and the back people behind them are 185 and 175. After the swap, 175 stands behind 160, and 185 behind 170. Both pairs still fit: 175 was taller than 170, so it is taller than 160, and 185 is even taller than 175. Step by step you reach the sorted arrangement."),
      text("Such a proof is called an exchange argument. You will meet it again for greedy methods."),
      heading("A fair limit"),
      text("\"There are 210 coins for bonuses. The wishes are 90, 30, 100, 40 and 20. Find a limit: whoever wishes less gets the wish, everybody else gets exactly the limit. All the money shall be used.\""),
      text("You could try limits with binary search and stop when it is close enough. Sorting gives the exact answer."),
      text("Go through the wishes from small to large, and divide the money that is left by the number of people that are left. If this share covers the next wish, pay it. If not, the share is the limit."),
      code("Pay the small wishes, share the rest", `
static double cap(double[] wishes, double money) {           // infinite: everybody gets all
    double[] w = wishes.clone();
    Arrays.sort(w);
    double paid = 0;                                         // to those below the cap
    for (int i = 0; i < w.length; i++) {
        double share = (money - paid) / (w.length - i);
        if (share < w[i]) return share;
        paid += w[i];
    }
    return Double.POSITIVE_INFINITY;
}`),
      code("By hand", `
wish 20    share 210 / 5 = 42    pay 20, left 190
wish 30    share 190 / 4 = 47.5  pay 30, left 160
wish 40    share 160 / 3 = 53.3  pay 40, left 120
wish 90    share 120 / 2 = 60    too little: the limit is 60`),
      text("The share never falls while small wishes are paid, because each of them takes less than an equal part. So a person who was paid never exceeds the limit. Networks and schedulers divide their capacity in this way, under the name max-min fairness."),
      text("Follow-up: \"the money changes every day, but the wishes stay\". Then keep the wishes sorted, together with their sums from the start, and find the right place with binary search in O(log n)."),
      note("Sorting changes the array of the caller. Make a copy, or say aloud that you change the input."),
    ],
    check: {
      question: "Two spans 2 to 4 and 4 to 6 meet at 4. When do they join into one span without a hole?",
      options: ["Only if both ends at 4 are closed", "Never", "If at least one of the two ends at 4 is closed", "Only if both ends at 4 are open"],
      answer: 2,
      why: "The point 4 only has to belong to one of them. If both are open, nobody covers it.",
    },
  },
  {
    slug: "ordered-trees-at-work",
    title: "Ordered trees at work",
    summary: "Use search trees and their Java classes for the next larger key, close values, gifts to everybody and rebuilt trees.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A hash map finds an exact key. A search tree also answers \"what comes next?\", \"what is the largest?\" and \"what lies between?\". In Java these are `TreeMap` and `TreeSet`, with `higher`, `ceiling`, `lower`, `floor`, `first`, `last` and `subSet`. In interviews you use them, and sometimes you must show how they work inside."),
      heading("The next larger key"),
      text("A node here has a `key` and the links `left` and `right`. \"Find the smallest key that is larger than 23.\" Going through all keys is O(n). In the tree, each comparison decides for one side."),
      text("If the present key is larger than 23, it is a candidate. But on its left side there may be a better one. So remember it and go left. If it is not larger, everything on its left side is out as well, so go right."),
      code("Remember a candidate, look for a better one", `
static Node firstAfter(Node n, int key) {        // smallest key that is larger, or null
    Node best = null;
    while (n != null)
        if (n.key > key) { best = n; n = n.left; }   // good, but maybe there is a smaller one
        else n = n.right;
    return best;
}`),
      text("The time is O(h). `TreeSet.higher` does the same. This pattern, \"remember and go on\", also finds the first place of equal values: do not stop at a hit."),
      text("Take care with keys that count: `subSet(a, b).size()` looks cheap, but it walks through all the elements between the two borders."),
      heading("A tree from one list"),
      text("In general, one list is not enough to rebuild a tree. For a search tree, the preorder alone is enough, because the values tell the side."),
      text("For `8 3 1 5 9 12`, the root is 8. All smaller values stand directly behind it, then the larger ones. Looking for the border each time can cost O(n²). Better: give each call an upper limit. A value that is not below the limit belongs to somebody above."),
      code("The limit says who must stop", `
static Node fromPreorder(int[] keys) { return build(keys, new int[] {0}, Long.MAX_VALUE); }
static Node build(int[] keys, int[] at, long limit) {
    if (at[0] == keys.length || keys[at[0]] >= limit) return null;   // not in this subtree
    Node n = new Node(keys[at[0]++]);
    n.left = build(keys, at, n.key);
    n.right = build(keys, at, limit);
    return n;
}`),
      text("Each value is looked at a fixed number of times, so it is O(n). The limit is a `long`, so that the largest `int` can be a key too. The inorder alone would not be enough: it is just the sorted list, and that is the same for every search tree with these keys."),
      heading("Close values from several lists"),
      text("\"Three shops have sorted lists of delivery days. Choose one day from each list so that the days lie as close together as possible.\" For `5 11 18`, `2 9 14` and `7 16`, trying all combinations gives 3 * 3 * 2 = 18. With ten lists of a thousand values, it is hopeless."),
      text("Begin with the first value of each list. The distance is the largest minus the smallest. How can it get smaller? Moving any value except the smallest only goes up and does not help the lower border. So the smallest must move on in its list."),
      code("Always move the smallest one", `
static int[] closest(int[][] lists) {            // sorted lists; one value of each, close together
    record Pick(int value, int list, int at) { }
    TreeSet<Pick> now = new TreeSet<>(
        Comparator.comparingInt(Pick::value).thenComparingInt(Pick::list));
    for (int l = 0; l < lists.length; l++) now.add(new Pick(lists[l][0], l, 0));
    int[] best = null;
    while (true) {
        Pick low = now.pollFirst();              // the smallest must move on
        int high = now.isEmpty() ? low.value() : Math.max(low.value(), now.last().value());
        if (best == null || high - low.value() < best[1] - best[0])
            best = new int[] {low.value(), high};
        int at = low.at() + 1;
        if (at == lists[low.list()].length) return best;
        now.add(new Pick(lists[low.list()][at], low.list(), at));
    }
}`),
      text("The answer in the example is 5 to 9, with the 7 in between. With k lists and n values in total, the time is O(n log k). When one list has ended, we can stop, because its last value was the smallest and cannot go up."),
      text("Notice the comparator: it compares the list number for equal values. Without it, the `TreeSet` would treat two equal days as the same element and lose one of them."),
      heading("A gift to everybody"),
      text("\"Players have points. You need: set the points of a player, add points to all players at once, and name the best players.\" Adding to all is O(n) if you really change each player."),
      text("Do not change them. Store one number for the gifts, and store the points of each player without the gifts that came before. Whoever joins later must not profit from old gifts, so subtract the gift when storing."),
      code("Two maps and one number for all", `
static final class Points {                      // points for many players
    private final Map<String, Long> stored = new HashMap<>();
    private final TreeMap<Long, Set<String>> byPoints = new TreeMap<>();
    private long gift = 0;                       // belongs to everybody
    void set(String name, long points) {
        remove(name);
        stored.put(name, points - gift);
        byPoints.computeIfAbsent(points - gift, p -> new HashSet<>()).add(name);
    }
    void remove(String name) {
        Long old = stored.remove(name);
        if (old == null) return;
        Set<String> group = byPoints.get(old);
        group.remove(name);
        if (group.isEmpty()) byPoints.remove(old);
    }
    void addToAll(long points) { gift += points; }
    Long get(String name) { Long p = stored.get(name); return p == null ? null : p + gift; }
    Set<String> best() { return byPoints.isEmpty() ? Set.of() : byPoints.lastEntry().getValue(); }
}`),
      text("The order between players never changes through a gift, because all move by the same amount. Therefore the tree stays right. This is the idea \"store the common change once\". You find it again in range trees and in graphics programs."),
      text("Two structures hold the same facts here, so each change must update both. Hide them in one class, and nobody can forget it. A player object as a key inside the tree, whose points change later, would destroy the order."),
      heading("Numbers in order without a tree"),
      text("\"Take all numbers a + b * root of 2, where a and b are whole numbers from 0 on. List the k smallest.\" A `TreeSet` works: take the smallest, then add this number plus 1 and plus the root. This costs O(k log k)."),
      text("There is a neater way. Every number except 0 is an earlier number plus 1 or plus the root. So keep two places in the result list: which number is next for \"plus 1\", and which is next for \"plus root\"."),
      code("Two places in the result list", `
record Num(int a, int b) {                       // stands for a + b * sqrt(2)
    double value() { return a + b * Math.sqrt(2); }
}
static List<Num> firstNumbers(int k) {
    List<Num> v = new ArrayList<>(List.of(new Num(0, 0)));
    for (int i = 0, j = 0; v.size() < k; ) {
        Num plusOne = new Num(v.get(i).a() + 1, v.get(i).b());
        Num plusRoot = new Num(v.get(j).a(), v.get(j).b() + 1);
        Num next = plusOne.value() <= plusRoot.value() ? plusOne : plusRoot;
        v.add(next);
        if (next.equals(plusOne)) i++;
        if (next.equals(plusRoot)) j++;          // both move if both made the same number
    }
    return v;
}`),
      text("Why does the record hold a and b and not just the `double`? My first version added `double` values, and the test failed at once. 1 + root and root + 1 can be computed in different ways and differ in the last digit, so the same number appeared twice. With whole numbers a and b, equal is really equal."),
      text("The same method with the factors 2, 3 and 5 lists all numbers that have no other prime factors."),
      note("If a problem says \"at any time\", \"after each change\" and \"the largest\", think of a `TreeMap` with a second map beside it."),
    ],
    check: {
      question: "Why must the comparator of the `TreeSet` also compare the list number?",
      options: ["To sort the lists by length", "To save memory", "Otherwise the set could not find its last element", "Two entries with equal values would count as the same element, and one would be lost"],
      answer: 3,
      why: "A `TreeSet` decides by the comparator alone whether something is already there. The result 0 means \"the same\".",
    },
  },
  {
    slug: "recursion-that-builds",
    title: "Recursion that builds",
    summary: "Build all tree shapes, cut words into mirrored pieces, tile a floor, solve a Sudoku and combine reports from below.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A recursive method should be read like a promise: \"for a smaller input, this call already does the right thing\". You then only write how to get from the smaller results to the whole. Do not follow every call in your head."),
      text("There are two families. In the first, the calls build many solutions, one after the other. In the second, each call returns a report, and the caller combines the reports."),
      heading("All shapes of a tree"),
      text("\"List all shapes that a binary tree with n nodes can have.\" With 3 nodes there are 5."),
      text("One node is the root. The other n - 1 nodes are shared between left and right: 0 and n - 1, 1 and n - 2, and so on. For each split, every left shape can go together with every right shape."),
      code("Split, then combine all with all", `
record Tree(Tree left, Tree right) { }
static List<Tree> shapes(int n) {                // all shapes of a binary tree with n nodes
    List<Tree> out = new ArrayList<>();
    if (n == 0) out.add(null);
    for (int left = 0; left < n; left++)
        for (Tree l : shapes(left))
            for (Tree r : shapes(n - 1 - left)) out.add(new Tree(l, r));
    return out;
}`),
      text("The counts are 1, 1, 2, 5, 14, 42, 132 and so on, the Catalan numbers. They grow nearly fourfold each time. No method can be faster than the size of its output, and this is a good sentence for all \"list everything\" problems."),
      text("Notice that null is in the list for n = 0. If you return an empty list there, the loops find nothing to combine, and the result is empty for every n. This is the most frequent mistake."),
      heading("Mirrored pieces"),
      text("\"Cut `noonabbad` into pieces that read the same from both sides. List all ways.\" One way is `noon abba d`."),
      text("Choose the first piece. It must be mirrored. The rest is the same problem. Before the next choice, take the piece back."),
      code("Choose, go on, take back", `
static void pieces(String s, int from, List<String> sofar, List<List<String>> out) {
    if (from == s.length()) { out.add(List.copyOf(sofar)); return; }
    for (int to = from + 1; to <= s.length(); to++) {
        if (!mirror(s, from, to - 1)) continue;
        sofar.add(s.substring(from, to));        // choose
        pieces(s, to, sofar, out);               // go on
        sofar.removeLast();                      // take back
    }
}
static boolean mirror(String s, int i, int j) {
    while (i < j && s.charAt(i) == s.charAt(j)) { i++; j--; }
    return i >= j;
}`),
      text("The list `sofar` is shared by all calls, and `List.copyOf` stores a snapshot of it. Without the copy, all entries of the result would be the same list, which is empty at the end."),
      text("With n equal letters every cut is allowed, so there are 2 to the power n - 1 results. A follow-up asks only for the smallest number of pieces. Then you do not need the list, and a table is much faster. You will see it in the lesson about tables."),
      heading("A floor with one hole"),
      text("\"A square floor has 8 times 8 cells. One cell anywhere is taken by a pillar. Cover the rest with tiles in the form of an L, each covering three cells.\" The side length is a power of two."),
      text("A search by trying is very slow. Is there a step to a smaller floor? Divide the floor into four quarters. One of them has the pillar, so it is the same problem with half the size. But the three others have no pillar, and the promise does not fit them."),
      text("Make it fit. Put one tile over the centre, so that it covers one corner cell of each of the three other quarters. Now each quarter has exactly one cell that is taken."),
      code("One tile in the centre makes four equal problems", `
static void tile(int[][] a, int top, int left, int size, int row, int col, int[] number) {
    if (size == 1) return;                       // (row, col) is the cell that is already used
    int half = size / 2, id = ++number[0];
    for (int q = 0; q < 4; q++) {
        int t = top + q / 2 * half, l = left + q % 2 * half;
        boolean inside = row >= t && row < t + half && col >= l && col < l + half;
        int r = inside ? row : top + half - 1 + q / 2;      // else: the corner at the centre
        int c = inside ? col : left + half - 1 + q % 2;
        if (!inside) a[r][c] = id;
        tile(a, t, l, half, r, c, number);
    }
}`),
      code("A floor of 4 times 4; the pillar is marked 0", `
2 0 3 3
2 2 1 3
4 1 1 5
4 4 5 5`),
      text("Tile 1 lies in the centre. Every cell is written once, so the time is proportional to the number of cells. The trick is general: if a part does not look like the original problem, change it until it does."),
      heading("Fill in a Sudoku"),
      text("\"Fill the empty cells so that each row, column and block has all digits from 1 to 9.\" First, how do you check a finished grid? With one set of digits for each row, column and block, in one walk."),
      text("To solve it, go to the next empty cell, try each digit that fits, and continue. If nothing fits, return false, and the caller tries its next digit."),
      code("Try only what fits", `
static boolean solve(int[][] g, int cell) {      // 0 = empty cell; cells 0 to 80
    while (cell < 81 && g[cell / 9][cell % 9] != 0) cell++;
    if (cell == 81) return true;
    int r = cell / 9, c = cell % 9;
    for (int d = 1; d <= 9; d++) {
        if (!fits(g, r, c, d)) continue;
        g[r][c] = d;
        if (solve(g, cell + 1)) return true;
        g[r][c] = 0;
    }
    return false;
}
static boolean fits(int[][] g, int r, int c, int d) {
    for (int i = 0; i < 9; i++)
        if (g[r][i] == d || g[i][c] == d || g[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d)
            return false;
    return true;
}`),
      text("Only the row, the column and the block of the new digit are checked, because the rest was right before. The block begins at `r / 3 * 3`, and `i / 3` and `i % 3` walk through its nine cells."),
      text("Trying all fillings and checking at the end would never finish. A better order makes the search even smaller: take the cell with the fewest possible digits next."),
      heading("Reports from below"),
      text("\"Villages are linked by roads of different lengths, and there is exactly one way between any two. How long is the longest way?\" Start at any village and see it as the root of a tree."),
      text("The longest way has a highest village. There, it joins the two deepest ways down. So each village needs two numbers from every child: the deepest way below it, and the longest way anywhere below it."),
      code("Two numbers from every child", `
record Road(int length, Village to) { }
record Village(List<Road> roads) { }
static int[] deep(Village v) {                   // {deepest way down, longest way anywhere}
    int first = 0, second = 0, longest = 0;
    for (Road r : v.roads()) {
        int[] below = deep(r.to());
        int way = r.length() + below[0];
        if (way > first) { second = first; first = way; }
        else second = Math.max(second, way);
        longest = Math.max(longest, below[1]);
    }
    return new int[] {first, Math.max(longest, first + second)};
}`),
      text("It is important not to mix them. The caller extends only the deepest way. The longest way may lie completely inside a subtree and can only be passed on. One walk is enough: O(n)."),
      note("When a recursive solution is hard to find, ask \"what would I like to know from my children?\" and return exactly this."),
    ],
    check: {
      question: "In the tile problem, why is one tile laid over the centre?",
      options: ["To cover as many cells as possible", "Because the pillar is always in the centre", "So that each quarter has exactly one taken cell and becomes the same problem in small", "To have an even number of tiles"],
      answer: 2,
      why: "The recursion needs parts that look like the whole. The centre tile gives a taken cell to the three quarters without a pillar.",
    },
  },
  {
    slug: "counting-scores-and-ways",
    title: "Counting scores and ways",
    summary: "Count how results can come about, with and without order, follow two teams, and trace patterns through a grid.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("\"How many ways?\" is a typical question for a table. Each cell holds the number of ways to reach a smaller result. The hard part is to decide what counts as the same way. Ask this first."),
      text("In our invented ball game, a goal gives 2 points and a long throw gives 3."),
      heading("With order or without"),
      text("\"A team has 7 points. How could that happen?\" Without order, there is one way: two goals and one long throw. With order there are three: 2 2 3, 2 3 2 and 3 2 2."),
      text("The simple recursion subtracts each possible score and counts. It visits the same rest again and again, so its time explodes. Both tables below cost only O(score * kinds). They differ in one thing: which loop is outside."),
      code("Two loops, two meanings", `
static long[] mixes(int score, int[] points) {       // {without order, with order}
    long[] mix = new long[score + 1], row = new long[score + 1];
    mix[0] = row[0] = 1;
    for (int p : points)                             // each kind once, outside
        for (int s = p; s <= score; s++) mix[s] += mix[s - p];
    for (int s = 1; s <= score; s++)                 // each sum once, outside
        for (int p : points) if (p <= s) row[s] += row[s - p];
    return new long[] {mix[score], row[score]};
}`),
      list(
        "Kinds outside: first all sums with goals only, then long throws are added. Each combination is found once, in one fixed order of kinds. That counts without order.",
        "Sums outside: for each sum we ask what the last score was. Different last scores give different ways. That counts with order.",
      ),
      code("The first sums, with 2 and 3 points", `
points          0 1 2 3 4 5 6 7
without order   1 0 1 1 1 1 2 1
with order      1 0 1 1 1 2 2 3`),
      text("Check 6 without order: 2 2 2 and 3 3. With order it is the same number, because each of them has equal parts only. For 12 points with the scores 2, 3 and 7, I got 4 and 18."),
      text("Exchange the loops by accident, and the program still runs and returns a plausible number. So test with a tiny example that you count by hand."),
      heading("The course of a whole game"),
      text("\"A game ended 5 to 3. In how many orders can the scores have come?\" Now both teams share one time line. The state is a pair: points of A, points of B."),
      text("What was the last event? Either A scored, or B did, with each kind of score."),
      code("Look at the last event", `
static long courses(int a, int b, int[] points) {    // ways from 0:0 to a:b
    long[][] w = new long[a + 1][b + 1];
    w[0][0] = 1;
    for (int i = 0; i <= a; i++)
        for (int j = 0; j <= b; j++)
            for (int p : points) {
                if (p <= i) w[i][j] += w[i - p][j];  // the last points went to A
                if (p <= j) w[i][j] += w[i][j - p];  // ... or to B
            }
    return w[a][b];
}`),
      text("For 5 to 3 there are 6 ways: A needs one goal and one long throw, B needs one long throw, and three different events have 6 orders. The time is O(a * b * kinds)."),
      text("A good check: with one kind of score that gives 1 point, the table counts the paths through a grid. You know these numbers already."),
      heading("How often can the lead change?"),
      text("\"The game ended 10 to 6. How many times can the leading team have changed at most?\" The pair of points is not enough now. At 5 to 5 it matters who was leading before."),
      text("If the state does not hold enough, add what is missing. Here it is the last leader."),
      code("The state gets a third part", `
static int leadChanges(int a, int b, int[] points) { // -1: this result is impossible
    int[][][] best = new int[a + 1][b + 1][3];       // last leader: 0 nobody, 1 A, 2 B
    for (int[][] x : best) for (int[] y : x) Arrays.fill(y, -1);
    best[0][0][0] = 0;
    for (int i = 0; i <= a; i++)
        for (int j = 0; j <= b; j++)
            for (int last = 0; last < 3; last++) {
                if (best[i][j][last] < 0) continue;
                for (int p : points) {
                    step(best, i, j, last, i + p, j);
                    step(best, i, j, last, i, j + p);
                }
            }
    return Arrays.stream(best[a][b]).max().getAsInt();
}
static void step(int[][][] best, int i, int j, int last, int i2, int j2) {
    if (i2 >= best.length || j2 >= best[0].length) return;
    int now = i2 > j2 ? 1 : j2 > i2 ? 2 : last;      // a draw keeps the old leader
    int changes = best[i][j][last] + (last != 0 && now != last ? 1 : 0);
    best[i2][j2][now] = Math.max(best[i2][j2][now], changes);
}`),
      text("The value -1 marks what cannot be reached, such as 1 point. It must differ from 0 changes. For 10 to 6 the answer is 5."),
      text("This is the most important step in this whole family: \"what must I know about the past, so that the future does not depend on anything else?\" Too little gives wrong results. Too much makes the table huge."),
      heading("Digits that never fall"),
      text("\"How many numbers with k digits have digits that never get smaller, such as 1377?\" Counting them one by one takes 10^k steps."),
      text("Add one digit at the end. What must we know about the number so far? Only its last digit."),
      code("One value for each last digit", `
static long rising(int places) {                     // 1377 counts, 1373 does not
    long[] end = new long[10];                       // end[d]: numbers whose last digit is d
    for (int d = 1; d <= 9; d++) end[d] = 1;
    for (int k = 2; k <= places; k++)
        for (int d = 1; d <= 9; d++) end[d] += end[d - 1];
    return Arrays.stream(end).sum();
}`),
      text("`end[d - 1]` was already updated in this round, so it contains the sum of all smaller digits. This is a small trick that saves a third loop. The answers begin with 9, 45, 165. For six digits there are 3,003. The time is O(k) with 9 steps for each digit."),
      heading("A pattern in a grid"),
      text("\"A grid contains numbers. Can you walk through it so that the numbers on your way are 1, 3, 2, 3? You go up, down, left or right, and you may visit a cell again.\""),
      text("Searching from each cell branches at every step, up to 4 ways each time. But since cells may be visited again, the past does not matter. Only one thing counts: in which cells can the first k numbers of the pattern end?"),
      code("Carry a set of possible end cells", `
static boolean trace(int[][] grid, int[] pattern) {  // neighbours: up, down, left, right
    int rows = grid.length, cols = grid[0].length;
    boolean[][] here = new boolean[rows][cols];      // can the pattern so far end here?
    for (int k = 0; k < pattern.length; k++) {
        boolean[][] next = new boolean[rows][cols];
        boolean any = false;
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (grid[r][c] == pattern[k] && (k == 0 || near(here, r, c)))
                    any = next[r][c] = true;
        if (!any) return false;
        here = next;
    }
    return true;
}
static boolean near(boolean[][] h, int r, int c) {
    return r > 0 && h[r - 1][c] || r + 1 < h.length && h[r + 1][c]
        || c > 0 && h[r][c - 1] || c + 1 < h[0].length && h[r][c + 1];
}`),
      text("The time is O(cells * length of the pattern), and two grids are enough. The search with branches could need up to 4 to the power of the length."),
      text("And if no cell may be used twice? Then the past does matter: which cells are used already. The table would need a state for each set of cells. So one goes back to a search that takes steps back. One small word in the task changes the whole method, so ask about it."),
      note("Write the meaning of a table cell as one full sentence, for example \"`w[i][j]` is the number of orders that lead to i to j\". If you cannot say it, do not write the loops."),
    ],
    check: {
      question: "You count the ways to reach a sum, and the loop over the kinds of score is inside the loop over the sums. What do you count?",
      options: ["The combinations, without order", "The sequences, where a different order is a different way", "The largest number of scores", "The number of kinds that are used"],
      answer: 1,
      why: "For each sum you ask what the last score was. So 2 then 3 and 3 then 2 are counted apart.",
    },
  },
  {
    slug: "tables-with-a-twist",
    title: "Tables with a twist",
    summary: "Cut into the fewest pieces, play against a clever opponent, break lines well, drop cups and match small patterns.",
    level: "advanced",
    minutes: 12,
    body: [
      text("You know tables that follow from \"take it or leave it\". The problems here use the same tool, but the state or the question must first be turned around. In each one, look for the sentence that describes a cell."),
      heading("The fewest mirrored pieces"),
      text("\"Cut a word into as few pieces as possible, so that each piece reads the same from both sides.\" For `noonabbad` it is 3: `noon`, `abba`, `d`."),
      text("Let `best[i]` be the answer for the first i letters. The last piece runs from some j to i, so we need the smallest `best[j] + 1` over all j for which this piece is mirrored. Checking each piece letter by letter would make it O(n³)."),
      text("Turn it around: do not check pieces, grow them. Every mirrored piece has a centre. Start there and go outwards as long as the letters agree. Each step gives a valid piece and improves one cell."),
      code("Grow pieces from their centre", `
static int fewestPieces(String s) {              // each piece reads the same from both sides
    int n = s.length();
    int[] best = new int[n + 1];                 // best[i]: pieces for the first i letters
    Arrays.fill(best, 1, n + 1, n);
    for (int centre = 0; centre < n; centre++)
        for (int extra = 0; extra < 2; extra++)  // middle: one letter or two
            for (int i = centre, j = centre + extra;
                 i >= 0 && j < n && s.charAt(i) == s.charAt(j); i--, j++)
                best[j + 1] = Math.min(best[j + 1], best[i] + 1);
    return best[n];
}`),
      text("The time is O(n²) and the memory only O(n). Is `best[i]` final when we use it? A piece from i on has its centre at i or later. All pieces that end before i have an earlier centre. So yes."),
      heading("A game from both ends"),
      text("\"A row of coins lies on the table. Two players take turns. Each takes one coin from the left or the right end. By how much can the first player win if both play well?\""),
      text("Taking the larger end is wrong. In `6 14 5 2` you would take 6, and the other player gets the 14. Take the 2: then 14 stays protected behind 6 and 5, and whatever the other takes, you get it."),
      text("Let a cell be the lead: my points minus the points of the opponent, for the row from i to j. After my move, the opponent stands before a smaller row, with the same aim. So the lead of the opponent there counts against me."),
      code("My coin minus the lead of the other", `
static int lead(int[] v) {                       // points of the first player minus the second
    int n = v.length;
    int[] d = new int[n];                        // d[i]: lead on the row i..j
    for (int j = 0; j < n; j++) {
        d[j] = v[j];
        for (int i = j - 1; i >= 0; i--) d[i] = Math.max(v[i] - d[i + 1], v[j] - d[i]);
    }
    return n == 0 ? 0 : d[0];
}`),
      text("For the example, the lead is 5: 16 points against 11. Using the difference makes both players equal, so one table is enough instead of two. This works for all games where one's gain is the other's loss."),
      text("Can the first player avoid losing? With an even number of coins, yes, and you see it without a table. Add up the coins at the even places and those at the odd places. The first player can always take all coins of the better kind. This is a pretty argument, but it does not give the best result."),
      heading("Lines that look calm"),
      text("\"Break a text into lines of at most 9 signs. A line with b blanks at its end costs b * b. Find the least total.\" Filling each line as far as possible is not always best."),
      code("Two ways to break the text", `
we met at    0        we met       9
an old       9        at an       16
mill        25        old mill     1
total       34        total       26`),
      text("The first line can end after one word, two words and so on. Behind it, the same problem remains."),
      code("Choose the first line, add the best rest", `
static int leastMess(String[] w, int width) {    // sum of squares of the blanks at line ends
    int n = w.length;
    int[] best = new int[n + 1];                 // best[i]: for the words from i on
    for (int i = n - 1; i >= 0; i--) {
        best[i] = Integer.MAX_VALUE;
        int free = width + 1;
        for (int j = i; j < n && (free -= w[j].length() + 1) >= 0; j++)
            best[i] = Math.min(best[i], free * free + best[j + 1]);
    }
    return best[0];
}`),
      text("At most width / 2 words fit into a line, so the time is about O(n * width). Many texts do not count the last line. Then its cost is 0 when `j` is the last word. The square matters: with plain b instead of b * b, filling greedily is best."),
      heading("Drop the cups"),
      text("\"A new cup survives a fall from a low floor and breaks from a high one. You have 3 cups and 100 floors. How many drops do you need at most to find the border?\""),
      text("The direct table asks for each number of floors: from which floor do I drop first? It costs O(cups * floors²). Turn the question around: how many floors can I decide with c cups and d drops?"),
      text("After one drop, there are two cases. If the cup breaks, c - 1 cups and d - 1 drops decide the floors below. If not, c cups and d - 1 drops decide the floors above. Plus the floor itself."),
      code("Ask for the floors and not for the drops", `
static int drops(int cups, int floors) {
    long[] reach = new long[cups + 1];           // floors that c cups can decide
    int d = 0;
    while (reach[cups] < floors) {
        d++;
        for (int c = cups; c > 0; c--) reach[c] += reach[c - 1] + 1;
    }
    return d;
}`),
      text("With 2 cups, 100 floors need 14 drops. With 3 cups it is 9, and with 7 cups or more it is 7, as in binary search. Exchanging the question and the answer is worth trying whenever the answer is a small number."),
      heading("A tiny pattern language"),
      text("\"In a pattern, a dot fits any letter, and a star means: the sign before it, any number of times, also zero. Does the pattern fit the whole text?\" So `x*y` fits `xxy` and `y`."),
      text("A recursive solution tries for each star 0, 1, 2 and more letters. For patterns such as `a*a*a*a*b` it gets very slow on long texts, since the same pair of rest pattern and rest text comes back many times. There are only (p + 1) * (s + 1) such pairs, so store them."),
      code("Rest of the pattern against rest of the text", `
static boolean matches(String p, String s) {     // p: letters, '.' and '*' after a sign
    boolean[][] ok = new boolean[p.length() + 1][s.length() + 1];
    ok[p.length()][s.length()] = true;           // nothing fits nothing
    for (int i = p.length() - 1; i >= 0; i--) {
        if (p.charAt(i) == '*') continue;        // handled together with its sign
        boolean star = i + 1 < p.length() && p.charAt(i + 1) == '*';
        for (int j = s.length(); j >= 0; j--) {
            boolean one = j < s.length() && (p.charAt(i) == '.' || p.charAt(i) == s.charAt(j));
            ok[i][j] = star ? ok[i + 2][j] || one && ok[i][j + 1] : one && ok[i + 1][j + 1];
        }
    }
    return ok[0][0];
}`),
      text("Read the line with the star: either the star stands for nothing and we skip two signs of the pattern, or one letter fits and the star may go on. I compared the method with `String.matches` on 20,000 random pairs."),
      text("This slowness is a known way to attack servers that run bad patterns on foreign input. Some libraries avoid it by working with such states and never with trying."),
      note("Three ways to turn a table around: grow and do not check, store the difference, exchange question and answer."),
    ],
    check: {
      question: "In the coin game, why does the table hold \"my points minus the points of the opponent\"?",
      options: ["The numbers become smaller", "Because the coins are sorted", "After a move the opponent faces the same kind of problem, so one table serves both players", "Otherwise the first player would always win"],
      answer: 2,
      why: "The best result of the opponent on the smaller row is simply subtracted.",
    },
  },
  {
    slug: "greedy-and-its-proof",
    title: "Greedy, and how to prove it",
    summary: "Decide step by step without looking back, and learn three short ways to show that nothing better exists.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A greedy method takes the choice that looks best now and never changes it. It is short and fast, and very often wrong. With coins of 1, 7 and 10, the greedy way pays 14 as 10 + 1 + 1 + 1 + 1, but 7 + 7 is better."),
      text("So in an interview, the code is only half of the answer. The other half is the reason. Three kinds of reasons solve most cases: exchange, staying ahead, and excluding."),
      heading("Exchange: cables without crossing"),
      text("\"Along a wall there are lamps at some places and as many sockets at others. Each lamp needs its own socket. Use as little cable as possible.\" Trying all pairs costs n!."),
      text("Sort both and connect first with first, second with second."),
      code("Sort both sides", `
static long cables(int[] lamps, int[] sockets) {     // equally many of both
    int[] a = lamps.clone(), b = sockets.clone();
    Arrays.sort(a);
    Arrays.sort(b);
    long sum = 0;
    for (int i = 0; i < a.length; i++) sum += Math.abs((long) a[i] - b[i]);
    return sum;
}`),
      text("The proof by exchange: suppose an optimal plan has two crossed pairs, so the left lamp has the right socket. Draw the possible positions of the four points on a line. If you exchange the two sockets, the total is never longer. Repeat until nothing is crossed. This is the sorted plan, so it is as good as the optimal one."),
      text("For the lamps 1, 6, 9 and the sockets 4, 11, 5, the pairs are 1-4, 6-5 and 9-11, with 3 + 1 + 2 = 6."),
      heading("Staying ahead: few visits"),
      text("\"Machines may be checked only during certain hours, each from a to b. You walk through the hall and check all machines that are open at this moment. What is the smallest number of walks?\""),
      text("Going to the moment with the most open machines sounds good, but it can fail. Think of the machine that closes first. Somebody must be there before it closes. The latest possible moment is best, because later machines can also be open by then."),
      code("Go when the first one closes", `
static List<Integer> visits(int[][] spans) {         // {from, to}, both ends included
    int[][] s = spans.clone();
    Arrays.sort(s, Comparator.comparingInt(x -> x[1]));
    List<Integer> out = new ArrayList<>();
    for (int[] x : s)
        if (out.isEmpty() || x[0] > out.getLast()) out.add(x[1]);
    return out;
}`),
      text("For 1-5, 3-8, 4-6, 7-10 and 9-12, walks at 5 and 10 are enough."),
      text("The proof: our first walk is at the first closing time. Every plan has a walk at this time or earlier. Could an earlier walk check a machine that ours misses? No, because until our walk no machine has closed. So after one walk we are at least as far as any other plan. Repeat this for the machines that are left: we stay ahead until the end."),
      text("What the interviewer asks next: \"and if the hours go around the clock, over midnight?\" Then there is no first machine. Try each closing time as the first walk, and continue with the normal method for the rest. This costs O(n²)."),
      heading("Excluding: a round trip"),
      text("\"Charging stations stand on a ring road. Station i gives you some energy, and the way to the next one costs some. Where can you start with an empty battery and get around?\" Trying each start costs O(n²)."),
      text("Start at 0, allow the battery to become negative, and note the lowest point of the curve. Start behind it."),
      code("Start behind the lowest point", `
static int startOf(int[] gain, int[] cost) {         // cost[i]: way from i to i + 1; -1: impossible
    long tank = 0, least = 0;
    int start = 0;
    for (int i = 0; i < gain.length; i++) {
        tank += gain[i] - cost[i];
        if (tank < least) { least = tank; start = i + 1; }
    }
    return tank < 0 ? -1 : start;                    // tank >= 0 also makes start < n
}`),
      code("Gain minus cost, and the sum from station 0", `
station        0    1    2    3
difference    -2    2   -4    4
sum after     -2    0   -4    0`),
      text("The lowest sum is after station 2, so the start is 3. Another start only moves the whole curve up or down. If you begin behind the lowest point, no other point is lower, so the battery is never below zero."),
      text("And if the total is negative? Then no start works, because each start uses the same total. If the total is zero or more, there is always a start. That is a small surprise, and it is worth saying."),
      heading("Excluding: the most water"),
      text("\"Boards of different heights stand in a row, each one step from the next. Two of them become the walls of a container. How much water can stand between them?\" The amount is the distance times the lower height."),
      text("Begin with the two outer boards. The width is the largest possible. Now one of them must move. Which one?"),
      code("Give up the lower wall", `
static long mostWater(int[] height) {
    long best = 0;
    for (int i = 0, j = height.length - 1; i < j; ) {
        best = Math.max(best, (long) (j - i) * Math.min(height[i], height[j]));
        if (height[i] < height[j]) i++; else j--;
    }
    return best;
}`),
      text("Say the left board is lower. With any other partner, the width is smaller, and the height is still at most that of the left board. So this board can never do better than now. We may forget it for ever, together with all its pairs. One step excludes many pairs, so n - 1 steps are enough."),
      heading("The frequent ones"),
      text("\"Votes arrive as a long list. Find every name with more than a third of all votes, with memory for only two names.\" A map with counts for all names is the simple solution. It needs too much memory if there are millions of names."),
      text("The idea is to let different votes cancel each other. Take three different votes out of the pile. A name with more than a third of all votes has still more than a third of the rest, because it lost at most one of three."),
      code("Cancel k different votes at once", `
static Set<String> frequent(List<String> votes, int k) {     // more than n / k times
    Map<String, Integer> kept = new HashMap<>();             // at most k - 1 names
    for (String v : votes) {
        if (kept.containsKey(v) || kept.size() < k - 1) kept.merge(v, 1, Integer::sum);
        else {
            kept.replaceAll((name, count) -> count - 1);     // k different votes leave
            kept.values().removeIf(count -> count == 0);
        }
    }
    kept.replaceAll((name, count) -> 0);                     // second pass: count exactly
    for (String v : votes) kept.computeIfPresent(v, (name, count) -> count + 1);
    kept.values().removeIf(count -> count <= votes.size() / k);
    return kept.keySet();
}`),
      text("What remains is only a list of candidates. A name can survive by luck, so the second pass counts exactly. Many people forget it. For k = 2 this is the well-known majority vote with one candidate."),
      text("How long does it take? Each round of `replaceAll` takes away k - 1 kept votes, and each vote was added only once. So all these rounds together cost O(n). The library calls hide this cost, so explain it."),
      note("If you have no proof, search for a counterexample with a small random test. Two minutes with a slow solution are better than a wrong claim."),
    ],
    check: {
      question: "In the container problem, why may the lower of the two walls be given up?",
      options: ["Because the higher wall is always part of the answer", "Because every other pair with this wall is narrower and not higher, so its best pair is the present one", "Because the array is sorted", "Because the water flows to the higher side"],
      answer: 1,
      why: "All pairs that are skipped are excluded by a reason and not by hope. The higher wall may still find a better partner.",
    },
  },
  {
    slug: "graphs-in-disguise",
    title: "Graphs in disguise",
    summary: "Recognise a graph behind teams, growing land, project plans and powers, and choose the walk that fits.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Many tasks do not contain the word graph. Ask two questions: what are the things, and what connects two of them? If you can answer both, you have nodes and edges, and all known methods are at your service."),
      heading("Two rooms for people who quarrel"),
      text("\"Some pairs of guests must not sit in the same room. There are two rooms. Is it possible?\" The guests are nodes, and a quarrel is an edge."),
      text("There are 2 to the power n ways to divide the guests. But most choices are forced. Put one guest into room 0. All enemies must be in room 1, their enemies in room 0, and so on."),
      code("Forced choices, level by level", `
static int[] twoGroups(List<List<Integer>> graph) {      // group 0 or 1 of each node, or null
    int[] group = new int[graph.size()];
    Arrays.fill(group, -1);
    for (int start = 0; start < group.length; start++) {
        if (group[start] >= 0) continue;
        group[start] = 0;
        Deque<Integer> queue = new ArrayDeque<>(List.of(start));
        while (!queue.isEmpty()) {
            int v = queue.remove();
            for (int w : graph.get(v))
                if (group[w] < 0) { group[w] = 1 - group[v]; queue.add(w); }
                else if (group[w] == group[v]) return null;
        }
    }
    return group;
}`),
      text("If two enemies get the same room, it is impossible: the choices were forced, so there is no other try. In the graph, this is a circle with an odd number of nodes. The outer loop is needed because the graph can have separate parts. The time is O(nodes + edges)."),
      text("A real use is testing whether many rules of the form \"these two must be different\" contradict each other. With three rooms, the problem suddenly becomes very hard, and no fast method is known."),
      heading("Land that grows"),
      text("\"A map is full of water. One cell after the other becomes land. After each change, tell the size of the largest island.\" Searching the whole map again after each change costs O(cells) every time."),
      text("Islands only grow and join. There is a structure for exactly this: union-find. Each cell points to another cell of its island, and at the end of this chain stands the root, which knows the size."),
      code("Join the new cell with its neighbours", `
static final class Land {                                // cells become land, one after the other
    private final int cols;
    private final int[] up, size;                        // size 0: still water
    private int largest = 0;
    Land(int rows, int cols) {
        this.cols = cols;
        up = new int[rows * cols];
        size = new int[rows * cols];
    }
    int add(int r, int c) {                              // size of the largest island now
        int me = r * cols + c;
        if (size[me] == 0) {
            up[me] = me;
            size[me] = 1;
            if (c > 0) join(me, me - 1);
            if (c + 1 < cols) join(me, me + 1);
            if (r > 0) join(me, me - cols);
            if (me + cols < up.length) join(me, me + cols);
            largest = Math.max(largest, size[root(me)]);
        }
        return largest;
    }
    private void join(int a, int b) {
        if (size[b] == 0) return;                        // the neighbour is water
        int x = root(a), y = root(b);
        if (x == y) return;
        if (size[x] < size[y]) { int t = x; x = y; y = t; }
        up[y] = x;
        size[x] += size[y];
    }
    private int root(int v) {
        while (up[v] != v) v = up[v] = up[up[v]];
        return v;
    }
}`),
      text("The new cell first is an island of its own, and then joins up to four neighbours. If two neighbours belong to the same island already, `x == y` prevents counting it twice. Each change costs nearly constant time."),
      text("\"And if land can become water again?\" Then this structure does not help, because it cannot separate. If all changes are known in advance, you can work through them backwards: removing becomes adding. This is a very useful trick."),
      heading("A plan for a project"),
      text("\"Tasks have durations, and some must end before others begin. There are enough workers for everything. When can each task begin at the earliest?\""),
      text("This is a graph with arrows. A task can start when the last one of its predecessors ends. If we handle the tasks in an order in which predecessors come first, all values are known in time."),
      code("Predecessors first, then the largest end", `
static int[] earliestStart(int[] days, int[][] before) {     // {a, b}: a must end before b begins
    int n = days.length;
    List<List<Integer>> then = new ArrayList<>();
    for (int i = 0; i < n; i++) then.add(new ArrayList<>());
    int[] open = new int[n], start = new int[n];
    for (int[] e : before) { then.get(e[0]).add(e[1]); open[e[1]]++; }
    Deque<Integer> ready = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (open[i] == 0) ready.add(i);
    int done = 0;
    while (!ready.isEmpty()) {
        int a = ready.remove();
        done++;
        for (int b : then.get(a)) {
            start[b] = Math.max(start[b], start[a] + days[a]);
            if (--open[b] == 0) ready.add(b);
        }
    }
    return done == n ? start : null;                         // null: a circle, no plan is possible
}`),
      code("Five tasks and their days", `
task        A  B  C  D  E          A, B before C;  B before D;  C, D before E
days        3  2  4  1  2
start       0  0  3  2  7`),
      text("The project ends after 7 + 2 = 9 days. The longest chain is A, C, E. It is called the critical path: a delay there delays everything. Task D could start up to four days later without harm."),
      text("The longest way is a very hard problem in general graphs. Without circles it is easy. So the condition \"no task depends on itself\" is what makes this possible, and the method also finds out when it is not true."),
      heading("The fewest multiplications"),
      text("\"Compute x to the power 23 with as few multiplications as possible. Every result can be used again.\" The known method squares and multiplies: x, x², x⁴, x⁵, x¹⁰, x¹¹, x²², x²³. These are 7 multiplications."),
      text("Only the exponents matter. Begin with 1. In each step, add two numbers that you already have. How few steps do you need to reach 23? For example 1, 2, 3, 5, 10, 20, 23. That is 6."),
      text("What is a node here? The set of all numbers reached so far. This graph is enormous, so we do not build it. We search with a limit: first all chains with 0 steps, then 1, then 2 and so on."),
      code("Search with a growing limit", `
static int fewestProducts(int n) {                   // to compute x^n
    int[] chain = new int[32];
    chain[0] = 1;
    for (int limit = 0; ; limit++) if (reach(chain, 1, n, limit)) return limit;
}
static boolean reach(int[] chain, int used, int n, int left) {
    int last = chain[used - 1];
    if (last == n) return true;
    if (left == 0 || (long) last << left < n) return false;  // even doubling is too slow
    for (int i = used - 1; i >= 0; i--)
        for (int j = i; j >= 0; j--) {
            int next = chain[i] + chain[j];
            if (next <= last) break;                 // smaller sums follow
            if (next > n) continue;
            chain[used] = next;
            if (reach(chain, used + 1, n, left - 1)) return true;
        }
    return false;
}`),
      text("The first chain that is found is a shortest one, because all shorter limits have failed. This is called iterative deepening. It finds the same as breadth-first search, but it only keeps one chain in memory."),
      text("The line with the shift cuts the search: doubling is the fastest growth. If even that does not reach n in the steps that are left, stop. This pruning is safe, because it never cuts off a real solution. The method tries only chains that rise, and each new number may be any sum. For n = 23, a slow search over all sets gave the same result."),
      note("The type of question chooses the walk. \"Possible?\" and \"connected?\": any walk. \"Fewest steps?\": breadth-first or a growing limit. \"Only joins?\": union-find. \"Before and after?\": an order of the arrows."),
    ],
    check: {
      question: "Land cells are only added. Why is union-find better here than a new search after each change?",
      options: ["It needs no memory", "It finds the shape of the island", "It works for removing cells as well", "It keeps the known islands and only joins a few of them, so a change costs nearly constant time"],
      answer: 3,
      why: "A search would forget everything and look at all cells again.",
    },
  },
  {
    slug: "roads-with-two-prices",
    title: "Roads with two prices",
    summary: "Find the shortest way with the fewest roads, the earliest flight, the best new road and a circle that makes money.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The known shortest-way methods add up one number for each road. In interviews, the rules are changed a little: a second wish, a timetable, a change of the map, or prices that are multiplied. The art is to see which part of the known method may stay."),
      text("We need a small type for a road: `record Road(int to, int length) { }`. The map is a list of roads for each town."),
      heading("Short, and with few roads"),
      text("\"Find the shortest way from A to B. If several ways have the same length, take the one with the fewest roads.\""),
      text("You could list all shortest ways and count. There can be extremely many. Instead, let the priority queue compare pairs: first the length, then the number of roads."),
      code("A pair as the distance", `
record State(int town, long length, int roads) { }
static State best(List<List<Road>> map, int from, int to) {      // short first, then few roads
    Comparator<State> order =
        Comparator.comparingLong(State::length).thenComparingInt(State::roads);
    PriorityQueue<State> open = new PriorityQueue<>(order);
    open.add(new State(from, 0, 0));
    boolean[] done = new boolean[map.size()];
    while (!open.isEmpty()) {
        State s = open.remove();
        if (s.town() == to) return s;
        if (done[s.town()]) continue;
        done[s.town()] = true;
        for (Road r : map.get(s.town()))
            if (!done[r.to()])
                open.add(new State(r.to(), s.length() + r.length(), s.roads() + 1));
    }
    return null;                                                 // there is no way
}`),
      text("Why may Dijkstra's method work with pairs? It needs two properties: a longer way never has a better value than its beginning, and a better beginning stays better after the same road is added. Both hold for pairs that are compared in this order."),
      text("They do not hold for every wish. \"The way with the best average price\" breaks the second rule. Test these two rules before you change the comparison."),
      text("The queue may hold old, worse entries. They are skipped with `done` when they come out. This is simpler than changing entries in the queue."),
      heading("The earliest arrival"),
      text("\"You have a list of flights with departure and arrival times. Changing planes takes at least 60 minutes. When can you be at the target at the earliest?\""),
      text("One could take flights as nodes and connect all pairs that fit, up to n² edges. But time gives an order for free: a flight that you can take after another one departs later. So go through the flights sorted by departure, only once."),
      code("One walk through the timetable", `
record Flight(int from, int to, int departs, int arrives) { }    // minutes
static int earliest(List<Flight> flights, int airports, int from, int to, int ready, int change) {
    long[] free = new long[airports];                // from when can we board here?
    Arrays.fill(free, Integer.MAX_VALUE);
    free[from] = ready;
    int best = from == to ? ready : -1;
    List<Flight> plan = new ArrayList<>(flights);
    plan.sort(Comparator.comparingInt(Flight::departs));
    for (Flight f : plan) {
        if (free[f.from()] > f.departs()) continue;  // cannot reach this flight
        free[f.to()] = Math.min(free[f.to()], (long) f.arrives() + change);
        if (f.to() == to && (best < 0 || f.arrives() < best)) best = f.arrives();
    }
    return best;                                     // -1: not possible
}`),
      text("For each airport, we keep the earliest time from which we can board again. A flight can be reached if this time is not after its departure."),
      text("Example: flight 1 goes from A to B, 9:00 to 10:50. From B to C there are flights at 11:30, arriving at 13:20, and at 12:00, arriving at 13:50. A direct flight arrives at 14:20. The change at B is possible from 11:50 on, so the flight at 11:30 is lost. The answer is 13:50."),
      text("The sorting costs O(n log n), the walk O(n). Think about the traps: no waiting time at the first airport, flights over midnight, and time zones. Convert all times to minutes in one common zone before you begin."),
      heading("Which new road helps most?"),
      text("\"A country can build one of 50 proposed roads. For a list of important trips, choose the road that saves the most in total.\" The simple way adds each road to the map and computes everything again, 50 times."),
      text("A new road is used at most once on a shortest way, since using it twice would be a detour. So the new distance from s to t is the smallest of three values: the old one, s to a + road + b to t, and the same through the road in the other direction."),
      text("All the parts are old distances. Compute the table of all distances once."),
      code("All distances, once", `
static long[][] allWays(long[][] road) {             // road[i][j]; FAR if there is none
    int n = road.length;
    long[][] d = new long[n][];
    for (int i = 0; i < n; i++) { d[i] = road[i].clone(); d[i][i] = 0; }
    for (int via = 0; via < n; via++)
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][via] + d[via][j]);
    return d;
}`),
      code("Then each idea costs one line for each trip", `
static int bestNewRoad(long[][] d, int[][] ideas, int[][] trips) {   // ideas: {a, b, length}
    int best = -1;
    long mostSaved = 0;
    for (int k = 0; k < ideas.length; k++) {
        int a = ideas[k][0], b = ideas[k][1], length = ideas[k][2];
        long saved = 0;
        for (int[] t : trips) {
            long there = d[t[0]][a] + length + d[b][t[1]];
            long back = d[t[0]][b] + length + d[a][t[1]];
            saved += Math.max(0, d[t[0]][t[1]] - Math.min(there, back));
        }
        if (saved > mostSaved) { mostSaved = saved; best = k; }
    }
    return best;                                     // -1: no idea saves anything
}`),
      text("The table costs O(n³) for n towns, and each idea then O(trips). `FAR` must be large, but the sum of a few of them must still fit into a `long`."),
      text("This pattern has a name in practice: prepare once, ask often. Ask in the interview how often each question will come."),
      heading("Is there money for nothing?"),
      text("\"You have a table with exchange rates. Can you change money in a circle and end with more than you had?\" Along a way, rates are multiplied. The methods for ways add. The logarithm connects both: log(a * b) = log a + log b."),
      text("So give each exchange the length -log(rate). A circle with a product above 1 becomes a circle with a negative sum. Finding such circles is what the method of Bellman and Ford can do."),
      code("Multiply becomes add", `
static boolean freeMoney(double[][] rate) {          // rate[i][j]: what 1 unit of i gives in j
    int n = rate.length;
    double[] way = new double[n];                    // smallest sum of -log so far; all start at 0
    for (int round = 0; round < n; round++) {
        boolean changed = false;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                double w = way[i] - Math.log(rate[i][j]);
                if (w < way[j] - 1e-9) { way[j] = w; changed = true; }
            }
        if (!changed) return false;
    }
    return true;                                     // still falling after n rounds: a circle
}`),
      text("Each currency is a town here. All towns start with 0, because we look for a circle anywhere and not from one start. Without a negative circle, each shortest way has at most n - 1 roads, so nothing changes in round n. If something still falls then, there is a negative circle."),
      text("The 1e-9 is important. Because of rounding, the way there and back can give a tiny profit that does not exist. For real money there are more reasons for caution: fees, and rates that change while you trade."),
      note("When a problem multiplies chances, rates or losses, try the logarithm. The way with the best chance to arrive is a shortest way, too."),
    ],
    check: {
      question: "Why can the best new road be found without computing all ways again for each idea?",
      options: ["Because new roads are always short", "Because the towns are sorted", "A shortest way uses the new road at most once, so it consists of two old distances and the road", "Because each trip uses at most one road"],
      answer: 2,
      why: "Everything before and after the new road is an old shortest way, and these are in the table.",
    },
  },
  {
    slug: "sweeping-over-the-plane",
    title: "Sweeping over the plane",
    summary: "Move an imagined line over spans, houses and rectangles, change only what the events change, and turn a camera to the best view.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Geometry problems look frightening. Many become simple with one picture: a vertical line moves from left to right over the drawing. Between two events nothing changes. So we only work at the events, such as the begin or the end of a shape. This is called a sweep line."),
      heading("How long is the wall that is covered?"),
      text("\"Posters hang on a wall, some over others. Each covers it from a to b. What length is covered in all?\" The simple solution marks each centimetre. That depends on the size of the numbers and not on the number of posters."),
      text("Sort by the left end, and remember how far the wall is covered already."),
      code("Only count what is new", `
static long covered(int[][] spans) {                 // {from, to}: length of all together
    int[][] s = spans.clone();
    Arrays.sort(s, Comparator.comparingInt(x -> x[0]));
    long sum = 0, end = Long.MIN_VALUE;
    for (int[] x : s) {
        sum += Math.max(0, x[1] - Math.max(end, x[0]));
        end = Math.max(end, x[1]);
    }
    return sum;
}`),
      text("For 1-5, 3-8 and 10-12 we add 4, then 3 (from 5 to 8), then 2: in total 9. The first `end` is the smallest `long`, so that the first poster counts completely. We never subtract anything from `end`, so nothing can overflow there."),
      heading("The outline of a city"),
      text("\"Houses are rectangles that stand on the same ground, each with left, right and height. Describe the outline as you see it from far away: where does the height change, and to what?\""),
      text("Checking every height at every place works for small numbers and is the test. For the sweep, there are two events for each house: its height begins, and its height ends. Between events, the outline is the largest open height."),
      text("We need a collection that can add a height, remove a height and tell the largest. A `TreeMap` from height to count can do all three."),
      code("Heights that are open now", `
static List<int[]> skyline(int[][] houses) {         // {left, right, height} -> {x, new height}
    List<int[]> events = new ArrayList<>();
    for (int[] h : houses) {
        events.add(new int[] {h[0], h[2], 1});
        events.add(new int[] {h[1], h[2], -1});
    }
    events.sort(Comparator.comparingInt(e -> e[0]));
    TreeMap<Integer, Integer> open = new TreeMap<>();            // height -> how many houses
    open.put(0, 1);                                              // the ground
    List<int[]> out = new ArrayList<>();
    int before = 0;
    for (int i = 0; i < events.size(); ) {
        int x = events.get(i)[0];
        for (; i < events.size() && events.get(i)[0] == x; i++)  // everything at x at once
            open.merge(events.get(i)[1], events.get(i)[2], (a, b) -> a + b == 0 ? null : a + b);
        if (open.lastKey() != before) out.add(new int[] {x, before = open.lastKey()});
    }
    return out;
}`),
      code("Houses 1-6 with height 4, 3-8 with 7, 5-11 with 5, 13-15 with 3", `
x        1   3   8   11   13   15
height   4   7   5   0    3    0`),
      text("Nothing is reported at 5 and at 6, because the house with height 7 hides these changes."),
      text("The trap is several events at the same place. If one house ends at 6 and another of the same height begins at 6, nothing changes. So handle all events at one place first, and compare only then. In `merge`, the result null removes the entry, when the last house of this height ends."),
      text("The time is O(n log n). Another solution divides the houses into two halves and merges two outlines, as in merge sort. It has the same cost."),
      heading("The area of overlapping carpets"),
      text("\"Rectangular carpets lie on the floor, some over others. How large is the covered area?\" Adding all areas counts the common parts twice."),
      text("Cut the floor at every left and right side. Within one strip, nothing changes from left to right. So the area of the strip is its width times the covered length from bottom to top. And covered length is our first problem."),
      code("Strips, and the first problem inside", `
static long area(int[][] r) {                        // {left, right, bottom, top}
    int[] xs = new int[2 * r.length];
    for (int i = 0; i < r.length; i++) { xs[2 * i] = r[i][0]; xs[2 * i + 1] = r[i][1]; }
    Arrays.sort(xs);
    long sum = 0;
    for (int k = 1; k < xs.length; k++) {
        int from = xs[k - 1], to = xs[k];
        if (from == to) continue;
        int[][] here = Arrays.stream(r).filter(q -> q[0] <= from && q[1] >= to)
            .map(q -> new int[] {q[2], q[3]}).toArray(int[][]::new);
        sum += (to - from) * covered(here);
    }
    return sum;
}`),
      text("There are up to 2n strips. In each we look at all rectangles and sort those that are present: O(n² log n) in total. This is fine for a few thousand rectangles. With a special tree for the covered length, O(n log n) is possible. Say so, but do not try to write it in an interview."),
      text("Example: a carpet of 4 times 3, and one of 4 times 4, with a common part of 2 times 2. The result is 12 + 16 - 4 = 24."),
      heading("The best view"),
      text("\"You stand at a point and hold a camera with a view of 60 degrees. Around you are many towers. In which direction do you see the most of them?\" Now the sweeping line turns around like the hand of a clock."),
      text("First compute the angle of each tower with `Math.atan2(dy, dx)`, and turn the result into degrees from 0 to 360. Only the angles matter after that, not the distances. A best view can always be turned until a tower stands exactly at its first border. So only n directions must be checked."),
      code("A window over sorted angles", `
static int bestView(double[] angles, double width) {     // degrees 0 to 360; width below 360
    double[] a = angles.clone();
    Arrays.sort(a);
    int n = a.length, best = 0;
    for (int i = 0, j = 0; i < n; i++) {                 // the view begins at a[i]
        if (j < i) j = i;
        while (j < i + n && (j < n ? a[j] : a[j - n] + 360) <= a[i] + width) j++;
        best = Math.max(best, j - i);
    }
    return best;
}`),
      text("After sorting, the towers in the view stand side by side, and both borders only move forward. The sorting costs O(n log n), the walk O(n)."),
      text("The trap is the jump from 360 back to 0. A tower at 350 degrees and one at 10 degrees are neighbours. The method walks up to one more round and adds 360 to the angles there. The condition `j < i + n` prevents counting a tower twice."),
      text("Towers that stand exactly at your own point have no direction. Ask about them: they are usually counted in every view."),
      note("In geometry, first ask: do the borders count, can points be equal, can sides have length zero? Use whole numbers for as long as possible, because rounded values are bad keys and bad borders."),
    ],
    check: {
      question: "Two houses of height 5 touch at x = 6: one ends there, and the other begins. Why does the program handle all events at 6 before it reports anything?",
      options: ["To sort the events only once", "Because a `TreeMap` cannot hold equal keys", "To save memory", "Otherwise it might report a drop to a lower height and a rise at the same place, although the outline does not change"],
      answer: 3,
      why: "Only the state after all events of one place is visible from outside.",
    },
  },
  {
    slug: "threads-that-share",
    title: "Threads that share",
    summary: "Find the smallest result of a race, build a barrier, a fair reading room and a timer, and share out work well.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Tasks with threads are judged by two questions. Is the result right for every order in which the steps can happen? And do the threads really work at the same time, or do they only wait for each other?"),
      heading("How wrong can it get?"),
      text("\"Two threads each run `count++` one hundred times, without any protection. What are the smallest and the largest possible results?\" The largest is 200. Most people say 100 for the smallest. The right answer is 2."),
      text("`count++` has three steps: read, add, write. A thread can read an old value, sleep for a long time, and then write."),
      code("How the result becomes 2", `
A reads 0 and falls asleep
B does 99 full rounds                 count = 99
A wakes up and writes 1               count = 1
B begins its last round and reads 1
A does its other 99 rounds            count = 100
B wakes up and writes 2               count = 2`),
      text("I let a program try all possible orders for small numbers of rounds. From 2 to 6 rounds, every result from 2 up to twice the number of rounds can occur. In a test you may never see this. That is why tests alone cannot show that such code is right."),
      text("With `AtomicInteger.incrementAndGet` or a lock around the three steps, the result is always 200."),
      heading("Hold the lock only for a moment"),
      text("\"A server computes something slow for a key and remembers the last 1,000 results. Many threads ask.\" If the whole method is `synchronized`, all threads wait while one computes, even for other keys."),
      code("The slow work stands outside", `
static final class Remembered<K, V> {
    private final Map<K, V> known = new LinkedHashMap<>(16, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > 1000; }
    };
    private final Function<K, V> work;               // slow, never returns null
    Remembered(Function<K, V> work) { this.work = work; }
    V get(K key) {
        synchronized (known) {
            V v = known.get(key);
            if (v != null) return v;
        }
        V v = work.apply(key);                       // slow, but without the lock
        synchronized (known) { known.put(key, v); }
        return v;
    }
}`),
      text("Only looking up and storing are protected. The price: two threads can compute the same key at the same time. Here it does no harm, because both get the same result. Say this aloud."),
      text("With access order switched on, even `get` changes the `LinkedHashMap`. So reading without a lock is wrong here."),
      heading("All wait for the last one"),
      text("\"Four threads work in rounds. Nobody may begin round 2 before all have finished round 1.\" Such a meeting point is called a barrier. A simple counter works once. The difficulty is to use it again."),
      text("Imagine a fast thread that comes to the next meeting before a slow one has left the last one. If they look only at the counter, they mix the rounds. So give each round a number."),
      code("A barrier for many rounds", `
static final class Meeting {                         // all wait until the last one is here
    private final int people;
    private int here = 0;
    private long round = 0;
    Meeting(int people) { this.people = people; }
    synchronized void arrive() throws InterruptedException {
        long mine = round;
        if (++here == people) {
            here = 0;
            round++;                                 // opens the door for this round only
            notifyAll();
        } else while (mine == round) wait();
    }
}`),
      text("Each thread waits until its own round is over. The loop around `wait` is always needed, because a thread can wake up without a reason. In real programs, use `CyclicBarrier` or `Phaser` of Java."),
      heading("A fair reading room"),
      text("\"Many threads may read at the same time, but a writer must be alone.\" Two simple rules are unfair. If readers may always enter, a writer can wait for ever. If writers go first, the readers can wait for ever."),
      text("A fair rule: everyone draws a number, and the numbers are served in order. Readers who follow each other are inside together."),
      code("Numbers as in a waiting room", `
static final class FairBook {                        // many readers or one writer, in order
    private long nextNumber = 0, turn = 0;
    private int readers = 0;
    private boolean writing = false;
    synchronized void startRead() throws InterruptedException {
        long me = nextNumber++;
        while (me != turn || writing) wait();
        readers++;
        turn++;                                      // the next one may try now
        notifyAll();
    }
    synchronized void endRead() { if (--readers == 0) notifyAll(); }
    synchronized void startWrite() throws InterruptedException {
        long me = nextNumber++;
        while (me != turn || writing || readers > 0) wait();
        writing = true;
        turn++;
    }
    synchronized void endWrite() { writing = false; notifyAll(); }
}`),
      text("A reader passes the turn on as soon as it is inside. The next one may then try: another reader enters at once, and a writer waits until the readers have left. Nobody can overtake, so nobody waits for ever."),
      text("This version has a weakness: if a thread is interrupted while it waits, its number is never served, and all others stop. In real code use `new ReentrantReadWriteLock(true)`. And always put the ending call into a `finally` block."),
      heading("A clock for many alarms"),
      text("\"Write a class that runs jobs after a given time. A job has a name and can be cancelled or moved.\" One thread that sleeps for each job would be a waste. One thread is enough if it knows the next job."),
      text("So the jobs lie in a heap by time, and a map finds them by name. The thread sleeps until the first time, but it must wake up when an earlier job is added."),
      code("One thread sleeps until the next job", `
static final class Alarms {
    private record Job(String name, long at, Runnable work) { }
    private final PriorityQueue<Job> next = new PriorityQueue<>(Comparator.comparingLong(Job::at));
    private final Map<String, Job> byName = new HashMap<>();
    Alarms() { Thread.ofPlatform().daemon().start(this::run); }
    synchronized void set(String name, long millis, Runnable work) {
        cancel(name);
        Job j = new Job(name, System.nanoTime() + millis * 1_000_000, work);
        next.add(j);
        byName.put(name, j);
        notify();                                    // perhaps this one is earlier than all others
    }
    synchronized boolean cancel(String name) {
        Job j = byName.remove(name);
        return j != null && next.remove(j);
    }
    private synchronized Job take() throws InterruptedException {
        while (true) {
            if (next.isEmpty()) { wait(); continue; }
            long left = next.element().at() - System.nanoTime();
            if (left > 0) { wait(left / 1_000_000 + 1); continue; }
            Job j = next.remove();
            byName.remove(j.name());
            return j;
        }
    }
    private void run() {
        try { while (true) take().work().run(); }    // the work runs without the lock
        catch (InterruptedException e) { }           // asked to stop
    }
}`),
      text("Three details decide. `System.nanoTime` is used, because the normal clock can be set back. The work runs without the lock, or a slow job would block `set` and `cancel`. And if a job throws an exception, the thread ends, so real code must catch it. `next.remove(j)` walks through the heap in O(n). Java offers all this as `ScheduledExecutorService`."),
      heading("Share out the work"),
      text("\"Count the primes below four million with four threads.\" Four equal parts look fair, but testing large numbers takes longer. The last part is the slowest, and three threads wait at the end."),
      text("Cut the work into many small blocks. Each thread takes the next block when it is free."),
      code("Take the next block when you are free", `
static long countPrimes(int limit, int threads, int block) throws Exception {
    AtomicInteger next = new AtomicInteger(2);
    Callable<Long> worker = () -> {
        long found = 0;
        for (int from; (from = next.getAndAdd(block)) < limit; )
            for (int n = from; n < Math.min(limit, from + block); n++) if (isPrime(n)) found++;
        return found;
    };
    try (ExecutorService pool = Executors.newFixedThreadPool(threads)) {
        long sum = 0;
        for (Future<Long> f : pool.invokeAll(Collections.nCopies(threads, worker))) sum += f.get();
        return sum;
    }
}`),
      text("On my machine with four cores, four large parts took between 439 and 479 milliseconds in four runs, and blocks of 1,000 numbers between 215 and 385. The result was 283,146 each time. Very small blocks cost more trips to the shared counter, very large ones bring back the waiting."),
      note("For each shared variable, be able to say which lock protects it. If you cannot name the lock, you have found the mistake."),
    ],
    check: {
      question: "In the barrier, why does a thread wait for a change of `round` and not for `here == people`?",
      options: ["Because `here` is not an int", "Because `wait` needs a number", "Because `here` is set to 0 for the next round, so a slow thread might never see the full number", "To make the threads faster"],
      answer: 2,
      why: "The counter is used again at once. The round number only goes up, so nobody can miss the change.",
    },
  },
  {
    slug: "drawing-large-systems",
    title: "Small ideas inside large systems",
    summary: "Correct spelling, rank pages, find related texts, hand out jobs and copy files, each with one algorithm at its heart.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Other courses here show how to draw a large system with its servers, queues and caches. This lesson looks at the other half of such questions: the small algorithm inside. If you name it and its cost, the boxes around it are easy to defend."),
      heading("Did you mean ...?"),
      text("\"Correct typing mistakes. The dictionary has 200,000 words.\" The simple solution computes the edit distance to every word. For each wrong word, these are 200,000 small tables."),
      text("Turn it around. A single mistake is a missing letter, an extra letter or a wrong letter. In each case, the wrong and the right word become equal if you delete at most one letter from each. So store every dictionary word also under its forms with one letter less."),
      code("Meet in the middle by deleting", `
static Set<String> suggest(String word, Map<String, Set<String>> index) {
    Set<String> out = new TreeSet<>(index.getOrDefault(word, Set.of()));
    for (int i = 0; i < word.length(); i++)
        out.addAll(index.getOrDefault(without(word, i), Set.of()));
    return out;                                      // candidates, to be checked and ranked
}
static Map<String, Set<String>> index(Collection<String> dictionary) {
    Map<String, Set<String>> index = new HashMap<>();
    for (String w : dictionary) {
        index.computeIfAbsent(w, k -> new HashSet<>()).add(w);
        for (int i = 0; i < w.length(); i++)
            index.computeIfAbsent(without(w, i), k -> new HashSet<>()).add(w);
    }
    return index;
}
static String without(String w, int i) { return w.substring(0, i) + w.substring(i + 1); }`),
      text("For `hose`, with the words house, nose, horse, mouse, hose, home and host, it finds all except mouse. One question costs about as many lookups as the word has letters. The price is memory: each word is stored once for each letter."),
      text("The candidates can be up to two changes away. For example, `ab` and `bc` meet at `b`. So check the real distance at the end."),
      text("Then the second half begins: which candidate first? Useful signals are how frequent the word is, how near the keys are on the keyboard, whether it sounds alike, and what this person typed before. Say that you would measure how often people accept the first proposal."),
      heading("Which page is important?"),
      text("\"Rank web pages by the links between them.\" Counting links is easy to cheat. Better: a link from an important page counts more. But this goes round in circles: to know the rank of a page, you need the ranks of others."),
      text("Imagine a person who clicks on random links, and now and then jumps to any page. The rank of a page is the share of time that this person spends there. Begin with equal ranks and repeat the calculation until hardly anything changes."),
      code("Hand out the rank along the links", `
static double[] rank(int[][] links, int rounds) {    // links[i]: pages that page i points to
    int n = links.length;
    double[] rank = new double[n];
    Arrays.fill(rank, 1.0 / n);
    for (int round = 0; round < rounds; round++) {
        double[] next = new double[n];
        double free = 0.15;                          // jumps to any page
        for (int i = 0; i < n; i++) {
            if (links[i].length == 0) { free += 0.85 * rank[i]; continue; }
            for (int j : links[i]) next[j] += 0.85 * rank[i] / links[i].length;
        }
        for (int j = 0; j < n; j++) next[j] += free / n;
        rank = next;
    }
    return rank;
}`),
      text("A page without links gives its rank to all pages. If you forget this, rank gets lost in each round. As a check, the ranks must always add up to 1. I also let a random walker make 400,000 clicks on small graphs, and the shares agreed within 0.01."),
      text("With billions of pages, the links do not fit into one machine. Divide the pages among many machines. Each one works on its pages and sends the parts to the owners of the targets. One round is one pass over all links. Several dozen rounds are usually enough."),
      heading("What else might you read?"),
      text("\"Show five related articles under each article of a newspaper.\" Counting common words is a first idea, but \"and\" and \"today\" occur everywhere. A rare word that two articles share says much more. So give each word a weight: the fewer articles contain it, the larger."),
      text("Comparing each article with all others is quadratic. Use the inverted index: for each of the rare words, look up the articles that contain it, and add up the weights."),
      text("A second source is the readers: which articles are opened by the same people? It finds relations that no word shows. But a new article has no readers yet. So use the words first and mix in the readers later."),
      text("Compute this beforehand for each article, and store five numbers. When a page is opened, nothing has to be calculated."),
      heading("Jobs with priorities on many machines"),
      text("\"Jobs have a priority. Many machines add and take jobs. The most urgent job comes first.\" One machine with one heap is right and simple, and it handles a surprising amount. Say this first."),
      text("If it is not enough, distribute the jobs by a hash of their number. Each machine has its own heap. But where is the most urgent job of all? To be exact, you must ask all machines each time."),
      text("Ask whether exact order is needed. Often it is enough to ask two random machines and take the better job. Or a front server fetches the 100 best jobs from all machines at once and hands them out. Then a new urgent job may wait for a moment."),
      text("This is the main lesson of the topic: a small loosening of the requirement can save most of the traffic. You must name it and let the interviewer agree."),
      text("What if a worker dies with a job in its hands? Lend the job for some minutes. Who does not report in time loses it, and it goes back to the heap. So a job can run twice and must tolerate it."),
      heading("One file to a thousand machines"),
      text("\"Copy a file of 10 GB to 1,000 servers.\" From one source, it is sent 1,000 times over the same line. At 1 GB per second this takes 10,000 seconds, almost three hours."),
      text("Let each server that has the file pass it on. The number of owners doubles each round: 1, 2, 4, 8. After 10 rounds there are 1,024, so 100 seconds are enough on paper."),
      text("It gets better: cut the file into blocks. A server can pass on the first block while the next one is still coming in. Then all lines are busy nearly all the time. Compare a checksum for each block, and prefer neighbours in the same rack, because lines between buildings are slow and expensive."),
      heading("Say the cost with letters"),
      text("\"What does your picture service cost per month?\" Do not begin with numbers. Write a formula first."),
      code("Every letter is a question to the interviewer", `
storage   = users * pictures per user * size * copies
traffic   = users * views per day * size of the small picture
example   = 2 million * 50 * 3 MB * 3 copies = 900 TB`),
      text("Then put in numbers. The formula shows what to change: half the size halves both lines, while a better cache changes only one. And if the interviewer changes a number, you do not start again."),
      note("First the simple solution on one machine, with its limit as a number. Then the one idea that moves the limit."),
    ],
    check: {
      question: "In the spelling index, why are words with one letter less stored?",
      options: ["To save memory", "Because most mistakes are missing letters", "To sort the dictionary by length", "Because a wrong word and the right word become equal after deleting at most one letter from each, so a few lookups are enough"],
      answer: 3,
      why: "The search does not go through the dictionary any more. It meets the right word at the shortened form.",
    },
  },
  {
    slug: "questions-about-java-and-tools",
    title: "Small questions with a trap",
    summary: "Answer short questions about boxed numbers, class start, patterns that look alike, merges and builds, with the reason.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Between two larger tasks, interviewers like short questions. A good answer has three parts: the rule, the reason, and one example where it hurts. Thirty seconds are enough."),
      heading("When are two equal numbers not equal?"),
      text("Java has small plain values such as `int`, and objects that wrap them, such as `Integer`. The compiler changes one into the other for you. This is called boxing and unboxing."),
      code("What does it print, and why?", `
Integer a = 100, b = 100, c = 1000, d = 1000;
System.out.println(a == b);              // true: small values come from a shared store
System.out.println(c == d);              // false here: two objects
System.out.println(c.equals(d));         // true
System.out.println(c.equals(1000L));     // false: a Long is never equal to an Integer
List<Integer> numbers = new ArrayList<>(List.of(5, 1, 7));
numbers.remove(1);                       // removes place 1, so the list is 5 7
numbers.remove(Integer.valueOf(5));      // removes the value 5`),
      text("`==` on two objects asks \"is it the same object?\". For values from -128 to 127, Java must return shared objects. So the mistake stays hidden in tests with small numbers and appears with real data. Always use `equals`, or unbox first."),
      text("The other trap is null. `int n = map.get(key)` throws a `NullPointerException` if the key is missing, and no dot is visible in this line. `getOrDefault` avoids it."),
      text("And cost: a loop that adds to a `Long` variable may create a new object in each round. Use `long`."),
      heading("When does a class start?"),
      text("\"What does `show` print, and when does the static block run?\""),
      code("A constant does not wake up a class", `
static class Settings {
    static { System.out.println("Settings starts"); }
    static final int PORT = 8080;                    // a constant: copied by the compiler
    static final Map<String, String> ALL = new HashMap<>();
    static int size() { return ALL.size(); }
}
static void show() {
    System.out.println(Settings.PORT);
    System.out.println("now");
    System.out.println(Settings.size());
    System.out.println(Settings.size());
}`),
      code("The output", `
8080
now
Settings starts
0
0`),
      text("A class is initialised at its first real use: when an object is created, a static method is called, or a static field is read. Then all static fields and blocks run once, from top to bottom. `PORT` is a constant that is known at compile time. The compiler copied its value, so reading it is not a use."),
      text("Two consequences are worth telling. If you change such a constant and compile only its own class, the others keep the old value. And if a static block throws an exception, the first use fails with an `ExceptionInInitializerError`, and each later one with a `NoClassDefFoundError`, which confuses people who only see the later one."),
      text("The Java machine makes sure that this start happens once, even with many threads. So a lazy single object needs no lock:"),
      code("The inner class starts at the first call", `
static final class Directory {
    private Directory() { }
    private static class Holder { static final Directory ONE = new Directory(); }
    static Directory get() { return Holder.ONE; }    // created at the first call, exactly once
}`),
      heading("Same drawing, different aim"),
      text("\"What is the difference between an adapter, a decorator and a proxy?\" In a drawing they look the same: an object that holds another one and passes calls on. Only the aim differs."),
      list(
        "Adapter: changes the interface. The inside speaks another language than the caller.",
        "Decorator: keeps the interface and adds something, such as buffering. You can stack several.",
        "Proxy: keeps the interface and controls the access: later, elsewhere, or only for some callers.",
      ),
      text("The same is true for template method and strategy. Both leave one step of a process open. In a template method, a subclass fills it, fixed when the code is written. A strategy is an object that you hand over, and it can change while the program runs. In modern Java, a strategy is often just a lambda."),
      text("A good last sentence: a pattern is a name for a solution, and no library can contain it, because the classes are different each time."),
      heading("A merge without conflict that breaks the program"),
      text("\"Git reports no conflict. Can the result still be wrong?\" Yes. Git compares lines and does not understand the program."),
      text("Ada renames the method `total` to `sum` and changes all calls. At the same time, Ben adds a new call of `total` in another file. No line was changed by both, so the merge succeeds. The program does not compile any more."),
      text("It can be worse: Ada changes a price from euros to cents, and Ben adds code that still expects euros. Everything compiles, and only a test shows it. This is called a semantic conflict."),
      text("So build and test the merged state, and not only each branch. A merge queue does this for every change before it reaches the main branch."),
      heading("Does it have to be built again?"),
      text("\"How does a build tool know what it may skip?\" The old way compares times: if the source is newer than the result, build again. This fails when a clock is wrong or a restored file has an old date. It also builds too much, for example if a file was only saved again."),
      text("The other way calculates a fingerprint of all inputs: the files, the options and the version of the compiler. The same fingerprint means the same result, and it can even come from the cache of a colleague. The condition is that a step really names all its inputs. A step that secretly reads today's date breaks it."),
      heading("If it walks like a duck"),
      text("Python and JavaScript check types while the program runs. Java checks most of them before. In Python, a function that calls `t.area()` accepts any object with such a method. No common interface is needed. This is called duck typing."),
      list(
        "Python: `\"3\" + 4` throws a `TypeError`. It is dynamic, but strict.",
        "JavaScript: `\"3\" + 4` gives `\"34\"`, and `\"3\" * 4` gives 12. It is dynamic and changes types silently.",
        "Java: `\"3\" + 4` gives `\"34\"`, but `\"3\" * 4` does not compile.",
      ),
      text("So \"dynamic or static\" and \"strict or loose\" are two different questions. Mixing them up is the usual mistake. Type hints in Python and TypeScript for JavaScript bring checks before the run, while the running program does not use them."),
      note("If you do not know an answer, say what you know near it, and how you would find out. Guessing with a firm voice is remembered longer than a gap."),
    ],
    check: {
      question: "A test compares two `Integer` variables with `==` and passes for 100, but the program fails for 1,000. Why?",
      options: ["Integers cannot hold 1,000 safely", "`equals` compares only small numbers", "Java returns shared objects for small values, so `==` is true by luck, and larger values are separate objects", "The compiler removes the test"],
      answer: 2,
      why: "`==` compares the objects. Only -128 to 127 are surely shared.",
    },
  },
];
