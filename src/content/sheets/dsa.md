From zero to the hard topics, in 24 chapters. Every program was run, in Python 3 and in Java 25, and compared with a slow and simple solution.
The Java methods stand inside a class, below `import java.util.*;`.

## Introduction

### What is DSA?

DSA means data structures and algorithms. A data structure is a container for data. Think of fruit: the structure is the basket or the box that keeps it in order. An algorithm is a recipe, a list of steps that solves a problem with that data.

::: flow | To find one fruit, look at each one. Or sort them first, and then find it quickly. Both are algorithms.
a 0,0 box Problem
b 1,0 box Data structure: how to keep it
c 2,0 strong Algorithm: the steps
d 3,0 box Answer
a > b
b > c
c > d
:::

- Good solutions are faster and need less memory.
- Interviews ask for it, because it shows how you solve a problem.
- You use it every day: maps, search, undo, routes, and lists of friends.

### What you do with data

::: cells | The things you can do with every structure, here with a row of fruit.
start = apple mango plum
insert = apple mango plum fig*
delete = apple / plum fig
sort = apple fig plum
search = apple fig plum* ; found@2
:::

~ Access :: Take the item at a known place
~ Search :: Find out where an item is
~ Insert, delete :: Add one, remove one
~ Traverse :: Visit each item exactly once
~ Sort :: Bring them into an order

### Time, space and Big O

Time complexity says how the number of steps grows when the input grows. Space complexity says the same about the extra memory. Big O names only the fastest growing part, usually for the worst case.

::: cells | Steps for only four items. With more items, the last rows run away.
O(1) = 1*
O(log n) = 1* 2*
O(n) = 1* 2* 3* 4*
O(n log n) = 1* 2* 3* 4* 5* 6* 7* 8*
O(n²) = 1* 2* 3* 4* 5* 6* 7* 8* 9* 10* 11* 12* 13* 14* 15* 16*
:::

| Big O | Name | 10 items | 1,000 items | 1,000,000 items | Example |
| O(1) | constant | 1 | 1 | 1 | Take `a[5]` |
| O(log n) | logarithmic | 3 | 10 | 20 | Binary search |
| O(n) | linear | 10 | 1,000 | 1,000,000 | Look at each item |
| O(n log n) | | 33 | 10,000 | 20,000,000 | Good sorting |
| O(n²) | quadratic | 100 | 1,000,000 | 10¹² | Loop in a loop |
| O(2ⁿ) | exponential | 1,024 | hopeless | hopeless | All subsets |
| O(n!) | factorial | 3,628,800 | hopeless | hopeless | All orders |

~ O, big O :: Grows at most like this. An upper limit
~ Ω, omega :: Grows at least like this. A lower limit
~ Θ, theta :: Both at once: grows exactly like this

| | Best case | Average | Worst case |
| Linear search | O(1): it is the first one | O(n) | O(n): it is the last one, or missing |
| Binary search | O(1): it is in the middle | O(log n) | O(log n) |

O, Ω and Θ are not other words for worst, best and average. Each of the three cases can have an upper and a lower limit of its own. In interviews, people mostly want the worst case with O.

- Leave out fixed numbers: O(3n) is O(n).
- Keep only the largest part: O(n² + n) is O(n²).
- One loop after the other adds. One loop inside the other multiplies.
- Two different inputs have two letters: O(n + m), not O(n).

### Which structure for what?

| Structure | Access | Search | Insert | Delete | Good for |
| Array | O(1) | O(n) | O(n) | O(n) | Access by number |
| Linked list | O(n) | O(n) | O(1) at a known place | O(1) at a known place | Much change at the ends |
| Stack, queue | O(1) at the end only | O(n) | O(1) | O(1) | Keeping an order of work |
| Hash table | by key O(1) | O(1) | O(1) | O(1) | Finding, counting. Worst case O(n) |
| Balanced search tree | O(log n) | O(log n) | O(log n) | O(log n) | Sorted data that changes |
| Heap | top O(1) | O(n) | O(log n) | top O(log n) | Always the smallest or largest |
| Trie | | O(length) | O(length) | O(length) | Beginnings of words |

## Mathematics

### Prime numbers

A prime number is greater than 1 and can be divided only by 1 and by itself. Try every number from 2 up to the square root. If none divides it, it is prime. Primes are used in encryption and in hash tables.

::: cells | Is 29 prime? The square root is 5.4, so four tries are enough. Every rest is larger than 0.
try = 2 3 4 5 6~
rest = 1 2 1 4 -~ ; stop@4
:::

```python Python
def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True
```

```java Java
boolean isPrime(int n) {
  if (n < 2) return false;
  for (long i = 2; i * i <= n; i++)
    if (n % i == 0) return false;
  return true;
}
```

### GCD and LCM

The GCD is the greatest number that divides both. The LCM is the smallest number that both divide. Euclid's way: divide, go on with the smaller number and the rest, and stop at rest 0.

::: cells | gcd(48, 18): the last number before 0 is the answer.
a = 48 18 12 6*
b = 18 12 6 0
rest = 12 6 0 .
:::

```python Python
def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def lcm(a, b):
    return a // gcd(a, b) * b
```

```java Java
long gcd(long a, long b) {
  return b == 0 ? a : gcd(b, a % b);
}

long lcm(long a, long b) {
  return a / gcd(a, b) * b;   // divide first: no overflow
}
```

### Modular arithmetic

It works like a clock. After 12 it begins again. Contests often ask for a result modulo 1,000,000,007, so that numbers stay small.

::: cells | Modulo 5: the numbers go round and round. (8 + 7) mod 5 = 15 mod 5 = 0.
number = 10 11 12 13 14 15* 16
mod 5 = 0 1 2 3 4 0* 1
:::

(a + b) % m :: The same as `((a % m) + (b % m)) % m`. Also for `*` and `-`
((a % m) + m) % m :: In Java for negative numbers, because `-7 % 5` is `-2`. In Python it is `3`

### Sieve of Eratosthenes

It finds all primes up to n at once, in O(n log log n). Mark all as prime. Take the next number that is still marked, and cross out its multiples. Stop at the square root of n.

::: cells | Up to 16. First the multiples of 2 go, then those of 3. The filled ones are left.
 = 2* 3* 4~ 5* 6~ 7* 8~ 9~ 10~ 11* 12~ 13* 14~ 15~ 16~
gone by = . . 2 . 2 . 2 3 2 . 2 . 2 3 2
:::

```python Python
def sieve(n):
    prime = [True] * (n + 1)
    prime[0:2] = [False] * min(2, n + 1)
    i = 2
    while i * i <= n:
        if prime[i]:
            for j in range(i * i, n + 1, i):
                prime[j] = False
        i += 1
    return [i for i in range(n + 1) if prime[i]]
```

```java Java
List<Integer> sieve(int n) {
  var crossed = new boolean[n + 1];
  var primes = new ArrayList<Integer>();
  for (int i = 2; i <= n; i++) {
    if (crossed[i]) continue;
    primes.add(i);
    for (long j = (long) i * i; j <= n; j += i)
      crossed[(int) j] = true;
  }
  return primes;
}
```

### Fast power

`a × a × a …` needs b steps. It goes in O(log b): if b is even, `a^b = a^(b/2) × a^(b/2)`. If b is odd, `a^b = a × a^(b-1)`.

::: cells | 3¹³: 13 is 1101 in binary, so take 3⁸, 3⁴ and 3¹. Three products, not twelve.
bit = 1* 1* 0 1*
power = 3⁸ 3⁴ 3² 3¹
value = 6561 81 9 3
:::

```python Python
def power(a, b, m):
    result = 1
    a %= m
    while b > 0:
        if b & 1:
            result = result * a % m
        a = a * a % m
        b >>= 1
    return result % m
```

```java Java
long power(long a, long b, long m) {
  long result = 1;
  a %= m;
  while (b > 0) {
    if ((b & 1) == 1) result = result * a % m;
    a = a * a % m;
    b >>= 1;
  }
  return result % m;
}
```

`m` may be up to about 3,000,000,000 in Java. Python has this built in: `pow(a, b, m)`.

### Bits

A computer stores numbers as 0 and 1. Chapter 18 shows the tricks.

| Sign | Name | Does |
| `a & b` | AND | 1 if both are 1 |
| `a|b` | OR | 1 if at least one is 1 |
| `a ^ b` | XOR | 1 if they differ |
| `~a` | NOT | Turns each bit round |
| `a << 1` | left shift | Times 2 |
| `a >> 1` | right shift | Half, rounded down |

## Arrays

### What an array is

Items of one kind stand next to each other in memory. So the computer can work out where each one is. The first index is 0.

::: cells | a[2] is 30. Address = start + 2 × 4 bytes. That is why access is O(1).
index = 0 1 2 3
a = 10 20 30* 40
address = 100 104 108 112
:::

| | Fixed size | Grows by itself |
| Python | | `a = [10, 20]`, `a.append(30)` |
| Java | `int[] a = {10, 20};` | `var a = new ArrayList<>(List.of(10, 20)); a.add(30);` |

::: cells | A full array with 4 places gets a new one with 8. The four items are copied once, and then there is room again.
full = 10 20 30 40
add 50 = 10~ 20~ 30~ 40~ 50* . . .
:::

This happens rarely. Until there are n items, all copies together are fewer than 2n steps. So each single `add` costs O(1), if you spread the rare large cost over all. This is called amortized time.

### Rows and columns

A table is an array of arrays. First the row, then the column: `a[row][col]`.

::: cells | a[1][2] is 7. A flat array holds the same: index = row × 4 + col = 6.
 = c0 c1 c2 c3
r0 = 1 2 3 4
r1 = 5 6 7* 8
r2 = 9 10 11 12
:::

```python Python
def make_table(rows, cols):
    # not [[0] * cols] * rows: that is one row, many times
    return [[0] * cols for _ in range(rows)]

def turn_right(table):       # by 90 degrees
    return [list(row) for row in zip(*table[::-1])]
```

```java Java
int[][] turnRight(int[][] a) {   // by 90 degrees
  int rows = a.length, cols = a[0].length;
  var result = new int[cols][rows];
  for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++)
      result[c][rows - 1 - r] = a[r][c];
  return result;
}
```

To visit all cells takes O(rows × cols). Used for pictures, game boards, maps and graphs.

### Traverse, insert, delete

::: cells | To insert 25 at index 2, everything behind it moves one place. That costs O(n).
before = 10 20 30 40 .
after = 10 20 25* 30~ 40~ ; new@2 moved@3.5
:::

| | Python | Java, with an `ArrayList` |
| Visit each | `for x in a:` | `for (int x : a)` |
| With the index | `for i, x in enumerate(a):` | `for (int i = 0; i < a.size(); i++)` |
| At the end, O(1) | `a.append(9)`, `a.pop()` | `a.add(9)`, `a.removeLast()` |
| In the middle, O(n) | `a.insert(2, 25)`, `del a[2]` | `a.add(2, 25)`, `a.remove(2)` |

Good: fast access, fast at the end, in order. Bad: slow in the middle.

### Prefix sums

Store the sum from the start up to each place. Then the sum of any part takes one minus sign.

::: cells | Sum of index 1 to 3 = p[4] - p[1] = 14 - 2 = 12.
a = 2 3* 4* 5* .
p = 0 2* 5 9 14* ; p[1]@1 p[4]@4
:::

```python Python
def prefix_sums(a):
    p = [0]
    for x in a:
        p.append(p[-1] + x)
    return p

def range_sum(p, left, right):   # both ends count
    return p[right + 1] - p[left]
```

```java Java
long[] prefixSums(int[] a) {
  var p = new long[a.length + 1];
  for (int i = 0; i < a.length; i++) p[i + 1] = p[i] + a[i];
  return p;
}

long rangeSum(long[] p, int left, int right) {
  return p[right + 1] - p[left];   // both ends count
}
```

### Sliding window

You want a result for each part of length k. Do not add everything again. Take away the item that leaves, and add the one that enters. Chapter 17 has the programs.

::: cells | k = 3. From 11 to the next sum: minus 2, plus 4.
sum 11 = 2* 1* 8* 4 3
sum 13 = 2~ 1* 8* 4* 3 ; out@0 in@3
:::

### Two pointers

Two indexes move through a sorted array. Each step throws away one item for good, so O(n) is enough.

::: cells | Find two numbers with the sum 13. Too small: move the left one. Too large: move the right one.
1 + 11: 12 = 1* 3 4 9 11* ; L@0 R@4
3 + 11: 14 = 1~ 3* 4 9 11* ; L@1 R@4
3 + 9: 12 = 1~ 3* 4 9* 11~ ; L@1 R@3
4 + 9: 13 = 1~ 3~ 4* 9* 11~ ; L@2 R@3
:::

```python Python
def pair_with_sum(a, target):   # a is sorted
    left, right = 0, len(a) - 1
    while left < right:
        total = a[left] + a[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1
    return []
```

```java Java
int[] pairWithSum(int[] a, int target) {   // a is sorted
  int left = 0, right = a.length - 1;
  while (left < right) {
    int total = a[left] + a[right];
    if (total == target) return new int[] {left, right};
    if (total < target) left++;
    else right--;
  }
  return new int[0];
}
```

The two can also run in the same direction. One reads every item, the other marks where the next good one goes. So you need no second array.

::: cells | Remove repeats from a sorted array. The first three places are the answer.
before = 1 1 2 2 3 3 ; write@1 read@2
after = 1* 2* 3* 2~ 3~ 3~ ; write@3
:::

```python Python
def remove_repeats(a):       # a is sorted
    write = 0
    for x in a:
        if write == 0 or a[write - 1] != x:
            a[write] = x
            write += 1
    return write             # so many are left

def zeros_to_the_end(a):
    write = 0
    for read in range(len(a)):
        if a[read] != 0:
            a[write], a[read] = a[read], a[write]
            write += 1
```

```java Java
int removeRepeats(int[] a) {     // a is sorted
  int write = 0;
  for (int x : a)
    if (write == 0 || a[write - 1] != x) a[write++] = x;
  return write;                  // so many are left
}

void zerosToTheEnd(int[] a) {
  int write = 0;
  for (int read = 0; read < a.length; read++)
    if (a[read] != 0) {
      int t = a[write];
      a[write++] = a[read];
      a[read] = t;
    }
}
```

### Kadane: the largest sum of a part

Walk once through the array. At each item, decide: go on with the part before it, or begin a new part here.

::: cells | The best part is 4, -1, 2, 1 with the sum 6.
a = -2 1 -3 4* -1* 2* 1* -5 4
ends here = -2 1 -2 4 3 5 6* 1 5
best = -2 1 1 4 4 5 6* 6 6
:::

```python Python
def max_part_sum(a):
    here = best = a[0]
    for x in a[1:]:
        here = max(x, here + x)
        best = max(best, here)
    return best
```

```java Java
int maxPartSum(int[] a) {
  int here = a[0], best = a[0];
  for (int i = 1; i < a.length; i++) {
    here = Math.max(a[i], here + a[i]);
    best = Math.max(best, here);
  }
  return best;
}
```

> Many guides set the sum back to 0 when it becomes negative. That gives 0 for `[-3, -1, -2]`, but the right answer is -1. The version above is also right then.

### Sorting

Sorting brings the items into an order. Simple ways are bubble, selection and insertion sort. Fast ways are merge and quick sort. All of them are in chapter 10.

a.sort(), sorted(a) :: Python: in place, or as a new list
Arrays.sort(a), list.sort(null) :: Java

## Strings

### Basics

A string is a row of characters. In Python and in Java it can never be changed, so each change makes a new one.

::: cells | The first character has the index 0.
index = 0 1 2 3 4
text = h* e l l o
from the end = -5 -4 -3 -2 -1
:::

| | Python | Java |
| One character | `s[0]` | `s.charAt(0)` |
| Length | `len(s)` | `s.length()` |
| Join | `"hello" + " world"` | `"hello" + " world"` |
| A part, end not included | `s[1:3]` | `s.substring(1, 3)` |
| Search | `s.find("ll")` | `s.indexOf("ll")` |
| Turn round | `s[::-1]` | `new StringBuilder(s).reverse().toString()` |
| Build in a loop | `"".join(parts)` | `StringBuilder`, then `append` |

> `s += x` in a loop copies the text each time. With 100,000 pieces this is slow. Collect the pieces, and join them once.

### Palindrome

It reads the same from both sides, such as `madam` and `racecar`. Compare the first with the last character, and move to the middle.

::: cells | Each pair is equal, so it is a palindrome. The middle one needs no partner.
step 1 = r* a c e c a r* ; L@0 R@6
step 2 = r~ a* c e c a* r~ ; L@1 R@5
step 3 = r~ a~ c* e c* a~ r~ ; L@2 R@4
:::

```python Python
def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True
```

```java Java
boolean isPalindrome(String s) {
  int left = 0, right = s.length() - 1;
  while (left < right)
    if (s.charAt(left++) != s.charAt(right--)) return false;
  return true;
}
```

### Anagram

Two words with the same letters in another order, such as `listen` and `silent`. Sort both and compare, in O(n log n). Or count the letters, in O(n).

::: cells | Both words give the same counts.
letter = e i l n s t
listen = 1 1 1 1 1 1
silent = 1 1 1 1 1 1
:::

```python Python
from collections import Counter

def is_anagram(a, b):
    return Counter(a) == Counter(b)
```

```java Java
boolean isAnagram(String a, String b) {   // only a to z
  if (a.length() != b.length()) return false;
  var count = new int[26];
  for (int i = 0; i < a.length(); i++) {
    count[a.charAt(i) - 'a']++;
    count[b.charAt(i) - 'a']--;
  }
  for (int c : count) if (c != 0) return false;
  return true;
}
```

### Find a pattern in a text

This is used in search engines, in finding copied text, and in the study of DNA. The naive way tries each position.

::: cells | Look for "aba" in "abcaba". It fits at position 3.
text = a b c a* b* a*
at 0 = a b a~ / / / ; no@2
at 1 = / a~ b a / / ; no@1
at 2 = / / a~ b a / ; no@2
at 3 = / / / a* b* a* ; yes@4
:::

| Way | Idea | Time |
| Naive | Try each position | O(n × m) |
| KMP | A table says how far it may jump. See chapter 22 | O(n + m) |
| Rabin-Karp | Compare numbers made of the text. See chapter 22 | O(n + m) on average |
| Z | How much fits the beginning, for each place | O(n + m) |

```python Python
def find_all(text, pattern):
    m = len(pattern)
    return [i for i in range(len(text) - m + 1)
            if text[i:i + m] == pattern]
```

```java Java
List<Integer> findAll(String text, String pattern) {
  var found = new ArrayList<Integer>();
  int m = pattern.length();
  for (int i = 0; i + m <= text.length(); i++)
    if (text.startsWith(pattern, i)) found.add(i);
  return found;
}
```

### Z algorithm

For each place, `z[i]` says how many characters from there on are the same as the beginning of the text. It takes O(n), because it uses again what it has already compared.

::: cells | At place 4, "aab" fits the beginning "aab", so z[4] = 3.
text = a* a* b* x a* a* b*
z = 0 1 0 0 3* 1 0
:::

```python Python
def z_values(s):
    z = [0] * len(s)
    left = right = 0        # the part we already know
    for i in range(1, len(s)):
        if i < right:
            z[i] = min(right - i, z[i - left])
        while i + z[i] < len(s) and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] > right:
            left, right = i, i + z[i]
    return z
```

```java Java
int[] zValues(String s) {
  int n = s.length(), left = 0, right = 0;
  var z = new int[n];
  for (int i = 1; i < n; i++) {
    if (i < right) z[i] = Math.min(right - i, z[i - left]);
    while (i + z[i] < n
        && s.charAt(z[i]) == s.charAt(i + z[i])) z[i]++;
    if (i + z[i] > right) { left = i; right = i + z[i]; }
  }
  return z;
}
```

To search, build `pattern + "#" + text`. Where z is as long as the pattern, there is a hit.

### Manacher: the longest palindrome inside a text

It takes O(n). A sign such as `#` between all letters makes every palindrome odd. Each place then stores how far it reaches to both sides.

::: cells | "babad". The largest reach is 3, so the longest palindrome has 3 letters: "bab".
text = # b # a* # b # a # d #
reach = 0 1 0 3* 0 3 0 1 0 1 0
:::

```python Python
def longest_palindrome(s):
    t = "#" + "#".join(s) + "#"
    reach = [0] * len(t)
    middle = right = 0
    for i in range(len(t)):
        if i < right:       # the mirrored place knows it
            reach[i] = min(right - i, reach[2 * middle - i])
        while (i - reach[i] > 0
               and i + reach[i] + 1 < len(t)
               and t[i - reach[i] - 1]
                   == t[i + reach[i] + 1]):
            reach[i] += 1
        if i + reach[i] > right:
            middle, right = i, i + reach[i]
    best = max(range(len(t)), key=lambda i: reach[i])
    start = (best - reach[best]) // 2
    return s[start:start + reach[best]]
```

```java Java
String longestPalindrome(String s) {
  String t = "#" + String.join("#", s.split("")) + "#";
  var reach = new int[t.length()];
  int middle = 0, right = 0, best = 0;
  for (int i = 0; i < t.length(); i++) {
    if (i < right)          // the mirrored place knows it
      reach[i] = Math.min(right - i, reach[2 * middle - i]);
    int l = i - reach[i] - 1, r = i + reach[i] + 1;
    while (l >= 0 && r < t.length()
        && t.charAt(l) == t.charAt(r)) { l--; r++; }
    reach[i] = r - i - 1;
    if (r - 1 > right) { middle = i; right = r - 1; }
    if (reach[i] > reach[best]) best = i;
  }
  int start = (best - reach[best]) / 2;
  return s.substring(start, start + reach[best]);
}
```

## Linked lists

A linked list is a chain. Each node holds a value and a pointer, which is the address of the next node. The nodes may lie anywhere in memory.

::: graph | Two names, one object: both hold the same address. A change through one name is seen through the other.
p 0.3,0 person
q 0.3,1 new_person
o 2.8,0.5 name:_Mina* "at address 7a"
p > o
q > o
:::

| | Time |
| Add or remove at the beginning | O(1) |
| Add at the end | O(1) if you keep a pointer to the tail |
| Take number i, or search | O(n), step by step |
| Insert or delete behind a node that you hold | O(1) |

Good: fast change, any size. Bad: slow search, and more memory for the pointers.

### Singly linked list

::: graph | Each node knows only the next one. You can walk only forwards.
h 0,0 head~
a 1,0 3
b 2,0 5
c 3,0 8
n 4,0 null~
h > a
a > b
b > c
c > n
:::

```python Python
class ListNode:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next
```

```java Java
class ListNode {
  int value;
  ListNode next;
  ListNode(int value, ListNode next) {
    this.value = value;
    this.next = next;
  }
}
```

### Doubly linked list

::: graph | Two pointers for each node: next and previous. You can walk in both directions, but it needs more memory.
n 0,0 null~
a 1.2,0 3
b 2.4,0 5
c 3.6,0 8
m 4.8,0 null~
a > n
a > b
b > a
b > c
c > b
c > m
:::

It is what `deque` in Python and `LinkedList` in Java are made of. It also gives an LRU cache its O(1).

### Circular linked list

::: graph | The last node points back to the first. Good when everybody has a turn, again and again.
a 1,0 A* "head"
b 2,1 B
c 1,2 C
d 0,1 D
a > b
b > c
c > d
d > a
:::

