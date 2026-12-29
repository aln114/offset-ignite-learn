import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const cCppLessons: Lesson[] = [
  {
    slug: "a-first-c-program",
    title: "A first C program",
    summary: "C is small, old and close to the machine. Write, compile and run it, and see how it differs from Java.",
    level: "beginner",
    minutes: 9,
    body: [
      text("Linux, Git, Python and the Java virtual machine are written in C or C++. If you can read some C, you understand much better what lies below your own programs."),
      heading("Compile and run"),
      code("hello.c", `
#include <stdio.h>

int square(int n) {
    return n * n;
}

int main(void) {
    int age = 12;
    double height = 1.52;
    printf("Age %d, height %.2f\\n", age, height);
    for (int i = 1; i <= 3; i++) printf("%d ", square(i));
    printf("\\n");
    return 0;
}`),
      code("In the terminal", `
gcc -Wall -Wextra -std=c17 -o hello hello.c
./hello`),
      text("`gcc` translates into a program for exactly your kind of machine. `clang` works the same way. `-Wall -Wextra` shows warnings. Take each one seriously. On Ubuntu, `sudo apt install build-essential` installs the tools. On macOS, `xcode-select --install`."),
      heading("What is different from Java"),
      list(
        "There are no classes. A program is a set of functions, and it starts in `main`.",
        "`return 0` tells the shell that all went well.",
        "The size of `int` depends on the machine. `#include <stdint.h>` gives types with a fixed size, such as `int32_t`.",
        "A variable without a first value contains rubbish, not 0.",
        "Nobody checks whether you go beyond the end of an array.",
        "There is no garbage collector.",
      ),
      heading("printf"),
      text("`%d` whole number, `%u` without a sign, `%ld` long, `%f` with a point, `%c` one character, `%s` text, `%x` hexadecimal, `%p` an address, `%%` a percent sign. The compiler warns if sign and value do not fit."),
      heading("Undefined behaviour"),
      text("For some mistakes the language promises nothing: overflow of a signed number, reading a variable without a value, going beyond an array. The program may crash, or seem to work until next month. Test with `-fsanitize=address,undefined`, which adds checks."),
    ],
    check: {
      question: "What does a local `int x;` contain in C before you set it?",
      options: ["Always 0", "`null`", "An unknown value", "The compiler refuses it"],
      answer: 2,
      why: "C does not clear local variables. Give every variable a first value.",
    },
  },
  {
    slug: "pointers-arrays-and-text",
    title: "Pointers, arrays and text",
    summary: "A pointer is an address in memory. Once that is clear, C arrays and strings lose their mystery.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Think of memory as a long street of numbered houses, one byte each. A pointer is a note with a house number."),
      heading("Address and content"),
      code("Two operators", `
int age = 12;
int *p = &age;        /* p holds the address of age */
printf("%d\\n", *p);   /* go to the address: 12 */
*p = 13;              /* now age is 13 */`),
      text("`&` gives the address. `*` goes there. In a declaration, `*` says \"this is a pointer\". `NULL` means that it points nowhere, and following it usually ends the program."),
      heading("Why functions take pointers"),
      text("C hands over copies. To change a variable of the caller, pass its address."),
      code("Swap two numbers", `
void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}
/* call */ swap(&x, &y);`),
      heading("Arrays"),
      text("`int a[4] = {5, 8, 2, 9};` puts four numbers side by side. In most places the name `a` turns into the address of the first. `a[2]` means the same as `*(a + 2)`. Adding 1 to a pointer moves it by one element, not by one byte."),
      text("A function receives only the address and cannot know the length. So hand over the length too: `int sum(const int *a, size_t n)`. `const` promises not to change the content."),
      heading("Text"),
      text("C has no string type. Text is an array of `char` with a zero byte at the end. `\"cat\"` needs four bytes. `strlen` counts up to the zero."),
      list(
        "Compare with `strcmp(a, b) == 0`. `==` compares only the addresses.",
        "`strcpy` and `strcat` do not check for room. `snprintf(buf, sizeof buf, \"%s-%d\", name, n)` does.",
        "`fgets(buf, sizeof buf, stdin)` reads a line safely. `gets` was removed from the language, because it could not be used safely.",
      ),
      note("Read a declaration from the name outwards: `const char *s` is a pointer to characters that you may not change."),
    ],
    check: {
      question: "How many bytes does the text `\"hello\"` need?",
      options: ["4", "5", "6", "8"],
      answer: 2,
      why: "Five letters and the zero byte at the end.",
    },
  },
  {
    slug: "memory-by-hand",
    title: "Memory by hand",
    summary: "Ask for memory, give it back once, and group data in structures. Learn the four classic mistakes.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Java cleans up for you. In C, you decide when memory begins and ends."),
      heading("Stack and heap"),
      text("Local variables live on the stack. They disappear when the function returns. For data that must live longer, or whose size is known only at run time, ask for a piece of the heap."),
      code("Ask, check, use, give back", `
#include <stdlib.h>

int *numbers = malloc(n * sizeof *numbers);
if (numbers == NULL) return 1;
for (size_t i = 0; i < n; i++) numbers[i] = 0;
/* ... */
free(numbers);
numbers = NULL;`),
      text("`calloc(n, size)` does the same and clears the memory. `realloc` changes the size and may move the data. Store its result in a second variable, or you lose the old address if it fails."),
      heading("Structures"),
      code("A linked list in C", `
struct node {
    int value;
    struct node *next;
};

struct node *add(struct node *head, int value) {
    struct node *n = malloc(sizeof *n);
    if (!n) return head;
    n->value = value;      /* the same as (*n).value */
    n->next = head;
    return n;
}`),
      text("`typedef struct node Node;` gives a shorter name. A `union` keeps several types in the same place, only one at a time. An `enum` gives names to numbers."),
      heading("Four classic mistakes"),
      list(
        "Leak: you never call `free`, and the program grows.",
        "Use after free: you follow an address that you gave back.",
        "Double free: you give the same piece back twice.",
        "Returning the address of a local variable: it no longer exists.",
      ),
      text("Tools find them: `valgrind ./program`, or compile with `-fsanitize=address`."),
      heading("Who gives it back?"),
      text("Write down for each function whether the caller must call `free`. In a function with several ways out, many C programs jump with `goto cleanup` to one place at the end that releases everything."),
    ],
    check: {
      question: "What is wrong with `free(p); printf(\"%d\", p->value);`?",
      options: ["Nothing", "`p` is `NULL`", "The memory was given back and may already belong to something else", "`free` needs a size"],
      answer: 2,
      why: "It may even print the right value today. This makes the mistake hard to find.",
    },
  },
  {
    slug: "building-larger-programs",
    title: "Building larger programs",
    summary: "Headers, libraries, make and configure: what happens when you build software from its source code.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Many Linux tools come as source code. Here is what the usual commands really do."),
      heading("Several files"),
      text("Put declarations into a header and code into a `.c` file. Others include the header."),
      code("shapes.h", `
#ifndef SHAPES_H
#define SHAPES_H
double area(double width, double height);
#endif`),
      text("The first two lines and the last are a guard: the content counts only once, even if it is included twice. Lines with `#` are handled by the preprocessor before the real translation. `#include <x.h>` searches the system folders, `#include \"x.h\"` your own first. `#define` replaces text, so put brackets around everything: `#define SQUARE(x) ((x) * (x))`."),
      code("Compile each file, then link", `
gcc -c shapes.c        # makes shapes.o
gcc -c main.c          # makes main.o
gcc -o app main.o shapes.o -lm`),
      text("\"Undefined reference\" comes from the linker: the code of a function is missing. \"No such file\" for a header comes from the preprocessor: add its folder with `-I`."),
      heading("Libraries"),
      text("A static library, `libx.a`, is copied into your program. A shared library, `libx.so`, is loaded when the program starts, so that all programs share one copy."),
      list(
        "`-lx` links with `libx`, and `-L/path` says where it lies.",
        "`ldd app` lists the shared libraries that a program needs.",
        "\"Cannot open shared object file\" means that it is not found. Put its folder in `/etc/ld.so.conf.d/` and run `sudo ldconfig`, or build with `-Wl,-rpath=/path`. `LD_LIBRARY_PATH` is only for quick tests.",
        "`pkg-config --cflags --libs zlib` prints the right switches for a library.",
      ),
      heading("make"),
      text("`make` rebuilds only what is older than its sources."),
      code("Makefile (the second lines begin with a Tab)", `
CFLAGS = -Wall -O2
app: main.o shapes.o
	$(CC) -o $@ $^
main.o shapes.o: shapes.h
.PHONY: clean
clean:
	rm -f app *.o`),
      text("A rule has a target, the things it needs, and commands. `$@` is the target, `$^` are all things it needs, `$<` is the first. `make` knows how to turn a `.c` into a `.o`. `make -j8` works on eight files at once, and `make -n` only shows the commands."),
      heading("configure, make, install"),
      code("The classic three steps", `
tar xf tool-1.4.tar.gz && cd tool-1.4
./configure --prefix=/usr/local
make
sudo make install`),
      text("`configure` looks at your system and writes a fitting Makefile. It is made by a tool called Autoconf. If it stops, read the end of `config.log`. Usually a development package is missing, such as `zlib1g-dev`. Other projects use CMake: `cmake -B build && cmake --build build`."),
      text("Software you build yourself belongs in `/usr/local`, so that it does not mix with packages. `sudo make uninstall` exists only if the authors wrote it. `checkinstall` in place of `make install` makes a package that you can remove cleanly."),
      heading("Patches"),
      text("`diff -u old.c new.c > fix.patch` writes down the differences. `patch -p1 < fix.patch` applies them. `-p1` removes the first folder from the paths. `patch -R` takes it back."),
      note("Two older tools, Lex and Yacc, turn a description of words and grammar into C code that reads a language. Their free versions are Flex and Bison."),
    ],
    check: {
      question: "`make` says that everything is up to date, but you changed a header. Why?",
      options: ["`make` is broken", "The Makefile does not say that the object files need this header", "Headers cannot change", "You forgot `sudo`"],
      answer: 1,
      why: "`make` compares only what the rules name. List the headers, or let `gcc -MMD` write the list.",
    },
  },
  {
    slug: "from-c-to-cpp",
    title: "From C to C++",
    summary: "C++ adds classes, automatic clean-up, templates and a rich library. See the parts that modern programs use.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("C++ began as C with classes. Today a good C++ program looks quite different from C."),
      heading("Hello again"),
      code("hello.cpp", `
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> names{"Asha", "Ben"};
    names.push_back("Chen");
    for (const auto& name : names) std::cout << "Hello " << name << '\\n';
}`),
      text("Compile with `g++ -std=c++20 -Wall -o hello hello.cpp`. `std::vector` is an array that grows. `std::string` knows its length and cleans up after itself. `auto` lets the compiler find the type. `&` makes a reference, which is another name for an existing object, so nothing is copied."),
      heading("Classes that clean up"),
      code("A class with a destructor", `
class File {
public:
    explicit File(const char* path) : handle_(std::fopen(path, "r")) {
        if (!handle_) throw std::runtime_error("cannot open");
    }
    ~File() { std::fclose(handle_); }
    File(const File&) = delete;
    File& operator=(const File&) = delete;
private:
    std::FILE* handle_;
};`),
      text("`~File` is the destructor. It runs exactly when the object goes out of scope, even after an exception. So every resource gets an owner, and nobody has to remember to close it. This idea is called RAII."),
      heading("Smart pointers"),
      text("Do not write `new` and `delete` by hand."),
      list(
        "`std::unique_ptr<T>` has one owner. Make it with `std::make_unique<T>(...)`. Pass it on with `std::move`.",
        "`std::shared_ptr<T>` counts its owners and deletes at the last one. `std::weak_ptr` looks without counting, which breaks circles.",
      ),
      heading("Copy and move"),
      text("A copy makes a second object. A move takes the inside out of an object that is no longer needed, which is cheap. If your class owns nothing directly, write none of these functions yourself: this is the rule of zero. If you need one of destructor, copy constructor or copy assignment, you usually need all, and the two for moving."),
      heading("Virtual functions"),
      text("In Java every method can be overridden. In C++ only if it is `virtual`. Mark the new version with `override`. A class that is used as a parent needs a virtual destructor."),
      heading("Templates and the library"),
      text("A template is a pattern from which the compiler makes a version for each type. There is no erasure as in Java."),
      code("Generic function and algorithm", `
template <typename T>
T larger(T a, T b) { return a > b ? a : b; }

std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });`),
      text("`std::map` is a sorted tree, `std::unordered_map` a hash table. The square brackets of a lambda say what it may use from outside: `[&]` by reference, `[=]` by copy."),
      note("Rust has a similar goal with stricter rules: its compiler refuses most memory mistakes."),
    ],
    check: {
      question: "When does the destructor of a local C++ object run?",
      options: ["When the garbage collector has time", "At the end of the block, also when an exception leaves it", "Only at the end of the program", "When you call `delete`"],
      answer: 1,
      why: "The moment is exact. That is why locks and files can be released this way.",
    },
  },
  {
    slug: "memory-bugs-and-attacks",
    title: "Memory bugs and how they are attacked",
    summary: "Buffer overflows, wrong signs and format strings: why small slips in C become security holes, and what stops them.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Many serious security holes come from C and C++ code that writes where it should not. Learn to see them in a review."),
      heading("Buffer overflow"),
      code("Do not do this", `
void greet(const char *name) {
    char buf[16];
    strcpy(buf, name);      /* no check of the length */
}`),
      text("If `name` is longer than 15 characters, the rest overwrites what lies behind `buf`. On the stack, this includes the address to which the function returns. An attacker who chooses that value decides what runs next. On the heap, the neighbour's data or the notes of the memory manager are damaged."),
      heading("Off by one"),
      text("`for (i = 0; i <= 16; i++) buf[i] = ...` writes one byte too many. `strncpy` puts no zero at the end if the text fills the space. One byte can be enough to change a length or an address."),
      heading("Numbers that trick you"),
      list(
        "Overflow: `len + 1` becomes 0 for the largest number, and `malloc(0)` gives almost nothing.",
        "Sign: a length of -1 passes the check `len < 100`. As a `size_t`, it is then a gigantic number.",
        "Cutting: a 64-bit length stored in a 32-bit variable loses its upper half.",
      ),
      text("Use `size_t` for sizes, check before you calculate, and never mix types with and without a sign. `__builtin_add_overflow` in gcc and clang tells you about an overflow."),
      heading("Format strings"),
      text("`printf(input)` treats text from outside as a pattern. `%x` in it prints memory, and `%n` even writes. Always write `printf(\"%s\", input)`."),
      heading("How they are found"),
      list(
        "Fuzzing: a tool sends millions of strange inputs, watches for crashes, and keeps those that reach new code.",
        "Sanitizers: extra checks that stop at the first wrong access.",
        "Very long texts, `%s%s%s`, and numbers around 127, 255, 32,767 and 65,535 are simple tests by hand.",
      ),
      heading("Layers of protection"),
      list(
        "A stack canary is a secret value before the return address. If it has changed, the program stops.",
        "Memory with data cannot be executed.",
        "Address randomisation puts everything in a different place at each start.",
        "Control flow integrity lets jumps land only at allowed places.",
      ),
      text("Attackers answer by joining small pieces of existing code. So protection makes attacks harder, but it does not replace the repair. New parts are better written in a language that prevents these mistakes."),
      note("Test only programs that are yours, or for which you have written permission."),
    ],
    check: {
      question: "A length is read as `int len` and checked with `if (len > 100) return;`. What is missing?",
      options: ["Nothing", "A check for negative values", "A larger array", "A call to `free`"],
      answer: 1,
      why: "-1 passes the check and becomes a gigantic number when a function expects a `size_t`.",
    },
  },
];
