For Spring Boot 4.2 and Java 25. The essentials come first, the advanced parts later. The imports are left out, because your editor adds them. Every class was compiled, and the shop in the examples was started and called.

## What Spring Boot does for you

| | Spring Framework alone | With Spring Boot |
| Settings | You write them | Sensible ones are already there |
| Web server | You install one | Tomcat is inside your program |
| Libraries | You find versions that fit together | A starter brings a tested set |
| Result | A file for a server | One JAR that you start with `java -jar` |

## Start a project

The page start.spring.io builds an empty project for you. This command does the same.

```bash Create a project
curl https://start.spring.io/starter.zip \
  -d type=maven-project -d language=java -d javaVersion=25 \
  -d dependencies=web,validation,data-jpa,postgresql,actuator \
  -d baseDir=shop -o shop.zip
unzip shop.zip
```

```bash Work with it (Maven, then Gradle)
./mvnw spring-boot:run          # start
./mvnw test                     # run the tests
./mvnw clean package            # build target/shop-1.0.jar
java -jar target/shop-1.0.jar

./gradlew bootRun
./gradlew test
./gradlew bootJar               # build/libs/shop-1.0.jar
```

```xml pom.xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.1</version>
    <relativePath/>
  </parent>
  <groupId>com.example</groupId>
  <artifactId>shop</artifactId>
  <version>1.0</version>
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
      <artifactId>spring-boot-starter-webmvc-test</artifactId>
      <scope>test</scope>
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
</project>
```

```groovy build.gradle, the same with Gradle
plugins {
    id 'java'
    id 'org.springframework.boot' version '4.2.1'
}

group = 'com.example'
version = '1.0'

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(25)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    implementation platform(org.springframework.boot.gradle.plugin.SpringBootPlugin.BOM_COORDINATES)
    implementation 'org.springframework.boot:spring-boot-starter-webmvc'
    testImplementation 'org.springframework.boot:spring-boot-starter-webmvc-test'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}

tasks.named('test') {
    useJUnitPlatform()
}
```

### Starters

Each name begins with `spring-boot-starter-`. You give no version, because Spring Boot knows it.

| Starter | Brings |
| `webmvc` | REST and web pages, Tomcat, JSON |
| `validation` | Checks such as `@NotBlank` |
| `data-jpa` | Tables as objects, with Hibernate |
| `jdbc` | Plain SQL |
| `security` | Login and permissions |
| `security-oauth2-resource-server` | Tokens (JWT) |
| `actuator` | Health and numbers for operations |
| `cache`, `data-redis` | Remembering results |
| `kafka`, `mail`, `websocket` | Messages, mail, live connections |
| `flyway` | Changes to the tables, in numbered files |
| `test` | JUnit, Mockito, AssertJ |
| `webmvc-test`, `data-jpa-test` | Tests of one layer |

> Up to Spring Boot 3, the web starter was called `spring-boot-starter-web`. The old name still works, but it is deprecated.

## Folders

```text A usual project
src/main/java/com/example/shop/
  ShopApplication.java        the start, above all other packages
  customer/
    Customer.java             entity: one row of a table
    CustomerRepository.java   reads and writes the table
    CustomerService.java      the rules of the business
    CustomerController.java   takes HTTP requests
    CustomerRequest.java      what a caller sends
  config/SecurityConfig.java
  error/ApiErrors.java

src/main/resources/
  application.properties      settings
  application-dev.properties  only for the profile dev
  db/migration/V1__create_customer.sql
  static/                     files that go out unchanged
  templates/                  pages for Thymeleaf

src/test/java/com/example/shop/
```

| Way | Folders | Good when |
| By topic, as above | `customer`, `order`, `payment` | The project grows. What changes together stands together |
| By layer | `controller`, `service`, `repository`, `entity`, `dto`, `mapper`, `exception`, `config` | The project is small. You often see it in courses |

::: flow | A request goes down through the layers, and the answer comes back up.
a 0,0 person Browser
b 1,0 box Controller
c 2,0 strong Service
d 3,0 box Repository
e 4,0 db Database
a > b : HTTP
b > c
c > d
d > e : SQL
:::

## The start

```java ShopApplication.java
@SpringBootApplication
public class ShopApplication {
    public static void main(String[] args) {
        SpringApplication.run(ShopApplication.class, args);
    }
}
```

`@SpringBootApplication` is three annotations in one:

| Annotation | Does |
| `@SpringBootConfiguration` | This class may define beans |
| `@EnableAutoConfiguration` | Look at the libraries and set up what fits |
| `@ComponentScan` | Find your classes in this package and below |

::: flow | What happens when you start the program. Your beans and the automatic ones are first found, and then created together.
a 0,0 start main
b 1,0 box Spring begins
c 2,0 box Read the settings
d 3,0 box Find your classes
e 3,1 box Add automatic settings
f 2,1 strong Create all beans
g 1,1 box Start Tomcat
h 0,1 end Ready
a > b
b > c
c > d
d > e
e > f
f > g
g > h
:::

> A class outside the package of `ShopApplication` is not found. This is the most common reason for "No qualifying bean".

## Beans and injection

A bean is an object that Spring creates and keeps for you. You do not write `new`. A class only says what it needs, and Spring hands it over. This is called dependency injection.

| Annotation | For |
| `@Component` | Any bean |
| `@Service` | Rules of the business |
| `@Repository` | Database. Its errors become Spring exceptions |
| `@Controller` | Web pages |
| `@RestController` | JSON: `@Controller` with `@ResponseBody` |
| `@Configuration` | A class with `@Bean` methods |

```java Through the constructor: use this one
interface Mailer {
    void send(String to, String text);
}

@Service
class WelcomeService {
    private final Mailer mailer;

    WelcomeService(Mailer mailer) {   // no @Autowired needed
        this.mailer = mailer;
    }

    void welcome(String email) {
        mailer.send(email, "Welcome to the shop");
    }
}
```

```java Two beans of the same type
@Component
@Primary                         // taken when nobody names one
class LogMailer implements Mailer {
    public void send(String to, String text) {
        System.out.println("Mail to " + to + ": " + text);
    }
}

@Component("quiet")
class QuietMailer implements Mailer {
    public void send(String to, String text) { }
}

@Service
class NewsService {
    private final Mailer mailer;

    NewsService(@Qualifier("quiet") Mailer mailer) {
        this.mailer = mailer;
    }
}
```

```java A bean from a class that is not yours
@Configuration
class ClockConfig {
    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
```

```java The other two ways
@Service
class ReportService {
    @Autowired                    // field: hard to test, avoid it
    private Clock clock;

    private Mailer mailer;

    @Autowired(required = false)  // setter: only for something optional
    void setMailer(Mailer mailer) {
        this.mailer = mailer;
    }
}
```

| Way | Easy to test | Field can be `final` | Use it |
| Constructor | yes | yes | always, if you can |
| Setter | partly | no | for optional things |
| Field | no | no | no |

### Life of a bean

`@Scope("prototype")` :: A new object each time. Without it, there is one for the whole program
`@PostConstruct` :: This method runs once, when the bean is ready
`@PreDestroy` :: This method runs before the program ends
`@Lazy` :: Create the bean only when somebody needs it

### Only under a condition

```java A feature that you can switch on
interface DiscountRule {
    int percent();
}

@Configuration
@ConditionalOnProperty(name = "shop.discounts", havingValue = "true")
class DiscountConfig {
    @Bean
    @ConditionalOnMissingBean      // your own bean wins
    DiscountRule discountRule() {
        return () -> 10;
    }
}
```

`@Profile("dev")` :: Only when this profile is active
`@ConditionalOnClass` :: Only when a library is there. This is how the automatic settings work
`java -jar shop.jar --debug` :: Prints which automatic settings were used, and why

## Settings

::: flow | The same setting can stand in several places. The one further left wins.
a 0,0 strong Command line
b 1,0 box Java system properties
c 2,0 box Environment
d 3,0 box Profile file
e 4,0 box application .properties
a > b : wins
b > c
c > d
d > e
:::

| Place | Example |
| Command line | `java -jar shop.jar --server.port=9000` |
| System property | `java -Dserver.port=9000 -jar shop.jar` |
| Environment | `SERVER_PORT=9000 java -jar shop.jar` |
| File next to the JAR | `config/application.properties` |
| File in the JAR | `src/main/resources/application.properties` |

