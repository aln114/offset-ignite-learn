import type { ExerciseSet } from "../types";

export const cCpp: ExerciseSet = {
  "a-first-c-program": [
    {
      task: "Write a function that returns the larger of two numbers, and print the larger of 7 and 12.",
      answer: "The conditional operator works as in Java.",
      code: `
int larger(int a, int b) { return a > b ? a : b; }
/* in main: */ printf("%d\\n", larger(7, 12));`,
    },
    {
      task: "`printf(\"%d\\n\", 3.5);` prints a strange number. Why?",
      answer: "`%d` expects a whole number, but gets a `double`, and the bytes are read wrongly. Use `%f`. With `-Wall` the compiler warns you.",
    },
  ],
  "pointers-arrays-and-text": [
    {
      task: "Write `length`, which counts the characters of a text without `strlen`.",
      answer: "Walk until the zero byte.",
      code: `
size_t length(const char *s) {
    size_t n = 0;
    while (s[n] != '\\0') n++;
    return n;
}`,
    },
    {
      task: "`char *s = \"cat\"; s[0] = 'b';` compiles and crashes. Why, and what helps?",
      answer: "The text in quotes lies in memory that may not be written. `char s[] = \"cat\";` makes your own copy that you may change.",
    },
  ],
  "memory-by-hand": [
    {
      task: "Free a whole linked list.",
      answer: "Remember the next element before you free the current one.",
      code: `
while (head) {
    struct node *next = head->next;
    free(head);
    head = next;
}`,
    },
    {
      task: "A program calls `malloc(n * sizeof(int))` with an `n` from a user. What can go wrong with a huge `n`?",
      answer: "The multiplication can overflow and give a small number. The piece is then too small, and writing goes beyond it. Check `n` first, or use `calloc`, which checks the multiplication.",
    },
  ],
  "building-larger-programs": [
    {
      task: "The linker says `undefined reference to 'sqrt'`. What is missing?",
      answer: "The mathematics library. Add `-lm` at the end of the command, after the files that use it.",
    },
    {
      task: "Write a rule that builds `report.pdf` from `report.md` with `pandoc`.",
      answer: "The target is the PDF, and it needs the text file. The command line begins with a Tab.",
      code: `
report.pdf: report.md
	pandoc $< -o $@`,
    },
  ],
  "from-c-to-cpp": [
    {
      task: "A function has `auto p = new Order();` and three `return` lines. Name the danger and repair it.",
      answer: "One of the ways out may forget `delete p`. Write `auto p = std::make_unique<Order>();` and the memory is released on every way.",
    },
    {
      task: "Count the words of a list with a map.",
      answer: "`counts[word]` creates a 0 the first time.",
      code: `
std::unordered_map<std::string, int> counts;
for (const auto& w : words) ++counts[w];`,
    },
  ],
  "memory-bugs-and-attacks": [
    {
      task: "Repair `greet` from the example.",
      answer: "Say how much room there is, and the function cuts off the rest.",
      code: `
void greet(const char *name) {
    char buf[16];
    snprintf(buf, sizeof buf, "%s", name);
}`,
    },
    {
      task: "Can this happen in Java?",
      answer: "Not in this form. Every array access is checked, and you get an exception. Still, the number overflow exists in Java too, and native libraries that Java calls can have all these mistakes.",
    },
  ],
};
