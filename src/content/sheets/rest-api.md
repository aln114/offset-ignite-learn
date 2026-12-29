How programs talk to each other over HTTP, and a complete example with Spring Boot 4 that you can copy. The example keeps students in a MySQL database.

## What a REST API is

An API is a door for programs. A REST API is such a door on the web: a client sends an HTTP request to an address, and the server answers, usually with JSON. The client can be a web page, a phone app, another server, or a tool such as Postman.

::: flow | One request, one answer. The client never touches the database itself.
a 0,0 person Client
b 1,0 strong REST API
c 2,0 db Database
d 1,1 box JSON
a > b : GET /students/5
b > c : SQL
b > d : answer
d > a
:::

| You want to | Method and address | SQL behind it |
| Save something new | `POST /students` | `INSERT` |
| Read | `GET /students/5` | `SELECT` |
| Change | `PUT` or `PATCH /students/5` | `UPDATE` |
| Delete | `DELETE /students/5` | `DELETE` |

### The ideas behind REST

REST means Representational State Transfer. It is a style with a few rules, not a program.

~ Client and server :: They are separate. You can write a new app without changing the server
~ Stateless :: The server does not remember the request before. Each request brings everything that is needed, also who you are
~ Resources :: Everything has an address, such as `/students/5`. You get a picture of the thing, for example as JSON, not the thing itself
~ Uniform interface :: The same few methods work for every resource
~ Cacheable :: An answer says whether it may be kept and used again
~ Layered system :: Between client and server there may be others, such as a load balancer. The client does not notice
~ Code on demand :: The server may also send a small program, such as JavaScript. This one is optional, and APIs hardly use it

The style itself does not name HTTP. In practice, nearly every REST API uses it.

| | REST: the server remembers nothing | With a session on the server |
| Who you are | Stands in every request | The server knows it after the login |
| More servers | Any server can answer | They must share the sessions |
| A server restarts | Nobody notices | Everybody may have to log in again |
| Usual for | APIs, apps, services | Websites with pages from the server |

### How much REST is it?

| Level | What it has | Example |
| 0 | One address for everything | `POST /api` with `{"do": "getStudent"}` |
| 1 | An address for each thing | `POST /students/5` |
| 2 | Also the right methods and status codes | `GET /students/5` gives 200 or 404 |
| 3 | Also links to what you can do next | `"links": {"courses": "/students/5/courses"}` |

These are the levels of the Richardson model. Most good APIs stand on level 2, and that is enough for most.

## Request and answer

```http The request
POST /api/students HTTP/1.1
Host: localhost:8080
Content-Type: application/json
Accept: application/json

{ "fullName": "Mina Rao", "email": "mina@example.com" }
```
```http The answer
HTTP/1.1 201 Created
Location: /api/students/1
Content-Type: application/json

{ "id": 1, "fullName": "Mina Rao", "email": "mina@example.com" }
```

~ First line :: In the request the method and the address, in the answer the status code
~ Headers :: Facts about the message, one on each line
~ Body :: The data itself, after an empty line. `GET` and `DELETE` normally have none

### Parts of an address

::: cells | The path says which thing. The query, after the question mark, says how you want to see it.
part = https:// api.example.com /students/5/courses ?year=2026&page=0
name = scheme host path query
:::

### Common headers

`Content-Type: application/json` :: The body that I send is JSON
`Accept: application/json` :: I would like JSON back
`Authorization: Bearer <token>` :: Who I am
`Location: /api/students/1` :: Where the new thing is. Comes with 201
`Cache-Control: max-age=60` :: You may keep this answer for 60 seconds
`ETag: "v3"` :: The version of this answer
`Retry-After: 30` :: Come back in 30 seconds. Comes with 429 or 503
`WWW-Authenticate: Bearer` :: This is how you can log in. Comes with 401
`User-Agent: my-app/1.0` :: Which program is asking
`X-Request-ID: 7f3a` :: A number for this request. Write it into every log, and you can follow the request

> `Content-Type` is about the body that I send now, and `Accept` is about the answer that I would like. If the server cannot read the first, it says 415. If it cannot give the second, it says 406.

### Keep an answer, and ask again cheaply

| `Cache-Control` | Means |
| `max-age=3600` | Good for one hour |
| `no-cache` | You may keep it, but ask me each time before you use it |
| `no-store` | Do not keep it at all. For private things such as an account |
| `private` | Only the browser may keep it, no server in between |
| `public` | Everybody on the way may keep it |

