import { animation, code, easy, hard, heading, list, medium, note, steps, text } from "../blocks";
import type { Track } from "../types";

export const dsaDynamic: Track = {
  id: "dsa-dynamic",
  title: "DSA 4: Dynamic programming",
  description: "The topic most people fear, taken apart into small steps. Never solve the same small problem twice.",
  lessons: [
    {
      slug: "remember-what-you-solved",
      title: "Remember what you solved",
      summary: "Climb stairs to see the whole idea of dynamic programming: ask, notice the repetition, and write the answers down.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("What is 1 + 1 + 1 + 1 + 1? You count: 5. Now I add one more \"+ 1\". You say 6 at once. You did not count again, because you remembered the 5. That is dynamic programming. The name sounds frightening, but it only means: remember answers you will need again."),
        heading("The stairs"),
        text("You climb a staircase, taking one or two steps at a time. In how many ways can you climb 5 steps?"),
        text("Think about the last move. You came from step 4 with a small move, or from step 3 with a big one. So the ways to 5 are the ways to 4 plus the ways to 3."),
        code("Stairs.java", `
static long slow(int step) {
    if (step <= 1) return 1;
    return slow(step - 1) + slow(step - 2);
}`),
        text("This is right, but for 50 steps it takes longer than you want to wait. Look at why."),
        code("The same questions, again and again", `
slow(5)
 |- slow(4)
 |   |- slow(3)
 |   |   |- slow(2) ...
 |   |- slow(2) ...
 |- slow(3)               asked before!
     |- slow(2) ...       asked before!`),
        heading("Way one: a notebook"),
        text("Before you calculate, look into your notebook. If the answer is there, use it. If not, calculate it and write it down. This is called memoization, or top-down."),
        code("Notebook.java", `
static long ways(int step, long[] notebook) {
    if (step <= 1) return 1;
    if (notebook[step] == 0) {
        notebook[step] = ways(step - 1, notebook) + ways(step - 2, notebook);
    }
    return notebook[step];
}`),
        heading("Way two: from the bottom"),
        text("Fill the table from the small steps to the large ones. No recursion is needed. This is called tabulation, or bottom-up."),
        animation("stairs"),
        code("Table.java", `
static long ways(int steps) {
    long[] table = new long[steps + 2];
    table[0] = 1;
    table[1] = 1;
    for (int i = 2; i <= steps; i++) table[i] = table[i - 1] + table[i - 2];
    return table[steps];
}`),
        text("And since you only ever look at the last two numbers, two variables are enough. The table is gone, and the memory is O(1)."),
        heading("A recipe for every problem"),
        steps(
          "Say in one sentence what `table[i]` means. \"The number of ways to reach step i.\"",
          "Think about the last decision. Which smaller answers does it need?",
          "What are the smallest cases?",
          "In which order do you fill it, so that everything you need is already there?",
          "Where is the final answer?",
        ),
        note("The sentence in step one is the most important part. If you cannot say it clearly, do not write code yet."),
      ],
      check: {
        question: "Why is the simple recursion for the stairs so slow?",
        options: ["Addition is slow", "It calculates the same small steps many times", "The stairs are too high for an int", "It uses an array"],
        answer: 1,
        why: "`slow(3)` is asked again and again. If you write its answer down once, the work becomes one step for each stair.",
      },
      practice: [...easy(["climbing-stairs", "Climbing Stairs"], ["min-cost-climbing-stairs", "Min Cost Climbing Stairs"], ["n-th-tribonacci-number", "N-th Tribonacci Number"]), ...medium(["decode-ways", "Decode Ways"], ["integer-break", "Integer Break"])],
    },
    {
      slug: "take-it-or-leave-it",
      title: "Take it or leave it",
      summary: "Decide at each thing in a row whether to take it, with sweets in houses, and learn to keep only what you need.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("It is Halloween. Each house in the street gives a different number of sweets. But neighbours talk to each other: if you ring at one house, the next one gives you nothing. How do you get the most?"),
        code("Sweets in each house", `
house     1   2   3   4   5
sweets    2   7   9   3   1

best: 2 + 9 + 1 = 12`),
        text("Stand in front of house i. There are only two choices."),
        list(
          "Leave it: you have as much as after house i - 1.",
          "Take it: these sweets, plus the best up to house i - 2.",
        ),
        text("Take the larger one. That is the whole solution. Let `table[i]` be the most sweets you can have after passing house i."),
        code("Sweets.java", `
static int most(int[] sweets) {
    int beforeLast = 0, last = 0;               // best up to i - 2 and up to i - 1
    for (int here : sweets) {
        int now = Math.max(last, beforeLast + here);
        beforeLast = last;
        last = now;
    }
    return last;
}`),
        code("Step by step", `
house          2    7    9     3     1
leave it       0    2    7     11    11
take it        2    7    11    10    12
the better     2    7    11    11    12`),
        heading("A round street"),
        text("Now the houses stand in a circle, so the first and the last are neighbours. You cannot have both. So solve it twice: once without the first house, once without the last. The better result wins. An old solution, used twice, solves the new problem."),
        code("Circle.java", `
static int mostInCircle(int[] sweets) {
    if (sweets.length == 1) return sweets[0];
    return Math.max(
        most(Arrays.copyOfRange(sweets, 1, sweets.length)),
        most(Arrays.copyOfRange(sweets, 0, sweets.length - 1)));
}

static int most(int[] sweets) {
    int beforeLast = 0, last = 0;
    for (int here : sweets) {
        int now = Math.max(last, beforeLast + here);
        beforeLast = last;
        last = now;
    }
    return last;
}`),
        heading("Cutting a word into words"),
        text("Can you cut \"catsanddog\" into words from a list? Let `table[i]` say whether the first i letters can be cut completely. That is true if there is an earlier place j that works, and the piece from j to i is a word."),
        code("CutWords.java", `
static boolean canCut(String text, Set<String> words) {
    boolean[] table = new boolean[text.length() + 1];
    table[0] = true;                                   // nothing is always possible
    for (int i = 1; i <= text.length(); i++) {
        for (int j = 0; j < i && !table[i]; j++) {
            table[i] = table[j] && words.contains(text.substring(j, i));
        }
    }
    return table[text.length()];
}`),
        note("Can you always take every second house? No. With 5, 1, 1, 5 the best is 10, the first and the last. Rules that sound good need a test with a nasty example."),
      ],
      check: {
        question: "The houses give 4, 10, 3, 1, 5. What is the most you can get without two neighbours?",
        options: ["12", "14", "15", "19"],
        answer: 2,
        why: "Take 10 and 5, which makes 15. Taking 4, 3 and 5 gives only 12.",
      },
      practice: [...medium(["house-robber", "House Robber"], ["house-robber-ii", "House Robber II"], ["word-break", "Word Break"], ["delete-and-earn", "Delete and Earn"], ["solving-questions-with-brainpower", "Solving Questions With Brainpower"])],
    },
    {
      slug: "ways-through-a-grid",
      title: "Ways through a grid",
      summary: "Count the ways of a robot, find the cheapest one, and fill a table with two directions.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("A robot stands at the top left of a grid. It can only go right or down. How many different ways lead to the bottom right?"),
        text("Think about the last move again. The robot came from above or from the left. So the number of ways to a square is the number above plus the number to the left."),
        code("Ways in a 3 by 4 grid", `
1   1   1   1
1   2   3   4
1   3   6   10      <- 4 from above + 6 from the left`),
        code("Robot.java", `
static int ways(int rows, int columns) {
    int[] row = new int[columns];
    Arrays.fill(row, 1);                          // first row: only one way
    for (int r = 1; r < rows; r++) {
        for (int c = 1; c < columns; c++) {
            row[c] += row[c - 1];                 // old value = above, new neighbour = left
        }
    }
    return row[columns - 1];
}`),
        text("One row is enough. Before you change `row[c]`, it still holds the number from the row above. This trick saves memory in many table problems."),
        heading("The cheapest way"),
        text("Now each square costs something, like the toll on a road. Do not add, but take the cheaper of the two and pay for this square."),
        code("Toll.java", `
static int cheapest(int[][] cost) {
    int rows = cost.length, columns = cost[0].length;
    int[][] table = new int[rows][columns];
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < columns; c++) {
            int before = r == 0 && c == 0 ? 0 : Math.min(
                r > 0 ? table[r - 1][c] : Integer.MAX_VALUE,
                c > 0 ? table[r][c - 1] : Integer.MAX_VALUE);
            table[r][c] = before + cost[r][c];
        }
    }
    return table[rows - 1][columns - 1];
}`),
        heading("The largest square"),
        text("In a grid of 0 and 1, how large is the largest square made only of 1? Let `table[r][c]` be the side of the largest square whose bottom right corner is here. It can only be one larger than the smallest of its three neighbours: above, left, and diagonal. If one of them is short, there is a hole."),
        code("Square.java", `
static int largestSide(int[][] grid) {
    int best = 0;
    int[][] table = new int[grid.length + 1][grid[0].length + 1];      // a border of zeros
    for (int r = 1; r <= grid.length; r++) {
        for (int c = 1; c <= grid[0].length; c++) {
            if (grid[r - 1][c - 1] == 1) {
                table[r][c] = 1 + Math.min(table[r - 1][c - 1], Math.min(table[r - 1][c], table[r][c - 1]));
                best = Math.max(best, table[r][c]);
            }
        }
    }
    return best;
}`),
        text("The extra border of zeros saves you all the questions about the edge."),
        note("If the robot could go in all four directions, this would not work, because there would be no order in which to fill the table. Then it is a graph, and you need Dijkstra. No order means no table."),
      ],
      check: {
        question: "Why can one row replace the whole table when counting the ways?",
        options: ["All rows are equal", "Each square needs only the one above and the one to the left", "The grid is always small", "The robot stays in one row"],
        answer: 1,
        why: "Older rows are never used again. The value above is simply the old content of the same place.",
      },
      practice: [...medium(["unique-paths", "Unique Paths"], ["unique-paths-ii", "Unique Paths II"], ["minimum-path-sum", "Minimum Path Sum"], ["triangle", "Triangle"], ["maximal-square", "Maximal Square"], ["count-square-submatrices-with-all-ones", "Count Square Submatrices with All Ones"], ["minimum-falling-path-sum", "Minimum Falling Path Sum"]), ...hard(["cherry-pickup-ii", "Cherry Pickup II"], ["longest-increasing-path-in-a-matrix", "Longest Increasing Path in a Matrix"], ["dungeon-game", "Dungeon Game"])],
    },
    {
      slug: "packing-a-backpack",
      title: "Packing a backpack",
      summary: "Choose things with weight and value for a bag with limited space, and discover how many problems are the same bag.",
      level: "advanced",
      minutes: 10,
      body: [
        text("You go hiking. Your backpack holds 5 kilos. The tent weighs 3 kilos and is worth 4 points of joy, the camera 2 kilos and 3 points, the guitar 4 kilos and 5 points. What do you take?"),
        text("Tent and camera: 5 kilos, 7 points. The guitar alone brings only 5. With three things you can try everything. With 100 things there are more selections than grains of sand on the earth."),
        heading("Again: take it or leave it"),
        text("Let `best[w]` be the most joy possible in a bag for w kilos. Go through the things one by one. For each size of bag: leave the thing, and nothing changes. Or take it, and its joy is added to the best of a bag that is smaller by its weight."),
        code("Backpack.java", `
static int pack(int[] weight, int[] joy, int space) {
    int[] best = new int[space + 1];
    for (int i = 0; i < weight.length; i++) {
        for (int w = space; w >= weight[i]; w--) {          // from large to small!
            best[w] = Math.max(best[w], best[w - weight[i]] + joy[i]);
        }
    }
    return best[space];
}`),
        code("The table after each thing", `
bag size         0   1   2   3   4   5
tent (3, 4)      0   0   0   4   4   4
camera (2, 3)    0   0   3   4   4   7
guitar (4, 5)    0   0   3   4   5   7`),
        heading("Why from large to small?"),
        text("If you go from small to large, `best[w - weight]` may already contain the same thing, and you pack two tents. From large to small, you always see the state before this thing. But if there are as many of each thing as you like, such as coins, then going from small to large is exactly right. One loop, two problems."),
        code("Coins.java", `
static int waysToPay(int[] coins, int amount) {
    int[] ways = new int[amount + 1];
    ways[0] = 1;
    for (int coin : coins) {
        for (int a = coin; a <= amount; a++) {              // small to large: coins repeat
            ways[a] += ways[a - coin];
        }
    }
    return ways[amount];
}`),
        text("The coins are the outer loop, so that 1 + 2 and 2 + 1 count as the same. If the order should matter, make the amount the outer loop."),
        heading("Backpacks in disguise"),
        list(
          "Can you divide the numbers into two groups with the same sum? Then a bag of half the size must be filled exactly.",
          "Put plus or minus in front of each number to get a target. That is choosing which numbers are positive.",
          "Cut a stick so that the pieces bring the most money. The stick is the bag, and each length can be used again.",
        ),
        code("Halves.java", `
static boolean canSplit(int[] numbers) {
    int sum = Arrays.stream(numbers).sum();
    if (sum % 2 != 0) return false;
    boolean[] possible = new boolean[sum / 2 + 1];
    possible[0] = true;
    for (int number : numbers) {
        for (int s = sum / 2; s >= number; s--) possible[s] |= possible[s - number];
    }
    return possible[sum / 2];
}`),
        note("The time is things multiplied by space. With a space of a billion, the table does not fit. So look at the limits first. And taking the thing with the most joy per kilo first only works if you may cut things into pieces."),
      ],
      check: {
        question: "Each thing exists only once. Why do you go through the bag sizes from large to small?",
        options: ["It is faster", "So that no thing is packed twice", "To save memory", "Because the bag gets smaller"],
        answer: 1,
        why: "The smaller sizes still hold the state without the current thing. In the other direction, you would build on a bag that already contains it.",
      },
      practice: [...medium(["coin-change", "Coin Change"], ["coin-change-ii", "Coin Change II"], ["partition-equal-subset-sum", "Partition Equal Subset Sum"], ["target-sum", "Target Sum"], ["ones-and-zeroes", "Ones and Zeroes"], ["last-stone-weight-ii", "Last Stone Weight II"], ["perfect-squares", "Perfect Squares"])],
    },
    {
      slug: "comparing-two-words",
      title: "Comparing two words",
      summary: "Find what two texts have in common and how many changes turn one into the other, with a table that has a word on each side.",
      level: "advanced",
      minutes: 10,
      body: [
        text("You type \"kiten\", and the phone suggests \"kitten\". How does it know that the two are similar? It counts how many small changes lead from one to the other. And how does Git show which lines you changed? It looks for the longest part that both versions share."),
        heading("What do they have in common?"),
        text("Cross out letters from both words until the same is left. What is the longest thing that can remain? For \"apple\" and \"ample\" it is \"aple\"."),
        text("Write one word at the side and one on top. `table[i][j]` says how much the first i letters and the first j letters have in common. Look at the last letters."),
        list(
          "Equal: both belong to it. One more than without both: diagonal plus 1.",
          "Different: at least one of them does not belong to it. Take the better of above and left.",
        ),
        code("Common.java", `
static int common(String a, String b) {
    int[][] table = new int[a.length() + 1][b.length() + 1];
    for (int i = 1; i <= a.length(); i++) {
        for (int j = 1; j <= b.length(); j++) {
            table[i][j] = a.charAt(i - 1) == b.charAt(j - 1)
                ? table[i - 1][j - 1] + 1
                : Math.max(table[i - 1][j], table[i][j - 1]);
        }
    }
    return table[a.length()][b.length()];
}`),
        animation("common-letters"),
        text("To find the letters and not only the number, start at the bottom right and walk back: diagonal if the letters are equal, otherwise to the larger neighbour."),
        heading("How many changes?"),
        text("You may add, delete or replace a letter. If the last letters are equal, nothing has to be done. If not, take the cheapest of three ways and add 1."),
        code("Changes.java", `
static int changes(String from, String to) {
    int[][] table = new int[from.length() + 1][to.length() + 1];
    for (int i = 0; i <= from.length(); i++) table[i][0] = i;       // delete everything
    for (int j = 0; j <= to.length(); j++) table[0][j] = j;         // add everything
    for (int i = 1; i <= from.length(); i++) {
        for (int j = 1; j <= to.length(); j++) {
            if (from.charAt(i - 1) == to.charAt(j - 1)) {
                table[i][j] = table[i - 1][j - 1];
            } else {
                int replace = table[i - 1][j - 1], delete = table[i - 1][j], add = table[i][j - 1];
                table[i][j] = 1 + Math.min(replace, Math.min(delete, add));
            }
        }
    }
    return table[from.length()][to.length()];
}`),
        heading("Many problems, one table"),
        list(
          "Longest palindrome inside a word when you may cross out letters: compare the word with itself backwards.",
          "The shortest text that contains both words: both lengths minus what they have in common.",
          "Patterns with * and ?: the same table with yes and no.",
        ),
        note("The table is one larger than the words, because row 0 stands for the empty word. So the letter for row i is at place i - 1. Mixing this up is the classic mistake here."),
      ],
      check: {
        question: "How many changes turn \"cold\" into \"warm\" at least, if you may add, delete and replace?",
        options: ["2", "3", "4", "8"],
        answer: 2,
        why: "The two words share no letter, so each of the four has to be replaced.",
      },
      practice: [...medium(["longest-common-subsequence", "Longest Common Subsequence"], ["edit-distance", "Edit Distance"], ["longest-palindromic-subsequence", "Longest Palindromic Subsequence"], ["interleaving-string", "Interleaving String"], ["delete-operation-for-two-strings", "Delete Operation for Two Strings"], ["longest-palindromic-substring", "Longest Palindromic Substring"], ["palindromic-substrings", "Palindromic Substrings"]), ...hard(["distinct-subsequences", "Distinct Subsequences"], ["shortest-common-supersequence", "Shortest Common Supersequence"], ["wildcard-matching", "Wildcard Matching"], ["regular-expression-matching", "Regular Expression Matching"])],
    },
    {
      slug: "growing-rows",
      title: "Growing rows",
      summary: "Find the longest row of numbers that keeps growing, first simply, then quickly with piles of cards.",
      level: "advanced",
      minutes: 8,
      body: [
        text("You have a row of wooden dolls: 3, 1, 4, 1, 5, 9, 2, 6. You may take some away, but not move any. How long can a row be in which each doll is larger than the one before? For example 3, 4, 5, 9. That is 4."),
        heading("The simple way"),
        text("Let `table[i]` be the longest growing row that ends with doll i. Look at all earlier dolls that are smaller. Take the longest of their rows and stand at its end."),
        code("Growing.java", `
static int longest(int[] dolls) {
    int[] table = new int[dolls.length];
    int best = 0;
    for (int i = 0; i < dolls.length; i++) {
        table[i] = 1;
        for (int j = 0; j < i; j++) {
            if (dolls[j] < dolls[i]) table[i] = Math.max(table[i], table[j] + 1);
        }
        best = Math.max(best, table[i]);
    }
    return best;
}`),
        text("That is O(n²). It is easy to understand and fast enough for a few thousand dolls. The answer is not simply the last field but the largest, because the best row can end anywhere."),
        heading("The quick way: piles of cards"),
        text("Play a card game. Put each new card on the first pile from the left whose top card is not smaller. If there is none, start a new pile on the right. At the end, the number of piles is the length of the longest growing row."),
        code("Piles with 3 1 4 1 5 9 2 6", `
3            tops: 3
1            tops: 1          1 on 3
4            tops: 1 4
1            tops: 1 4        1 on 1
5            tops: 1 4 5
9            tops: 1 4 5 9
2            tops: 1 2 5 9    2 on 4
6            tops: 1 2 5 6    6 on 9    -> 4 piles`),
        text("The tops are always sorted, so you find the right pile with binary search. The time is O(n log n)."),
        code("Piles.java", `
static int longestFast(int[] dolls) {
    int[] tops = new int[dolls.length];
    int piles = 0;
    for (int doll : dolls) {
        int low = 0, high = piles;
        while (low < high) {
            int middle = (low + high) >>> 1;
            if (tops[middle] >= doll) high = middle; else low = middle + 1;
        }
        tops[low] = doll;
        if (low == piles) piles++;
    }
    return piles;
}`),
        text("Careful: the tops are not the row itself. Only their number is right. 1, 2, 5, 6 was never there in this order."),
        heading("Relatives"),
        list(
          "Envelopes that fit into each other: sort by width, for equal widths by height from large to small, then find the longest growing row of heights.",
          "Which numbers divide each other? Sort, then use the simple way with a different question.",
          "Up and then down again: once from the left, once from the right, and add.",
          "How many longest rows are there? Keep a second table that counts.",
        ),
        note("In an interview, write the O(n²) version first and explain it. Then say that the inner search can be replaced by the piles. Many people know the fast version by heart but cannot explain why it works."),
      ],
      check: {
        question: "What does `table[i]` mean in the simple solution?",
        options: ["The longest row in the whole list", "The longest growing row that ends exactly with doll i", "The number of dolls smaller than doll i", "The pile of doll i"],
        answer: 1,
        why: "Because it ends with doll i, you know which dolls can follow. The final answer is the largest value in the table.",
      },
      practice: [...medium(["longest-increasing-subsequence", "Longest Increasing Subsequence"], ["number-of-longest-increasing-subsequence", "Number of Longest Increasing Subsequence"], ["largest-divisible-subset", "Largest Divisible Subset"], ["longest-string-chain", "Longest String Chain"]), ...hard(["russian-doll-envelopes", "Russian Doll Envelopes"])],
    },
    {
      slug: "buying-and-selling",
      title: "Buying and selling: states",
      summary: "Solve all versions of the stock problem by writing down in which situations you can be, and how you get from one to another.",
      level: "advanced",
      minutes: 8,
      body: [
        text("You trade football cards. Every day a card has a different price. On each day you are in one of two situations: you own a card, or you do not. From one day to the next you can stay or change."),
        code("Two situations", `
        buy: money - price
  FREE ---------------------> HAVE
       <---------------------
        sell: money + price

  each day you may also do nothing`),
        text("Keep two numbers: how much money you have at best if you are free tonight, and how much if you own a card tonight."),
        code("Cards.java", `
static int manyTrades(int[] prices) {
    int free = 0, have = Integer.MIN_VALUE / 2;          // you cannot own one before day one
    for (int price : prices) {
        int newFree = Math.max(free, have + price);      // stay free, or sell
        int newHave = Math.max(have, free - price);      // keep it, or buy
        free = newFree;
        have = newHave;
    }
    return free;
}`),
        text("That solves the version with as many trades as you like. Now look how little changes for the others."),
        heading("Only one trade"),
        text("Buying then always starts with zero money. So it is `have = max(have, -price)`. In other words: remember the lowest price so far."),
        heading("With a fee"),
        text("Subtract the fee when you sell. That is the only change."),
        heading("A day of rest after selling"),
        text("There is a third situation: resting. You sell and go to rest, and only on the next day are you free."),
        code("Rest.java", `
static int withRest(int[] prices) {
    int free = 0, have = Integer.MIN_VALUE / 2, rest = Integer.MIN_VALUE / 2;
    for (int price : prices) {
        int newRest = have + price;
        have = Math.max(have, free - price);
        free = Math.max(free, rest);
        rest = newRest;
    }
    return Math.max(free, rest);
}`),
        heading("At most k trades"),
        text("Now you also have to know how many trades you have used. So keep the two numbers for each count."),
        code("AtMost.java", `
static int atMost(int k, int[] prices) {
    int[] free = new int[k + 1], have = new int[k + 1];
    Arrays.fill(have, Integer.MIN_VALUE / 2);
    for (int price : prices) {
        for (int trade = 1; trade <= k; trade++) {
            free[trade] = Math.max(free[trade], have[trade] + price);
            have[trade] = Math.max(have[trade], free[trade - 1] - price);
        }
    }
    return free[k];
}`),
        heading("The idea behind it"),
        text("When a problem has situations, draw them as circles with arrows. Each circle becomes a variable, each arrow a possibility inside the `max`. You can solve traffic lights, games and forms with several steps in the same way."),
        note("Give an impossible situation a very bad value, such as `Integer.MIN_VALUE / 2`. With 0, you could sell a card you never bought. With `MIN_VALUE` itself, subtracting would overflow to a huge positive number."),
      ],
      check: {
        question: "How do you change the solution if every sale costs a fee?",
        options: ["Add a third situation", "Subtract the fee when selling", "Double the prices", "Allow only one trade"],
        answer: 1,
        why: "The situations stay the same. Only the arrow for selling becomes a little cheaper: `have + price - fee`.",
      },
      practice: [...medium(["best-time-to-buy-and-sell-stock-ii", "Best Time to Buy and Sell Stock II"], ["best-time-to-buy-and-sell-stock-with-cooldown", "Best Time to Buy and Sell Stock with Cooldown"], ["best-time-to-buy-and-sell-stock-with-transaction-fee", "Best Time to Buy and Sell Stock with Fee"]), ...hard(["best-time-to-buy-and-sell-stock-iii", "Best Time to Buy and Sell Stock III"], ["best-time-to-buy-and-sell-stock-iv", "Best Time to Buy and Sell Stock IV"])],
    },
    {
      slug: "pieces-trees-and-teams",
      title: "Pieces, trees and teams",
      summary: "Go beyond rows and tables: choose where to cut, let trees report two numbers, and use a number as a set.",
      level: "advanced",
      minutes: 10,
      body: [
        text("You know the most important tables now. Three more shapes come up in hard problems. The question stays the same: what is the last decision?"),
        heading("Where do I cut last?"),
        text("Balloons with numbers hang in a row. If you pop one, you get its number times its two neighbours, and then the neighbours move together. In which order do you get the most points?"),
        text("If you ask which one pops first, the two sides still depend on each other. Ask instead which one pops last. Then everything to its left and right is already gone, and both sides are independent. `table[l][r]` is the best for all balloons between l and r, without these two."),
        code("Balloons.java", `
static int mostPoints(int[] balloons) {
    int n = balloons.length;
    int[] row = new int[n + 2];
    row[0] = row[n + 1] = 1;                              // a 1 at both ends
    System.arraycopy(balloons, 0, row, 1, n);
    int[][] table = new int[n + 2][n + 2];
    for (int width = 2; width <= n + 1; width++) {        // small pieces first
        for (int l = 0; l + width <= n + 1; l++) {
            int r = l + width;
            for (int last = l + 1; last < r; last++) {
                table[l][r] = Math.max(table[l][r],
                    table[l][last] + row[l] * row[last] * row[r] + table[last][r]);
            }
        }
    }
    return table[0][n + 1];
}`),
        text("This is called interval DP. You fill the table by the length of the piece. Multiplying matrices cheaply and cutting a stick work in the same way."),
        heading("Trees that report two numbers"),
        text("The houses with sweets now stand on a tree, and parent and child must not both be visited. Each node reports two numbers: the best if it is taken, and the best if it is left out."),
        code("TreeSweets.java", `
static int[] visit(Tree node) {                           // { taken, left out }
    if (node == null) return new int[2];
    int[] a = visit(node.left), b = visit(node.right);
    int taken = node.value + a[1] + b[1];                 // then the children are not taken
    int leftOut = Math.max(a[0], a[1]) + Math.max(b[0], b[1]);
    return new int[] { taken, leftOut };
}`),
        heading("Who has been served already?"),
        text("Four children and four jobs. Each child needs a different time for each job. Who does what, so that the sum is smallest? The order in which jobs were given out does not matter, only which ones are gone. That is a set, and you know from the lesson about bits that a number can be a set."),
        code("Jobs.java", `
static int fastest(int[][] time) {                        // time[child][job]
    int n = time.length;
    int[] table = new int[1 << n];                        // set of jobs given out -> best time
    Arrays.fill(table, Integer.MAX_VALUE);
    table[0] = 0;
    for (int given = 0; given < 1 << n; given++) {
        int child = Integer.bitCount(given);              // this many children have a job
        if (child == n) continue;
        for (int job = 0; job < n; job++) {
            if ((given >> job & 1) == 1) continue;
            int next = given | 1 << job;
            table[next] = Math.min(table[next], table[given] + time[child][job]);
        }
    }
    return table[(1 << n) - 1];
}`),
        text("Instead of n! orders, there are only 2ⁿ sets. For 15 children that is 33,000 instead of 1.3 trillion. If you see n up to about 20 in a problem, think of this."),
        heading("Counting numbers by their digits"),
        text("How many numbers up to a trillion contain no 4? Do not count them all. Build the number from left to right, digit by digit. You only have to remember whether you are still exactly on the limit. This is called digit DP."),
        heading("Which shape is it?"),
        list(
          "A row, and you decide at each place: one index.",
          "Two texts or a grid: two indexes.",
          "A limit such as weight or money: the limit is an index.",
          "The best cut in a range: left and right border, by length.",
          "A tree: let the children report.",
          "Up to 20 things, and only the set matters: bits.",
        ),
        note("Do not try to recognise the table first. Write the recursion with a clear sentence, and look at which values change from call to call. Those are the indexes of your table."),
      ],
      check: {
        question: "Why is it better to ask which balloon pops last?",
        options: ["The last one has the largest number", "Then the pieces on its left and right no longer depend on each other", "It needs no table", "Balloons pop only once"],
        answer: 1,
        why: "Its neighbours at the end are the borders of the range, which you know. So both sides can be solved separately.",
      },
      practice: [...medium(["house-robber-iii", "House Robber III"], ["unique-binary-search-trees", "Unique Binary Search Trees"], ["partition-array-for-maximum-sum", "Partition Array for Maximum Sum"]), ...hard(["burst-balloons", "Burst Balloons"], ["minimum-cost-to-cut-a-stick", "Minimum Cost to Cut a Stick"], ["palindrome-partitioning-ii", "Palindrome Partitioning II"], ["binary-tree-cameras", "Binary Tree Cameras"], ["shortest-path-visiting-all-nodes", "Shortest Path Visiting All Nodes"], ["numbers-at-most-n-given-digit-set", "Numbers At Most N Given Digit Set"])],
    },
  ],
  questions: [
    { id: "dsad-1", question: "How do you recognise a dynamic programming problem?", answer: ["It asks for the best value, the number of ways, or whether something is possible. You make a series of decisions, and different series lead to the same smaller problem.", "If the smaller problems never repeat, plain recursion is enough. If one choice is always clearly best, a greedy solution is shorter."], followUp: "How do you show that smaller problems repeat?" },
    { id: "dsad-2", question: "Memoization or tabulation: which do you prefer?", answer: ["Memoization stays close to the recursion and calculates only what is needed. It is quicker to write, but deep recursion can overflow the stack.", "Tabulation has no recursion, and you can often drop old rows to save memory. A good way is to write the recursion first and turn it into a table if needed."], followUp: "How do you find the order in which to fill the table?" },
    { id: "dsad-3", question: "Why does the loop direction matter in the knapsack problem?", answer: ["With one array, going from large to small makes sure that you build on the state before the current item, so each item is used at most once.", "Going from small to large builds on states that already contain the item, so it can be used many times. That is right for coins."], followUp: "What changes if the order of the coins matters?" },
    { id: "dsad-4", question: "How do you get the actual solution, not only its value?", answer: ["Walk backwards from the final cell and ask at each step which choice led to this value. For two texts, a diagonal step means a shared letter.", "Or store the choice for each cell while filling the table. If you dropped old rows to save memory, you can no longer walk back."], followUp: "How much memory does storing the choices need?" },
    { id: "dsad-5", question: "How do you estimate the time of a dynamic programming solution?", answer: ["Multiply the number of different states by the work for each one. Two texts of length n and m have n times m states with constant work.", "The simple solution for the longest increasing row has n states, and each looks at up to n others, so it is n squared."], followUp: "The state includes a sum of up to a billion. What now?" },
  ],
};
