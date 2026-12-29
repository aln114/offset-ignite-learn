import type { Track } from "../types";
import { startLessons } from "./detail/start";

export const start: Track = {
  id: "start",
  title: "Start here: computers and code",
  description: "For complete beginners. What a program is, how to use a terminal, how to install tools, and how to read an error message. Nothing is assumed.",
  lessons: startLessons,
  questions: [
    { id: "start-1", question: "What is the difference between source code and a running program?", answer: ["Source code is text that people can read. A compiler or interpreter turns it into instructions for the machine.", "A running program, a process, also has memory, open files and a number given by the operating system."], followUp: "What does Java do in between?" },
    { id: "start-2", question: "What happens when you type an address into a browser?", answer: ["The browser asks DNS for the number that belongs to the name. It opens a connection to that server, agrees on encryption, and sends a request.", "The server sends a status, headers and content. The browser reads the HTML, fetches styles, scripts and pictures, and draws the page."], followUp: "Which parts can be kept in a cache?" },
    { id: "start-3", question: "Why does a computer count in twos?", answer: ["A wire or a cell can be told apart safely in two states, on and off. Each digit is a bit, and eight bits are a byte.", "Longer groups of bits mean numbers, letters, colours or instructions. The program decides how to read them."], followUp: "How is the letter é stored in UTF-8?" },
    { id: "start-4", question: "How do you read a long error message?", answer: ["Find the first line that says what went wrong, then the first line that names a file of yours.", "Check that place and the values there. Make the problem smaller until you can explain it, and only then search for the message."], followUp: "What is the use of \"Caused by\" in Java?" },
    { id: "start-5", question: "What is the difference between an absolute and a relative path?", answer: ["An absolute path starts at the root, such as `/home/asha/notes.txt` or `C:\\Users\\Asha\\notes.txt`.", "A relative path starts at the current folder. `..` is the folder above."], followUp: "Why do relative paths fail when a program is started from another folder?" },
    { id: "start-6", question: "What does an environment variable such as `PATH` do?", answer: ["It is a named text that every started program receives. `PATH` lists the folders in which the shell looks for commands.", "If a freshly installed tool is not found, its folder is often missing there, or the terminal was opened before the change."], followUp: "Why should passwords not be typed on the command line?" },
    { id: "start-7", question: "What is an algorithm?", answer: ["A clear list of steps that ends and solves every case of a problem, such as finding a name in a sorted list.", "The same algorithm can be written in any language. Two algorithms for the same problem can differ greatly in speed."], followUp: "Give an example from daily life." },
    { id: "start-8", question: "How do you learn a new technology?", answer: ["Build something very small with it on the first day, then read the basics, then build something larger.", "Explain it in your own words, come back after some days, and note mistakes and their causes."], followUp: "What did you learn last in this way?" },
  ],
};
