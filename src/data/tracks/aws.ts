import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";

export const aws: Track = {
  id: "aws",
  title: "AWS",
  description: "Permissions, networking, compute and messaging: what a Java service needs to run safely in the cloud.",
  lessons: [
    {
      slug: "permissions-with-iam",
      title: "Permissions with IAM",
      summary: "Read an IAM policy with confidence, and use roles so that your application never holds a long-lived key.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Every call to AWS is checked by IAM. It asks who is calling, what they want to do, and which resource they want to do it to. If no policy allows the call, the answer is no."),
        code("Policy for a service that reads invoices", `
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::acme-invoices/*"
  }]
}`),
        text("The service can download invoices and do nothing else. It cannot list the bucket, because that is a separate action on the bucket itself."),
        heading("How a decision is made"),
        steps(
          "Everything starts out denied.",
          "A matching allow permits the call.",
          "A matching deny in any policy overrides every allow.",
        ),
        heading("Roles instead of keys"),
        text("A role is an identity that something can take on for a while. Attach one to an ECS task or a Lambda function, and AWS provides temporary credentials that renew themselves. The SDK finds them without any configuration."),
        code("No credentials in the code", `
S3Client s3 = S3Client.create();   // uses the role of the running task`),
        note("If you find an access key in a configuration file, treat it as leaked. Deactivate it, replace it with a role, and check what it was used for."),
      ],
      check: {
        question: "One policy allows s3:DeleteObject and another explicitly denies it. What is the result?",
        options: ["Allowed, because allow is more specific", "Denied, because an explicit deny always wins", "It depends on which was created first", "AWS reports a policy conflict"],
        answer: 1,
        why: "An explicit deny in any applicable policy overrides every allow.",
      },
    },
    {
      slug: "networks-and-security-groups",
      title: "Networks and security groups",
      summary: "Lay out a VPC with public and private subnets, and let only the right parts of your system talk to each other.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("A VPC is your own private network inside AWS. You divide it into subnets, and each subnet lives in one availability zone. Use at least two zones, so that losing one does not take everything down."),
        heading("Public and private"),
        text("A subnet is public if its route table sends internet traffic to an internet gateway. That is the only difference. A typical layout puts very little there."),
        list(
          "Public subnets: the load balancer.",
          "Private subnets: your application.",
          "Private subnets with no route out: the database.",
        ),
        text("If the application needs to call an outside API, its traffic leaves through a NAT gateway. Replies can come back, but nobody outside can start a connection."),
        heading("Security groups"),
        text("A security group is a set of allow rules around a resource. A rule can name another security group as its source, so you never have to track addresses."),
        code("Three groups, each trusting only the one before", `
load-balancer   allows 443  from anywhere
application     allows 8080 from load-balancer
database        allows 5432 from application`),
        text("Security groups are stateful. If a request is allowed in, its reply is allowed out. Network ACLs apply to whole subnets and are not stateful, so they need rules in both directions."),
        note("A connection that times out usually points to a security group or a route. A connection that is refused reached the machine, but nothing was listening."),
      ],
      check: {
        question: "What makes a subnet public?",
        options: ["Its name", "A route to an internet gateway", "Having a security group", "Being in the first availability zone"],
        answer: 1,
        why: "Only the route table decides. Resources in it also need a public address to be reachable.",
      },
    },
    {
      slug: "choosing-where-to-run",
      title: "Choosing where to run",
      summary: "Compare EC2, ECS on Fargate and Lambda for a Java service, based on traffic, limits and upkeep.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("The main difference between the options is how much of the machine you look after. The more AWS handles, the less you maintain and the more limits you accept."),
        heading("EC2: a whole server"),
        text("You choose the machine and patch its operating system. It makes sense when you need special hardware, unusual software or full control."),
        heading("ECS on Fargate: a container"),
        text("You supply an image and say how much processor and memory it needs. AWS finds somewhere to run it. For a Spring Boot service with steady traffic, this is a sensible default."),
        heading("Lambda: a function"),
        text("Your code runs when an event arrives and you pay for the time it takes. It fits uneven traffic and small jobs, such as resizing an uploaded image."),
        list(
          "One run can last 15 minutes at most.",
          "The first request to a new instance has to wait for the JVM to start. SnapStart shortens this by restoring a saved snapshot.",
          "Each instance handles one request at a time by default, so a traffic spike can open a flood of database connections. RDS Proxy can absorb them.",
        ),
        code("A rough guide", `
steady traffic, normal web service     ECS on Fargate
short jobs, long quiet periods         Lambda
special hardware or system access      EC2`),
        note("Tell the JVM how much of the container's memory it may use, for example with `-XX:MaxRAMPercentage=75`. The heap is not the only thing that needs space."),
      ],
      check: {
        question: "A nightly report takes 40 minutes to build. Which option is ruled out for a single run?",
        options: ["EC2", "ECS on Fargate", "Lambda", "None of them"],
        answer: 2,
        why: "A Lambda function can run for at most 15 minutes. A scheduled Fargate task has no such limit.",
      },
    },
    {
      slug: "queues-topics-and-streams",
      title: "Queues, topics and streams",
      summary: "Choose between SQS, SNS and Kafka on AWS by asking who reads a message and whether it needs replaying.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("AWS offers several ways to pass messages, and they solve different problems. Two questions settle most cases. How many different readers are there? Does anyone need to read old messages again?"),
        heading("SQS: work to be done once"),
        text("A queue holds messages until a worker deletes them. When a worker takes one, it is hidden from the others for a period called the visibility timeout. If the worker crashes, the message reappears."),
        text("Set that timeout longer than your slowest job. If it is too short, a second worker picks up the message while the first is still busy."),
        heading("SNS: tell several systems"),
        text("A topic pushes each message to all of its subscribers and does not keep it. A common design gives each subscriber its own SQS queue, so a system that is down can catch up later."),
        code("One event, two independent readers", `
order placed -> SNS topic -> SQS queue -> email service
                          -> SQS queue -> warehouse service`),
        heading("Kafka on MSK: a history to replay"),
        text("Choose Kafka when readers need to go back in time, when order per key matters at high volume, or when many teams read the same events. You get more, and you have more to run."),
        note("Standard SQS queues can deliver a message twice and out of order. FIFO queues keep order within a message group, at lower throughput."),
      ],
      check: {
        question: "Three systems must each receive every order event, and one is often offline. What fits best with little upkeep?",
        options: ["One SQS queue shared by all three", "An SNS topic with an SQS queue for each system", "Direct HTTP calls", "A shared database table"],
        answer: 1,
        why: "SNS copies the event to each queue, and the queue holds it until that system is back. A shared queue would give each event to only one reader.",
      },
    },
    {
      slug: "storing-files-in-s3",
      title: "Storing files in S3",
      summary: "Store and share files with S3 from a Java service, keep them private, and stop old ones from costing money.",
      level: "beginner",
      minutes: 8,
      body: [
        text("S3 stores objects: a name, some bytes and a little metadata. There are no real folders. The key `invoices/2026/a17.pdf` is one long name, and the console draws folders because people like them."),
        code("Storing a file", `
s3.putObject(
    request -> request
        .bucket("acme-invoices")
        .key("2026/a17.pdf")
        .contentType("application/pdf"),
    RequestBody.fromFile(Path.of("a17.pdf")));`),
        text("Once a write succeeds, every later read sees it. There is no way to change part of an object: you replace the whole thing."),
        heading("Keep it private, share by link"),
        text("New buckets block public access, and they should stay that way. To let a customer download one file, create a presigned URL. It carries a signature, works for a limited time, and needs no AWS account."),
        code("A link that works for ten minutes", `
// S3Presigner presigner = S3Presigner.create();  once, at startup
var link = presigner.presignGetObject(request -> request
    .signatureDuration(Duration.ofMinutes(10))
    .getObjectRequest(get -> get.bucket("acme-invoices").key("2026/a17.pdf")));
return link.url();`),
        text("Check that the invoice belongs to the customer before you create the link. After that, anyone who has it can use it until it expires."),
        text("Uploads work the same way with a presigned `PUT`. Large files then go straight to S3 and never pass through your service."),
        heading("Control the cost"),
        list(
          "Lifecycle rules can move objects to cheaper storage after a period, or delete them.",
          "Versioning keeps old copies when an object is replaced or deleted. It saves you from mistakes, and each copy is billed until a rule removes it.",
          "Unfinished multipart uploads are invisible in listings and still cost money. Add a rule that aborts them after a few days.",
        ),
        note("Do not use a customer's file name as the key. Two customers may both upload `scan.pdf`. Generate the key, and store the original name in your database."),
      ],
      check: {
        question: "How should a customer download their private invoice?",
        options: ["Make the bucket public", "Give the customer an access key", "Check that it is theirs, then create a short-lived presigned URL", "Email them the bucket name"],
        answer: 2,
        why: "The bucket stays private, your code decides who gets a link, and the link stops working by itself.",
      },
    },
    {
      slug: "logs-metrics-and-alarms",
      title: "Logs, metrics and alarms",
      summary: "Know when your service is in trouble before customers tell you, using CloudWatch logs, metrics and useful alarms.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("Logs, metrics and traces answer different questions. A metric tells you that something is wrong. A trace tells you where. A log tells you why."),
        heading("Logs you can search"),
        text("On ECS and Lambda, whatever your service prints can go to CloudWatch Logs. Write each entry as one JSON object, and you can filter by field instead of guessing at text."),
        code("One log entry", `
{"level":"ERROR","message":"Payment declined","orderId":"A17","traceId":"7f3c","durationMs":412}`),
        code("CloudWatch Logs Insights", `
fields @timestamp, orderId, durationMs
| filter level = "ERROR" and durationMs > 300
| sort @timestamp desc
| limit 20`),
        text("Never log passwords, tokens or full card numbers. Logs are read by more people, and kept for longer, than you expect."),
        heading("Four numbers for any service"),
        list(
          "Traffic: how many requests arrive.",
          "Errors: what share of them fail.",
          "Latency: how long they take. Look at the slowest 1 percent, because an average hides them.",
          "Saturation: how full the limited things are, such as memory or database connections.",
        ),
        heading("Alarms people trust"),
        text("An alarm should mean that someone has to act now. Alert on what customers feel, such as errors and slow responses. High processor use on its own is not an emergency if every request is still quick."),
        text("Require the problem to last, for example three bad minutes out of five, so that a single spike wakes nobody. And decide what missing data means: a service that has stopped completely reports no errors at all."),
        note("Log groups keep everything forever by default. Set a retention period when you create them, or old logs become a steady part of the bill."),
      ],
      check: {
        question: "Your average response time looks fine, but customers complain. What should you look at?",
        options: ["The number of log lines", "The slowest 1 percent of requests", "The size of the container image", "The number of alarms"],
        answer: 1,
        why: "An average hides a small group of very slow requests. The 99th percentile shows what those customers experience.",
      },
    },
    {
      slug: "comparing-cloud-platforms",
      title: "Comparing cloud platforms",
      summary: "Map what you know about AWS to Azure and Google Cloud, and see which responsibilities stay with you.",
      level: "advanced",
      minutes: 8,
      body: [
        text("The large cloud platforms offer the same building blocks under different names. If you understand one well, you can learn another in weeks. The names are the small part, while permissions and networks differ more."),
        code("The same idea, three names", `
                     AWS              Azure                  Google Cloud
virtual machines     EC2              Virtual Machines       Compute Engine
containers           ECS, Fargate     Container Apps         Cloud Run
Kubernetes           EKS              AKS                    GKE
functions            Lambda           Functions              Cloud Run functions
object storage       S3               Blob Storage           Cloud Storage
managed PostgreSQL   RDS, Aurora      Azure Database         Cloud SQL, AlloyDB
queue                SQS              Service Bus            Pub/Sub
permissions          IAM              Entra ID and RBAC      IAM
monitoring           CloudWatch       Azure Monitor          Cloud Monitoring`),
        heading("Who is responsible for what"),
        text("The provider looks after buildings, hardware and the services it runs. You look after your data, who has access, and how you configure things. The more managed a service is, the less remains for you, but data and access always do. Most cloud data leaks come from a wrong setting on the customer's side."),
        list(
          "Infrastructure as a service, such as EC2: you also maintain the operating system.",
          "Platform as a service, such as Fargate or RDS: you bring code or data.",
          "Software as a service: you manage users and settings.",
        ),
        heading("Should you support several clouds?"),
        text("Running one application on two clouds at once doubles the work and limits you to what both can do. It is seldom worth it. A sensible middle way is to use open standards where they cost little, such as containers, PostgreSQL and OpenTelemetry, and to use special services on purpose where they save you a lot."),
        heading("Keep an eye on cost"),
        list(
          "Label everything with a team and a purpose, and set a budget alert on the first day.",
          "Switch off test environments at night.",
          "Look for forgotten disks, addresses and snapshots.",
          "Data that leaves the cloud or crosses regions costs money, and is easily overlooked in a design.",
          "Once use is steady, commit to a period for a lower price. Not before.",
        ),
        note("In an interview for another cloud, say it openly: \"I know this as SQS, and I would expect the same questions about retries and duplicates here.\" Understanding the idea counts for more than the product name."),
      ],
      check: {
        question: "You use a fully managed database. What remains your responsibility?",
        options: ["Replacing broken disks", "Who has access, and how it is configured", "The building's security", "Nothing"],
        answer: 1,
        why: "The provider runs the service. Access, configuration and the data itself always stay with the customer.",
      },
    },
  ],
  questions: [
    { id: "aws-1", question: "What is the difference between an IAM user and an IAM role?", answer: ["A user is a permanent identity with its own long-lived credentials. A role has no credentials of its own: a trusted person or service assumes it and receives temporary ones.", "Applications should use roles. People should sign in through single sign-on, which also ends in a role."], followUp: "What does a role's trust policy control?" },
    { id: "aws-2", question: "How do you keep a database password out of your code?", answer: ["Store it in Secrets Manager and let the service read it at runtime through its role. Secrets Manager can also change the password on a schedule.", "With RDS you can go further and use IAM authentication, which replaces the password with a short-lived token."], followUp: "How does a running service cope when the password changes?" },
    { id: "aws-3", question: "What is the difference between Multi-AZ and a read replica in RDS?", answer: ["Multi-AZ is about staying available. A standby in another zone receives every write synchronously and takes over if the main instance fails.", "A read replica is about capacity. It is copied asynchronously, so it can serve reads that tolerate slightly old data. A classic single-standby setup does not serve reads at all."], followUp: "What does your application see during a failover?" },
    { id: "aws-4", question: "How would you release a new version without downtime?", answer: ["Run it alongside the old one behind a load balancer, wait for health checks to pass, then move traffic across. A rolling update replaces instances gradually. A blue-green release switches in one step and can switch back quickly.", "Database changes need care, since both versions run at once. Add the new column first, and remove the old one in a later release."], followUp: "What makes a good health check endpoint?" },
    { id: "aws-5", question: "What would you check first when a cloud bill jumps?", answer: ["Open Cost Explorer and group by service, then by usage type, to find what changed and on which day. Then match that to deployments.", "Frequent causes are NAT gateway traffic, logs kept forever, forgotten test environments and oversized instances. Budgets with alerts turn the next surprise into an email."], followUp: "How can a VPC endpoint reduce NAT gateway costs?" },
    { id: "aws-6", question: "How do you choose a DynamoDB partition key?", answer: ["Start from the questions you will ask, because a query must name the partition key. Then make sure that the values spread traffic evenly.", "A customer id is usually good. A status or today's date is usually bad, because most requests hit the same partition."], followUp: "How would you support a second way of looking up the same items?" },
    { id: "aws-7", question: "What is the difference between a region and an availability zone?", answer: ["A region is a geographic area. Within it are several availability zones: separate groups of data centres with their own power and network, linked by fast connections.", "Running in two or more zones protects you from losing one. Running in two regions protects you from much rarer failures, and costs far more in money and complexity."], followUp: "Which services spread across zones for you, and which need you to ask?" },
    { id: "aws-8", question: "When would you use an Application Load Balancer and when a Network Load Balancer?", answer: ["An Application Load Balancer understands HTTP. It can route by path or host name, and can handle TLS and sign-in.", "A Network Load Balancer works with TCP and UDP connections. It suits other protocols, very high connection rates, and cases where you need fixed IP addresses."], followUp: "How does the application find the visitor's real address behind each one?" },
    { id: "aws-9", question: "How should you set up automatic scaling for a web service?", answer: ["Follow a number that rises with load, such as requests per task or processor use, and let target tracking hold it at a chosen level. Set a minimum that survives the loss of a zone, and a maximum that protects your budget and your database.", "New instances take time to start, so scale out early and scale in slowly."], followUp: "What would you scale a queue worker on?" },
    { id: "aws-10", question: "Why define infrastructure as code?", answer: ["Because a file can be reviewed, repeated and compared. Test and production come from the same source, and you can see who changed what and when.", "It works only if people stop making changes by hand. Tools such as Terraform, CloudFormation and the CDK can show where the real setup has drifted from the code."], followUp: "How do you keep secrets out of Terraform's state?" },
    { id: "aws-11", question: "How would you connect a private service to S3 without using the internet?", answer: ["Add a gateway endpoint for S3 to the VPC. Traffic then stays on the AWS network and avoids the NAT gateway and its data charges.", "An endpoint policy can also limit which buckets are reachable, which makes it harder to copy data to someone else's account."], followUp: "How do interface endpoints differ from gateway endpoints?" },
    { id: "aws-12", question: "What are the pillars of a well-architected cloud system?", answer: ["AWS names six: operational excellence, security, reliability, performance efficiency, cost optimisation and sustainability. Azure and Google Cloud have very similar lists.", "They pull against each other. A second region improves reliability and raises cost. Use the list to discuss which matters most for this system."], followUp: "Which of these did your last project neglect?" },
    { id: "aws-13", question: "How would you move an existing application to the cloud?", answer: ["First find out what it depends on and what it is for. Then choose: move it as it is, make small changes such as using a managed database, rebuild it, replace it with a product, or switch it off.", "Moving as it is goes quickly but brings the old problems along. Begin with something small and useful, and settle accounts, network and permissions before the first move."], followUp: "How would you move a large database with only a few minutes of downtime?" },
  ],
};
