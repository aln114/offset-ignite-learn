import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const sqlFirstDetail: Lesson[] = [
  {
    slug: "why-tables-won",
    title: "Why tables won: a short history",
    summary: "From the telephone book to tables with keys: what earlier databases could not do, and the words everybody uses today.",
    level: "beginner",
    minutes: 9,
    body: [
      text("A database is a collection of related information. The printed telephone book was one. It had three weaknesses that explain why computers took over:"),
      list(
        "Looking up takes long when it is thick.",
        "It is sorted in one way only. \"Who lives at 12 Mill Lane?\" would mean reading all of it.",
        "On the day it is printed, it begins to be wrong.",
      ),
      text("A database system searches quickly, keeps many orders (indexes) at the same time, and shows what is true now."),
      heading("Before tables: trees"),
      text("Early systems kept data as trees. A sports club might have had this:"),
      code("A tree", `
Mia
├─ Tennis
│   ├─ paid 40 on 3 March
│   └─ paid 40 on 2 April
└─ Swimming
    └─ paid 25 on 3 March`),
      text("\"What did Mia pay for tennis?\" is easy: walk down the branch. \"Who plays tennis?\" is hard: walk through every tree. Each record has one parent only."),
      text("Trees are not dead. Folders on your disk, XML, JSON and directories of users in companies are trees, and they are good where one way of looking is enough."),
      heading("Before tables: networks"),
      text("The next kind allowed several parents. A tennis membership was linked from Mia and also from the sport \"Tennis\". Now both questions worked. But the program had to follow the links itself: find Mia, go to the first membership, then the next, until it is tennis, then to its payments. If the links were rebuilt, programs broke."),
      heading("Tables"),
      text("In 1970, a researcher proposed something simpler: keep everything in tables, and connect them by equal values and not by links."),
      code("The same club in tables", `
member              membership                    payment
id  name            id  member_id  sport          id  membership_id  amount  paid_on
1   Mia             11  1          Tennis         91  11             40      3 March
2   Omar            12  1          Swimming       92  12             25      3 March
                    13  2          Tennis         93  11             40      2 April`),
      text("`member_id` in `membership` repeats the number from `member`. That repetition is intended. It takes over the task of the links, and it can be followed in both directions, also in ways nobody thought of beforehand."),
      text("The name \"Mia\" stands in one place only. If she changes it, one row changes. Bringing a design into the shape where each fact stands in one place is called normalisation. Two simple signs that it is not yet there: the same name in many rows, or a column `address` with street, town and postcode all in one."),
      heading("Two kinds of keys"),
      text("Every row needs something that identifies it, its primary key. There are two ways to choose:"),
      list(
        "Natural key: something from real life, such as a car's number plate. No extra column, but real life changes, and two people may share a name and a birthday.",
        "Surrogate key: a number or code that the database invents. It means nothing, so there is never a reason to change it.",
      ),
      text("Other tables repeat the key, so a key that changes is painful. When in doubt, take an invented one, and protect the natural one with `UNIQUE`. A key can also consist of several columns together. Then it is called a compound key."),
      heading("You say what, and not how"),
      text("In Java, you describe each step. In SQL, you describe the result, and a part of the database called the optimizer chooses the way: which table first, which index, which method of joining. If the amount of data changes, it can choose differently tomorrow, and your query stays the same."),
      text("Now and then it chooses badly. Most systems let you give a hint. Try fresh statistics, a better index or a clearer query first, since a hint stays when the data has changed."),
      text("SQL alone cannot write a whole application. It works together with a language: from Java through JDBC, from Python, C# and others through their own libraries. Some databases also have a language of their own for programs that run inside them."),
      heading("The three families of statements"),
      code("What is this statement for?", `
structure     CREATE, ALTER, DROP              what the tables look like
data          SELECT, INSERT, UPDATE, DELETE   what is in them
transaction   COMMIT, ROLLBACK, SAVEPOINT      what belongs together`),
      text("What you create is itself described in tables, the data dictionary. So a program can ask with `SELECT` which columns exist."),
      heading("Words"),
      list(
        "Entity: a thing you keep data about, such as a member.",
        "Row or record: all facts about one of them. Column: one kind of fact.",
        "Table: rows of the same kind, stored on disk or only in memory.",
        "Result set: the table that a query gives back. As it is a table again, another query can use it.",
        "Foreign key: columns that point at a row of another table.",
      ),
      note("Is it \"S-Q-L\" or \"sequel\"? An early version was called SEQUEL, and that is why many still say it. Both are fine."),
    ],
    check: {
      question: "Why does the membership table repeat the member's number but not the member's name?",
      options: ["Numbers take less space", "The number connects the rows, and the name would have to be changed in many places", "Names are secret", "SQL cannot compare names"],
      answer: 1,
      why: "A key value never changes. A copied name can become wrong in one of the copies.",
    },
  },
  {
    slug: "your-first-hour-with-a-database",
    title: "Your first hour with a database",
    summary: "Start a server, make a user with few rights, fill two tables, and learn to read what the server tells you back.",
    level: "beginner",
    minutes: 10,
    body: [
      text("Reading SQL is not enough. After this lesson, you will have a small database to break and repair."),
      heading("Start a server"),
      text("The easiest way is a container. This needs Docker."),
      code("Start MySQL", `
docker run --name club-db -e MYSQL_ROOT_PASSWORD=change-me -d mysql:8.4
docker exec -it club-db mysql -u root -p`),
      text("The first line starts the server in the background, and the second opens its command line inside the container. The first start takes some seconds. If you see \"Can't connect\", wait and try the second line again."),
      text("Without Docker, install MySQL or PostgreSQL with the installer for your system. The SQL below runs on both, apart from the lines about users."),
      heading("A database and a user of its own"),
      text("`root` may do everything, so work with it as rarely as possible."),
      code("As root, once", `
CREATE DATABASE club;
CREATE USER 'club_app'@'localhost' IDENTIFIED BY 'another-password';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES
  ON club.* TO 'club_app'@'localhost';
quit`),
      note("Older guides create the user inside the `GRANT` line. MySQL stopped accepting that with version 8, so make the user first."),
      code("Come back as the new user", `
docker exec -it club-db mysql -u club_app -p club`),
      text("The last word chooses the database. Otherwise, type `USE club;`."),
      heading("Two tables"),
      code("Build and fill", `
CREATE TABLE member (
  id    INT PRIMARY KEY,
  name  VARCHAR(60) NOT NULL
);
CREATE TABLE payment (
  id         INT PRIMARY KEY,
  member_id  INT NOT NULL,
  amount     DECIMAL(8, 2) NOT NULL,
  paid_on    DATE NOT NULL,
  FOREIGN KEY (member_id) REFERENCES member (id)
);
INSERT INTO member (id, name) VALUES (1, 'Mia'), (2, 'Omar');
INSERT INTO payment (id, member_id, amount, paid_on)
VALUES (91, 1, 40.00, '2026-03-03'), (92, 2, 25.00, '2026-03-05');`),
      text("Each statement ends with a semicolon. If the prompt changes to `->`, the program is waiting for more. Usually, the semicolon or a closing quote is missing."),
      heading("Ask"),
      code("A question and its answer", `
mysql> SELECT name FROM member WHERE id = 2;
+------+
| name |
+------+
| Omar |
+------+
1 row in set (0.00 sec)`),
      text("To write a query, begin with `FROM`: which tables? Then `WHERE`: which rows? Then `SELECT`: which columns? Written, `SELECT` stands first. In your head, it comes last."),
      text("Text between `/*` and `*/` is a comment, and so is the rest of a line after `-- `."),
      heading("Read what comes back"),
      text("After each statement, the server says how many rows it touched. This number is your safety belt."),
      code("Is it what you expected?", `
UPDATE member SET name = 'Omar K.' WHERE id = 2;
-- Rows matched: 1  Changed: 1

UPDATE member SET name = 'Omar K.' WHERE id = 7;
-- Rows matched: 0  Changed: 0      nobody has number 7

DELETE FROM payment;
-- Query OK, 2 rows affected        the WHERE was forgotten!`),
      text("With a primary key in `WHERE`, you expect one row or none. A program gets the same number: in JDBC, `executeUpdate()` returns it. Check it there too."),
      note("Before a dangerous `UPDATE` or `DELETE`, write the same `WHERE` with `SELECT` and look at the rows. Or type `START TRANSACTION;` first, and then `ROLLBACK;` if the number is wrong."),
      heading("Make it say no"),
      text("Try these on purpose, and read the messages:"),
      code("Four mistakes", `
INSERT INTO member VALUES (1, 'Lea');                      -- the number 1 exists already
INSERT INTO payment VALUES (93, 9, 10, '2026-03-07');      -- there is no member 9
INSERT INTO member VALUES (3, NULL);                       -- the name is required
INSERT INTO payment VALUES (94, 1, 10, '2026-02-31');      -- there is no such day`),
      text("Each refusal has saved you from wrong data."),
      heading("Without a table"),
      text("`SELECT NOW();` asks for the time and needs no table. Some systems insist on a `FROM`. Oracle, for example, had a table named `dual` with one row for this purpose, and MySQL accepts `FROM dual` as well."),
      heading("A file instead of typing"),
      text("Write your statements into `club.sql`. Then you can start again at any time:"),
      code("Run a whole file", `
docker exec -i club-db mysql -u club_app -panother-password club < club.sql`),
      text("There is no space after `-p`. The password is now visible in the history of your terminal, so do this only with a practice database."),
      text("Leave with `quit`. `docker stop club-db` stops the server, `docker start club-db` brings it back with its data, and `docker rm -f club-db` throws everything away."),
    ],
    check: {
      question: "You run an `UPDATE` with the primary key in `WHERE`, and the answer says 214 rows. What do you conclude?",
      options: ["Everything is fine", "The condition is not what I think it is, so go back", "The database is slow", "The key has 214 values"],
      answer: 1,
      why: "A primary key fits one row at most. Perhaps an `OR` without brackets let the others in.",
    },
  },
];
