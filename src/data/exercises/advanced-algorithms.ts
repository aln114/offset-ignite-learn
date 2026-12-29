import type { ExerciseSet } from "../types";

export const advancedAlgorithms: ExerciseSet = {
  "reading-the-mathematics": [
    {
      task: "Compute 1/(1*2) + 1/(2*3) + ... + 1/(99*100) without adding 99 fractions.",
      answer: "Each part is 1/k - 1/(k+1). The middle disappears, and 1 - 1/100 = 0.99 remains.",
    },
    {
      task: "Someone says: \"A relation that is symmetric and transitive is always reflexive. From a to b follows b to a, and so a to a.\" Where is the gap?",
      answer: "The argument needs some b that is related to a. If a is related to nothing at all, it says nothing. The empty relation is symmetric and transitive, but no element is related to itself.",
    },
    {
      task: "Show that in any group of at least two people, two have the same number of friends in the group.",
      answer: "With n people the possible numbers are 0 to n - 1, so n values. But 0 and n - 1 cannot both occur: one person would know nobody and another would know everybody. So only n - 1 values are left for n people, and two must share one.",
    },
  ],
  "why-relaxation-works": [
    {
      task: "All negative edges leave the start node, and there is no negative circle. Is Dijkstra still right?",
      answer: "Yes. The start is finished first, and its edges are relaxed at once. After that, a way that leaves the finished area only uses edges that are not negative, and this is all that the proof needs.",
    },
    {
      task: "Each link of a network works with a probability between 0 and 1, independently of the others. Find the most reliable path.",
      answer: "The probability of a path is the product of its links. Use Dijkstra with `best[s] = 1`, multiply instead of adding, and always take the open node with the largest value. It works because a further factor never makes the product larger.",
    },
    {
      task: "How do you count the different paths between two nodes in a graph without circles?",
      answer: "Go through the nodes in topological order. Set `count[s] = 1`, all others 0, and for each edge u to v do `count[v] += count[u]`. The time is proportional to nodes plus edges, although the number of paths may be huge.",
    },
  ],
  "difference-constraints": [
    {
      task: "Translate \"B starts between 2 and 5 days after A\" into the form x_j - x_i <= b.",
      answer: "Two rules: B - A <= 5 and A - B <= -2. In the program: `(\"B\", \"A\", 5)` and `(\"A\", \"B\", -2)`.",
    },
    {
      task: "All rules have the form x_j - x_i <= b with b >= 0. Which solution can you name without any computation?",
      answer: "All unknowns equal, for example all 0. Then every difference is 0, and 0 <= b holds. In the graph no edge is negative, so there cannot be a negative circle.",
    },
    {
      task: "How can the program tell the planner which rules contradict each other?",
      answer: "Remember for each unknown the rule that changed it last. If something still changes in the last round, walk back along these rules until an unknown appears twice. The rules between the two visits form the negative circle.",
    },
  ],
  "shortest-path-puzzles": [
    {
      task: "Compute by hand the averages of these two circles: weights 1, 9 and weights 4, 4, 4, 5. Which one is better, and which has the smaller total?",
      answer: "The averages are 5 and 17/4 = 4.25. The second one is better on average, although its total of 17 is larger than 10. This shows that the smallest total is the wrong measure here.",
    },
    {
      task: "In `bucket_paths`, why is the test `if d[u] == distance` needed?",
      answer: "A node can lie in several buckets, once for each improvement of its guess. Only the entry that matches the final value is valid. The older ones are skipped.",
    },
    {
      task: "Extend the box puzzle to five dimensions. What changes?",
      answer: "Nothing but the number of sides. Sort the five sides of each box and compare them position by position. With n boxes there are about n^2 comparisons of five numbers.",
    },
  ],
  "all-pairs-min-plus": [
    {
      task: "With the heights h = (0, -3, -1), what is the new weight of an edge from node 1 to node 2 with weight -1?",
      answer: "w + h(1) - h(2) = -1 - 3 + 1 = -3. That is negative, so these heights are not valid distances: h(2) <= h(1) + w would need -1 <= -4.",
    },
    {
      task: "All weights of a graph are already 0 or larger. What are the heights, and what changes?",
      answer: "All heights are 0, because the edges of weight 0 from the extra node are already the best. No weight changes. The method costs one useless Bellman-Ford.",
    },
    {
      task: "How do you see from the finished table of distances that there is a negative circle?",
      answer: "Look at the diagonal. If the distance from a node to itself is negative, the node lies on a closed walk with negative weight. This works with the triple loop and with squaring, if the squaring reaches at least n edges.",
    },
  ],
  "max-flow-min-cut-proof": [
    {
      task: "Find the edge-disjoint paths: how many ways from A to B exist that share no street?",
      answer: "Give each street capacity 1 and compute the maximum flow. The flow can be chosen in whole numbers, so each unit is one way, and no street carries two.",
    },
    {
      task: "Every capacity of a network is even. What do you know about the maximum flow?",
      answer: "It is even. The maximum equals the capacity of a smallest cut, and this is a sum of even numbers.",
    },
    {
      task: "After the computation, how do you find all edges whose enlargement alone would increase the flow?",
      answer: "Let S be the nodes that s reaches in the residual network, and R the nodes from which t can be reached there. Exactly the full edges from S to R help. Such an edge would complete an augmenting path.",
    },
  ],
  "push-relabel": [
    {
      task: "A node has excess 4 and the height 2. It has room 3 to a node of height 1, and room 5 to a node of height 2. What happens?",
      answer: "A push of 3 to the node of height 1. The excess is now 1, and this edge is full. Then a relabel. Suppose that no other neighbour with room is lower than 2. So the node rises to 3, and pushes 1 to the node of height 2.",
    },
    {
      task: "Why must the source be n levels high and not, say, 2?",
      answer: "With height 2, a path with two or more edges could still lead from s to t in the residual network. The proof would fail, and the method could stop with a flow that is too small.",
    },
    {
      task: "What does a node of height n or more tell you?",
      answer: "From there, the sink cannot be reached any more in the residual network. A path to t would have at most n - 1 edges and would start at a height of at most n - 1. Its excess can only go back to the source.",
    },
  ],
  "modelling-with-flows": [
    {
      task: "Doctors can work on certain days, each at most 3 days in total, and each day needs exactly 2 doctors. Build the network.",
      answer: "s to each doctor with capacity 3, doctor to day with capacity 1 if the doctor can work then, day to t with capacity 2. A plan exists if the maximum flow is 2 times the number of days.",
    },
    {
      task: "In the project example, the laser falls in price to 5. What is the best choice now?",
      answer: "P1 and P2 with saw and laser: 18 - 4 - 5 = 9. P3 is still refused, because 5 is less than 7. P2 alone would give only 3.",
    },
    {
      task: "A flow must carry at least 2 units on some edges. How can you test whether that is possible at all?",
      answer: "Reduce the capacity of such an edge by 2, and force the 2 units: its end gets 2 as a supply and its start 2 as a demand. Connect all supplies with a new source, all demands with a new sink, and add an unlimited edge from t to s. It is possible exactly if all edges of the new source can be filled.",
    },
  ],
  "sorting-networks-proved": [
    {
      task: "Is one falling input also enough for the network with the boxes (0,2) (1,3) (0,1) (2,3)? Its boxes do not all join neighbours.",
      answer: "No. The falling input 4 3 2 1 becomes 1 2 3 4, which looks perfect. But 1 3 2 4 stays 1 3 2 4, and that is wrong. There is no box between the wires 1 and 2.",
    },
    {
      task: "How many tests does a network need that merges two sorted halves of 16 wires each?",
      answer: "17 * 17 = 289. Each half is one of 17 sorted patterns of zeros and ones.",
    },
    {
      task: "You have a merging network for 8 wires, but one half has only 3 values. What do you do?",
      answer: "Fill it with a value that is larger than all others, such as infinity. It ends at the bottom, and you ignore it there.",
    },
    {
      task: "Three values shall be sorted by boxes between neighbours. How many boxes are needed at least?",
      answer: "Three. The falling input 3 2 1 has three pairs in the wrong order, and a box between neighbours repairs only one pair.",
    },
  ],
  "seven-products": [
    {
      task: "How many single multiplications does Strassen need for n = 8, if it goes down to single numbers? And the school method?",
      answer: "7^3 = 343 instead of 8^3 = 512.",
    },
    {
      task: "You go only one level deep and then use the school method. How many multiplications are saved?",
      answer: "One eighth. There are 7 products with (n/2)^3 multiplications each, which is 7/8 of n^3.",
    },
    {
      task: "Somebody offers a method that needs 5 products for blocks of 2 times 2, with numbers that are always exact. Do you believe it?",
      answer: "No. It would give n^(lg 5), about n^2.32, better than everything known. In fact it is proved that 7 is the smallest number for 2 times 2 blocks.",
    },
    {
      task: "How do you multiply a matrix of the size kn times n by one of the size n times kn with Strassen?",
      answer: "Cut both into k square blocks. The result has k * k blocks, and each is one product: k^2 calls. In the other order, n times kn by kn times n, the result is one block, the sum of k products: only k calls.",
    },
  ],
  "lu-by-hand": [
    {
      task: "Solve with the triangles from above by hand: L y = (2, 6, 4) and then U x = y.",
      answer: "y1 = 2, y2 = 6 - 3*2 = 0, y3 = 4 - 2*2 - 3/7*0 = 0. Then x3 = 0, x2 = 0, x1 = 2/2 = 1. Check: the right side is just the first column of A.",
    },
    {
      task: "How do you find the determinant of a matrix with 20 rows? The school formula adds 20! products.",
      answer: "Split it into triangles with about 20^3/3 steps, so fewer than 3,000, and multiply the diagonal of U. Change the sign for each exchange of rows.",
    },
    {
      task: "Give a matrix that can be inverted but cannot be split without an exchange of rows.",
      answer: "The rows 0 1 and 1 0. The first pivot is 0. After the exchange it is the identity, and L and U are the identity, too.",
    },
    {
      task: "Is the matrix with the rows 1 2 and 2 1 positive definite?",
      answer: "No. The second pivot is 1 - 2*2/1 = -3. Or take x = (1, -1): the value is 1 - 2 - 2 + 1 = -2.",
    },
  ],
  "least-squares-proved": [
    {
      task: "What is the best constant c for the values y1 ... yn, if there is only the column of ones?",
      answer: "A' A is n and A' y is the sum of all y. So c is the average. The average is the least-squares fit without any x.",
    },
    {
      task: "Fit y = c * x, a line through 0, to the points (1, 2), (2, 3), (3, 7).",
      answer: "One column: x. A' A = 1 + 4 + 9 = 14 and A' y = 2 + 6 + 21 = 29. So c = 29/14, about 2.07.",
    },
    {
      task: "Your table has the columns 1, x and 2x + 1. What goes wrong?",
      answer: "The third column is a mixture of the first two. A' A is singular, a pivot becomes 0, and there are endlessly many best answers. Remove one column.",
    },
  ],
  "modelling-linear-programs": [
    {
      task: "Write as a standard form: minimise 2x - y with x + y = 4, x >= 0, and y of any sign.",
      answer: "Put y = p - q. Maximise -2x + p - q with x + p - q <= 4, -x - p + q <= -4, and x, p, q >= 0.",
    },
    {
      task: "Three machines take jobs. Machine i needs a_i minutes for each unit. You must make 100 units, and all should be ready as early as possible. Write the model. Parts of units are allowed.",
      answer: "Unknowns x1, x2, x3 and t, all at least 0. Minimise t with x1 + x2 + x3 = 100 and a_i * x_i <= t for each i.",
    },
    {
      task: "The search for the first corner ends with x0 = 0.5. What do you tell the person who asked?",
      answer: "No plan can fulfil all limits. At least one limit must be broken by 0.5 or more. The person must relax a limit.",
    },
  ],
  "duality-certificates": [
    {
      task: "Write down the dual of: maximise 5x + 2y with x + 3y <= 12 and 2x + y <= 9, x and y at least 0.",
      answer: "Minimise 12u + 9v with u + 2v >= 5 and 3u + v >= 2, u and v at least 0.",
    },
    {
      task: "Is x = 4.5, y = 0 the best plan there? Use u = 0, v = 2.5.",
      answer: "The plan is allowed: 4.5 <= 12 and 9 <= 9. Its value is 22.5. The multipliers are allowed: 5 >= 5 and 2.5 >= 2. The mixture is 9 * 2.5 = 22.5. They meet, so yes.",
    },
    {
      task: "In a best plan, a limit is not used up. What is its price, and what happens if you relax the limit?",
      answer: "The price is 0. Relaxing it changes nothing. You already have more of this than you need.",
    },
    {
      task: "Prove by mixing that x <= 2, y <= 3 and x + y >= 6 contradict each other.",
      answer: "Write the third as -x - y <= -6. Add all three: 0 <= 2 + 3 - 6 = -1. This is impossible.",
    },
  ],
  "fourier-from-the-inside": [
    {
      task: "Where does the value with number 6 go in a transform of length 16?",
      answer: "6 is 0110 with four bits. Read backwards it is again 0110. So it stays at its place.",
    },
    {
      task: "The result of a cyclic multiplication with 4 points is 7, 2, 3, 0. The true product of the polynomials has 5 coefficients, and the last one is 4. What is the true product?",
      answer: "The coefficient of x^4 was added to place 0. So the true product is 3, 2, 3, 0, 4.",
    },
    {
      task: "How many points do you need for the product of polynomials with 100 and 200 coefficients, if the program wants a power of two?",
      answer: "The product has 299 coefficients. The next power of two is 512.",
    },
  ],
  "exact-products-and-counting": [
    {
      task: "How do you find out with one product whether three numbers x < y < z in a set of values up to a million have equal distances, so x + z = 2y?",
      answer: "Multiply the polynomial of the set by itself. The coefficient at 2y counts the pairs (x, z) with x + z = 2y. The pair (y, y) is always there. So if the coefficient is larger than 1 for some y in the set, there is such a triple.",
    },
    {
      task: "What is the coefficient of x^7 in (x + x^2 + ... + x^6)^2, and what does it mean?",
      answer: "6. With two dice there are six ways to get 7, out of 36.",
    },
    {
      task: "Why is p * (p - t)^2 used, and not simply p * (p - t)?",
      answer: "Without the square, positive and negative parts could cancel, and the sum would be 0 although the letters differ. Squares cannot cancel.",
    },
  ],
  "equations-on-a-clock": [
    {
      task: "Find the inverse of 5 modulo 13 with Euclid's method.",
      answer: "13 = 2*5 + 3, 5 = 3 + 2, 3 = 2 + 1. Backwards: 1 = 3 - 2 = 3 - (5 - 3) = 2*3 - 5 = 2*(13 - 2*5) - 5 = 2*13 - 5*5. So -5, which is 8. Check: 5 * 8 = 40 = 3*13 + 1.",
    },
    {
      task: "You have two jugs of 9 and 15 litres and a barrel. Which amounts can you measure in the barrel by filling and pouring back whole jugs?",
      answer: "Exactly the multiples of 3 litres, as gcd(9, 15) = 3. For 3 litres: 2 * 9 - 15 = 3.",
    },
    {
      task: "x has the remainder 2 for 3, 3 for 5 and 2 for 7. Find x.",
      answer: "Join the first two: 8 modulo 15. Then 8 + 15 * s = 2 (mod 7), so 1 + s = 2, and s = 1. So x = 23, and 105 more each time.",
    },
  ],
  "rsa-proved": [
    {
      task: "Compute the private key for p = 5, q = 17 and e = 3, and lock the message 2.",
      answer: "n = 85, f = 4 * 16 = 64. 3 * 43 = 129 = 2 * 64 + 1, so d = 43. The locked message is 2^3 = 8. This also shows trouble 1: the cube root of 8 gives the message away.",
    },
    {
      task: "Why must e have no common divisor with (p-1)*(q-1)?",
      answer: "Otherwise e has no inverse and d does not exist. Then different messages can have the same locked number, and opening is impossible.",
    },
    {
      task: "What is 2^100 mod 101? And 2^202 mod 101? 101 is a prime.",
      answer: "By Fermat, 2^100 = 1. And 2^202 = (2^100)^2 * 2^2 = 4.",
    },
  ],
  "primes-by-witnesses": [
    {
      task: "Show with a = 2 that 9 is not a prime.",
      answer: "2^8 = 256 = 28 * 9 + 4, so the remainder is 4 and not 1. By Fermat, 9 is composite.",
    },
    {
      task: "Follow the rho walk for n = 77 with x = x^2 + 1, both walkers starting at 2.",
      answer: "The values are 2, 5, 26, 61, 26. After one step: slow 5, fast 26, gcd(21, 77) = 7. So 7 is a divisor, and 77 = 7 * 11.",
    },
    {
      task: "Why does a test that needs sqrt(n) divisions count as slow, although sqrt(n) is smaller than n?",
      answer: "The size of the input is the number of digits. A number with 100 digits is short to write, but its root has 50 digits. The time doubles with every two more bits, so it grows exponentially.",
    },
  ],
  "borders-and-fingerprints": [
    {
      task: "Compute the table of borders for \"aabaaab\".",
      answer: "0, 1, 0, 1, 2, 2, 3. At the sixth letter, the border \"aa\" cannot be made longer, because the next letter would have to be b. So take its border \"a\" and add a: length 2.",
    },
    {
      task: "Find with one search whether a word is a repetition of a shorter word, without computing periods.",
      answer: "Search w in w + w, but leave out the first and the last letter of w + w. If it is found, w is a repetition. This works because a match at the place d means that w moved by d fits on a circle.",
    },
    {
      task: "How do you find the longest beginning of a word that reads the same backwards?",
      answer: "Build the word, a sign that occurs nowhere, and the word reversed. The last number in the table of borders is the length. For \"levels\" it is 5, \"level\".",
    },
  ],
  "geometry-with-proofs": [
    {
      task: "Three points (0, 0), (4, 1), (2, 3). What is the area of the triangle?",
      answer: "turn = 4 * 3 - 1 * 2 = 10. It is twice the area, so the area is 5.",
    },
    {
      task: "Many points are given, most of them deep inside the cloud. How can you make the outline cheaper before you sort?",
      answer: "Take the points that are leftmost, rightmost, lowest and highest. All points strictly inside this four-sided shape cannot be corners. Throw them away in one pass, and sort the rest.",
    },
    {
      task: "n points are given. Are there three on one line? Find a way that is faster than testing all triples.",
      answer: "For each point, sort the others by their direction from it. Points on one line through it have the same or the opposite direction and stand side by side, if you turn all directions to one half. This costs n * n * lg n instead of n^3.",
    },
  ],
  "where-hardness-comes-from": [
    {
      task: "A formula consists of parts joined by \"or\", and within each part the variables are joined by \"and\". How hard is the question whether it can be true?",
      answer: "Easy. One part is enough. Look for a part that does not contain a variable together with its negation.",
    },
    {
      task: "Someone turns each 3-SAT formula into such an or-of-ands form, by multiplying out, and claims to have a fast method. Where is the mistake?",
      answer: "The new formula can be exponentially long. With m clauses there may be 3^m parts. The translation itself is not fast.",
    },
    {
      task: "You have a fast program that says whether a graph has a round trip through all nodes. How do you find the trip?",
      answer: "Go through the edges. Take one away and ask again. If the answer is still yes, leave it out. If not, put it back. At the end only the edges of one trip remain.",
    },
  ],
  "translations-that-prove-hardness": [
    {
      task: "Two people want to share coins. Each coin has the value 1 or 5. Is equal sharing hard?",
      answer: "No. With numbers of each kind known, try each possible number of 5s for the first person, and see if the 1s fill the rest. That is linear. In general, with any values, sharing equally is hard.",
    },
    {
      task: "The value of each coin is a power of two: 1, 2, 4, 8 and so on. There may be several of each. Is equal sharing hard?",
      answer: "No. Go from the largest to the smallest and always give the coin to the person who has less. Differences are always multiples of the present coin, so they can be closed again. If the end is not equal, no sharing is equal.",
    },
    {
      task: "Your problem is \"choose k of n people so that no two of them have a conflict\". Show that it is hard, using clique.",
      answer: "Clique asks for k nodes that are all joined. Take the same nodes, and draw a conflict exactly where the edge is missing. Then k people without a conflict are k nodes that are all joined. The certificate is the list of people.",
    },
  ],
  "near-the-best-with-proof": [
    {
      task: "Two machines get the jobs 3, 3, 2, 2, 2 in this order by the simple rule. When is the last one ready, and what is the best?",
      answer: "Machine 1: 3, then 2, then 2, which is 7. Machine 2: 3 and 2, which is 5. The best is 3 + 3 and 2 + 2 + 2, so 6. The factor here is 7/6.",
    },
    {
      task: "Items with sizes up to 1 go into boxes of size 1. Each item goes into the first box where it fits. Show that the factor is about 2.",
      answer: "At most one box is at most half full. Two such boxes cannot exist, because the items of the later one would have fitted into the earlier one. So the number of boxes is below 2 * (sum of sizes) + 1, and the best needs at least the sum of sizes.",
    },
    {
      task: "Why is a pairing in a graph, to which no edge can be added, at least half as large as the largest pairing?",
      answer: "Each edge of the largest pairing shares a node with one of our edges, otherwise it could be added. One of our edges has two ends, so it can block at most two edges of the largest one.",
    },
  ],
};
