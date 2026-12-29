One large program cut into several small ones, and what you must do so that they work together. The code is for Java 25 and Spring Boot 4.2, and it was run.

## What microservices are

A large program has many tasks: products, orders, payment. With microservices, each of these tasks is a program of its own. It has its own data, its own team, and it goes live on its own.

::: flow | Each service has its own database. They talk through calls and through events.
a 0,1 person Caller
b 1,1 strong Gateway
c 2,0 box Orders
d 2,1 box Customers
e 2,2 box Payment
f 3,0 db Orders data
g 3,1 db Customers data
h 3,2 db Payment data
a > b
b > c
b > d
b > e
c > f
d > g
e > h
:::

The opposite is a monolith: everything in one program. That is not an old or a bad thing. It is only one program.

| | Monolith | Microservices |
| Go live | Everything together | Each one alone |
| More power | More copies of all | More copies of the one that needs it |
| Data | One database, one transaction | Each has its own, and no common transaction |
| A mistake | Can stop everything | Can stop one part, if the others are prepared |
| A call | A method, takes nanoseconds | Over the network, takes milliseconds and can fail |
| Find a fault | One log | The way through many programs |
| Work for operations | Little | Much |

### Do I need them?

| Better one program | Microservices can help |
| The product is new, and nobody knows yet what it will be | The tasks are clear and stay the same |
| One team | Several teams that wait for each other |
| All parts have a similar load | One part needs far more power than the others |
| Nobody has time for operations | Building, testing and going live run by themselves |

> Begin with one program that has clear parts inside, a so-called modular monolith. If a part really must live alone later, you can cut it out along a clean line. To cut too early in the wrong place is expensive.

## Where to cut

Cut by tasks of the business, not by technical layers. A "database service" and a "web service" would have to change together for every new wish.

| Question | Example |
| What does the business do? | Sell, pay and send are three tasks |
| Where does a word mean something else? | For payment, a customer is a number and a card. For support, it is a person with a history |
| Who works on it? | One team can own one or a few services |
| What changes together? | Prices and discounts nearly always do, so they stay together |

The second question has a name: a bounded context. Inside its border, each word has exactly one meaning. Good borders for services follow these.

::: flow | A shop, cut by tasks. A full line is a call, a dashed line is an event.
a 0,0 box Catalogue
b 1,0 strong Orders
c 2,0 box Payment
d 0,1 box Stock
e 1,1 box Shipping
f 2,1 box Messages
b > a : price?
b > c : pay
b ..> d
b ..> e
b ..> f
:::

| A good border | A bad border |
| One wish changes one service | One wish changes three |
| It can go live alone | They must go live on the same evening |
| It works for a while when others are down | It asks five others for each request |
| Only it touches its tables | Two services write the same table |
| One team is responsible | Nobody knows who is |

If you see the right column everywhere, you have a distributed monolith: all the work of both ways, and the advantages of neither.

### Who owns the data

- Each table belongs to exactly one service. The others ask it, or listen to its events.
- There is no join over two services. If you often need the data of another one, keep a small copy that its events update.
- The copy is a little behind. Decide for each case whether this matters. For a name it does not, for a bank balance it does.

### From one program to several

::: flow | Step by step, never all at once. This is called the strangler pattern, after a plant that slowly grows around a tree.
a 0,0 person Caller
b 1,0 strong Gateway
c 2,0 box Old program
d 2,1 box New service
a > b
b > c : everything else
b > d : /catalogue
:::

1. Put a gateway in front. At first, it sends everything to the old program.
2. Build one task as a new service. Take one that is easy to cut out and changes often.
3. Move its data too. As long as both write the same table, the cut is not finished.
4. Send this path to the new service, first for a few callers. If something goes wrong, turn it back.
5. Delete the old code. Then take the next task.

## How they talk

| | A call: HTTP or gRPC | An event: Kafka or RabbitMQ |
| You say | "Do this, and tell me the result" | "This has happened" |
| The sender waits | yes | no |
| The other one is down | You have a problem now | The event waits until it is back |
| One more listener | You change the sender | The sender does not notice |
| Hard part | Slow or missing answers | Order, and the same event twice |
| Good for | Questions: what does it cost? | News: an order was placed |

