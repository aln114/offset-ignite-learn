import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const advancedAlgorithmsLessons: Lesson[] = [
  {
    slug: "reading-the-mathematics",
    title: "Reading the mathematics: sums, relations and trees",
    summary: "Read the signs used in this course, and bound a sum without knowing its exact formula.",
    level: "beginner",
    minutes: 12,
    body: [
      text("This course asks two questions about each algorithm: why is it right, and how long does it take? Both answers use a little mathematics. This lesson explains the signs and the few tools that come back again and again."),
      heading("The signs"),
      list(
        "`n` is nearly always the size of the input, for example the number of points or of letters.",
        "`sum of k for k = 1 to n` means 1 + 2 + ... + n. Books draw it as a large Greek letter sigma. A program would use a loop.",
        "`lg n` is the logarithm to base 2: how often you can halve n until you reach 1. So lg 8 = 3. `ln n` is the natural logarithm, about 0.69 times lg n.",
        "`O(n)` means: for large n at most some fixed number times n. That fixed number must not depend on n.",
        "`|V|` is the number of elements in the set V. In a graph, V is the set of nodes and E the set of edges. In running times, people write just V and E.",
        "`x in S` means that x belongs to the set S. `A subset of B` means that all of A is also in B.",
        "`n!` is 1 * 2 * ... * n, and `C(n, k)` is the number of ways to choose k things out of n.",
      ),
      heading("Sums that fold up"),
      text("Take 1/(1*2) + 1/(2*3) + 1/(3*4). Each part can be split: 1/(2*3) is 1/2 - 1/3. Written that way, the sum is 1 - 1/2 + 1/2 - 1/3 + 1/3 - 1/4. Everything in the middle disappears, and 1 - 1/4 = 3/4 stays."),
      text("Such a sum is called telescoping, like a telescope that you push together. We meet it again when we prove that a clever change of edge weights does not change any shortest path."),
      heading("Sums that shrink by a factor"),
      text("A geometric sum multiplies by the same number x at each step: 1 + x + x^2 + ... If x lies between 0 and 1, even endlessly many parts add up to only 1/(1 - x). With x = 1/2 you get 1 + 1/2 + 1/4 + ... = 2."),
      text("This is why \"half the work in each round\" costs only twice the first round. A relative is useful, too: 1*x + 2*x^2 + 3*x^3 + ... equals x / (1 - x)^2. With x = 1/2 it is 2."),
      note("There is a trap. It is not enough that each part is smaller than the one before. There must be one fixed factor below 1 that holds for all steps."),
      text("The sum 1 + 1/2 + 1/3 + 1/4 + ... shows the trap. Each part is smaller, but the factor n/(n+1) creeps towards 1. This sum is called harmonic, H(n) for short, and it grows without end."),
      heading("Bound it by cutting it into groups"),
      text("How large is H(n)? Cut the sum into groups that double in length: first 1, then 1/2 + 1/3, then 1/4 to 1/7, then 1/8 to 1/15. The third group has four parts, and each is at most 1/4, so the group is at most 1. The same holds for every group."),
      text("Up to n there are at most lg n + 1 groups. So H(n) is at most lg n + 1. No formula was needed, only a good cut."),
      text("A curve gives a sharper answer. Draw each part as a bar of width 1 and compare the bars with the curve 1/x. The area under this curve is the natural logarithm. The result is: ln(n+1) <= H(n) <= 1 + ln n."),
      code("Check the bounds with exact fractions", `
from fractions import Fraction
from math import log

def harmonic(n):
    return sum(Fraction(1, k) for k in range(1, n + 1))

for n in (4, 100, 1000):
    print(n, round(log(n + 1), 3), round(float(harmonic(n)), 3), round(1 + log(n), 3))`),
      code("Output: lower bound, sum, upper bound", `
4 1.609 2.083 2.386
100 4.615 5.187 5.605
1000 6.909 7.485 7.908`),
      heading("A proof that is wrong"),
      text("Claim: 1 + 2 + ... + n is O(n). \"Proof\": for n = 1 it is true. If it is true for n, then the next sum is O(n) + (n + 1), and that is O(n + 1)."),
      text("Every step looks fine, but the true value is n(n+1)/2, which grows like n^2. The mistake: the fixed number hidden in O(...) became a little larger at each step. After n steps it is no longer fixed. In a proof by induction, write the number openly, for example \"at most 5n\", and show that the same 5 survives the step."),
      heading("Relations: when does \"the same\" make groups?"),
      text("A relation says for each pair whether something holds, such as \"a is a friend of b\". Three properties matter."),
      list(
        "Reflexive: each a is related to itself.",
        "Symmetric: if a is related to b, then b is related to a.",
        "Transitive: if a is related to b and b to c, then a is related to c.",
      ),
      text("If all three hold, the relation is an equivalence relation, and it cuts the set into separate groups. \"Has the same remainder when divided by 5\" is one. It makes five groups, and calculating with these groups is the whole of our later work with remainders."),
      text("If you replace symmetric by \"never both ways, except for equal things\", you get a partial order. \"Must be done before\" is an example. Two tasks may have no order between them at all. That is why a list of tasks can have several correct orders."),
      heading("Six ways to say \"tree\""),
      text("A tree is a connected graph without a circle. For a graph with n nodes, the following sentences are all equal in meaning. If one is true, all are."),
      steps(
        "It is connected and has no circle.",
        "Between any two nodes there is exactly one simple path. Simple means that no node is visited twice.",
        "It is connected, but it falls apart if you remove any edge.",
        "It is connected and has n - 1 edges.",
        "It has no circle and has n - 1 edges.",
        "It has no circle, but any new edge makes one.",
      ),
      text("This saves work. A program that must check for a tree can count the edges and test only one more thing, whether everything is reachable."),
      text("Two small facts are also used often. If you add up the number of edges at every node, you get exactly 2 times |E|, because each edge has two ends. And in a binary tree, the number of leaves is one more than the number of nodes with two children."),
    ],
    check: {
      question: "Why is H(n) = 1 + 1/2 + ... + 1/n not bounded by a geometric sum?",
      options: ["Its parts become larger", "It has too few parts", "The factor between neighbours comes ever closer to 1, so no fixed factor below 1 works", "It contains fractions"],
      answer: 2,
      why: "The ratio is n/(n+1). It is below 1, but not below any fixed number smaller than 1.",
    },
  },
  {
    slug: "why-relaxation-works",
    title: "Why shortest-path algorithms are right",
    summary: "Prove the one step behind all shortest-path algorithms, find negative circles, and mark what has no answer.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("You may know the programs for shortest paths already. Here we look at the reason why they work. With the reason in hand you can change them safely, and find out what to do when an edge has a negative weight."),
      heading("One step: relax"),
      text("The task: a directed graph, a weight on each edge, and a start node s. Find the length of the shortest path from s to each node. To get the weight of a path, add up its edges."),
      text("Every algorithm keeps a guess `d[v]` for each node v. At the beginning `d[s]` is 0 and all others are infinite. Then there is only one kind of step. For an edge from u to v with weight w, ask: is the way over u better?"),
      code("By hand: relax one edge", `
if d[u] + w < d[v]:
    d[v] = d[u] + w`),
      text("This is called relaxing the edge. Algorithms differ only in the order in which they relax edges, and in how often."),
      heading("Two facts carry everything"),
      text("Fact 1: the guess is never too small. A finite `d[v]` is always the length of a real walk from s to v. So it cannot be below the true distance. Once it equals the true distance, it never changes again."),
      text("Fact 2, the path lemma: take a shortest path s, a, b, v. If at some time the edge s-a is relaxed, later a-b, and later b-v, then `d[v]` is right at the end. Any other relaxing before, between or after does no harm."),
      text("Why? After the first step, a is right. When a-b is relaxed later, a is still right, so b becomes right. And so on along the path. The guess cannot fall below the truth because of fact 1."),
      text("Now each algorithm needs only one sentence of proof."),
      list(
        "Bellman-Ford relaxes all edges, n - 1 times. A shortest path has at most n - 1 edges. Round 1 contains its first edge, round 2 its second, and so on.",
        "A graph without circles: relax the edges in topological order, once. Every path visits nodes in that order, so its edges are relaxed in the right order.",
        "Dijkstra: with no negative weight, the open node with the smallest guess is already right. Any other way to it would first have to leave the finished area at a node that is at least as far.",
      ),
      heading("What a negative circle does"),
      text("If a circle has total weight -1, each trip round it makes the walk shorter by 1. For the nodes behind it no shortest walk exists. We say that their distance is minus infinity."),
      text("Bellman-Ford finds this with one more round. If some edge can still be relaxed after n - 1 rounds, a negative circle is reachable."),
      text("The proof is pretty. Suppose no edge can be relaxed. Then `d[v] <= d[u] + w` holds for each edge on the circle. Add these lines for the whole circle. Every node stands once on the left and once on the right, so all d values cancel. What is left is 0 <= weight of the circle. So a circle with negative weight always leaves an edge that can be relaxed."),
      heading("The program with full answers"),
      text("Many programs only report \"negative circle\". This one goes on: it marks every node whose distance is minus infinity, and it can show the circle itself."),
      code("Bellman-Ford with minus infinity and the circle", `
from math import inf

def shortest(n, edges, s):
    d, before = [inf] * n, [None] * n
    d[s], last = 0, None
    for _ in range(n):
        last = None
        for u, v, w in edges:
            if d[u] + w < d[v]:
                d[v], before[v], last = d[u] + w, u, v
        if last is None:
            return d, []
    for _ in range(n):              # walk back until we are surely on a circle
        last = before[last]
    circle, x = [last], before[last]
    while x != last:
        circle.append(x)
        x = before[x]
    circle.reverse()
    changed = True                  # spread minus infinity
    while changed:
        changed = False
        for u, v, w in edges:
            if d[v] > -inf and (d[u] == -inf or d[u] + w < d[v]):
                d[v], changed = -inf, True
    return d, circle

roads = [(0, 1, 4), (1, 2, 3), (2, 3, -6), (3, 1, 2), (3, 4, 5), (0, 5, 7)]
print(shortest(6, roads, 0))`),
      code("Output", `
([0, -inf, -inf, -inf, -inf, 7], [2, 3, 1])`),
      text("The circle 2, 3, 1 weighs -6 + 2 + 3 = -1. Node 4 is not on it, but behind it, so it has no shortest distance either. Node 5 is not touched and keeps its true value 7."),
      text("Look at the first loop. It stops early when a whole round changes nothing. If all shortest paths have at most m edges, it needs only m + 1 rounds, often far fewer than n."),
      note("A frequent mistake is to forget that infinity plus a negative weight must stay infinity. Python's `inf` does this. With a large number such as 999999 instead, unreachable nodes suddenly get wrong distances."),
      heading("Fewer rounds with a good order"),
      text("Give the nodes numbers. Put the edges that lead to a larger number into one list, the others into a second list. In each round, first relax the forward edges with u going up, then the backward edges with u going down."),
      text("A run of forward edges on the shortest path is now finished within half a round. A path can change its direction only so often, and about n/2 rounds are enough. The worst case is halved by order alone."),
      heading("Longest path: when a project ends"),
      text("A project has steps with durations, and some steps need others first. The whole project takes as long as the longest chain. This chain is called critical, because a delay on it delays everything."),
      text("Normally the longest simple path is a very hard problem. But a project plan has no circles. So relax in topological order with the comparison turned round, `>` instead of `<`. One pass is enough."),
      heading("Where research stands"),
      text("For about sixty years, nothing fundamentally faster than n times m was known for general weights, except when weights are whole numbers of limited size. In 2022 a randomised method appeared for whole-number weights, also negative ones, whose time is almost proportional to the number of edges. It is important for theory. In practice, Bellman-Ford and Dijkstra remain what you use."),
    ],
    check: {
      question: "After n - 1 rounds, one more round of Bellman-Ford still improves a guess. What does it mean?",
      options: ["A negative circle can be reached from the start", "The graph is not connected", "One edge has weight 0", "The start node was chosen wrongly"],
      answer: 0,
      why: "Without such a circle, shortest paths have at most n - 1 edges, and all would be right by now.",
    },
  },
  {
    slug: "difference-constraints",
    title: "Schedules from shortest paths",
    summary: "Turn rules such as \"at least 3 days after\" into a graph, and let shortest paths find a plan or prove there is none.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Many planning problems consist of rules about the distance between two times. Such a set of rules looks like algebra, but it is a shortest-path problem in disguise."),
      heading("Rules about pairs"),
      text("Let x1, x2, x3 be the start days of three jobs. Typical rules are:"),
      list(
        "Job 2 starts at least 3 days after job 1: x2 - x1 >= 3.",
        "Job 3 starts at most 5 days after job 1: x3 - x1 <= 5.",
        "Jobs 2 and 3 start on the same day: x2 - x3 <= 0 and x3 - x2 <= 0.",
      ),
      text("Each rule contains exactly two unknowns, one with plus and one with minus. We can write all of them in one form: x_j - x_i <= b. The rule with \"at least\" is turned round by multiplying it with -1: x1 - x2 <= -3."),
      text("A system of such rules is called a system of difference constraints."),
      heading("The hidden graph"),
      text("Look at the rule again: x_j <= x_i + b. For correct shortest distances we know the same shape: `d[v] <= d[u] + w` holds for each edge. So shortest distances obey exactly this kind of rule!"),
      text("The translation is simple."),
      steps(
        "Make one node for each unknown.",
        "For the rule x_j - x_i <= b draw an edge from i to j with weight b.",
        "Add an extra start node with an edge of weight 0 to every node, so that everything can be reached.",
        "Compute shortest distances from the extra node. They are the solution.",
      ),
      text("What if there is a negative circle? Add up the rules along the circle. All unknowns cancel, and the result says 0 <= something negative. This is impossible, so no solution exists. The circle is even the explanation: it names the rules that contradict each other."),
      heading("In code"),
      text("The extra node needs no real edges. It is enough to begin with all distances 0 instead of infinite, as if the edges of weight 0 had been relaxed already."),
      code("Solve difference constraints", `
def plan(names, rules):
    """rules: (j, i, b) means x[j] - x[i] <= b"""
    x = {name: 0 for name in names}
    for _ in range(len(names) + 1):
        changed = False
        for j, i, b in rules:
            if x[i] + b < x[j]:
                x[j], changed = x[i] + b, True
        if not changed:
            low = min(x.values())
            return {name: value - low for name, value in x.items()}
    return None                       # the rules contradict each other

names = ["dig", "pour", "dry", "build"]
rules = [
    ("dig", "pour", -2),              # pour at least 2 days after dig
    ("pour", "dry", -1),              # dry at least 1 day after pour
    ("dry", "build", -4),             # build at least 4 days after dry
    ("build", "pour", 6),             # build at most 6 days after pour
]
print(plan(names, rules))
print(plan(names, rules + [("build", "pour", 4)]))`),
      code("Output", `
{'dig': 0, 'pour': 2, 'dry': 3, 'build': 7}
None`),
      text("The second call adds the rule \"build at most 4 days after pour\". But drying starts 1 day after pouring and takes 4 days, so at least 5 days are needed. The circle pour, build, dry, pour has the weight 4 - 4 - 1 = -1."),
      heading("Why we may move everything"),
      text("The distances themselves are all 0 or negative. The program subtracts the smallest value, so that the plan starts at day 0. Is that allowed? Yes: each rule speaks only about a difference. If you add the same number to every unknown, no difference changes."),
      text("The plan has another good property. Among all solutions, the one from shortest paths has the smallest distance between its first and its last start. In other words, the plan is as short as possible."),
      text("Here is the reason. Look at the shortest path from the extra node to the node with the most negative value. Its first real node has value 0, and the weights along the path add up to the total width. Each rule on this path must hold in every solution. So every solution is at least that wide."),
      heading("Whole numbers and equal times"),
      text("If all bounds b are whole numbers, the solution consists of whole numbers, because only additions happen. This is remarkable. For general systems of rules, asking for whole numbers makes the problem very hard. Here it costs nothing."),
      text("If the unknowns must be whole numbers but some b is not, round b down first. A whole number that is at most 3.7 is at most 3."),
      text("An equation x_j - x_i = b becomes two rules: x_j - x_i <= b and x_i - x_j <= -b."),
      heading("Rules about one unknown"),
      text("\"Job 2 starts not before day 4\" has only one unknown. Add a helper unknown `zero` that stands for day 0. The rule becomes zero - x2 <= -4. At the end, shift the solution so that `zero` has the value 0, instead of shifting the smallest value to 0."),
      note("The method works only when each rule has the form \"difference of two unknowns\". A rule such as x1 + x2 <= 10 does not fit. It needs linear programming, which comes later in this course."),
      heading("Cost"),
      text("With n unknowns and m rules, the time is at most n times m, as for Bellman-Ford. In practice the loop often ends after a few rounds, because it stops when nothing changes."),
      text("Such systems appear in timetables, in the layout of parts on a chip, in the timing of circuits, and when programs check whether a set of time limits can be met at all."),
    ],
    check: {
      question: "The rules lead to a graph with a negative circle. What do you tell the planner?",
      options: ["The plan needs negative days", "There are several plans, choose one", "The computation needs more rounds", "The rules on this circle contradict each other, so at least one of them must be relaxed"],
      answer: 3,
      why: "Adding the rules along the circle gives \"0 is at most a negative number\".",
    },
  },
  {
    slug: "shortest-path-puzzles",
    title: "Money circles, best averages and buckets",
    summary: "Solve four problems that look different and become shortest-path problems after one good change of view.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The algorithm often is not the difficult part. The difficult part is to see a known problem inside a new one. This lesson trains that with four examples."),
      heading("Money that grows in a circle"),
      text("Suppose that you change 1 ducat into 3 florins, 1 florin into 0.7 thaler, and 1 thaler into 0.49 ducats. After the round trip you hold 3 * 0.7 * 0.49 = 1.029 ducats. You have gained almost 3 percent for nothing. Such a circle is called arbitrage."),
      text("We look for a circle whose product is greater than 1. Shortest paths work with sums. The logarithm is the bridge, since the logarithm of a product is the sum of the logarithms. A product above 1 has a positive sum of logarithms. With a minus sign, it becomes a negative circle."),
      text("So: give each edge the weight -log(rate), begin with 0 at every node, and search for a negative circle with Bellman-Ford."),
      note("Logarithms are rounded numbers. For a circle whose product is exactly 1, rounding can produce -0.0000000000000001, and the program reports a gain that does not exist. Accept an improvement only if it is larger than a small tolerance, and check the found circle by multiplying the rates."),
      text("Real rates also have fees, limits and delays. Put the fee into the rate before you search."),
      heading("The circle with the best average"),
      text("A machine runs through states again and again. Each change of state costs something. In the long run, only the average cost per step of the repeated circle counts. We look for the circle with the smallest average weight, called the minimum mean cycle."),
      text("There is a beautiful formula. Let `D[k][v]` be the smallest weight of a walk with exactly k edges that ends in v and starts anywhere. Compute this for k from 0 to n. Then, for each v with a finite `D[n][v]`, take the largest value of (D[n][v] - D[k][v]) / (n - k) over all k below n. The smallest of these results over all v is the wanted average."),
      text("Why should that be true? A walk with n edges among n nodes must visit some node twice, so it contains a circle. If the best average is 0, removing that circle never makes the walk heavier, so a shorter walk is at least as good. The formula measures this. If the best average is some other number a, subtract a from each edge. All quantities in the formula fall by exactly a, and we are back at the case 0."),
      code("Smallest average weight of a circle", `
from fractions import Fraction
from math import inf

def best_average(n, edges):
    D = [[0] * n] + [[inf] * n for _ in range(n)]
    for k in range(1, n + 1):
        for u, v, w in edges:
            D[k][v] = min(D[k][v], D[k - 1][u] + w)
    results = []
    for v in range(n):
        if D[n][v] < inf:
            results.append(max(Fraction(D[n][v] - D[k][v], n - k)
                               for k in range(n) if D[k][v] < inf))
    return min(results, default=None)

edges = [(0, 1, 4), (1, 0, 2), (1, 2, 1), (2, 3, 1), (3, 1, 5), (3, 3, 6)]
print(best_average(4, edges))`),
      code("Output", `
7/3`),
      text("The circles are 0-1 with average 3, 1-2-3 with average 7/3, and the loop at 3 with average 6. The time is n times m, the same as for one Bellman-Ford."),
      heading("Small whole weights: buckets instead of a heap"),
      text("Dijkstra takes the open node with the smallest distance again and again. A heap does this in O(lg n). If all weights are whole numbers from 0 to W, there is something simpler."),
      text("No distance can exceed (n - 1) * W. Make one list, called a bucket, for each possible distance. Put a node into the bucket of its guess, and go through the buckets from left to right. The pointer never moves back, because distances are finished in growing order."),
      code("Shortest paths with buckets", `
def bucket_paths(graph, s, W):
    n = len(graph)
    d = [inf] * n
    d[s] = 0
    buckets = [[] for _ in range((n - 1) * W + 1)]
    buckets[0].append(s)
    for distance, bucket in enumerate(buckets):
        for u in bucket:              # the list may grow while we read it
            if d[u] == distance:
                for v, w in graph[u]:
                    if distance + w < d[v]:
                        d[v] = distance + w
                        buckets[d[v]].append(v)
    return d

graph = [[(1, 2), (2, 5)], [(2, 1), (3, 4)], [(3, 0)], []]
print(bucket_paths(graph, 0, 5))`),
      code("Output", `
[0, 2, 3, 3]`),
      text("The time is O(n * W + m). At any moment only W + 1 neighbouring buckets are in use, so W + 1 lists in a ring are enough. If W is 1, this is the known search with a double-ended queue."),
      heading("Large whole weights: read them bit by bit"),
      text("What if W is huge? Look first only at the highest bit of each weight. All weights are now 0 or 1, and the shortest paths are easy. Then add the next bit, which means that each weight doubles and perhaps gains 1."),
      text("If the old distances are d, twice d is a good guess for the new ones. It is wrong by at most n - 1, since each edge of a path adds at most 1. So give each edge the new weight w + 2*d[u] - 2*d[v]. These weights are never negative, and all distances in the changed graph are below n. Buckets solve this in O(n + m) steps."),
      text("Do this for each bit, about lg W times. The total is O((n + m) * lg W). This idea is called scaling: solve a coarse version, then repair the small error. You will meet it again with flows."),
      heading("Boxes in boxes"),
      text("Box A fits into box B if you can turn it so that each side is smaller. How long can a chain of nested boxes be?"),
      text("Turning sounds difficult. But if a turned position exists, then the sorted sides fit as well: smallest against smallest, and so on. So sort the sides of each box once. Draw an edge from A to B if A fits. The graph has no circles, because sizes grow. The answer is the longest path in topological order."),
    ],
    check: {
      question: "Why do we use -log(rate) as the weight when looking for a gain by changing money?",
      options: ["Logarithms make rates more exact", "The product of the rates becomes a sum, and a gain becomes a negative circle", "Otherwise Dijkstra could not start", "It removes the fees"],
      answer: 1,
      why: "Product above 1 means sum of logarithms above 0, and with the minus sign below 0.",
    },
  },
  {
    slug: "all-pairs-min-plus",
    title: "Distances between all pairs, two different ways",
    summary: "Read shortest paths as matrix multiplication, and make negative weights harmless without changing any path.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Sometimes you need the distance between every two nodes, for example for a table of travel times. Running a single-source algorithm from each node works. This lesson shows two ideas that are worth more than the result: an unusual multiplication, and a change of weights that cheats nobody."),
      heading("A multiplication that adds"),
      text("Let W be the table of edge weights. `W[i][j]` is the weight of the edge from i to j, infinite if there is none, and `W[i][i]` is 0."),
      text("Which way from i to j is the best with at most two edges? Try each middle node k, and take the smallest `W[i][k] + W[k][j]`."),
      text("Compare this with ordinary matrix multiplication: the sum over k of `A[i][k] * B[k][j]`. The loops are the same. Only times has become plus, and plus has become \"take the minimum\". This is called the min-plus product."),
      text("So W multiplied with itself gives the best ways with at most 2 edges. Multiply again, and you have 3 edges. In a graph with n nodes and no negative circle, n - 1 edges are always enough."),
      heading("Double instead of adding one"),
      text("Multiplying by W again and again needs about n products, and each costs n^3 steps. That is n^4 in total. But the min-plus product may be grouped freely, like ordinary multiplication. So multiply the result with itself: at most 1 edge, 2 edges, 4, 8, 16 and so on. After about lg n products we are above n - 1. Too many edges do no harm, because nothing improves any more."),
      code("All distances by repeated squaring", `
from math import inf

def min_plus(A, B):
    n = range(len(A))
    return [[min(A[i][k] + B[k][j] for k in n) for j in n] for i in n]

def all_pairs(W):
    edges = 1
    while edges < len(W) - 1:
        W = min_plus(W, W)
        edges *= 2
    return W

W = [[0, 5, inf, 9],
     [inf, 0, -2, inf],
     [inf, inf, 0, 3],
     [1, inf, inf, 0]]
for row in all_pairs(W):
    print(row)`),
      code("Output", `
[0, 5, 3, 6]
[2, 0, -2, 1]
[4, 9, 0, 3]
[1, 6, 4, 0]`),
      text("Two products were enough for four nodes. The total time is n^3 * lg n. The well-known triple loop, which allows one more middle node in each round, needs only n^3 and is shorter. So why learn this? Because the idea travels."),
      list(
        "Replace min and plus by \"or\" and \"and\", and you learn which nodes can be reached at all.",
        "Replace them by plus and times, and you count the walks of a certain length.",
        "Replace them by max and min, and you find the widest way, such as the route for the heaviest truck.",
      ),
      text("The same two loops, another pair of operations."),
      heading("Negative weights: the wrong repair"),
      text("In a graph with few edges, Dijkstra from each node is faster than n^3. But Dijkstra needs weights that are not negative."),
      text("The first idea of many people: find the smallest weight, say -5, and add 5 to each edge. This is wrong. A path with one edge becomes 5 longer, a path with four edges 20 longer. Paths with many edges are punished, and another path may win."),
      heading("The right repair: give each node a height"),
      text("Choose any number h(v) for each node, and change the weights like this: new weight of the edge u to v = w + h(u) - h(v)."),
      text("Look at a path a, b, c. Its new weight is w(ab) + h(a) - h(b) + w(bc) + h(b) - h(c). The middle height cancels, a telescoping sum. What stays is the old weight + h(a) - h(c)."),
      text("This extra depends only on the two ends, not on the path between them. So all paths from a to c change by the same amount, and the best one stays the best. On a circle, the extra is even zero."),
      text("Analogy: you walk through mountains and count height as well as distance. However you walk, the difference in height between start and end is the same."),
      heading("Which heights?"),
      text("We want w + h(u) - h(v) >= 0, which means h(v) <= h(u) + w. This is once more the rule that shortest distances obey. So add an extra node with edges of weight 0 to all nodes, run Bellman-Ford once from there, and take the distances as heights. If there is a negative circle, Bellman-Ford tells us."),
      steps(
        "Compute the heights with Bellman-Ford.",
        "Change all weights. Now none is negative.",
        "Run Dijkstra from each node s.",
        "Change back: true distance from s to v = found distance - h(s) + h(v).",
      ),
      code("Heights, then Dijkstra from each node", `
import heapq

def all_pairs_sparse(n, edges):
    h = [0] * n
    for _ in range(n):
        for u, v, w in edges:
            h[v] = min(h[v], h[u] + w)
    if any(h[u] + w < h[v] for u, v, w in edges):
        return None                              # negative circle
    out = [[] for _ in range(n)]
    for u, v, w in edges:
        out[u].append((v, w + h[u] - h[v]))
    table = []
    for s in range(n):
        d, heap = [inf] * n, [(0, s)]
        d[s] = 0
        while heap:
            far, u = heapq.heappop(heap)
            if far == d[u]:
                for v, w in out[u]:
                    if far + w < d[v]:
                        d[v] = far + w
                        heapq.heappush(heap, (d[v], v))
        table.append([d[v] - h[s] + h[v] for v in range(n)])
    return table

edges = [(0, 1, 5), (0, 3, 9), (1, 2, -2), (2, 3, 3), (3, 0, 1)]
print(all_pairs_sparse(4, edges) == all_pairs(W))`),
      code("Output", `
True`),
      text("The heights here are 0, 0, -2, 0. The edge 1 to 2 gets the new weight -2 + 0 + 2 = 0, and the edge 2 to 3 gets 3 - 2 - 0 = 1."),
      text("With a normal heap the time is O(n * m * lg n), where m is the number of edges. For a road network, where m is only a few times n, this beats n^3 by far. For a graph with nearly all edges, the triple loop wins."),
      heading("New edges in a finished table"),
      text("Keep a table that says who can reach whom. A new edge from u to v arrives. If u already reaches v, nothing changes. Otherwise, each node that reaches u now also reaches everything that v reaches. One such update costs at most n^2 steps."),
      text("It looks as if n^2 possible edges could cost n^4 in all. But a row of the table is touched only when it did not contain v before, and then it gains at least v. A row can grow only n times. So all insertions together cost O(n^3). Removing edges is much harder, because you do not know whether another way exists."),
    ],
    check: {
      question: "Why is it wrong to add the same number to all edges in order to remove negative weights?",
      options: ["The numbers become too large", "Circles would get weight zero", "Paths with more edges are lengthened more, so another path can become the shortest", "Dijkstra needs whole numbers"],
      answer: 2,
      why: "The change must depend only on the two ends of a path. Heights at the nodes do that.",
    },
  },
  {
    slug: "max-flow-min-cut-proof",
    title: "Maximum flow: why the narrowest cut decides",
    summary: "Prove that a flow is the largest possible, read the bottleneck from it, and bound the number of rounds.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A network of pipes leads water from a source s to a sink t. Each pipe has a capacity, the most it can carry. How much can flow in total? The programs for this are well known. This lesson gives the proof, because the proof also tells you where the bottleneck is."),
      heading("Two rules"),
      text("A flow gives each edge a number, with two rules."),
      list(
        "No edge carries more than its capacity, and none carries less than 0.",
        "In each node except s and t, as much flows out as flows in. Nothing is stored and nothing is lost.",
      ),
      text("The value of the flow is what leaves s, minus what comes back to s."),
      text("Several sources or sinks are no problem. Add one super source with unlimited edges to all sources, and one super sink in the same way."),
      heading("Room that is left, and room to undo"),
      text("Suppose the edge a to b has capacity 5 and carries 3. Then we may send 2 more. We may also take back up to 3, which works like sending 3 from b to a. Both possibilities together form the residual network: 2 from a to b, and 3 from b to a."),
      text("If the residual network has a path from s to t, we call it an augmenting path. The smallest room on it tells how much we can add. The step backwards is essential. Without it, one bad early choice could never be corrected."),
      heading("Cuts"),
      text("Divide the nodes into two groups, S with the source and T with the sink. This is a cut. Its capacity is the sum of the capacities of all edges that go from S to T. Edges in the other direction do not count."),
      text("All water must cross the border from S to T somewhere. So for each flow and each cut: value of the flow <= capacity of the cut."),
      text("This simple line is powerful. If you ever hold a flow and a cut with the same number in your hands, both are proved to be best. The flow cannot be larger, and the cut cannot be smaller."),
      heading("Three sentences that say the same"),
      steps(
        "The flow is as large as possible.",
        "There is no augmenting path in the residual network.",
        "Some cut has a capacity equal to the value of the flow.",
      ),
      text("From 1 follows 2: if there were a path, we could add more."),
      text("From 2 follows 3: let S be all nodes that can still be reached from s in the residual network. The sink is not among them. Look at an edge from S to T. It must be full, otherwise its end would be reachable. Look at an edge from T to S. It must be empty, otherwise we could undo its flow and reach its start. So exactly the capacity of this cut flows across, and nothing comes back."),
      text("From 3 follows 1: no flow can exceed any cut."),
      text("This is the max-flow min-cut theorem: the largest flow equals the smallest cut."),
      code("Flow, then the cut as a proof", `
from collections import deque

def max_flow(cap, s, t):
    """cap: square table of capacities; returns value, flow table, side of s"""
    n = len(cap)
    room = [row[:] for row in cap]
    value = 0
    while True:
        before = {s: None}
        queue = deque([s])
        while queue:
            u = queue.popleft()
            for v in range(n):
                if room[u][v] > 0 and v not in before:
                    before[v] = u
                    queue.append(v)
        if t not in before:
            flow = [[max(0, cap[u][v] - room[u][v]) for v in range(n)] for u in range(n)]
            return value, flow, set(before)
        path, v = [], t
        while v != s:
            path.append((before[v], v))
            v = before[v]
        extra = min(room[u][v] for u, v in path)
        for u, v in path:
            room[u][v] -= extra
            room[v][u] += extra
        value += extra

cap = [[0, 8, 6, 0, 0],
       [0, 0, 2, 4, 0],
       [0, 0, 0, 7, 0],
       [0, 0, 0, 0, 9],
       [0, 0, 0, 0, 0]]
value, flow, S = max_flow(cap, 0, 4)
border = [(u, v) for u in S for v in range(5) if v not in S and cap[u][v] > 0]
print(value, S, border, sum(cap[u][v] for u, v in border))`),
      code("Output", `
9 {0, 1, 2, 3} [(3, 4)] 9`),
      text("The last edge, 3 to 4, is the bottleneck. Making the other pipes larger would change nothing. This is what the cut gives you beyond the number: it tells you where to invest."),
      note("The residual network can offer room from u to v for two reasons: free capacity, or flow that can be undone. If the input has edges in both directions between two nodes, compute the final flow as \"capacity minus room, but not below 0\"."),
      heading("Why the choice of the path matters"),
      text("Take four nodes: s to a and s to b with capacity 1,000,000, a to t and b to t with the same, and a small edge a to b with capacity 1. If you always choose a path through the small edge, once forward and once backward, each round adds only 1. You need 2,000,000 rounds, although two rounds would do."),
      text("With capacities that are not fractions but irrational numbers, a bad choice may even never end."),
      text("The program above takes a path with the fewest edges, found by a breadth-first search. Then the number of rounds has a bound that does not depend on the capacities at all."),
      heading("The bound, in plain words"),
      text("Let dist(v) be the number of edges from s to v in the residual network. First fact: dist(v) never becomes smaller. New edges appear only in the opposite direction of a used path. They lead from a node further away to a nearer one, so they cannot shorten anything."),
      text("Second fact: in each round at least one edge on the path is filled completely and disappears. We call it critical. When u to v is critical, dist(v) = dist(u) + 1. The edge can return only if later flow is sent from v to u. At that time dist(u) = dist(v) + 1. So dist(u) has grown by at least 2 in between."),
      text("A distance is always below n. So one edge can be critical at most about n/2 times. With m edges there are O(n * m) rounds. Each round costs O(m), which gives O(n * m^2) in total. If you store the graph as a full table, as above, a round costs n^2 instead."),
      heading("One capacity changes"),
      text("You have a maximum flow, and one capacity grows by 1. Do not start again. Search for one augmenting path. The maximum grows by at most 1, so one round is enough."),
      text("If a capacity falls by 1 on a full edge u to v, take one unit off this edge. Now u has one unit too much and v one too little. Look for a way from u to v in the residual network. If there is none, send the unit back from u to s and take one away from t to v. Then look for one augmenting path."),
    ],
    check: {
      question: "You have a flow of value 12 and a cut of capacity 12. What do you know?",
      options: ["The flow can still grow if a better path is found", "There is exactly one maximum flow", "All edges of the network are full", "The flow is the largest possible and the cut is the smallest possible"],
      answer: 3,
      why: "No flow can exceed any cut. When both numbers meet, neither can improve.",
    },
  },
  {
    slug: "push-relabel",
    title: "Push and relabel: flow with local steps",
    summary: "Compute a maximum flow without any augmenting path: flood the network, lift nodes and let water run downhill.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Augmenting paths need a view of the whole network in each round. This second method works locally. Each node looks only at its neighbours. For large and dense networks, it is often the faster one."),
      heading("Allow a mistake on purpose"),
      text("The path method keeps a correct flow all the time and slowly makes it larger. Push-relabel does the opposite. It begins with too much water and slowly makes it correct."),
      text("The rule \"as much out as in\" is relaxed: a node may receive more than it sends. The difference is its excess, and such a state is called a preflow. A node with excess is called active."),
      text("At the start, all edges that leave s are filled completely. This is surely enough water, probably too much."),
      heading("Height decides the direction"),
      text("Each node has a height, a whole number. The source has the height n, the number of nodes. All others begin at 0, and the sink stays at 0 for ever. Water may move only downhill, and only by exactly one level."),
      text("There are two operations for an active node u."),
      list(
        "Push: if there is room from u to v, and u is exactly one higher than v, send as much as possible. That is the smaller of the excess of u and the room.",
        "Relabel: if there is room, but all neighbours with room are at least as high as u, lift u to one more than the lowest of them.",
      ),
      text("Analogy: a basin collects water. If a neighbour lies one step lower, water runs there. If not, you lift the basin until one does. Water that finds no way to the sink is lifted higher than the source at last, and runs back there."),
      heading("Follow it once by hand"),
      text("The network has an edge from s to a with capacity 5, and one from a to t with capacity 3. There are 3 nodes, so s has the height 3."),
      code("By hand", `
start      push 5 from s to a          excess of a = 5, height of a = 0
relabel a  neighbours with room: t(0), s(3), so a gets the height 1
push       3 from a to t               excess of a = 2, the edge a-t is full
relabel a  only s has room (3), so a gets the height 4
push       2 from a back to s          excess of a = 0
end        flow = 3`),
      text("The way back to s has room, because the flow of 5 can be undone."),
      heading("Why it is right"),
      text("The rule for heights, kept at all times: if there is room from u to v, then height(u) <= height(v) + 1. So the ground never falls by more than one level along an edge with room."),
      text("Suppose there was a residual path from s to t. It has at most n - 1 edges, and each falls by at most 1. But s is n levels higher than t. This is impossible. So there never is an augmenting path, not even in the middle of the work."),
      text("At the end no node is active, and the preflow is a correct flow. A correct flow without an augmenting path is a maximum flow. The proof is finished."),
      heading("Why it stops"),
      text("From every active node there is a residual way back to s, because its water came from there. This way has at most n - 1 edges, so no node is ever higher than n + (n - 1) = 2n - 1. Heights only grow. So there are fewer than 2n^2 relabels in total."),
      text("A push that fills an edge completely can be repeated on this edge only after both ends have been lifted by 2. This gives O(n * m) such pushes. The other pushes are bounded by a balance of heights: O(n^2 * m) in general, and O(n^3) if the active nodes wait in a queue or are treated in a clever order."),
      heading("The program"),
      text("The method `discharge` works on one node until its excess is gone. Active nodes wait in a queue, first in, first out. A pointer `seen[u]` remembers which neighbour comes next, so that no neighbour is tested twice at the same height."),
      code("Push-relabel with a queue", `
from collections import deque

def push_relabel(cap, s, t):
    n = len(cap)
    room = [row[:] for row in cap]
    height, excess, seen = [0] * n, [0] * n, [0] * n
    height[s] = n
    queue = deque()

    def push(u, v, amount):
        room[u][v] -= amount
        room[v][u] += amount
        excess[u] -= amount
        if excess[v] == 0 and v not in (s, t):
            queue.append(v)                      # v becomes active
        excess[v] += amount

    for v in range(n):
        if cap[s][v] > 0:
            push(s, v, cap[s][v])
    while queue:
        u = queue.popleft()
        while excess[u] > 0:                     # discharge u
            v = seen[u]
            if v == n:                           # all neighbours tried: relabel
                height[u] = 1 + min(height[x] for x in range(n) if room[u][x] > 0)
                seen[u] = 0
            elif room[u][v] > 0 and height[u] == height[v] + 1:
                push(u, v, min(excess[u], room[u][v]))
            else:
                seen[u] += 1
    return excess[t], height

cap = [[0, 8, 6, 0, 0],
       [0, 0, 2, 4, 0],
       [0, 0, 0, 7, 0],
       [0, 0, 0, 0, 9],
       [0, 0, 0, 0, 0]]
print(push_relabel(cap, 0, 4))`),
      code("Output", `
(9, [5, 6, 6, 7, 0])`),
      text("The answer 9 is the same as with augmenting paths. The heights of nodes 1, 2 and 3 are 6, 6 and 7, higher than the source with 5. They had to be lifted that far, because their extra water could only flow back."),
      text("Why may the pointer skip a neighbour? If v did not fit once, it cannot fit later at the same height of u. For that, v would have to sink, or new room would have to appear by a push from v to u. But such a push happens only when v is higher than u."),
      heading("Two improvements that matter in practice"),
      list(
        "Exact start heights: before the start, compute for each node its distance to t by a backward breadth-first search, and use it as the height. Repeat this from time to time.",
        "The gap rule: if some height k below n has no node left, all nodes between k and n are cut off from the sink. Lift them to n + 1 at once. This avoids a long climb in single steps.",
      ),
      text("Good libraries use both. Without them, much time is lost while nodes push water to and fro and climb slowly."),
      heading("The smallest cut"),
      text("If you need only the cut, you can stop early. As soon as no active node lies below the height n, the excess of t is already the maximum value. The rest of the work only returns the surplus to s. For the cut itself, search backwards from t in the residual network. All nodes that cannot reach t form the side of the source."),
      heading("Where research stands"),
      text("For decades, better and better bounds were found for this problem. In 2022, researchers presented a method whose time is almost proportional to the number of edges, for whole-number capacities. It is a great result, but complicated. Libraries mostly still use push-relabel or methods with augmenting paths."),
    ],
    check: {
      question: "Why can there be no augmenting path at any time in push-relabel?",
      options: ["Because all edges are full", "Because s is n levels above t, and a path of at most n - 1 edges can fall only n - 1 levels", "Because the queue is empty", "Because water never flows back"],
      answer: 1,
      why: "The rule for the heights allows a fall of at most 1 per edge with room.",
    },
  },
  {
    slug: "modelling-with-flows",
    title: "Four problems that are secretly flows",
    summary: "Model project choice, minimum numbers of routes, limited nodes and perfect pairings as one flow computation.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A flow program is a tool. The art is to find the network behind a question in which nobody speaks of pipes. The recipe is always the same: say what one unit of flow means, and what a cut means."),
      heading("A small helper"),
      text("This function takes edges with names instead of a table. It sends flow along paths until none is left, and returns the value and the side of the source."),
      code("A flow helper with named nodes", `
from collections import defaultdict, deque

def flow(edges, s, t):
    room, near = defaultdict(int), defaultdict(set)
    for u, v, c in edges:
        room[u, v] += c
        near[u].add(v)
        near[v].add(u)
    total = 0
    while True:
        before, queue = {s: None}, deque([s])
        while queue and t not in before:
            u = queue.popleft()
            for v in near[u]:
                if v not in before and room[u, v] > 0:
                    before[v] = u
                    queue.append(v)
        if t not in before:
            return total, set(before), room
        path, v = [], t
        while v != s:
            path.append((before[v], v))
            v = before[v]
        extra = min(room[e] for e in path)
        for u, v in path:
            room[u, v] -= extra
            room[v, u] += extra
        total += extra`),
      heading("Which projects are worth their tools?"),
      text("A workshop can accept projects. Project P1 brings 10, P2 brings 8, P3 brings 5. Each needs tools: P1 needs a saw and a laser, P2 needs the laser, P3 needs a press. The saw costs 4, the laser 9, the press 7. A tool is bought once and can serve many projects. Which choice gives the greatest profit?"),
      text("P2 alone would lose money, 8 - 9. P1 alone would lose, too: 10 - 4 - 9. Both together gain 18 - 13 = 5. So you cannot judge the projects one by one."),
      text("The network: s to each project with its income, each tool to t with its price, and each project to its tools with unlimited capacity."),
      text("Now read a cut. The unlimited edges can never be cut. So if a project is on the side of s, its tools are too. The cut costs two things: the income of all rejected projects, and the price of all tools that are bought. Profit = all incomes - cost of the cut. So the smallest cut is the greatest profit."),
      code("Choose projects", `
def choose(income, price, needs):
    edges = [("s", p, value) for p, value in income.items()]
    edges += [(tool, "t", cost) for tool, cost in price.items()]
    edges += [(p, tool, 10**9) for p in needs for tool in needs[p]]
    cut, side, _ = flow(edges, "s", "t")
    return sum(income.values()) - cut, sorted(side - {"s"})

print(choose({"P1": 10, "P2": 8, "P3": 5},
             {"saw": 4, "laser": 9, "press": 7},
             {"P1": ["saw", "laser"], "P2": ["laser"], "P3": ["press"]}))`),
      code("Output", `
(5, ['P1', 'P2', 'laser', 'saw'])`),
      text("This pattern has many names: open-pit mining, closing old software parts, choosing features. Whenever \"taking this forces taking that\" and everything has a gain or a cost, think of the smallest cut."),
      heading("The fewest drivers for all trips"),
      text("There are trips with a fixed start and end. After trip A, a driver can take trip B if there is enough time to get there. How many drivers are needed?"),
      text("The trips are nodes in a graph without circles, with an edge from A to B if B can follow A. We want to cover all nodes with as few paths as possible, and no node twice."),
      text("Start with one path per node, so n paths. Each time we join the end of one path with the start of another, we save one. Each node may have at most one successor and at most one predecessor. So the joints form a matching: put each node on the left as \"end of a path\" and on the right as \"start of a path\"."),
      text("Fewest paths = n - largest matching."),
      code("Fewest paths that cover all nodes", `
def fewest_paths(nodes, follows):
    edges = [("s", ("end", a), 1) for a in nodes]
    edges += [(("start", b), "t", 1) for b in nodes]
    edges += [(("end", a), ("start", b), 1) for a, b in follows]
    return len(nodes) - flow(edges, "s", "t")[0]

print(fewest_paths("ABCDE", [("A", "C"), ("B", "C"), ("C", "D"), ("C", "E"), ("B", "E")]))`),
      code("Output", `
2`),
      text("For example A, C, D is one driver, and B, E is the other."),
      heading("When a node has a limit"),
      text("Pipes have capacities, but what if a pumping station can handle only 7 units? Split the node v into two, v-in and v-out. All edges into v go to v-in, all edges out of v leave from v-out. Between them put one edge with capacity 7."),
      text("With the limit 1 you get paths that share no node at all. This answers questions such as: can six people walk from six places of a grid to its border, without two of them ever using the same crossing? Super source to the six places, each crossing split with limit 1, border to the super sink. Yes, if the flow is 6."),
      heading("Can everybody be paired?"),
      text("On the left are workers, on the right jobs, and edges show who can do what. A perfect matching gives each worker a different job. When is this impossible?"),
      text("If three workers together know only two jobs, it cannot work. The surprising fact, called Hall's theorem, is that this is the only obstacle. If each group of workers together knows at least as many jobs as the group has people, everybody can be paired."),
      text("The reason is again the cut. If the largest flow is smaller than the number of workers, the smallest cut shows a group on the side of s whose jobs are too few. So the program can name the group that causes the problem."),
      text("A nice consequence: if each worker knows exactly d jobs and each job is known by exactly d workers, a perfect pairing always exists. A group of k workers has k*d edges, and they need at least k jobs to end in."),
      heading("Faster pairing"),
      text("One path per round is slow if there are many workers. The better method looks at the length of the shortest augmenting path. In one phase, take as many shortest paths as possible that share no node. After the phase, the shortest length has grown."),
      text("After sqrt(n) phases, each remaining path is longer than sqrt(n). As such paths share no node, there can be only about sqrt(n) of them, so few phases remain. In total O(sqrt(n)) phases with O(m) steps each are enough. This is the method of Hopcroft and Karp."),
      heading("Whole numbers for free"),
      text("Why may we say \"one unit is one driver\"? Because of the integrality theorem: if all capacities are whole numbers, there is a maximum flow in whole numbers. The path method starts at 0 and always adds whole numbers, so it finds such a flow. Without this fact, the answer could be \"half a driver\"."),
    ],
    check: {
      question: "In the project network, why have the edges from projects to tools an unlimited capacity?",
      options: ["Because tools are free", "Because each tool can be used only once", "So that the program becomes faster", "So that no smallest cut can accept a project and refuse one of its tools"],
      answer: 3,
      why: "Cutting such an edge would cost more than any other cut, so the rule \"project needs tool\" is never broken.",
    },
  },
  {
    slug: "sorting-networks-proved",
    title: "Sorting networks: small tests that prove everything",
    summary: "Prove a fixed sorting circuit with very few tests, sort a grid by rows and columns, and wire any order.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A sorting network is a fixed plan of compare boxes. Each box takes two wires, puts the smaller value on the upper wire and the larger one on the lower wire. The plan never looks at the data, so many boxes can work at the same moment."),
      text("You may know the zero-one principle: a network that sorts every input made of zeros and ones sorts everything. This lesson goes on from there. How many tests are really needed, and how small can a network be?"),
      heading("The principle once more, as a rule about functions"),
      text("Let f be a function that never falls: if a <= b, then f(a) <= f(b). Then min(f(a), f(b)) = f(min(a, b)), and the same holds for max."),
      text("So it does not matter whether you apply f to all values before the network or after it. The result is the same. For the function \"0 if the value is below t, otherwise 1\", this turns each input of numbers into inputs of zeros and ones, one for each border t."),
      text("If the numbers came out in a wrong order, some border t between two of them would show a 1 above a 0. So the zeros and ones would be wrong, too."),
      heading("How many tests are needed?"),
      text("With n wires there are 2^n inputs of zeros and ones. Of these, n + 1 are sorted already. A sorted input can never be spoiled, because each box finds its two values in order. So 2^n - n - 1 tests remain. For 4 wires these are 11, for 16 wires 65,519."),
      text("A network that only merges needs far less. Its input consists of two sorted halves. A sorted half of zeros and ones is described by one number: how many zeros it has. With 8 wires in each half there are 9 * 9 = 81 inputs, instead of 65,536."),
      heading("Boxes only between neighbours: one test is enough"),
      text("Now take networks in which each box joins two neighbouring wires, such as 3 and 4. For these there is a surprise: if the network sorts the single input n, n-1, ..., 2, 1, it sorts every input."),
      text("The proof follows the zeros. Take any input with k zeros. Compare it with the worst input with k zeros, in which all zeros stand at the bottom."),
      steps(
        "Number the zeros from the top in both inputs. At the start, zero number i of our input stands at the same height as zero number i of the worst input, or higher.",
        "Suppose that this is true before a box on the wires j and j+1. A zero of the worst input can move from j+1 up to j. Could our zero with the same number stay behind on j+1? Only if wire j already held a zero of ours, the one with the number before.",
        "But then that earlier zero would stand on wire j, while its partner in the worst input stands higher than j. This contradicts the state before the box.",
        "So our zeros always stay at least as high. If the worst input ends sorted, ours does, too.",
      ),
      text("The falling row n, ..., 1 contains the worst inputs for all k at once, one for each border. That is why one test is enough."),
      heading("The brick wall"),
      text("The simplest network of this kind looks like a brick wall. In odd rounds, compare the wires 1-2, 3-4, 5-6. In even rounds, compare 2-3, 4-5, 6-7. After n rounds everything is sorted."),
      code("The brick wall and its single test", `
def brick_wall(n, rounds):
    return [(i, i + 1) for r in range(rounds) for i in range(r % 2, n - 1, 2)]

def run(boxes, values):
    values = list(values)
    for i, j in boxes:
        if values[i] > values[j]:
            values[i], values[j] = values[j], values[i]
    return values

n = 8
falling = range(n, 0, -1)
for rounds in (6, 7, 8):
    print(rounds, run(brick_wall(n, rounds), falling))`),
      code("Output", `
6 [3, 1, 5, 2, 7, 4, 8, 6]
7 [1, 3, 2, 5, 4, 7, 6, 8]
8 [1, 2, 3, 4, 5, 6, 7, 8]`),
      text("For 8 wires, 7 rounds are not enough, and 8 rounds sort the falling input. By the theorem, they sort every input. The number of boxes is about n^2/2, so this is no clever network. But it needs only short wires, and it is easy to build."),
      heading("How small can a network be?"),
      text("Three simple facts give lower limits."),
      list(
        "Depth: the value on an output may depend on any of the n inputs. One box joins only two wires. So after d rounds an output can depend on at most 2^d inputs. The depth is at least lg n.",
        "Number: a network with c boxes can move the values in at most 2^c ways, and there are n! orders. So c is at least lg(n!), which grows like n * lg n.",
        "Neighbours: for each pair of neighbouring wires there must be a box directly between them. Otherwise, the input that is sorted except for this one pair would come out wrong.",
      ),
      text("The merging networks that people really use have a depth of about (lg n)^2 / 2. Networks with a depth proportional to lg n exist, but the fixed number in front is so large that nobody builds them."),
      heading("Sorting a grid with a snake"),
      text("Put the values into a square grid. Repeat two steps: sort the rows, one to the right, the next to the left, and so on, like a snake. Then sort each column downwards. After about lg(rows) + 1 repetitions and a last row step, the grid is sorted along the snake."),
      text("Why? Look at zeros and ones. After the row step, take two neighbouring rows, one sorted to the right and one to the left. After the columns do their first exchange, at least one of the two rows is completely 0 or completely 1. So the number of mixed rows is at least halved each time."),
      code("Sort a grid by rows and columns", `
from math import ceil, log2

def snake_sort(grid):
    rows, cols = len(grid), len(grid[0])
    def sort_rows():
        for r in range(rows):
            grid[r].sort(reverse=r % 2 == 1)
    for _ in range(ceil(log2(rows)) + 1 if rows > 1 else 0):
        sort_rows()
        for c in range(cols):
            column = sorted(grid[r][c] for r in range(rows))
            for r in range(rows):
                grid[r][c] = column[r]
    sort_rows()
    return grid

for row in snake_sort([[9, 2, 14, 7], [4, 16, 1, 11], [13, 6, 10, 3], [8, 15, 5, 12]]):
    print(row)`),
      code("Output", `
[1, 2, 3, 4]
[8, 7, 6, 5]
[9, 10, 11, 12]
[16, 15, 14, 13]`),
      text("All rows can be sorted at the same time, and so can all columns. That suits machines with many small processors in a grid."),
      heading("A plan for a known order"),
      text("Sometimes the target order is known in advance, and the hardware must only carry it out. Then a box needs no comparison. It is a switch: straight or crossed."),
      text("A clever network with n wires has n/2 switches at the front, two half-size networks in the middle, and n/2 switches at the back. Each front switch sends one of its two values into the upper half and one into the lower half. Each back switch collects one value from each half."),
      text("How do we set the switches? Two rules must hold: partners at the front must go to different halves, and partners at the back must come from different halves. Start with one value and send it up. Its front partner must go down. The back partner of that one must come from above, so it goes up. Go on until the circle closes, then start with the next free value. The rules alternate, so they never contradict each other."),
      text("The size S(n) = 2 * S(n/2) + n with S(2) = 1 gives n * lg n - n/2 switches. For 8 wires these are 20, in 2 * 3 - 1 = 5 rounds."),
      note("A switch network must know the target. A sorting network finds it. Do not mix them up when you read about \"sorting in hardware\"."),
    ],
    check: {
      question: "A network has boxes only between neighbouring wires. It sorts the input 6 5 4 3 2 1. What do you know?",
      options: ["It sorts this input, and nothing more is certain", "It sorts all inputs of zeros and ones, but perhaps not all numbers", "It sorts every input of six values", "It has the smallest possible number of boxes"],
      answer: 2,
      why: "In such a network, the falling row holds the worst case for each number of zeros.",
    },
  },
  {
    slug: "seven-products",
    title: "Seven products instead of eight",
    summary: "Multiply matrices with fewer multiplications, see why this wins only for large ones, and compare problems by cost.",
    level: "advanced",
    minutes: 10,
    body: [
      text("To multiply two square tables of numbers, the school method takes each row of the first and each column of the second. With n rows, this needs n^3 multiplications. For a long time everybody believed that this was necessary. It is not."),
      heading("Cut into blocks"),
      text("Divide each matrix into four blocks of half the size. Call the blocks of the first one a, b (above) and c, d (below), and those of the second one e, f and g, h."),
      text("The rule for 2 times 2 numbers is also right for blocks:"),
      code("By hand: the result in four blocks", `
upper left   a*e + b*g        upper right  a*f + b*h
lower left   c*e + d*g        lower right  c*f + d*h`),
      text("These are 8 products of half the size. Each of them is cut again. How many multiplications of single numbers are there at the end? M(n) = 8 * M(n/2), and that gives 8 * 8 * 8 ..., lg n times, which is n^3. So cutting alone wins nothing."),
      text("If 7 products were enough, the result would be 7^(lg n). This is the same as n^(lg 7), about n^2.81."),
      heading("The seven products"),
      text("The trick was found by Strassen in 1969. Add first, multiply then, and let the unwanted parts cancel. Blocks do not commute: a*e is not e*a. So the order inside each product must stay."),
      code("By hand: Strassen's seven products", `
p1 = a * (f - h)          upper left  = p5 + p4 - p2 + p6
p2 = (a + b) * h          upper right = p1 + p2
p3 = (c + d) * e          lower left  = p3 + p4
p4 = d * (g - e)          lower right = p5 + p1 - p3 - p7
p5 = (a + d) * (e + h)
p6 = (b - d) * (g + h)
p7 = (a - c) * (e + f)`),
      text("Check the easiest one: p1 + p2 = a*f - a*h + a*h + b*h = a*f + b*h. The product a*h was added only to disappear again. The others work in the same way, with more terms."),
      text("Now with numbers. Take the rows 1 3 and 7 5 times the rows 6 8 and 4 2. The seven products are p1 = 1 * 6 = 6, p2 = 4 * 2 = 8, p3 = 12 * 6 = 72, p4 = 5 * (-2) = -10, p5 = 6 * 8 = 48, p6 = (-2) * 6 = -12, p7 = (-6) * 14 = -84. Upper left is 48 - 10 - 8 - 12 = 18, and the school method gives 1*6 + 3*4 = 18."),
      heading("The program, with a counter"),
      code("Strassen, and how many single multiplications it needs", `
def add(A, B, sign=1):
    return [[x + sign * y for x, y in zip(r, s)] for r, s in zip(A, B)]

def school(A, B):
    return [[sum(x * y for x, y in zip(row, col)) for col in zip(*B)] for row in A]

count = 0

def strassen(A, B, small=1):
    global count
    n = len(A)                              # a power of two
    if n <= small:
        count += n ** 3
        return school(A, B)
    k = n // 2
    a, b = [r[:k] for r in A[:k]], [r[k:] for r in A[:k]]
    c, d = [r[:k] for r in A[k:]], [r[k:] for r in A[k:]]
    e, f = [r[:k] for r in B[:k]], [r[k:] for r in B[:k]]
    g, h = [r[:k] for r in B[k:]], [r[k:] for r in B[k:]]
    p1 = strassen(a, add(f, h, -1), small)
    p2 = strassen(add(a, b), h, small)
    p3 = strassen(add(c, d), e, small)
    p4 = strassen(d, add(g, e, -1), small)
    p5 = strassen(add(a, d), add(e, h), small)
    p6 = strassen(add(b, d, -1), add(g, h), small)
    p7 = strassen(add(a, c, -1), add(e, f), small)
    ul = add(add(p5, p4), add(p6, p2, -1))
    ur = add(p1, p2)
    ll = add(p3, p4)
    lr = add(add(p5, p1), add(p3, p7), -1)
    return [x + y for x, y in zip(ul, ur)] + [x + y for x, y in zip(ll, lr)]

print(strassen([[1, 3], [7, 5]], [[6, 8], [4, 2]]))
for n in (4, 16, 64):
    M = [[(3 * i + j * j) % 10 for j in range(n)] for i in range(n)]
    count = 0
    assert strassen(M, M) == school(M, M)
    print(n, "school", n ** 3, "strassen", count)`),
      code("Output", `
[[18, 14], [62, 66]]
4 school 64 strassen 49
16 school 4096 strassen 2401
64 school 262144 strassen 117649`),
      text("If n is not a power of two, fill the matrix with zeros up to the next one. This makes it at most twice as wide, and so the work grows by a fixed factor at most. The growth stays n^2.81."),
      heading("Why your library may not use it"),
      text("The saving is paid with additions: 18 additions of blocks at each level, instead of 4. For small matrices this costs more than one product saves. So one stops at some size and goes on with the school method. The parameter `small` in the program does this. Where the border lies, you must measure. It depends on the machine and is often at some hundreds of rows."),
      text("There are three more reasons for care."),
      list(
        "It needs extra memory for the sums.",
        "With rounded numbers, adding and subtracting large values loses a few more digits than the school method.",
        "If most entries are zero, special methods for sparse matrices are better than both.",
      ),
      note("Before you look for fewer multiplications, use a good library for matrices. It arranges the work so that the data stays in fast memory. This usually brings far more."),
      heading("How far can it go?"),
      text("Is there a method with 3 times 3 blocks that beats 7? It must use k products so that log3 k is below 2.81. For k = 21 the exponent is log(21) / log(3) = 2.77, and for k = 22 it is 2.81, slightly larger than Strassen's. So it needs at most 21. The best known number for 3 times 3 blocks is 23."),
      text("In theory, the exponent has fallen in many small steps to below 2.372. These methods win only for sizes that no computer can store. Nobody knows whether the exponent can come arbitrarily close to 2. It cannot be below 2, since the result alone has n^2 numbers."),
      heading("The same trick in small"),
      text("The product of two complex numbers (a + b*i) * (c + d*i) is (ac - bd) + (ad + bc)*i. That looks like four multiplications. Three are enough: compute ac, bd and (a + b) * (c + d). The middle part is the third minus the first two. This is the idea of adding before you multiply, once more."),
      heading("Comparing problems instead of methods"),
      text("Is squaring a matrix easier than multiplying two different ones? You need only one input, so perhaps. The answer is no, and the proof is a small construction."),
      text("Suppose somebody has a very fast program for squares. You want A * B. Build a matrix of double size with zeros in the corners: above right stands A, below left stands B. Its square has A * B above left and B * A below right."),
      text("So one square of size 2n gives a product of size n. Doubling the size costs only a fixed factor. So squaring and multiplying have the same growth."),
      text("This way of thinking is called a reduction: use a program for one problem to solve another. In the same manner, one can show that inverting a matrix and multiplying have the same growth. At the end of this course, reductions will show which problems are hopeless."),
    ],
    check: {
      question: "Why does Strassen's method have the growth n^2.81?",
      options: ["It needs only 7 multiplications in total", "Each halving makes 7 instead of 8 products, and 7^(lg n) = n^(lg 7)", "It leaves out the additions", "It works only for sparse matrices"],
      answer: 1,
      why: "The number of products at the lowest level is 7 multiplied by itself lg n times, and lg 7 is about 2.81.",
    },
  },
  {
    slug: "lu-by-hand",
    title: "Two triangles: solving many equations fast",
    summary: "Split a matrix into two triangles, understand each step, and reuse the work for many right sides.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A system of linear equations has the form A x = b. A is a table with n rows, b is a list of known numbers, and x is the list you want. Elimination solves it once. This lesson keeps the work, so that the next right side b costs almost nothing."),
      heading("A triangle is easy"),
      text("Suppose that A has only zeros above the diagonal. Then the first equation contains only x1. Solve it. The second contains x1 and x2, but x1 is known now. And so on downwards. This is forward substitution."),
      text("With zeros below the diagonal, start with the last equation and go upwards. This is back substitution. Both need about n^2/2 multiplications, because each entry is used once."),
      text("So here is the plan. Find a lower triangle L and an upper triangle U with L * U = A. Then A x = b means L (U x) = b. Call U x = y. First solve L y = b, then U x = y. Two easy problems instead of a hard one."),
      heading("Where the triangles come from"),
      text("Take this matrix."),
      code("By hand: the first step", `
 2   4   6         row 2 minus 3 times row 1:   0  -7  -14
 6   5   4         row 3 minus 2 times row 1:   0  -3   -2
 4   5  10`),
      text("The factors 3 and 2 come from 6/2 and 4/2. The number 2 in the corner, by which we divide, is called the pivot."),
      text("The next step makes a zero below -7. The factor is (-3) / (-7) = 3/7, and the last row becomes 0, 0, -2 - 3/7 * (-14) = 4."),
      text("What remains is the upper triangle U. And L is nothing but the notebook of the factors, with ones on the diagonal."),
      code("By hand: the result", `
L =  1   0   0       U =  2   4    6
     3   1   0            0  -7  -14
     2  3/7  1            0   0    4`),
      text("Check one entry: row 3 of L times column 3 of U is 2 * 6 + 3/7 * (-14) + 1 * 4 = 12 - 6 + 4 = 10. Right."),
      text("Why does the notebook work? Row 2 of A is 3 times row 1 plus what was left. Row 3 is 2 times row 1, plus 3/7 of the later row 2, plus what was left. L tells how to put the rows of A together again from the rows of U."),
      heading("The heart of each step"),
      text("After removing the first column, a smaller matrix remains. Each of its entries is: old entry - (left entry * upper entry) / pivot. This smaller matrix is called the Schur complement. Then the same thing starts again with the smaller matrix. So the whole algorithm is one step, repeated n times."),
      text("The costs are (n-1)^2 + (n-2)^2 + ... + 1 multiplications, about n^3/3."),
      heading("When the pivot is zero"),
      text("If the pivot is 0, we cannot divide. We exchange rows and take one that has a number other than 0 in this column. The exchanges are written down in a list P, the permutation. The result is then P A = L U: \"the rows of A in a new order are L times U\"."),
      text("If the whole rest of the column is 0, no exchange helps. The matrix is singular: the system has no solution or endlessly many."),
      note("With rounded numbers, a very small pivot is almost as bad as 0. Always take the row with the largest absolute value in the column. With exact fractions, any number other than 0 is fine."),
      text("What happens with a tiny pivot? Take the equations 0.00000000000000001 * x + y = 1 and x + y = 2. The answer is very close to x = 1, y = 1. Without exchange, the computer gets y = 1 and then x = 0. With exchange it gets x = 1 and y = 1."),
      heading("The program"),
      text("L and U share one table. The ones on the diagonal of L need no place, because everybody knows them."),
      code("Split once, solve often", `
from fractions import Fraction

def split(A):
    """returns the table with L and U inside, the order of the rows, and the sign"""
    T = [[Fraction(x) for x in row] for row in A]
    n, order, sign = len(T), list(range(len(T))), 1
    for k in range(n):
        best = max(range(k, n), key=lambda r: abs(T[r][k]))
        if T[best][k] == 0:
            return None                              # singular
        if best != k:
            T[k], T[best] = T[best], T[k]
            order[k], order[best] = order[best], order[k]
            sign = -sign
        for r in range(k + 1, n):
            T[r][k] /= T[k][k]                       # the factor goes into L
            for c in range(k + 1, n):
                T[r][c] -= T[r][k] * T[k][c]         # the Schur complement
    return T, order, sign

def solve(parts, b):
    T, order, _ = parts
    n, y = len(T), []
    for i in range(n):                               # forward with L
        y.append(b[order[i]] - sum(T[i][j] * y[j] for j in range(i)))
    x = [0] * n
    for i in reversed(range(n)):                     # backward with U
        x[i] = (y[i] - sum(T[i][j] * x[j] for j in range(i + 1, n))) / T[i][i]
    return x

parts = split([[2, 4, 6], [6, 5, 4], [4, 5, 10]])
print(parts[1])
for b in ([12, 15, 19], [2, 6, 4]):
    print([str(v) for v in solve(parts, b)])`),
      code("Output", `
[1, 0, 2]
['1', '1', '1']
['1', '0', '0']`),
      text("The program always takes the largest pivot, so it exchanged two rows, and its triangles differ from ours by hand. The order says: the old row 1 (counted from 0) came first. The first answer is x = (1, 1, 1), because each right side is the sum of its row."),
      heading("What else falls out"),
      list(
        "The determinant. It is the product of the diagonal of U, times -1 for each exchange of rows. In our example 2 * (-7) * 4 = -56. A determinant of 0 means singular.",
        "The inverse. Solve A x = b for n right sides, each with a single 1 and the rest 0. The answers are the columns of the inverse. The cost is n^3/3 once and n times n^2, so about n^3 in all.",
        "A small change of b costs only n^2.",
      ),
      note("To solve one system, do not compute the inverse. It takes about three times as long, and with rounded numbers it is usually less exact."),
      heading("Special shapes"),
      text("Many tables from practice have numbers only on the diagonal and directly beside it. They are called tridiagonal. The factors L and U are then narrow as well, and all is done in about n steps. But the inverse of such a table is usually completely full. For n = 100,000 the factors fit easily into memory, the inverse with 10,000 million entries does not. This is the strongest reason for not computing it."),
      text("Another good family are the symmetric positive definite matrices. Symmetric means that the table stays the same if you exchange rows and columns. Positive definite means: for each list x other than all zeros, x times A times x is larger than 0. They appear in the method of least squares, which is the next lesson."),
      text("For them no pivot is ever 0. The first diagonal entry must be positive: choose x = (1, 0, ..., 0). And one can show that the Schur complement is again positive definite, so the same holds at each step. Elimination works without any exchange, even with rounded numbers."),
    ],
    check: {
      question: "Why do we store L and U instead of only the solution x?",
      options: ["L and U need less memory than x", "Without them the determinant would be 0", "Each further right side then costs only about n^2 steps instead of n^3/3", "The solution would be wrong without them"],
      answer: 2,
      why: "The expensive part depends only on A. The two substitutions are cheap.",
    },
  },
  {
    slug: "least-squares-proved",
    title: "Least squares: why the best error stands upright",
    summary: "Prove the rule behind every fitted curve, and see why more freedom can make a prediction worse.",
    level: "advanced",
    minutes: 11,
    body: [
      text("You have more measurements than unknowns. No line goes through all points, so you want the line with the smallest sum of squared errors. The rule for it is short. Here you see where it comes from, and when it fails."),
      heading("The question as a table"),
      text("We measured y at four places x: (0, 1), (1, 3), (2, 4), (3, 4). We look for a line c0 + c1 * x. Each point gives one row: a 1 for c0, and x for c1."),
      code("By hand: the table A, the unknowns c, the measurements y", `
A =  1  0       c =  c0       y =  1
     1  1            c1            3
     1  2                          4
     1  3                          4`),
      text("A c is the list of values on the line. The error list is r = y - A c. We want the sum of the squares of r as small as possible."),
      text("For a curve with a square, add a third column with x^2. For any sum of known functions, add one column per function. The unknowns are only multiplied by known numbers, so the method is called linear, although the curve may be bent."),
      heading("The picture that proves it"),
      text("Think of the four values of y as one point in a space with four directions. All lists A c that the model can produce form a flat plane in this space, because c has two free numbers. We look for the point of the plane that is nearest to y."),
      text("You know the answer from daily life: the nearest point on the floor is straight below you. The connection from the floor to you stands upright on the floor."),
      text("\"Upright\" can be calculated. Two lists stand at a right angle if the sum of their products is 0. The error r must be at a right angle to each column of A. In formulas: A' r = 0, where A' is A with rows and columns exchanged. Put in r = y - A c, and you get the normal equations:"),
      text("A' A c = A' y"),
      heading("The proof without a picture"),
      text("Let c fulfil the normal equations, and let any other choice be c + d. Its error list is r - A d. The sum of its squares is: squares of r, minus 2 times the products of r with A d, plus squares of A d."),
      text("The middle part is 0, because r is at a right angle to every column, and A d is a mixture of columns. So the total is the squares of r plus the squares of A d. Squares are never negative. So no other choice is better."),
      text("If the columns of A are independent, which means that no column is a mixture of the others, A d is 0 only for d = 0. Then the best c is the only one, and A' A is positive definite. So elimination needs no exchange of rows."),
      heading("Our example by hand"),
      text("A' A contains the sums of products of the columns: 4, 6 and 6, 14. A' y contains 12 and 1*3 + 2*4 + 3*4 = 23."),
      text("The equations are 4 c0 + 6 c1 = 12 and 6 c0 + 14 c1 = 23. The first gives c0 = 3 - 1.5 c1. Put it into the second: 18 - 9 c1 + 14 c1 = 23, so c1 = 1 and c0 = 1.5."),
      text("The errors are 1 - 1.5 = -0.5, then 0.5, 0.5 and -0.5. Test: their sum is 0. And 0*(-0.5) + 1*0.5 + 2*0.5 + 3*(-0.5) = 0. Both columns are at a right angle to the error. You can always check a fitted model like this."),
      heading("More freedom, worse prediction"),
      text("With n points and n free numbers, the curve goes through every point. The error is 0. Is this the best model? Let us test it with one point that the fit has not seen."),
      code("Fit polynomials of different degree", `
from fractions import Fraction

def fit(xs, ys, degree):
    A = [[Fraction(x) ** k for k in range(degree + 1)] for x in xs]
    n = degree + 1
    M = [[sum(r[i] * r[j] for r in A) for j in range(n)]
         + [sum(r[i] * y for r, y in zip(A, ys))] for i in range(n)]
    for k in range(n):                       # no exchange: positive definite
        for i in range(n):
            if i != k:
                f = M[i][k] / M[k][k]
                M[i] = [a - f * b for a, b in zip(M[i], M[k])]
    return [M[i][n] / M[i][i] for i in range(n)]

def value(c, x):
    return sum(ck * x ** k for k, ck in enumerate(c))

print([float(c) for c in fit([0, 1, 2, 3], [1, 3, 4, 4], 1)])

xs, ys = [0, 1, 2, 3, 4, 5], [1, 4, 4, 8, 8, 12]    # roughly 1 + 2x with errors
for degree in range(6):
    c = fit(xs, ys, degree)
    error = sum((y - value(c, x)) ** 2 for x, y in zip(xs, ys))
    print(degree, round(float(error), 2), "at x = 7:", round(float(value(c, 7)), 1))`),
      code("Output", `
[1.5, 1.0]
0 76.83 at x = 7: 6.2
1 4.82 at x = 7: 15.3
2 4.52 at x = 7: 16.8
3 3.85 at x = 7: 23.8
4 3.81 at x = 7: 29.6
5 0.0 at x = 7: 330.0`),
      text("The measurements follow about 1 + 2x, so at x = 7 we expect about 15. The error on the known points becomes smaller with each degree, down to 0. But the prediction gets worse, and at the end it is absurd. The curve has learned the noise."),
      note("The error on the points used for fitting never rises when you add freedom. It cannot tell you which model is good. Keep some points aside, and measure the error on those."),
      heading("When the numbers are weak"),
      text("A problem can be exactly solvable and still dangerous. Take the two equations x + y = 2 and x + 1.001 y = 2.001. The answer is x = 1, y = 1. Now change the last number by 0.001 to 2.002. The answer jumps to x = 0, y = 2."),
      text("A tiny change of the input made a large change of the answer. Such a table is called badly conditioned. Its rows are almost equal, so the two lines cross at a very flat angle. The cause is the question itself, not the program."),
      text("Two columns that say nearly the same, for example a length in metres and the same length in feet with rounding, produce this. The powers 1, x, x^2, ... for large x look alike as well."),
      text("The normal equations make it worse, since A' A squares this sensitivity. With rounded numbers, use a library function for least squares. It works on A directly, with a method called QR, or with one called SVD. Moving x so that its middle is 0 helps, too."),
      heading("Weights and other wishes"),
      text("If some measurements are more reliable, multiply their row in A and in y by a number larger than 1. A row multiplied by 3 counts like 9 equal measurements, because errors are squared."),
      text("One wrong value of 1000 among small values pulls the whole line away, because its error is squared. In such a case, minimise the sum of the plain distances instead. This is no longer a matter of linear equations, but of linear programming. The next lesson shows it."),
    ],
    check: {
      question: "You fitted a line. How can you check, without any library, that no better line exists?",
      options: ["All errors are smaller than 1", "The line goes through at least two points", "The errors add up to 0, and the errors times x add up to 0, too", "There are as many points above as below the line"],
      answer: 2,
      why: "The error list must be at a right angle to each column of the table, here the column of ones and the column of x.",
    },
  },
  {
    slug: "modelling-linear-programs",
    title: "From a question to a linear program",
    summary: "Bring any linear question into one standard form, model paths and distances with it, and find a first corner.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A linear program asks for the largest value of a sum, under limits that are sums as well. You may know the simplex method, which walks from corner to corner. Good programs for it exist. Your own work is the model. This lesson trains the translation, and closes one gap: how does the walk start when the point 0 is not allowed?"),
      heading("One form for all"),
      text("A solver expects one form: maximise a sum, all limits are \"at most\", all unknowns are at least 0. Four small changes bring every linear question into it."),
      list(
        "Minimise 3x + y: maximise -3x - y, and change the sign of the result.",
        "x + y >= 5: multiply by -1 and get -x - y <= -5.",
        "x + y = 5: write two limits, x + y <= 5 and -x - y <= -5.",
        "x may be negative: write x = p - q with p >= 0 and q >= 0. For example, -3 is 0 - 3.",
      ),
      text("What is not allowed: products of unknowns such as x * y, \"either this or that\", and strict limits such as x < 5. With a strict limit there may be no best value at all, because 4.9, 4.99 and 4.999 are always a bit better."),
      text("Each question ends in one of three ways. There is a best value. Or the limits contradict each other, and nothing is allowed. Or the value can grow without end. The allowed area may be endless, and still there can be a best value, if the endless part leads in a bad direction."),
      heading("Distances: tricks with one more unknown"),
      text("How do you minimise the largest of several values? Add an unknown t. Demand that each value is at most t, and minimise t. At the best point, t is exactly the largest value."),
      text("How do you minimise |e|, the distance of e from 0? Add t, demand e <= t and -e <= t, and minimise t."),
      text("With this you fit a line c0 + c1 * x so that the sum of the plain distances is smallest. For each point there are two limits with its own t. One wrong measurement now has far less power than with squares."),
      note("This works only when large values are bad, so when you minimise the maximum. \"Maximise the largest value\" cannot be written this way, because t would grow without end."),
      heading("Shortest path as a linear program"),
      text("Let d[v] be an unknown for each node. For each edge from u to v with weight w, demand d[v] <= d[u] + w. Also d[s] = 0. We want d[t]."),
      text("Now, maximise or minimise? Many people write minimise, because the path should be short. That is wrong. The limits only say that d[v] is not too large. All values could be very negative."),
      text("So we maximise d[t]. Analogy: the nodes are balls, and the edges are strings of length w. Hold s and pull t away as far as possible. The strings that become tight are the shortest path."),
      heading("Flows as linear programs"),
      text("A flow has one unknown for each edge: 0 <= flow <= capacity, and in each inner node \"in minus out = 0\". Maximise what leaves the source."),
      text("For this question, special programs are faster. The strength of the linear program is that you can add wishes. Each edge has a price, and 4 units must arrive as cheaply as possible: one more limit and another goal. Two kinds of goods share the same roads: two unknowns for each edge, and one limit for their sum. For the last one, no simple special method is known, and one really uses linear programming."),
      heading("Where does the walk begin?"),
      text("The simplex method starts at a corner. If all right sides are 0 or larger, the point 0 is allowed, and it is a corner. With -x - y <= -5 it is not."),
      text("The solution is to use the method on itself. Add one unknown x0 and subtract it on the left of each limit. If x0 is large, all limits hold. So a start is easy. Then maximise -x0, which pushes x0 down as far as possible."),
      list(
        "If the best value is 0, then x0 = 0, and the current corner fulfils the original limits. Drop x0 and begin with the real goal.",
        "If the best value is below 0, the original limits cannot be fulfilled at all.",
      ),
      code("Simplex with a search for the first corner", `
from fractions import Fraction

def pivot(T, basis, r, c):
    T[r] = [v / T[r][c] for v in T[r]]
    for i in range(len(T)):
        if i != r and T[i][c] != 0:
            T[i] = [a - T[i][c] * b for a, b in zip(T[i], T[r])]
    basis[r] = c

def climb(T, basis, goal, usable):
    while True:
        gain = [goal[j] - sum(goal[basis[i]] * T[i][j] for i in range(len(T)))
                for j in range(usable)]
        c = next((j for j in range(usable) if gain[j] > 0), None)
        if c is None:
            return sum(goal[basis[i]] * T[i][-1] for i in range(len(T)))
        rows = [i for i in range(len(T)) if T[i][c] > 0]
        if not rows:
            return None                                  # grows without end
        pivot(T, basis, min(rows, key=lambda i: (T[i][-1] / T[i][c], basis[i])), c)

def maximise(A, b, goal):
    m, n = len(A), len(goal)
    T = [[Fraction(v) for v in A[i]] + [Fraction(i == j) for j in range(m)]
         + [Fraction(-1), Fraction(b[i])] for i in range(m)]
    basis, x0 = [n + i for i in range(m)], n + m
    if min(b) < 0:
        pivot(T, basis, b.index(min(b)), x0)
        if climb(T, basis, [0] * x0 + [-1], x0 + 1) < 0:
            return "impossible"
        if x0 in basis:
            r = basis.index(x0)
            pivot(T, basis, r, next(j for j in range(x0) if T[r][j] != 0))
    best = climb(T, basis, list(goal) + [0] * (m + 1), x0)
    if best is None:
        return "no limit"
    x = [0] * (n + m + 1)
    for i in range(m):
        x[basis[i]] = T[i][-1]
    return best, x[:n]

best, x = maximise([[1, 1], [-1, -1], [-1, 2]], [8, -5, 4], [-3, -2])
print("cheapest", -best, "with", [str(v) for v in x])
print(maximise([[1, 1], [-1, -1]], [3, -5], [1, 0]))
print(maximise([[1, -1]], [2], [1, 1]))`),
      code("Output", `
cheapest 12 with ['2', '3']
impossible
no limit`),
      text("The first question was: buy at least 5 and at most 8 units, x at the price 3 and y at the price 2, with 2y <= x + 4. The second one demands at most 3 and at least 5. The third one has no limit in the direction in which x and y grow together."),
      text("The program uses exact fractions and always takes the first column that helps. This rule prevents running in a circle. For real tasks use a solver such as HiGHS, which is also behind `linprog` in SciPy."),
      heading("How long can it take?"),
      text("For each number of unknowns there are artificial examples with 2^n corners in which a simple version of the simplex method visits all of them. In practice it is fast. An explanation is known: such bad examples are extremely fragile. If you change the numbers by tiny random amounts, the expected time becomes small. Interior-point methods are fast in theory, too, also for the worst case."),
    ],
    check: {
      question: "You want to describe the shortest path from s to t with the limits d[v] <= d[u] + w and d[s] = 0. What is the goal?",
      options: ["Minimise d[t]", "Maximise d[t]", "Minimise the sum of all weights", "Any value, because d[t] is fixed by the limits"],
      answer: 1,
      why: "The limits only bound d[t] from above. The largest allowed value is exactly the shortest distance.",
    },
  },
  {
    slug: "duality-certificates",
    title: "Duality: a proof that nothing better exists",
    summary: "Build the mirror problem yourself, use it as a short proof of the best value, and find the same idea in flows.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A solver says: \"The best plan earns 24.\" Why should you believe it? You can check that the plan is allowed and earns 24. But how do you check that no plan earns 25? There are endlessly many plans. Duality gives a proof of one line."),
      heading("Mixing the limits"),
      text("A joiner makes tables (x) and shelves (y). A table earns 4, a shelf 3."),
      code("By hand: the question", `
maximise   4x + 3y
wood:      2x +  y <= 10
hours:      x +  y <= 7
screws:     x      <= 4
x and y are at least 0`),
      text("Let us look for an upper limit of the income, without searching for plans. Take 3 times the limit for hours: 3x + 3y <= 21. That is not enough, since we need at least 4x."),
      text("Take 4 times the limit for hours: 4x + 4y <= 28. The left side is at least 4x + 3y, because y is not negative. So no plan can earn more than 28."),
      text("Better: wood plus 2 times hours. The left side is 2x + y + 2x + 2y = 4x + 3y, exactly our goal. The right side is 10 + 14 = 24. So no plan can earn more than 24."),
      text("And the plan x = 3, y = 4 earns 12 + 12 = 24. Both numbers meet. So both are the best possible, and we have proved it."),
      heading("The mirror problem"),
      text("We looked for multipliers u, v, w, one for each limit. They must not be negative, otherwise \"at most\" would turn round. The mixture must be at least as large as the goal in each column. And we want its right side as small as possible."),
      code("By hand: the dual question", `
minimise   10u + 7v + 4w
tables:    2u +  v +  w >= 4
shelves:    u +  v      >= 3
u, v and w are at least 0`),
      text("This is again a linear program, called the dual. The first one is called the primal. Rows have become columns, \"at most\" has become \"at least\", and the largest value has become the smallest. The dual of the dual is the first question again."),
      heading("The simple half: every mixture is a limit"),
      text("For each allowed plan and each allowed set of multipliers: income <= mixture of the right sides."),
      text("The proof reads one line from left to right. The income is 4x + 3y. That is at most (2u + v + w) * x + (u + v) * y, because x and y are not negative. Sort this sum by u, v and w instead: (2x + y) * u + (x + y) * v + x * w. That is at most 10u + 7v + 4w, because the plan keeps its limits."),
      text("This is called weak duality. You know the pattern already: each flow is at most as large as each cut."),
      heading("The surprising half: they always meet"),
      text("If the primal has a best value, the dual has one, too, and the two values are equal. The proof is the simplex method itself. When it stops, the last row contains the multipliers. They are never negative, since this is the condition for stopping. And their mixture gives exactly the value that was reached."),
      text("Three other cases are possible. If one of the two grows without end, the other one cannot be fulfilled, because each allowed solution of it would be a limit. And in rare cases both are impossible."),
      heading("Which limits matter"),
      text("Look at the solution: x = 3, y = 4 with u = 1, v = 2, w = 0. Wood 6 + 4 = 10 is used up, hours 7 are used up, but only 3 of 4 screws are used."),
      text("The rule is called complementary slackness. For each limit, either it is completely used, or its multiplier is 0. And for each product, either it is not made, or its line in the dual holds exactly. Otherwise one of the two \"at most\" steps in the proof would lose something, and the values could not meet."),
      text("This also explains the multipliers as prices. One more unit of wood is worth 1, one more hour is worth 2, and one more screw is worth nothing, because screws are left over. These prices hold for small changes."),
      text("Suppose that a new product, a stool, needs 1 wood, 1 hour and 1 screw and earns 2.50. Do not compute everything again. Its material is worth 1 + 2 + 0 = 3. So it is not worth making."),
      code("Check a proof of the best value", `
def is_best(A, b, goal, plan, prices):
    """maximise goal*x with A x <= b, x >= 0"""
    def dot(p, q):
        return sum(s * t for s, t in zip(p, q))
    columns = list(zip(*A))
    allowed = min(plan) >= 0 and all(dot(row, plan) <= r for row, r in zip(A, b))
    covers = min(prices) >= 0 and all(dot(col, prices) >= g for col, g in zip(columns, goal))
    return allowed and covers and dot(goal, plan) == dot(b, prices)

A, b, goal = [[2, 1], [1, 1], [1, 0]], [10, 7, 4], [4, 3]
print(is_best(A, b, goal, [3, 4], [1, 2, 0]))
print(is_best(A, b, goal, [4, 2], [1, 2, 0]))
print(is_best(A, b, goal, [3, 4], [0, 4, 0]))`),
      code("Output", `
True
False
False`),
      text("The checker is much simpler than any solver. So you may use a complicated or even a doubtful solver, and still be sure of the result. Remember this idea: ask for an answer together with a short proof."),
      heading("A proof that nothing is allowed"),
      text("The same mixing shows contradictions. Take x + y <= 3 and -x - y <= -5. Add them: 0 <= -2. That is impossible, so no plan exists."),
      text("A theorem says that this always works. If a set of linear limits cannot be fulfilled, there is a mixture with multipliers of at least 0 that reads \"0 is at most a negative number\". In the lesson on schedules, the negative circle was such a mixture."),
      heading("Old friends in the mirror"),
      list(
        "Maximum flow: the dual is the smallest cut. The multiplier of an edge is 1 if it crosses the cut, otherwise 0.",
        "Shortest path as \"pull the nodes apart\": the dual chooses edges, and it is the path itself, with multiplier 1 on each edge used.",
        "Two players choose secretly, and one wins what the other loses. The best mixed strategies of both are a primal and a dual. So they have the same value, and it does not matter who has to announce the strategy first.",
      ),
      heading("Whole numbers leave a gap"),
      text("For whole numbers, the easy half remains true, but the values need not meet. Take three nodes that are all joined, a triangle. How many edges can you choose that share no node? One. How many nodes do you need to touch all three edges? Two."),
      text("As linear programs, both have the value 1.5: take half of each edge, or half of each node. In a row: 1 <= 1.5 <= 2. For graphs with two sides, such as workers and jobs, there is no gap."),
      text("A gap is a nuisance, but the middle value is still useful: it is easy to compute and lies between the two. This is how the last lesson of this course proves that a quick answer is not too bad."),
    ],
    check: {
      question: "Somebody gives you an allowed plan with value 50 and allowed multipliers with the mixture 54. What do you know?",
      options: ["The plan is the best", "The multipliers must be wrong", "The best value lies between 50 and 54", "The limits contradict each other"],
      answer: 2,
      why: "Each plan is a lower limit for the best value, and each allowed mixture is an upper limit.",
    },
  },
  {
    slug: "fourier-from-the-inside",
    title: "The Fourier transform without recursion",
    summary: "Prove why values and coefficients can be exchanged, why the way back is almost the same, and turn it into loops.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The fast Fourier transform, FFT for short, turns the coefficients of a polynomial into its values at special points, and back. You may know the recursive program. This lesson answers three open questions. Why do n values fix the polynomial? Why is the way back nearly the same program? And how do real libraries avoid the recursion?"),
      heading("Why n values are enough"),
      text("A polynomial such as 2 + 3x + x^2 has the degree 2, its highest power, and 3 coefficients. Claim: two different polynomials with n coefficients cannot agree at n different points."),
      text("Suppose that they did. Then their difference is 0 at n points. A polynomial that is 0 at the point p can be divided by (x - p). So the difference can be divided by n such factors, and it would have a degree of at least n. But its degree is at most n - 1. So the difference is 0 everywhere, and the two are the same."),
      text("So we may move freely between two descriptions: n coefficients or n values. Adding is easy in both. Multiplying is easy only with values."),
      note("The product of two polynomials with n coefficients has 2n - 1 coefficients. So take values at 2n - 1 points or more, already for the factors. Too few points is the most frequent mistake."),
      heading("The special points"),
      text("A complex number is a point in a plane. The number i lies one step above 0, and i * i = -1. Multiplying two points on the circle of radius 1 adds their angles."),
      text("Divide the full circle into n equal steps. Let w be the first point after 1. Then the points are 1, w, w^2, ..., w^(n-1), and w^n = 1 again. For n = 4 we have w = i, and the points are 1, i, -1, -i."),
      text("Two facts are needed."),
      list(
        "Halving: w^(k + n/2) = -w^k. Half a circle further is the opposite point. So the squares of the n points are only n/2 different points.",
        "Sum: for each k that is not a multiple of n, the sum 1 + w^k + w^(2k) + ... + w^((n-1)k) is 0.",
      ),
      text("Why is the sum 0? Call it S. Multiply S by w^k. Each part moves to the next, and the last one becomes w^(nk) = 1, the first. So S * w^k = S. Since w^k is not 1, S must be 0. In the picture, equal arrows in all directions cancel."),
      heading("Why the way back works"),
      text("Let a0, a1, ..., be the coefficients, and y_k = the sum of a_j * w^(kj) the values. Now transform the values again, with the points running backwards, w^(-1) instead of w. For the place m we get the sum over k of y_k * w^(-km)."),
      text("Put in y_k. The coefficient a_j is then multiplied by the sum over k of w^(k(j-m)). By the fact about sums, this is 0 for all j other than m, and n for j = m. So the result is n * a_m."),
      text("So the way back is the same program with the angles reversed, and at the end each number is divided by n. No system of equations is needed."),
      heading("The butterfly"),
      text("The heart of the FFT is a small step. From the even coefficients we have the value e, from the odd ones the value o. Then"),
      code("By hand: one butterfly", `
t = w^k * o
value at the point w^k          = e + t
value at the opposite point     = e - t`),
      text("One multiplication serves two results. In a drawing, the crossing arrows look like the wings of a butterfly."),
      text("The recursion does nothing with the data on its way down. It only sorts: even places to the left, odd places to the right, then the same in each half. All the arithmetic happens on the way up. So we can sort once at the beginning, and then do the way up with loops."),
      heading("The order of the leaves"),
      text("For 8 values the order at the bottom is 0, 4, 2, 6, 1, 5, 3, 7. There is a rule in it. Write the numbers with three bits: 000, 100, 010, 110, 001, 101, 011, 111. Now read each from right to left: 000, 001, 010, 011 and so on, simply 0 to 7."),
      text("It has to be so. The first division looks at the last bit, even or odd. The second one looks at the bit before it. So place and number are mirror images in their bits. This is called bit reversal. Doing it twice brings everything back, so exchanging pairs is enough, and no second array is needed."),
      code("An FFT in loops", `
from cmath import exp, pi

def fft(a, back=False):
    n = len(a)                                  # a power of two
    a, bits = list(a), n.bit_length() - 1
    for i in range(n):
        j = int(format(i, "0" + str(bits) + "b")[::-1], 2) if bits else 0
        if i < j:
            a[i], a[j] = a[j], a[i]
    size = 2
    while size <= n:                            # lg n rounds
        half = size // 2
        turn = [exp((-1 if back else 1) * 2j * pi * k / size) for k in range(half)]
        for start in range(0, n, size):
            for k in range(half):               # one butterfly
                e, t = a[start + k], turn[k] * a[start + k + half]
                a[start + k], a[start + k + half] = e + t, e - t
        size *= 2
    return [v / n for v in a] if back else a

def multiply(p, q):
    n = 1
    while n < len(p) + len(q) - 1:
        n *= 2
    P = fft(p + [0] * (n - len(p)))
    Q = fft(q + [0] * (n - len(q)))
    product = fft([x * y for x, y in zip(P, Q)], back=True)
    return [round(v.real) for v in product[:len(p) + len(q) - 1]]

def show(values):
    return [(round(v.real), round(v.imag)) for v in values]

print(show(fft([5, 1, 2, 4])))
print(multiply([1, 2, 3], [4, 0, 5]))`),
      code("Output", `
[(12, 0), (3, -3), (2, 0), (3, 3)]
[4, 8, 17, 10, 15]`),
      text("Follow 5 1 2 4 by hand. Sorted: 5 2 1 4. Round one, pairs: 5 + 2 = 7, 5 - 2 = 3, 1 + 4 = 5, 1 - 4 = -3. Round two: 7 + 5 = 12 and 7 - 5 = 2 for the points 1 and -1. For i and -i: 3 + i * (-3) and 3 - i * (-3). In the right order this is 12, 3 - 3i, 2, 3 + 3i."),
      text("There are lg n rounds with n/2 butterflies each. For a million values, these are 20 rounds. The slow way, each point for itself, needs a million times a million products."),
      heading("All butterflies of a round at once"),
      text("Within one round, no butterfly needs the result of another. So n/2 small workers could do a round in one step, and the whole transform takes only lg n steps. That is why FFT is built as a circuit and runs well on graphics cards."),
      heading("What happens with too few points"),
      text("If you multiply with only n points where more are needed, the result is not random. The coefficient of x^n is added to that of x^0, the next one to x^1, and so on, because w^n = 1. The polynomial wraps round like the hours of a clock. This is called a cyclic convolution."),
      text("Sometimes this is exactly what you want, for example for a signal that repeats. Otherwise, fill up with zeros."),
      heading("Pictures"),
      text("For a picture, transform each row, then each column of the result. The order of the two does not matter. A blur of a large picture becomes: transform picture and blur pattern, multiply point by point, and transform back."),
    ],
    check: {
      question: "You transform the values again with reversed angles. Why does each result have to be divided by n?",
      options: ["Because of rounding errors", "Because half of the points are negative", "To make the numbers real again", "Each coefficient is found n times, once from each of the n points, while all others cancel"],
      answer: 3,
      why: "The sum over all points of w^(k(j-m)) is n for j = m and 0 for every other j.",
    },
  },
  {
    slug: "exact-products-and-counting",
    title: "Counting with polynomials, exactly",
    summary: "Replace complex numbers by remainders, count sums, and find patterns with gaps, all with one fast product.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Multiplying polynomials sounds like school algebra. In truth, it is a machine for counting pairs. This lesson first makes the fast product exact and then uses it for questions that do not look like algebra."),
      heading("Remainders instead of a circle"),
      text("The transform needs numbers w whose powers return to 1 after exactly n steps, with w^(n/2) = -1. On the complex circle such numbers exist, but the computer rounds them. Among remainders they exist as well, and there everything is a whole number."),
      text("Take the remainders modulo 17, so after each step only the remainder of the division by 17 is kept. The powers of 9 are 9, 13, 15, 16, 8, 4, 2, 1. After eight steps we are back at 1. After four steps we are at 16, and this is the same as -1 modulo 17. So 9 can play the role of w for n = 8."),
      text("Such a w exists if the modulus p is a prime and n divides p - 1. Then there is a number g whose powers run through all remainders except 0, and w = g^((p-1)/n) has the right length."),
      text("A popular choice is p = 998244353. It is a prime, and p - 1 = 119 * 2^23. So all lengths up to 2^23, more than 8 million, are possible. One can use g = 3."),
      note("The results are correct modulo p. If the true numbers can be p or larger, you get only their remainders. Estimate the largest possible coefficient first: number of terms times largest value times largest value."),
      code("A fast exact product with remainders", `
P = 998244353

def transform(a, w):
    """values of the polynomial a at 1, w, w^2, ... modulo P"""
    n = len(a)
    if n == 1:
        return a
    even = transform(a[0::2], w * w % P)
    odd = transform(a[1::2], w * w % P)
    out, x = [0] * n, 1
    for k in range(n // 2):
        t = x * odd[k] % P
        out[k], out[k + n // 2] = (even[k] + t) % P, (even[k] - t) % P
        x = x * w % P
    return out

def multiply(p, q):
    size, n = len(p) + len(q) - 1, 1
    while n < size:
        n *= 2
    w = pow(3, (P - 1) // n, P)
    A = transform(p + [0] * (n - len(p)), w)
    B = transform(q + [0] * (n - len(q)), w)
    C = transform([a * b % P for a, b in zip(A, B)], pow(w, -1, P))
    shrink = pow(n, -1, P)                       # instead of dividing by n
    return [c * shrink % P for c in C[:size]]

print(multiply([1, 2, 3], [4, 0, 5]))`),
      code("Output", `
[4, 8, 17, 10, 15]`),
      text("`pow(w, -1, P)` is Python's way to find the number that gives 1 when multiplied by w. A later lesson shows how it is found. Dividing by n becomes multiplying by such a number."),
      text("The proof of the lesson before used only that w^n = 1, that w^k is not 1 before, and that we may divide. All this is true for remainders modulo a prime. So nothing new needs to be proved."),
      heading("How often does each sum occur?"),
      text("Set A contains the prices 1, 3, 4. Set B contains 2, 3, 5. Which sums can appear if you take one from each, and in how many ways?"),
      text("Write A as a polynomial with a 1 at each member: x + x^3 + x^4. And B as x^2 + x^3 + x^5. Multiply: x^a * x^b = x^(a+b). So each pair adds 1 at the place of its sum. The coefficient of x^6 says in how many ways 6 can be made."),
      code("Count the sums", `
def sums(A, B):
    top = max(A + B) + 1
    a, b = [0] * top, [0] * top
    for v in A:
        a[v] += 1
    for v in B:
        b[v] += 1
    return {s: ways for s, ways in enumerate(multiply(a, b)) if ways}

print(sums([1, 3, 4], [2, 3, 5]))`),
      code("Output", `
{3: 1, 4: 1, 5: 1, 6: 3, 7: 1, 8: 1, 9: 1}`),
      text("The sum 6 can be made in three ways: 1 + 5, 3 + 3 and 4 + 2. The time depends on the largest value M, about M * lg M. For a million numbers up to a million, comparing all pairs would need 10^12 steps. This way needs some tens of millions."),
      text("Dice work in the same way. Two dice are the square of x + x^2 + ... + x^6. Ten dice are the tenth power."),
      heading("Finding a pattern with a hole"),
      text("Search the pattern \"t?st\" in a text, where the question mark fits any letter. The clever methods for exact words fail here, because a gap fits different letters at different times."),
      text("Use numbers for the letters and 0 for the gap. For one position, add up over all letters of the pattern: p * (p - t)^2, where p is the pattern letter and t the text letter. Each part is 0 if the letters are equal or if p is 0. Otherwise it is positive. So the whole sum is 0 exactly where the pattern fits."),
      text("Multiply it out: p^3 - 2 * p^2 * t + p * t^2. The first part is the same for all positions. The other two are sums of products at a fixed shift. If you turn the pattern round, the places add up to a constant, and such a sum is one coefficient of a polynomial product. So two products answer the question for all positions together."),
      code("Search with gaps", `
def find(text, pattern):
    t = [ord(c) - 96 for c in text]                       # a = 1, b = 2, ...
    p = [0 if c == "?" else ord(c) - 96 for c in reversed(pattern)]
    m = len(p)
    first = multiply([v * v for v in p], t)
    second = multiply(p, [v * v for v in t])
    cubes = sum(v ** 3 for v in p)
    return [i for i in range(len(t) - m + 1)
            if (cubes - 2 * first[i + m - 1] + second[i + m - 1]) % P == 0]

print(find("thetasttestandtosttsst", "t?st"))`),
      code("Output", `
[3, 7, 14, 18]`),
      text("Is the remainder dangerous here? With letters up to 26, each part is at most 26 * 25^2 = 16,250. So up to about 60,000 pattern letters the sum stays below P, and the remainder is 0 only for a true 0."),
      text("The time is n * lg n for a text of n letters, however long the pattern is. Simple comparing needs n * m."),
      heading("Large whole numbers"),
      text("The number 4,321 is the polynomial 1 + 2x + 3x^2 + 4x^3 at x = 10. So multiplying long numbers is multiplying polynomials, plus the carries at the end. To save time, one puts several digits into each coefficient, and watches the largest possible coefficient."),
      heading("A product with only one new row"),
      text("Some tables have equal numbers along each diagonal from upper left to lower right. Each entry depends only on row minus column. Such a table is called a Toeplitz matrix. It looks as if a product with a list needs n^2 steps. But it is again a sum of products at a fixed shift, so one polynomial product with n * lg n steps does it. Smoothing a series of measurements with fixed weights is such a product."),
    ],
    check: {
      question: "You count the sums of two lists with 3 million elements each, all values equal to 1. Why does the program above give a wrong number of ways for the sum 2?",
      options: ["The transform works only for different values", "The true number is 9 * 10^12, and the program returns only its remainder modulo P", "The sum 2 is too small", "The lists are not a power of two long"],
      answer: 1,
      why: "Exact with remainders means exact modulo P. Use two primes and join the results, or a larger prime.",
    },
  },
  {
    slug: "equations-on-a-clock",
    title: "Solving equations with remainders",
    summary: "Extend Euclid's method, solve a * x = b on a clock, and rebuild a number from its remainders.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Two numbers are called equal modulo n if they have the same remainder when divided by n. On a clock with 12 hours, 15 and 3 are the same. We write 15 = 3 (mod 12). Adding and multiplying work as usual. This lesson is about the difficult part: dividing, or solving a * x = b (mod n)."),
      heading("The smallest mixture"),
      text("Take two numbers, 30 and 21. Which numbers can you make as 30x + 21y, if x and y may also be negative? For example 30 - 21 = 9, or 3 * 21 - 2 * 30 = 3."),
      text("Theorem: the smallest positive number that you can make is the greatest common divisor, gcd for short. Here it is 3."),
      text("Why? Let s be the smallest positive mixture. Divide 30 by s. The remainder is 30 minus some multiple of s, so it is again a mixture. It is smaller than s. As s is the smallest positive one, the remainder must be 0. So s divides 30, and in the same way 21. So s is a common divisor."),
      text("And each common divisor of 30 and 21 divides every mixture, so also s. Therefore no common divisor is larger than s."),
      text("This little theorem has a famous consequence. If a prime p divides a * b, but not a, then it divides b. The gcd of p and a is 1, so 1 = p*x + a*y. Multiply by b: b = p*b*x + a*b*y. Both parts can be divided by p, and so can b. From this follows that each number can be written as a product of primes in only one way."),
      heading("Euclid with a notebook"),
      text("Euclid's method replaces (a, b) by (b, a mod b) until b is 0. To get x and y as well, go back upwards."),
      text("Suppose the smaller problem is solved: g = b * x1 + (a mod b) * y1. Now a mod b is a - q * b, where q is the whole part of a / b. Put it in and sort: g = a * y1 + b * (x1 - q * y1). So the new pair is (y1, x1 - q * y1)."),
      code("By hand: 30 and 21", `
 a   b   q   g   x   y
30  21   1   3  -2   3        30*(-2) + 21*3 = 3
21   9   2   3   1  -2        21*1 + 9*(-2) = 3
 9   3   3   3   0   1
 3   0       3   1   0        read from the bottom upwards`),
      heading("How many steps?"),
      text("Look at two steps: a becomes a mod b. If b is at most a/2, the remainder is below a/2. If b is larger, the remainder is a - b, also below a/2. So after two steps the number is less than half. For numbers with 1,000 bits there are at most about 2,000 steps."),
      text("The worst inputs are neighbours in the row 1, 1, 2, 3, 5, 8, 13, 21, ..., the Fibonacci numbers. There each division has the quotient 1, and the numbers shrink as slowly as possible."),
      heading("Division on a clock"),
      text("We want x with a * x = b (mod n). This means a * x + n * y = b for some y. By the theorem, only multiples of g = gcd(a, n) can be made. So:"),
      list(
        "If g does not divide b, there is no solution.",
        "If g divides b, there are exactly g solutions between 0 and n - 1. They have the distance n/g from each other.",
      ),
      text("To find the first one, take g = a * x + n * y from Euclid and multiply by b/g. Why the distance n/g? If you add n/g to x, then a * x grows by a * n/g. This is a multiple of n, since a/g is a whole number."),
      text("If g is 1, there is exactly one solution for each b. For b = 1 it is called the inverse of a: the number by which you multiply instead of dividing."),
      code("Euclid, equations and remainders put together", `
def euclid(a, b):
    """g, x, y with a*x + b*y = g = gcd(a, b)"""
    if b == 0:
        return a, 1, 0
    g, x, y = euclid(b, a % b)
    return g, y, x - a // b * y

def solve(a, b, n):
    """all x from 0 to n-1 with a*x = b (mod n)"""
    g, x, _ = euclid(a, n)
    if b % g:
        return []
    first = x * (b // g) % (n // g)
    return [first + i * (n // g) for i in range(g)]

def join(r1, n1, r2, n2):
    """the x below lcm(n1, n2) with remainders r1 and r2, and that lcm"""
    g, p, _ = euclid(n1, n2)
    if (r2 - r1) % g:
        return None
    step = (r2 - r1) // g * p % (n2 // g)
    return r1 + n1 * step, n1 // g * n2

print(euclid(30, 21))
print(solve(6, 9, 15), solve(6, 8, 15), solve(7, 1, 26))
print(join(3, 5, 4, 7), join(5, 6, 3, 10), join(1, 4, 2, 6))`),
      code("Output", `
(3, -2, 3)
[4, 9, 14] [] [15]
(18, 35) (23, 30) None`),
      text("Check the first equation: 6 * 4 = 24 = 9, 6 * 9 = 54 = 9 and 6 * 14 = 84 = 9, always modulo 15. The second has no solution, because 3 does not divide 8. The third says that 15 is the inverse of 7 modulo 26: 105 = 4 * 26 + 1."),
      note("Never cancel a factor without care. From 6 * 4 = 6 * 9 (mod 15) does not follow 4 = 9 (mod 15). You may cancel only a factor that has no common divisor with n."),
      heading("A number from its remainders"),
      text("You know that x has the remainder 3 for 5 and the remainder 4 for 7. What is x? Write x = 3 + 5 * s. Then 5 * s = 1 (mod 7) must hold, and s = 3. So x = 18. All other solutions have a distance of 35."),
      text("If the two moduli have no common divisor, there is always exactly one solution below their product. This is the Chinese remainder theorem. The proof by counting is short. There are 5 * 7 = 35 numbers below 35, and there are 35 pairs of remainders. No pair can occur twice, because the difference of the two numbers would be divisible by 5 and by 7, so by 35. So each pair occurs exactly once."),
      text("If there is a common divisor, both remainders must agree on it. The remainders 1 for 4 and 2 for 6 contradict each other: the first says odd, the second even."),
      heading("Why this is so useful"),
      text("The theorem says: calculating modulo 35 is the same as calculating modulo 5 and modulo 7 at once, side by side. The pair for a sum is the sum of the pairs, and the same is true for products."),
      list(
        "A computation with huge numbers can be divided into several with small remainders. Each runs independently, and only at the end one joins them. The fast exact product of the last lesson does this when one modulus is too small.",
        "A statement about a modulus n = p * q can be proved for p and for q alone. The next lesson uses this for the proof of RSA.",
        "Events with periods: one bus comes every 12 minutes, starting at minute 5, another every 20 minutes, starting at minute 9. Do they ever meet? The gcd is 4, and 5 and 9 have the same remainder for 4. So yes, first at minute 29.",
      ),
    ],
    check: {
      question: "How many solutions between 0 and 19 has 8 * x = 12 (mod 20)?",
      options: ["None", "One", "Four", "Eight"],
      answer: 2,
      why: "gcd(8, 20) = 4 divides 12, so there are 4 solutions with distance 5: 4, 9, 14 and 19.",
    },
  },
  {
    slug: "rsa-proved",
    title: "RSA: the proof, and why the bare formula is unsafe",
    summary: "Follow the proof from powers on a clock to RSA, calculate with small numbers, and see what real systems add.",
    level: "advanced",
    minutes: 12,
    body: [
      text("RSA is a method with two keys. Everybody may know the public key and lock a message with it. Only the owner of the private key can open it. This lesson proves that opening really gives the message back. Then it shows why the formula alone protects nobody."),
      note("The code in this lesson is for learning only. Never use self-written RSA for real data. Use a tested library and its high-level functions, such as TLS or an audited cryptography library."),
      heading("Powers go round in circles"),
      text("Look at the powers of 3 modulo 7: 3, 2, 6, 4, 5, 1, and then again 3, 2, ... There are only finitely many remainders, so the row must repeat. The number of steps until 1 is called the order of 3. Here it is 6. The powers of 2 are 2, 4, 1, so 2 has the order 3."),
      text("Theorem of Fermat: if p is a prime and p does not divide a, then a^(p-1) = 1 (mod p)."),
      text("Proof: take the numbers 1, 2, ..., p-1 and multiply each by a. No two results are equal modulo p, since a can be cancelled, and none is 0. So the results are the same numbers in another order. Therefore both products are equal: a^(p-1) * (1 * 2 * ... * (p-1)) = 1 * 2 * ... * (p-1). Cancel the long product, which p does not divide. What stays is a^(p-1) = 1."),
      text("Example with a = 3 and p = 7: the results 3, 6, 2, 5, 1, 4 are the numbers 1 to 6 in another order."),
      heading("Fast powers"),
      text("For a^13 you do not need 12 multiplications. Read 13 in binary, 1101, from the left. For each digit, square. If the digit is 1, also multiply by a."),
      code("By hand: 3^13 modulo 7", `
digit 1    1*1 = 1      times 3 = 3
digit 1    3*3 = 2      times 3 = 6
digit 0    6*6 = 1
digit 1    1*1 = 1      times 3 = 3`),
      text("An exponent with 2,000 bits needs at most 4,000 multiplications instead of 2^2000. After each step only the remainder is kept, so the numbers stay small. In Python this is `pow(a, k, n)`."),
      heading("The keys"),
      steps(
        "Choose two different large primes p and q at random, and multiply them: n = p * q.",
        "Compute f = (p - 1) * (q - 1).",
        "Choose e with gcd(e, f) = 1. A usual choice is 65537.",
        "Find d with e * d = 1 (mod f), using Euclid's extended method.",
      ),
      text("The public key is (e, n). The private key is d. The primes and f must stay secret, too. A message is a number M from 0 to n - 1. Locking is C = M^e mod n. Opening is C^d mod n."),
      text("With small numbers: p = 89 and q = 107 give n = 9523 and f = 88 * 106 = 9328. Take e = 5. Then d = 5597, because 5 * 5597 = 27985 = 3 * 9328 + 1."),
      heading("Why opening gives the message back"),
      text("We must show that M^(e*d) = M (mod n). By the choice of d, e * d = 1 + k * (p-1) * (q-1) for some whole number k."),
      text("First look only at p. If p does not divide M, then M^(e*d) = M * (M^(p-1))^(k(q-1)) = M * 1 = M (mod p), by Fermat. If p divides M, both sides are 0 modulo p. So the statement holds for each M."),
      text("In the same way it holds modulo q. So the difference M^(e*d) - M can be divided by p and by q. As these are different primes, it can be divided by n. This is the proof."),
      text("The order of the two exponents does not matter. So the owner can also use d first, and everybody can check with e. This is the base of digital signatures."),
      code("A toy, only to see the numbers", `
def toy_keys(p, q, e):
    f = (p - 1) * (q - 1)
    return e, pow(e, -1, f), p * q

e, d, n = toy_keys(89, 107, 5)
print("public", (e, n), "private", d)
locked = pow(1234, e, n)
print(locked, pow(locked, d, n))

# Trouble 1: a small message with a small exponent
print(pow(6, e, n), 6 ** 5)
# Trouble 2: locked messages can be multiplied without any key
a, b = pow(20, e, n), pow(31, e, n)
print(pow(a * b % n, d, n), 20 * 31)`),
      code("Output", `
public (5, 9523) private 5597
1525 1234
7776 7776
620 620`),
      heading("Why the bare formula is not safe"),
      text("The proof says that opening works. It says nothing about safety. Several things go wrong with the bare formula."),
      list(
        "Small messages. 6^5 = 7776 is smaller than n, so the remainder does nothing. Anybody can take the ordinary fifth root and read the message.",
        "No chance involved. The same message always gives the same locked number. If only \"yes\" or \"no\" is possible, a stranger locks both with the public key and compares.",
        "Multiplication. The product of two locked messages is the locked product. A stranger can so change a message in a planned way, without reading it. The same holds for signatures.",
      ),
      text("The protection is padding: before locking, the message is mixed with fresh random bits and a fixed structure, in a way that fills the whole length. After opening, the structure is checked. The usual schemes are OAEP for encryption and PSS for signatures. For signatures, one never signs the message itself but its hash."),
      text("RSA is also slow. So in practice it does not lock the data at all. One agrees on a fresh key for a fast cipher such as AES, and that cipher locks the data. In TLS 1.3, RSA is used only for signatures. The key is agreed in another way."),
      heading("How safe is the number n?"),
      text("Whoever finds p and q can compute f and then d. No fast method for finding the factors of a large n on normal computers is known in public. But there is no proof that none exists."),
      list(
        "The largest general numbers of this kind that have been factored in public have about 900 bits, as of late 2026. So 512 bits are worthless, and 1024 bits are too few.",
        "Use at least 2048 bits, better 3072 for new keys.",
        "A large quantum computer could find the factors quickly. Such a machine does not exist yet. But data recorded today could be opened later. So the standards are moving to new methods. The plan of the American standards office NIST advises against 2048 bits after 2030 and gives up RSA completely after 2035.",
      ),
      text("Two mistakes with the primes have broken real keys. If two keys share a prime by accident, because the random numbers were poor, the gcd of the two values n shows it at once. And if p and q are very close to each other, both lie near the square root of n and are found quickly."),
      note("Knowing d is as good as knowing the factors. If a private key has leaked, it is not enough to choose a new e and d for the same n. Make completely new primes."),
    ],
    check: {
      question: "Where does the proof of RSA use that p is a prime?",
      options: ["For the fast computation of powers", "So that n becomes large", "In M^(p-1) = 1 (mod p), which holds for every M that p does not divide", "For the choice of e"],
      answer: 2,
      why: "This is Fermat's theorem. Its proof cancels the numbers 1 to p-1, and that is allowed because p is a prime.",
    },
  },
  {
    slug: "primes-by-witnesses",
    title: "Primes by witnesses, factors by luck",
    summary: "Test huge numbers for being prime, prove the error bound, and find factors with a walk that ends in a circle.",
    level: "advanced",
    minutes: 12,
    body: [
      text("RSA needs primes with hundreds of digits. Trying all divisors is hopeless at that size. This lesson shows how to be almost certain without finding any divisor. Then it turns the question round: how to find a divisor faster than by trying."),
      heading("Are there enough primes?"),
      text("Near a number n, about one in ln n numbers is a prime. ln n is the natural logarithm. For a number with 1,024 bits it is about 710. If you try only odd numbers, about 355 random tries are expected until you hit a prime. So choosing at random and testing works, if the test is fast."),
      heading("A first test and its trap"),
      text("Fermat's theorem says: if n is a prime, then a^(n-1) = 1 (mod n) for each a from 1 to n-1. Turned round: if the result is not 1, n is surely not a prime. The number a is then a witness against n. We learn nothing about the divisors, only that they exist."),
      text("But if the result is 1, n may still be composite, which means not a prime. For a = 2, the smallest such liar is 341 = 11 * 31."),
      text("Could we just try many values of a? Mostly yes. But there are composite numbers for which every a without a common divisor gives 1. They are called Carmichael numbers. The smallest is 561 = 3 * 11 * 17. The reason: 2, 10 and 16 all divide 560, so Fermat's theorem works for each of the three primes at once."),
      heading("A second witness: strange roots of 1"),
      text("Which numbers have the square 1? Modulo a prime p only 1 and -1. For x^2 - 1 = (x - 1) * (x + 1) must be divisible by p, and then p divides one of the two factors."),
      text("Modulo a composite number there may be more. Modulo 35, 6 * 6 = 36 = 1. So 6 is a strange root, and it proves that 35 is composite. It even helps with the factors: the gcd of 6 - 1 and 35 is 5."),
      text("The test of Miller and Rabin uses both ideas. Write n - 1 = 2^t * u with u odd. Compute x = a^u, and then square it t times. The last value is a^(n-1)."),
      list(
        "If the last value is not 1, a is a witness.",
        "If a 1 appears, look at the number just before the first 1. If it is not -1, it is a strange root, and a is a witness.",
      ),
      code("By hand: 561 with a = 7, where 560 = 16 * 35", `
7^35 = 241      square: 298      square: 166      square: 67      square: 1`),
      text("Before the 1 stands 67, and this is not -1, which would be 560. So 7 is a witness: 561 is composite, although 7^560 = 1. And gcd(67 - 1, 561) = 33 is a divisor."),
      heading("How sure is it?"),
      text("If n is a prime, there is never a witness. If n is composite and odd, at least half of all numbers a are witnesses. In truth it is at least three quarters, but half is easier to see."),
      text("The idea of the proof: for a Carmichael number or any other composite n, one can name a condition that all liars fulfil, but not all numbers without a common divisor. If two numbers fulfil it, their product does, too. Such a closed set is called a subgroup."),
      text("A subgroup cuts the whole group into parts of equal size, so its size divides the size of the whole. If it is not everything, it is at most half. So at most half of the numbers lie."),
      text("With s independent random values of a, a composite number passes with a probability of at most 1/4^s. With 40 rounds that is less than an error of the hardware."),
      note("Choose the values of a at random if somebody else gives you the number. For fixed known values, one can build composite numbers that pass. For numbers below 2^64, the first twelve primes as a are proved to be enough."),
      text("A method that is always right and fast in theory has been known since 2002. In practice it is much slower, so everybody uses the test with witnesses."),
      heading("Finding a divisor by a random walk"),
      text("Trying divisors up to the square root costs sqrt(n) steps. The rho method of Pollard needs only about sqrt(p) steps, where p is the smallest prime factor. As p is at most sqrt(n), this is at most about the fourth root of n. And it needs almost no memory."),
      text("Start with some x and repeat x = x^2 + c (mod n). The values jump about as if by chance. Look at them modulo the unknown p. There are only p possible remainders. As with birthdays, a remainder is repeated after about sqrt(p) steps. From there on, the walk modulo p goes in a circle. A drawing of it looks like the Greek letter rho: a tail and a circle."),
      text("We do not know p, but we can feel the repetition. If two values x and y are equal modulo p, p divides x - y. So gcd(x - y, n) is larger than 1. That is a divisor of n."),
      text("Which pairs should we compare? Let one walker take one step and a second one two steps each time. Inside the circle, the fast one catches the slow one."),
      code("Test and factor", `
from math import gcd
from random import randrange

def is_prime(n, rounds=40):
    if n < 4:
        return n > 1
    if n % 2 == 0:
        return False
    u, t = n - 1, 0
    while u % 2 == 0:
        u, t = u // 2, t + 1
    for _ in range(rounds):
        x = pow(randrange(2, n - 1), u, n)
        for _ in range(t):
            y = x * x % n
            if y == 1 and x not in (1, n - 1):
                return False                    # a strange root of 1
            x = y
        if x != 1:
            return False                        # Fermat is violated
    return True

def divisor(n):
    """a proper divisor of a composite n"""
    if n % 2 == 0:
        return 2
    while True:
        c, slow = randrange(1, n), randrange(n)
        fast, g = slow, 1
        while g == 1:
            slow = (slow * slow + c) % n
            fast = (fast * fast + c) % n
            fast = (fast * fast + c) % n
            g = gcd(slow - fast, n)
        if g != n:
            return g                            # otherwise try another walk

def factors(n):
    if n == 1:
        return []
    if is_prime(n):
        return [n]
    d = divisor(n)
    return sorted(factors(d) + factors(n // d))

print(is_prime(561), is_prime(2**127 - 1), is_prime(2**127 + 1))
print(factors(1000000016000000063))
print(factors(2**64 + 1))`),
      code("Output", `
False True False
[1000000007, 1000000009]
[274177, 67280421310721]`),
      text("The first number to factor has two primes near a thousand million. Trial division would need about 500 million odd divisors. The walk needs some tens of thousands of steps."),
      text("If g is n itself, the walk closed its circle modulo all primes at the same time. This says nothing, and we begin again with other numbers."),
      heading("What this means for RSA"),
      text("The time of the rho method depends on the smallest prime factor. For a prime with 1,024 bits, the square root is 2^512, hopeless. For such numbers one uses the number field sieve, which is much better, but still far too slow for 2,048 bits. A cheap gcd with small primes first is useful in any case, because most random numbers have a small divisor."),
    ],
    check: {
      question: "The test says \"composite\" for a number. How sure is this?",
      options: ["As sure as 3 in 4", "Sure only after 40 rounds", "Absolutely sure, since a prime never has a witness", "It depends on the random numbers"],
      answer: 2,
      why: "Errors go in one direction only. \"Composite\" is proved, \"prime\" is only extremely probable.",
    },
  },
  {
    slug: "borders-and-fingerprints",
    title: "Borders, periods and fingerprints of texts",
    summary: "Prove why a search never needs to go back, read repetitions from one small table, and compare files from afar.",
    level: "advanced",
    minutes: 11,
    body: [
      text("You may know a program that searches a word in a text without ever going back in the text. Here we look at the table behind it. It says much more about a word than one expects. The second half shows how to compare long texts with one short number, and how large the risk is."),
      heading("Borders"),
      text("A border of a word is a part that stands at the beginning and at the end, but is not the whole word. The word \"abcab\" has the border \"ab\". The word \"aabaa\" has the borders \"aa\" and \"a\"."),
      text("For each beginning of the pattern we need the length of its longest border. Call this table `border`."),
      code("By hand: the table for abacabab", `
beginning   a   ab  aba  abac  abaca  abacab  abacaba  abacabab
border      0   0   1    0     1      2       3        2`),
      text("Why does the search need it? Suppose that the first q letters of the pattern fit at the current place, and the next letter does not. Each later place where the pattern can still begin must agree with the letters read so far. So the beginning of the pattern must equal the end of what was read. This is a border of the first q letters. The longest border gives the nearest possible place, and no place before it can fit."),
      text("If the longest border fails, too, take the next shorter one. Here is a small lemma: all borders of a word are its longest border, the longest border of that, and so on. For a shorter border stands at the beginning and at the end of the longer one. So one table is enough."),
      heading("The table finds itself"),
      text("The table can be built with the same trick, by searching the pattern in itself. A border of the first i+1 letters, without its last letter, is a border of the first i letters. So try to make the known border one longer. If the letter does not fit, go to the next shorter border."),
      code("The table and what it tells", `
def borders(p):
    table, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k > 0 and p[i] != p[k]:
            k = table[k - 1]                 # next shorter border
        if p[i] == p[k]:
            k += 1
        table[i] = k
    return table

def shortest_period(p):
    return len(p) - borders(p)[-1]

def is_rotation(a, b):
    """is b the word a, cut somewhere and put together the other way round?"""
    return len(a) == len(b) and (a == "" or max(borders(b + "\\0" + a + a)) == len(b))

print(borders("abacabab"))
for word in ("abcabcabc", "abcabcab", "abcd"):
    print(word, shortest_period(word))
print(is_rotation("waterfall", "fallwater"), is_rotation("waterfall", "fallwaret"))`),
      code("Output", `
[0, 0, 1, 0, 1, 2, 3, 2]
abcabcabc 3
abcabcab 3
abcd 4
True False`),
      text("Why is this fast, although there is a loop in a loop? Look at k. It grows by at most 1 for each letter. Each turn of the inner loop makes it smaller, and it is never below 0. So it cannot fall more often than it rose. The inner loop runs at most m times in total for a pattern with m letters."),
      heading("Periods"),
      text("A word has the period d if each letter equals the letter d places later. \"abcabcab\" has the period 3. A word of length m has the period d exactly if it has a border of length m - d: move the word by d places over itself, and the overlapping part must agree. That overlapping part is the border."),
      text("So the shortest period is m minus the longest border. If it divides m, the word is a shorter word repeated. \"abcabcabc\" is \"abc\" three times."),
      text("A rotation is a word cut into two parts that change places. All rotations of a are found inside a + a. So write b, then a sign that occurs nowhere, then a twice. If a border of the length of b appears in the table, b is a rotation. This tests rotations in linear time."),
      heading("The same as a machine"),
      text("If the text comes letter by letter with a strict time limit, the inner loop is a problem: one letter can sometimes cost many steps. Then compute all answers in advance."),
      text("The state q means: the longest beginning of the pattern that is also an end of the text read so far has the length q. For each state and each letter, the table says the next state. If the letter is the next one in the pattern, it is q + 1. Otherwise it is the same as from the state `border` of q, and that row is already finished. So each entry costs one step."),
      code("A finite automaton for one pattern", `
def automaton(p, letters):
    border, rows = [0] + borders(p), []
    for q in range(len(p) + 1):
        row = {}
        for c in letters:
            if q < len(p) and c == p[q]:
                row[c] = q + 1
            else:
                row[c] = rows[border[q]][c] if q > 0 else 0
        rows.append(row)
    return rows

def search(text, p):
    rows, q, found = automaton(p, set(text + p)), 0, []
    for i, c in enumerate(text):
        q = rows[q][c]                       # exactly one step per letter
        if q == len(p):
            found.append(i - len(p) + 1)
    return found

print(search("abacababacabab", "abacabab"))`),
      code("Output", `
[0, 6]`),
      text("The second match begins at place 6, inside the first one. The border \"ab\" of the pattern made this possible. The price of the machine is its table: number of states times number of letters."),
      heading("Fingerprints: compare without sending"),
      text("Two computers hold a file each, with a thousand million letters. Are the files equal? Sending the file costs much. A short fingerprint is enough, if it is chosen with chance."),
      text("Read the file as a polynomial: the letters are the coefficients. Choose a prime p that is much larger than the length n of the file, and a random number r below p. Both sides compute the value of their polynomial at r, modulo p, and compare the two numbers."),
      text("If the files are equal, the values are equal. If they differ, the difference is a polynomial that is not 0. It has a degree below n, and so it is 0 at fewer than n places. A random r hits such a place with a probability below n/p. With n = 10^9 and p near 2^61, this is less than 1 in 2 thousand million."),
      text("Read carefully what this says. The risk does not depend on the files. It holds for the worst pair of files, since r is chosen after the files are fixed."),
      note("If r is fixed and known, an attacker can build two different files with the same fingerprint. Choose r at random for each comparison and send it along. Against attackers who can choose files later, use a cryptographic hash such as SHA-256."),
      text("The search with a rolling hash is the same idea with a window. When the fingerprints agree, it compares the letters, so a false alarm costs time but gives no wrong answer. With random texts and a large p, false alarms are rare. With a fixed small p, somebody can prepare a text in which each place is a false alarm, and then the search is as slow as the simple one."),
    ],
    check: {
      question: "The word \"xyxyxyx\" has 7 letters. What are its longest border and its shortest period?",
      options: ["Border 3, period 4", "Border 5, period 2", "Border 7, period 0", "Border 1, period 6"],
      answer: 1,
      why: "\"xyxyx\" stands at the beginning and at the end. 7 - 5 = 2, and moving the word by 2 fits.",
    },
  },
  {
    slug: "geometry-with-proofs",
    title: "Geometry: sweeps, corners and the widest pair",
    summary: "Prove a sweep line right, see why outlines cannot be faster than sorting, and walk round a shape with two hands.",
    level: "advanced",
    minutes: 12,
    body: [
      text("You may know the turn test: for three points A, B, C it says whether you turn left, turn right or go straight, with whole numbers and without division. This lesson builds on it. We prove two known methods and add three problems that they solve."),
      code("The turn test", `
def turn(a, b, c):
    """above 0: left, below 0: right, 0: on one line (y grows upwards)"""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])`),
      heading("Is this shape without dents?"),
      text("A shape is convex if it has no dents. A simple idea: walk round the corners, and if all turns are to the left, the shape is convex. This idea is wrong."),
      text("Draw a star with five points in one line, without lifting the pen. At each corner you turn left. But the line crosses itself. You have turned round twice, 720 degrees instead of 360."),
      text("So one more test is needed. Going once round a convex shape against the clock, the x values rise once and fall once. If the direction of x changes more than twice, the line goes round more than once. Together, \"always left\" and \"x changes direction twice\" are a correct test."),
      heading("The sweep line, and why it is right"),
      text("Given n segments, do any two of them cross? Comparing all pairs costs n^2. The sweep needs n * lg n."),
      text("An imaginary upright line moves from left to right. It holds the segments that it cuts now, ordered from bottom to top. The order changes only when a segment begins, ends or crosses another one. When a segment begins, test it against its new neighbours below and above. When one ends, test the two that become neighbours. Stop at the first crossing."),
      text("Why can no crossing be missed? Take the leftmost crossing point P, between the segments a and b. For simplicity, suppose that only these two meet there. Just before P, nothing lies between a and b on the line. So they are neighbours in the order. At some event before, they became neighbours. At this event, they were tested."),
      text("The order was still right until then, since no crossing lies further left. That is the point of \"leftmost\": the method needs a correct order only up to the first crossing."),
      note("When a begin and an end have the same x, treat the begin first. Otherwise two segments that only touch at this place are never in the order at the same time."),
      text("If all crossings are wanted, do not stop. Each crossing found becomes an event, at which the two segments change places. With k crossings, the time is (n + k) * lg n. Simply going on without changing places gives wrong results."),
      heading("No outline is faster than sorting"),
      text("The convex hull is the outline that a rubber band makes round all points. The usual method sorts and then walks, in n * lg n steps. Is there a better one?"),
      text("Suppose somebody had a much faster one. Take any numbers, for example 5, 2, 9. Make a point (x, x^2) from each. These points lie on a bowl-shaped curve, so each one is a corner of the outline. The outline lists its corners in their order round the shape. Start at the leftmost corner and read them against the clock: 2, 5, 9. So we have sorted the numbers."),
      text("But sorting by comparing needs about n * lg n steps in the worst case. So the outline needs them as well, if its corners must come in order. This is a reduction again, used to prove a lower limit."),
      heading("The two points farthest apart"),
      text("Which two of n points have the largest distance? They are always corners of the outline. For if one of them was inside, you could move it straight away from the other one until it reaches the outline. And on a side of the outline, one of the two ends is at least as far away."),
      text("The outline may still have many corners. Hold it between two parallel rulers and turn them round it once. The corners that touch the rulers on opposite sides are the only candidates. While one hand goes from corner to corner, the other one also moves only forwards. So the walk is linear."),
      text("For the side from corner i to the next one, the opposite corner is the one that makes the largest triangle with this side. The double area is just the turn test."),
      code("Outline and largest distance", `
def outline(points):
    points = sorted(set(points))
    if len(points) < 3:
        return points
    def half(row):
        h = []
        for p in row:
            while len(h) > 1 and turn(h[-2], h[-1], p) <= 0:
                h.pop()
            h.append(p)
        return h[:-1]
    return half(points) + half(points[::-1])

def square_of_distance(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2

def widest(points):
    h = outline(points)
    n, best, j = len(h), (0, None), 1
    for i in range(n):
        side = h[i], h[(i + 1) % n]
        while turn(*side, h[(j + 1) % n]) > turn(*side, h[j]):
            j = (j + 1) % n                       # the second hand moves on
        for far in (h[j], h[(j + 1) % n]):
            for near in side:
                best = max(best, (square_of_distance(near, far), (near, far)))
    return best

towns = [(0, 3), (2, 0), (3, 3), (4, 5), (6, 1), (8, 4), (5, 7), (1, 6)]
print(outline(towns))
print(widest(towns))`),
      code("Output", `
[(0, 3), (2, 0), (6, 1), (8, 4), (5, 7), (1, 6)]
(65, ((8, 4), (0, 3)))`),
      text("The distance itself is the root of 65, a little above 8. The program compares squares, so no root and no rounding are needed."),
      text("Why must a point that is removed in `half` not be a corner? Three points a, b, p with a right turn or a straight line at b: then b lies on or above the line from a to p, seen from the lower half. The outline passes below b, so b is not needed. Each point is added once and removed at most once."),
      heading("Layers of best offers"),
      text("A hotel has a price and a distance to the beach. An offer is beaten if another one is at least as good in both. The offers that nobody beats form a staircase. How do we find them?"),
      text("Sort by price, and among equal prices by distance. Go through the list and remember the smallest distance so far. An offer is on the staircase if its distance is smaller than all before it. The time is n * lg n for sorting, and one walk."),
      text("Remove the staircase, and the next layer appears. All layers together can be found in n * lg n as well: keep the last distance of each layer, and put the next offer by binary search into the first layer whose last distance is larger. These numbers stay in order by themselves."),
      heading("Points and roots"),
      text("Numbers with a fractional part make the turn test uncertain near 0. If you can, count in the smallest unit, for example in millimetres, and use whole numbers. Mind the size: if the coordinates lie between -10^9 and 10^9, the result can reach 8 * 10^18, which just fits into 64 bits. With larger coordinates, the error would be silent. Python has no such limit."),
    ],
    check: {
      question: "Why does the sweep test only neighbours, although any two segments could cross?",
      options: ["Because segments that are not neighbours never cross", "To save memory", "Just before the leftmost crossing, the two segments are neighbours, so they were tested when they became so", "Because all segments have the same length"],
      answer: 2,
      why: "Only the first crossing must be found. Until then the order on the line is correct.",
    },
  },
  {
    slug: "where-hardness-comes-from",
    title: "Where hardness comes from: the first hard problem",
    summary: "See why one single problem can hold all others, build formulas from circuits, and find the easy cousin.",
    level: "advanced",
    minutes: 12,
    body: [
      text("NP is the class of yes-or-no questions for which a \"yes\" has a short proof that is quickly checked. A problem is NP-complete if it is in NP and every problem in NP can be translated into it. You may have seen chains of translations from one hard problem to the next. But how does the chain begin? How can one problem be at least as hard as all others, even those that nobody has thought of yet?"),
      heading("Certificates"),
      text("\"Is there a round trip through all towns with at most 500 km?\" If the answer is yes, somebody can show you the trip. You add up the distances. The trip is called a certificate. It must be short, and checking must be fast. Fast means: the time is at most a fixed power of the input length."),
      text("For the answer \"no\" there may be no short proof. How would you show in one page that no such trip exists? The problems with short proofs for \"no\" form their own class, called co-NP. Whether the two classes are equal is unknown."),
      text("Watch the length of the input. The number 1,000,000 has only 7 digits. A program that makes a million steps for this input is exponential in the length. So a table with n * W entries for a backpack of size W is not \"fast\" in this sense, although it is useful if W is small."),
      heading("Yes or no is enough"),
      text("Questions with yes or no look weak. We want the trip, not a \"yes\". But often a program that decides also helps to find."),
      text("A formula in clause form is a list of clauses. Each clause is a list of variables, some of them negated, joined by \"or\". All clauses must be true at the same time. The question whether some choice of true and false does this is called SAT."),
      text("Suppose that `possible` answers only yes or no. Set the first variable to true and ask again. If yes, keep it. If no, it must be false. Go on with the next one. After n questions the whole solution is there."),
      code("From yes-or-no to a solution", `
from itertools import product

def possible(n, clauses):
    """slow stand-in; 3 means variable 3, -3 means not variable 3"""
    return any(all(any(v[abs(x) - 1] == (x > 0) for x in c) for c in clauses)
               for v in product((True, False), repeat=n))

def find(n, clauses):
    if not possible(n, clauses):
        return None
    fixed = []
    for x in range(1, n + 1):
        good = possible(n, clauses + fixed + [[x]])
        fixed.append([x] if good else [-x])
    return [c[0] for c in fixed]

print(find(4, [[1, 2], [-1, 3], [-3, -2], [-1, -4], [4, 2]]))`),
      code("Output", `
[-1, 2, -3, 4]`),
      text("For questions with a number, \"is there a trip of at most k?\", halve the range of k again and again. So a fast answer to the yes-or-no question gives a fast answer to the real one."),
      heading("The first hard problem"),
      text("A circuit consists of wires and small gates: AND, OR, NOT. The question: can the inputs be set so that the output is 1? This is circuit satisfiability. Here is why it holds all of NP."),
      text("Take any problem in NP. By definition there is a program that checks certificates in at most T steps, where T is a fixed power of the input length. A computer is itself a circuit: from the present state of memory and registers, it computes the next state."),
      text("So build T copies of this circuit in a row. The output of one copy is the input of the next. At the start we put in the program and the given input as fixed values. Only the certificate stays open. At the end we look at one wire: did the program say \"yes\"?"),
      text("The result is one big circuit without loops, of a size that is again a power of the input length. Its open inputs can be set so that the output is 1 exactly if a certificate exists. So whoever solves the circuit question quickly solves each problem in NP quickly."),
      text("That is the entire idea. A problem holds all others if it can describe the run of a computer."),
      heading("From circuits to clauses"),
      text("Writing the circuit as one formula goes wrong. If a wire feeds several gates, its formula is copied again and again, and the length can explode."),
      text("The remedy is a new variable for each wire. Each gate becomes a few short clauses that say \"this output fits these inputs\"."),
      code("By hand: clauses for the gates, \"-\" means not", `
c = a AND b      (-c or a)   (-c or b)   (c or -a or -b)
c = a OR b       (c or -a)   (c or -b)   (-c or a or b)
c = NOT a        (c or a)    (-c or -a)`),
      text("At last add the clause (output). The formula is only a few times as long as the circuit. It is true for the same inputs, with the wire variables set to the values that the wires really have."),
      text("Many problems are translated into SAT in this way today. SAT solvers are strong programs, and they check chips, plan and find errors in software. The worst case is still exponential, but many practical formulas are solved fast."),
      heading("Exactly three"),
      text("For later translations it helps if each clause has exactly three different variables. Short clauses are filled with new variables. (a or b) becomes (a or b or z) and (a or b or -z). Whatever z is, one of the two still demands a or b. For a single a, use two new variables and four clauses."),
      text("A long clause is cut: (a or b or c or d) becomes (a or b or z) and (-z or c or d). So SAT with three per clause, 3-SAT, is as hard as SAT."),
      heading("Two is easy"),
      text("With only two variables per clause, the problem suddenly becomes easy. The clause (a or b) says: if a is false, b must be true. And if b is false, a must be true. So each clause gives two arrows in a graph: from \"not a\" to b, and from \"not b\" to a."),
      text("There is no solution exactly if some x can be reached from \"not x\", and \"not x\" can be reached from x. Otherwise a solution can be built: set a variable, follow all arrows, and if this runs into a contradiction, set the opposite. What was set without a contradiction is never changed again."),
      code("Two per clause: follow the arrows", `
def two_sat(n, clauses):
    arrows = {x: [] for v in range(1, n + 1) for x in (v, -v)}
    for a, b in clauses:
        arrows[-a].append(b)
        arrows[-b].append(a)
    chosen = set()

    def follow(x):
        new, todo = {x}, [x]
        while todo:
            for y in arrows[todo.pop()]:
                if -y in new or -y in chosen:
                    return None                 # contradiction
                if y not in new and y not in chosen:
                    new.add(y)
                    todo.append(y)
        return new

    for v in range(1, n + 1):
        if v not in chosen and -v not in chosen:
            new = follow(v) or follow(-v)
            if new is None:
                return None
            chosen |= new
    return sorted(chosen, key=abs)

print(two_sat(4, [(1, 2), (-1, 3), (-3, -2), (-1, -4), (4, 2)]))
print(two_sat(2, [(1, 2), (1, -2), (-1, 2), (-1, -2)]))`),
      code("Output", `
[-1, 2, -3, 4]
None`),
      text("The border between easy and hard is often as thin as this. Two colours for a map are easy, three are hard. A trip that uses each road once is easy, a trip that visits each place once is hard. So look closely at your own problem before you give up, or before you promise a fast program."),
    ],
    check: {
      question: "Why is it enough to show that a computer with a checking program can be written as a circuit?",
      options: ["Because all problems in NP use circuits", "Because circuits are always fast", "Because each problem in NP has a checking program, and the circuit asks whether some certificate makes it say yes", "Because each circuit has a solution"],
      answer: 2,
      why: "The circuit is built for the given input. Only the certificate is open, so \"output 1 is possible\" means \"a certificate exists\".",
    },
  },
  {
    slug: "translations-that-prove-hardness",
    title: "Building translations that prove hardness",
    summary: "Turn a formula into numbers and into colours, step by step, and learn the mistakes that make such a proof worthless.",
    level: "advanced",
    minutes: 12,
    body: [
      text("To prove that your problem B is hard, you translate a known hard problem A into B. Each question about A becomes a question about B with the same answer, and the translation itself is fast. This lesson builds two such translations completely. The parts from which they are built are called gadgets."),
      heading("The recipe"),
      steps(
        "Show that B is in NP: say what the certificate is, and how it is checked quickly.",
        "Choose a known hard problem A. 3-SAT is often good, because its variables and clauses are so simple.",
        "Describe the translation from any input of A to an input of B.",
        "Show: if A says yes, B says yes.",
        "Show: if B says yes, A says yes. This half is forgotten most often.",
        "Show that the translation takes at most a fixed power of the input length.",
      ),
      heading("Numbers that mean variables"),
      text("Subset sum: given some numbers and a target t, is there a selection with exactly the sum t? We translate a formula with three variables per clause into it."),
      text("Write all numbers in decimal, and think of each digit as a separate counter. There is one digit for each variable and one for each clause."),
      list(
        "For each variable x there are two numbers. One means \"x is true\", the other \"x is false\". Both have a 1 in the digit of x. The target has a 1 there, too. So exactly one of the two is taken.",
        "The number for \"x is true\" also has a 1 in the digit of each clause that contains x. The number for \"x is false\" has a 1 for each clause that contains \"not x\".",
        "After the choice, the digit of a clause says how many of its three parts are true: 0, 1, 2 or 3. We want \"at least 1\", but the target must be one exact number.",
        "So each clause gets two helpers with the digits 1 and 2, and the target 4. From 1, 2 or 3 we reach 4: with 1 + 2, with 2, or with 1. From 0 we reach at most 3. That is the trick.",
      ),
      text("The largest possible sum in one digit is 3 + 1 + 2 = 6. So there is never a carry, and the digits really are independent."),
      code("By hand: (x or -y or z) and (-x or -y or -z)", `
             x y z  c1 c2
x true       1 0 0   1  0
x false      1 0 0   0  1
y true       0 1 0   0  0
y false      0 1 0   1  1
z true       0 0 1   1  0
z false      0 0 1   0  1
helpers      0 0 0   1  0        and   0 0 0  2 0
             0 0 0   0  1        and   0 0 0  0 2
target       1 1 1   4  4`),
      text("Take x true, y false, z false. The sum is 11122. Two times the helper 2 gives 11144. The formula is fulfilled, and the numbers reach the target."),
      code("Translate a formula into numbers", `
from itertools import product

def to_numbers(n, clauses):
    def number(var, clause_digits):
        digits = [int(i == var) for i in range(1, n + 1)] + clause_digits
        return int("".join(map(str, digits)))
    numbers = []
    for x in range(1, n + 1):
        for sign in (x, -x):
            numbers.append(number(x, [int(sign in c) for c in clauses]))
    for i in range(len(clauses)):
        for helper in (1, 2):
            numbers.append(number(0, [helper * (i == j) for j in range(len(clauses))]))
    return numbers, int("1" * n + "4" * len(clauses))

def reachable(numbers, target):
    sums = {0}
    for v in numbers:
        sums |= {s + v for s in sums if s + v <= target}
    return target in sums

yes = [[1, -2, 3], [-1, -2, -3]]
no = [[a, 2 * b, 3 * c] for a, b, c in product((1, -1), repeat=3)]
print(to_numbers(3, yes))
print(reachable(*to_numbers(3, yes)), reachable(*to_numbers(3, no)))`),
      code("Output", `
([10010, 10001, 1000, 1011, 110, 101, 10, 20, 1, 2], 11144)
True False`),
      text("The second formula contains all eight clauses with three variables. Each choice breaks one of them, so no selection reaches the target."),
      text("But is subset sum not easy with a table of n * t entries? Only if t is small. Here t has as many digits as there are variables and clauses, so its size is exponential. This problem is hard only because of large numbers. Such problems are called weakly hard."),
      text("Others, such as packing boxes into bins or graph problems, stay hard even if all numbers are small."),
      heading("Colours that calculate"),
      text("Can the nodes of a graph get three colours so that neighbours always differ? We build a graph from a formula."),
      text("First take a triangle of three nodes: T, F and N. They get three different colours. We call them true, false and neutral."),
      text("For each variable x, take two nodes, x and not-x. Join them with each other and both with N. So neither is neutral, and they are different: one is true, the other false."),
      text("Now for each clause we need a gadget that can be coloured only if one of its three nodes is true. Start with a small one for two nodes a and b: add nodes p, q, r that form a triangle, join a with p and b with q. The output is r."),
      list(
        "If a and b are both false, p and q must take the colours true and neutral. Then r is left with false.",
        "If one of them is true, r can become true.",
      ),
      text("So r works like \"a or b\". Put a second one behind it, for r and the third part of the clause. Its output is joined with F and N, so it must be true. The clause is fulfilled exactly if the colouring works."),
      text("The graph has 3 nodes for the triangle, 2 per variable and 6 per clause. This is a fast translation. Both directions hold: a good choice gives a colouring, and from each colouring you read a good choice."),
      heading("Special cases as a shortcut"),
      text("Often you need no gadgets. Show that a known hard problem is a special case of yours."),
      list(
        "Partition into two equal halves is a special case of loading two lorries with equal limits. So lorries are hard.",
        "The round trip through all nodes is a special case of the shortest tour: give 1 to edges and 2 to missing edges, and ask for length n.",
        "Subset sum becomes partition with two more numbers. Let S be the sum of all numbers and t the target. Add the numbers 2S - t and S + t. The total is now 4S, so each half must have 2S. The two new numbers have the sum 3S and cannot be in the same half. So the half with 2S - t needs exactly t from the old numbers.",
      ),
      heading("Mistakes that ruin the proof"),
      list(
        "The wrong direction. Translating your problem into SAT shows only that a SAT solver can solve it. That is useful, but says nothing about hardness.",
        "Using the solution. The translation may not first find out which variables are true. It sees only the question.",
        "Special inputs on the wrong side. It is fine if the translation makes only strange inputs of B. If B is hard for these, it is hard in general. But it must accept all inputs of A.",
        "Numbers that become too long. If the translation writes a number in ones, such as a million marks for 1,000,000, its output may be exponentially long.",
      ),
      note("A proof of hardness speaks about the worst case of the general problem. Your real inputs may be small, or may have a special shape. Look for this before you give up."),
    ],
    check: {
      question: "In the translation to numbers, why does each clause get the target 4 and the helpers 1 and 2?",
      options: ["So that each clause has exactly one true part", "To avoid large numbers", "With 1, 2 or 3 true parts the helpers can fill up to 4, but with 0 they reach only 3", "Because each clause has four variables"],
      answer: 2,
      why: "An exact sum shall express \"at least one\". The helpers close the distance, but not the distance of 4.",
    },
  },
  {
    slug: "near-the-best-with-proof",
    title: "Close to the best, with a proof",
    summary: "Prove how far a quick answer can be from the best one, although nobody knows the best one.",
    level: "advanced",
    minutes: 11,
    body: [
      text("For a hard problem, a quick answer may be good enough. But how good is it? Trying examples is no guarantee. This lesson shows how to prove a statement such as \"never more than twice the best\". It sounds impossible, since the best value is unknown. The way out: compare with something that is easier to know."),
      heading("The factor"),
      text("Let C be the cost of our answer and C* the best possible cost. If C <= 2 * C* holds for every input, the method has the factor 2. When we want something large, such as profit, the factor 2 means at least half of the best."),
      text("All proofs in this lesson have the same two steps."),
      steps(
        "Find a simple number B that is surely not above C*. It is called a lower bound.",
        "Show that our answer costs at most 2 * B, or another factor times B.",
      ),
      text("Then C <= 2 * B <= 2 * C*. We never needed to know C*."),
      heading("Jobs on machines"),
      text("There are m equal machines and a list of jobs with known times. Each job goes to one machine. When is the last machine ready? The best plan is hard to find. The simple rule: give the next job to the machine that is free first."),
      text("Two lower bounds are clear at once. The best plan needs at least the longest job. And it needs at least the average: all times together, divided by m."),
      text("Now look at the machine that ends last in our plan, and at its last job. When this job started, at the time s, all other machines were still busy, otherwise the job would have gone there. So all machines worked until s, and s is at most the average. The job itself takes at most the longest time. So the end is at most average + longest <= C* + C*. The factor is 2."),
      text("If you first sort the jobs, the longest first, the result gets better, and the factor falls to 4/3."),
      heading("Cover with sets"),
      text("A radio station must reach all villages. Each possible mast covers some villages. We want the fewest masts. The greedy rule: always take the mast that covers the most villages not yet covered."),
      text("To prove a factor, let the villages pay. Each new mast costs 1. This price is shared equally by the villages that it covers for the first time. All prices together are the number of masts that we took."),
      text("Now take one mast of the best solution, covering k villages. Look at the order in which our method covers these k villages. When the first one is covered, all k are still open. Our method chose a mast with at least k new villages, or it would have taken this one. So the first pays at most 1/k. The second pays at most 1/(k-1), and so on, and the last at most 1."),
      text("So the villages of this mast pay together at most 1 + 1/2 + ... + 1/k = H(k). This holds for each mast of the best solution, and together they cover all villages. So our number is at most H(k) times the best, where k is the size of the largest set. H(k) is about ln k + 1."),
      text("For k = 3 the factor is 1 + 1/2 + 1/3, about 1.83. For a thousand villages in one set, it is about 7.5. It is known that no fast method can do essentially better in general, unless P = NP."),
      heading("Round a linear program"),
      text("Guards stand at the nodes of a graph. For each edge, at least one end must have a guard. Each node has its own price. We want the cheapest choice. If we take both ends of an edge without looking at the price, it can be very expensive."),
      text("Write it as a linear program. x_v = 1 means a guard at v. For each edge from u to v: x_u + x_v >= 1. Minimise the sum of price * x_v. With whole numbers this is hard. So allow all values from 0 to 1, and it becomes easy. This is called relaxation. Its value B is at most C*, because the best real choice is also allowed here."),
      text("Then round: take each node with x_v of at least 1/2."),
      list(
        "Is each edge covered? Yes. If two numbers have a sum of at least 1, one of them is at least 1/2.",
        "What does it cost? Each chosen x_v is at most doubled. So the cost is at most 2 * B, and so at most 2 * C*.",
      ),
      text("This pattern is widely used: relax, solve, round."),
      heading("Chance as a method"),
      text("A formula has m clauses, each with three different variables. Throw a coin for each variable. A clause fails only if all three parts are false, with probability 1/8. So on average 7/8 of the clauses are fulfilled. Averages may be added, even if the clauses depend on each other."),
      text("If the average is 7/8 * m, there must be a choice that reaches at least this value. Just try until you have one."),
      text("In the same way, divide the nodes of a graph into two groups by coin. Each edge joins different groups with probability 1/2. So on average half of all edges are cut, and no division can cut more than all of them. The factor is 2."),
      heading("As close as you like"),
      text("For some problems you can choose the error yourself. Take subset sum: choose numbers with a sum as large as possible, but at most t. The exact method keeps a list of all reachable sums. It can double with each number."),
      text("The trick is trimming. If two sums are nearly equal, keep only the smaller one. A sum y may be left out if a kept sum z is at most y and at least y / (1 + d). Here d is a small error per round. With n numbers and a total error e, take d = e / (2n)."),
      code("Exact list and trimmed list", `
from fractions import Fraction

def largest_sum(numbers, t, e=None):
    d = Fraction(0) if e is None else Fraction(e) / (2 * len(numbers))
    sums, longest = [0], 1
    for v in numbers:
        merged = sorted(set(sums + [s + v for s in sums if s + v <= t]))
        sums = [merged[0]]
        for s in merged[1:]:
            if s > sums[-1] * (1 + d):          # not close to the last one kept
                sums.append(s)
        longest = max(longest, len(sums))
    return sums[-1], longest

numbers = [pow(7, k, 99991) for k in range(1, 23)]
t = sum(numbers) // 2
print("target", t)
print("exact", largest_sum(numbers, t))
for e in ("0.01", "0.1", "0.4"):
    print(e, largest_sum(numbers, t, e))`),
      code("Output", `
target 310862
exact (310862, 230604)
0.01 (310818, 7618)
0.1 (310290, 1034)
0.4 (309210, 313)`),
      text("The second number is the length of the longest list. After n rounds, the errors multiply to at most (1 + e/(2n))^n, which is at most 1 + e for e up to 1. So the result is at least the best divided by 1 + e."),
      text("And the list stays short, because neighbours differ at least by the factor 1 + d. There are at most about ln t / ln(1 + d) of them, so about 2n * ln t / e. The time is a power of n and of 1/e. Such a method is called a fully polynomial approximation scheme."),
      heading("Not every problem allows this"),
      text("For the round trip with arbitrary distances, no fast method can have any fixed factor, unless P = NP. Give the edges of a graph the length 1 and all missing edges a huge length. If there is a round trip through the edges, its length is n. Each other one is longer by a huge factor. A method with a fixed factor would have to tell the two cases apart, and that is hard."),
      text("With distances where the direct way is never longer, a factor of 3/2 is known. It was improved in recent years, but only by a tiny amount."),
      note("A good factor does not pass on to a related problem. Guards and independent sets are mirror images: what is left over by one is the other. If the best guards are 49 of 100 nodes, a factor 2 allows 98, and then only 2 nodes are left over instead of 51."),
    ],
    check: {
      question: "We do not know the best value C*. How can a proof say \"at most twice the best\"?",
      options: ["By testing many examples", "By computing C* for small inputs", "By comparing with a lower bound that is surely not above C*", "By running the method twice"],
      answer: 2,
      why: "If our cost is at most twice the lower bound, it is at most twice everything that lies above the bound.",
    },
  },
];
