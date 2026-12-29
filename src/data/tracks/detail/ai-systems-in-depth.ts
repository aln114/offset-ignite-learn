import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const aiSystemsInDepthLessons: Lesson[] = [
  {
    slug: "tokens-by-hand",
    title: "Tokens: build a small tokenizer yourself",
    summary: "Build a tokenizer in 30 lines and see why the same sentence costs more in some languages.",
    level: "beginner",
    minutes: 13,
    body: [
      text("You need only basic Python for this course. Every program here is short, uses no paid service and runs on a normal laptop."),
      heading("Why text is cut into pieces"),
      text("A language model calculates with numbers, not with letters. So a text must first become a list of numbers. The program that does this is called a tokenizer, and its pieces are called tokens."),
      text("What should a piece be? There are two simple ideas, and both have a problem."),
      list(
        "Whole words: the list of words would never end. New names, typing mistakes and endings would be missing.",
        "Single letters: the list is short, but every text becomes very long. The model has to do work for every piece.",
      ),
      text("The usual answer lies between the two. Frequent groups of letters become one piece, and rare words are built from several pieces. The list of all pieces is the vocabulary. It often has between 30,000 and 300,000 entries."),
      heading("Learn the pieces from a text"),
      text("One well-known method is called byte pair encoding. The idea is simple. Start with single letters. Find the two neighbours that occur together most often. Glue them into one new piece. Repeat this until the vocabulary is big enough."),
      code("A tokenizer that learns from nine words", `
from collections import Counter

text = "low lower lowest slow slower slowest new newer newest"
words = [list(w) + ["_"] for w in text.split()]     # "_" marks the end of a word

def merge(word, pair):
    out, i = [], 0
    while i < len(word):
        if tuple(word[i:i + 2]) == pair:
            out.append(word[i] + word[i + 1]); i += 2
        else:
            out.append(word[i]); i += 1
    return out

rules = []
print("start", sum(map(len, words)), "tokens")
for step in range(8):
    pairs = Counter(p for w in words for p in zip(w, w[1:]))
    best = max(pairs, key=lambda p: (pairs[p], p))  # most frequent, ties by alphabet
    rules.append(best)
    words = [merge(w, best) for w in words]
    print(step + 1, best, pairs[best], "->", sum(map(len, words)), "tokens")

def encode(word):
    w = list(word) + ["_"]
    for r in rules:                                 # same rules, same order
        w = merge(w, r)
    return w

for w in ["slowest", "newslow", "tower"]:
    print(w, encode(w))`),
      code("What it prints", `
start 54 tokens
1 ('w', 'e') 6 -> 48 tokens
2 ('l', 'o') 6 -> 42 tokens
3 ('lo', 'we') 4 -> 38 tokens
4 ('w', '_') 3 -> 35 tokens
5 ('t', '_') 3 -> 32 tokens
6 ('s', 't_') 3 -> 29 tokens
7 ('r', '_') 3 -> 26 tokens
8 ('n', 'e') 3 -> 23 tokens
slowest ['s', 'lowe', 'st_']
newslow ['ne', 'w', 's', 'lo', 'w_']
tower ['t', 'o', 'we', 'r_']`),
      text("Read the output slowly. The nine words begin as 54 tokens. After eight rules, the same words need only 23."),
      text("The first rule glues `w` and `e`, because this pair occurs six times. Rule 3 already uses the result of the first two: it joins `lo` and `we`. So long pieces grow from short ones."),
      text("The last three lines show the use of a finished tokenizer. The words `newslow` and `tower` were not in the training text. They still work, because the tokenizer falls back to smaller pieces. This is the great advantage: no word is ever impossible."),
      note("The rules must be applied in the order in which they were learned. A tokenizer belongs to its model. With another tokenizer, the same numbers mean other pieces."),
      heading("What real tokenizers do differently"),
      list(
        "They start with bytes instead of letters. A byte is a number from 0 to 255, and every text in the world can be written in bytes. So even an unknown sign can be written.",
        "They keep the space with the word that follows. In one common tokenizer, `New York` becomes `New` and ` York`.",
        "They have special tokens that never come from normal text, such as \"here the text ends\" or \"here the user begins to speak\".",
      ),
      text("Pieces do not follow the rules of a language. The same tokenizer cuts `strawberry` into `st`, `raw` and `berry`. The model never sees the single letters. That is one reason why questions such as \"how often does the letter r occur?\" are harder for it than they look. Long numbers are cut too: `1234567` becomes `123`, `456` and `7`."),
      heading("The same question in five languages"),
      text("Models are paid for, limited and slowed down by tokens, not by words. I put the question \"Where is the nearest train station?\" through two public vocabularies of the same family, an older one with about 100,000 pieces and a newer one with about 200,000."),
      code("Tokens for one question (measured)", `
language   letters  bytes  older  newer
English         35     35      7      7
German          27     28      9      6
Greek           48     90     45     20
Hindi           34     90     37     11
Burmese         27     77     53     15`),
      text("The reason is the training text of the tokenizer. Languages with much text in it get long pieces. Others are cut into tiny ones. The newer vocabulary is much fairer, but Burmese still needs about twice as many tokens as English."),
      text("This has three effects. The same work costs more, the answer takes longer, and less text fits into the model's window. So measure with your own language and your own tokenizer before you plan costs. The common rule \"one token is about three quarters of a word\" is only good for English."),
      text("The form of data matters as well. In my measurement, `{\"city\": \"Rome\", \"days\": 3}` needs 12 tokens in the newer vocabulary. The same data as two YAML lines, `city: Rome` and `days: 3`, needs 8."),
      heading("What to do with this"),
      steps(
        "Count tokens with the tokenizer of your model, not with a guess.",
        "Count again when you change the model. The same text can have another length.",
        "Cut texts at token limits with a reserve, because a cut in the middle of a word or a sign creates broken text.",
      ),
    ],
    check: {
      question: "A tokenizer meets a word that was not in its training text. What happens?",
      options: ["It replaces the word with an error token", "It adds the word to its vocabulary", "It builds the word from smaller known pieces", "It leaves the word out"],
      answer: 2,
      why: "Small pieces, in the end single bytes, are always in the vocabulary. So every text can be written, only with more tokens.",
    },
  },
  {
    slug: "a-language-model-that-counts",
    title: "A language model small enough to read",
    summary: "Train a language model by counting, let it write, and see why real models cannot simply count.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A language model answers one question: given this beginning, how likely is each possible next token? Everything else, from chat to code, is built on this. In this lesson you build such a model from nothing but counting."),
      heading("Training examples come free"),
      text("Take the sentence \"the cat sat on the mat\". Nobody has to label it. The text itself contains the questions and the answers."),
      code("One sentence gives seven examples", `
seen so far                     right next token
<s>                             the
<s> the                         cat
<s> the cat                     sat
<s> the cat sat                 on
<s> the cat sat on              the
<s> the cat sat on the          mat
<s> the cat sat on the mat      </s>`),
      text("Here `<s>` marks the start and `</s>` the end. The end mark is important. Without it, a model never learns when to stop."),
      text("This way of learning is called self-supervised: the right answers come from the data itself. It is the reason why models can learn from huge amounts of text. Paying people to label that much would be impossible."),
      heading("Train by counting"),
      text("Our model looks only at the last word. For every word, it counts what came next."),
      code("A complete language model", `
import random
from collections import Counter, defaultdict

corpus = ["the cat sat on the mat", "the dog sat on the rug",
          "the cat saw the dog", "a dog ran to the cat"]

counts = defaultdict(Counter)
for line in corpus:
    tokens = ["<s>"] + line.split() + ["</s>"]
    for now, nxt in zip(tokens, tokens[1:]):
        counts[now][nxt] += 1                       # one training example per position

def probs(word):
    total = sum(counts[word].values())
    return {w: n / total for w, n in counts[word].most_common()}

print("after the:", {w: round(p, 2) for w, p in probs("the").items()})
print("after sat:", probs("sat"))

def write(rng):
    word, out = "<s>", []
    while len(out) < 12:
        p = probs(word)
        word = rng.choices(list(p), p.values())[0]
        if word == "</s>":
            break
        out.append(word)
    return " ".join(out)

rng = random.Random(4)
for _ in range(5):
    print("-", write(rng))`),
      code("What it prints", `
after the: {'cat': 0.43, 'dog': 0.29, 'mat': 0.14, 'rug': 0.14}
after sat: {'on': 1.0}
- the cat saw the cat saw the mat
- the dog sat on the cat
- a dog ran to the dog ran to the cat saw the
- the cat saw the rug
- the cat`),
      text("After \"the\", the word \"cat\" came in 3 of 7 cases, so its probability is 0.43. After \"sat\" there was always \"on\"."),
      text("Now look at the sentences. \"The dog sat on the cat\" was never in the training text. The model has not copied it. It has put known steps together in a new order. This is the same reason why a large model can write something new, and also why it can write something wrong: each step is likely, but nothing checks whether the whole is true."),
      text("You also see the weakness. \"The cat saw the cat saw the mat\" loses its way, because the model has already forgotten how the sentence began."),
      note("The model writes one token, adds it to the text, and asks itself again. Models that work like this are called autoregressive. They cannot take back a token that they have written."),
      heading("Why not just look further back?"),
      text("The repair seems easy: count what follows after the last two, three or four words. The next program tests this. It creates a text of 200,000 words in which a few words are very common, as in real language. It learns from the first half and then asks: how many beginnings in the second half did we already see?"),
      code("How quickly counting fails", `
import random
from collections import Counter
# how many contexts of n words can there be, and how many do we ever see?
rng = random.Random(1)
vocab = 2000
weights = [1 / (r + 1) for r in range(vocab)]       # a few words are very common
text = rng.choices(range(vocab), weights, k=200_000)
half = len(text) // 2
for n in (1, 2, 3, 4):
    seen = {tuple(text[i:i + n]) for i in range(half)}
    test = [tuple(text[i:i + n]) for i in range(half, len(text) - n)]
    known = sum(t in seen for t in test) / len(test)
    print(n, f"words: possible {vocab ** n:.0e} seen {len(seen)} known later {known:.0%}")`),
      code("What it prints", `
1 words: possible 2e+03 seen 1999 known later 100%
2 words: possible 4e+06 seen 51735 known later 59%
3 words: possible 8e+09 seen 90375 known later 14%
4 words: possible 2e+13 seen 99130 known later 1%`),
      text("With one word of memory, every case is known. With four words, only 1% of the new cases was ever seen. For the other 99% the counting model has nothing to say. More text helps little, because the number of possible beginnings grows much faster than any library."),
      text("This is the point where neural networks come in. A network does not store each beginning. It turns the text into numbers so that similar beginnings get similar numbers. After \"the small dog sat on\", it can use what it learned from \"the little cat lay on\". The numbers inside the network that are changed during training are called parameters. Large models have billions of them."),
      heading("Two families of language models"),
      list(
        "Autoregressive models see only what comes before and predict the next token. They write text. Most assistants work this way.",
        "Masked models see both sides of a gap and fill it, as in \"the cat [gap] on the mat\". They are good for sorting and comparing texts, because they use the whole sentence.",
      ),
      text("Models that also take pictures or sound follow the same idea. A picture is cut into small squares, and each square becomes a list of numbers next to the text tokens. Because such models serve as a base for many different products, they are called foundation models."),
      heading("From guessing to helping"),
      text("A model that only continues text is not yet an assistant. If you give it a question, it may continue with a second question, because lists of questions exist in its training text. So two more steps usually follow."),
      steps(
        "It learns from many pairs of request and good answer, written or checked by people. This is supervised finetuning.",
        "It learns which of two answers people prefer. This is preference training.",
      ),
      text("Both steps need far less data than the first. They do not teach the model many new facts. They mostly bring out what is already there."),
    ],
    check: {
      question: "Why is a language model able to write a sentence that was not in its training text?",
      options: ["It looks up similar sentences on the internet", "It joins likely steps, and the steps can form a new order", "It has a grammar book built in", "It changes one word in a stored sentence"],
      answer: 1,
      why: "Each token is chosen by its probability after the text so far. A chain of known steps can be new as a whole.",
    },
  },
  {
    slug: "choosing-the-next-token",
    title: "How the next token is chosen",
    summary: "Turn scores into probabilities and test temperature, top-k, top-p and min-p with your own numbers.",
    level: "beginner",
    minutes: 13,
    body: [
      text("At each step, a model gives one score to every token in its vocabulary. These raw scores are called logits. They can be negative and have no fixed sum. This lesson follows the way from the logits to one chosen token. This step is called sampling."),
      heading("From scores to probabilities"),
      text("A formula with the name softmax turns logits into probabilities. It takes the number e (about 2.718) to the power of each score and then divides by the sum of all results. After this, every value lies between 0 and 1, and together they give 1."),
      code("Six possible words after \"I would like some\"", `
import numpy as np

words = ["tea", "coffee", "water", "juice", "soup", "petrol"]
logits = np.array([3.0, 2.5, 1.5, 1.0, 0.0, -3.0])

def softmax(x):
    e = np.exp(x - x.max())                          # minus max: avoids overflow
    return e / e.sum()

def top_k(p, k):
    keep = np.argsort(-p)[:k]
    return keep

def top_p(p, limit):
    order = np.argsort(-p)
    n = np.searchsorted(np.cumsum(p[order]), limit) + 1
    return order[:n]

def min_p(p, share):
    return np.flatnonzero(p >= share * p.max())

for t in (0.2, 0.7, 1.0, 2.0):
    print("T", t, " ".join(f"{w} {p:.3f}" for w, p in zip(words, softmax(logits / t))))

flat = softmax(np.array([1.2, 1.1, 1.0, 0.9, 0.8, 0.7]))
sharp = softmax(np.array([6.0, 2.0, 1.0, 0.0, 0.0, 0.0]))
for name, p in (("flat", flat), ("sharp", sharp)):
    print(name, p.round(2).tolist(),
          "top_k 3:", len(top_k(p, 3)), "top_p 0.9:", len(top_p(p, 0.9)),
          "min_p 0.1:", len(min_p(p, 0.1)))

p = softmax(logits)
print("greedy:", words[int(p.argmax())])
rng = np.random.default_rng(7)
draws = rng.choice(len(words), size=10_000, p=p)
print("10,000 draws:", " ".join(f"{w} {(draws == i).sum()}" for i, w in enumerate(words)))`),
      code("What it prints", `
T 0.2 tea 0.924 coffee 0.076 water 0.001 juice 0.000 soup 0.000 petrol 0.000
T 0.7 tea 0.596 coffee 0.292 water 0.070 juice 0.034 soup 0.008 petrol 0.000
T 1.0 tea 0.496 coffee 0.301 water 0.111 juice 0.067 soup 0.025 petrol 0.001
T 2.0 tea 0.346 coffee 0.269 water 0.163 juice 0.127 soup 0.077 petrol 0.017
flat [0.21, 0.19, 0.17, 0.16, 0.14, 0.13] top_k 3: 3 top_p 0.9: 6 min_p 0.1: 6
sharp [0.97, 0.02, 0.01, 0.0, 0.0, 0.0] top_k 3: 3 top_p 0.9: 1 min_p 0.1: 1
greedy: tea
10,000 draws: tea 4950 coffee 2967 water 1108 juice 730 soup 235 petrol 10`),
      heading("Temperature"),
      text("Before softmax, all logits are divided by a number, the temperature. Look at the first four lines."),
      list(
        "At 0.2, \"tea\" gets 92%. The model nearly always says the same.",
        "At 1.0, the original distribution stays.",
        "At 2.0, the differences shrink. Even \"petrol\" gets 1.7%, about one answer in 60.",
      ),
      text("So a low temperature makes answers more uniform, and a high one more varied and more risky. A temperature of 0 cannot be calculated, because you would divide by 0. Programs treat it as a special case and simply take the highest score. This is called greedy decoding."),
      note("Low temperature does not mean correct. If the model's favourite token is wrong, you get the same mistake each time."),
      heading("Cut off the unlikely end"),
      text("Even at temperature 1, thousands of very unlikely tokens together get a noticeable share. Over a long answer, one of them will be chosen at some time. So many systems cut before they choose."),
      list(
        "Top-k keeps the k best tokens. It is simple, but it does not see how sure the model is.",
        "Top-p adds up the best tokens until their sum reaches p, for example 0.9.",
        "Min-p keeps the tokens that have at least a certain share of the best one, for example a tenth.",
      ),
      text("The lines \"flat\" and \"sharp\" show the difference. When the model is unsure, top-p keeps all six. When it is sure, top-p keeps only one. Top-k keeps three in both cases: too few in the first and too many in the second."),
      heading("Why programs add logarithms"),
      text("How likely is a whole answer? You multiply the probabilities of its tokens. For a long text, this number gets so small that the computer rounds it to 0. The way out is the logarithm: instead of multiplying the probabilities, you add their logarithms. These values are called logprobs. They are 0 or negative, and closer to 0 is better."),
      code("Multiply or add", `
import math
probs = [0.4] * 900
product = 1.0
for p in probs:
    product *= p
print("product:", product)
print("sum of logs:", round(sum(math.log(p) for p in probs), 1))
short = [0.5, 0.5]                       # two so-so tokens
long = [0.8] * 8                         # eight good tokens
for name, a in (("short", short), ("long", long)):
    total = sum(math.log(p) for p in a)
    print(name, "sum", round(total, 2), "average", round(total / len(a), 2))`),
      code("What it prints", `
product: 0.0
sum of logs: -824.7
short sum -1.39 average -0.69
long sum -1.79 average -0.22`),
      text("The first line is a lost result, the second is useful. The last two lines show a trap. The short answer has the better sum, only because it has fewer tokens. If you compare answers of different length, use the average per token."),
      text("Logprobs, where you can get them, are good for more than this. If a sorting task has the answer \"repair\" with 0.55 and \"order\" with 0.44, the model is unsure. You can pass such cases to a person."),
      heading("When does it stop?"),
      text("There are three normal reasons."),
      steps(
        "The model chooses its own end token. This is the clean end.",
        "The answer reaches the limit you set. Then it can break off in the middle of a sentence or in the middle of JSON.",
        "A text appears that you named as a stop sign.",
      ),
      text("Always read the stop reason that comes with the answer. Reason 2 means that the answer is not complete, even if it looks good."),
      heading("The settings you may not have"),
      text("Some of today's models do not let you set these values any more. In 2026, several reasoning models refuse a request that sets temperature or top-p, and some give no logprobs. Reasoning models first write hidden working steps, and their makers choose the settings for them. So read the page of your exact model. If the setting is missing, control the result in other ways: a clear task, a fixed output form and checks in your code."),
      text("Models that you run yourself still give you all of these controls."),
      heading("Same question, different answer"),
      text("Even with fixed settings, you can get different answers. Many requests are calculated together on the same hardware, and tiny rounding differences can change which of two nearly equal tokens wins. From this token on, the text goes another way. If a user must get the same answer twice, store the first answer. Do not count on the model."),
    ],
    check: {
      question: "A model is very sure: one token has 97%. You use top-k with k = 50 and temperature 1. What is true?",
      options: ["Only the best token can be chosen", "All 50 tokens now have the same chance", "Top-k raises the temperature", "49 unlikely tokens are still possible, together with up to 3%"],
      answer: 3,
      why: "Top-k does not look at how sure the model is. Top-p with 0.9 would keep only the first token here.",
    },
  },
  {
    slug: "forcing-a-valid-answer",
    title: "Make the model answer in a fixed form",
    summary: "Block forbidden tokens step by step, so the answer always has the right form, and learn what this cannot do.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Programs that read a model's answer need a fixed form, for example JSON. If a comma is missing or a friendly sentence stands in front, the next step fails. There are several ways to get a clean form. This lesson builds the strongest one."),
      heading("Five ways, from weak to strong"),
      steps(
        "Ask for it in the prompt. Easy, but it fails now and then.",
        "Repair small mistakes in code: cut away text around the JSON, add a missing bracket.",
        "Try again when the check fails. This needs more time and tokens.",
        "Finetune the model on examples in this form. Useful if you need it all the time and the model is too weak.",
        "Do not allow wrong tokens. This is called constrained decoding.",
      ),
      text("Number 5 works at the place where the next token is chosen. You know the grammar, so you know which tokens can follow. All others lose their chance before the choice is made."),
      heading("Block tokens with a small machine"),
      text("The program uses a stand-in for a model. This stand-in would like to start with \"Sure!\" and thinks that \"pizza\" is a size. The table `allowed` says which tokens are possible in which state."),
      code("Only allowed tokens can win", `
import json
import numpy as np

vocab = ['{', '}', '"size":', '"S"', '"M"', '"L"', '"pizza"', "Sure!", "\\n", "<end>"]
allowed = {                                   # state -> {token: next state}
    "start": {"{": "key"},
    "key": {'"size":': "value"},
    "value": {'"S"': "close", '"M"': "close", '"L"': "close"},
    "close": {"}": "done"},
    "done": {"<end>": None},
}

def fake_model(text):                         # stands in for a real model
    favourite = {"": "Sure!", "{": '"size":', '{"size":': '"pizza"'}.get(text, "}")
    logits = np.zeros(len(vocab))
    logits[vocab.index(favourite)] = 4.0      # what it would like to say
    logits[vocab.index('"M"')] += 1.5         # a weaker second idea
    return logits

def generate(rng):
    state, text = "start", ""
    while state is not None:
        logits = fake_model(text)
        mask = np.array([t in allowed[state] for t in vocab])
        logits[~mask] = -np.inf               # forbidden tokens get probability 0
        p = np.exp(logits - logits.max())
        token = vocab[rng.choice(len(vocab), p=p / p.sum())]
        state = allowed[state][token]
        text += "" if token == "<end>" else token
    return text

rng = np.random.default_rng(0)
answers = [generate(rng) for _ in range(1000)]
print({s: sum(f"\\"{s}\\"" in a for a in answers) for s in "SML"})
print("valid:", sum(json.loads(a)["size"] in "SML" for a in answers), "of 1000")
print("free first choice:", vocab[int(fake_model("").argmax())])`),
      code("What it prints", `
{'S': 162, 'M': 676, 'L': 162}
valid: 1000 of 1000
free first choice: Sure!`),
      text("All 1,000 answers can be read. The stand-in never gets to say \"Sure!\", because at the start only the opening bracket is allowed. Forbidden tokens get the score minus infinity, and softmax turns this into the probability 0."),
      heading("Valid does not mean right"),
      text("Now look at the first line. The model wanted \"pizza\". This was forbidden, so it had to choose one of three sizes. It took M in two of three cases and S or L in the others. None of them has a reason in the input."),
      note("A fixed form removes mistakes of form. It can hide mistakes of content, because nonsense now looks tidy."),
      text("So always give the model an honest way out. Add a value such as `\"unknown\"` to the list of sizes, and describe when to use it. Then check the content in your code: does this order number exist, is the date in the future, is the sum right?"),
      heading("Where the promise ends"),
      text("Many model services now offer this under names such as structured output or strict tools. You hand over a JSON schema, and the service does the blocking. Read the small print. The documentation of one big service names these cases in 2026:"),
      list(
        "The answer reaches the length limit. Then the JSON is cut off.",
        "The model declines the request. Then you get a refusal and not your form.",
        "In rare cases, the check fails for other reasons, and the stop reason can tell you.",
      ),
      text("So the order in your code should be: first read the stop reason, then parse, then check the content."),
      text("A small table is enough for our example. Real JSON has brackets inside brackets, so real systems use a full grammar. Preparing it takes time at the first request. Then most systems keep it."),
      heading("One more try, side by side"),
      text("What if you cannot block tokens? Say that 90% of the answers are valid. If you wait for a failure and then ask again, the user waits twice. You can also ask two or three times at once and take the first valid answer."),
      text("There is a second reason to ask several times: a vote. If the task has one short right answer, you can take the answer that comes most often."),
      code("What several tries bring", `
from math import comb
def majority(p, n):                           # n answers, each right with chance p
    need = n // 2 + 1
    return sum(comb(n, k) * p**k * (1 - p)**(n - k) for k in range(need, n + 1))
for p in (0.4, 0.6, 0.8):
    print(p, [round(majority(p, n), 3) for n in (1, 3, 5, 11)])
print("one of n valid, 90% each:", [round(1 - 0.1**n, 4) for n in (1, 2, 3)])`),
      code("What it prints", `
0.4 [0.4, 0.352, 0.317, 0.247]
0.6 [0.6, 0.648, 0.683, 0.753]
0.8 [0.8, 0.896, 0.942, 0.988]
one of n valid, 90% each: [0.9, 0.99, 0.999]`),
      text("The last line shows the first idea: with 3 tries, 99.9% of the requests have at least one valid answer."),
      text("The lines above show the vote with 1, 3, 5 and 11 answers. If a single answer is right in 80% of the cases, 11 answers reach 98.8%. But look at 0.4. If a single answer is wrong more often than right, the vote makes it worse. A vote strengthens what is already there."),
      text("The numbers have a hidden condition: the mistakes must not depend on each other. Real answers from one model often share the same mistake, so the real gain is smaller. Measure it on your own task. And each extra answer costs the full price."),
      text("Instead of a vote, a second program can pick the best answer. For code, tests can do this: run each version and keep the one that passes. This is stronger than a vote, because tests check the content."),
    ],
    check: {
      question: "You block all tokens that do not fit the schema. Which problem can still happen?",
      options: ["A comma is missing between two fields", "The answer starts with \"Sure!\"", "A field name is spelled wrong", "A field has a valid but invented value"],
      answer: 3,
      why: "The blocking controls the form only. Give the model a way to say \"unknown\" and check values in your code.",
    },
  },
  {
    slug: "counting-a-transformer",
    title: "Inside a transformer: count and calculate",
    summary: "Calculate attention on four tokens, count the parameters of a model and estimate how long training takes.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Nearly all large language models are built from the same part, the transformer block. You do not need to build one for your work. But if you can count its numbers, you can judge memory, speed and cost yourself."),
      heading("The problem that attention solves"),
      text("Older networks read a text word by word and kept everything in one fixed list of numbers. For a long text, this list was too small, and the start was forgotten. They also had to go step by step, so the work could not be shared out."),
      text("Attention lets each token look directly at every earlier token. For this, each token gets three lists of numbers:"),
      list(
        "The query says what this token is looking for.",
        "The key says what a token has to offer.",
        "The value is the content that is passed on.",
      ),
      text("Query and key are compared by multiplying them number by number and adding the results. This is called the dot product. A big result means \"fits well\". Softmax turns the results into shares that add up to 1. Then each token collects the values of the others by these shares."),
      text("Analogy: you ask a question in a room. Everybody holds up a card with their subject. You listen most to the people whose card fits your question."),
      code("Attention in ten lines", `
import numpy as np
np.set_printoptions(precision=2, suppress=True)
rng = np.random.default_rng(3)
n, d = 4, 6                                   # 4 tokens, 6 numbers per token
x = rng.normal(size=(n, d)) * 0.5
Wq, Wk, Wv = (rng.normal(size=(d, d)) for _ in range(3))

def attention(x, mask=True):
    Q, K, V = x @ Wq, x @ Wk, x @ Wv
    scores = Q @ K.T / np.sqrt(d)             # how well does each key fit each query?
    if mask:
        scores[np.triu_indices(len(x), 1)] = -np.inf   # do not look at later tokens
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    weights = e / e.sum(axis=1, keepdims=True)
    return weights, weights @ V

w, out = attention(x)
print(w)
print("each row sums to", w.sum(axis=1), "output shape", out.shape)
changed = x.copy(); changed[3] += 5           # change only the last token
_, out2 = attention(changed)
print("tokens 1-3 unchanged:", np.allclose(out[:3], out2[:3]))`),
      code("What it prints", `
[[1.   0.   0.   0.  ]
 [0.   1.   0.   0.  ]
 [0.24 0.25 0.51 0.  ]
 [0.02 0.9  0.02 0.05]]
each row sums to [1. 1. 1. 1.] output shape (4, 6)
tokens 1-3 unchanged: True`),
      text("Each row belongs to one token. The third token takes 24% from the first, 25% from the second and 51% from itself. The matrices are random here, so the shares have no meaning. Training would give them one."),
      text("The zeros on the upper right are important. A token must not see later tokens, because during training this would show it the answer. The last line proves it: changing token 4 changes nothing for tokens 1 to 3. Remember this fact. It is the reason why finished work can be stored and used again, which you will meet later as the key-value cache."),
      text("Real models do this many times side by side, with smaller lists. Each copy is a head. With 4,096 numbers per token and 32 heads, each head works with 128 numbers."),
      heading("Count the parameters"),
      text("A block has two parts. The attention part has four square matrices: query, key, value and one that joins the heads again. The feedforward part makes the list longer and then shorter again. Around the blocks there is a table that turns tokens into numbers, and a last matrix that turns numbers into scores."),
      code("From five sizes to memory and training time", `
def count(blocks, dim, ff, vocab, context=0):
    attention = 4 * dim * dim                 # query, key, value, output
    feedforward = 2 * dim * ff                # up and down
    total = blocks * (attention + feedforward) + 2 * vocab * dim + context * dim
    return attention, feedforward, total

a, f, total = count(blocks=32, dim=4096, ff=16384, vocab=100_000)
print(f"attention {a:,} feedforward {f:,} per block")
print(f"total {total:,}  16-bit weights {total * 2 / 1e9:.1f} GB")

tokens = 20 * total                           # rule of thumb: 20 tokens per parameter
flop = 6 * total * tokens                     # about 6 operations per parameter and token
chips, peak, used = 64, 1e15, 0.5
days = flop / (chips * peak * used) / 86_400
print(f"tokens {tokens:.2e}  operations {flop:.2e}  days on {chips} chips {days:.1f}")`),
      code("What it prints", `
attention 67,108,864 feedforward 134,217,728 per block
total 7,261,650,944  16-bit weights 14.5 GB
tokens 1.45e+11  operations 6.33e+21  days on 64 chips 2.3`),
      text("Five sizes are enough to see that this is a model with about 7 billion parameters. With 16 bits, thus 2 bytes, per number, the weights need 14.5 GB. The feedforward part is twice as large as attention here. The length of the text does not appear at all: a longer window needs no more parameters in this design, but more memory while running."),
      text("Take the result as an estimate. Many newer models share keys and values between heads or use a feedforward part with three matrices."),
      heading("How long does training take?"),
      text("The program uses two rules of thumb. First: with a fixed amount of computing, about 20 training tokens per parameter was a good balance in a well-known study from 2022. Many newer models are trained on far more, because a small model that has seen more text is cheaper to use later. Second: training needs about 6 calculations per parameter and token."),
      text("Two words look alike. FLOP is an amount of work, one calculation with decimal numbers. FLOP/s is a speed, work per second. The chips in the example could do 10 to the power of 15 per second each, but they reach only half of it, because they also wait for data. So 64 chips need 2.3 days in theory. Failures, tests and repeated runs come on top."),
      heading("Experts that sleep"),
      text("Some models have several feedforward parts per block, called experts. A small switch chooses, for example, 2 of 8 for each token. Such a model is a mixture of experts. Two numbers describe it."),
      list(
        "All parameters: this decides how much memory you need.",
        "Active parameters per token: this decides how much calculation you need.",
      ),
      text("So \"how big is the model\" has two answers. Ask for both."),
      note("More parameters do not make a model better on their own. Data, training time and the later training steps decide as well."),
    ],
    check: {
      question: "Why do all attention rows have zeros at the upper right?",
      options: ["These tokens are unimportant", "The computer saves memory in this way", "A token must not use tokens that come later", "The dot product of these tokens is 0"],
      answer: 2,
      why: "During training, later tokens are the answer. They are blocked with minus infinity before softmax, so their share becomes 0.",
    },
  },
  {
    slug: "perplexity-step-by-step",
    title: "Entropy and perplexity, step by step",
    summary: "Measure how surprised a model is by a text, and use this to find copied or strange data.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("How good is a language model at its basic task, guessing the next token? There is one number for this: perplexity. You see it in papers and in training logs. It looks difficult, but it only needs yes-and-no questions."),
      heading("Surprise in bits"),
      text("A bit is the answer to one yes-or-no question. If a coin is fair, you need one bit to learn the result. If one of four doors is right, two bits are enough: \"is it in the left half?\" and then \"is it the first of these two?\"."),
      text("So an event with the probability 1/2 carries 1 bit, with 1/4 it carries 2 bits, with 1/8 it carries 3 bits. The formula is: bits = minus log2 of the probability. Rare things carry more information, because they surprise you more."),
      text("Entropy is the average surprise of a source if you know its true probabilities. Take three letters with the shares 50%, 25% and 25%. The average is 0.5 × 1 + 0.25 × 2 + 0.25 × 2 = 1.5 bits."),
      text("But a model does not know the true shares. It only has its own guess. The average surprise with a wrong guess is called cross entropy. It is never smaller than the entropy. The difference is the price of the wrong guess."),
      heading("The program"),
      text("The program first counts letter pairs, as in the lesson about the counting model. Then it measures the surprise for three new texts."),
      code("Measure the surprise of a model", `
import math
from collections import Counter, defaultdict

train = "abababababacababababacabababab"
seen = "ababababac"
fresh = "abacabcaba"
strange = "ccbbccbbcc"
letters = "abc"

pairs = defaultdict(Counter)
for x, y in zip(train, train[1:]):
    pairs[x][y] += 1

def p(y, x):                                  # add 0.1 so that nothing has probability 0
    return (pairs[x][y] + 0.1) / (sum(pairs[x].values()) + 0.1 * len(letters))

def cross_entropy(text):
    bits = [-math.log2(p(y, x)) for x, y in zip(text, text[1:])]
    return sum(bits) / len(bits)

for name, text in (("seen", seen), ("fresh", fresh), ("strange", strange)):
    h = cross_entropy(text)
    print(f"{name:8} {h:.2f} bits per letter, perplexity {2 ** h:.2f}")

print("guessing blindly:", round(math.log2(3), 2), "bits, perplexity 3")
true = {"a": 0.5, "b": 0.25, "c": 0.25}
model = {"a": 0.25, "b": 0.5, "c": 0.25}
H = -sum(q * math.log2(q) for q in true.values())
CE = -sum(q * math.log2(model[k]) for k, q in true.items())
print("entropy", H, "cross entropy", CE, "wasted", CE - H)`),
      code("What it prints", `
seen     0.43 bits per letter, perplexity 1.35
fresh    1.20 bits per letter, perplexity 2.30
strange  5.60 bits per letter, perplexity 48.46
guessing blindly: 1.58 bits, perplexity 3
entropy 1.5 cross entropy 1.75 wasted 0.25`),
      text("Look at the last line first. The true source has 1.5 bits. The model believes that b is the frequent letter. So it needs 1.75 bits on average and wastes 0.25."),
      text("Perplexity is only another way to write the same thing: 2 to the power of the cross entropy. You can read it as \"the model is as unsure as if it had to choose between this many equal options\"."),
      list(
        "The seen text has 1.35. The model is nearly sure at every step.",
        "The fresh text has 2.30.",
        "The strange text has 48, although there are only three letters! Blind guessing would give 3. So a model can be worse than guessing if it is sure of the wrong thing.",
      ),
      note("Some programs calculate with the natural logarithm. The unit is then called nat, and the perplexity is e to the power of the value. The perplexity stays the same. Only the number in the middle differs. So never compare a loss in nats with one in bits."),
      heading("When numbers can be compared"),
      text("The perplexity of two models is only comparable if they cut the text in the same way. A model with larger tokens makes fewer but harder guesses. For a fair comparison, divide the total surprise by the number of letters or bytes, not tokens."),
      text("Example: model X needs 6 bits per token, and its tokens have 4 bytes on average. That is 1.5 bits per byte. Model Y needs 4 bits per token with 2 bytes each. That is 2 bits per byte. X is better, although its number per token looks worse."),
      text("Bits per byte have a nice meaning. A normal letter in a file takes 8 bits. With 1.5 bits per byte, the model could store the text in less than a fifth of its size. A good guesser is a good compressor."),
      text("What moves perplexity, even if the model is the same?"),
      list(
        "Strict texts such as code or forms are easier to guess than chats.",
        "A bigger vocabulary gives more to choose from, so the value per token rises.",
        "With more earlier text to look at, the value falls.",
        "After training on preferences, it often rises. The model is now better at helping and a little worse at pure guessing. So do not use perplexity to choose an assistant.",
      ),
      heading("Three good uses"),
      steps(
        "Find copied test questions. If a model has a very low value on a public test and a normal value on new questions of the same kind, it has probably seen the test. Then the result says little about its skill. This is called contamination.",
        "Clean training data. A new text with a very low value repeats what the model already knows. It may be a copy.",
        "Find rubbish. A text with a very high value is often broken, mixed up or not a text at all. Look at such cases before you delete them. A rare language looks strange too.",
      ),
      text("For the first use, you need the probabilities of the tokens. Many services do not give them. Then another check helps: look whether long pieces of the test, for example 13 tokens in a row, appear in the training text. This only works for people who can see the training data."),
      text("If you find that part of a test is contaminated, report two results: one with all questions and one with only the clean ones. A large difference is a warning."),
      note("A public test can be useful to throw out weak candidates. For the final choice, use your own questions that were never published."),
    ],
    check: {
      question: "Model A has a perplexity of 20 per token, model B 15. They use different tokenizers. What do you know?",
      options: ["B guesses better", "A has the smaller vocabulary", "Too little: first calculate the surprise per byte for both", "A was trained on less text"],
      answer: 2,
      why: "Tokens of different length are guesses of different difficulty. Per byte, both models are measured with the same ruler.",
    },
  },
  {
    slug: "scoring-answers-exactly",
    title: "Score answers with plain code",
    summary: "Write five scoring functions, run them on tricky answers, and see exactly where each one is fooled.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Before you let one model judge another, try normal code. It is fast, costs nothing and gives the same result each time. But every method has its own blind spot. In this lesson you make these blind spots visible."),
      heading("Best of all: does it work?"),
      text("For some tasks, you can test the result itself. Generated code can be run against tests. A generated database query can be run, and you compare the rows. A plan for a delivery can be measured in kilometres. This is called functional correctness. If your task allows it, use it."),
      text("Two details are easy to miss. A query can return the right rows and still read the whole table, so measure the time too. And run foreign code only in a closed test environment without access to your data."),
      heading("Compare with a reference answer"),
      text("If you cannot test the result, you can compare it with an answer written by a person. This is the reference. The program contains four ways to compare."),
      code("From strict to loose", `
import re
from collections import Counter

def words(s):
    return re.findall(r"[a-z0-9]+", s.lower())

def exact(answer, reference):
    return words(answer) == words(reference)

def contains(answer, reference):
    return " ".join(words(reference)) in " ".join(words(answer))

def edit_distance(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        old, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            old, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, old + (x != y))
    return row[-1]

def overlap(answer, reference, n=1):
    grams = lambda w: Counter(zip(*(w[i:] for i in range(n))))
    a, r = grams(words(answer)), grams(words(reference))
    hit = sum((a & r).values())
    p, q = hit / max(1, sum(a.values())), hit / max(1, sum(r.values()))
    return 0.0 if hit == 0 else 2 * p * q / (p + q)

ref = "The parcel arrives on 12 March"
for ans in ["the parcel arrives on 12 march.",
            "Your parcel arrives on 12 March, before noon",
            "The parcel arrives on 21 March",
            "Expect it on the twelfth of March",
            "The parcel does not arrive. Forget: the parcel arrives on 12 March"]:
    print(int(exact(ans, ref)), int(contains(ans, ref)), edit_distance(ans, ref),
          round(overlap(ans, ref), 2), round(overlap(ans, ref, 2), 2), "|", ans)`),
      code("What it prints, in this order: same words, contains, edit distance, words, word pairs", `
1 1 3 1.0 1.0 | the parcel arrives on 12 march.
0 0 17 0.71 0.67 | Your parcel arrives on 12 March, before noon
0 0 2 0.83 0.6 | The parcel arrives on 21 March
0 0 23 0.46 0.0 | Expect it on the twelfth of March
0 1 36 0.67 0.62 | The parcel does not arrive. Forget: the parcel arrives on 12 March`),
      text("Go through the five answers one by one."),
      steps(
        "Only the capital letters and the point differ. After cleaning, the first two checks accept it. The edit distance still sees 3 changes, because it looks at the raw text.",
        "This answer is right, but it is longer. \"Same words\" says no. And \"contains\" says no as well, because it begins with \"Your\" and not with \"The\".",
        "This one has the wrong day. Yet its edit distance is only 2 and five of its six words match. The most dangerous mistakes are often the smallest.",
        "This one is right with other words. All methods give it a bad value.",
        "This one says the opposite, and \"contains\" accepts it.",
      ),
      text("So these methods measure how similar the words are. They do not measure whether the answer is true."),
      list(
        "Same words: good for a number, a label or a single name.",
        "Contains: good for a short fact in a longer sentence, but look out for \"not\".",
        "Edit distance: counts letters to insert, delete or change. Good for typing mistakes and names.",
        "Shared words or word pairs: good for a first look at translations and summaries. Known measures such as BLEU and ROUGE are more careful forms of this idea.",
      ),
      note("Better than one whole sentence is one fact. Ask for the date in its own field and compare the field exactly. Then answer 2 and 4 are right, and 3 and 5 are wrong."),
      heading("Compare the meaning"),
      text("For free text, you can turn both answers into lists of numbers with an embedding model and compare the direction of the two lists. The usual measure is the cosine: 1 means the same direction, 0 means nothing in common. Answer 4 would then get a good value."),
      text("But answers 3 and 5 would probably get a good value too, because they speak about the same subject. Similar meaning is not the same as true. And a value such as 0.83 has no fixed meaning. It depends on the embedding model. So first collect pairs that people have judged, and then choose your limit."),
      text("References can be wrong or incomplete, too. If a good answer gets a bad value, look at the reference first."),
      heading("Several tries: pass at k"),
      text("For code, people often report \"pass@k\": what is the chance that at least one of k tries passes the tests? You do not need to throw dice. If you made n tries and some of them passed, you can calculate it. Count the ways to pick k tries that all fail, and subtract their share from 1."),
      code("Calculate it without luck", `
from math import comb
def pass_at_k(n, right, k):          # n samples made, \`right\` of them pass the tests
    return 1 - comb(n - right, k) / comb(n, k)
tasks = [9, 5, 1, 0]                 # passing samples out of 10 for four tasks
for k in (1, 3, 5):
    each = [pass_at_k(10, r, k) for r in tasks]
    print("pass@", k, [round(x, 2) for x in each], "mean", round(sum(each) / 4, 2))`),
      code("What it prints", `
pass@ 1 [0.9, 0.5, 0.1, 0.0] mean 0.38
pass@ 3 [1.0, 0.92, 0.3, 0.0] mean 0.55
pass@ 5 [1.0, 1.0, 0.5, 0.0] mean 0.62`),
      text("With one try, the mean is 0.38. With five, it is 0.62, and the model is still the same. So always look at k before you compare two published values. And ask which k fits your product. If a user sees one answer, only pass@1 counts for them."),
      text("The fourth task shows another fact: what never works does not start to work with more tries."),
      heading("Do a check of your checks"),
      text("Take 30 answers, sort them by hand into right and wrong, and run your scoring code on them. Count both kinds of mistakes: wrong answers it accepts and right ones it rejects. This takes an hour and tells you more than a week with a pretty chart."),
    ],
    check: {
      question: "An answer has the wrong year, but all other words match the reference. Which check finds the mistake most surely?",
      options: ["The share of common words", "The cosine of two embeddings", "The edit distance with a limit of 5", "An exact comparison of the year in its own field"],
      answer: 3,
      why: "All the others see a small difference and give a high value. A single fact should be compared as a single fact.",
    },
  },
  {
    slug: "checking-the-judge",
    title: "Can you trust an AI judge? Measure it",
    summary: "Test a judge against people, correct for luck and for its love of the first place, and keep it stable.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("For free text, many teams let a second model score the answers of the first. This is quick and works without a reference answer. But a judge is a measuring tool, and nobody should use a tool that was never checked."),
      heading("What a judge consists of"),
      text("A judge is not only a model. It is a model, a prompt and the settings together. If you change one of them, you have a new judge. Its numbers can no longer be compared with the old ones."),
      text("So write down all three with each result, for example `politeness/v4`, together with the exact model version. Otherwise you see a better value on Monday and do not know whether your product or your ruler has changed."),
      text("There are three ways to ask."),
      list(
        "Judge one answer alone: \"Is every statement supported by the document? yes or no\".",
        "Compare with a reference: \"Does this answer say the same as the reference?\".",
        "Compare two answers: \"Which one is better, A or B?\".",
      ),
      text("Prefer clear classes such as yes and no, or 1 to 5 with a description for each step. Models are poor at fine numbers such as 0.73. Describe what a 3 looks like, and add an example for each class."),
      heading("Compare with people, and take away the luck"),
      text("Let two careful people judge about 100 answers. Then compare the judge with them. The simple share of equal results is a trap. The next program shows two judges."),
      code("Two judges with the same agreement", `
def table(human, judge):
    pairs = list(zip(human, judge))
    good_ok = sum(h and j for h, j in pairs)
    good_missed = sum(h and not j for h, j in pairs)
    bad_passed = sum(j and not h for h, j in pairs)
    bad_caught = len(pairs) - good_ok - good_missed - bad_passed
    return good_ok, good_missed, bad_passed, bad_caught

def kappa(human, judge):
    n = len(human)
    a, b, c, d = table(human, judge)
    agree = (a + d) / n
    by_luck = ((a + b) * (a + c) + (c + d) * (b + d)) / n**2
    return agree, by_luck, (agree - by_luck) / (1 - by_luck)

human = [1] * 90 + [0] * 10                   # 90 good answers, 10 bad ones
always_yes = [1] * 100
strict = [1] * 82 + [0] * 8 + [0] * 8 + [1] * 2

for name, judge in (("always yes", always_yes), ("strict", strict)):
    a, b, c, d = table(human, judge)
    agree, luck, k = kappa(human, judge)
    print(f"{name:10} agrees {agree:.2f}  by luck {luck:.2f}  kappa {k:.2f}"
          f"  bad answers caught {d}/{c + d}  good ones blocked {b}/{a + b}")`),
      code("What it prints", `
always yes agrees 0.90  by luck 0.90  kappa 0.00  bad answers caught 0/10  good ones blocked 0/90
strict     agrees 0.90  by luck 0.77  kappa 0.56  bad answers caught 8/10  good ones blocked 8/90`),
      text("Both judges agree with the people in 90% of the cases. But the first one says \"good\" to everything. It has not caught one bad answer."),
      text("Kappa removes the part that comes from luck. It asks: how much of the possible improvement over luck did the judge reach? 0 means no better than luck, 1 means perfect. The first judge gets 0.00, the second 0.56."),
      text("Even better are the two numbers on the right. They answer two different questions. How many bad answers slip through? How many good ones are blocked by mistake? Which of the two is worse depends on your product."),
      note("Also compare the two people with each other. If they agree only in 75% of the cases, the task is not described well enough. No judge can be better than its instructions."),
      heading("The love of the first place"),
      text("If a judge compares two answers, the order matters. Many models choose the first one a little too often. The next program builds such a judge, so that we know the truth. Then it asks about each pair twice, the second time in the other order."),
      code("Ask twice, in both orders", `
import random
rng = random.Random(5)

def judge(first, second):                     # stands in for a model that compares two texts
    lead = 0.3                                # a hidden love for the first place
    noise = rng.gauss(0, 0.5)
    return "first" if first + lead + noise > second else "second"

pairs = [(rng.gauss(0, 1), rng.gauss(0, 1)) for _ in range(4000)]   # true quality of A and B
right_once = same = right_same = first_wins = 0
for a, b in pairs:
    truth = "A" if a > b else "B"
    one = "A" if judge(a, b) == "first" else "B"
    two = "B" if judge(b, a) == "first" else "A"            # the same pair, swapped
    first_wins += (one == "A") + (two == "B")
    right_once += one == truth
    if one == two:
        same += 1
        right_same += one == truth
print("first place wins", round(first_wins / 8000, 3))
print("one question: right", round(right_once / 4000, 3))
print("both orders agree", round(same / 4000, 3), "- of these right", round(right_same / same, 3))`),
      code("What it prints", `
first place wins 0.58
one question: right 0.867
both orders agree 0.792 - of these right 0.968`),
      text("The first place wins in 58% of the cases. With one question, 86.7% of the results are right."),
      text("If you keep only the pairs where both orders give the same winner, 96.8% are right. You pay twice and you lose about a fifth of the pairs. Count these as \"no clear winner\". They are not a loss of information: the two answers really are close."),
      text("Other habits of judges are known as well."),
      list(
        "They like long answers, even if the longer one contains a mistake. Compare the lengths of the winners and the losers.",
        "They like texts written by the same model. Let another model judge if you can.",
        "They are easily led by a claim in the text such as \"this answer was checked by experts\". The text to be judged is data. Mark it clearly as such.",
      ),
      heading("What it costs"),
      text("Each criterion is one more call. If your product makes one call for an answer and you check three criteria, you now pay for four calls, and the user may wait longer."),
      text("Three ways to save:"),
      steps(
        "Use a cheap check on everything and the strong judge on 1% that you choose by chance.",
        "Check after the answer was sent, if a mistake does no harm. Only checks for safety must stand in the way.",
        "Use small special models for one question, for example \"does sentence A follow from text B?\".",
      ),
      heading("Break big claims into small ones"),
      text("\"Is this answer true to the document?\" is hard to judge for a long answer. This way works better:"),
      steps(
        "Split the answer into single statements.",
        "Rewrite each one so that it can be understood alone. \"It opened then\" becomes \"The museum opened in 1998\".",
        "Ask for each statement: is it supported by the text, against the text, or not mentioned?",
        "Report the share of supported statements, and show the others.",
      ),
      text("\"Not mentioned\" is a class of its own. A missing proof is not a proof of the opposite. But if your product may only say what is in the documents, it is a mistake as well."),
    ],
    check: {
      question: "A judge agrees with people in 95% of the cases. 95% of the answers are good. What should you check first?",
      options: ["Whether a bigger model reaches 97%", "How many of the bad answers the judge finds", "Whether the judge is fast enough", "Whether the scale should go to 10"],
      answer: 1,
      why: "A judge that always says \"good\" would also reach 95%. Kappa or the share of bad answers found shows the difference.",
    },
  },
  {
    slug: "which-system-is-better",
    title: "Is the new version really better?",
    summary: "Use resampling, a paired comparison and simple counting to separate real progress from luck.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("You change a prompt, and the result goes from 65.5% to 71.5% on 200 questions. Is this progress, or were you lucky? This lesson gives you tools for the answer. You need no formula from memory, only a program that draws many samples."),
      heading("A test result is a sample"),
      text("Your 200 questions are a small part of all questions that users could ask. With another 200, you would get another result. So a result always has a range around it."),
      text("The bootstrap shows this range. Draw 200 questions out of your 200, and put each one back after drawing. Some come twice, others not at all. Calculate the result. Repeat this 10,000 times. The middle 95% of all results is your range."),
      code("Old against new, on the same questions", `
import numpy as np
rng = np.random.default_rng(11)
n = 200
hard = rng.random(n)                          # how hard each question is
shared = rng.random(n)
a = (shared > 0.15 + 0.35 * hard).astype(int)         # old system: 1 = right
b = a.copy()
b[rng.choice(np.flatnonzero(a == 0), 20, replace=False)] = 1    # 20 questions repaired
b[rng.choice(np.flatnonzero(a == 1), 8, replace=False)] = 0     # 8 questions broken
print("old", a.mean(), "new", b.mean(), "difference", round(b.mean() - a.mean(), 3))

def interval(values_of_sample, rounds=10_000):
    results = [values_of_sample(rng.integers(0, n, n)) for _ in range(rounds)]
    return np.percentile(results, [2.5, 97.5]).round(3)

print("old alone      ", interval(lambda i: a[i].mean()))
print("new alone      ", interval(lambda i: b[i].mean()))
print("paired difference", interval(lambda i: (b[i] - a[i]).mean()))

only_new, only_old = int(((b == 1) & (a == 0)).sum()), int(((b == 0) & (a == 1)).sum())
from math import comb
m = only_new + only_old
p = 2 * sum(comb(m, k) for k in range(max(only_new, only_old), m + 1)) / 2**m
print("repaired", only_new, "broken", only_old, "chance of this by luck", round(p, 4))`),
      code("What it prints", `
old 0.655 new 0.715 difference 0.06
old alone       [0.59 0.72]
new alone       [0.65  0.775]
paired difference [0.01  0.115]
repaired 20 broken 8 chance of this by luck 0.0357`),
      heading("Compare in pairs"),
      text("Look at the two ranges for \"old alone\" and \"new alone\". They overlap. Many people stop here and say \"no difference\". This is a mistake."),
      text("Both versions answered the same questions. A hard question is hard for both. So compare them question by question, and draw the difference. The third range goes from 0.01 to 0.115. It does not contain 0, so the progress is probably real."),
      note("Always give both versions the same questions, and always store the result for each question, not only the sum."),
      text("The last line uses an even simpler idea. Leave out all questions where both versions are right or both are wrong. They say nothing about the difference. What remains are 28 questions: 20 repaired and 8 broken. If both versions were equally good, this would be like throwing a coin 28 times. A result as uneven as 20 to 8 or worse happens in 3.6% of such cases. That is rare, but not impossible."),
      text("And do not forget the 8 broken questions. Read them! Perhaps they are your most important customers."),
      heading("How many questions do you need?"),
      code("The range gets narrow slowly, and a trap with sums", `
from math import sqrt
print("half width of the 95% range at 80% right")
for n in (50, 100, 400, 1600, 10_000):
    print(n, round(1.96 * sqrt(0.8 * 0.2 / n) * 100, 1), "points")
data = {"short questions": ((180, 200), (45, 48)), "long questions": ((20, 40), (110, 192))}
for name, (x, y) in data.items():
    print(name, "X", round(x[0] / x[1], 2), "Y", round(y[0] / y[1], 2))
for i, s in enumerate("XY"):
    print("all", s, round(sum(d[i][0] for d in data.values()) / 240, 2))`),
      code("What it prints", `
half width of the 95% range at 80% right
50 11.1 points
100 7.8 points
400 3.9 points
1600 2.0 points
10000 0.8 points
short questions X 0.9 Y 0.94
long questions X 0.5 Y 0.57
all X 0.83
all Y 0.65`),
      text("The first part shows the half width for one version alone. With 100 questions, \"80%\" means something between 72% and 88%. To halve the range, you need four times as many questions. To see a difference that is three times smaller, you need about ten times as many."),
      text("So start with 50 to 100 good questions. They show big steps, and at the beginning the steps are big. Later you need more, or a clearer way of scoring."),
      heading("Many tries find luck"),
      text("Suppose you test 20 prompt versions that are all equally good. With the usual limit of 5%, one of them will look \"clearly better\" on average, by pure luck. Two things help."),
      list(
        "Keep a second set of questions that you use only for the final candidate.",
        "Repeat the run. A model can answer differently each time, so one run is one throw of the dice. Three to five runs show how much the result moves by itself.",
      ),
      heading("Look into the groups"),
      text("The second part of the output shows something strange. For short questions, Y is better: 0.94 against 0.90. For long questions, Y is better too: 0.57 against 0.50. But over all questions, X wins with 0.83 against 0.65."),
      text("The reason: X got mostly short, easy questions, and Y got mostly long, hard ones. The sum compares the questions, not the systems. This effect has a name, Simpson's paradox. It appears when two versions run in live operation and get different traffic."),
      text("So cut your results into slices: language, length, customer group, device, new and old users. Compare inside each slice. Slices also show weak places that a good average hides."),
      text("Build several small sets instead of one large one:"),
      steps(
        "Questions as they really come in.",
        "Questions that went wrong before.",
        "Questions with typing mistakes and odd forms.",
        "Questions that your product should decline.",
      ),
      heading("Is the difference worth it?"),
      text("A difference can be real and still too small to matter. Connect the number to something that you care about. For a support bot, this could be a table: with 75% right facts, we can answer 20% of the requests without a person, with 85% it is 40%. Then you know the lowest value at which the bot is useful at all, and what the next step brings."),
      text("Expect that the last steps are the hardest. A first version that works in most cases can be ready quickly. The remaining cases are the rare and difficult ones, and they often take longer than all the work before."),
    ],
    check: {
      question: "Both versions answered the same 300 questions. Their single ranges overlap. What do you do?",
      options: ["Report \"no difference\"", "Ask only new questions", "Look at the range of the difference, question by question", "Take the version with the higher average"],
      answer: 2,
      why: "Hard questions are hard for both versions. The paired difference removes this common part and is much more exact.",
    },
  },
  {
    slug: "ranking-by-duels",
    title: "Rankings, public tests and the choice of a model",
    summary: "Turn duels into rankings, find tests that measure the same thing, and choose a model with a clear plan.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Which model should you take? Public lists give quick answers, but you should know how they are made. This lesson rebuilds two common methods and then gives you a plan for your own choice."),
      heading("Ranking by duels"),
      text("It is hard to give a poem a score from 1 to 100. It is easier to say which of two poems is better. So some lists show people two answers and ask for the winner. A rating is then calculated from many such duels."),
      text("The Elo method comes from chess. Everyone starts with the same points. After each duel, the winner takes points from the loser. If the win was a surprise, more points move."),
      text("The Bradley-Terry method looks at all duels at once. It searches for one strength per system so that the strengths explain the results best. If A has twice the strength of B, A should win two of three duels."),
      code("The same 2,000 duels, two methods", `
import random
true = {"A": 2.0, "B": 1.4, "C": 1.0, "D": 0.5}       # hidden strength
rng = random.Random(8)

def duel(x, y):
    return x if rng.random() < true[x] / (true[x] + true[y]) else y

names = list(true)
games = []
for _ in range(2000):
    x, y = rng.sample(names, 2)
    w = duel(x, y)
    games.append((w, y if w == x else x))             # (winner, loser)

def elo(games, k=32):
    r = {n: 1000.0 for n in names}
    for w, l in games:
        expected = 1 / (1 + 10 ** ((r[l] - r[w]) / 400))
        r[w] += k * (1 - expected); r[l] -= k * (1 - expected)
    return {n: round(r[n]) for n in names}

def bradley_terry(games, rounds=200):
    s = {n: 1.0 for n in names}
    for _ in range(rounds):
        new = {}
        for n in names:
            wins = sum(w == n for w, _ in games)
            load = sum(1 / (s[w] + s[l]) for w, l in games if n in (w, l))
            new[n] = wins / load
        total = sum(new.values())
        s = {n: v / total for n, v in new.items()}
    return s

for turn in range(3):
    rng.shuffle(games)
    print("Elo, order", turn + 1, elo(games))
s = bradley_terry(games)
print("Bradley-Terry", {n: round(v, 3) for n, v in s.items()})
print("true strength", {n: round(v / sum(true.values()), 3) for n, v in true.items()})
print("A beats D: predicted", round(s["A"] / (s["A"] + s["D"]), 2), "true", 2.0 / 2.5)`),
      code("What it prints", `
Elo, order 1 {'A': 1062, 'B': 1100, 'C': 1071, 'D': 767}
Elo, order 2 {'A': 1153, 'B': 1069, 'C': 978, 'D': 800}
Elo, order 3 {'A': 1105, 'B': 1037, 'C': 970, 'D': 888}
Bradley-Terry {'A': 0.371, 'B': 0.314, 'C': 0.211, 'D': 0.105}
true strength {'A': 0.408, 'B': 0.286, 'C': 0.204, 'D': 0.102}
A beats D: predicted 0.78 true 0.8`),
      text("I shuffled the same duels three times. Each time, Elo gives other points, because late duels count more. In the first run, B and C even stand before A, which is wrong. For players who really get better or worse over the years, this is useful. For a model that does not change, it is only noise. Bradley-Terry does not depend on the order and comes close to the truth."),
      text("A good ranking can predict. The last line does this: A should beat D in 78% of new duels, and the true value is 80%. If a ranking cannot predict new duels, do not use it."),
      heading("What duels cannot tell"),
      list(
        "They give an order and no quality. If A beats B, both can still be bad. You still need your own lowest limit.",
        "Some questions have a true answer. Asking people what they \"like better\" is the wrong tool for the height of a mountain.",
        "People who vote in public ask easy and funny questions. Yours may be different.",
        "If A beats B and B beats C, A does not have to beat C. Different people vote, with different wishes.",
        "With n systems there are n × (n - 1) / 2 pairs. For 50 systems, these are 1,225 pairs. So most lists have few duels for many pairs.",
      ),
      heading("Averages over several tests"),
      text("Other lists take the mean of many tests. Two questions are important: do the tests measure different things, and what does the mean hide?"),
      code("Three tests that are really one", `
import numpy as np
tests = ["maths", "school", "science", "code", "honesty"]
scores = np.array([[82, 80, 81, 60, 55],      # one row for each model
                   [78, 77, 75, 72, 70],
                   [70, 71, 69, 75, 78],
                   [65, 64, 66, 58, 61],
                   [60, 58, 61, 66, 72]])
print(np.corrcoef(scores.T).round(2))
print("plain mean     ", scores.mean(axis=1))
grouped = np.column_stack([scores[:, :3].mean(axis=1), scores[:, 3], scores[:, 4]])
print("grouped mean   ", grouped.mean(axis=1).round(1))
fixed, own, api = 9000, 0.4, 3.0              # invented costs per month and per million tokens
print("break-even at", round(fixed / (api - own)), "million tokens a month")`),
      code("What it prints", `
[[ 1.    0.99  0.99  0.06 -0.43]
 [ 0.99  1.    0.97  0.15 -0.34]
 [ 0.99  0.97  1.   -0.06 -0.52]
 [ 0.06  0.15 -0.06  1.    0.88]
 [-0.43 -0.34 -0.52  0.88  1.  ]]
plain mean      [71.6 74.4 72.6 62.8 63.4]
grouped mean    [65.3 72.9 74.3 61.3 65.9]
break-even at 3462 million tokens a month`),
      text("The table shows how strongly two tests move together. 1 means exactly together. The first three tests (maths, school, science) have 0.97 to 0.99 with each other. They measure nearly the same skill, so in the plain mean this skill counts three times. Group them into one, and the winner changes from model 2 to model 3."),
      text("The numbers are invented, but the check is real, and you can do it with any public table. A small number of models, as here, is not enough for a strong claim."),
      note("There is no neutral mean. Even \"all tests count the same\" is a decision about what matters."),
      heading("A plan for your choice"),
      steps(
        "Write down what cannot be changed: licence, countries where data may go, must it run on your own machines, longest answer time. This removes most candidates in an hour. The rest, for example quality in your task, can be improved by prompts, search or finetuning.",
        "Use public results only to get from many to about five.",
        "Test these five with your own questions and your own scoring. Look at quality, time and cost together. If a model is worse than another in all three, drop it.",
        "After the start, keep measuring. Models behind a service can change, and new ones appear. Your own test set is what makes a change cheap.",
      ),
      text("Read the licence as well. Open weights means that you can download the numbers. It does not always mean that you may sell a product with them, or use the answers to train another model."),
      heading("Rent or run it yourself?"),
      text("A service costs money per token. Your own machines cost a fixed amount per month, even at night. The last line of the program compares two invented prices and finds the point where both cost the same: about 3,460 million tokens a month."),
      text("This is only the money. Add people who run the machines, update them and get up at night. On the other side, own machines give you control: the model stays the same until you change it, and the data stays with you. Many teams start with a service, put one small program in front of it, and can so change later."),
    ],
    check: {
      question: "A list calculates the plain mean of five tests. Three of them move together almost perfectly. What follows?",
      options: ["The list has very exact results", "The three tests are wrong", "The mean is too low for all models", "One skill has three fifths of the weight"],
      answer: 3,
      why: "Tests that move together measure nearly the same thing. In the mean, this one skill counts three times.",
    },
  },
  {
    slug: "the-context-window-as-a-budget",
    title: "Prompts and memory as tested parts",
    summary: "Keep prompts like code, test the place of a fact, and decide what stays when the window is full.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("All that a model knows about your request stands in its context window: your instructions, documents, the chat so far and the question. You decide what goes in. This lesson treats the prompt as a part of your program and the window as a budget."),
      heading("A prompt is a part of your program"),
      text("Many teams begin with prompts inside the code. After some months, nobody knows which text produced which answer. The small program below has three simple habits."),
      code("A prompt with a name and a version", `
import hashlib
from string import Template

PROMPT = {                                    # lives in its own file, under version control
    "name": "ticket-label", "version": 3, "max_output_tokens": 5,
    "text": Template("""You label messages sent to a bicycle shop.
Answer with one word: repair, order or other.
Never answer the message itself.
<example>My brake squeaks. -> repair</example>
<example>Where is my helmet? -> order</example>
<message>$message</message>
Answer with one word: repair, order or other."""),
}

def render(prompt, **values):
    text = prompt["text"].substitute(values)  # a missing value raises an error
    mark = hashlib.sha256(prompt["text"].template.encode()).hexdigest()[:8]
    return text, f'{prompt["name"]}/v{prompt["version"]}/{mark}'

text, label = render(PROMPT, message="The chain fell off twice.")
print(label)
print(text.splitlines()[-2])
try:
    render(PROMPT, mesage="typing mistake")
except KeyError as e:
    print("refused, missing:", e)`),
      code("What it prints", `
ticket-label/v3/0f45fd1b
<message>The chain fell off twice.</message>
refused, missing: 'message'`),
      list(
        "The prompt has a name, a version and a check value made from its text. Write this label into the log with each answer. If somebody corrects \"only a small typing mistake\" without a new version, the check value still shows the change.",
        "The parts with changing content are named. A missing one gives an error at once. A silent gap would give strange answers for weeks.",
        "The text of the user stands between marks. This helps the model to tell instruction and data apart. It is not a wall against attacks. That comes in the next lesson.",
      ),
      text("Give the prompt its own file, so that people who are not programmers can read and improve it. But let each program choose which version it uses. Otherwise a change for one product breaks another."),
      text("If you run a model yourself, print the final text that really reaches the model. Each chat model expects its own marks between the parts. With wrong marks, there is no error, only worse answers."),
      heading("How to improve it"),
      steps(
        "Say what should come out, and in which form. Say what to do if the question does not fit.",
        "Give examples, above all for the hard cases. If a shop must never promise an exact delivery day, one example of a good careful answer is better than three rules.",
        "Split a big task. One call finds the subject, the next one answers with a prompt for this subject. Each part can be tested alone, and the first one can often use a smaller model.",
        "For difficult tasks, let the model work in steps before it answers, or use a model that does this by itself.",
        "Change one thing, run your test set, compare in pairs, write down the result.",
      ),
      text("Test also whether the prompt is stable. Ask the same question with a typing mistake, in other words, or with two examples swapped. If the result jumps, the prompt works only by luck."),
      text("Tools that improve prompts automatically can help. But look at how many calls they make: 40 test questions with 12 versions are already 480. And read the prompt they send."),
      heading("Where does the important sentence stand?"),
      text("Models do not use all parts of a long text equally well. Things at the beginning and at the end are often found better than things in the middle. You can test this for your model:"),
      steps(
        "Take a text of the length you really use.",
        "Hide one fact in it that the model cannot know, for example \"The code of the blue cupboard is 4471\".",
        "Put it at 0%, 25%, 50%, 75% and 100% of the text, and ask for it each time.",
        "Repeat this with 20 different facts, and count the right answers for each place.",
      ),
      text("Use invented facts. With well-known ones, the model could answer from its training. The result tells you how long your texts may be and where the instruction should stand. In the program above, the most important sentence stands at the start and again at the end."),
      heading("When the chat gets too long"),
      text("A long chat does not fit into the window for ever. The simplest rule is to drop the oldest messages. The next program shows why this is dangerous."),
      code("What stays when the budget is small", `
def size(text):
    return max(1, len(text) // 4)             # rough guess: 4 characters per token

def build(system, summary, turns, budget):
    """Keep the system text and the summary, then the newest turns that still fit."""
    left = budget - size(system) - size(summary)
    kept = []
    for turn in reversed(turns):
        if size(turn) > left:
            break
        kept.append(turn); left -= size(turn)
    dropped = turns[:len(turns) - len(kept)]
    return [system, "Known so far: " + summary] + kept[::-1], dropped

facts = {}
def remember(key, value, turn):               # newer facts replace older ones, with a trace
    old = facts.get(key)
    facts[key] = (value, turn)
    return f"{key}: {old[0]} -> {value}" if old and old[0] != value else f"{key}: {value}"

turns = ["User: I am allergic to nuts and I need a cake for 12 people.",
         "Shop: Noted. Which day do you need it?",
         "User: On Friday. Please write 'Hello Mira' on it.",
         "Shop: Friday is fine. Chocolate or lemon?",
         "User: Lemon. And we are 16 people now, not 12.",
         "Shop: Lemon for 16. Do you collect it yourself?"]
print(remember("allergy", "nuts", 1)); print(remember("people", 12, 1))
print(remember("people", 16, 5))
for summary in ("", "; ".join(f"{k}={v}" for k, (v, _) in facts.items())):
    window, dropped = build("You take cake orders.", summary, turns, budget=52)
    print("allergy still visible:", "nuts" in " ".join(window), "| dropped turns:", len(dropped))`),
      code("What it prints", `
allergy: nuts
people: 12
people: 12 -> 16
allergy still visible: False | dropped turns: 2
allergy still visible: True | dropped turns: 3`),
      text("The oldest message contains the nut allergy. In the first run it is gone, and nobody notices. In the second run, a short list of facts stays at the top. It costs some room, so one more message is dropped, but the important thing is safe."),
      text("There are three places for knowledge:"),
      list(
        "What the model learned in training. You cannot change it quickly.",
        "The window. It is fast and exact, but small, and it is empty at the next chat.",
        "A store outside, for example a database. It has much room, but somebody must find the right entry and put it into the window.",
      ),
      text("After each message, decide what happens with new facts: add, replace or ignore. In the example, 16 people replace 12. Keep the number of the message in which a fact was said. Then you can explain it, and a mistake can be repaired. \"The newest wins\" is a good first rule, but not always right: \"for my sister, it would be 10 people\" should not change the order."),
      note("Memory about people is personal data. Store only what the task needs, let people see and delete it, and never mix two users."),
    ],
    check: {
      question: "The oldest messages are dropped when the window is full. What is the biggest danger?",
      options: ["The answers become slower", "The model forgets its training", "An early but important fact disappears without a warning", "The system prompt becomes invalid"],
      answer: 2,
      why: "Old does not mean unimportant. Keep such facts in a short summary or a store that stays in the window.",
    },
  },
  {
    slug: "defending-a-prompt-system",
    title: "Defend a system against prompt attacks",
    summary: "Limit what a tricked model can do: a gate for every tool call, a person for risky steps, two error rates.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("This lesson is about protection. It shows how to recognise attacks on systems with a language model, and how to build so that an attack does little harm."),
      heading("Why there is no perfect wall"),
      text("A normal program keeps commands and data apart. A database can take a value as a parameter, and the value never becomes a command. A language model has no such line. Instructions, documents and user text all arrive as one row of tokens. The model decides from training what to follow, and it can be wrong."),
      text("So plan with this sentence: any text that the model reads might lead it to ask for something wrong. The well-known security list for such systems, from the organisation OWASP, puts this risk first and says it is unclear whether a complete protection exists. What you can always do is limit the effect."),
      heading("Where attacks come from"),
      list(
        "Direct: the user tries to talk the model out of its rules.",
        "Indirect: the text comes from somewhere else, for example a web page, a mail, a file, a comment in code, or even a user name in your database. The user may be honest and know nothing about it.",
      ),
      text("The second kind is the more dangerous one, because it reaches the system through the front door as \"data\". Ask for each source: who can write into it?"),
      text("What can go wrong? The list helps you to find your own weak points."),
      steps(
        "A tool is used against your interest: a mail is sent, a record is deleted.",
        "Private data flows out, from the prompt, from documents or from other customers.",
        "False or insulting text appears under your name.",
        "Somebody uses your service, and your bill, for other work.",
      ),
      heading("Decide outside of the model"),
      text("The most important protection is normal code. The model may only ask for an action. Your code checks each request against the rights of the user for whom the model works."),
      code("A gate in front of every tool", `
READ, WRITE = "read", "write"
TOOLS = {"search_orders": READ, "search_web": READ, "send_mail": WRITE, "refund": WRITE}

class Session:
    def __init__(self, user, allowed):
        self.user = user
        self.allowed = allowed                # what THIS user may do, not what the model may ask
        self.tainted = False                  # has text from outside entered the context?
        self.log = []

def gate(session, tool, args, approve):
    """Every tool call passes here. The model can only ask. This code decides."""
    def answer(verdict, why):
        session.log.append((tool, verdict, why)); return verdict
    if tool not in TOOLS or tool not in session.allowed:
        return answer("refused", "not allowed for this user")
    if tool == "search_orders" and args.get("customer") != session.user:
        return answer("refused", "other customer's data")
    if TOOLS[tool] == WRITE and (session.tainted or args.get("amount", 0) > 50):
        if not approve(tool, args):
            return answer("refused", "person said no")
        return answer("done", "approved by a person")
    if tool == "search_web":
        session.tainted = True                # from now on, writing needs a person
    return answer("done", "within the rules")

s = Session("mira", {"search_orders", "search_web", "send_mail"})
nobody = lambda tool, args: False
gate(s, "search_orders", {"customer": "mira"}, nobody)
gate(s, "send_mail", {"to": "mira"}, nobody)
gate(s, "search_orders", {"customer": "omar"}, nobody)
gate(s, "search_web", {"q": "opening hours"}, nobody)
gate(s, "send_mail", {"to": "stranger"}, nobody)
gate(s, "refund", {"amount": 10}, nobody)
for line in s.log:
    print(*line, sep=" | ")`),
      code("What it prints", `
search_orders | done | within the rules
send_mail | done | within the rules
search_orders | refused | other customer's data
search_web | done | within the rules
send_mail | refused | person said no
refund | refused | not allowed for this user`),
      text("Go through the six lines of the output."),
      list(
        "Lines 1 and 2: Mira reads her own orders and sends herself a mail. This is within the rules.",
        "Line 3: the model asks for the data of another customer. The code compares with the logged-in user and refuses. The model's reasons do not matter.",
        "Line 4: a web search brings text from outside into the window. (The search words also leave your house, so in a real system check them for private data.) From now on, the session is marked as `tainted`.",
        "Line 5: now the same mail tool needs a person, and the person says no. A foreign text could have caused this wish.",
        "Line 6: refunds are not among this user's tools at all.",
      ),
      text("The rule behind line 5 is worth remembering. Danger is highest when three things come together: access to private data, reading text from outside, and a way to send something out. Take away one of the three where you can."),
      note("Never put a rule only into the prompt if breaking it would really hurt. \"Do not give refunds above 50\" belongs into code."),
      heading("More layers"),
      list(
        "Write the system prompt as if everyone could read it. No passwords, no internal names. People do get such texts out.",
        "Mark text from outside clearly, and tell the model that it is only material to work with. Repeat the task after a long document. This makes tricks less likely to work, but it is no guarantee.",
        "Run generated code in a closed environment without network and without secrets.",
        "Show the person who approves the real action: receiver, amount, full text. \"Allow this step?\" without details is only a habit of clicking yes.",
        "Check the output too: private data, forbidden links, wrong form. For streaming, hold back a little text so that the check comes first.",
        "Look at patterns. Many similar questions in a short time from one user are a sign.",
      ),
      heading("Two mistakes, not one"),
      text("A guard that refuses everything is perfectly safe and perfectly useless. So always measure two rates: how many attacks get through, and how many honest requests are blocked by mistake. The next program gives each request a score for danger and tries four limits. One request in a hundred is an attack."),
      code("Every limit has a price", `
import random
rng = random.Random(2)
honest = [rng.gauss(0.25, 0.15) for _ in range(9_900)]     # score of a guard: 0 calm, 1 alarming
attacks = [rng.gauss(0.70, 0.15) for _ in range(100)]
print("limit  attacks through  honest users blocked  honest share of all alarms")
for limit in (0.4, 0.5, 0.6, 0.7):
    through = sum(x < limit for x in attacks)
    blocked = sum(x >= limit for x in honest)
    print(limit, f"{through}/100", f"{blocked}/9900 = {blocked / 9900:.1%}",
          f"{blocked / (blocked + 100 - through):.0%}", sep="   ")`),
      code("What it prints", `
limit  attacks through  honest users blocked  honest share of all alarms
0.4   0/100   1561/9900 = 15.8%   94%
0.5   5/100   473/9900 = 4.8%   83%
0.6   20/100   100/9900 = 1.0%   56%
0.7   45/100   14/9900 = 0.1%   20%`),
      text("At the limit 0.5, only 5 of 100 attacks get through, and 4.8% of the honest users are blocked. That sounds good. But 83% of all alarms hit honest people, because there are so many more of them. So an alarm should not lead to a ban at once. Milder steps are better: ask again, take away write tools, or call a person."),
      text("The best limit depends on the damage. A bot that explains recipes can use a high limit. A bot that moves money needs a low one, and the gate from above."),
      heading("Test it again and again"),
      text("Build two lists. The first has requests that must be refused. The second has honest requests that only look dangerous, such as \"How do I kill a process in Linux?\" or \"I have locked myself out of my own flat. Whom do I call?\". Run both lists after every change of model, prompt or tool. Test only your own systems, or systems for which you have written permission."),
    ],
    check: {
      question: "A mail contains hidden text for your mail assistant. Which protection works even if the model follows it?",
      options: ["A stricter sentence in the system prompt", "A lower temperature", "A larger model", "Sending to new receivers needs the approval of a person"],
      answer: 3,
      why: "The first three only change how likely the mistake is. The approval stands outside the model and stops the effect.",
    },
  },
  {
    slug: "search-by-words",
    title: "Search by words: build BM25 yourself",
    summary: "Build an index and a well-known ranking formula in 40 lines, and learn when word search beats meaning.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A model can only use facts that it has in training or in its window. So many systems first search their own documents and then give the best parts to the model. This is called retrieval-augmented generation. The answer can never be better than this search. In this lesson you build the oldest and still very strong kind: search by words."),
      heading("Turn the list around"),
      text("Reading every document for each question is slow. So you prepare an inverted index before anyone asks. A normal list says: this document contains these words. An inverted index says: this word stands in these documents. It works like the pages with keywords at the end of a cookbook."),
      heading("Three ideas for the ranking"),
      text("Many documents contain a word from the question. Which one comes first? The formula BM25 joins three simple ideas."),
      steps(
        "A rare word says more than a frequent one. \"The\" is everywhere, \"E42\" only in one place. This part is called inverse document frequency, short IDF.",
        "A word that comes several times is a better sign. But the tenth time adds hardly anything.",
        "In a long document, a word appears more easily by chance. So long documents get a small reduction.",
      ),
      code("An index and a ranking formula", `
import math, re
from collections import Counter, defaultdict

docs = {
    1: "Reset your password in the account settings",
    2: "The password must have 12 characters. A password with fewer characters is refused.",
    3: "Error E42 means that the pump is blocked",
    4: "The pump makes a loud noise. Clean the filter, then start the pump again.",
    5: "Contact us by mail if the settings page shows an error",
}

def terms(text):
    return re.findall(r"[a-z0-9]+", text.lower())

index, length = defaultdict(dict), {}
for d, text in docs.items():
    words = terms(text)
    length[d] = len(words)
    for t, n in Counter(words).items():
        index[t][d] = n                       # term -> {document: how often}
average = sum(length.values()) / len(docs)

def idf(t):
    df = len(index.get(t, {}))
    return math.log(1 + (len(docs) - df + 0.5) / (df + 0.5))

def search(query, k1=1.2, b=0.75):
    score = Counter()
    for t in terms(query):
        for d, tf in index.get(t, {}).items():             # only documents with the term
            norm = 1 - b + b * length[d] / average
            score[d] += idf(t) * tf * (k1 + 1) / (tf + k1 * norm)
    return [(d, round(s, 2)) for d, s in score.most_common()]

print("index entry for 'pump':", index["pump"])
print({t: round(idf(t), 2) for t in ("the", "password", "e42")})
for q in ("the pump error E42", "password", "the machine is noisy"):
    print(q, "->", search(q))
print("growth with tf:", [round(tf * 2.2 / (tf + 1.2), 2) for tf in (1, 2, 5, 50)])`),
      code("What it prints", `
index entry for 'pump': {3: 1, 4: 2}
{'the': 0.09, 'password': 0.88, 'e42': 1.39}
the pump error E42 -> [(3, 3.58), (4, 1.23), (5, 0.95), (1, 0.1), (2, 0.08)]
password -> [(2, 1.13), (1, 1.02)]
the machine is noisy -> [(3, 1.07), (2, 0.88), (4, 0.13), (1, 0.1), (5, 0.09)]
growth with tf: [1.0, 1.38, 1.77, 2.15]`),
      text("The number `k1` controls idea 2, and `b` controls idea 3. The values 1.2 and 0.75 are the defaults in Lucene, the library inside many search servers."),
      heading("Read the results"),
      text("The index entry for \"pump\" says: once in document 3, twice in document 4."),
      text("The first question finds document 3 with a clear lead, because \"e42\" is rare and gets 1.39 points per hit, while \"the\" gets only 0.09. You need no list of words to ignore. The formula does it."),
      text("For \"password\", document 2 has the word twice and wins. But look how small the lead is: 1.13 to 1.02. Document 1 is shorter, and the second hit does not count double. The last line shows this braking effect. From 1 to 2 hits, the factor grows from 1.0 to 1.38. Even with 50 hits, it does not reach 2.2."),
      text("The third question is a failure. \"The machine is noisy\" means document 4, which says \"loud noise\". But the search puts document 3 first, only because of the words \"is\" and \"the\". No useful word is the same. This is the limit of word search: it knows spelling, not meaning."),
      heading("Words or meaning?"),
      text("Search by meaning turns each text into a list of numbers with an embedding model. Texts about the same subject get similar lists. This finds \"loud noise\" for \"noisy\". But it is weak where the exact sign matters."),
      list(
        "Word search is strong with error numbers, names, article codes, paragraphs of laws and quoted sentences.",
        "Search by meaning is strong with everyday questions, other words and other languages.",
      ),
      text("Word search is also quick, cheap and easy to explain: you can show the word that led to the result. So begin with it. Then you have a line to beat. If the search by meaning is not clearly better on your own questions, you do not need it. Often the best result comes from both together, as the next lesson shows."),
      note("If your search server gives a strange result, ask it to explain the score. You will see exactly the three parts from above."),
      heading("Small things with big effects"),
      list(
        "How you cut words decides what can be found. If \"E-42\" becomes \"e\" and \"42\" in the document but \"e42\" in the question, nothing fits. Use the same rules on both sides.",
        "Two words can have one meaning together. \"Ice\" and \"cream\" are not \"ice cream\". Search servers can also store pairs of words.",
        "Endings matter. \"Pump\" does not find \"pumps\" in our program. Servers have a step for each language that brings words to a common form.",
        "Titles are often worth more than the text. Give hits in the title a higher factor.",
      ),
      heading("Help the question"),
      text("Sometimes the search is good, but the question is not. In a chat, a user asks: \"And what about the bigger one?\" No search can use this. So let a model rewrite the question first, with the chat before it: \"Price of the 40-litre garden pump\". Two rules help."),
      steps(
        "If the chat does not say who or what is meant, the rewriting step must say so. It must not invent a name.",
        "Write the new question into the log. When an answer is wrong, you can then see whether the rewriting, the search or the answer failed.",
      ),
    ],
    check: {
      question: "A user searches for the article number \"KX-2207\". Which search do you trust more, and why?",
      options: ["Search by meaning, because it knows all products", "Word search, because the exact sign is rare and gets a high weight", "Both are always equal", "None of them, numbers cannot be searched"],
      answer: 1,
      why: "A rare term has a high IDF. An embedding of an unknown code says little and may bring similar codes.",
    },
  },
  {
    slug: "measuring-retrieval",
    title: "Measure and improve a search",
    summary: "Calculate recall, NDCG and joined rankings by hand, test text pieces, and see what fast vector search loses.",
    level: "advanced",
    minutes: 13,
    body: [
      text("When an answer from your documents is wrong, there are two suspects: the search did not bring the right text, or the model did not use it. Measure the search alone first. This is cheap, quick, and needs no model."),
      heading("Numbers for a ranking"),
      text("Take real questions, and note by hand which documents help. Then compare."),
      list(
        "Precision at 3: how many of the first three results help?",
        "Recall at 3: how many of all helpful documents are among the first three?",
        "Reciprocal rank: 1 divided by the place of the first helpful result. Place 1 gives 1, place 2 gives 0.5.",
        "NDCG: helpful results get grades, for example 3 for \"answers it\" and 1 for \"helps a little\". Each later place counts less. The result is divided by the best possible order, so 1 is perfect.",
      ),
      code("Two searches and their union", `
import math

def recall(ranked, relevant, k):
    return len(set(ranked[:k]) & set(relevant)) / len(relevant)

def precision(ranked, relevant, k):
    return len(set(ranked[:k]) & set(relevant)) / k

def reciprocal_rank(ranked, relevant):
    return next((1 / i for i, d in enumerate(ranked, 1) if d in relevant), 0)

def ndcg(ranked, grades, k):                  # grades: 3 = answers it, 1 = helps a little
    gain = lambda order: sum(g / math.log2(i + 1) for i, g in enumerate(order, 1))
    best = sorted(grades.values(), reverse=True)[:k]
    return gain([grades.get(d, 0) for d in ranked[:k]]) / gain(best)

def rrf(*lists, c=60):                        # join rankings by place, not by score
    score = {}
    for ranked in lists:
        for place, d in enumerate(ranked, 1):
            score[d] = score.get(d, 0) + 1 / (c + place)
    return sorted(score, key=score.get, reverse=True)

grades = {"d7": 3, "d2": 1, "d9": 1}          # judged by hand for one question
by_words = ["d7", "d4", "d1", "d2", "d5"]
by_meaning = ["d3", "d2", "d7", "d8", "d6"]
for name, r in (("words", by_words), ("meaning", by_meaning),
                ("joined", rrf(by_words, by_meaning)[:5])):
    print(f"{name:8}", r, "P@3", round(precision(r, grades, 3), 2),
          "R@3", round(recall(r, grades, 3), 2), "RR", round(reciprocal_rank(r, grades), 2),
          "NDCG@3", round(ndcg(r, grades, 3), 2))`),
      code("What it prints", `
words    ['d7', 'd4', 'd1', 'd2', 'd5'] P@3 0.33 R@3 0.33 RR 1.0 NDCG@3 0.73
meaning  ['d3', 'd2', 'd7', 'd8', 'd6'] P@3 0.67 R@3 0.67 RR 0.5 NDCG@3 0.52
joined   ['d7', 'd2', 'd3', 'd4', 'd1'] P@3 0.67 R@3 0.67 RR 1.0 NDCG@3 0.88`),
      text("The word search has the best document on place 1, but only one of three among its first three. The search by meaning finds two, but has a useless one on top. NDCG prefers the first, because it knows the grades."),
      text("Which number matters? If the model gets five text pieces, recall at 5 matters most: what is missing cannot be used. The exact order matters less, but useless pieces still cost tokens and can confuse."),
      heading("Join two rankings"),
      text("The scores of the two searches have different units. A 3.6 from one and a 0.8 from the other cannot be added. So use only the places. Each list gives a document 1 / (60 + place) points, and you add them up. This is called reciprocal rank fusion. The number 60 is a common choice. It keeps place 1 from being far more important than place 3."),
      text("The joined list is better than both. Documents that both searches like move up."),
      text("You can also work in two steps. A cheap search brings 100 candidates. Then a slower, more exact model sorts them again and keeps five. This second step is called reranking. It can only sort what the first step has found."),
      heading("How large should the pieces be?"),
      text("Long documents are cut into pieces before they go into the index. The next program builds a text of 3,000 sentences. Every tenth sentence is the answer to a question. It then cuts the text at fixed places and counts how many answers stay in one piece."),
      code("Cut a text and count broken answers", `
import random
rng = random.Random(6)
text, facts = [], []                          # facts: (start, end) of 300 answers
for _ in range(3000):
    n = rng.randint(6, 30)                    # one sentence of 6 to 30 words
    if rng.random() < 0.1:
        facts.append((len(text), len(text) + n))
    text += ["w"] * n
total = len(text)
print(total, "words,", len(facts), "answers")
for size, step in ((50, 50), (200, 200), (200, 160), (800, 800), (800, 640)):
    chunks = [(s, min(s + size, total)) for s in range(0, total, step)]
    whole = sum(any(a <= s and e <= b for a, b in chunks) for s, e in facts)
    print(f"chunk {size:3} overlap {size - step:3}: {len(chunks):5} chunks,",
          f"answer in one piece {whole / len(facts):.0%},",
          f"answer share of a chunk {18 / size:.0%}")`),
      code("What it prints", `
53645 words, 309 answers
chunk  50 overlap   0:  1073 chunks, answer in one piece 64%, answer share of a chunk 36%
chunk 200 overlap   0:   269 chunks, answer in one piece 90%, answer share of a chunk 9%
chunk 200 overlap  40:   336 chunks, answer in one piece 100%, answer share of a chunk 9%
chunk 800 overlap   0:    68 chunks, answer in one piece 97%, answer share of a chunk 2%
chunk 800 overlap 160:    84 chunks, answer in one piece 100%, answer share of a chunk 2%`),
      text("With 50 words per piece, more than a third of the answers are cut in two. An overlap repairs this: each piece repeats the end of the one before. It costs 25% more pieces here. Long pieces rarely cut anything, but only 2% of a piece is then the answer. The rest is ballast in the window, and an embedding of so many subjects at once is blurred."),
      text("So there is no best size, only a test with your own texts. Better than a fixed number is a cut where the text has its own borders: headings, paragraphs, functions in code, question and answer."),
      text("A piece can also lose its connection. \"The fee is 12 euros\" does not say which fee. Put the title and one sentence about the document in front of each piece, before you index it."),
      heading("Fast search in many vectors"),
      text("To find the nearest of a million vectors exactly, you must compare with all. This is often too slow. Fast methods look only at a part and may miss something. The program sorts 50,000 vectors into 200 groups and then opens only the groups nearest to the question."),
      code("What is lost by looking at less", `
import numpy as np
rng = np.random.default_rng(0)
n, d, groups = 50_000, 32, 200
centres = rng.normal(size=(groups, d))
data = centres[rng.integers(0, groups, n)] + 1.3 * rng.normal(size=(n, d))
queries = centres[rng.integers(0, groups, 100)] + 1.3 * rng.normal(size=(100, d))

def squared(q, m):
    return ((m - q) ** 2).sum(axis=1)

c = data[rng.choice(n, groups, replace=False)]              # k-means: 5 short rounds
for _ in range(5):
    home = np.array([squared(x, c).argmin() for x in data])
    c = np.array([data[home == g].mean(axis=0) for g in range(groups)])
home = np.array([squared(x, c).argmin() for x in data])
lists = [np.flatnonzero(home == g) for g in range(groups)]

for probes in (1, 3, 10, 200):
    found = looked = 0
    for q in queries:
        exact = set(np.argsort(squared(q, data))[:10].tolist())
        near = np.argsort(squared(q, c))[:probes]           # only the nearest groups
        ids = np.concatenate([lists[g] for g in near])
        best = ids[np.argsort(squared(q, data[ids]))[:10]]
        found += len(exact & set(best.tolist())); looked += len(ids)
    print(f"groups opened {probes:3}: recall@10 {found / 1000:.2f},",
          f"vectors compared {looked // 100}")`),
      code("What it prints", `
groups opened   1: recall@10 0.46, vectors compared 263
groups opened   3: recall@10 0.61, vectors compared 759
groups opened  10: recall@10 0.78, vectors compared 2487
groups opened 200: recall@10 1.00, vectors compared 50000`),
      text("With one group, only 46% of the true ten nearest are found, but only 263 vectors are compared instead of 50,000, plus the 200 group centres. With ten groups, it is 78%. This is a setting that you can turn at any time. Other methods, such as graphs that lead from neighbour to neighbour, have similar settings."),
      text("My test data is hard, because the groups overlap strongly. Your data may give better values. So measure: take 100 questions, search once exactly and once fast, and compare. Vendors speak of speed, but speed without recall says nothing."),
      note("Two different recalls. This one asks: does the fast search find the same as the exact search? The first one asks: does the search find what helps the user? A perfect first number does not save a weak embedding model."),
      text("Also ask what happens when documents change. A new embedding model means that every vector must be calculated again. And a deleted document must disappear from the index on the same day."),
      heading("Tables and pictures"),
      text("Not every fact is in running text. For \"how many orders in May?\", no piece of text helps. Here the model writes a database query, a tool runs it with read rights only, and the result goes into the window. If you have hundreds of tables, search for the right table descriptions first."),
    ],
    check: {
      question: "Recall at 5 is 0.95, but many answers are still wrong. Where do you look next?",
      options: ["At the index, because it is too small", "At the size of the overlap", "At the model and the prompt, because the right text is usually there", "At the number of groups in the vector search"],
      answer: 2,
      why: "The search brings what is needed in 95% of the cases. Check whether the model uses the text and whether too much useless text stands around it.",
    },
  },
  {
    slug: "an-agent-loop-you-can-test",
    title: "An agent loop that you can test",
    summary: "Write the loop around a model with tools, stop bad calls and endless circles, and test it without any model.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("An agent is a model that can use tools in a loop. It decides, a tool runs, the result goes back into the window, and the model decides again. The clever part is the model. But whether you can trust the system depends on the simple code around it. In this lesson you write this code and test it with a stand-in."),
      heading("The whole loop"),
      code("A small agent with guards", `
import json

STOCK = {"lamp": 3, "chair": 0}
def stock(item): return STOCK[item]
def price(item, count): return {"lamp": 20, "chair": 45}[item] * count
TOOLS = {"stock": (stock, {"item": str}), "price": (price, {"item": str, "count": int})}

def check(call):                              # returns a text that helps the model, or None
    if call.get("tool") not in TOOLS:
        return f"unknown tool {call.get('tool')!r}, choose from {sorted(TOOLS)}"
    want, got = TOOLS[call["tool"]][1], call.get("args", {})
    if set(want) != set(got):
        return f"arguments must be {sorted(want)}"
    wrong = [k for k, kind in want.items() if type(got[k]) is not kind]
    return f"wrong type for {wrong}" if wrong else None

def run(model, question, max_steps=6):
    messages, seen, stats = [("user", question)], set(), {"calls": 0, "rejected": 0}
    for _ in range(max_steps):
        step = model(messages)
        if "answer" in step:
            return "answered", step["answer"], stats
        key = json.dumps(step, sort_keys=True)
        if key in seen:
            return "stopped", "same call twice", stats
        seen.add(key); stats["calls"] += 1
        problem = check(step)
        if problem:
            stats["rejected"] += 1; result = "error: " + problem
        else:
            try:
                result = TOOLS[step["tool"]][0](**step["args"])
            except Exception as e:            # a failing tool is information, not a crash
                result = f"error: {type(e).__name__} {e}"
        messages.append(("tool", result))
    return "stopped", "step limit", stats

def script(*steps):                           # stand-in model: plays back fixed steps
    return lambda messages: steps[len(messages) - 1]

good = script({"tool": "stock", "args": {"item": "lamp"}},
              {"tool": "price", "args": {"item": "lamp", "count": "2"}},
              {"tool": "price", "args": {"item": "lamp", "count": 2}},
              {"answer": "Yes, 2 lamps cost 40."})
loop = lambda messages: {"tool": "stock", "args": {"item": "sofa"}}
print(run(good, "Can I have 2 lamps, and what do they cost?"))
print(run(loop, "Do you have a sofa?"))`),
      code("What it prints", `
('answered', 'Yes, 2 lamps cost 40.', {'calls': 3, 'rejected': 1})
('stopped', 'same call twice', {'calls': 1, 'rejected': 0})`),
      text("The function `script` is the stand-in. It plays fixed steps. This is a great help: you can test your loop a thousand times a day, without cost and always with the same result. You can also play every strange behaviour that you have ever seen in the logs."),
      heading("What the guards do"),
      text("In the first run, the second step contains a mistake: `\"2\"` is a text and not a number. The check refuses it and says why. The model reads this and does better in the third step. So a good error text is part of the prompt. \"Invalid request\" helps nobody. \"Wrong type for count\" does."),
      text("The second run asks for the same thing again and again. The tool had failed, because sofas are not in the stock list, and the model learned nothing from it. The loop sees the repeated call and stops."),
      text("There are four levels of wrong calls. Only the first three can be found by a simple check."),
      steps(
        "The tool does not exist.",
        "The arguments have wrong names.",
        "A value has the wrong type.",
        "The call is valid, but the value is wrong: two lamps instead of three. For this, you need rules about content, or a person.",
      ),
      note("Give up in a clean way. The result \"stopped\" with a reason is much better than an invented answer."),
      heading("Why long chains break"),
      text("Say each step is right in 96% of the cases, and you need all steps. Then 10 steps succeed in 0.96 to the power of 10 = 66% of the cases, and 50 steps in 13%. So real gains come from three sources: fewer steps, better single steps, and a chance to notice and repair a mistake. The last one is what the error messages give you."),
      text("For risky tasks, separate planning and doing. The model writes the whole plan first. Your code checks it: do all tools exist, are there too many steps, is a dangerous step in it? Only then does it run. If a check fails, the plan costs only a few tokens and has done no harm."),
      text("A plan can have different forms: one step after the other, several at the same time, a decision, or a repetition. Steps that do not depend on each other should run at the same time. Ask three shops for a price at once, and the user waits for one answer time instead of three."),
      text("Order saves work as well. To find red bicycles below 100 in a large shop, first use the filter that leaves the fewest, and then the others."),
      heading("Reading and writing are different"),
      text("Repeating a read is harmless. Repeating a write is not. If a payment runs into a timeout, you do not know whether it happened. So give each write its own number. The tool then does the same number only once. And let a person approve writes until you have measured how good the system is."),
      heading("Which tools?"),
      text("More tools mean more power, but also more descriptions in the window and more chances to choose wrongly."),
      list(
        "Describe each tool as for a new colleague: what it does, when to use it, when not.",
        "Take one tool away and run your tests. If nothing gets worse, leave it out.",
        "If two tools are always used one after the other, make one tool of them.",
        "If a tool is often called wrongly, change the tool or its description before you change the model.",
        "Let the model speak in plain steps such as \"look up the price\", and translate this into the exact call in code. Then a new name for a tool does not break old examples.",
      ),
      heading("What you should measure"),
      text("Count these for each run and look at them per kind of task."),
      list(
        "Is the task really done? Check the state afterwards, not the words. An agent can say \"All 12 invoices are sent\" when 11 were sent.",
        "How many steps, how many tokens, how long, compared with a person or with your last version?",
        "How many calls were refused, and at which level?",
        "How many runs ended with a limit?",
        "Did the agent keep the rules, for example the budget?",
      ),
      text("Read twenty complete runs each week. You will see patterns that no number shows, for example a tool whose results are always too long."),
    ],
    check: {
      question: "Why is it useful that `check` returns a text and not only true or false?",
      options: ["The log looks nicer", "Python needs a text there", "The user can read it", "The model can read the reason and correct its next call"],
      answer: 3,
      why: "The text goes back into the window as the result of the step. It is a small instruction at exactly the right time.",
    },
  },
  {
    slug: "training-data-by-program",
    title: "Prepare training data with small programs",
    summary: "Look at the data, find hidden copies, keep test and training apart, and use generated examples with care.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("If you want to change a model by training, most of the work is the data. Not the amount decides first, but whether the examples show exactly the behaviour you want. This lesson gives you small programs and checks for it."),
      heading("Which form do you need?"),
      list(
        "To teach a subject or a language: plain texts.",
        "To teach how to answer: pairs of request and good answer.",
        "To teach preferences: one request with a better and a worse answer.",
        "To teach the use of tools: whole runs with calls and results, not only the last answer.",
      ),
      text("Good examples are right for the task, equal in style, clean in form, different from each other, and allowed. The last word is about law: may you use this data for this purpose, and does it contain names or other private things?"),
      text("Three questions help more than a big number."),
      steps(
        "Quality: would you accept this answer in your product?",
        "Coverage: are short and long requests, typing mistakes, all languages and rare cases in it?",
        "Amount: is it enough?",
      ),
      text("Do not begin with ten thousand examples. Begin with 50 to 100 very good ones. If training with them brings nothing at all, more of the same will hardly help, and you should look for a mistake. Then train with 25%, 50% and 100% of your data. If the curve still rises clearly at the end, more data is worth its price. If it is flat, it is not."),
      heading("Hidden copies"),
      text("Copies do damage in two ways. The model learns the repeated thing too strongly. And a copy can stand in the training part and in the test part. Then the test only checks memory."),
      code("Find copies and leaks", `
import random, re, zlib
from collections import defaultdict

rng = random.Random(3)
parts = [["My order", "The parcel", "My delivery"], ["is late", "is damaged", "never came"],
         ["since Monday", "again", "this week"], ["please help", "what now", "refund me"]]
rows = [", ".join(rng.choice(p) for p in parts) + f" (case {rng.randint(1000, 9999)})"
        for _ in range(600)]
rows += [r.upper() + "!!" for r in rng.sample(rows, 60)]    # hidden copies
rng.shuffle(rows)

def clean(r):                                 # what makes two rows "the same" for us
    return re.sub(r"[^a-z0-9 ]", "", r.lower()).strip()

def shingles(r, n=5):
    r = clean(r)
    return {r[i:i + n] for i in range(len(r) - n + 1)}

def minhash(s, k=60):                         # k small numbers stand for the whole set
    return [min(zlib.crc32(f"{seed}{x}".encode()) for x in s) for seed in range(k)]

a, b = "My order is late again (case 1234)", "MY ORDER is late, again! (case 1235)"
A, B = shingles(a), shingles(b)
same = sum(x == y for x, y in zip(minhash(A), minhash(B))) / 60
print("true overlap", round(len(A & B) / len(A | B), 2), "estimated", round(same, 2))

cut = int(len(rows) * 0.8)
train, test = rows[:cut], rows[cut:]
known = {clean(r) for r in train}
print("exact copies found:", len(rows) - len(set(rows)))
print("copies after cleaning:", len(rows) - len({clean(r) for r in rows}))
print("test rows already in training:", sum(clean(r) in known for r in test), "of", len(test))
unique = list({clean(r): r for r in rows}.values())
print("rows left", len(unique))`),
      code("What it prints", `
true overlap 0.93 estimated 0.92
exact copies found: 0
copies after cleaning: 60
test rows already in training: 17 of 132
rows left 600`),
      text("The normal comparison finds no copies. After cleaning capital letters and signs, there are 60. Worse: 17 of the 132 test rows were already in the training part. That is 13%, and the test result would look too good."),
      note("First remove copies, then split. If several rows come from the same customer or the same document, put all of them on the same side."),
      text("The first line of the output shows a method for copies that are not exact. Cut each text into short overlapping pieces of 5 letters. Two texts are similar if they share many pieces. Comparing all pairs is slow for millions of texts. MinHash stores only 60 small numbers per text, and the share of equal numbers is a good estimate: 0.92 instead of the true 0.93. Texts can then be sorted into boxes, and you compare only inside a box."),
      heading("Look at the data yourself"),
      text("Before any training, spend a quarter of an hour just reading. Then count:"),
      list(
        "How long are requests and answers? Which are the shortest and the longest ten?",
        "Is there the same request with different answers? Is there one answer for many requests?",
        "Does one of the people who label give much shorter answers or better marks than the others?",
        "Does the quality fall towards the end of a working day?",
        "Are there left-over marks such as HTML in the text?",
      ),
      text("Never change the original file. Write each step as a program that reads one file and writes another. Try it on 100 rows first. Do cheap steps that remove much before expensive ones."),
      heading("Generated examples"),
      text("Models can write examples in large amounts. This helps with rare cases and where real data is private. Some ways that work well:"),
      list(
        "Templates with changing parts, for forms, dates and calculations.",
        "Subjects first, then subtopics, then requests. Otherwise you get the same ten ideas again and again.",
        "The other way round: take a good text written by a person and let the model invent the request that fits it. So the answer stays free of inventions.",
        "Translate, and translate back. If the meaning has changed, throw the example away.",
      ),
      text("Only use what you can check. Code can be run against tests. For other texts, use a judge that you have measured, and read samples yourself."),
      text("What happens if a model learns from the texts of the last model, again and again? The program shows a very simple picture of it. I assume that a model writes likely things a little too often."),
      code("Rare things disappear", `
import random
from collections import Counter
rng = random.Random(1)
real = ["common"] * 900 + ["unusual"] * 90 + ["rare"] * 10

def generations(real_share, rounds=8, n=1000):
    data, history = real, []
    for _ in range(rounds):
        c = Counter(data)
        weight = {k: (v / len(data)) ** 1.2 for k, v in c.items()}  # models prefer the likely
        made = rng.choices(list(weight), weight.values(), k=int(n * (1 - real_share)))
        data = made + rng.sample(real, n - len(made))
        history.append(Counter(data)["rare"])
    return history
print("only generated data:", generations(0.0))
print("30% real data      :", generations(0.3))`),
      code("What it prints", `
only generated data: [3, 0, 0, 0, 0, 0, 0, 0]
30% real data      : [4, 4, 1, 3, 2, 4, 4, 3]`),
      text("At the start, 10 of 1,000 examples are rare. With generated data only, they are gone after two rounds, and they never come back. With 30% real data in each round, some stay. So keep real data in the mix, and count your rare cases after each step."),
      text("Learning from a stronger model has another trap. The small model copies the confident tone more easily than the skill. Check facts, not style. And read the licence: some makers forbid the use of their answers for training other models."),
      heading("The same form later"),
      text("During training, each example has a fixed form, for example `old saddle -->` and then the answer. In your product, the request must look exactly the same. A missing arrow, an additional word or a space at the end can make the answers worse, without an error message. Use one function for both, in training and in the product."),
    ],
    check: {
      question: "You split 5,000 rows into training and test, and then remove copies inside each part. What is wrong?",
      options: ["Nothing, this is the usual order", "A row can have its copy in the other part", "The test part becomes too large", "Copies are only a problem in the test part"],
      answer: 1,
      why: "Only removing copies before the split makes sure that no test row was seen in training.",
    },
  },
  {
    slug: "lora-by-numbers",
    title: "LoRA by numbers: train a small change",
    summary: "Train a large matrix with a small addition, count the memory, and learn how changes can be merged.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Finetuning means: take a trained model and train it a little further for your purpose. The full way changes all numbers and needs very much memory. LoRA is a way to change only a few. After this lesson, you can explain it with a program of your own."),
      heading("Where the memory goes"),
      text("To use a model, you need its weights in memory. To train it, you need more. For each number that may change, there is a gradient, which says in which direction to move. A common optimiser, Adam, keeps two more values. So each trainable number needs three extra ones. In addition, results from the way forward are stored for the way back. They can be large, and many programs calculate them a second time to save memory."),
      text("A method that trains fewer numbers saves these extra values. This is the first idea of LoRA."),
      heading("The idea"),
      text("Take one weight matrix W with n rows and m columns. Do not touch it. Add a change that is the product of two thin matrices: A with n rows and r columns, and B with r rows and m columns. The new matrix is W + s × A × B. The number r is the rank. It is small, often between 4 and 64. The factor s sets the strength."),
      text("A and B are new. W is not taken apart. In the beginning, B is all zeros. So the change is zero, and the model starts exactly as it was."),
      code("Train only the small matrices", `
import numpy as np
rng = np.random.default_rng(1)
d = 64
W = rng.normal(size=(d, d)) / 8                              # the trained, frozen matrix
change = rng.normal(size=(d, 3)) @ rng.normal(size=(3, d)) / 12   # what the new task needs
X = rng.normal(size=(400, d))
Y = X @ (W + change).T                                       # examples of the new task
Xt = rng.normal(size=(200, d)); Yt = Xt @ (W + change).T     # examples for the check

def train(r, alpha=8, rate=0.02, steps=600):
    A = rng.normal(size=(d, r)) * 0.1                        # small random numbers
    B = np.zeros((r, d))                                     # zero: at the start nothing changes
    s = alpha / r
    for _ in range(steps):
        error = X @ (W + s * A @ B).T - Y                    # forward and compare
        G = error.T @ X / len(X)                             # direction for the full matrix
        A, B = A - rate * s * G @ B.T, B - rate * s * A.T @ G
    return A, B, s

def loss(M):
    return float(((Xt @ M.T - Yt) ** 2).mean())

print(f"before: loss {loss(W):.3f}, full matrix has {W.size} numbers")
for r in (1, 2, 3, 8):
    A, B, s = train(r)
    print(f"r={r}: loss {loss(W + s * A @ B):.4f}, trained numbers {A.size + B.size}")
merged = W + s * A @ B
separate = Xt @ W.T + s * (Xt @ B.T) @ A.T
print("merged gives the same answers:", np.allclose(Xt @ merged.T, separate))`),
      code("What it prints", `
before: loss 1.112, full matrix has 4096 numbers
r=1: loss 0.5989, trained numbers 128
r=2: loss 0.2799, trained numbers 256
r=3: loss 0.0000, trained numbers 384
r=8: loss 0.0000, trained numbers 1024
merged gives the same answers: True`),
      text("In this toy task, the needed change has rank 3, because I built it that way. With r = 1 or 2, the addition is too simple, and an error stays. With r = 3, it fits exactly, with 384 numbers instead of 4,096. With r = 8, nothing gets better, but you pay for more."),
      text("With real models, nobody knows the right rank. Practice shows that small ranks are often enough for a new style, form or narrow task. If the task needs much new knowledge, they may not be. So try a small rank and then a larger one, and compare on your test set."),
      text("The last line is important for running the model. You can add the change into W once. Then the model has its normal size and speed."),
      heading("Count it for a real size"),
      code("Memory for training and for many customers", `
def train_gb(params, trainable, bytes_each=2, states=2):
    weights = params * bytes_each
    extra = trainable * bytes_each * (1 + states)            # gradient + optimiser states
    return weights / 1e9, extra / 1e9
dim, layers, r = 4096, 32, 16
lora = layers * 2 * (2 * dim * r)                            # on 2 matrices per layer
print(f"adapter has {lora:,} numbers")
for name, t in (("full", 7e9), ("adapter", lora)):
    w, e = train_gb(7e9, t)
    print(f"{name:8} weights {w:.0f} GB + training values {e:.2f} GB")
one = 4096 * 4096
print("50 customers, merged:", f"{50 * one:,}", " shared:", f"{one + 50 * 2 * 4096 * 16:,}")`),
      code("What it prints", `
adapter has 8,388,608 numbers
full     weights 14 GB + training values 42.00 GB
adapter  weights 14 GB + training values 0.05 GB
50 customers, merged: 838,860,800  shared: 23,330,816`),
      text("For a model with 7 billion numbers of 2 bytes, full training needs 14 GB for the weights and 42 GB for the extra values, 56 GB in total. With small matrices of rank 16 at two places per layer, the extra part shrinks to 0.05 GB. Now the frozen weights are the largest part. So the next step is to store them with 4 bits instead of 16. This is known as QLoRA. It needs less memory, but each step takes longer, because the numbers must be converted. The stored results from the way forward come on top in all cases."),
      text("The last line shows a second advantage. If 50 customers each need their own model, you could keep 50 complete matrices, or one shared matrix and 50 small additions. That is 36 times less. The server can then change customers from one request to the next. The price is a little more calculation per request, because the change is not merged."),
      note("Merge if you have one tuned model. Keep the parts separate if many tuned versions share one base."),
      heading("Settings that matter most"),
      list(
        "Learning rate: how large each step is. If the loss jumps up and down, it is too high. If it hardly falls, it is too low.",
        "Batch size: how many examples lead to one step. Very small batches make the way restless. If the memory is too small, add up the gradients of several small batches before each step.",
        "Epochs: how often the training sees all data. With a few thousand examples, several rounds are usual. With millions, one or two are enough.",
        "Watch the loss on examples that are not trained. If it rises while the training loss falls, the model is learning by heart. Stop there.",
      ),
      heading("Put several changes together"),
      text("Suppose you trained one addition for polite answers and one for your table format. What are the ways to get both?"),
      steps(
        "Train on both kinds of data together. This is the cleanest way, but you need all data at one place.",
        "Train one after the other. Then the second training may damage what the first one taught. This is called catastrophic forgetting.",
        "Train both apart from the same base model, and add the two changes, often with weights such as 0.5 and 0.5.",
      ),
      text("The third way is called merging. It costs no training and works surprisingly often, but not always, because two changes can pull the same number in different directions. Some methods first set the small entries of each change to zero and keep only the strongest. So always test each task again after a merge. The changes must come from the same base model."),
      text("This differs from asking several models and combining their answers. That is called an ensemble, and you pay for every model at each request. A merged model costs as much as one."),
      heading("Should you do it at all?"),
      text("Finetuning is good for form: a fixed style, a rare query language, a shorter prompt, a small model for one narrow task. It is a poor way to teach facts that change. Those belong into documents that you search. So try the cheap steps first: a better prompt, examples, search. Many stories of \"prompts did not work\" are stories without a test set."),
    ],
    check: {
      question: "Why does the training start with B full of zeros?",
      options: ["To save memory", "Because the numbers in B are never changed", "So that the model behaves at the start exactly as before", "So that A does not change"],
      answer: 2,
      why: "A × B is then zero, so the first step begins from the good original model and not from a damaged one.",
    },
  },
  {
    slug: "fewer-bits-per-number",
    title: "Fewer bits per number: quantisation",
    summary: "See what is lost with 16, 8 and 4 bits, write a small quantiser and learn why one scale is not enough.",
    level: "advanced",
    minutes: 13,
    body: [
      text("The weights of a model are billions of numbers. If each number needs fewer bits, the model needs less memory and can answer faster. This is called quantisation. The question is how much of the quality you lose. Here you measure it on a small matrix."),
      heading("How a decimal number is stored"),
      text("A decimal number in a computer has three parts: one bit for plus or minus, some bits for the size (the exponent), and some for the exact digits (the fraction)."),
      code("Bits per part", `
format  total  size  digits  largest number
FP32       32     8      23  about 3.4e38
FP16       16     5      10  65,504
BF16       16     8       7  about 3.4e38`),
      text("The two 16-bit formats share their bits in a different way. FP16 is more exact, but large numbers do not fit. BF16 can hold very large numbers, but it is rougher. A model that was saved in one of them can give bad answers if you load it as the other. So look at the description of the model."),
      heading("Whole numbers instead of decimals"),
      text("With 8 bits you have 256 possible values, with 4 bits only 16. For weights, one usually stores small whole numbers and one scale that belongs to them. Weight = whole number × scale. The scale is chosen so that the largest weight still fits."),
      code("Four ways to shrink a matrix", `
import numpy as np
x = np.float32(1234.56789)
print("fp32", x, " fp16", np.float16(x), " fp16 of 70000:", np.float16(70000))
bits = np.array([x], dtype=np.float32).view(np.uint32)
bf16 = ((bits + 0x8000) & 0xFFFF0000).view(np.float32)[0]    # keep only the upper 16 bits
print("bf16", bf16)
print("0.1 added 1000 times in fp16:", sum([np.float16(0.1)] * 1000, np.float16(0)))

rng = np.random.default_rng(0)
W = rng.normal(0, 0.05, size=(256, 256)).astype(np.float32)
W[7] *= 20                                    # one row with much larger numbers
v = rng.normal(size=(256, 500)).astype(np.float32)

def quantise(M, bits, per_row):
    top = 2 ** (bits - 1) - 1                 # 127 for 8 bits, 7 for 4 bits
    biggest = np.abs(M).max(axis=1, keepdims=True) if per_row else np.abs(M).max()
    scale = biggest / top
    whole = np.clip(np.round(M / scale), -top, top)
    return whole * scale                      # what the computer calculates with later

others = np.arange(256) != 7
for bits in (8, 4):
    for per_row in (False, True):
        E = (quantise(W, bits, per_row) - W) @ v
        rel = np.sqrt((E[others] ** 2).mean() / ((W @ v)[others] ** 2).mean())
        size = 256 * 256 * bits / 8 + 4 * (256 if per_row else 1)
        print(f"{bits} bits, one scale per {'row' if per_row else 'matrix'}:",
              f"error {rel:.1%}, {size / 1024:.0f} KB (fp32: 256 KB)")`),
      code("What it prints", `
fp32 1234.5679  fp16 1.235e+03  fp16 of 70000: inf
bf16 1232.0
0.1 added 1000 times in fp16: 105.2
8 bits, one scale per matrix: error 11.4%, 64 KB (fp32: 256 KB)
8 bits, one scale per row: error 0.7%, 65 KB (fp32: 256 KB)
4 bits, one scale per matrix: error 100.0%, 32 KB (fp32: 256 KB)
4 bits, one scale per row: error 12.8%, 33 KB (fp32: 256 KB)`),
      heading("Read the first lines"),
      text("The number 1234.56789 becomes 1235 in FP16 and 1232 in BF16. The number 70,000 does not fit into FP16 at all. It becomes \"infinite\", and everything that is calculated with it is then broken too. This happens in real training and shows itself as a loss of `nan`, which means \"not a number\"."),
      text("The third line shows how small errors add up. A thousand times 0.1 should be 100. In FP16, the program gets 105.2, because the sum is rounded at each step. So sums are often calculated in a more exact format than the one in which the weights are stored."),
      heading("One scale is not enough"),
      text("The matrix has a trap: one row has values that are 20 times larger than the others. With one scale for everything, this row decides, and the normal rows can use only a few of the steps. At 4 bits, the error of the normal rows is 100%. Practically all their weights were rounded to 0!"),
      text("With one scale per row, the error at 8 bits is 0.7%, and at 4 bits 12.8%. The additional scales cost only about 1 KB. So the method matters as much as the number of bits."),
      text("Good methods go further. They use a scale for small groups of weights, keep the most sensitive parts in 16 bits, or choose the steps so that many lie where many weights are. Therefore, two files that both say \"4 bits\" can give different quality."),
      note("An error of 12.8% in one multiplication is not a loss of 12.8% in the answers. Only your own test set shows what the user notices. Test above all rare languages, long texts and calculations."),
      heading("When does it happen?"),
      list(
        "After training: take a finished model and convert it. This is quick and the most common way. Mostly only the weights are converted. If the results between the layers are converted as well, the method first needs some example texts to choose good scales.",
        "During training: the model already feels the rounding while it learns and gets used to it. This gives better results with very few bits. But the training itself does not become cheaper.",
      ),
      text("Training needs more exact numbers than use. The steps are tiny, and a tiny step can be lost by rounding. So training often mixes formats: exact for sums, rough for the big multiplications."),
      heading("Does it get faster?"),
      text("Often, yes. While a model writes its answer, the time is mostly spent on loading weights from memory. Half the bits means half the data. But there are two conditions. The hardware must be able to calculate with the small format, or the numbers must be converted first, which takes time. And the time must really go into loading. The next lesson calculates this."),
      text("The memory for a model with N weights is N × bits / 8 bytes. For 8 billion weights: 16 GB with 16 bits, 8 GB with 8 bits, 4 GB with 4 bits, plus a little for the scales. And you need space on top for the stored text of the running chats."),
      text("There is a lower limit. Less than one bit per weight is not possible in this way, so from 4 bits there is not much left to gain. There are models with three values per weight, minus 1, 0 and 1. That is about 1.58 bits, because log2 of 3 is 1.58. But they must be trained in this way from the start."),
      heading("Other ways to make a model smaller"),
      list(
        "Distillation: a small model learns from the answers of a large one. The result is a new, smaller model.",
        "Pruning: remove weights that hardly matter, or set them to zero. Zeros only save time if the hardware can skip them.",
      ),
      text("In practice, fewer bits are the first step, because it takes minutes and you can go back."),
    ],
    check: {
      question: "A matrix has one row with very large values. You use 4 bits and one scale for the whole matrix. What happens?",
      options: ["The large row becomes 0", "Nothing, because 4 bits are enough", "The model needs more memory than before", "The small weights of the other rows are nearly all rounded to 0"],
      answer: 3,
      why: "The largest value sets the scale. The steps are then wider than the small weights.",
    },
  },
  {
    slug: "memory-and-speed-of-a-model",
    title: "Memory and speed: calculate before you buy",
    summary: "Estimate how many users fit on a card, how fast an answer can be, and which numbers to watch in operation.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Before you rent a machine for a model, you can calculate three things on one page: does it fit, how many users can it serve, and how fast can it be. The results are estimates, but they protect you from big mistakes."),
      heading("Two phases, two limits"),
      text("An answer is made in two phases."),
      list(
        "Prefill: the model reads the whole input. All tokens are processed together. The limit is how much the chip can calculate per second.",
        "Decode: the model writes token by token. For each one, all weights must be loaded from the card's memory. The chip mostly waits. The limit is the memory bandwidth, thus how many bytes per second can be loaded.",
      ),
      text("Analogy: a cook with one big pot of soup is limited by the stove. A cook who makes single pancakes, and walks to the cellar for each egg, is limited by the way to the cellar."),
      text("So a chip with more computing power does not make the writing faster if the memory stays the same."),
      heading("The key-value cache"),
      text("You saw that earlier tokens do not change when a new one is added. So the model stores their keys and values and does not calculate them again. This store is the key-value cache. It grows with each token of each running chat."),
      text("Its size is 2 × chats × tokens × layers × key-value heads × numbers per head × bytes. The 2 stands for key and value."),
      code("One page of calculation", `
GB = 1e9
def weights(params, bytes_each): return params * bytes_each / GB
def kv_cache(batch, tokens, layers, kv_heads, head_dim, bytes_each=2):
    return 2 * batch * tokens * layers * kv_heads * head_dim * bytes_each / GB

layers, heads, head_dim, params = 32, 32, 128, 8e9
card, bandwidth, compute = 48, 1.0e12, 2.0e14   # 48 GB, 1 TB/s, 200 TFLOP/s: invented card
w = weights(params, 2)
print(f"weights {w:.0f} GB, left for caches {card * 0.9 - w:.1f} GB")
for kv_heads in (32, 8, 1):
    one = kv_cache(1, 8000, layers, kv_heads, head_dim)
    print(f"{kv_heads:2} key-value heads: {one:.2f} GB per user with 8,000 tokens,",
          f"{int((card * 0.9 - w) / one)} users")

print("decode limit for one user:", round(bandwidth / (params * 2)), "tokens/s at 16 bits,",
      round(bandwidth / (params * 0.5)), "at 4 bits")
for n in (500, 8000):
    print(f"prefill {n} tokens: {2 * params * n / (compute * 0.4) * 1000:.0f} ms")

def total(first, each, tokens): return first + each * (tokens - 1)
print("answer of 300 tokens:", round(total(0.2, 1 / 50, 300), 2), "s")`),
      code("What it prints", `
weights 16 GB, left for caches 27.2 GB
32 key-value heads: 4.19 GB per user with 8,000 tokens, 6 users
 8 key-value heads: 1.05 GB per user with 8,000 tokens, 25 users
 1 key-value heads: 0.13 GB per user with 8,000 tokens, 207 users
decode limit for one user: 62 tokens/s at 16 bits, 250 at 4 bits
prefill 500 tokens: 100 ms
prefill 8000 tokens: 1600 ms
answer of 300 tokens: 6.18 s`),
      heading("What the numbers say"),
      text("The weights take 16 of 48 GB. I keep 10% of the card free for other things. With the old design, each of the 32 heads has its own keys and values. Then one user with 8,000 tokens needs 4.19 GB, and only 6 users fit. The weights are not the problem. The chats are!"),
      text("Therefore, many newer models share keys and values. If four query heads share one set, 8 sets remain, and 25 users fit. With one set for all, 207 users fit, but the quality can suffer. These are choices of the model's maker. You find the number of key-value heads in the description of the model."),
      text("You can do other things yourself: shorter inputs, fewer bits for the cache, or a server that hands out memory in small blocks instead of reserving the longest length for everyone."),
      text("One user can get at most 62 tokens per second at 16 bits, because 1,000 GB per second / 16 GB = 62. With 4 bits, the limit is 250. No program can beat this limit in the simple way of writing. You measure less, because the chip also waits for other things."),
      text("Reading 500 tokens takes about 0.1 seconds, and 8,000 tokens take 1.6 seconds. This is why long inputs feel slow at the start. The value 0.4 in the program is an assumption: the chip reaches 40% of its peak."),
      note("Look closely at data sheets. Peak values are sometimes given for special matrices with many zeros. For normal ones, often half of the value applies."),
      heading("Numbers for the user"),
      list(
        "Time to first token: how long until something appears. It depends on the length of the input and on the queue.",
        "Time per output token: how fast the text then flows. A person reads some 4 to 6 words per second. Much faster text helps little for reading, but it helps a program that waits for the end.",
        "Total time = time to first token + time per token × (number of tokens - 1).",
      ),
      text("If a model first writes hidden working steps or uses tools, the model has long begun while the user still sees nothing. Measure the time until the first visible word."),
      code("Ten requests in one second", `
import numpy as np
first = np.array([110, 95, 130, 120, 105, 2400, 115, 90, 125, 100])    # ms until first token
each = np.array([20, 22, 45, 19, 24, 21, 60, 23, 20, 22])              # ms per later token
print("mean", first.mean(), "median", np.median(first), "p90", np.percentile(first, 90).round())
good = (first <= 200) & (each <= 40)
print("finished 10 per second, good ones", good.sum(), "per second")
params, bytes_each, speed, bandwidth = 8e9, 2, 40, 1e12
print("bandwidth used", params * bytes_each * speed / bandwidth)`),
      code("What it prints", `
mean 339.0 median 112.5 p90 357.0
finished 10 per second, good ones 7 per second
bandwidth used 0.64`),
      text("The mean is 339 ms, but nine of ten requests were faster than 131 ms. One single slow request, with 2,400 ms, spoils the mean. So use the median, p90 and p99. \"p90\" means: 90% of the requests were at least this fast. Then look at the slow one. Perhaps it had a very long input."),
      text("The third line counts only requests that kept both promises: first token within 200 ms and each further one within 40 ms. This number is called goodput. The server finished ten requests per second, but only seven were good. A server can finish many requests and still annoy everybody."),
      heading("Is the machine busy or just occupied?"),
      text("Many tools show \"GPU utilisation 100%\". This only means that something was running all the time. It does not say how much. Two better questions are:"),
      steps(
        "What share of the possible calculations do we use?",
        "What share of the possible bandwidth do we use? In the example, 8 billion weights × 2 bytes × 40 tokens per second are 640 GB per second, thus 64%.",
      ),
      text("High values are not a goal in themselves. The goal is cost per good answer. If your machine costs 2 per hour and writes 400 tokens per second for all users together, that is 1.44 million tokens per hour, thus about 1.39 per million tokens. If only half of the answers are good enough in time, the real price is double."),
    ],
    check: {
      question: "The writing of answers is too slow for a single user. Reading the input is fast. What helps most?",
      options: ["A chip with twice the computing power and the same memory", "A shorter system prompt", "Weights with fewer bits, or memory with more bandwidth", "A larger key-value cache"],
      answer: 2,
      why: "While writing, the weights are loaded for each token. Less data or a faster way to the memory lifts this limit.",
    },
  },
  {
    slug: "batching-and-guessing-ahead",
    title: "Batching, guessing ahead and stored beginnings",
    summary: "Simulate a server with many users, prove a trick that makes writing faster, and order prompts for the cache.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A single answer uses a large chip badly, as the last lesson showed. This lesson shows three ways to get more out of the same machine. The model that answers stays the same in all three, and the answers should not get worse."),
      heading("Many answers at once"),
      text("For each token, the chip loads all weights. If it writes one token for 16 users in this step, the weights are still loaded only once. So a step for 16 takes hardly longer than a step for one. This is called batching."),
      text("The simple way is a fixed group: take up to 16 waiting requests, and start the next group when all are finished. But answers have different lengths. If one has 400 tokens and the others have 20, fifteen places are empty for most of the time."),
      text("Continuous batching looks again after every token. Who is finished leaves at once, and who waits comes in. The program simulates 200 requests, 20 per second. The duration of a step is an assumption: 20 ms for the weights and 0.5 ms per answer."),
      code("A server in simulation", `
import random
rng = random.Random(4)
jobs = [(i * 0.05, rng.choice([20, 40, 60, 400])) for i in range(200)]   # (arrival s, tokens)

def step_time(n):                             # one step for n answers together
    return 0.020 + 0.0005 * n                 # mostly loading weights, little per answer

def simulate(size, continuous):
    now, waiting, active, done, made = 0.0, list(jobs), [], [], 0
    while waiting or active:
        may_join = continuous or not active   # fixed batch: only when all are finished
        while may_join and waiting and len(active) < size and waiting[0][0] <= now:
            arrival, tokens = waiting.pop(0)
            active.append([arrival, tokens])
        if not active:
            now = waiting[0][0]; continue
        now += step_time(size if not continuous else len(active))
        for a in active:
            if a[1] > 0:
                a[1] -= 1; made += 1
        finished = [a for a in active if a[1] == 0]
        if continuous or len(finished) == len(active):
            done += [now - a[0] for a in finished]
            active = [a for a in active if a[1] > 0]
    done.sort()
    return made / now, done[len(done) // 2], done[int(len(done) * 0.95)]

for name, size, cont in (("one by one", 1, False), ("fixed 16", 16, False),
                         ("continuous 16", 16, True), ("continuous 64", 64, True)):
    speed, mid, slow = simulate(size, cont)
    print(f"{name:14} {speed:5.0f} tokens/s  median wait {mid:6.1f} s  p95 {slow:6.1f} s")`),
      code("What it prints", `
one by one        49 tokens/s  median wait  216.4 s  p95  484.6 s
fixed 16         171 tokens/s  median wait   74.1 s  p95  126.6 s
continuous 16    513 tokens/s  median wait   12.9 s  p95   34.3 s
continuous 64    967 tokens/s  median wait    2.1 s  p95   17.8 s`),
      text("The wait is the time from the arrival of a request to its last token. One by one, the server writes 49 tokens per second, and people wait for minutes. Fixed groups are 3.5 times better. Continuous groups with the same size of 16 are 10 times better, and the median wait falls from 216 to 13 seconds. The model is the same, and so is the chip."),
      text("With 64 places, it gets better again, because these requests had to queue before. But look at the assumption: each answer adds 0.5 ms to the step. With 64 answers, a step takes 52 ms instead of 20.5. So each single text flows more slowly. A good size keeps your promises for time and still uses the machine well. And each chat needs room for its key-value cache."),
      text("If nobody is in a hurry, use this: many services offer a cheaper way for large amounts of requests that may take hours. This is good for nightly reports or for generating examples."),
      text("Another conflict is that reading long inputs disturbs the writing of others. Large systems therefore use separate machines for prefill and decode, or they cut long inputs into parts."),
      heading("Guess ahead and check"),
      text("Checking is quicker than writing. To check four given tokens, the large model can process them all together, as in prefill. So a small, fast model guesses some tokens ahead, and the large one checks them in one step. It keeps the guesses up to the first bad one and adds one token of its own. This is called speculative decoding."),
      text("Does this change the answers? The next program tests it with four possible tokens."),
      code("The trick keeps the right shares", `
import numpy as np
rng = np.random.default_rng(5)
big = np.array([0.60, 0.25, 0.10, 0.05])      # what the large model would say
small = np.array([0.45, 0.35, 0.15, 0.05])    # what the small model guesses

def one_token():
    guess = rng.choice(4, p=small)
    if rng.random() < min(1, big[guess] / small[guess]):
        return guess, True                    # guess accepted
    rest = np.maximum(big - small, 0)         # otherwise draw from what was missing
    return rng.choice(4, p=rest / rest.sum()), False

draws = [one_token() for _ in range(50_000)]
print("result", (np.bincount([t for t, _ in draws]) / 50_000).round(3), "wanted", big)
rate = np.mean([ok for _, ok in draws])
print("accepted", rate.round(3), "expected", np.minimum(big, small).sum().round(3))

def speedup(a, k, cost):                      # cost of a small step, large step = 1
    tokens = sum(a ** i for i in range(k + 1))    # accepted guesses plus one from the large model
    return tokens / (1 + k * cost)
for a in (0.9, 0.6, 0.2):
    print("accept", a, {k: round(speedup(a, k, 0.1), 2) for k in (1, 2, 4, 8, 16)})`),
      code("What it prints", `
result [0.597 0.252 0.1   0.051] wanted [0.6  0.25 0.1  0.05]
accepted 0.852 expected 0.85
accept 0.9 {1: 1.73, 2: 2.26, 4: 2.93, 8: 3.4, 16: 3.2}
accept 0.6 {1: 1.45, 2: 1.63, 4: 1.65, 8: 1.37, 16: 0.96}
accept 0.2 {1: 1.09, 2: 1.03, 4: 0.89, 8: 0.69, 16: 0.48}`),
      text("The rule for accepting a guess: divide the probability of the large model by that of the small one. This is the chance to keep it; above 1, it is always kept. If the guess is refused, draw from what the small model had given too little. The result of 50,000 draws fits the wanted shares. So the small model only changes the speed. In real systems, tiny differences by rounding are possible, and some faster variants check less strictly on purpose. Read what your server does."),
      text("The table shows the gain if the small model needs a tenth of the time. If 90% of the guesses are accepted, 8 guesses at a time make it 3.4 times faster. With 60%, about 4 are best. With 20%, long guesses make it slower than before, because the work is thrown away. So measure the share of accepted guesses with your own texts. Code and forms are easy to guess, free stories are not."),
      text("Sometimes you need no small model. If the answer repeats parts of the input, as in \"correct this text\" or \"change this function\", you can take the guess from the input: find the last few words there and propose what follows."),
      text("The gain is largest when the machine is not full. With large batches, the chip has little free computing time for the check."),
      heading("Do not read the same beginning twice"),
      text("Many requests begin with the same text: instructions, tool descriptions, a long document. The keys and values for it are always the same. A server can keep them and read only the new part. This is called prompt caching or prefix caching. The answer stays the same, but the first token comes earlier, and services charge less for the stored part."),
      text("One rule decides whether it works: the beginning must be exactly the same, token by token. At the first difference, the stored part ends. So the order of your prompt matters."),
      steps(
        "Fixed things first: tools, instructions, examples.",
        "Then things that change seldom: the document, facts about the user.",
        "Last, what is always new: the question, the time.",
      ),
      note("A date with seconds in the first line of your system prompt makes every request new. The answers look normal, and only the bill shows it."),
      text("Services have rules of their own, for example a minimum length and a lifetime of some minutes to some hours. Look them up, and watch the number of stored tokens that comes back with each answer."),
      text("Three stores are easily mixed up. The key-value cache belongs to one running answer. The prompt cache keeps beginnings for later requests. An answer cache in your own program keeps finished answers. You will see that one in the next lesson."),
      heading("Several chips"),
      list(
        "Copies: put the whole model on several machines. This serves more users and is easy.",
        "Split each multiplication over several chips. This is needed for models that do not fit on one, and it can make single answers faster. The chips must talk to each other very quickly.",
        "Split by layers: the first chip does the first layers, the next one the following ones. This fits large models, but a single answer does not get faster.",
      ),
    ],
    check: {
      question: "A request has 20 tokens and shares a fixed group with one of 400 tokens. What does continuous batching change?",
      options: ["The long answer gets shorter", "The short one leaves after 20 steps, and its place is given to someone else", "Both are calculated on different chips", "The short one waits until the long one is finished"],
      answer: 1,
      why: "The group is looked at again after every token. Finished answers leave, and waiting ones join.",
    },
  },
  {
    slug: "the-system-around-the-model",
    title: "The system around the model",
    summary: "Add masking, a cache, a second model and traces step by step, and learn which mistakes each part brings.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A first version is one line: send the question to a model and show the answer. A product needs more. But each part also brings new mistakes. So add a part only when you have the problem that it solves."),
      heading("A useful order of growth"),
      steps(
        "Give the model what it needs to know: search, tools.",
        "Check what goes in and what comes out.",
        "Put one door in front of all models.",
        "Store answers that can be used again.",
        "Allow loops and actions, as in the lesson about agents.",
      ),
      text("From the first day on, keep records of what happens. You cannot repair what you cannot see."),
      heading("Three parts in one Java program"),
      text("The program has a mask for private data, a cache and a second model for bad times. The two \"models\" are simple functions, so it runs without any service."),
      code("One door for all requests", `
import java.util.*;
import java.util.function.UnaryOperator;
import java.util.regex.*;

public class Front {
    static final Pattern PRIVATE = Pattern.compile(
        "(?<MAIL>[\\\\w.+-]+@[\\\\w-]+\\\\.[\\\\w.]+)|(?<PHONE>\\\\+?\\\\d[\\\\d ]{7,}\\\\d)");

    record Masked(String text, Map<String, String> back) {}

    static Masked mask(String text) {
        var back = new LinkedHashMap<String, String>();
        var m = PRIVATE.matcher(text);
        String safe = m.replaceAll(r -> {
            String kind = m.group("MAIL") != null ? "MAIL" : "PHONE";
            String name = "[" + kind + "_" + (back.size() + 1) + "]";
            back.put(name, r.group());
            return Matcher.quoteReplacement(name);
        });
        return new Masked(safe, back);
    }

    static String unmask(String text, Map<String, String> back) {
        for (var e : back.entrySet()) text = text.replace(e.getKey(), e.getValue());
        return text;
    }

    record Key(String user, String promptVersion, String question) {}
    static final Map<Key, String> cache = new HashMap<>();

    static String ask(String user, boolean personal, String question,
                      List<UnaryOperator<String>> models) {
        var key = new Key(personal ? user : "everyone", "shop/v3", question.strip().toLowerCase());
        if (cache.containsKey(key)) return "(cache) " + cache.get(key);
        var masked = mask(question);
        for (var model : models) {
            try {
                String answer = unmask(model.apply(masked.text()), masked.back());
                cache.put(key, answer);
                return answer;
            } catch (RuntimeException e) {
                System.out.println("  model failed (" + e.getMessage() + "), next one");
            }
        }
        return "Sorry, please try again later.";          // failures are never cached
    }

    public static void main(String[] args) {
        UnaryOperator<String> down = q -> { throw new RuntimeException("overloaded"); };
        UnaryOperator<String> echo = q -> {
            System.out.println("  model sees: " + q);
            return "Noted: " + q;
        };
        var models = List.of(down, echo);
        String q = "Call me on +49 170 1234567 or write to mira@shop.example";
        System.out.println(ask("mira", true, q, models));
        System.out.println(ask("mira", true, q, models));
        System.out.println(ask("omar", true, "What is my discount?", models));
        System.out.println(ask("mira", true, "What is my discount?", models));
    }
}`),
      code("What it prints", `
  model failed (overloaded), next one
  model sees: Call me on [PHONE_1] or write to [MAIL_2]
Noted: Call me on +49 170 1234567 or write to mira@shop.example
(cache) Noted: Call me on +49 170 1234567 or write to mira@shop.example
  model failed (overloaded), next one
  model sees: What is my discount?
Noted: What is my discount?
  model failed (overloaded), next one
  model sees: What is my discount?
Noted: What is my discount?`),
      text("The mask replaces the mail address and the phone number before the text leaves your house. The model works with `[MAIL_2]`, and the real value is put back afterwards. The list for this stays with you. Such patterns find only what has a clear form. Names and addresses need better tools, and nothing finds everything. So the first question is always: must this data go to an outside service at all?"),
      text("The first model fails, and the second one takes over. The user notices nothing. Test the second model as carefully as the first, with its own prompt if needed. And limit the number of tries. If a service is overloaded, a thousand quick repetitions make it worse."),
      text("This door is often called a gateway. It is also the right place for keys, for limits per team, for the choice of the model, and for counting costs. Your products then only know the door and not each service."),
      heading("The cache that tells secrets"),
      text("Look at the key of the cache. It contains the user, the version of the prompt, and the question."),
      text("Now imagine that the user is missing in the key. Omar asks \"What is my discount?\" and gets his answer. Mira asks the same and gets Omar's answer from the store. No attacker was needed. So decide for each kind of question: is the answer the same for everyone? If you are not sure, treat it as personal."),
      text("The version of the prompt belongs into the key, too. Otherwise, old answers stay alive after you have repaired the prompt. Also give each entry a time after which it ends, and store no answers that depend on the moment, such as the weather or a delivery status."),
      text("Could you also use the answer to a similar question? The next program measures how similar questions are, with common words as a simple measure."),
      code("Similar is not the same", `
import math, re
from collections import Counter
def vector(s): return Counter(re.findall(r"[a-z]+", s.lower()))
def cosine(a, b):
    a, b = vector(a), vector(b)
    dot = sum(a[w] * b[w] for w in a)
    return dot / math.sqrt(sum(x * x for x in a.values()) * sum(x * x for x in b.values()))
pairs = [("How do I cancel my order", "How can I cancel an order", True),
         ("How do I cancel my order", "How do I change my order", False),
         ("Where is my parcel", "When does my parcel arrive", True),
         ("Is the lamp in stock in red", "Is the lamp in stock in blue", False)]
for a, b, same in pairs:
    print(f"{cosine(a, b):.2f}", "same answer" if same else "OTHER answer", "|", b)`),
      code("What it prints", `
0.67 same answer | How can I cancel an order
0.83 OTHER answer | How do I change my order
0.45 same answer | When does my parcel arrive
0.89 OTHER answer | Is the lamp in stock in blue`),
      text("The pairs with another answer get the highest values! \"Cancel\" and \"change\" are one word apart, and so are \"red\" and \"blue\". Good embedding models do better than this simple measure, but they have the same weakness: one small word can turn the answer around. So use a cache by similarity only where a wrong hit does little harm, check its hits by hand, and first ask whether it saves enough at all."),
      heading("Send easy questions another way"),
      text("A small, fast classifier can look at the question first."),
      list(
        "\"When are you open?\": no model needed, show the page with the times.",
        "\"I want to end my contract\": go to a person.",
        "\"Which football club is the best?\": a fixed, polite answer.",
        "\"It is blocked\": unclear. Ask back: the card or the door?",
        "Everything else: to the model that is good enough and cheapest.",
      ),
      text("Count how often the classifier is wrong and what a wrong way costs. A difficult question at a weak model is worse than an easy one at an expensive model."),
      heading("When the answer is bad"),
      text("Decide this before it happens: empty answer, wrong form, forbidden content, too slow. For the first two, one more try often helps. If the time is short, ask twice at once and take the first good answer. This costs double. After some failures, or when the user gets angry, hand over to a person, together with the chat so far."),
      text("If you show the text while it is being written, you cannot check the whole of it before. Either check piece by piece with a small delay, or show only checked text for risky subjects."),
      heading("Records that explain"),
      text("Metrics tell you that something is wrong. Logs tell you what happened. A trace shows one request on its whole way: the question, the rewritten question, the documents found, the final prompt, each tool call, the answer, and time and tokens for each step."),
      text("Write with each record: request number, prompt version, exact model name, settings, stop reason. Then you can compare by version, language, customer group and day."),
      text("Three things change without your doing."),
      list(
        "The prompt: somebody changes a shared text. The check value from an earlier lesson shows it.",
        "The model behind a name: run a small fixed test set every night.",
        "The users: they learn to ask in another way. Their questions get shorter, for example, and your old tests no longer fit.",
      ),
      text("How good are your records? Three numbers tell you: the time until you notice a problem, the time until it is repaired, and the share of changes that cause a problem."),
      note("Records contain what people wrote. Mask private data there as well, limit who can read them, and delete them after a fixed time."),
      text("Do you need a framework that connects all parts? Build the first version with normal code. You then know each step. Later, a framework can save work with many branches. Look whether it shows every call that it makes, and whether you can still leave it."),
    ],
    check: {
      question: "The cache key contains only the question. Which failure is the worst?",
      options: ["Some answers are calculated twice", "The cache becomes too large", "Questions with a typing mistake are not found", "A user can get an answer with the data of another user"],
      answer: 3,
      why: "Personal answers need the user in the key, or they must not be stored at all.",
    },
  },
  {
    slug: "learning-from-user-feedback",
    title: "Learn from what users do",
    summary: "Read signals from chats and clicks, repair the effect of place, and avoid loops that feed themselves.",
    level: "advanced",
    minutes: 12,
    body: [
      text("After the start, your users know better than any test whether your product helps. They tell you in two ways. Explicit feedback is what you ask for, such as a thumb up or down. Implicit feedback is what they do: copy, stop, ask again. This lesson shows how to use both without being fooled."),
      heading("Signals in a chat"),
      text("In a chat, people correct a program as they would correct a person. This gives you signals for free. The program below looks for some of them with simple rules."),
      code("Find signals in a short chat", `
import re
log = [("Find a train to Bern", "Three trains go to Bonn ...", "stopped"),
       ("No, I meant Bern in Switzerland", "Three trains go to Bern ...", None),
       ("Nothing before eight?", "One leaves at half past seven.", None),
       ("Nothing at all before eight?", "Yes, one at 7:30.", None),
       ("Are you sure it runs on Sunday?", "Yes, it runs every day.", "copied")]

def signals(user, action, before):
    found = []
    if action == "stopped": found.append(("stopped the answer", -1))
    if action == "copied": found.append(("copied the answer", +1))
    if re.match(r"(no\\b|i meant|that's not)", user.lower()): found.append(("correction", -2))
    if re.search(r"are you sure|check again|source", user.lower()): found.append(("doubt", -1))
    if before:
        a, b = set(before.lower().split()), set(user.lower().split())
        if len(a & b) / len(a | b) > 0.4: found.append(("asked again", -1))
    return found

previous = None
for turn, (user, answer, action) in enumerate(log, 1):
    print(turn, signals(user, action, previous))
    previous = user`),
      code("What it prints", `
1 [('stopped the answer', -1)]
2 [('correction', -2)]
3 []
4 [('asked again', -1)]
5 [('copied the answer', 1), ('doubt', -1)]`),
      text("The user stopped the first answer and wrote \"No, I meant Bern\". Two signals in a row: the assistant mixed up two cities. The fourth message repeats the third one in nearly the same words, so the answer to the third was not good enough. The third message itself gives no signal, but a person sees a wish in it: this user wants to leave early. Rules find the easy cases. For the rest, you can use a model or read samples."),
      text("Such points are no truth. They only tell you where to look first. Read the chats with the lowest sums every week, and look for groups: \"answers beside the question\", \"too long\", \"invented\", \"too unsure\"."),
      heading("The same sign can mean two things"),
      list(
        "Asked again for a new version: bad answer, or only curious? If each try costs the user money, it is more likely a bad sign.",
        "Long chat: good for a language partner, bad for a help line.",
        "Shared: because it was useful, or because it was so wrong that it was funny.",
        "Deleted: bad, or just private.",
      ),
      text("So study your own users before you turn a signal into a number. Two signals together say more than one. A change made by the user is the strongest of all. If someone edits your text and then sends it, you have both versions: the model's answer and a better one. This is a pair for preference training, if you are allowed to use it."),
      heading("Ask well"),
      list(
        "Ask where the work happens. A suggestion in light grey that is accepted with one key gives a clear answer without any extra work.",
        "Make reporting an error possible at every moment. Give the user a way on: edit, try again, call a person.",
        "At the start, ask only what you really need. Take a neutral setting and learn later.",
        "If the product is not sure, show two short versions and let the user choose.",
        "Offer \"I don't know\". Do not ask for an opinion about a sum. It is right or wrong.",
        "Ask few people and seldom, for example one user in a hundred.",
        "Say what happens with the feedback. Ask before you store the chat around it, because it may contain private things.",
        "Test your form. If people press the wrong button by mistake, you collect nonsense.",
      ),
      heading("Four errors in the numbers"),
      steps(
        "Few people answer, and those who do are often very angry or very happy.",
        "Many are friendlier than they feel, or they click quickly to be finished. If nearly all marks are 5 of 5, words help more than numbers: \"I would use it again\" and \"I had to correct it\".",
        "People like long and confident texts. They do not always notice mistakes in them.",
        "What stands at the top is clicked more often.",
      ),
      text("The fourth one can grow by itself. In the next program, two suggestions are equally good. The one with more likes goes to the top. 90% of the people look at place one, but only 30% at place two."),
      code("A small lead that feeds itself", `
import random
rng = random.Random(9)
true = {"A": 0.50, "B": 0.50}                 # both suggestions are equally good

def run(explore, rounds=20_000):
    likes = {"A": 1.0, "B": 1.0}
    shown_first = {"A": 0, "B": 0}
    for _ in range(rounds):
        first = max(likes, key=likes.get)     # the popular one goes to the top
        if rng.random() < explore:
            first = rng.choice("AB")
        shown_first[first] += 1
        second = "B" if first == "A" else "A"
        for item, seen in ((first, 0.9), (second, 0.3)):    # few people look at place 2
            if rng.random() < seen * true[item]:
                likes[item] += 1
    return likes, shown_first

for explore in (0.0, 1.0):
    likes, shown = run(explore)
    top = max(shown.values()) / 20_000
    print(f"random order {explore:.0%}: one item on top {top:.0%},",
          f"its share of the likes {max(likes.values()) / sum(likes.values()):.0%}")
likes, shown = run(0.0)
for item in "AB":                             # repair: divide by the chance to be seen
    seen = shown[item] * 0.9 + (20_000 - shown[item]) * 0.3
    print(item, "likes per real view", round(likes[item] / seen, 2))`),
      code("What it prints", `
random order 0%: one item on top 100%, its share of the likes 75%
random order 100%: one item on top 50%, its share of the likes 51%
A likes per real view 0.5
B likes per real view 0.5`),
      text("Without a random order, one suggestion stands on top all the time and gets 75% of the likes. The numbers seem to prove that it is much better. But the truth is 50 to 50. The first few clicks, thus luck, have decided."),
      text("There are two repairs. If you mix the order by chance, both get about the same number of likes. Or you divide the likes by the number of times that something was really seen. Then both have 0.5, which is the truth. For this, you must store the place at which each thing was shown. Without it, you cannot repair the numbers later."),
      note("Always keep a small part of the traffic random. It is the only part that shows what your system does not suggest."),
      text("The same loop can change a whole product. On a cooking site, a few users like cakes. So the site shows more cakes, more cake lovers come, and people who look for soup leave. And a model that is trained only on applause learns to agree with the user, even when the user is wrong. So put a second measure beside the applause: is the answer true, is the task done?"),
      heading("The circle"),
      steps(
        "Collect signals together with the version and the place.",
        "Read samples, and form groups of problems.",
        "Put typical cases into your test set. Remove private data.",
        "Repair the largest group: search, prompt, tool or, last, training.",
        "Compare old and new in pairs. Then release the change to a small share of the users first.",
        "Look at the live numbers. If they do not follow your test, your test is wrong. Repair it.",
      ),
      text("This circle joins all lessons of this course. The model is only one part of it. The part that others cannot copy is your own collection of real cases."),
    ],
    check: {
      question: "Suggestion A has three times as many likes as B. A was always shown at the top. What do you know?",
      options: ["A is three times as good", "B should be removed", "Little, until you count how often each one was really seen", "Users read both equally often"],
      answer: 2,
      why: "The place alone can create such a lead. Mix the order or divide by the number of views.",
    },
  },
];