> A chain of calls is only as good as all its parts together. If each of five services works 99.9 % of the time, the chain works about 99.5 %. That is more than three hours of failure in a month instead of 43 minutes.

~ Contract :: What a service promises: an OpenAPI file, a `.proto` file or the form of an event. Others build on it, so change it only by adding
~ Service mesh :: A helper beside each service, such as Istio or Linkerd. It encrypts, tries again and measures, without code in your program. Only useful with many services

| Style of a call | Good | Take care |
| REST with JSON | Everybody knows it, easy to try | Larger messages, and nobody checks the form by itself |
| gRPC | Small and fast, with a strict contract, also as a stream | A browser needs a helper, and you cannot simply read it |
| GraphQL | The caller chooses the fields | More for clients outside than between services |

| Way of an event | Who gets it | For |
| Queue | One of the workers | Tasks: make this invoice |
| Topic | Every group that listens | News: an order was placed |

If a call must take long, answer 202 at once with an address. There the caller can ask how far it is, or you send an event at the end.

```json A good event says what happened, not what to do
{
  "id": "0b1e7f3a-9c52-4c7e-9a55-1f0d6c2e8b11",
  "type": "OrderPlaced",
  "time": "2026-03-14T09:30:00Z",
  "version": 1,
  "data": { "orderId": 42, "customerId": 7, "totalCents": 129900 }
}
```

## Find each other, and share settings

Copies come and go, and each new one has a new address. So nobody writes addresses into the code.

::: flow | Each copy reports to the registry. Who wants to call asks there, and gets only those that are alive.
a 0,0 box Orders
b 1,0 db Registry
c 2,0 box Payment, copy 1
d 2,1 box Payment, copy 2
a > b : who is Payment?
c ..> b : I am here
d ..> b
:::

| Way | How | Example |
| By name | The platform keeps the list, and you only call `http://payment` | A Service in Kubernetes |
| Ask yourself | Your program gets the list and chooses a copy | Eureka with Spring Cloud LoadBalancer |
| Something between | You call one address, and it chooses a copy | A load balancer that knows the registry, such as Consul |

If you have Kubernetes, take the first way. Then you need no registry of your own.

| How to choose a copy | Good when |
| One after the other (round robin) | All copies are equal, and all requests small |
| The one with the fewest open requests | Some requests take much longer |
| Always the same for one key | A copy keeps something about this customer in memory |

A copy that is up may still not be ready. So it reports ready only when it really can work, for example when its database answers. A copy that must stop first leaves the list, then finishes its work, and then ends.

### Settings

- The same image runs everywhere. What is different, such as addresses and limits, comes from outside: variables, a ConfigMap, or a server for settings such as Spring Cloud Config.
- Settings lie in Git, so you see who changed what. Passwords do not: they lie in a safe such as Vault.
- Check the settings at the start, and stop with a clear message if one is missing.
- A switch for a new function (feature flag) lets you go live first and turn it on later, for a few people at the beginning. Delete the switch when everybody has it.

## The entrance: a gateway

Callers should not need to know how many services there are. They know only the gateway.

| It does | So the services need not |
| Sends each path to the right service | Be known outside |
| Ends HTTPS | Have a certificate for the outside |
| Checks the token | Each check the login first |
| Limits the number of requests | Each protect themselves against floods |
| Gives each request a number | Find out later what belongs together |
| Keeps some answers | Answer the same question all the time |

| | Load balancer | Gateway |
| Chooses between | Equal copies of one service | Different services |
| Looks at | Which copy is healthy and has time | Path, headers, token |
| Knows your API | no | yes |

You often have both: the gateway chooses the service, and a load balancer chooses the copy.

> Each service still checks for itself whether this person may see this order. The gateway knows who is asking, but not whom order 42 belongs to. If somebody gets past the gateway, the services must not stand open.

### One entrance for each kind of client

A phone needs little data and few requests. A web page shows more. So each gets a small server of its own that puts together exactly what it needs. This is called Backend for Frontend.

::: flow | Each client has its own helper. The services behind are the same.
a 0,0 person Phone
b 0,1 person Web page
c 1,0 strong For the phone
d 1,1 strong For the web
e 2,0 box All services
a > c
b > d
c > e
d > e
:::

