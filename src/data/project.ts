import { code, heading, list, note, steps, text } from "./blocks";
import type { Block } from "./types";

export interface ProjectStep {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  body: Block[];
  /** What the learner should see before moving on. */
  done: string;
  /** Lessons that explain the ideas behind this step, as `track/slug`. */
  lessons: string[];
}

/*
 * A code label that is a file path means "this is the whole file now".
 * "pom.xml, inside <dependencies>" and "schema.sql, add at the end" mean what they say.
 * The steps were built and run in this order, so keep the labels when you edit.
 */
export const projectSteps: ProjectStep[] = [
  {
    slug: "a-service-that-starts",
    title: "A service that starts",
    summary: "Create an empty Spring Boot project, start it, and ask it whether it is well.",
    minutes: 30,
    lessons: ["java/from-source-to-running-code", "spring-boot/beans-and-injection"],
    body: [
      text("We start small. At the end of this step you have an application that does nothing useful yet, but it starts, and you can prove it."),
      heading("What you need"),
      list("Java 25. Check it with `java -version`.", "An editor. IntelliJ IDEA Community and Visual Studio Code are both free.", "Docker Desktop, from step 3 on.", "A terminal. On Windows use Git Bash, so that the commands here work as they are written."),
      heading("Create the project"),
      steps("Open start.spring.io in your browser.", "Choose Maven, Java, and the newest Spring Boot 4 version that has no label such as SNAPSHOT or M1.", "Set the group to `com.example` and the artifact to `orders`. Choose Java 25.", "Download the file, unpack it, and open the folder in your editor."),
      text("The site gives you a `pom.xml`, which lists the libraries your project uses. Replace its content with this, so that we all start from the same place."),
      code("pom.xml", `
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>

  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.1</version>
    <relativePath/>
  </parent>

  <groupId>com.example</groupId>
  <artifactId>orders</artifactId>
  <version>0.0.1-SNAPSHOT</version>

  <properties>
    <java.version>25</java.version>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-actuator</artifactId>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>`),
      text("Three libraries are enough for now. The first answers web requests, the second checks input, and the third reports the health of the application. Delete the generated test class in `src/test/java`. We will write a better one in step 8."),
      code("src/main/java/com/example/orders/OrdersApplication.java", `
package com.example.orders;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class OrdersApplication {

    public static void main(String[] args) {
        SpringApplication.run(OrdersApplication.class, args);
    }
}`),
      heading("Start it"),
      code("In one terminal", `
./mvnw spring-boot:run`),
      code("In a second terminal", `
curl http://localhost:8080/actuator/health`),
      note("Is port 8080 already in use? Add `server.port=8081` to `src/main/resources/application.properties`, and use 8081 in all later commands."),
      heading("Save your work"),
      text("Make a first commit now, and one after every step. If something breaks later, you can always go back to a version that worked."),
      code("In the project folder", `
git init
git add .
git commit -m "Start the order service"`),
    ],
    done: "The health address answers with `UP`.",
  },
  {
    slug: "accept-an-order",
    title: "Accept an order",
    summary: "Write the first endpoint, and refuse orders that make no sense.",
    minutes: 40,
    lessons: ["spring-boot/the-life-of-a-request", "secure-coding/never-trust-input"],
    body: [
      text("Now the service gets a job. It should accept an order as JSON and answer with the order it has stored. We keep the orders in memory for now. That is wrong for real life, but it lets us look at one thing at a time."),
      heading("What comes in and what goes out"),
      text("We describe both as records. The rules for the input stand right next to the fields."),
      code("src/main/java/com/example/orders/NewOrder.java", `
package com.example.orders;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

/** What a customer sends. */
record NewOrder(@NotBlank String productId, @Min(1) @Max(20) int quantity) {
}`),
      code("src/main/java/com/example/orders/OrderView.java", `
package com.example.orders;

import java.time.Instant;

/** What we answer. */
record OrderView(long id, String productId, int quantity, String status, Instant placedAt) {
}`),
      text("Why two types? The customer must not be able to choose the id or the status. If the input type does not have these fields, nobody can send them."),
      heading("The controller"),
      code("src/main/java/com/example/orders/OrderController.java", `
package com.example.orders;

import java.net.URI;
import java.time.Instant;
import java.util.Collection;
import java.util.Map;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.atomic.AtomicLong;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/orders")
class OrderController {

    private final Map<Long, OrderView> orders = new ConcurrentSkipListMap<>();
    private final AtomicLong lastId = new AtomicLong();

    @PostMapping
    ResponseEntity<OrderView> place(@Valid @RequestBody NewOrder order) {
        long id = lastId.incrementAndGet();
        OrderView view = new OrderView(id, order.productId(), order.quantity(), "PLACED", Instant.now());
        orders.put(id, view);
        return ResponseEntity.created(URI.create("/orders/" + id)).body(view);
    }

    @GetMapping
    Collection<OrderView> all() {
        return orders.values();
    }
}`),
      text("Many requests can arrive at the same moment, each on its own thread. That is why we use a map and a counter that are made for this."),
      heading("Try it"),
      code("Restart the application, then", `
curl -i -X POST http://localhost:8080/orders \\
  -H "Content-Type: application/json" \\
  -d '{"productId": "P-17", "quantity": 2}'

curl http://localhost:8080/orders

curl -i -X POST http://localhost:8080/orders \\
  -H "Content-Type: application/json" \\
  -d '{"productId": "P-17", "quantity": 0}'`),
      text("Now stop the application, start it again, and ask for all orders. The list is empty. That is the problem we solve next."),
    ],
    done: "The first order is answered with 201 and a `Location` header, and the order with quantity 0 with 400.",
  },
  {
    slug: "save-orders-in-a-database",
    title: "Save orders in a database",
    summary: "Start PostgreSQL with Docker, create a table, and let orders survive a restart.",
    minutes: 60,
    lessons: ["spring-boot/working-with-spring-data-jpa", "docker/a-system-with-compose", "spring-boot/transactions-that-actually-roll-back"],
    body: [
      text("PostgreSQL will keep the orders. You do not need to install it. Docker runs it for you, described in one file in the project folder."),
      code("compose.yaml", `
services:
  db:
    image: postgres:18
    environment:
      POSTGRES_DB: orders
      POSTGRES_USER: orders
      POSTGRES_PASSWORD: local-only
    ports:
      - "5432:5432"
    volumes:
      - orders-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U orders -d orders"]
      interval: 5s
      retries: 10

volumes:
  orders-data:`),
      code("Start the database", `
docker compose up -d
docker compose ps`),
      heading("Connect the application"),
      code("pom.xml, inside <dependencies>", `
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>org.postgresql</groupId>
      <artifactId>postgresql</artifactId>
      <scope>runtime</scope>
    </dependency>`),
      code("src/main/resources/application.properties", `
spring.application.name=orders

spring.datasource.url=jdbc:postgresql://localhost:5432/orders
spring.datasource.username=orders
spring.datasource.password=local-only

# schema.sql creates the tables, and Hibernate only checks that they fit.
spring.sql.init.mode=always
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false`),
      code("src/main/resources/schema.sql", `
create table if not exists orders (
  id          bigint generated always as identity primary key,
  product_id  varchar(50)              not null,
  quantity    integer                  not null check (quantity between 1 and 20),
  status      varchar(20)              not null,
  placed_at   timestamp with time zone not null
);`),
      text("The rule for the quantity appears again here. This is on purpose. The database is the last line of defence, and it also protects the data from scripts and other programs."),
      note("`schema.sql` is fine for learning. In a team, use Flyway or Liquibase, which record every change to the tables and apply each one once."),
      heading("From table to object"),
      code("src/main/java/com/example/orders/Order.java", `
package com.example.orders;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "orders")
class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String productId;
    private int quantity;
    private String status;
    private Instant placedAt;

    protected Order() {
        // Hibernate needs this one.
    }

    Order(NewOrder request) {
        this.productId = request.productId();
        this.quantity = request.quantity();
        this.status = "PLACED";
        this.placedAt = Instant.now();
    }

    Long getId() {
        return id;
    }

    OrderView toView() {
        return new OrderView(id, productId, quantity, status, placedAt);
    }
}`),
      code("src/main/java/com/example/orders/OrderRepository.java", `
package com.example.orders;

import org.springframework.data.jpa.repository.JpaRepository;

interface OrderRepository extends JpaRepository<Order, Long> {
}`),
      heading("A place for the rules"),
      text("The controller should only deal with web things. What happens when somebody orders belongs in a service."),
      code("src/main/java/com/example/orders/OrderService.java", `
package com.example.orders;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class OrderService {

    private final OrderRepository orders;

    OrderService(OrderRepository orders) {
        this.orders = orders;
    }

    @Transactional
    OrderView place(NewOrder request) {
        return orders.save(new Order(request)).toView();
    }

    @Transactional(readOnly = true)
    List<OrderView> latest() {
        PageRequest firstPage = PageRequest.of(0, 20, Sort.by("id").descending());
        return orders.findAll(firstPage).map(Order::toView).getContent();
    }
}`),
      code("src/main/java/com/example/orders/OrderController.java", `
package com.example.orders;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/orders")
class OrderController {

    private final OrderService orders;

    OrderController(OrderService orders) {
        this.orders = orders;
    }

    @PostMapping
    ResponseEntity<OrderView> place(@Valid @RequestBody NewOrder order) {
        OrderView view = orders.place(order);
        return ResponseEntity.created(URI.create("/orders/" + view.id())).body(view);
    }

    @GetMapping
    List<OrderView> latest() {
        return orders.latest();
    }
}`),
      text("`latest` returns twenty orders at most. An endpoint that returns \"everything\" works well in the first week and brings the service down in the second year."),
      heading("Look into the table"),
      code("Ask the database directly", `
docker compose exec db psql -U orders -d orders -c "select * from orders"`),
    ],
    done: "You place an order, restart the application, and the order is still there.",
  },
  {
    slug: "refuse-double-orders",
    title: "Refuse double orders and explain errors",
    summary: "Make it safe to send the same order twice, and give clear answers when something is wrong.",
    minutes: 45,
    lessons: ["microservices/changing-an-api-safely", "microservices/timeouts-retries-and-breakers"],
    body: [
      text("A customer clicks \"Order\". The order is saved, but the answer gets lost on a train without signal. The app sends the order again. Without protection, two parcels arrive."),
      text("The solution is a key that the app creates once per order and sends every time. If we already know the key, we answer with the order we have. This is called idempotency: doing it twice has the same effect as doing it once."),
      heading("Remember the key"),
      code("src/main/resources/schema.sql", `
create table if not exists orders (
  id              bigint generated always as identity primary key,
  idempotency_key uuid                     not null unique,
  product_id      varchar(50)              not null,
  quantity        integer                  not null check (quantity between 1 and 20),
  status          varchar(20)              not null,
  placed_at       timestamp with time zone not null
);`),
      text("`create table if not exists` does not change a table that is already there. Our data is only for practice, so remove the database and start a new one."),
      code("Start again with an empty database", `
docker compose down -v
docker compose up -d`),
      code("src/main/java/com/example/orders/Order.java", `
package com.example.orders;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "orders")
class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private UUID idempotencyKey;
    private String productId;
    private int quantity;
    private String status;
    private Instant placedAt;

    protected Order() {
        // Hibernate needs this one.
    }

    Order(NewOrder request, UUID idempotencyKey) {
        this.idempotencyKey = idempotencyKey;
        this.productId = request.productId();
        this.quantity = request.quantity();
        this.status = "PLACED";
        this.placedAt = Instant.now();
    }

    Long getId() {
        return id;
    }

    OrderView toView() {
        return new OrderView(id, productId, quantity, status, placedAt);
    }
}`),
      code("src/main/java/com/example/orders/OrderRepository.java", `
package com.example.orders;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByIdempotencyKey(UUID key);
}`),
      code("src/main/java/com/example/orders/OrderService.java", `
package com.example.orders;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class OrderService {

    private final OrderRepository orders;

    OrderService(OrderRepository orders) {
        this.orders = orders;
    }

    @Transactional
    OrderView place(NewOrder request, UUID key) {
        Optional<Order> known = orders.findByIdempotencyKey(key);
        if (known.isPresent()) {
            return known.get().toView();
        }
        return orders.save(new Order(request, key)).toView();
    }

    @Transactional(readOnly = true)
    Optional<OrderView> find(long id) {
        return orders.findById(id).map(Order::toView);
    }

    @Transactional(readOnly = true)
    List<OrderView> latest() {
        PageRequest firstPage = PageRequest.of(0, 20, Sort.by("id").descending());
        return orders.findAll(firstPage).map(Order::toView).getContent();
    }
}`),
      text("What if both copies of the request arrive at the same moment? Both look, and neither finds anything. Then the `unique` rule in the table decides: one is saved, the other fails. We turn that failure into a clear answer below."),
      code("src/main/java/com/example/orders/OrderController.java", `
package com.example.orders;

import java.net.URI;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/orders")
class OrderController {

    private final OrderService orders;

    OrderController(OrderService orders) {
        this.orders = orders;
    }

    @PostMapping
    ResponseEntity<OrderView> place(@Valid @RequestBody NewOrder order,
                                    @RequestHeader("Idempotency-Key") UUID key) {
        OrderView view = orders.place(order, key);
        return ResponseEntity.created(URI.create("/orders/" + view.id())).body(view);
    }

    @GetMapping("/{id}")
    ResponseEntity<OrderView> one(@PathVariable long id) {
        return ResponseEntity.of(orders.find(id));
    }

    @GetMapping
    List<OrderView> latest() {
        return orders.latest();
    }
}`),
      heading("Errors that help"),
      text("\"Bad request\" alone does not tell anybody what to change. This class catches errors from all controllers and answers with a standard JSON form, called problem details."),
      code("src/main/java/com/example/orders/ApiErrors.java", `
package com.example.orders;

import java.util.Map;
import java.util.TreeMap;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
class ApiErrors {

    @ExceptionHandler
    ProblemDetail invalidInput(MethodArgumentNotValidException error) {
        Map<String, String> fields = new TreeMap<>();
        for (FieldError field : error.getBindingResult().getFieldErrors()) {
            fields.put(field.getField(), field.getDefaultMessage());
        }
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Some fields are not valid.");
        problem.setProperty("fields", fields);
        return problem;
    }

    @ExceptionHandler
    ProblemDetail conflict(DataIntegrityViolationException error) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "This order is being saved already. Ask for it again in a moment.");
    }
}`),
      code("Send the same order twice, then a wrong one", `
KEY=7f1c9a52-3b1e-4c55-9d0e-1a2b3c4d5e6f

curl -X POST http://localhost:8080/orders -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $KEY" -d '{"productId": "P-17", "quantity": 2}'

curl -X POST http://localhost:8080/orders -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $KEY" -d '{"productId": "P-17", "quantity": 2}'

curl -X POST http://localhost:8080/orders -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $KEY" -d '{"productId": "", "quantity": 99}'`),
    ],
    done: "Both orders with the same key get the same id, and the wrong one names both fields that need a change.",
  },
  {
    slug: "write-down-the-event",
    title: "Write down what happened",
    summary: "Save an event together with the order, so that nothing gets lost on the way to other systems.",
    minutes: 40,
    lessons: ["microservices/changing-data-across-services", "spring-boot/transactions-that-actually-roll-back"],
    body: [
      text("Soon other parts of the shop will want to know about new orders: the warehouse, the emails, the statistics. We will tell them through Kafka."),
      text("It is tempting to save the order and then send the message. But the application can crash between the two. The customer then has an order that nobody packs. The other way round is just as bad."),
      text("So we write the message into the same database, in the same transaction. Either both are saved or neither is. A separate job sends the message later. The table is called an outbox, like the tray on a desk where letters wait for the post."),
      code("src/main/resources/schema.sql, add at the end", `
create table if not exists outbox (
  id         bigint generated always as identity primary key,
  order_id   bigint                   not null,
  payload    varchar(4000)            not null,
  created_at timestamp with time zone not null,
  sent_at    timestamp with time zone
);`),
      code("src/main/java/com/example/orders/OrderPlaced.java", `
package com.example.orders;

/** The event that other parts of the shop will read. */
record OrderPlaced(long orderId, String productId, int quantity) {
}`),
      code("src/main/java/com/example/orders/OutboxMessage.java", `
package com.example.orders;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "outbox")
class OutboxMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long orderId;
    private String payload;
    private Instant createdAt;
    private Instant sentAt;

    protected OutboxMessage() {
        // Hibernate needs this one.
    }

    OutboxMessage(long orderId, String payload) {
        this.orderId = orderId;
        this.payload = payload;
        this.createdAt = Instant.now();
    }

    Long getOrderId() {
        return orderId;
    }

    String getPayload() {
        return payload;
    }

    void markSent() {
        this.sentAt = Instant.now();
    }
}`),
      code("src/main/java/com/example/orders/OutboxRepository.java", `
package com.example.orders;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

interface OutboxRepository extends JpaRepository<OutboxMessage, Long> {

    /** The oldest messages that still have to be sent. */
    List<OutboxMessage> findTop50BySentAtIsNullOrderById();
}`),
      text("Spring Data reads the name of that method and writes the query for you: the first 50, where `sent_at` is empty, sorted by id."),
      code("src/main/java/com/example/orders/OrderService.java", `
package com.example.orders;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
class OrderService {

    private final OrderRepository orders;
    private final OutboxRepository outbox;
    private final JsonMapper json;

    OrderService(OrderRepository orders, OutboxRepository outbox, JsonMapper json) {
        this.orders = orders;
        this.outbox = outbox;
        this.json = json;
    }

    /** Saves the order and its event together, or neither of them. */
    @Transactional
    OrderView place(NewOrder request, UUID key) {
        Optional<Order> known = orders.findByIdempotencyKey(key);
        if (known.isPresent()) {
            return known.get().toView();
        }
        OrderView order = orders.save(new Order(request, key)).toView();
        OrderPlaced event = new OrderPlaced(order.id(), order.productId(), order.quantity());
        outbox.save(new OutboxMessage(order.id(), json.writeValueAsString(event)));
        return order;
    }

    @Transactional(readOnly = true)
    Optional<OrderView> find(long id) {
        return orders.findById(id).map(Order::toView);
    }

    @Transactional(readOnly = true)
    List<OrderView> latest() {
        PageRequest firstPage = PageRequest.of(0, 20, Sort.by("id").descending());
        return orders.findAll(firstPage).map(Order::toView).getContent();
    }
}`),
      code("Place an order with a new key, then look at the outbox", `
curl -X POST http://localhost:8080/orders -H "Content-Type: application/json" \\
  -H "Idempotency-Key: 0c4d1f7e-8a11-4b59-a3c6-2f5e7d9b1a01" \\
  -d '{"productId": "P-17", "quantity": 1}'

docker compose exec db psql -U orders -d orders -c "select id, payload, sent_at from outbox"`),
      heading("Try to break it"),
      text("Add `throw new IllegalStateException(\"test\");` just before `return order;` and place another order. You get an error, and neither table has a new row. Then remove the line again."),
    ],
    done: "Every new order has one row in `outbox`, with an empty `sent_at`.",
  },
  {
    slug: "send-it-to-kafka",
    title: "Send it to Kafka",
    summary: "Start Kafka, and let a small job carry the waiting messages to a topic.",
    minutes: 45,
    lessons: ["kafka/logs-partitions-and-keys", "kafka/producing-without-losing-records", "kafka/kafka-in-a-spring-boot-service"],
    body: [
      text("Kafka joins the database in the Compose file. It needs more settings than PostgreSQL, because it has to tell its clients under which address they can reach it."),
      code("compose.yaml", `
services:
  db:
    image: postgres:18
    environment:
      POSTGRES_DB: orders
      POSTGRES_USER: orders
      POSTGRES_PASSWORD: local-only
    ports:
      - "5432:5432"
    volumes:
      - orders-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U orders -d orders"]
      interval: 5s
      retries: 10

  kafka:
    image: apache/kafka:latest
    ports:
      - "9092:9092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: CONTROLLER://:29093,LAPTOP://:9092,CONTAINERS://:19092
      KAFKA_ADVERTISED_LISTENERS: LAPTOP://localhost:9092,CONTAINERS://kafka:19092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,LAPTOP:PLAINTEXT,CONTAINERS:PLAINTEXT
      KAFKA_INTER_BROKER_LISTENER_NAME: CONTAINERS
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@localhost:29093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1

volumes:
  orders-data:`),
      text("There are two addresses. Programs on your laptop use `localhost:9092`. Containers use `kafka:19092`, and we will need that in step 9. The last three settings say that one copy of the data is enough, because there is only one Kafka."),
      note("`latest` keeps this example working for a long time. In a real project, write down an exact version."),
      heading("Connect the application"),
      code("pom.xml, inside <dependencies>", `
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-kafka</artifactId>
    </dependency>`),
      code("src/main/resources/application.properties, add at the end", `

spring.kafka.bootstrap-servers=localhost:9092
# A new reader starts with the oldest event, not with the next one.
spring.kafka.consumer.auto-offset-reset=earliest`),
      code("src/main/java/com/example/orders/MessagingConfig.java", `
package com.example.orders;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@EnableScheduling
class MessagingConfig {

    static final String ORDERS_TOPIC = "orders";

    /** Spring creates the topic when the application starts, if it is not there yet. */
    @Bean
    NewTopic ordersTopic() {
        return TopicBuilder.name(ORDERS_TOPIC).partitions(3).replicas(1).build();
    }
}`),
      heading("The postman"),
      code("src/main/java/com/example/orders/OutboxSender.java", `
package com.example.orders;

import java.util.concurrent.TimeUnit;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
class OutboxSender {

    private final OutboxRepository outbox;
    private final KafkaTemplate<String, String> kafka;

    OutboxSender(OutboxRepository outbox, KafkaTemplate<String, String> kafka) {
        this.outbox = outbox;
        this.kafka = kafka;
    }

    /** Runs again one second after the last run has finished. */
    @Scheduled(fixedDelay = 1000)
    void sendWaiting() throws Exception {
        for (OutboxMessage message : outbox.findTop50BySentAtIsNullOrderById()) {
            String key = message.getOrderId().toString();
            kafka.send(MessagingConfig.ORDERS_TOPIC, key, message.getPayload()).get(10, TimeUnit.SECONDS);
            message.markSent();
            outbox.save(message);
        }
    }
}`),
      list("`get` waits until Kafka has confirmed the message. Only then is it marked as sent.", "If Kafka does not answer, the method ends with an error. The message stays in the table, and the next run tries again.", "The order number is the key. All events about one order go to the same partition and keep their order."),
      text("Can a message be sent twice? Yes. The application could crash after Kafka has confirmed, but before the row is marked. We accept this, because losing a message would be worse. The reader in the next step will deal with it."),
      code("Start Kafka, restart the application, place an order, and read the topic", `
docker compose up -d

docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh \\
  --bootstrap-server localhost:9092 --topic orders --from-beginning`),
      heading("Try to break it"),
      text("Run `docker compose stop kafka` and place an order. It works, because the customer does not depend on Kafka. Then run `docker compose start kafka` and watch the message arrive."),
    ],
    done: "Your orders appear in the console consumer, and `sent_at` is filled in the outbox.",
  },
  {
    slug: "react-to-the-event",
    title: "React to the event",
    summary: "Write a reader that thanks the customer exactly once, even if the event arrives twice.",
    minutes: 40,
    lessons: ["kafka/consumer-groups-and-offsets", "kafka/when-a-record-keeps-failing"],
    body: [
      text("Now somebody listens. The mailer reads each new order and thanks the customer. A real mail server would only distract us here, so it writes a line to the log."),
      text("In a big shop this would be a service of its own. We put it into the same project to keep things simple. It only uses the event, never the tables of the order part, so you could move it out later."),
      heading("Remember what is done"),
      code("src/main/resources/schema.sql, add at the end", `
create table if not exists sent_mails (
  order_id bigint                   primary key,
  sent_at  timestamp with time zone not null
);`),
      code("src/main/java/com/example/orders/SentMail.java", `
package com.example.orders;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "sent_mails")
class SentMail {

    @Id
    private Long orderId;
    private Instant sentAt;

    protected SentMail() {
        // Hibernate needs this one.
    }

    SentMail(long orderId) {
        this.orderId = orderId;
        this.sentAt = Instant.now();
    }
}`),
      code("src/main/java/com/example/orders/SentMailRepository.java", `
package com.example.orders;

import org.springframework.data.jpa.repository.JpaRepository;

interface SentMailRepository extends JpaRepository<SentMail, Long> {
}`),
      heading("The reader"),
      code("src/main/java/com/example/orders/OrderMailer.java", `
package com.example.orders;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Component
class OrderMailer {

    private static final Logger log = LoggerFactory.getLogger(OrderMailer.class);

    private final SentMailRepository sentMails;
    private final JsonMapper json;

    OrderMailer(SentMailRepository sentMails, JsonMapper json) {
        this.sentMails = sentMails;
        this.json = json;
    }

    @KafkaListener(topics = MessagingConfig.ORDERS_TOPIC, groupId = "mailer")
    @Transactional
    public void on(String payload) {
        OrderPlaced event = json.readValue(payload, OrderPlaced.class);
        if (sentMails.existsById(event.orderId())) {
            log.info("Order {} was already handled", event.orderId());
            return;
        }
        sentMails.save(new SentMail(event.orderId()));
        log.info("Mail sent: thank you for order {}", event.orderId());
    }
}`),
      text("With a real mail server, one gap remains: the mail could go out, and then saving could fail. The customer would get a second mail. For a thank-you that is fine. For a payment, you would pass the order number to the payment provider as its idempotency key."),
      heading("Send one event twice"),
      code("Tell the outbox that a message was never sent", `
docker compose exec db psql -U orders -d orders \\
  -c "update outbox set sent_at = null where id = 1"`),
      text("Within a second, the event goes to Kafka again. Your log says that the order was already handled."),
      heading("When an event is broken"),
      text("If the method fails, Spring tries the same event again, up to ten times in total. Then it logs the error and moves on. For events you cannot afford to lose, add a dead letter topic. The lesson about failing records shows how."),
    ],
    done: "Each order gives one line with \"Mail sent\", and a repeated event gives \"already handled\".",
  },
  {
    slug: "test-the-whole-journey",
    title: "Test the whole journey",
    summary: "Let one command prove that orders are saved, sent and handled once.",
    minutes: 45,
    lessons: ["spring-boot/testing-at-the-right-level", "ci-cd/a-pipeline-from-git"],
    body: [
      text("So far, you have checked everything by hand. Nobody does that before every small change. A test does, in under a minute."),
      text("This test starts the whole application, with a small database in memory and a small Kafka inside the test. It needs no Docker, so it runs on every machine."),
      code("pom.xml, inside <dependencies>", `
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc-test</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-kafka-test</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>com.h2database</groupId>
      <artifactId>h2</artifactId>
      <scope>test</scope>
    </dependency>`),
      code("src/test/resources/application-test.properties", `
spring.datasource.url=jdbc:h2:mem:orders;MODE=PostgreSQL;DB_CLOSE_DELAY=-1
spring.datasource.username=sa
spring.datasource.password=`),
      code("src/test/java/com/example/orders/OrderJourneyTest.java", `
package com.example.orders;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import java.time.Duration;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.test.context.EmbeddedKafka;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@EmbeddedKafka(partitions = 3, topics = "orders", bootstrapServersProperty = "spring.kafka.bootstrap-servers")
class OrderJourneyTest {

    @Autowired MockMvcTester http;
    @Autowired OrderRepository orders;
    @Autowired OutboxRepository outbox;
    @Autowired SentMailRepository sentMails;
    @Autowired KafkaTemplate<String, String> kafka;

    @Test
    void anOrderIsSavedSentAndHandledOnce() {
        long mailsBefore = sentMails.count();
        assertThat(place(UUID.randomUUID(), "P-17", 2)).hasStatus(HttpStatus.CREATED);

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() -> {
            assertThat(outbox.findTop50BySentAtIsNullOrderById()).isEmpty();
            assertThat(sentMails.count()).isEqualTo(mailsBefore + 1);
        });
    }

    @Test
    void theSameKeyGivesTheSameOrder() {
        UUID key = UUID.randomUUID();
        MvcTestResult first = place(key, "P-20", 1);
        long after = orders.count();
        MvcTestResult second = place(key, "P-20", 1);

        assertThat(second).hasStatus(HttpStatus.CREATED);
        assertThat(second.getResponse().getHeader("Location")).isEqualTo(first.getResponse().getHeader("Location"));
        assertThat(orders.count()).isEqualTo(after);
    }

    @Test
    void aWrongOrderIsRefusedWithAReason() {
        long before = orders.count();

        assertThat(place(UUID.randomUUID(), "", 99)).hasStatus(HttpStatus.BAD_REQUEST)
            .bodyJson().extractingPath("$.fields").asMap().containsOnlyKeys("productId", "quantity");
        assertThat(orders.count()).isEqualTo(before);
    }

    @Test
    void aRepeatedEventIsHandledOnce() {
        String event = """
            {"orderId": 900001, "productId": "P-17", "quantity": 1}""";
        kafka.send("orders", "900001", event);
        kafka.send("orders", "900001", event);
        kafka.send("orders", "900001", event.replace("900001", "900002"));

        await().atMost(Duration.ofSeconds(20)).until(() -> sentMails.existsById(900002L));
        assertThat(sentMails.existsById(900001L)).isTrue();
    }

    private MvcTestResult place(UUID key, String productId, int quantity) {
        return http.post().uri("/orders")
            .header("Idempotency-Key", key.toString())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"productId": "%s", "quantity": %d}""".formatted(productId, quantity))
            .exchange();
    }
}`),
      code("Run the tests", `
./mvnw test`),
      text("In the last test, the third event has the same key as the other two. It lands in the same partition, behind them. When it has been handled, we know that the two before it have been too."),
      heading("Does the test catch mistakes?"),
      text("A test that never fails proves nothing. Remove the line `outbox.save(new OutboxMessage(...))` from the service and run the tests again. One of them must turn red. Then put the line back."),
      note("H2 only behaves like PostgreSQL to a degree. In a team, use Testcontainers, which starts a real PostgreSQL for the test."),
    ],
    done: "`./mvnw test` ends with `BUILD SUCCESS` and four tests.",
  },
  {
    slug: "put-it-in-a-container",
    title: "Put it in a container",
    summary: "Build an image, and start the whole system with one command.",
    minutes: 40,
    lessons: ["docker/a-good-dockerfile", "docker/how-containers-reach-each-other"],
    body: [
      text("Your service runs on your machine. With an image, it runs the same way on any other. The file has two parts: the first unpacks the jar, and the second contains only what is needed to run it."),
      code("Dockerfile", `
FROM eclipse-temurin:25-jre AS builder
WORKDIR /builder
COPY target/*.jar application.jar
RUN java -Djarmode=tools -jar application.jar extract --layers --destination extracted

FROM eclipse-temurin:25-jre
WORKDIR /application
RUN useradd --system --no-create-home app
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "application.jar"]`),
      code("compose.yaml, inside services", `
  orders:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/orders
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:19092
    depends_on:
      db:
        condition: service_healthy
      kafka:
        condition: service_started`),
      text("Inside the container, `localhost` is the container itself. That is why the addresses change to `db` and `kafka`. Spring reads the environment variables and prefers them to the file, so you do not change any code."),
      code("Stop the application in your terminal, then", `
./mvnw package
docker compose up -d --build
docker compose logs -f orders`),
      heading("If it does not start"),
      list("`docker compose ps -a` shows which container stopped.", "\"Port is already allocated\" means that your application is still running in the other terminal.", "\"Connection refused\" to `localhost` means that an environment variable is missing or misspelled."),
      text("Commit your work, and put it on GitHub if you like. A `README.md` with three lines is enough: what it does, how to start it, and one example request. It is the first thing that people look at when you apply for a job."),
    ],
    done: "`docker compose up` starts everything, and you can place an order without running Java yourself.",
  },
  {
    slug: "ask-your-data-and-go-further",
    title: "Ask your data, and go further",
    summary: "Answer questions with SQL, learn to talk about the project, and choose what to build next.",
    minutes: 40,
    lessons: ["sql/grouping-and-window-functions", "observability/logs-metrics-and-traces", "system-design/a-method-for-design-questions"],
    body: [
      text("Place about ten orders for different products. Then open a connection to the database and answer some questions that a shop owner might ask."),
      code("Open the database", `
docker compose exec db psql -U orders -d orders`),
      code("Which products sell best?", `
select product_id, count(*) as orders, sum(quantity) as pieces
from orders
group by product_id
order by pieces desc;`),
      code("How long do events wait before they are sent?", `
select max(sent_at - created_at) as longest, avg(sent_at - created_at) as average
from outbox
where sent_at is not null;`),
      code("Is there an order without a mail?", `
select o.id, o.placed_at
from orders o
left join sent_mails m on m.order_id = o.id
where m.order_id is null;`),
      text("The last query is worth more than it looks. In production, a query like this runs every few minutes and raises an alert when it finds something."),
      heading("Talk about it"),
      text("In an interview, somebody will ask you about a project. Practise answers to these questions aloud, in about a minute each."),
      list("What happens if Kafka is down when a customer orders?", "Why do you not send the message directly from `place`?", "What happens if a customer sends the same order twice at the same moment?", "How do you know that your tests would find a mistake?", "What would you change for a thousand orders per second?"),
      heading("What to build next"),
      list("Start two copies of the service. Both will send the same outbox rows. Prevent this with `for update skip locked`.", "Add a login, so that customers see only their own orders.", "Move the mailer into its own project. Only the topic connects the two.", "Add a workflow that runs the tests on every push.", "Count the unsent messages, and show the number as a metric."),
      note("Change something about the project that nobody told you to change. That is the part you will be able to talk about best."),
    ],
    done: "You can explain the way of an order through your system without looking at the code.",
  },
];
