For Spring AI 2.1 with Spring Boot 4.2. The model in the examples comes from OpenAI, but the code is the same for the others. Every example was compiled and run against a stand-in for the model.

## The idea

A model gets text and returns text. Spring AI builds the request, sends it, and turns the answer into something that your Java code can use.

::: flow | Advisors stand around the call. They can add memory, documents or a log.
a 0,0 box Your code
b 1,0 strong ChatClient
c 2,0 box Advisors
d 3,0 box Model
e 2,1 db Memory, documents
f 3,1 box Your tools
a > b
b > c
c > d
e ..> c
d ..> f : asks
:::

| Word | Means |
| Prompt | Everything that you send |
| System message | The rules for the model. They come from you |
| User message | The question. It comes from a person |
| Token | A piece of a word. You pay for each one, in and out |
| Temperature | 0 is steady, higher numbers vary more |
| Embedding | A list of numbers that stands for the meaning of a text |
| RAG | Find fitting documents first, then ask with them |
| Tool | A method of yours that the model may ask for |

## Start

```xml In pom.xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.springframework.ai</groupId>
      <artifactId>spring-ai-bom</artifactId>
      <version>2.1.1</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>

<dependencies>
  <dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
  </dependency>
</dependencies>
```

```yaml application.yaml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
      chat:
        model: ${CHAT_MODEL}
        temperature: 0.2
        timeout: 30s
```

```java Your first call
@RestController
class AskController {
    private final ChatClient chat;

    AskController(ChatClient.Builder builder) {
        this.chat = builder
            .defaultSystem("You are a friendly helper in a bicycle shop.")
            .build();
    }

    @PostMapping("/ask")
    String ask(@RequestBody String question) {
        return chat.prompt().user(question).call().content();
    }
}
```

> Never write the key into a file that goes to Git. It comes from the environment.

### Which starter

| Models of | Starter |
| OpenAI | `spring-ai-starter-model-openai` |
| Anthropic | `spring-ai-starter-model-anthropic` |
| Google | `spring-ai-starter-model-google-genai` |
| Amazon Bedrock | `spring-ai-starter-model-bedrock-converse` |
| Mistral | `spring-ai-starter-model-mistral-ai` |
| Your own computer | `spring-ai-starter-model-ollama` |

`spring.ai.model.chat=openai` :: Chooses one, if two starters are in the project

## Ask

```java All the usual ways
@Service
class AskService {
    private final ChatClient chat;

    AskService(ChatClient.Builder builder) {
        this.chat = builder.build();
    }

    String simple(String question) {
        return chat.prompt().user(question).call().content();
    }

    String withRules(String question) {
        return chat.prompt()
            .system("You are a Java expert. Answer in two sentences.")
            .user(question)
            .call().content();
    }

    String withTemplate(String text, String language) {
        return chat.prompt()
            .user(u -> u.text("Sum up this text in {language}: {text}")
                .param("language", language)
                .param("text", text))
            .call().content();
    }

    String steady(String question) {
        return chat.prompt().user(question)
            .options(ChatOptions.builder().temperature(0.0).maxTokens(300))
            .call().content();
    }

    Flux<String> bitByBit(String question) {
        return chat.prompt().user(question).stream().content();
    }

    String withCost(String question) {
        ChatResponse answer = chat.prompt().user(question).call().chatResponse();
        int tokens = answer.getMetadata().getUsage().getTotalTokens();
        return answer.getResult().getOutput().getText() + " (" + tokens + " tokens)";
    }

    String aboutPicture(Resource picture) {
        return chat.prompt()
            .user(u -> u.text("What is broken on this bicycle?")
                .media(MimeTypeUtils.IMAGE_PNG, picture))
            .call().content();
    }
}
```

```java Show the answer while it grows
@RestController
class StreamController {
    private final AskService service;

    StreamController(AskService service) {
        this.service = service;
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    Flux<String> stream(@RequestParam String question) {
        return service.bitByBit(question);
    }
}
```

