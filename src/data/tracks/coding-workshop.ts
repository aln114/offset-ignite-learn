import type { Track } from "../types";
import { codingWorkshopLessons } from "./detail/coding-workshop";

export const codingWorkshop: Track = {
  id: "coding-workshop",
  title: "Coding interview workshop",
  description: "How hiring works, how to talk about yourself, and about 150 classic tasks solved one by one, with tested code and the usual traps.",
  lessons: codingWorkshopLessons,
  questions: [
    { id: "coding-workshop-1", question: "How do you begin when you hear a coding task?", answer: ["I ask about type, size, order, repeats, empty input, and how often it will be called.", "Then I say the simplest solution and its cost, before I look for a better one."], followUp: "Give an example where one question changes the solution." },
    { id: "coding-workshop-2", question: "Tell me about a difficult bug.", answer: ["Use four parts: situation, your task, what you did, and the result, in about two minutes.", "Say how you made the bug repeatable, and what you do differently since then."], followUp: "What would you do faster today?" },
    { id: "coding-workshop-3", question: "Find the k largest numbers of a stream.", answer: ["Keep a heap of k numbers with the smallest on top. A new number replaces the top if it is larger.", "That costs O(n log k) time and O(k) memory."], followUp: "What changes if all numbers are in memory?" },
    { id: "coding-workshop-4", question: "Where does the circle in a linked list begin?", answer: ["A slow and a fast pointer meet if there is a circle. Then one goes back to the start, and both walk one step at a time.", "They meet at the beginning, because the way walked so far is a whole number of rounds."], followUp: "What is the condition of the loop if there is no circle?" },
    { id: "coding-workshop-5", question: "A file has four billion numbers. Name one that is missing, with 10 MB of memory.", answer: ["First pass: count the numbers in each block of about a million. A block that is not full has a gap.", "Second pass: keep one bit for each number of this block."], followUp: "How would you do it with 1 GB?" },
    { id: "coding-workshop-6", question: "What is wrong with 32-bit hash values for finding copies among a billion pages?", answer: ["A billion pages form 5 * 10^17 pairs. Over a hundred million would agree by accident.", "I would use 128 bits, or compare the contents when the values agree."], followUp: "How do you find pages that are only nearly equal?" },
    { id: "coding-workshop-7", question: "How do you avoid a deadlock?", answer: ["All threads take the locks in the same order, for example by a number. Then no circle of waiting can arise.", "Otherwise use a time limit, let go of everything, and try again."], followUp: "Name the four conditions of a deadlock." },
    { id: "coding-workshop-8", question: "Write a smart pointer. Where is the trap?", answer: ["In the assignment. It must leave the old object and join the new one, and it must survive p = p.", "Join first and leave afterwards solves both."], followUp: "What happens if two objects hold each other?" },
    { id: "coding-workshop-9", question: "Count the people in each department, also in empty ones.", answer: ["A left join from departments to people, grouped by department, with count(p.id).", "count(*) would give 1 for an empty department, because the join delivers one empty row."], followUp: "How do you find only the empty departments?" },
    { id: "coding-workshop-10", question: "How would you test a pen?", answer: ["First I ask who uses it and for what. The answer can turn it into something quite different.", "Then normal use, borders, misuse, long use, and how it should fail."], followUp: "Which test is the most important for a child's pen?" },
  ],
};