> In the environment, write a name in capital letters, with `_` for each point, and without hyphens: `spring.jpa.show-sql` becomes `SPRING_JPA_SHOWSQL`.

```properties application.properties
spring.application.name=shop
server.port=8080

spring.datasource.url=jdbc:postgresql://localhost:5432/shop
spring.datasource.username=shop
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false

logging.level.com.example=DEBUG
```

```yaml application.yaml, the same as a tree
spring:
  application:
    name: shop
  datasource:
    url: jdbc:postgresql://localhost:5432/shop
    username: shop
    password: ${DB_PASSWORD}
  jpa:
    hibernate:
      ddl-auto: validate
    open-in-view: false
server:
  port: 8080
logging:
  level:
    com.example: DEBUG
```

`${DB_PASSWORD}` :: Taken from the environment. The program does not start without it
`${PORT:8080}` :: With a value for when it is missing

| `ddl-auto` | What Hibernate does with your tables |
| `none` | Nothing |
| `validate` | Compares, and stops if something does not fit. For production |
| `update` | Adds what is missing. Only for trying things out |
| `create-drop` | Creates all at the start, deletes all at the end. For tests |

### Read a setting in your code

```java Several together: the better way
@ConfigurationProperties(prefix = "shop")
record ShopProperties(
        @DefaultValue("Corner shop") String name,
        @DefaultValue("3") int maxRetries,
        @DefaultValue("2s") Duration timeout) {
}

@Configuration
@EnableConfigurationProperties(ShopProperties.class)
class ShopConfig {
}
```

```java One alone
@Component
class Banner {
    @Value("${shop.name:Corner shop}")
    private String name;

    String text() {
        return "Welcome to " + name;
    }
}
```

### Profiles

A profile is a set of settings for one place, such as your computer or production. `application-dev.properties` is read on top of `application.properties`.

`java -jar shop.jar --spring.profiles.active=dev` :: On the command line
`SPRING_PROFILES_ACTIVE=prod` :: In the environment
`spring.profiles.active=dev` :: In `application.properties`

```properties application-dev.properties
spring.datasource.url=jdbc:h2:mem:shop
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
```

```java A bean for one profile
@Configuration
@Profile("dev")
class DevConfig {
    @Bean
    CommandLineRunner sampleData(CustomerRepository customers) {
        return args -> customers.save(
            new Customer("Mina", "mina@example.com", 31));
    }
}
```

## REST

| Annotation | HTTP | For | Usual answer |
| `@GetMapping` | GET | Read | 200 |
| `@PostMapping` | POST | Create | 201 |
| `@PutMapping` | PUT | Replace all of it | 200 |
| `@PatchMapping` | PATCH | Change a part | 200 |
| `@DeleteMapping` | DELETE | Remove | 204 |

```java CustomerController.java
@RestController
@RequestMapping("/api/customers")
class CustomerController {
    private final CustomerService service;

    CustomerController(CustomerService service) {
        this.service = service;
    }

    @GetMapping
    PagedModel<CustomerResponse> list(
            @RequestParam(defaultValue = "") String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable wanted = PageRequest.of(page, Math.min(size, 100), Sort.by("name"));
        return new PagedModel<>(service.search(name, wanted));
    }

    @GetMapping("/{id}")
    CustomerResponse one(@PathVariable Long id) {
        return service.find(id);
    }

    @PostMapping
    ResponseEntity<CustomerResponse> create(@Valid @RequestBody CustomerRequest request) {
        CustomerResponse made = service.create(request);
        return ResponseEntity
            .created(URI.create("/api/customers/" + made.id()))
            .body(made);
    }

    @PutMapping("/{id}")
    CustomerResponse replace(@PathVariable Long id, @Valid @RequestBody CustomerRequest request) {
        return service.replace(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
```

```java CustomerService.java
@Service
class CustomerService {
    private final CustomerRepository customers;

    CustomerService(CustomerRepository customers) {
        this.customers = customers;
    }

    @Transactional(readOnly = true)
    public Page<CustomerResponse> search(String name, Pageable page) {
        return customers.findByNameContainingIgnoreCase(name, page)
            .map(CustomerResponse::of);
    }

    @Transactional(readOnly = true)
    public CustomerResponse find(Long id) {
        return CustomerResponse.of(load(id));
    }

    @Transactional
    public CustomerResponse create(CustomerRequest r) {
        Customer made = new Customer(r.name(), r.email(), r.age());
        return CustomerResponse.of(customers.save(made));
    }

    @Transactional
    public CustomerResponse replace(Long id, CustomerRequest r) {
        Customer customer = load(id);
        customer.change(r.name(), r.email(), r.age());
        return CustomerResponse.of(customer);   // saved at the end by itself
    }

    @Transactional
    public void delete(Long id) {
        customers.delete(load(id));
    }

    private Customer load(Long id) {
        return customers.findById(id)
            .orElseThrow(() -> new NotFoundException("No customer " + id));
    }
}
```

> Do not send the entity itself. A record for the request and one for the answer keep the table private, and you decide which fields a caller may set.

### Take data from the request

`@PathVariable Long id` :: From the path: `/customers/5`
`@RequestParam String name` :: From behind the `?`: `/customers?name=mina`
`@RequestParam(required = false) String name` :: May be missing, then it is `null`
`@RequestBody CustomerRequest request` :: The JSON of the body
`@RequestHeader("User-Agent") String agent` :: A header
`@CookieValue("theme") String theme` :: A cookie
`Pageable page` :: Reads `?page=0&size=20&sort=name,desc` by itself

### Send an answer

`ResponseEntity.ok(body)` :: 200
`ResponseEntity.created(uri).body(body)` :: 201 and where the new thing is
`ResponseEntity.noContent().build()` :: 204
`ResponseEntity.notFound().build()` :: 404
`ResponseEntity.of(optional)` :: 200 with the value, or 404 if it is empty
`@ResponseStatus(HttpStatus.CREATED)` :: A fixed status for the method

| Code | Means |
| 400 | The request is wrong, for example a field is missing |
| 401 | We do not know who you are |
| 403 | We know you, but you may not do this |
| 404 | It does not exist |
| 409 | It does not fit with what is there, such as an email that is taken |
| 500 | A mistake in the program |

### Call another service

```java With RestClient
record Rate(String currency, double value) { }

@Component
class RateClient {
    private final RestClient http = RestClient.create("https://rates.example.com");

    Rate rate(String currency) {
        return http.get().uri("/rates/{c}", currency)
            .retrieve()
            .body(Rate.class);
    }
}
```

```java With an interface, and no code
@HttpExchange("https://rates.example.com")
interface RateApi {
    @GetExchange("/rates/{currency}")
    Rate rate(@PathVariable String currency);
}

@Configuration
@ImportHttpServices(RateApi.class)
class RateConfig {
}
```

## Check what comes in

```java CustomerRequest.java and CustomerResponse.java
record CustomerRequest(
        @NotBlank(message = "Please give a name")
        @Size(max = 50)
        String name,

        @NotBlank @Email
        String email,

        @NotNull @Min(18)
        Integer age) {
}

record CustomerResponse(Long id, String name, String email, Integer age) {
    static CustomerResponse of(Customer c) {
        return new CustomerResponse(c.getId(), c.getName(), c.getEmail(), c.getAge());
    }
}
```

`@NotNull` :: Not `null`
`@NotEmpty` :: Not `null`, and at least one letter or element
`@NotBlank` :: A text with something other than spaces
`@Size(min = 2, max = 50)` :: Length of a text or list
`@Min(18)` and `@Max(100)` :: Smallest and largest number
`@Positive` :: More than 0
`@Email` :: Looks like an email address
`@Pattern(regexp = "[A-Z]{2}\\d+")` :: Fits a pattern
`@Past` and `@Future` :: A date
`@Valid` :: At a field: also check the object inside

> Without `@Valid` in the controller, nothing is checked. All of these except `@NotNull`, `@NotEmpty` and `@NotBlank` accept `null`.

## Errors

One class turns exceptions into answers, for all controllers. The format is the standard "problem detail".

