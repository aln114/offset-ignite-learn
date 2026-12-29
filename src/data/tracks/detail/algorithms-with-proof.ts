import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const algorithmsWithProofLessons: Lesson[] = [
  {
    slug: "loops-you-can-trust",
    title: "Loops you can trust: the invariant",
    summary: "Prove that a loop is right for every input with one sentence that stays true, and check the sentence while the program runs.",
    level: "beginner",
    minutes: 13,
    body: [
      text("Start here. You need no mathematics yet, only a little Python. The whole course does the same thing again and again: it says something exact about a program, explains why it must be true, and then lets a program check it."),
      heading("Why testing is not enough"),
      text("You wrote a sorting program and tried it with ten lists. All came out sorted. What about the next list? There are more lists of 20 numbers than anybody can try. A test can show that a mistake exists. It cannot show that no mistake exists."),
      text("A proof can. A proof is a chain of small steps, and each step is so clear that nobody can doubt it. For a loop, the chain needs one good sentence: the loop invariant. Invariant means \"it does not change\". It is a sentence that is true every time the loop begins a new round."),
      text("Analogy: a climber says, \"At every moment, at least one hand holds the rope.\" If that is true at the start, and if every move keeps it true, then it is true on the whole wall, however high it is."),
      heading("Three questions"),
      steps(
        "Start: is the sentence true before the first round?",
        "Step: if it is true before a round, is it still true after that round?",
        "End: when the loop stops, does the sentence give you what you wanted?",
      ),
      text("If you can answer yes three times, the loop is right for every input. Lists with a million numbers need no extra work, because the step works for any round."),
      heading("A sorting loop with its sentence"),
      text("Insertion sort works like cards in a hand. The cards on the left are in order. Take the next one, move the larger cards one place to the right, and put it into the gap. The new part here is `check`, which tests the sentence in every round."),
      code("Insertion sort that checks its own sentence", `
def check(a, i, start):
    left = a[:i]                                   # the first i places
    assert all(left[k] <= left[k + 1] for k in range(i - 1)), "left part not in order"
    assert sorted(left) == sorted(start[:i]), "left part holds other values"

def insertion_sort(a):
    start = a.copy()                               # only needed for the check
    for i in range(1, len(a)):
        check(a, i, start)
        card, j = a[i], i - 1
        while j >= 0 and a[j] > card:
            a[j + 1] = a[j]                        # a larger card moves right
            j -= 1
        a[j + 1] = card
    check(a, len(a), start)
    return a

print(insertion_sort([31, 8, 15, 8, 42, 4]))`),
      code("Output", `
[4, 8, 8, 15, 31, 42]`),
      text("`a[:i]` means the first `i` values of the list `a`, so the places 0 to `i - 1`. `assert` stops the program if the condition is false."),
      text("The sentence is: before the round with number `i`, the first `i` places hold the same values as at the beginning, and these values are in order."),
      heading("The proof, step by step"),
      text("Start: the first round has `i = 1`. The left part is one single value. One value is always in order, and nobody has moved it yet. So the sentence is true."),
      text("Step: suppose that the first `i` places are in order. The inner loop moves every value that is larger than the card one place to the right. It stops at the first value that is not larger, or at the edge. Now everything left of the gap is at most as large as the card, because the left part was in order. Everything right of the gap is larger than the card. The card goes into the gap. So the first `i + 1` places are in order, and they hold the old values plus the card. That is the sentence for the next round."),
      text("End: the last round has `i = n - 1`, where `n` is the length of the list. After it, the sentence is true for `n` places. The first `n` places are the whole list. So the whole list is in order and holds the same values as at the beginning. That is exactly what \"sorted\" means."),
      note("The step may use the sentence. That is not cheating. You only show: if it was true before, it is true after. The start gives the first \"before\", and from there it runs through all rounds."),
      heading("The half that people forget"),
      text("Why does the sentence speak about \"the same values\"? Look at this sorting program:"),
      code("In order, but wrong", `
def bad_sort(a):
    for i in range(len(a)):
        a[i] = 0
    return a

print(bad_sort([5, 2, 9]))`),
      code("Output", `
[0, 0, 0]`),
      text("The result is perfectly in order. It is also useless. Whoever proves only \"in order\" has proved nothing about sorting. In exchange sorts such as bubble sort, this half is easy: the program only swaps two places, and a swap never loses a value. But you must say it."),
      heading("Finding the sentence yourself"),
      text("Usually the sentence is the goal, cut down to the part that is already done. The goal \"the whole list is sorted\" becomes \"the first `i` places are sorted\". Try this with a loop that reads a number from its digits:"),
      code("From digits to a number", `
def read_number(digits, base):
    value = 0
    for k, d in enumerate(digits):
        # sentence: value is the number written by the first k digits
        assert value == sum(x * base ** (k - 1 - p) for p, x in enumerate(digits[:k]))
        value = value * base + d
    return value

print(read_number([4, 0, 7], 10), read_number([1, 0, 1, 1], 2))`),
      code("Output", `
407 11`),
      text("The base tells you how many digits exist: 10 in daily life, 2 inside the computer. The goal is \"value is the number written by all digits\". The sentence is \"value is the number written by the first `k` digits\"."),
      list(
        "Start: with no digits, the value is 0.",
        "Step: if 4 and 0 gave 40, then the next digit 7 moves everything one place up, 40 times 10, and adds 7. That is 407.",
        "End: after the last digit, \"the first `k` digits\" are all digits.",
      ),
      text("The same loop calculates any polynomial, that is a sum such as 4 times x times x plus 0 times x plus 7. Put any number in place of the base. It needs one multiplication for each step, and never calculates a power."),
      heading("Does the loop end at all?"),
      text("The third question says \"when the loop stops\". So you also need a reason why it stops. Name a whole number that gets smaller in every round and cannot fall below zero. In the inner loop of insertion sort, that is `j + 1`. It begins at `i`, loses one in every round, and at 0 the loop stops. Such a number cannot fall for ever."),
      text("A loop `for i in range(...)` ends by itself, if nothing changes the list that it walks through. A `while` always deserves this question."),
      heading("What a wrong sentence looks like"),
      list(
        "Too weak: \"a[0] is a number\". It is always true, but at the end it gives you nothing.",
        "Too strong: \"the first `i` places hold the smallest values of all\". For insertion sort this is false, because a tiny card may still come at the end. For selection sort it is right.",
        "Shifted by one: \"the first `i + 1` places are in order\" before round `i`. The start already fails for some lists. Most mistakes with borders show up exactly here.",
      ),
    ],
    check: {
      question: "You proved that the sentence is true before the first round and that every round keeps it. What is still missing?",
      options: ["A test with a very long list", "A second invariant for the counter", "That the loop ends, and that the sentence then says what you wanted", "That the program is fast"],
      answer: 2,
      why: "A true sentence can still be useless at the end. And a loop that never ends gives no result at all.",
    },
  },
  {
    slug: "count-every-line",
    title: "Counting every line of a program",
    summary: "Count exactly how often each line runs, turn sums into short formulas, and find out what really makes a list hard to sort.",
    level: "beginner",
    minutes: 13,
    body: [
      text("Now you know that insertion sort is right. How much work does it do? In this lesson we count exactly, without O and without a stopwatch. You need plus, times, and one small formula, which we prove."),
      heading("A simple picture of a machine"),
      text("We agree on a rule: each simple line costs one step, whatever the numbers are. Adding, comparing, reading a place in a list and writing a place are simple. A call that sorts something or searches something is not simple. It costs what happens inside it."),
      text("A real processor is more complicated. But the rule has a great advantage: everybody who counts gets the same result."),
      text("One warning. Python can calculate with numbers that have thousands of digits. Such an addition is not one step. The rule is only honest as long as the numbers have a normal size."),
      heading("How often does each line run?"),
      code("Insertion sort for n values", `
for i in 1 .. n-1:              rounds of the outer loop:  n - 1
    card = a[i]                 n - 1
    while a[j] > card:          depends on the data
        a[j+1] = a[j]           depends on the data
    a[j+1] = card               n - 1`),
      text("The moves inside the `while` are the interesting part. Let us write `m` for the number of all moves in the whole run. All other lines together cost about `n` steps, a few times."),
      list(
        "Best case: the list is already in order. No card moves, so `m = 0`. The work is a few steps for each card.",
        "Worst case: the list is exactly the wrong way round. The first card we take moves past 1 other, the next past 2, the last past `n - 1`.",
      ),
      text("So in the worst case `m = 1 + 2 + 3 + ... + (n - 1)`. The three dots mean \"go on in the same way\"."),
      heading("A short formula for the long sum"),
      text("Write the sum twice, once forwards and once backwards, for `n = 6`:"),
      code("The sum with itself, turned round", `
  1 + 2 + 3 + 4 + 5
+ 5 + 4 + 3 + 2 + 1
= 6 + 6 + 6 + 6 + 6       five columns, each is n`),
      text("Two copies of the sum are `(n - 1) * n`. So one copy is `n * (n - 1) / 2`. This works for every `n`, because each step to the right adds one in the upper row and takes one away in the lower row. For `n = 6` it is 15."),
      text("For 1,000 cards the worst case has 499,500 moves. For 2,000 cards it has 1,999,000. Twice the cards, four times the work."),
      heading("What does the list look like in between?"),
      text("A pair of values is called an inversion if the larger one stands before the smaller one. The list `3 1 2` has two inversions: 3 before 1, and 3 before 2. The number of inversions says how far a list is from being sorted."),
      text("Here is a fact that is not obvious: insertion sort makes exactly as many moves as the list has inversions. Not about as many. Exactly."),
      text("Why? Each move puts one larger card from the left side of our card to its right side. This repairs one inversion, the one between these two cards. No other pair changes its order, because the two were neighbours of the gap. So each move takes away exactly one inversion. At the end there are none. So the number of moves is the number of inversions at the start."),
      code("Moves and inversions", `
import random
from itertools import permutations

def moves(a):
    a, count = list(a), 0
    for i in range(1, len(a)):
        card, j = a[i], i - 1
        while j >= 0 and a[j] > card:
            a[j + 1] = a[j]; j -= 1; count += 1
        a[j + 1] = card
    return count

def inversions(a):
    n = len(a)
    return sum(a[i] > a[j] for i in range(n) for j in range(i + 1, n))

for n in (4, 6, 8):
    orders = list(permutations(range(n)))
    assert all(moves(p) == inversions(p) for p in orders)
    total = sum(inversions(p) for p in orders)
    print(n, "values:", len(orders), "orders, average", total / len(orders))`),
      code("Output", `
4 values: 24 orders, average 3.0
6 values: 720 orders, average 7.5
8 values: 40320 orders, average 14.0`),
      text("The program tried every order of 4, 6 and 8 values. The two counts were always equal."),
      heading("The average, without a single trial"),
      text("The averages above are 3, 7.5 and 14. That is `n * (n - 1) / 4` each time, half of the worst case. Here is the reason."),
      text("Take any order and its mirror image, for example `2 4 1 3` and `3 1 4 2`. Look at any two values. In one of the two lists the larger one comes first, in the other it comes second. So every pair is an inversion in exactly one of the two. There are `n * (n - 1) / 2` pairs. So the two lists together have that many inversions, and on average each has half of it."),
      text("So a random list is only twice as good as the worst list. For insertion sort, \"average\" is no comfort. But a list that is nearly in order has few inversions, and there it is excellent."),
      heading("A tempting idea that does not help"),
      text("The left part is in order. So we could find the place for the card by halving, which needs only about 10 looks for 1,000 cards. Does this make the whole program fast?"),
      text("No. The larger cards still have to move, and we just proved how many moves there are. Fewer looks, the same moves. This is the use of exact counting: you see which part of the work a trick saves, and which part it does not touch."),
      text("More generally, any method that only swaps neighbours repairs at most one inversion per swap. So it needs at least as many swaps as there are inversions. All such methods are slow for random lists. To be faster, a program must move values over long distances."),
      heading("Counting inversions quickly"),
      text("Merge sort can count the inversions on the way. When it joins two sorted halves and takes a value from the right half, this value was behind all values that still wait on the left. Each of them is one inversion."),
      code("Inversions while merging", `
def sort_and_count(a):
    if len(a) < 2:
        return a, 0
    m = len(a) // 2
    left, x = sort_and_count(a[:m])
    right, y = sort_and_count(a[m:])
    out, i, count = [], 0, x + y
    for v in right:
        while i < len(left) and left[i] <= v:
            out.append(left[i]); i += 1
        count += len(left) - i            # these are larger and stood before v
        out.append(v)
    return out + left[i:], count

random.seed(4)
a = [random.randrange(10**6) for _ in range(2000)]
print(sort_and_count(a)[1], inversions(a), 2000 * 1999 // 4)`),
      code("Output", `
994251 994251 999500`),
      text("The quick count and the slow count agree, and both are near the expected average, the third number."),
      text("You can use this for more than sorting. Two people put the same films in order of taste. Number the films by the first list, write them down in the order of the second, and count the inversions. Few inversions mean similar taste."),
      heading("When does the better program start to win?"),
      text("Suppose one program needs `2 * n * n` steps and another needs `50 * n * lg n`. The sign `lg n` is the number of times you can halve `n` until 1 is left. For which `n` is the first one better?"),
      code("The point where the lines cross", `
from math import log2
n = 2
while 2 * n * n < 50 * n * log2(n):
    n += 1
print("first program wins below", n)`),
      code("Output", `
first program wins below 190`),
      text("So for small lists the \"slow\" method is the right one. Real sorting libraries therefore use a merge or quick method for large parts and insertion sort for small parts."),
    ],
    check: {
      question: "A list of 100 values has exactly 7 inversions. How many cards does insertion sort move one place to the right?",
      options: ["100", "7", "4,950", "About 50"],
      answer: 1,
      why: "Each move repairs exactly one inversion, and at the end there are none. So 7 inversions mean 7 moves.",
    },
  },
  {
    slug: "growth-with-constants",
    title: "What O really promises",
    summary: "Prove statements about growth by naming two constants, and learn which rules that sound right are false.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("You have met O(n) as a short way to say \"about as much work as there are things\". That is enough for daily talk. To prove something, we need the exact meaning. It is one sentence with two numbers."),
      heading("The definition in slow motion"),
      text("Let `f(n)` and `g(n)` be two amounts of work that depend on the size `n`. We say `f(n) = O(g(n))` if you can name two fixed numbers `c` and `s` such that"),
      text("`f(n) <= c * g(n)` for every `n` that is at least `s`."),
      list(
        "`c` is a factor. It says that we do not care whether the machine is three times faster.",
        "`s` is a start. It says that we do not care about small sizes.",
        "\"Fixed\" is the important word. You must choose `c` and `s` once. They may not grow with `n`.",
      ),
      text("Two relatives use the same idea. `f(n) = Ω(g(n))`, read \"omega\", turns the sign round: `f(n) >= c * g(n)` with some fixed `c` above zero. `f(n) = Θ(g(n))`, read \"theta\", means both at once: `f` runs in a tube between two multiples of `g`."),
      note("The sign `=` is an old habit here, not a real \"equal\". It means \"belongs to the family\". You cannot turn it round: `n = O(n * n)` is true, and `O(n * n) = n` has no meaning."),
      heading("Find the numbers"),
      text("Claim: `3n² + 10n + 5 = Θ(n²)`. Here `n²` means n times n."),
      text("From below it is easy. The parts `10n` and `5` are not negative, so `3n² + 10n + 5 >= 3n²`. Take `c = 3`."),
      text("From above, try `c = 4`. We need `3n² + 10n + 5 <= 4n²`, which is the same as `10n + 5 <= n²`. For `n = 10` this says `105 <= 100`, which is false. For `n = 11` it says `115 <= 121`, which is true. For larger `n` it stays true: one step more adds 10 on the left and more than 20 on the right. So take `s = 11`. Done."),
      text("There are many right answers. With `c = 18`, the start `s = 1` works, because `10n` is at most `10n²` and `5` is at most `5n²`. Nobody asks for the best numbers."),
      code("Look for the start", `
def first_start(f, bound, limit=3000):
    """smallest s such that f(n) <= bound(n) for all n from s to limit"""
    s = 1
    for n in range(1, limit + 1):
        if f(n) > bound(n):
            s = n + 1
    return s if s <= limit else None

f = lambda n: 3 * n * n + 10 * n + 5
print("c = 4 :", first_start(f, lambda n: 4 * n * n))
print("c = 18:", first_start(f, lambda n: 18 * n * n))
print("c = 3 :", first_start(f, lambda n: 3 * n * n))`),
      code("Output", `
c = 4 : 11
c = 18: 1
c = 3 : None`),
      text("`None` means that no start up to 3,000 works. With `c = 3` this will never change, because `10n + 5` is always too much. The program helps you to guess. The proof is the three lines of algebra above, since they speak about all `n`."),
      heading("How to prove that it is not true"),
      text("Claim: `n²` is not `O(n)`. Suppose somebody names a `c`. Then `n² <= c * n` would have to hold for all large `n`. Divide both sides by `n`: `n <= c`. But `n` grows past every fixed number. So whatever `c` they name, we find an `n` that breaks it. This is the pattern for all \"not\" proofs: assume that the numbers exist, and show a size where they fail."),
      heading("Four rules that are safe"),
      list(
        "Only the largest part counts: a sum of two amounts is `Θ` of the larger one. Proof: the larger one is at most the sum, and the sum is at most twice the larger one.",
        "Chains work: if `f = O(g)` and `g = O(h)`, then `f = O(h)`. Multiply the two factors, and take the later start.",
        "The base of a logarithm does not matter. Going from base 2 to base 10 divides by the fixed number 3.32. That is only another `c`.",
        "Every power beats every logarithm, and every growth such as `1.01` to the power `n` beats every power of `n`. It may take a while. `n` to the power 10 is ahead for a long time.",
      ),
      code("How long is \"in the end\"?", `
from math import log
n = 2
while n * log(1.01) <= 10 * log(n):      # compare the logarithms, the numbers are huge
    n += 1
print("1.01 to the power n is larger than n to the power 10 from n =", n)`),
      code("Output", `
1.01 to the power n is larger than n to the power 10 from n = 9170`),
      heading("Four rules that sound right and are false"),
      text("First: \"a factor never matters, so `2n` and `n` are the same everywhere.\" In an exponent they are not. `2^(n+1)` means 2 multiplied by itself `n + 1` times. That is `2 * 2^n`, so it is `O(2^n)` with `c = 2`. But `2^(2n)` is `2^n * 2^n`. Here the \"factor\" is `2^n`, and it grows. So `2^(2n)` is not `O(2^n)`."),
      text("Second: \"if `f = O(g)`, then `2^f = O(2^g)`.\" The example above breaks it: `f = 2n` and `g = n`."),
      text("Third: \"of two functions, one is always `O` of the other.\" Take `g(n) = n`, and an `f` that is `n²` for even `n` and 1 for odd `n`. For even `n`, `f` runs away from every multiple of `g`. For odd `n`, `g` runs away from `f`. Neither is `O` of the other."),
      text("Fourth: \"this program needs at least O(n²).\" The sentence says nothing. `O` is an upper limit, and \"at least an upper limit\" allows everything. For a lower limit say `Ω(n²)`."),
      heading("Worst case and O are different things"),
      text("Many people think that O means the worst case, Ω the best and Θ the average. That is a mix of two questions. First choose which inputs you talk about: the worst, the best, or an average. That gives a function of `n`. Then describe this function with O, Ω or Θ."),
      text("So this is a good sentence: \"The worst case of insertion sort is Θ(n²), and its best case is Θ(n).\" And this one is false: \"Insertion sort is Θ(n²)\", because it does not hold for every input. \"Insertion sort is O(n²)\" is true for every input."),
      heading("A useful example: the logarithm of a product"),
      text("`n!`, read \"n factorial\", is `1 * 2 * 3 * ... * n`. How large is `lg(n!)`? The logarithm turns a product into a sum: `lg 1 + lg 2 + ... + lg n`. We need this number later for a famous proof."),
      text("From above: there are `n` parts, and each is at most `lg n`. So the sum is at most `n * lg n`."),
      text("From below: throw away the smaller half of the parts. The `n/2` parts that are left are each at least `lg(n/2)`, which is `lg n - 1`. So the sum is at least `(n/2) * (lg n - 1)`. For `n` from 4 on, `lg n - 1` is at least half of `lg n`. So the sum is at least a quarter of `n * lg n`."),
      text("Together: `lg(n!) = Θ(n * lg n)`. Throwing away half is a trick that you can use for many sums."),
      code("Check the tube", `
from math import log2
total = 0
for n in range(1, 100001):
    total += log2(n)
    if n in (10, 1000, 100000):
        print(n, round(total / (n * log2(n)), 3))
    assert n < 4 or n * log2(n) / 4 <= total <= n * log2(n)`),
      code("Output", `
10 0.656
1000 0.856
100000 0.913`),
      text("The quotient stays between 1/4 and 1, as proved, and creeps slowly towards 1."),
      heading("Two small letters"),
      text("`f = o(g)`, \"little o\", means that `f` becomes tiny compared with `g`: for every factor `c`, even 0.001, there is a start from which `f <= c * g`. So `n = o(n²)`, but `n` is not `o(2n)`. With the large O you may choose one `c`. With the little o somebody else chooses, and you must always find a start."),
    ],
    check: {
      question: "Which statement is true?",
      options: ["2^(2n) = O(2^n), because 2 is only a factor", "An algorithm that is O(n²) is slow for every input", "A running time of at least O(n) is a useful promise", "5n + 40 = O(n²)"],
      answer: 3,
      why: "With c = 45 and start 1 it holds, since both parts are at most n² times their factor. O is only an upper limit and may be generous.",
    },
  },
  {
    slug: "guess-and-prove",
    title: "Recurrences: draw the tree, guess, prove",
    summary: "Find the running time of a program that calls itself, first with a picture, then with a proof that has no holes.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Merge sort calls itself twice with half of the list, and then needs about `n` steps to join the halves. We write this as"),
      text("`T(n) = 2 * T(n/2) + n`, and `T(1) = 0`."),
      text("`T(n)` means \"the time for size n\". Such a rule is called a recurrence, because `T` occurs again on the right side. It is correct, but it does not tell you directly how large `T(1000000)` is. In this lesson you learn to turn it into a normal formula."),
      heading("First the picture"),
      text("Draw the calls as a tree and write the own work of each call into its circle. \"Own work\" means the part that is not inside the smaller calls."),
      list(
        "Top: one call, own work `n`.",
        "Next level: two calls, own work `n/2` each. Together `n`.",
        "Next level: four calls with `n/4`. Together `n` again.",
      ),
      text("Every level costs `n`. How many levels are there? The size is halved until it is 1, and that takes `lg n` steps. So the guess is `T(n) = n * lg n`."),
      text("A picture is a good way to find a guess. For a proof, we must exclude that something was overlooked in \"and so on\"."),
      heading("Then the proof"),
      text("The method is called substitution: put the guess into the rule and see whether it fits. It is a proof by induction. That means: we may use the claim for all smaller sizes, and must show it for the size `n`."),
      text("Claim: for powers of two, `T(n) = n * lg n`."),
      list(
        "Smallest case: `1 * lg 1 = 0`. This is `T(1)`.",
        "Step: suppose that the claim is true for `n/2`. Then `T(n) = 2 * (n/2) * lg(n/2) + n`. Now `lg(n/2)` is `lg n - 1`, since halving once more is one step less. So we get `n * (lg n - 1) + n`, and this is `n * lg n`. Done.",
      ),
      text("What about sizes such as 1,000 that are not a power of two? One half is then larger than the other. Usually it is enough to know that `T` grows with `n`: 1,000 lies between 512 and 1,024, so `T(1000)` lies between their values. The order of growth stays the same."),
      heading("The hole that beginners fall into"),
      text("Watch this \"proof\" that merge sort is linear. Guess `T(n) <= c * n`. Then `T(n) <= 2 * c * n/2 + n = c * n + n`, \"and that is O(n)\"."),
      text("Wrong! We had to show `T(n) <= c * n` with the same `c`. We got `(c + 1) * n`. On each level, the factor grows by one, and after `lg n` levels it is not fixed any more. That is exactly the `lg n` that was lost."),
      note("In the step you must reach the very same formula, with the same constant. \"Of the same order\" is not enough."),
      heading("When the guess is right and the proof does not work"),
      text("A tree with `n` leaves is built by `T(n) = 2 * T(n/2) + 1`, with `T(1) = 1`. We count the nodes. The guess `T(n) <= c * n` is true. But the step gives `c * n + 1`, one too much."),
      text("You might try a larger guess. The better way is surprising: claim more. Try `T(n) <= c * n - 1`. Now the step gives `2 * (c * n/2 - 1) + 1 = c * n - 1`. It fits! With `c = 2`, the smallest case fits as well. In fact the tree has exactly `2n - 1` nodes."),
      text("Why does a stronger claim make the proof easier? Because you may use it, too. Each of the two smaller calls gives you its \"minus 1\" as a present."),
      heading("Uneven parts"),
      text("Suppose that a program always splits badly: one part gets a quarter, the other three quarters. `T(n) = T(n/4) + T(3n/4) + n`."),
      text("Draw the tree. Every level still costs at most `n`, because the parts of a level never overlap. The shortest way down divides by 4 each time, the longest one multiplies by 3/4. The longest way ends after `log n` steps to the base `4/3`, which is about `2.41 * lg n`. So the guess is again a multiple of `n * lg n`."),
      text("Proof: suppose `T(m) <= d * m * lg m` for all smaller `m`. Then"),
      code("The step for uneven parts", `
T(n) <= d * n/4 * lg(n/4)  +  d * 3n/4 * lg(3n/4)  +  n
     =  d * n/4 * (lg n - 2)  +  d * 3n/4 * (lg n - 0.415)  +  n
     =  d * n * lg n  -  d * n * 0.811  +  n`),
      text("Here 0.415 is `lg(4/3)`, and `0.25 * 2 + 0.75 * 0.415` is 0.811. This is at most `d * n * lg n` as soon as `d * 0.811` is at least 1. So `d = 1.24` is enough."),
      text("A split of one quarter to three quarters costs only a quarter more than a perfect split. This is good news for quicksort, and we come back to it."),
      code("Compare the rules with the claims", `
from functools import lru_cache
from math import log2

@lru_cache(None)
def merge(n):  return 0 if n == 1 else merge(n // 2) + merge(n - n // 2) + n

@lru_cache(None)
def nodes(n):  return 1 if n == 1 else nodes(n // 2) + nodes(n - n // 2) + 1

@lru_cache(None)
def uneven(n): return 0 if n < 4 else uneven(n // 4) + uneven(n - n // 4) + n

for n in (16, 1000, 2**20):
    print(n, round(merge(n) / (n * log2(n)), 3), round(uneven(n) / (n * log2(n)), 3))
assert all(merge(2**k) == 2**k * k for k in range(21))
assert all(nodes(n) == 2 * n - 1 for n in range(1, 5000))
assert all(uneven(n) <= 1.24 * n * log2(n) for n in range(2, 5000))`),
      code("Output", `
16 1.0 0.984
1000 1.001 1.155
1048576 1.0 1.195`),
      heading("Levels that get cheaper"),
      text("Now `T(n) = 2 * T(n/3) + n`. The top costs `n`. The next level has two calls with `n/3`, together `2n/3`. The next one costs `4n/9`. Each level costs two thirds of the one above."),
      text("How much is `1 + 2/3 + 4/9 + ...`? Call the sum `S`. Everything after the first 1 is two thirds of the whole sum again. So `S = 1 + 2/3 * S`, and that gives `S = 3`. However many levels there are, the total stays below `3n`."),
      text("The proof is one line: if `T(m) <= 3m` for smaller sizes, then `T(n) <= 2 * 3 * n/3 + n = 3n`."),
      text("A sum in which every part is the same fraction `r` of the part before is called a geometric sum. For `r` below 1, it stays below `1 / (1 - r)`. Here that is `1 / (1/3) = 3`. Remember this formula. It appears in half of the lessons to come."),
      heading("A trick for square roots"),
      text("`T(n) = T(√n) + 1`: in every round, only the square root of the size is left. How many rounds are there until 2?"),
      text("Write `n` as a power of two: `n = 2^m`, so `m = lg n`. The square root of `2^m` is `2^(m/2)`. In terms of `m`, the rule says: `m` is halved in each round. That takes `lg m` rounds. So the answer is `lg(lg n)`. For a number with 20 digits, `m` is about 66, and only 6 or 7 rounds are needed."),
      text("Giving the size a new name turned a strange rule into a well-known one."),
      heading("The recipe"),
      steps(
        "Write the rule, with the own work and a smallest case.",
        "Draw three levels of the tree and add up each level.",
        "Do all levels cost the same, or is it a geometric sum? This gives the guess.",
        "Prove the guess with the same constant. If only a small rest is too much, claim a little more.",
        "Let a program compare the rule with your formula for many sizes.",
      ),
    ],
    check: {
      question: "In a proof for `T(n) <= c * n` you arrive at `T(n) <= c * n + 5`. What do you know?",
      options: ["The claim is proved, because 5 does not matter", "The claim is false", "This step proves nothing yet, but a claim such as `c * n - 5` could work", "You must choose a larger `c`"],
      answer: 2,
      why: "The step must end with exactly the claimed formula. A rest is not allowed, but a stronger claim gives you something to subtract.",
    },
  },
  {
    slug: "master-method-proved",
    title: "Why the master method is true",
    summary: "Follow one sum through the levels of a recursion and understand all three cases instead of learning a table by heart.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("There is a well-known table for recurrences, the master theorem. Most people learn its three cases by heart and forget them after the exam. You can derive it in ten minutes. Then you never have to learn it, and you also see where it fails."),
      heading("The kind of program we look at"),
      text("A call with size `n` starts `a` smaller calls. Each gets the size `n/b`. The own work, for splitting and joining, is `n^d`, which means `n` to the power `d`."),
      text("`T(n) = a * T(n/b) + n^d`"),
      list(
        "Merge sort: `a = 2`, `b = 2`, `d = 1`.",
        "Binary search: `a = 1`, `b = 2`, `d = 0`, because `n^0` is 1.",
        "Three products of half the length instead of four: `a = 3`, `b = 2`, `d = 1`.",
      ),
      heading("The cost of one level"),
      text("Number the levels 0, 1, 2 from the top. On level `j`"),
      list(
        "there are `a^j` calls, since each level has `a` times as many as the one above;",
        "each call has the size `n / b^j`;",
        "each call does the own work `(n / b^j)^d`, which is `n^d / (b^d)^j`.",
      ),
      text("Multiply the number of calls by the work of one: `n^d * (a / b^d)^j`."),
      text("Everything depends on one number, `r = a / b^d`. It says how the work changes from one level to the next. Above, `a` pushes upwards: more calls. Below, `b^d` pushes downwards: each call is cheaper. It is a tug of war, and there are three possible ends."),
      heading("The three ends"),
      text("If `r` is below 1, each level is cheaper than the one above. The sum is geometric and stays below `1 / (1 - r)` times the top level. So the top decides: `Θ(n^d)`."),
      text("If `r` is exactly 1, all levels cost the same, `n^d`. There are about `log n` levels. So the total is `Θ(n^d * log n)`."),
      text("If `r` is above 1, each level costs more than the one above. Read the sum from the bottom: seen from there, each level is a fixed fraction of the one below. So the lowest level decides, up to a fixed factor. We only have to count the smallest calls, the leaves."),
      text("How many leaves are there? The size reaches 1 after `log n` steps, to the base `b`. So there are `a^(log_b n)` leaves. This looks ugly, but it is the same as `n^(log_b a)`. To see it, take the logarithm to the base `b` of both. Each gives `log_b n * log_b a`. Equal logarithms mean equal numbers."),
      text("So the third result is `Θ(n^(log_b a))`. For the three products it is `n^(log_2 3)`, about `n^1.585`."),
      code("Look at the levels", `
def levels(a, b, d, n):
    cost, calls = [], 1
    while n >= 1:
        cost.append(calls * n ** d)
        calls *= a
        n //= b
    return cost

for name, a, b, d, n in [("top wins", 2, 2, 2, 64), ("draw", 2, 2, 1, 64),
                         ("leaves win", 3, 2, 1, 64)]:
    c = levels(a, b, d, n)
    print(name, "r =", a / b ** d, c, "sum", sum(c))`),
      code("Output", `
top wins r = 0.5 [4096, 2048, 1024, 512, 256, 128, 64] sum 8128
draw r = 1.0 [64, 64, 64, 64, 64, 64, 64] sum 448
leaves win r = 1.5 [64, 96, 144, 216, 324, 486, 729] sum 2059`),
      text("In the first line, the top is 4,096, and the whole sum is not even twice as much. In the last line, the leaves are 729, and the sum is below three times that number, because `1 / (1 - 2/3) = 3`."),
      note("You do not need the table. Calculate the cost of the top level and of the leaves. If one is larger by a power of `n`, it is the answer. If they are equal, multiply by `log n`."),
      heading("What if the own work is not a power?"),
      text("In general, the own work is some function `f(n)`. The idea stays: compare `f(n)`, the top, with `n^(log_b a)`, the leaves."),
      text("The word \"larger\" must be taken seriously here. It means larger by a power, for example by `n^0.1`. Look at `T(n) = 2 * T(n/2) + n * lg n`. The leaves are `n`, the top is `n * lg n`. The top is larger, but only by `lg n`, and this is less than every power. So neither end wins clearly."),
      text("Add up the levels to get the answer. Level `j` costs `n * lg(n / 2^j)`, which is `n * (lg n - j)`. The sum is `n` times `lg n + (lg n - 1) + ... + 1`. You know this sum from the second lesson. With `L = lg n` it is `n * L * (L + 1) / 2`. So the result is `Θ(n * lg n * lg n)`."),
      text("There is a second condition if the top wins. The levels must really get cheaper: `a * f(n/b) <= r * f(n)` with a fixed `r` below 1. For powers of `n` this is always so. Only strange functions that jump up and down break it."),
      heading("Does rounding spoil it?"),
      text("Real sizes are whole numbers. A list of 7 is split into 3 and 4. So the size on the next level is not `n/2` but up to one more. Does this error grow?"),
      text("After one level, the size is at most `n/b + 1`. After two levels it is at most `n/b² + 1/b + 1`. After any number of levels it is at most `n/b^j + 1 + 1/b + 1/b² + ...`. The last part is a geometric sum. It stays below `b / (b - 1)`, and for `b = 2` that is 2."),
      text("So rounding never adds more than 2 to a size, however deep the recursion goes. That changes the constant, not the order of growth."),
      heading("Use it: when is a clever idea worth it?"),
      text("Somebody shows you a program for a table problem: 7 calls with half of the size, and `n²` own work. Its cost is `n^(log_2 7)`, about `n^2.807`. You have another idea with a quarter of the size and also `n²` own work. How many calls may you make and still be faster?"),
      text("Your cost is `n^(log_4 a)`, as long as the leaves decide. It is lower if `log_4 a` is below `log_2 7`. A logarithm to the base 4 is half of the one to the base 2. So `log_2 a` must be below `2 * log_2 7`, which is `log_2 49`. The answer: at most 48 calls."),
      heading("Use it: the hidden cost of a copy"),
      text("In Python, `a[:m]` copies a part of the list. That is own work. Watch what this does to binary search written with slices:"),
      code("Copying changes the recurrence", `
def search(a, x, copied):
    """is x in the sorted list a? copied[0] counts the values that were copied"""
    if not a:
        return False
    m = len(a) // 2
    if a[m] == x:
        return True
    part = a[:m] if x < a[m] else a[m + 1:]
    copied[0] += len(part)
    return search(part, x, copied)

for n in (1000, 1000000):
    c = [0]
    search(list(range(n)), -1, c)
    print(n, "copied values:", c[0])`),
      code("Output", `
1000 copied values: 994
1000000 copied values: 999993`),
      text("With borders instead of copies, the rule is `T(n) = T(n/2) + 1`, a draw, so `Θ(log n)`. With copies it is `T(n) = T(n/2) + n/2`. Here `r` is 1/2, the top wins, and the search costs `Θ(n)`. Reading the list from the front would be as good."),
      text("In merge sort, the same copies do no harm. The own work is `n` anyway, and the copies only change its factor. So \"copies are slow\" is no useful rule. Put them into the recurrence and look which end wins."),
    ],
    check: {
      question: "A program makes 9 calls with a third of the size, and its own work is `n²`. What is its running time?",
      options: ["Θ(n²), because the top level decides", "Θ(n² log n), because all levels cost the same", "Θ(n³), because there are three thirds", "Θ(9n)"],
      answer: 1,
      why: "r = 9 / 3² = 1. It is a draw, so the cost of one level is multiplied by the number of levels.",
    },
  },
  {
    slug: "counting-with-yes-and-no",
    title: "Chance, counted with yes and no",
    summary: "Split a random number into tiny yes-or-no questions, prove that a shuffle is fair, and choose well without going back.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("Some programs use chance, and for others the input comes by chance. In both cases we want to know the average. There is one tool that solves most of these questions. It is almost too simple."),
      heading("An indicator"),
      text("An indicator is a number that is 1 if something happens and 0 if not. \"It rains tomorrow\" is a yes-or-no question. The indicator of rain is 1 on rainy days."),
      text("The expected value of a random number is its average over very many tries. For an indicator, it is simply the probability. If it rains on 30 of 100 days, the average of the ones and zeros is 0.3."),
      text("And there is a rule: the expected value of a sum is the sum of the expected values. It is also true if the parts influence each other. That is what makes it so strong. Imagine a table with one row for each try and one column for each indicator. You can add the rows first or the columns first. The total is the same."),
      text("So the plan is always the same: write a complicated number as a sum of indicators, find each probability, and add."),
      heading("The coats"),
      text("`n` guests give away their coats, and at the end each gets a random one. How many get their own? The coats influence each other: if the first `n - 1` are right, the last must be right, too. But the rule does not care."),
      text("For each guest, the probability is `1/n`. There are `n` guests. So the expected number is `n * 1/n = 1`. For 10 guests or for 10,000, on average exactly one goes home in the right coat."),
      heading("Prove that a shuffle is fair"),
      text("A shuffle is fair if each of the `n!` orders has the same probability. This is the usual one:"),
      code("The usual shuffle, from the front", `
for i in 0 .. n-1:
    j = random place from i to n-1
    swap a[i] and a[j]`),
      text("We take an invariant, as in the first lesson, but this time it speaks about probability. The sentence: before round `i`, every possible choice of `i` values in order stands in the first `i` places with the same probability, `1 / (n * (n - 1) * ... * (n - i + 1))`."),
      list(
        "Start: for `i = 0` there is one possible choice, the empty one, with probability 1.",
        "Step: suppose that a certain row of `i` values stands in front, with the probability above. Round `i` puts one of the other `n - i` values behind it, each with probability `1 / (n - i)`. Multiply the two, and you have the sentence for `i + 1`.",
        "End: for `i = n`, each full order has the probability `1 / n!`.",
      ),
      heading("Two shuffles that look fair"),
      text("First wrong idea: in each round, swap with a random place of the whole list. This seems even more random. Count for three cards: there are 3 rounds with 3 possibilities, so `3 * 3 * 3 = 27` equally likely ways. They should be shared equally by 6 orders. But 27 cannot be divided by 6. So it must be unfair, without looking any further."),
      text("Second wrong idea: \"a card must not stay where it is, so choose `j` from `i + 1`\". Then some orders never occur, for example the old one. A program can count this exactly by trying every way:"),
      code("Every way of three shuffles", `
from itertools import product
from collections import Counter

def outcomes(n, choices):
    """choices(i) lists the places that round i may swap with"""
    count = Counter()
    for js in product(*[choices(i) for i in range(n)]):
        a = list("ABC"[:n])
        for i, j in enumerate(js):
            a[i], a[j] = a[j], a[i]
        count["".join(a)] += 1
    return dict(sorted(count.items()))

print("fair      ", outcomes(3, lambda i: range(i, 3)))
print("whole list", outcomes(3, lambda i: range(3)))
print("never stay", outcomes(3, lambda i: range(i + 1, 3) if i < 2 else [2]))`),
      code("Output", `
fair       {'ABC': 1, 'ACB': 1, 'BAC': 1, 'BCA': 1, 'CAB': 1, 'CBA': 1}
whole list {'ABC': 4, 'ACB': 5, 'BAC': 5, 'BCA': 5, 'CAB': 4, 'CBA': 4}
never stay {'BCA': 1, 'CAB': 1}`),
      text("There is a third trap. Turn the whole list round by a random number of places. Then every card is at every place with probability `1/n`. Still it is a bad shuffle, because only `n` of the `n!` orders can occur. So \"each card is equally likely at each place\" is too weak as a definition of fair."),
      note("Do not shuffle by sorting with a comparison that answers at random. Such a comparison contradicts itself. The result is uneven, and some sorting programs even stop with an error."),
      heading("Waiting for the last sticker"),
      text("A chocolate bar contains one of `n` different stickers. How many bars do you buy until you have all?"),
      text("Cut the time into stages. In a stage you have `k` different stickers and wait for a new one. The probability that a bar brings a new one is `(n - k) / n`. If something succeeds with probability `p`, you wait `1/p` tries on average. So this stage takes `n / (n - k)` bars."),
      text("Add the stages for `k = 0` to `n - 1`: `n/n + n/(n-1) + ... + n/1`. That is `n * (1 + 1/2 + 1/3 + ... + 1/n)`. The sum in brackets is called the harmonic number `H`, and it is close to `ln n + 0.58`, where `ln` is the natural logarithm. For 50 stickers, `H` is about 4.5, so you need 225 bars. The last sticker alone takes 50 of them."),
      text("The same number tells you how many random requests it takes until each of 50 servers has got at least one."),
      heading("Long runs are normal"),
      text("Throw a coin 1,000 times. How long is the longest run of heads? Most people guess 4 or 5."),
      text("For a run of length `k` at a fixed place, the probability is 1/2 multiplied by itself `k` times. There are about `n` places to start. So we expect about `n / 2^k` runs of length `k`. For `k = lg n`, this is 1. So a run of about `lg n` is to be expected, and for 1,000 throws that is 10."),
      text("And much longer? For `k = 2 * lg n`, the expected number is `n / n² = 1/n`. The probability is at most this number. So a run of 20 in 1,000 throws is really strange, and a run of 10 is not."),
      text("Use this when you look at logs. Ten failures in a row do not prove a cause, if every second request fails anyway."),
      heading("Choose without going back"),
      text("You look at `n` flats, one after the other, in random order. After each visit you must say yes or no at once. You want the very best one. What do you do?"),
      text("A plan: look at the first `k` flats and refuse them all. Then take the first one that is better than all of them. If none comes, you have lost."),
      text("When does this succeed with the best flat at place `i`, counted from 1? The place `i` must be after `k`, and nothing between may have been taken. So the best of the first `i - 1` must lie among the first `k`. This has the probability `k / (i - 1)`. The best flat is at place `i` with probability `1/n`. Add up over all `i` from `k + 1` to `n`:"),
      text("`P = k/n * (1/k + 1/(k+1) + ... + 1/(n-1))`"),
      code("The best k, exactly and by trial", `
import random

def chance(n, k):
    return k / n * sum(1 / i for i in range(k, n))

def trial(n, k):
    a = random.sample(range(n), n)
    limit = max(a[:k])
    return next((x for x in a[k:] if x > limit), -1) == n - 1

random.seed(11)
for n in (10, 100, 1000):
    k = max(range(1, n), key=lambda k: chance(n, k))
    hits = sum(trial(n, k) for _ in range(20000)) / 20000
    print(n, "best k:", k, "chance:", round(chance(n, k), 3), "trial:", round(hits, 3))`),
      code("Output", `
10 best k: 3 chance: 0.399 trial: 0.4
100 best k: 37 chance: 0.371 trial: 0.371
1000 best k: 368 chance: 0.368 trial: 0.37`),
      text("The best `k` is about `n / 2.718`, so 37 percent of all. And the chance to get the very best is about 37 percent as well, even for a million flats. A blind choice from a million would have a chance of one in a million."),
    ],
    check: {
      question: "In a shuffle for 4 cards, each of 4 rounds chooses one of 4 places with equal chance. Why is it unfair?",
      options: ["Because four rounds are too few", "Because random numbers are never really random", "Because 256 equally likely ways cannot be shared equally by 24 orders", "Because the last card never moves"],
      answer: 2,
      why: "4 to the power 4 is 256, and 256 / 24 is not a whole number. So some orders must be more likely than others.",
    },
  },
  {
    slug: "heaps-counted",
    title: "Heaps: why building is cheaper than it looks",
    summary: "Prove that a heap is built in linear time, choose the number of children on purpose, and use a sorted grid as a heap.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A heap is a tree in an array in which no parent is larger than its children. So the smallest value is on top. You know how a value rises or sinks. This lesson asks for the exact cost, and the answers are better than you expect."),
      heading("Some facts about the shape"),
      text("Number the places from 1. The children of place `i` are `2i` and `2i + 1`, and the parent is `i // 2`, where `//` means \"divide and round down\"."),
      list(
        "The places after `n // 2` have no children, because `2i` would be larger than `n`. So half of all nodes are leaves.",
        "The height of a node is the number of steps down to the farthest leaf below it. Leaves have height 0. The root has height `lg n`, rounded down.",
        "At most `n / 2^(h+1)` nodes, rounded up, have the height `h`. For `h = 0` it is half of the nodes, for `h = 1` a quarter, for `h = 2` an eighth.",
      ),
      text("A heap is not sorted. The largest value of all can be any of the leaves, so in half of the places."),
      heading("Two ways to build"),
      text("The first way adds the values one by one at the end and lets each rise. In the worst case, each new value is smaller than all before and rises to the top. Half of the nodes are at the bottom, and each of these climbs about `lg n` steps. That makes `Θ(n * lg n)`."),
      text("The second way puts all values into the array at once. Then it goes backwards from the last parent to the root and lets each value sink. Why is the result right? Use an invariant: before we handle place `i`, all trees that begin at a place after `i` are heaps. At the start these are only leaves, and one single value is a heap. Sinking the value at `i` joins two heaps and one value to a larger heap. At the end, the tree at place 1 is a heap, and that is everything."),
      heading("The cost of sinking"),
      text("A value at height `h` sinks at most `h` steps. So the total is at most the sum of all heights:"),
      text("`n/4 * 1 + n/8 * 2 + n/16 * 3 + ...`"),
      text("Take `n/2` out, and `1/2 + 2/4 + 3/8 + 4/16 + ...` is left. How much is it? Write each part as a column of ones and add along the rows:"),
      code("The sum of h / 2^h", `
1/2 + 1/4 + 1/8 + 1/16 + ...   = 1
      1/4 + 1/8 + 1/16 + ...   = 1/2
            1/8 + 1/16 + ...   = 1/4
                  1/16 + ...   = 1/8
together                         2`),
      text("So the total is at most `n/2 * 2 = n` steps. Building a heap this way is linear."),
      text("Compare the two ways. In both, the way between the root and the bottom is `lg n` long. But rising makes the many leaves travel far. Sinking makes the many leaves travel not at all, and only the one root travels far. The same tree, the same distances, but the crowd stands at the good end."),
      code("Count the swaps of both ways", `
def rise(a, i):
    steps = 0
    while i > 1 and a[i] < a[i // 2]:
        a[i], a[i // 2] = a[i // 2], a[i]
        i //= 2; steps += 1
    return steps

def sink(a, i, n):
    steps = 0
    while 2 * i <= n:
        c = 2 * i
        if c < n and a[c + 1] < a[c]:
            c += 1
        if a[i] <= a[c]:
            break
        a[i], a[c] = a[c], a[i]
        i = c; steps += 1
    return steps

def is_heap(a, n):
    return all(a[i // 2] <= a[i] for i in range(2, n + 1))

for n in (1000, 100000):
    a = [None] + list(range(n, 0, -1))          # falling: bad for both
    one = sum(rise(a, i) for i in range(1, n + 1))
    assert is_heap(a, n)
    b = [None] + list(range(n, 0, -1))
    two = sum(sink(b, i, n) for i in range(n // 2, 0, -1))
    assert is_heap(b, n) and two <= n
    print(n, "rising:", one, " sinking:", two)`),
      code("Output", `
1000 rising: 7987  sinking: 992
100000 rising: 1468946  sinking: 99990`),
      text("The number for sinking stays just below `n`, exactly as proved."),
      note("The first way is still needed when values arrive one after the other. For random values, a new one rises only a few steps on average, so in daily use the difference is small. The proof speaks about the worst case."),
      heading("How many children should a node have?"),
      text("Nobody said that a parent must have two children. With `d` children, the tree gets flatter: its height is `log n` to the base `d`."),
      list(
        "Rising compares with one parent per level. So it costs `log_d n` comparisons. More children make it cheaper.",
        "Sinking must find the smallest of `d` children on each level, and compare with it. That costs `d * log_d n`. Too many children make it expensive.",
      ),
      text("So choose `d` by the use. In Dijkstra's method on a graph with `n` nodes and `m` edges, values can rise `m` times but are taken out only `n` times. The total is about `m * log_d n + n * d * log_d n`. Both parts are equal if `d` is about `m / n`, the average number of edges per node."),
      code("Comparisons for one rise and one removal", `
from math import log
n = 10**6
for d in (2, 3, 4, 8, 16):
    levels = log(n) / log(d)
    print("d =", d, " rise:", round(levels, 1), " remove:", round(d * levels, 1))`),
      code("Output", `
d = 2  rise: 19.9  remove: 39.9
d = 3  rise: 12.6  remove: 37.7
d = 4  rise: 10.0  remove: 39.9
d = 8  rise: 6.6  remove: 53.2
d = 16  rise: 5.0  remove: 79.7`),
      text("Three children give the cheapest removal by this count, and four are as good as two. In practice, four children often win, since neighbours in memory are read together. The timers in some systems use such heaps with four children."),
      heading("A sorted grid is a heap, too"),
      text("Take a grid in which every row grows to the right and every column grows downwards. Empty places hold \"infinity\", a value larger than all others. Then the smallest value is at the top left. Each value has two \"children\": the one to its right and the one below."),
      text("To remove the smallest, put infinity into its place and let it sink: swap with the smaller one of the right and lower neighbour, until both are not smaller. Each step goes one place right or down. In a grid with `m` rows and `k` columns there are at most `m + k - 2` such steps."),
      text("Why does the grid stay in order? Suppose that the right neighbour is the smaller one and moves left. It is not larger than the lower neighbour, so the column is right. It was already larger than everything above the gap, so that is right, too. Only the place that it left can be wrong, and that is where we go on."),
      code("Remove the smallest from a sorted grid", `
INF = float("inf")

def remove_smallest(g):
    r = c = 0
    smallest, g[0][0] = g[0][0], INF
    while True:
        right = g[r][c + 1] if c + 1 < len(g[0]) else INF
        below = g[r + 1][c] if r + 1 < len(g) else INF
        if min(right, below) == INF:
            return smallest
        if right <= below:
            g[r][c], g[r][c + 1] = right, INF; c += 1
        else:
            g[r][c], g[r + 1][c] = below, INF; r += 1

grid = [[2, 5, 9], [4, 6, INF], [8, 11, INF]]
print([remove_smallest(grid) for _ in range(7)])`),
      code("Output", `
[2, 4, 5, 6, 8, 9, 11]`),
      text("With `n` values in a square grid, one removal costs about `2 * √n` steps. For large `n` the heap is much better. But the grid answers one more question quickly: is a certain value inside? Start at the top right, and go left or down. In a heap you would have to look at almost everything."),
    ],
    check: {
      question: "Why does building by sinking need only about `n` steps although the tree has `lg n` levels?",
      options: ["Because the values are already half sorted", "Because swaps are cheaper than comparisons", "Because half of the nodes cannot sink at all, a quarter only one step, and so on", "Because the array has no gaps"],
      answer: 2,
      why: "The sum of all heights is what counts. Only very few nodes are high above the leaves.",
    },
  },
  {
    slug: "quicksort-by-pairs",
    title: "Quicksort: one short proof for the average",
    summary: "Find out how likely it is that two values are ever compared, and get the exact average cost of quicksort.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Quicksort chooses one value, the pivot, puts the smaller ones to its left and the larger ones to its right, and does the same with both parts. Everybody says that it takes `n log n` on average. Why? The proof is one of the most beautiful in this field, and you already have the tools: indicators and a sum."),
      heading("The partition and its sentence"),
      text("The heart is the walk that forms two groups. The pivot waits at the end of the part, at place `hi`. `b` is the border, the place where the next small value goes."),
      code("Partition with a checked invariant", `
import random
compared = 0

def partition(a, lo, hi, safe=False):
    global compared
    p, b = a[hi], lo
    for i in range(lo, hi):
        if safe:                                   # the sentence
            assert all(x < p for x in a[lo:b]) and all(x >= p for x in a[b:i])
        compared += 1
        if a[i] < p:
            a[i], a[b] = a[b], a[i]
            b += 1
    a[b], a[hi] = a[hi], a[b]
    return b

a = [6, 1, 9, 4, 7, 5]
print(partition(a, 0, 5, safe=True), a)`),
      code("Output", `
2 [1, 4, 5, 6, 7, 9]`),
      text("The sentence has two halves: from `lo` to just before `b`, all values are smaller than the pivot. From `b` to just before `i`, none is smaller. At the start, both groups are empty, so it is true. In a round, a large value simply joins the second group, because `i` grows. A small value changes places with the first large one, and the border moves. At the end, the pivot goes to the border and stands in its final place."),
      text("One walk compares the pivot with each other value once. The work of the whole program is about proportional to the number of comparisons. So we count comparisons."),
      heading("The worst case"),
      text("If the pivot is always the smallest or the largest, one part is empty. The walks have `n - 1`, `n - 2`, and so on comparisons, together `n * (n - 1) / 2`. With the last value as pivot, this happens for a list that is already in order. It also happens if all values are equal, whatever pivot you take, because \"not smaller\" puts all of them on one side."),
      heading("Bad splits are not so bad"),
      text("What if each split is 9 to 1? In the lesson about recurrences, you saw a tree with a quarter and three quarters. It is the same here: each level costs at most `n`, and the longest way down has `log n` levels to the base `10/9`. For a million values, these are 132 levels instead of 20. That is slower by a fixed factor, but not of another order. Only splits that leave a fixed number on one side, again and again, are a disaster."),
      text("So a random pivot does not need to be good. It is enough that it is not terrible most of the time."),
      heading("When are two values compared?"),
      text("Now the average for a random pivot. Write the values in sorted order: `z1`, `z2`, up to `zn`. The list itself is in any order."),
      text("Take two of them, `zi` and `zj`, with `zi` smaller. Look at the group of all values from `zi` to `zj`. It has `j - i + 1` members."),
      list(
        "As long as no member of the group is a pivot, the group stays together. Every other pivot is smaller than all of them or larger than all of them.",
        "At some moment, a member becomes the pivot for the first time. If it is one in the middle, `zi` goes left and `zj` goes right. They are never compared.",
        "If it is `zi` or `zj`, it is compared with all others of its part, so also with the other one. Once, and never again, because a pivot does not take part in later rounds.",
      ),
      text("Each member of the group is equally likely to be the first pivot. Two of them lead to a comparison. So the probability is"),
      text("`2 / (j - i + 1)`"),
      text("Neighbours in the sorted order are always compared. The smallest and the largest of a million values are compared with a probability of 2 in a million."),
      heading("Add all pairs"),
      text("The expected number of comparisons is the sum of these probabilities over all pairs, by the rule from the lesson about chance. Order the pairs by their distance `d = j - i`. There are `n - d` pairs with distance `d`, and each contributes `2 / (d + 1)`."),
      text("Each `n - d` is less than `n`. So the sum is less than `2n * (1/2 + 1/3 + ... + 1/n)`. The sum in brackets is below `ln n`. The result: on average, quicksort makes fewer than `2 * n * ln n` comparisons, for every input. That is `1.39 * n * lg n`."),
      text("If you add up exactly, you get `2 * (n + 1) * H - 4n`, where `H` is the harmonic number `1 + 1/2 + ... + 1/n`."),
      code("Measured, exact, and the simple bound", `
from math import log

def quicksort(a, lo, hi):
    while lo < hi:
        r = random.randint(lo, hi)
        a[r], a[hi] = a[hi], a[r]
        m = partition(a, lo, hi)
        if m - lo < hi - m:                     # recursion only for the smaller part
            quicksort(a, lo, m - 1); lo = m + 1
        else:
            quicksort(a, m + 1, hi); hi = m - 1

random.seed(5)
for n in (100, 1000, 10000):
    compared, runs = 0, 50
    for _ in range(runs):
        a = list(range(n))                      # sorted input, no problem now
        quicksort(a, 0, n - 1)
        assert a == list(range(n))
    H = sum(1 / k for k in range(1, n + 1))
    print(n, "measured", compared // runs, "exact", round(2 * (n + 1) * H - 4 * n),
          "bound", round(2 * n * log(n)))`),
      code("Output", `
100 measured 651 exact 648 bound 921
1000 measured 10935 exact 10986 bound 13816
10000 measured 156494 exact 155772 bound 184207`),
      text("The measured numbers lie close to the exact average. The input was sorted, the old worst case. It does not matter, because our chance comes from the program and not from the input."),
      note("There is a difference between \"fast for most inputs\" and \"fast on average for every input\". The first is a hope about your users. The second is a promise of the program. Only random choices inside the program give you the second."),
      heading("The memory for open calls"),
      text("In the bad case, recursion could go `n` levels deep and break the stack. The program above prevents this. It calls itself only for the smaller part, and handles the larger one with the loop."),
      text("Proof: the smaller part has at most half of the values. So each open call has at most half the size of the one that started it. After `lg n` levels the size is 1. The depth is at most `lg n`, for every input and every pivot."),
      heading("Three samples"),
      text("Take three random values and use the middle one as pivot. How much better is it? The chance that the pivot lies in the middle third of the values is 1/3 for one sample. For three samples it is 13/27, almost one half. Here is why: the middle sample falls into the lower third only if at least two of three samples do. That is `3 * 1/9 * 2/3 + 1/27`, which is 7/27. The same is true for the upper third. What is left is 13/27."),
      text("This saves about one seventh of the comparisons. It is still `n log n`. And it does not repair the case of many equal values. For that, form three groups: smaller, equal, larger."),
    ],
    check: {
      question: "The values 1 to 100 are sorted with a random pivot. How likely is it that 20 and 29 are compared at some time?",
      options: ["1/2", "2/100", "2/10", "They are always compared"],
      answer: 2,
      why: "The group from 20 to 29 has 10 members. Only if 20 or 29 is the first pivot among them are the two compared.",
    },
  },
  {
    slug: "limits-by-questions",
    title: "What no program can beat",
    summary: "Prove that no method at all can be faster than a certain limit, by counting questions and by playing against the program.",
    level: "advanced",
    minutes: 13,
    body: [
      text("So far we proved that one program is fast enough. Now we want a stronger kind of sentence: \"Nobody will ever write a program that needs fewer comparisons.\" How can you say something about programs that do not exist yet?"),
      text("The trick is to look only at what every such program must do: it must ask questions, and the answers must be enough to know the result."),
      heading("The tree of all questions"),
      text("Take any program that sorts by comparing. For a fixed number of values, for example 3, write down its first question. Each answer, yes or no, leads to a next question, and so on, until the program knows the order. This picture is called a decision tree."),
      code("A program for three values a, b, c", `
a < b ?
  yes: b < c ?
         yes:  a b c
         no:   a < c ?   yes: a c b    no: c a b
  no:  a < c ?
         yes:  b a c
         no:   b < c ?   yes: b c a    no: c b a`),
      text("Each run of the program is one way from the top to an end. The number of questions on the way is the number of comparisons. So the worst case is the longest way, the height of the tree."),
      heading("Count the ends"),
      text("Every order of the input must lead to its own end. If two different orders ended at the same place, the program would move the values in the same way for both, and one result would be wrong. For `n` values there are `n!` orders. So the tree needs at least `n!` ends."),
      text("A tree with two ways at each question has at most `2^h` ends if its height is `h`. One question gives 2 ends, and each further level doubles them."),
      text("Together: `2^h >= n!`, so `h >= lg(n!)`. In the lesson about O, we proved that `lg(n!)` is at least a quarter of `n * lg n`. So every program that sorts by comparing needs `Ω(n * lg n)` comparisons in the worst case."),
      note("The proof never says how the program works. It may be clever, long or strange. It only has to ask yes-or-no questions about two values."),
      heading("Can the limit be reached?"),
      text("For three values, `3! = 6` ends need a height of at least 3, because `2^2 = 4` is too small. The tree above has height 3. So it is the best possible. For small `n`, a program can search through all possible trees:"),
      code("Search for the best tree", `
from functools import lru_cache
from itertools import permutations, combinations
from math import factorial, log2, ceil

def best_worst_case(n):
    pairs = list(combinations(range(n), 2))

    @lru_cache(None)
    def possible(orders, q):
        """can q questions tell apart all orders in this set?"""
        if len(orders) <= 1:
            return True
        if len(orders) > 2 ** q:                 # too many ends for this height
            return False
        for a, b in pairs:
            yes = frozenset(o for o in orders if o[a] < o[b])
            no = orders - yes
            if yes and no and possible(yes, q - 1) and possible(no, q - 1):
                return True
        return False

    q = 0
    while not possible(frozenset(permutations(range(n))), q):
        q += 1
    return q

for n in (2, 3, 4, 5):
    print(n, "values: limit", ceil(log2(factorial(n))), " best tree", best_worst_case(n))`),
      code("Output", `
2 values: limit 1  best tree 1
3 values: limit 3  best tree 3
4 values: limit 5  best tree 5
5 values: limit 7  best tree 7`),
      text("Merge sort needs up to 8 comparisons for five values. So it is not perfect, but near the limit."),
      heading("Is the average better?"),
      text("Perhaps a program is slow for a few orders and quick for most of them? No. Here is why."),
      text("Look at a tree with `k` ends, and add up the lengths of all ways. Suppose that one end lies at depth `s` and two neighbouring ends lie much deeper, at depth `d`, with `d` at least `s + 2`. Cut the two deep ends off. Their parent becomes an end at depth `d - 1`. Hang the two below the end at depth `s`, so they now have depth `s + 1`. We still have `k` ends. The sum changed by `-2d - s + (d - 1) + 2 * (s + 1)`, which is `s + 1 - d`. That is below zero."),
      text("So a tree with very different depths can always be improved. The best tree has all ends on two neighbouring levels. Then every way has at least `lg k` steps, rounded down. With `k = n!`, the average is as bad as the worst case, apart from one step."),
      text("The same counting shows that a program cannot even be quick for half of all orders. The ways to `n!/2` ends still need a height of `lg(n!) - 1`."),
      heading("Merging needs almost every comparison"),
      text("Two sorted lists with `n` values each shall be joined. The usual loop makes at most `2n - 1` comparisons. Is there something better? Here we use another kind of argument."),
      text("Look at two values that stand next to each other in the final result and come from different lists. Suppose that the program never compared these two directly. Swap them in the input: let the larger become the smaller one. All other comparisons still give the same answers, because no value lies between the two. So the program cannot see a difference and gives the same result as before. This is now wrong."),
      text("So each such pair must be compared directly. If the lists are `1 3 5 7` and `2 4 6 8`, all `2n - 1` neighbouring pairs come from different lists. So `2n - 1` comparisons are necessary."),
      text("This is more than counting the ends tells us. For two lists of 5 values there are 252 possible results, so the tree needs a height of only 8. But 9 comparisons are necessary. A limit from counting is true, but it is not always the best one."),
      heading("The smallest value: everybody else must lose"),
      text("How many comparisons does it take to find the smallest of `n` values? Think of a tournament. The larger value of a comparison \"loses\". The smallest value is known only if all others have lost at least once. Otherwise there would be a second value that might be the smallest. Each comparison makes one loser. So at least `n - 1` are needed, and the simple loop reaches that."),
      text("For the smallest and the largest together, `2n - 2` seems natural. It can be done with fewer. Compare the values in pairs first. The smaller one of a pair can only be the smallest of all, and the larger one only the largest. So each pair costs 3 comparisons instead of 4: one inside, one with the smallest so far, one with the largest so far."),
      heading("Second place"),
      text("The second smallest value must have lost against the smallest one. Otherwise, there would be nobody who shows that it is not the first. So play a real tournament in rounds. The winner plays at most `lg n` games, rounded up. Only the losers of these games can be second. Find the smallest of them."),
      code("First and second place", `
def two_smallest(values):
    games, players = 0, [(v, []) for v in values]       # value, whom it has beaten
    while len(players) > 1:
        nxt = []
        for i in range(0, len(players) - 1, 2):
            (x, bx), (y, by) = players[i], players[i + 1]
            games += 1
            nxt.append((x, bx + [y]) if x < y else (y, by + [x]))
        if len(players) % 2:
            nxt.append(players[-1])                     # no partner in this round
        players = nxt
    first, beaten = players[0]
    games += len(beaten) - 1
    return first, min(beaten), games

for n in (5, 6, 7):
    limit = n + ceil(log2(n)) - 2
    results = [two_smallest(p) for p in permutations(range(n))]
    assert all(r[:2] == (0, 1) for r in results)
    print(n, "values: most games", max(r[2] for r in results), " formula", limit)`),
      code("Output", `
5 values: most games 6  formula 6
6 values: most games 7  formula 7
7 values: most games 8  formula 8`),
      text("The formula is `n + lg n - 2`, with `lg n` rounded up: `n - 1` games for the tournament and `lg n - 1` for the second round. For 1,000 values these are 1,008 comparisons, not 1,997 as with two simple loops."),
      heading("What a limit is good for"),
      list(
        "You stop looking for something that cannot exist.",
        "You see which rule to break. Sorting faster needs more than yes-or-no questions about two values, for example to use a value as a place number. That is the next lesson.",
        "You can test claims. If somebody offers a queue that adds and takes out the smallest in a constant number of comparisons, it is wrong: with it one could sort with about `n` comparisons.",
      ),
    ],
    check: {
      question: "Why does the proof count the ends of the tree?",
      options: ["Because each end costs one comparison", "Because each of the n! orders needs its own end, and a low tree has too few", "Because the program must store the whole tree", "Because the number of ends is the number of values"],
      answer: 1,
      why: "A tree of height h has at most 2^h ends. If this is less than n!, two orders share an end, and one of them is sorted wrongly.",
    },
  },
  {
    slug: "sorting-with-knowledge",
    title: "Sorting in linear time, and why it is right",
    summary: "Use what you know about the values to sort without comparing, and prove that boxes and digits really give the right order.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The last lesson proved that comparing needs about `n * lg n` questions. But a program may do more than compare. If a value is a small whole number, it can say by itself where it belongs. You may know the methods with boxes and digits. Here we prove why they work, and calculate how to choose the size of a digit."),
      heading("Counting, with places"),
      text("All keys are whole numbers from 0 to `k - 1`. Count how often each key occurs. Then add up from left to right. Now `end[v]` tells how many values have a key of at most `v`. So the last value with the key `v` belongs into place `end[v] - 1`, counted from 0."),
      code("Counting sort by a key", `
def counting_sort(a, k, key):
    end = [0] * k
    for x in a:
        end[key(x)] += 1
    for v in range(1, k):
        end[v] += end[v - 1]
    out = [None] * len(a)
    for x in reversed(a):              # from the back
        end[key(x)] -= 1
        out[end[key(x)]] = x
    return out

people = [("Noor", 3), ("Teo", 1), ("Ida", 3), ("Lev", 0), ("Mia", 1)]
print(counting_sort(people, 4, key=lambda p: p[1]))`),
      code("Output", `
[('Lev', 0), ('Teo', 1), ('Mia', 1), ('Noor', 3), ('Ida', 3)]`),
      text("The time is `Θ(n + k)`: two walks through the values and one through the counters."),
      text("Noor stood before Ida, and still does. A sort that keeps the order of equal keys is called stable. Why is this one stable? Among all values with the same key, the last one is handled first and gets the last free place. The one before it gets the place before. So their order stays. If you walk from the front instead, the result is still sorted, but equal keys come out in reverse."),
      heading("Digit by digit, with a proof"),
      text("Radix sort sorts by the last digit first, then by the one before it, and at the end by the first digit. This feels wrong. Why does the last round not destroy the work of the others?"),
      text("The invariant: after `r` rounds, the values are in order by their last `r` digits."),
      list(
        "Start: after no round, there is nothing to say.",
        "Step: take two values after round `r + 1`. If their new digits are different, this round has put them in the right order, and the digits behind do not matter. If the new digits are equal, the last `r` digits decide. By the invariant, the two were in the right order before the round. The round is stable, so they still are.",
        "End: after all `d` digits, the values are in order by all digits.",
      ),
      text("Look at where \"stable\" is used: only in the second half of the step. There it cannot be left out."),
      heading("How large should a digit be?"),
      text("A number with `b` bits can be cut into digits of `r` bits. Then there are `b/r` rounds, rounded up, and each costs about `n + 2^r`, because a digit of `r` bits has `2^r` values. The total is"),
      text("`(b / r) * (n + 2^r)`"),
      text("A larger `r` means fewer rounds. But as soon as `2^r` is larger than `n`, the counters cost more than the values. And each further bit doubles them. So the best `r` is a little below `lg n`."),
      code("The best digit size by the formula", `
def rounds(bits, r):
    return -(-bits // r)               # divide and round up

for n in (1000, 10**6):
    cost = {r: rounds(32, r) * (n + 2**r) for r in range(1, 25)}
    r = min(cost, key=cost.get)
    print(n, "numbers with 32 bits: digit of", r, "bits,", rounds(32, r),
          "rounds,", round(cost[r] / n, 1), "steps per number")`),
      code("Output", `
1000 numbers with 32 bits: digit of 8 bits, 4 rounds, 5.0 steps per number
1000000 numbers with 32 bits: digit of 16 bits, 2 rounds, 2.1 steps per number`),
      text("This counts steps. In a real machine, thousands of boxes do not fit into the fastest memory, and so a digit of 8 or 11 bits is common."),
      heading("Large numbers, still linear"),
      text("Are linear methods only for tiny keys? No. Suppose that all keys lie between 0 and `n^2 - 1`. Write them with the base `n`: a key `x` has the two digits `x // n` and `x % n`, where `%` gives the rest of the division. Each digit has `n` possible values. Two rounds cost `2 * (n + n)`. So a million numbers up to a million millions are sorted in time proportional to `n`."),
      code("Keys up to n squared in two rounds", `
import random
random.seed(8)
n = 5000
a = [random.randrange(n * n) for _ in range(n)]
b = counting_sort(a, n, key=lambda x: x % n)
b = counting_sort(b, n, key=lambda x: x // n)
print(b == sorted(a), b[:3])`),
      code("Output", `
True [3234, 5430, 7196]`),
      text("With three rounds it works up to `n^3`, and so on for every fixed power."),
      heading("Boxes for evenly spread values"),
      text("Now the values are any numbers from 0 to just below 1, and they are spread evenly by chance. Make `n` boxes of equal width. A value `x` goes into box number `n * x`, rounded down. Each box is sorted with insertion sort, and the boxes are written one after the other."),
      text("Insertion sort is quadratic. If a box holds `m` values, it costs up to `m^2`. So we need the expected sum of all `m^2`. Here is a neat way to get it."),
      text("In a box with `m` values, there are `m^2` ordered pairs, if a value may also be paired with itself. So the sum of all `m^2` counts all ordered pairs of values that lie in the same box."),
      list(
        "Every value pairs with itself: `n` pairs.",
        "Two different values lie in the same box with probability `1/n`. There are `n * (n - 1)` ordered pairs. So we expect `n - 1` of them.",
      ),
      text("The expected sum is `2n - 1`. Squaring the boxes costs only about twice as much as filling them. So the whole sort has linear cost on average."),
      code("Check the sum of squares", `
def sum_of_squares(n):
    box = [0] * n
    for _ in range(n):
        box[int(n * random.random())] += 1
    return sum(m * m for m in box)

average = sum(sum_of_squares(1000) for _ in range(2000)) / 2000
print("measured", round(average), " calculated", 2 * 1000 - 1)`),
      code("Output", `
measured 2000  calculated 1999`),
      note("This average rests on evenly spread input. Here the chance comes from the data and not from the program. If all values land in one box, you are back at `n^2`."),
      text("If the data is not even, but you know its form, choose boxes with equal chance instead of equal width. Example: random points on a round disc shall be sorted by their distance `d` from the middle. The boundaries of rings with equal width are bad, because the outer rings are larger. The area up to the distance `d` grows with `d * d`. So use `d * d` as the value: it is spread evenly."),
      heading("Three wishes, and usually two come true"),
      text("Sort records whose key is only 0 or 1. You wish for: linear time, stable, and no second array. Each pair of wishes is easy."),
      list(
        "Linear and stable: counting sort, but with a second array.",
        "Linear and no second array: walk from both ends and swap each wrong pair. But equal keys lose their order.",
        "Stable and no second array: insertion sort, but with quadratic time.",
      ),
      text("Methods that fulfil all three wishes are known, but they are so complicated that they are hardly ever used."),
      text("Radix sort needs the first pair, linear and stable. That is why it pays with a second array."),
    ],
    check: {
      question: "Where does the proof of radix sort use that each round is stable?",
      options: ["When two values have different digits in this round", "When two values have the same digit in this round", "At the start, before the first round", "Only for negative numbers"],
      answer: 1,
      why: "With equal digits, the round itself decides nothing. The right order comes from earlier rounds and must be kept.",
    },
  },
  {
    slug: "the-middle-for-sure",
    title: "Finding the middle value in linear time",
    summary: "Prove that the k-th smallest value needs only linear time, on average with luck, and always with a careful choice.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The median is the value in the middle: half of the others are smaller. You can sort the list and look at the middle. That costs `n * lg n`. But you asked for one value and got the order of all. Can the smaller question be answered with less work?"),
      text("The idea is known as quickselect: choose a pivot, form the group of smaller and the group of larger values, and go on only in the group that contains the wanted place. This lesson proves its cost. Then it shows how to remove the luck."),
      heading("On average, for every input"),
      text("Choose the pivot at random. Call a pivot good if it lies in the middle half of the sorted order, so at least a quarter is smaller and at least a quarter is larger. A random pivot is good with probability 1/2."),
      text("After a good pivot, at most `3n/4` values are left. On average we need two tries for a good one. Each try costs at most as many comparisons as there are values. So the expected cost is at most"),
      text("`2 * (n + 3n/4 + 9n/16 + ...)`"),
      text("You know this geometric sum: `n / (1 - 3/4) = 4n`. The result is at most `8n`. This is a generous bound. A finer calculation gives about `3.4 * n` for the median. The input does not matter, since the chance comes from the program."),
      code("Count the comparisons", `
import random

def select(a, k, choose):
    """k-th smallest of a, k from 0; returns the value and the number of comparisons"""
    cost = 0
    while True:
        p = choose(a)
        smaller = [x for x in a if x < p]
        equal = len(a) - len(smaller) - sum(x > p for x in a)
        cost += len(a)
        if k < len(smaller):
            a = smaller
        elif k < len(smaller) + equal:
            return p, cost
        else:
            k -= len(smaller) + equal
            a = [x for x in a if x > p]

random.seed(3)
n = 10001
a = random.sample(range(10**6), n)
runs = [select(a, n // 2, random.choice)[1] / n for _ in range(300)]
print("average", round(sum(runs) / 300, 2), "n,  worst of 300 runs", round(max(runs), 2), "n")`),
      code("Output", `
average 3.45 n,  worst of 300 runs 8.28 n`),
      text("We count one step per value and round. The program walks through the list three times. That is easy to read, but not the quickest way."),
      heading("A pivot without luck"),
      text("The worst case is still quadratic: chance could always choose the smallest value. It is extremely unlikely. But is there a way to find a good pivot for sure?"),
      steps(
        "Cut the list into groups of five.",
        "Find the median of each group. Five values need only a few comparisons.",
        "Find the median of these medians, with the same program. There are only `n/5` of them.",
        "Use it as the pivot.",
      ),
      text("Why is this pivot good? Half of the medians are at most as large as the pivot. Each of these brings two more values of its own group that are not larger than itself. So three out of five values in half of the groups are at most as large as the pivot. That is 3/10 of all values. In the same way, 3/10 are at least as large as the pivot. So at most about 7/10 remain."),
      code("The picture: groups as columns, sorted by their medians", `
small   s  s  s  .  .  .  .
        s  s  s  .  .  .  .
median  s  s  s [P] L  L  L        s: surely not larger than P
        .  .  .  .  L  L  L        L: surely not smaller than P
large   .  .  .  .  L  L  L`),
      text("Rounding and an incomplete last group cost a few values. A careful count gives: at least `3n/10 - 6` values lie on each side."),
      heading("The cost"),
      text("There are two smaller calls: one for the medians with `n/5` values, one for the rest with at most `7n/10` and a few. The own work is some `c * n`. So"),
      text("`T(n) <= T(n/5) + T(7n/10) + c * n`"),
      text("Draw the tree. The two calls together have `n/5 + 7n/10 = 9n/10` values. So each level costs at most 9/10 of the one above, and the sum is at most `c * n / (1 - 9/10) = 10 * c * n`. Linear, for every input."),
      text("Proof by substitution: suppose `T(m) <= 10 * c * m` for smaller `m`. Then `T(n) <= 2 * c * n + 7 * c * n + c * n`, and this is exactly `10 * c * n`."),
      heading("Why five?"),
      text("With groups of three, two values in half of the groups are safe, so 1/3 of all. At most 2/3 remain. The calls have `n/3 + 2n/3 = n` values. Now the levels do not get cheaper, and the sum is `n * lg n`. The proof breaks."),
      text("With groups of seven, four values in half of the groups are safe, so 2/7. The calls have `n/7 + 5n/7 = 6n/7`. This works, too. Five is the smallest odd group for which the levels shrink."),
      code("How much is left in the worst of many trials?", `
def median_of_medians(a, g=5):
    if len(a) <= g:
        return sorted(a)[len(a) // 2]
    medians = [sorted(a[i:i + g])[len(a[i:i + g]) // 2] for i in range(0, len(a), g)]
    return select(medians, len(medians) // 2, lambda m: median_of_medians(m, g))[0]

for n in (1000, 20000):
    worst = 0
    for _ in range(30):
        a = random.sample(range(10**6), n)
        p = median_of_medians(a)
        smaller = sum(x < p for x in a)
        assert min(smaller, n - smaller) >= 3 * n / 10 - 6
        worst = max(worst, smaller, n - 1 - smaller)
    v, cost = select(sorted(a), n // 2, median_of_medians)
    assert v == sorted(a)[n // 2]
    print(n, "largest rest:", round(worst / n, 3), " median found after", round(cost / n, 2), "n")`),
      code("Output", `
1000 largest rest: 0.523  median found after 1.97 n
20000 largest rest: 0.504  median found after 2.0 n`),
      text("Random lists are much kinder than the proof demands. The last number counts only the outer rounds and not the search for the pivots. That search is expensive: in practice, the random pivot wins. Some libraries begin with quick pivots and change to the safe method only if the list does not shrink well."),
      note("The careful method is important for another reason. It proves that the median is really an easier question than sorting. The limit of the last lesson does not apply to it."),
      heading("Where should the well be?"),
      text("Houses stand along a road at the places `x1, x2, ...`. One well shall be dug so that the sum of all distances is as small as possible. Many people take the average place. It is wrong."),
      text("Proof: stand somewhere and take one small step to the right. Each house on your left gets one step farther away, each house on your right one step nearer. If more houses are on the right, the sum falls, so go on. If more are on the left, go back. Only where both sides balance is nothing to gain: at the median."),
      text("If houses have a different number of people, count people instead of houses. This place is called the weighted median: the weights on its left are less than half of the total, and those on its right are at most half."),
      code("Median against average", `
def total(places, well):
    return sum(abs(x - well) for x in places)

houses = [1, 2, 4, 7, 86]
average = sum(houses) / len(houses)
print("median 4:", total(houses, 4), "  average", average, ":", total(houses, average))
print("best place:", min(range(101), key=lambda w: total(houses, w)))`),
      code("Output", `
median 4: 90   average 20.0 : 132.0
best place: 4`),
      text("In a city with streets in a grid, the distance is the way along x plus the way along y. The two parts do not influence each other. So take the median of all x and the median of all y."),
      text("The weighted median can also be found in linear time: choose a pivot, add up the weights on both sides, and go on in the side that is too heavy."),
    ],
    check: {
      question: "Why does the method not work with groups of three?",
      options: ["Because three values have no median", "Because the pivot is then always bad", "Because the two smaller calls together have as many values as the list itself", "Because the number of groups is not whole"],
      answer: 2,
      why: "1/3 for the medians and up to 2/3 for the rest. The levels do not shrink, so the sum becomes n * lg n.",
    },
  },
  {
    slug: "hashing-with-promises",
    title: "Hash tables: what can really be promised",
    summary: "Prove how long a search in a hash table takes, defend the table against chosen keys, and build one without any collision.",
    level: "advanced",
    minutes: 13,
    body: [
      text("\"A hash table finds everything in one step.\" You have read this often. It is a promise with small print. This lesson says exactly what is promised, on which condition, and why it is true."),
      text("We need one sign: `x mod m` is the rest when `x` is divided by `m`. So `17 mod 5` is 2."),
      heading("Chains: the average"),
      text("A table has `m` places and holds `n` keys. Keys with the same place hang in a chain. The number `α = n / m`, read \"alpha\", is the load: the average length of a chain."),
      text("The condition for now: each key goes to each place with probability `1/m`, and different keys do not influence each other."),
      list(
        "A key that is not there: you walk along one whole chain. It has `α` keys on average. Add one step for the hash function: `1 + α`.",
        "A key that is there: how many keys stand before it in its chain? Suppose that new keys are put at the front. Then only keys that came later stand before it. For the key that came as number `i`, there are `n - i` later ones, and each is in the same chain with probability `1/m`. The average of `(n - i) / m` over all keys is `(n - 1) / (2 * m)`, which is about `α / 2`.",
      ),
      text("So a successful search costs about `1 + α/2`. If the table grows together with `n`, so that `α` stays below a fixed number, both costs are constant on average."),
      heading("The condition is the weak point"),
      text("Who guarantees that the keys are spread evenly? If the function is known, somebody can choose a thousand keys that all go to the same place. Whatever fixed function you take, such keys exist: with more than `1000 * m` possible keys, some place gets more than 1,000 of them."),
      text("The way out is the same as in quicksort. Let the program choose by chance. We do not choose the keys, but we can choose the function."),
      text("Take a prime number `p` that is larger than every key. When the program starts, choose `a` from 1 to `p - 1` and `b` from 0 to `p - 1`. The function is"),
      text("`h(k) = ((a * k + b) mod p) mod m`"),
      text("Claim: for any two different keys, at most a share of `1/m` of all these functions makes them collide."),
      code("Try every function of a small family", `
p, m = 17, 6
worst = 0
for k in range(p):
    for l in range(k):
        same = sum(((a * k + b) % p) % m == ((a * l + b) % p) % m
                   for a in range(1, p) for b in range(p))
        worst = max(worst, same)
print("functions:", p * (p - 1), " worst pair collides in", worst)
print("allowed by the claim:", round(p * (p - 1) / m, 1))`),
      code("Output", `
functions: 272  worst pair collides in 32
allowed by the claim: 45.3`),
      heading("Proof of the claim"),
      text("Take two different keys `k` and `l`. Look first only at the inner part: `r = (a * k + b) mod p` and `s = (a * l + b) mod p`."),
      text("First: `r` and `s` are always different. Their difference is `a * (k - l)`, up to multiples of `p`. If `r` and `s` were equal, `p` would divide `a * (k - l)`. But a prime number divides a product only if it divides one of the factors, and both are not zero and smaller than `p`. So this cannot happen."),
      text("Second: each choice of `(a, b)` gives another pair `(r, s)`. From `r` and `s` you can calculate `a` and `b` back. There are `p * (p - 1)` choices, and also exactly `p * (p - 1)` pairs of different numbers below `p`. So a random function gives each pair with the same probability."),
      text("Third: count the bad pairs. Fix `r`. The number `s` is bad if it has the same rest as `r` when divided by `m`. Such numbers lie `m` apart, so there are at most `(p - 1) / m` of them besides `r` itself. That is a share of `1/m` of the `p - 1` possible values of `s`. Done."),
      text("Now the average from the beginning is true for every set of keys, even for keys that an enemy has chosen, as long as the enemy does not know `a` and `b`. Such a set of functions is called universal."),
      note("In a real system, use a hash function with a secret random start value from your platform, such as the one that Python uses for texts. The lesson for you: a table that is filled by strangers needs a function that strangers cannot predict."),
      heading("Everything in one array"),
      text("In open addressing, each place holds at most one key. If a place is taken, the search looks at the next place of a row that belongs to the key. Suppose that each key has a random row. How many looks does a search for a missing key need?"),
      text("The first look always happens. It hits a full place with probability `α`, and only then is there a second look. The second also hits a full one with probability at most `α`, because one key less is left among one place less. So a third look happens with probability at most `α * α`, and so on:"),
      text("`1 + α + α^2 + α^3 + ... = 1 / (1 - α)`"),
      text("At half load these are 2 looks, at 90 percent 10."),
      text("For a key that is there, remember when it was put in. At that time the table was emptier, and the search now repeats the same looks. So you need the average of `1 / (1 - load)` over all loads from 0 to `α`. That gives `(1/α) * ln(1 / (1 - α))`: less than 1.39 at half load and less than 2.56 at 90 percent."),
      code("Random rows against the formula", `
import random
from math import log

def looks(m, load, missing=3000):
    random.seed(1)
    table, count, there = set(), 0, 0
    def walk(insert):
        tried, i = set(), 0
        while True:                                   # places in random order
            x = random.randrange(m)
            if x in tried:
                continue
            tried.add(x); i += 1
            if x not in table:
                if insert:
                    table.add(x)
                return i
    n = int(m * load)
    there = sum(walk(True) for _ in range(n)) / n     # finding = the looks of inserting
    return there, sum(walk(False) for _ in range(missing)) / missing

for a in (0.5, 0.9):
    t, f = looks(10007, a)
    print(a, "there", round(t, 2), "formula", round(log(1 / (1 - a)) / a, 2),
          " missing", round(f, 2), "formula", round(1 / (1 - a), 2))`),
      code("Output", `
0.5 there 1.39 formula 1.39  missing 1.98 formula 2.0
0.9 there 2.56 formula 2.56  missing 9.81 formula 10.0`),
      text("Real tables come close to this if a second hash function gives the step. If you always take the next place, the full places grow together to long blocks. A block of `i` places catches the next key with probability `(i + 1) / m`, so long blocks grow faster than short ones."),
      heading("No collision at all"),
      text("Sometimes all keys are known before: the words of a language, the files on a finished disc. Then a table without any collision is possible."),
      text("First idea: use `m = n^2` places and a random function from the family above. There are `n * (n - 1) / 2` pairs of keys, and each collides with probability at most `1 / n^2`. So the expected number of collisions is below 1/2. Then the probability of at least one collision is also below 1/2. So at least every second function is perfect. Try functions until one fits. On average that takes at most two tries."),
      text("But `n^2` places are too many. So do it in two steps. The first function spreads the keys over `n` places. A place with `c` keys gets its own small table with `c^2` places and its own perfect function."),
      text("How large are all small tables together? The sum of all `c^2` counts the ordered pairs that share a place, as in the lesson about boxes: `n` pairs of a key with itself, and at most `n * (n - 1) * 1/n = n - 1` others. So we expect less than `2n` places."),
      code("A table without collisions", `
P = 2**31 - 1                                     # a prime number

def pick(keys, m):
    """a random function that sends the keys to m places without a collision"""
    tries = 0
    while True:
        tries += 1
        a, b = random.randrange(1, P), random.randrange(P)
        if len({(a * k + b) % P % m for k in keys}) == len(keys):
            return (a, b, m), tries

keys = random.sample(range(10**9), 5000)
n = len(keys)
a, b = random.randrange(1, P), random.randrange(P)
groups = [[] for _ in range(n)]
for k in keys:
    groups[(a * k + b) % P % n].append(k)
small = [pick(g, len(g) ** 2) for g in groups if g]
print("places in the small tables:", round(sum(f[2] for f, t in small) / n, 2), "n")
print("average tries:", round(sum(t for f, t in small) / len(small), 2))`),
      code("Output", `
places in the small tables: 2.0 n
average tries: 1.15`),
      text("A search calculates two hash functions and makes two looks. Always, in the worst case, not on average. The chance is only in the building."),
      note("The step from \"the expected number is below 1/2\" to \"the probability is below 1/2\" is worth remembering. If something happened in half of all cases, at least once each time, then the average would already be 1/2."),
    ],
    check: {
      question: "A server uses the random family above, and an attacker knows the program text. What protects the table?",
      options: ["The attacker cannot send many keys", "The prime number `p` is secret by law", "The numbers `a` and `b` are chosen at random when the program starts, and the attacker does not know them", "Collisions never happen in this family"],
      answer: 2,
      why: "The promise holds for every fixed set of keys, if the function is chosen afterwards or in secret.",
    },
  },
  {
    slug: "how-high-can-a-tree-be",
    title: "How high can a search tree get?",
    summary: "Prove three height limits: for a tree built in random order, for a red-black tree, and for a B-tree on a disk.",
    level: "advanced",
    minutes: 13,
    body: [
      text("In a search tree, smaller keys go left and larger keys go right. A search walks from the top down, so its cost is at most the height: the number of steps to the deepest key. With `n` keys, the height can be anything from about `lg n` to `n - 1`. When can you be sure that it is small?"),
      heading("A tree and a sort are the same thing"),
      text("Put keys into a simple search tree, one after the other. The first key becomes the root. Every later key is compared with it once, and goes left or right. Now remember quicksort: the pivot is compared with every other key once, and they go left or right."),
      text("So the tree is a picture of quicksort in which the root of each part is its pivot. The two make the same comparisons, only in another order. That gives us a result for free. If the keys arrive in random order, building the tree needs fewer than `2 * n * ln n` comparisons on average. A key at depth `d` was compared `d` times. So the average depth of a key is below `2 * ln n`, which is `1.39 * lg n`."),
      heading("The deepest key"),
      text("The average depth is small. But the height is about the deepest key, and one long branch would be enough to spoil it. There is a beautiful trick for this. Do not look at the height `h`, but at `2^h`."),
      text("The root is one step above its higher side. So `2^h` is twice the larger one of the two values below it. The larger one of two numbers is at most their sum. So"),
      text("`2^h <= 2 * (2^left + 2^right)`"),
      text("Let `Y(n)` be the average of `2^h` for a random order of `n` keys, and `Y(0) = 0`. The first key is equally likely to be the smallest, the second smallest and so on. So the left side has 0, 1, ... or `n - 1` keys, each with probability `1/n`. The right side has the rest. On each side, the keys again come in random order. Every size appears twice in the sum:"),
      text("`Y(n) <= (4/n) * (Y(0) + Y(1) + ... + Y(n - 1))`"),
      text("Guess `Y(n) <= n^3`, and prove it. One key has height 0, so `Y(1) = 1`. That fits. For the step we need the sum of the first cubes, `1 + 8 + 27 + ... + (n-1)^3`. It is `(n * (n - 1) / 2)^2`, so at most `n^4 / 4`. Put it in: `Y(n) <= (4/n) * n^4/4 = n^3`. Done."),
      text("So on average `2^h` is at most `n^3`. That means that the average of `h` is at most `3 * lg n`. In this last step, we use that a few high trees push up the average of `2^h` more than the average of `h`."),
      code("Random order against the bound", `
import random
from math import log2

def heights(n):
    """height of the tree and average depth, for a random order of 0 .. n-1"""
    deepest = total = 0
    stack = [(n, 0)]                         # a part with so many keys, depth of its root
    while stack:
        size, d = stack.pop()
        if size == 0:
            continue
        deepest = max(deepest, d); total += d
        left = random.randrange(size)        # every key is equally likely to come first
        stack += [(left, d + 1), (size - 1 - left, d + 1)]
    return deepest, total / n

random.seed(6)
for n in (1000, 100000):
    runs = [heights(n) for _ in range(40)]
    print(n, "keys: height", round(sum(h for h, _ in runs) / 40, 1),
          " average depth", round(sum(t for _, t in runs) / 40, 1),
          " 3 lg n =", round(3 * log2(n), 1))`),
      code("Output", `
1000 keys: height 20.7  average depth 11.1  3 lg n = 29.9
100000 keys: height 39.4  average depth 20.2  3 lg n = 49.8`),
      note("\"Random order\" is a condition on your data. Names from a sorted file, or numbers that count upwards, are not random. Then the height is `n - 1`. This is why real libraries use trees that repair themselves."),
      text("A small trap: a random order of the keys is not the same as a random shape. For 3 keys there are 6 orders but only 5 shapes. The flat shape comes from two orders, so it is more likely than the others."),
      heading("Red-black trees: the proof of the limit"),
      text("Each node is red or black. A red node has no red child. On every way from a node down to an empty place there are equally many black nodes. Call this number, without the node itself, its black height `B`."),
      text("Claim: below and including a node with black height `B`, there are at least `2^B - 1` keys."),
      list(
        "Smallest case: an empty place has `B = 0`, and `2^0 - 1 = 0` keys. True.",
        "Step: each child has a black height of at least `B - 1`: exactly `B` if the child is red, and `B - 1` if it is black. By the claim for smaller trees, each side has at least `2^(B-1) - 1` keys. Both sides and the node together make `2 * (2^(B-1) - 1) + 1 = 2^B - 1`. True.",
      ),
      text("Now the height. Count the steps from the root down to an empty place, and call this number `h`. On the longest way, no two red nodes follow each other. So at least half of the nodes below the root are black, if the empty places count as black: `B` is at least `h/2`. So `n >= 2^(h/2) - 1`, and this turned round is"),
      text("`h <= 2 * lg(n + 1)`"),
      text("For a million keys that is at most 39 steps, whatever order they come in."),
      text("The proof shows which rule does what. \"Equally many blacks\" forces the tree to be full of keys. \"No two reds in a row\" keeps the longest way close to the shortest."),
      heading("B-trees: count keys on a disk"),
      text("On a disk or an SSD, one read brings a whole block. So a node holds many keys. Let `t` be the smallest number of children of an inner node, the root excepted. Then each such node has at least `t - 1` keys, and a node has at most `2t - 1`. All leaves lie at the same depth `h`."),
      text("How few keys can a tree of height `h` have? The root has at least 1 key and 2 children. Level 1 has at least 2 nodes, level 2 has `2t`, level 3 has `2t^2`, and so on. So"),
      text("`n >= 1 + (t - 1) * (2 + 2t + 2t^2 + ... + 2t^(h-1))`"),
      text("The bracket is a geometric sum. Multiplied by `t - 1`, it is `2 * (t^h - 1)`. So `n >= 2 * t^h - 1`, and"),
      text("`h <= log_t((n + 1) / 2)`"),
      code("Steps down the tree", `
def btree_height(n, t):
    h = 0
    while 2 * t ** (h + 1) - 1 <= n:
        h += 1
    return h

for n in (10**6, 10**9, 10**12):
    print("n =", n, " red-black at most", int(2 * log2(n + 1)),
          " B-tree with t = 200 at most", btree_height(n, 200))`),
      code("Output", `
n = 1000000  red-black at most 39  B-tree with t = 200 at most 2
n = 1000000000  red-black at most 59  B-tree with t = 200 at most 3
n = 1000000000000  red-black at most 79  B-tree with t = 200 at most 5`),
      text("The root usually stays in memory. So a search among a thousand million keys reads at most 3 blocks."),
      heading("How large should a block be?"),
      text("Larger nodes make the tree flatter, but reading them takes longer. Say that a read costs a fixed time `s` and `x` for each key. A search costs about `(s + x * t) * log_t n`. Since `log_t n` is `lg n / lg t`, choose `t` such that `(s + x * t) / lg t` is as small as possible."),
      code("The best node size", `
def best(s, x):
    return min(range(2, 200000), key=lambda t: (s + x * t) / log2(t))

print("disk, 8 ms and 0.0001 ms per key:", best(8, 0.0001))
print("SSD, 0.08 ms and 0.00001 ms per key:", best(0.08, 0.00001))`),
      code("Output", `
disk, 8 ms and 0.0001 ms per key: 9771
SSD, 0.08 ms and 0.00001 ms per key: 1297`),
      text("The times are only examples. The rule is general: the more a jump costs compared with reading on, the wider the nodes should be. Databases usually stay with blocks of 4 to 16 kilobytes, because they also write the blocks and keep them in memory."),
    ],
    check: {
      question: "Which rule of red-black trees guarantees that a tree of a certain height has many keys?",
      options: ["The root is black", "All ways down from a node have equally many black nodes", "A new node is red", "Rotations keep the order"],
      answer: 1,
      why: "It forces every side to be nearly as full as the other. The rule about red nodes then ties the height to the number of blacks.",
    },
  },
  {
    slug: "extra-facts-in-a-tree",
    title: "Trees that answer more questions",
    summary: "Add a number to every node, prove which numbers can be kept up to date cheaply, and use them for ranks and bookings.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A balanced search tree finds a key in about `lg n` steps. Often you want more: the 500th smallest key, the rank of a key, or a booking that overlaps with a certain time. You do not need a new tree. Store one more fact in every node. But which facts can you afford?"),
      heading("Which facts are cheap?"),
      text("Suppose that the fact of a node can be calculated from three things only: the node itself, the fact of its left child and the fact of its right child. Then it can be kept up to date in about `lg n` steps for each change."),
      text("Proof: a change at one node can only touch the facts of nodes that have this node below them. These are the nodes on the way up to the root, about `lg n` in a balanced tree. Repair them from the bottom to the top, one step each. A rotation changes the children of only two nodes. Repair the lower one and then the upper one, and all nodes above keep their fact, because the same keys are still below them. An insertion or a removal needs few rotations on its way."),
      list(
        "Size of the part below: `size = 1 + left size + right size`. Cheap.",
        "Largest value of any kind in the part below: cheap.",
        "Sum, count, smallest distance between neighbouring keys: cheap. For the distance, also keep the smallest and largest key.",
        "Depth of a node: not cheap. It depends on the nodes above. One rotation at the root changes the depth of almost all nodes.",
        "Rank of a key in the whole tree: not cheap. A new smallest key changes the rank of all others. But you can calculate it from the sizes.",
      ),
      note("Look downwards, not upwards. A fact about what lies below a node is cheap. A fact about what lies above is not."),
      heading("A tree that keeps itself flat by chance"),
      text("For the experiments we need a balanced tree that is short to write. Give every new key a random number, its priority. The tree is sorted by keys from left to right, and by priorities from top to bottom, like a heap."),
      text("For given priorities there is only one such tree: the smallest priority must be the root, the keys then divide into left and right, and so on. It is the same tree as if the keys had arrived in the order of their priorities. That is a random order. So by the last lesson its average height is at most `3 * lg n`, whatever order the keys really come in. The name is treap, from tree and heap."),
      text("Our keys are bookings with a start `lo` and an end `hi`. The tree is sorted by the start. Each node stores two facts: the size and the latest end in its part."),
      code("A treap with two extra facts", `
import random

class Node:
    def __init__(self, lo, hi):
        self.lo, self.hi, self.prio = lo, hi, random.random()
        self.left = self.right = None
        repair(self)

def size(t): return t.size if t else 0
def last(t): return t.last if t else float("-inf")

def repair(t):                                       # only from the node and its children
    t.size = 1 + size(t.left) + size(t.right)
    t.last = max(t.hi, last(t.left), last(t.right))

def insert(t, lo, hi):
    if not t:
        return Node(lo, hi)
    if lo < t.lo:
        t.left = c = insert(t.left, lo, hi)
        if c.prio < t.prio:                          # rotate: the child comes up
            t.left, c.right = c.right, t
            repair(t); t = c
    else:
        t.right = c = insert(t.right, lo, hi)
        if c.prio < t.prio:
            t.right, c.left = c.left, t
            repair(t); t = c
    repair(t)
    return t`),
      heading("The k-th key and the rank"),
      text("To find the k-th key, counted from 1, look at the size `s` of the left part. If `k` is `s + 1`, it is this node. If `k` is smaller, go left with the same `k`. If it is larger, go right and take `s + 1` away, because so many keys lie before."),
      text("The invariant is: the wanted key is the k-th key of the part where we stand. It is true at the root, and each step keeps it."),
      text("For the rank, go down to the key and add `s + 1` whenever you go right. Everything that you leave behind on the left is smaller."),
      heading("Find an overlap with one walk"),
      text("Two time spans overlap if each one begins before the other ends: `a.lo <= b.hi` and `b.lo <= a.hi`. Given a new span, find any booking that overlaps with it."),
      text("At a node that does not overlap, where do we go on? The rule is short: if the left part has a `last` that is at least `lo` of the new span, go left. Otherwise go right."),
      code("Search for an overlap", `
def overlap(t, lo, hi):
    while t and not (t.lo <= hi and lo <= t.hi):
        t = t.left if t.left and t.left.last >= lo else t.right
    return t

def kth(t, k):
    while True:
        s = size(t.left)
        if k == s + 1:
            return t
        if k <= s:
            t = t.left
        else:
            k -= s + 1; t = t.right

random.seed(2)
root, spans = None, []
for _ in range(2000):
    lo = random.randrange(10**6); hi = lo + random.randrange(300)
    spans.append((lo, hi)); root = insert(root, lo, hi)
starts = sorted(lo for lo, hi in spans)
assert all(kth(root, k + 1).lo == starts[k] for k in range(2000))
found = 0
for _ in range(5000):
    lo = random.randrange(10**6); hi = lo + random.randrange(300)
    truth = any(a <= hi and lo <= b for a, b in spans)
    hit = overlap(root, lo, hi)
    assert (hit is not None) == truth
    found += truth
print("5000 searches agree with looking at everything,", found, "of them found an overlap")`),
      code("Output", `
5000 searches agree with looking at everything, 2232 of them found an overlap`),
      heading("Why one walk is enough"),
      text("The walk never comes back. So we must prove that it does not leave the only overlap behind."),
      text("Case 1: we go right. Then the left part is empty, or its latest end lies before `lo`. So every booking there ends before the new span begins. Nothing is lost."),
      text("Case 2: we go left. Then some booking `x` in the left part ends at `lo` or later. Suppose that no booking in the left part overlaps. Then `x` does not overlap, although it ends late enough. So it must begin after `hi`. But no booking on the right begins earlier than `x`, since the tree is sorted by the start. So none of them overlaps either. Nothing is lost by leaving them behind."),
      text("In case 2 we do not claim that there is an overlap on the left. We claim: if there is none on the left, there is none at all. That is all we need."),
      heading("At which moment are most bookings active?"),
      text("Think of events in time: `+1` at a start, `-1` just after an end. Read them from left to right and add up. The highest value of this running sum is the answer. If bookings come and go, you do not want to add up everything again."),
      text("Put the events into a balanced tree, sorted by time. Which facts do we need? The sum of a part, and the best running sum inside the part, starting at its left edge. Both can be calculated from the children. The best running sum ends in the left part, or at the node, or in the right part:"),
      text("`sum = left.sum + value + right.sum`"),
      text("`best = max(left.best, left.sum + value, left.sum + value + right.best)`"),
      text("So each change costs about `lg n` steps, and the answer always stands at the root. For an empty part, take `sum = 0` and `best = 0`."),
      text("The way to this solution is typical. The fact that you want, `best`, cannot be calculated from the children alone. A second fact, `sum`, makes it possible. If you are stuck, ask: what would I have to know about the left part?"),
    ],
    check: {
      question: "You want to store in each node its depth below the root. Why is this a bad idea in a balanced tree?",
      options: ["Because depths need too much memory", "Because the depth can be larger than the size", "Because one rotation near the root changes the depth of nearly all nodes", "Because the root has no depth"],
      answer: 2,
      why: "The depth depends on what lies above the node. Only facts that come from the node and its children stay cheap.",
    },
  },
  {
    slug: "tables-with-proof",
    title: "Dynamic programming: prove the formula",
    summary: "Prove that a table of small answers gives the best large answer, and recognise problems where the same idea is wrong.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You may already know the method: solve small problems, write the answers into a table, and build the large answer from them. Most mistakes do not happen in the loops. They happen in the formula. This lesson shows how to prove a formula, and how to see that there is none."),
      heading("Two things must be true"),
      list(
        "Best parts: a best solution consists of best solutions of smaller problems.",
        "Few parts: there are only a few different smaller problems, and they come again and again.",
      ),
      text("The first makes the formula right. The second makes the table small. Without the second, a normal recursion is just as good, as in merge sort."),
      heading("The proof with scissors"),
      text("The first point is proved with the same argument every time. Suppose you have a best solution, and one of its parts is not the best for its smaller problem. Cut this part out and put a better one in. The whole gets better. But it was the best already. That is a contradiction, so every part was the best."),
      text("Two conditions hide in the words \"put a better one in\":"),
      steps(
        "The new part must fit. It may not disturb the other parts.",
        "A better part must make the whole better, for example because the costs are added.",
      ),
      heading("Example: the longest common subsequence"),
      text("Take two texts `x` and `y`. A common subsequence is a row of letters that occurs in both in the same order, gaps allowed. For `planet` and `lantern`, `lant` is one. We want the longest."),
      text("Look at the last letters. Let `x'` be `x` without its last letter, and `y'` the same for `y`."),
      text("Case 1: both texts end with the same letter `c`. Claim: a longest common subsequence of `x'` and `y'`, followed by `c`, is a best answer. Proof: take any best answer `z`. It ends with `c`, because otherwise we could add `c` and get a longer one. Its last letter can be matched with the two last letters, since they are the latest possible. So the rest of `z` lies in `x'` and `y'`. And this rest is a longest one there. If not, cut it out and put in a longer one."),
      text("Case 2: the last letters are different. Then `z` cannot use both of them, because the last letter of `z` can be equal to only one. So `z` lies completely in `x'` and `y`, or completely in `x` and `y'`. Take the better one of these two."),
      text("That is the whole formula. The smaller problems are pairs of beginnings, so there are only `(m + 1) * (n + 1)` of them for texts with `m` and `n` letters. Each has at most 2 choices. So the time is `Θ(m * n)`."),
      note("Count the work as \"number of different smaller problems, times the choices in each\". You can do this before you write any code."),
      code("The formula against trying everything", `
from itertools import combinations
import random

def table(x, y):
    row = [0] * (len(y) + 1)                      # one row is enough for the length
    for c in x:
        diagonal = 0
        for j, d in enumerate(y, 1):
            old = row[j]
            row[j] = diagonal + 1 if c == d else max(row[j], row[j - 1])
            diagonal = old
    return row[-1]

def try_all(x, y):
    def inside(s, t):
        it = iter(t)
        return all(c in it for c in s)            # each search goes on behind the last hit
    return max(k for k in range(len(x) + 1)
               for s in combinations(x, k) if inside(s, y))

random.seed(9)
for _ in range(300):
    x, y = ("".join(random.choices("abc", k=random.randint(1, 9))) for _ in "xy")
    assert table(x, y) == try_all(x, y)
print(table("planet", "lantern"), "letters, and 300 random pairs agree")`),
      code("Output", `
4 letters, and 300 random pairs agree`),
      heading("Where the scissors fail"),
      text("Now a problem that looks the same. In a network of roads, a simple way visits no place twice. The shortest simple way consists of shortest ways: cut and replace, the proof works. What about the longest simple way?"),
      text("Take four places in a ring: `q`, `r`, `t`, `s`, and back to `q`. The longest simple way from `q` to `t` has 2 roads, for example `q r t`. Is its first part, from `q` to `r`, a longest simple way from `q` to `r`? No. The longest one goes round the other side: `q s t r`, with 3 roads. And you cannot put it in, because it uses `t`, which the second part needs as well."),
      text("So condition 1 fails. The two parts share something, here the places. A solution of one part changes what the other part may do. Such parts are called dependent. No fast method is known for the longest simple way, and most people believe that there is none."),
      text("Sometimes you can repair the formula by putting the shared thing into the problem. \"The longest simple way from `q` to `r` that uses only places of the set `M`\" is a good smaller problem. But there are `2^n` sets, so the table is huge. The second point is lost."),
      heading("Choosing the right smaller problem"),
      text("A machine shall drill holes in a board, at `n` points. It begins at the leftmost point, moves only to the right until the rightmost, and then only to the left, back to the start. Every point must be visited on one of the two ways. Which tour is the shortest?"),
      text("\"The best tour for the first `j` points\" does not work as a smaller problem. To add a point, you must open the tour, and you do not know where. Look at an open tour instead. Two ways begin at point 0. Together they cover all points from 0 to `j`. One ends at `j`, the other at an earlier point `i`. Call the smallest total length `d[i][j]`."),
      text("Who came before `j` on its way?"),
      list(
        "If `i` is smaller than `j - 1`, then `j - 1` must be on the same way as `j`, just before it. So `d[i][j] = d[i][j-1] + dist(j-1, j)`.",
        "If `i` is `j - 1`, the point before `j` can be any `k` below `j - 1`. The start, `k = 0`, is one of them. So take the smallest `d[k][j-1] + dist(k, j)`.",
      ),
      text("At the end, close the tour from the last point but one to the last. The scissors work: the two ways have no point in common except the start, and the lengths are added."),
      code("The shortest there-and-back tour", `
from math import dist

def there_and_back(p):                            # at least 2 points, sorted from left to right
    n = len(p)
    d = {(0, 1): dist(p[0], p[1])}
    for j in range(2, n):
        for i in range(j - 1):
            d[i, j] = d[i, j - 1] + dist(p[j - 1], p[j])
        d[j - 1, j] = min(d[k, j - 1] + dist(p[k], p[j]) for k in range(j - 1))
    return d[n - 2, n - 1] + dist(p[n - 2], p[n - 1])

def every_tour(p):
    length = lambda way: sum(dist(a, b) for a, b in zip(way, way[1:]))
    inner, best = p[1:-1], float("inf")
    for bits in range(2 ** len(inner)):           # which points lie on the way there?
        there = [q for i, q in enumerate(inner) if bits >> i & 1]
        back = [q for i, q in enumerate(inner) if not bits >> i & 1]
        best = min(best, length([p[0], *there, p[-1]]) + length([p[0], *back, p[-1]]))
    return best

for _ in range(200):
    n = random.randint(3, 9)
    pts = sorted((x, random.randrange(100)) for x in random.sample(range(100), n))
    assert abs(there_and_back(pts) - every_tour(pts)) < 1e-9
print("200 random boards agree")`),
      code("Output", `
200 random boards agree`),
      text("There are about `n^2 / 2` smaller problems. Almost all have one choice, and only `n` of them have up to `n` choices. So the time is `Θ(n^2)`, while trying everything doubles with each point."),
      heading("The recipe"),
      steps(
        "Say in one sentence what a cell of the table means. If you cannot, stop here.",
        "Ask for the last decision of a best solution. List all possibilities.",
        "For each possibility, cut out the parts and check: do they fit, are the costs added?",
        "Count: number of cells times choices.",
        "Compare with trying everything for small random inputs.",
      ),
    ],
    check: {
      question: "Why is there no simple formula for the longest way that visits no place twice?",
      options: ["Because the table would need real numbers", "Because long ways take long to print", "Because the parts are not independent: a better part may use places that another part needs", "Because the graph may have no circle"],
      answer: 2,
      why: "Replacing a part by a longer one can break the rule for the whole. So best solutions need not consist of best parts.",
    },
  },
  {
    slug: "greedy-with-proof",
    title: "Greedy choices: swap to prove",
    summary: "Prove with an exchange that a simple first choice is safe, find examples that break wrong rules, and see why Huffman codes are the best.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A greedy program takes what looks best now and never thinks about it again. It is short and fast. And it is wrong surprisingly often. You need two skills: to break a wrong rule with a small example, and to prove a right one."),
      heading("Many rules sound good"),
      text("One room, many requests with a start and an end. Accept as many as possible, without overlaps. Which one do you take first?"),
      list(
        "The one that starts first?",
        "The shortest?",
        "The one that overlaps with the fewest others?",
        "The one that ends first?",
      ),
      text("Do not think about this for long. Let a program look for a counterexample. It compares each rule with the best answer over all choices."),
      code("Search for a counterexample", `
from itertools import combinations
import random

def free(x, chosen):
    return all(x[1] <= c[0] or c[1] <= x[0] for c in chosen)

def greedy(tasks, rule):
    chosen = []
    for t in sorted(tasks, key=rule):
        if free(t, chosen):
            chosen.append(t)
    return len(chosen)

def best(tasks):
    return next(k for k in range(len(tasks), -1, -1) for c in combinations(tasks, k)
                if all(free(c[i], c[:i]) for i in range(k)))

rules = {
    "starts first": lambda ts: lambda t: t[0],
    "shortest": lambda ts: lambda t: t[1] - t[0],
    "fewest overlaps": lambda ts: lambda t: sum(not free(t, [u]) for u in ts),
    "ends first": lambda ts: lambda t: t[1],
}
for name, make in rules.items():
    random.seed(1)
    bad = None
    for _ in range(6000):
        n = random.randint(3, 9)
        ts = [(a, a + random.randint(1, 5)) for a in random.choices(range(12), k=n)]
        if greedy(ts, make(ts)) < best(ts) and (bad is None or len(ts) < len(bad)):
            bad = ts
    print(name + ":", sorted(bad) if bad else "no counterexample found")`),
      code("Output", `
starts first: [(6, 10), (8, 9), (9, 12)]
shortest: [(5, 10), (9, 12), (11, 16)]
fewest overlaps: [(1, 3), (2, 4), (3, 7), (5, 8), (7, 9), (8, 13), (10, 13), (11, 14)]
ends first: no counterexample found`),
      text("Three rules are dead. The last one has survived 6,000 tries. That is no proof, but now a proof is worth the time."),
      heading("The exchange"),
      text("Claim: there is a best plan that begins with the request that ends first. Call this request `g`."),
      text("Take any best plan. Its first request is `a`. If `a` is `g`, we are done. Otherwise, throw out `a` and put in `g`. Does `g` fit? All other requests of the plan begin after `a` has ended. And `g` ends no later than `a`. So `g` disturbs nobody. The new plan has the same number of requests, so it is also a best one. And it begins with `g`."),
      text("After this choice, a smaller problem of the same kind is left: all requests that begin after `g` has ended. Its best solution, together with `g`, is a best plan for the whole. By induction, the program is right."),
      text("This pattern proves most greedy methods:"),
      steps(
        "Take any best solution.",
        "If it does not contain the greedy choice, swap one part for it.",
        "Show that the result is allowed and not worse.",
        "Show that the rest is a smaller problem of the same kind.",
      ),
      note("You do not claim that every best solution contains the greedy choice. You claim that one of them does. That is enough."),
      heading("Neighbours in the wrong order"),
      text("For orders, a small form of the exchange is enough: look at two neighbours only. Example: one worker, `n` jobs with the times `p1, p2, ...`. The average waiting time until a job is finished shall be small. Claim: do short jobs first."),
      text("Suppose that somewhere a longer job with time `a` stands directly before a shorter one with time `b`. Swap them. All jobs before and after end at the same time as before. The short job now ends `a` earlier, the long one ends `b` later. The sum changes by `b - a`, which is below zero. So every plan with such a pair can be improved. Only the sorted plan has no such pair."),
      heading("When does the change machine fail?"),
      text("Pay an amount with as few coins as possible. Always take the largest coin that fits. With 1, 5, 10, 25 this is right. With 1, 10, 25 it is wrong: 30 becomes `25 + 1 + 1 + 1 + 1 + 1`, six coins instead of three."),
      text("For 1, 5, 10, 25 the proof shows what a best payment can contain. It has at most 4 ones, because five of them become one 5. It has at most one 5, because two become a 10. It has at most two tens, because three become `25 + 5`. And two tens never stand together with a 5, because these become a 25. So all coins below 25 are together worth at most `20 + 4 = 24`. If the amount is 25 or more, a best payment must use a 25. For smaller coins, the same thought works: the ones and the 5 are worth at most 9 together, and the ones at most 4."),
      text("If every coin is a multiple of the next smaller one, such as 1, 5, 10, 50, the greedy way is always right. The smaller coins of a best payment are always worth less than the next larger coin, because otherwise some of them could be changed into it."),
      heading("Why Huffman codes are the best"),
      text("Each letter gets a code of bits. No code is the beginning of another one. So the letters are the ends of a tree with 0 and 1 at each fork. A letter with frequency `f` at depth `d` costs `f * d` bits. Huffman's method joins the two rarest letters `x` and `y` to one new letter with the sum of their frequencies, and repeats."),
      text("First step, the exchange: there is a best tree in which `x` and `y` are neighbours at the lowest level. Take a best tree. At the lowest level, there are two neighbours `a` and `b`. Swap `x` with `a`. The frequency of `a` is at least that of `x`, and `a` lies at least as deep. The change in cost is `-(f(a) - f(x)) * (d(a) - d(x))`. Both brackets are zero or more, so nothing gets worse. Do the same with `y` and `b`."),
      text("Second step, the smaller problem: remove `x` and `y` and let their parent be the letter `z` with the frequency `f(x) + f(y)`. The letters `x` and `y` were one level deeper than `z`. So the cost of the large tree is the cost of the small tree plus `f(x) + f(y)`. This difference is fixed. So the best small tree gives the best large tree."),
      code("Huffman against all trees", `
import heapq
from functools import lru_cache

def huffman(freq):
    h, cost = list(freq), 0
    heapq.heapify(h)
    while len(h) > 1:
        s = heapq.heappop(h) + heapq.heappop(h)
        cost += s
        heapq.heappush(h, s)
    return cost

@lru_cache(None)
def all_trees(freq):                  # join any two parts, not only the rarest
    if len(freq) == 1:
        return 0
    result = float("inf")
    for i, j in combinations(range(len(freq)), 2):
        rest = [f for k, f in enumerate(freq) if k not in (i, j)]
        s = freq[i] + freq[j]
        result = min(result, s + all_trees(tuple(sorted(rest + [s]))))
    return result

for _ in range(300):
    f = tuple(sorted(random.randint(1, 30) for _ in range(random.randint(2, 7))))
    assert huffman(f) == all_trees(f)
print("300 random tables agree;", huffman([45, 20, 15, 12, 8]), "bits for 100 letters")`),
      code("Output", `
300 random tables agree; 210 bits for 100 letters`),
      text("The program also uses the second step: the cost of a tree is the sum of all joined frequencies."),
      heading("Greedy or table?"),
      text("Both need best parts. The difference: a table solves all smaller problems first and then chooses. A greedy program chooses first and then has only one smaller problem left. For whole things in a backpack, no first choice is safe, so you need the table. If you may take a part of a thing, \"most value per kilogram first\" is safe: swap a little of any worse thing for it."),
    ],
    check: {
      question: "What exactly does an exchange proof show?",
      options: ["That every best solution contains the greedy choice", "That the greedy program is faster than a table", "That some best solution contains the greedy choice", "That no other greedy rule is right"],
      answer: 2,
      why: "You change any best solution until it contains the choice, and it does not get worse. Other best solutions may exist.",
    },
  },
  {
    slug: "when-greedy-must-work",
    title: "Matroids: when greedy must work",
    summary: "Learn two simple rules for sets, prove that greedy choices are then always right, and plan jobs with deadlines.",
    level: "advanced",
    minutes: 12,
    body: [
      text("In the last lesson, each greedy program needed its own proof. Many of these proofs look alike. So people asked: what do the good problems have in common? The answer is a structure called matroid. The name comes from matrix. You need nothing but sets to understand it."),
      heading("The setting"),
      text("We have a finite list of things, each with a weight. Some sets of things are allowed, others are not. We want an allowed set with the largest total weight. The greedy program is always the same:"),
      code("The greedy program", `
chosen = empty
for each thing x, from the heaviest to the lightest:
    if chosen together with x is allowed:
        add x to chosen`),
      text("For which kinds of \"allowed\" is this right, whatever the weights are?"),
      heading("Two rules"),
      steps(
        "Smaller is fine: every part of an allowed set is allowed. The empty set is allowed, too.",
        "Room to grow: if `A` and `B` are allowed and `A` has fewer things than `B`, then some thing of `B` that is not in `A` can be added to `A`, and the result is allowed.",
      ),
      text("If both rules hold, the family of allowed sets is a matroid."),
      text("Easy example: \"at most 3 things\" is allowed. Part of a small set is small, so rule 1 holds. If `A` has fewer things than `B`, it has at most 2, so any further one fits. Rule 2 holds."),
      text("From rule 2 follows at once: all allowed sets that cannot be made larger have the same number of things. If one of them were smaller than another, rule 2 would let it grow."),
      heading("The important example: edges without a circle"),
      text("The things are the edges of a graph. A set of edges is allowed if it contains no circle. Such a set is called a forest."),
      text("Rule 1: if you take edges away, no new circle appears."),
      text("Rule 2: a forest in a graph with `n` nodes is made of separate trees. Without edges there are `n` trees, single nodes. Each edge of a forest joins two trees to one. So a forest with `k` edges has exactly `n - k` trees. Now let `B` have more edges than `A`. Then `B` has fewer trees than `A`. So some tree of `B` contains nodes from two different trees of `A`. Otherwise each tree of `B` would lie inside one tree of `A`, and `B` would have at least as many trees as `A`. Walk along the tree of `B` from the one to the other: some edge on this way leads from one tree of `A` into another. Add this edge to `A`. It joins two different trees, so it makes no circle."),
      text("So the edges without circles are a matroid."),
      heading("The proof for all matroids"),
      text("Claim: the greedy program finds a heaviest allowed set, if no weight is negative."),
      text("Let the program choose `g1, g2, ..., gr`, in this order, so the weights fall or stay equal. Let `b1, b2, ..., bs` be any allowed set, also sorted from heavy to light. First, `s` is at most `r`, because the greedy set cannot grow any more."),
      text("We show that each `gi` weighs at least as much as `bi`. Suppose that this is false, and look at the first number `i` with `bi` heavier than `gi`. Let `A` be the set `g1 ... g(i-1)` and `B` the set `b1 ... bi`. Both are allowed by rule 1, and `B` has one thing more. By rule 2, some thing `x` of `B` can be added to `A`. It weighs at least as much as `bi`, so more than `gi`. So the program came to `x` before it came to `gi`. At that moment, it had chosen only a part of `A`. This part together with `x` is allowed by rule 1. So the program would have taken `x`. But it did not. This is a contradiction."),
      text("So the greedy set is at least as heavy, thing by thing. Done, for all matroids at once."),
      heading("If the rules do not hold"),
      text("The other direction is true as well: if rule 1 holds and rule 2 fails, there are weights for which greedy is wrong. Take an `A` with `m` things and a larger `B` where nothing of `B` can be added to `A`. Give each thing in `A` the weight `m + 2`, each other thing of `B` the weight `m + 1`, and all others 0. Greedy takes all of `A` first and gets `m * (m + 2)`. Then nothing of `B` fits. But `B` is worth at least `(m + 1) * (m + 1)`, and this is 1 more."),
      code("Test the rules, and test greedy", `
from itertools import combinations
import random

def is_matroid(things, ok):
    good = {frozenset(c) for k in range(len(things) + 1)
            for c in combinations(things, k) if ok(c)}
    smaller = all(s - {x} in good for s in good for x in s)
    grow = all(any(a | {x} in good for x in b - a)
               for a in good for b in good if len(a) < len(b))
    return smaller and grow, good

def greedy_fails(things, good, rounds=2000):
    fails = 0
    for _ in range(rounds):
        w = {x: random.randint(1, 20) for x in things}
        chosen = frozenset()
        for x in sorted(things, key=lambda x: -w[x]):
            if chosen | {x} in good:
                chosen |= {x}
        fails += sum(w[x] for x in chosen) < max(sum(w[x] for x in s) for s in good)
    return fails

def forest(edges):
    group = {v: v for e in edges for v in e}
    def top(v):
        return v if group[v] == v else top(group[v])
    for a, b in edges:
        if top(a) == top(b):
            return False
        group[top(a)] = top(b)
    return True

def pairs(edges):                                  # nobody occurs twice
    people = [v for e in edges for v in e]
    return len(people) == len(set(people))

random.seed(7)
net = [(1, 2), (2, 3), (3, 4), (4, 1), (1, 3), (4, 5), (5, 3)]
for name, ok in (("no circle", forest), ("pairs", pairs)):
    answer, good = is_matroid(net, ok)
    print(name, "- matroid:", answer, " greedy wrong in", greedy_fails(net, good), "of 2000")`),
      code("Output", `
no circle - matroid: True  greedy wrong in 0 of 2000
pairs - matroid: False  greedy wrong in 383 of 2000`),
      text("Forming pairs of people is not a matroid. In a row of three edges, the middle one blocks both others. So greedy fails there for some weights."),
      heading("Jobs with deadlines"),
      text("A small print shop has `n` jobs. Each takes one day. Job `x` has a deadline, a day number, and a fine if it is late. How should the shop plan to pay as little as possible?"),
      text("Call a set of jobs allowed if all of them can be finished in time. When is that so? For each day `t`, at most `t` jobs of the set may have a deadline of `t` or earlier, because only `t` days are available until then. This is also enough: do the jobs in the order of their deadlines, and none is late."),
      text("Rule 1 is clear. Rule 2: let `B` have more jobs than `A`. Write `A(t)` for the number of jobs in `A` with a deadline up to `t`, and `B(t)` the same for `B`. At the end, `B(t)` is larger than `A(t)`. Go back in time to the last day `k` at which it is not larger. It exists, because at day 0 both are 0. After this day, `B(t)` is always larger than `A(t)`. So `B` has more jobs than `A` with the deadline `k + 1`. Take one, `x`, that is not in `A`, and add it. Up to day `k` nothing changes. For later days, `A(t) + 1` is at most `B(t)`, and this is at most `t`. So the new set is allowed."),
      text("So greedy is right: look at the jobs from the highest fine to the lowest, and keep each that still fits. The heaviest set in time leaves the smallest fines for the rest."),
      code("The print shop", `
def plan(jobs):                                    # (name, deadline, fine)
    def ok(js):
        days = sorted(d for _, d, _ in js)
        return all(d >= i for i, d in enumerate(days, 1))
    kept = []
    for j in sorted(jobs, key=lambda j: -j[2]):
        if ok(kept + [j]):
            kept.append(j)
    late = [j for j in jobs if j not in kept]
    order = sorted(kept, key=lambda j: j[1])
    return [j[0] for j in order], [j[0] for j in late], sum(j[2] for j in late)

jobs = [("cards", 1, 30), ("poster", 2, 60), ("menu", 2, 50),
        ("book", 4, 40), ("flyer", 3, 20), ("label", 3, 45)]
print(plan(jobs))`),
      code("Output", `
(['poster', 'menu', 'label', 'book'], ['cards', 'flyer'], 50)`),
      text("The late jobs are done at the end, in any order. Their fine is the same, however late they are."),
      note("Not every correct greedy method is a matroid. The requests for one room in the last lesson are not. So \"no matroid\" does not mean \"greedy is wrong\". It means: for some weights it is wrong, and you need a special proof for your case."),
    ],
    check: {
      question: "In a matroid, you have two allowed sets that cannot be made larger. What do you know?",
      options: ["They have the same weight", "They are equal", "They have the same number of things", "They have no thing in common"],
      answer: 2,
      why: "Otherwise, by the second rule, the smaller one could take a thing from the larger one.",
    },
  },
  {
    slug: "cost-over-time-proved",
    title: "Rare expensive steps: three proofs",
    summary: "Prove with counting, with saved coins and with a stored amount that a row of operations is cheap although single ones are not.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Some operations are cheap nearly always and very expensive now and then. If you multiply the worst single cost by the number of operations, you get a number that is much too large. The amortised cost is the honest average over the whole row, in the worst case. No chance is involved."),
      text("We take one small example, a binary counter, and prove its cost in three ways. Each way has its own strength."),
      heading("The example"),
      text("A counter is a row of bits. Adding 1 turns all ones at the right end to zeros, and the next zero to a one. The cost is the number of bits that change. From 0111 to 1000, four bits change. A counter with `k` bits can cost `k` for one step. So `n` steps cost at most `n * k`. True, but far too high."),
      heading("First way: count everything"),
      text("The last bit changes in every step. The bit before it changes in every second step, the next one in every fourth. So bit number `i` changes at most `n / 2^i` times. The sum is"),
      text("`n + n/2 + n/4 + ... < 2n`"),
      text("So a step costs less than 2 on average. This way is called the aggregate method. It is simple, but you need a clear view of the whole row. If different operations are mixed, this becomes hard."),
      heading("Second way: save coins"),
      text("Each change of a bit costs 1 coin. Let every step pay 2 coins. Exactly one bit changes from 0 to 1 in a step. One coin pays for this change. Put the other coin on this bit. Later, when the bit changes back to 0, the coin that lies on it pays."),
      text("So there is always a coin on every one. The box of coins never goes below zero. The total cost is at most the total payment, `2n`."),
      text("You have to say two things in such a proof: where the coins lie, and why there is always one when it is needed."),
      heading("Third way: a stored amount"),
      text("Instead of single coins, give the whole structure a number `Φ`, read \"phi\". It is called the potential, and it says how much is saved. The amortised cost of a step is its real cost plus the change of `Φ`."),
      text("Add this up for a row of steps. The changes of `Φ` cancel, except for the first and the last value:"),
      text("`sum of amortised costs = sum of real costs + Φ(end) - Φ(start)`"),
      text("If `Φ` starts at 0 and is never negative, the real sum is at most the amortised sum."),
      text("For the counter, let `Φ` be the number of ones. A step that turns `t` ones to zeros costs `t + 1`. The number of ones changes by `1 - t`. The sum is `t + 1 + 1 - t = 2`. Always exactly 2, and the unpleasant `t` has disappeared. That is the sign of a good potential."),
      code("Check each single step", `
def add_one(bits):
    cost = i = 0
    while bits[i] == 1:
        bits[i] = 0; i += 1; cost += 1
    bits[i] = 1
    return cost + 1

bits, total, worst = [0] * 20, 0, 0              # bits[0] is the last bit
for step in range(100000):
    before = sum(bits)
    c = add_one(bits)
    assert c + sum(bits) - before == 2           # real cost + change of the potential
    total += c; worst = max(worst, c)
print("total", total, " = 2n - ones =", 200000 - sum(bits), "  worst step", worst)`),
      code("Output", `
total 199994  = 2n - ones = 199994   worst step 17`),
      note("The three ways prove the same thing. Count everything if the row is regular. Use coins if you can say which thing pays for which work. Use a potential if things are more complicated."),
      heading("A list that grows and shrinks"),
      text("A list lies in a block of memory with `size` places, and `num` of them are used. If it is full, take a block of double size and copy everything. This is well known, and each `append` costs at most 3 on average."),
      text("Now the list shall also give memory back. The first idea: if fewer than half of the places are used, halve the block. This is a disaster. Fill 8 of 8 places. Append one: a new block with 16, 8 copies. Remove two: now 7 of 16 are used, so halve, 7 copies. Append two: full again, and one too many, 8 copies. Every few operations cost a whole copy."),
      text("The mistake: directly after a change of size, the next change is only a step away. So let there be room on both sides. Double when full, but halve only when just a quarter is used. After each change, the block is half full. The next change is at least `size / 4` operations away."),
      text("Now the proof with a potential. After a change, nothing is saved, so `Φ` should be 0 when the block is half full. When it is full, we need `num` coins for the copies. When only a quarter is used, we need `num` coins as well. So choose"),
      code("The potential of the list", `
at least half full:   Φ = 2 * num - size         half: 0     full: num
less than half full:  Φ = size / 2 - num         half: 0     a quarter: num`),
      list(
        "Append without copying, at least half full: cost 1, and `Φ` grows by 2. Together 3.",
        "Append into a full block: cost `num + 1`. Before, `Φ` was `num`. The new block has `2 * num` places and `num + 1` values, so `Φ` is 2. Together `num + 1 + 2 - num = 3`.",
        "Append when less than half full: cost 1, and `Φ` falls by 1. Together 0.",
        "Remove when less than half full: cost 1, and `Φ` grows by 1. Together 2.",
        "Remove when at least half full: at most 2 as well, often less than 0.",
        "Remove the value that brings us to a quarter: the copies are paid by `Φ`. At most 2.",
      ),
      text("So every operation costs at most 3, in any order."),
      code("Check the rule, and see the disaster", `
import random

def run(ops, shrink_at):
    """shrink when num < size * shrink_at; returns (average cost, largest amortised cost)"""
    size, num, total, top, phi = 1, 0, 0, 0, 0
    for op in ops:
        cost = 1
        if op == "+":
            if num == size:
                size *= 2; cost += num
            num += 1
        elif num:
            num -= 1
            if size > 1 and num <= size * shrink_at - (shrink_at == 0.5):
                size //= 2; cost += num
        new = 2 * num - size if 2 * num >= size else size / 2 - num
        top = max(top, cost + new - phi)
        phi = new; total += cost
    return round(total / len(ops), 2), top

random.seed(1)
mixed = random.choices("+-", weights=[52, 48], k=200000)
nasty = ["+"] * 1024 + list("+--+") * 5000
print("quarter, mixed :", run(mixed, 0.25))
print("quarter, nasty :", run(nasty, 0.25))
print("half,    nasty :", run(nasty, 0.5)[0], "per operation")`),
      code("Output", `
quarter, mixed : (1.04, 3)
quarter, nasty : (1.1, 3)
half,    nasty : 487.87 per operation`),
      text("The second number is the largest amortised cost of a single operation. It never exceeds 3, as proved. The third line shows what happens if you shrink too early."),
      heading("Amortised is not the same as fast"),
      list(
        "Amortised cost is a promise about a row, not about one call. If a single step must never take long, as in the brakes of a car, it does not help.",
        "It is not an average over luck either. The bound holds for every row of operations, even if an enemy chooses it.",
        "It holds only if the row starts with an empty structure, or if the start potential is added.",
      ),
    ],
    check: {
      question: "Which condition makes a potential useful for an upper limit?",
      options: ["It grows in each step", "It is zero after each step", "It starts at 0 and is never negative", "It is larger than the real cost"],
      answer: 2,
      why: "Then the sum of the amortised costs is at least the sum of the real costs.",
    },
  },
  {
    slug: "lazy-heaps-counted",
    title: "Lazy heaps: where the Fibonacci numbers come from",
    summary: "Prove the costs of heaps that can be joined, first with binary numbers, then with a structure that puts work off on purpose.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A normal heap in an array gives you the smallest value quickly. But joining two such heaps, or making a key smaller, is not its strength. Two other heaps are famous for this. You may have seen their table of costs. In this lesson, we prove the entries. The proof uses the potential from the last lesson and the numbers 1, 1, 2, 3, 5, 8."),
      heading("Trees that count in binary"),
      text("A binomial tree of order 0 is one node. A tree of order `k` is made from two trees of order `k - 1`: compare the two roots, and the larger one becomes a child of the smaller one."),
      text("From this rule, three facts follow by induction:"),
      list(
        "It has `2^k` nodes, because each order doubles the number.",
        "Its height is `k`, because each joining puts one tree one step lower.",
        "Its root has `k` children, of the orders `k - 1`, `k - 2`, down to 0. The newest child is the largest.",
      ),
      text("A binomial heap with `n` values has at most one tree of each order. So the trees that exist are the ones in the binary number `n`. For `n = 13`, which is 1101 in binary, there are trees with 8, 4 and 1 nodes. A number `n` has at most `lg n + 1` binary digits. So there are at most so many roots, and the smallest value is one of them."),
      list(
        "Joining two heaps is adding two binary numbers. Two trees of the same order make one of the next order. That is the carry. About `lg n` steps.",
        "Inserting a value is adding 1.",
        "Taking out the smallest: remove its root. Its children have the orders `k - 1` down to 0, each once. So they are a proper heap by themselves. Join it with the rest.",
      ),
      text("And here is a present. The last lesson proved that adding 1 changes only 2 bits on average. So if you only insert, the average cost is constant, although a single insertion may need `lg n` steps. The number of trees is the potential."),
      heading("The idea of being lazy"),
      text("Go one step further. Why should an insertion tidy up at all? Just put the new value into a list of trees. The same for joining: put the two lists together. Only when somebody asks to take out the smallest, tidy up, because now we must look at all trees anyway."),
      text("Tidying up means: as long as two trees have the same number of children, join them as above. The number of children of a root is called its degree. At the end, all degrees are different."),
      text("Then there is the hardest operation: make a key smaller. In a normal heap, the value rises step by step. Here we simply cut off its part of the tree and put it into the list. One step!"),
      text("But this has a danger. If you cut too much out of a tree, it has many children but hardly any nodes below them. Then the number of children is no longer limited by `lg n`, and tidying up becomes expensive. So there is one rule:"),
      note("A node that is not a root may lose one child. It gets a mark. If it loses a second one, it is cut off itself and goes into the list, and its parent has now lost a child, too."),
      heading("How many children can a node have?"),
      text("Claim: a node with `k` children has at least `F(k + 2)` nodes in its part, itself included. `F` are the Fibonacci numbers: `F(1) = F(2) = 1`, and each further one is the sum of the two before."),
      text("First look at the children in the order in which they came. When child number `i` came, the node had at least the `i - 1` earlier children. Trees are only joined if the degrees are equal. So child number `i` had at least `i - 1` children itself. Since then it has lost at most one, because with the second loss it would have been cut off. So it has at least `i - 2` children."),
      text("Let `s(k)` be the smallest possible size for a node with `k` children. Count the node, the first child with at least 1, and the others:"),
      text("`s(k) >= 2 + s(0) + s(1) + ... + s(k - 2)`"),
      text("So `s(0) = 1`, `s(1) = 2`, `s(2) >= 3`, `s(3) >= 5`, `s(4) >= 8`. Compare the lines for `k` and `k - 1`: the new line has one part more, `s(k - 2)`. So the bound grows by the rule \"the one before plus the one before that\". These are the Fibonacci numbers."),
      text("Fibonacci numbers grow like powers of 1.618. So a node with `k` children has at least `1.618^k` nodes. If there are only `n` nodes, `k` is at most `1.44 * lg n`. Call this limit `D`. It is what we needed."),
      heading("The costs, with a potential"),
      text("Take `Φ = trees in the list + 2 * marked nodes`."),
      list(
        "Insert: one step, one more tree. Together 2, so constant.",
        "Join two heaps: one step, and the potentials are only added. Constant.",
        "Take out the smallest: its up to `D` children go into the list. Then all trees are visited, `D` plus the `t` old ones. Afterwards, at most `D + 1` trees are left, because all degrees are different. The real cost is about `D + t`, and the potential falls by about `t - D`. Together about `2 * D`. So `O(lg n)`, however long the list was.",
        "Make a key smaller: suppose that `c` nodes are cut off one after the other. The real cost is `c`. There are `c` new trees. All cut nodes except the first had a mark and lose it, and at most one node gets a new one. So the marks fall by at least `c - 2`. The potential changes by at most `c - 2 * (c - 2) = 4 - c`. Together 4. Constant, however long the chain was.",
      ),
      text("Now you see why each mark counts twice. When a marked node is cut, one unit pays for the cut, and the other pays for the new tree in the list."),
      heading("Test it"),
      code("A small Fibonacci heap that checks its sizes", `
import random

class Node:
    def __init__(self, key):
        self.key, self.up, self.kids, self.mark = key, None, set(), False

class LazyHeap:
    def __init__(self):
        self.roots, self.work = set(), 0

    def insert(self, key):
        x = Node(key); self.roots.add(x); self.work += 1
        return x

    def take_smallest(self):                       # finding the smallest is part of the visit
        x = min(self.roots, key=lambda r: r.key)
        self.roots.remove(x)
        for c in x.kids:
            c.up = None; self.roots.add(c)
        by_degree = {}
        for r in self.roots:
            self.work += 1
            while len(r.kids) in by_degree:        # two trees with equal degree
                s = by_degree.pop(len(r.kids))
                if s.key < r.key:
                    r, s = s, r
                s.up, s.mark = r, False
                r.kids.add(s); self.work += 1
            by_degree[len(r.kids)] = r
        self.roots = set(by_degree.values())
        return x

    def make_smaller(self, x, key):
        x.key, p = key, x.up
        if p and key < p.key:
            while p:                               # cut x, then perhaps its parent
                p.kids.remove(x); x.up, x.mark = None, False
                self.roots.add(x); self.work += 1
                if not p.up:
                    break
                if not p.mark:
                    p.mark = True; break
                x, p = p, p.up

fib = [0, 1, 1]
while len(fib) < 60:
    fib.append(fib[-1] + fib[-2])

def check(x):
    n = 1 + sum(check(c) for c in x.kids)
    assert n >= fib[len(x.kids) + 2]
    return n

random.seed(12)
heap, made, alive = LazyHeap(), [], set()
for step in range(60000):
    kind = random.random()
    if kind < 0.3 or len(alive) < 2:
        x = heap.insert(random.random()); made.append(x); alive.add(x)
    elif kind < 0.8:
        x = random.choice(made)
        if x in alive:
            heap.make_smaller(x, x.key - random.random())
    else:
        x = heap.take_smallest(); alive.remove(x)
        assert step % 100 or not alive or x.key <= min(y.key for y in alive)
    if step % 100 == 0:
        for r in heap.roots: check(r)
print(len(alive), "values left, work per operation below 6:", heap.work < 6 * 60000)`),
      code("Output", `
6424 values left, work per operation below 6: True`),
      heading("So why does hardly anybody use it?"),
      text("The proof is about numbers of steps. In a real computer, every node here has several pointers, and the nodes lie scattered in memory. A binary heap lies in one block. For most real graphs, a simple heap with two or four children is faster, even if it makes more steps. The Fibonacci heap still matters for theory. It shows that the shortest ways and the cheapest net can be found with constant cost for each edge, plus `lg n` for each node."),
      text("One more surprise: although each degree is small, the trees need not be flat. With a clever order of operations, one can build a tree that is a single chain of `n` nodes. The proof never claimed anything about the height."),
    ],
    check: {
      question: "Why is a node cut off when it loses its second child?",
      options: ["So that the list of trees stays short", "So that the tree stays sorted", "So that a node with many children always has many nodes below it, which limits the degree", "So that the height is at most lg n"],
      answer: 2,
      why: "Child number i keeps at least i - 2 children. This gives sizes of at least Fibonacci numbers, and so a degree of at most 1.44 * lg n.",
    },
  },
  {
    slug: "joining-groups-proved",
    title: "Joining groups: almost constant, and why",
    summary: "Prove two limits for union-find step by step, and meet a function that is at most 5 for every size you will ever see.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Things belong to groups. You may join two groups, and you may ask whether two things are in the same group. The program for this is only a few lines long. You may have heard that it is \"almost constant\". What does \"almost\" mean? The answer is a famous proof. We build it in three steps, and each step can be used on its own."),
      heading("Step 1: relabel the smaller group"),
      text("The simplest way: every thing carries the name of its group. A question costs one look. To join two groups, walk through one of them and change all names."),
      text("If you always walk through the first group, it can be bad: `1 + 2 + 3 + ...` changes, so about `n^2 / 2`. Now one small rule: always change the names in the smaller group."),
      text("Claim: all joins together change at most `n * lg n` names."),
      text("Proof: do not look at the joins. Look at one single thing. When its name changes, it was in the smaller group. The new group is at least twice as large as its old one. A group can double at most `lg n` times, then it holds everything. So each thing changes its name at most `lg n` times."),
      note("Changing the point of view is the whole trick. Counting per join is hard. Counting per thing is one line."),
      heading("Step 2: trees with a rank"),
      text("Now each thing points to a parent, and the top of the tree is the name of the group. A join is one new pointer: the top of one tree is hung below the top of the other. A question walks up to the top."),
      text("Each top has a number, its rank, at first 0. When joining, the top with the smaller rank goes below the other. If both are equal, one of them goes below, and the rank of the new top grows by 1."),
      text("Three facts, each by looking at the rule:"),
      steps(
        "On the way up, the ranks always grow. A top goes only below a higher rank, or the rank of the new top grows by one. Later, only tops change their rank, and only upwards.",
        "A top with rank `r` has at least `2^r` things in its tree. For rank 0 it is 1. A rank grows to `r` only if two trees with rank `r - 1` are joined, so with at least `2^(r-1)` things each.",
        "So no rank is larger than `lg n`, and at most `n / 2^r` things ever get the rank `r`. For this last part, give each thing that gets the rank `r` its tree at that moment. Two such trees have no thing in common: a tree that only now reaches rank `r` is made of two trees that never had it. Each has at least `2^r` things.",
      ),
      text("From the facts 1 and 3: a walk up has at most `lg n` steps."),
      heading("Step 3: shorten the way"),
      text("After a walk, let all things on it point directly to the top. The walk was paid already, so this only doubles its cost. The next questions become short. Ranks are not changed by this. So a rank is now only an upper limit for the height, but the three facts stay true: a new parent is always further up, so it has a higher rank."),
      text("How much does it help? Here comes a strange function. `lg* n`, read \"log star\", is the number of times that you can take the logarithm before the result is at most 1."),
      code("Log star", `
lg* 2 = 1       lg* 4 = 2       lg* 16 = 3       lg* 65536 = 4
lg* of 2^65536, a number with 19,729 digits, is 5`),
      text("Claim: `m` questions and joins on `n` things cost at most `O((m + n) * lg* n)`."),
      heading("The proof with blocks of ranks"),
      text("Cut the possible ranks into blocks: `0`, `1`, then `2 and 3`, then `4 to 15`, then `16 to 65535`. If a block begins with `k`, it ends just before `2^k`. There are at most about `lg* n` blocks, because no rank is larger than `lg n`."),
      text("Now look at a walk from a thing up to its top. Each step goes from a thing `x` to its parent. We pay for the steps in two ways."),
      list(
        "The parent lies in another block than `x`, or the parent is the top. The question pays. Since ranks grow on the way, this happens at most once for each block, plus one. So a question pays about `lg* n` for these.",
        "The parent lies in the same block and is not the top. Then `x` pays by itself.",
      ),
      text("How often can `x` pay? After the walk, `x` gets a new parent: the top, with a higher rank than the old parent. So with each payment, the rank of its parent grows by at least 1. In a block that begins with `k`, this happens fewer than `2^k` times. Then the parent lies in a later block, and `x` never pays again, because the rank of `x` is fixed as soon as it is no longer a top."),
      text("How many things `x` have a rank in this block? By fact 3, at most `n / 2^k + n / 2^(k+1) + ...`, and this geometric sum is at most `2n / 2^k`. Multiply: at most `2n / 2^k` things, each pays fewer than `2^k` times. That is less than `2n` for the block. The size of the block has disappeared!"),
      text("So all things in all blocks pay at most about `2n * lg* n`. Together with the questions: `O((m + n) * lg* n)`. Done."),
      text("The blocks were made exactly so that the two factors cancel. This is why such a strange function appears."),
      code("Count the steps", `
import random

def run(n, ranks, shorten, order):
    up, rank, steps = list(range(n)), [0] * n, 0
    def top(x):
        nonlocal steps
        way = []
        while up[x] != x:
            way.append(x); x = up[x]; steps += 1
        if shorten:
            for y in way:
                up[y] = x
        return x
    random.seed(5)
    for x, y in order(n):
        a, b = top(x), top(y)
        if ranks and rank[a] > rank[b]:
            a, b = b, a
        up[a] = b                               # a goes below b
        rank[b] += rank[a] == rank[b]
    steps = 0                                   # from here on, only questions
    for _ in range(4 * n):
        top(random.randrange(n))
    return round(steps / (4 * n), 2)

def one_by_one(n):                              # the large group and one new thing
    return ((i - 1, i) for i in range(1, n))

def in_pairs(n):                                # always two groups of equal size
    s = 1
    while s < n:
        yield from ((i + random.randrange(s), i + s + random.randrange(s))
                    for i in range(0, n, 2 * s))
        s *= 2

n = 4096
print("steps per question, n =", n)
for ranks, shorten in ((False, False), (True, False), (False, True), (True, True)):
    print("ranks", ranks, " shorten", shorten, " one by one:", run(n, ranks, shorten, one_by_one),
          " in pairs:", run(n, ranks, shorten, in_pairs))`),
      code("Output", `
steps per question, n = 4096
ranks False  shorten False  one by one: 2049.17  in pairs: 6.0
ranks True  shorten False  one by one: 1.0  in pairs: 6.0
ranks False  shorten True  one by one: 1.25  in pairs: 1.25
ranks True  shorten True  one by one: 1.0  in pairs: 1.25`),
      text("Without ranks and without shortening, groups that grow one by one become a long chain. With ranks alone, the pairs show the worst case: 6 steps on average is half of `lg 4096 = 12`."),
      heading("The true limit"),
      text("One can prove even more. Instead of `lg*`, there is a function called `α(n)` that grows still more slowly. It is the reverse of a function that explodes: it is built by repeating the function before it, again and again. `α(n)` is 3 for `n` from 8 to 2,047. It is 4 for all larger numbers that could ever count something real, up to far more than the atoms that we can see. And it is known that no method of this kind can be better."),
      text("So \"almost constant\" means: not constant in a proof, but never more than 4 in real life."),
      heading("A task that looks different"),
      text("Values come one after the other, and now and then somebody says \"take out the smallest\". The whole list of events is known from the beginning. For each request, find the value that is taken out. A heap needs `lg n` for each event. Union-find is nearly linear."),
      text("The requests cut the row of events into sections. At first, each section is a group with the values that arrive in it. Now go through all values from the smallest to the largest. A value is taken out by the first request after its section, if that request has no value yet. So give the value to this request, and join the section with the next one, since that request is no longer free. Every later value of the section now looks to the next free request."),
      text("The order in time is replaced by an order in size. This is allowed because everything is known before."),
    ],
    check: {
      question: "Why does each thing change its name at most lg n times if the smaller group is relabelled?",
      options: ["Because there are only lg n groups", "Because the names are sorted", "Because its group becomes at least twice as large each time", "Because each join costs lg n"],
      answer: 2,
      why: "It was in the smaller group, so the new group has at least double its size. More than lg n doublings do not fit into n things.",
    },
  },
  {
    slug: "graph-walks-proved",
    title: "Walking through a graph, with proofs",
    summary: "Prove that breadth-first search finds shortest ways, and get orders and groups from the times at which a deep walk enters and leaves.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A graph is a set of points, called nodes, with connections, called edges. There are two basic ways to walk through it: in width, with a queue, and in depth, with recursion. You have used both. But why does the queue give the shortest way? And why does sorting by the leaving time give a correct order of tasks? Here are the reasons."),
      heading("In width: why the distance is right"),
      text("The search starts at `s` with the distance 0. It takes a node `u` from the front of the queue. Each neighbour that has not been seen gets the distance `d(u) + 1` and goes to the end."),
      text("First, a sentence about the queue: the distances in it grow from front to back, and the last is at most one larger than the first. At the start there is only `s`. If `u` leaves, the new nodes get `d(u) + 1`. Nothing in the queue is larger than that, and what is now in front is not smaller than `d(u)`. So the sentence stays true. It follows that nodes leave the queue in the order of their distances."),
      text("Now the claim: `d(v)` is the true shortest distance for every node."),
      text("It is never too small, because the search really has a way of this length. Can it be too large? Suppose that some nodes get a value that is too large. Take one of them, `v`, with the smallest true distance. Let `u` be the node before `v` on a true shortest way. The value of `u` is right, since `u` is nearer. What happens when `u` leaves the queue?"),
      list(
        "If `v` has not been seen, it gets `d(u) + 1`. That is right.",
        "If `v` was seen before, then by a node `w` that left the queue before `u`. So `d(w)` is at most `d(u)`, and `d(v) = d(w) + 1` is at most `d(u) + 1`. That is not too large.",
      ),
      text("Both contradict the assumption. So no value is wrong."),
      note("This proof is called \"the smallest wrong one\". Assume that there are mistakes, take the first of them, and show that it cannot be one. It is induction in other clothes."),
      heading("In depth: two times for each node"),
      text("In a deep walk, a clock counts up at each event. `enter[v]` is the time when `v` is entered, `leave[v]` the time when all its neighbours are done. At each moment, a node is new, open (entered and not left), or finished."),
      text("Fact 1: the time spans of two nodes are either inside each other or apart. If `v` is entered while `u` is open, the recursion must finish `v` before it can go back to `u`. So the span of `v` lies inside. Otherwise, one is finished before the other begins. This is like brackets."),
      text("Fact 2: if at the moment of entering `u` there is a way from `u` to `v` that contains only new nodes, then `v` is entered while `u` is open. Otherwise look at the first node of the way that is not entered in this time. The node before it was entered and finished, and looked at all its neighbours. So it must have entered this one. That is a contradiction."),
      heading("Circles, and the order of tasks"),
      text("Edges mean \"must be done before\". An order that respects all edges is called a topological order. Look at an edge from `u` to `v` at the time when the walk looks at it, while `u` is open:"),
      list(
        "`v` is new: it is entered now and finished before `u`.",
        "`v` is finished: it was left before `u`, clearly.",
        "`v` is open: then the walk came from `v` down to `u`, and the edge goes back to `v`. This is a circle.",
      ),
      text("So if there is no circle, `leave[v]` is smaller than `leave[u]` for every edge from `u` to `v`. Sort by the leaving time, latest first, and every edge points forwards. That is the whole proof."),
      text("The other direction: if there is a circle, does the walk always find an edge to an open node? Yes. Let `v` be the first node of the circle that is entered. All others are still new. By fact 2, the node before `v` on the circle is entered while `v` is open. Its edge to `v` leads to an open node."),
      heading("Groups in which everybody reaches everybody"),
      text("In a directed graph, two nodes belong to the same group if each can reach the other. If you draw each group as one large point, no circle can be left, because the groups on a circle would be one group."),
      text("There is a short method with two walks:"),
      steps(
        "Walk in depth over all nodes. Note the leaving order.",
        "Turn all edges round.",
        "Walk again, and begin each time with the node that was left latest and is still new. Each walk collects exactly one group.",
      ),
      text("Why? Call the latest leaving time in a group its end. Claim: if an edge goes from group `C` to another group `D`, then `C` has the later end. Look at the first node `x` that is entered in both groups together."),
      list(
        "If `x` is in `C`, all other nodes of both groups are new and can be reached from it. By fact 2, all are finished before `x`. So `x` in `C` has the latest time.",
        "If `x` is in `D`, all of `D` is finished before `x` is left. Nobody in `D` can reach `C`, or they would be one group. So `C` is entered only after that and ends later.",
      ),
      text("Now the second walk. It begins in the group with the latest end of all. Which turned edges lead out of this group? Only those that were edges into it, from other groups. By the claim, such a group would have a still later end. There is none, so the walk stays inside. For each following group, the turned edges lead only to groups with later ends, and these are already collected. So each walk gets exactly one group."),
      code("Check all claims on random graphs", `
import random
from collections import deque

def deep(graph, order):
    enter, leave, clock, trees = {}, {}, 0, []
    def visit(u, tree):
        nonlocal clock
        clock += 1; enter[u] = clock; tree.append(u)
        for v in graph[u]:
            if v not in enter:
                visit(v, tree)
        clock += 1; leave[u] = clock
    for u in order:
        if u not in enter:
            trees.append([]); visit(u, trees[-1])
    return enter, leave, trees

def wide(graph, s):
    d, queue = {s: 0}, deque([s])
    while queue:
        u = queue.popleft()
        for v in graph[u]:
            if v not in d:
                d[v] = d[u] + 1; queue.append(v)
    return d

random.seed(21)
circles = 0
for _ in range(1000):
    n = random.randint(2, 9)
    edges = {tuple(random.sample(range(n), 2)) for _ in range(random.randint(1, 2 * n))}
    graph = {u: [v for a, v in edges if a == u] for u in range(n)}
    turned = {u: [a for a, v in edges if v == u] for u in range(n)}
    reach = {u: wide(graph, u) for u in range(n)}
    for u, v in edges:                                    # no edge skips a level
        assert all(reach[s].get(v, 99) <= reach[s].get(u, 99) + 1 for s in range(n))
    enter, leave, _ = deep(graph, range(n))
    circle = any(u in reach[v] for u, v in edges)
    forwards = all(leave[v] < leave[u] for u, v in edges)
    assert forwards == (not circle)
    circles += circle
    late_first = sorted(range(n), key=lambda u: -leave[u])
    groups = deep(turned, late_first)[2]
    truth = {frozenset(v for v in range(n) if v in reach[u] and u in reach[v]) for u in range(n)}
    assert {frozenset(g) for g in groups} == truth
print("1000 graphs checked,", circles, "of them with a circle")`),
      code("Output", `
1000 graphs checked, 518 of them with a circle`),
      text("Both walks look at each node once and at each edge once. So with lists of neighbours the cost is `Θ(V + E)`, where `V` is the number of nodes and `E` the number of edges. With a table of all pairs, it is `V^2`, because each row must be read completely."),
      heading("An exception: one question in V steps"),
      text("Nearly every question about a table of all pairs costs `V^2`, since any cell could matter. One exception is nice. A node is a \"star\" if all others have an edge to it, and it has no edge itself. Is there a star?"),
      text("Look at one cell: is there an edge from `a` to `b`? If yes, `a` is no star. If no, `b` is no star. So every look removes one candidate. After `V - 1` looks one is left. Check its row and its column with at most `2V` more looks."),
    ],
    check: {
      question: "In a graph without circles, there is an edge from A to B. What is always true for a deep walk?",
      options: ["A is entered before B", "B is left before A", "B is entered before A", "A and B are neighbours in the final order"],
      answer: 1,
      why: "B is either finished already, or it is finished during the visit of A. The entering times can be in any order.",
    },
  },
  {
    slug: "cheapest-net-proved",
    title: "The cheapest net: one fact, many methods",
    summary: "Prove the one fact behind all methods for the cheapest net, sort right from wrong methods, and find the second-best net.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Some villages shall be connected by cables. For each possible cable, the cost is known. You want the cheapest set of cables that connects all. It never needs a circle, because you could take away one cable of a circle and all would still be connected. So the result is a tree with `n - 1` edges for `n` villages. You may know the methods of Kruskal and Prim. Here is the reason why both are right, and why some similar ideas are not."),
      heading("One fact"),
      text("Suppose that you have already chosen some edges, and they are part of some cheapest net. Divide the villages into two sides so that no chosen edge crosses the border. Take the cheapest edge `e` that crosses it."),
      text("Claim: your edges together with `e` are again part of some cheapest net."),
      text("Proof by exchange. Let `T` be a cheapest net that contains your edges. If `e` is in `T`, we are done. Otherwise add `e` to `T`. Now there is a circle. It crosses the border with `e`, so it must cross it at least once more to come back, with another edge `f`. Take `f` away. All villages are still connected, because on a circle you can always go the other way round. The edge `f` was not one of your chosen edges, since none of them crosses the border. And `f` costs at least as much as `e`. So the new net costs no more than `T`. It is a cheapest net, and it contains your edges and `e`. Done."),
      heading("Two methods from one fact"),
      list(
        "Kruskal takes the edges from cheap to expensive and leaves out those that close a circle. When it takes an edge, look at the group at one end of it, and all the rest as the other side. No chosen edge crosses this border. All cheaper edges were looked at before: they were taken or lie inside a group. So this one is the cheapest that crosses.",
        "Prim grows one group and always takes the cheapest edge out of it. Here the border is simply the group and the rest.",
      ),
      text("You can invent your own method, as long as each step names a border and takes the cheapest edge across it. For example, let every village choose its cheapest edge at the same time. With a fixed rule for equal costs, this is right, too. It at least halves the number of groups in each round."),
      heading("The other fact, for circles"),
      text("Claim: take any circle, and an edge on it that is at least as expensive as all others on it. Then there is a cheapest net without this edge."),
      text("Proof: suppose that a cheapest net contains it. Take it out. The net falls into two parts. The rest of the circle leads from one part to the other, so one of its edges connects them again. It costs no more."),
      text("So you can also work backwards: go from the most expensive edge to the cheapest, and remove each edge if the net stays connected without it. At that moment, the edge lies on a circle of the remaining edges, and all more expensive ones on it would have been removed before."),
      heading("Methods that sound right and are wrong"),
      text("\"Divide the villages into two halves, find the cheapest net for each half, and join them with the cheapest edge between them.\" Look at four villages in a ring: `a-b` costs 10, `b-d`, `d-c` and `c-a` cost 1 each. If `a` and `b` form one half, the method needs the edge for 10. The best net costs 3 and does not use it. The two halves were joined only once, but the best net crosses the border twice."),
      text("\"Take the edges in any order, and keep each one that closes no circle.\" This gives a net, but not a cheap one. The order from cheap to expensive is what the proof uses. But this version is right: take the edges in any order, and if a circle appears, throw out the most expensive edge of this circle. That is the fact about circles."),
      code("Four methods against all nets", `
from itertools import combinations
import random

def connected(n, edges):
    seen, todo = {0}, [0]
    while todo:
        u = todo.pop()
        for w, a, b in edges:
            for x, y in ((a, b), (b, a)):
                if x == u and y not in seen:
                    seen.add(y); todo.append(y)
    return len(seen) == n

def cost(edges): return sum(e[0] for e in edges)

def kruskal(n, edges):
    group, net = list(range(n)), []
    for w, a, b in sorted(edges):
        if group[a] != group[b]:
            old = group[a]
            group = [group[b] if g == old else g for g in group]
            net.append((w, a, b))
    return net

def prim(n, edges):
    inside, net = {0}, []
    while len(inside) < n:
        e = min(e for e in edges if (e[1] in inside) != (e[2] in inside))
        net.append(e); inside |= {e[1], e[2]}
    return net

def backwards(n, edges):
    net = sorted(edges)
    for e in sorted(edges, reverse=True):
        rest = [x for x in net if x != e]
        if connected(n, rest):
            net = rest
    return net

def halves(n, edges):                             # the wrong idea
    m, net = n // 2, []
    low = [e for e in edges if max(e[1:]) < m]
    high = [(w, a - m, b - m) for w, a, b in edges if min(a, b) >= m]
    between = min(w for w, a, b in edges if (a < m) != (b < m))
    return [*kruskal(m, low), *kruskal(n - m, high), (between, 0, 0)]

random.seed(14)
right = {f: 0 for f in (kruskal, prim, backwards, halves)}
for _ in range(200):
    n = 5
    edges = [(random.randint(1, 9), a, b) for a, b in combinations(range(n), 2)]
    truth = min(cost(t) for t in combinations(edges, n - 1) if connected(n, t))
    for f in right:
        right[f] += cost(f(n, edges)) == truth
print({f.__name__: k for f, k in right.items()}, "of 200")`),
      code("Output", `
{'kruskal': 200, 'prim': 200, 'backwards': 200, 'halves': 45} of 200`),
      note("The wrong method was right in 45 of 200 cases, by luck. If you had tested it with one small example, you might have believed it. Test with many random cases, and against a method that cannot be wrong."),
      heading("Is the cheapest net the only one?"),
      text("If all costs are different, yes. Suppose that there are two, `S` and `T`. Take the cheapest edge that is in only one of them, say in `T`. Add it to `S`. The circle contains an edge that is not in `T`, because `T` has no circle. This edge is also in only one of the two, so it is more expensive. Swap them, and `S` gets cheaper. But `S` was a cheapest net. That is a contradiction."),
      text("With equal costs, there can be several cheapest nets. But all of them have the same sorted list of costs, for example always `1 2 2 5`."),
      heading("The second-best net"),
      text("You want a second plan in reserve: the cheapest net that is not the best one. Let all costs be different. The same argument as above shows: a net `S` that differs from the best one in two or more edges can be made cheaper by one swap, and it is still not the best net. So `S` is not the second best. The second-best net differs from the best in exactly one edge."),
      text("So try each edge `u-v` that is not in the net. Adding it closes a circle, and the best edge to remove is the most expensive one on the way from `u` to `v` inside the net. Calculate this maximum for all pairs with one walk from each village, together `n * n` steps. The smallest difference wins."),
      code("One swap gives the second best", `
def second_best(n, edges):
    net = kruskal(n, edges)
    near = {u: [] for u in range(n)}
    for w, a, b in net:
        near[a].append((b, w)); near[b].append((a, w))
    most = {}
    def walk(start, u, before, m):                # most expensive edge from start to u
        most[start, u] = m
        for v, w in near[u]:
            if v != before:
                walk(start, v, u, max(m, w))
    for s in range(n):
        walk(s, s, None, 0)
    return cost(net) + min(e[0] - most[e[1], e[2]] for e in edges if e not in net)

for _ in range(200):
    n = 5
    pairs = list(combinations(range(n), 2))
    edges = [(w, a, b) for w, (a, b) in zip(random.sample(range(1, 60), len(pairs)), pairs)]
    all_nets = sorted(cost(t) for t in combinations(edges, n - 1) if connected(n, t))
    assert second_best(n, edges) == next(c for c in all_nets if c > cost(kruskal(n, edges)))
print("200 networks checked")`),
      code("Output", `
200 networks checked`),
      heading("The weakest link"),
      text("Perhaps you do not care about the sum, but only about the most expensive single edge. It shall be as cheap as possible. The cheapest net solves this as well. Suppose that its most expensive edge is `e`. Take it out, and the net falls into two sides. `e` is a cheapest edge across this border, or a swap would improve the net. Every net must cross this border somewhere. So every net has an edge that costs at least as much as `e`."),
    ],
    check: {
      question: "What must be true for the two sides when you take the cheapest edge between them?",
      options: ["Both sides must have the same size", "Both sides must already be connected", "No edge chosen so far may cross the border", "The start must be on the left side"],
      answer: 2,
      why: "In the proof, the removed edge f crosses the border. It must not be one of the edges that you have already chosen.",
    },
  },
];
