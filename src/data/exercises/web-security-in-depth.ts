import type { ExerciseSet } from "../types";

export const webSecurityInDepth: ExerciseSet = {
  "the-visitor-can-send-anything": [
    {
      task: "Add a field `months` to `hire`. Which values must be refused? Write the test first.",
      answer: "Accept whole numbers from 1 to a limit such as 24. Refuse a missing value, an empty text, `0`, `-3`, `1.5`, `abc` and `9999`. A negative number is the most interesting: with it, the total would become smaller than zero.",
    },
    {
      task: "A shop puts `discount=10` into a cookie after a voucher was accepted. What is wrong, and what is the repair?",
      answer: "The visitor can change the cookie to `discount=90`. The server should store the accepted voucher in its own data for this basket and calculate the discount from there.",
    },
    {
      task: "An offer is signed over the price only. Describe how it can be misused without breaking the signature.",
      answer: "Ask for an offer for the cheapest item and send its price and signature together with an expensive item. The signature is correct, but it belongs to something else. Sign item, price, member and expiry together.",
    },
  ],
  "a-map-of-your-own-application": [
    {
      task: "Add a route `GET /export` with the rule `staff` to `app.py`. Which test fails, and what do you do?",
      answer: "`test_every_route_is_on_the_map` fails. If the route is wanted, add `(\"GET\", \"/export\"): \"staff\"` to the map. The other tests then check at once that strangers and members are refused.",
    },
    {
      task: "Take a program of your own and write down five inputs that are not form fields.",
      answer: "For example the number in a path, the `Host` header, the session cookie, the name of an uploaded file, and the title in a file that is imported every night.",
    },
    {
      task: "Why does the test keep its own copy of the list, although the program already has one in `ROUTES`?",
      answer: "If the test only read `ROUTES`, every new route would be correct by definition. The second list forces a person to decide.",
    },
  ],
  "checking-a-password-well": [
    {
      task: "A program keeps the number of failures in the session. Describe a test on your own computer that shows the mistake.",
      answer: "Send failures until the program refuses. Then send the next request without the session cookie. If the program accepts new attempts, the count belongs to the visitor and not to the account.",
    },
    {
      task: "What happens in `login` if the stored hash is damaged? Which line decides it?",
      answer: "The library raises `InvalidHashError`. The `except` line returns `False`, so the door stays closed. The test `test_broken_entry_refuses` checks it.",
    },
    {
      task: "Ruth wants a rule \"at least one digit and one sign\". What do you answer?",
      answer: "Such rules produce predictable patterns and make long phrases harder. Length and a comparison with known passwords protect better, and the present NIST guideline forbids rules about kinds of characters.",
    },
  ],
  "the-way-back-after-a-lost-password": [
    {
      task: "Write a test for this rule: whoever asks for a reset for Omar must not end Lena's open link.",
      answer: "Ask for Lena and keep the token, then ask for Omar, then finish Lena's reset. It must return `True`. In `ask_for_reset`, only entries with the same name are removed.",
    },
    {
      task: "A program mails the link `https://` plus the `Host` header plus `/reset?t=...`. What are the two mistakes?",
      answer: "The `Host` header is written by the sender of the request, so the link can lead to a foreign site. Use a fixed address from the settings. And the token stands in the query, so it reaches logs and history. Put it after `#`.",
    },
    {
      task: "Your site has a second factor. May a password reset switch it off?",
      answer: "No. Otherwise the mailbox alone would open the account, and the second factor would protect nothing. After the reset, the login still asks for it, or for a recovery code.",
    },
  ],
  "a-login-that-cannot-be-phished": [
    {
      task: "Which test fails if `check` reads the question with `QUESTIONS.get` and does not remove it?",
      answer: "`test_same_answer_counts_only_once`. A recorded answer could be sent again within five minutes. This is called a replay.",
    },
    {
      task: "Why is a random challenge needed at all, if the signature is already unique to the device?",
      answer: "Without a new text each time, one recorded signature would open the account for ever. The challenge makes each answer fresh.",
    },
    {
      task: "Your site offers passkeys, and \"forgot my passkey\" sends a code by mail. How strong is the login now?",
      answer: "As strong as the mailbox. Offer a second passkey or recovery codes on paper, delay a reset by mail, and tell the member by every channel you have.",
    },
  ],
  "sessions-under-your-own-control": [
    {
      task: "Change `login` so that it does not remove the old token. Which line of the test turns wrong?",
      answer: "\"the token from before the login is dead\". In the real world, the person who planted the token would now be logged in as Lena.",
    },
    {
      task: "Your application runs at `app.library.example`, and a rented blog at `blog.library.example`. Which cookie settings matter most?",
      answer: "No `Domain`, and the name prefix `__Host-`. Then the blog neither receives the cookie nor can it set one with this name for your application.",
    },
    {
      task: "Omar loses his role as staff, but he is logged in. What must happen?",
      answer: "Read the role from the database at each request, or end his sessions when the role changes. If the role was copied into the session at login, he would keep it for up to 8 hours.",
    },
  ],
  "rights-as-a-table-of-tests": [
    {
      task: "Add the function `loan.delete` for staff. What do you change, and what reminds you?",
      answer: "Add it to `RIGHTS`, write the function with `loan(user, \"loan.delete\", loan_id)`, and add a line to `EXPECTED`. If you forget the table, `test_every_right_is_in_the_table` fails.",
    },
    {
      task: "Why does `loan` put the member into the query and not compare the owner afterwards?",
      answer: "The foreign row never enters the program, so it cannot leak by a later mistake, in a log or in an error text. And the same path produces \"not found\" for foreign and for missing rows.",
    },
    {
      task: "Lena takes over the shelf from Ruth for one week. Somebody suggests giving her Ruth's password. What is better?",
      answer: "Give Lena the staff role with an end date. The log then shows who did what, and the right ends by itself.",
    },
  ],
  "values-that-never-become-commands": [
    {
      task: "Write a function that finds loans between two dates which may both be missing. No text from outside may enter the sentence.",
      answer: "Keep the conditions as your own fixed pieces of text and collect the values in a second list. For each date that is given, add `\"day >= ?\"` or `\"day <= ?\"` to the pieces and the date to the values. Join the pieces with `\" and \"`.",
    },
    {
      task: "A review finds `replace(\"'\", \"''\")` before a query. The author says it has worked for years. What do you answer?",
      answer: "It fails for numbers without quotes, for names of columns and for every place where somebody forgets it. Binding is shorter, and the database can reuse the plan of the query.",
    },
    {
      task: "In the test, `search(\"%\")` returns only the maple drum. What would it return without the replacements, and why is that a problem although nothing is injected?",
      answer: "All visible items. On a small shelf this is harmless. In a search for members by name, one character would give away the whole list, and on large tables such searches cost much time.",
    },
  ],
  "talking-to-other-parts-of-the-system": [
    {
      task: "A page offers three languages and loads `texts/` plus the field `lang` plus `.json`. Repair it.",
      answer: "Use a map from `de`, `en` and `fr` to three fixed file names, and answer an unknown word with the default language or with status 400. No part of the path then comes from outside.",
    },
    {
      task: "Why is it not enough to encode the whole address at the end instead of each value?",
      answer: "After joining, nobody can tell which `&` was yours and which belonged to the title. If you encode all, your own separators break. If you encode none, the title can add fields. Encode each value before joining.",
    },
    {
      task: "A form for messages to the library has a hidden field with the receiver. Name two dangers.",
      answer: "Everybody could use the server to send mails to any address, and a line break could add more receivers. Fix the receiver on the server and refuse control characters.",
    },
  ],
  "when-the-server-fetches-an-address": [
    {
      task: "A web hook lets members enter an address that your server calls after each loan. Which rules from this lesson do you use?",
      answer: "Only `https`, resolve and check the number, connect to that number, no redirects, a time limit, and no detailed answer to the member. Since you cannot list all hosts, send the calls from a separate process without access to inner systems. Sign the message, so that the receiver knows it is from you.",
    },
    {
      task: "Which test fails if `all` in `plan` becomes `any`?",
      answer: "`test_a_partner_name_that_leads_inside_is_refused`. It gives one public and one inner number together. With `any`, the public one would be enough.",
    },
    {
      task: "Why does the function check the content type but the lesson not call this a proof?",
      answer: "The sender writes the type. It stops mistakes and pages, but a false picture can still come. Open the picture with a library, write it again as a new file, and serve it with a fixed type.",
    },
  ],
  "rules-that-hold-in-any-order": [
    {
      task: "Write down the assumptions of the function \"extend a loan\". Find at least four.",
      answer: "The loan belongs to the member. It is not closed. Nobody else has reserved the item. It was not extended more often than allowed. The new date lies after the old one and not years later. Each of them needs a check and a test.",
    },
    {
      task: "Members get 5 euros for each friend they invite. Which sequences would you let the dice try?",
      answer: "Invite the same person twice, invite yourself, invite and then remove, accept twice at the same moment, delete the account and register again. The promise: the sum paid out is at most 5 euros for each different person who really joined.",
    },
    {
      task: "Why does `test_any_order_of_steps_keeps_the_promise` compare with `[total(...)]`, a list with one entry?",
      answer: "The list `taken` collects each amount that was charged. One entry with the right amount means both: paid only once, and paid exactly what the order costs now.",
    },
  ],
  "text-that-stays-text-on-the-page": [
    {
      task: "Add a field `colour` to the card that sets the colour of the title. How do you do it safely?",
      answer: "Offer a few words such as `red` and `blue`, look them up in a dictionary with your own class names, and write only the class name into the page. Text from outside never enters a style.",
    },
    {
      task: "Why does the second test read the JSON block with `json.loads`?",
      answer: "It proves that the replacement of `<` by `\\u003c` changes only the spelling and not the value. The script of the page gets exactly what the member typed.",
    },
    {
      task: "A colleague saves all names already encoded in the database. Name two effects.",
      answer: "The CSV export and the mails show `O&#x27;Brien`, and a template that encodes again shows it on the page as well. In addition, searching for `O'Brien` finds nothing.",
    },
  ],
  "a-second-wall-in-the-browser": [
    {
      task: "Which test shows that the wall does not simply stop all scripts?",
      answer: "`test_with_wall_only_our_script_runs`. It checks the title and also that the element `out` contains `own script ran`.",
    },
    {
      task: "The script of your page shows the search word from the address with `innerHTML = \"Results for \" + word`. Give two repairs that work together.",
      answer: "Use `textContent` for the word, so it is always text. Add `require-trusted-types-for 'script'` to the policy, so that the next such line throws an error.",
    },
    {
      task: "The nonce is created once when the server starts. Why is this wrong?",
      answer: "Everybody who opens one page can read it. A stranger could write it into the text with the script, and the browser would accept it. It must be new for each response.",
    },
  ],
  "requests-that-nobody-wanted": [
    {
      task: "Lena clicks a link in a mail that leads to `/loans/17/close`, and the loan is closed at once. What are the two mistakes, and what is the repair?",
      answer: "A `GET` changes data, and nothing asks whether Lena wants it. The link should open a page with a button. The button sends a `POST` with the token.",
    },
    {
      task: "Which cookies would the foreign form have brought along if all were set with `SameSite=None; Secure`?",
      answer: "All of them. `None` means that the cookie goes with requests from every site. It is needed only for content that is meant to work inside other sites.",
    },
    {
      task: "A partner's server calls your address `/hook` with a signed message and no cookies. The guard refuses it. What do you do?",
      answer: "Exempt exactly this address from the guard, and check the partner's signature there. No cookie identifies a person here, so CSRF is not possible. Write the exemption into the map with its reason.",
    },
  ],
  "borders-between-sites": [
    {
      task: "Your page never uses frames. Does it need `frame-ancestors`?",
      answer: "Yes. The rule is about others who put your page into their frame. Whether you use frames makes no difference.",
    },
    {
      task: "Why does `next_path` return `/` and not an error?",
      answer: "The login itself was correct, so the person should arrive somewhere useful. The refused value goes to the log. For a request that changes data, an error would be right.",
    },
    {
      task: "A developer adds `*` to the answers, because \"the browser showed a red error\". Which questions do you ask?",
      answer: "Which origin needs the data, is the data public, and are cookies involved? For a known partner, add this origin to the list. For your own page on another port during development, use a setting that exists only there.",
    },
  ],
  "limits-against-machines": [
    {
      task: "Change the test so that search allows 30 requests at once and then one per second. Which expected values change?",
      answer: "`new Limits(30, 1)`: of 100 at once, 30 pass. The wait is 1 second. The report with cost 8 is allowed three times, and the fourth would have to wait 2 seconds, because 6 permits are left.",
    },
    {
      task: "A page checks the puzzle with `if \"answer\" in form and not right(form[\"answer\"]): refuse()`. What is wrong?",
      answer: "If the field is missing, the condition is false, and nobody refuses. Turn it round: go on only if the field is there and right.",
    },
    {
      task: "Why does `Curiosity` stop storing numbers at the alarm value?",
      answer: "The memory for each member stays small, even if somebody asks for millions of numbers. For the alarm, it is enough to know that the limit was reached.",
    },
  ],
  "answers-that-tell-too-much": [
    {
      task: "The handler returns `{\"error\": str(e)}` for each exception, \"to help support\". What do you propose?",
      answer: "Send a general sentence and a reference number. Support looks up the number in the log and sees more than before, and strangers see nothing.",
    },
    {
      task: "Ask three routes of your own program with a text where a number is expected. What do you write down?",
      answer: "The status, the text and the headers of each answer. Good is status 400 with a polite sentence and no class names. Bad is status 500 or a stack trace.",
    },
    {
      task: "Why does `answer` log the member but not the complete form?",
      answer: "The form may hold passwords, codes and private notes. The member, the route and the reference number are enough to find the way to the fault. Single harmless fields can be added by name.",
    },
  ],
  "the-native-parts-below-your-program": [
    {
      task: "Remove `if (got < 1) return -1;` and think: what happens with an empty message?",
      answer: "`msg[0]` is read although nothing is there. In addition, `got - 1` becomes the largest number, so the next comparison never refuses. The function answers 0 or some length and not -1. In my test, the line with the empty message stopped the program with `Assertion failed`.",
    },
    {
      task: "Your Java service makes small previews of uploaded pictures. Name three measures from this lesson.",
      answer: "Check file size and dimensions before decoding, run the conversion in a separate container without network and with a memory limit, and keep the library and base image up to date automatically.",
    },
    {
      task: "Why does the random test sometimes set the first byte to a value below 40?",
      answer: "Pure chance would give mostly lengths up to 255, which are refused at once. Smaller values reach the interesting border around 15 and the real length of the message.",
    },
  ],
  "many-customers-in-one-system": [
    {
      task: "Why does the rule compare with `current_setting(..., true)` and not without `true`?",
      answer: "Without `true`, an error is raised if the value was never set. With it, the result is null and no row is visible. Both are closed. The error is louder, and some teams prefer that.",
    },
    {
      task: "A nightly job builds a report over all schools. Which account does it use?",
      answer: "Its own one, with the right to read only what it needs, for example a view with sums, and with `bypassrls` only if there is no other way. It never uses the account of the web program.",
    },
    {
      task: "Write down five places in a program of your choice where the tenant must appear.",
      answer: "For example the rows of the tables, the keys of the cache, the paths of files, the messages in the queue and the lines in the log. Search index and backups are further good answers.",
    },
  ],
  "a-server-that-offers-little": [
    {
      task: "Add a location `/news/` with its own `add_header Cache-Control \"max-age=60\"`. Which test do you add?",
      answer: "Ask for `/news/` and check that `X-Content-Type-Options` and the policy are still there. They vanish as soon as this block has a header of its own. Repeat them there, or use `add_header_inherit merge;`.",
    },
    {
      task: "`.git` was public for one day. What do you do besides closing it?",
      answer: "Treat every secret that ever stood in the history as known, and replace it. Look in the access log for requests to `/.git/`. Change the release so that only built files are copied.",
    },
    {
      task: "Why does the test try `/PRICES.CSV.BAK` in capital letters?",
      answer: "Some file systems ignore the difference between large and small letters. The rule in the server must hold for every spelling, and `~*` does this in nginx.",
    },
  ],
  "reading-code-with-a-stranger-in-mind": [
    {
      task: "Add a rule to `look.py` that reports `yaml.load`. What must be tested besides the hit?",
      answer: "Add `\"yaml.load\": \"may build objects, use safe_load\"` to `RULES`. Test that `yaml.load(x)` is reported and that `yaml.safe_load(x)` is not.",
    },
    {
      task: "Two authors protect queries. One doubles all apostrophes in every query. The other uses bound values in all queries but one. Which code is safe?",
      answer: "Neither. Doubling fails for numbers and names of columns. And one glued query is one hole, however good the others are. The second program is nearly finished: repair the one place and add the checker to the build.",
    },
    {
      task: "Why is a search for `\"select \" +` with a text search weaker than the checker?",
      answer: "It misses other spellings: `f\"select...\"`, `format`, single quotes, a line break before the `+`. The tree has the same form for all of them.",
    },
  ],
  "a-security-check-of-your-own-site": [
    {
      task: "Explain the ten marked places A to J.",
      answer: "A: a missing role counts as more rights, and then the role comes from the form. B: the user comes from the form, take it from the session. For a guest, `user` is not even set. C: negative amounts and `nan` are accepted, and money should not be a `float`. D: glued query, bind the values. E: at the same moment, two requests get the same number, so use the number that the insert returns. F: a token from the clock with MD5, use `secrets.token_urlsafe`. G: a shell with text from outside, use a list and `--`. H: the whole form goes into the log, with everything private in it. I: an error in the audit log is swallowed, and nobody will notice. J: the title is not encoded, the attribute has no quotes, and the file lies there without a check of rights.",
    },
    {
      task: "Choose three tests of this course that you could add to a real project this week.",
      answer: "Good first choices are the map of all routes (lesson 2), the table of rights with two members (lesson 7) and the server test (lesson 20). They need little change in the program and guard against the most frequent faults.",
    },
    {
      task: "A manager asks: \"Is the site secure now?\" How do you answer honestly?",
      answer: "Say what was tested, what was found and repaired, what was not tested, and how you would notice an attack. Name the next date. A plain yes would be wrong, and a plain no would not help anybody.",
    },
  ],
};