`.call()` :: Wait for the whole answer
`.stream()` :: Get it in pieces, as a `Flux`
`.content()` :: Only the text
`.chatResponse()` :: The text with its details, such as the number of tokens
`.entity(Recipe.class)` :: An object
`.system(resource)` :: Take the rules from a file, such as `classpath:/prompts/rules.st`

### The same for every call

`builder.defaultSystem("...")` :: Rules
`builder.defaultOptions(ChatOptions.builder().temperature(0.2))` :: Settings
`builder.defaultAdvisors(advisor)` :: Advisors
`builder.defaultTools(new WeatherTools())` :: Tools

> Put the values of a person into `param`, and the rules into `system`. Do not join them into one text with `+`.

## Get an object, not text

::: flow | Spring AI makes a description of the class, sends it along, and reads the answer into the class.
a 0,0 box Recipe.class
b 1,0 box JSON schema
c 2,0 box Model
d 3,0 box JSON
e 4,0 strong Recipe object
a > b
b > c
c > d
d > e
:::

```java RecipeService.java
record Recipe(String title, int minutes, List<String> ingredients) { }

@Service
class RecipeService {
    private final ChatClient chat;

    RecipeService(ChatClient.Builder builder) {
        this.chat = builder.build();
    }

    Recipe one(String dish) {
        return chat.prompt()
            .user(u -> u.text("A recipe for {dish}").param("dish", dish))
            .call()
            .entity(Recipe.class);
    }

    List<Recipe> several() {
        return chat.prompt()
            .user("Three recipes with potatoes")
            .call()
            .entity(new ParameterizedTypeReference<List<Recipe>>() { });
    }

    Recipe checked(String dish) {      // ask again if the JSON does not fit
        return chat.prompt()
            .user("A recipe for " + dish)
            .call()
            .entity(Recipe.class, spec -> spec.validateSchema());
    }
}
```

`new BeanOutputConverter<>(Recipe.class).getFormat()` :: The description itself, if you build the prompt on your own
`.entity(Recipe.class, s -> s.useProviderStructuredOutput())` :: The provider makes sure that the form is right. Not every model can do it

> The form can be right and the content wrong. Check the values as you would check a web request.

## Tools: let the model ask your code

The model never runs anything. It asks for a method, Spring AI calls it, and the model writes the answer with the result.

::: flow | One question can lead to several calls of your methods.
a 0,1 box Question and tools
b 1,1 strong Model
c 2,1 box weather(Paris)
d 3,1 box Your method
e 2,0 end Answer
a > b
b > c : asks
c > d
d ..> b : 18 degrees
b > e
:::

```java WeatherTools.java
class WeatherTools {
    @Tool(description = "The weather in a city on one day")
    String weather(
            @ToolParam(description = "Name of the city") String city,
            @ToolParam(description = "The day, such as 2026-12-31", required = false) LocalDate day) {
        return "18 degrees and sunny in " + city;
    }

    @Tool(description = "The orders of the person who asks")
    List<String> myOrders(ToolContext context) {
        String user = (String) context.getContext().get("user");   // not from the model
        return List.of("Order 1042 of " + user);
    }
}
```

```java Offer them for one call
@Service
class ToolService {
    private final ChatClient chat;

    ToolService(ChatClient.Builder builder) {
        this.chat = builder.build();
    }

    String ask(String question, String user) {
        return chat.prompt()
            .user(question)
            .tools(new WeatherTools())
            .toolContext(Map.of("user", user))
            .call().content();
    }
}
```

`@Tool(returnDirect = true)` :: Give the result to the caller, without another trip to the model
`@Tool(requiresConfirmation = true)` :: A person must agree first
`spring.ai.tools.limits.max-total-tool-calls` :: Stops endless loops. 150 if you say nothing

- The description is all that the model knows. Write it well.
- Check permissions in the method. The arguments come from the model, so treat them like input from the internet.
- Give each call only the tools that it needs.

