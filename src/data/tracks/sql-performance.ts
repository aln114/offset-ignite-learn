import type { Track } from "../types";
import { sqlPerformanceLessons } from "./detail/sql-performance";

export const sqlPerformance: Track = {
  id: "sql-performance",
  title: "SQL performance",
  description: "Why queries are slow and how to repair them: indexes from the inside, conditions, joins, sorting, pages and plans, with measured examples.",
  lessons: sqlPerformanceLessons,
  questions: [
    { id: "sql-performance-1", question: "An index on (a, b, c) exists. Which searches can use it well?", answer: ["Those on a, on a and b, and on all three, because it is sorted from the left.", "A search on b alone finds matches scattered over the whole index."], followUp: "And what if a has a range and b an equal sign?" },
    { id: "sql-performance-2", question: "What is wrong with the rule 'most selective column first'?", answer: ["With equal signs on all columns, the order does not matter for that query, so choose the one that serves other queries.", "With a range, the column with the equal sign goes first, even if it has few different values."], followUp: "In which case is the rule right?" },
    { id: "sql-performance-3", question: "What is the difference between an access predicate and a filter predicate?", answer: ["An access predicate decides where the walk through the index begins and ends.", "A filter is checked on every entry on the way. The result is right, but the work grows with the data."], followUp: "How do you see the difference in PostgreSQL?" },
    { id: "sql-performance-4", question: "A search form has five optional fields. How do you write the query?", answer: ["Build the SQL from the fields that are filled, with parameters for the values.", "One query with ':x is null or col = :x' forces a plan that works for all cases, often a full scan."], followUp: "Why does that not open the door to SQL injection?" },
    { id: "sql-performance-5", question: "Why can the same query be fast on one day and slow on the next?", answer: ["A plan was made for the first value and kept. With unevenly spread values, it suits only some callers.", "Other reasons are new statistics, more data, a changed index, or more load."], followUp: "How would you find out which it is?" },
    { id: "sql-performance-6", question: "How do you page through a very long list?", answer: ["Sort by a unique combination, remember the last row, and ask for what comes after it.", "OFFSET reads and throws away everything before the page, and rows shift when new ones arrive."], followUp: "What do users lose with this method?" },
    { id: "sql-performance-7", question: "Which index helps a hash join?", answer: ["None on the join columns. One on the other conditions helps, because fewer rows are read.", "Selecting fewer columns also helps, because the hash table becomes smaller."], followUp: "When does the database prefer nested loops?" },
    { id: "sql-performance-8", question: "What does an additional index cost?", answer: ["Space, memory, and work at every insert. The first index makes the largest jump.", "Updates and deletes differ by product. PostgreSQL touches all indexes when an indexed column changes."], followUp: "How do you find indexes that nobody needs?" },
  ],
};