::: flow | The client asks whether its copy is still right. If yes, the answer has no body and is very small.
a 0,0 box GET /students/5
b 1,0 box 200 with ETag "v3"
c 2,0 box Later: If-None-Match "v3"
d 3,0 strong Changed?
e 4,0 box 304, use your copy
f 3,1 box 200 with ETag "v4"
a > b
b > c
c > d
d > e : no
d > f : yes
:::

## Methods

| Method | For | Example | Safe | Same result if sent twice |
| GET | Read | `GET /students` | yes | yes |
| POST | Create | `POST /students` | no | no, there may be two |
| PUT | Replace the whole thing | `PUT /students/5` | no | yes |
| PATCH | Change a part | `PATCH /students/5` | no | not always |
| DELETE | Remove | `DELETE /students/5` | no | yes |
| HEAD | Only the headers, without the body | `HEAD /students/5` | yes | yes |
| OPTIONS | What is allowed here? Browsers ask this before some requests | `OPTIONS /students` | yes | yes |

Safe means that it changes nothing. "Same result if sent twice" has the name idempotent. It matters when the network breaks and the client does not know whether the first request arrived: a `PUT` it can simply send again, a `POST` it cannot.

::: cells | PUT sends everything, and what is missing becomes empty. PATCH sends only what changes.
before = name:Mina city:Pune
PUT name:Mira = name:Mira* city:empty~
PATCH name:Mira = name:Mira* city:Pune
:::

## Good addresses

| Good | Not so good | Why |
| `GET /students` | `GET /getAllStudents` | The method already says what you do |
| `POST /students` | `POST /register-student` | Names of things, not of actions |
| `/students/5` | `/student?id=5` | One thing has its own address |
| `/students/5/courses` | `/coursesOfStudent/5` | From the big thing to the small one |
| `/order-items` | `/OrderItems` | Small letters, words joined with `-` |
| `DELETE /students/5` | `GET /students/5/delete` | A `GET` must never change anything, because programs may call it by themselves |

- Do not go deeper than two things. Instead of `/students/5/courses/8/lessons/2`, write `/lessons/2`.
- Some actions fit no method, such as "cancel". Then a verb at the end is fine: `POST /orders/42/cancel`.

### Search, sort and pages

`GET /students?city=Pune` :: Filter
`GET /students?sort=fullName,desc` :: Sort
`GET /students?page=0&size=20` :: The first 20. Never send a whole table, and set a highest size
`GET /students?after=120&size=20` :: The 20 after number 120. Stays fast for very long lists
`GET /products?q=wireless+mouse` :: Search in the text. A filter compares one field exactly, a search looks for words that fit

| | By page number | By a mark (cursor) |
| You send | `page=2&size=20` | `after=eyJpZCI6MTIwfQ&size=20` |
| You get | The rows, and how many there are in all | The rows, and the mark for the next ones |
| Page 57 at once | yes | no, only the next one |
| Far behind in a long list | Slow: the database counts through all rows before it | Fast |
| Somebody adds a row meanwhile | You may see a row twice, or miss one | No problem |
| Good for | Tables in an office program | Endless lists on a phone |

> Accept only fields that you know for `sort` and for filters, and answer 400 to all others. Otherwise a caller can sort by a field that you wanted to hide, or by one without an index.

### Versions

`/api/v1/students` :: The version in the path. Simple, and easy to see
`API-Version: 1` :: The version in a header. The address stays the same

`?version=1` :: Behind the question mark. Easy, but it gets lost easily
`Accept: application/vnd.shop.v1+json` :: In the wanted format. Exact, but hard to try in a browser

| This breaks old clients | This usually does not |
| Remove or rename a field | A new field in the answer |
| Another type: `"5"` instead of `5` | A new address |
| A field gets another meaning | A new field in the request that may be missing |
| A field must now be sent | A new filter that may be missing |
| Another status code for the same case | |

A good client ignores fields that it does not know. So you can add things without a new version. Take a new version only for the left column.

::: flow | How an old version ends. Nobody should find out by an error.
a 0,0 box Tell everybody, with a date
b 1,0 box Describe how to change
c 2,0 box Send the two headers
d 3,0 strong Count who still uses it
e 4,0 end Switch it off
a > b
b > c
c > d
d > e
:::

```http These two headers warn programs
Deprecation: @1798761600
Sunset: Thu, 01 Jul 2027 00:00:00 GMT
```

`Deprecation` says since when the address is outdated, in seconds since 1970. `Sunset` says when it will be gone.

## Status codes

