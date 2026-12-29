import type { ExerciseSet } from "../types";

export const aiSystemsInDepth: ExerciseSet = {
  "tokens-by-hand": [
    {
      task: "Run the program with 3 rules instead of 8. How does it write `slowest` now, and how many tokens does the training text have?",
      answer: "After three rules the text has 38 tokens, as the list shows. The learned pieces are `we`, `lo` and `lowe`. So `slowest` becomes `s`, `lowe`, `s`, `t`, `_`, which is five tokens instead of three.",
    },
    {
      task: "A support bot gets 10,000 questions a day. Each has 200 English tokens. You want to offer it in a language that needs 1.8 times as many tokens. What changes?",
      answer: "The questions alone grow from 2,000,000 to 3,600,000 tokens a day. The answers grow in the same way. Expect higher costs, slower answers and less room for documents in the prompt.",
    },
    {
      task: "Why would a vocabulary with ten million pieces be a bad idea, although texts would become very short?",
      answer: "The model must calculate one score for each piece at every step, and it needs a row of numbers for each piece. Rare pieces would also appear so seldom in training that the model learns little about them.",
    },
  ],
  "a-language-model-that-counts": [
    {
      task: "Add the line \"the rug is red\" to the corpus. How do the probabilities after \"the\" change?",
      answer: "There are now 8 cases after \"the\" instead of 7, and \"rug\" has 2 of them. So \"rug\" rises from 0.14 to 0.25, and \"cat\" falls from 0.43 to 0.38. All the others shrink a little, because the sum must stay 1.",
    },
    {
      task: "What happens if you ask the model for the word after \"elephant\"?",
      answer: "The counter is empty, the total is 0 and the list is empty. The program would fail when it tries to choose. Real counting models give every word a small amount in advance, so that nothing has the probability 0.",
    },
    {
      task: "Write down the training examples in the sentence \"a dog ran\" if the model may see all earlier words.",
      answer: "Four examples: `<s>` gives `a`, `<s> a` gives `dog`, `<s> a dog` gives `ran`, and `<s> a dog ran` gives `</s>`.",
    },
  ],
  "choosing-the-next-token": [
    {
      task: "Calculate by hand: two tokens have the logits 1 and 2. What is the probability of the second at temperature 1 and at temperature 0.5?",
      answer: "At 1: e to the power of 2 is 7.39, e to the power of 1 is 2.72. So 7.39 / (7.39 + 2.72) = 0.73. At 0.5 the logits become 2 and 4: 54.6 / (54.6 + 7.39) = 0.88.",
    },
    {
      task: "Your answers are cut off in one of 200 cases. The text of these answers looks fine. How do you find them?",
      answer: "Store the stop reason of each answer and count the reason \"limit reached\". Then raise the limit or ask for shorter answers, and never treat such an answer as complete.",
    },
    {
      task: "In the program, set min-p to 0.5 for the \"flat\" case. How many tokens stay?",
      answer: "The best has 0.211. Half of it is 0.106. The smallest of the six has 0.128, so all six stay. In the \"sharp\" case only the first one stays.",
    },
  ],
  "forcing-a-valid-answer": [
    {
      task: "Add the size `\"unknown\"` to the program. Which two places change?",
      answer: "Add the token `'\"unknown\"'` to `vocab` and to the state `value`, with `close` as its next state. The check in the last lines must know the new value too. With our stand-in, it will be chosen as rarely as S, because its score is 0. A real model must be told in the prompt when to use it.",
    },
    {
      task: "One answer is right in 60% of the cases. How many answers does the vote need to reach at least 75%, according to the table?",
      answer: "Eleven: 0.753. This is eleven times the cost for 15 points. A better prompt or an example is probably cheaper.",
    },
    {
      task: "Your service returns JSON that ends with `\"city\": \"Ber`. What happened, and where should your code have noticed it?",
      answer: "The answer hit the length limit. The code should have read the stop reason before parsing. Raise the limit or make the form smaller.",
    },
  ],
  "counting-a-transformer": [
    {
      task: "Calculate the attention matrices of a model with 40 blocks and 5,120 numbers per token. How many parameters are they?",
      answer: "One block has 4 × 5,120 × 5,120 = 104,857,600. Forty blocks have 4,194,304,000, so about 4.2 billion.",
    },
    {
      task: "A mixture model has 8 experts with 5 billion parameters each and 7 billion shared ones. Two experts are active. How much memory do the weights need with 2 bytes, and how many parameters work on each token?",
      answer: "In total 8 × 5 + 7 = 47 billion, so 94 GB. Active are 2 × 5 + 7 = 17 billion per token.",
    },
    {
      task: "Set `mask=False` in the last call of the first program and in the call before. What does the last line print, and why?",
      answer: "It prints `False`. Without the mask, the first three tokens also look at token 4. When token 4 changes, their results change too.",
    },
  ],
  "perplexity-step-by-step": [
    {
      task: "How many bits does a source have that chooses between eight letters with equal chance? What is the perplexity of a perfect model?",
      answer: "log2 of 8 is 3 bits. The perplexity is 2 to the power of 3, thus 8. Perfect does not mean 1. The source really is that open.",
    },
    {
      task: "Change the true shares in the program to a: 1.0 and nothing else. What are entropy and cross entropy?",
      answer: "The entropy is 0, because nothing can surprise you. The model still gives a only 0.25, so the cross entropy is 2 bits. In the program, leave out b and c, because the logarithm of 0 does not exist.",
    },
    {
      task: "Your text file has 1,000,000 bytes. A model needs 1,600,000 bits for it. What are the bits per byte, and how small could the file be?",
      answer: "1.6 bits per byte. The file could shrink to 1,600,000 / 8 = 200,000 bytes, a fifth of its size.",
    },
  ],
  "scoring-answers-exactly": [
    {
      task: "Calculate the edit distance between \"form\" and \"from\" by hand. Why is it 2 in the program?",
      answer: "The program knows insert, delete and change. You must change o to r and r to o, so 2. Some versions also count the swap of two neighbours as one step. Then it would be 1.",
    },
    {
      task: "A task has 10 samples, and 2 of them pass. What is pass@1 and pass@2?",
      answer: "Pass@1 is 2/10 = 0.2. For pass@2, count the pairs where both fail: 8 × 7 / 2 = 28 of 45 pairs. So 1 - 28/45 = 0.38.",
    },
    {
      task: "Which check would you choose for a model that sorts mails into \"invoice\", \"complaint\" and \"other\"?",
      answer: "The exact comparison after cleaning spaces and capital letters. Also count each label on its own, because a model that always says \"other\" can look good if most mails are \"other\".",
    },
  ],
  "checking-the-judge": [
    {
      task: "People say 50 good and 50 bad. A judge says \"good\" to all 50 good ones and to 20 of the bad ones. Calculate agreement and kappa.",
      answer: "Agreement is (50 + 30) / 100 = 0.80. The judge says good 70 times. By luck: 0.5 × 0.7 + 0.5 × 0.3 = 0.5. So kappa is (0.80 - 0.50) / (1 - 0.50) = 0.60.",
    },
    {
      task: "Your quality value rose from 81 to 88 over the weekend. No one touched the product. Name two causes in the judge.",
      answer: "Its prompt was changed, or the service behind the model name was updated. Run the new judge again on the stored answers of last week. If they also rise, the ruler has changed and not the product.",
    },
    {
      task: "In the second program, set `lead` to 0. What do you expect for the first line and for the share of pairs with the same winner?",
      answer: "The first place then wins in about 50% of the cases. Both orders agree a little more often than before. But they still do not always agree, because the noise is still there.",
    },
  ],
  "which-system-is-better": [
    {
      task: "On 100 questions, a change repairs 6 and breaks 4. Is it progress?",
      answer: "You cannot say. Of 10 throws of a coin, 6 or more on one side is quite normal. The chance for a result at least as uneven, in either direction, is about 75%.",
    },
    {
      task: "You have 400 questions and a range of plus or minus 4 points. The boss wants plus or minus 1 point. How many questions do you need?",
      answer: "Four times narrower needs 4 × 4 = 16 times as many, so about 6,400. Ask first whether a difference of 1 point would change any decision.",
    },
    {
      task: "Calculate by hand from the program's data: how would X look over all questions if it had the same mix of 48 short and 192 long questions as Y?",
      answer: "48 × 0.90 + 192 × 0.50 = 43.2 + 96 = 139.2 of 240, which is 0.58. Y has 0.65. With the same mix, Y wins, as in each slice.",
    },
  ],
  "ranking-by-duels": [
    {
      task: "Two systems have the Bradley-Terry strengths 0.30 and 0.10. In how many of 100 duels should the stronger one win?",
      answer: "0.30 / (0.30 + 0.10) = 0.75, so in about 75.",
    },
    {
      task: "Your own machines cost 6,000 a month plus 0.5 per million tokens. The service costs 2.5 per million. You use 2,000 million tokens a month. Which is cheaper?",
      answer: "The service costs 5,000. Your machines cost 6,000 + 1,000 = 7,000. The two are equal at 6,000 / (2.5 - 0.5) = 3,000 million tokens.",
    },
    {
      task: "Name one hard limit and one that can be improved for a bot that answers patients' questions in a clinic.",
      answer: "Hard: the data must not leave the clinic's own network. It can be improved: the share of right answers about opening hours, for example by giving the model the right document.",
    },
  ],
  "the-context-window-as-a-budget": [
    {
      task: "The prompt text changes, but the version number stays at 3. How do you notice it later in the logs?",
      answer: "The label contains the check value of the text. Two different values with v3 show that somebody changed the text without a new version.",
    },
    {
      task: "Your test shows 95% right for facts at the start, 70% in the middle and 93% at the end. You give the model ten documents. What do you do?",
      answer: "Give fewer documents, and put the best ones at the start and at the end. Then measure again. A better search that needs only three documents helps more than a longer window.",
    },
    {
      task: "A user says: \"I have moved to Lyon.\" The store says: city = Oslo. A week later the same user asks for the weather in Oslo. What should the memory do?",
      answer: "The first sentence replaces the city, with a note about the message. The second is only a question about a place. It must not change the stored city.",
    },
  ],
  "defending-a-prompt-system": [
    {
      task: "Your assistant reads support tickets and may close them. Which of the three dangerous things are there, and what do you change first?",
      answer: "It reads text from outside (tickets). It may see private data. Closing a ticket is a write action, but it sends little out. Let it only suggest the closing at first, or allow it only for the ticket in question, and keep it reversible.",
    },
    {
      task: "In the program, what happens if Mira searches the web first and then wants to send a mail to herself?",
      answer: "The session is tainted, so a person must approve this mail too. That is the price of the rule. You could allow mails to the user's own address, but only if the address comes from your database and not from the model.",
    },
    {
      task: "After a new guard, no attack gets through any more. Which second number do you want to see?",
      answer: "The share of honest requests that are refused. If it rose from 1% to 12%, the guard is too strict for most products.",
    },
  ],
  "search-by-words": [
    {
      task: "Calculate IDF for a word that stands in all 5 documents. Why is the result so small?",
      answer: "log(1 + (5 - 5 + 0.5) / (5 + 0.5)) = log(1.09) = 0.087. A word that is everywhere does not help to choose.",
    },
    {
      task: "Set `b` to 0 in the search for \"password\". What changes?",
      answer: "The length no longer counts. Document 2 then gets 0.88 × 1.38, about 1.2, and document 1 gets 0.88 × 1 = 0.88. The lead becomes larger, because the longer document 2 is no longer reduced.",
    },
    {
      task: "Improve the third question without search by meaning. Give two ways.",
      answer: "Add a list of words with the same meaning, so that \"noisy\" also searches \"noise\" and \"loud\". Or let a model write two or three versions of the question and search with all of them.",
    },
  ],
  "measuring-retrieval": [
    {
      task: "Four documents help. The search returns two of them in its first ten results. What are recall at 10 and precision at 10?",
      answer: "Recall is 2/4 = 0.5. Precision is 2/10 = 0.2.",
    },
    {
      task: "Document X is on place 1 in list one and is missing in list two. Document Y is on place 5 in both. Who wins with the constant 60?",
      answer: "X gets 1/61 = 0.0164. Y gets 2/65 = 0.0308. Y wins, because both searches like it.",
    },
    {
      task: "You halve the size of the pieces. What happens to the index of vectors and to the recall?",
      answer: "You get about twice as many vectors, so more memory and more work. More answers can be cut in two, but each piece has a clearer subject. Only a test on your questions shows which effect is stronger. For a fair test, compare at the same number of tokens, for example 10 small pieces against 5 large ones.",
    },
  ],
  "an-agent-loop-you-can-test": [
    {
      task: "Add a fourth level to `check`: the count must lie between 1 and 100. Where does it belong, and what does it return?",
      answer: "At the end of `check`, after the types are known to be right. First return the type error if `wrong` is not empty. Then test `\"count\" in got and not 1 <= got[\"count\"] <= 100`, and in this case return \"count must be between 1 and 100\". Otherwise return `None`.",
    },
    {
      task: "A task has 6 steps with 97% each. How often does the whole task succeed? What if one step can be checked and repeated once?",
      answer: "0.97 to the power of 6 is 0.833. With one repetition, this step reaches 1 - 0.03 × 0.03 = 0.9991. Then the total is 0.97 to the power of 5 × 0.9991 = 0.858.",
    },
    {
      task: "The agent says \"The room is booked\". How do you check this in a test?",
      answer: "Look into the booking system, or into the stand-in for it, after the run: is there exactly one booking with the right day and room? The sentence of the agent is not proof.",
    },
  ],
  "training-data-by-program": [
    {
      task: "Change `clean` so that numbers are removed as well. What happens to the number of copies in the program?",
      answer: "It rises a lot. There are only 3 × 3 × 3 × 3 = 81 different texts without the case number, so at most 81 rows remain. Whether this is right depends on your question: are two complaints with the same words from different customers copies?",
    },
    {
      task: "Training with 250, 500 and 1,000 examples gives 71%, 78% and 81%. Would you pay for 1,000 more?",
      answer: "The steps are 7 and then 3 points for each doubling. The next doubling may bring 1 to 2 points. Pay only if these points are worth the price. Otherwise look for missing kinds of cases.",
    },
    {
      task: "You have 20 examples of a rare complaint and 5,000 of others. Name a good and a bad way to get more.",
      answer: "Good: let a model write new versions from the 20, vary subject and tone, check each by hand, and keep real ones for the test. Bad: copy the 20 a hundred times. The model then learns these sentences by heart.",
    },
  ],
  "lora-by-numbers": [
    {
      task: "A matrix has 5,120 × 5,120 numbers. How many does a LoRA addition with r = 8 train, and what share is this?",
      answer: "2 × 5,120 × 8 = 81,920 of 26,214,400, which is about 0.3%.",
    },
    {
      task: "Why can A not start with zeros as well?",
      answer: "The direction for A is calculated with B, and the direction for B with A. If both are zero, both directions are zero, and nothing would ever move.",
    },
    {
      task: "A model has 3 billion numbers of 2 bytes. How much memory do weights and training values need for full training with Adam?",
      answer: "Weights: 6 GB. Extra: 3 × 6 = 18 GB. Together 24 GB, and the stored results of the way forward come on top. A card with 24 GB is too small for this.",
    },
  ],
  "fewer-bits-per-number": [
    {
      task: "Store the weights 0.30, -0.10 and 0.02 with 4 bits. The largest whole number is 7. Which whole numbers and which values do you get?",
      answer: "The scale is 0.30 / 7 = 0.0429. The whole numbers are 7, -2 and 0. Read back, they are 0.30, -0.086 and 0. The smallest weight is lost.",
    },
    {
      task: "Your card has 24 GB. A model has 34 billion weights. Does it fit with 8 bits, and with 4 bits?",
      answer: "With 8 bits, it needs 34 GB, so no. With 4 bits, it needs 17 GB plus scales. It fits, and about 6 GB remain for running chats.",
    },
    {
      task: "After converting, your test result falls from 88% to 87% on 100 questions. Is the converted model worse?",
      answer: "This test cannot tell. One question of 100 is far inside the range of luck. Compare question by question, use more questions, and look at your weakest slice, for example rare languages.",
    },
  ],
  "memory-and-speed-of-a-model": [
    {
      task: "A model has 40 layers, 8 key-value heads and 128 numbers per head. How large is the cache for one chat of 4,000 tokens with 2 bytes?",
      answer: "2 × 1 × 4,000 × 40 × 8 × 128 × 2 = 655,360,000 bytes, so about 0.66 GB.",
    },
    {
      task: "The first token comes after 0.4 seconds. Then 50 tokens per second flow. How long does an answer of 201 tokens take? What if you halve the time to first token?",
      answer: "0.4 + 200 / 50 = 4.4 seconds. With 0.2 seconds, it takes 4.2 seconds in total. The end comes hardly earlier, but the user sees something twice as fast.",
    },
    {
      task: "Your boss sees 100% GPU utilisation and wants to buy more cards. What do you check first?",
      answer: "How many tokens per second the card writes for all users, and what share of bandwidth and computing power that is. If only one request runs at a time, better batching may bring many times more without a new card.",
    },
  ],
  "batching-and-guessing-ahead": [
    {
      task: "The small model needs 0.1 of a step, and 90% are accepted. Calculate the gain for 2 guesses.",
      answer: "Tokens per round: 1 + 0.9 + 0.81 = 2.71. Time: 1 + 2 × 0.1 = 1.2. So 2.71 / 1.2 = 2.26, as in the table.",
    },
    {
      task: "A prompt has this order: greeting with the user's name, 3,000 tokens of rules, question. How do you improve it?",
      answer: "Put the 3,000 tokens of rules first, then the name, then the question. Before, each name broke the common beginning after a few tokens, so nothing could be used again.",
    },
    {
      task: "In the simulation, make all answers 100 tokens long. What happens to the difference between fixed and continuous groups of 16?",
      answer: "It becomes much smaller, because all members of a group finish at the same time. A difference remains for requests that arrive while a group is running: they must wait for its end.",
    },
  ],
  "the-system-around-the-model": [
    {
      task: "The model answers with `[MAIL_3]`, but your list has only `[PHONE_1]` and `[MAIL_2]`. What do you do?",
      answer: "The model invented a mark. The answer must not go out like this. Check for marks that are left over, then try again or show a prepared text.",
    },
    {
      task: "You change the prompt to `shop/v4`. What happens to the stored answers in the Java program?",
      answer: "They are no longer found, because the version is part of the key. New answers are stored under v4. The old ones only use up room until they are deleted, so a real cache needs an end time.",
    },
    {
      task: "The answers have been getting shorter for three weeks. Name three possible causes and one check for each.",
      answer: "The prompt changed: compare the check value in the logs. The model changed: run the fixed test set again. The users ask differently: compare the length and the subjects of the questions week by week.",
    },
  ],
  "learning-from-user-feedback": [
    {
      task: "300 people saw suggestion A and 45 liked it. 60 people saw B and 12 liked it. Which one is better per view?",
      answer: "A has 45/300 = 15%, B has 12/60 = 20%. B is better per view. But 60 views are few, so show B more often before you decide.",
    },
    {
      task: "Add a rule to `signals` for \"too long\". Which words would you look for, and what mistake can happen?",
      answer: "For example `too long|shorter|in short`. A mistake: \"Is the cable too long for my desk?\" is a question about a cable and not a complaint. Read the hits before you trust the count.",
    },
    {
      task: "Marks from users rise after an update, but more people call the help line about the same subjects. What may have happened?",
      answer: "The new answers may sound nicer or agree more often, but solve less. Check samples for truth and for solved tasks, and compare old and new on your test set.",
    },
  ],
};