## Memory

A model forgets everything between two calls. An advisor sends the earlier messages again.

::: flow | The id of the session says whose conversation it is.
a 0,0 box New question
b 1,0 strong Session advisor
c 2,0 box Model
d 1,1 db Earlier messages
a > b
b > c
d > b : before
c ..> d : after
:::

```java ChatService.java
@Service
class ChatService {
    private final ChatClient chat;

    ChatService(ChatClient.Builder builder, SessionService sessions) {
        this.chat = builder
            .defaultAdvisors(SessionAdvisors.builder(sessions).build())
            .build();
    }

    String talk(String sessionId, String question) {
        return chat.prompt()
            .user(question)
            .advisors(SessionAdvisors.session(sessionId))
            .call().content();
    }
}
```

```xml The library, which keeps the messages in your database
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

`spring.ai.session.time-to-live` :: How long a conversation is kept. 60 days if you say nothing
`spring.ai.session.repository.jdbc.initialize-schema=always` :: Create the tables at the start

`.compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())` :: On the builder of `SessionAdvisors`: after 20 questions, send only the last 10. Everything that you send again costs again

> Check that the session belongs to the person who is logged in. Otherwise one person can read the conversation of another.

```java The older way, until version 3
@Service
class OldChatService {
    private final ChatClient chat;

    OldChatService(ChatClient.Builder builder) {
        ChatMemory memory = MessageWindowChatMemory.builder().maxMessages(20).build();
        this.chat = builder
            .defaultAdvisors(MessageChatMemoryAdvisor.builder(memory).build())
            .build();
    }

    String talk(String id, String question) {
        return chat.prompt()
            .user(question)
            .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, id))
            .call().content();
    }
}
```

> `ChatMemory` is deprecated since 2.1. `InMemoryChatMemory`, which many examples show, has been gone since 1.0.

## Answers from your documents (RAG)

::: flow | Above: once for each document. Below: for each question.
a 0,0 box Documents
b 1,0 box Cut into pieces
c 2,0 box Embedding for each
d 3,0 db Vector store
e 0,1 box Question
f 1,1 box Embedding
g 2,1 strong Find close pieces
h 3,1 box Model
i 4,1 end Answer
a > b
b > c
c > d
e > f
f > g
d > g
g > h
h > i
:::

```xml The libraries
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-vector-store-pgvector</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-tika-document-reader</artifactId>
</dependency>
```

```java Fill the store
@Service
class LibraryService {
    private final VectorStore store;

    LibraryService(VectorStore store) {
        this.store = store;
    }

    void add(Resource file, String customer) {
        List<Document> documents = new TikaDocumentReader(file).get();   // PDF, Word, HTML
        List<Document> pieces = TokenTextSplitter.builder()
            .withChunkSize(500).build()
            .apply(documents);
        pieces.forEach(p -> p.getMetadata().put("customer", customer));
        store.add(pieces);
    }

    void addNote(String text, String customer, int year) {
        store.add(List.of(new Document(text, Map.of("customer", customer, "year", year))));
    }

    void forget(String customer) {
        store.delete(new FilterExpressionBuilder().eq("customer", customer).build());
    }
}
```

```java Search, and ask with what was found
@Service
class DocumentService {
    private final VectorStore store;
    private final ChatClient chat;

    DocumentService(VectorStore store, ChatClient.Builder builder) {
        this.store = store;
        this.chat = builder.build();
    }

    List<Document> search(String text, String customer) {
        var filter = new FilterExpressionBuilder();
        return store.similaritySearch(SearchRequest.builder()
            .query(text)
            .topK(5)                        // at most five pieces
            .similarityThreshold(0.7)       // and only close ones
            .filterExpression(filter.and(
                filter.eq("customer", customer),
                filter.gte("year", 2024)).build())
            .build());
    }

