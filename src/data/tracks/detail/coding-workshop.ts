import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const codingWorkshopLessons: Lesson[] = [
  {
    slug: "how-hiring-works",
    title: "What happens behind the door",
    summary: "See the usual stages of hiring in tech companies, who decides, and how to write a CV that survives the first twenty seconds.",
    level: "beginner",
    minutes: 11,
    body: [
      text("An interview feels like a black box: you go in, you are asked things, and days later there is an answer. It is easier to stay calm when you know what goes on inside."),
      heading("The usual stages"),
      steps(
        "A person or a program reads your application. Often it gets less than half a minute.",
        "A recruiter calls. They check the basics: what you do, what you look for, when you could start, what you want to earn.",
        "A technical talk by phone or video, about 45 minutes, with one coding task in a shared editor.",
        "The main round: three to six talks of 45 to 60 minutes, on one day or spread over a week. Usually coding, design, and questions about your work.",
        "The interviewers write down what they saw, meet, and decide.",
        "The offer, and the talk about money.",
      ),
      heading("Who decides?"),
      text("Companies differ here, and it changes how you should behave."),
      list(
        "The team decides. You meet your future colleagues and your boss. Ask about the product and the daily work, and show that you know what they build.",
        "A committee decides. People who never met you read the notes of the interviewers. So say your thoughts aloud: what is not said cannot be written down.",
        "One guest has a strong voice. A trained interviewer from another team makes sure that the level stays the same everywhere. One talk may feel harder than the others. That is normal.",
        "The boss of the boss comes last. If you suddenly meet somebody important in the evening, the day probably went well.",
      ),
      text("Interviewers often may not share their opinion before all have written theirs. So each talk is a new beginning. A bad first hour is not carried into the second."),
      note("Nobody needs a perfect day. Interviewers compare you with other candidates, not with a perfect one. If a task was hard for you, it was probably hard for the others."),
      heading("Rules change, so ask"),
      text("In 2026, some large companies let candidates use an AI assistant in certain rounds, and others forbid it strictly. Some brought back talks on site. Some hand you existing code and ask you to understand and repair it."),
      text("Do not guess. Ask your recruiter:"),
      list(
        "How many talks, how long, and what is each about?",
        "Which languages may I use, and in which editor? Can I run the code?",
        "Is an AI assistant allowed, and if so, in which round?",
        "What do people like me often underestimate?",
      ),
      text("Recruiters want you to do well. A good candidate makes their work easier. Where an assistant is allowed, you are judged by how you check its answers, not by how fast you copy them. Where it is forbidden, using it secretly ends the process."),
      heading("The CV"),
      text("The reader has two questions: can this person think, and can this person build things? Leave out what answers neither."),
      list(
        "One page if you have less than ten years of work behind you.",
        "For each job, two to four lines about what you achieved. Not about what you were responsible for.",
        "Two to four projects with their purpose, the technology, and your part in it. Projects that nobody asked you to do count double.",
        "Languages with a level: \"Java (daily work), Python (small tools), C (at university)\". Everything on the page may be asked.",
        "No typing errors. Let somebody else read it, best a person who speaks the language from birth.",
        "Rules about personal data differ by country. For the US and the UK, leave out age, photo, family and nationality. Say if you need a work permit.",
      ),
      code("The same work, twice", `
weak    Responsible for the search page.
strong  Cut the time of the search page from 4 s to 0.6 s by adding
        an index and a small cache. Complaints fell by two thirds.`),
      text("The pattern: what became better, by how much, and what you did for it. If you have no number, say how you know: \"is still used by the whole team\"."),
      heading("No answer yet?"),
      text("Silence means nothing. People are ill, on holiday, or two more candidates come on Thursday. After a week, write a short friendly mail. A no is usually not for ever, either: most companies let you try again after six to twelve months."),
    ],
    check: {
      question: "You had a bad first talk, and four more follow today. What is wise?",
      options: ["Go home, it is over", "Apologise at the beginning of each following talk", "Start fresh, because the next interviewer usually does not know about it", "Ask the next interviewer what the first one said"],
      answer: 2,
      why: "Most companies keep the opinions apart until all are written. Each talk is a new chance.",
    },
  },
  {
    slug: "stories-you-can-tell",
    title: "Stories you can tell",
    summary: "Prepare answers about your own work with a small table, tell them in four parts, and ask good questions back.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Many people practise algorithms for weeks and then stammer at \"Tell me about your last project\". These questions are the easy part, because you know the answers. You only have to find them in time."),
      heading("The story table"),
      text("Write your three or four most important projects at the top, and the usual questions at the side. Put two or three keywords in each field."),
      code("An example with keywords", `
                  ticket shop            school timetable       night job at the bank
hardest part      two buyers, one seat   teachers part time     file of 40 GB
worst bug         clock change in March  empty Friday           lost comma
I learned         test with real load    ask users early        restart must be safe
argument          Lena: rewrite or not   parents' wishes        when to stop at night
proud of          no double sale since   still in use           2 hours instead of 9`),
      text("With this table, \"Tell me about a conflict\" is a glance and no search. In a phone or video talk it may lie next to you. Fill at least: a hard problem, a mistake of yours, a conflict, something you led, something you would do differently."),
      heading("Four parts"),
      steps(
        "Situation: where were you, and what was at stake? Two sentences.",
        "Task: what was your part?",
        "Action: what did you do, step by step? This is the longest part.",
        "Result: what came out, best with a number, and what did you learn?",
      ),
      code("Two minutes, not ten", `
S  In our shop, two people could buy the same seat, about once a week.
T  I was the youngest in the team and got the bug.
A  I wrote a test with 200 buyers for one seat, and it failed at once.
   Lena wanted to rewrite the module. I proposed to lock only the seat,
   showed both ways with times, and we took the small one.
R  Not one double sale since. I learned to make a bug repeatable first.`),
      text("Say \"I\" for what you did and \"we\" for what the team did. Interviewers cannot give points to \"we\"."),
      heading("Concrete, not loud"),
      text("\"I did nearly everything there\" sounds vain, and it says nothing. \"I built the payment part, about a third of the code\" sounds modest and is much stronger. Give facts, and let the listener judge."),
      text("Do not drown people in details either. Tell the main idea in a few sentences and offer more: \"I can go into the locking if you like.\""),
      heading("Difficult questions"),
      list(
        "\"Your greatest weakness?\" Give a real one, and what you do about it. \"I forget the time when I search for a bug. Now I set a clock, and after an hour I ask somebody.\" \"I work too hard\" is no answer, and everybody knows it.",
        "\"What was hardest?\" Not \"so many new tools\". That sounds as if nothing was hard. Name a problem that you had to think about.",
        "\"Why us?\" Name something real: a product you use, a talk by one of their engineers, a problem you would like to work on. Then say how it fits you.",
        "\"Why do you leave?\" Look ahead: what do you want to learn or do? Never speak badly about people. The listener imagines what you will say about them.",
      ),
      heading("Your questions to them"),
      text("The end is yours. No questions sounds like no interest. Prepare six, because some will be answered on the way."),
      list(
        "To learn what you want to know: \"How much of your day is coding? What does the way from an idea to production look like? Who is called at night?\"",
        "To show what you know: \"You use messages between the services. How do you handle one that arrives twice?\"",
        "To show curiosity: \"What did you learn here that you did not expect?\"",
      ),
      text("Leave holidays and money for the recruiter."),
      heading("What the other side fears"),
      text("Behind most questions stands a simple one: do I want to work with this person every day? Four kinds of candidates fail although they can code."),
      list(
        "The one who knows everything better and wants to replace every tool of the team.",
        "The one who answers with yes and no, so that nobody can see how they think.",
        "The one who only asks what they will get, and when they may go home.",
        "The one who needs exact orders for each step.",
      ),
      text("You do not have to play a role. Be friendly, be on time, listen to the question, and admit what you do not know."),
    ],
    check: {
      question: "\"Tell me about a conflict in your team.\" Which beginning is best?",
      options: ["\"I never have conflicts.\"", "\"My colleague was simply incompetent.\"", "\"We disagreed about rewriting a module. I measured both ways, and we decided with the numbers.\"", "\"We had one, but I would rather not say anything about it.\""],
      answer: 2,
      why: "It is concrete, shows what you did, is fair to the other person, and has a result.",
    },
  },
  {
    slug: "from-question-to-code",
    title: "From the question to the code",
    summary: "Use five steps for each coding task, and five ways to find an idea when none comes by itself.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A coding task is not a test of memory. The other person wants to see how you go from an unclear wish to working code. So make the way visible."),
      heading("Five steps"),
      steps(
        "Ask. Tasks are unclear on purpose.",
        "Find an idea, beginning with the simplest one, and say what it costs.",
        "Sketch it in a few lines of half-code. Say that it is a sketch and that real code will follow.",
        "Write the code, calmly.",
        "Test it by hand and repair what you find.",
      ),
      heading("Step one can change everything"),
      text("\"Sort a list.\" Is it an array? Of what? \"Whole numbers.\" Where do they come from? \"The ages of our customers.\" How many? \"Two million.\""),
      text("Now it is another task. Ages lie between 0 and about 120, so nobody has to compare anything. Count how many customers have each age and write the ages out again. That is O(n)."),
      text("Good questions: What kind of data? How much? Sorted? Repeats? Can it be empty? Is it asked once or a million times? What should happen with wrong input?"),
      note("If a detail is mentioned, such as \"sorted\" or \"only small letters\", it is there for a reason. If your solution does not use it, there is probably a better one."),
      heading("Idea one: examples"),
      text("Take real values and look for a rule. \"Which angle is between the hands of a clock?\" Try 4:20."),
      code("Two hands, one rule", `
minute hand   20 minutes of 60, so 20 * 6 = 120 degrees
hour hand     4 * 30 = 120, plus 20 * 0.5 = 10, so 130 degrees
between       130 - 120 = 10 degrees

rule          d = |30 * hour - 5.5 * minute|
              if d > 180, the answer is 360 - d`),
      text("The last line comes from a second example: at 11:05, `d` is 302.5, but between the hands are 57.5 degrees. One example shows the rule, a strange one shows the exception."),
      heading("Idea two: a relative"),
      text("Which known problem looks similar, and what is different? \"Find the smallest number in a sorted list that was turned, such as 6 8 9 1 3.\" It is a relative of binary search, because of \"sorted\". The jump lies in the half whose first number is larger than its last."),
      heading("Idea three: make it easier"),
      text("Change one condition, solve that, and go back. \"Can this letter be cut out of that newspaper, word by word?\" Make it easier: letter by letter. Count the letters of the newspaper and take away those of the letter. Now go back to words: the array of 26 counters becomes a hash map from words to counters. The idea stays."),
      heading("Idea four: start tiny"),
      text("Solve it for one element, then for two using the answer for one. All orders of \"abc\": for \"a\" there is one. For \"ab\", put `b` at each place: \"ba\", \"ab\". For \"abc\", put `c` at each place of both. This way leads to recursion by itself."),
      heading("Idea five: walk through your tools"),
      text("Take your list of structures and ask about each: would it help? \"Numbers keep coming. Which is the middle one at each moment?\""),
      list(
        "Linked list: slow to find a place. No.",
        "Sorted array: finding the place is quick, but making room is slow.",
        "Search tree: possible, if each node knows how many are below it.",
        "Heap: gives the largest or the smallest. The middle is the largest of the small half and the smallest of the large half. So two heaps!",
      ),
      text("It feels clumsy, and it works surprisingly often."),
      heading("While you write"),
      list(
        "Begin at the top left of the board, and leave space between the lines.",
        "Give a thing a name of its own. A small class `Person` is better than two arrays that must stay in step.",
        "Take a piece out into a method when you need it twice. You can write its name first and its inside later.",
        "If you find a mistake, first say why it happens. Changing `n` to `n + 1` until the example fits is the worst habit of all, because everybody sees it.",
      ),
      heading("Test by hand"),
      text("Take a small normal case and go through line by line, with a table of the variables. Then the borders: nothing, one element, all equal, negative, the largest value. Say \"I am looking for my mistake now\". Only then say that you are done."),
      note("Talk, but not without a break. Say what you are trying, then think for half a minute, then go on. If you know the task already, say so. Honest people are rare enough to be remembered."),
      heading("Ten ways to lose"),
      list(
        "Practising only with an editor that completes everything. Write on paper sometimes, then type it in exactly and count the mistakes.",
        "Preparing no stories.",
        "Never practising with a second person.",
        "Learning solutions by heart.",
        "Talking without end, or not at all.",
        "Hurrying.",
        "Not testing.",
        "Code that works but that nobody wants to read.",
        "Giving up. Good candidates get harder questions, so a hard question may be a good sign.",
      ),
    ],
    check: {
      question: "You found a wrong result for the value 5: your method returns 0 and should return 1. What now?",
      options: ["Return `ans + 1`", "Say that 5 is a special case and add an `if`", "Go through the code with 5 line by line until you see why", "Write everything new"],
      answer: 2,
      why: "A change without a reason hides the mistake, and usually creates a second one.",
    },
  },
  {
    slug: "workshop-text-and-grids",
    title: "Workshop: text and grids",
    summary: "Solve seven classic tasks with strings and tables, each with the idea, tested Java code and the usual trap.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("Cover the solutions, think ten minutes about each task, and write your own version first. All code in this workshop has been run."),
      heading("All letters different?"),
      text("\"Does a word of small letters contain a letter twice?\" The first idea is a hash set. For 26 letters, one `int` is enough: 32 ticks in one number."),
      code("AllDifferent.java", `
static boolean allDifferent(String s) {
    int seen = 0;                          // 26 of its 32 bits are our ticks
    for (char c : s.toCharArray()) {
        int bit = 1 << (c - 'a');
        if ((seen & bit) != 0) return false;
        seen |= bit;
    }
    return true;
}`),
      text("Ask which characters can occur. With all of Unicode, take a `HashSet`. And say this: a word of more than 26 small letters must have a repeat, so you can answer at once."),
      heading("Keep only the first of each"),
      text("\"Remove repeated characters from a char array, without a second array.\" One index reads, a second one writes."),
      code("KeepFirsts.java", `
static int keepFirsts(char[] a) {
    boolean[] seen = new boolean[256];
    int write = 0;
    for (char c : a)
        if (!seen[c]) { seen[c] = true; a[write++] = c; }
    return write;                          // only a[0..write) counts
}`),
      text("\"banana\" becomes \"ban\", and the method returns 3. The table of 256 marks does not grow with the text, so it counts as constant memory. Ask whether it is allowed. If not, compare each character with all that you kept, which costs O(n²)."),
      note("Java arrays have no end mark. In C, a `\\0` ends the text. In Java, return the new length, and never write behind the last cell when nothing was removed."),
      heading("The same letters?"),
      text("\"Are `listen` and `silent` made of the same letters?\" Sorting both is the short way, in O(n log n). Counting is faster:"),
      code("SameLetters.java", `
static boolean sameLetters(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] left = new int[256];
    for (char c : s.toCharArray()) left[c]++;
    for (char c : t.toCharArray())
        if (--left[c] < 0) return false;   // t needs one more than s has
    return true;
}`),
      text("The first line does more than save time: with equal lengths, no counter can be left over at the end, so no second check is needed."),
      heading("Make room in place"),
      text("\"Replace each space by `%20`. The array has enough free cells at the end.\" From the front, each replacement would push the rest away. From the back, everything moves only once."),
      code("Widen.java", `
static int widen(char[] a, int n) {
    int spaces = 0;
    for (int i = 0; i < n; i++) if (a[i] == ' ') spaces++;
    int write = n + 2 * spaces, end = write;
    for (int i = n - 1; i >= 0; i--) {     // from the back
        if (a[i] == ' ') { a[--write] = '0'; a[--write] = '2'; a[--write] = '%'; }
        else a[--write] = a[i];
    }
    return end;
}`),
      text("Remember the trick: if things grow in place, begin at the end."),
      heading("Turn a picture"),
      text("\"Turn a square picture to the right, without a second one.\" Moving four cells in a circle, ring by ring, works, but the indexes are a trap. Two simple moves give the same:"),
      code("TurnRight.java", `
static void turnRight(int[][] m) {
    int n = m.length;
    for (int r = 0; r < n; r++)            // mirror at the diagonal
        for (int c = r + 1; c < n; c++) { int t = m[r][c]; m[r][c] = m[c][r]; m[c][r] = t; }
    for (int[] row : m)                    // turn each row around
        for (int i = 0, j = n - 1; i < j; i++, j--) { int t = row[i]; row[i] = row[j]; row[j] = t; }
}`),
      code("Watch it", `
1 2 3      1 4 7      7 4 1
4 5 6  ->  2 5 8  ->  8 5 2
7 8 9      3 6 9      9 6 3
         mirrored    rows turned`),
      text("The time stays O(n²), and it cannot be less, because every cell moves."),
      heading("A zero spreads"),
      text("\"If a cell is 0, set its whole row and column to 0.\" If you write zeros while you search, you later find your own zeros, and in the end everything is 0. So first look, then write."),
      code("SpreadZeros.java", `
static void spreadZeros(int[][] m) {
    boolean[] row = new boolean[m.length], col = new boolean[m[0].length];
    for (int r = 0; r < m.length; r++)
        for (int c = 0; c < m[0].length; c++)
            if (m[r][c] == 0) row[r] = col[c] = true;
    for (int r = 0; r < m.length; r++)
        for (int c = 0; c < m[0].length; c++)
            if (row[r] || col[c]) m[r][c] = 0;
}`),
      text("A copy of the table would also work, but two rows of marks are enough. Can you do it without them? Use the first row and the first column of the table for the marks, and remember separately whether these two had a zero of their own."),
      heading("Turned words"),
      text("\"Is `monle` a turned `lemon`? You may search for a part of a text only once.\" Write the word twice: `lemonlemon` contains every turn of it."),
      code("IsRotation.java", `
static boolean isRotation(String s, String t) {
    return s.length() == t.length() && (s + s).contains(t);
}`),
      text("Without the check of the length, `mon` would also count as a turn."),
      heading("Never glue text in a loop"),
      text("One question comes up again and again: what does this cost?"),
      code("Slow", `
String all = "";
for (String w : words) all += w;     // copies everything so far, each time`),
      text("For n letters in total, it copies up to O(n²) letters. A `StringBuilder` keeps free room at its end and doubles when it is full, so all appends together cost O(n). An `ArrayList` works the same way: a single step may be slow, but the average is constant."),
    ],
    check: {
      question: "Why does replacing spaces by `%20` in the same array begin at the end?",
      options: ["Because spaces are usually at the end", "Because from the back each character moves once, and nothing unread is overwritten", "Because arrays are read backwards faster", "Because `%20` must be written backwards"],
      answer: 1,
      why: "From the front you would push the whole rest away for each space, or overwrite letters that you still need.",
    },
  },
  {
    slug: "workshop-lists",
    title: "Workshop: linked lists",
    summary: "Remove repeats, find a place from the end, add long numbers and find the beginning of a circle, with short tested code.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A linked list is a chain of nodes. Each knows only the next one. This makes it a favourite for interviews: the code is short, and each wrong order of two lines loses half the list."),
      code("The node for this lesson", `
static class Node {
    int value; Node next;
    Node(int value, Node next) { this.value = value; this.next = next; }
}`),
      text("Always ask: does each node know only the next one, or also the one before?"),
      heading("Remove repeats"),
      code("DropRepeats.java", `
static void dropRepeats(Node head) {
    Set<Integer> seen = new HashSet<>();
    Node last = null;
    for (Node n = head; n != null; n = n.next)
        if (seen.add(n.value)) last = n;   // new: keep it
        else last.next = n.next;           // seen before: step over it
}`),
      text("`last` is the last node that we kept. When a node is skipped, `last` does not move. That is where most mistakes happen."),
      text("\"And without the set?\" Then a second pointer runs through the rest for each node. It costs O(n²) time, but no memory."),
      code("Without memory", `
static void dropRepeatsWithoutMemory(Node head) {
    for (Node n = head; n != null; n = n.next)
        for (Node r = n; r.next != null; )
            if (r.next.value == n.value) r.next = r.next.next;
            else r = r.next;
}`),
      heading("The k-th from the end"),
      text("Send one pointer k steps ahead. Then move both. When the front one falls off the end, the back one is at the right place."),
      code("FromEnd.java", `
static Node fromEnd(Node head, int k) {    // k = 1 is the last node
    Node front = head;
    for (int i = 0; i < k; i++) {
        if (front == null) return null;    // the list is too short
        front = front.next;
    }
    Node back = head;
    while (front != null) { front = front.next; back = back.next; }
    return back;
}`),
      text("Say aloud what k = 1 means. One person calls the last node \"first from the end\", another calls it \"number zero\"."),
      heading("Remove a node without its predecessor"),
      text("\"You get only a node in the middle of a list, not the list. Remove it.\" You cannot reach the node before it. But you can copy the next node into this one, and remove the next one instead."),
      code("A trick with a limit", `
node.value = node.next.value;
node.next = node.next.next;`),
      text("It fails for the last node, because there is no next one. The interviewer waits for you to say so. And whoever kept a pointer to the next node now holds a node that is no longer in the list."),
      heading("Add two long numbers"),
      text("\"Each list holds the digits of a number, the ones first.\" That is the order in which you add on paper."),
      code("Add.java", `
static Node add(Node a, Node b) {          // ones first: 617 is 7 -> 1 -> 6
    Node start = new Node(0, null), end = start;
    int carry = 0;
    while (a != null || b != null || carry > 0) {
        int sum = carry;
        if (a != null) { sum += a.value; a = a.next; }
        if (b != null) { sum += b.value; b = b.next; }
        end = end.next = new Node(sum % 10, null);
        carry = sum / 10;
    }
    return start.next;
}`),
      text("Three borders are hidden here: lists of different length, a carry of exactly 10, and a carry at the very end. Test with 99 + 1. The unused node `start` at the front saves an `if` for the first digit. Remember this trick for all lists that you build."),
      text("\"What if the digits stand the other way round, 6 -> 1 -> 7?\" Put both on stacks, or turn the lists around first."),
      heading("Where does the circle begin?"),
      text("A broken list may lead back into itself. Let one pointer take one step and another two. If there is a circle, they meet. Then send one back to the start, move both by one step, and they meet at the beginning of the circle."),
      code("LoopStart.java", `
static Node loopStart(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {                // there is a loop
            for (slow = head; slow != fast; ) { slow = slow.next; fast = fast.next; }
            return slow;
        }
    }
    return null;
}`),
      text("Why does it work? Let `a` be the way to the circle and `b` the way from there to the meeting point. The slow one has gone a + b steps, the fast one twice as many. The difference, a + b, is a whole number of rounds. So from the meeting point, `a` more steps lead to the beginning of the circle, as `a` steps from the start do."),
      text("The test in the loop needs both parts: `fast` can be `null`, and `fast.next` can be `null`. In a list without a circle, one of the two happens, depending on whether its length is even."),
    ],
    check: {
      question: "What must you say about \"remove this node, you have only the node itself\"?",
      options: ["It takes O(n²)", "It needs a second list", "It does not work for the last node", "It works only for sorted lists"],
      answer: 2,
      why: "The trick copies the next node, and the last node has none.",
    },
  },
  {
    slug: "workshop-stacks",
    title: "Workshop: stacks and queues",
    summary: "Build three stacks in one array, a stack that knows its minimum, a queue from two stacks, and move the tower of Hanoi.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A stack gives back the newest thing first, a queue the oldest. The tasks in this lesson ask you to build one thing from another."),
      heading("Three stacks in one array"),
      text("The simple way gives a third of the array to each. One stack can then be full while the others are empty. State this weakness yourself."),
      text("The better way: each cell also remembers the cell below it. The free cells form a chain of their own."),
      code("ThreeStacks.java", `
static class ThreeStacks {
    int[] value, below;                    // below: the cell under this one
    int[] top = {-1, -1, -1};
    int free = 0;                          // first cell of the free chain
    ThreeStacks(int size) {
        value = new int[size]; below = new int[size];
        for (int i = 0; i < size; i++) below[i] = i + 1 < size ? i + 1 : -1;
    }
    void push(int s, int v) {
        if (free == -1) throw new IllegalStateException("full");
        int cell = free;
        free = below[cell];
        value[cell] = v; below[cell] = top[s]; top[s] = cell;
    }
    int pop(int s) {
        if (top[s] == -1) throw new NoSuchElementException();
        int cell = top[s];
        top[s] = below[cell];
        below[cell] = free; free = cell;   // the cell can be used again
        return value[cell];
    }
}`),
      text("The typical mistake is to count the used cells and always take \"the next one\". That works until somebody removes from one stack in the middle of the array. Then the counter points at a cell that is in use. The free chain solves it, and memory managers work in the same way."),
      heading("A stack that knows its smallest value"),
      text("All three operations should take constant time. A second stack holds the minima."),
      code("MinStack.java", `
static class MinStack {
    Deque<Integer> all = new ArrayDeque<>(), mins = new ArrayDeque<>();
    void push(int v) {
        all.push(v);
        if (mins.isEmpty() || v <= mins.peek()) mins.push(v);
    }
    int pop() {
        int v = all.pop();
        if (v == mins.peek()) mins.pop();
        return v;
    }
    int min() { return mins.peek(); }
}`),
      text("Two traps in a few lines. First, `<=` and not `<`: if 3 comes twice, it must also lie there twice. Second, compare a number with a number. With `Integer a` and `Integer b`, `a == b` asks whether it is the same object. For 7 it works by accident, for 700 it does not. Here `v` is an `int`, so it is safe."),
      heading("Piles of plates"),
      text("\"A pile may hold only a few plates. Then begin a new one. And let me take from pile number i.\" The question behind it: do the other piles move up?"),
      code("Plates.java", `
static class Plates {
    final int limit;
    final List<Deque<Integer>> piles = new ArrayList<>();
    Plates(int limit) { this.limit = limit; }
    void push(int v) {
        if (piles.isEmpty() || piles.get(piles.size() - 1).size() == limit)
            piles.add(new ArrayDeque<>());
        piles.get(piles.size() - 1).addLast(v);
    }
    int pop() { return popAt(piles.size() - 1); }
    int popAt(int i) {
        int v = piles.get(i).removeLast();
        for (; i + 1 < piles.size(); i++)  // the bottom plate of the next pile moves over
            piles.get(i).addLast(piles.get(i + 1).removeFirst());
        if (piles.get(i).isEmpty()) piles.remove(i);
        return v;
    }
}`),
      text("If they move up, all piles except the last are full, but `popAt` costs time for each pile behind it. If they do not, `popAt` is quick, but piles have holes, and `push` must decide whether to fill them. Both are fine. Choose one and say why."),
      heading("The tower of Hanoi"),
      text("Three rods, and disks of different size on the first. Move all to the third, one at a time, and never put a larger one on a smaller one."),
      text("Do not think about single moves. Think: if I could move the upper n - 1 disks to the spare rod, the largest would be free."),
      code("Hanoi.java", `
static int move(int n, String from, String to, String spare) {
    if (n == 0) return 0;
    int before = move(n - 1, from, spare, to);
    System.out.println("disk " + n + ": " + from + " -> " + to);
    return before + 1 + move(n - 1, spare, to, from);
}`),
      code("For three disks", `
disk 1: A -> C
disk 2: A -> B
disk 1: C -> B
disk 3: A -> C
disk 1: B -> A
disk 2: B -> C
disk 1: A -> C`),
      text("Each disk doubles the work and adds one: 1, 3, 7, 15, so 2ⁿ - 1 moves. With 64 disks and one move a second, it takes about 585 billion years. No code can be faster, because so many moves are needed."),
      heading("A queue from two stacks"),
      text("One stack takes what comes in. The other gives out. When the second is empty, turn the whole first one over."),
      code("LineFromStacks.java", `
static class LineFromStacks<T> {
    Deque<T> in = new ArrayDeque<>(), out = new ArrayDeque<>();
    void add(T x) { in.push(x); }
    T remove() {
        if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());
        return out.pop();
    }
}`),
      text("A single `remove` may move a thousand things. But each thing is moved only once in its life, so on average it costs constant time. Turning over only when `out` is empty is essential. Otherwise new things land in front of old ones."),
      heading("Sort a stack with a stack"),
      text("Only `push`, `pop`, `peek` and `isEmpty` are allowed. Hold one element in your hand, and push larger ones back until its place is free."),
      code("SortStack.java", `
static Deque<Integer> sorted(Deque<Integer> s) {   // largest ends on top
    Deque<Integer> r = new ArrayDeque<>();
    while (!s.isEmpty()) {
        int x = s.pop();
        while (!r.isEmpty() && r.peek() > x) s.push(r.pop());
        r.push(x);
    }
    return r;
}`),
      text("In the worst case it takes O(n²). It is sorting by insertion, played with two stacks."),
      note("In Java use `ArrayDeque` for stacks and queues. The old class `Stack` locks at every step and lets you reach into its middle. A real queue at work is usually a `BlockingQueue` or a message broker."),
    ],
    check: {
      question: "Why does the queue turn its first stack over only when the second is empty?",
      options: ["To save memory", "Otherwise newer elements would land on top of older ones", "Because a stack cannot be read twice", "To avoid duplicates"],
      answer: 1,
      why: "The second stack has the oldest on top. Anything put on it now would come out first.",
    },
  },
  {
    slug: "workshop-trees-and-ways",
    title: "Workshop: trees and ways",
    summary: "Solve eight tree and graph tasks: balance, levels, the next node, the shared ancestor, subtrees and paths with a sum.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("First ask what kind of tree it is. \"Binary tree\" only says that there are at most two children. \"Binary search tree\" says that smaller values are on the left. Many people solve the wrong one."),
      code("The node for this lesson", `
static class Tree {
    int value; Tree left, right, parent;
    Tree(int value, Tree left, Tree right) {
        this.value = value; this.left = left; this.right = right;
        if (left != null) left.parent = this;
        if (right != null) right.parent = this;
    }
}`),
      heading("Is it balanced?"),
      text("Usually it means: at every node, the heights of both sides differ by at most one. Ask, because some people mean \"the depths of all leaves differ by at most one\", which is stricter."),
      text("Calculating the height again at each node costs O(n log n) or more. Do it once, and let the same walk report trouble:"),
      code("Height.java", `
static int height(Tree t) {                // -1 means: not balanced
    if (t == null) return 0;
    int l = height(t.left), r = height(t.right);
    if (l < 0 || r < 0 || Math.abs(l - r) > 1) return -1;
    return 1 + Math.max(l, r);
}`),
      text("One number carries two messages: the height, or -1 for \"not balanced\". Then one visit for each node is enough."),
      heading("Is there a way?"),
      text("\"Can I get from A to B in a graph with one-way roads?\" Search wide or deep, and mark what you have seen, or a circle holds you for ever."),
      code("Route.java", `
static boolean route(Map<String, List<String>> next, String from, String to) {
    Set<String> seen = new HashSet<>(List.of(from));
    Deque<String> line = new ArrayDeque<>(List.of(from));
    while (!line.isEmpty()) {
        String at = line.remove();
        if (at.equals(to)) return true;
        for (String n : next.getOrDefault(at, List.of()))
            if (seen.add(n)) line.add(n);
    }
    return false;
}`),
      text("Mark a place when you put it in the line, not when you take it out. Otherwise it may stand in the line many times."),
      heading("A flat tree from a sorted list"),
      text("Take the middle as the root, and do the same with both halves."),
      code("Build.java", `
static Tree build(int[] a, int from, int to) {     // to is not included
    if (from == to) return null;
    int mid = (from + to) >>> 1;
    return new Tree(a[mid], build(a, from, mid), build(a, mid + 1, to));
}`),
      text("For 0, 10, ... 90, the levels are `[50]`, `[20, 80]`, `[10, 40, 70, 90]`, `[0, 30, 60]`. Putting the values in one by one would give a long chain instead."),
      heading("Level by level"),
      code("Levels.java", `
static List<List<Integer>> levels(Tree root) {
    List<List<Integer>> all = new ArrayList<>();
    List<Tree> level = root == null ? List.of() : List.of(root);
    while (!level.isEmpty()) {
        List<Integer> values = new ArrayList<>();
        List<Tree> next = new ArrayList<>();
        for (Tree t : level) {
            values.add(t.value);
            if (t.left != null) next.add(t.left);
            if (t.right != null) next.add(t.right);
        }
        all.add(values);
        level = next;
    }
    return all;
}`),
      text("Walk through a whole level and collect the next one. No marks between the levels are needed."),
      heading("Who comes next?"),
      text("\"Find the next larger node in a search tree. Each node knows its parent.\" Two cases:"),
      code("After.java", `
static Tree after(Tree t) {
    if (t.right != null) {                 // smallest one on the right
        t = t.right;
        while (t.left != null) t = t.left;
        return t;
    }
    while (t.parent != null && t.parent.right == t) t = t.parent;
    return t.parent;                       // null: t was the largest
}`),
      text("If there is something on the right, it is the leftmost node there. If not, go up as long as you come from the right. The first time you come from the left, the parent is the next one. If you come out at the top, there was no larger node."),
      heading("Where do two branches meet?"),
      text("\"Find the first common ancestor of two nodes, in any binary tree.\" Ask each side: do you contain one of them?"),
      code("Shared.java", `
static Tree shared(Tree t, Tree a, Tree b) {
    if (t == null || t == a || t == b) return t;
    Tree l = shared(t.left, a, b), r = shared(t.right, a, b);
    if (l != null && r != null) return t;  // one on each side: here they meet
    return l != null ? l : r;
}`),
      text("The method returns the node itself when it finds one of the two, and the meeting point when both sides report something. One walk is enough. It assumes that both nodes are in the tree. If only one is, you get that one back, so mention it."),
      text("In a search tree it is simpler: go down from the root until the two values lie on different sides."),
      heading("Is one tree part of another?"),
      code("Inside.java", `
static boolean inside(Tree big, Tree small) {
    if (small == null) return true;
    if (big == null) return false;
    return same(big, small) || inside(big.left, small) || inside(big.right, small);
}
static boolean same(Tree a, Tree b) {
    if (a == null || b == null) return a == b;
    return a.value == b.value && same(a.left, b.left) && same(a.right, b.right);
}`),
      text("In the worst case it costs n * m steps, but `same` nearly always stops after the first comparison. \"Part of\" means here: a node with everything below it."),
      text("Another idea is to write both trees as text and to search one in the other. That works only if you also write a mark for each empty place and a separator between values. Without marks, different trees give the same text, and without separators, 2 is found inside 12."),
      heading("Paths with a given sum"),
      text("\"How many paths downwards add up to 5? They may begin and end anywhere.\" Do not start anew at each node. Keep the sum from the root. If it was 3 somewhere above and is 8 now, the part between adds up to 5."),
      code("Paths.java", `
static int paths(Tree t, long soFar, int goal, Map<Long, Integer> seen) {
    if (t == null) return 0;
    soFar += t.value;
    int count = seen.getOrDefault(soFar - goal, 0);
    seen.merge(soFar, 1, Integer::sum);
    count += paths(t.left, soFar, goal, seen) + paths(t.right, soFar, goal, seen);
    seen.merge(soFar, -1, Integer::sum);   // leaving this branch
    return count;
}`),
      text("Begin with `soFar` 0 and a map that contains 0 once. Each node costs one look into the map, so O(n) in total. The last lines matter: when you leave a branch, take your sum out again, or the next branch finds sums from a neighbour."),
      note("A path does not end when the sum fits. Behind it may come -2 and 2, and the longer path fits as well."),
    ],
    check: {
      question: "Two nodes a and b: a is the parent of b. What is their first common ancestor?",
      options: ["The parent of a", "a itself, if a node counts as its own ancestor", "b", "There is none"],
      answer: 1,
      why: "That is the usual agreement, and the code above follows it. Ask, because some tasks see it differently.",
    },
  },
  {
    slug: "workshop-bits",
    title: "Workshop: bits",
    summary: "Set a range of bits, find the next number with the same count of ones, add without plus, and find a missing number.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Bit tasks look like magic and are mostly bookkeeping. Write the numbers below each other on paper. Test each line with a small example before you write the next."),
      heading("Four tools"),
      code("Tools for one bit", `
x >> i & 1          read bit i
x | 1 << i          set it
x & ~(1 << i)       clear it
x ^ 1 << i          turn it over
x & x - 1           remove the lowest 1
x & -x              only the lowest 1`),
      text("`x & x - 1` is 0 exactly when x is 0 or a power of two. Subtracting 1 turns the lowest 1 into 0 and all zeros below it into ones, so nothing below stays common."),
      note("Java has two shifts to the right. `>>` copies the sign, `>>>` fills with zeros. For a negative number, a loop such as `while (x != 0) x >>= 1` never ends, because -1 stays -1."),
      heading("Put a piece in"),
      text("\"Write the bits of m into n, from place `low` to place `high`.\" Clear the range, then put m there."),
      code("Insert.java", `
static int insert(int n, int m, int low, int high) {   // both places included
    int width = high - low + 1;
    int ones = width == 32 ? -1 : (1 << width) - 1;
    return n & ~(ones << low) | (m & ones) << low;
}`),
      text("In `11111111`, the piece `010` at places 2 to 4 gives `11101011`. Two borders bite here: both ends count, so the width is `high - low + 1`. And `1 << 32` is 1 in Java, not 0, so the full width needs its own line."),
      heading("A fraction in binary"),
      text("\"Print 0.625 in binary.\" Double it. If it is 1 or more, write 1 and take 1 away. Otherwise write 0."),
      code("Fraction.java", `
static String fraction(String text) {      // "0.625" -> "0.101"
    var x = new java.math.BigDecimal(text);
    var one = java.math.BigDecimal.ONE;
    StringBuilder out = new StringBuilder("0.");
    while (x.signum() > 0) {
        if (out.length() > 34) return "never ends (or is too long)";
        x = x.add(x);                      // times two
        if (x.compareTo(one) >= 0) { out.append(1); x = x.subtract(one); }
        else out.append(0);
    }
    return out.toString();
}`),
      text("0.625 gives `0.101`. 0.1 never ends, as 1/3 never ends in decimal. That is why `0.1 + 0.2` is not exactly 0.3. With `double` you would not see it: the value that you type is already rounded, so it always ends somewhere. `BigDecimal` keeps what you typed."),
      heading("The next number with as many ones"),
      text("For 10110, the next one with three ones is 11001. The slow way counts up and compares. Look at what happens instead: the lowest block of ones ends at a 0. This 0 becomes 1, the ones below it lose one, and the rest goes to the far right."),
      code("NextWithSameOnes.java", `
static int nextWithSameOnes(int n) {       // for n > 0
    int low = n & -n;                      // the lowest 1
    int up = n + low;                      // carries over the block of ones
    return up | ((n ^ up) >>> 2) / low;    // the rest of the block goes far right
}`),
      code("Step by step", `
n               10110
low             00010    lowest 1
up = n + low    11000    the block carried over
n ^ up          01110    what changed: the block and one more
>>> 2, / low    00001    one 1 less, moved to the right end
result          11001`),
      text("Checked against the slow way for all numbers below 100,000. If you do not remember it, do it in small steps with loops. Nobody expects this line from you."),
      heading("How different are two numbers?"),
      text("\"How many bits must turn over to make 29 from 15?\" XOR shows the differences, then count."),
      code("DifferentBits.java", `
static int differentBits(int a, int b) {
    int count = 0;
    for (int x = a ^ b; x != 0; x &= x - 1) count++;
    return count;
}`),
      text("11101 and 01111 differ at two places, so 2. `Integer.bitCount(a ^ b)` does the same."),
      heading("Swap neighbours"),
      text("\"Swap bit 0 with 1, 2 with 3, and so on.\" Take the odd places and move them right, take the even ones and move them left."),
      code("SwapNeighbours.java", `
static int swapNeighbours(int x) {
    return (x & 0xAAAAAAAA) >>> 1 | (x & 0x55555555) << 1;
}`),
      text("`A` is 1010 and `5` is 0101. The `>>>` is important: with `>>`, a 1 at the very top would be copied and leave an extra 1 behind."),
      heading("One number is missing"),
      text("\"The list holds all numbers from 0 to n except one.\" With normal numbers: XOR of 0 to n and of all entries leaves the missing one. Now the hard form: \"You may only read single bits.\""),
      text("Look at the lowest bit. Among 0, 1, 2, ... n there are as many even numbers as odd ones, or one even number more. So if there are not more even than odd ones, an even one is missing. Keep only that half and look at the next bit."),
      code("Missing.java", `
static int missing(List<Integer> numbers, int bit) {   // 0..n, one is absent
    if (numbers.isEmpty()) return 0;
    List<Integer> zeros = new ArrayList<>(), ones = new ArrayList<>();
    for (int x : numbers) ((x >> bit & 1) == 0 ? zeros : ones).add(x);
    return zeros.size() <= ones.size()
        ? missing(zeros, bit + 1) << 1
        : missing(ones, bit + 1) << 1 | 1;
}`),
      text("Reading n, then n/2, then n/4 bits is 2n together. So it is O(n), although there are log n rounds."),
      heading("Without + and without if"),
      code("Plus.java", `
static int plus(int a, int b) {
    while (b != 0) {
        int carry = (a & b) << 1;          // where both have a 1
        a ^= b;                            // add, but forget the carry
        b = carry;
    }
    return a;
}`),
      text("XOR adds without carrying, AND finds the carries, and the shift takes them to the next place. Repeat until there is nothing to carry. A processor does it like this."),
      code("The larger one", `
static int larger(int a, int b) {
    long d = (long) a - b;                 // long, or the difference can overflow
    int negative = (int) (d >>> 63);       // 1 if a < b
    return a * (1 - negative) + b * negative;
}`),
      text("The sign bit of the difference decides. Subtracting two `int` values can overflow: for 2,000,000,000 and -2,000,000,000, the wrong one would win. A `long` has enough room."),
      text("And the old question of swapping two variables without a third: `a ^= b; b ^= a; a ^= b`. It works, but not if both are the same place in memory, for example `swap(x, i, i)` in an array. Then the value becomes 0. In real code, use a third variable."),
    ],
    check: {
      question: "Why does the maximum use `long d = (long) a - b`?",
      options: ["`long` is faster", "Bits can only be read from a `long`", "The difference of two `int` values may not fit into an `int`", "To avoid negative numbers"],
      answer: 2,
      why: "With an overflow, the sign is wrong, and so is the answer.",
    },
  },
  {
    slug: "workshop-puzzles",
    title: "Workshop: puzzles that teach",
    summary: "Solve ropes, eggs, dominoes, jugs, hats and lockers, and learn which idea of computer science hides in each.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Many companies no longer ask puzzles. You may still meet one, and they are good training: each hides an idea that programmers use. Do not try to know the answer. Show how you make the problem smaller."),
      heading("Two ropes"),
      text("Each rope burns for exactly one hour, but not evenly: the first half may take five minutes. Measure 45 minutes."),
      text("What do you get easily? One hour. What makes a rope burn faster? A second flame. Lit at both ends, it burns for 30 minutes, however uneven it is. Now go backwards from 45: 30 and 15. For the 15, you need a rope with 30 minutes left, lit at both ends."),
      text("So light rope one at both ends and rope two at one end. After 30 minutes, rope one is gone. Now light the other end of rope two. It is gone after 15 more."),
      text("The idea: simplify, then work backwards from the goal."),
      heading("Two eggs"),
      text("A house has 100 floors. From some floor on, an egg breaks. You have two eggs. Find the floor with as few drops as possible in the worst case."),
      text("With one egg you must go floor by floor. With two, the first egg jumps, and the second walks through the gap. Jumps of 10 need up to 19 drops. The late jumps cost more, because the first egg has already used many drops. So let the gaps shrink: each further jump makes the gap one smaller."),
      code("Always the same total", `
x + (x-1) + (x-2) + ... + 1  >=  100
x * (x+1) / 2                >=  100     x = 14

floors for the first egg: 14 27 39 50 60 69 77 84 90 95 99 100`),
      text("Never more than 14 drops. The idea: spread the cost evenly, so that no case is much worse than the others."),
      heading("Dominoes on a broken board"),
      text("From a board with 8 x 8 squares, two opposite corners are cut off. Can 31 dominoes cover the 62 squares?"),
      text("Trying does not end. Look at the colours. Opposite corners have the same colour, so 32 squares of one colour and 30 of the other remain. Each domino covers one of each. 31 dominoes need 31 of each. Impossible."),
      text("The idea: find something that never changes (an invariant). In programs, a loop is proved correct in the same way."),
      heading("Two jugs"),
      text("You have a jug for 7 litres and one for 4, and a tap. Measure 5 litres."),
      code("Pour from 7 to 4", `
7-jug   4-jug
7       0        fill the large one
3       4        pour into the small one
3       0        empty the small one
0       3        pour the rest over
7       3        fill the large one
6       4        fill up the small one: 1 litre fits
6       0
2       4
2       0
0       2
7       2
5       4        2 litres fit, 5 remain`),
      text("Always going round in this direction reaches every whole number, if the two sizes have no common divisor. With 6 and 4, you get only even numbers. The idea: the greatest common divisor. If you want the shortest way, treat each pair of contents as a place in a graph and search wide."),
      heading("Hats on an island"),
      text("At least one person wears a hat. Everybody sees the others' hats, but not their own, and nobody may speak. Each midnight, those who know that they wear one take it off. How long does it take with c hats?"),
      text("Make c small. With one hat, its owner sees no other and knows at once: first night. With two hats, each owner sees one. If this were the only one, it would be gone after the first night. It is still there, so there must be two, and both take theirs off in the second night. With c hats, it takes c nights."),
      text("The idea: induction. It works for 1, and if it works for c, it works for c + 1. Recursion is the same idea in code."),
      heading("A hundred lockers"),
      text("All are closed. In round one, turn every door over. In round two, every second door. In round 100, only the last. Which are open at the end?"),
      text("Door 12 is touched in rounds 1, 2, 3, 4, 6 and 12, so once for each divisor. Divisors come in pairs: 1 and 12, 2 and 6, 3 and 4. An even number leaves the door closed. Only for square numbers is one pair a pair with itself: for 36, 6 and 6. So the doors 1, 4, 9, ... 100 are open: ten."),
      text("The idea: do not simulate. Ask what one element sees."),
      heading("Chances"),
      text("\"One throw, or two hits out of three? Which game do you choose?\" With chance p for a hit, the second game is won with 3p²(1 - p) + p³. That is more than p exactly when p is above one half. Good players take the longer game, because luck evens out."),
      text("\"Three ants sit on the corners of a triangle and each walks along a side, in a random direction. Do they meet?\" They do not meet only if all go the same way round: 2 of 8 cases. So they meet with chance 3/4. With n ants on n corners it is 1 - 2 / 2ⁿ."),
      text("\"Put `+ - * /` and brackets between 2, 5, 3 and 4 to get 14.\" Think backwards: 14 is 2 * 7, and 7 is 5 + 3 - 1, or 10 + 4. So 2 * 5 is a good beginning, but then 3 is left over. 2 * (3 + 4) needs the 5 gone. Try (5 - 3) * ... and say each thought aloud. One answer is 2 + 5 + 3 + 4. Sometimes the simple one is right."),
    ],
    check: {
      question: "What do the hats, the lockers and the eggs have in common?",
      options: ["They need a formula that you must know", "Small cases or one single element show the pattern", "They can only be solved with a program", "They are about probability"],
      answer: 1,
      why: "One hat, one door, one more drop. Make the problem small and look closely.",
    },
  },
  {
    slug: "workshop-recursion",
    title: "Workshop: recursion",
    summary: "Generate selections, orders and brackets, find a way through walls, fill a picture, count coins and place queens.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A task probably wants recursion when it says \"all ways\", \"the first n\", or \"every combination\". Ask: if somebody gave me the answer for the smaller case, how would I build mine?"),
      steps(
        "Find the smaller case. Is it one (a list) or several (a tree)?",
        "Solve the smallest one directly.",
        "Build case 2 from case 1, and case 3 from case 2, by hand.",
        "Write exactly that step.",
      ),
      text("Then say the price: each open call takes memory on the stack. In Java, some ten thousand nested calls end in a `StackOverflowError`."),
      heading("Fibonacci, the warning"),
      text("`fib(n - 1) + fib(n - 2)` looks elegant and calculates the same things again and again. For n = 50 it makes about 40 billion calls. Walking upwards takes 50 steps."),
      code("Fib.java", `
static long fib(int n) {
    long a = 0, b = 1;
    for (int i = 0; i < n; i++) { long c = a + b; a = b; b = c; }
    return a;
}`),
      text("Test the first values: 0, 1, 1, 2, 3. Many versions are one place off. A `long` is too small from n = 93 on."),
      heading("A way through a yard"),
      text("A robot stands at the top left and can go only right or down. Without walls, count the ways: of the r + c steps, choose which go right. For 3 steps right and 2 down, it is 5! / (3! * 2!) = 10."),
      text("With walls, find one way. Try right, then down, and go back if both fail."),
      code("Walk.java", `
static boolean walk(boolean[][] wall, int r, int c, boolean[][] dead, Deque<String> way) {
    if (r == wall.length || c == wall[0].length || wall[r][c] || dead[r][c]) return false;
    way.addLast(r + "," + c);
    if (r == wall.length - 1 && c == wall[0].length - 1) return true;
    if (walk(wall, r, c + 1, dead, way) || walk(wall, r + 1, c, dead, way)) return true;
    way.removeLast();
    dead[r][c] = true;                     // never try this cell again
    return false;
}`),
      text("The array `dead` makes the difference. Without it, the robot tries the same hopeless cell again for each way that leads there, and that grows as 2ⁿ. With it, each cell is tried once."),
      heading("All selections"),
      text("Each thing is in or out. That is one bit for each, so n things have 2ⁿ selections, and you can count through them."),
      code("Subsets.java", `
static List<List<String>> subsets(List<String> items) {
    List<List<String>> all = new ArrayList<>();
    for (int pick = 0; pick < 1 << items.size(); pick++) {
        List<String> one = new ArrayList<>();
        for (int i = 0; i < items.size(); i++)
            if ((pick >> i & 1) == 1) one.add(items.get(i));
        all.add(one);
    }
    return all;
}`),
      text("Tea, milk and sugar give eight selections, from nothing to all. More than about 25 things is too much for any method, because the result itself is so long."),
      heading("All orders"),
      text("Choose who stands first, then order the rest."),
      code("Orders.java", `
static void orders(char[] a, int fixed, List<String> out) {
    if (fixed == a.length) { out.add(new String(a)); return; }
    Set<Character> used = new HashSet<>();
    for (int i = fixed; i < a.length; i++) {
        if (!used.add(a[i])) continue;     // the same letter was here before
        char t = a[fixed]; a[fixed] = a[i]; a[i] = t;
        orders(a, fixed + 1, out);
        a[i] = a[fixed]; a[fixed] = t;     // put it back
    }
}`),
      text("The set `used` stops repeats: \"noon\" has 6 different orders and not 24. The last line in the loop puts the letters back, so that the next choice begins with the same array. Forgetting it is the classic mistake."),
      heading("Brackets that fit"),
      text("\"Write all correct ways to set n pairs of brackets.\" You may open as long as some are left. You may close if more are open than closed."),
      code("Pairs.java", `
static void pairs(int open, int close, String s, List<String> out) {
    if (open == 0 && close == 0) { out.add(s); return; }
    if (open > 0) pairs(open - 1, close, s + "(", out);
    if (close > open) pairs(open, close - 1, s + ")", out);
}`),
      text("For three pairs: `((()))`, `(()())`, `(())()`, `()(())`, `()()()`. Nothing wrong is ever built, so nothing must be checked afterwards."),
      heading("Fill an area"),
      text("The paint bucket of a drawing program: colour all neighbours that have the old colour."),
      code("Fill.java", `
static void fill(int[][] picture, int r, int c, int color) {
    int old = picture[r][c];
    if (old == color) return;              // without this line it never ends
    Deque<int[]> todo = new ArrayDeque<>();
    picture[r][c] = color;
    todo.push(new int[] {r, c});
    int[][] steps = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
    while (!todo.isEmpty()) {
        int[] at = todo.pop();
        for (int[] s : steps) {
            int y = at[0] + s[0], x = at[1] + s[1];
            if (y < 0 || x < 0 || y == picture.length || x == picture[0].length) continue;
            if (picture[y][x] == old) { picture[y][x] = color; todo.push(new int[] {y, x}); }
        }
    }
}`),
      text("Two traps. If the new colour is the old one, a careless version runs for ever. And a recursive version dies on a large picture, because a million pixels may mean a million nested calls. A stack of your own has room."),
      heading("Coins"),
      text("\"In how many ways can you pay 100 cents with coins of 25, 10, 5 and 1?\" The danger is to count 10 + 5 and 5 + 10 as two ways. So take one kind of coin after the other."),
      code("Ways.java", `
static long ways(int amount, int[] coins) {
    long[] ways = new long[amount + 1];
    ways[0] = 1;                           // one way to pay nothing
    for (int coin : coins)
        for (int sum = coin; sum <= amount; sum++) ways[sum] += ways[sum - coin];
    return ways[amount];
}`),
      text("The answer is 242. With the two loops the other way round, you would count orders. Two euros with all euro coins can be paid in 73,682 ways."),
      heading("Queens"),
      text("Place eight queens on a chess board so that none attacks another. Go row by row. For each column, ask whether the column and both diagonals are free."),
      code("Queens.java", `
static int queens(int n, int row, int cols, int down, int up) {
    if (row == n) return 1;
    int count = 0;
    for (int c = 0; c < n; c++) {
        int a = 1 << c, b = 1 << (row + c), d = 1 << (row - c + n);
        if ((cols & a) != 0 || (up & b) != 0 || (down & d) != 0) continue;
        count += queens(n, row + 1, cols | a, down | d, up | b);
    }
    return count;
}`),
      text("All fields of a diagonal have the same `row + c`, or the same `row - c`. Three numbers remember what is taken. There are 92 solutions for 8 queens, and 4 for 6."),
      note("All of these are one pattern: choose, go deeper, take the choice back. Learn it once, and half of the \"all ways\" tasks are done."),
    ],
    check: {
      question: "In the coin task, why is the loop over the coins outside?",
      options: ["It is faster", "So each mix of coins is counted once and not in every order", "Because the coins must be sorted", "To save memory"],
      answer: 1,
      why: "After the 25s are finished, no 25 can follow a 10. Every mix has exactly one order.",
    },
  },
  {
    slug: "workshop-order-and-search",
    title: "Workshop: order and search",
    summary: "Merge in place, group words, search in turned and holey lists and in a sorted table, and build the tallest tower.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Go through the known methods and ask which one fits the data. Sorting two million ages needs no comparing. Sorting a file larger than the memory needs pieces."),
      heading("Merge into the first array"),
      text("\"Array a has room for b at its end. Both are sorted.\" Begin at the back, where the room is."),
      code("MergeInto.java", `
static void mergeInto(int[] a, int n, int[] b) {   // a holds n numbers, then free places
    int i = n - 1, j = b.length - 1, write = n + b.length - 1;
    while (j >= 0)
        a[write--] = i >= 0 && a[i] > b[j] ? a[i--] : b[j--];
}`),
      text("When b is finished, stop. What is left of a already stands in its place."),
      heading("Words with the same letters together"),
      text("\"Bring words with the same letters next to each other.\" A key that is the same for all relatives does it: the sorted letters. A comparing sort would also work, but the hash map needs no order between the groups."),
      code("Families.java", `
static Collection<List<String>> families(List<String> words) {
    Map<String, List<String>> by = new LinkedHashMap<>();
    for (String w : words) {
        char[] key = w.toCharArray();
        Arrays.sort(key);
        by.computeIfAbsent(new String(key), k -> new ArrayList<>()).add(w);
    }
    return by.values();
}`),
      text("`pots, tea, stop, eat, sun` becomes `[pots, stop], [tea, eat], [sun]`."),
      heading("A turned list"),
      text("`[22, 30, 41, 3, 8, 15]` was sorted and then turned. Find 8 in O(log n). At least one half is always in order. Look whether the value lies inside it. If yes, search there, if not, in the other half."),
      code("FindTurned.java", `
static int findTurned(int[] a, int x) {    // all numbers different
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = (lo + hi) >>> 1;
        if (a[mid] == x) return mid;
        if (a[lo] <= a[mid]) {             // the left half is in order
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
        } else {                           // the right half is in order
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
        }
    }
    return -1;
}`),
      text("Look at every `<` and `<=`. With repeated values, `[5, 5, 5, 1, 5]`, you may not see which half is in order, and then the worst case is O(n). Say it before you are asked."),
      heading("A sorted list with holes"),
      text("`[\"ant\", \"\", \"\", \"bee\", \"\", \"cow\", \"\"]`. If the middle is empty, walk to the next word."),
      code("FindBetweenGaps.java", `
static int findBetweenGaps(String[] a, String x) {
    if (x.isEmpty()) return -1;            // agree on this case first
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = (lo + hi) >>> 1, m = mid;
        while (m <= hi && a[m].isEmpty()) m++;
        if (m > hi) { hi = mid - 1; continue; }   // nothing on the right
        int cmp = a[m].compareTo(x);
        if (cmp == 0) return m;
        if (cmp < 0) lo = m + 1; else hi = mid - 1;
    }
    return -1;
}`),
      text("With very many holes, it is O(n) in the worst case. And note `a[m].isEmpty()`: comparing with `== \"\"` asks for the same object in memory, and fails as soon as the text comes from a file."),
      heading("A table sorted in both directions"),
      text("Each row and each column rises. Begin at the top right. If the number there is too large, the whole column below it is even larger, so go left. If it is too small, the whole row on its left is smaller, so go down."),
      code("InSortedTable.java", `
static boolean inSortedTable(int[][] m, int x) {
    int r = 0, c = m[0].length - 1;        // top right corner
    while (r < m.length && c >= 0) {
        if (m[r][c] == x) return true;
        if (m[r][c] > x) c--; else r++;
    }
    return false;
}`),
      text("Each step throws away a row or a column, so at most rows + columns steps. Beginning at the top left does not work: both ways would lead to larger numbers."),
      heading("The tallest tower of people"),
      text("In a circus, each person stands on somebody who is taller and heavier. How many can stand on each other?"),
      text("Sort by height. Then find the longest rising series of weights, and you may leave people out."),
      code("Tallest.java", `
static int tallest(int[][] people) {       // {height, weight}
    int[][] p = people.clone();
    Arrays.sort(p, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0])
                                          : Integer.compare(b[1], a[1]));
    int[] end = new int[p.length];         // end[k]: lightest end of a tower of k + 1
    int size = 0;
    for (int[] one : p) {
        int at = Arrays.binarySearch(end, 0, size, one[1]);
        if (at < 0) at = -at - 1;
        end[at] = one[1];
        if (at == size) size++;
    }
    return size;
}`),
      text("A common wrong answer takes the longest piece without a break. Look at this group, sorted by height:"),
      code("Why leaving out matters", `
height   150 155 160 165 170
weight    50  80  55  60  65

longest piece without a break   160/55, 165/60, 170/65          = 3
leave out the second person     150/50, 160/55, 165/60, 170/65  = 4`),
      text("The comparator has a detail: with equal heights, the heavier person comes first. So two people of the same height can never both be taken."),
      heading("Two gigabytes of lines, little memory"),
      text("\"Sort a file that does not fit into memory.\" Read as much as fits, sort it, and write it to a file of its own. Then open all these files, and always take the smallest first line. A heap finds it quickly. This is called external sorting."),
      text("Say the numbers: with 200 MB of memory, ten pieces. Each line is read twice and written twice. Disks like long reads, so give each piece a buffer of a few megabytes."),
      note("Which sorting method is the best? None. Nearly sorted: insertion. Small whole numbers: counting. Must equal ones keep their order: merge. Everything in memory: quicksort. Too large: external."),
    ],
    check: {
      question: "You search a table sorted by rows and columns. Why begin at the top right?",
      options: ["The largest number is there", "One direction leads to smaller numbers and the other to larger ones", "It is nearer to the middle", "The bottom left would not work"],
      answer: 1,
      why: "Then each comparison excludes a full row or column. The bottom left works for the same reason.",
    },
  },
  {
    slug: "workshop-numbers",
    title: "Workshop: numbers and shapes",
    summary: "Divide with plus alone, find lines through points, count zeros and twos, write numbers in words, and make fair random numbers.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("Number tasks look like school. The difficulty lies in the borders: zero, negative, overflow, and the inexact `double`."),
      heading("Only plus"),
      text("\"Write minus, times and divided by, but use only `+`.\""),
      code("OnlyPlus.java", `
static int negate(int a) {
    int out = 0, step = a < 0 ? 1 : -1;
    while (a != 0) { a += step; out += step; }
    return out;
}
static int times(int a, int b) {
    int out = 0;
    for (int i = b < 0 ? negate(b) : b; i > 0; i += -1) out += a;
    return b < 0 ? negate(out) : out;
}
static int divide(int a, int b) {
    if (b == 0) throw new ArithmeticException("divide by zero");
    int rest = a < 0 ? negate(a) : a, minus = b > 0 ? negate(b) : b, out = 0;
    while (rest + minus >= 0) { rest += minus; out += 1; }
    return (a < 0) != (b < 0) ? negate(out) : out;
}`),
      text("Minus is adding the negative. Times is repeated adding. Divided by asks: how often does b fit in? It is slow, and it shows clean work: `negate` is written once and used everywhere. The smallest `int` has no positive partner, so mention that it does not work here."),
      heading("Do two lines meet?"),
      code("Line.java", `
record Line(double slope, double start) {  // y = slope * x + start
    boolean meets(Line o) {
        double tiny = 1e-9;
        return Math.abs(slope - o.slope) > tiny || Math.abs(start - o.start) < tiny;
    }
}`),
      text("They meet if they are not parallel, or if they are the same line. Ask whether \"the same line\" counts. Compare a `double` never with `==`, because 0.1 + 0.2 is not 0.3. And say what is missing: a vertical line has no slope."),
      heading("Halve two squares with one cut"),
      text("A line through the centre of a square halves it. So connect the two centres. The special case: if both have the same centre, any line through it works. Two points are needed for a line, and here you have only one."),
      heading("The line with the most points"),
      text("Take each point as a beginning and count the directions to all others. Points in the same direction lie on one line."),
      code("MostOnOneLine.java", `
static int mostOnOneLine(int[][] p) {
    int best = Math.min(p.length, 1);
    for (int i = 0; i < p.length; i++) {
        Map<String, Integer> count = new HashMap<>();
        for (int j = i + 1; j < p.length; j++) {
            int dx = p[j][0] - p[i][0], dy = p[j][1] - p[i][1];
            int g = gcd(Math.abs(dx), Math.abs(dy));
            if (dx < 0 || dx == 0 && dy < 0) g = -g;       // one name per direction
            int same = count.merge(dx / g + "/" + dy / g, 1, Integer::sum);
            best = Math.max(best, same + 1);
        }
    }
    return best;
}
static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }`),
      text("Many solutions store the slope as a `double` in a hash map and call two slopes equal if they are close. That breaks the map: equal keys must have equal hash values, and \"nearly equal\" cannot promise this. Here the direction is a fraction in lowest terms, such as `2/3`. It is exact, and a vertical line is simply `0/1`."),
      text("The time is O(n²) instead of O(n³) for \"each pair, each point\". The code expects different points."),
      heading("Only 3, 5 and 7"),
      text("\"Which is the k-th number that has only the prime factors 3, 5 and 7?\" It begins 1, 3, 5, 7, 9, 15, 21, 25, 27, 35. Each number is an earlier one times 3, 5 or 7. So keep three places in the list."),
      code("Number357.java", `
static long number357(int k) {
    long[] out = new long[k];
    out[0] = 1;
    int three = 0, five = 0, seven = 0;    // whose product comes next
    for (int i = 1; i < k; i++) {
        long a = 3 * out[three], b = 5 * out[five], c = 7 * out[seven];
        out[i] = Math.min(a, Math.min(b, c));
        if (out[i] == a) three++;          // no else: 15 is 3 * 5 and 5 * 3
        if (out[i] == b) five++;
        if (out[i] == c) seven++;
    }
    return out[k - 1];
}`),
      text("15 comes from 3 * 5 and from 5 * 3. Because all three `if` are tested, both places move on, and 15 appears only once."),
      heading("Zeros at the end of n!"),
      text("A zero at the end needs a 2 and a 5. There are more than enough twos, so count the fives. 25 has two of them, 125 three."),
      code("ZerosAtEnd.java", `
static int zerosAtEnd(int n) {             // of n! = 1 * 2 * ... * n
    int count = 0;
    while (n > 0) { n /= 5; count += n; }
    return count;
}`),
      text("For 26: 5 numbers with one five, and one with a second, so 6. Calculating 26! itself would overflow even a `long`."),
      heading("How many twos are written?"),
      text("From 0 to 25, the digit 2 is written 9 times: 2, 12, 20, 21, 22 (twice), 23, 24, 25. Do not count number by number. Ask for each place: how often is a 2 there?"),
      code("DigitTwos.java", `
static long digitTwos(long n) {            // how often is a 2 written in 0..n?
    long count = 0;
    for (long p = 1; p <= n; p *= 10) {    // ones, tens, hundreds ...
        long left = n / (p * 10), digit = n / p % 10, right = n % p;
        count += left * p;
        if (digit > 2) count += p;
        if (digit == 2) count += right + 1;
    }
    return count;
}`),
      text("For 513, a 2 stands 52 times at the ones, 50 times at the tens and 100 times at the hundreds, 202 in total. In such tasks, always write the slow version, too, and compare both for the first few thousand numbers. This one was tested for 0 to 2,999."),
      heading("A number in words"),
      code("Words.java", `
static final String[] SMALL = ("zero one two three four five six seven eight nine ten eleven "
    + "twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen").split(" ");
static final String[] TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
static String words(int n) {               // 0 to 999,999
    if (n < 20) return SMALL[n];
    if (n < 100) return TENS[n / 10] + (n % 10 == 0 ? "" : "-" + SMALL[n % 10]);
    if (n < 1000) return SMALL[n / 100] + " hundred" + (n % 100 == 0 ? "" : " and " + words(n % 100));
    return words(n / 1000) + " thousand" + (n % 1000 == 0 ? "" : " " + words(n % 1000));
}`),
      text("40,312 becomes \"forty thousand three hundred and twelve\". The trick is that the thousands are again a number below 1,000, so the method calls itself. Test the borders: 0, 10, 20, 100, 110, 1,000, 1,001, 999,999. Solutions that work with powers and digit counts often fail exactly at 1,000."),
      heading("Seven from five"),
      text("\"You have a fair random number from 1 to 5. Make one from 1 to 7.\" Two throws give 25 equal cases. Use 21 of them, three for each number, and throw again for the other four."),
      code("Rand7.java", `
static int rand7() {
    while (true) {
        int n = 5 * (rand5() - 1) + rand5() - 1;   // 0 to 24, all equally likely
        if (n < 21) return n % 7 + 1;              // 21 to 24: throw again
    }
}`),
      text("In 700,000 tries, each number came between 99,500 and 100,300 times. `rand5() + rand5()` does not work, because 6 is much more likely than 2. Can it be done without the endless loop? No: with k throws there are 5ᵏ equal cases, and 7 never divides that number."),
    ],
    check: {
      question: "Why is the direction stored as a fraction in lowest terms and not as a `double`?",
      options: ["It needs less memory", "Fractions are faster", "Equal directions then have exactly equal keys in the hash map", "`double` cannot be negative"],
      answer: 2,
      why: "A hash map needs exact equality. Rounded slopes differ in the last digit or have different hash values.",
    },
  },
  {
    slug: "workshop-mixed",
    title: "Workshop: a mixed bag",
    summary: "Judge a game, find the best stretch, pairs with a sum and the distance of two words, shuffle fairly and shrink a document.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("In a real talk nobody tells you the chapter. Before you read each solution, name the family."),
      heading("Who has won?"),
      text("Three in a row, on a board of 3 x 3. For one question, a list of the eight lines is short and easy to check:"),
      code("Winner.java", `
static char winner(String b) {             // nine letters: x, o or .
    int[][] lines = {{0,1,2},{3,4,5},{6,7,8},{0,3,6},{1,4,7},{2,5,8},{0,4,8},{2,4,6}};
    for (int[] l : lines) {
        char c = b.charAt(l[0]);
        if (c != '.' && c == b.charAt(l[1]) && c == b.charAt(l[2])) return c;
    }
    return '.';
}`),
      text("\"And with a board of 1,000 x 1,000, after each move?\" Then do not look at the board again. Keep a sum for each row, column and diagonal. One player adds 1, the other -1."),
      code("Board.java", `
static class Board {                       // any size, O(1) for each move
    final int n; final int[] row, col; int down, up;
    Board(int n) { this.n = n; row = new int[n]; col = new int[n]; }
    boolean wins(int r, int c, int player) {     // player is 1 or -1
        row[r] += player; col[c] += player;
        if (r == c) down += player;
        if (r + c == n - 1) up += player;
        int goal = n * player;
        return row[r] == goal || col[c] == goal || down == goal || up == goal;
    }
}`),
      text("Each move costs O(1). The question \"once or very often?\" decided it. For a small board that is asked very often, you could even calculate all 3⁹ = 19,683 boards in advance."),
      heading("The game with hidden colours"),
      text("One player hides four colours, the other guesses. A hit is the right colour at the right place. A near miss is a right colour at the wrong place."),
      code("Judge.java", `
static int[] judge(String secret, String guess) {
    int hits = 0, common = 0;
    for (int i = 0; i < secret.length(); i++)
        if (secret.charAt(i) == guess.charAt(i)) hits++;
    for (char color : "RYGB".toCharArray())
        common += Math.min(count(secret, color), count(guess, color));
    return new int[] {hits, common - hits};
}
static int count(String s, char c) { return (int) s.chars().filter(x -> x == c).count(); }`),
      text("Count the colours that both have in common, then take away the hits. For the secret `BYYR` and the guess `YYYY`, there are two hits and no near miss. The tempting way asks for each wrong place \"does this colour occur in the secret?\" and reports two near misses that do not exist. Always test games with repeated colours."),
      heading("The best stretch"),
      text("\"Which neighbours in a list have the largest sum?\" At each number, ask only: does the past help me or pull me down?"),
      code("BestStretch.java", `
static int bestStretch(int[] a) {
    int best = a[0], here = a[0];
    for (int i = 1; i < a.length; i++) {
        here = Math.max(a[i], here + a[i]);      // begin new, or go on?
        best = Math.max(best, here);
    }
    return best;
}`),
      text("`[4, -6, 5, -1, 3, -9]` gives 7. What about a list with only negative numbers? This version gives the largest single number. If an empty stretch is allowed, the answer is 0. Ask which one is meant."),
      heading("Pairs with a sum"),
      code("PairsWithSum.java", `
static List<int[]> pairsWithSum(int[] a, int goal) {
    int[] s = a.clone();
    Arrays.sort(s);
    List<int[]> out = new ArrayList<>();
    for (int i = 0, j = s.length - 1; i < j; ) {
        int sum = s[i] + s[j];
        if (sum < goal) i++;
        else if (sum > goal) j--;
        else out.add(new int[] {s[i++], s[j--]});
    }
    return out;
}`),
      text("Sorted, with one finger at each end. If the sum is too small, only the left finger can help. A hash set does it in O(n) without sorting, but needs memory. Clarify how repeats count: here each entry is used once."),
      heading("How often does a word occur?"),
      text("Asked once: go through the book and count. Asked often: go through once and fill a hash map from words to counts, then each question costs O(1). The real work lies in the question what a word is. \"Don't\", \"don't\" and \"DON'T\"? With the full stop at the end? Say your decision."),
      heading("How near are two words?"),
      text("\"What is the smallest distance between `cat` and `window` in this book?\" For many questions, store the places of each word. Two sorted lists of places are then walked like in a merge."),
      code("Nearest.java", `
static int nearest(List<Integer> a, List<Integer> b) {  // sorted places of two words
    int best = Integer.MAX_VALUE;
    for (int i = 0, j = 0; i < a.size() && j < b.size(); ) {
        best = Math.min(best, Math.abs(a.get(i) - b.get(j)));
        if (a.get(i) < b.get(j)) i++; else j++;
    }
    return best;
}`),
      text("Always move the finger that stands further left, because only that can bring the two closer together."),
      heading("Shuffle fairly"),
      text("Each order of the cards must be equally likely."),
      code("Shuffle.java", `
static void shuffle(int[] a, Random r) {
    for (int i = a.length - 1; i > 0; i--) {
        int j = r.nextInt(i + 1);          // 0 to i, i included
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}`),
      text("A tempting version swaps each card with any place of the whole deck. For three cards, that makes 3 * 3 * 3 = 27 equal cases for 6 orders, and 27 cannot be divided by 6. A test with 600,000 shuffles showed it:"),
      code("Expected 100,000 for each order", `
           123      132      213      231      312      321
right    99,780   99,460  100,959   99,897  100,148   99,756
wrong    88,821  110,833  111,151  111,732   88,962   88,501`),
      text("To draw m cards from n, stop after m steps."),
      heading("Make a document smaller"),
      text("XML says each name twice: `<price>12</price>`. If both sides share a list that turns names into numbers, a small code is enough: number of the name, value, end mark. The program walks through the tree and writes: name, its attributes, end, its children, end."),
      text("Three questions show experience. What if the end mark occurs in a text? Send the length before the text instead. What if a new name appears? Give the list a version. And is it worth it? Ordinary compression such as gzip finds repeated names by itself. Measure first."),
    ],
    check: {
      question: "For the hidden colours, the secret is `BYYR` and the guess is `YYYY`. What is right?",
      options: ["2 hits, 2 near misses", "2 hits, 0 near misses", "4 hits", "0 hits, 2 near misses"],
      answer: 1,
      why: "The secret has two Y, and both are already hits. The other two guesses have no partner.",
    },
  },
  {
    slug: "workshop-hard",
    title: "Workshop: hard tasks",
    summary: "Take on seven tasks from the end of a long interview day and see how each falls apart into parts you already know.",
    level: "advanced",
    minutes: 15,
    body: [
      text("Nobody expects a perfect solution here. Say the simple one, name its cost, then ask which work is done twice."),
      heading("The longest word made of others"),
      text("\"Which is the longest word in the list that can be put together from other words of the list?\" Splitting into two parts is not enough: `rainbowcoat` is `rain`, `bow`, `coat`. Ask for each beginning of the word whether it can be built."),
      code("LongestMadeOfOthers.java", `
static String longestMadeOfOthers(List<String> words) {
    Set<String> all = new HashSet<>(words);
    List<String> byLength = new ArrayList<>(words);
    byLength.sort(Comparator.comparingInt(String::length).reversed());
    for (String w : byLength) {
        boolean[] ok = new boolean[w.length() + 1];      // ok[i]: the first i letters work
        ok[0] = true;
        for (int end = 1; end <= w.length(); end++)
            for (int start = 0; start < end; start++)
                if (ok[start] && end - start < w.length() && all.contains(w.substring(start, end)))
                    ok[end] = true;
        if (ok[w.length()]) return w;
    }
    return "";
}`),
      text("The longest words come first, so the first success is the answer. A greedy cut would fail: whoever takes the longest piece first can get stuck, although a shorter one would have worked."),
      heading("Many searches in one text"),
      text("\"Find a hundred short words in one long text.\" Prepare the text once. Each place where a word occurs is the beginning of a suffix, that is, of a piece up to the end. Sort all suffixes, and all hits lie next to each other."),
      code("For banana", `
order   suffix
5       a
3       ana
1       anana
0       banana
4       na
2       nana`),
      code("Places.java", `
static List<Integer> places(String text, Integer[] order, String word) {
    int lo = 0, hi = order.length;         // first suffix that is not smaller
    while (lo < hi) {
        int mid = (lo + hi) >>> 1;
        if (text.substring(order[mid]).compareTo(word) < 0) lo = mid + 1; else hi = mid;
    }
    List<Integer> out = new ArrayList<>();
    while (lo < order.length && text.startsWith(word, order[lo])) out.add(order[lo++]);
    return out;
}`),
      text("\"an\" is found at 3 and 1. One can also put all suffixes into a tree of letters. Built simply, this takes O(n²) memory: a text of 10,000 letters gives up to 50 million nodes. A true suffix tree joins chains of letters and needs only O(n), but few people write one in an interview. If the words are known first and the texts come later, build the tree from the words instead."),
      heading("The middle of a stream"),
      code("Middle.java", `
static class Middle {
    PriorityQueue<Integer> low = new PriorityQueue<>(Comparator.reverseOrder());
    PriorityQueue<Integer> high = new PriorityQueue<>();
    void add(int x) {
        low.add(x);
        high.add(low.remove());            // the largest small one goes over
        if (high.size() > low.size()) low.add(high.remove());
    }
    double get() {
        return low.size() > high.size() ? low.peek() : (low.peek() + (double) high.peek()) / 2;
    }
}`),
      text("A heap for the lower half and one for the upper half. Each new number passes through both, so it always lands on the right side. Look at `(double)`: with whole numbers, the middle between 2 and 3 would be 2."),
      heading("From word to word"),
      text("\"Turn `cold` into `warm`. Change one letter at a time, and each step must be a word.\" It is a graph: words are places, and a road joins two words that differ in one letter. The fewest steps means: search wide."),
      code("Ladder.java", `
static List<String> ladder(String from, String to, Set<String> dictionary) {
    Map<String, String> cameFrom = new HashMap<>();
    cameFrom.put(from, null);
    Deque<String> line = new ArrayDeque<>(List.of(from));
    while (!line.isEmpty()) {
        String w = line.remove();
        if (w.equals(to)) {
            LinkedList<String> way = new LinkedList<>();
            for (String s = w; s != null; s = cameFrom.get(s)) way.addFirst(s);
            return way;
        }
        char[] a = w.toCharArray();
        for (int i = 0; i < a.length; i++) {
            char old = a[i];
            for (a[i] = 'a'; a[i] <= 'z'; a[i]++) {
                String n = new String(a);
                if (dictionary.contains(n) && !cameFrom.containsKey(n)) { cameFrom.put(n, w); line.add(n); }
            }
            a[i] = old;
        }
    }
    return List.of();
}`),
      text("The result is cold, cord, word, ward, warm. The map `cameFrom` marks what was seen and stores the way back at the same time. The roads are not drawn in advance: 26 letters at each place are quicker than comparing all pairs of words."),
      heading("The largest black frame"),
      text("\"Find the largest square whose four sides are black.\" Trying all squares and walking along their sides costs O(n⁴). The walking is repeated work. Calculate once for each cell how many black ones follow to the right and below. Then checking a square costs four looks."),
      code("LargestFrame.java", `
static int largestFrame(boolean[][] black) {
    int n = black.length, best = 0;
    int[][] right = new int[n + 1][n + 1], down = new int[n + 1][n + 1];
    for (int r = n - 1; r >= 0; r--)
        for (int c = n - 1; c >= 0; c--)
            if (black[r][c]) {             // black cells in a row from here
                right[r][c] = 1 + right[r][c + 1];
                down[r][c] = 1 + down[r + 1][c];
            }
    for (int r = 0; r < n; r++)
        for (int c = 0; c < n; c++)
            for (int size = Math.min(right[r][c], down[r][c]); size > best; size--)
                if (right[r + size - 1][c] >= size && down[r][c + size - 1] >= size) best = size;
    return best;
}`),
      text("Now it is O(n³). Do not claim O(n²) because you see two loops. Count the third one, and what is hidden in a method."),
      heading("The rectangle with the largest sum"),
      text("\"A table with positive and negative numbers. Which rectangle has the largest sum?\" There are about n⁴ / 4 rectangles. Adding each up again costs O(n⁶) together. With sums that were prepared, O(n⁴). And with an old friend, O(n³):"),
      code("BestRectangle.java", `
static int bestRectangle(int[][] m) {
    int best = Integer.MIN_VALUE;
    for (int top = 0; top < m.length; top++) {
        int[] sum = new int[m[0].length];            // one number for each column
        for (int bottom = top; bottom < m.length; bottom++) {
            for (int c = 0; c < sum.length; c++) sum[c] += m[bottom][c];
            best = Math.max(best, bestStretch(sum));
        }
    }
    return best;
}`),
      text("Choose the upper and the lower row, and press everything between them into one row of sums. Then the task is the best stretch from the last lesson."),
      text("The prepared sums are worth knowing, too. Let S(r, c) be the sum of everything above and on the left. Then any rectangle costs four looks:"),
      code("Sum of rows r1..r2 and columns c1..c2", `
S(r2, c2) - S(r1-1, c2) - S(r2, c1-1) + S(r1-1, c1-1)`),
      text("The corner is taken away twice, so it is added once again."),
      heading("A rectangle of words"),
      text("\"Every row is a word, and every column is a word. Find the largest.\" Group the words by length. Begin with the largest possible area. Put in rows, and stop as soon as one column is not the beginning of any word. The set `starts` holds all these beginnings, and the empty text too, because the columns are empty before the first row."),
      code("Grow.java", `
static boolean grow(List<String> rows, int height, List<String> rowWords,
                    Set<String> starts, Set<String> columnWords) {
    int width = rowWords.get(0).length();
    for (int c = 0; c < width; c++) {
        StringBuilder column = new StringBuilder();
        for (String r : rows) column.append(r.charAt(c));
        String s = column.toString();
        if (rows.size() == height ? !columnWords.contains(s) : !starts.contains(s)) return false;
    }
    if (rows.size() == height) return true;
    for (String w : rowWords) {
        rows.add(w);
        if (grow(rows, height, rowWords, starts, columnWords)) return true;
        rows.remove(rows.size() - 1);
    }
    return false;
}`),
      text("From `bed, ate, ear, tea, dog, ads` comes `ate / tea / ear`, which reads the same down and across. Stopping early is everything: without it, a million words would be tried for each row. A tree of letters is the usual structure for the beginnings."),
      heading("The million largest"),
      text("A billion numbers, and you want the largest million. Sorting does too much. Keep a heap of a million with the smallest on top:"),
      code("Largest.java", `
static PriorityQueue<Integer> largest(Iterable<Integer> numbers, int k) {
    PriorityQueue<Integer> best = new PriorityQueue<>();   // smallest on top
    for (int x : numbers) {
        if (best.size() < k) best.add(x);
        else if (x > best.peek()) { best.remove(); best.add(x); }
    }
    return best;
}`),
      text("Yes, a heap with the smallest on top for the largest numbers. The top is the door: whoever is not larger does not come in. The cost is O(n log k), and the numbers may come from a file. If all are in memory, quickselect needs only O(n) on average."),
    ],
    check: {
      question: "You look for the ten largest numbers of a stream. Which heap do you use?",
      options: ["One with the largest number on top", "One with the smallest of the ten on top", "Two heaps", "None, only sorting works"],
      answer: 1,
      why: "You must quickly find the one that leaves when a larger number comes.",
    },
  },
  {
    slug: "workshop-objects",
    title: "Workshop: design with objects",
    summary: "Design cards, a help line, a music box, board games, a reader, a puzzle, a chat and files in memory, with one method for all.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("\"Design a deck of cards.\" Such a task is unclear on purpose. There is no right solution, only a clear or an unclear way there."),
      heading("One method for all"),
      steps(
        "Ask what it is for. A deck for one game or for many? A car park for one house or for a city?",
        "Collect the things: usually the nouns.",
        "Who knows whom, and how many? One deck has many cards.",
        "What can each thing do? Go through one full course from beginning to end.",
        "What changes later? Put exactly that behind an interface.",
      ),
      text("Write the names and the important methods first. Say \"getters are clear\" and leave them out."),
      heading("Cards"),
      text("A card has a suit and a rank. What a card is worth depends on the game: an ace counts 1 or 11 in one game, and is the highest in another. So the worth does not belong to the card."),
      code("The game decides the worth", `
enum Suit { CLUBS, DIAMONDS, HEARTS, SPADES }
record Card(Suit suit, int rank) {}              // 1 is the ace, 11 to 13 are pictures

interface Rules { int worth(List<Card> hand); }

class TwentyOne implements Rules {
    public int worth(List<Card> hand) {
        int sum = 0, aces = 0;
        for (Card c : hand) {
            sum += Math.min(c.rank(), 10);
            if (c.rank() == 1) aces++;
        }
        return aces > 0 && sum + 10 <= 21 ? sum + 10 : sum;
    }
}`),
      text("A tempting design is a class `TwentyOneCard extends Card` with an own worth. Then a second game needs a second kind of card, and the worth of an ace, which depends on the rest of the hand, does not fit anywhere."),
      heading("A help line with three levels"),
      text("A call goes to a free helper. If they cannot solve it, it goes to the team lead, and then to the manager. If nobody is free, it waits."),
      list(
        "`Call` knows the caller and the level it needs. `Employee` knows its level and the call it is busy with.",
        "`CallCentre` has for each level the free employees and a queue of waiting calls.",
        "When a call arrives: take somebody free from the needed level, or from a higher one if the rules allow it. If there is nobody, put it into the queue.",
        "When somebody becomes free: look into the queue first. This half is often forgotten, and then the caller waits for ever.",
        "Two calls at the same moment must not get the same person. So assigning happens under one lock.",
      ),
      text("Ask whether a higher level may take simple calls. Both answers are sensible."),
      heading("A music box"),
      text("`Song`, `Album`, `Playlist` as a queue, `Player` with `play`, `pause` and `next`, `Catalogue` for the search, `Account` for credit. The `Player` should not know where songs come from. Then a stream can replace the discs. Something that happens, \"song has ended\", is an event: the display and the queue listen to it."),
      heading("Board games"),
      text("Chess and other games on a board look alike: `Board`, `Piece`, `Move`, `Player`, `Game`."),
      list(
        "`Player` is an interface with one method: `Move choose(Board board)`. A person, a program and a test player fit behind it.",
        "Each kind of piece knows where it could go. Whether a move leaves the own king in danger is known only by the board. So the rules that need everything belong into `Game`.",
        "Keep a list of moves. This gives undo, repeat and \"the same position for the third time\" for free.",
      ),
      text("For a game with stones with a white and a black side, turning over is one rule: walk from the new stone in all eight directions over stones of the other colour until you meet your own. No subclass for black and white: colour is a value that changes."),
      heading("A reader for books online"),
      text("Keep three things apart: `Library` finds books, `Users` manages members, and `Reading` holds who is in which book on which page. A single static list inside the class `Book` seems practical, but it cannot be tested, and there is only one of it for ever. Do not load a whole book for one page."),
      heading("A jigsaw puzzle"),
      text("Each piece has four edges: flat, in or out. Sort them into three heaps. Two flat edges mean a corner, one means the border. Begin with a corner, then lay the border, then the inside, and look only in the heap that can fit. Trying each piece at each place costs O(n²) comparisons, and each fits in four directions."),
      heading("A chat"),
      text("Things: `User`, `Conversation`, `Message`, `Contact request`. The server holds an open connection for each user who is there. Then talk about the difficult points:"),
      list(
        "Is somebody really there? Connections die silently. The app sends a sign of life every half minute, and after two missing ones the user counts as away.",
        "Two servers: which one holds the connection of the receiver? A common table answers.",
        "The same message sent again after a break in the line: give it a number at the sender, so that it is shown once.",
        "Somebody floods the server: limits for each account and address.",
      ),
      text("The lesson about chat in the design cases goes on from here."),
      heading("Files in memory"),
      text("`Folder` and `File` are both an `Entry` with a name, times and a parent. A folder has entries. This pattern is called composite: `size()` of a folder asks all its entries and does not care which kind they are. The content lies in blocks of equal size, and a bit for each block says whether it is free."),
      heading("Tidying up memory"),
      text("\"How would you build a garbage collector in C++?\" The simple form: each object counts its owners, and at zero it goes. The count can lie next to the pointer, in a common helper object, or in the object itself."),
      text("Its limit: two objects that point at each other never reach zero. Therefore Java begins from the other side. It starts at what is surely needed, such as variables of running methods, marks all that can be reached, and frees the rest."),
    ],
    check: {
      question: "Where does the worth of an ace belong in a design for several card games?",
      options: ["Into the class `Card`", "Into a subclass of `Card` for each game", "Into the rules of the game, which see the whole hand", "Into the deck"],
      answer: 2,
      why: "The worth depends on the game and even on the other cards. The card itself stays the same everywhere.",
    },
  },
  {
    slug: "workshop-testing",
    title: "Workshop: how would you test this?",
    summary: "Test a pen, a method, a web page and a cash machine with one plan, and find out why a program crashes in different places.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Developers get these questions, too. The other person wants to see whether you ask before you begin, and whether you think of people who use things wrongly."),
      heading("One plan"),
      steps(
        "Who uses it, and for what?",
        "The normal cases.",
        "The borders: nothing, one, the most, one more than the most.",
        "Wrong use, on purpose and by accident.",
        "Load and time: very often, very long, many at once.",
        "How should it fail? Good things fail gently.",
      ),
      heading("A pen"),
      text("Do not say \"I would write with it\". Ask. \"Who is it for?\" Children from five to ten. \"What do they do?\" Paint on T-shirts. \"Should it stay?\" No, it should go out in the wash."),
      text("It was a pen, and now it is something else: a paint for cloth. Does it go out at 30 degrees, and after three weeks? On wool, and on mum's sofa? What if a child puts it into its mouth? Does it dry out without the cap? Can a five-year-old take the cap off, and a baby not swallow it?"),
      text("And how should it fail? If it is pressed too hard, the tip may get soft, but it must not break into sharp pieces."),
      heading("A method"),
      text("\"Test `boolean canMoveTo(int x, int y)` of a chess piece.\""),
      list(
        "Input: outside the board, -1 and 8, the own field.",
        "Each of the six kinds of piece on an empty board: some allowed fields and some forbidden ones.",
        "Something in the way: an own piece, a foreign one, one behind the goal. The knight jumps.",
        "Special rules: first move of a pawn, king in danger.",
      ),
      text("You cannot try all positions. So choose one from each kind. And test facts that hold everywhere: a rook that can go from a to b on an empty board can also go back."),
      heading("A web page under load, without tools"),
      text("First decide what \"good\" means: 300 users at once, 95 of 100 answers in less than half a second, no errors. Then write a small program with many threads. Each one plays a user: load the page, wait two seconds, go on. Write down each time."),
      code("The heart of a small load test", `
var times = new ConcurrentLinkedQueue<Long>();
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int user = 0; user < 300; user++) pool.submit(() -> {
        for (int i = 0; i < 20; i++) {
            long t = System.nanoTime();
            client.send(request, HttpResponse.BodyHandlers.discarding());
            times.add((System.nanoTime() - t) / 1_000_000);
            Thread.sleep(2000);
        }
        return null;
    });
}
var sorted = times.stream().sorted().toList();
System.out.println("95 of 100 under " + sorted.get(sorted.size() * 95 / 100) + " ms");`),
      text("Look at the slow ones and not at the average. Watch the server at the same time: processor, memory, connections to the database. Raise the load until something breaks, because you want to know what breaks first. And test only systems that are yours, or for which you have permission."),
      heading("A cash machine"),
      text("Who uses it? Also blind people, people with gloves, and thieves. For taking out money alone:"),
      list(
        "Less than the account holds, exactly as much, more.",
        "An amount that the machine cannot build from its notes.",
        "Two machines at the same second, with the last 100 euros.",
        "The line breaks after the booking and before the notes come out. Now somebody has paid for nothing. How is it repaired?",
        "The notes are not taken. The card is forgotten. The power fails.",
      ),
      text("The last points are the interesting ones, because machine and bank must agree even when they cannot talk."),
      heading("Find the mistake"),
      code("C, a countdown that never stops", `
unsigned left;
for (left = 60; left >= 0; left--)
    printf("%d seconds\\n", left);`),
      text("With `left <= 0` as the condition, it would print nothing. With `left >= 0`, as here, it never ends: an `unsigned` value is always at least 0, and after 0 comes 4,294,967,295. Correct is `left > 0`, or `for (left = 61; left-- > 0; )` if 0 belongs to it. And `%d` is for signed numbers, so use `%u`."),
      heading("It crashes, each time somewhere else"),
      text("One thread, only the standard library of C, and ten runs crash at ten places. What could it be?"),
      list(
        "Memory is written where it should not be: behind an array, or through a pointer that was freed. The crash comes much later, somewhere innocent. This is the first suspect.",
        "A variable was never given a value. It contains what happened to lie there.",
        "Something differs in each run: time, random numbers, input, addresses in memory.",
        "The machine is short of something: memory, open files.",
      ),
      text("Then make the chance smaller: fixed input, fixed random numbers. And let tools look: compile with `-fsanitize=address,undefined`, or run it under Valgrind. They stop at the first wrong write and not at the last consequence."),
      note("\"It works in the debugger\" is itself a clue. There, memory often looks different and time runs more slowly."),
    ],
    check: {
      question: "What do you do first when somebody asks how you would test a paper clip?",
      options: ["Bend it until it breaks", "List twenty test cases", "Ask who uses it and for what", "Ask for a specification of the metal"],
      answer: 2,
      why: "Holding paper and being bent into art by a child need different tests.",
    },
  },
  {
    slug: "workshop-scale",
    title: "Workshop: a lot of data, little memory",
    summary: "Find missing and repeated numbers in huge files, spot equal documents, connect two people and plan a daily feed.",
    level: "advanced",
    minutes: 12,
    body: [
      text("These tasks say \"billions\" and \"10 MB\". Do not be frightened. The way is always the same."),
      steps(
        "Solve it as if everything fitted into memory.",
        "Calculate: how much is it really?",
        "Divide it, over passes through the file or over machines.",
        "Repair what the dividing broke: who has what, what if one fails, how to avoid many trips.",
      ),
      code("Numbers to know by heart", `
2^10  about a thousand        1 KB
2^20  about a million         1 MB
2^30  about a billion         1 GB
2^32  4.29 billion            all values of an int
2^32 bits = 2^29 bytes = 512 MB`),
      heading("A number that is not in the file"),
      text("\"A file has four billion whole numbers of 32 bits. Name one that is missing. You have 1 GB of memory.\""),
      text("One bit for each possible number: 512 MB. Go through the file, set the bits, then search for a 0."),
      text("\"And with 10 MB?\" Then two passes. In the first, count how many numbers fall into each block of about a million. A block with fewer than its full count must have a gap. In the second pass, keep bits for this block only."),
      code("Absent.java", `
interface Numbers { void read(IntConsumer each); }

static int absent(Numbers file) {          // two walks through the file
    int block = 1 << 20;                   // about a million numbers each
    int[] count = new int[1 << 12];
    file.read(x -> count[x >>> 20]++);
    int pick = 0;
    while (count[pick] >= block) pick++;   // a block with too few numbers
    int chosen = pick;
    BitSet seen = new BitSet(block);
    file.read(x -> { if (x >>> 20 == chosen) seen.set(x & block - 1); });
    return chosen << 20 | seen.nextClearBit(0);
}`),
      text("The method uses 4,096 counters (16 KB) and 2²⁰ bits (128 KB). The least memory comes when both need the same: about 11,600 blocks, together 93 KB."),
      text("A condition is hidden here: the file has fewer lines than there are values. Then a gap must exist, even if numbers repeat. And ask whether the numbers may be negative, because `x >>> 20` treats them correctly and `x / 1048576` does not."),
      heading("Print the repeated numbers with 4 KB"),
      text("The numbers lie between 1 and 32,000. 4 KB are 32,768 bits. So one bit for each number, and print when the bit was already set. A number that occurs three times is printed twice. Is this wanted? Ask."),
      heading("Equal documents among a billion pages"),
      text("Comparing each with each is hopeless. Calculate a hash value for each page, and compare only pages with the same value."),
      text("How long must it be? Here a well-known answer is wrong. With 32 bits there are 4 billion values, but a billion pages form 5 * 10¹⁷ pairs. By chance alone, about 116 million pairs would have the same value and would be thrown out as copies."),
      code("How many pairs agree by accident, for a billion pages", `
32 bits     116,000,000
64 bits     0.03
128 bits    practically none`),
      text("So 128 bits, and the table needs about 16 bytes for each page and the number of the page: some 30 GB. That is one strong machine, or several: the first bits of the hash value say which machine is responsible."),
      text("\"Equal\" usually means \"nearly equal\" on the web, because each copy has another date in its corner. For this, there are hash values that are similar for similar text, such as simhash."),
      heading("A crawler that does not run in circles"),
      text("Pages point at each other. So remember what was visited, but the address alone is not enough:"),
      list(
        "The same page has many addresses: `?sort=up`, `?session=17`. Bring addresses into one form.",
        "The same content under another address: compare the hash value of the content.",
        "A calendar with a link \"next month\" goes on for ever. Therefore set limits for depth and for each site, and give little priority to pages that look like known ones.",
      ),
      heading("Who connects two people?"),
      text("\"In a network with a billion members, show how A knows B.\" It is a graph, so search wide. But 300 friends of 300 friends of 300 friends are 27 million. Search from both sides and meet in the middle: twice 300 friends of friends instead of one step more."),
      code("The size of the search, with 300 friends each", `
from one side, 4 steps      300^4       8,100,000,000
from both sides, 2 each     2 * 300^2         180,000`),
      text("The data lies on many machines. For each person, ask \"which machine?\", collect the questions, and send one with many names instead of many with one name. Keep people of one region together, because friends often live near each other. Keep \"visited\" in the search and not at the person, because many searches run at once. Stop after a few steps, and say so honestly: \"no short way found\"."),
      heading("Large sets and ranges"),
      text("\"Store terabytes and find all rows between two dates.\" A sorted structure with wide nodes: a B+ tree. All values lie in the leaves, and the leaves are chained. A few reads lead to the first row, and then you walk to the right. A hash table finds single keys faster, but no ranges."),
      heading("A file each evening"),
      text("\"Every evening a partner puts a file with the prices of 5,000 companies onto a server. A thousand users see them on our site. Plan it.\""),
      list(
        "Where to? 5,000 rows a day are 1.3 million a year. Any relational database can do that. One table with company and day as the key. Files or XML would be easy to send but hard to question.",
        "Fetching: ask every few minutes after the expected time. Is the file complete? Compare its size or its check sum. A half file is the most common trouble.",
        "Reading: first into a helper table, check, then move everything in one transaction. The users see yesterday or today, never a mixture.",
        "Doing it twice must do no harm: write with \"insert or update\".",
        "Checks: number of rows as usual, price above zero, highest not below lowest, no jump of 90 percent without a remark.",
        "Watching: raise the alarm when the file is not there by eight. A program that does nothing makes no error message.",
        "Reading by users: the data changes once a day, so a cache answers nearly everything.",
      ),
      text("Half of the points are about running it and not about building it. That is what this question looks for."),
    ],
    check: {
      question: "Why are 32-bit hash values too short to find copies among a billion pages?",
      options: ["They are slow to compare", "They do not fit into an `int`", "With so many pairs, over a hundred million would agree by accident", "They can only be used for numbers"],
      answer: 2,
      why: "The number of pairs grows with the square of the pages. Expect n² / 2 divided by the number of values.",
    },
  },
  {
    slug: "workshop-c-and-cpp",
    title: "Workshop: questions about C and C++",
    summary: "Print the last lines of a file, build a smart pointer, copy a structure with circles, and explain virtual, volatile and hiding.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Apply for a job with C++ only if you have used it. Then these questions come nearly for sure. All code was compiled with g++ in C++17 and run with the checks for memory faults switched on."),
      heading("The last k lines"),
      text("\"Print the last k lines of a file, and read it only once.\" Keep k places in a ring. Each new line replaces the oldest one."),
      code("last_lines.cpp", `
std::vector<std::string> last_lines(std::istream& in, size_t k) {
    std::vector<std::string> ring(k);
    std::string line;
    size_t n = 0;
    while (std::getline(in, line)) ring[n++ % k] = line;   // the oldest is overwritten
    std::vector<std::string> out;
    for (size_t i = n > k ? n - k : 0; i < n; i++) out.push_back(ring[i % k]);
    return out;
}`),
      text("If the file is shorter than k, all lines come. Read with `while (getline(...))`. Asking `in.good()` before reading treats one line too many as read."),
      heading("Map or hash table?"),
      text("`std::map` is a balanced tree: O(log n), always sorted, gives the smallest, the largest and the next one. `std::unordered_map` is a hash table: O(1) on average, without order. A hash table needs a good hash function, an answer to two keys at the same place, and it must grow when it gets full. For ten or twenty entries, a plain sorted `vector` often beats both, because all lies close together in memory."),
      heading("Virtual"),
      text("If a method is `virtual`, the object decides at run time which version runs. If not, the type of the pointer decides at compile time. The usual technique: each class has a table with the addresses of its virtual methods, and each object holds a hidden pointer to the table of its class. The price is one more step for each call, and a pointer in each object."),
      text("The destructor follows the same rule. This is the most important case:"),
      code("What is printed when a child is deleted through Base*", `
without virtual     base gone
with virtual        child gone
                    base gone`),
      text("Without `virtual`, the child is not tidied up. Strictly speaking, the behaviour is not defined at all. Rule: a class from which others inherit gets a virtual destructor, or one that is `protected`."),
      heading("Hiding"),
      code("Why show(\"hi\") would fail", `
struct Printer {
    void show(int n)         { std::cout << "number " << n << "\\n"; }
    void show(const char* s) { std::cout << "text " << s << "\\n"; }
};
struct ColourPrinter : Printer {
    using Printer::show;                   // without this line show("hi") is an error
    void show(int n)         { std::cout << "red number " << n << "\\n"; }
};`),
      text("The compiler looks for the name in the child first. When it finds a `show` there, it does not look further, even if the types do not fit. The line with `using` brings the others back. Write `override` behind methods that replace a virtual one. Then the compiler reports it when you miss."),
      heading("Shallow and deep"),
      text("A shallow copy copies the pointer. Now two objects own one piece of memory, and both free it. A deep copy also copies what lies behind. In modern C++, use `std::string` and `std::vector`, which copy deeply by themselves, and you write no copying code at all. When a class must own something raw, write all of them: destructor, copy, assignment and the two moves. Or forbid copying."),
      heading("A smart pointer"),
      text("\"Write one that counts its users.\" The interesting part is the assignment."),
      code("Counted.cpp", `
template <class T> class Counted {
    T* object;
    size_t* users;
    void leave() { if (--*users == 0) { delete object; delete users; } }
public:
    explicit Counted(T* p) : object(p), users(new size_t(1)) {}
    Counted(const Counted& o) : object(o.object), users(o.users) { ++*users; }
    Counted& operator=(const Counted& o) {
        ++*o.users;                        // first join the new group
        leave();                           // then leave the old one
        object = o.object; users = o.users;
        return *this;
    }
    ~Counted() { leave(); }
    T& operator*() const { return *object; }
    T* operator->() const { return object; }
};`),
      text("Two mistakes are frequent. Whoever only takes over the new object forgets to leave the old one, and it is never freed. And whoever leaves first and joins afterwards breaks on `p = p`, because the object is gone when it is needed. Joining first solves both."),
      text("In real code there is `std::unique_ptr` for one owner and `std::shared_ptr` for several. The counter of `shared_ptr` is safe with threads, this one is not. Two objects that hold each other are never freed. `std::weak_ptr` breaks the circle."),
      heading("Copy a structure with circles"),
      text("Each node has two pointers to any nodes, perhaps back to the first. Remember for each original its copy."),
      code("copy.cpp", `
struct Knot { int value; Knot* a; Knot* b; };

Knot* copy(Knot* k, std::unordered_map<Knot*, Knot*>& done) {
    if (!k) return nullptr;
    if (auto it = done.find(k); it != done.end()) return it->second;
    Knot* n = new Knot{k->value, nullptr, nullptr};
    done[k] = n;                           // before following the pointers
    n->a = copy(k->a, done);
    n->b = copy(k->b, done);
    return n;
}`),
      text("Enter the copy into the map before you follow the pointers. Otherwise a circle never ends."),
      heading("volatile"),
      text("`volatile` tells the compiler: this value may change without your doing, so read it from memory each time. It is meant for registers of devices and for signal handlers. It does not make a program safe with threads, although many texts say so: it neither orders other accesses nor makes `x++` one step. Use `std::atomic` or a lock. In Java, `volatile` means more: there it does order the accesses between threads."),
      code("Read from right to left", `
volatile int* p            pointer to an int that may change
int* volatile p            pointer that may change itself
volatile int* volatile p   both`),
      heading("Memory at a round address"),
      text("\"Write a malloc whose address is a multiple of 128.\" Ask for more, go up to the next multiple, and remember the original just before it."),
      code("aligned.cpp", `
void* aligned_get(size_t bytes, size_t align) {      // align: a power of two
    void* raw = std::malloc(bytes + align - 1 + sizeof(void*));
    if (!raw) return nullptr;
    uintptr_t p = (reinterpret_cast<uintptr_t>(raw) + sizeof(void*) + align - 1) & ~(uintptr_t)(align - 1);
    reinterpret_cast<void**>(p)[-1] = raw;           // remember the real start
    return reinterpret_cast<void*>(p);
}
void aligned_release(void* p) { if (p) std::free(static_cast<void**>(p)[-1]); }`),
      text("`& ~(align - 1)` clears the last bits, so it works for powers of two. In real life, `std::aligned_alloc` does it."),
      heading("A table with one malloc"),
      code("grid.cpp", `
int** new_grid(size_t rows, size_t cols) {
    char* block = static_cast<char*>(std::malloc(rows * sizeof(int*) + rows * cols * sizeof(int)));
    if (!block) return nullptr;
    int** row = reinterpret_cast<int**>(block);
    int* cells = reinterpret_cast<int*>(block + rows * sizeof(int*));
    for (size_t r = 0; r < rows; r++) row[r] = cells + r * cols;
    return row;                            // one free(row) gives everything back
}`),
      text("First come the pointers to the rows, then all cells. One request, one release, and the cells lie side by side, which is fast. You write `t[r][c]` as usual."),
      heading("Which byte comes first?"),
      code("little_endian.cpp", `
bool little_endian() {
    uint32_t one = 1;
    unsigned char first;
    std::memcpy(&first, &one, 1);          // the byte with the lowest address
    return first == 1;
}`),
      text("Little-endian means that the smallest byte lies at the lowest address. Your computer almost certainly works like this. In networks, the largest byte goes first."),
    ],
    check: {
      question: "A smart pointer assigns by taking over the new object and raising its counter. What is missing?",
      options: ["Nothing", "A check for zero", "Leaving the old object, whose counter must go down", "A virtual destructor"],
      answer: 2,
      why: "Otherwise the old object is never freed. Join the new one first, then leave the old one, and `p = p` works as well.",
    },
  },
  {
    slug: "workshop-java-and-data",
    title: "Workshop: questions about Java and databases",
    summary: "Explain final and finally, generics, reflection and private constructors, and write the joins that interviewers love.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("If you do not know an answer, do not guess in silence. \"I am not sure. Let me think how I would have built it.\" A sensible way to an answer is worth nearly as much as the answer."),
      heading("Three words that look alike"),
      list(
        "`final`: a variable gets no new value, a method is not overridden, a class has no children. A `final` list can still get new elements. Only the name is tied.",
        "`finally`: this block runs after `try`, whatever happened.",
        "`finalize`: an old method that the garbage collector might call at some time, or never. It has been marked for removal since Java 18. Use `try` with resources.",
      ),
      heading("Does finally run after a return?"),
      text("Yes. And it can do odd things:"),
      code("Finally.java", `
static int number() {
    int n = 1;
    try { return n; }                      // the 1 is put aside
    finally { n = 2; }                     // runs, but comes too late
}
@SuppressWarnings("finally")
static int worse() {
    try { throw new IllegalStateException("lost"); }
    finally { return 3; }                  // the exception disappears
}`),
      text("`number()` returns 1, because the value was put aside before `finally` ran. `worse()` returns 3, and the exception is lost without a trace. So never write `return` in `finally`. It does not run if the whole program ends before, for example by `System.exit` or a power cut."),
      heading("A private constructor"),
      text("Nobody outside can call `new`. That is useful for helper classes with only static methods, for factories such as `List.of`, and for something that may exist only once. Such a class also cannot get children, except classes nested inside it."),
      heading("Generics and templates"),
      text("In Java, `List<String>` and `List<Integer>` are the same class at run time. The compiler checks the types and then erases them. Therefore `new T()`, `new T[10]` and `List<int>` do not work, and a static field exists once for all."),
      text("C++ makes a new class for each type: `vector<int>` and `vector<string>` have nothing in common. So `new T()`, whole numbers as parameters, and an own version for one type are possible. The price is longer compiling, larger programs, and messages that fill the screen."),
      text("Java has borders for it: `<T extends Comparable<T>>`, `List<? extends Number>` to take out and `List<? super Integer>` to put in."),
      heading("Reflection"),
      text("A program looks at classes while it runs: which methods are there, call this one by its name, make an object of a class whose name stands in a file. Spring, JUnit and JSON libraries live on it. For your own code it is rarely right: no check by the compiler, slower, and it breaks silently when somebody renames a method. Since Java 9, modules can also forbid access to private parts."),
      heading("Count the calls of a map"),
      text("\"How often does the program call `get` and `put`?\" The first idea is to extend `HashMap`. But does `putAll` call your `put`? That is an inner detail, and it may change. Wrap the map instead:"),
      code("CountingMap.java", `
static class CountingMap<K, V> extends AbstractMap<K, V> {
    private final Map<K, V> inner;
    private final LongAdder gets, puts;
    CountingMap(Map<K, V> inner, LongAdder gets,
                LongAdder puts) {
        this.inner = inner; this.gets = gets; this.puts = puts;
    }
    @Override public V get(Object k) { gets.increment(); return inner.get(k); }
    @Override public V put(K k, V v) { puts.increment(); return inner.put(k, v); }
    @Override public Set<Entry<K, V>> entrySet() { return inner.entrySet(); }
}`),
      text("Now the maps share the counters that you give them, which is better than static ones: two tests do not disturb each other. In the run, `putAll` with two entries counted as two calls of `put`, because `AbstractMap` promises to use `put`."),
      heading("How many people in each department?"),
      text("The trap is the department without people."),
      code("Two counts", `
select d.name, count(*) as wrong, count(p.id) as correct
from department d
left join person p on p.department_id = d.id
group by d.id, d.name;`),
      code("Result", `
 name    | wrong | correct
 Kitchen |     2 |       2
 Garden  |     1 |       1
 Office  |     1 |       0`),
      text("The left join keeps the office and fills in empty fields. `count(*)` counts this row, too. `count(p.id)` counts only real values."),
      heading("The joins"),
      text("With three departments and four people, one of them without a department:"),
      code("How many rows come out", `
inner join    3     only pairs that fit
left join     4     and the office without people
right join    4     and the person without a department
full join     5     both
cross join   12     each with each`),
      heading("The best tenth"),
      text("\"List the students with the best average, only the top 10 percent.\" The difficult part is to say what happens with equal marks, and to sort in the right direction."),
      code("PostgreSQL", `
with average as (
  select student_id, avg(points) as a from mark group by student_id
), ranked as (
  select student_id, a, rank() over (order by a desc) as r, count(*) over () as n
  from average
)
select s.name, round(a, 1)
from ranked join student s on s.id = ranked.student_id
where r <= ceil(n * 0.10)
order by r;`),
      text("With `rank()`, students with equal results are in together or out together. A version with \"top 10 percent\" that forgets `desc` lists the worst ones. It looks right as long as nobody reads the numbers."),
      heading("Draw the tables"),
      text("People, companies, and who works where. One table for people, one for companies, one for the work itself, with the date of beginning and the salary, because these belong neither to the person nor to the company alone. Somebody can have several phone numbers, so they get a table of their own."),
      text("Ask about the exceptions. Can somebody rent two flats? Work in two companies? \"Only one\" is simpler, and expensive to change later."),
      heading("Store it twice?"),
      text("Normal form means: each fact stands in one place. Denormalised means: some facts are copied, so that reading needs no join. It makes reading faster and writing slower, and two copies can disagree. So first look for a missing index, then for a materialised view that the database keeps up to date, and only then copy by hand."),
    ],
    check: {
      question: "A left join from departments to people. Which count is 0 for an empty department?",
      options: ["`count(*)`", "`count(1)`", "`count(p.id)`", "`count(d.id)`"],
      answer: 2,
      why: "The left join delivers one row for the empty department, with nothing in the fields of the person. Only a count of such a field gives 0.",
    },
  },
  {
    slug: "workshop-machine-and-network",
    title: "Workshop: questions about machine and network",
    summary: "Explain memory pages, a key press, branch guessing and queue depth, and follow an address from the browser to the page and back.",
    level: "advanced",
    minutes: 12,
    body: [
      text("For most jobs you need the outline. For work on devices or networks you need more. Say how deep you can go, and begin at the top."),
      heading("Virtual memory"),
      text("Each program believes that it has the whole memory for itself. The processor translates its addresses, page by page, usually 4 KB each. If a page is not in memory when it is needed, there is a page fault: the system brings it and continues the program."),
      text("If the programs need more pages than fit, each one pushes out the pages of the others. The machine then does little else than fetch pages. This is called thrashing. Signs: the disk is busy, the processor waits, and everything crawls. The cure is fewer programs or more memory, and not more threads."),
      heading("Stack and heap"),
      text("A call puts its variables onto the stack, and when it returns, they are gone. What must live longer goes onto the heap, where somebody must free it: you in C, the garbage collector in Java. Each thread has its own stack, and all share one heap."),
      heading("Guessing at a branch"),
      text("A modern processor works on many commands at once, like a production line. At an `if`, it does not yet know how it goes on. So it guesses, with a small memory of earlier branches, among them the branch target buffer, which stores where a jump led the last time. If the guess is right, nothing is lost. If it is wrong, the half-done work is thrown away, some 10 to 20 cycles. That is why counting the large values of a sorted array can be faster than of a mixed one."),
      heading("Devices that write by themselves"),
      text("With direct memory access (DMA), a disk or network card writes straight into memory while the processor does other things, and reports with an interrupt when it is done. The buffer may belong to a user program, but only if the system has checked it and pinned it there, so that the page does not move in the middle."),
      heading("What happens when you press a key?"),
      steps(
        "The keyboard notices which switch closed and sends its number. Releasing sends another message.",
        "A USB keyboard is asked by the computer very often, for example 1,000 times a second. Older ones raised an interrupt by themselves.",
        "The controller raises an interrupt. The processor stops, saves its place, and runs the routine for it.",
        "The driver translates the number, and the system hands it to the window in front.",
        "The layout turns it into a letter: the same key is `y` or `z` depending on the country.",
        "The program changes its text and draws it anew.",
      ),
      heading("Overwriting the stack"),
      text("A program writes 200 letters into a field for 50. The rest lands on what lies next to it, for example on the address to which the method will return. This is how attackers take over programs. Protection comes in layers: check lengths, a secret value in front of the return address that is tested before returning (`-fstack-protector-strong`), memory that is either writable or executable, and addresses that differ at each start. Languages such as Java check each index. But inside one process nothing is truly separated. If you do not trust a piece of code, give it a process of its own."),
      text("\"And how do you stop people from taking your program apart?\" You cannot. You can remove names and make it harder to read. Whatever must stay secret belongs on your server and never into the program that you hand out."),
      heading("How deep must the queue be?"),
      text("\"In each period of 400 ns, up to 80 words arrive, one each 4 ns. The reader needs 3 ns to read a word and 2 ns to process it. How many places does the queue need?\""),
      text("On average it fits exactly: 80 * 5 = 400. The worst case is a crowd: 80 words at the end of one period and 80 at the beginning of the next, without a gap. These 160 words arrive in 640 ns. In this time the reader finishes 640 / 5 = 128. So 32 stay, plus one that is being written and one that is being read: 34. A small simulation gives 34 as well."),
      text("The idea is more important than the number: the average decides whether it works at all, and the worst crowd decides how large the buffer must be."),
      heading("From the address to the page"),
      steps(
        "The browser takes the address apart: protocol, name, path. Perhaps it has the page in its cache.",
        "The name becomes an IP address: cache of the browser, of the system, then the resolver, which asks the root servers, those for `.com`, and those of the domain.",
        "A connection is opened: TCP with three messages, then TLS, where the server proves its name and both agree on a key. With HTTP/3, QUIC does both in one.",
        "The request goes out: `GET /path`, with headers and cookies. Often a load balancer or a CDN receives it.",
        "The server answers with a status and HTML.",
        "The browser reads it, asks for styles, scripts and pictures, and draws.",
        "The connection stays open for a while for the next request.",
      ),
      text("Go deep where you feel at home, and offer it: \"I can say more about DNS or about the drawing.\""),
      heading("Same network or not?"),
      text("Your computer has 172.20.77.9 with the mask 255.255.248.0, or `/21`. The mask says which bits name the network."),
      code("AND, bit by bit, for the third number", `
address   77    01001101
mask     248    11111000
network   72    01001000      so 172.20.72.0/21, up to 172.20.79.255`),
      text("If the goal has the same network, the computer asks \"who has this address?\" (ARP) and sends directly. If not, it sends to the router, whose table knows the next hop. This decision is made at the network layer. The old classes A, B and C are history. Since the nineties, the length of the mask is always written along."),
      heading("How routers learn the way"),
      list(
        "RIP: each router tells its neighbours its distances. Simple, slow to notice failures, at most 15 hops.",
        "OSPF: each router tells everybody about its own lines. So all know the same map and calculate the shortest way with Dijkstra. Used inside companies.",
        "BGP: between the companies that form the internet. It announces who can reach which addresses, and over whom. Contracts count more than speed.",
      ),
      heading("IPv4 and IPv6"),
      text("32 bits against 128 bits: 4.3 billion addresses against 3.4 * 10³⁸. In IPv6 there is no broadcast, addresses can configure themselves, the header is simpler, and nobody needs to hide many devices behind one address. In `2001:db8::17`, the `::` stands for a run of zeros and may occur once."),
      heading("TCP and UDP"),
      text("TCP: everything arrives, in order, or you learn that it failed. Each piece is confirmed, and what is not confirmed is sent again. The receiver says how much room it has (flow control). The sender feels its way to what the network can carry (congestion control): first doubling with each round trip, then a little more each time, and clearly less after a loss."),
      text("UDP: send and forget. For names, games, calls, and as the base of QUIC."),
    ],
    check: {
      question: "The words in a queue arrive on average exactly as fast as they are read. Why is a large buffer still needed?",
      options: ["Because the reader could crash", "Because they can arrive in a crowd, faster than they are read for a while", "Because buffers must be powers of two", "No buffer is needed"],
      answer: 1,
      why: "The average says nothing about the crowds. The worst one decides the size.",
    },
  },
  {
    slug: "workshop-threads",
    title: "Workshop: questions about threads",
    summary: "Compare threads and processes, avoid deadlocks by order, let steps run in turn, build one object once, and measure a switch.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You will seldom be asked to write much code with threads. But nearly everybody asks what a deadlock is."),
      heading("Process and thread"),
      text("A process has memory of its own. Others cannot look inside. They talk through files, pipes or the network. Threads live inside a process and share its memory. Each has only its own stack and its place in the program."),
      text("So threads are cheap to start and quick to talk, and one can ruin the data of all others. If a process crashes, the others go on."),
      heading("What does a switch cost?"),
      text("\"How would you measure the time of a context switch?\" You cannot see it directly, because the system decides when it happens. But you can force it: let two threads throw a ball to each other. Nobody can go on without the other."),
      code("MicrosPerSwitch.java", `
static double microsPerSwitch(int rounds) throws Exception {
    var ping = new SynchronousQueue<Integer>();
    var pong = new SynchronousQueue<Integer>();
    Thread other = new Thread(() -> {
        try { for (int i = 0; i < rounds; i++) pong.put(ping.take()); }
        catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    });
    other.start();
    long t = System.nanoTime();
    for (int i = 0; i < rounds; i++) { ping.put(i); pong.take(); }
    return (System.nanoTime() - t) / 1000.0 / rounds / 2;
}`),
      text("In a small cloud machine, this gave about 1.3 microseconds for each throw. Say what it contains: also the cost of the queue, and perhaps no true switch if the threads run on two cores. Run it once to warm up, and repeat it, because other programs disturb it. Between two processes the same works with two pipes."),
      heading("Deadlock"),
      text("Four conditions must hold at the same time:"),
      steps(
        "Only one can have the thing at a time.",
        "Whoever has something may wait for more.",
        "Nobody can take it away.",
        "They wait in a circle.",
      ),
      text("Break one, and there is no deadlock. Usually it is the circle: everybody takes the locks in the same order."),
      code("Account.java", `
record Account(int id, Lock lock, long[] cents) {
    static void pay(Account from, Account to, long amount) {
        Account one = from.id < to.id ? from : to, two = one == from ? to : from;
        one.lock.lock();                   // always the smaller number first
        try {
            two.lock.lock();
            try { from.cents[0] -= amount; to.cents[0] += amount; }
            finally { two.lock.unlock(); }
        } finally { one.lock.unlock(); }
    }
}`),
      text("Two threads that sent money in opposite directions 200,000 times each finished without trouble. Without the first line, they would soon stand still. Other ways: `tryLock` with a time limit, then let go of everything and try again. Or age decides: an older one may wait for a younger one, but a younger one that meets an older one must give up and begin again. Then no circle can arise. A lock manager can also draw a graph of who waits for whom, and refuse a lock that would close a circle."),
      heading("In turn: A, then B, then C"),
      text("Three threads call `first`, `second` and `third` in any order. The work should happen in this order, again and again. A semaphore is a box with permits."),
      code("InTurn.java", `
static class InTurn {
    private final Semaphore a = new Semaphore(1), b = new Semaphore(0), c = new Semaphore(0);
    void first(Runnable r)  throws InterruptedException { a.acquire(); r.run(); b.release(); }
    void second(Runnable r) throws InterruptedException { b.acquire(); r.run(); c.release(); }
    void third(Runnable r)  throws InterruptedException { c.acquire(); r.run(); a.release(); }
}`),
      text("Only the first box has a permit at the beginning. Each step takes from its box and puts one into the next. With fifteen threads that were started in the wrong order, the output was `ABC ABC ABC ABC ABC`."),
      text("If it should happen only once, use `CountDownLatch` or `CompletableFuture`: `runAsync(a).thenRun(b).thenRun(c)`. Shorter, and nobody waits in a thread."),
      heading("Exactly one object"),
      text("\"Write a class of which only one object exists, safe with threads.\" In Java:"),
      code("Settings.java", `
final static class Settings {
    private Settings() {}
    private static class Holder { static final Settings ONE = new Settings(); }
    static Settings get() { return Holder.ONE; }     // made at the first call
}`),
      text("The machine loads the inner class at the first call and takes care that it happens once. An `enum` with one value is even shorter. In C++11 and later:"),
      code("only.cpp", `
template <class T> T& only() {
    static T object;                       // made once, even with many threads
    return object;
}`),
      text("The older way tests for null, takes a lock, and tests again. In this form it is broken: another thread can see the address before the object is finished. In Java it needs `volatile`, in C++ an atomic pointer. And if the constructor throws, a lock that is released by hand stays closed for ever. So prefer the short forms. Then ask whether you need it at all. An object that is passed in is easier to test than one that everybody fetches."),
      heading("Two methods, one object"),
      code("Till.java", `
static class Till {
    synchronized void sell() { rest(); }
    synchronized static void closeAll() { rest(); }
    void look() { rest(); }
}`),
      text("Each method takes 300 ms. Two threads call at the same time:"),
      code("Measured", `
sell + sell, same object       601 ms    one waits
sell + look, same object       300 ms    look needs no lock
sell + sell, two objects       300 ms    two locks
sell + closeAll                300 ms    the class has its own lock`),
      text("`synchronized` locks an object and not the method. Therefore `look` may see half-finished data while `sell` is at work. If both use the same fields, both need the lock."),
      note("With threads, a test that passes proves little. Explain why the code must be right: which data is shared, which lock protects it, in which order locks are taken."),
    ],
    check: {
      question: "Two threads call `sell` on two different objects of `Till`. What happens?",
      options: ["One waits for the other", "Both run at the same time", "Deadlock", "An exception"],
      answer: 1,
      why: "A `synchronized` method locks its own object. Two objects mean two locks.",
    },
  },
  {
    slug: "answers-that-look-right",
    title: "Answers that look right",
    summary: "Train your eye on fifteen solutions that pass the first example and fail later, and learn the tests that catch each kind.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A solution can be explained well, look neat, and be wrong. Many well-known answers in circulation are. Cover the right side, and find the fault before you read on."),
      heading("Borders"),
      list(
        "Adding digit lists with `carry = sum > 10 ? 1 : 0`. A sum of exactly 10 loses its carry. Test 5 + 5.",
        "Setting bits from `low` to `high` with a mask of `high - low` bits. One is missing. Test a range of one single bit.",
        "A number in words, whose length is found by `while (pow(10, len) < n)`. For 1,000 the length is 3 and not 4. Test every power of ten and its neighbours.",
        "Binary search with `(lo + hi) / 2`. For arrays with more than a billion entries the sum overflows. Use `(lo + hi) >>> 1`.",
      ),
      heading("Repeats"),
      list(
        "A near miss in the colour game for each wrong place whose colour occurs somewhere. Test a guess with four equal colours.",
        "All orders of a word, for \"noon\" 24 instead of 6.",
        "A minimum stack that uses `<` instead of `<=`. Push 3 twice, take one away, and ask for the minimum.",
      ),
      heading("Never ending"),
      list(
        "Paint bucket: filling with the colour that is already there.",
        "Counting ones in a negative number with `>>`.",
        "A search in a graph without marks.",
      ),
      heading("Rounding"),
      list(
        "The middle of two whole numbers with `(a + b) / 2`. For 2 and 3 it says 2.",
        "Slopes as `double` keys in a hash map.",
        "\"0.1 can be written in binary, my program stopped.\" It had received a rounded value.",
      ),
      heading("Quietly wrong"),
      list(
        "`count(*)` after a left join. Empty groups count 1.",
        "The best tenth without `desc`.",
        "The longest tower from neighbours only, although one may leave people out.",
        "32-bit hash values for a billion documents.",
        "Shuffling by swapping with any place of the whole deck.",
        "Swapping with XOR when both are the same place.",
      ),
      code("See it: a swap that deletes", `
int[] a = {7, 8};
int i = 0, j = 0;
a[i] ^= a[j];     // 7 ^ 7 = 0
a[j] ^= a[i];
a[i] ^= a[j];
// a[0] is now 0`),
      heading("Wrong cost"),
      list(
        "\"Two loops, so O(n²)\", while a method inside the loop walks through the array again.",
        "\"Hash map, so O(1)\", while the key is a text of a thousand letters that must be read each time.",
        "Fibonacci with two calls: not O(n) but exponential.",
        "`text += word` in a loop.",
      ),
      heading("The test bag"),
      text("Take these cases with you to every task:"),
      code("For almost everything", `
nothing            null, empty, 0
one                a single element
two                in order, and the wrong way round
all equal          5 5 5 5
borders            first and last place, exactly full, 9 -> 10, 999 -> 1000
sign               negative, the smallest int
twice              the same call again, both arguments the same object
large              does it still fit into int? into the stack?`),
      text("And one test that beats them all: write the slow, obviously right version, too. Then let both work on thousands of small random inputs and compare."),
      code("Compare fast and slow", `
Random r = new Random(1);
for (int round = 0; round < 10_000; round++) {
    int[] a = r.ints(r.nextInt(8) + 1, -9, 10).toArray();
    int slow = Integer.MIN_VALUE;
    for (int i = 0; i < a.length; i++)
        for (int j = i, sum = 0; j < a.length; j++) slow = Math.max(slow, sum += a[j]);
    if (slow != bestStretch(a)) throw new AssertionError(Arrays.toString(a));
}`),
      text("Small inputs with small values are best: they contain repeats and borders by themselves, and a failure can be followed by hand. Most solutions of this workshop were tested in this way."),
      note("Say in the talk: \"I have checked the normal case. Now I look for equal values, empty input and overflow.\" This sentence alone puts you ahead of many."),
    ],
    check: {
      question: "You have 30 seconds left for one test of \"add two numbers stored as digit lists\". Which one do you take?",
      options: ["12 + 34", "0 + 0", "99 + 1", "5 + 4"],
      answer: 2,
      why: "It has different lengths, a sum of exactly 10, a carry that goes on, and a new digit at the end. Four borders in one test.",
    },
  },
];
