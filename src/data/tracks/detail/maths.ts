import { code, heading, list, text } from "../../blocks";
import type { Lesson } from "../../types";

export const mathsLessons: Lesson[] = [
  {
    slug: "powers-logarithms-and-sums",
    title: "Powers, logarithms and sums",
    summary: "The small set of school mathematics that explains why some programs are fast and others never finish.",
    level: "beginner",
    minutes: 9,
    body: [
      text("You need little mathematics to write programs. These few ideas come back everywhere."),
      heading("Powers"),
      text("`2^5` means 2 times itself five times: 32. Two rules are enough: `2^a * 2^b = 2^(a+b)`, and `(2^a)^b = 2^(a*b)`. Also `2^0 = 1` and `2^-1 = 1/2`. A handy estimate: `2^10` is about 1,000, `2^20` about a million, `2^30` about a billion."),
      heading("Logarithms"),
      text("The logarithm asks the question backwards: how often must I multiply 2 to reach this number? `log2(32) = 5`. In other words: how often can I halve 32 until 1 is left? This is why binary search among a million values needs only 20 steps."),
      list(
        "`log(a * b) = log a + log b`",
        "`log(a^k) = k * log a`",
        "Another base changes the result only by a fixed factor. So nobody writes the base in `O(log n)`.",
      ),
      heading("Sums you will meet"),
      code("Four sums and where they appear", `
1 + 2 + 3 + ... + n   = n(n+1)/2      two loops, the inner one growing
1 + 2 + 4 + ... + 2^k = 2^(k+1) - 1   an array that doubles
1 + 1/2 + 1/4 + ...   < 2             work that halves each time
1 + 1/2 + 1/3 + ... + 1/n ~ ln n      each round looks at every i-th item`),
      text("Why the first is true: write the numbers once forwards and once backwards. Each pair gives n+1, and there are n pairs, so twice the sum is n(n+1)."),
      text("The big sign Σ only means \"add up\". `Σ (i=1..n) i` is the first line."),
      heading("Rounding"),
      text("`⌊x⌋` rounds down, `⌈x⌉` rounds up. To find how many boxes of size k hold n things, use `(n + k - 1) / k` with whole numbers."),
      heading("Factorials"),
      text("`n! = 1 * 2 * ... * n` counts the orders of n things. It grows faster than any power: 10! is 3.6 million, and 20! is more than 2 billion billion."),
    ],
    check: {
      question: "How often can you halve 1,000,000 until about 1 is left?",
      options: ["10 times", "20 times", "1,000 times", "500,000 times"],
      answer: 1,
      why: "`2^20` is a little more than a million.",
    },
  },
  {
    slug: "sets-logic-and-proof",
    title: "Sets, logic and proof",
    summary: "Say exactly what you mean with sets, functions and logic, and show that something is always true.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Tests show that a program works for some inputs. A proof shows that it works for all."),
      heading("Sets"),
      text("A set is a collection without order and without doubles. `{1, 2, 3}`."),
      list(
        "Union `A ∪ B`: in at least one of them. Intersection `A ∩ B`: in both. Difference `A \\ B`: only in A.",
        "Subset `A ⊆ B`: everything in A is also in B. A set of n elements has `2^n` subsets.",
        "Pairs `A × B`: every element of A with every element of B. A database table is a set of such rows.",
      ),
      heading("Relations and functions"),
      text("A relation is a set of pairs, such as \"is older than\". An equivalence relation is reflexive (everything is related to itself), symmetric (in both directions) and transitive (carried over a chain). It splits a set into groups. This is what `equals` in Java must be."),
      text("A partial order, such as \"must be done before\", may leave pairs without an order. In a total order any two can be compared."),
      text("A function gives exactly one result for each input. If different inputs always give different results, it is one-to-one. A hash function usually is not."),
      heading("Logic"),
      list(
        "`not (a and b)` is the same as `(not a) or (not b)`. `not (a or b)` is `(not a) and (not b)`. You use this when you turn conditions around.",
        "\"If A then B\" is false only when A is true and B is false. It says the same as \"if not B then not A\". It does not say \"if B then A\".",
        "\"For all\" is proved wrong by one single example against it.",
      ),
      heading("Four ways to prove"),
      list(
        "Directly, step by step.",
        "By contradiction: assume the opposite, and show that nonsense follows.",
        "With drawers: if 13 people sit in a room, two have their birthday in the same month.",
        "By induction: show it for the first case. Then show that if it holds for n, it also holds for n+1. Like dominoes, all cases fall.",
      ),
      code("Induction for the sum of odd numbers", `
Claim: 1 + 3 + 5 + ... + (2n-1) = n*n
n = 1:   1 = 1*1. True.
Step:    suppose it holds for n. Add the next odd number, 2n+1:
         n*n + 2n + 1 = (n+1)*(n+1). True for n+1.`),
      heading("Loops: the invariant"),
      text("A loop invariant is a sentence that is true before the loop, stays true in every round, and tells you the result at the end. For finding the largest value: \"`best` is the largest of the elements seen so far.\""),
    ],
    check: {
      question: "What is the opposite of \"all tests pass\"?",
      options: ["No test passes", "At least one test does not pass", "Most tests pass", "All tests fail"],
      answer: 1,
      why: "One example against it is enough to make \"all\" false.",
    },
  },
  {
    slug: "counting-without-listing",
    title: "Counting without listing",
    summary: "How many passwords, teams or ways are there? Count with four simple rules before you write a loop.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("Before you try all possibilities, find out how many there are."),
      heading("Two rules"),
      list(
        "And: multiply. With 3 shirts and 4 trousers, you have 12 outfits.",
        "Or: add. If either 5 buses or 2 trains go there, you have 7 choices. If the groups overlap, subtract what you counted twice.",
      ),
      heading("Does the order count? May things repeat?"),
      code("Four cases, choosing k out of n", `
order counts, repeats allowed      n^k               PIN: 10^4 = 10,000
order counts, no repeats           n!/(n-k)!         gold, silver, bronze of 8: 336
order does not count, no repeats   n!/(k!(n-k)!)     3 of 8 for a team: 56
order does not count, repeats      (n+k-1 over k)    3 scoops from 8 kinds: 120`),
      text("The third is written `C(n, k)` and called \"n choose k\". It is the second divided by the `k!` orders in which the same team can be named."),
      heading("Pascal's triangle"),
      text("`C(n, k) = C(n-1, k-1) + C(n-1, k)`. Look at one person: either they are in the team, and you need k-1 others, or they are not, and you need k from the rest. This rule fills a table without large numbers in between."),
      text("`C(n, 0) + C(n, 1) + ... + C(n, n) = 2^n`, because every element is either in or out."),
      heading("Paths and brackets"),
      text("A way through a grid of m rows and n columns, only right and down, has m-1 steps down and n-1 to the right. So there are `C(m+n-2, m-1)` ways."),
      text("Correct orders of n pairs of brackets are the Catalan numbers: 1, 2, 5, 14, 42. The formula is `C(2n, n) / (n+1)`. The same numbers count the shapes of binary trees with n nodes."),
      heading("Can a program try them all?"),
      text("At about 100 million simple steps per second: all pairs of 10,000 things are fine. All subsets work up to about 25 to 30 elements, and all orders up to about 11."),
    ],
    check: {
      question: "How many teams of 2 can you choose from 6 people?",
      options: ["12", "15", "30", "36"],
      answer: 1,
      why: "6 * 5 / 2. The order of the two does not count.",
    },
  },
  {
    slug: "chance-and-averages",
    title: "Chance and averages",
    summary: "Probability for programmers: expected values, spread, birthdays, and why random choices make programs safe.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Chance helps to answer real questions. How likely is a collision? How many servers will fail this year?"),
      heading("Basics"),
      text("A probability is a number from 0 (never) to 1 (always). If all results are equally likely, divide the good ones by all. \"Not A\" has `1 - P(A)`. Two independent things both happen with `P(A) * P(B)`."),
      text("\"At least once\" is easiest backwards. If a request fails with 1%, then in 100 requests at least one fails with `1 - 0.99^100`, about 63%."),
      heading("Under a condition"),
      text("`P(A | B)` is the chance of A when you know that B happened. Bayes' rule turns the direction around: `P(A | B) = P(B | A) * P(A) / P(B)`."),
      code("A test for a rare illness: 10,000 people", `
1% are ill:        100      99 of them test positive (99% correct)
99% are healthy: 9,900      99 of them test positive (1% wrong)
Chance of being ill after a positive test: 99 / 198 = 50%`),
      text("The same happens with alarms. If real problems are rare, even a good alarm is wrong half of the time."),
      heading("Expected value"),
      text("Multiply each result by its chance and add. A die gives 3.5 on average. The expected value of a sum is the sum of the expected values, even if the parts depend on each other. So count small yes-or-no questions one by one:"),
      code("How often is the maximum updated in a random list?", `
Element i is a new maximum with chance 1/i, because each of the first i is equally likely to be the largest.
Sum: 1 + 1/2 + 1/3 + ... + 1/n ~ ln n.  For a million elements about 14 times.`),
      text("If something works with chance p, you need `1/p` attempts on average."),
      heading("Spread"),
      text("Two teams can have the same average and still be very different. The variance is the average of the squared distances from the average. The standard deviation is its root. For many natural values, about 68% lie within one deviation, and 95% within two. Waiting times of computers do not behave like that. They have a long tail, so look at percentiles."),
      heading("Birthdays"),
      text("Among 23 people, two share a birthday with more than 50%. In general, collisions become likely after about `√n` picks from n values. So a 32-bit hash has a collision after about 77,000 values with 50%, and not after 4 billion."),
      heading("Balls and boxes"),
      text("Throw n requests at random on n servers. The fullest gets about `ln n / ln ln n`. If you look at two random servers each time and take the emptier one, the fullest gets only about `ln ln n`. This is why good load balancers compare two."),
    ],
    check: {
      question: "A step succeeds with 20%. How many attempts do you need on average?",
      options: ["2", "5", "10", "20"],
      answer: 1,
      why: "One divided by 0.2 is 5.",
    },
  },
  {
    slug: "clock-arithmetic-and-primes",
    title: "Clock arithmetic and primes",
    summary: "Remainders, common divisors and prime numbers: the mathematics behind hash tables and encryption.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Ten o'clock plus five hours is three o'clock. You already calculate with remainders."),
      heading("Remainder"),
      text("`17 mod 5 = 2`. You may take the remainder after every step, and the result stays right: `(a * b) mod m = ((a mod m) * (b mod m)) mod m`. This keeps numbers small."),
      text("In Java, `-7 % 5` is `-2`. `Math.floorMod(-7, 5)` gives 3, which is what you want for a position in a table."),
      heading("Greatest common divisor"),
      text("A common divisor of a and b also divides the remainder `a mod b`. So replace the pair until the remainder is 0."),
      code("Euclid, more than 2,000 years old", `
static long gcd(long a, long b) {
    while (b != 0) { long r = a % b; a = b; b = r; }
    return a;
}
// gcd(48, 18): 48,18 -> 18,12 -> 12,6 -> 6,0 -> 6`),
      text("The smallest common multiple is `a / gcd(a, b) * b`. The extended version also finds x and y with `a*x + b*y = gcd`. If the gcd of a and m is 1, x is the inverse of a: the number by which you multiply in place of dividing."),
      heading("Quick powers"),
      text("`3^13 = 3^8 * 3^4 * 3^1`. Square again and again, and multiply the parts you need. This takes about `log n` steps."),
      code("Power with remainder", `
static long power(long base, long exp, long mod) {
    long result = 1;
    base %= mod;
    while (exp > 0) {
        if ((exp & 1) == 1) result = result * base % mod;
        base = base * base % mod;
        exp >>= 1;
    }
    return result;                 // mod must be below about 3 billion
}`),
      heading("Primes"),
      text("A prime has only two divisors, 1 and itself. To test one small number, try divisors up to its root. For all primes up to n, use a sieve: cross out the multiples of each prime."),
      text("For very large numbers, use a test with chance. If p is a prime, `a^(p-1) mod p = 1` for every a that p does not divide (Fermat). If a number fails, it is not a prime. The Miller-Rabin test is a sharper version, and each round misses at most a quarter of the false ones. In Java: `BigInteger.isProbablePrime(40)`."),
      text("Finding the factors of a huge number is much harder than testing it. No quick way for normal computers is known, and RSA depends on that."),
      heading("Remainders put together"),
      text("If you know a number's remainder by 3, by 5 and by 7, you know its remainder by 105 (Chinese remainder theorem). It works when the divisors have no common factor. RSA uses this to work faster."),
    ],
    check: {
      question: "What is `2^10 mod 7`?",
      options: ["1", "2", "4", "6"],
      answer: 1,
      why: "`2^3 = 8`, which is 1 mod 7. So `2^10 = 2^9 * 2` gives 1 * 2 = 2.",
    },
  },
  {
    slug: "matrices-and-equations",
    title: "Matrices and equations",
    summary: "Tables of numbers that turn pictures, solve equations and drive AI models. Learn to multiply and to solve.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A matrix is a table of numbers. A vector is a table with one column."),
      heading("Multiply"),
      text("Row times column, then add. For the result in row i and column j, go along row i of the first and down column j of the second."),
      code("Two small matrices", `
| 1 2 |   | 5 6 |   | 1*5+2*7  1*6+2*8 |   | 19 22 |
| 3 4 | * | 7 8 | = | 3*5+4*7  3*6+4*8 | = | 43 50 |`),
      text("The number of columns of the first must equal the number of rows of the second. The order matters: `A*B` is usually not `B*A`. But you may choose the brackets, and this can save much work."),
      text("Three loops need `n^3` steps. Strassen's method splits each matrix into four and needs 7 products in place of 8, so about `n^2.81`. In practice, going through memory in the right order is worth more: put the loops in the order i, k, j."),
      heading("Solve equations"),
      code("Elimination", `
 2x +  y = 5          2x + y  = 5
 4x + 5y = 13   ->        3y  = 3     (second minus 2 * first)
                       y = 1, then 2x + 1 = 5, so x = 2`),
      text("Gaussian elimination makes zeros below the diagonal and then solves from the bottom up. Before each step, swap the row with the largest value in the column to the top. This is called pivoting. It avoids dividing by zero and keeps rounding errors small. It takes about `n^3 / 3` steps."),
      code("Elimination with pivoting; b is the last column", `
static double[] solve(double[][] a) {
    int n = a.length;
    for (int c = 0; c < n; c++) {
        int p = c;
        for (int r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
        double[] t = a[c]; a[c] = a[p]; a[p] = t;
        if (Math.abs(a[c][c]) < 1e-12) throw new ArithmeticException("no single solution");
        for (int r = c + 1; r < n; r++) {
            double f = a[r][c] / a[c][c];
            for (int k = c; k <= n; k++) a[r][k] -= f * a[c][k];
        }
    }
    double[] x = new double[n];
    for (int r = n - 1; r >= 0; r--) {
        double s = a[r][n];
        for (int k = r + 1; k < n; k++) s -= a[r][k] * x[k];
        x[r] = s / a[r][r];
    }
    return x;
}`),
      text("If you solve for many right sides, keep the steps: this is the LU decomposition, a lower and an upper triangle. Do not calculate the inverse just to solve. It is slower and less exact."),
      text("A table with only a few filled diagonals can be solved in linear time."),
      heading("The best line through points"),
      text("Measured points never lie exactly on a line. Least squares chooses the line with the smallest sum of squared distances. For `y = m*x + c`:"),
      text("`m = (n*Σxy - Σx*Σy) / (n*Σx² - (Σx)²)` and `c = (Σy - m*Σx) / n`."),
      text("With more unknowns, solve `(AᵀA) x = Aᵀb`, where `Aᵀ` is A with rows and columns swapped."),
      heading("Growth with matrices"),
      text("Fibonacci numbers come from powers of the matrix `|1 1; 1 0|`. With quick powers, you get the n-th in `log n` multiplications."),
    ],
    check: {
      question: "Why does elimination swap rows?",
      options: ["It looks tidier", "To avoid dividing by zero or by a tiny number", "To save memory", "Because the order of rows matters for the result"],
      answer: 1,
      why: "A tiny divisor makes rounding errors huge.",
    },
  },
  {
    slug: "curves-areas-and-random-numbers",
    title: "Curves, areas and random numbers",
    summary: "Draw a curve through points, measure the area below it, and let a computer play dice.",
    level: "advanced",
    minutes: 10,
    body: [
      text("Computers do not know curves. They work with points and with good estimates between them."),
      heading("Through the points"),
      list(
        "Between two points, use a straight line: `y = y0 + (y1 - y0) * (x - x0) / (x1 - x0)`. This is linear interpolation.",
        "Through n points goes exactly one polynomial of degree at most n-1. With many points it swings wildly at the ends.",
        "A spline uses a separate small curve of degree 3 between neighbours and joins them smoothly. Drawing programs use it. Finding the pieces means solving equations with only three filled diagonals.",
      ),
      text("Calculate a polynomial from the inside out: `((a3*x + a2)*x + a1)*x + a0`. This is Horner's method and needs only n multiplications. It also works for hashing a text."),
      heading("Area"),
      code("Three ways to measure an area with strips of width w", `
rectangles   w * f(middle)
trapezoids   w * (f(left) + f(right)) / 2
Simpson      w * (f(left) + 4*f(middle) + f(right)) / 6`),
      text("Simpson's rule fits a small parabola to each strip and is far more exact for smooth curves. An adaptive method compares one strip with its two halves. If the results differ, it splits further. So it works hard only where the curve is wild."),
      heading("Where is it zero?"),
      text("Bisection halves an interval in which the sign changes. It is slow and safe. Newton's method follows the slope: `x = x - f(x) / f'(x)`. For the root of a: `x = (x + a/x) / 2`. It roughly doubles the number of right digits in each step."),
      heading("Numbers that look random"),
      text("A computer calculates them from the last one. The oldest way is the linear congruential generator: `next = (a * last + c) mod m`. With the same start, called the seed, you get the same row again. This helps in tests."),
      list(
        "The low bits of this generator are poor. Take the upper ones.",
        "`java.util.Random` works like this. Good for games, not for secrets.",
        "For passwords, keys and tokens use `SecureRandom`.",
        "For a number from 0 to n-1, `% n` prefers small values a little. Use `nextInt(n)`, which corrects this.",
      ),
      text("Test a generator by counting: do all values appear about equally often? The chi-square test gives this a number."),
      heading("Shuffle fairly"),
      code("Every order is equally likely", `
for (int i = a.length - 1; i > 0; i--) {
    int j = random.nextInt(i + 1);
    int t = a[i]; a[i] = a[j]; a[j] = t;
}`),
      text("If you swap every place with any place in place of `i + 1`, some orders become more likely than others."),
      heading("Estimate with dice"),
      text("Throw points at a square and count how many fall into the quarter circle. The share times 4 is close to π. A hundred times more points give only one more exact digit. This is called the Monte Carlo method."),
    ],
    check: {
      question: "Which generator do you use for a password reset link?",
      options: ["`Math.random()`", "`new Random(42)`", "`SecureRandom`", "The time in milliseconds"],
      answer: 2,
      why: "The others can be predicted from a few outputs or from the time.",
    },
  },
  {
    slug: "points-lines-and-shapes",
    title: "Points, lines and shapes",
    summary: "Which side is a point on, do two lines cross, what is the outline of a cloud of points? One small formula answers all.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Maps, games and drawing programs ask questions about shapes. Avoid angles and divisions. One product of whole numbers is enough for most of them."),
      heading("Left or right?"),
      code("The cross product", `
static long turn(long[] a, long[] b, long[] c) {
    return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]);
}
// > 0: from a over b to c you turn left.  < 0: right.  0: straight on`),
      text("Its absolute value is twice the area of the triangle. The area of any polygon: add `x1*y2 - x2*y1` for each side, and halve the absolute sum."),
      heading("Do two segments cross?"),
      text("A and B must lie on different sides of the line through C and D, and C and D on different sides of the line through A and B. If a turn is 0, check whether that point lies within the box of the other segment."),
      heading("Is a point inside?"),
      text("Draw a ray from the point to the right and count how often it crosses the outline. Odd means inside. Take care of corners: count an edge only if one end is strictly above the ray and the other is not."),
      heading("The rubber band"),
      text("The convex hull is the shape of a rubber band around all points."),
      code("Lower and upper half", `
sort points by x, then by y
for each point p, from left to right:
    while the last two points of the hull and p do not turn left: remove the last one
    add p
do the same from right to left for the upper half`),
      text("Sorting takes `n log n`, the rest is linear. This is Andrew's version of Graham's scan. Jarvis' march goes from corner to corner like wrapping a gift, and takes n times the number of corners."),
      heading("The closest pair"),
      text("Comparing all pairs takes `n^2`. Divide: sort by x, split in the middle, and solve both halves. Let d be the smaller result. A pair across the middle must lie in a strip of width 2d. Sort the strip by y, and each point needs to look only at the next seven. In total `n log n`."),
      heading("Sweep line"),
      text("Move an imaginary vertical line from left to right. It stops only at events, such as the beginning and end of a segment. A sorted set holds what the line touches now. To find crossings, compare only neighbours in this set. The same idea finds free rooms in a calendar."),
      heading("Finding things in an area"),
      list(
        "Grid: divide the plane into equal cells. Simple and good if points are spread evenly.",
        "k-d tree: split by x, then by y, then by x again. A search skips parts that cannot contain anything.",
        "Interval tree: a balanced tree of intervals, in which each node knows the largest end below it.",
        "R-tree: boxes inside boxes. Databases use it for maps.",
      ),
    ],
    check: {
      question: "From a over b to c, `turn` gives a negative number. What does this mean?",
      options: ["The points are on one line", "You turn right", "You turn left", "The triangle has no area"],
      answer: 1,
      why: "With y growing upwards, positive is left and negative is right. On a screen, y grows downwards, so it is the other way round.",
    },
  },
  {
    slug: "how-running-time-grows",
    title: "How running time grows",
    summary: "Find the running time of a recursive program with a tree, a guess, or the master theorem.",
    level: "advanced",
    minutes: 10,
    body: [
      text("A recursive program calls itself on smaller parts. Its time is described by a formula that also mentions itself: a recurrence."),
      heading("The signs"),
      list(
        "`O(g)`: grows at most like g. `Ω(g)`: at least. `Θ(g)`: exactly like g, apart from a fixed factor.",
        "`o(g)`: strictly slower than g.",
      ),
      text("The order of common functions: `log n`, `√n`, `n`, `n log n`, `n^2`, `n^3`, `2^n`, `n!`."),
      heading("Draw a tree"),
      text("Merge sort: `T(n) = 2 T(n/2) + n`. On the top level the work is n. On the next, two parts with n/2 each, together n. Every level costs n, and there are `log n` levels. So `n log n`."),
      heading("The master theorem"),
      text("For `T(n) = a T(n/b) + f(n)`, compare f with `n^(log_b a)`. That is the number of leaves of the tree."),
      code("Three cases", `
f grows clearly slower    leaves win       T = Θ(n^(log_b a))
f grows equally           every level      T = Θ(f * log n)
f grows clearly faster    the root wins    T = Θ(f)      (if a f(n/b) <= c f(n), c < 1)`),
      list(
        "Binary search: a = 1, b = 2, f = 1. Equal, so `log n`.",
        "Strassen: a = 7, b = 2, f = `n^2`. `log2 7` is about 2.81. Leaves win: `n^2.81`.",
        "`T(n) = 2T(n/2) + n^2`: the root wins: `n^2`.",
      ),
      text("\"Clearly\" means by a factor `n^ε`. For `2T(n/2) + n log n` no case fits. The tree gives `n log² n`."),
      heading("Guess and prove"),
      text("Guess `T(n) <= c n log n` and show by induction that it holds. For `2T(n/2) + n`: `2 c (n/2) log(n/2) + n = c n log n - c n + n`, which is at most `c n log n` if c is at least 1."),
      heading("When parts are unequal"),
      text("Quicksort with parts of 10% and 90% still has only about `log n` levels, so `n log n`. With one empty part each time: `T(n) = T(n-1) + n`, which is `n^2`."),
      text("`T(n) = T(n-1) + T(n-2) + 1`, the simple Fibonacci program, grows like `1.618^n`."),
      heading("Averages over many steps"),
      text("Amortized time looks at a whole row of steps."),
      list(
        "Aggregate: add up everything and divide by the number of steps.",
        "Bank account: cheap steps pay a little more, and the savings pay for the expensive one. For an array that doubles, each insert pays 3: one for itself, two for later copies.",
        "Potential: a function measures how much \"tension\" is stored. The amortized cost is the real cost plus the change of the potential. For the array: `2 * elements - capacity`.",
      ),
    ],
    check: {
      question: "What is `T(n) = 4 T(n/2) + n`?",
      options: ["`n log n`", "`n^2`", "`n^2 log n`", "`n`"],
      answer: 1,
      why: "`log2 4 = 2`, and n grows clearly slower than `n^2`, so the leaves win.",
    },
  },
  {
    slug: "best-plans-and-fast-waves",
    title: "Best plans and fast products",
    summary: "Linear programming finds the best plan under limits. The Fourier transform multiplies long numbers and shows the tones in a sound.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Two strong tools that you will rarely write yourself, but should recognise."),
      heading("Linear programming"),
      text("A bakery earns 3 for a bread and 2 for a cake. Each needs flour and oven time, and both are limited."),
      code("The problem in formulas", `
maximise    3x + 2y
subject to  x +  y <= 40      flour
           2x +  y <= 60      oven time
            x, y >= 0`),
      text("Each limit cuts off half of the plane. What remains is a shape with corners, and the best value lies at a corner. Here the corners are (0,0), (30,0), (20,20) and (0,40), with 0, 90, 100 and 80. So 20 breads and 20 cakes."),
      text("The simplex method walks from corner to corner, always to a better one. First it turns each limit into an equation with a slack variable, which says how much is unused. In rare cases it is slow. Interior point methods go through the middle and are always fast in theory."),
      list(
        "Infeasible: the limits contradict each other. Unbounded: the value can grow without end.",
        "Duality: every problem has a mirror with the same best value. The mirror's numbers say what one more unit of flour is worth.",
        "Whole numbers make it hard. Half a lorry is not possible, and then the problem is NP-hard. Solvers use branch and bound.",
      ),
      text("Shortest paths, flows and many plans can be written this way. Use a solver such as OR-Tools, GLPK or HiGHS."),
      heading("Polynomials"),
      text("Multiplying two polynomials term by term takes `n^2`. There is a trick: a polynomial of degree less than n is known completely by its values at n places. Values are multiplied one by one, which takes only n steps."),
      code("The way round", `
coefficients  --values at many places-->  values
     n^2 |                                  | n
product       <--back to coefficients---  products`),
      text("The way there and back is the problem, and the fast Fourier transform (FFT) does it in `n log n`. It chooses special places on the unit circle of the complex numbers, the roots of unity. Then the even and the odd terms can be handled separately, and each half is used twice."),
      heading("What it is good for"),
      list(
        "Multiplying huge numbers.",
        "Sound: it says how much of each tone is in a signal. MP3 and JPEG use close relatives and leave out what we hardly notice.",
        "Filters and pictures: blurring is a multiplication after the transform.",
      ),
    ],
    check: {
      question: "Where does the best value of a linear program lie, if there is one?",
      options: ["In the middle", "At a corner of the allowed area", "At 0", "Anywhere"],
      answer: 1,
      why: "Moving along a straight function always helps in one direction, until you reach a corner.",
    },
  },
];