    String ask(String question, String customer) {
        var onlyTheirs = new FilterExpressionBuilder().eq("customer", customer).build();
        return chat.prompt()
            .user(question)
            .advisors(QuestionAnswerAdvisor.builder(store)
                .searchRequest(SearchRequest.builder()
                    .topK(5).filterExpression(onlyTheirs).build())
                .build())
            .call().content();
    }
}
```

`.filterExpression("customer == 'acme' && year >= 2024")` :: The filter as a text. Only for fixed values: a value from a person belongs in the builder

> The filter is your access control. The model must never see a piece that the person may not read.

```yaml Settings for PostgreSQL with pgvector
spring:
  ai:
    openai:
      embedding:
        model: text-embedding-3-small
    vectorstore:
      pgvector:
        initialize-schema: true
        dimensions: 1536          # must fit the embedding model
        index-type: hnsw
        distance-type: cosine-distance
```

| Store | Starter ends in |
| PostgreSQL | `vector-store-pgvector` |
| Redis | `vector-store-redis` |
| Qdrant | `vector-store-qdrant` |
| Milvus | `vector-store-milvus` |
| Chroma | `vector-store-chroma` |
| Elasticsearch | `vector-store-elasticsearch` |
| OpenSearch | `vector-store-opensearch` |
| Pinecone | `vector-store-pinecone` |
| None, for a try | `SimpleVectorStore.builder(embeddingModel).build()` |

### When you need more steps

```java With spring-ai-rag: make the question better first
@Service
class CarefulDocumentService {
    private final ChatClient chat;

    CarefulDocumentService(VectorStore store, ChatClient.Builder builder) {
        var better = RewriteQueryTransformer.builder()
            .chatClientBuilder(builder.clone()).build();
        var search = VectorStoreDocumentRetriever.builder()
            .vectorStore(store).topK(5).similarityThreshold(0.6).build();
        this.chat = builder
            .defaultAdvisors(RetrievalAugmentationAdvisor.builder()
                .queryTransformers(better)
                .documentRetriever(search)
                .build())
            .build();
    }

    String ask(String question) {
        return chat.prompt().user(question).call().content();
    }
}
```

- If an answer is poor, look first at the pieces that were found, and only then at the prompt.
- After a change of the embedding model, all documents must go through it again.
- Around 300 to 800 tokens for a piece is a good start.

## Embeddings directly

```java How close are two texts?
@Service
class MeaningService {
    private final EmbeddingModel model;

    MeaningService(EmbeddingModel model) {
        this.model = model;
    }

    double closeness(String one, String two) {      // 1 is the same meaning
        float[] a = model.embed(one);
        float[] b = model.embed(two);
        double dot = 0, lengthA = 0, lengthB = 0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            lengthA += a[i] * a[i];
            lengthB += b[i] * b[i];
        }
        return dot / Math.sqrt(lengthA * lengthB);
    }
}
```

## Advisors

An advisor sees each request on the way in and each answer on the way out.

| Advisor | Does |
| `SimpleLoggerAdvisor` | Writes requests and answers to the log |
| `SessionAdvisors` | Memory |
| `QuestionAnswerAdvisor` | Documents, the simple way |
| `RetrievalAugmentationAdvisor` | Documents, step by step |
| `SafeGuardAdvisor` | Stops questions with certain words |

```java Your own
class TimeAdvisor implements CallAdvisor {
    private static final Logger log = LoggerFactory.getLogger(TimeAdvisor.class);

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        long start = System.nanoTime();
        ChatClientResponse response = chain.nextCall(request);
        log.info("The model needed {} ms", (System.nanoTime() - start) / 1_000_000);
        return response;
    }

    @Override
    public String getName() { return "time"; }

    @Override
    public int getOrder() { return 0; }      // smaller numbers stand further outside
}
```

`logging.level.org.springframework.ai.chat.client.advisor=DEBUG` :: Needed to see the lines of `SimpleLoggerAdvisor`

## MCP: tools for every assistant

With the Model Context Protocol, your tools are open to other programs, and you can use theirs.

```java A server: spring-ai-starter-mcp-server-webmvc
@Component
class StockServer {
    @McpTool(name = "stock", description = "How many of an article are left")
    int stock(@McpToolParam(description = "Number of the article") String article) {
        return 12;
    }
}
```

```yaml Settings of the server: it then answers at /mcp
spring:
  ai:
    mcp:
      server:
        name: stock
        protocol: streamable
