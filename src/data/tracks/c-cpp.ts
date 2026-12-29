import type { Track } from "../types";
import { cCppLessons } from "./detail/c-cpp";

export const cCpp: Track = {
  id: "c-cpp",
  title: "C and C++",
  description: "The languages below the others: pointers, memory by hand, building larger programs, and the mistakes that become security holes.",
  lessons: cCppLessons,
  questions: [
    { id: "c-cpp-1", question: "What is the difference between the stack and the heap in C?", answer: ["Local variables live on the stack and vanish when the function returns. Memory from `malloc` lives on the heap until you call `free`.", "So never return the address of a local variable, and give every `malloc` exactly one `free`."], followUp: "What does a stack overflow look like?" },
    { id: "c-cpp-2", question: "What is a pointer?", answer: ["A variable that holds an address. `*p` is the value at that place, `&x` is the address of `x`.", "Adding 1 to a pointer moves it by the size of one element, which is why `a[i]` means `*(a + i)`."], followUp: "What is a null pointer good for?" },
    { id: "c-cpp-3", question: "What is undefined behaviour?", answer: ["Something for which the language makes no promise, such as reading outside an array or using freed memory. It may seem to work and break with the next compiler.", "Compile with `-Wall -Wextra` and test with `-fsanitize=address,undefined`."], followUp: "Why does the language allow it at all?" },
    { id: "c-cpp-4", question: "What do the preprocessor, compiler and linker do?", answer: ["The preprocessor copies in headers and replaces macros. The compiler turns each source file into an object file.", "The linker joins object files and libraries. \"Undefined reference\" is a message from the linker: a promise in a header was never kept."], followUp: "Why do headers need include guards?" },
    { id: "c-cpp-5", question: "What does RAII mean in C++?", answer: ["A resource belongs to an object. The constructor gets it, and the destructor gives it back when the object leaves its block, also after an exception.", "`std::unique_ptr`, `std::vector` and `std::lock_guard` work like this, so you seldom write `delete`."], followUp: "How does Java solve the same problem?" },
    { id: "c-cpp-6", question: "When do you need a virtual destructor?", answer: ["When an object of a child class is deleted through a pointer to its parent. Without it, the child's part is not cleaned up.", "Rule: a class with virtual methods gets a virtual destructor."], followUp: "What is a virtual table?" },
    { id: "c-cpp-7", question: "How does a buffer overflow become an attack?", answer: ["Text longer than its place overwrites what lies next to it, in the worst case the address to which the function returns.", "Always pass and check sizes, avoid `strcpy` and `gets`, and switch on the protections of compiler and system."], followUp: "What do stack canaries do?" },
    { id: "c-cpp-8", question: "What is the difference between a reference and a pointer in C++?", answer: ["A reference is another name for an existing object. It must be set at once and cannot be changed to another object or be empty.", "Use a reference for \"always there\" and a pointer or `std::optional` for \"maybe\"."], followUp: "When do you pass by `const` reference?" },
  ],
};