```java ApiErrors.java
class NotFoundException extends RuntimeException {
    NotFoundException(String message) {
        super(message);
    }
}

@RestControllerAdvice
class ApiErrors {
    private static final Logger log = LoggerFactory.getLogger(ApiErrors.class);

    @ExceptionHandler
    ProblemDetail notFound(NotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail invalid(MethodArgumentNotValidException e) {
        Map<String, String> errors = new TreeMap<>();
        for (FieldError f : e.getBindingResult().getFieldErrors()) {
            errors.put(f.getField(), f.getDefaultMessage());
        }
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setProperty("errors", errors);
        return problem;
    }

    @ExceptionHandler
    ProblemDetail taken(DataIntegrityViolationException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "This already exists");
    }
}
```

```json The answer to a request without a name
{
  "status": 400,
  "title": "Bad Request",
  "errors": { "name": "Please give a name" }
}
```

> A handler for `Exception` itself also catches Spring's own errors, and a wrong address then becomes a 500. If you want one, let the class extend `ResponseEntityExceptionHandler`. Write the error to the log, and tell the caller nothing about it.

## Tables as objects

```java Customer.java
@Entity
@Table(name = "customers")
class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    private Integer age;

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;

    @Version
    private long version;

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Order> orders = new ArrayList<>();

    protected Customer() { }       // Hibernate needs it

    Customer(String name, String email, Integer age) {
        change(name, email, age);
    }

    void change(String name, String email, Integer age) {
        this.name = name;
        this.email = email;
        this.age = age;
    }

    void add(Order order) {        // sets both sides
        orders.add(order);
        order.setCustomer(this);
    }

    Long getId() { return id; }
    String getName() { return name; }
    String getEmail() { return email; }
    Integer getAge() { return age; }
    List<Order> getOrders() { return orders; }
}
```

```java Order.java and Product.java
@Entity
@Table(name = "orders")            // ORDER is a word of SQL
class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @ManyToMany
    @JoinTable(name = "order_products",
        joinColumns = @JoinColumn(name = "order_id"),
        inverseJoinColumns = @JoinColumn(name = "product_id"))
    private Set<Product> products = new HashSet<>();

    protected Order() { }

    Order(Set<Product> products) {
        this.products.addAll(products);
    }

    Long getId() { return id; }
    Set<Product> getProducts() { return products; }
    void setCustomer(Customer customer) { this.customer = customer; }
}

@Entity
class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private int stock;

    protected Product() { }

    Product(String title, int stock) {
        this.title = title;
        this.stock = stock;
    }

    Long getId() { return id; }
    String getTitle() { return title; }
    int getStock() { return stock; }

    void take(int count) {
        if (count > stock) throw new IllegalStateException("Only " + stock + " left");
        stock -= count;
    }
}
```

::: flow | The side with the foreign key owns the connection. The other side only says mappedBy.
a 0,0 box Customer
b 1,0 box Order
c 2,0 box Product
d 0,1 db customers
e 1,1 db orders: customer_id
f 2,1 db products
a > b : one to many
b > c : many to many
e ..> d
b ..> e
a ..> d
c ..> f
:::

| Connection | Annotation | Loaded |
| One to one | `@OneToOne` and `@JoinColumn` | at once |
| Many to one | `@ManyToOne` and `@JoinColumn` | at once |
| One to many | `@OneToMany(mappedBy = "...")` | when needed |
| Many to many | `@ManyToMany` and `@JoinTable` | when needed |

> Write `fetch = FetchType.LAZY` at `@ManyToOne` and `@OneToOne` too. Then nothing is read that you do not use.

| Key | How the number is made |
| `IDENTITY` | The database counts up. Simple |
| `SEQUENCE` | From a sequence. Faster when you insert many rows |
| `UUID` | A random value, not a number |
| `TABLE` | An extra table. Avoid it |
| `AUTO` | Hibernate decides |

### More for entities

`@Enumerated(EnumType.STRING)` :: Store the name of an enum, not its position
`@Transient` :: Do not store this field
`@Version` :: Notices when two people change the same row at the same time
`@Lob` :: A very long text or a file
`@Embedded` :: An object, such as an address, in columns of the same table
`@PrePersist` and `@PreUpdate` :: This method runs before the row is written
`@EntityListeners(Audit.class)` :: The same, but the methods stand in their own class
`@JsonIgnore` :: Not in the JSON. Stops endless loops between two entities
`@JsonManagedReference` and `@JsonBackReference` :: The other way against such loops: the first is sent, the second not

## Read and write tables

```java Repositories: Spring writes the code
interface CustomerRepository extends JpaRepository<Customer, Long>, CustomerSearch {
    Optional<Customer> findByEmail(String email);

    Page<Customer> findByNameContainingIgnoreCase(String name, Pageable page);

    List<Customer> findByAgeGreaterThanEqualOrderByName(int age);

    boolean existsByEmail(String email);

    // JPQL: names of classes and fields, not of tables
    @Query("select c from Customer c left join fetch c.orders where c.id = :id")
    Optional<Customer> findWithOrders(@Param("id") Long id);

    // real SQL
    @Query(value = "select * from customers where email like concat('%@', :domain)",
           nativeQuery = true)
    List<Customer> findByDomain(@Param("domain") String domain);

    @Modifying
    @Query("update Customer c set c.age = c.age + 1")
    int everybodyOneYearOlder();
}

interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = "products")
    List<Order> findByCustomerId(Long customerId);
}

interface ProductRepository extends JpaRepository<Product, Long> {
}
```

### Methods that you always have

`save(customer)` :: Insert or update
`saveAll(list)` :: Many
`findById(5L)` :: An `Optional`
`findAll()` :: All rows. Careful with a large table
`findAll(PageRequest.of(0, 20))` :: One page
`count()` and `existsById(5L)` :: How many, and is it there
`deleteById(5L)` :: Delete

### Words for method names

| Word | Example | SQL |
| `And`, `Or` | `findByNameAndAge` | `name = ? and age = ?` |
| `GreaterThan`, `LessThan` | `findByAgeLessThan` | `age < ?` |
| `Between` | `findByAgeBetween` | `age between ? and ?` |
| `Containing` | `findByNameContaining` | `name like '%?%'` |
| `StartingWith` | `findByNameStartingWith` | `name like '?%'` |
| `In` | `findByIdIn` | `id in (...)` |
| `IsNull`, `True` | `findByAgeIsNull` | `age is null` |
| `OrderBy...Desc` | `findByAgeOrderByNameDesc` | `order by name desc` |
| `First10` | `findFirst10ByOrderByAge` | `limit 10` |
| point into another object | `findByCustomerName` | a join |

### Pages

```java Page by page
@Service
class PageExample {
    private final CustomerRepository customers;

    PageExample(CustomerRepository customers) {
        this.customers = customers;
    }

    void show() {
        Pageable wanted = PageRequest.of(0, 20, Sort.by("name").ascending());
        Page<Customer> page = customers.findAll(wanted);
        List<Customer> rows = page.getContent();
        int pages = page.getTotalPages();
        long all = page.getTotalElements();
        System.out.println(rows.size() + " of " + all + " on " + pages + " pages");
    }
}
```

### A search with optional parts

```java CustomerSearch.java
record Criteria(String name, Integer minAge) { }

interface CustomerSearch {
    List<Customer> search(Criteria criteria);
}

class CustomerSearchImpl implements CustomerSearch {   // the name must end in Impl
    @PersistenceContext
    private EntityManager em;

    public List<Customer> search(Criteria criteria) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<Customer> query = cb.createQuery(Customer.class);
        Root<Customer> customer = query.from(Customer.class);
        List<Predicate> parts = new ArrayList<>();
        if (criteria.name() != null) {
            parts.add(cb.like(customer.get("name"), "%" + criteria.name() + "%"));
        }
        if (criteria.minAge() != null) {
            parts.add(cb.greaterThanOrEqualTo(customer.get("age"), criteria.minAge()));
        }
        query.where(parts.toArray(Predicate[]::new));
        return em.createQuery(query).getResultList();
    }
}
```

### Change tables with Flyway

Each change is a file in `src/main/resources/db/migration`. At the start, Flyway runs the ones that this database has not seen.

```sql V1__create_customers.sql
CREATE TABLE customers (
  id         BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name       VARCHAR(50)  NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  age        INT,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE,
  version    BIGINT NOT NULL
);
```

::: flow | What happens at each start. Flyway remembers in its own table what has run, and Hibernate looks at the tables only after that.
a 0,0 start Start
b 1,0 box Which files are new?
c 2,0 strong Run them in order
d 3,0 db Write it down
e 4,0 box Hibernate compares
a > b
b > c
c > d
d > e
:::