```

```yaml A client: spring-ai-starter-mcp-client
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            stock:
              url: http://localhost:8081
```

```java Use the tools of the server
@Service
class RemoteToolService {
    private final ChatClient chat;

    RemoteToolService(ChatClient.Builder builder, ToolCallbackProvider tools) {
        this.chat = builder.defaultToolCallbacks(tools).build();
    }

    String ask(String question) {
        return chat.prompt().user(question).call().content();
    }
}
```

## Settings

| Setting | For |
| `spring.ai.openai.api-key` | The key, from the environment |
| `spring.ai.openai.base-url` | Another address with the same interface |
| `spring.ai.openai.chat.model` | The model that writes |
| `spring.ai.openai.chat.temperature` | 0 to 0.2 for facts and tools |
| `spring.ai.openai.chat.max-completion-tokens` | The longest answer |
| `spring.ai.openai.chat.timeout` | How long you wait |
| `spring.ai.openai.chat.max-retries` | How often it tries again. 3 if you say nothing |
| `spring.ai.openai.embedding.model` | The model for embeddings |
| `spring.ai.vectorstore.pgvector.dimensions` | As many as the embedding model gives |
| `spring.ai.vectorstore.pgvector.index-type` | `hnsw`, or `ivfflat`, or `none` |
| `spring.ai.chat.observations.log-prompt` | Write prompts to the log. Only for a try: they hold personal data |
| `spring.ai.chat.observations.log-completion` | The same for answers |

> Up to 2.0 there was `options` in the middle: `spring.ai.openai.chat.options.model`. It still works in 2.1, but it is deprecated.

With the Actuator, `/actuator/metrics/gen_ai.client.token.usage` counts your tokens.

## Tests

```java Without a real model
class AskServiceTest {
    @Test
    void passesTheAnswerOn() {
        ChatModel model = prompt -> new ChatResponse(
            List.of(new Generation(new AssistantMessage("Turn it to the left"))));
        AskService service = new AskService(ChatClient.builder(model));

        assertThat(service.simple("How do I open the valve?")).contains("left");
    }

    @Test
    void theToolItself() {
        assertThat(new WeatherTools().weather("Paris", null)).contains("Paris");
    }
}
```

- Test your own code with a stand-in as above: fast, and free.
- Test the search alone: does it find the right piece?
- Keep 30 to 50 real questions with what the answer must contain. Run them after each change of prompt, model or documents.
- `RelevancyEvaluator` and `FactCheckingEvaluator` let a second model judge the answers.

## Before other people use it

- Set a time limit, and decide what people see when the model does not answer.
- Limit the calls for each person. Each one costs money.
- Text in a document or a mail can contain orders for the model. So the tools must be harmless, or ask a person first.
- Do not send names or secrets that the model does not need.
- Tell people that a machine answers, and show which documents it used.

## Old and new

| Old | Today |
| `spring-ai-starter`, `spring-ai-openai-spring-boot-starter` | `spring-ai-starter-model-openai` |
| `FunctionCallback`, `.functions(...)` | `@Tool`, `.tools(...)` |
| `InMemoryChatMemory` | `SessionAdvisors`, or `MessageWindowChatMemory` |
| `spring.ai.openai.chat.options.model` | `spring.ai.openai.chat.model` |
| `spring-ai-advisors-vector-store` | `spring-ai-vector-store-advisor` |
| `.options(ChatOptions.builder()...build())` | The same without `.build()` |
| MCP over SSE | MCP over streamable HTTP |
