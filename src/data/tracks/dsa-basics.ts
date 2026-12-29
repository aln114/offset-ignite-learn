import { animation, code, easy, hard, heading, list, medium, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { dsaBasicsDetail } from "./detail/dsa-basics";

export const dsaBasics: Track = {
  id: "dsa-basics",
  title: "DSA 1: First steps",
  description: "Start from zero. What data structures and algorithms are, how to count steps, and the tools you need every day, in very simple words.",
  lessons: [
    {
      slug: "what-dsa-means",
      title: "What DSA means",
      summary: "See with a school bag and a phone book what a data structure is, what an algorithm is, and why people care.",
      level: "beginner",
      minutes: 6,
      body: [
        text("DSA stands for data structures and algorithms. The words are long, but you use both every day."),
        heading("A data structure is a way to keep things"),
        text("Think of your school bag. If you throw everything in, packing is quick, but finding your pencil takes forever. If each thing has its own pocket, packing takes a little longer, and finding is easy. Same things, different order. In a program, the bag is a data structure."),
        list(
          "An array is a row of lockers with numbers on them.",
          "A stack is a pile of plates. You take the top one first.",
          "A queue is the line at the ice cream shop. Whoever came first is served first.",
          "A hash map is a coat check. You show your ticket and get your coat at once.",
          "A tree is a family tree. A graph is a map of cities and roads.",
        ),
        heading("An algorithm is a recipe"),
        text("A recipe for tea has clear steps in a clear order, and it ends. An algorithm is the same for a computer: clear steps that turn something you have into something you want."),
        text("Imagine a thick paper phone book, and you look for \"Mehta\". You could read from page one. Or you open the book in the middle. The page says \"P\"? Then Mehta is before it, and you can forget the whole second half. Open the middle of the first half, and so on."),
        code("A phone book with 1,000 pages", `
page by page        up to 1,000 looks
always the middle   10 looks, because 1000 -> 500 -> 250 -> 125 -> 63 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1`),
        text("Both ways find the name. One is a hundred times faster. That is why people learn algorithms."),
        heading("How to learn it here"),
        steps(
          "Read one lesson. Draw the example on paper, with boxes and arrows.",
          "Close the lesson and write the code from memory. It will not work at first. That is normal.",
          "Solve two or three practice problems from the end of the lesson.",
          "Stuck for 30 minutes? Read a solution, understand it, and write it yourself the next day.",
        ),
        note("Nobody is born with this. It is like learning to ride a bicycle: reading about it helps a little, falling and trying again helps a lot."),
      ],
      check: {
        question: "Why is opening the phone book in the middle so fast?",
        options: ["The names are written in larger letters", "Each look throws away half of the pages that are left", "The computer reads two pages at once", "It guesses the right page"],
        answer: 1,
        why: "The book is sorted, so one look tells you which half you can forget. After ten looks, one page is left.",
      },
    },
    {
      slug: "counting-steps",
      title: "Counting steps with Big O",
      summary: "Learn to say how slow or fast a program is without a stopwatch, by asking how the work grows.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Is your program fast? You could use a stopwatch. But a new computer is faster than an old one, so the time tells you little about the program itself. It is better to count steps, and to ask one question: if there are twice as many things, how much more work is it?"),
        heading("Four helpers at a school party"),
        list(
          "Switch on the light. It is one step, whether 10 or 1,000 guests come. We write O(1).",
          "Give each guest a cup. Twice as many guests, twice as many cups. We write O(n), where n is the number of guests.",
          "Every guest shakes hands with every other guest. Twice as many guests, four times as many handshakes. We write O(n²).",
          "Find a name in the sorted guest list by always opening the middle. Twice as many guests, one more look. We write O(log n).",
        ),
        heading("What it looks like in code"),
        code("Steps.java", `
static int first(int[] numbers) {            // O(1): one step
    return numbers[0];
}

static int sum(int[] numbers) {              // O(n): one step for each number
    int total = 0;
    for (int number : numbers) total += number;
    return total;
}

static boolean hasTwins(int[] numbers) {     // O(n²): each number with each later one
    for (int i = 0; i < numbers.length; i++) {
        for (int j = i + 1; j < numbers.length; j++) {
            if (numbers[i] == numbers[j]) return true;
        }
    }
    return false;
}`),
        heading("Why it matters"),
        code("Steps for different sizes", `
n            log n     n            n log n        n²
10           3         10           33             100
1,000        10        1,000        10,000         1,000,000
1,000,000    20        1,000,000    20,000,000     1,000,000,000,000`),
        text("A computer does very roughly a hundred million simple steps per second. A million steps are done before you blink. The number at the bottom right would take hours."),
        heading("Two simple rules"),
        list(
          "Forget small helpers. Two loops one after the other are 2n steps, and we still write O(n).",
          "Only the biggest part counts. n² + n is O(n²), because for large n the rest hardly matters.",
        ),
        heading("Memory counts too"),
        text("The same letters describe extra memory. If you copy the whole list, that is O(n) memory. If you only use two or three variables, it is O(1)."),
        note("A problem usually tells you how large n can be. Up to about 1,000, O(n²) is fine. With 100,000, you need O(n log n) or O(n). This hint often shows you which idea to look for."),
      ],
      check: {
        question: "A program compares every pupil with every other pupil. The school becomes twice as big. How much more work is it?",
        options: ["The same", "Twice as much", "Four times as much", "One step more"],
        answer: 2,
        why: "Twice as many pupils, and each has twice as many partners. Two times two is four. That is O(n²).",
      },
    },
    {
      slug: "number-puzzles",
      title: "Loops and number puzzles",
      summary: "Warm up with digits, common divisors and prime numbers, and see how one small thought saves most of the work.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Before we use big tools, let us play with numbers. You need only loops, division, and the remainder."),
        text("The remainder is what is left after sharing. Share 17 sweets among 5 children: each gets 3, and 2 are left. In Java, `17 / 5` is 3 and `17 % 5` is 2."),
        heading("Taking a number apart"),
        text("Divide by ten, and the remainder is the last digit. What is left is the number without that digit. Repeat until nothing is left."),
        code("Digits.java", `
static int reverse(int number) {
    int result = 0;
    while (number > 0) {
        int digit = number % 10;          // 472 -> 2
        result = result * 10 + digit;     // put it at the end
        number /= 10;                     // 472 -> 47
    }
    return result;
}`),
        code("472, step by step", `
number   digit   result
472      2       2
47       7       27
4        4       274
0                done`),
        text("If a number is the same after turning it round, such as 1221, it is a palindrome. For very large numbers, `result` can become too big for an `int`. Then use `long`."),
        heading("The largest square tile"),
        text("A floor is 48 by 18. What is the largest square tile that fits without cutting? You look for the greatest common divisor. You could try all sizes. More than two thousand years ago, Euclid had a better idea: replace the larger number by the remainder, again and again."),
        code("Gcd.java", `
static int gcd(int a, int b) {
    while (b != 0) {
        int rest = a % b;     // 48 % 18 = 12, then 18 % 12 = 6, then 12 % 6 = 0
        a = b;
        b = rest;
    }
    return a;                 // 6
}`),
        text("Why does it work? A tile that fits 48 and 18 also fits what is left when you take 18 out of 48 as often as possible. So nothing is lost, and the numbers shrink very quickly."),
        heading("Prime numbers"),
        text("A prime number can only be divided by 1 and itself. To test 97, must you try all numbers up to 96? No. Divisors come in pairs: 36 is 4 times 9. One of the two is never larger than the square root. So it is enough to try up to there."),
        code("Prime.java", `
static boolean isPrime(int number) {
    if (number < 2) return false;
    for (int i = 2; (long) i * i <= number; i++) {
        if (number % i == 0) return false;
    }
    return true;
}`),
        text("For a number near a million, that is 1,000 steps instead of a million. This is the spirit of algorithms: not a faster computer, but one good thought."),
        note("Always try the small and strange cases: 0, 1, 2, a negative number, and the largest number. Most mistakes live there."),
      ],
      check: {
        question: "You test whether 101 is prime. Up to which number do you need to try divisors?",
        options: ["10", "50", "100", "101"],
        answer: 0,
        why: "10 times 10 is 100, and 11 times 11 is already more than 101. If there were a larger divisor, its partner would be 10 or smaller.",
      },
      practice: [...easy(["palindrome-number", "Palindrome Number"], ["count-the-digits-that-divide-a-number", "Count the Digits That Divide a Number"], ["fizz-buzz", "Fizz Buzz"], ["find-greatest-common-divisor-of-array", "Find Greatest Common Divisor of Array"]), ...medium(["reverse-integer", "Reverse Integer"], ["count-primes", "Count Primes"])],
    },
    {
      slug: "recursion",
      title: "Recursion: a function that asks itself",
      summary: "Understand recursion with nested dolls, learn its two rules, and see what the computer remembers.",
      level: "beginner",
      minutes: 9,
      body: [
        text("You stand in a long line and want to know your place. You cannot see the front. So you ask the person ahead, \"What is your number?\" They do not know either, so they ask the person ahead of them. At last the first one says, \"I am number 1.\" The answer comes back: 2, 3, 4, and so on, until it reaches you."),
        text("That is recursion. A function solves a problem by asking itself the same question about something a little smaller."),
        heading("Two rules"),
        list(
          "There must be a smallest case with a direct answer. \"I am number 1.\" It is called the base case.",
          "Each question must be smaller than the one before, so that you really arrive there.",
        ),
        text("If you forget the first rule, the asking never ends. Java stops with a `StackOverflowError`."),
        animation("recursion"),
        code("Sum.java", `
static int sumUpTo(int n) {
    if (n == 0) return 0;              // smallest case
    return n + sumUpTo(n - 1);         // a little smaller
}`),
        code("What happens for 3", `
sumUpTo(3) = 3 + sumUpTo(2)
                 2 + sumUpTo(1)
                     1 + sumUpTo(0)
                         0
                     1
                 3
             6`),
        heading("Trust it"),
        text("Do not follow every call in your head. That makes you dizzy. Say instead, \"Suppose the function already works for smaller things. What do I have to add?\" For the sum, it is only `n +`."),
        code("Palindrome.java", `
static boolean isPalindrome(String word, int left, int right) {
    if (left >= right) return true;
    if (word.charAt(left) != word.charAt(right)) return false;
    return isPalindrome(word, left + 1, right - 1);
}`),
        text("\"racecar\" is a palindrome if the first and last letter are equal, and if the part in the middle is one too."),
        heading("When it asks twice"),
        text("Fibonacci numbers begin with 0 and 1, and each next one is the sum of the two before it."),
        code("Fibonacci.java", `
static long slow(int n) {
    if (n < 2) return n;
    return slow(n - 1) + slow(n - 2);
}

static long quick(int n) {
    long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        long next = a + b;
        a = b;
        b = next;
    }
    return a;
}`),
        text("The first one looks nice, but each call makes two new ones. For n = 50 that is billions of calls, because it calculates the same numbers again and again. The second one needs 50 steps. Remember this. Dynamic programming, which comes later, is made of this one observation."),
        note("Every open question needs a little memory, like a pile of notes saying \"I am still waiting\". So recursion that goes n deep uses O(n) memory."),
      ],
      check: {
        question: "What happens if a recursive function has no base case?",
        options: ["It returns 0", "It keeps calling itself until the memory for calls is full", "Java adds one", "It runs once"],
        answer: 1,
        why: "Nobody ever gives a direct answer, so the questions pile up until Java throws a StackOverflowError.",
      },
      practice: [...easy(["fibonacci-number", "Fibonacci Number"], ["power-of-two", "Power of Two"], ["reverse-string", "Reverse String"]), ...medium(["powx-n", "Pow(x, n)"])],
    },
    {
      slug: "arrays",
      title: "Arrays: a row of lockers",
      summary: "Find, change, move and remove things in an array, and do it in one walk without a second array.",
      level: "beginner",
      minutes: 9,
      body: [
        text("An array is a row of lockers in a school hallway. Each has a number, starting at 0. If you know the number, you can go straight to it. That is one step, no matter how long the row is."),
        code("Five lockers", `
number    0    1    2    3    4
inside    7    3    9    3    5`),
        heading("What is quick, and what is slow?"),
        list(
          "Open locker 3: O(1).",
          "Find out where the 9 is: O(n), because you may have to open all of them.",
          "Put something in at the front: O(n), because everybody has to move one locker to the right.",
        ),
        text("An `ArrayList` in Java is an array that gets a larger row when it is full. Adding at the end is quick nearly every time."),
        heading("One walk is enough"),
        text("Find the largest and the second largest number. You could sort first. But one walk is enough if you remember two things."),
        code("SecondLargest.java", `
static int secondLargest(int[] numbers) {
    int largest = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
    for (int number : numbers) {
        if (number > largest) {
            second = largest;          // the old winner is now second
            largest = number;
        } else if (number > second && number < largest) {
            second = number;
        }
    }
    return second;                     // MIN_VALUE means that there is none
}`),
        heading("A reader and a writer"),
        text("Move all zeros to the end and keep the order of the others. Use two fingers. The reader looks at every locker. The writer stands on the place where the next good number goes."),
        code("MoveZeros.java", `
static void moveZeros(int[] numbers) {
    int write = 0;
    for (int read = 0; read < numbers.length; read++) {
        if (numbers[read] != 0) {
            int help = numbers[write];
            numbers[write] = numbers[read];
            numbers[read] = help;
            write++;
        }
    }
}`),
        code("0 4 0 7", `
read 0: zero, go on              0 4 0 7
read 1: 4, swap with place 0     4 0 0 7
read 2: zero, go on              4 0 0 7
read 3: 7, swap with place 1     4 7 0 0`),
        text("You will meet this trick many times. It also removes duplicates from a sorted array, or all copies of one value."),
        heading("Turning the row"),
        text("Move everything k places to the right, and what falls off comes back at the front. There is a lovely trick: reverse the whole row, then reverse the first k, then the rest."),
        code("Rotate.java", `
static void rotate(int[] numbers, int k) {
    k %= numbers.length;                         // a full turn changes nothing
    reverse(numbers, 0, numbers.length - 1);     // 1 2 3 4 5 -> 5 4 3 2 1
    reverse(numbers, 0, k - 1);                  // k = 2     -> 4 5 3 2 1
    reverse(numbers, k, numbers.length - 1);     //           -> 4 5 1 2 3
}

static void reverse(int[] numbers, int from, int to) {
    while (from < to) {
        int help = numbers[from];
        numbers[from++] = numbers[to];
        numbers[to--] = help;
    }
}`),
        note("The last locker has the number length minus 1. If you open number `length`, Java throws an `ArrayIndexOutOfBoundsException`. It is the most common mistake with arrays, so check the first and the last round of every loop."),
      ],
      check: {
        question: "Why is it slow to put a new value at the front of an array?",
        options: ["The front locker is locked", "All other values have to move one place", "Java sorts the array each time", "The array must be read backwards"],
        answer: 1,
        why: "Lockers cannot be squeezed in. Everything moves one place to the right, which is n steps.",
      },
      practice: [...easy(["move-zeroes", "Move Zeroes"], ["remove-duplicates-from-sorted-array", "Remove Duplicates from Sorted Array"], ["max-consecutive-ones", "Max Consecutive Ones"], ["check-if-array-is-sorted-and-rotated", "Check if Array Is Sorted and Rotated"], ["plus-one", "Plus One"]), ...medium(["rotate-array", "Rotate Array"])],
    },
    ...dsaBasicsDetail,
    {
      slug: "strings",
      title: "Strings: a chain of letters",
      summary: "Count letters, compare words, and build text without making the computer copy everything again and again.",
      level: "beginner",
      minutes: 8,
      body: [
        text("A string is a row of letters, like beads on a thread. You can ask for the bead at a place with `word.charAt(2)`. But in Java you cannot change a bead. If you want another word, you make a new thread."),
        heading("Why that matters"),
        code("Building.java", `
static String slowJoin(String[] words) {
    String result = "";
    for (String word : words) result += word;      // copies everything, each time
    return result;
}

static String join(String[] words) {
    StringBuilder result = new StringBuilder();
    for (String word : words) result.append(word); // adds at the end
    return result.toString();
}`),
        text("The first one writes the whole letter again to add one word. The second one has a notepad and keeps writing. In a loop, always use a `StringBuilder`."),
        heading("Counting letters"),
        text("Can you make \"listen\" from the letters of \"silent\"? Such words are called anagrams. You could sort both. Or you count: put a stone into a cup for each letter of the first word, and take one out for each letter of the second. If all cups are empty at the end, the letters are the same."),
        code("Anagram.java", `
static boolean isAnagram(String a, String b) {
    if (a.length() != b.length()) return false;
    int[] cups = new int[26];
    for (int i = 0; i < a.length(); i++) {
        cups[a.charAt(i) - 'a']++;        // 'a' is cup 0, 'b' is cup 1
        cups[b.charAt(i) - 'a']--;
    }
    for (int stones : cups) {
        if (stones != 0) return false;
    }
    return true;
}`),
        text("Letters are numbers inside the computer, one after the other. So `'c' - 'a'` is 2. This works for the small letters a to z. For all other signs, use a hash map."),
        heading("Two words that wear the same coat"),
        text("\"egg\" and \"add\" have the same pattern: one letter, then another letter twice. \"foo\" and \"bar\" do not. Write down for each letter where you saw it last, and compare the places."),
        code("SamePattern.java", `
static boolean samePattern(String a, String b) {
    if (a.length() != b.length()) return false;
    int[] lastA = new int[128], lastB = new int[128];
    for (int i = 0; i < a.length(); i++) {
        if (lastA[a.charAt(i)] != lastB[b.charAt(i)]) return false;
        lastA[a.charAt(i)] = i + 1;
        lastB[b.charAt(i)] = i + 1;
    }
    return true;
}`),
        heading("Turning the words round"),
        code("ReverseWords.java", `
static String reverseWords(String sentence) {
    String[] words = sentence.strip().split("\\\\s+");
    StringBuilder result = new StringBuilder();
    for (int i = words.length - 1; i >= 0; i--) {
        result.append(words[i]);
        if (i > 0) result.append(' ');
    }
    return result.toString();
}`),
        note("Compare words with `equals`, never with `==`. The sign `==` asks whether it is the same thread, not whether it has the same beads."),
      ],
      check: {
        question: "Why should you use a StringBuilder in a loop?",
        options: ["It sorts the letters", "A String cannot be changed, so `+=` copies the whole text each time", "Strings are limited to 100 letters", "It uses no memory"],
        answer: 1,
        why: "Each `+=` makes a new string and copies all old letters. A StringBuilder adds at the end.",
      },
      practice: [...easy(["valid-anagram", "Valid Anagram"], ["isomorphic-strings", "Isomorphic Strings"], ["longest-common-prefix", "Longest Common Prefix"], ["roman-to-integer", "Roman to Integer"], ["largest-odd-number-in-string", "Largest Odd Number in String"]), ...medium(["reverse-words-in-a-string", "Reverse Words in a String"], ["string-to-integer-atoi", "String to Integer (atoi)"], ["sort-characters-by-frequency", "Sort Characters By Frequency"])],
    },
    {
      slug: "simple-sorting",
      title: "Three simple ways to sort",
      summary: "Sort playing cards by selecting, bubbling and inserting, and find out when the simplest way is good enough.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Put the children of your class in a line, from small to tall. How would you do it? There are three simple ways, and children invent all of them by themselves."),
        heading("Selection: look for the smallest"),
        text("Look for the smallest child and put them first. Look for the smallest of the rest and put them second. Go on until nobody is left."),
        heading("Bubble: neighbours swap"),
        text("Walk along the line. If two neighbours stand the wrong way round, they swap. After one walk, the tallest is at the end, like a bubble that rises. Repeat with the rest. If nobody swapped during a walk, you are done."),
        heading("Insertion: like cards in your hand"),
        text("You hold sorted cards in your hand and pick up a new one. Move it to the left, past all larger cards, until it fits. Most people do this without thinking."),
        animation("insertion-sort"),
        code("SimpleSorts.java", `
static void selection(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        int smallest = i;
        for (int j = i + 1; j < a.length; j++) {
            if (a[j] < a[smallest]) smallest = j;
        }
        swap(a, i, smallest);
    }
}

static void bubble(int[] a) {
    for (int end = a.length - 1; end > 0; end--) {
        boolean swapped = false;
        for (int i = 0; i < end; i++) {
            if (a[i] > a[i + 1]) { swap(a, i, i + 1); swapped = true; }
        }
        if (!swapped) return;          // already in order
    }
}

static void insertion(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int card = a[i], j = i - 1;
        while (j >= 0 && a[j] > card) {
            a[j + 1] = a[j];           // larger card moves right
            j--;
        }
        a[j + 1] = card;
    }
}

static void swap(int[] a, int i, int j) {
    int help = a[i]; a[i] = a[j]; a[j] = help;
}`),
        code("Insertion with 5 2 4 1", `
5 | 2 4 1      take 2, put it before 5
2 5 | 4 1      take 4, put it between
2 4 5 | 1      take 1, put it first
1 2 4 5`),
        heading("How slow are they?"),
        text("For each child you look at up to all the others. That is O(n²). With 30 children, nobody notices. With a million, you wait for a very long time."),
        text("But if the line is almost in order, insertion sort needs only a few steps for each child, close to O(n). Real sorting programs use it for small pieces."),
        note("A sort is called stable if equal things keep their order. Sort a list by name first and then by class with a stable sort, and the names stay in order inside each class. Insertion and bubble sort are stable. Selection sort, written like this, is not."),
      ],
      check: {
        question: "A list is already almost sorted. Which of the three is the best choice?",
        options: ["Selection sort", "Insertion sort", "All are equally fast", "None of them works"],
        answer: 1,
        why: "Each card moves only a few places. Selection sort looks at everything again, even if the list is already in order.",
      },
      practice: [...medium(["sort-an-array", "Sort an Array"], ["sort-colors", "Sort Colors"]), ...easy(["height-checker", "Height Checker"])],
    },
    {
      slug: "fast-sorting",
      title: "Fast sorting: split and win",
      summary: "Sort a million numbers quickly with merge sort and quick sort, which both cut the work into smaller parts.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("You have a big pile of exam papers to sort by name. Ask two friends to sort half each. When they are done, putting two sorted piles together is easy. And your friends? They ask two friends as well. This is called divide and conquer."),
        heading("Merge sort"),
        text("Cut in half until each pile has one sheet. One sheet is always sorted. Then put the piles together: look at the two top sheets, take the smaller one, and repeat."),
        animation("merge-sort"),
        code("MergeSort.java", `
static void mergeSort(int[] a, int from, int to) {     // to is not included
    if (to - from < 2) return;
    int middle = (from + to) >>> 1;
    mergeSort(a, from, middle);
    mergeSort(a, middle, to);
    merge(a, from, middle, to);
}

static void merge(int[] a, int from, int middle, int to) {
    int[] sorted = new int[to - from];
    int left = from, right = middle;
    for (int i = 0; i < sorted.length; i++) {
        boolean takeLeft = right == to || (left < middle && a[left] <= a[right]);
        sorted[i] = takeLeft ? a[left++] : a[right++];
    }
    System.arraycopy(sorted, 0, a, from, sorted.length);
}`),
        code("The cutting and the putting together", `
        7 2 9 4
     7 2       9 4
    7   2     9   4        cut:  log n levels
     2 7       4 9
        2 4 7 9            join: n steps on each level`),
        text("There are log n levels, and each needs n steps. So it is O(n log n). For a million numbers that is about 20 million steps instead of a million times a million. The price is a second array."),
        heading("Quick sort"),
        text("Choose one child as the measure, the pivot. All smaller ones go to the left, all others to the right. Now the pivot stands in its final place. Do the same with both groups."),
        code("QuickSort.java", `
static void quickSort(int[] a, int low, int high) {
    if (low >= high) return;
    int random = low + (int) (Math.random() * (high - low + 1));
    swap(a, random, high);                  // the pivot waits at the end
    int border = low;
    for (int i = low; i < high; i++) {
        if (a[i] < a[high]) swap(a, i, border++);
    }
    swap(a, border, high);                  // the pivot moves to its place
    quickSort(a, low, border - 1);
    quickSort(a, border + 1, high);
}

static void swap(int[] a, int i, int j) {
    int help = a[i]; a[i] = a[j]; a[j] = help;
}`),
        text("On average, this is O(n log n) too, and it needs no second array. If the pivot is always the smallest, one group is empty and it becomes O(n²). A random pivot makes such bad luck very unlikely. Many equal numbers are bad as well for this version. Then make three groups: smaller, equal, larger."),
        heading("What do you use at work?"),
        text("`Arrays.sort` for numbers and `Collections.sort` or `list.sort` for objects. They are fast and tested. But interviewers like to ask how sorting works, and the idea of splitting returns in many other problems."),
        code("Sorting objects", `
people.sort(Comparator.comparing(Person::age).thenComparing(Person::name));`),
        note("Often sorting is not the task but the key to it. Once things are in order, duplicates stand side by side, and close values are neighbours."),
      ],
      check: {
        question: "Why is merge sort O(n log n)?",
        options: ["It uses two processors", "There are about log n levels of halving, with n steps on each", "It looks at each number once", "It guesses the order"],
        answer: 1,
        why: "Halving a million takes about 20 rounds, and joining all piles of one round touches each number once.",
      },
      practice: [...easy(["merge-sorted-array", "Merge Sorted Array"]), ...medium(["sort-an-array", "Sort an Array"], ["largest-number", "Largest Number"]), ...hard(["reverse-pairs", "Reverse Pairs"], ["count-of-smaller-numbers-after-self", "Count of Smaller Numbers After Self"])],
    },
    {
      slug: "hashing",
      title: "Hashing: find it at once",
      summary: "Use the coat check idea to find, count and group things in one step each, and solve famous problems in one walk.",
      level: "beginner",
      minutes: 9,
      body: [
        text("At the theatre you give away your coat and get ticket 57. After the show, nobody searches through all coats. They go straight to hook 57."),
        text("A hash map does the same. It turns the key, for example a name, into a number, and that number says which hook to use. Finding, adding and removing take about one step, however many coats there are."),
        list(
          "A `HashSet` answers, \"Have I seen this before?\"",
          "A `HashMap` answers, \"What belongs to this?\" For example, how many times, or at which place.",
        ),
        heading("Counting"),
        code("Majority.java", `
static Map<String, Integer> count(List<String> votes) {
    Map<String, Integer> counts = new HashMap<>();
    for (String name : votes) counts.merge(name, 1, Integer::sum);
    return counts;
}`),
        text("`merge` means: if the name is new, write 1. If not, add 1."),
        heading("Grouping"),
        text("Put all anagrams together: \"eat\", \"tea\" and \"ate\" belong to one group. They need the same key. If you sort the letters, each becomes \"aet\". That is the hook where all three hang."),
        code("GroupAnagrams.java", `
static Collection<List<String>> group(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String word : words) {
        char[] letters = word.toCharArray();
        Arrays.sort(letters);
        groups.computeIfAbsent(new String(letters), key -> new ArrayList<>()).add(word);
    }
    return groups.values();
}`),
        heading("The longest staircase"),
        text("You have the numbers 100, 4, 200, 1, 3, 2. What is the longest run without a gap? It is 1, 2, 3, 4. You could sort. With a set you need only one walk."),
        code("LongestRun.java", `
static int longestRun(int[] numbers) {
    Set<Integer> all = new HashSet<>();
    for (int number : numbers) all.add(number);
    int best = 0;
    for (int number : all) {
        if (all.contains(number - 1)) continue;   // not the lowest step
        int end = number;
        while (all.contains(end + 1)) end++;
        best = Math.max(best, end - number + 1);
    }
    return best;
}`),
        text("There is a loop inside a loop, so is it O(n²)? No. We only climb if we stand on the lowest step. Each number is visited at most twice, so it is O(n)."),
        heading("The price"),
        list(
          "It needs memory for all the hooks.",
          "It has no order. If you need sorted keys, use a `TreeMap`, where each action takes O(log n).",
          "Sometimes two coats get the same hook. That is called a collision. Java handles it, and it is rarely slow.",
        ),
        note("When your solution has a second loop that only searches for something, ask: could I have remembered it? A hash map often removes that loop."),
      ],
      check: {
        question: "Your program looks through the whole list again and again to see whether a number appeared before. What helps most?",
        options: ["Sorting after each step", "A HashSet with the numbers seen so far", "A longer array", "Recursion"],
        answer: 1,
        why: "The set answers the question in about one step, so the inner loop disappears.",
      },
      practice: [...easy(["contains-duplicate", "Contains Duplicate"], ["two-sum", "Two Sum"], ["majority-element", "Majority Element"]), ...medium(["group-anagrams", "Group Anagrams"], ["longest-consecutive-sequence", "Longest Consecutive Sequence"], ["top-k-frequent-elements", "Top K Frequent Elements"], ["valid-sudoku", "Valid Sudoku"], ["encode-and-decode-strings", "Encode and Decode Strings"])],
    },
  ],
  questions: [
    { id: "dsab-1", question: "What does O(n) mean, in words a child would understand?", answer: ["If there are twice as many things, the work is about twice as much. Like giving a cup to each guest.", "It does not tell you the time in seconds. It tells you how the work grows, which is why it is useful for comparing ideas on any computer."], followUp: "Can an O(n²) program be faster than an O(n) program?" },
    { id: "dsab-2", question: "Array or linked list: when do you choose which?", answer: ["An array gives you any place in one step and is kind to the processor, because neighbours lie next to each other in memory. Adding or removing in the middle means moving the rest.", "A linked list adds and removes in one step if you already stand at the place, but has to walk to get there. In practice an `ArrayList` is nearly always the better default."], followUp: "What does an ArrayList do when it is full?" },
    { id: "dsab-3", question: "How does a hash map find a value so quickly?", answer: ["It calculates a number from the key and uses it to choose a place in an array. It does not have to search, it goes there directly.", "If several keys land in the same place, they are kept there together and compared with `equals`. The map grows when it gets too full, so that these groups stay small."], followUp: "What happens if every key returns the same hash code?" },
    { id: "dsab-4", question: "When would you choose merge sort, and when quick sort?", answer: ["Merge sort always takes O(n log n) and keeps equal items in their order, but needs a second array. It also works well for linked lists and for data that does not fit in memory.", "Quick sort works in place and is usually faster for arrays, but bad pivots make it O(n²). A random pivot protects you in practice."], followUp: "Which one does Java use for objects, and why?" },
    { id: "dsab-5", question: "How do you explain recursion, and when do you avoid it?", answer: ["A function solves a small part and asks itself for the rest, until the rest is so small that the answer is known. It needs a base case and must get smaller each time.", "Avoid it when it can go very deep, because every waiting call uses memory. A loop or your own stack does the same work safely."], followUp: "Turn a recursive sum over a list into a loop." },
  ],
};