The first digit says it all: 2 is good, 3 is look elsewhere, 4 is a mistake of the client, 5 is a mistake of the server.

| Code | Name | When |
| 200 | OK | It worked, and here is the answer |
| 201 | Created | Something new exists, see `Location` |
| 202 | Accepted | I have it, but the work is not done yet |
| 204 | No Content | It worked, and there is nothing to send. Usual after `DELETE` |
| 304 | Not Modified | Your copy is still right |
| 400 | Bad Request | I cannot read it, or a field is wrong |
| 401 | Unauthorized | I do not know who you are. Log in |
| 403 | Forbidden | I know you, but you may not do this |
| 404 | Not Found | This does not exist |
| 405 | Method Not Allowed | The address is right, the method is not |
| 406 | Not Acceptable | I cannot answer in the format of your `Accept` |
| 409 | Conflict | It does not fit with what is there, such as an email that is taken |
| 412 | Precondition Failed | Somebody has changed it since you read it, see `If-Match` |
| 415 | Unsupported Media Type | Mostly a forgotten `Content-Type: application/json` |
| 422 | Unprocessable Content | I can read it, but the values make no sense. Many APIs send 400 instead |
| 429 | Too Many Requests | Slow down |
| 500 | Internal Server Error | A mistake in the program |
| 502 | Bad Gateway | The server behind me gave a broken answer |
| 503 | Service Unavailable | Not now, try later |
| 504 | Gateway Timeout | The server behind me did not answer in time |

::: flow | Which code? Ask these questions from left to right.
a 0,0 xor Can I read it?
b 1,0 xor Who are you?
c 2,0 xor Allowed?
d 3,0 xor Is it there?
e 4,0 strong 200, 201, 204
a1 0,1 box 400
b1 1,1 box 401
c1 2,1 box 403
d1 3,1 box 404
a > b
b > c
c > d
d > e
a > a1 : no
b > b1 : unknown
c > c1 : no
d > d1 : no
:::

> Never send 200 with an error inside. Programs look at the code, not at your text.

### A good error

```http The usual form (RFC 9457)
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json

{
  "type": "https://api.example.com/errors/wrong-fields",
  "title": "Some fields are wrong",
  "status": 400,
  "detail": "Please correct 1 field and send it again.",
  "instance": "/api/students",
  "code": "WRONG_FIELDS",
  "requestId": "7f3a",
  "errors": [ { "field": "email", "message": "must be an email address" } ]
}
```

The first five names are fixed, and none of them must be there. All others, such as `code`, you may add yourself.

- The same form for every error, so that a client needs only one piece of code for it.
- `code` is for programs and never changes. The texts are for people, and you may improve them.
- Say what the caller can do now.
- Never send a stack trace, SQL, names of classes or servers, or a token.

## JSON

```json All six kinds of values
{
  "fullName": "Mina Rao",
  "age": 21,
  "active": true,
  "address": null,
  "courses": ["Java", "SQL"],
  "contact": { "email": "mina@example.com" }
}
```

- Names and texts stand in double quotes. There is no comma after the last one, and there are no comments.
- JSON has no date. Send a text such as `"2026-03-14T09:30:00Z"`.
- Send money as a whole number of cents, or as a text. A number with a point may be rounded.

## The example: students

The API saves a student, reads one or many, changes and deletes. Each part has one task:

::: flow | The way of a request through the program, and back again.
a 0,0 person Client
b 1,0 strong Controller
c 2,0 box Service
d 3,0 box Repository
e 4,0 db MySQL
a > b : JSON
b > c
c > d
d > e : SQL
:::

~ Controller :: Knows HTTP: addresses, methods and status codes
~ Service :: Knows the rules: an email may be used only once, a password is never saved as it is
~ Repository :: Knows the database. Spring writes the code for it
~ Entity :: One row of the table, as an object
~ Request and response :: What comes in and what goes out. The password goes in, but it never comes out

```text The folders
students/
  pom.xml
  src/main/java/com/example/students/
    StudentsApplication.java
    Student.java
    StudentRepository.java
    StudentMessages.java
    StudentService.java
    StudentController.java
    ApiErrors.java
  src/main/resources/application.properties
  src/test/java/com/example/students/StudentApiTest.java
```

### Step 1: the project

You can also let https://start.spring.io make it. Choose Spring Web, Validation, Spring Data JPA, MySQL Driver and H2, then add `spring-security-crypto` by hand.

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
  <artifactId>students</artifactId>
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
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.security</groupId>
      <artifactId>spring-security-crypto</artifactId>
    </dependency>
    <dependency>
      <groupId>com.mysql</groupId>
      <artifactId>mysql-connector-j</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc-test</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>com.h2database</groupId>
      <artifactId>h2</artifactId>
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