- Keep both free of business rules. They choose, collect and cut, and no more.
- Run at least two copies. If the entrance is closed, nobody comes in.
- A page made from five answers should still appear when one is missing, only without this part.

## When another service fails

In one program, a call works. Over a network, a call can be slow, get lost, or arrive while the answer gets lost. This is normal, so plan for it. Slow is worse than broken: every waiting request holds a thread and a connection, until yours are all gone too.

| Tool | Does | Take care |
| Timeout | Stops waiting | Every call needs one. Many libraries wait for ever if you say nothing |
| Retry | Tries again, after a pause | Only if a second time does no harm |
| Circuit breaker | Stops asking for a while when most calls fail | Set how many, and how long |
| Bulkhead | Gives each neighbour only a few places | One slow neighbour cannot take all of them |
| Rate limiter | Sends only so many calls in a second | Respect the 429 of the other side |
| Fallback | A simpler answer instead | Never pretend that a payment worked |

### Timeout

```java Never wait for ever
@Configuration
class PriceClientConfig {
    @Bean
    RestClient priceClient(@Value("${prices.url}") String url) {
        HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(1))       // to reach it
            .build();
        var requests = new JdkClientHttpRequestFactory(http);
        requests.setReadTimeout(Duration.ofSeconds(2));  // to get the answer
        return RestClient.builder().baseUrl(url).requestFactory(requests).build();
    }
}
```

Look at the slowest normal answers, for example the 99th of 100, and give a little more. The outer service must wait longer than the inner one. Otherwise it gives up while the inner one still works for nothing.

### Try again

- Only for faults that pass: no connection, time over, 429, 502, 503, 504. Never for 400 or 404.
- Only a few times, with a growing pause and a little chance in it: about 100, 200, 400 milliseconds.
- `GET`, `PUT` and `DELETE` may be repeated. A `POST` needs an `Idempotency-Key`, see the REST API sheet.

> Let only one place try again. If three services in a row each try three times, one click becomes 27 requests at the last one, which is ill already. This is called a retry storm.

### Circuit breaker

It works like the fuse in your house. Too many failures, and it opens. Then calls fail at once, without waiting, and the other service can recover.

::: flow | The three states. From half open, it goes back to closed if the test calls work, and to open if they fail.
a 0,0 strong Closed: calls go through
b 1,0 box Open: fails at once
c 2,0 box Half open: a few test calls
a > b : too many fail
b > c : after 30 s
c ..> a : they work
:::

```java All together, with the library Resilience4j
@Service
class PriceService {
    private final RestClient prices;
    private final Map<Long, Fetched> lastKnown = new ConcurrentHashMap<>();

    private final CircuitBreaker breaker = CircuitBreaker.of("prices",
        CircuitBreakerConfig.custom()
            .slidingWindowSize(20)                 // look at the last 20 calls
            .minimumNumberOfCalls(10)
            .failureRateThreshold(50)              // open if half of them fail
            .waitDurationInOpenState(Duration.ofSeconds(30))
            .permittedNumberOfCallsInHalfOpenState(3)
            .ignoreExceptions(HttpClientErrorException.class)   // 4xx is our mistake
            .build());

    private final Retry retry = Retry.of("prices",
        RetryConfig.custom()
            .maxAttempts(3)
            .intervalFunction(IntervalFunction.ofExponentialRandomBackoff(100, 2))
            .retryExceptions(ResourceAccessException.class, HttpServerErrorException.class)
            .build());

    private final Bulkhead places = Bulkhead.of("prices",
        BulkheadConfig.custom().maxConcurrentCalls(10).build());

    PriceService(RestClient priceClient) {
        this.prices = priceClient;
    }

    Price price(long product) {
        Supplier<Fetched> call = () -> prices.get().uri("/prices/{id}", product)
            .retrieve().body(Fetched.class);
        Supplier<Fetched> safe = Retry.decorateSupplier(retry,
            CircuitBreaker.decorateSupplier(breaker,
                Bulkhead.decorateSupplier(places, call)));
        try {
            Fetched fresh = safe.get();
            lastKnown.put(product, fresh);
            return new Price(product, fresh.cents(), false);
        } catch (CallNotPermittedException | BulkheadFullException
                 | ResourceAccessException | HttpServerErrorException e) {
            Fetched old = lastKnown.get(product);
            if (old == null) throw e;              // no honest answer left
            return new Price(product, old.cents(), true);
        }
    }
}

record Fetched(long product, long cents) { }                // what the other one sends
record Price(long product, long cents, boolean old) { }     // what we answer
```