`V2__add_phone.sql` :: `V`, a number, two underscores, and what it does
`R__views.sql` :: `R` runs again each time its text changes. Good for views

- Never change a file that has already run. Flyway notices it and stops the start. Write a new file instead.
- All files are in Git, together with the code that needs them.
- Now and then, build an empty database from all files. Then you know that they still work.

> Flyway needs `spring-boot-starter-flyway`, and for PostgreSQL also `flyway-database-postgresql`.

## Transactions

Everything in the method happens, or nothing.

```java OrderService.java
@Service
class OrderService {
    private final CustomerRepository customers;
    private final ProductRepository products;
    private final ApplicationEventPublisher events;

    OrderService(CustomerRepository customers, ProductRepository products,
                 ApplicationEventPublisher events) {
        this.customers = customers;
        this.products = products;
        this.events = events;
    }

    @Transactional
    public void order(Long customerId, Long productId) {
        Customer customer = customers.findById(customerId).orElseThrow();
        Product product = products.findById(productId).orElseThrow();
        customer.add(new Order(Set.of(product)));
        product.take(1);                       // an exception undoes both
        events.publishEvent(new OrderPlaced(customer.getEmail()));
    }
}
```

`@Transactional(readOnly = true)` :: Only reading. A little faster
`@Transactional(rollbackFor = Exception.class)` :: Also undo for checked exceptions. Without it, only a `RuntimeException` or `Error` undoes the work
`@Transactional(timeout = 5)` :: Give up after 5 seconds

> `@Transactional`, `@Async` and `@Cacheable` work only when another bean calls the method. A call from the same class goes past them.

| Propagation | If there is already a transaction | If there is none |
| `REQUIRED` (default) | joins it | starts one |
| `REQUIRES_NEW` | pauses it and starts its own | starts one |
| `NESTED` | a savepoint inside it | starts one |
| `SUPPORTS` | joins it | works without |
| `MANDATORY` | joins it | error |
| `NOT_SUPPORTED` | pauses it | works without |
| `NEVER` | error | works without |

| Isolation | Unsaved data of others | Same row changes | New rows appear |
| `READ_UNCOMMITTED` | possible | possible | possible |
| `READ_COMMITTED` | no | possible | possible |
| `REPEATABLE_READ` | no | no | possible |
| `SERIALIZABLE` | no | no | no |

PostgreSQL uses `READ_COMMITTED`, and MySQL uses `REPEATABLE_READ`, if you say nothing.

## Security

With the starter in the project, every address needs a login at once. A chain of filters looks at each request before your controller sees it.

::: flow | Authentication asks who you are. Authorisation asks what you may do.
a 0,0 person Request
b 1,0 box CORS, CSRF
c 2,0 strong Who are you?
d 3,0 strong May you do this?
e 4,0 box Controller
f 2,1 soft 401
g 3,1 soft 403
a > b
b > c
c > d : known
d > e : yes
c ..> f : no
d ..> g : no
:::

```java SecurityConfig.java: an API with tokens
@Configuration
@EnableMethodSecurity
class SecurityConfig {
    @Bean
    SecurityFilterChain api(HttpSecurity http) {
        return http
            .csrf(csrf -> csrf.disable())      // fine only without cookies
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/actuator/health/**").permitAll()
                .requestMatchers(HttpMethod.DELETE, "/api/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults())
            .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
            .build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    UserDetailsService users(PasswordEncoder encoder,
                             @Value("${shop.admin-password}") String password) {
        return new InMemoryUserDetailsManager(
            User.withUsername("admin").password(encoder.encode(password)).roles("ADMIN").build());
    }

    // your roles stand in the claim "roles"
    @Bean
    JwtAuthenticationConverter rolesFromToken() {
        var roles = new JwtGrantedAuthoritiesConverter();
        roles.setAuthoritiesClaimName("roles");
        roles.setAuthorityPrefix("ROLE_");
        var converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(roles);
        return converter;
    }
}
```

`.permitAll()` :: Everybody
`.authenticated()` :: Everybody who is logged in
`.hasRole("ADMIN")` :: Needs the authority `ROLE_ADMIN`
`.hasAnyRole("ADMIN", "STAFF")` :: One of these
`.hasAuthority("SCOPE_write")` :: Exactly this name
`.denyAll()` :: Nobody
`.formLogin(Customizer.withDefaults())` :: A login page, for web pages

> The first rule that fits wins, so write the special ones above the general ones. For users in a database, write your own `UserDetailsService` that reads them there.

### On single methods

```java Needs @EnableMethodSecurity
@Service
class AccountService {
    @PreAuthorize("hasRole('ADMIN')")
    public void close(Long id) { }

    @PreAuthorize("#name == authentication.name or hasRole('ADMIN')")
    public void rename(String name) { }

    @PostAuthorize("returnObject.email() == authentication.name")
    public CustomerResponse mine(Long id) {
        return new CustomerResponse(id, "Mina", "mina@example.com", 31);
    }
}
```

### Allow another website (CORS)

A browser lets a page call your API only if the API allows the page's address.

```java CorsConfig.java
@Configuration
class CorsConfig {
    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        var config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:3000"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setAllowCredentials(true);
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
```

`@CrossOrigin("http://localhost:3000")` :: The same for one controller

## Tokens (JWT)

A token is a signed text. After the login, the caller sends it with each request, and the server keeps nothing.

::: flow | The server signs the token once, and later only checks the signature and the time.
a 0,0 person Caller
b 1,0 box /api/token
c 2,0 strong Sign a token
d 0,1 person Caller with token
e 1,1 box Check signature and time
f 2,1 box Controller
g 1,2 soft 401
a > b : password
b > c
c ..> d : token
d > e : Bearer
e > f : valid
e ..> g : not valid
:::

```text Three parts, with points between them
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiJtaW5hIn0 . 5rF0...
header: algorithm      payload: name, time    signature
```

> Everybody can read the payload. It is only encoded, not encrypted. Never put a password in it.

```java JwtConfig.java: Spring signs and checks
@Configuration
class JwtConfig {
    // at least 32 random bytes, for example from: openssl rand -base64 32
    @Bean
    SecretKey jwtKey(@Value("${shop.jwt-secret}") String secret) {
        return new SecretKeySpec(Base64.getDecoder().decode(secret), "HmacSHA256");
    }

    @Bean
    JwtEncoder jwtEncoder(SecretKey key) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(key));
    }

    @Bean
    JwtDecoder jwtDecoder(SecretKey key) {
        return NimbusJwtDecoder.withSecretKey(key).build();
    }
}
```

```java LoginController.java: gives out a token
@RestController
class LoginController {
    private final JwtEncoder encoder;

    LoginController(JwtEncoder encoder) {
        this.encoder = encoder;
    }

    @PostMapping("/api/token")          // reached with name and password
    Map<String, String> token(Authentication who) {
        List<String> roles = who.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .filter(a -> a.startsWith("ROLE_"))
            .map(a -> a.substring(5)).toList();
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(who.getName())
            .issuedAt(now)
            .expiresAt(now.plus(Duration.ofMinutes(30)))
            .claim("roles", roles)
            .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return Map.of("token", token);
    }
}
```

```bash Try it
TOKEN=$(curl -s -X POST -u admin:$ADMIN_PASSWORD localhost:8080/api/token | jq -r .token)
curl -H "Authorization: Bearer $TOKEN" localhost:8080/api/customers
```

`spring.security.oauth2.resourceserver.jwt.issuer-uri=https://login.example.com` :: Take tokens from a login service, such as Keycloak. Then you need no key and no login of your own

### The same by hand

Older projects have a filter of their own, with the library `jjwt`. In a new project, let Spring do it as above. This is the form for `jjwt` 0.12 and later.

```java JwtService.java
class JwtService {
    private final SecretKey key;

    JwtService(String base64Secret) {
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(base64Secret));
    }

    String create(String username) {
        Instant now = Instant.now();
        return Jwts.builder()
            .subject(username)
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plus(Duration.ofMinutes(30))))
            .signWith(key)
            .compact();
    }

    // throws JwtException if the signature is wrong or the time is over
    String username(String token) {
        return Jwts.parser().verifyWith(key).build()
            .parseSignedClaims(token).getPayload().getSubject();
    }
}
```