### Insert and delete

::: graph | Insert 6 behind 5: first 6 points to 8, then 5 points to 6. In the other order, 8 would be lost.
a 0,0 3
b 1,0 5
c 3,0 8
x 2,1 6*
a > b
b .. c
b => x
x => c
:::

::: graph | Delete 5: 3 points past it, to 8.
a 0,1 3
b 1,0 5~
c 2,1 8
a .. b
b .. c
a => c
:::

```python Python
def insert_after(node, value):
    node.next = ListNode(value, node.next)

def delete_value(head, value):
    start = ListNode(0, head)     # a helper before the head
    node = start
    while node.next and node.next.value != value:
        node = node.next
    if node.next:
        node.next = node.next.next
    return start.next
```

```java Java
void insertAfter(ListNode node, int value) {
  node.next = new ListNode(value, node.next);
}

ListNode deleteValue(ListNode head, int value) {
  var start = new ListNode(0, head);   // before the head
  var node = start;
  while (node.next != null && node.next.value != value)
    node = node.next;
  if (node.next != null) node.next = node.next.next;
  return start.next;
}
```

### Reverse

::: graph | Go once through the list, and turn each arrow round. The old tail is the new head.
n 0,0 null~
a 1,0 3
b 2,0 5
c 3,0 8* "new head"
a > n
b > a
c > b
:::

```python Python
def reverse(head):
    before = None
    while head:
        head.next, before, head = before, head, head.next
    return before
```

```java Java
ListNode reverse(ListNode head) {
  ListNode before = null;
  while (head != null) {
    var next = head.next;   // remember it first
    head.next = before;
    before = head;
    head = next;
  }
  return before;
}
```

### Find a cycle: tortoise and hare

::: graph | The slow pointer takes one step, the fast one takes two. In a circle, the fast one must meet the slow one.
a 0,1 1
b 1,1 2
c 2,0 3
d 3,1 4
e 2,2 5* "they meet"
a > b
b > c
c > d
d > e
e > b
:::

```python Python
def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
```

```java Java
boolean hasCycle(ListNode head) {
  ListNode slow = head, fast = head;
  while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;
  }
  return false;
}
```

To find where the cycle begins, set one pointer back to the head. Then move both one step at a time. They meet at the beginning.

The same two pointers find the middle. When the fast one is at the end, the slow one is half way.

```python Python
def middle(head):            # of two, the second one
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow
```

```java Java
ListNode middle(ListNode head) {   // of two, the second one
  ListNode slow = head, fast = head;
  while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}
```

To see whether a list reads the same from both ends: find the middle, reverse the second half, and compare.

### Where two lists meet

::: graph | Walk both lists. At the end of one, go on with the other. Then both have walked equally far, and meet at 8.
a 0,0 1
b 1,0 2
x 1,2 5
c 2,1 8*
d 3.6,1 9
a > b
b > c
x > c
c > d
:::

```python Python
def meeting_node(a, b):
    p, q = a, b
    while p is not q:
        p = p.next if p else b
        q = q.next if q else a
    return p      # None if they never meet
```

```java Java
ListNode meetingNode(ListNode a, ListNode b) {
  ListNode p = a, q = b;
  while (p != q) {
    p = p == null ? b : p.next;
    q = q == null ? a : q.next;
  }
  return p;       // null if they never meet
}
```

### Merge two sorted lists

::: cells | Compare the two front nodes, and take the smaller one each time.
list 1 = 1 4 7
list 2 = 2 3 9
together = 1* 2 3 4* 7* 9
:::

```python Python
def merge_lists(a, b):
    start = tail = ListNode(0)
    while a and b:
        if a.value <= b.value:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return start.next
```

```java Java
ListNode mergeLists(ListNode a, ListNode b) {
  var start = new ListNode(0, null);
  var tail = start;
  while (a != null && b != null) {
    if (a.value <= b.value) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a != null ? a : b;
  return start.next;
}
```

## Stacks

### Last in, first out

A stack is like a pile of books. The last book you put on top is the first one you take off. This is called LIFO.

::: cells | Push and pop work only at the top, here on the right.
push 1 = 1* . .
push 2 = 1 2* .
push 3 = 1 2 3* ; top@2
pop: 3 = 1 2* .
:::

| | Python: a list | Java: `Deque<Integer> stack = new ArrayDeque<>();` | Time |
| Put on top | `stack.append(5)` | `stack.push(5)` | O(1) |
| Take from the top | `stack.pop()` | `stack.pop()` | O(1) |
| Only look | `stack[-1]` | `stack.peek()` | O(1) |
| Is it empty? | `not stack` | `stack.isEmpty()` | O(1) |

You meet it in undo, in the back button, in the calls of a program, and in depth-first search.

### Infix, postfix and prefix

| Form | Where the sign stands | `(A + B) × C` |
| Infix | Between | `(A + B) * C` |
| Postfix | Behind | `A B + C *` |
| Prefix | Before | `* + A B C` |

Postfix needs no brackets, so a computer can work it out from left to right. A stack holds the signs until it is their turn.

::: cells | A + B * C becomes A B C * +. The stronger sign leaves the stack first.
read = A + B * C end
stack = . + + +** +** .
output = A A AB AB ABC ABC*+*
:::

```python Python
RANK = {"+": 1, "-": 1, "*": 2, "/": 2}

def to_postfix(parts):
    output, signs = [], []
    for part in parts:
        if part == "(":
            signs.append(part)
        elif part == ")":
            while signs[-1] != "(":
                output.append(signs.pop())
            signs.pop()
        elif part in RANK:
            while (signs and signs[-1] != "("
                   and RANK[signs[-1]] >= RANK[part]):
                output.append(signs.pop())
            signs.append(part)
        else:
            output.append(part)
    return output + signs[::-1]
```

```java Java
List<String> toPostfix(List<String> parts) {
  var rank = Map.of("+", 1, "-", 1, "*", 2, "/", 2, "(", 0);
  var output = new ArrayList<String>();
  var signs = new ArrayDeque<String>();
  for (var part : parts) {
    if (part.equals("(")) signs.push(part);
    else if (part.equals(")")) {
      while (!signs.peek().equals("("))
        output.add(signs.pop());
      signs.pop();
    } else if (rank.containsKey(part)) {
      while (!signs.isEmpty()
          && rank.get(signs.peek()) >= rank.get(part))
        output.add(signs.pop());
      signs.push(part);
    } else output.add(part);
  }
  while (!signs.isEmpty()) output.add(signs.pop());
  return output;
}
```

To work it out: put numbers on a stack. At a sign, take two numbers, calculate, and put the result back. For prefix, turn the input round and swap the brackets, but let equal ranks stay on the stack. Then turn the result round.

### Valid brackets