### Step 2: the database

```sql Once, in MySQL
CREATE DATABASE school;
CREATE USER 'school'@'localhost' IDENTIFIED BY 'choose-a-password';
GRANT ALL ON school.* TO 'school'@'localhost';
```
```properties application.properties
spring.application.name=students
spring.datasource.url=jdbc:mysql://localhost:3306/school
spring.datasource.username=school
spring.datasource.password=${DB_PASSWORD}
spring.jpa.open-in-view=false

# only while you learn
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

`${DB_PASSWORD}` :: Comes from outside, so the password is not in your files
`ddl-auto=update` :: Hibernate makes the table for you. For a real system take `validate`, and change tables with Flyway
`show-sql=true` :: Shows every SQL command in the window

### Step 3: the start

```java StudentsApplication.java
package com.example.students;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;

@SpringBootApplication
public class StudentsApplication {
    public static void main(String[] args) {
        SpringApplication.run(StudentsApplication.class, args);
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();
    }
}
```

### Step 4: the table as an object

```java Student.java
package com.example.students;

import jakarta.persistence.*;

@Entity
@Table(name = "student")
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    private String address;

    protected Student() { }   // JPA needs this one

    public Student(String fullName, String email, String passwordHash, String address) {
        this.fullName = fullName;
        this.email = email;
        this.passwordHash = passwordHash;
        this.address = address;
    }

    public void change(String fullName, String email, String address) {
        this.fullName = fullName;
        this.email = email;
        this.address = address;
    }

    public void moveTo(String address) {
        this.address = address;
    }

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getAddress() { return address; }
}
```

`@Entity` :: This class is a table
`@Id` and `@GeneratedValue` :: The key. MySQL counts it up by itself
`@Column(unique = true)` :: The database itself refuses a second row with this email

### Step 5: the database access

```java StudentRepository.java
package com.example.students;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Page<Student> findByFullNameContainingIgnoreCase(String name, Pageable page);
}
```

You write no SQL. `save`, `findById`, `findAll` and `delete` are already there, and Spring reads the rest from the name of the method.

### Step 6: what goes in and out

```java StudentMessages.java
package com.example.students;

import jakarta.validation.constraints.*;

record NewStudent(
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank @Size(min = 12, max = 100) String password,
        @Size(max = 255) String address) {

    @Override
    public String toString() {   // so that no log shows the password
        return "NewStudent[email=" + email + "]";
    }
}

record StudentChange(
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Email @Size(max = 255) String email,
        @Size(max = 255) String address) {
}

record AddressChange(@NotBlank @Size(max = 255) String address) {
}

record StudentResponse(Long id, String fullName, String email, String address) {
    static StudentResponse of(Student s) {
        return new StudentResponse(s.getId(), s.getFullName(), s.getEmail(), s.getAddress());
    }
}
```

### Step 7: the rules

```java StudentService.java
package com.example.students;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentService {
    private final StudentRepository students;
    private final PasswordEncoder encoder;

    StudentService(StudentRepository students, PasswordEncoder encoder) {
        this.students = students;
        this.encoder = encoder;
    }

    @Transactional
    public StudentResponse register(NewStudent n) {
        String hash = encoder.encode(n.password());
        Student made = new Student(n.fullName(), n.email(), hash, n.address());
        return StudentResponse.of(students.save(made));
    }

    @Transactional(readOnly = true)
    public Page<StudentResponse> search(String name, Pageable page) {
        return students.findByFullNameContainingIgnoreCase(name, page)
            .map(StudentResponse::of);
    }

    @Transactional(readOnly = true)
    public StudentResponse find(Long id) {
        return StudentResponse.of(load(id));
    }

    @Transactional
    public StudentResponse replace(Long id, StudentChange c) {
        Student student = load(id);
        student.change(c.fullName(), c.email(), c.address());
        return StudentResponse.of(student);   // saved at the end by itself
    }

    @Transactional
    public StudentResponse move(Long id, AddressChange c) {
        Student student = load(id);
        student.moveTo(c.address());
        return StudentResponse.of(student);
    }

    @Transactional
    public void delete(Long id) {
        students.delete(load(id));
    }

    private Student load(Long id) {
        return students.findById(id)
            .orElseThrow(() -> new StudentNotFound(id));
    }
}