```java JwtFilter.java
class JwtFilter extends OncePerRequestFilter {
    private final JwtService jwt;
    private final UserDetailsService users;

    JwtFilter(JwtService jwt, UserDetailsService users) {
        this.jwt = jwt;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                UserDetails user = users.loadUserByUsername(jwt.username(header.substring(7)));
                var context = SecurityContextHolder.createEmptyContext();
                context.setAuthentication(UsernamePasswordAuthenticationToken
                    .authenticated(user, null, user.getAuthorities()));
                SecurityContextHolder.setContext(context);
            } catch (JwtException | UsernameNotFoundException e) {
                SecurityContextHolder.clearContext();     // stays unknown: 401
            }
        }
        chain.doFilter(request, response);
    }
}
```

`.addFilterBefore(filter, UsernamePasswordAuthenticationFilter.class)` :: Put the filter into the chain

## Remember results (cache)

```java Caching with Caffeine, inside the program
@Configuration
@EnableCaching
class CacheConfig {
    @Bean
    CacheManager cacheManager() {
        var manager = new CaffeineCacheManager("products");
        manager.setCaffeine(Caffeine.newBuilder()
            .maximumSize(1_000)
            .expireAfterWrite(Duration.ofMinutes(10))
            .recordStats());
        return manager;
    }
}
```

```java Use it
@Service
class ProductService {
    private final ProductRepository products;

    ProductService(ProductRepository products) {
        this.products = products;
    }

    @Cacheable(value = "products", key = "#id", condition = "#id > 0")
    public Product find(Long id) {              // runs only the first time
        return products.findById(id).orElseThrow();
    }

    @CachePut(value = "products", key = "#result.id")
    public Product save(Product product) {      // runs always, and remembers
        return products.save(product);
    }

    @CacheEvict(value = "products", key = "#id")
    public void delete(Long id) {
        products.deleteById(id);
    }

    @CacheEvict(value = "products", allEntries = true)
    public void forgetAll() { }
}
```

```properties With Redis, shared by several servers: no class needed
spring.cache.type=redis
spring.cache.redis.time-to-live=10m
spring.data.redis.host=localhost
spring.data.redis.port=6379
```

```java Redis directly
@Service
class VisitCounter {
    private final StringRedisTemplate redis;

    VisitCounter(StringRedisTemplate redis) {
        this.redis = redis;
    }

    long visit(String page) {
        return redis.opsForValue().increment("visits:" + page);
    }
}
```

## In the background

```java Another thread does the work
@Configuration
@EnableAsync
@EnableScheduling
class BackgroundConfig {
    @Bean
    ThreadPoolTaskExecutor mailExecutor() {
        var pool = new ThreadPoolTaskExecutor();
        pool.setCorePoolSize(5);
        pool.setMaxPoolSize(10);       // only when the queue is full
        pool.setQueueCapacity(100);
        pool.setThreadNamePrefix("mail-");
        return pool;
    }
}

@Service
class MailService {
    @Async("mailExecutor")
    public CompletableFuture<String> send(String to) {
        return CompletableFuture.completedFuture("Sent to " + to);
    }

    public List<String> sendAll(MailService self, List<String> people) {
        List<CompletableFuture<String>> all = people.stream().map(self::send).toList();
        return all.stream().map(CompletableFuture::join).toList();
    }
}
```

```java At fixed times
@Component
class NightlyJob {
    // second minute hour day month weekday
    @Scheduled(cron = "0 30 2 * * *", zone = "Europe/Berlin")
    void cleanUp() { }

    @Scheduled(fixedDelay = 5, timeUnit = TimeUnit.MINUTES)
    void refresh() { }
}
```

`spring.threads.virtual.enabled=true` :: Each request and each `@Async` task without a named pool gets a virtual thread. Good when you mostly wait for the database or other services

### Events inside the program

One class says what happened. It does not need to know who listens.

```java Say it and hear it
record OrderPlaced(String email) { }

@Component
class OrderListener {
    private static final Logger log = LoggerFactory.getLogger(OrderListener.class);

    @EventListener                    // at once, in the same transaction
    void count(OrderPlaced event) {
        log.info("An order from {}", event.email());
    }

    @Async("mailExecutor")
    @TransactionalEventListener       // only after the commit
    void thank(OrderPlaced event) {
        log.info("Thank you mail to {}", event.email());
    }
}
```

## Log

```java With SLF4J
@Service
class PaymentService {
    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    void pay(long orderId, int cents) {
        log.info("Paying order {}", orderId);
        log.debug("Amount: {} cents", cents);
        try {
            if (cents <= 0) throw new IllegalArgumentException("Amount must be positive");
        } catch (IllegalArgumentException e) {
            log.error("Order {} was not paid", orderId, e);   // e last: with stack trace
            throw e;
        }
    }
}
```

```properties Settings
logging.level.root=INFO
logging.level.com.example=DEBUG
logging.level.org.hibernate.SQL=DEBUG
logging.level.org.hibernate.orm.jdbc.bind=TRACE
logging.level.org.springframework.security=DEBUG
logging.file.name=logs/shop.log
logging.structured.format.console=ecs
```

| Level | For |
| `ERROR` | Something failed |
| `WARN` | Strange, but it goes on |
| `INFO` | What the shop does |
| `DEBUG` | How it does it |
| `TRACE` | Every detail |

- With Lombok, `@Slf4j` above the class gives you `log`.
- Use `{}` and not `+`. Then no text is built when the level is off.
- Never log passwords, tokens or card numbers.

## Look inside the running program (Actuator)

```properties Settings
management.endpoints.web.exposure.include=health,info,metrics,prometheus,loggers
management.endpoint.health.show-details=when-authorized
management.info.env.enabled=true
info.app.name=Shop
```

| Address | Shows |
| `/actuator/health` | Is it well? |
| `/actuator/health/readiness` | May it get requests? For Kubernetes |
| `/actuator/info` | Name and version |
| `/actuator/metrics` | Numbers: memory, requests, connections |
| `/actuator/prometheus` | The same for Prometheus. Needs `micrometer-registry-prometheus` |
| `/actuator/loggers` | Levels. You can change them while it runs |
| `/actuator/env` | All settings |
| `/actuator/beans` | All beans |
| `/actuator/mappings` | All addresses |
| `/actuator/threaddump` | What each thread does |
| `/actuator/heapdump` | A copy of the memory. It holds secrets |

> Only `health` is open at first. Do not open the others to the internet.

```java Your own health check
@Component
class RateServiceHealth implements HealthIndicator {
    @Override
    public Health health() {
        boolean reachable = true;      // ask the other service here
        return reachable
            ? Health.up().withDetail("rates", "reachable").build()
            : Health.down().withDetail("rates", "no answer").build();
    }
}
```

```java Your own numbers
@Component
class ShopMetrics {
    private final Counter orders;
    private final Timer payment;
    private final AtomicInteger visitors = new AtomicInteger();

    ShopMetrics(MeterRegistry registry) {
        orders = Counter.builder("shop.orders")
            .description("Orders so far").register(registry);
        payment = Timer.builder("shop.payment").register(registry);
        Gauge.builder("shop.visitors", visitors, AtomicInteger::get).register(registry);
    }

    void orderPlaced() { orders.increment(); }
    void paid(Duration time) { payment.record(time); }
}
```

## Several services (Spring Cloud)

::: flow | Callers know only the gateway. The services find each other through the registry.
a 0,1 person Caller
b 1,1 strong Gateway
c 2,0 box Customers
d 2,2 box Orders
e 3,1 db Registry
a > b
b > c
b > d
c ..> e
d ..> e
:::

```java The registry, and a server for settings
@SpringBootApplication
@EnableEurekaServer
class RegistryApplication {
    public static void main(String[] args) {
        SpringApplication.run(RegistryApplication.class, args);
    }
}

@SpringBootApplication
@EnableConfigServer
class ConfigApplication {
    public static void main(String[] args) {
        SpringApplication.run(ConfigApplication.class, args);
    }
}
```

```yaml The gateway: only settings
spring:
  application:
    name: gateway
  cloud:
    gateway:
      server:
        webmvc:
          routes:
            - id: customers
              uri: lb://customers
              predicates:
                - Path=/api/customers/**
```

```yaml Every other service
spring:
  application:
    name: customers
  config:
    import: "optional:configserver:http://localhost:8888"
eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka
```