::: cells | An opening bracket goes on the stack. A closing one must fit the top. At the end, the stack must be empty.
read = { [ ( ) ] }
stack = { {[ {[(* {[ { . ; push@2 pop@3
:::

```python Python
def is_valid(s):
    partner = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in s:
        if c in partner:
            if not stack or stack.pop() != partner[c]:
                return False
        else:
            stack.append(c)
    return not stack
```

```java Java
boolean isValid(String s) {
  var stack = new ArrayDeque<Character>();
  for (char c : s.toCharArray()) {
    if (c == '(') stack.push(')');
    else if (c == '[') stack.push(']');
    else if (c == '{') stack.push('}');
    else if (stack.isEmpty() || stack.pop() != c)
      return false;
  }
  return stack.isEmpty();
}
```

### Next greater item

For each item, find the first larger one to its right. The stack holds candidates. Smaller ones are thrown away, because nobody will need them. So all together it is O(n).

::: cells | Behind 2, the first larger one is 6. Behind 6 there is none.
a = 4 2* 1 6* 3
next greater = 6 6* 6 -1 -1
:::

```python Python
def next_greater(a):
    result = [-1] * len(a)
    stack = []
    for i in range(len(a) - 1, -1, -1):
        while stack and stack[-1] <= a[i]:
            stack.pop()
        if stack:
            result[i] = stack[-1]
        stack.append(a[i])
    return result
```

```java Java
int[] nextGreater(int[] a) {
  var result = new int[a.length];
  var stack = new ArrayDeque<Integer>();
  for (int i = a.length - 1; i >= 0; i--) {
    while (!stack.isEmpty() && stack.peek() <= a[i])
      stack.pop();
    result[i] = stack.isEmpty() ? -1 : stack.peek();
    stack.push(a[i]);
  }
  return result;
}
```

The items in this stack are always in order, so it is called a monotonic stack. The same idea answers four questions:

| Question | Walk | Throw away while the top is |
| Next greater | From right to left | smaller or equal |
| Next smaller | From right to left | greater or equal |
| The greater one before | From left to right | smaller or equal |
| The smaller one before | From left to right | greater or equal |

Used for: how many days until it gets warmer, the largest rectangle under bars, and rain between walls.

### Min stack

It also tells the smallest item in O(1). A second stack stores the smallest value so far, for each height.

::: cells | After popping 1, the smallest is 3 again. No search is needed.
values = 5 3 7 1
smallest = 5 3 3 1* ; now@3
:::

```python Python
class MinStack:
    def __init__(self):
        self.values, self.smallest = [], []

    def push(self, x):
        if self.smallest:
            low = min(x, self.smallest[-1])
        else:
            low = x
        self.values.append(x)
        self.smallest.append(low)

    def pop(self):
        self.smallest.pop()
        return self.values.pop()

    def minimum(self):
        return self.smallest[-1]
```

```java Java
class MinStack {
  private final Deque<Integer> values, smallest;
  MinStack() {
    values = new ArrayDeque<>();
    smallest = new ArrayDeque<>();
  }

  void push(int x) {
    smallest.push(values.isEmpty()
        ? x : Math.min(x, smallest.peek()));
    values.push(x);
  }

  int pop() { smallest.pop(); return values.pop(); }

  int minimum() { return smallest.peek(); }
}
```

## Queues

### First in, first out

Like people who wait in a line: whoever came first is served first. This is called FIFO. You meet it in printers, in the plan of work of a computer, and in breadth-first search.

::: cells | New ones join at the rear, on the right. The front one leaves first.
enqueue A, B, C = A* B C ; front@0 rear@2
dequeue: A = A~ B* C ; front@1 rear@2
enqueue D = A~ B* C D ; front@1 rear@3
:::

| | Python: `q = deque()` | Java: `Queue<Integer> q = new ArrayDeque<>();` | Time |
| Enqueue: join | `q.append(5)` | `q.add(5)` | O(1) |
| Dequeue: leave | `q.popleft()` | `q.remove()` | O(1) |
| Look at the front | `q[0]` | `q.peek()` | O(1) |
| Is it empty? | `not q` | `q.isEmpty()` | O(1) |

> In Python, do not use a list with `pop(0)`. It moves all others, so it is O(n). Take `from collections import deque`.

### Circular queue

In an array, the places at the start would be lost after some time. So the rear goes back to index 0 when the end is reached.

::: cells | E goes to index 0, because A has already left. rear = (rear + 1) % size.
index = 0 1 2 3
before = . B* C D ; front@1 rear@3
after E = E B* C D ; rear@0 front@1
:::

```python Python
class CircularQueue:
    def __init__(self, size):
        self.data = [None] * size
        self.front = self.count = 0

    def enqueue(self, x):
        if self.count == len(self.data):
            return False
        rear = (self.front + self.count) % len(self.data)
        self.data[rear] = x
        self.count += 1
        return True

    def dequeue(self):
        if self.count == 0:
            return None
        x = self.data[self.front]
        self.front = (self.front + 1) % len(self.data)
        self.count -= 1
        return x
```

```java Java
class CircularQueue {
  private final int[] data;
  private int front, count;
  CircularQueue(int size) { data = new int[size]; }

  boolean enqueue(int x) {
    if (count == data.length) return false;
    data[(front + count) % data.length] = x;
    count++;
    return true;
  }

  Integer dequeue() {
    if (count == 0) return null;
    int x = data[front];
    front = (front + 1) % data.length;
    count--;
    return x;
  }
}
```

### Deque

A double-ended queue: add and remove at both ends. Good for sliding windows, for checking palindromes, and for a browser history.

::: flow | All four operations are O(1).
a 0,0 box Left: appendleft, popleft
b 1,0 strong B C D
c 2,0 box Right: append, pop
a > b
c > b
:::

The names in the picture are from Python. In Java they are `addFirst`, `removeFirst`, `addLast` and `removeLast`.

### Priority queue

Here the order of arrival does not count. The most important item comes out first. Inside is a heap, see chapter 19.

::: cells | Smaller number = more important. A normal queue gives 5 first, a priority queue gives 1.
came in = 5 1 4
queue = 5* 1 4 ; first@0
priority queue = 1* 4 5 ; first@0
:::

~ Min-heap :: The smallest item is on top
~ Max-heap :: The largest item is on top
~ Used for :: Planning work, Dijkstra's shortest path, and the k most frequent items

If two items are equally important, a heap promises no order. Add a running number if the order counts.

### A stack from queues, and a queue from stacks

::: cells | A queue made of two stacks. Pouring one into the other turns the order round.
in = 1 2 3* ; top@2
out = 3 2 1* ; top@2
:::

```python Python
class QueueFromStacks:
    def __init__(self):
        self.inside, self.outside = [], []

    def enqueue(self, x):
        self.inside.append(x)

    def dequeue(self):
        if not self.outside:
            while self.inside:
                self.outside.append(self.inside.pop())
        return self.outside.pop()
```

```java Java
class QueueFromStacks {
  private final Deque<Integer> in = new ArrayDeque<>();
  private final Deque<Integer> out = new ArrayDeque<>();

  void enqueue(int x) { in.push(x); }

  int dequeue() {
    if (out.isEmpty())
      while (!in.isEmpty()) out.push(in.pop());
    return out.pop();
  }
}
```

Each item is moved at most once, so this is O(1) on average. For a stack made of queues: to pop, move all items but the last one into a second queue, take the last one, and swap the two queues. That is O(n).

## Recursion and backtracking

### Recursion

A function calls itself with a smaller problem. It needs two parts: a base case, where it stops, and a step that comes nearer to the base case.

::: flow | fact(3): first the calls go down, then the results come back up.
a 0,0 box fact(3)
b 1,0 box fact(2)
c 2,0 box fact(1)
d 3,0 strong fact(0) = 1
e 2,1 box 1 × 1 = 1
f 1,1 box 2 × 1 = 2
g 0,1 box 3 × 2 = 6
a > b
b > c
c > d
d > e
e > f
f > g
:::

::: cells | Each open call lies on the call stack. Without a base case, the stack overflows.
calls = main fact(3) fact(2) fact(1) fact(0)* ; bottom@0 top@4
:::

| | Recursion | Loop |
| Ends when | The base case is reached | The condition becomes false |
| Mistake | Stack overflow | Runs for ever |
| Memory | One frame for each open call | None extra |
| Good for | Trees, divide and conquer, trying everything | Simple repetition |

Python stops at about 1,000 open calls (`sys.setrecursionlimit` changes it). Java throws `StackOverflowError`.

### Factorial and Fibonacci

::: graph | fib(4) without a memory: fib(2) is worked out twice. With larger numbers it becomes O(2ⁿ).
a 2,0 f(4)
b 1,1 f(3)
c 3,1 f(2)*
d 0.4,2 f(2)*
e 1.5,2 f(1)
f 2.5,2 f(1)
g 3.5,2 f(0)
h 0,3 f(1)
i 0.9,3 f(0)
a - b
a - c
b - d
b - e
c - f
c - g
d - h
d - i
:::

```python Python
from functools import cache

def fact(n):
    return 1 if n == 0 else n * fact(n - 1)

@cache                  # remembers each answer: now O(n)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```

```java Java
long fact(int n) {
  return n == 0 ? 1 : n * fact(n - 1);
}

long fib(int n) {       // a loop: O(n), no extra memory
  long a = 0, b = 1;
  for (int i = 0; i < n; i++) {
    b = a + b;
    a = b - a;
  }
  return a;
}
```

### Tower of Hanoi

Move n discs from rod A to rod C. Move one disc at a time, and never put a larger one on a smaller one. It takes 2ⁿ - 1 moves.

::: cells | Two discs, 1 is the smaller one. Three moves.
start = 2,1 . . ; A@0 B@1 C@2
move 1 to B = 2 1* . ; A@0 B@1 C@2
move 2 to C = . 1 2* ; A@0 B@1 C@2
move 1 to C = . . 2,1* ; A@0 B@1 C@2
:::

1. Move n - 1 discs to the helper rod.
2. Move the largest disc to the target.
3. Move the n - 1 discs from the helper to the target.

```python Python
def hanoi(n, source, helper, target, moves):
    if n == 0:
        return
    hanoi(n - 1, source, target, helper, moves)
    moves.append((source, target))
    hanoi(n - 1, helper, source, target, moves)
```

```java Java
void hanoi(int n, char source, char helper, char target,
           List<String> moves) {
  if (n == 0) return;
  hanoi(n - 1, source, target, helper, moves);
  moves.add(source + " to " + target);
  hanoi(n - 1, helper, source, target, moves);
}
```

### Backtracking: the queens

Place n queens so that none attacks another. Try a place in each row. If it goes wrong later, take the queen back and try the next place.

::: cells | One of two solutions for 4 queens. No two share a row, a column or a diagonal.
row 0 = . Q* . .
row 1 = . . . Q*
row 2 = Q* . . .
row 3 = . . Q* .
:::

```python Python
def queens(n):
    result, columns = [], []

    def safe(row, col):
        return all(c != col and abs(c - col) != row - r
                   for r, c in enumerate(columns))

    def place(row):
        if row == n:
            result.append(columns[:])
            return
        for col in range(n):
            if safe(row, col):
                columns.append(col)   # try
                place(row + 1)
                columns.pop()         # take back

    place(0)
    return result
```

```java Java
int queens(int row, int[] columns) {   // how many ways?
  if (row == columns.length) return 1;
  int ways = 0;
  for (int col = 0; col < columns.length; col++) {
    if (safe(row, col, columns)) {
      columns[row] = col;              // try
      ways += queens(row + 1, columns);
    }                    // the next col takes it back
  }
  return ways;
}

boolean safe(int row, int col, int[] columns) {
  for (int r = 0; r < row; r++)
    if (columns[r] == col
        || Math.abs(columns[r] - col) == row - r)
      return false;
  return true;
}
```

### Sudoku

Fill a board of 9 × 9 so that each row, each column and each box of 3 × 3 has the numbers 1 to 9.

::: flow | The same idea: try, go on, take back.
a 0,0 box Next empty cell
b 1,0 strong Try 1 to 9
c 2,0 box Allowed? Go on
d 3,0 end Full: solved
e 1,1 soft None fits: take back
a > b
b > c
c > d
b > e
:::

```python Python
def solve(board):       # 0 is an empty cell
    for r in range(9):
        for c in range(9):
            if board[r][c] == 0:
                for n in range(1, 10):
                    if allowed(board, r, c, n):
                        board[r][c] = n
                        if solve(board):
                            return True
                        board[r][c] = 0
                return False
    return True

def allowed(board, r, c, n):
    for i in range(9):
        if (board[r][i] == n or board[i][c] == n
                or board[r // 3 * 3 + i // 3]
                        [c // 3 * 3 + i % 3] == n):
            return False
    return True
```

```java Java
boolean solve(int[][] board) {   // 0 is an empty cell
  for (int r = 0; r < 9; r++)
    for (int c = 0; c < 9; c++) {
      if (board[r][c] != 0) continue;
      for (int n = 1; n <= 9; n++) {
        if (!allowed(board, r, c, n)) continue;
        board[r][c] = n;
        if (solve(board)) return true;
        board[r][c] = 0;
      }
      return false;
    }
  return true;
}

boolean allowed(int[][] board, int r, int c, int n) {
  for (int i = 0; i < 9; i++)
    if (board[r][i] == n || board[i][c] == n
        || board[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == n)
      return false;
  return true;
}
```

### Subsets, permutations, combinations

::: graph | Subsets of {1, 2}: at each item, take it (left) or leave it (right). n items give 2ⁿ subsets.
a 2.5,0 {}
b 1,1 {1}
c 4,1 {}
d 0.2,2 {1,2}*
e 1.8,2 {1}*
f 3.2,2 {2}*
g 4.8,2 {}*
a - b : 1
a - c
b - d : 2
b - e
c - f : 2
c - g
:::

| | Question | From 1, 2, 3 | How many |
| Subsets | Which ones? Any number of them | `{}`, `{1}`, `{1,2}`, … | 2ⁿ = 8 |
| Permutations | In which order? | `123`, `132`, `213`, … | n! = 6 |
| Combinations | Which k of them? The order does not count | `12`, `13`, `23` | 3 for k = 2 |

```python Python
def subsets(nums, i=0, path=()):
    if i == len(nums):
        return [list(path)]
    return (subsets(nums, i + 1, path + (nums[i],))
            + subsets(nums, i + 1, path))

def permutations(nums, i=0):
    if i == len(nums):
        return [nums[:]]
    result = []
    for j in range(i, len(nums)):
        nums[i], nums[j] = nums[j], nums[i]   # swap
        result += permutations(nums, i + 1)
        nums[i], nums[j] = nums[j], nums[i]   # swap back
    return result

def combinations(n, k, start=1, path=()):
    if len(path) == k:
        return [list(path)]
    result = []
    for x in range(start, n + 1):
        result += combinations(n, k, x + 1, path + (x,))
    return result
```

```java Java
void subsets(int[] a, int i, Deque<Integer> path,
             List<List<Integer>> result) {
  if (i == a.length) {
    result.add(List.copyOf(path));
    return;
  }
  path.addLast(a[i]);
  subsets(a, i + 1, path, result);     // with a[i]
  path.removeLast();
  subsets(a, i + 1, path, result);     // without a[i]
}

void permutations(List<Integer> a, int i,
                  List<List<Integer>> result) {
  if (i == a.size()) { result.add(List.copyOf(a)); return; }
  for (int j = i; j < a.size(); j++) {
    Collections.swap(a, i, j);
    permutations(a, i + 1, result);
    Collections.swap(a, i, j);         // swap back
  }
}

void combinations(int n, int k, int start,
                  Deque<Integer> path,
                  List<List<Integer>> result) {
  if (path.size() == k) {
    result.add(List.copyOf(path));
    return;
  }
  for (int x = start; x <= n; x++) {
    path.addLast(x);
    combinations(n, k, x + 1, path, result);
    path.removeLast();
  }
}
```

Python has them built in, in `itertools`: `permutations(a)` and `combinations(a, 2)`.

## Searching

### Linear search

Look at one item after the other. It works on any list, also on an unsorted one. Best case O(1), worst case O(n).

::: cells | Look for 7: four steps.
a = 4 9 2 7* 5 ; found@3
step = 1 2 3 4 .
:::

```python Python
def linear_search(a, target):
    for i in range(len(a)):
        if a[i] == target:
            return i
    return -1
```

```java Java
int linearSearch(int[] a, int target) {
  for (int i = 0; i < a.length; i++)
    if (a[i] == target) return i;
  return -1;
}
```

### Binary search

Only for sorted lists. Look at the middle. If the target is smaller, go on in the left half, otherwise in the right half. A million items need at most 20 steps. Best case O(1), worst case O(log n).

::: cells | Look for 23. After each look, half of the rest is gone.
look 1 = 2 5 8 12 16* 23 38 56 72 91 ; low@0 mid@4 high@9
look 2 = 2~ 5~ 8~ 12~ 16~ 23 38 56* 72 91 ; low@5 mid@7 high@9
look 3 = 2~ 5~ 8~ 12~ 16~ 23* 38 56~ 72~ 91~ ; mid@5 high@6
:::

```python Python
def binary_search(a, target):
    low, high = 0, len(a) - 1
    while low <= high:
        mid = (low + high) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
```

```java Java
int binarySearch(int[] a, int target) {
  int low = 0, high = a.length - 1;
  while (low <= high) {
    int mid = low + (high - low) / 2;   // cannot overflow
    if (a[mid] == target) return mid;
    if (a[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}
```

### Lower bound and upper bound

::: cells | For the target 4. Upper minus lower = 2, so 4 stands there twice.
index = 0 1 2 3 4 5
a = 1 2 4* 4* 5 6 ; lower@2 upper@4
:::

~ Lower bound :: The first index with an item that is equal or greater
~ Upper bound :: The first index with an item that is greater

```python Python
from bisect import bisect_left, bisect_right

a = [1, 2, 4, 4, 5, 6]
print(bisect_left(a, 4))    # 2
print(bisect_right(a, 4))   # 4
```

```java Java
int lowerBound(int[] a, int target) {
  int low = 0, high = a.length;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (a[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;    // for the upper bound: a[mid] <= target
}
```

### In a rotated sorted array

`[6, 7, 8, 1, 2, 3, 4, 5]` was sorted, and then turned by 3 places. One half around the middle is always sorted. Look there first: if the target cannot be in it, take the other half.

::: cells | Look for 3. The right half is sorted from 1 to 5, and 3 lies in it.
look 1 = 6~ 7~ 8~ 1* 2 3 4 5 ; low@0 mid@3 high@7
look 2 = 6~ 7~ 8~ 1~ 2 3* 4 5 ; low@4 mid@5 high@7
:::

```python Python
def search_rotated(a, target):
    low, high = 0, len(a) - 1
    while low <= high:
        mid = (low + high) // 2
        if a[mid] == target:
            return mid
        if a[low] <= a[mid]:  # left half is sorted
            if a[low] <= target < a[mid]:
                high = mid - 1
            else:
                low = mid + 1
        elif a[mid] < target <= a[high]:
            low = mid + 1
        else:
            high = mid - 1
    return -1
```

```java Java
int searchRotated(int[] a, int target) {
  int low = 0, high = a.length - 1;
  while (low <= high) {
    int mid = low + (high - low) / 2;
    if (a[mid] == target) return mid;
    if (a[low] <= a[mid]) {  // left half is sorted
      if (a[low] <= target && target < a[mid])
        high = mid - 1;
      else low = mid + 1;
    } else if (a[mid] < target && target <= a[high]) {
      low = mid + 1;
    } else high = mid - 1;
  }
  return -1;
}
```

This needs items that are all different.

### Binary search on the answer

You do not search in a list, but among all possible answers. It works if the answers are first all "no" and then all "yes".

::: cells | Koko must eat piles of 3, 6, 7 and 11 bananas in 8 hours. The slowest speed that is enough is 4.
speed = 1 2 3 4* 5 6 7 8 9 10 11
in time? = no no no yes* yes yes yes yes yes yes yes
:::

The program is in chapter 23. The same idea solves: ship packages within D days, share out books among students, and finish work in the shortest time.

### Which search?

| Data | Take |
| Small or not sorted | Linear search |
| Sorted | Binary search |
| You search very often | A hash table, O(1) each time |
| A graph, shortest way in steps | Breadth-first search |
| A graph, find any way or a cycle | Depth-first search |

### Peaks and roots: binary search without a target

A peak is larger than its neighbours. Go uphill: if the right neighbour is larger, there must be a peak on the right. So O(log n), although nothing is sorted.

::: cells | In the middle, 5 is followed by 8. So a peak lies on the right.
a = 1~ 3~ 5 8* 4 ; mid@2 peak@3
:::

```python Python
def find_peak(a):            # neighbours are different
    low, high = 0, len(a) - 1
    while low < high:
        mid = (low + high) // 2
        if a[mid] < a[mid + 1]:
            low = mid + 1
        else:
            high = mid
    return low

def whole_root(n):           # largest x with x * x <= n
    low, high = 0, n
    while low < high:
        mid = (low + high + 1) // 2
        if mid * mid <= n:
            low = mid
        else:
            high = mid - 1
    return low
```

```java Java
int findPeak(int[] a) {          // neighbours are different
  int low = 0, high = a.length - 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (a[mid] < a[mid + 1]) low = mid + 1;
    else high = mid;
  }
  return low;
}

int wholeRoot(int n) {           // largest x, x * x <= n
  int low = 0, high = n;
  while (low < high) {
    int mid = low + (high - low) / 2 + 1;
    if ((long) mid * mid <= n) low = mid;
    else high = mid - 1;
  }
  return low;
}
```

| You look for | The middle fits | It does not fit |
| The first one that fits | `high = mid` | `low = mid + 1` |
| The last one that fits | `low = mid`, and round the middle up | `high = mid - 1` |

> With `low = mid`, the middle must be rounded up. Otherwise the loop never ends when two are left.

## Sorting

| Way | Best | Average | Worst | Extra memory | Stable |
| Bubble | O(n) | O(n²) | O(n²) | O(1) | yes |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | no |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | yes |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | yes |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) | no |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | no |
| Counting | O(n + k) | O(n + k) | O(n + k) | O(n + k) | yes |
| Radix | O(d × n) | O(d × n) | O(d × n) | O(n) | yes |
| Bucket | O(n + k) | O(n + k) | O(n²) | O(n + k) | yes |

Stable means: items that are equal keep their order. For counting sort, k is the largest number. For radix sort, d is the number of digits. For bucket sort, k is the number of buckets.

### Bubble sort

Compare two neighbours, and swap them if they stand in the wrong order. After each round, the largest one is at the end.

::: cells | The first round. 5 rises to the end like a bubble.
compare = 5* 1* 4 2
swapped = 1 5* 4* 2
swapped = 1 4 5* 2*
swapped = 1 4 2 5~ ; done@3
:::

```python Python
def bubble_sort(a):
    for end in range(len(a) - 1, 0, -1):
        swapped = False
        for j in range(end):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:  # already sorted: best case O(n)
            return
```

```java Java
void bubbleSort(int[] a) {
  for (int end = a.length - 1; end > 0; end--) {
    boolean swapped = false;
    for (int j = 0; j < end; j++)
      if (a[j] > a[j + 1]) {
        int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
        swapped = true;
      }
    if (!swapped) return;  // already sorted: best case O(n)
  }
}
```

### Selection sort

Find the smallest item of the unsorted part, and swap it to the front of that part.

::: cells | Dashed ones are finished. The filled one is the smallest of the rest.
begin = 5 1* 4 2
round 1 = 1~ 5 4 2*
round 2 = 1~ 2~ 4* 5
round 3 = 1~ 2~ 4~ 5~
:::

```python Python
def selection_sort(a):
    for i in range(len(a)):
        low = i
        for j in range(i + 1, len(a)):
            if a[j] < a[low]:
                low = j
        a[i], a[low] = a[low], a[i]
```

```java Java
void selectionSort(int[] a) {
  for (int i = 0; i < a.length; i++) {
    int low = i;
    for (int j = i + 1; j < a.length; j++)
      if (a[j] < a[low]) low = j;
    int t = a[i]; a[i] = a[low]; a[low] = t;
  }
}
```

### Insertion sort

As with playing cards in your hand: take the next one, and push it to the left until it fits.

::: cells | Dashed ones are in order. The filled one is inserted next.
begin = 5~ 1* 4 2
insert 1 = 1~ 5~ 4* 2
insert 4 = 1~ 4~ 5~ 2*
insert 2 = 1~ 2~ 4~ 5~
:::

```python Python
def insertion_sort(a):
    for i in range(1, len(a)):
        x = a[i]
        j = i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
```

```java Java
void insertionSort(int[] a) {
  for (int i = 1; i < a.length; i++) {
    int x = a[i], j = i - 1;
    while (j >= 0 && a[j] > x) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = x;
  }
}
```

It is the best of the simple ones: very fast for small lists, and for lists that are nearly sorted.

### Merge sort

Divide and conquer: cut the list into halves until each part has one item. Then merge two sorted parts, again and again.

::: graph | First cut into halves, then merge the parts in order.
a 2.25,0 5_1_4_2
b 1,1 5_1
c 3.5,1 4_2
d 0.4,2 5
e 1.6,2 1
f 2.9,2 4
g 4.1,2 2
h 1,3 1_5
i 3.5,3 2_4
j 2.25,4 1_2_4_5*
a > b
a > c
b > d
b > e
c > f
c > g
d > h
e > h
f > i
g > i
h > j
i > j
:::

```python Python
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:       # <= keeps it stable
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]
```

```java Java
int[] mergeSort(int[] a) {
  if (a.length <= 1) return a;
  int mid = a.length / 2;
  int[] left = mergeSort(Arrays.copyOfRange(a, 0, mid));
  int[] right = mergeSort(
      Arrays.copyOfRange(a, mid, a.length));
  int i = 0, j = 0;
  for (int k = 0; k < a.length; k++)
    if (j == right.length
        || i < left.length && left[i] <= right[j])
      a[k] = left[i++];               // <= keeps it stable
    else a[k] = right[j++];
  return a;
}
```

### Quick sort

Choose one item, the pivot. Bring the smaller ones to its left and the others to its right. Then do the same with both sides.

::: cells | The pivot is 4. After one round it stands in its final place.
begin = 5 1 4* 2 7
divided = 2 1 4* 5 7 ; smaller@0 pivot@2 larger@4
:::

```python Python
import random

def quick_sort(a, low=0, high=None):
    if high is None:
        high = len(a) - 1
    if low >= high:
        return
    pivot = a[random.randint(low, high)]
    i, j = low, high
    while i <= j:
        while a[i] < pivot:
            i += 1
        while a[j] > pivot:
            j -= 1
        if i <= j:
            a[i], a[j] = a[j], a[i]
            i += 1
            j -= 1
    quick_sort(a, low, j)
    quick_sort(a, i, high)
```

```java Java
void quickSort(int[] a, int low, int high) {
  if (low >= high) return;
  int pivot = a[low + new Random().nextInt(high - low + 1)];
  int i = low, j = high;
  while (i <= j) {
    while (a[i] < pivot) i++;
    while (a[j] > pivot) j--;
    if (i <= j) {
      int t = a[i]; a[i] = a[j]; a[j] = t;
      i++;
      j--;
    }
  }
  quickSort(a, low, j);
  quickSort(a, i, high);
}
```

> Never take always the first item as the pivot. A list that is already sorted then needs O(n²). A random pivot avoids it.

### Heap sort

Build a max-heap. Then swap the largest item to the end, make the heap smaller by one, and repair it.

::: cells | Dashed ones are finished. The filled one is the top of the heap.
max-heap = 5* 2 4 1
swap 5 = 4* 2 1 5~
swap 4 = 2* 1 4~ 5~
swap 2 = 1~ 2~ 4~ 5~
:::

```python Python
def heap_sort(a):
    def sink(i, size):
        while 2 * i + 1 < size:
            child = 2 * i + 1
            if child + 1 < size and a[child + 1] > a[child]:
                child += 1
            if a[i] >= a[child]:
                return
            a[i], a[child] = a[child], a[i]
            i = child

    for i in range(len(a) // 2 - 1, -1, -1):
        sink(i, len(a))
    for end in range(len(a) - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sink(0, end)
```

```java Java
void heapSort(int[] a) {
  for (int i = a.length / 2 - 1; i >= 0; i--)
    sink(a, i, a.length);
  for (int end = a.length - 1; end > 0; end--) {
    int t = a[0]; a[0] = a[end]; a[end] = t;
    sink(a, 0, end);
  }
}

void sink(int[] a, int i, int size) {
  while (2 * i + 1 < size) {
    int child = 2 * i + 1;
    if (child + 1 < size && a[child + 1] > a[child])
      child++;
    if (a[i] >= a[child]) return;
    int t = a[i]; a[i] = a[child]; a[child] = t;
    i = child;
  }
}
```

### Counting sort

Count how often each number is there, and write them down in order. No item is compared with another. Only for whole numbers from 0 to a small k.

::: cells | 1 is there twice, 3 is there twice, 4 once.
a = 3 1 4 1 3
number = 0 1 2 3 4
how often = 0 2* 0 2* 1*
sorted = 1 1 3 3 4
:::

```python Python
def counting_sort(a):
    if not a:
        return a
    count = [0] * (max(a) + 1)
    for x in a:
        count[x] += 1
    return [x for x, times in enumerate(count)
            for _ in range(times)]
```

```java Java
void countingSort(int[] a, int k) {   // items from 0 to k
  var count = new int[k + 1];
  for (int x : a) count[x]++;
  int i = 0;
  for (int x = 0; x <= k; x++)
    while (count[x]-- > 0) a[i++] = x;
}
```

### Radix sort

Sort by the last digit, then by the one before it, and so on. Each round must be stable. Only for whole numbers from 0 up.

::: cells | Three rounds for numbers with three digits.
begin = 170 45 75 802 24 2
by 1s = 170 802 2 24 45 75
by 10s = 802 2 24 45 170 75
by 100s = 2* 24* 45* 75* 170* 802*
:::

```python Python
def radix_sort(a):
    digit = 1
    while a and max(a) // digit > 0:
        buckets = [[] for _ in range(10)]
        for x in a:
            buckets[x // digit % 10].append(x)
        a = [x for bucket in buckets for x in bucket]
        digit *= 10
    return a
```

```java Java
int[] radixSort(int[] a) {
  int max = Arrays.stream(a).max().orElse(0);
  for (long digit = 1; max / digit > 0; digit *= 10) {
    var end = new int[11];
    for (int x : a) end[(int) (x / digit % 10) + 1]++;
    for (int d = 1; d <= 10; d++) end[d] += end[d - 1];
    var next = new int[a.length];
    for (int x : a) next[end[(int) (x / digit % 10)]++] = x;
    a = next;
  }
  return a;
}
```

### Bucket sort

Throw the items into buckets by their size, sort each bucket, and put them together. Good for numbers that are spread evenly, such as 0.0 to 1.0.

::: cells | Ten buckets for 0.42, 0.21, 0.47 and 0.95. Only one bucket has two items to sort.
bucket = 0 1 2 3 4 5 6 7 8 9
items = . . 1* . 2* . . . . 1*
:::

```python Python
def bucket_sort(a):         # numbers from 0.0 to 1.0
    buckets = [[] for _ in range(10)]
    for x in a:
        buckets[min(9, int(x * 10))].append(x)
    return [x for bucket in buckets for x in sorted(bucket)]
```

```java Java
void bucketSort(double[] a) {   // numbers from 0.0 to 1.0
  var buckets = new ArrayList<List<Double>>();
  for (int i = 0; i < 10; i++)
    buckets.add(new ArrayList<>());
  for (double x : a)
    buckets.get(Math.min(9, (int) (x * 10))).add(x);
  int i = 0;
  for (var bucket : buckets) {
    Collections.sort(bucket);
    for (double x : bucket) a[i++] = x;
  }
}
```

### Which one?

| Your data | Take |
| Almost always | The built-in sort of your language |
| Few items, or nearly sorted | Insertion sort |
| Equal items must keep their order | Merge sort |
| Little memory, and O(n log n) in every case | Heap sort |
| Whole numbers in a small range | Counting or radix sort |

- No sort that compares items can be faster than O(n log n) in the worst case. Counting, radix and bucket sort do not compare.
- Python uses a sort named Timsort, a mix of merge and insertion sort. So do Java for objects, and the V8 engine of JavaScript in Chrome and Node.js. All three are stable. For `int[]`, Java uses a mix with quick sort.

## Hashing

### Hash table

It stores pairs: a key and a value. A hash function turns the key into an index, so the computer goes directly to the right place. On average O(1), in the worst case O(n).

::: flow | From the key to the place.
a 0,0 box Key: "apple"
b 1,0 strong hash("apple")
c 2,0 box % 8 = 5
d 3,0 db Place 5: ("apple", 2)
a > b
b > c
c > d
:::

| | Python | Java |
| Make one | `d = {}` | `Map<String, Integer> d = new HashMap<>();` |
| Store | `d["apple"] = 2` | `d.put("apple", 2);` |
| Read, with a default | `d.get("apple", 0)` | `d.getOrDefault("apple", 0)` |
| Is it there? | `"apple" in d` | `d.containsKey("apple")` |
| Remove | `del d["apple"]` | `d.remove("apple");` |
| All pairs | `for k, v in d.items():` | `for (var e : d.entrySet())` |

Good: very fast to find, insert and delete, and any key is possible. Bad: no sorted order, and it needs more memory.

### Count how often

::: cells | Walk once through "banana". Used for duplicates, anagrams and words in a text.
letter = b a n
count = 1 3* 2
:::

```python Python
from collections import Counter

count = {}
for c in "banana":
    count[c] = count.get(c, 0) + 1
print(count)               # {'b': 1, 'a': 3, 'n': 2}
print(Counter("banana").most_common(1))   # [('a', 3)]
```

```java Java
Map<Character, Integer> countLetters(String s) {
  var count = new HashMap<Character, Integer>();
  for (char c : s.toCharArray())
    count.merge(c, 1, Integer::sum);
  return count;
}
```

The most famous question of all, two sum, needs one walk too: which two numbers make the target?

```python Python
def two_sum(a, target):
    seen = {}
    for i, x in enumerate(a):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []
```

```java Java
int[] twoSum(int[] a, int target) {
  var seen = new HashMap<Integer, Integer>();
  for (int i = 0; i < a.length; i++) {
    var other = seen.get(target - a[i]);
    if (other != null) return new int[] {other, i};
    seen.put(a[i], i);
  }
  return new int[0];
}
```

### Parts with a given sum

How many parts of an array have the sum k? A window does not work if there are negative numbers. Prefix sums and a map do: if the sum up to here is 10 and k is 7, count how often the sum 3 was there before.

::: cells | k = 7. Two parts have it: 3 + 4, and 7 alone.
a = 3 4 7 -2
sum so far = 3 7 14 12
sum - 7 = -4 0* 7* 5
seen before = 0 1* 1* 0
:::

```python Python
def count_parts(a, k):
    seen = {0: 1}            # the empty beginning
    total = count = 0
    for x in a:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count
```

```java Java
int countParts(int[] a, int k) {
  var seen = new HashMap<Long, Integer>();
  seen.put(0L, 1);               // the empty beginning
  long total = 0;
  int count = 0;
  for (int x : a) {
    total += x;
    count += seen.getOrDefault(total - k, 0);
    seen.merge(total, 1, Integer::sum);
  }
  return count;
}
```

### Longest run of numbers

In `[100, 4, 200, 1, 3, 2]`, the longest run is 1, 2, 3, 4. Put all into a set. Begin to count only where no smaller neighbour is there. So each number is touched at most twice: O(n), without sorting.

```python Python
def longest_run(a):
    numbers, best = set(a), 0
    for x in numbers:
        if x - 1 not in numbers:     # a run begins here
            end = x
            while end + 1 in numbers:
                end += 1
            best = max(best, end - x + 1)
    return best
```

```java Java
int longestRun(int[] a) {
  var numbers = new HashSet<Integer>();
  for (int x : a) numbers.add(x);
  int best = 0;
  for (int x : numbers)
    if (!numbers.contains(x - 1)) {   // a run begins here
      int end = x;
      while (numbers.contains(end + 1)) end++;
      best = Math.max(best, end - x + 1);
    }
  return best;
}
```

### HashSet or HashMap?

::: cells | A set has only keys. A map has a value for each key.
set = mina omar lea
map: key = mina omar lea
map: value = 31* 28* 45*
:::

| | HashSet | HashMap |
| Stores | Only keys | Keys with values |
| Twice the same? | No | Each key once. Values may repeat |
| Access | O(1) | O(1) |
| Python | `set()` | `dict()` |
| Take it for | Is it there? Visited nodes, unique mails | Something belongs to the key |

### Collisions

Two different keys can get the same index. There are two ways out.

::: graph | Chaining: each place holds a list. 12, 22 and 32 all have the index 2. Simple, but long lists are slow.
a 0,0 1
b 0,1 2*
c 0,2 3
x 1.4,1 12
y 2.6,1 22
z 3.8,1 32
w 1.4,2 43
b > x
x > y
y > z
c > w
:::

::: cells | Open addressing: 22 finds its place 2 full, so it takes the next free one. No lists, but it gets slow when the table is nearly full.
index = 0 1 2 3 4 5
table = . . 12 22* . . ; full@2 free@3
:::

~ Linear probing :: Look 1, 2, 3, … places on
~ Quadratic probing :: Look 1², 2², 3², … places on
~ Double hashing :: A second hash function gives the size of the step

```python Python
class ChainedMap:
    def __init__(self, size=8):
        self.buckets = [[] for _ in range(size)]
        self.count = 0

    def put(self, key, value):
        if self.count > 0.75 * len(self.buckets):
            self.grow()
        bucket = self.buckets[hash(key) % len(self.buckets)]
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])
        self.count += 1

    def get(self, key, default=None):
        i = hash(key) % len(self.buckets)
        for k, v in self.buckets[i]:
            if k == key:
                return v
        return default

    def grow(self):          # twice as large, all move
        pairs = [p for b in self.buckets for p in b]
        size = 2 * len(self.buckets)
        self.buckets = [[] for _ in range(size)]
        for pair in pairs:
            i = hash(pair[0]) % size
            self.buckets[i].append(pair)
```

```java Java
class ChainedMap {
  private List<int[]>[] buckets = make(8);
  private int count;

  void put(int key, int value) {
    if (count > 0.75 * buckets.length) grow();
    for (int[] pair : bucket(key))
      if (pair[0] == key) { pair[1] = value; return; }
    bucket(key).add(new int[] {key, value});
    count++;
  }

  Integer get(int key) {
    for (int[] pair : bucket(key))
      if (pair[0] == key) return pair[1];
    return null;
  }

  private List<int[]> bucket(int key) {
    return buckets[Math.floorMod(key, buckets.length)];
  }

  private void grow() {      // twice as large, all move
    var old = buckets;
    buckets = make(2 * old.length);
    for (var b : old) for (int[] p : b) bucket(p[0]).add(p);
  }

  @SuppressWarnings("unchecked")
  private static List<int[]>[] make(int size) {
    var b = (List<int[]>[]) new List<?>[size];
    Arrays.setAll(b, i -> new ArrayList<>());
    return b;
  }
}
```

> A key must never change while it is in the table. In Java, a class that is used as a key needs both `equals` and `hashCode`. A `record` has them already.

### LRU cache

A store with few places. When it is full, throw away what was not used for the longest time. A hash map finds each entry, and a doubly linked list keeps the order. So everything is O(1).

::: cells | Three places. Reading A brings it to the end. Then D comes, and B must go.
start = A B C ; oldest@0 newest@2
read A = B C A*
put D = C A D* ; oldest@0 newest@2
:::

```python Python
from collections import OrderedDict

class LRUCache:
    def __init__(self, places):
        self.places = places
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.places:
            self.data.popitem(last=False)    # the oldest
```

```java Java
class LruCache<K, V> extends LinkedHashMap<K, V> {
  private final int places;

  LruCache(int places) {
    super(16, 0.75f, true);      // true: order of use
    this.places = places;
  }

  @Override
  protected boolean removeEldestEntry(Map.Entry<K, V> e) {
    return size() > places;
  }
}
```

In interviews, you are often asked to build the linked list yourself. The idea stays the same.

## Trees

### The words

::: graph | A tree has one root and no circles. A root of its own stands on top of each subtree.
a 2,0 8* "root, depth 0"
b 1,1 3 "parent of 1 and 6"
c 3.4,1 10
d 0.3,2 1 "leaf"
e 1.8,2 6 "leaf"
f 4.2,2 14 "leaf, depth 2"
a - b
a - c
b - d
b - e
c - f
:::

~ Node, root, leaf :: A part of the tree, the topmost one, one without children
~ Parent, child :: The node above, the node below
~ Subtree :: A node with everything below it
~ Depth :: Number of edges from the root down to the node
~ Height :: Number of edges on the longest way from the node down to a leaf

### Binary trees

Each node has at most two children, left and right.

```python Python
class Node:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right
```

```java Java
class TreeNode {
  int value;
  TreeNode left, right;
  TreeNode(int value) { this.value = value; }
}
```

::: graph | Full: each node has two children or none.
a 1.5,0 1
b 0.5,1 2
c 2.5,1 3
d 1.7,2 4
e 3.3,2 5
a - b
a - c
c - d
c - e
:::

::: graph | Perfect: full, and all leaves are on the same level.
a 1.5,0 1
b 0.5,1 2
c 2.5,1 3
d 0,2 4
e 1,2 5
f 2,2 6
g 3,2 7
a - b
a - c
b - d
b - e
c - f
c - g
:::

::: graph | Complete: every level is full, only the last one has gaps, and only on the right. A heap looks like this.
a 1.5,0 1
b 0.5,1 2
c 2.5,1 3
d 0,2 4
e 1,2 5
f 2,2 6
a - b
a - c
b - d
b - e
c - f
:::

~ Balanced :: At each node, the two sides differ in height by at most one

- A level d has at most 2ᵈ nodes. The root is on level 0.
- A tree of height h has at most 2ʰ⁺¹ - 1 nodes.
- A complete tree fits into an array without pointers. The children of `i` are at `2i + 1` and `2i + 2`, and its parent is at `(i - 1) / 2`, without the rest.

::: cells | The complete tree above as an array. The children of index 1 are at 3 and 4.
index = 0 1 2 3 4 5
value = 1 2* 3 4* 5* 6
:::

### Binary search tree

Everything on the left is smaller than the node, everything on the right is larger. This is true for each node. So each step down throws away one side: O(log n), if the tree is balanced.

::: graph | Search or insert 7: smaller than 8, larger than 3, larger than 6. So it belongs to the right of 6.
a 2,0 8
b 1,1 3
c 3,1 10
d 0.3,2 1
e 1.8,2 6
f 3.8,2 14
g 2.6,3 7*
a = b
a - c
b - d
b = e
c - f
e = g
:::

```python Python
def insert(root, value):
    if root is None:
        return Node(value)
    if value < root.value:
        root.left = insert(root.left, value)
    elif value > root.value:
        root.right = insert(root.right, value)
    return root

def find(root, value):
    while root and root.value != value:
        root = (root.left if value < root.value
                else root.right)
    return root

def delete(root, value):
    if root is None:
        return None
    if value < root.value:
        root.left = delete(root.left, value)
    elif value > root.value:
        root.right = delete(root.right, value)
    elif root.left is None:
        return root.right
    elif root.right is None:
        return root.left
    else:                       # two children
        follower = root.right   # smallest one on the right
        while follower.left:
            follower = follower.left
        root.value = follower.value
        root.right = delete(root.right, follower.value)
    return root
```

```java Java
TreeNode insert(TreeNode root, int value) {
  if (root == null) return new TreeNode(value);
  if (value < root.value)
    root.left = insert(root.left, value);
  else if (value > root.value)
    root.right = insert(root.right, value);
  return root;
}

TreeNode find(TreeNode root, int value) {
  while (root != null && root.value != value)
    root = value < root.value ? root.left : root.right;
  return root;
}

TreeNode delete(TreeNode root, int value) {
  if (root == null) return null;
  if (value < root.value)
    root.left = delete(root.left, value);
  else if (value > root.value)
    root.right = delete(root.right, value);
  else if (root.left == null) return root.right;
  else if (root.right == null) return root.left;
  else {                        // two children
    var follower = root.right;  // smallest one on the right
    while (follower.left != null) follower = follower.left;
    root.value = follower.value;
    root.right = delete(root.right, follower.value);
  }
  return root;
}
```

::: graph | Insert 1, 2, 3, 4 in this order, and the tree becomes a list. Then everything needs O(n).
a 0,0 1
b 1,0.7 2
c 2,1.4 3
d 3,2.1 4
a - b
b - c
c - d
:::

### Questions about a search tree

~ Smallest, largest :: Go left, or right, until it ends
~ Successor :: The next larger value
~ Predecessor :: The next smaller value
~ The k-th smallest :: Walk inorder, and stop at the k-th

::: graph | The successor of 6 is 8. It stands above, not below. On the way down to 6, it is the last node where you went left.
a 2,0 8*
b 1,1 3
c 3,1 10
d 0.3,2 1
e 1.8,2 6 "from here"
a = b
a - c
b - d
b = e
:::

```python Python
def successor(root, value):
    best = None
    while root:
        if root.value > value:   # fits, but look for less
            best, root = root.value, root.left
        else:
            root = root.right
    return best

def is_search_tree(node, low=float("-inf"),
                   high=float("inf")):
    if node is None:
        return True
    return (low < node.value < high
            and is_search_tree(node.left, low, node.value)
            and is_search_tree(
                node.right, node.value, high))
```

```java Java
Integer successor(TreeNode root, int value) {
  Integer best = null;
  while (root != null)
    if (root.value > value) {    // fits, but look for less
      best = root.value;
      root = root.left;
    } else root = root.right;
  return best;
}

boolean isSearchTree(TreeNode node, long low, long high) {
  if (node == null) return true;
  return low < node.value && node.value < high
      && isSearchTree(node.left, low, node.value)
      && isSearchTree(node.right, node.value, high);
}   // begin with Long.MIN_VALUE and Long.MAX_VALUE
```

> It is not enough to compare each node with its two children. A 9 deep in the left side of 8 would not be noticed.

### Walk through a tree

::: graph | One tree, four orders.
a 1.5,0 4
b 0.5,1 2
c 2.5,1 6
d 0,2 1
e 1,2 3
f 2,2 5
g 3,2 7
a - b
a - c
b - d
b - e
c - f
c - g
:::

| Name | Order | Result | Good for |
| Inorder | left, node, right | 1 2 3 4 5 6 7 | Sorted output of a search tree |
| Preorder | node, left, right | 4 2 1 3 6 5 7 | Copying a tree |
| Postorder | left, right, node | 1 3 2 5 7 6 4 | Deleting, or sizes from below |
| Level order | level by level, with a queue | 4 2 6 1 3 5 7 | Shortest way from the root |

```python Python
from collections import deque

def inorder(root):
    if root is None:
        return []
    return (inorder(root.left) + [root.value]
            + inorder(root.right))

def levels(root):
    result, queue = [], deque([root] if root else [])
    while queue:
        result.append([node.value for node in queue])
        for _ in range(len(queue)):
            node = queue.popleft()
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
    return result
```

```java Java
void inorder(TreeNode root, List<Integer> result) {
  if (root == null) return;
  inorder(root.left, result);
  result.add(root.value);   // here: between the two
  inorder(root.right, result);
}

List<List<Integer>> levels(TreeNode root) {
  var result = new ArrayList<List<Integer>>();
  var queue = new ArrayDeque<TreeNode>();
  if (root != null) queue.add(root);
  while (!queue.isEmpty()) {
    var level = new ArrayList<Integer>();
    for (int i = queue.size(); i > 0; i--) {
      var node = queue.remove();
      level.add(node.value);
      if (node.left != null) queue.add(node.left);
      if (node.right != null) queue.add(node.right);
    }
    result.add(level);
  }
  return result;
}
```

### Without recursion

A very deep tree overflows the call stack. Then take a stack of your own.

```python Python
def inorder_loop(root):
    result, stack, node = [], [], root
    while node or stack:
        while node:          # as far left as possible
            stack.append(node)
            node = node.left
        node = stack.pop()
        result.append(node.value)
        node = node.right
    return result
```

```java Java
List<Integer> inorderLoop(TreeNode root) {
  var result = new ArrayList<Integer>();
  var stack = new ArrayDeque<TreeNode>();
  var node = root;
  while (node != null || !stack.isEmpty()) {
    while (node != null) {       // as far left as possible
      stack.push(node);
      node = node.left;
    }
    node = stack.pop();
    result.add(node.value);
    node = node.right;
  }
  return result;
}
```

### Build a tree from two orders

The first value in preorder is the root. In inorder, everything before it belongs to the left, everything behind it to the right. Then the same again for both sides. All values must be different.

::: cells | 4 is the root. So 1, 2, 3 are on the left, and 5, 6, 7 on the right.
preorder = 4* 2 1 3 6 5 7
inorder = 1 2 3 4* 5 6 7
:::

```python Python
def build_tree(preorder, inorder_values):
    place = {v: i for i, v in enumerate(inorder_values)}
    values = iter(preorder)

    def build(low, high):
        if low > high:
            return None
        node = Node(next(values))
        middle = place[node.value]
        node.left = build(low, middle - 1)   # left first
        node.right = build(middle + 1, high)
        return node

    return build(0, len(preorder) - 1)
```

```java Java
class TreeBuilder {
  private final int[] preorder;
  private final Map<Integer, Integer> place =
      new HashMap<>();
  private int next = 0;

  TreeBuilder(int[] preorder, int[] inorder) {
    this.preorder = preorder;
    for (int i = 0; i < inorder.length; i++)
      place.put(inorder[i], i);
  }

  TreeNode build() { return build(0, preorder.length - 1); }

  private TreeNode build(int low, int high) {
    if (low > high) return null;
    var node = new TreeNode(preorder[next++]);
    int middle = place.get(node.value);
    node.left = build(low, middle - 1);      // left first
    node.right = build(middle + 1, high);
    return node;
  }
}
```

With inorder and postorder, it works too: begin at the end of postorder, and build the right side first. Preorder and postorder alone are not enough.

### Height and diameter

The diameter is the longest way between any two nodes. It need not go through the root. Work out the height of each side once, and take the best sum on the way back up.

::: graph | Height 3. The thick way has 5 edges, so the diameter is 5.
a 2,0 1
b 1,1 2
c 3,1 3
d 0.3,2 4
e 1.7,2 5
f 1.2,3 6
g 3.7,2 7
a = b
a = c
b - d
b = e
e = f
c = g
:::

```python Python
def diameter(root):          # counted in edges
    best = 0

    def depth(node):         # nodes on the longest way down
        nonlocal best
        if node is None:
            return 0
        left, right = depth(node.left), depth(node.right)
        best = max(best, left + right)
        return 1 + max(left, right)

    depth(root)
    return best

def height(root):  # in edges. An empty tree has -1
    if root is None:
        return -1
    return 1 + max(height(root.left), height(root.right))
```

```java Java
int diameter(TreeNode root) {        // counted in edges
  var best = new int[1];
  depth(root, best);
  return best[0];
}

int depth(TreeNode node, int[] best) {
  if (node == null) return 0;
  int left = depth(node.left, best);
  int right = depth(node.right, best);
  best[0] = Math.max(best[0], left + right);
  return 1 + Math.max(left, right);
}

int height(TreeNode root) {  // in edges. Empty: -1
  if (root == null) return -1;
  return 1 + Math.max(
      height(root.left), height(root.right));
}
```

### Lowest common ancestor

The deepest node that has both nodes below it. A node counts as below itself.

::: graph | For 1 and 6 it is 3. For 1 and 10 it is 8.
a 2,0 8
b 1,1 3*
c 3,1 10
d 0.3,2 1~
e 1.7,2 6~
a - b
a - c
b = d
b = e
:::

```python Python
def lca(root, a, b):         # both must be in the tree
    if root is None or root.value in (a, b):
        return root
    left = lca(root.left, a, b)
    right = lca(root.right, a, b)
    if left and right:
        return root
    return left or right
```

```java Java
TreeNode lca(TreeNode root, int a, int b) {
  if (root == null || root.value == a || root.value == b)
    return root;
  var left = lca(root.left, a, b);
  var right = lca(root.right, a, b);
  if (left != null && right != null) return root;
  return left != null ? left : right;
}
```

### Is it balanced?

Balanced means: at each node, the heights of the two sides differ by at most 1.

::: graph | Not balanced: at 3, the left side has two levels, the right side has none.
a 2,0 3* "2 and 0"
b 1,1 2
c 0,2 1
a - b
b - c
:::

```python Python
def is_balanced(root):
    def depth(node):         # -1 means: not balanced
        if node is None:
            return 0
        left, right = depth(node.left), depth(node.right)
        if left < 0 or right < 0 or abs(left - right) > 1:
            return -1
        return 1 + max(left, right)

    return depth(root) >= 0
```

```java Java
boolean isBalanced(TreeNode root) {
  return depth(root) >= 0;
}

int depth(TreeNode node) {           // -1: not balanced
  if (node == null) return 0;
  int left = depth(node.left), right = depth(node.right);
  if (left < 0 || right < 0 || Math.abs(left - right) > 1)
    return -1;
  return 1 + Math.max(left, right);
}
```

### AVL trees and red-black trees

Both repair themselves after each change with rotations, so they always stay O(log n). An AVL tree keeps the balance, height left minus height right, at -1, 0 or 1. A red-black tree is a little less strict, so it changes faster. `TreeMap` in Java is one.

::: graph | Before: 1, 2, 3 were inserted, and 1 has the balance -2.
a 0,0 1* "balance -2"
b 1,1 2
c 2,2 3
a - b
b - c
:::

::: graph | After a left rotation: 2 is on top, and the order is still right.
b 1,0 2*
a 0,1 1
c 2,1 3
b - a
b - c
:::

| Case | The new node is | Repair |
| Left left | left, then left | Rotate right |
| Right right | right, then right | Rotate left |
| Left right | left, then right | Rotate the child left, then the node right |
| Right left | right, then left | Rotate the child right, then the node left |

```python Python: a complete AVL insert
class AvlNode:
    def __init__(self, value):
        self.value, self.height = value, 1
        self.left = self.right = None

def h(node):
    return node.height if node else 0

def update(node):
    node.height = 1 + max(h(node.left), h(node.right))

def rotate_right(y):
    x = y.left
    y.left, x.right = x.right, y
    update(y)
    update(x)
    return x

def rotate_left(x):
    y = x.right
    x.right, y.left = y.left, x
    update(x)
    update(y)
    return y

def avl_insert(node, value):
    if node is None:
        return AvlNode(value)
    if value < node.value:
        node.left = avl_insert(node.left, value)
    else:
        node.right = avl_insert(node.right, value)
    update(node)
    balance = h(node.left) - h(node.right)
    if balance > 1:
        if h(node.left.left) < h(node.left.right):
            node.left = rotate_left(node.left)
        return rotate_right(node)
    if balance < -1:
        if h(node.right.right) < h(node.right.left):
            node.right = rotate_right(node.right)
        return rotate_left(node)
    return node
```

```java Java: a complete AVL insert
class AvlNode {
  int value, height = 1;
  AvlNode left, right;
  AvlNode(int value) { this.value = value; }
}

int h(AvlNode n) { return n == null ? 0 : n.height; }

void update(AvlNode n) {
  n.height = 1 + Math.max(h(n.left), h(n.right));
}

AvlNode rotateRight(AvlNode y) {
  var x = y.left;
  y.left = x.right;
  x.right = y;
  update(y);
  update(x);
  return x;
}

AvlNode rotateLeft(AvlNode x) {
  var y = x.right;
  x.right = y.left;
  y.left = x;
  update(x);
  update(y);
  return y;
}

AvlNode avlInsert(AvlNode node, int value) {
  if (node == null) return new AvlNode(value);
  if (value < node.value)
    node.left = avlInsert(node.left, value);
  else node.right = avlInsert(node.right, value);
  update(node);
  int balance = h(node.left) - h(node.right);
  if (balance > 1) {
    if (h(node.left.left) < h(node.left.right))
      node.left = rotateLeft(node.left);
    return rotateRight(node);
  }
  if (balance < -1) {
    if (h(node.right.right) < h(node.right.left))
      node.right = rotateRight(node.right);
    return rotateLeft(node);
  }
  return node;
}
```

A segment tree is also a tree. It answers questions about a range. See chapter 20.

## Tries

A trie, or prefix tree, stores words letter by letter. Words that begin alike share their way. It is used for suggestions while you type, and for checking spelling.

::: graph | The words cat, cap and can. Filled: a word ends here. So "ca" is only the beginning of words.
r 2,0 root~
c 2,1 c
a 2,2 a
t 1,3 t*
p 2,3 p*
n 3,3 n*
r > c
c > a
a > t
a > p
a > n
:::

### Insert, search, prefix, suggestions

```python Python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for c in word:
            node = node.children.setdefault(c, TrieNode())
        node.is_end = True

    def walk(self, prefix):
        node = self.root
        for c in prefix:
            if c not in node.children:
                return None
            node = node.children[c]
        return node

    def search(self, word):
        node = self.walk(word)
        return node is not None and node.is_end

    def starts_with(self, prefix):
        return self.walk(prefix) is not None

    def suggestions(self, prefix):
        result = []

        def collect(node, word):
            if node.is_end:
                result.append(word)
            for c in sorted(node.children):
                collect(node.children[c], word + c)

        node = self.walk(prefix)
        if node:
            collect(node, prefix)
        return result
```

```java Java
class Trie {
  private static class Node {
    final Map<Character, Node> children = new TreeMap<>();
    boolean isEnd;
  }

  private final Node root = new Node();

  void insert(String word) {
    var node = root;
    for (char c : word.toCharArray())
      node = node.children
          .computeIfAbsent(c, k -> new Node());
    node.isEnd = true;
  }

  private Node walk(String prefix) {
    var node = root;
    for (char c : prefix.toCharArray()) {
      node = node.children.get(c);
      if (node == null) return null;
    }
    return node;
  }

  boolean search(String word) {
    var node = walk(word);
    return node != null && node.isEnd;
  }

  boolean startsWith(String prefix) {
    return walk(prefix) != null;
  }

  List<String> suggestions(String prefix) {
    var result = new ArrayList<String>();
    var node = walk(prefix);
    if (node != null) collect(node, prefix, result);
    return result;
  }

  private void collect(Node node, String word,
                       List<String> result) {
    if (node.isEnd) result.add(word);
    node.children.forEach(
        (c, child) -> collect(child, word + c, result));
  }
}
```

::: graph | suggestions("ca") with car, cart, care and cat: walk to "a", then collect each filled node below it.
c 0,1 c
a 1.2,1 a "walk to here"
r 2.4,0.3 r*
t 2.4,1.7 t*
e 3.8,0 e*
u 3.8,1 t*
c = a
a > r
a > t
r > e
r > u
:::

| | Time |
| Insert, search, prefix | O(length of the word). The number of words does not count |
| Memory | Often more than a set, because each letter needs its own links |

## Graphs

A graph is a set of nodes and edges, such as cities and roads, or people and friendships. A node is also called a vertex. V is the number of nodes, E the number of edges.

::: graph | Undirected: a road in both directions.
a 0,0 A
b 1.4,0 B
c 0.7,1 C
a - b
b - c
c - a
:::

::: graph | Directed, with weights: one-way roads with a length.
a 0,0 A
b 1.6,0 B
c 0.8,1.2 C
a > b : 4
b > c : 1
a > c : 7
:::

~ Weighted :: Edges have a number, such as a length or a price
~ Cyclic :: You can go in a circle. A tree has no circle
~ Connected :: There is a way from each node to each other one
~ Dense, sparse :: Nearly all possible edges are there, or only a few
~ DAG :: Directed, and without a circle
~ Degree :: How many edges a node has. In a directed graph, count those that come in and those that go out separately
~ Loop, parallel edges :: An edge from a node to itself, and two edges between the same nodes

### How to store a graph

::: graph | The example for the next three.
a 0,0 0
b 1.4,0 1
c 0,1 2
d 1.4,1 3
a - b
a - c
b - d
:::

::: cells | Adjacency matrix: 1 if there is an edge. Asking "is there an edge?" takes O(1), but it needs V² places.
from \ to = 0* 1* 2* 3*
0 = 0 1 1 0
1 = 1 0 0 1
2 = 1 0 0 0
3 = 0 1 0 0
:::

| | Example | Good for |
| Adjacency list | `{0: [1, 2], 1: [0, 3], 2: [0], 3: [1]}` | Almost everything. Memory O(V + E) |
| Adjacency matrix | the picture above | Dense, small graphs |
| Edge list | `[(0, 1), (0, 2), (1, 3)]` | Kruskal, Bellman-Ford |

```python Python
def make_graph(n, edges):    # edges as (from, to)
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)   # leave out if directed
    return graph
```

```java Java
List<List<Integer>> makeGraph(int n, int[][] edges) {
  var graph = new ArrayList<List<Integer>>();
  for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
  for (int[] e : edges) {
    graph.get(e[0]).add(e[1]);
    graph.get(e[1]).add(e[0]);   // leave out if directed
  }
  return graph;
}
```

### Breadth-first search (BFS)

Level by level, with a queue. It finds the way with the fewest edges. O(V + E).

::: graph | The numbers beside the nodes are the distances from A. All with 1 come before all with 2.
a 0,1 A* "0"
b 1.6,0 B "1"
c 1.6,2 C "1"
d 3.2,0 D "2"
e 3.2,2 E "2"
a = b
a = c
b = d
c = e
:::

```python Python
from collections import deque

def bfs(graph, start):       # returns the distances
    distance = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for other in graph[node]:
            if other not in distance:
                distance[other] = distance[node] + 1
                queue.append(other)
    return distance
```

```java Java
int[] bfs(List<List<Integer>> graph, int start) {
  var distance = new int[graph.size()];
  Arrays.fill(distance, -1);          // -1: not reached
  distance[start] = 0;
  var queue = new ArrayDeque<>(List.of(start));
  while (!queue.isEmpty()) {
    int node = queue.remove();
    for (int other : graph.get(node))
      if (distance[other] < 0) {
        distance[other] = distance[node] + 1;
        queue.add(other);
      }
  }
  return distance;
}
```

> Mark a node when you put it into the queue, not when you take it out. Otherwise it can stand there many times.

### Depth-first search (DFS)

Go as deep as possible, then go back and take the next way. With recursion, or with a stack. O(V + E).

::: graph | The numbers beside the nodes show the order: first down the left side, then back.
a 1.5,0 A* "1"
b 0.5,1 B "2"
c 2.7,1 C "5"
d 0,2 D "3"
e 1.2,2 E "4"
a > b
a > c
b > d
b > e
:::

```python Python
def dfs(graph, node, visited=None):
    if visited is None:      # not as a default value
        visited = {}         # a dict keeps the order
    visited[node] = True
    for other in graph[node]:
        if other not in visited:
            dfs(graph, other, visited)
    return list(visited)
```

```java Java
void dfs(List<List<Integer>> graph, int node,
         Set<Integer> visited) {      // a LinkedHashSet
  if (!visited.add(node)) return;
  for (int other : graph.get(node))
    dfs(graph, other, visited);
}
```

### Find a cycle

~ Undirected :: A visited neighbour that is not the parent means a cycle
~ Directed :: A neighbour that is still open on the current way means a cycle

::: graph | Directed: 1, 2, 3 are open, and 3 points back to the open 1. That is a cycle. Two arrows to 4 are not.
a 0,0 1*
b 1.5,0 2*
c 1.5,1.2 3*
d 3,0.6 4
a => b
b => c
c => a
b > d
c > d
:::

```python Python
def has_cycle_directed(graph):
    state = [0] * len(graph)     # 0 new, 1 open, 2 done

    def visit(node):
        state[node] = 1
        for other in graph[node]:
            if state[other] == 1:
                return True
            if state[other] == 0 and visit(other):
                return True
        state[node] = 2
        return False

    return any(state[n] == 0 and visit(n)
               for n in range(len(graph)))

def has_cycle_undirected(graph):
    visited = set()

    def visit(node, parent):
        visited.add(node)
        for other in graph[node]:
            if other == parent:
                continue
            if other in visited or visit(other, node):
                return True
        return False

    return any(n not in visited and visit(n, -1)
               for n in range(len(graph)))
```

```java Java
boolean hasCycleDirected(List<List<Integer>> graph) {
  var state = new int[graph.size()];  // 1 open, 2 done
  for (int n = 0; n < graph.size(); n++)
    if (state[n] == 0 && opensCycle(graph, n, state))
      return true;
  return false;
}

boolean opensCycle(List<List<Integer>> graph, int node,
                   int[] state) {
  state[node] = 1;
  for (int other : graph.get(node))
    if (state[other] == 1 || state[other] == 0
        && opensCycle(graph, other, state)) return true;
  state[node] = 2;
  return false;
}

boolean cycleUndirected(List<List<Integer>> graph, int node,
                        int parent, Set<Integer> visited) {
  visited.add(node);           // call it for each new node
  for (int other : graph.get(node))
    if (other != parent && (visited.contains(other)
        || cycleUndirected(graph, other, node, visited)))
      return true;
  return false;
}
```

### Topological sort

An order in which every arrow points forwards. Good for tasks that depend on each other, for courses, and for builds. Only for a DAG. Kahn's way: again and again, take a node that no arrow points to.

::: graph | One possible order: wash, cut, cook, set the table, eat.
a 0,0 wash
b 1.6,0 cut
c 3.2,0 cook
d 3.2,1 set_table
e 5,0 eat*
a > b
b > c
c > e
d > e
:::

```python Python
from collections import deque

def topological_order(graph):
    waiting = [0] * len(graph)   # arrows that point to it
    for others in graph:
        for other in others:
            waiting[other] += 1
    queue = deque(
        n for n, w in enumerate(waiting) if w == 0)
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for other in graph[node]:
            waiting[other] -= 1
            if waiting[other] == 0:
                queue.append(other)
    # shorter than the graph: there is a cycle
    return order if len(order) == len(graph) else []
```

```java Java
List<Integer> topologicalOrder(List<List<Integer>> graph) {
  var waiting = new int[graph.size()];
  for (var others : graph)
    for (int other : others) waiting[other]++;
  var queue = new ArrayDeque<Integer>();
  for (int n = 0; n < waiting.length; n++)
    if (waiting[n] == 0) queue.add(n);
  var order = new ArrayList<Integer>();
  while (!queue.isEmpty()) {
    int node = queue.remove();
    order.add(node);
    for (int other : graph.get(node))
      if (--waiting[other] == 0) queue.add(other);
  }
  return order.size() == waiting.length ? order : List.of();
}
```

The other way uses depth-first search: a node is written down when everything behind it is finished. At the end, turn the list round. This way does not notice a cycle by itself.

```python Python
def topological_dfs(graph):  # must be without a cycle
    seen, order = set(), []

    def visit(node):
        seen.add(node)
        for other in graph[node]:
            if other not in seen:
                visit(other)
        order.append(node)   # all behind it is finished

    for node in range(len(graph)):
        if node not in seen:
            visit(node)
    return order[::-1]
```

```java Java
List<Integer> topologicalDfs(List<List<Integer>> graph) {
  var seen = new boolean[graph.size()];
  var order = new ArrayDeque<Integer>();
  for (int n = 0; n < seen.length; n++)
    if (!seen[n]) visitAll(graph, n, seen, order);
  return new ArrayList<>(order);
}

void visitAll(List<List<Integer>> graph, int node,
    boolean[] seen, Deque<Integer> order) {
  seen[node] = true;
  for (int other : graph.get(node))
    if (!seen[other]) visitAll(graph, other, seen, order);
  order.addFirst(node);        // all behind it is finished
}
```

### Connected components

A component is a group of nodes that can all reach each other. Start a search at each node that is not visited yet. The number of starts is the number of groups.

::: graph | Three components. The last one is a single node.
a 0,0 0
b 0,1 1
c 1,0 2
d 2.4,0 3
e 2.4,1 4
f 3.8,0.5 5
a - b
a - c
d - e
:::

```python Python
def count_components(graph):
    visited, groups = set(), 0
    for start in range(len(graph)):
        if start in visited:
            continue
        groups += 1
        visited.add(start)
        stack = [start]
        while stack:
            for other in graph[stack.pop()]:
                if other not in visited:
                    visited.add(other)
                    stack.append(other)
    return groups
```

```java Java
int countComponents(List<List<Integer>> graph) {
  var visited = new HashSet<Integer>();
  int groups = 0;
  for (int start = 0; start < graph.size(); start++) {
    if (!visited.add(start)) continue;
    groups++;
    var stack = new ArrayDeque<>(List.of(start));
    while (!stack.isEmpty())
      for (int other : graph.get(stack.pop()))
        if (visited.add(other)) stack.push(other);
  }
  return groups;
}
```

### Bipartite graph

You can paint all nodes with two colours, so that neighbours never have the same one. This is possible exactly when there is no circle with an odd number of edges.

::: graph | A square works. In a triangle, the third node would have a neighbour of each colour.
a 0,0 A*
b 1.4,0 B
c 1.4,1.2 C*
d 0,1.2 D
x 3.6,0 X*
y 5,0 Y
z 4.3,1.2 ?~
a - b
b - c
c - d
d - a
x - y
y - z
z - x
:::

```python Python
def is_bipartite(graph):
    colour = {}
    for start in range(len(graph)):
        if start in colour:
            continue
        colour[start] = 0
        stack = [start]
        while stack:
            node = stack.pop()
            for other in graph[node]:
                if other not in colour:
                    colour[other] = 1 - colour[node]
                    stack.append(other)
                elif colour[other] == colour[node]:
                    return False
    return True
```

```java Java
boolean isBipartite(List<List<Integer>> graph) {
  var colour = new int[graph.size()];   // 0 none, 1 or -1
  for (int start = 0; start < colour.length; start++) {
    if (colour[start] != 0) continue;
    colour[start] = 1;
    var stack = new ArrayDeque<>(List.of(start));
    while (!stack.isEmpty()) {
      int node = stack.pop();
      for (int other : graph.get(node)) {
        if (colour[other] == colour[node]) return false;
        if (colour[other] == 0) {
          colour[other] = -colour[node];
          stack.push(other);
        }
      }
    }
  }
  return true;
}
```

### Bridges and articulation points

A bridge is an edge, an articulation point is a node. Take it away, and the graph falls into more parts than before. `low` is the earliest node that a node can reach without going back over its own edge to the parent.

::: graph | The thick edge is the only bridge. C and D are articulation points.
a 0,0 A
b 0,1.2 B
c 1.2,0.6 C*
d 2.8,0.6 D*
e 4,0 E
f 4,1.2 F
a - b
b - c
c - a
c = d
d - e
e - f
f - d
:::

```python Python
def weak_points(graph):  # at most one edge for each pair
    found, low, bridges, points = {}, {}, [], set()

    def visit(node, parent):
        found[node] = low[node] = len(found)
        children = 0
        for other in graph[node]:
            if other == parent:
                continue
            if other in found:
                low[node] = min(low[node], found[other])
                continue
            children += 1
            visit(other, node)
            low[node] = min(low[node], low[other])
            if low[other] > found[node]:
                bridges.append((node, other))
            if parent != -1 and low[other] >= found[node]:
                points.add(node)
        if parent == -1 and children > 1:
            points.add(node)

    for n in range(len(graph)):
        if n not in found:
            visit(n, -1)
    return bridges, points
```

```java Java
class WeakPoints {  // at most one edge for each pair
  final List<int[]> bridges = new ArrayList<>();
  final Set<Integer> points = new TreeSet<>();
  private final List<List<Integer>> graph;
  private final int[] found, low;
  private int time = 0;

  WeakPoints(List<List<Integer>> graph) {
    this.graph = graph;
    found = new int[graph.size()];     // 0: not found yet
    low = new int[graph.size()];
    for (int n = 0; n < found.length; n++)
      if (found[n] == 0) visit(n, -1);
  }

  private void visit(int node, int parent) {
    found[node] = low[node] = ++time;
    int children = 0;
    for (int other : graph.get(node)) {
      if (other == parent) continue;
      if (found[other] > 0) {
        low[node] = Math.min(low[node], found[other]);
        continue;
      }
      children++;
      visit(other, node);
      low[node] = Math.min(low[node], low[other]);
      if (low[other] > found[node])
        bridges.add(new int[] {node, other});
      if (parent != -1 && low[other] >= found[node])
        points.add(node);
    }
    if (parent == -1 && children > 1) points.add(node);
  }
}
```

### Dijkstra: shortest way with weights

Always go on from the nearest open node. A min-heap finds it. O((V + E) log V). No weight may be negative.

::: graph | From A: B costs 3 through C, not 4 directly.
a 0,1 A* "0"
b 1.6,0 B "3"
c 1.6,2 C "1"
d 3.2,1 D "4"
a > b : 4
a => c : 1
c => b : 2
b => d : 1
c > d : 6
:::

This step is called relaxation: if the way through this node is shorter than the known one, write down the shorter one.

```python Python
import heapq

def dijkstra(graph, start):  # graph[a] = [(b, weight), ...]
    best = [float("inf")] * len(graph)
    best[start] = 0
    heap = [(0, start)]
    while heap:
        cost, node = heapq.heappop(heap)
        if cost > best[node]:
            continue         # an old, longer way
        for other, weight in graph[node]:
            new = cost + weight
            if new < best[other]:
                best[other] = new
                heapq.heappush(heap, (new, other))
    return best
```

```java Java
long[] dijkstra(List<List<int[]>> graph, int start) {
  var best = new long[graph.size()];   // int[]: to, weight
  Arrays.fill(best, Long.MAX_VALUE);
  best[start] = 0;
  var heap = new PriorityQueue<long[]>(
      Comparator.comparingLong(x -> x[0]));
  heap.add(new long[] {0, start});
  while (!heap.isEmpty()) {
    long[] top = heap.remove();
    int node = (int) top[1];
    if (top[0] > best[node]) continue; // an old, longer way
    for (int[] edge : graph.get(node)) {
      long cost = top[0] + edge[1];
      if (cost < best[edge[0]]) {
        best[edge[0]] = cost;
        heap.add(new long[] {cost, edge[0]});
      }
    }
  }
  return best;
}
```

### Bellman-Ford: negative weights too

Go over all edges V - 1 times, and relax each one. If one more round still makes a way shorter, there is a circle that gets cheaper for ever. O(V × E).

::: cells | Edges in the order B to D (1), A to B (4), A to C (5), C to B (-3). Each round repairs more.
node = A B C D
begin = 0 ∞ ∞ ∞
round 1 = 0 2* 5* ∞
round 2 = 0 2 5 3*
round 3 = 0 2 5 3
:::

```python Python
def bellman_ford(n, edges, start):   # (from, to, weight)
    best = [float("inf")] * n
    best[start] = 0
    for _ in range(n - 1):
        for a, b, w in edges:
            best[b] = min(best[b], best[a] + w)
    for a, b, w in edges:
        if best[a] + w < best[b]:
            return None              # a negative circle
    return best
```

```java Java
long[] bellmanFord(int n, int[][] edges, int start) {
  long far = Long.MAX_VALUE / 2;
  var best = new long[n];
  Arrays.fill(best, far);
  best[start] = 0;
  for (int round = 1; round <= n; round++)
    for (int[] e : edges)
      if (best[e[0]] < far
          && best[e[0]] + e[2] < best[e[1]]) {
        if (round == n) return null;   // a negative circle
        best[e[1]] = best[e[0]] + e[2];
      }
  return best;
}
```

### Floyd-Warshall: from everywhere to everywhere

For each node k: is the way from i to j shorter through k? O(V³), so only for up to about 400 nodes.

::: cells | A to B costs 3, B to C costs 2, A to C costs 9. When B may be used, A to C becomes 5.
from A = 0 3 9 ; A@0 B@1 C@2
through B = 0 3 5* ; A@0 B@1 C@2
:::

```python Python
def floyd_warshall(d):       # d[i][j]: weight, inf or 0
    n = len(d)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                d[i][j] = min(d[i][j], d[i][k] + d[k][j])
    return d
```

```java Java
void floydWarshall(long[][] d) {   // no edge: 1_000_000_000
  int n = d.length;
  for (int k = 0; k < n; k++)
    for (int i = 0; i < n; i++)
      for (int j = 0; j < n; j++)
        d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
}
```

### In a graph without a circle

Take the nodes in topological order. Then each node is finished before anybody needs it. Negative weights do no harm here. O(V + E), faster than Dijkstra.

::: graph | From 0 to 3: over 1 it costs 2 - 1 = 1, over 2 it costs 4 + 2 = 6.
a 0,0.5 0
b 1.4,0 1*
c 1.4,1.2 2
d 2.8,0.5 3
a > b : 2
a > c : 4
b > d : -1
c > d : 2
:::

```python Python
def dag_distances(graph, start):   # graph[n]: (to, weight)
    order = topological_order(
        [[to for to, _ in edges] for edges in graph])
    best = [float("inf")] * len(graph)
    best[start] = 0
    for node in order:
        for to, weight in graph[node]:
            best[to] = min(best[to], best[node] + weight)
    return best
```

```java Java
long[] dagDistances(List<List<int[]>> graph, int start) {
  var plain = new ArrayList<List<Integer>>();
  for (var edges : graph)
    plain.add(edges.stream().map(e -> e[0]).toList());
  var best = new long[graph.size()];
  Arrays.fill(best, Long.MAX_VALUE);
  best[start] = 0;
  for (int node : topologicalOrder(plain))
    if (best[node] < Long.MAX_VALUE)
      for (int[] e : graph.get(node))   // to, weight
        best[e[0]] =
            Math.min(best[e[0]], best[node] + e[1]);
  return best;
}
```

| Shortest way | Take | Time | Negative weights | Sees a negative circle |
| No weights | BFS | O(V + E) | no | no |
| No circle | Topological order | O(V + E) | yes | there is none |
| Weights, none is negative | Dijkstra | O((V + E) log V) | no | no |
| Some are negative | Bellman-Ford | O(V × E) | yes | yes |
| Between all pairs, small graph | Floyd-Warshall | O(V³) | yes | yes, if some `d[i][i]` is below 0 |

> With a negative circle, there is no shortest way: each round makes it shorter.

### Minimum spanning tree

Connect all nodes, as cheaply as possible, for example with cables. The result has V - 1 edges and no circle.

::: graph | The thick edges cost 1 + 2 + 3 = 6. The edge with 4 would close a circle.
a 0,0 A
b 1.8,0 B
c 0,1.4 C
d 1.8,1.4 D
a = b : 1
b = d : 2
a = c : 3
c - d : 4
:::

| | Kruskal | Prim |
| Idea | Sort all edges. Take the cheapest one that does not close a circle | Start at one node. Always take the cheapest edge to a new node |
| Needs | Union-find | A min-heap |
| Time | O(E log E) | O(E log V) |

```python Python
import heapq

def kruskal(n, edges):       # (weight, a, b)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    for weight, a, b in sorted(edges):
        a, b = find(a), find(b)
        if a != b:           # no circle
            parent[a] = b
            total += weight
    return total

def prim(graph):             # graph[a] = [(b, weight), ...]
    visited, total, heap = set(), 0, [(0, 0)]
    while heap:
        weight, node = heapq.heappop(heap)
        if node in visited:
            continue
        visited.add(node)
        total += weight
        for other, w in graph[node]:
            heapq.heappush(heap, (w, other))
    return total
```

```java Java
long kruskal(int n, int[][] edges) {   // weight, a, b
  Arrays.sort(edges, Comparator.comparingInt(e -> e[0]));
  var groups = new UnionFind(n);       // see below
  long total = 0;
  for (int[] e : edges)
    if (groups.union(e[1], e[2])) total += e[0];
  return total;
}

long prim(List<List<int[]>> graph) {   // int[]: to, weight
  var visited = new HashSet<Integer>();
  var heap = new PriorityQueue<int[]>(
      Comparator.comparingInt(x -> x[1]));
  heap.add(new int[] {0, 0});
  long total = 0;
  while (!heap.isEmpty()) {
    int[] next = heap.remove();
    if (!visited.add(next[0])) continue;
    total += next[1];
    heap.addAll(graph.get(next[0]));
  }
  return total;
}
```

### Union-find

It answers "are these two in the same group?" in almost O(1). Chapter 21 explains how.

```python Python
class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False     # already together
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a   # the smaller one goes below
        self.size[a] += self.size[b]
        return True
```

```java Java
class UnionFind {
  private final int[] parent, size;

  UnionFind(int n) {
    parent = new int[n];
    size = new int[n];
    Arrays.setAll(parent, i -> i);
    Arrays.fill(size, 1);
  }

  int find(int x) {
    while (parent[x] != x)
      x = parent[x] = parent[parent[x]];
    return x;
  }

  boolean union(int a, int b) {
    a = find(a);
    b = find(b);
    if (a == b) return false;          // already together
    if (size[a] < size[b]) { int t = a; a = b; b = t; }
    parent[b] = a;  // the smaller one below
    size[a] += size[b];
    return true;
  }
}
```

## Greedy algorithms

A greedy algorithm takes the best choice at each step, and never goes back. It is fast and short, but it is only right for some problems. If you cannot say why it is right, look for an example against it.

It is right if two things are true. The best step now is always part of some best solution. And after it, a smaller problem of the same kind is left.

| Greedy is right | Greedy is wrong | Take instead |
| Choose activities, by the end | Choose activities with different values | Dynamic programming |
| Knapsack with parts of items | Knapsack with whole items | Dynamic programming |
| Smallest spanning tree, Huffman | The shortest round trip through all cities | Try all, or be happy with a good one |
| Shortest way without negative weights | Shortest way with negative weights | Bellman-Ford |

### Choose activities

As many as possible, and no two at the same time. Sort by the end, and always take the next one that begins after the last one has ended.

::: cells | Four of five fit: 1-2, 3-4, 5-7 and 8-9. The long one from 0 to 6 is left out.
hour = 0 1 2 3 4 5 6 7 8
taken = . 1-2* . 3-4* . 5-7* 5-7* . 8-9*
left out = 0-6~ 0-6~ 0-6~ 0-6~ 0-6~ 0-6~ . . .
:::

```python Python
def activities(times):       # (start, end)
    count, free_from = 0, float("-inf")
    for start, end in sorted(times, key=lambda t: t[1]):
        if start >= free_from:
            count += 1
            free_from = end
    return count
```

```java Java
int activities(int[][] times) {   // start, end
  Arrays.sort(times, Comparator.comparingInt(t -> t[1]));
  int count = 0, freeFrom = Integer.MIN_VALUE;
  for (int[] t : times)
    if (t[0] >= freeFrom) {
      count++;
      freeFrom = t[1];
    }
  return count;
}
```

### How many rooms?

Meetings overlap. How many rooms do you need? Sort all beginnings and all ends on their own. A beginning takes a room, an end gives one back. Trains and platforms are the same question.

::: cells | Three meetings: 9 to 11, 10 to 12, 11 to 13. The first one ends just when the third one begins, so two rooms are enough.
hour = 9 10 11 12
room 1 = A A C* C*
room 2 = . B B .
:::

```python Python
def rooms(meetings):         # (start, end)
    starts = sorted(s for s, _ in meetings)
    ends = sorted(e for _, e in meetings)
    freed = 0                # so many have ended
    most = 0
    for i, start in enumerate(starts):
        while ends[freed] <= start:
            freed += 1
        most = max(most, i + 1 - freed)
    return most
```

```java Java
int rooms(int[][] meetings) {    // start, end
  int[] starts = Arrays.stream(meetings)
      .mapToInt(m -> m[0]).sorted().toArray();
  int[] ends = Arrays.stream(meetings)
      .mapToInt(m -> m[1]).sorted().toArray();
  int freed = 0, most = 0;
  for (int i = 0; i < starts.length; i++) {
    while (ends[freed] <= starts[i]) freed++;
    most = Math.max(most, i + 1 - freed);
  }
  return most;
}
```

### Fractional knapsack

Fill a bag with the most value. You may take a part of an item. Take the best value for each kilogram first.

::: cells | The bag holds 50 kg. All of A and B, and 20 of the 30 kg of C: 60 + 100 + 80 = 240.
item = A B C
value = 60 100 120
kg = 10 20 30
value per kg = 6* 5* 4
taken = 10* 20* 20*
:::

```python Python
def fractional_knapsack(items, capacity):
    # items are (value, weight)
    total = 0
    for value, weight in sorted(
            items, key=lambda i: i[0] / i[1], reverse=True):
        part = min(weight, capacity)
        total += value * part / weight
        capacity -= part
    return total
```

```java Java
double fractionalKnapsack(double[][] items,
                          double capacity) {
  Arrays.sort(items,                   // value, weight
      Comparator.comparingDouble(i -> -i[0] / i[1]));
  double total = 0;
  for (double[] i : items) {
    double part = Math.min(i[1], capacity);
    total += i[0] * part / i[1];
    capacity -= part;
  }
  return total;
}
```

### Huffman codes

Frequent letters get short codes, rare letters get long ones. So the text needs fewer bits. It is used in zip files and in JPEG pictures.

1. Put all letters into a min-heap, by how often they appear.
2. Take the two smallest, join them under a new node, and put that node back.
3. Repeat until one node is left. Left means 0, right means 1.

::: graph | For a:5, b:9, c:12, d:13, e:16, f:45. The most frequent letter, f, stands highest and has the shortest code: 0.
r 2,0 100
f 0.8,1 f:45* "0"
x 3.4,1 55
y 2.2,2 25
z 4.8,2 30
c 1.5,3 c:12 "100"
d 2.8,3 d:13 "101"
w 4.2,3 14
e 5.6,3 e:16 "111"
a 3.5,4 a:5 "1100"
b 4.9,4 b:9 "1101"
r - f
r - x
x - y
x - z
y - c
y - d
z - w
z - e
w - a
w - b
:::

```python Python
import heapq

def huffman(frequency):      # {"a": 5, "b": 9, ...}
    heap = [(times, i, letter) for i, (letter, times)
            in enumerate(frequency.items())]
    heapq.heapify(heap)
    number = len(heap)       # decides if two are equal
    while len(heap) > 1:
        one, two = heapq.heappop(heap), heapq.heappop(heap)
        heapq.heappush(
            heap, (one[0] + two[0], number, (one, two)))
        number += 1
    codes = {}

    def walk(node, code):
        inside = node[2]
        if isinstance(inside, str):
            codes[inside] = code or "0"
        else:
            walk(inside[0], code + "0")
            walk(inside[1], code + "1")

    walk(heap[0], "")
    return codes
```

```java Java
record Huffman(int times, int number, char letter,
               Huffman left, Huffman right) {}

Map<Character, String> huffman(
    Map<Character, Integer> often) {
  var heap = new PriorityQueue<Huffman>(
      Comparator.comparingInt(Huffman::times)
          .thenComparingInt(Huffman::number));
  int number = 0;
  for (var e : often.entrySet())
    heap.add(new Huffman(
        e.getValue(), number++, e.getKey(), null, null));
  while (heap.size() > 1) {
    var one = heap.remove();
    var two = heap.remove();
    heap.add(new Huffman(
        one.times + two.times, number++, ' ', one, two));
  }
  var codes = new TreeMap<Character, String>();
  walk(heap.remove(), "", codes);
  return codes;
}

void walk(Huffman node, String code,
          Map<Character, String> codes) {
  if (node.left == null) {
    codes.put(node.letter, code.isEmpty() ? "0" : code);
    return;
  }
  walk(node.left, code + "0", codes);
  walk(node.right, code + "1", codes);
}
```

### Jobs with a deadline

Each job takes one day and must be done by its deadline. Begin with the best paid job, and give it the latest free day.

::: cells | Paid 100, 27, 25, 19 and 15, with the deadlines 2, 2, 1, 1 and 3. Together 142.
day = 1 2 3
job = 27* 100* 15*
:::

```python Python
def best_jobs(jobs):         # (pay, deadline)
    days = [0] * (max(d for _, d in jobs) + 1)
    for pay, deadline in sorted(jobs, reverse=True):
        for day in range(deadline, 0, -1):
            if days[day] == 0:
                days[day] = pay
                break
    return sum(days)
```

```java Java
int bestJobs(int[][] jobs) {   // pay, deadline
  Arrays.sort(jobs, (a, b) -> b[0] - a[0]);
  int last = 0;
  for (int[] j : jobs) last = Math.max(last, j[1]);
  var days = new int[last + 1];
  for (int[] j : jobs)
    for (int day = j[1]; day > 0; day--)
      if (days[day] == 0) { days[day] = j[0]; break; }
  return Arrays.stream(days).sum();
}
```

### Coins

Give an amount with as few coins as possible. Greedy takes the largest coin that fits. This is right for normal money, such as 1, 2, 5, 10.

::: cells | 27 with 10, 5, 1 is right. But for 12 with 9, 6, 1, greedy takes four coins, and two are enough.
27 = 10* 10* 5* 1* 1*
12, greedy = 9 1 1 1
12, best = 6* 6*
:::

```python Python
def coins_greedy(coins, amount):
    result = []
    for coin in sorted(coins, reverse=True):
        while amount >= coin:
            amount -= coin
            result.append(coin)
    return result

def fewest_coins(coins, amount):   # right for all coins
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a:
                best[a] = min(best[a], best[a - coin] + 1)
    if best[amount] == float("inf"):
        return -1
    return best[amount]
```

```java Java
int fewestCoins(int[] coins, int amount) {  // for all coins
  var best = new int[amount + 1];
  Arrays.fill(best, amount + 1);
  best[0] = 0;
  for (int a = 1; a <= amount; a++)
    for (int coin : coins)
      if (coin <= a)
        best[a] = Math.min(best[a], best[a - coin] + 1);
  return best[amount] > amount ? -1 : best[amount];
}
```

## Dynamic programming

Solve small problems first, store the answers, and use them again. It is recursion with a memory.

::: flow | Take it if a problem has these three signs.
a 0,0 box Can be cut into smaller problems
b 1,0 box The same small ones come again
c 2,0 box The best whole is made of best parts
d 3,0 strong Store each answer
a > b
b > c
c > d
:::

1. State: what does `best[i]` or `best[i][j]` mean? Say it in one sentence.
2. Step: how does it come from smaller states?
3. Start: which answers do you know at once?
4. Order: fill it so that smaller states are ready first.

| Problem | What the state means | Step |
| Fibonacci | `f[n]`: number n | `f[n-1] + f[n-2]` |
| 0/1 knapsack | `best[i][w]`: most value with the first i items and w kilograms | Leave item i, or take it |
| Fewest coins | `best[a]`: fewest coins for the amount a | `best[a - coin] + 1`, the smallest |
| Longest common subsequence | `best[i][j]`: for the first i and the first j letters | Equal: diagonal + 1. If not: the larger neighbour |
| Edit distance | `best[i][j]`: fewest changes for these two beginnings | Smallest of three neighbours |
| Matrix chain | `best[i][j]`: cheapest way for the matrices i to j | Try each cut between them |

Look at which old answers a step needs. If it is only the row before, keep only one or two rows. If it is only the last two numbers, keep two variables. But then you can no longer find out which items were chosen.

### Memoization or tabulation

::: cells | Fibonacci as a table. Each number needs only the two before it.
n = 0 1 2 3 4 5 6
fib(n) = 0 1 1 2 3* 5* 8 ; +@4 +@5 result@6
:::

| | Memoization | Tabulation |
| Direction | From the top: recursion | From the bottom: a loop |
| Works out | Only what it needs | All states |
| Danger | Stack overflow if it goes deep | You must find the right order |

```python Python
def fib_memo(n, memo=None):
    if memo is None:
        memo = {}
    if n < 2:
        return n
    if n not in memo:
        memo[n] = (fib_memo(n - 1, memo)
                   + fib_memo(n - 2, memo))
    return memo[n]

def fib_table(n):
    dp = [0, 1]
    for i in range(2, n + 1):
        dp.append(dp[i - 1] + dp[i - 2])
    return dp[n]
```

```java Java
long fibMemo(int n, Map<Integer, Long> memo) {
  if (n < 2) return n;
  if (!memo.containsKey(n))
    memo.put(n, fibMemo(n - 1, memo)
        + fibMemo(n - 2, memo));
  return memo.get(n);
}

long fibTable(int n) {
  var dp = new long[Math.max(2, n + 1)];
  dp[1] = 1;
  for (int i = 2; i <= n; i++)
    dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}
```

Caching is the wider word: to keep something ready that will be needed again, such as a page or a picture. Memoization is caching the results of a function.

### 0/1 knapsack

Fill a bag with the most value. Each item is taken whole or not at all. `dp[i][w]` is the best value with the first i items and the capacity w.

::: cells | Items (kg, value): A (1, 15), B (3, 20), C (4, 30). With 4 kg, A and B give 35, more than C.
capacity = 0 1 2 3 4
no item = 0 0 0 0 0
A = 0 15 15 15 15
A, B = 0 15 15 20 35*
A, B, C = 0 15 15 20 35*
:::

```python Python
def knapsack(capacity, weights, values):
    n = len(weights)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(capacity + 1):
            dp[i][w] = dp[i - 1][w]              # leave it
            if weights[i - 1] <= w:              # take it
                dp[i][w] = max(
                    dp[i][w],
                    dp[i - 1][w - weights[i - 1]]
                    + values[i - 1])
    return dp[n][capacity]
```

```java Java
int knapsack(int capacity, int[] weights, int[] values) {
  var dp = new int[capacity + 1];      // one row is enough
  for (int i = 0; i < weights.length; i++)
    for (int w = capacity; w >= weights[i]; w--)
      dp[w] = Math.max(
          dp[w], dp[w - weights[i]] + values[i]);
  return dp[capacity];
}
```

The Java version keeps only one row. It must go from right to left, or an item would be taken twice.

### Each item as often as you like

In the program with one row, only the direction changes. Backwards: each item at most once. Forwards: the row already holds results with this item, so it may be taken again.

::: cells | Weights 2, 3, 5 with values 3, 4, 7. With 7 kilograms, the best is 10: twice the 2 and once the 3.
kilograms = 0 1 2 3 4 5 6 7
best = 0 0 3 4 6 7 9 10*
:::

```python Python
def knapsack_repeat(items, capacity):
    best = [0] * (capacity + 1)
    for value, weight in items:
        for w in range(weight, capacity + 1):  # forwards
            best[w] = max(best[w], best[w - weight] + value)
    return best[capacity]

def equal_halves(a):         # two groups with one sum?
    total = sum(a)
    return total % 2 == 0 and subset_sum(a, total // 2)

def cheapest_way(grid):      # only right and down
    best = [float("inf")] * len(grid[0])
    best[0] = 0
    for row in grid:
        best[0] += row[0]
        for c in range(1, len(row)):
            best[c] = min(best[c], best[c - 1]) + row[c]
    return best[-1]
```

```java Java
int knapsackRepeat(int[][] items, int capacity) {
  var best = new int[capacity + 1];
  for (int[] item : items)       // value, weight
    for (int w = item[1]; w <= capacity; w++)  // forwards
      best[w] =
          Math.max(best[w], best[w - item[1]] + item[0]);
  return best[capacity];
}

boolean equalHalves(int[] a) {   // two groups with one sum?
  int total = Arrays.stream(a).sum();
  return total % 2 == 0 && subsetSum(a, total / 2);
}

int cheapestWay(int[][] grid) {  // only right and down
  var best = new int[grid[0].length];
  Arrays.fill(best, Integer.MAX_VALUE);
  best[0] = 0;
  for (int[] row : grid) {
    best[0] += row[0];
    for (int c = 1; c < row.length; c++)
      best[c] = Math.min(best[c], best[c - 1]) + row[c];
  }
  return best[best.length - 1];
}
```

`subset_sum` and `subsetSum` come below, in "Subsets, strings, grids and trees".

### Longest common subsequence (LCS)

The longest row of letters that is in both words in the same order. Gaps are allowed.

::: cells | "ABCB" and "BDCB": the answer is 3, with BCB. Equal letters add 1 to the number above on the left.
 = / . B D C B
nothing = / 0 0 0 0 0
A = / 0 0 0 0 0
B = / 0 1* 1 1 1
C = / 0 1 1 2* 2
B = / 0 1 1 2 3*
:::

```python Python
def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a)):
        for j in range(len(b)):
            if a[i] == b[j]:
                dp[i + 1][j + 1] = dp[i][j] + 1
            else:
                dp[i + 1][j + 1] = max(
                    dp[i][j + 1], dp[i + 1][j])
    return dp[-1][-1]
```

```java Java
int lcs(String a, String b) {
  var dp = new int[a.length() + 1][b.length() + 1];
  for (int i = 0; i < a.length(); i++)
    for (int j = 0; j < b.length(); j++)
      dp[i + 1][j + 1] = a.charAt(i) == b.charAt(j)
          ? dp[i][j] + 1
          : Math.max(dp[i][j + 1], dp[i + 1][j]);
  return dp[a.length()][b.length()];
}
```

### Longest increasing subsequence (LIS)

::: cells | The longest one is 2, 5, 7, 18 with the length 4. Each number looks at all smaller ones before it.
a = 10 9 2* 5* 3 7* 101 18*
length = 1 1 1 2 2 3 4 4*
:::

```python Python
from bisect import bisect_left

def lis(a):                  # O(n²)
    dp = [1] * len(a)
    for i in range(len(a)):
        for j in range(i):
            if a[j] < a[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp, default=0)

def lis_fast(a):             # O(n log n)
    ends = []                # smallest end for each length
    for x in a:
        i = bisect_left(ends, x)
        ends[i:i + 1] = [x]
    return len(ends)
```

```java Java
int lis(int[] a) {                     // O(n²)
  var dp = new int[a.length];
  int best = 0;
  for (int i = 0; i < a.length; i++) {
    dp[i] = 1;
    for (int j = 0; j < i; j++)
      if (a[j] < a[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
    best = Math.max(best, dp[i]);
  }
  return best;
}

int lisFast(int[] a) {                 // O(n log n)
  var ends = new int[a.length];
  int size = 0;
  for (int x : a) {
    int i = Arrays.binarySearch(ends, 0, size, x);
    if (i < 0) i = -i - 1;
    ends[i] = x;
    if (i == size) size++;
  }
  return size;
}
```

### Matrix chain

In which order do you multiply several matrices? The result is the same, but the work is not. Try each place for the last multiplication.

::: cells | A is 10×30, B is 30×5, C is 5×60. The order decides: 4,500 or 27,000 multiplications.
(A B) C = 1500 + 3000 = 4500*
A (B C) = 9000 + 18000 = 27000
:::

```python Python
def matrix_chain(p):         # p = [10, 30, 5, 60]
    n = len(p) - 1
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            dp[i][j] = min(
                dp[i][k] + dp[k + 1][j]
                + p[i] * p[k + 1] * p[j + 1]
                for k in range(i, j))
    return dp[0][n - 1]
```

```java Java
long matrixChain(int[] p) {   // p = {10, 30, 5, 60}
  int n = p.length - 1;
  var dp = new long[n][n];
  for (int length = 2; length <= n; length++)
    for (int i = 0; i + length <= n; i++) {
      int j = i + length - 1;
      dp[i][j] = Long.MAX_VALUE;
      for (int k = i; k < j; k++)
        dp[i][j] = Math.min(dp[i][j],
            dp[i][k] + dp[k + 1][j]
            + (long) p[i] * p[k + 1] * p[j + 1]);
    }
  return dp[0][n - 1];
}
```

### Subsets, strings, grids and trees

::: cells | Subset sum with 3, 4 and 5: which sums are possible? 9 = 4 + 5 is, 6 is not.
sum = 0 1 2 3 4 5 6 7 8 9
possible = yes no no yes yes yes no yes yes yes*
:::

::: cells | Edit distance: from "cat" to "cut" is one change. Each cell is the fewest changes for these two beginnings.
 = / . c u t
nothing = / 0 1 2 3
c = / 1 0 1 2
a = / 2 1 1 2
t = / 3 2 2 1*
:::

::: cells | Ways through a grid, only to the right and down: each cell is the one above plus the one on the left.
 = 1 1 1 1
 = 1 2 3 4
 = 1 3 6 10*
:::

::: graph | A tree, worked out from below: the largest sum without a parent and its child together. Here 4 + 5 + 7 = 16.
a 1.5,0 3
b 0.5,1 2
c 2.7,1 7*
d 0,2 4*
e 1.2,2 5*
a - b
a - c
b - d
b - e
:::

```python Python
def subset_sum(a, target):
    possible = {0}
    for x in a:
        possible |= {s + x for s in possible}
    return target in possible

def edit_distance(a, b):
    before = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        now = [i]
        for j, y in enumerate(b, 1):
            now.append(min(before[j] + 1,           # delete
                           now[j - 1] + 1,          # insert
                           before[j - 1] + (x != y)))
        before = now
    return before[-1]

def grid_ways(rows, cols):
    ways = [1] * cols
    for _ in range(rows - 1):
        for c in range(1, cols):
            ways[c] += ways[c - 1]
    return ways[-1]

def tree_best(node):         # (with this node, without it)
    if node is None:
        return 0, 0
    left = tree_best(node.left)
    right = tree_best(node.right)
    return (node.value + left[1] + right[1],
            max(left) + max(right))
```

```java Java
boolean subsetSum(int[] a, int target) {  // items from 1 up
  var possible = new boolean[target + 1];
  possible[0] = true;
  for (int x : a)
    for (int s = target; s >= x; s--)
      possible[s] |= possible[s - x];
  return possible[target];
}

int editDistance(String a, String b) {
  var dp = new int[a.length() + 1][b.length() + 1];
  for (int i = 0; i <= a.length(); i++)
    for (int j = 0; j <= b.length(); j++)
      if (i == 0 || j == 0) dp[i][j] = i + j;
      else {
        int change =
            a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j - 1] + change,
            1 + Math.min(dp[i - 1][j], dp[i][j - 1]));
      }
  return dp[a.length()][b.length()];
}

long gridWays(int rows, int cols) {
  var ways = new long[cols];
  Arrays.fill(ways, 1);
  for (int r = 1; r < rows; r++)
    for (int c = 1; c < cols; c++) ways[c] += ways[c - 1];
  return ways[cols - 1];
}

int[] treeBest(TreeNode node) {  // with it, without it
  if (node == null) return new int[2];
  int[] l = treeBest(node.left), r = treeBest(node.right);
  return new int[] {node.value + l[1] + r[1],
      Math.max(l[0], l[1]) + Math.max(r[0], r[1])};
}
```

### Rod cutting, egg drop, optimal search tree

::: cells | Rod cutting: a rod of 4 is sold best as 2 + 2.
length = 1 2 3 4
price = 1 5* 8 9
best = 1 5 8 10*
:::

::: cells | Egg drop: how many tries for 10 floors? With t tries and 2 eggs you can check t(t + 1) / 2 floors.
tries = 1 2 3 4*
floors with 2 eggs = 1 3 6 10*
floors with 1 egg = 1 2 3 4
:::

::: graph | Optimal search tree: 10, 12 and 20 are asked for 34, 8 and 50 times. The most asked one on top is best: 50 + 2 × 34 + 3 × 8 = 142.
a 2,0 20* "50 times"
b 1,1 10 "34 times"
c 2,2 12 "8 times"
a - b
b - c
:::

```python Python
def rod_cutting(prices):     # prices[0] is for length 1
    dp = [0] * (len(prices) + 1)
    for i in range(1, len(dp)):
        dp[i] = max(prices[j] + dp[i - j - 1]
                    for j in range(i))
    return dp[-1]

def egg_drop(eggs, floors):
    reach = [0] * (eggs + 1) # floors we can check
    tries = 0
    while reach[eggs] < floors:
        tries += 1
        for e in range(eggs, 0, -1):
            reach[e] += reach[e - 1] + 1
    return tries

def optimal_search_tree(often):   # keys are sorted
    n = len(often)
    dp = [[0] * (n + 1) for _ in range(n + 2)]
    for length in range(1, n + 1):
        for i in range(1, n - length + 2):
            j = i + length - 1
            dp[i][j] = sum(often[i - 1:j]) + min(
                dp[i][root - 1] + dp[root + 1][j]
                for root in range(i, j + 1))
    return dp[1][n]
```

```java Java
int rodCutting(int[] prices) {  // prices[0] is for length 1
  var dp = new int[prices.length + 1];
  for (int i = 1; i < dp.length; i++)
    for (int j = 0; j < i; j++)
      dp[i] = Math.max(dp[i], prices[j] + dp[i - j - 1]);
  return dp[prices.length];
}

int eggDrop(int eggs, int floors) {
  var reach = new long[eggs + 1];  // floors we can check
  int tries = 0;
  while (reach[eggs] < floors) {
    tries++;
    for (int e = eggs; e > 0; e--)
      reach[e] += reach[e - 1] + 1;
  }
  return tries;
}

int optimalSearchTree(int[] often) {   // keys are sorted
  int n = often.length;
  var dp = new int[n + 2][n + 1];
  for (int length = 1; length <= n; length++)
    for (int i = 1; i + length - 1 <= n; i++) {
      int j = i + length - 1, sum = 0;
      for (int k = i; k <= j; k++) sum += often[k - 1];
      dp[i][j] = Integer.MAX_VALUE;
      for (int root = i; root <= j; root++)
        dp[i][j] = Math.min(dp[i][j],
            sum + dp[i][root - 1] + dp[root + 1][j]);
    }
  return dp[1][n];
}
```

## Sliding window and two pointers

### Largest sum of k items

The window has a fixed size. O(n) instead of O(n × k).

::: cells | k = 3. The best window is 5 + 1 + 3 = 9.
sum 8 = 2* 1* 5* 1 3 2
sum 7 = 2 1* 5* 1* 3 2
sum 9 = 2 1 5* 1* 3* 2 ; best@3
sum 6 = 2 1 5 1* 3* 2*
:::

```python Python
def max_sum_k(a, k):
    window = best = sum(a[:k])
    for i in range(k, len(a)):
        window += a[i] - a[i - k]
        best = max(best, window)
    return best
```

```java Java
long maxSumK(int[] a, int k) {
  long window = 0;
  for (int i = 0; i < k; i++) window += a[i];
  long best = window;
  for (int i = k; i < a.length; i++) {
    window += a[i] - a[i - k];
    best = Math.max(best, window);
  }
  return best;
}
```

### Longest part without a repeated letter

::: cells | "abcabcbb": when a letter comes again, the left side jumps behind its first place. The answer is 3.
length 3 = a* b* c* a b c b b ; L@0 R@2
length 3 = a~ b* c* a* b c b b ; L@1 R@3
length 3 = a~ b~ c* a* b* c b b ; L@2 R@4
:::

```python Python
def longest_unique(s):
    last = {}                # last place of each letter
    start = best = 0
    for end, c in enumerate(s):
        if last.get(c, -1) >= start:
            start = last[c] + 1
        last[c] = end
        best = max(best, end - start + 1)
    return best
```

```java Java
int longestUnique(String s) {
  var last = new HashMap<Character, Integer>();
  int start = 0, best = 0;
  for (int end = 0; end < s.length(); end++) {
    var before = last.put(s.charAt(end), end);
    if (before != null && before >= start)
      start = before + 1;
    best = Math.max(best, end - start + 1);
  }
  return best;
}
```

### Count the anagrams

How many windows have exactly the letters of the pattern?

::: cells | "ab" in "cbaab": two windows fit.
at 1 = c b* a* a b
at 2 = c b a a b ; no@2
at 3 = c b a a* b*
:::

```python Python
from collections import Counter

def count_anagrams(s, pattern):
    k = len(pattern)
    target, window = Counter(pattern), Counter(s[:k])
    count = int(window == target)
    for i in range(k, len(s)):
        window[s[i]] += 1
        window[s[i - k]] -= 1
        count += window == target
    return count
```

```java Java
int countAnagrams(String s, String pattern) {   // a to z
  int k = pattern.length(), count = 0;
  var need = new int[26];
  for (char c : pattern.toCharArray()) need[c - 'a']++;
  var window = new int[26];
  for (int i = 0; i < s.length(); i++) {
    window[s.charAt(i) - 'a']++;
    if (i >= k) window[s.charAt(i - k) - 'a']--;
    if (i >= k - 1 && Arrays.equals(window, need)) count++;
  }
  return count;
}
```

### A window that grows and shrinks

The shortest part with a sum of at least the target. Grow on the right until it is enough. Then shrink on the left as long as it stays enough. All numbers must be positive.

::: cells | Target 7. The shortest part is 4, 3 with the length 2.
grow, 8 = 2* 3* 1* 2* 4 3 ; L@0 R@3
shrink, 6 = 2~ 3* 1* 2* 4 3 ; L@1 R@3
grow, 10 = 2~ 3* 1* 2* 4* 3 ; L@1 R@4
shrink, 7 = 2~ 3~ 1* 2* 4* 3 ; L@2 R@4
the best, 7 = 2~ 3~ 1~ 2~ 4* 3* ; L@4 R@5
:::

```python Python
def shortest_part(a, target):
    left = total = 0
    best = len(a) + 1
    for right, x in enumerate(a):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= a[left]
            left += 1
    return best if best <= len(a) else 0
```

```java Java
int shortestPart(int[] a, int target) {
  int left = 0, best = a.length + 1;
  long total = 0;
  for (int right = 0; right < a.length; right++) {
    total += a[right];
    while (total >= target) {
      best = Math.min(best, right - left + 1);
      total -= a[left++];
    }
  }
  return best <= a.length ? best : 0;
}
```

## Bit manipulation

### AND, OR, XOR, NOT

::: cells | 5 and 3, bit by bit.
5 = 0 1 0 1
3 = 0 0 1 1
5 & 3 is 1 = 0 0 0 1*
5 | 3 is 7 = 0 1* 1* 1*
5 ^ 3 is 6 = 0 1* 1* 0
:::

`~5` is `-6`, because `~n` is always `-n - 1`.

### Set, clear, toggle

::: cells | Bits are counted from the right, from 0. Here with n = 10 and pos = 2 or 1.
bit number = 3 2 1 0
10 in binary = 1 0 1 0
:::

| You want | Write | 10 becomes |
| Is it even? | `(n & 1) == 0` | yes |
| Is bit 1 on? | `(n >> 1 & 1) == 1` | yes |
| Set bit 2: on | `n|(1 << 2)` | 14 |
| Clear bit 1: off | `n & ~(1 << 1)` | 8 |
| Toggle bit 1: turn round | `n ^ (1 << 1)` | 8 |
| Take away the last 1 | `n & (n - 1)` | 8 |
| Only the last 1 | `n & -n` | 2 |

### Count the ones, power of two

::: cells | n & (n - 1) removes the last 1. For 12 this works twice, so 12 has two ones. A power of two has only one.
12 = 1 1 0 0
12 & 11 = 1 0~ 0 0
8 & 7 = 0~ 0 0 0
:::

```python Python
def count_ones(n):           # built in: n.bit_count()
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count

def is_power_of_two(n):
    return n > 0 and n & (n - 1) == 0
```

```java Java
int countOnes(int n) {  // built in: Integer.bitCount(n)
  int count = 0;
  while (n != 0) {
    n &= n - 1;
    count++;
  }
  return count;
}

boolean isPowerOfTwo(int n) {
  return n > 0 && (n & (n - 1)) == 0;
}
```

### Tricks with XOR

`a ^ a` is 0, and `a ^ 0` is a. So if you XOR all numbers, those that are there twice disappear.

::: cells | Every number is there twice, only 7 is alone.
a = 4 2 7* 2 4
xor so far = 4 6 1 3 7*
:::

```python Python
def single(a):               # one number is alone
    result = 0
    for x in a:
        result ^= x
    return result

def two_singles(a):          # two numbers are alone
    both = single(a)
    bit = both & -both       # here the two differ
    one = single(x for x in a if x & bit)
    return sorted([one, one ^ both])
```

```java Java
int single(int[] a) {        // one number is alone
  int result = 0;
  for (int x : a) result ^= x;
  return result;
}

int[] twoSingles(int[] a) {  // two numbers are alone
  int both = single(a), bit = both & -both, one = 0;
  for (int x : a) if ((x & bit) != 0) one ^= x;
  return new int[] {one, one ^ both};
}
```

## Heap and priority queue

### Min-heap and max-heap

A heap is a complete binary tree. In a min-heap each parent is smaller than or equal to its children, so the smallest is on top. In a max-heap it is the other way round. The two children have no order between them.

::: graph | A min-heap.
a 1.5,0 1*
b 0.5,1 3
c 2.5,1 2
d 0,2 7
e 1,2 4
f 2,2 5
a - b
a - c
b - d
b - e
c - f
:::

::: cells | The same heap in an array. The children of i are at 2i + 1 and 2i + 2, the parent is at (i - 1) / 2.
index = 0 1 2 3 4 5
heap = 1* 3 2 7 4 5
:::

| | Python: `import heapq` | Java: `PriorityQueue<Integer> h = new PriorityQueue<>();` | Time |
| Add | `heapq.heappush(h, 5)` | `h.add(5)` | O(log n) |
| Take the smallest | `heapq.heappop(h)` | `h.remove()` | O(log n) |
| Look at it | `h[0]` | `h.peek()` | O(1) |
| Max-heap | Add `-x`, and turn the sign again | `new PriorityQueue<>(Comparator.reverseOrder())` | |
| From a list | `heapq.heapify(a)` | `new PriorityQueue<>(list)` | O(n) |

To add: put it at the end, and swap it up while it is smaller than its parent. To take: move the last one to the top, and swap it down with the smaller child.

### Heapify

Make a heap out of any array: begin with the last parent, and let each item sink down to its place. This takes only O(n).

::: cells | From 5, 3, 8, 1, 2 to a min-heap.
begin = 5 3* 8 1 2
3 sinks = 5* 1 8 3 2
5 sinks = 1 5* 8 3 2
5 sinks = 1 2 8 3 5*
:::

### The k largest

Use a min-heap of size k. Its top is the weakest of the best ones. A new number that is larger throws it out. O(n log k). For the k smallest, use a max-heap.

::: cells | The 2 largest of 4, 9, 1, 7.
number = 4 9 1 7
heap = 4 4,9 4,9 7,9* ; no_change@2
:::

```python Python
import heapq

def k_largest(a, k):
    heap = []
    for x in a:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    # built in: heapq.nlargest(k, a)
    return sorted(heap, reverse=True)
```

```java Java
List<Integer> kLargest(int[] a, int k) {
  var heap = new PriorityQueue<Integer>();
  for (int x : a) {
    heap.add(x);
    if (heap.size() > k) heap.remove();
  }
  return heap.stream()
      .sorted(Comparator.reverseOrder()).toList();
}
```

### Merge k sorted lists

::: cells | Only the first items are in the heap. Take the smallest, and put in the next one from the same list. O(n log k).
list A = 1* 5 9
list B = 2* 6 .
list C = 3* 4 8
heap = 1* 2 3
:::

```python Python
import heapq

def merge_k(lists):          # built in: heapq.merge(*lists)
    heap = [(a[0], i, 0) for i, a in enumerate(lists) if a]
    heapq.heapify(heap)
    result = []
    while heap:
        value, i, j = heapq.heappop(heap)
        result.append(value)
        if j + 1 < len(lists[i]):
            heapq.heappush(
                heap, (lists[i][j + 1], i, j + 1))
    return result
```

```java Java
List<Integer> mergeK(List<List<Integer>> lists) {
  var heap = new PriorityQueue<int[]>(  // value, list, i
      Comparator.comparingInt(x -> x[0]));
  for (int i = 0; i < lists.size(); i++)
    if (!lists.get(i).isEmpty())
      heap.add(new int[] {lists.get(i).getFirst(), i, 0});
  var result = new ArrayList<Integer>();
  while (!heap.isEmpty()) {
    int[] top = heap.remove();
    result.add(top[0]);
    var list = lists.get(top[1]);
    int next = top[2] + 1;
    if (next < list.size())
      heap.add(new int[] {list.get(next), top[1], next});
  }
  return result;
}
```

### The median of a stream

Numbers come one after the other, and you always want the middle one. A max-heap holds the lower half, a min-heap the upper half. Their sizes differ by at most one.

::: flow | After 5, 2, 8, 3: the median is (3 + 5) / 2 = 4.
a 0,0 box Lower half: 2, 3
b 1,0 strong Tops: 3 and 5
c 2,0 box Upper half: 5, 8
a > b
c > b
:::

```python Python
import heapq

class MedianFinder:
    def __init__(self):
        self.low, self.high = [], []   # low has minus signs

    def add(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(
                self.low, -heapq.heappop(self.high))

    def median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (self.high[0] - self.low[0]) / 2
```

```java Java
class MedianFinder {
  private final Queue<Integer> low =
      new PriorityQueue<>(Comparator.reverseOrder());
  private final Queue<Integer> high = new PriorityQueue<>();

  void add(int x) {
    low.add(x);
    high.add(low.remove());
    if (high.size() > low.size()) low.add(high.remove());
  }

  double median() {
    return low.size() > high.size()
        ? low.peek() : (low.peek() + high.peek()) / 2.0;
  }
}
```

## Segment tree and Fenwick tree

### Why?

You have an array, and thousands of questions: what is the sum from 2 to 5? What is the smallest from 0 to 3? And the numbers change in between.

| | A question | A change |
| Loop | O(n) | O(1) |
| Prefix sums | O(1) | O(n) |
| Segment tree, Fenwick tree | O(log n) | O(log n) |

| You need | Prefix sums | Sparse table | Fenwick tree | Segment tree |
| Sum | yes | no | yes | yes |
| Smallest, largest, GCD | no | yes | not in the simple form | yes |
| Change one number | no | no | yes | yes |
| Change a whole range | no | no | with a trick | yes, with lazy propagation |
| Memory | n | n log n | n | up to 4n |

### Sparse table: many questions, no changes

Store the smallest of each part with the length 1, 2, 4, 8 and so on. Any range is covered by two such parts. They may overlap, because the smallest of the same number twice is still the same. So each question is O(1).

::: cells | The smallest from 1 to 5: two parts with the length 4.
a = 5 2 7 3 6 4 8
part 1 = . 2* 7 3 6 . .
part 2 = . . 7 3* 6 4 .
:::

```python Python
class SparseTable:
    def __init__(self, a):
        self.rows, size = [list(a)], 1
        while 2 * size <= len(a):
            old = self.rows[-1]
            self.rows.append(
                [min(old[i], old[i + size])
                 for i in range(len(a) - 2 * size + 1)])
            size *= 2

    def smallest(self, left, right):   # both ends count
        k = (right - left + 1).bit_length() - 1
        row = self.rows[k]
        return min(row[left], row[right - (1 << k) + 1])
```

```java Java
class SparseTable {
  private final int[][] rows;

  SparseTable(int[] a) {
    int levels =
        32 - Integer.numberOfLeadingZeros(a.length);
    rows = new int[levels][];
    rows[0] = a.clone();
    for (int k = 1; k < levels; k++) {
      int half = 1 << (k - 1);
      rows[k] = new int[a.length - 2 * half + 1];
      for (int i = 0; i < rows[k].length; i++)
        rows[k][i] = Math.min(
            rows[k - 1][i], rows[k - 1][i + half]);
    }
  }

  int smallest(int left, int right) {   // both ends count
    int length = right - left + 1;
    int k = 31 - Integer.numberOfLeadingZeros(length);
    return Math.min(rows[k][left],
        rows[k][right - (1 << k) + 1]);
  }
}
```

### Segment tree

Each node stores the result for a range, and its children store the two halves. It works for sum, smallest, largest and GCD.

::: graph | For [1, 3, 5, 7]. The sum from 1 to 3 needs only the two filled nodes: 3 + 12 = 15.
a 2,0 16 "0 to 3"
b 0.8,1 4 "0 to 1"
c 3.6,1 12* "2 to 3"
d 0,2 1
e 1.4,2 3* "1"
f 3,2 5
g 4.4,2 7
a - b
a - c
b - d
b - e
c - f
c - g
:::

```python Python
class SegmentTree:           # sum. Or put in min, max, gcd
    def __init__(self, a):
        self.n = len(a)
        self.tree = [0] * self.n + list(a)
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = (self.tree[2 * i]
                            + self.tree[2 * i + 1])

    def update(self, i, value):
        i += self.n
        self.tree[i] = value
        while i > 1:
            i //= 2
            self.tree[i] = (self.tree[2 * i]
                            + self.tree[2 * i + 1])

    def query(self, left, right):   # both ends count
        result = 0
        left += self.n
        right += self.n + 1
        while left < right:
            if left & 1:
                result += self.tree[left]
                left += 1
            if right & 1:
                right -= 1
                result += self.tree[right]
            left //= 2
            right //= 2
        return result
```

```java Java
class SegmentTree {          // sum. Or put in min, max, gcd
  private final int n;
  private final long[] tree;

  SegmentTree(int[] a) {
    n = a.length;
    tree = new long[2 * n];
    for (int i = 0; i < n; i++) tree[n + i] = a[i];
    for (int i = n - 1; i > 0; i--)
      tree[i] = tree[2 * i] + tree[2 * i + 1];
  }

  void update(int i, int value) {
    i += n;
    tree[i] = value;
    for (i /= 2; i > 0; i /= 2)
      tree[i] = tree[2 * i] + tree[2 * i + 1];
  }

  long query(int left, int right) {    // both ends count
    long result = 0;
    int l = left + n, r = right + n + 1;
    for (; l < r; l /= 2, r /= 2) {
      if ((l & 1) == 1) result += tree[l++];
      if ((r & 1) == 1) result += tree[--r];
    }
    return result;
  }
}
```

### Lazy propagation

Change a whole range at once, for example add 5 to all from 2 to 6. Do not go down to each item. Leave a note at the top node, and hand it on only when somebody needs to look below.

::: graph | Add 5 to the places 0 to 1: the node takes 2 × 5, and keeps the note "+5 for my children". They still have the old values.
a 2,0 26 "0 to 3"
b 0.8,1 14* "note: +5"
c 3.6,1 12
d 0,2 1~
e 1.4,2 3~
f 3,2 5
g 4.4,2 7
a - b
a - c
b - d
b - e
c - f
c - g
:::

```python Python
class LazyTree:  # add to a range, sum of a range
    def __init__(self, n):
        self.n = n
        self.sum = [0] * (4 * n)
        self.note = [0] * (4 * n)

    def add(self, l, r, x, node=1, lo=0, hi=None):
        hi = self.n - 1 if hi is None else hi
        if r < lo or hi < l:
            return
        if l <= lo and hi <= r:
            self.sum[node] += x * (hi - lo + 1)
            self.note[node] += x
            return
        mid = (lo + hi) // 2
        self.push(node, lo, mid, hi)
        self.add(l, r, x, 2 * node, lo, mid)
        self.add(l, r, x, 2 * node + 1, mid + 1, hi)
        self.sum[node] = (self.sum[2 * node]
                          + self.sum[2 * node + 1])

    def push(self, node, lo, mid, hi):
        x = self.note[node]
        for child, size in ((2 * node, mid - lo + 1),
                            (2 * node + 1, hi - mid)):
            self.sum[child] += x * size
            self.note[child] += x
        self.note[node] = 0

    def query(self, l, r, node=1, lo=0, hi=None):
        hi = self.n - 1 if hi is None else hi
        if r < lo or hi < l:
            return 0
        if l <= lo and hi <= r:
            return self.sum[node]
        mid = (lo + hi) // 2
        self.push(node, lo, mid, hi)
        return (self.query(l, r, 2 * node, lo, mid)
                + self.query(
                    l, r, 2 * node + 1, mid + 1, hi))
```

```java Java
class LazyTree {  // add to a range, sum of a range
  private final int n;
  private final long[] sum, note;

  LazyTree(int n) {
    this.n = n;
    sum = new long[4 * n];
    note = new long[4 * n];
  }

  void add(int l, int r, long x) {
    add(l, r, x, 1, 0, n - 1);
  }

  long query(int l, int r) {
    return query(l, r, 1, 0, n - 1);
  }

  private void put(int node, long x, int size) {
    sum[node] += x * size;
    note[node] += x;
  }

  private void push(int node, int lo, int mid, int hi) {
    put(2 * node, note[node], mid - lo + 1);
    put(2 * node + 1, note[node], hi - mid);
    note[node] = 0;
  }

  private void add(int l, int r, long x,
                   int node, int lo, int hi) {
    if (r < lo || hi < l) return;
    if (l <= lo && hi <= r) {
      put(node, x, hi - lo + 1);
      return;
    }
    int mid = (lo + hi) / 2;
    push(node, lo, mid, hi);
    add(l, r, x, 2 * node, lo, mid);
    add(l, r, x, 2 * node + 1, mid + 1, hi);
    sum[node] = sum[2 * node] + sum[2 * node + 1];
  }

  private long query(int l, int r,
                     int node, int lo, int hi) {
    if (r < lo || hi < l) return 0;
    if (l <= lo && hi <= r) return sum[node];
    int mid = (lo + hi) / 2;
    push(node, lo, mid, hi);
    return query(l, r, 2 * node, lo, mid)
        + query(l, r, 2 * node + 1, mid + 1, hi);
  }
}
```

### Fenwick tree

Also called binary indexed tree, or BIT. Smaller and shorter, but it knows only sums from the beginning. For the sum from l to r, take one minus the other.

::: cells | Index i covers as many items as its last bit says: i & -i. The sum of the first 7 is t[7] + t[6] + t[4].
index = 1 2 3 4 5 6 7 8
a = 2 1 1 3 2 3 4 5
covers = 1 2 1 4 1 2 1 8
t = 2 3 1 7* 2 5* 4* 21
:::

```python Python
class Fenwick:
    def __init__(self, n):
        self.tree = [0] * (n + 1)

    def add(self, i, x):     # i counts from 1
        while i < len(self.tree):
            self.tree[i] += x
            i += i & -i

    def prefix(self, i):     # sum of 1 to i
        total = 0
        while i > 0:
            total += self.tree[i]
            i -= i & -i
        return total
```

```java Java
class Fenwick {
  private final long[] tree;
  Fenwick(int n) { tree = new long[n + 1]; }

  void add(int i, long x) {            // i counts from 1
    for (; i < tree.length; i += i & -i) tree[i] += x;
  }

  long prefix(int i) {                 // sum of 1 to i
    long total = 0;
    for (; i > 0; i -= i & -i) total += tree[i];
    return total;
  }
}
```

| | Segment tree | Fenwick tree |
| Memory | 2n to 4n | n |
| Questions | Any range: sum, smallest, largest | Sums from the beginning, so also `prefix(r) - prefix(l - 1)` |
| Change a whole range | With lazy propagation | Only with a trick with two trees |
| To write | Medium | Easy |

## Disjoint set union

It is also called DSU or union-find. It keeps things in groups that do not overlap, and answers two questions fast: are these two in the same group? Join these two groups.

::: graph | A knows B, C knows D, and E is alone. Three groups.
a 0,0 A*
b 0,1 B
c 1.4,0 C*
d 1.4,1 D
e 2.8,0 E*
b > a
d > c
:::

Each group is a tree, and its root is the leader. `find` walks up to the leader, `union` hangs one leader below the other. The program is at the end of chapter 14.

### Union by size

::: graph | The smaller tree goes below the larger one. So the trees stay low. Union by rank does the same with the height.
a 1.2,0 A*
b 0,1 B
c 1.2,1 C
d 2.4,1 D
e 2.4,2 E
b > a
c > a
d => a
e > d
:::

### Path compression

::: graph | Before: from D to the leader it is three steps.
a 0,0 A*
b 1.2,0 B
c 2.4,0 C
d 3.6,0 D
b > a
c > b
d > c
:::

::: graph | After find(D): the nodes on the way hang directly below the leader. The next search takes one step.
a 1.2,0 A*
b 0,1 B
c 1.2,1 C
d 2.4,1 D
b > a
c > a
d > a
:::

With both ideas, each step is almost O(1). The program in chapter 14 uses a shorter form: each node on the way jumps to its grandparent.

### Used in Kruskal's algorithm

::: flow | Before an edge from u to v is added.
a 0,0 box Next cheapest edge u, v
b 1,0 xor Same group?
c 2,0 strong Add it, and join the groups
d 1,1 soft It would close a circle: skip
a > b
b > c : no
b > d : yes
:::

Also good for: friends of friends, islands on a map that grows, and accounts that belong to the same person.

## Advanced topics

You need not learn these by heart. Know what each one is for, why it is fast, and its main idea.

### Rabin-Karp: compare numbers

Make a number, a hash, out of the pattern and out of each window of the text. The next window's number comes from the last one in O(1). Only if the numbers are equal, compare the letters. O(n + m) on average. It is good for many patterns at once.

::: cells | "abc" in "ababcabcabc". Letters count as 1, 2, 3 with base 10, so abc = 123.
text = a b a b c a b c a b c
window's number = 121 212 123* 231 312 123* 231 312 123* . .
:::

```python Python
def rabin_karp(text, pattern):
    n, m = len(text), len(pattern)
    if m > n:
        return []
    base, mod = 256, 1_000_000_007
    first = pow(base, m - 1, mod)
    want = have = 0
    for i in range(m):
        want = (want * base + ord(pattern[i])) % mod
        have = (have * base + ord(text[i])) % mod
    found = []
    for i in range(n - m + 1):
        if have == want and text[i:i + m] == pattern:
            found.append(i)
        if i + m < n:  # out on the left, in on the right
            have = ((have - ord(text[i]) * first) * base
                    + ord(text[i + m])) % mod
    return found
```

```java Java
List<Integer> rabinKarp(String text, String pattern) {
  int n = text.length(), m = pattern.length();
  var found = new ArrayList<Integer>();
  if (m > n) return found;
  long base = 256, mod = 1_000_000_007, first = 1;
  for (int i = 1; i < m; i++) first = first * base % mod;
  long want = 0, have = 0;
  for (int i = 0; i < m; i++) {
    want = (want * base + pattern.charAt(i)) % mod;
    have = (have * base + text.charAt(i)) % mod;
  }
  for (int i = 0; i + m <= n; i++) {
    if (have == want && text.startsWith(pattern, i))
      found.add(i);
    if (i + m < n) {  // out on the left, in on the right
      have += mod - text.charAt(i) * first % mod;
      have = (have * base + text.charAt(i + m)) % mod;
    }
  }
  return found;
}
```

### KMP: never go back in the text

A table says, for each place of the pattern, how long the longest beginning is that is also the end there. After a mistake, the pattern moves on by this table, and the text never goes back. O(n + m).

::: cells | The table for "aabaa". At the last place, "aa" is both beginning and end, so 2.
pattern = a a b a a
table = 0 1 0 1 2*
:::

```python Python
def prefix_table(p):
    table = [0] * len(p)
    k = 0
    for i in range(1, len(p)):
        while k > 0 and p[i] != p[k]:
            k = table[k - 1]
        if p[i] == p[k]:
            k += 1
        table[i] = k
    return table

def kmp(text, p):
    table, found, k = prefix_table(p), [], 0
    for i, c in enumerate(text):
        while k > 0 and c != p[k]:
            k = table[k - 1]
        if c == p[k]:
            k += 1
        if k == len(p):
            found.append(i - k + 1)
            k = table[k - 1]
    return found
```

```java Java
int[] prefixTable(String p) {
  var table = new int[p.length()];
  for (int i = 1, k = 0; i < p.length(); i++) {
    while (k > 0 && p.charAt(i) != p.charAt(k))
      k = table[k - 1];
    if (p.charAt(i) == p.charAt(k)) k++;
    table[i] = k;
  }
  return table;
}

List<Integer> kmp(String text, String p) {
  int[] table = prefixTable(p);
  var found = new ArrayList<Integer>();
  for (int i = 0, k = 0; i < text.length(); i++) {
    while (k > 0 && text.charAt(i) != p.charAt(k))
      k = table[k - 1];
    if (text.charAt(i) == p.charAt(k)) k++;
    if (k == p.length()) {
      found.add(i - k + 1);
      k = table[k - 1];
    }
  }
  return found;
}
```

### Tarjan: strongly connected components

In a directed graph, find the groups in which each node can reach each other one. It is one depth-first search with a stack. `low` is the earliest open node that can be reached. If `low` is the node's own number, a group is complete. O(V + E). Used for modules that need each other, and for pages that link to each other.

::: graph | A, B and C reach each other: one group. D and E are another one. F is alone.
a 0,0 A*
b 1.5,0 B*
c 0.75,1.2 C*
d 3,0 D~
e 3,1.2 E~
f 4.6,0.6 F
a > b
b > c
c > a
b > d
d > e
e > d
e > f
:::

```python Python
def tarjan(graph):
    number, low, groups = {}, {}, []
    stack, is_open = [], set()

    def visit(node):
        number[node] = low[node] = len(number)
        stack.append(node)
        is_open.add(node)
        for other in graph[node]:
            if other not in number:
                visit(other)
                low[node] = min(low[node], low[other])
            elif other in is_open:
                low[node] = min(low[node], number[other])
        if low[node] == number[node]:
            group = []
            while not group or group[-1] != node:
                group.append(stack.pop())
                is_open.discard(group[-1])
            groups.append(group)

    for n in range(len(graph)):
        if n not in number:
            visit(n)
    return groups
```

```java Java
class Tarjan {
  final List<List<Integer>> groups = new ArrayList<>();
  private final List<List<Integer>> graph;
  private final int[] number, low;
  private final Deque<Integer> stack = new ArrayDeque<>();
  private final Set<Integer> open = new HashSet<>();
  private int time = 0;

  Tarjan(List<List<Integer>> graph) {
    this.graph = graph;
    number = new int[graph.size()];    // 0: not found yet
    low = new int[graph.size()];
    for (int n = 0; n < number.length; n++)
      if (number[n] == 0) visit(n);
  }

  private void visit(int node) {
    number[node] = low[node] = ++time;
    stack.push(node);
    open.add(node);
    for (int other : graph.get(node))
      if (number[other] == 0) {
        visit(other);
        low[node] = Math.min(low[node], low[other]);
      } else if (open.contains(other)) {
        low[node] = Math.min(low[node], number[other]);
      }
    if (low[node] < number[node]) return;
    var group = new ArrayList<Integer>();
    do {
      group.add(stack.peek());
      open.remove(stack.peek());
    } while (stack.pop() != node);
    groups.add(group);
  }
}
```

### Kosaraju: the same with two walks

Easier to remember. First, walk through the graph and write down each node when it is finished. Then turn all arrows round, and walk again, beginning with the node that was finished last. Each walk finds exactly one group.

```python Python
def kosaraju(graph):
    n = len(graph)
    turned = [[] for _ in range(n)]
    for a in range(n):
        for b in graph[a]:
            turned[b].append(a)
    seen, order = [False] * n, []

    def visit(node, edges, found):
        seen[node] = True
        for other in edges[node]:
            if not seen[other]:
                visit(other, edges, found)
        found.append(node)

    for node in range(n):
        if not seen[node]:
            visit(node, graph, order)
    seen, groups = [False] * n, []
    for node in reversed(order):
        if not seen[node]:
            group = []
            visit(node, turned, group)
            groups.append(group)
    return groups
```

```java Java
List<List<Integer>> kosaraju(List<List<Integer>> graph) {
  int n = graph.size();
  var turned = new ArrayList<List<Integer>>();
  for (int i = 0; i < n; i++) turned.add(new ArrayList<>());
  for (int a = 0; a < n; a++)
    for (int b : graph.get(a)) turned.get(b).add(a);
  var groups = new ArrayList<List<Integer>>();
  var seen = new boolean[n];
  for (int node : topologicalDfs(graph))  // last one first
    if (!seen[node]) {
      var group = new ArrayDeque<Integer>();
      visitAll(turned, node, seen, group);
      groups.add(new ArrayList<>(group));
    }
  return groups;
}
```

The Java version uses `topologicalDfs` and `visitAll` from "Topological sort".

### Convex hull

The smallest shape without dents around a set of points, like a rubber band around nails. Used in games, maps and robots. Sort the points, then build the lower and the upper side. Throw a point away if the way does not turn to the left there. O(n log n).

::: graph | The filled points are the hull. The other two lie inside.
a 0,1 A*
b 1.5,2.2 B*
c 4,1.8 C*
d 3.4,0 D*
e 1.6,1.1 E
f 2.8,1.2 F
a = b
b = c
c = d
d = a
:::

```python Python
def convex_hull(points):
    points = sorted(set(points))
    if len(points) < 3:
        return points

    def turn(o, a, b):       # > 0: to the left
        return ((a[0] - o[0]) * (b[1] - o[1])
                - (a[1] - o[1]) * (b[0] - o[0]))

    def side(points):
        hull = []
        for p in points:
            while (len(hull) > 1
                   and turn(hull[-2], hull[-1], p) <= 0):
                hull.pop()
            hull.append(p)
        return hull[:-1]

    return side(points) + side(points[::-1])
```

```java Java
record Point(long x, long y) {}

List<Point> convexHull(List<Point> input) {
  var points = new ArrayList<>(new HashSet<>(input));
  points.sort(Comparator.comparingLong(Point::x)
      .thenComparingLong(Point::y));
  if (points.size() < 3) return points;
  var hull = side(points);
  hull.addAll(side(points.reversed()));
  return hull;
}

List<Point> side(List<Point> points) {
  var hull = new ArrayList<Point>();
  for (var p : points) {
    while (hull.size() > 1 && turn(
        hull.get(hull.size() - 2), hull.getLast(), p) <= 0)
      hull.removeLast();
    hull.add(p);
  }
  hull.removeLast();
  return hull;
}

long turn(Point o, Point a, Point b) {   // > 0: to the left
  return (a.x - o.x) * (b.y - o.y)
      - (a.y - o.y) * (b.x - o.x);
}
```

Graham scan does the same after sorting by angle. Jarvis march walks round the points in O(n × h), where h is the number of corners.

### Square root decomposition

Cut the array into blocks of about √n items, and store the sum of each block. A question takes whole blocks where it can, and single items at the edges: O(√n). A change is O(1). Simpler than a segment tree.

::: cells | Sum from 1 to 6: the single items 2 and 3, then the sum of the whole block, 8, then the single item 1. Together 14.
index = 0 1 2 3 4 5 6 7 8
a = 1 2* 3* 5~ 1~ 2~ 1* 4 6
block sum = / 6 / / 8* / / 11 /
:::

```python Python
class SqrtSum:
    def __init__(self, a):
        self.a = list(a)
        self.size = max(1, int(len(a) ** 0.5))
        self.blocks = [sum(a[i:i + self.size])
                       for i in range(0, len(a), self.size)]

    def update(self, i, value):
        self.blocks[i // self.size] += value - self.a[i]
        self.a[i] = value

    def query(self, left, right):   # both ends count
        total = 0
        while left <= right:
            if (left % self.size == 0
                    and left + self.size - 1 <= right):
                total += self.blocks[left // self.size]
                left += self.size
            else:
                total += self.a[left]
                left += 1
        return total
```

```java Java
class SqrtSum {
  private final int[] a;
  private final int size;
  private final long[] blocks;

  SqrtSum(int[] a) {
    this.a = a.clone();
    size = Math.max(1, (int) Math.sqrt(a.length));
    blocks = new long[a.length / size + 1];
    for (int i = 0; i < a.length; i++)
      blocks[i / size] += a[i];
  }

  void update(int i, int value) {
    blocks[i / size] += value - a[i];
    a[i] = value;
  }

  long query(int left, int right) {    // both ends count
    long total = 0;
    while (left <= right)
      if (left % size == 0 && left + size - 1 <= right) {
        total += blocks[left / size];
        left += size;
      } else total += a[left++];
    return total;
  }
}
```

### Mo's algorithm

Many questions about ranges, all known before you begin, such as "how many different numbers are between l and r?". Sort the questions by the block of l, then by r. Then the window from one question to the next moves only a little. O((n + q) × √n).

::: cells | The window moves from one question to the next. It is never counted anew.
1 to 4 = 3 1* 2* 1* 3* 2 ; l@1 r@4
2 to 5 = 3 1~ 2* 1* 3* 2* ; l@2 r@5
:::

```python Python
def distinct_counts(a, questions):   # (l, r)
    size = max(1, int(len(a) ** 0.5))
    order = sorted(range(len(questions)), key=lambda q: (
        questions[q][0] // size, questions[q][1]))
    count, answers = {}, [0] * len(questions)
    different, l, r = 0, 0, -1

    def change(i, by):
        nonlocal different
        before = count.get(a[i], 0)
        count[a[i]] = before + by
        different += (before + by > 0) - (before > 0)

    for q in order:
        left, right = questions[q]
        while l > left:
            l -= 1
            change(l, 1)
        while r < right:
            r += 1
            change(r, 1)
        while l < left:
            change(l, -1)
            l += 1
        while r > right:
            change(r, -1)
            r -= 1
        answers[q] = different
    return answers
```

```java Java
class Mo {
  private final int[] a;
  private final Map<Integer, Integer> count =
      new HashMap<>();

  Mo(int[] a) { this.a = a; }

  int[] distinctCounts(int[][] questions) {   // l, r
    int size = Math.max(1, (int) Math.sqrt(a.length));
    var order = new Integer[questions.length];
    Arrays.setAll(order, i -> i);
    Arrays.sort(order, Comparator
        .<Integer>comparingInt(q -> questions[q][0] / size)
        .thenComparingInt(q -> questions[q][1]));
    var answers = new int[questions.length];
    int l = 0, r = -1;
    for (int q : order) {
      int left = questions[q][0], right = questions[q][1];
      while (l > left) add(--l);
      while (r < right) add(++r);
      while (l < left) remove(l++);
      while (r > right) remove(r--);
      answers[q] = count.size();
    }
    return answers;
  }

  private void add(int i) {
    count.merge(a[i], 1, Integer::sum);
  }

  private void remove(int i) {     // at 0, the key goes
    count.computeIfPresent(
        a[i], (k, n) -> n == 1 ? null : n - 1);
  }
}
```

## Patterns and templates

Most problems are one of a few patterns. Learn to see them.

| The question says | Think of |
| Sorted array, find something | Binary search |
| Sorted array, a pair | Two pointers |
| A part of an array or a text, longest, shortest, largest | Sliding window |
| The k largest, the k most frequent | Heap |
| How often, is it there, a pair in an unsorted array | Hash table |
| The next larger or smaller one, brackets | Stack |
| All ways, all orders, all subsets | Backtracking |
| The fewest steps in a graph or a grid | BFS |
| Shortest way with weights | Dijkstra |
| Groups that grow together | Union-find |
| Tasks that depend on each other | Topological sort |
| Best value, number of ways, with choices | Dynamic programming |
| The smallest value that is enough | Binary search on the answer |
| Beginnings of words | Trie |
| Sums of ranges | Prefix sums. With changes: Fenwick tree |

### Sliding window

::: cells | The right side always moves on. The left side follows when the rule is broken.
window = a~ b* c* d* e ; left@1 right@3
:::

```python Python
def longest_with_k_kinds(a, k):  # at most k different items
    start = best = 0
    window = {}
    for end, x in enumerate(a):
        window[x] = window.get(x, 0) + 1      # 1. grow
        while len(window) > k:  # 2. rule broken
            window[a[start]] -= 1             #    shrink
            if window[a[start]] == 0:
                del window[a[start]]
            start += 1
        best = max(best, end - start + 1)     # 3. compare
    return best
```

```java Java
int longestWithKKinds(int[] a, int k) {
  var window = new HashMap<Integer, Integer>();
  int start = 0, best = 0;
  for (int end = 0; end < a.length; end++) {
    window.merge(a[end], 1, Integer::sum);    // 1. grow
    while (window.size() > k)  // 2. rule broken
      window.computeIfPresent(a[start++],     //    shrink
          (key, n) -> n == 1 ? null : n - 1);
    best = Math.max(best, end - start + 1);   // 3. compare
  }
  return best;
}
```

### Recursion with a memory

::: flow | Always the same three questions, in this order.
a 0,0 xor Base case?
b 1,0 xor Known already?
c 2,0 strong Work it out and store it
d 0,1 end Return it
e 1,1 end Return it
a > b : no
b > c : no
a > d : yes
b > e : yes
:::

```python Python
def min_path(grid):          # to the right and down only
    memo = {}

    def best(r, c):
        if r < 0 or c < 0:                    # 1. outside
            return float("inf")
        if r == c == 0:                       # 1. base case
            return grid[0][0]
        if (r, c) not in memo:                # 2. known?
            memo[r, c] = grid[r][c] + min(    # 3. store
                best(r - 1, c), best(r, c - 1))
        return memo[r, c]

    return best(len(grid) - 1, len(grid[0]) - 1)
```

```java Java
int minPath(int[][] grid, int r, int c, Integer[][] memo) {
  if (r < 0 || c < 0) return Integer.MAX_VALUE;  // outside
  if (r == 0 && c == 0) return grid[0][0];  // base case
  if (memo[r][c] == null)                          // known?
    memo[r][c] = grid[r][c] + Math.min(            // store
        minPath(grid, r - 1, c, memo),
        minPath(grid, r, c - 1, memo));
  return memo[r][c];
}
```

### BFS on a grid

The graph is often a map with walls. The neighbours of a cell are up, down, left and right.

::: cells | The fewest steps from S to E: 6. The numbers are the distances from S. # is a wall.
 = S* 1 2 3
 = 1 # # 4
 = 2 3 # 5
 = 3 4 # E*
:::

```python Python
from collections import deque

def shortest_way(grid, start, end):
    queue, steps = deque([start]), {start: 0}
    while queue:
        r, c = queue.popleft()
        if (r, c) == end:
            return steps[r, c]
        for nr, nc in ((r - 1, c), (r + 1, c),
                       (r, c - 1), (r, c + 1)):
            if (0 <= nr < len(grid)
                    and 0 <= nc < len(grid[0])
                    and grid[nr][nc] != "#"
                    and (nr, nc) not in steps):
                steps[nr, nc] = steps[r, c] + 1
                queue.append((nr, nc))
    return -1
```

```java Java
int shortestWay(char[][] grid, int[] start, int[] end) {
  int[][] moves = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
  var seen = new boolean[grid.length][grid[0].length];
  var queue = new ArrayDeque<int[]>();
  queue.add(new int[] {start[0], start[1], 0});
  seen[start[0]][start[1]] = true;
  while (!queue.isEmpty()) {
    int[] at = queue.remove();
    if (at[0] == end[0] && at[1] == end[1]) return at[2];
    for (int[] m : moves) {
      int r = at[0] + m[0], c = at[1] + m[1];
      if (r < 0 || c < 0 || r == grid.length
          || c == grid[0].length || seen[r][c]
          || grid[r][c] == '#') continue;
      seen[r][c] = true;
      queue.add(new int[] {r, c, at[2] + 1});
    }
  }
  return -1;
}
```

DFS is the same with a stack or with recursion. Take it for components, cycles and trees.

### From many starts at once

Rotten oranges make their neighbours rot, one step each minute. When are all rotten? Put all starts into the queue at the beginning. The rest is the usual BFS.

::: cells | Two starts, S. Each number says after how many steps the cell is reached.
 = S* 1 2 2
 = 1 2 2 1
 = 2 2 1 S*
:::

```python Python
from collections import deque

def spread(grid):   # 2: start, 1: can be reached, 0: wall
    rows, cols = len(grid), len(grid[0])
    steps = [[0 if x == 2 else -1 for x in row]
             for row in grid]
    queue = deque((r, c) for r in range(rows)
                  for c in range(cols) if grid[r][c] == 2)
    while queue:
        r, c = queue.popleft()
        for y, x in (r+1, c), (r-1, c), (r, c+1), (r, c-1):
            if (0 <= y < rows and 0 <= x < cols
                    and grid[y][x] == 1
                    and steps[y][x] == -1):
                steps[y][x] = steps[r][c] + 1
                queue.append((y, x))
    return steps             # -1: never reached
```

```java Java
int[][] spread(int[][] grid) {   // 2 start, 1 free, 0 wall
  int rows = grid.length, cols = grid[0].length;
  var steps = new int[rows][cols];
  var queue = new ArrayDeque<int[]>();
  for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++) {
      steps[r][c] = grid[r][c] == 2 ? 0 : -1;
      if (grid[r][c] == 2) queue.add(new int[] {r, c});
    }
  int[][] ways = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
  while (!queue.isEmpty()) {
    int[] at = queue.remove();
    for (int[] w : ways) {
      int y = at[0] + w[0], x = at[1] + w[1];
      if (y < 0 || x < 0 || y >= rows || x >= cols
          || grid[y][x] != 1 || steps[y][x] != -1) continue;
      steps[y][x] = steps[at[0]][at[1]] + 1;
      queue.add(new int[] {y, x});
    }
  }
  return steps;                  // -1: never reached
}
```

### Binary search on the answer

Use it when you know the smallest and the largest possible answer, and can check a guess.

::: cells | First only "no", then only "yes". The search finds the first "yes".
guess = 1 2 3 4 5 6
enough? = no no no yes* yes yes ; answer@3
:::

```python Python
def eating_speed(piles, hours):
    def enough(speed):
        return sum((p + speed - 1) // speed
                   for p in piles) <= hours

    low, high = 1, max(piles)
    while low < high:
        mid = (low + high) // 2
        if enough(mid):
            high = mid       # maybe a smaller one works too
        else:
            low = mid + 1
    return low
```

```java Java
int eatingSpeed(int[] piles, int hours) {
  int low = 1, high = Arrays.stream(piles).max().getAsInt();
  while (low < high) {
    int mid = low + (high - low) / 2;
    long need = 0;
    for (int p : piles) need += (p + mid - 1L) / mid;
    if (need <= hours) high = mid;   // maybe a smaller one
    else low = mid + 1;
  }
  return low;
}
```

### Backtracking

Choose, go on, take it back. Queens, Sudoku, mazes and words in a grid all look like this.

```python Python
def ways_to_sum(numbers, target):  # each many times
    result, chosen = [], []

    def go(start, left):
        if left == 0:
            result.append(chosen[:])         # keep a copy
            return
        for i in range(start, len(numbers)):
            if numbers[i] <= left:       # still possible?
                chosen.append(numbers[i])    # choose
                go(i, left - numbers[i])     # go on
                chosen.pop()                 # take it back

    go(0, target)
    return result
```

```java Java
void waysToSum(int[] numbers, int start, int left,
    Deque<Integer> chosen, List<List<Integer>> result) {
  if (left == 0) {
    result.add(new ArrayList<>(chosen));     // keep a copy
    return;
  }
  for (int i = start; i < numbers.length; i++)
    if (numbers[i] <= left) {            // still possible?
      chosen.addLast(numbers[i]);        // choose
      waysToSum(numbers, i, left - numbers[i],  // go on
          chosen, result);
      chosen.removeLast();               // take it back
    }
}
```

### Questions to practise

These names are known on every practice page. The second column says how to begin.

| Question | Idea |
| Two sum, three sum | Hash table. For three: sort, then two pointers |
| Container with most water, trapping rain water | Two pointers from both ends |
| Longest substring without repeating characters, minimum window substring | Window that grows and shrinks |
| Subarray sum equals k | Prefix sums and a map |
| Group anagrams, top k frequent elements | Map. For the k most frequent: also a heap |
| Reverse a list, middle of a list, palindrome list | Two pointers |
| Add two numbers as lists | Walk through both, and keep the carry |
| Daily temperatures, largest rectangle in histogram | Monotonic stack |
| Koko eating bananas, ship packages in D days | Binary search on the answer |
| Validate a search tree, k-th smallest in a search tree | Limits from above, inorder |
| Number of islands, rotting oranges | BFS or DFS on a grid |
| Course schedule | Topological sort |
| Network delay time | Dijkstra |
| Meeting rooms, merge intervals | Sort by the start |
| Coin change, partition equal subset sum, unique paths | Dynamic programming |
| Permutations, combination sum, word search | Backtracking |

## Common mistakes

::: flow | Five minutes that save an hour.
a 0,0 box Read the limits
b 1,0 box Draw a small example
c 2,0 strong Write it
d 3,0 box Try the edge cases
e 4,0 box Say time and space
a > b
b > c
c > d
d > e
:::

### Forgetting the edge cases

::: cells | Try these before you say that you are finished.
empty = .
one item = 5
all equal = 5 5 5
negative = -3 -1 -2
largest = 2147483647*
:::

### Too slow for the input

The limits tell you which solution is wanted. A computer does about 100 million simple steps in a second in Java, and about 10 million in Python.

| n is at most | Allowed | Think of |
| 10 | O(n!) | All orders |
| 20 | O(2ⁿ) | All subsets |
| 400 | O(n³) | Three loops, Floyd-Warshall |
| 5,000 | O(n²) | Two loops, a table |
| 1,000,000 | O(n log n), O(n) | Sort, heap, hash table, window |
| Larger | O(log n), O(1) | Binary search, a formula |

### The wrong structure

::: cells | Search one million times among 100,000 items. The number of steps.
list = 100,000,000,000
set = 1,000,000*
:::

- Is it there? A set, not a list.
- The smallest, again and again? A heap, not sorting each time.
- How often? A map.
- In the order of arrival, or the last one first? A queue or a stack.

### A wrong base case

::: cells | fact(0) must be 1. If only 1 stops the recursion, fact(0) calls fact(-1), and it never ends.
wrong = 0 -1 -2 -3 …
right = 0* ; stop@0
:::

Ask two questions: when does it stop? Does each call come nearer to that point?

### One too many, one too few

::: cells | An array with 4 items has the indexes 0 to 3. Index 4 is outside.
index = 0 1 2 3 4~
a = 10 20 30 40* .~ ; last@3 error@4
:::

```python Python
a = [10, 20, 30, 40]
for i in range(1, len(a)):    # wrong: leaves out a[0]
    pass
for i in range(len(a)):       # right
    pass
print(a[1:3])                 # [20, 30], without a[3]
```

```java Java
void visitAll(int[] a) {
  // wrong: i <= a.length goes one too far
  for (int i = 0; i < a.length; i++)   // right
    System.out.println(a[i]);
}
```

### Duplicates

Two sum, subsets and combinations often give the same answer twice. Sort first, and skip an item that is equal to the one before it.

::: cells | Subsets of 1, 2, 2. At the same level, the second 2 is skipped.
a = 1 2* 2~ ; take@1 skip@2
:::

```python Python
def unique_subsets(a):
    a.sort()
    result = []

    def go(start, path):
        result.append(path)
        for i in range(start, len(a)):
            if i > start and a[i] == a[i - 1]:
                continue     # the same as before
            go(i + 1, path + [a[i]])

    go(0, [])
    return result
```

```java Java
void uniqueSubsets(int[] sorted, int start,
    Deque<Integer> path, List<List<Integer>> result) {
  result.add(List.copyOf(path));
  for (int i = start; i < sorted.length; i++) {
    if (i > start && sorted[i] == sorted[i - 1])
      continue;              // the same as before
    path.addLast(sorted[i]);
    uniqueSubsets(sorted, i + 1, path, result);
    path.removeLast();
  }
}
```

### In one table

| Mistake | Repair |
| Edge cases forgotten | Write down the tests first |
| Too slow | Work out the steps for the largest input |
| Wrong structure | Ask which question comes most often |
| Recursion never ends | Write the base case first |
| One too many | Walk through the loop with three items |
| Wrong index | Draw the array |
| The same answer twice | Sort, and compare with the one before |
| Number too large in Java | `long`, or `low + (high - low) / 2` |
| `==` for objects in Java | `equals` |
| A list as a default value in Python | `None`, and make the list inside |