class StudentNotFound extends RuntimeException {
    StudentNotFound(Long id) {
        super("There is no student " + id);
    }
}
```

### Step 8: the addresses

```java StudentController.java
package com.example.students;

import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentService service;

    StudentController(StudentService service) {
        this.service = service;
    }

    @PostMapping
    ResponseEntity<StudentResponse> register(@Valid @RequestBody NewStudent student) {
        StudentResponse made = service.register(student);
        URI place = URI.create("/api/students/" + made.id());
        return ResponseEntity.created(place).body(made);
    }

    @GetMapping
    PagedModel<StudentResponse> list(
            @RequestParam(defaultValue = "") String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int from = Math.max(page, 0);
        int many = Math.clamp(size, 1, 100);
        return new PagedModel<>(
            service.search(name, PageRequest.of(from, many, Sort.by("id"))));
    }

    @GetMapping("/{id}")
    StudentResponse one(@PathVariable Long id) {
        return service.find(id);
    }

    @PutMapping("/{id}")
    StudentResponse replace(@PathVariable Long id, @Valid @RequestBody StudentChange change) {
        return service.replace(id, change);
    }

    @PatchMapping("/{id}")
    StudentResponse move(@PathVariable Long id, @Valid @RequestBody AddressChange change) {
        return service.move(id, change);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
```

`@RestController` :: The methods return data, and Spring turns it into JSON
`@RequestBody` :: Make an object from the JSON of the request
`@Valid` :: Check the fields first. Without it, `@NotBlank` and the others do nothing
`@PathVariable` :: The `5` in `/students/5`
`@RequestParam` :: The `mina` in `?name=mina`

### Step 9: the errors

```java ApiErrors.java
package com.example.students;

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
    ProblemDetail missing(StudentNotFound e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail taken(DataIntegrityViolationException e) {
        return ProblemDetail.forStatusAndDetail(
            HttpStatus.CONFLICT, "This email is already in use");
    }

    @ExceptionHandler
    ProblemDetail wrongFields(MethodArgumentNotValidException e) {
        Map<String, String> errors = new TreeMap<>();
        for (FieldError f : e.getBindingResult().getFieldErrors()) {
            errors.put(f.getField(), f.getDefaultMessage());
        }
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setProperty("errors", errors);
        return problem;
    }
}
```

> Do not catch every `Exception` and answer 400. Then a mistake in your own program looks like a mistake of the caller, and nobody finds it.

### Step 10: start it and try it

```bash Start
export DB_PASSWORD='choose-a-password'   # PowerShell: $env:DB_PASSWORD = "..."
mvn spring-boot:run
```

```bash Save a student
curl -i -X POST http://localhost:8080/api/students \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Mina Rao","email":"mina@example.com","password":"river-stone-42","address":"Pune"}'
```
```http 201 Created
HTTP/1.1 201
Location: /api/students/1
Content-Type: application/json

{"id":1,"fullName":"Mina Rao","email":"mina@example.com","address":"Pune"}
```

```bash Read, change, delete
curl http://localhost:8080/api/students/1
curl "http://localhost:8080/api/students?name=mina&page=0&size=10"

curl -X PUT http://localhost:8080/api/students/1 \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Mina Rao","email":"mina.rao@example.com","address":"Delhi"}'

curl -X PATCH http://localhost:8080/api/students/1 \
  -H "Content-Type: application/json" \
  -d '{"address":"Mumbai"}'

curl -i -X DELETE http://localhost:8080/api/students/1
```

| Try this | Answer |
| The same email again | 409, "This email is already in use" |
| A password with 5 letters | 400, with `errors.password` |
| `GET /api/students/99` | 404, "There is no student 99" |
| `GET /api/students/abc` | 400, because `abc` is not a number |
| Without the `Content-Type` header | 415 |
| `DELETE /api/students` | 405, because only one student can be deleted |

```json The answer for a wrong field
{
  "status": 400,
  "title": "Bad Request",
  "errors": { "password": "size must be between 12 and 100" }
}
```

On Windows, use these commands in Git Bash, because PowerShell reads the quotes differently.

With Postman: choose POST, write the address, then Body, raw, JSON. Put the JSON in and press Send.

### Step 11: a test

```java StudentApiTest.java
package com.example.students;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:test",
    "spring.datasource.username=sa",
    "spring.datasource.password="
})
@AutoConfigureMockMvc
class StudentApiTest {
    @Autowired MockMvcTester mvc;