| You want | Take this |
| Find services | `spring-cloud-starter-netflix-eureka-client`, or `spring-cloud-starter-consul-discovery` |
| One entrance | `spring-cloud-starter-gateway-server-webmvc` |
| Settings in one place | `spring-cloud-config-server` |
| Stop calling a service that is down | `spring-cloud-starter-circuitbreaker-resilience4j` |
| A page that shows all your programs | `spring-boot-admin-starter-server` with `@EnableAdminServer`, and `spring.boot.admin.client.url` in each program |

> A client needs no annotation. The library alone is enough. In Kubernetes, you already have a registry and settings, so you often need none of these.

## Tests

| Annotation | Starts | For |
| `@ExtendWith(MockitoExtension.class)` | nothing | One class. Very fast |
| `@WebMvcTest(CustomerController.class)` | the web layer | Addresses, JSON, checks |
| `@DataJpaTest` | the database layer | Queries. Everything is undone after each test |
| `@SpringBootTest` | everything | All parts together |

```java One class alone
@ExtendWith(MockitoExtension.class)
class CustomerServiceTest {
    @Mock CustomerRepository customers;
    @InjectMocks CustomerService service;

    @Test
    void findsACustomer() {
        when(customers.findById(1L))
            .thenReturn(Optional.of(new Customer("Mina", "mina@example.com", 31)));

        assertThat(service.find(1L).name()).isEqualTo("Mina");
        verify(customers).findById(1L);
    }

    @Test
    void saysThatThereIsNone() {
        when(customers.findById(9L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.find(9L))
            .isInstanceOf(NotFoundException.class)
            .hasMessage("No customer 9");
    }
}
```

```java The web layer
@WebMvcTest(CustomerController.class)
@WithMockUser
class CustomerControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean CustomerService service;

    @Test
    void sendsJson() throws Exception {
        when(service.find(1L))
            .thenReturn(new CustomerResponse(1L, "Mina", "mina@example.com", 31));

        mvc.perform(get("/api/customers/1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Mina"));
    }

    @Test
    void refusesAnEmptyName() throws Exception {
        mvc.perform(post("/api/customers").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name": "", "email": "mina@example.com", "age": 31}"""))
            .andExpect(status().isBadRequest());
    }
}
```

```java The database layer
@DataJpaTest
class CustomerRepositoryTest {
    @Autowired CustomerRepository customers;
    @Autowired TestEntityManager db;

    @Test
    void findsByEmail() {
        db.persistAndFlush(new Customer("Mina", "mina@example.com", 31));

        assertThat(customers.findByEmail("mina@example.com")).isPresent();
        assertThat(customers.findByDomain("example.com")).hasSize(1);
        assertThat(customers.search(new Criteria("Mi", 30))).hasSize(1);
    }
}
```

```java Everything, with a real PostgreSQL in Docker
@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class ShopTest {
    @Container
    @ServiceConnection             // sets address, user and password
    static PostgreSQLContainer db = new PostgreSQLContainer("postgres:18");

    @Autowired MockMvc mvc;

    @Test
    @WithMockUser(roles = "ADMIN")
    void listsCustomers() throws Exception {
        mvc.perform(get("/api/customers")).andExpect(status().isOk());
    }
}
```

::: flow | Many small and fast tests, few large and slow ones.
a 0,0 strong Many: one class
b 1,0 box Some: one layer
c 2,0 box Few: everything together
a > b : slower
b > c : slower
:::

`./mvnw test` :: Run the tests
`./mvnw test -Dtest=CustomerServiceTest` :: Only this class
`./mvnw verify` :: The tests, then the JAR, and the slow tests if you have set them up with Failsafe

`@ActiveProfiles("test")` :: Use the settings of `application-test.properties`
`@TestPropertySource(properties = "shop.discounts=true")` :: One setting for this test
`@Sql("/customers.sql")` :: Run a file before the test
`@Transactional` :: Undo all changes after the test
`@DirtiesContext` :: Start again for the next test. Slow

## Put it on a server

```dockerfile Dockerfile
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY target/shop-1.0.jar app.jar
RUN useradd --system shop
USER shop
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
```

```dockerfile Or let Docker build the JAR too
FROM eclipse-temurin:25-jdk AS build
WORKDIR /src
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN ./mvnw -q dependency:go-offline
COPY src src
RUN ./mvnw -q package -DskipTests

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /src/target/*.jar app.jar
RUN useradd --system shop
USER shop
ENTRYPOINT ["java", "-jar", "app.jar"]
```

> `-DskipTests` is fine here only if the tests have run before, for example in your pipeline.

```yaml compose.yaml
services:
  app:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_PROFILES_ACTIVE: prod
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/shop
      SPRING_DATASOURCE_USERNAME: shop
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:18
    environment:
      POSTGRES_DB: shop
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - db_data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shop"]
      interval: 5s
      retries: 10

volumes:
  db_data:
```

```yaml Kubernetes: three copies and one address
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 3
  selector:
    matchLabels:
      app: shop
  template:
    metadata:
      labels:
        app: shop
    spec:
      containers:
        - name: shop
          image: registry.example.com/shop:1.0
          ports:
            - containerPort: 8080
          env:
            - name: SPRING_PROFILES_ACTIVE
              value: prod
            - name: SPRING_DATASOURCE_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: shop-db
                  key: password
          readinessProbe:
            httpGet:
              path: /actuator/health/readiness
              port: 8080
          livenessProbe:
            httpGet:
              path: /actuator/health/liveness
              port: 8080
---
apiVersion: v1
kind: Service
metadata:
  name: shop
spec:
  selector:
    app: shop
  ports:
    - port: 80
      targetPort: 8080
```

`./mvnw spring-boot:build-image` :: Builds an image without a Dockerfile
`server.shutdown=graceful` :: Finish the running requests before the end. This is the default

```bash build.sh
#!/usr/bin/env bash
set -euo pipefail                    # stop at the first error
./mvnw clean verify                  # compile, test, package
docker build -t registry.example.com/shop:1.0 .
echo "Built shop:1.0"
```

## A whole project: products in stock

A small but complete API. All parts from above come together, so you can type it in, start it, and change it.

::: flow | The way of one request. Every error on the way goes to the same class, which makes one kind of answer.
a 0,0 person Caller
b 1,0 box Security
c 2,0 box Controller and checks
d 3,0 strong Service
e 4,0 box Repository
f 4,1 db PostgreSQL
m 3,1 box Mapper
x 2,1 soft ApiErrors
w 4,2 box Flyway
a > b
b > c
c > d
d > e
e > f
d > m
d ..> x
w > f : tables
:::

| Method | Path | Does | Answer |
| POST | `/api/v1/products` | New product | 201 |
| GET | `/api/v1/products` | One page of all | 200 |
| GET | `/api/v1/products/search?keyword=mouse` | One page of those that fit | 200 |
| GET | `/api/v1/products/1` | One | 200 or 404 |
| PUT | `/api/v1/products/1` | Replace it | 200, 404 or 409 |
| DELETE | `/api/v1/products/1` | Remove it | 204 or 404 |

> `v1` in the path leaves room. If the answers must change one day, old callers stay at `v1`, and new ones use `v2`.

### 1. Libraries, settings and table

`webmvc`, `validation`, `data-jpa`, `security`, `flyway` :: These starters
`postgresql`, `flyway-database-postgresql` :: And these two, both only needed at run time
`webmvc-test`, `security-test` :: For the tests

```yaml application.yaml
spring:
  application:
    name: inventory
  datasource:
    url: ${DB_URL:jdbc:postgresql://localhost:5432/inventory}
    username: ${DB_USERNAME:inventory}
    password: ${DB_PASSWORD}
  jpa:
    hibernate:
      ddl-auto: validate
    open-in-view: false
  data:
    web:
      pageable:
        max-page-size: 100       # 2000 if you say nothing
  security:
    user:
      name: ${API_USER:admin}
      password: ${API_PASSWORD_HASH}
```

```sql V1__create_products.sql
CREATE TABLE products (
  id          BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name        VARCHAR(120)   NOT NULL,
  sku         VARCHAR(50)    NOT NULL UNIQUE,
  description VARCHAR(500),
  price       NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  quantity    INTEGER        NOT NULL CHECK (quantity >= 0),
  category    VARCHAR(80)    NOT NULL,
  created_at  TIMESTAMPTZ    NOT NULL,
  updated_at  TIMESTAMPTZ    NOT NULL
);
```

The `sku` is the number that the shop itself gives to a product. Two products must never have the same.

### 2. The entity

