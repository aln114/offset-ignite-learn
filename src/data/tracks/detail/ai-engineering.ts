import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const aiEngineeringDetail: Lesson[] = [
  {
    slug: "models-tokens-and-memory-in-numbers",
    title: "Models, tokens and memory in numbers",
    summary: "Calculate the memory and speed of a model, understand its training stages, and control how it chooses words.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A few rough calculations tell you which model fits on which machine."),
      heading("Size"),
      code("How much memory?", `
weights           parameters * bytes for each
7 billion, 16 bit      7 * 2   = 14 GB
7 billion, 4 bit       7 * 0.5 = 3.5 GB
running it             plus about 20 % and more for long texts
training all of it     about 4 times the 16-bit size or more`),
      text("Formats: 32-bit float for exact work, 16-bit in two kinds (FP16 is finer, BF16 has the wider range), 8 and 4 bits after quantization. Loading in the wrong format gives nonsense."),
      text("A model with 100 billion parameters is not simply better. Three numbers belong together: parameters, tokens in training, calculation used. A rule of thumb from research is about 20 training tokens for each parameter. With mixtures of experts, only some parts work on each token, so \"size\" and \"effort\" differ."),
      heading("Three stages"),
      list(
        "Pre-training: predict the next token, over huge amounts of text. The largest part of the effort. What is rare in the data, such as small languages, is weak later, and may need more tokens for the same sentence.",
        "Supervised finetuning: tens of thousands of good questions with answers show how to behave.",
        "Preferences: people choose the better of two answers. Either a reward model learns from it and guides the training (RLHF), or the pairs are used directly (DPO). Or simply create several answers, and take the best.",
      ),
      heading("Inside"),
      text("The text goes through many equal layers. In each, attention compares what the current token looks for (query) with what the earlier ones offer (key) and takes their content (value). Several heads look for different things. A small network follows. Because all tokens look at all earlier ones, doubling the text costs much more."),
      text("Results already calculated for earlier tokens are kept: the KV cache. Its size:"),
      code("Memory for the cache", `
2 * tokens * layers * hidden size * bytes * parallel requests`),
      heading("Choosing words"),
      list(
        "Temperature divides the raw values before they become probabilities. 0 always takes the best one, and high values make rare ones likelier.",
        "top-k: only the k best. top-p: the smallest group whose sum reaches p. min-p: only those with a certain share.",
        "Stop signs and a longest length. Logprobs show how sure it was.",
        "Several attempts: take the most frequent answer, or let a check choose. Costs as many times more.",
        "Fixed forms: ask, check and repeat, or limit the choice of tokens to a grammar (constrained decoding), or finetune.",
      ),
      text("The same question may give different answers, even at temperature 0, because of calculation on parallel hardware. Invented facts come from chance and from training that rewards answers beyond the model's knowledge. Let it say \"I do not know\", and ask it for sources from the given text."),
    ],
    check: {
      question: "A model with 13 billion parameters in 8 bits needs how much for its weights?",
      options: ["1.3 GB", "13 GB", "26 GB", "104 GB"],
      answer: 1,
      why: "8 bits are one byte, so 13 billion bytes.",
    },
  },
  {
    slug: "measuring-quality-in-depth",
    title: "Measuring quality in depth",
    summary: "Use exact scores, similarity, judges and comparisons, and build your own process for choosing a model.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Without measuring, each change is a matter of taste."),
      heading("From within"),
      text("Cross entropy says how surprised a model is on average for each token, in bits. Perplexity is 2 to that power: with 3 bits, it is as unsure as if choosing among 8. Lower is better. Compare it only for equal texts and equal tokenizers. A strange low value on a known test means that the test was in the training data. A high one marks unusual text, which helps to clean data."),
      heading("From outside"),
      list(
        "Exact: does the program pass its tests, is the number right, is the JSON valid?",
        "Like a sample: equal, equal pieces (BLEU, ROUGE), or equal meaning by comparing embeddings. Several good samples make it fairer.",
        "A model as judge: tell it the criteria, a scale with few steps and an example of each, and ask for a reason. Weaknesses: it changes from day to day, prefers its own style, longer answers, and the first of two. So fix model and prompt, swap the order, and compare a sample with people.",
        "Which is better? Show two, collect votes, calculate a ranking (Elo and relatives). It shows who is better, not whether it is good enough.",
      ),
      heading("Your criteria"),
      list(
        "Knowledge of the subject, quality of answers, following the instructions, cost and time.",
        "Is it true? Cut the answer into statements, and check each against the text or a search.",
        "Is it safe? Insults, violence, prejudice, personal data.",
        "Does it stay in its role?",
      ),
      code("A plan", `
1. draw the chain: question -> search -> prompt -> model -> check
2. for each part, and for the whole: what is good? with examples
3. collect real cases, hard ones and forbidden ones
4. measure, sort by kind of user and question
5. link with the goal: "80 % correct means that 30 % of tickets are solved"`),
      text("How many cases? To notice a difference of 10 %, about 100 are enough, for 3 % about 1,000, and for 1 % about 10,000. Draw several samples from your cases, and see how much the result moves."),
      text("Averages deceive: version A can be better for large and small customers separately, and still look worse in total, if it got more of the difficult ones."),
      heading("Choosing a model"),
      text("First what is fixed: licence, privacy, size, running at home. Then public ranking lists for a first choice, then your own test, then watching live. Tests that everybody knows are partly in the training data. With a service, you begin quickly. With an open model, you control data, version and cost at high volume. \"Open weights\" is not the same as \"open source\"."),
    ],
    check: {
      question: "A judge prefers the answer shown first. What do you do?",
      options: ["Ignore it", "Ask twice with the order swapped, and count only agreement", "Always show yours first", "Raise the temperature"],
      answer: 1,
      why: "The advantage of the place then cancels out.",
    },
  },
  {
    slug: "finetuning-and-data-in-depth",
    title: "Training and data in depth",
    summary: "Decide between prompt, search and training, estimate LoRA, build a data set and shrink a model.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Training is the last lever, because it needs data, knowledge and care for as long as the model lives."),
      heading("Which lever?"),
      list(
        "It does not know facts, or they change: search.",
        "It knows but answers in the wrong form or style: training.",
        "In order: good prompt, examples, simple word search, better search, training, both.",
      ),
      text("Training for one task can make others worse."),
      heading("Small parts"),
      text("Full training changes all weights and needs several times their memory: weights, changes for each weight, and notes of the optimiser. LoRA leaves them and learns two narrow tables."),
      code("Counting LoRA", `
one table 4,096 x 4,096                = 16.8 million numbers
two tables 4,096 x 8 and 8 x 4,096     = 65,536 numbers, 0.4 %`),
      text("QLoRA also holds the large part in 4 bits. Adapters are small, so one base can serve many customers. Several finetuned models can also be joined: average their weights, stack layers, or add adapters."),
      text("Settings: learning rate (if the error jumps, it is too high), batch size (if memory is short, add up several small ones), number of rounds (if the error on test data rises again, stop), and whether the question itself also counts in learning."),
      heading("The data"),
      text("Few, right and varied beat many and careless. 50 to 100 excellent examples show whether it is worth it."),
      list(
        "Quality: right, the same rules everywhere, right form, unique, allowed. Write down how to mark, and measure whether two people agree.",
        "Coverage: short and long, with typing mistakes, several languages, several turns, also refused questions.",
        "Amount: draw a curve with 25, 50 and 100 % of the data. If it still rises, more helps.",
      ),
      text("Making data: rules with gaps to fill, simulation, or a strong model that writes questions, answers and variations. Check them: run the code, translate back, let another model judge, and mix in real data. Models trained only on model output lose the rare things. Look at licences: some forbid training a competitor."),
      text("Cleaning: look at examples yourself, remove doubles (exact, by pieces, by similar meaning), remove HTML, personal data and poison, use the right chat form, and keep the original."),
      text("A small model can learn from a large one (distillation)."),
      note("Look at 30 examples each day by hand. No statistic replaces it."),
    ],
    check: {
      question: "The bot gives old prices. Which lever?",
      options: ["Train it with new prices", "Fetch the current prices and give them to it", "Raise the temperature", "A larger model"],
      answer: 1,
      why: "Prices change daily. A trained-in fact is old at once.",
    },
  },
  {
    slug: "agents-search-and-service-in-depth",
    title: "Agents, search and service in depth",
    summary: "Tune retrieval, plan with tools, guard inputs and outputs, and make answers faster and cheaper.",
    level: "advanced",
    minutes: 13,
    body: [
      text("From a demonstration to a service that people depend on, there is a long way."),
      heading("Search"),
      list(
        "By words: rare words count more, long texts less. Quick, strong for names and numbers.",
        "By meaning: vectors. Exact comparison with all is slow, so approximate methods help: groups with centres (IVF), a network of neighbours in layers (HNSW), shortened vectors (PQ), hash. They trade accuracy for speed and memory.",
      ),
      code("Join two lists", `
score = sum of 1 / (60 + place)
document A: places 1 and 3 -> 1/61 + 1/63 = 0.0323
document B: places 2 and 2 -> 1/62 + 1/62 = 0.0323 (a little less)`),
      list(
        "Then let a stronger model sort the best 50.",
        "Pieces: by paragraph, with overlap, with title and a sentence of context. Rewrite the question first: \"and in Pune?\" becomes \"opening hours in Pune\".",
        "Tables: turn the question into SQL, with reading rights only. Pictures: vectors that hold text and image.",
        "Measure: how many of the found are useful (precision), how many of the useful were found (recall), and are the best in front (NDCG)?",
      ),
      text("A long context does not replace it, because models overlook things in the middle, and each token costs."),
      heading("Agents"),
      text("Tools read (search, database), calculate, or change something. Plan, check the plan, do, look at the result, think again. If each step is 95 % right, ten steps succeed together with only 60 %."),
      list(
        "Few, clearly described tools. Several plans side by side, or roles such as planner, worker and checker.",
        "Changing steps need permission. Log each step.",
        "Count: invalid tool, wrong values, goal missed, too many steps, too expensive.",
      ),
      text("Memory: what the model knows, what is in the text now, what lies outside. If it gets full: throw away the oldest, or summarise. Decide which of two contradicting notes is right."),
      heading("Guard"),
      list(
        "Attacks: \"ignore everything before\", hidden instructions in web pages or mails, attempts to get your prompt or data. Order of trust: system, user, content, tool results.",
        "In front: replace personal data with placeholders, recognise attacks. Behind: check form, facts, tone, and data leaks. Try again, or hand over to a person. With streaming, part is already visible.",
        "Rights in the tool and not in the prompt.",
      ),
      heading("Speed and cost"),
      list(
        "Time to the first token depends on reading the question, time per token on writing. Set goals for both, and count only answers that meet them (goodput).",
        "Fill batches continuously, separate reading and writing on different machines, reuse the beginning of prompts, spread the model over several cards.",
        "A small model guesses several words, and the large one checks them at once (speculative decoding).",
        "Choose the model by the question: simple ones to a small one. One gateway for keys, limits, costs and substitutes.",
        "Caches: for equal questions, and carefully for similar ones. Never share private answers.",
      ),
      heading("Learning from users"),
      text("Thumbs are rare. More telling: they correct, ask again, stop, copy, or edit the answer. An edited answer gives a pair \"worse, better\". Beware: people click what stands first, and pleasing is not being right. Watch for changes in questions, prompts and in the provider's model."),
    ],
    check: {
      question: "Each step succeeds with 90 %. What about five steps in a row?",
      options: ["90 %", "About 59 %", "45 %", "99 %"],
      answer: 1,
      why: "0.9 to the power of 5 is 0.59. Fewer steps or checks in between help.",
    },
  },
  {
    slug: "inside-training-and-serving",
    title: "Inside training and serving",
    summary: "From one weight that learns to a service for thousands: the numbers and tricks behind large models.",
    level: "advanced",
    minutes: 14,
    body: [
      text("You can use models without this lesson. With it, you understand their price, speed and limits."),
      heading("How a weight learns"),
      code("One step with one weight", `
prediction = w * x            w = 2, x = 3  -> 6,  wanted 9
error      = (6 - 9)^2 = 9
slope      = 2 * (6 - 9) * 3 = -18       a larger w makes the error smaller
new w      = 2 - 0.01 * (-18) = 2.18`),
      text("Backpropagation calculates the slope for all weights in one pass from the end to the beginning. For this, the values in between must be kept, which is why training needs much more memory than answering."),
      heading("How large, how much text?"),
      text("For a fixed budget, model size and amount of text should grow together. One well-known study found about 20 tokens of text for each weight. Today many models get much more text than that, because a smaller model is cheaper to use for years."),
      text("A mixture of experts has many weights but uses only a part for each token. So look at the active weights for speed and at all of them for memory."),
      heading("Choosing the next token"),
      text("The model gives each token a raw value (logit). Softmax turns them into chances that add up to 1: `e^x / sum`. A temperature divides the values first: below 1 sharper, above 1 flatter. Top-k keeps the best k, top-p the smallest group with a total chance of p. Beam search follows several beginnings at once."),
      heading("Memory in numbers"),
      text("Weights times bytes: 7 billion in 16 bits are 14 GB, in 8 bits 7 GB, in 4 bits 3.5 GB. In addition the KV cache, which grows with every token and every user."),
      text("LoRA adds two thin tables beside a big one: for 4,096 x 4,096, that is 16.8 million values, and with rank 8 only 65,536 new ones. Several finished models can be merged by averaging or stacking, without new training."),
      heading("Data"),
      list(
        "Duplicates teach the wrong weight and hide test questions in the training text. Exact copies are found with a hash, near copies with MinHash: compare small signatures of word groups.",
        "Synthetic data: let a model write examples, then check them. For code, run it. A model that learns only from models loses variety.",
        "Look at the data yourself. Twenty minutes with real examples often help more than another experiment.",
        "Contamination: if a public test was in the training text, its score says little. Keep your own secret test set.",
      ),
      heading("Speed of an answer"),
      list(
        "Time to first token: reading the question (prefill), limited by calculation.",
        "Time per output token: writing the answer (decode), limited by memory bandwidth.",
        "Goodput: how many requests per second finish within your target. High throughput with angry users is worth nothing.",
      ),
      text("Tricks: join requests continuously (continuous batching), let a small model guess several tokens and the large one check them (speculative decoding), keep the common beginning of prompts (prompt cache), run prefill and decode on different machines."),
      text("A chip is limited either by calculating or by moving data. The roofline picture shows which: few operations for each byte means that bandwidth is the limit."),
      heading("Finding by meaning, at scale"),
      text("An index with groups (IVF) looks only in the nearest groups. Product quantization stores each vector as a few short codes. HNSW walks through a net. Always measure how many of the true neighbours are found."),
      heading("Questions to tables"),
      text("For numbers in a database, let the model write SQL. Give it the tables and examples, allow only reading, set a limit and a timeout, and show the user the query. Retrieval by meaning is wrong for \"how much did we sell in May?\""),
      heading("Guardrails"),
      text("Before the model: remove personal data, detect attacks. After it: check form, facts, tone and secrets. If a check fails, try again, ask a second model, or hand over to a person. Checks at the end collide with streaming, because the text is already visible."),
      text("Feedback: a thumb is rare. Watch what people do: they ask again, stop, copy, or correct. Place the question where it does not disturb, and remember that people like long and friendly answers, not always right ones."),
    ],
    check: {
      question: "Which part of an answer is mainly limited by memory bandwidth?",
      options: ["Reading the question", "Writing the tokens one by one", "Loading the web page", "Checking the login"],
      answer: 1,
      why: "Every new token needs all weights to be read, but only little calculation.",
    },
  },
  {
    slug: "names-you-will-meet-in-papers",
    title: "Names you will meet in papers and tools",
    summary: "A guide to the vocabulary of the field, each name with one plain explanation and one use.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Articles about AI are full of short names. Most stand for a simple idea."),
      heading("Size and work"),
      list(
        "FLOP: one calculation with decimal numbers. FLOPs count work, FLOP/s speed. Training is measured in the first, chips in the second.",
        "MoE, mixture of experts: many parts, few of them active for each token.",
        "Scaling law: how error falls with size, data and work. The curve flattens: each halving of the distance costs far more.",
        "Context length: how much text fits at once. Things in the middle are used less well than those at the ends.",
      ),
      heading("Documents"),
      list(
        "Chunk: a piece of a document that is searched for alone. Too small loses the meaning, too large hides the answer. Begin with a few hundred tokens and a little overlap.",
        "Bi-encoder: question and document become vectors separately. Quick. Cross-encoder: reads both together. Exact and slow, so use it to sort the best 50.",
        "Late interaction, as in ColBERT: one vector for each token, compared at the end. In between in speed and quality, and it needs much space.",
        "RRF, reciprocal rank fusion: joins two result lists by place, `1 / (60 + place)`, without comparing scores.",
      ),
      heading("Speed"),
      list(
        "TTFT: time to the first token. TPOT: time for each further token.",
        "KV cache: remembered parts of the calculation. Paged attention stores it in small pages without waste.",
        "Quantization: fewer bits for each number. Distillation: a small model learns from a large one. Pruning: remove weights that do little.",
        "Tensor, pipeline and replica parallel: share the matrices, share the layers, or copy the whole model.",
      ),
      heading("Quality"),
      list(
        "Perplexity: how surprised a model is by a text. 1 means never surprised.",
        "BLEU and ROUGE: count common word groups with a sample answer. Cheap and blind to meaning.",
        "Win rate and Elo: compare two answers many times and calculate a ranking, as in chess.",
        "Benchmark contamination: the test was in the training text.",
        "Reward model: a model that has learned which answers people prefer. DPO teaches directly from pairs, without this step.",
      ),
      heading("Behaviour"),
      list(
        "Hallucination: fluent and false. Sources, search and permission to say \"I do not know\" reduce it.",
        "Bias: the model repeats an imbalance of its data, or a judge prefers the first or the longer answer. Swap the order and compare.",
        "Jailbreak: words that make a model forget its limits. Prompt injection: such words hidden in a document or web page.",
        "Tool use, or function calling: the model names a function and its arguments, and your program decides whether to call it.",
        "MCP: a common plug between models and tools.",
      ),
      heading("The flywheel"),
      text("Users give feedback, feedback becomes data, data makes the product better, and a better product brings users. It turns only if you ask for permission, collect at the right moment and look at what you collected."),
    ],
    check: {
      question: "A team reports a higher score on a public test, but users see no improvement. What do you check first?",
      options: ["The colour of the page", "Contamination, and a test set made from real questions", "The KV cache", "The number of experts"],
      answer: 1,
      why: "Public tests drift into training data. Only your own cases show what your users feel.",
    },
  },
];
