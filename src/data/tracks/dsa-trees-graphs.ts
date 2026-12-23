import { animation, code, easy, hard, heading, list, medium, note, steps, text } from "../blocks";
import type { Track } from "../types";

export const dsaTreesGraphs: Track = {
  id: "dsa-trees-graphs",
  title: "DSA 3: Trees and graphs",
  description: "Family trees, word trees, maps of cities and lists of tasks. Learn to walk through things that branch.",
  lessons: [
    {
      slug: "walking-through-a-tree",
      title: "Walking through a tree",
      summary: "Meet roots, children and leaves, and learn the four ways to visit every place in a tree.",
      level: "beginner",
      minutes: 9,
      body: [
        text("A family tree shows a grandmother at the top, her children below her, and their children below them. A tree in programming looks the same. It grows from top to bottom, and nobody has two parents."),
        code("A small tree", `
        8            8 is the root
      /   \\
     3     10        3 and 10 are its children
    / \\      \\
   1   6      14     1, 6 and 14 have no children: leaves`),
        text("If each node has at most two children, it is a binary tree. Folders on your computer, the parts of a web page and the menu of an app are trees as well."),
        code("Tree.java", `
class Tree {
    int value;
    Tree left, right;

    Tree(int value, Tree left, Tree right) {
        this.value = value;
        this.left = left;
        this.right = right;
    }
}`),
        heading("Three ways that go deep"),
        text("At each node there are three things to do: visit it, walk through the left side, walk through the right side. The only question is when you visit the node itself."),
        animation("tree-walk"),
        code("Walks.java", `
static void pre(Tree node, List<Integer> out) {      // node first:  8 3 1 6 10 14
    if (node == null) return;
    out.add(node.value);
    pre(node.left, out);
    pre(node.right, out);
}

static void in(Tree node, List<Integer> out) {       // node between: 1 3 6 8 10 14
    if (node == null) return;
    in(node.left, out);
    out.add(node.value);
    in(node.right, out);
}

static void post(Tree node, List<Integer> out) {     // node last:   1 6 3 14 10 8
    if (node == null) return;
    post(node.left, out);
    post(node.right, out);
    out.add(node.value);
}`),
        list(
          "Preorder: copy a tree, or print folders with their content below them.",
          "Inorder: gives sorted numbers if it is a search tree.",
          "Postorder: when the children must be finished first. To delete a folder, you delete what is inside it first.",
        ),
        heading("One way that goes floor by floor"),
        text("Sometimes you want all nodes of the first floor, then the second, and so on. Use a queue. Whoever leaves the queue puts their children at the end."),
        code("Floors.java", `
static List<List<Integer>> floors(Tree root) {
    List<List<Integer>> result = new ArrayList<>();
    Queue<Tree> line = new ArrayDeque<>();
    if (root != null) line.add(root);
    while (!line.isEmpty()) {
        List<Integer> floor = new ArrayList<>();
        for (int n = line.size(); n > 0; n--) {      // exactly this floor
            Tree node = line.remove();
            floor.add(node.value);
            if (node.left != null) line.add(node.left);
            if (node.right != null) line.add(node.right);
        }
        result.add(floor);
    }
    return result;                                   // [[8], [3, 10], [1, 6, 14]]
}`),
        text("What does somebody see who looks at the tree from the right? The last node of each floor. Many problems are only a small question about these floors."),
        note("Every walk visits each node once, so it is O(n). The recursion needs as much memory as the tree is high. For a tree that is only one long branch, that can be too much for Java."),
      ],
      check: {
        question: "You want to delete a folder with everything in it. Which order fits?",
        options: ["The folder first, then its content", "The content first, then the folder", "Floor by floor from the top", "The order does not matter"],
        answer: 1,
        why: "A folder can only go when it is empty. The children come first, which is postorder.",
      },
      practice: [...easy(["binary-tree-inorder-traversal", "Binary Tree Inorder Traversal"], ["binary-tree-preorder-traversal", "Binary Tree Preorder Traversal"], ["binary-tree-postorder-traversal", "Binary Tree Postorder Traversal"]), ...medium(["binary-tree-level-order-traversal", "Binary Tree Level Order Traversal"], ["binary-tree-zigzag-level-order-traversal", "Binary Tree Zigzag Level Order Traversal"], ["binary-tree-right-side-view", "Binary Tree Right Side View"]), ...hard(["vertical-order-traversal-of-a-binary-tree", "Vertical Order Traversal of a Binary Tree"])],
    },
    {
      slug: "what-should-the-children-report",
      title: "What should the children report?",
      summary: "Solve most tree problems with one question, from the height of a tree to its longest path.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("A teacher wants to know how many pupils are in the school. She does not walk through all rooms. She asks each class teacher, and adds the numbers. Each class teacher asks the group leaders. Trees are solved in the same way: ask your children, combine their answers, and report to your parent."),
        code("Height.java", `
static int height(Tree node) {
    if (node == null) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
}

static boolean same(Tree a, Tree b) {
    if (a == null || b == null) return a == b;
    return a.value == b.value && same(a.left, b.left) && same(a.right, b.right);
}

static Tree mirror(Tree node) {
    if (node == null) return null;
    return new Tree(node.value, mirror(node.right), mirror(node.left));
}`),
        heading("Report one thing, remember another"),
        text("What is the longest path between any two nodes? At each node, the best path that has its top there is the height on the left plus the height on the right. But to your parent you can only report one side, because a path cannot go down twice and also up."),
        code("LongestPath.java", `
static int longest;

static int longestPath(Tree root) {
    longest = 0;
    depth(root);
    return longest;
}

static int depth(Tree node) {
    if (node == null) return 0;
    int left = depth(node.left), right = depth(node.right);
    longest = Math.max(longest, left + right);     // remember: both sides
    return 1 + Math.max(left, right);              // report: only the better side
}`),
        text("The same shape solves the path with the largest sum. There you also ignore a child that reports a negative number."),
        heading("Is it balanced?"),
        text("A tree is balanced if the two sides of each node differ by at most one floor. You could calculate the height again for each node, but that repeats a lot of work. Report the height, or -1 as a warning sign. Once somebody reports -1, everybody passes it on."),
        code("Balanced.java", `
static int check(Tree node) {
    if (node == null) return 0;
    int left = check(node.left), right = check(node.right);
    if (left < 0 || right < 0 || Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
}`),
        heading("Who is the closest common relative?"),
        text("Two cousins look for their closest common grandparent. Ask both sides, \"Have you seen one of the two?\" If both sides say yes, it is you. If only one side does, pass on its answer."),
        code("CommonAncestor.java", `
static Tree common(Tree node, Tree a, Tree b) {
    if (node == null || node == a || node == b) return node;
    Tree left = common(node.left, a, b), right = common(node.right, a, b);
    if (left != null && right != null) return node;
    return left != null ? left : right;
}`),
        heading("Three questions for every tree problem"),
        steps(
          "What do I return when there is no node?",
          "What must each child report so that I can calculate my answer?",
          "Do I have to remember something that is different from what I report?",
        ),
        note("Do not think about the whole tree. Think about one node with two children who already know their answers. The recursion does the rest."),
      ],
      check: {
        question: "Why does `depth` report only the better side, although the longest path may use both?",
        options: ["To save memory", "A path that goes on to the parent can use only one side", "The left side is always longer", "Java returns only one number"],
        answer: 1,
        why: "A path has no forks. If it continues upwards, it came from only one child. Both sides together end at this node.",
      },
      practice: [...easy(["maximum-depth-of-binary-tree", "Maximum Depth of Binary Tree"], ["same-tree", "Same Tree"], ["invert-binary-tree", "Invert Binary Tree"], ["symmetric-tree", "Symmetric Tree"], ["balanced-binary-tree", "Balanced Binary Tree"], ["diameter-of-binary-tree", "Diameter of Binary Tree"], ["subtree-of-another-tree", "Subtree of Another Tree"]), ...medium(["lowest-common-ancestor-of-a-binary-tree", "Lowest Common Ancestor of a Binary Tree"], ["count-good-nodes-in-binary-tree", "Count Good Nodes in Binary Tree"], ["construct-binary-tree-from-preorder-and-inorder-traversal", "Construct Binary Tree from Preorder and Inorder"]), ...hard(["binary-tree-maximum-path-sum", "Binary Tree Maximum Path Sum"], ["serialize-and-deserialize-binary-tree", "Serialize and Deserialize Binary Tree"])],
    },
    {
      slug: "search-trees",
      title: "Search trees: small left, large right",
      summary: "Find, add and remove values in a tree that is always in order, and see why it must not grow crooked.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("You play the game \"higher or lower\" again. This time the questions are built into a tree. At each node: everything on the left is smaller, everything on the right is larger. So you follow one path from the root down, and never look at the rest."),
        animation("search-tree"),
        code("SearchTree.java", `
static Tree find(Tree node, int value) {
    while (node != null && node.value != value) {
        node = value < node.value ? node.left : node.right;
    }
    return node;
}

static Tree add(Tree node, int value) {
    if (node == null) return new Tree(value, null, null);     // here is a free place
    if (value < node.value) node.left = add(node.left, value);
    else if (value > node.value) node.right = add(node.right, value);
    return node;
}`),
        text("If the tree is nicely filled, it has about log n floors. A million values, 20 steps."),
        heading("Removing"),
        list(
          "No child: simply remove it.",
          "One child: the child moves up.",
          "Two children: take the smallest value from the right side. It is larger than everything on the left and smaller than the rest on the right, so it fits exactly into the empty place.",
        ),
        code("Removing.java", `
static Tree remove(Tree node, int value) {
    if (node == null) return null;
    if (value < node.value) node.left = remove(node.left, value);
    else if (value > node.value) node.right = remove(node.right, value);
    else if (node.left == null) return node.right;
    else if (node.right == null) return node.left;
    else {
        Tree next = node.right;
        while (next.left != null) next = next.left;
        node.value = next.value;
        node.right = remove(node.right, next.value);
    }
    return node;
}`),
        heading("Is this a search tree?"),
        text("It is not enough to compare each node with its two children. A 9 deep on the left side of an 8 would be wrong, even if its parent is a 6. Give each node a fence: it must lie between two borders, and each step down makes the fence tighter."),
        code("Valid.java", `
static boolean valid(Tree node, long low, long high) {
    if (node == null) return true;
    if (node.value <= low || node.value >= high) return false;
    return valid(node.left, low, node.value) && valid(node.right, node.value, high);
}

static boolean valid(Tree root) {
    return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
}`),
        heading("The third smallest"),
        text("Inorder visits a search tree in sorted order. So walk inorder and stop at the third node."),
        heading("A tree that grows crooked"),
        text("Add 1, 2, 3, 4, 5 in this order. Each new number goes to the right, and your tree is a long stick. Searching is O(n) again. That is why real libraries use trees that straighten themselves, such as red-black trees. In Java they are called `TreeMap` and `TreeSet`."),
        code("Useful with sorted data", `
TreeMap<Integer, String> map = new TreeMap<>();
map.floorKey(50);      // largest key that is at most 50
map.ceilingKey(50);    // smallest key that is at least 50
map.headMap(50);       // everything below 50`),
        note("In a job you almost never write your own search tree. But if you know how it works, you know when a `TreeMap` is better than a `HashMap`: when you need neighbours, ranges or an order."),
      ],
      check: {
        question: "You add the numbers 1 to 1,000 in order to a simple search tree. How many steps does it take to find 1,000?",
        options: ["About 10", "About 32", "About 1,000", "1"],
        answer: 2,
        why: "Every number goes to the right of the one before. The tree is one long branch, and you walk along all of it.",
      },
      practice: [...easy(["search-in-a-binary-search-tree", "Search in a Binary Search Tree"]), ...medium(["insert-into-a-binary-search-tree", "Insert into a Binary Search Tree"], ["delete-node-in-a-bst", "Delete Node in a BST"], ["validate-binary-search-tree", "Validate Binary Search Tree"], ["kth-smallest-element-in-a-bst", "Kth Smallest Element in a BST"], ["lowest-common-ancestor-of-a-binary-search-tree", "Lowest Common Ancestor of a BST"], ["binary-search-tree-iterator", "Binary Search Tree Iterator"], ["recover-binary-search-tree", "Recover Binary Search Tree"])],
    },
    {
      slug: "heaps",
      title: "Heaps: always the most important first",
      summary: "Keep the smallest or largest at hand with a heap, and use it for the best few, for many lists and for the middle.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("In an emergency room, it is not the first who is treated first, but the one who is worst off. New patients keep coming. You do not need the whole list in order. You only need to know who is next. A heap does exactly that."),
        animation("heap-add"),
        text("A heap is a tree with one rule: a parent is never larger than its children. So the smallest is always at the top. Left and right do not matter."),
        code("The tree lives in an array", `
        2
      /   \\
     5     3            place    0  1  2  3  4
    / \\                 value    2  5  3  9  7
   9   7
                        children of place i:  2i + 1 and 2i + 2`),
        text("To add a value, put it at the end and let it rise as long as it is smaller than its parent. To take the smallest, remove the top, put the last one there, and let it sink. Both follow one path, so they take O(log n)."),
        code("Heap.java", `
static void add(List<Integer> heap, int value) {
    heap.add(value);
    int i = heap.size() - 1;
    while (i > 0 && heap.get(i) < heap.get((i - 1) / 2)) {
        Collections.swap(heap, i, (i - 1) / 2);
        i = (i - 1) / 2;
    }
}

static int removeSmallest(List<Integer> heap) {
    int smallest = heap.getFirst(), last = heap.removeLast();
    if (heap.isEmpty()) return smallest;
    heap.set(0, last);
    for (int i = 0; 2 * i + 1 < heap.size(); ) {
        int child = 2 * i + 1;
        if (child + 1 < heap.size() && heap.get(child + 1) < heap.get(child)) child++;
        if (heap.get(i) <= heap.get(child)) break;
        Collections.swap(heap, i, child);
        i = child;
    }
    return smallest;
}`),
        text("In Java you use the ready-made `PriorityQueue`. The smallest is on top. With `Comparator.reverseOrder()`, it is the largest."),
        heading("The three tallest"),
        text("A million people walk past, and you want the three tallest. Keep a heap with three people, with the shortest of them on top. When somebody taller comes, the one on top leaves."),
        code("KthLargest.java", `
static int kthLargest(int[] numbers, int k) {
    PriorityQueue<Integer> best = new PriorityQueue<>();      // smallest on top
    for (int number : numbers) {
        best.add(number);
        if (best.size() > k) best.remove();
    }
    return best.element();
}`),
        heading("Joining many sorted lists"),
        text("Ten sorted lists should become one. The next number is always at the front of one of the lists. Put the ten front numbers in a heap, take the smallest, and add the next one from the same list."),
        heading("The one in the middle"),
        text("Numbers keep coming, and after each one you want the median, the number in the middle. Keep two heaps like two hills with their tops facing each other. The smaller half has its largest on top, the larger half its smallest. The middle is where the tops meet."),
        code("Median.java", `
static final PriorityQueue<Integer> small = new PriorityQueue<>(Comparator.reverseOrder());
static final PriorityQueue<Integer> large = new PriorityQueue<>();

static void add(int number) {
    small.add(number);
    large.add(small.remove());                          // the largest of the small ones moves
    if (large.size() > small.size()) small.add(large.remove());
}

static double median() {
    if (small.size() > large.size()) return small.element();
    return (small.element() + (double) large.element()) / 2;
}`),
        note("If you print a `PriorityQueue`, the numbers do not look sorted. That is right. Only the top is promised. If you want everything in order, take them out one by one."),
      ],
      check: {
        question: "You look for the 3 largest of a million numbers. Which number is on top of the heap of three?",
        options: ["The largest of the three", "The smallest of the three", "The average", "The last one added"],
        answer: 1,
        why: "It is the first one to go when something larger comes, so you must reach it quickly.",
      },
      practice: [...easy(["kth-largest-element-in-a-stream", "Kth Largest Element in a Stream"], ["last-stone-weight", "Last Stone Weight"]), ...medium(["kth-largest-element-in-an-array", "Kth Largest Element in an Array"], ["k-closest-points-to-origin", "K Closest Points to Origin"], ["task-scheduler", "Task Scheduler"], ["design-twitter", "Design Twitter"]), ...hard(["merge-k-sorted-lists", "Merge k Sorted Lists"], ["find-median-from-data-stream", "Find Median from Data Stream"], ["ipo", "IPO"])],
    },
    {
      slug: "word-trees",
      title: "Tries: a tree made of letters",
      summary: "Store words so that common beginnings are shared, and build the suggestions you see while typing.",
      level: "intermediate",
      minutes: 7,
      body: [
        text("You type \"ca\" on your phone, and it suggests \"car\", \"cat\" and \"care\". How does it find them so quickly among 100,000 words? It uses a tree of letters, called a trie. The word is pronounced like \"try\"."),
        code("car, care, cat, dog", `
start
 |- c - a - r *        * means: a word ends here
 |          |- e *
 |      |- t *
 |- d - o - g *`),
        text("All words with \"ca\" share the same first two steps. To find a word, you follow its letters. That takes as many steps as the word has letters, no matter how many words are stored."),
        code("Trie.java", `
static class Letter {
    final Map<Character, Letter> next = new HashMap<>();
    boolean wordEnds;
}

static void add(Letter root, String word) {
    Letter here = root;
    for (char c : word.toCharArray()) {
        here = here.next.computeIfAbsent(c, key -> new Letter());
    }
    here.wordEnds = true;
}

static Letter follow(Letter root, String beginning) {
    Letter here = root;
    for (char c : beginning.toCharArray()) {
        here = here.next.get(c);
        if (here == null) return null;
    }
    return here;
}

static boolean contains(Letter root, String word) {
    Letter end = follow(root, word);
    return end != null && end.wordEnds;
}`),
        text("The mark at the end is important. After adding \"care\", you can walk c, a, r, but \"car\" is only a word if somebody added it."),
        heading("Suggestions"),
        code("Suggest.java", `
static void collect(Letter here, String soFar, List<String> result) {
    if (here == null) return;
    if (here.wordEnds) result.add(soFar);
    here.next.forEach((letter, next) -> collect(next, soFar + letter, result));
}`),
        text("Follow the beginning, then collect everything below. For a phone you would also store how often each word is used, and show the most frequent ones first."),
        heading("Other uses"),
        list(
          "A word search puzzle with a thousand words: walk through the grid and the trie at the same time, and turn round as soon as no word begins like that.",
          "Bits instead of letters: store numbers as 0 and 1, and find for each number the partner with the largest XOR.",
        ),
        note("A trie needs a lot of memory, because each letter is an object. If you only ask, \"Is this word in the list?\", a `HashSet` is simpler and faster. A trie is worth it when you ask about beginnings."),
      ],
      check: {
        question: "When is a trie better than a HashSet?",
        options: ["When you ask whether a whole word is there", "When you ask which words start with certain letters", "When you have only five words", "When words must be sorted by length"],
        answer: 1,
        why: "All words with the same beginning hang below the same place. A HashSet would have to look at every word.",
      },
      practice: [...medium(["implement-trie-prefix-tree", "Implement Trie (Prefix Tree)"], ["design-add-and-search-words-data-structure", "Design Add and Search Words Data Structure"], ["maximum-xor-of-two-numbers-in-an-array", "Maximum XOR of Two Numbers in an Array"]), ...hard(["word-search-ii", "Word Search II"])],
    },
    {
      slug: "maps-of-friends",
      title: "Graphs: a map of friends",
      summary: "Store who is connected to whom, and explore everything with a deep walk or in circles around you.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Draw a dot for each child in your class, and a line between two who are friends. That is a graph. The dots are called nodes, the lines edges. Cities with roads, web pages with links and tasks that depend on each other are graphs too."),
        list(
          "Friendship goes both ways. The graph is undirected.",
          "Following somebody goes one way only. The graph is directed.",
          "Roads have a length. The graph is weighted.",
        ),
        heading("Writing it down"),
        text("For each node, keep a list of its neighbours."),
        code("Friends.java", `
static List<List<Integer>> friends(int children, int[][] pairs) {
    List<List<Integer>> friends = new ArrayList<>();
    for (int i = 0; i < children; i++) friends.add(new ArrayList<>());
    for (int[] pair : pairs) {
        friends.get(pair[0]).add(pair[1]);
        friends.get(pair[1]).add(pair[0]);     // leave this out if it goes one way
    }
    return friends;
}`),
        heading("Deep: follow the corridor"),
        text("You explore an old castle. Go through the first door, then through the next, always deeper. No new door? Go back one room. Put a chalk mark on each room, or you will walk in circles forever."),
        code("Deep.java", `
static void explore(List<List<Integer>> friends, int here, boolean[] seen) {
    seen[here] = true;
    for (int next : friends.get(here)) {
        if (!seen[next]) explore(friends, next, seen);
    }
}

static int groups(List<List<Integer>> friends) {
    boolean[] seen = new boolean[friends.size()];
    int groups = 0;
    for (int child = 0; child < friends.size(); child++) {
        if (!seen[child]) {
            groups++;                          // somebody from a new group
            explore(friends, child, seen);     // mark the whole group
        }
    }
    return groups;
}`),
        heading("Wide: a stone in the water"),
        text("Throw a stone into a pond. The first ring reaches everything one step away, the second everything two steps away. If you tell a secret to your friends, and they tell their friends, how many steps does it need to reach Jonas? The ring that reaches him first is the answer."),
        animation("wide-search"),
        code("Wide.java", `
static int steps(List<List<Integer>> friends, int from, int to) {
    int[] distance = new int[friends.size()];
    Arrays.fill(distance, -1);
    distance[from] = 0;
    Queue<Integer> line = new ArrayDeque<>(List.of(from));
    while (!line.isEmpty()) {
        int here = line.remove();
        if (here == to) return distance[here];
        for (int next : friends.get(here)) {
            if (distance[next] == -1) {
                distance[next] = distance[here] + 1;
                line.add(next);
            }
        }
    }
    return -1;                                 // no way
}`),
        heading("Which one?"),
        list(
          "Fewest steps: wide, called breadth-first search or BFS.",
          "Is everything connected, are there circles, find any way: deep, called depth-first search or DFS. Both work, deep is shorter to write.",
        ),
        text("Both visit each node once and each edge once or twice. That is O(nodes + edges)."),
        note("Mark a node when you put it into the queue, not when you take it out. Otherwise many neighbours put it in several times, and the queue becomes huge."),
      ],
      check: {
        question: "What happens if you do not mark visited nodes in a graph with a circle?",
        options: ["The result is sorted", "You walk round in circles forever", "The program is faster", "Only one node is visited"],
        answer: 1,
        why: "A circle leads back to where you were. Without the chalk mark, you cannot know that.",
      },
      practice: [...easy(["find-the-town-judge", "Find the Town Judge"], ["find-center-of-star-graph", "Find Center of Star Graph"]), ...medium(["number-of-provinces", "Number of Provinces"], ["keys-and-rooms", "Keys and Rooms"], ["clone-graph", "Clone Graph"], ["is-graph-bipartite", "Is Graph Bipartite?"], ["graph-valid-tree", "Graph Valid Tree"], ["number-of-connected-components-in-an-undirected-graph", "Number of Connected Components"])],
    },
    {
      slug: "islands-and-mazes",
      title: "Islands and mazes",
      summary: "Treat a grid as a graph to count islands, fill colours, let oranges rot and find the shortest way out.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("You fly over the sea and look down at a map of water (0) and land (1). How many islands are there? Each square is a node, and its neighbours are the squares above, below, left and right. So a grid is a graph, and you already know how to explore it."),
        animation("islands"),
        code("Islands.java", `
static int islands(char[][] map) {
    int count = 0;
    for (int r = 0; r < map.length; r++) {
        for (int c = 0; c < map[0].length; c++) {
            if (map[r][c] == '1') {
                count++;
                sink(map, r, c);
            }
        }
    }
    return count;
}

static void sink(char[][] map, int r, int c) {
    if (r < 0 || c < 0 || r == map.length || c == map[0].length || map[r][c] != '1') return;
    map[r][c] = '0';                 // visited: turn it into water
    sink(map, r + 1, c);
    sink(map, r - 1, c);
    sink(map, r, c + 1);
    sink(map, r, c - 1);
}`),
        text("When you find land, count one island and sink all of it, so that you do not count it again. The paint bucket in a drawing program works in the same way."),
        heading("Many starting points"),
        text("In a box of oranges, some are rotten. Each minute, every rotten orange infects its neighbours. When are all rotten? Do not start a search for each one. Put all rotten ones into the queue at the beginning. The rings grow from all of them at the same time."),
        code("Oranges.java", `
static int minutes(int[][] box) {                    // 0 empty, 1 fresh, 2 rotten
    Queue<int[]> line = new ArrayDeque<>();
    int fresh = 0, minutes = 0;
    for (int r = 0; r < box.length; r++) {
        for (int c = 0; c < box[0].length; c++) {
            if (box[r][c] == 2) line.add(new int[] { r, c });
            if (box[r][c] == 1) fresh++;
        }
    }
    int[][] directions = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } };
    while (fresh > 0 && !line.isEmpty()) {
        minutes++;
        for (int n = line.size(); n > 0; n--) {      // one ring
            int[] here = line.remove();
            for (int[] d : directions) {
                int r = here[0] + d[0], c = here[1] + d[1];
                if (r < 0 || c < 0 || r == box.length || c == box[0].length || box[r][c] != 1) continue;
                box[r][c] = 2;
                fresh--;
                line.add(new int[] { r, c });
            }
        }
    }
    return fresh == 0 ? minutes : -1;
}`),
        heading("Think from the other side"),
        text("Which land squares are completely surrounded? That is hard to say directly. It is easier to ask which ones are not: everything you can reach from the edge. Mark that first. What is left is surrounded. Turning a question round is one of the best tricks there is."),
        heading("Shortest way out of a maze"),
        text("Use the wide search from the entrance. The first time you reach the exit, you have the shortest way. If you also remember for each square where you came from, you can walk back and draw the path."),
        note("Check the border before you look into the square. If you ask for `map[-1][0]` first, the program has already crashed."),
      ],
      check: {
        question: "Several fires start at the same time in a grid. How do you calculate when each square burns?",
        options: ["One search from each fire, one after the other", "One wide search that begins with all fires in the queue", "Sort the squares", "A deep search from the first fire"],
        answer: 1,
        why: "All rings grow together, so each square is reached first by the nearest fire. One walk is enough.",
      },
      practice: [...easy(["flood-fill", "Flood Fill"]), ...medium(["number-of-islands", "Number of Islands"], ["max-area-of-island", "Max Area of Island"], ["rotting-oranges", "Rotting Oranges"], ["surrounded-regions", "Surrounded Regions"], ["pacific-atlantic-water-flow", "Pacific Atlantic Water Flow"], ["01-matrix", "01 Matrix"], ["walls-and-gates", "Walls and Gates"], ["number-of-enclaves", "Number of Enclaves"]), ...hard(["word-ladder", "Word Ladder"])],
    },
    {
      slug: "socks-before-shoes",
      title: "Socks before shoes: topological order",
      summary: "Put tasks into an order that respects all rules, and notice when the rules contradict each other.",
      level: "intermediate",
      minutes: 7,
      body: [
        text("In the morning, socks come before shoes, and the shirt before the jacket. Trousers must be on before the shoes too. In which order can you get dressed? There are several right answers. Putting shoes on first is not one of them."),
        text("Draw an arrow from A to B if A must come first. A valid order is called a topological order."),
        heading("Take what is free"),
        steps(
          "Count for each task how many others must be done before it.",
          "Everything with zero is free. Put it into a queue.",
          "Do one free task. For every task that waited for it, count one less.",
          "If a count reaches zero, that task is free now.",
        ),
        code("Order.java", `
static List<Integer> order(int tasks, int[][] rules) {        // rule: first, then
    List<List<Integer>> waiting = new ArrayList<>();
    for (int i = 0; i < tasks; i++) waiting.add(new ArrayList<>());
    int[] open = new int[tasks];
    for (int[] rule : rules) {
        waiting.get(rule[0]).add(rule[1]);
        open[rule[1]]++;
    }
    Queue<Integer> free = new ArrayDeque<>();
    for (int i = 0; i < tasks; i++) if (open[i] == 0) free.add(i);

    List<Integer> result = new ArrayList<>();
    while (!free.isEmpty()) {
        int task = free.remove();
        result.add(task);
        for (int next : waiting.get(task)) {
            if (--open[next] == 0) free.add(next);
        }
    }
    return result.size() == tasks ? result : List.of();       // empty: there is a circle
}`),
        heading("When it is impossible"),
        text("To get a job you need experience, and to get experience you need a job. Such rules form a circle, and no order works. In the program, the tasks in the circle never reach zero. So at the end some are missing, and you know it."),
        heading("Where it is used"),
        list(
          "Courses that need other courses first.",
          "Maven builds modules in this order, and so does every spreadsheet when cells depend on each other.",
          "Finding the alphabet of an unknown language from a sorted list of its words.",
        ),
        heading("How long does everything take?"),
        text("If tasks can run at the same time, each one starts when the last of its predecessors is finished. Go through the order and calculate: start = largest finishing time of those before it. The latest finish is the answer."),
        note("The direction of the arrow is where most mistakes happen. \"To take course 1 you need course 0\" means an arrow from 0 to 1. Write one example down before you code."),
      ],
      check: {
        question: "At the end of the algorithm, only 5 of 7 tasks are in the result. What does that mean?",
        options: ["Two tasks were free from the start", "The rules contain a circle", "The queue was too small", "Two tasks are finished twice"],
        answer: 1,
        why: "The tasks in a circle wait for each other, so their count never becomes zero.",
      },
      practice: [...medium(["course-schedule", "Course Schedule"], ["course-schedule-ii", "Course Schedule II"], ["find-eventual-safe-states", "Find Eventual Safe States"], ["minimum-height-trees", "Minimum Height Trees"]), ...hard(["alien-dictionary", "Alien Dictionary"], ["parallel-courses-iii", "Parallel Courses III"])],
    },
    {
      slug: "shortest-roads",
      title: "Shortest roads",
      summary: "Find the quickest route when roads have different lengths, and know what to do with negative numbers.",
      level: "advanced",
      minutes: 10,
      body: [
        text("The wide search counts steps. But a road with one long step can take more time than three short ones. How does a navigation app find the quickest way?"),
        heading("Dijkstra: always the closest first"),
        text("Pour water on your home town and let it flow along all roads at the same speed. The town the water reaches next is always the closest one that is still dry. The time of its first drop is the shortest distance, and nothing can improve it later."),
        animation("dijkstra"),
        text("In the program, a heap says which town is next."),
        code("Dijkstra.java", `
record Road(int to, int length) { }
record Stop(int town, long distance) { }

static long[] shortest(List<List<Road>> roads, int start) {
    long[] best = new long[roads.size()];
    Arrays.fill(best, Long.MAX_VALUE);
    best[start] = 0;
    var next = new PriorityQueue<Stop>(Comparator.comparingLong(Stop::distance));
    next.add(new Stop(start, 0));
    while (!next.isEmpty()) {
        Stop here = next.remove();
        if (here.distance() > best[here.town()]) continue;      // an old, longer way
        for (Road road : roads.get(here.town())) {
            long distance = here.distance() + road.length();
            if (distance < best[road.to()]) {
                best[road.to()] = distance;
                next.add(new Stop(road.to(), distance));
            }
        }
    }
    return best;
}`),
        code("A to D", `
A - B  1       A 0
A - C  4       B 1    through A
B - C  2       C 3    through B, better than 4
C - D  1       D 4    through C`),
        text("With n towns and m roads, this is O((n + m) log n)."),
        heading("When something is negative"),
        text("Suppose a road gives you money back. Then the rule \"nothing can improve it later\" is wrong, and Dijkstra makes mistakes. Bellman-Ford is slower but safe: go through all roads and improve what you can. Repeat that n - 1 times, because a shortest way has at most n - 1 roads."),
        code("BellmanFord.java", `
static long[] bellmanFord(int towns, int[][] roads, int start) {    // from, to, cost
    long far = Long.MAX_VALUE / 2;
    long[] best = new long[towns];
    Arrays.fill(best, far);
    best[start] = 0;
    for (int round = 1; round <= towns; round++) {
        boolean improved = false;
        for (int[] road : roads) {
            if (best[road[0]] < far && best[road[0]] + road[2] < best[road[1]]) {
                best[road[1]] = best[road[0]] + road[2];
                improved = true;
            }
        }
        if (!improved) return best;
    }
    throw new IllegalArgumentException("Going round in a circle makes it cheaper forever");
}`),
        heading("From everywhere to everywhere"),
        text("Floyd-Warshall is only three loops. For each town, ask: does it help to go through this one? It takes n³ steps, so it is for a few hundred towns."),
        code("FloydWarshall.java", `
static void allPairs(long[][] d) {              // d[a][b] = direct road, or a very large number
    int n = d.length;
    for (int via = 0; via < n; via++)
        for (int a = 0; a < n; a++)
            for (int b = 0; b < n; b++)
                d[a][b] = Math.min(d[a][b], d[a][via] + d[via][b]);
}`),
        heading("Choosing"),
        list(
          "All roads count the same: wide search.",
          "Different lengths, none negative: Dijkstra.",
          "Negative lengths, or a limit on the number of roads: Bellman-Ford.",
          "All pairs in a small map: Floyd-Warshall. `via` must be the outer loop.",
        ),
        note("Choose the \"very large number\" so that adding two of them does not overflow. `Long.MAX_VALUE / 2` is safe, `Long.MAX_VALUE` is not."),
      ],
      check: {
        question: "Why does Dijkstra fail with negative roads?",
        options: ["The heap cannot store negative numbers", "A town that seems finished could still get a shorter way later", "There are too many roads", "It visits only half of the towns"],
        answer: 1,
        why: "Dijkstra relies on ways only getting longer. A negative road breaks that promise.",
      },
      practice: [...medium(["network-delay-time", "Network Delay Time"], ["path-with-minimum-effort", "Path With Minimum Effort"], ["cheapest-flights-within-k-stops", "Cheapest Flights Within K Stops"], ["number-of-ways-to-arrive-at-destination", "Number of Ways to Arrive at Destination"], ["find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance", "Find the City With the Smallest Number of Neighbors"], ["shortest-path-in-binary-matrix", "Shortest Path in Binary Matrix"]), ...hard(["swim-in-rising-water", "Swim in Rising Water"], ["word-ladder-ii", "Word Ladder II"])],
    },
    {
      slug: "joining-groups",
      title: "Joining groups and cheap bridges",
      summary: "Merge groups almost at once with union-find, and connect all islands for the lowest price.",
      level: "advanced",
      minutes: 9,
      body: [
        text("On the first day of school nobody knows anybody. Then children become friends, and small groups join into larger ones. Two questions come again and again: are these two in the same group? And: join these two groups."),
        heading("Every group has a captain"),
        text("Each child remembers one other child who is closer to the captain. To find your captain, ask, \"Who is yours?\" until somebody says, \"I am the captain myself.\" Two children are in the same group if they find the same captain. To join two groups, one captain simply follows the other."),
        code("UnionFind.java", `
static class Groups {
    final int[] leader, size;
    int count;

    Groups(int children) {
        leader = IntStream.range(0, children).toArray();     // everybody leads themselves
        size = new int[children];
        Arrays.fill(size, 1);
        count = children;
    }

    int captain(int child) {
        while (leader[child] != child) {
            leader[child] = leader[leader[child]];           // a shortcut for next time
            child = leader[child];
        }
        return child;
    }

    boolean join(int a, int b) {
        a = captain(a);
        b = captain(b);
        if (a == b) return false;                            // already together
        if (size[a] < size[b]) { int help = a; a = b; b = help; }
        leader[b] = a;                                       // small joins large
        size[a] += size[b];
        count--;
        return true;
    }
}`),
        text("Two small ideas make it extremely fast: shortcuts on the way, and the smaller group joins the larger one. After that, each question takes almost one step."),
        text("When `join` returns false, the two were connected before. The new line closes a circle. So the class also finds circles."),
        heading("Cheap bridges"),
        text("A few islands should be connected by bridges so that you can reach each one from each other one. Every possible bridge has a price. Which do you build? The result is called a minimum spanning tree."),
        text("Kruskal's method is greedy. Sort all bridges by price. Take the cheapest. Skip it if both islands are already connected. With n islands, you are done after n - 1 bridges."),
        code("Kruskal.java", `
static int cheapest(int islands, int[][] bridges) {          // from, to, price
    Arrays.sort(bridges, Comparator.comparingInt((int[] bridge) -> bridge[2]));
    Groups groups = new Groups(islands);
    int total = 0;
    for (int[] bridge : bridges) {
        if (groups.join(bridge[0], bridge[1])) total += bridge[2];
    }
    return groups.count == 1 ? total : -1;                   // -1: not all can be connected
}`),
        text("Prim's method starts on one island and always builds the cheapest bridge that leads to a new one. It uses a heap and looks almost like Dijkstra. The difference: Prim asks for the price of the next bridge only, Dijkstra for the whole way from the start."),
        heading("When do you use it?"),
        list(
          "Connections are added one after another, and you want to know the groups in between.",
          "Accounts with a shared email address belong to the same person.",
          "Cables, water pipes or roads that should connect everything for little money.",
        ),
        note("Union-find can only join, not separate. If connections disappear, try to run the film backwards, so that disappearing becomes adding."),
      ],
      check: {
        question: "`join` returns false for a new line between two nodes. What do you know?",
        options: ["One node does not exist", "The two were already connected, so the line closes a circle", "The groups are now separate", "The line is too expensive"],
        answer: 1,
        why: "Both have the same captain. There was already a way between them, and now there is a second one.",
      },
      practice: [...medium(["redundant-connection", "Redundant Connection"], ["min-cost-to-connect-all-points", "Min Cost to Connect All Points"], ["accounts-merge", "Accounts Merge"], ["number-of-operations-to-make-network-connected", "Number of Operations to Make Network Connected"], ["most-stones-removed-with-same-row-or-column", "Most Stones Removed with Same Row or Column"]), ...hard(["making-a-large-island", "Making A Large Island"])],
    },
  ],
  questions: [
    { id: "dsat-1", question: "How do you approach a tree problem you have never seen?", answer: ["Think about one node whose children already know their answers. Decide what an empty tree returns, what each child must report, and how to combine it.", "If the answer can lie somewhere in the middle of the tree, remember it separately from what you report upwards. The longest path is the classic example."], followUp: "How would you do it without recursion?" },
    { id: "dsat-2", question: "BFS or DFS: how do you choose?", answer: ["BFS finds the fewest steps, because it explores in rings around the start. DFS is short to write and good for finding any way, for circles and for groups.", "BFS stores a whole ring, which can be wide. DFS stores one path, which can be long. That can decide it for very large graphs."], followUp: "What do you use if the edges have different costs?" },
    { id: "dsat-3", question: "Why is adding to a heap O(log n), but building one from n values O(n)?", answer: ["A new value rises along one path from a leaf to the top, and the tree has log n levels.", "When you build from the bottom, half of the values are leaves and do not move, a quarter sink at most one level, and so on. The sum of all moves stays below 2n."], followUp: "How do you change the priority of a value that is already in the heap?" },
    { id: "dsat-4", question: "How do you detect a cycle in a directed graph?", answer: ["Take away nodes without incoming edges again and again. If some are left over, they are part of a cycle or lie behind one.", "Or use DFS with three states: new, on the current path, finished. If you meet a node on the current path, you have found a cycle. Two states are not enough."], followUp: "Why is it simpler in an undirected graph?" },
    { id: "dsat-5", question: "When is a TreeMap better than a HashMap?", answer: ["When you need order: the next larger key, all keys in a range, or the smallest and largest. A hash map cannot answer these without looking at everything.", "The price is O(log n) for each action instead of about one step, and keys that can be compared."], followUp: "What happens if compareTo and equals disagree?" },
    { id: "dsat-6", question: "How does union-find become so fast?", answer: ["Each search shortens the path for later ones, and the smaller group is attached to the larger one, so the trees stay flat.", "Together, the cost for each action is almost constant. It fits when connections are only added, for example in Kruskal's algorithm."], followUp: "How would you answer the same question if connections could also be removed?" },
  ],
};