```java Product.java
@Entity
@Table(name = "products")
class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 50)
    private String sku;

    @Column(length = 500)
    private String description;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;            // never double for money

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, length = 80)
    private String category;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() { createdAt = updatedAt = Instant.now(); }

    @PreUpdate
    void onUpdate() { updatedAt = Instant.now(); }

    Long getId() { return id; }
    String getName() { return name; }
    void setName(String name) { this.name = name; }
    String getSku() { return sku; }
    void setSku(String sku) { this.sku = sku; }
    String getDescription() { return description; }
    void setDescription(String description) { this.description = description; }
    BigDecimal getPrice() { return price; }
    void setPrice(BigDecimal price) { this.price = price; }
    Integer getQuantity() { return quantity; }
    void setQuantity(Integer quantity) { this.quantity = quantity; }
    String getCategory() { return category; }
    void setCategory(String category) { this.category = category; }
    Instant getCreatedAt() { return createdAt; }
    Instant getUpdatedAt() { return updatedAt; }
}
```

> The library Lombok writes such methods for you: `@Getter` and `@Setter` above the class, and `@RequiredArgsConstructor` for a constructor with all `final` fields. Do not put `@Data` on an entity: its `equals` and `toString` also touch the connected tables.

### 3. What goes in and out, and the mapper

```java ProductRequest.java and ProductResponse.java
record ProductRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Size(max = 50) String sku,
        @Size(max = 500) String description,
        @NotNull @DecimalMin("0.0") @Digits(integer = 10, fraction = 2) BigDecimal price,
        @NotNull @PositiveOrZero Integer quantity,
        @NotBlank @Size(max = 80) String category) {
}

record ProductResponse(Long id, String name, String sku, String description,
                       BigDecimal price, Integer quantity, String category,
                       Instant createdAt, Instant updatedAt) {
}
```

```java ProductMapper.java
@Component
class ProductMapper {
    Product toEntity(ProductRequest r) {
        Product p = new Product();
        update(p, r);
        return p;
    }

    void update(Product p, ProductRequest r) {    // never id or times
        p.setName(r.name());
        p.setSku(r.sku());
        p.setDescription(r.description());
        p.setPrice(r.price());
        p.setQuantity(r.quantity());
        p.setCategory(r.category());
    }

    ProductResponse toResponse(Product p) {
        return new ProductResponse(p.getId(), p.getName(), p.getSku(),
            p.getDescription(), p.getPrice(), p.getQuantity(), p.getCategory(),
            p.getCreatedAt(), p.getUpdatedAt());
    }
}
```

::: flow | The entity stays inside. Only the two records are seen from outside.
a 0,0 box Request
b 1,0 strong Mapper
c 2,0 box Entity
d 3,0 db Table
e 3,1 box Mapper
f 2,1 box Response
a > b
b > c
c > d
d > e
e > f
:::

Why so much work, and not the entity itself? You can change the table without breaking the callers. Nobody sees a field by mistake. And nobody can set `id` or `createdAt` by sending them. With many classes, the library MapStruct writes the mapper for you.

### 4. The repository

```java ProductRepository.java
interface ProductRepository extends JpaRepository<Product, Long> {
    boolean existsBySku(String sku);

    boolean existsBySkuAndIdNot(String sku, Long id);

    Page<Product> findByNameContainingIgnoreCaseOrCategoryContainingIgnoreCase(
        String name, String category, Pageable page);
}
```

> A normal index does not help with "contains", only with the beginning of a word. For large tables in PostgreSQL, there is the extension `pg_trgm`.

### 5. The service: one part says what, the other how

```java ProductService.java
interface ProductService {
    ProductResponse create(ProductRequest request);
    ProductResponse getById(Long id);
    Page<ProductResponse> getAll(Pageable page);
    Page<ProductResponse> search(String keyword, Pageable page);
    ProductResponse update(Long id, ProductRequest request);
    void delete(Long id);
}
```

```java ProductServiceImpl.java
@Service
@Transactional(readOnly = true)              // for all methods without their own
class ProductServiceImpl implements ProductService {
    private final ProductRepository products;
    private final ProductMapper mapper;

    ProductServiceImpl(ProductRepository products, ProductMapper mapper) {
        this.products = products;
        this.mapper = mapper;
    }

    @Override
    @Transactional
    public ProductResponse create(ProductRequest request) {
        if (products.existsBySku(request.sku())) {
            throw new DuplicateException("SKU already exists: " + request.sku());
        }
        return mapper.toResponse(products.save(mapper.toEntity(request)));
    }

    @Override
    public ProductResponse getById(Long id) {
        return mapper.toResponse(load(id));
    }

    @Override
    public Page<ProductResponse> getAll(Pageable page) {
        return products.findAll(page).map(mapper::toResponse);
    }

    @Override
    public Page<ProductResponse> search(String keyword, Pageable page) {
        return products
            .findByNameContainingIgnoreCaseOrCategoryContainingIgnoreCase(keyword, keyword, page)
            .map(mapper::toResponse);
    }

    @Override
    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = load(id);
        if (products.existsBySkuAndIdNot(request.sku(), id)) {
            throw new DuplicateException("SKU already exists: " + request.sku());
        }
        mapper.update(product, request);
        return mapper.toResponse(products.saveAndFlush(product));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        products.delete(load(id));
    }

    private Product load(Long id) {
        return products.findById(id)
            .orElseThrow(() -> new NotFoundException("Product not found: " + id));
    }
}
```

- `saveAndFlush` writes at once, so `updatedAt` is already new in the answer. With `save`, the answer would still show the old time.
- Two callers can send the same new `sku` at the same moment, and both checks say "free". Then `UNIQUE` in the table stops the second one. So you need both: the check for a clear message, and the rule in the table for safety.

> The interface is a matter of taste. It helps if there are two ways to do the work. With only one, many teams leave it out and name the class `ProductService`.

### 6. The controller

```java ProductController.java
@RestController
@RequestMapping("/api/v1/products")
class ProductController {
    private static final Set<String> SORT_BY = Set.of("id", "name", "price", "createdAt");
    private final ProductService service;

    ProductController(ProductService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ProductResponse create(@Valid @RequestBody ProductRequest request) {
        return service.create(request);
    }

    @GetMapping("/{id}")
    ProductResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @GetMapping
    PagedModel<ProductResponse> getAll(
            @PageableDefault(size = 20, sort = "name") Pageable page) {
        return new PagedModel<>(service.getAll(checked(page)));
    }

    @GetMapping("/search")
    PagedModel<ProductResponse> search(@RequestParam String keyword,
            @PageableDefault(size = 20, sort = "name") Pageable page) {
        return new PagedModel<>(service.search(keyword, checked(page)));
    }

    @PutMapping("/{id}")
    ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        service.delete(id);
    }

    private static Pageable checked(Pageable page) {
        for (Sort.Order order : page.getSort()) {
            if (!SORT_BY.contains(order.getProperty())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Cannot sort by " + order.getProperty());
            }
        }
        return page;
    }
}
```

```json One page as an answer
{
  "content": [ { "id": 1, "name": "Wireless mouse", "price": 1299.00 } ],
  "page": { "size": 20, "number": 0, "totalElements": 1, "totalPages": 1 }
}
```

The first page has the number 0. `PagedModel` keeps this form in the future. If you send the `Page` itself, Spring warns you in the log that its JSON may change.

### 7. One class for all errors

```java ApiErrors.java
class NotFoundException extends RuntimeException {
    NotFoundException(String message) { super(message); }
}

class DuplicateException extends RuntimeException {
    DuplicateException(String message) { super(message); }
}

@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(ApiErrors.class);

    @ExceptionHandler
    ProblemDetail notFound(NotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail duplicate(DuplicateException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail refusedByTheTable(DataIntegrityViolationException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "This does not fit the stored data");
    }

    @ExceptionHandler
    ProblemDetail everythingElse(Exception e) {
        log.error("Unexpected", e);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong");
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {
        Map<String, String> errors = new TreeMap<>();
        for (FieldError f : e.getBindingResult().getFieldErrors()) {
            errors.put(f.getField(), f.getDefaultMessage());
        }
        e.getBody().setProperty("errors", errors);
        return handleExceptionInternal(e, e.getBody(), headers, status, request);
    }
}
```