The library is `io.github.resilience4j:resilience4j-all`. The answer says `old: true`, so the page can write "price from earlier". Count the worst case too: three tries of 2 seconds are more than 6 seconds. For a page that people wait for, take a shorter timeout or only two tries.

> Always try it out: stop the other service, then make it slow. The slow case finds more mistakes.

## Change data in several services

An order needs a row in Orders, money in Payment and goods in Stock. There is no common transaction over three databases. So you go step by step, and for each step you know how to undo it. This is called a saga.

::: flow | If the goods are missing, the earlier steps are undone in the opposite order.
a 0,0 box Save order: open
b 1,0 box Take money
c 2,0 strong Reserve goods
d 3,0 end Order: confirmed
e 2,1 soft Give money back
f 1,1 soft Order: cancelled
a > b
b > c
c > d : works
c ..> e : fails
e ..> f
:::

| | By events (choreography) | With a conductor (orchestration) |
| How | Each service listens and does its part | One service calls the others in order |
| Good | No centre, easy to start | You see in one place how far it is |
| Bad | With many steps, nobody sees the whole any more | The conductor can grow too large |
| Take it for | Two or three steps | Longer ways, or with money |

- To undo is a new action, not a deletion. The money goes back with a second booking.
- Some things you cannot undo, such as a sent mail. Do them last.
- Between the steps, others see a half-finished state. So give it an honest name: "open".

### Save and tell, without losing one

You save the order and send an event. If the program crashes between the two, the order is there, but nobody hears of it. The outbox solves this: write the event into a table, in the same transaction. Another part sends it later.

::: flow | Both rows are written together, or none of them.
a 0,0 strong One transaction
b 1,0 db orders
c 1,1 db outbox
d 2,1 box Sender
e 3,1 box Kafka
a > b
a > c
c > d : not sent yet
d > e
:::

```sql The table
CREATE TABLE outbox (
  id         UUID PRIMARY KEY,
  type       VARCHAR(100) NOT NULL,
  data       TEXT         NOT NULL,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now(),
  sent_at    TIMESTAMPTZ
);
```

```java Write both, and send later
@Service
class OrderPlacer {
    private final JdbcClient db;

    OrderPlacer(JdbcClient db) { this.db = db; }

    @Transactional
    public void place(long orderId, long customerId) {
        db.sql("INSERT INTO orders (id, customer_id, state) VALUES (?, ?, 'open')")
            .params(orderId, customerId).update();
        db.sql("INSERT INTO outbox (id, type, data) VALUES (?, 'OrderPlaced', ?)")
            .params(UUID.randomUUID(), "{\"orderId\": " + orderId + "}").update();
    }
}

interface EventSender {
    void send(UUID id, String type, String data);   // returns only when it has arrived
}

record Waiting(UUID id, String type, String data) { }

@Component
class OutboxJob {
    private final JdbcClient db;
    private final EventSender events;

    OutboxJob(JdbcClient db, EventSender events) {
        this.db = db;
        this.events = events;
    }

    @Scheduled(fixedDelay = 1000)                  // needs @EnableScheduling
    @Transactional
    public void sendWaiting() {
        List<Waiting> waiting = db.sql("""
            SELECT id, type, data FROM outbox WHERE sent_at IS NULL
            ORDER BY created_at LIMIT 100 FOR UPDATE SKIP LOCKED""")
            .query(Waiting.class).list();
        for (Waiting w : waiting) {
            events.send(w.id(), w.type(), w.data());
            db.sql("UPDATE outbox SET sent_at = now() WHERE id = ?").param(w.id()).update();
        }
    }
}
```

`FOR UPDATE SKIP LOCKED` lets several copies of the program work at once, without taking the same rows. If the job crashes after sending, it sends the event again. So the receiver must know which ones it has already seen:

```java The receiver does each event only once
@Service
class StockListener {
    private final JdbcClient db;

    StockListener(JdbcClient db) { this.db = db; }

    @Transactional
    public void onOrderPlaced(UUID eventId, long product, int count) {
        int fresh = db.sql("INSERT INTO seen_events (id) VALUES (?) ON CONFLICT DO NOTHING")
            .param(eventId).update();
        if (fresh == 0) return;                    // seen before
        db.sql("UPDATE stock SET quantity = quantity - ? WHERE product = ?")
            .params(count, product).update();
    }
}
```

> In large systems, the tool Debezium reads the log of the database and sends the rows of the outbox. Then you do not need the job.

## See what happens

One click goes through six services, and the page shows an error. Where was it?

| You need | It answers | Often with |
| Logs in one place | What happened, exactly? | Loki, Elasticsearch |
| Metrics | How many, how fast, how many errors? | Prometheus, Grafana |
| Traces | Which service took how long for this click? | OpenTelemetry, with Tempo or Jaeger |

::: cells | A trace of one click. Each column is 100 ms. The gateway waits for Orders, and Orders waits for Payment. So look at Payment first.
Gateway = 1 2 3 4 5 6
Orders = . 2 3 4 5 .
Payment = . . 3* 4* 5* .
:::

- Each request gets a number at the entrance, and every service passes it on. The usual header is `traceparent`.
- Write this number into each line of the log.
- Measure for each neighbour: how many calls, how many errors, how many timeouts, how slow the slowest are, and whether the circuit breaker is open.

## Safe between services

- The inner network is not a safe place. Services show each other who they are, with certificates on both sides (mTLS) or with tokens.
- Each service gets only the rights that it needs, also in the database.
- Pass on who the person is, and check it again where the data is.
- Passwords come from a safe place, such as Vault or the secrets of your cloud, never from the code.

## Test them

| Test | Shows |
| One class | The rules are right |
| One service with a real database and false neighbours | It works alone. Most of your tests are here or one line above |
| Contract | The neighbour still sends what I need. Tools: Pact, Spring Cloud Contract |
| Some ways through everything | The most important thing works, such as buying. Only a few, because they are slow and break easily |
| Switch something off on purpose | The others go on working |

## Go live

::: flow | Each service has its own way to the customers.
a 0,0 box Commit
b 1,0 box Tests
c 2,0 box Image
d 3,0 strong 5 % of the callers
e 4,0 box Everybody
f 3,1 soft Back
a > b
b > c
c > d
d > e : good
d ..> f : errors
:::

~ Rolling :: New copies replace old ones, a few at a time. Both versions run for a while, so they must fit together
~ Blue-green :: The new version stands complete beside the old one. Then you switch, and you can switch back at once
~ Canary :: First only a few callers get the new version. If the numbers are good, more follow

A change that breaks something goes in three steps: first add the new beside the old, then move all callers, and at the end remove the old. This is true for APIs, events and tables.

## Typical mistakes

| Mistake | Better |
| Cut before anybody knows the business | First one program with clear parts |
| Very many very small services | A service is a task, not a class |
| A common database | One owner for each table |
| Calls in long chains | Events, or a small copy of the data |
| A library with common business classes | Each service has its own. Share only technical things |
| No timeouts | One for each call |
| Everybody tries again | Only one place does |
| Logs on six computers | All in one place, with the number of the request |

## Questions in interviews

~ What is a microservice? :: A program for one task of the business, with its own data, which can go live alone
~ When not? :: With one small team, a new product, or without automatic tests and releases
~ How do you find the borders? :: By tasks of the business and by what changes together, not by layers
~ Why no common database? :: Then a change of one table can break others, and nobody can go live alone any more
~ Gateway or load balancer? :: The gateway chooses the service by path and token. The load balancer chooses one of several equal copies
~ What does a circuit breaker do? :: After many failures it stops the calls for a while. So nobody waits in vain, and the other side can recover
~ What is a saga? :: A change over several services, step by step. If one step fails, the earlier ones are undone by new actions
~ What is the outbox for? :: Data and event are written in one transaction, so no event is lost
~ Why can an event come twice? :: The sender may crash after sending and before it notes this. So the receiver must notice repeats
~ What does eventually consistent mean? :: For a short time, the services know different things. After a while, they all agree