    MvcTestResult post(String email, String password) {
        return mvc.post().uri("/api/students")
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"fullName": "Mina", "email": "%s", "password": "%s"}
                """.formatted(email, password))
            .exchange();
    }

    @Test
    void savesAndNeverShowsThePassword() {
        MvcTestResult answer = post("a@example.com", "river-stone-42");
        assertThat(answer).hasStatus(201);
        assertThat(answer).bodyJson().doesNotHavePath("$.password");
    }

    @Test
    void refusesTheSameEmailTwice() {
        post("b@example.com", "river-stone-42");
        assertThat(post("b@example.com", "river-stone-42")).hasStatus(409);
    }

    @Test
    void refusesAShortPassword() {
        assertThat(post("c@example.com", "short")).hasStatus(400);
    }

    @Test
    void saysWhenNobodyIsThere() {
        assertThat(mvc.get().uri("/api/students/99")).hasStatus(404);
    }
}
```

`mvn test` runs it. It uses H2, a small database in memory, so MySQL need not run.

> In this example everybody may call everything. Before real people use it, add a login. The Spring Boot sheet shows it under Security and Tokens.

### Mistakes in many examples

| You often see | Better | Why |
| The password saved as it came | Save a hash of it | If the table is stolen, the passwords are not |
| The password in `toString()` | Leave it out | Otherwise it stands in the log |
| The entity as `@RequestBody` | A record of its own | Otherwise a caller can also set the `id` |
| 202 after saving | 201 with `Location` | 202 means: not done yet |
| `catch (Exception e)` and "Fail" | One class for errors | The caller learns what is wrong |
| `@CrossOrigin("*")` | Only your own website | Otherwise every website can use the API from a browser |
| `@Autowired` on a field | The constructor | The class can be tested without Spring, and nothing is forgotten |
| `findAll()` in the answer | Pages | With a million rows the program falls over |

## Call it from a web page

```js JavaScript in the browser
const answer = await fetch("https://api.example.com/api/students", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(student),
});
if (!answer.ok) throw new Error(`Status ${answer.status}`);
const made = await answer.json();
```
```java Allow this one website
@Configuration
class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("https://www.example.com")
            .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE");
    }
}
```

`fetch` does not throw an error for 404 or 500, so look at `answer.ok`.

CORS is a rule of the browser: a page may read answers only from its own address, unless the other server allows it. It does not protect your API, because Postman and other servers do not ask.

## Who is calling?

~ API key :: A long secret text in a header, for programs. Easy, but it is one key for everything
~ Basic :: Name and password with every request. Only over HTTPS, and only for simple cases
~ Bearer token (JWT) :: After the login you get a signed token for a short time. The server checks the signature and needs no list of logins
~ OAuth 2 :: Another service does the login, as in "Sign in with Google"
~ Session cookie :: Good for a website with its own server. Protect it against CSRF

::: flow | With a token. The password travels only once. After that, each request brings the token, and the server remembers nothing.
a 0,0 box Log in once
b 1,0 box Get a token
c 2,0 box Ask with the token
d 3,0 strong Server checks it
e 4,0 box Data
a > b
b > c
c > d
d > e
e ..> c : again
:::

| | Authentication | Authorisation |
| Asks | Who are you? | May you do this? |
| With | Password, token, certificate | Role, owner, scope |
| If not | 401 | 403 |

~ mTLS :: Both sides show a certificate, not only the server. Common between services

### What is in a token

A JWT has three parts with points between them: `header.payload.signature`. The payload is a small JSON with these names:

| Name | Means |
| `sub` | Who it is about, mostly the number of the user |
| `iss` | Who made the token |
| `aud` | For which API it is |
| `exp` | Until when it is good |
| `iat` | When it was made |
| `jti` | The number of this token |
| `scope` or `roles` | What the person may do |

> The token is signed, not encrypted. Everybody who has it can read it. So put no secrets into it.

What the server must check, each time: the signature, with an algorithm that you have chosen and not the one that the token names. Then `iss`, `aud` and `exp`. Then whether `scope` or `roles` are enough for this request.

| | Access token | Refresh token |
| For | Asking the API | Getting a new access token |
| Good for | Minutes | Days or weeks |
| Goes to | The API, with each request | Only the server for the login |
| If stolen | Ends soon by itself | Dangerous. Give a new one at each use, and block the old one |

### Log in with another service (OAuth 2)

~ Resource owner :: You, the person
~ Client :: The app that would like to do something for you
~ Authorization server :: Does the login and makes the tokens, such as Keycloak or Google
~ Resource server :: The API with your data

::: flow | The app never sees your password. It only gets a code, and changes it for a token.
a 0,0 person You
b 1,0 box App
c 2,0 strong Login server
d 2,1 box Code
e 1,1 box App sends code and secret
f 0,1 box Tokens
a > b : log in
b > c : hash of a secret
c > d : you agree
d > e
e > f
:::

The small secret is new for each login. At the beginning, the app sends only its hash, and at the end the secret itself. So a stolen code is worth nothing to a thief. This is called PKCE, and today every app should use it.

> OAuth 2 says what an app may do. Who the person is, says OpenID Connect, which stands on top of it.

### CSRF: when the browser helps the thief

A browser adds cookies by itself, also when another website sends the request. So a bad page can press "pay" in your name. If your login is a cookie, set `SameSite=Lax` or `Strict` on it and use a CSRF token. If the token comes in the `Authorization` header, the browser does not add it by itself, and this trick does not work.

## Safe and strong

- Always HTTPS. Without it, everybody on the way can read passwords and tokens.
- Check every field on the server, even if the web page checks it too.
- Ask at every single thing whether this person may see it. `/orders/7` may belong to somebody else.
- No passwords and no personal data in the address, because addresses stand in logs.
- Limit how often one caller may ask, and answer 429.
- Set a highest size for bodies and for pages.
- Tell the caller nothing about the inside: no SQL and no stack trace in an error.

### Do not pay twice

A client sends `POST /payments`, and the network breaks. Did it arrive? The client gives each payment its own number and sends the same number when it tries again. The server remembers the numbers.

::: flow | The second request does not pay again. It gets the answer of the first one.
a 0,0 person Client
b 1,0 xor Key known?
c 2,0 strong Pay and save
d 1,1 box First answer
a > b : key 7f3a
b > c : no
b > d : yes
:::

```http
POST /payments HTTP/1.1
Idempotency-Key: 7f3a9c52-0b1e-4c7e-9a55-1f0d6c2e8b11
```

| The server keeps | Why |
| The key | To know it again. It must be unique in the table, so that two equal requests at the same moment cannot both win |
| A hash of the request | The same key with another amount is a mistake: answer 422 |
| Running, done or failed | If the first one still runs, answer 409 |
| Status code and body | To send the same answer again |
| An end, such as 24 hours | Then the row can go |

### Try again, but politely

| Try again | Do not try again |
| No answer, or the time is over | 400, 422: it will be wrong again |
| 408, 429, 502, 503, 504 | 401, 403, 404: first something must change |

```js Three more tries, each time a longer pause
async function getWithRetry(url, tries = 4) {
  for (let i = 0; ; i++) {
    let wait = Math.random() * 1000 * 2 ** i;          // up to 1, 2, 4 seconds
    try {
      const answer = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (![408, 429, 502, 503, 504].includes(answer.status)) return answer;
      if (i === tries - 1) return answer;
      const after = Number(answer.headers.get("Retry-After"));
      if (after > 0) wait = after * 1000;               // the server knows best
    } catch (error) {
      if (i === tries - 1) throw error;
    }
    await new Promise((next) => setTimeout(next, wait));
  }
}
```

The pause is random on purpose. Otherwise all clients come back at the same second and knock the server over again. A `POST` may be sent again only with a key as above.

### Do not overwrite others

1. `GET /students/5` answers with `ETag: "v3"`.
2. The change is sent with `If-Match: "v3"`.
3. If somebody else was faster, the version is now `v4`, and the server answers 412. Read again, then change.

## Describe your API

OpenAPI is the usual format to describe a REST API. Tools make a page from it on which people can try everything, or code for a client.

```yaml openapi.yaml
openapi: 3.1.0
info:
  title: Students
  version: "1.0"
paths:
  /api/students/{id}:
    get:
      summary: One student
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      responses:
        "200":
          description: The student
        "404":
          description: There is no such student
```

```yaml The same form in several places
components:
  schemas:
    Student:
      type: object
      required: [id, fullName]
      properties:
        id:
          type: integer
        fullName:
          type: string
          examples: ["Mina Rao"]
# and in the answer:
#   content:
#     application/json:
#       schema:
#         $ref: "#/components/schemas/Student"
```

| Tool | Does |
| Swagger UI | A page that shows the API and lets you try it |
| Swagger Editor | Write the file and see mistakes at once |
| OpenAPI Generator | Makes code for clients and servers from the file |
| springdoc-openapi | Makes the file from your Spring controllers |

| | File first | Code first |
| Begin with | `openapi.yaml`, and everybody agrees on it | The controllers, and a tool writes the file |
| Good | Several teams can start at once | Quick, and the file fits the code |
| Take care | The code must follow the file. Check it in the pipeline | Without notes in the code, the file says little |

For each address, write down: what it does, who may use it, all fields with an example, every status code with an example, and the limits.

## Test an API

::: flow | Many tests are small and fast, few go through everything.
a 0,0 strong One class
b 1,0 box One controller
c 2,0 box With a database
d 3,0 box Contract
e 4,0 box Whole way
a > b
b > c
c > d
d > e
:::

| Try this | You expect |
| Everything right | 200, 201 or 204, and the right body |
| A field is missing, empty or too long | 400, and the name of the field |
| The smallest and the largest value, and one beyond | Works, works, 400 |
| A number that does not exist | 404 |
| The same `POST` twice | 409, or the same answer with a key |
| No token, an old token, the token of somebody else | 401, 401, 403 or 404 |
| Too many requests | 429 with `Retry-After` |
| The service behind it is slow | A clear error after a few seconds, not a long silence |

```java From outside, with REST Assured
given()
    .baseUri("http://localhost:8080")
.when()
    .get("/api/students/1")
.then()
    .statusCode(200)
    .body("id", equalTo(1))
    .body("fullName", equalTo("Mina Rao"));
```

It needs two libraries for the tests: `io.rest-assured:rest-assured` and, since version 7, also `io.rest-assured:json-path-gpath`.

A contract test protects two teams from each other. The client writes down which requests it sends and which fields it needs. The server runs this file as a test before each release. Tools for it are Pact and Spring Cloud Contract.

| Measure | Says |
| p95, p99 | 95 or 99 of 100 requests are faster than this. The average hides the slow ones |
| Requests in a second | How much it can carry |
| Share of errors | How many end with a 5xx |
| Size of the answer | Large answers are slow on a phone |

> Each test makes its own data and cleans up after itself. Never test with real people's data.

## REST and others

| | How it works | Good for |
| REST | Addresses and methods, mostly JSON | Most public APIs |
| GraphQL | One address, and the client writes which fields it wants | Many different screens over the same data |
| gRPC | Calls like functions, small binary messages | Fast traffic between your own services |
| SOAP | XML with a strict contract | Older systems of banks and offices |
| WebSocket | A line that stays open in both directions | Chat, games |

## Before others use it

- Addresses are things in the plural, and the method says what happens.
- Every case has the right status code, and every error the same form.
- Lists come in pages, with a highest size.
- `POST` for money or orders takes an `Idempotency-Key`.
- HTTPS, a login, a check of the rights at every thing, and a limit for requests.
- There is a version, and a plan for the next one.
- The OpenAPI file fits the code, and the pipeline checks it.
- Each request has a number that stands in all logs.

## Questions in interviews

~ What is REST? :: A style for APIs: things have addresses, a few HTTP methods work on all of them, and the server remembers nothing between requests
~ PUT or POST? :: `POST` creates, and the server chooses the address. `PUT` puts a whole thing at an address that you know, and you may repeat it
~ PUT or PATCH? :: `PUT` replaces everything, `PATCH` changes a part
~ What does idempotent mean? :: To send it twice has the same effect as once. `GET`, `PUT` and `DELETE` are, `POST` is not
~ What does stateless mean? :: Each request brings everything. So any server can answer it, and you can simply add more servers
~ 401 or 403? :: 401: I do not know you. 403: I know you, but no
~ `@Controller` or `@RestController`? :: `@RestController` is `@Controller` with `@ResponseBody`: the methods return data, not the name of a page
~ `@PathVariable` or `@RequestParam`? :: The first comes from the path, `/students/5`. The second comes from behind the question mark, `?page=2`
~ Why not send the entity? :: The table and the API could no longer change on their own, and private fields could get out
~ How do you handle errors? :: One `@RestControllerAdvice` for all controllers, the right status code, and a body in the same form every time
~ `Content-Type` or `Accept`? :: The first describes the body that I send. The second says what I would like to get
~ How do you avoid a double payment? :: The client sends an `Idempotency-Key`. The server keeps it with the answer, and for the same key it only repeats the answer
~ Page number or cursor? :: Page numbers are simple and allow a jump. A cursor stays fast and right in long lists that change
~ What changes break an API? :: To remove or rename a field, change its type or meaning, or demand a new one. To add something optional does not
~ Is a JWT encrypted? :: No, only signed. Everybody can read it, but nobody can change it unseen