| What went wrong | Answer | Who does it |
| No such product | 404 | Your method |
| The `sku` is taken | 409 | Your method |
| A field is missing or wrong | 400, with a list of the fields | Your method |
| The JSON is broken, or `id` is not a number | 400 | The class that you extend |
| Wrong address or method | 404, 405 | The class that you extend |
| Everything else | 500, and the reason only in the log | Your last method |

### 8. Reading is open, writing needs a login

```java SecurityConfig.java
@Configuration
class SecurityConfig {
    @Bean
    SecurityFilterChain api(HttpSecurity http) {
        return http
            .csrf(csrf -> csrf.disable())      // fine only without cookies
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.GET, "/api/v1/products/**").permitAll()
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults())
            .build();
    }
}
```

The setting holds the password only as a hash. In front of it stands the way it was made: `{bcrypt}`.

```bash Make the hash, then start
HASH=$(htpasswd -nBC 12 admin | cut -d: -f2)     # asks for a password
export API_PASSWORD_HASH="{bcrypt}$HASH"
export DB_PASSWORD=change-me
./mvnw spring-boot:run
```

> With HTTP Basic, name and password go along with every request, only written in base64. So it needs HTTPS. If you add your own bean of the type `BCryptPasswordEncoder`, write the hash without `{bcrypt}`. A plain password in the settings never fits then, and each login fails with 401.

### 9. Try it

```bash From another terminal
curl -i -u admin localhost:8080/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{"name": "Wireless mouse", "sku": "MOU-001", "price": 1299.00,
       "quantity": 50, "category": "Accessories"}'

curl "localhost:8080/api/v1/products?page=0&size=10&sort=price,desc"
curl "localhost:8080/api/v1/products/search?keyword=mouse"
curl -i localhost:8080/api/v1/products/99
```

### 10. Test it

```java ProductServiceTest.java: the rules
@ExtendWith(MockitoExtension.class)
class ProductServiceTest {
    @Mock ProductRepository products;
    @Spy ProductMapper mapper;
    @InjectMocks ProductServiceImpl service;

    ProductRequest mouse = new ProductRequest("Mouse", "MOU-001", null,
        new BigDecimal("1299.00"), 50, "Accessories");

    @Test
    void refusesASecondProductWithTheSameSku() {
        when(products.existsBySku("MOU-001")).thenReturn(true);

        assertThatThrownBy(() -> service.create(mouse))
            .isInstanceOf(DuplicateException.class);
        verify(products, never()).save(any());
    }

    @Test
    void saysWhenAProductIsMissing() {
        when(products.findById(9L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getById(9L))
            .hasMessage("Product not found: 9");
    }
}
```

```java ProductControllerTest.java: addresses, checks and login
@WebMvcTest(controllers = ProductController.class,
    properties = "spring.security.user.password=test")   // instead of ${API_PASSWORD_HASH}
@Import(SecurityConfig.class)
class ProductControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean ProductService service;

    @Test
    void everybodyMayRead() throws Exception {
        when(service.getById(1L)).thenThrow(new NotFoundException("Product not found: 1"));

        mvc.perform(get("/api/v1/products/1"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.detail").value("Product not found: 1"));
    }

    @Test
    void writingNeedsALogin() throws Exception {
        mvc.perform(delete("/api/v1/products/1")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser
    void namesTheWrongFields() throws Exception {
        mvc.perform(post("/api/v1/products")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name": "", "sku": "A", "price": -1, "quantity": 1, "category": "B"}"""))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors.name").exists())
            .andExpect(jsonPath("$.errors.price").exists());
    }
}
```

### Is it finished?

- `./mvnw verify` runs without an error.
- It starts with an empty database, and Flyway makes the table.
- All six addresses answer as in the table at the beginning.
- A wrong request gets a clear 400, never a 500.
- Without a login, nobody can change anything.
- `docker compose up --build` starts it on another computer. The files for that are in the section "Put it on a server".

## Small patterns

```java Many at once, and a file
@RestController
class PatternController {
    private final CustomerService service;
    private final Path folder;

    PatternController(CustomerService service,
                      @Value("${shop.upload-dir:uploads}") Path folder) {
        this.service = service;
        this.folder = folder;
    }

    @PostMapping("/api/customers/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    List<CustomerResponse> createMany(
            @RequestBody @Size(max = 100) List<@Valid CustomerRequest> requests) {
        return requests.stream().map(service::create).toList();
    }

    @PostMapping("/api/files")
    ResponseEntity<String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("The file is empty");
        }
        String name = UUID.randomUUID().toString();     // never the name of the caller
        Files.createDirectories(folder);
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, folder.resolve(name));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(name);
    }
}
```

`spring.servlet.multipart.max-file-size=10MB` :: One file may be 1 MB if you say nothing
`spring.servlet.multipart.max-request-size=20MB` :: The whole request may be 10 MB if you say nothing

## Make it faster

```properties Connections and many rows
spring.datasource.hikari.maximum-pool-size=10
spring.datasource.hikari.connection-timeout=5000
spring.jpa.properties.hibernate.jdbc.batch_size=50
spring.jpa.properties.hibernate.order_inserts=true
spring.jpa.properties.hibernate.order_updates=true
```

- Look for "N+1": one query for the list, then one more for each row. Turn on `logging.level.org.hibernate.SQL=DEBUG` and count. Repair it with `join fetch` or `@EntityGraph`.
- More connections are often slower. Start with 10.
- Hibernate cannot insert in groups with `IDENTITY`. Use `SEQUENCE` for that.
- Always read lists page by page.
- Put an index on the columns that you search.

## When it does not work

| You see | Reason and repair |
| Port 8080 was already in use | Another program has it. `lsof -i :8080`, on Windows `netstat -ano` with `findstr :8080`. Or set `server.port=8081` |
| No qualifying bean of type ... | The class has no `@Service` or similar, or stands outside your package |
| Failed to configure a DataSource | There is a database starter, but no `spring.datasource.url` |
| Connection refused | The database does not run, or the address is wrong. In a container, `localhost` is the container itself |
| The dependencies ... form a cycle | A needs B, and B needs A. Move the shared part into a third class |
| `LazyInitializationException` | You read a list after the transaction was over. Load it before, with `join fetch` |
| 404 for your own address | The path is wrong, or the controller was not found. See `/actuator/mappings` |
| 401 or 403 for everything | Security is in the project. Set `logging.level.org.springframework.security=DEBUG` |
| 403 only for POST | The CSRF token is missing |
| 415 Unsupported Media Type | The header `Content-Type: application/json` is missing |
| A JSON answer is `{}` | The class has no getters. Use a record |
| `OutOfMemoryError` | `java -Xmx1g -jar shop.jar`, and look for a list that only grows |

`kill <PID>` :: Stop a program on Linux and Mac. `kill -9` only if that does not help
`taskkill /PID <PID> /F` :: On Windows

## Good habits

- Constructor injection, and `final` fields.
- Thin controllers. The rules stand in the service.
- Records for requests and answers, never entities.
- `@Valid` on everything that comes in.
- Secrets come from the environment, not from a file in Git.
- Flyway changes the tables, and `ddl-auto` is `validate`.
- Set a time limit for every call to another service.
- Many fast tests of single classes, some of a layer, a few of everything.
- HTTPS, a limit for requests, and updates each month.

## Old and new

Many pages on the internet still show the old form.

| Old | Today |
| `spring-boot-starter-web` | `spring-boot-starter-webmvc` |
| `@MockBean`, `@SpyBean` | `@MockitoBean`, `@MockitoSpyBean` |
| `WebSecurityConfigurerAdapter` | A `SecurityFilterChain` bean |
| `antMatchers` | `requestMatchers` |
| `javax.persistence`, `javax.validation` | `jakarta.persistence`, `jakarta.validation` |
| `@EnableEurekaClient` | Nothing, the library is enough |
| `@EnableZuulProxy` | Spring Cloud Gateway |
| `RestTemplate` | `RestClient` |
| `ObjectMapper` from `com.fasterxml.jackson` | `JsonMapper` from `tools.jackson` |
| `Jwts.parserBuilder()`, `setSubject` | `Jwts.parser()`, `subject` |
| Image `openjdk` | Image `eclipse-temurin` |
| `GenericJackson2JsonRedisSerializer` | `GenericJacksonJsonRedisSerializer` |
| `throws Exception` at the `SecurityFilterChain` method | No longer needed |
| `@DynamicPropertySource` for containers | `@ServiceConnection` |
