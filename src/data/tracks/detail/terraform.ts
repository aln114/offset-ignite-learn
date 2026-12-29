import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const terraformLessons: Lesson[] = [
  {
    slug: "why-describe-servers-in-code",
    title: "Why servers are described in code",
    summary: "Learn what goes wrong when infrastructure is clicked together, which kinds of tools help, and where Terraform fits.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Infrastructure is everything that an application needs in order to run but that is not the application itself: servers, networks, databases, load balancers, permissions, domain names. This lesson explains why people write it down in files. You need no earlier knowledge."),
      heading("A story of two servers"),
      text("Mira works for a small cinema that sells tickets on the web. One Friday she creates a server by hand in the web page of a cloud provider. She clicks through eight forms, installs a web server, opens a port and changes two settings. It works."),
      text("Three months later the cinema needs a second server, exactly like the first. Mira finds the eight forms, but not the two settings. The second server behaves a little differently, and nobody can say why."),
      text("Then a colleague fixes a problem at night directly on the first server and tells no one. Now nobody knows what is really on it, and nobody dares to delete it. Such a machine is often called a snowflake: it exists only once and cannot be made again. The slow movement away from the known state is called drift."),
      heading("The idea"),
      text("Infrastructure as code means that you describe the wanted infrastructure in text files, and a program creates it from them. The files are kept in Git like any other program. This one step brings many things at once."),
      list(
        "Repeatable: the second server comes from the same file, so it is the same.",
        "Readable: whoever wants to know which ports are open reads the file.",
        "Reviewable: a colleague looks at the change before it happens, not after.",
        "Traceable: Git shows who changed what, when, and hopefully why.",
        "Fast: a whole test environment appears in minutes and can be deleted in the evening.",
      ),
      text("Analogy: cooking from memory gives a good soup today. A written recipe gives the same soup next month, even when somebody else cooks."),
      heading("Five kinds of tools"),
      text("The words get mixed up often, so sort them once. Each kind answers another question."),
      list(
        "Scripts: which commands do I type? A Bash script is written quickly. But a script that ran once often fails the second time, because the user or the folder already exists.",
        "Configuration tools, for example Ansible: how should existing servers be set up? They check first and change only what is different. This property has a name: an action is idempotent when doing it twice has the same result as doing it once.",
        "Image tools, for example Packer or Docker: what is inside a finished package? You build an image once and start it many times.",
        "Orchestration tools, for example Kubernetes: which copies run where, and what happens when one dies?",
        "Provisioning tools, for example Terraform, OpenTofu, Pulumi or AWS CloudFormation: which servers, networks, databases and permissions exist at all?",
      ),
      text("The last kind is the topic of this course. In real companies the kinds work together: Terraform creates the network and the cluster, Docker packs the program, Kubernetes runs it."),
      heading("Say what you want, not how"),
      text("There are two ways to describe work. A procedural file lists steps. A declarative file describes the goal, and the tool finds the steps itself. The difference becomes clear on the second day."),
      text("Suppose ten servers are running and you need fifteen. In a script that says \"start servers\", you must write \"start 5 more\". The old file still says 10, so you now need both files, in the right order, to know what exists. In a declarative file you change the number."),
      code("The whole change in a declarative file", `
servers = 15      # it was 10 yesterday`),
      text("The tool compares: 15 wanted, 10 there, so 5 are missing. The file always describes the present, not the history."),
      heading("How Terraform works, in one minute"),
      text("Terraform is a single program. You install it on your laptop or on a build server. It needs no server of its own and no agent, which would be a helper program on each machine."),
      steps(
        "You write files that end in `.tf`.",
        "Terraform reads them and compares them with what it has created before.",
        "It shows a plan: this will be created, changed or deleted.",
        "After your yes, it calls the interface (API) of the cloud provider, the same one that the web page uses.",
        "It writes down what it created, in a file called state.",
      ),
      text("The part that knows a certain cloud is called a provider. There are providers for AWS, Azure and Google Cloud, and also for GitHub, Cloudflare, Datadog and many others."),
      note("One tool for all clouds does not mean one file for all clouds. A server in AWS and a server in Azure have different settings, so the code is different. What you keep is the language and the way of working."),
      heading("Replace or repair"),
      text("A change can reach a server in two ways. You can repair the running machine, or you can build a new one and throw the old one away. The second way is called immutable, which means unchangeable. It avoids drift, because no machine lives long enough to become special."),
      text("It has a price. For a tiny change you must build and roll out a whole image, and that takes minutes instead of seconds. Terraform fits the second way well. Most teams use it for the outer things and never let it log in to a server."),
      heading("When it is too much"),
      text("Not every project needs this. A prototype for one weekend, or one small website on a managed platform, is fine without. The effort pays off when something must be created more than once, when more than one person changes it, or when nobody could rebuild it after a disaster. The last case is the most common, and people notice it last."),
    ],
    check: {
      question: "Ten servers are running. In a declarative tool you change the number from 10 to 12 and start it. What happens?",
      options: ["12 more servers are started", "Two servers are added, because the tool compares the goal with what exists", "Nothing, because the file was already used once", "All servers are deleted and 12 new ones are started"],
      answer: 1,
      why: "A declarative file describes the goal. The tool works out the difference between goal and present.",
    },
  },
  {
    slug: "first-run-on-your-laptop",
    title: "A first run on your own computer",
    summary: "Install Terraform and go once through init, plan, apply and destroy, without a cloud account and without any cost.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Most introductions begin with a cloud account and a credit card. This one does not. Terraform can also manage small things on your own computer, and the steps are the same as in the cloud."),
      heading("Install it"),
      list(
        "Windows: `winget install Hashicorp.Terraform` in a terminal, or download the zip file and put the program into a folder that is on your path.",
        "Mac: `brew tap hashicorp/tap`, then `brew install hashicorp/tap/terraform`.",
        "Linux: use the package source of the maker for your distribution, or unpack the zip file into `/usr/local/bin`.",
      ),
      code("Is it there?", `
terraform version`),
      text("The outputs in this course come from Terraform 1.17.3. OpenTofu is a sister project with nearly the same language. There, you type `tofu` instead of `terraform`. A later lesson compares the two."),
      heading("The first file"),
      text("Make an empty folder and put a file `main.tf` into it. Terraform reads all files that end in `.tf` in the present folder. Their names and their order do not matter."),
      code("main.tf", `
terraform {
  required_version = "~> 1.17"

  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.9"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.8"
    }
  }
}

resource "random_pet" "shop" {
  length = 2
}

resource "local_file" "sign" {
  filename = "\${path.module}/sign.txt"
  content  = "Welcome to \${random_pet.shop.id}\\n"
}`),
      text("The first block says which providers are needed. `local` can write files, and `random` can invent values. Each `resource` block describes one thing that should exist. After the word `resource` come two names: the type, which the provider defines, and a name of your own, which is used only inside your files."),
      text("The interesting part is `random_pet.shop.id`. The file needs a value that belongs to the other resource. So Terraform knows without being told: first the name, then the file."),
      heading("Init: fetch the tools"),
      code("Once for each folder", `
terraform init`),
      text("This command downloads the providers into the hidden folder `.terraform`. It also writes `.terraform.lock.hcl`, which records the exact versions. Commit that second file to Git, but not the folder."),
      text("You may repeat `init` as often as you like. You must repeat it when you add a provider or a module."),
      heading("Plan: look before you act"),
      code("Show what would happen", `
terraform plan`),
      text("The answer is long. This is the important part, shortened:"),
      code("Shortened output of the plan", `
  # local_file.sign will be created
  + resource "local_file" "sign" {
      + content              = (known after apply)
      + filename             = "./sign.txt"
    }

  # random_pet.shop will be created
  + resource "random_pet" "shop" {
      + id        = (known after apply)
      + length    = 2
      + separator = "-"
    }

Plan: 2 to add, 0 to change, 0 to destroy.`),
      text("`(known after apply)` means that the value does not exist yet. The name is invented only while the work is done. In the cloud you see this for addresses and identifiers. `separator` was not in your file. It is a default value of the provider."),
      heading("Apply: do it"),
      code("Do the work", `
terraform apply
cat sign.txt`),
      text("Terraform shows the plan again and waits. Only the word `yes` starts it. In the test for this lesson the file then contained `Welcome to warm-fowl`. You will get another name."),
      text("Now run `terraform plan` again. It says \"No changes. Your infrastructure matches the configuration.\" This calm answer is the goal of every working day with Terraform."),
      heading("Change something"),
      text("Change the word `to` in the file to `at` and look at the plan."),
      code("A change that is really a replacement", `
  # local_file.sign must be replaced
-/+ resource "local_file" "sign" {
      ~ content              = <<-EOT # forces replacement
          - Welcome to warm-fowl
          + Welcome at warm-fowl
        EOT

Plan: 1 to add, 0 to change, 1 to destroy.`),
      text("Read the signs on the left with care, because they are the most important reading skill in this course."),
      list(
        "`+` something new is created.",
        "`~` something is changed in place and lives on.",
        "`-` something is deleted.",
        "`-/+` something is deleted and then created again.",
      ),
      text("For a text file, a replacement is harmless. For a database, the same two characters mean that the data is gone. The words `forces replacement` show which line is the reason."),
      heading("Break it on purpose"),
      text("Apply the change. Then delete `sign.txt` by hand and ask for a plan. Terraform notices that the file is missing and wants to create it again. It compares three things: your files, its notes about earlier work, and the real world."),
      note("Do not fix things by hand next to Terraform. The next run would undo your repair, or would be confused by it. Change the file and apply."),
      heading("Clean up"),
      code("Remove everything that this folder has created", `
terraform destroy`),
      text("There is no undo. In a practice folder this command is your best friend, because forgotten practice servers cost money. In a folder for production, nobody should type it."),
      heading("What goes into Git"),
      code(".gitignore", `
.terraform/
*.tfstate
*.tfstate.*
*.tfplan`),
      text("The files that end in `.tfstate` are the notes of Terraform. They can contain passwords. Where they belong is the topic of a lesson of its own."),
    ],
    check: {
      question: "The plan shows `-/+` in front of a database. What does it mean?",
      options: ["The database gets more memory", "Terraform only refreshes its notes", "The database is copied and then changed", "The old database is deleted and a new, empty one is created"],
      answer: 3,
      why: "`-/+` is a replacement. The line with `forces replacement` names the setting that causes it. Stop and find another way before you say yes.",
    },
  },
  {
    slug: "reading-and-writing-the-language",
    title: "The language: values, types and results",
    summary: "Write files that others can use with their own values: variables, types, local names, outputs and the console.",
    level: "beginner",
    minutes: 12,
    body: [
      text("The language of Terraform is called HCL. It is small. After this lesson you can read most files that you meet, and you can test each expression without creating anything."),
      heading("Blocks and arguments"),
      text("Everything has the same form. A block has a type, sometimes one or two labels, and a body in curly brackets. In the body stand arguments with an equals sign, or more blocks."),
      code("The form of everything", `
resource "local_file" "menu" {      # block with a type and two labels
  filename = "menu.txt"             # argument
  content  = "Popcorn 4\\n"

  lifecycle {                       # block inside a block
    prevent_destroy = true
  }
}`),
      text("You refer to a resource with type, name and attribute: `local_file.menu.filename`. An attribute is a value that belongs to the resource. Some you set yourself, others are filled in by the provider."),
      heading("Variables: values from outside"),
      code("variables.tf", `
variable "seats" {
  description = "Seats per hall"
  type        = map(number)
}

variable "city" {
  description = "City on the sign"
  type        = string
  default     = "Graz"
}`),
      text("A variable is used as `var.city`. If it has no `default`, a value must come from somewhere. There are several places."),
      list(
        "`terraform apply -var 'city=Linz'` on the command line, for one attempt.",
        "A file `terraform.tfvars` with lines such as `city = \"Linz\"`, which is read automatically.",
        "Another file, which you name: `-var-file=stage.tfvars`.",
        "An environment variable with the beginning `TF_VAR_`, for example `TF_VAR_city`.",
      ),
      text("If nothing is found, Terraform asks in the terminal. A value on the command line wins over a file, and a file wins over an environment variable."),
      heading("Types catch mistakes early"),
      list(
        "`string`, `number`, `bool`: one simple value.",
        "`list(string)`: several values in order. The first one has the number 0.",
        "`set(string)`: several values without order and without repeats.",
        "`map(number)`: pairs of a key and a value, all values of the same type.",
        "`object({ ... })`: a fixed form with named fields, each with its own type.",
      ),
      code("A form with fields that may be left out", `
variable "hall" {
  type = object({
    name   = string
    seats  = number
    screen = optional(string, "2D")
  })
}`),
      text("`optional` with a second value gives a default for one field. Someone who writes `seats = \"many\"` gets an error at once, before anything has been created."),
      heading("Locals: a name for an intermediate result"),
      code("locals", `
locals {
  total  = sum(values(var.seats))
  prefix = "tickets-\${lower(var.city)}"
}`),
      text("The block is called `locals`, but you use a value as `local.total`, without the s. A variable is a question to the user of your code. A local is your own calculation, and nobody can change it from outside. Use it when an expression appears twice, or when a good name explains it."),
      heading("Outputs: results for people and programs"),
      code("outputs.tf", `
output "total" {
  description = "Seats of all halls together"
  value       = local.total
}`),
      text("After `apply`, the outputs stand at the end. Later you ask again with `terraform output`. For a script, `terraform output -raw total` gives the value without quotation marks, and `terraform output -json` gives all of them in a form for programs."),
      heading("Text with holes, and conditions"),
      text("Inside double quotes, `${ }` inserts a value: `\"http://${var.host}:8080\"`. A value alone needs no quotes: write `var.city`, not `\"${var.city}\"`."),
      text("A choice between two values is written with a question mark: `var.large ? 200 : 80`. Read it as: if large, then 200, otherwise 80."),
      text("Text over several lines stands between `<<-EOT` and `EOT`. The minus sign lets you indent the lines, and the indentation is removed."),
      heading("Data sources: read without owning"),
      text("A `resource` block says: this should exist, and I take care of it. A `data` block says: this exists already, please look it up."),
      code("Look up an existing network", `
data "aws_vpc" "office" {
  tags = {
    Name = "office"
  }
}`),
      text("You use it with the word `data` in front: `data.aws_vpc.office.id`. Nothing is created and nothing is deleted."),
      heading("The console: try it out"),
      code("Start the console, leave it with exit", `
terraform console
> upper("graz")
"GRAZ"
> cidrsubnet("10.20.0.0/16", 8, 3)
"10.20.3.0/24"
> toset(["b", "a", "b"])
toset([
  "a",
  "b",
])`),
      text("The console knows your variables and your state. When an expression does not work, try it here first. This is much faster than one plan after the other."),
      heading("Order in the folder"),
      text("Terraform joins all `.tf` files of a folder, so the split is only for people. Many teams use the same names everywhere: `variables.tf` for the questions, `outputs.tf` for the answers, `versions.tf` for the providers, and `main.tf` for the rest. If `main.tf` becomes long, cut it by topic, for example `network.tf`."),
      text("`terraform fmt` brings all files into the usual layout. `terraform validate` checks whether names and types fit together. Both are quick and change nothing outside. Run them before each commit."),
    ],
    check: {
      question: "Your code calculates a name prefix from the city. Nobody should be able to set the prefix from outside. What do you use?",
      options: ["A variable with a default", "An output", "A local value", "A data source"],
      answer: 2,
      why: "A variable with a default can still be overwritten by the user. A local value cannot.",
    },
  },
  {
    slug: "a-server-in-the-cloud",
    title: "A first server in the cloud",
    summary: "Describe one web server with its firewall on AWS, understand how the parts depend on each other, and change it.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Now the same steps create something that others can reach. The example uses AWS, because it is widespread. If you use another cloud, the names are different and the thoughts are the same."),
      note("This lesson costs little, but not always nothing. Set a budget alert in your account before you begin, and run `terraform destroy` when you stop. The code was checked with `terraform validate` and applied against a local AWS simulator, not against a real account."),
      heading("Before you begin"),
      text("You need an AWS account and a way to sign in from the terminal. Do not work with the first user of the account, called root, and do not create a permanent key. With AWS CLI 2.32 or later, `aws login` opens the browser and gives your terminal short-lived credentials. In a company you will often use `aws sso login`. The lesson about sign-in explains more."),
      text("Terraform looks in the same places as the AWS command line. If `aws sts get-caller-identity` shows your account, you are normally ready."),
      heading("The provider"),
      code("main.tf, part 1", `
terraform {
  required_version = "~> 1.17"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "eu-central-1"

  default_tags {
    tags = {
      project   = "tickets"
      managedBy = "terraform"
    }
  }
}`),
      text("The `provider` block holds the settings for the cloud. A region is a place in the world with several data centres. `default_tags` puts two labels on everything that supports them. Later, this shows on the bill which project causes which cost, and it tells people not to edit by hand."),
      heading("Which system should run?"),
      text("A server starts from an image, which AWS calls an AMI. Its identifier is different in every region and changes with each new version. So look it up instead of copying it."),
      code("main.tf, part 2", `
data "aws_ami" "linux" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-2023.*-x86_64"]
  }
}`),
      text("`owners` is important. Anyone can publish an image with a nice name. Without this line you might start the image of a stranger."),
      heading("The firewall"),
      text("AWS lets no traffic in by default. A security group is a small firewall around a server. The rules are resources of their own."),
      code("main.tf, part 3", `
resource "aws_security_group" "web" {
  name_prefix = "tickets-web-"
  description = "Web server of the ticket shop"
}

resource "aws_vpc_security_group_ingress_rule" "http" {
  security_group_id = aws_security_group.web.id
  description       = "HTTP from everywhere"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 80
  to_port           = 80
}

resource "aws_vpc_security_group_egress_rule" "all" {
  security_group_id = aws_security_group.web.id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}`),
      text("Ingress is traffic that comes in, and egress is traffic that goes out. `0.0.0.0/0` means every address in the world. That is right for a public website and wrong for a database. `from_port` and `to_port` are the two ends of a range, not source and target."),
      heading("The server"),
      code("main.tf, part 4", `
resource "aws_instance" "web" {
  ami                         = data.aws_ami.linux.id
  instance_type               = "t3.micro"
  vpc_security_group_ids      = [aws_security_group.web.id]
  user_data_replace_on_change = true

  user_data = <<-EOT
    #!/bin/bash
    dnf install -y nginx
    echo "Two seats left" > /usr/share/nginx/html/index.html
    systemctl enable --now nginx
  EOT

  metadata_options {
    http_tokens = "required"
  }

  tags = {
    Name = "tickets-web"
  }
}

output "address" {
  description = "Open this in a browser"
  value       = "http://\${aws_instance.web.public_dns}"
}`),
      text("`user_data` is a script that runs once, at the very first start. This is the reason for `user_data_replace_on_change`: if you change the script, a running server would never read it again. With this setting, Terraform builds a new server instead."),
      text("`http_tokens = \"required\"` closes a known weakness. A server can ask an internal address for its own credentials. With this line, such a question needs a token first, so a badly written web program cannot be misused for it so easily."),
      heading("Terraform finds the order"),
      text("You never wrote what comes first. Terraform reads the references. The server uses `aws_security_group.web.id`, so the group must exist before. All the references together form a graph, a picture of points and arrows."),
      code("The graph as text", `
terraform graph`),
      text("What does not depend on each other is created at the same time. In the test, both rules and the server began in the same second, right after the group. When you delete, the order is reversed."),
      text("Sometimes a dependency is real but invisible, for example a server that needs a permission before it can start its work. Then you write `depends_on = [ ... ]`. Use it rarely. A reference is better, because it cannot be forgotten."),
      heading("Change the text"),
      text("Write \"Three seats left\" and look at the plan. The server gets `-/+`: the old one goes away, a new one comes. Between the two, nobody can buy a ticket. And the new server has a new address."),
      text("That is fine for practice. For a shop it is not, and this is exactly the problem that the next lesson solves."),
    ],
    check: {
      question: "You change `user_data` of a running server and `user_data_replace_on_change` is missing. What happens on the server?",
      options: ["The page stays as it was, because the script runs only at the first start", "The script runs again within a minute", "Terraform logs in and runs the script", "The server is deleted without a replacement"],
      answer: 0,
      why: "User data is a script for the first start. Without a new machine, the new text has no effect on the content.",
    },
  },
  {
    slug: "a-group-behind-one-door",
    title: "Many servers behind one door",
    summary: "Replace the single server with a group that heals itself, behind a load balancer with health checks.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("One server is one point of failure. If it stops, the shop is closed. This lesson builds the classic form: several equal servers that nobody treats as a pet, and one fixed address in front."),
      note("The code was validated with the AWS provider 6.75 and applied against a local simulator. It was not run in a real account."),
      heading("The parts"),
      list(
        "Load balancer: takes all requests under one name and passes them on.",
        "Listener: the ear of the load balancer. It waits on one port, for example 80.",
        "Target group: the list of servers behind it, with a health check.",
        "Launch template: the description of one server.",
        "Auto Scaling group: keeps the wanted number of servers alive and starts new ones from the template.",
      ),
      text("Analogy: in a restaurant, guests speak to one person at the door. That person knows which tables are served and sends nobody to a waiter who has gone home."),
      heading("Where: networks and subnets"),
      code("Look up the standard network", `
data "aws_vpc" "default" {
  default = true
}

data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
}`),
      text("A VPC is your private network in the cloud. A subnet is a part of it and lies in exactly one data centre zone. If you spread the servers over several subnets, one zone may fail and the shop stays open. In a real project, the servers stand in private subnets, and only the load balancer is public."),
      heading("What: the template"),
      code("The description of one server", `
resource "aws_launch_template" "app" {
  name_prefix            = "tickets-"
  image_id               = data.aws_ami.linux.id
  instance_type          = "t3.micro"
  update_default_version = true
  vpc_security_group_ids = [aws_security_group.app.id]

  user_data = base64encode(templatefile("\${path.module}/start.sh.tftpl", {
    port     = var.app_port
    greeting = var.greeting
  }))
}`),
      text("The start script now lies in its own file. `templatefile` reads it and fills in the values. Inside the file you write `${port}`, without `var.`, because it knows only what you hand over."),
      code("start.sh.tftpl", `
#!/bin/bash
mkdir -p /srv/shop
echo "\${greeting}" > /srv/shop/index.html
echo "ok" > /srv/shop/health
cd /srv/shop
nohup python3 -m http.server \${port} &`),
      text("Older examples use `aws_launch_configuration` instead of a template. AWS has closed this road: accounts that were created since October 2024 cannot make new ones."),
      heading("How many: the group"),
      code("The group that heals itself", `
resource "aws_autoscaling_group" "app" {
  name                = "tickets-app"
  min_size            = 2
  max_size            = 6
  vpc_zone_identifier = data.aws_subnets.default.ids
  target_group_arns   = [aws_lb_target_group.app.arn]
  health_check_type   = "ELB"

  launch_template {
    id      = aws_launch_template.app.id
    version = aws_launch_template.app.latest_version
  }

  tag {
    key                 = "Name"
    value               = "tickets-app"
    propagate_at_launch = true
  }
}`),
      text("`health_check_type = \"ELB\"` is easy to forget. Without it, the group asks only whether the machine is switched on. A server whose program has crashed would stay for ever. With it, the group trusts the health check of the load balancer and replaces a server that gives no good answer."),
      text("The labels from `default_tags` do not reach the servers that the group starts. So the group has its own `tag` block with `propagate_at_launch`."),
      heading("The door"),
      code("Load balancer, listener and target group", `
resource "aws_lb" "door" {
  name               = "tickets"
  load_balancer_type = "application"
  subnets            = data.aws_subnets.default.ids
  security_groups    = [aws_security_group.door.id]
}

resource "aws_lb_target_group" "app" {
  name     = "tickets-app"
  port     = var.app_port
  protocol = "HTTP"
  vpc_id   = data.aws_vpc.default.id

  health_check {
    path                = "/health"
    matcher             = "200"
    interval            = 15
    healthy_threshold   = 2
    unhealthy_threshold = 2
  }
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.door.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.app.arn
  }
}`),
      text("Every 15 seconds the load balancer asks each server for `/health`. After two bad answers it sends no more visitors there. For real customers you also need a listener on port 443 with a certificate, and port 80 should only send people to it."),
      heading("Two firewalls, one of them clever"),
      code("Only the door may talk to the servers", `
resource "aws_vpc_security_group_ingress_rule" "app_from_door" {
  security_group_id            = aws_security_group.app.id
  referenced_security_group_id = aws_security_group.door.id
  ip_protocol                  = "tcp"
  from_port                    = var.app_port
  to_port                      = var.app_port
}`),
      text("The load balancer has its own group `door`, open to the world on port 80. The servers have the group `app`. Its rule names no address, but the other group. So nobody can go around the load balancer, and the rule stays right when addresses change."),
      heading("What the group does alone"),
      text("Delete one server by hand in the web page of AWS. After a short time a new one appears, and Terraform had nothing to do with it. From now on, two managers share the work. Terraform describes the group. The group looks after the servers."),
      text("This has a consequence. If the group grows from 2 to 5 because of many visitors, Terraform should not shrink it. So do not write `desired_capacity` when something else scales the group. If you must write it, add `ignore_changes = [desired_capacity]` in the `lifecycle` block."),
      note("The outer address is now `aws_lb.door.dns_name`. It stays the same when servers come and go. Give people this name, or better a domain name that points to it, and never the address of a single server."),
    ],
    check: {
      question: "A program on one server has crashed, but the machine is running. `health_check_type` is not set. What happens?",
      options: ["The group replaces the server after two bad answers", "The load balancer sends no visitors there, but the group keeps the broken server", "Visitors get errors until someone starts Terraform", "Terraform notices it in the night and repairs it"],
      answer: 1,
      why: "The load balancer has its own check and stops sending traffic. But the group looks only at the machine until you set `ELB`, so you run with one server less.",
    },
  },
  {
    slug: "what-the-state-knows",
    title: "State: the memory of Terraform",
    summary: "Understand what the state file is for, why it must not lie on a laptop, and how it moves safely into shared storage.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Terraform keeps notes about everything it has created. This file is called state. Most serious accidents with Terraform are accidents with the state, so it deserves its own lesson."),
      heading("Why notes are needed"),
      text("Your file says `aws_instance.web`. AWS knows only a server with an identifier such as `i-82a25bb9d7cf47d11`. Nothing in AWS connects the two. The state does. It is a table: this name in the code belongs to that thing in the world."),
      code("Look, but do not edit", `
terraform state list
terraform state show aws_instance.web`),
      text("At every plan, three things are compared: the code, the state, and the real world. From this, some rules follow."),
      list(
        "In the code but not in the state: Terraform wants to create it.",
        "In the state but not in the code: Terraform wants to delete it.",
        "In both, but changed by hand in the world: Terraform wants to change it back.",
        "In the world only: Terraform does not know it and does not touch it.",
      ),
      text("The file is JSON, and you could edit it. Do not. Its form is not meant for people, and there are commands for all usual repairs."),
      heading("Why not on the laptop, and not in Git"),
      text("As long as you are alone, the file `terraform.tfstate` in the folder is enough. With two people, three problems appear."),
      steps(
        "Sharing: your colleague has no notes, so for them nothing exists. Terraform would create everything a second time.",
        "Locking: if two people apply at the same moment, one overwrites the notes of the other.",
        "Secrets: the state contains values in plain text, also passwords.",
      ),
      text("Git solves only the first problem, and badly. Someone always forgets to fetch or to push the newest version. And a password in Git is there for ever."),
      heading("A backend: one shared place"),
      text("A backend is the place where the state lives. For AWS, a storage bucket in S3 is usual. Four things make it safe."),
      code("The bucket for the notes", `
resource "aws_s3_bucket" "state" {
  bucket = "lumen-tf-state-7431"

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_versioning" "state" {
  bucket = aws_s3_bucket.state.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_public_access_block" "state" {
  bucket                  = aws_s3_bucket.state.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`),
      list(
        "`prevent_destroy` stops every plan that would delete the bucket.",
        "Versioning keeps each old version, so you can go back after an accident.",
        "The access block makes sure that nobody can open the bucket to the public by mistake.",
        "Encryption: S3 encrypts new objects by itself. If you need control over who may decrypt, use your own key.",
      ),
      heading("The backend block"),
      code("backend.tf", `
terraform {
  backend "s3" {
    bucket       = "lumen-tf-state-7431"
    key          = "global/state-bucket/terraform.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}`),
      text("`key` is the path in the bucket. Every folder with Terraform code needs its own key. If two folders share one, each deletes the things of the other. Use the path of the folder as the key, then this cannot happen."),
      text("You may not use variables here. Terraform answers \"Variables not allowed\", because it needs the backend before it reads anything else. To avoid repeating the bucket everywhere, put the common lines into a file and pass it with `terraform init -backend-config=../common.s3.tfbackend`. OpenTofu is more flexible at this point and allows variables that are known from the start."),
      heading("The hen and the egg"),
      text("The bucket should be made by Terraform. But the state of this very code should lie in the bucket. Go in two steps."),
      steps(
        "Write only the bucket, without a backend block. `terraform init` and `terraform apply`. The state is still local.",
        "Add the backend block and start `terraform init -migrate-state`. Terraform asks whether it should copy the state. Say yes.",
      ),
      text("If you ever want to delete the bucket, go backwards: remove the block, migrate to local, then delete."),
      heading("The lock"),
      text("`use_lockfile = true` makes sure that only one run can write. For the time of the run, a small file lies next to the state, with the ending `.tflock`. In a test with two runs at the same time against a local S3 simulator, the second one stopped with this message, here shortened:"),
      code("The second run has to wait", `
Error: Error acquiring the state lock

api error PreconditionFailed: At least one of the pre-conditions you
specified did not hold
Lock Info:
  ID:        623e2bf3-defd-7ca4-da0f-ef6a4492de48
  Path:      lumen-tf-state-7431/stage/slow/terraform.tfstate
  Operation: OperationTypeApply
  Who:       root@vm`),
      text("This is not a fault. It is the protection at work. With `-lock-timeout=5m`, your run waits up to five minutes instead of stopping at once."),
      note("Many instructions still build a DynamoDB table for the lock. Since Terraform 1.11 it is not needed any more, and the setting `dynamodb_table` is deprecated, which means that it will be removed. During a change you can set both for a while."),
      heading("Who may read it"),
      text("Whoever can read the state can read the passwords in it. Give access to the bucket only to the people and pipelines that really apply. The role needs to read and write the state, and to read, write and delete the lock file. It does not need to delete the state."),
    ],
    check: {
      question: "Two folders with different code accidentally use the same bucket and the same `key`. The first has created a database. What does a plan in the second folder want to do?",
      options: ["Nothing, because Terraform sees that the folders are different", "Create a second database", "Ask for the right key", "Delete the database, because it is in the state but not in this code"],
      answer: 3,
      why: "The state says that the database belongs here, and the code does not mention it. So Terraform wants to remove it. Read every plan, and give every folder its own key.",
    },
  },
  {
    slug: "keeping-environments-apart",
    title: "Keeping test and production apart",
    summary: "Divide code and state so that a mistake in the test environment can never reach production.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("If all code lies in one folder with one state, every small change can touch everything. A typing error in a test name can delete the production database. This lesson shows where to cut."),
      heading("How far can a mistake go?"),
      text("Ask this question for each state file: if somebody makes the worst mistake here, what is gone? The answer is sometimes called the blast radius, the area that one explosion can hit. Two cuts make it small."),
      list(
        "By environment: test, stage, production.",
        "By part: network, database, application.",
      ),
      text("The second cut is less obvious. A network changes once a year, an application ten times a day. If both share one state, you risk the network ten times a day for no reason."),
      heading("Workspaces: quick, but invisible"),
      text("Terraform can keep several states for the same folder. They are called workspaces."),
      code("A second state for the same code", `
terraform workspace new trial
terraform workspace list
terraform workspace select default`),
      text("In the code you can ask for the name, for example `terraform.workspace == \"default\" ? \"m7g.large\" : \"t4g.micro\"`. This is useful for a short experiment: you try a change next to the existing environment and throw it away."),
      text("For test and production, workspaces have weak points."),
      list(
        "All states lie in the same bucket, with the same rights. Who may change test may also change production.",
        "You do not see in the code which workspaces exist. You have to ask.",
        "One forgotten `select`, and you delete in the wrong place. The prompt of your terminal does not warn you.",
      ),
      heading("Folders: more files, more safety"),
      code("One folder for each environment and each part", `
live/
  stage/
    network/
    database/
    shop/
  prod/
    network/
    database/
    shop/
  global/
    state-bucket/
    logins/
modules/
  shop/`),
      text("Each folder at the lowest level has its own state. The path tells you where you are, and Git shows which environment a change concerns. Production can lie in another bucket, or better in another AWS account, with other rights."),
      text("The price: to build a whole environment, you run Terraform in several folders, in the right order. And the same code would stand in several places. The first problem is solved by a pipeline or by an extra tool. The second is solved by modules, the topic of the next lesson."),
      heading("How the parts find each other"),
      text("The shop needs the subnets of the network, but the network now has another state. There are three ways."),
      text("First: read the state of the other folder. The network must offer the value as an output."),
      code("The shop reads an output of the network", `
data "terraform_remote_state" "network" {
  backend = "s3"

  config = {
    bucket = "lumen-tf-state-7431"
    key    = "stage/network/terraform.tfstate"
    region = "eu-central-1"
  }
}

locals {
  subnets = data.terraform_remote_state.network.outputs.private_subnets
}`),
      text("Only outputs can be used, and nothing can be changed. But the right to read the file means the right to read all of it, also the passwords inside. That is often too much."),
      text("Second: look the thing up at the provider, for example with `data \"aws_subnets\"` and a filter on tags. The shop then needs no access to the state of the network. Both sides must agree on the tags."),
      text("Third: publish the value on purpose. The network writes it to a small parameter store, and the shop reads it there."),
      code("A noticeboard between two states", `
resource "aws_ssm_parameter" "subnets" {
  name  = "/stage/network/private-subnets"
  type  = "StringList"
  value = join(",", aws_subnet.private[*].id)
}`),
      text("This costs one resource more, but the agreement is visible, and the rights can be set exactly. For a small team, the first way is fine. If several teams are involved, the second or the third is better."),
      heading("Which direction?"),
      text("Draw arrows from each part to the parts that it reads. The shop reads the database, the database reads the network. The arrows must never form a circle. If the network also wanted a value from the shop, you could not build either of them first."),
      note("The order for building follows the arrows backwards: first the network, last the shop. For deleting, it is the other way round. If you delete the network first, AWS refuses, because things still lie in it."),
      heading("How many states are right?"),
      text("Too few: every plan takes minutes, and every change is a risk. Too many: a simple change goes through seven folders. A good sign for a cut is that two things have different speed, different owners or different risk. If none of the three is true, leave them together."),
    ],
    check: {
      question: "Why are workspaces a weak wall between test and production?",
      options: ["They can hold only ten resources", "They do not work with S3", "They share the same place and the same rights, and you cannot see in the code where you are", "They delete the state of the other workspace"],
      answer: 2,
      why: "Workspaces separate the notes, but not the access. For an experiment that is enough, for production it is not.",
    },
  },
  {
    slug: "modules-one-recipe-many-uses",
    title: "Modules: one recipe, many uses",
    summary: "Pack code into a module with clear inputs and results, avoid the usual traps, and publish it in versions.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Test and production should be alike. If you copy the files, they are alike for one week. A module solves this. It is a folder with Terraform code that other code calls, like a function in a programming language."),
      heading("You already have one"),
      text("Every folder with `.tf` files is a module. The folder in which you type `terraform apply` is called the root module. A module that is called by another one is a child module. Nothing in the files marks the difference, only the use."),
      heading("A small module, complete"),
      text("The example writes a sign with the seats of a cinema. It needs no cloud, so you can try it at once. The folder is `modules/hall-sign`."),
      code("modules/hall-sign/variables.tf", `
variable "name" {
  description = "Short name of the environment, for example stage"
  type        = string
}

variable "seats" {
  description = "Seats per hall"
  type        = map(number)
}

variable "folder" {
  description = "Where the sign is written"
  type        = string
}`),
      code("modules/hall-sign/main.tf", `
locals {
  total = sum(values(var.seats))
}

resource "local_file" "sign" {
  filename = "\${var.folder}/\${var.name}.txt"
  content = templatefile("\${path.module}/sign.tftpl", {
    name  = var.name
    seats = var.seats
    total = local.total
  })
}

output "total" {
  description = "Seats of all halls together"
  value       = local.total
}`),
      text("The variables are the inputs, and the outputs are the results. Everything between them is hidden. A caller cannot reach `local_file.sign` directly, and that is good, because you may rebuild the inside later."),
      heading("Calling it"),
      code("live/stage/main.tf", `
module "sign" {
  source = "../../modules/hall-sign"

  name   = "stage"
  folder = path.module
  seats = {
    red   = 120
    green = 45
  }
}

output "total" {
  value = module.sign.total
}`),
      text("After a new `source` you must run `terraform init`. Then `apply` creates the resource with the address `module.sign.local_file.sign`. Production calls the same module with other values. The difference between the environments is now a short list, and you can read it in a minute."),
      text("An output of the module does not automatically appear at the end of `apply`. The root module must pass it on, as in the last lines above."),
      heading("What should be an input?"),
      text("A new module often has forty variables, because every value might be interesting. This is a bad sign: the caller has to know everything again. Three questions help."),
      list(
        "Do test and production differ here? Then it is an input without a default.",
        "Does nearly everybody want the same? Then it is an input with a good default.",
        "Would another value be wrong or dangerous? Then it is no input. Write it as a local value.",
      ),
      text("Encryption belongs in the third group. If the module offers a switch for it, somebody will turn it off one day."),
      heading("Four traps"),
      text("First trap, paths. `file(\"start.sh\")` looks in the folder where you started Terraform, not in the folder of the module. Always write `${path.module}/start.sh`."),
      text("Second trap, fixed names. If the name `tickets-app` stands inside the module, the second call in the same account fails, because the name is taken. Build all names from an input, such as `\"${var.name}-app\"`."),
      text("Third trap, rules inside and outside. A security group can contain its rules in the block itself or get them as separate resources. If both forms are mixed, they overwrite each other at every run. In modules, use only separate resources such as `aws_vpc_security_group_ingress_rule`, and offer the identifier of the group as an output. Then a caller can add a rule without changing the module."),
      text("Fourth trap, provider settings. A module says which providers it needs, but it does not contain a filled `provider` block. Region and sign-in are the business of the root module. A module with its own provider settings cannot be called with `count` or `for_each`, and it is hard to delete."),
      heading("Versions: test first, production later"),
      text("If test and production point to the same folder, a change in the module reaches both at once. So give the module its own Git repository and mark each finished state with a version number."),
      code("Stage tries the new version, production keeps the old one", `
# live/stage/shop/main.tf
module "shop" {
  source = "git::https://git.example.com/infra/modules.git//shop?ref=v1.5.0"
}

# live/prod/shop/main.tf
module "shop" {
  source = "git::https://git.example.com/infra/modules.git//shop?ref=v1.4.2"
}`),
      text("The two slashes separate the repository from the folder inside it. After `ref` stands a tag. A branch would work too, but then the same code means something else tomorrow. A tag can be moved by someone, so very careful teams write the full identifier of the commit."),
      text("While you develop, write a local path in `source`. It is much quicker, because you need no commit for each attempt."),
      note("The file `.terraform.lock.hcl` records the versions of providers, not of modules. For modules, only the exact number in your code protects you."),
      heading("Modules from a registry"),
      text("A registry is a public or private store for modules. There you write `source = \"terraform-aws-modules/vpc/aws\"` and in the next line `version = \"6.4.1\"`, with the number that you have checked. Good public modules save weeks. But read them before you use them. They run with your rights, and they often create more than you expect."),
      text("Since Terraform 1.15 the source may contain a variable, if this variable has the setting `const = true`. Its value must be known already during `terraform init`. In most projects a fixed text is still easier to read."),
      heading("Numbers that say something"),
      text("Use semantic versioning: the third number for repairs, the second for new possibilities, the first when a caller must change something. For a module, a breaking change is also one that deletes and recreates a resource, even if all variable names stayed the same. Write such things into the release notes."),
    ],
    check: {
      question: "A module reads a script with `file(\"start.sh\")`. In the test inside the module folder it works. When another folder calls the module, the file is not found. Why?",
      options: ["Modules may not read files", "The path starts from the folder where Terraform runs, so the module must write `path.module` in front", "The script must be passed as an output", "`terraform init` was forgotten"],
      answer: 1,
      why: "Relative paths begin at the working folder. `path.module` is the folder of the module itself.",
    },
  },
  {
    slug: "loops-choices-and-templates",
    title: "Loops, choices and templates",
    summary: "Create many similar things without copying, switch parts on and off, and know why a list in the wrong place deletes servers.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("Terraform has no `for` statement that runs line by line. You describe a set of things instead. There are three tools: `count`, `for_each`, and the `for` expression. The first two make resources, the third one makes values."),
      heading("Count: three of them"),
      code("By number", `
variable "halls" {
  type    = list(string)
  default = ["red", "green", "blue"]
}

resource "terraform_data" "by_count" {
  count = length(var.halls)
  input = var.halls[count.index]
}`),
      text("`terraform_data` is a built-in resource that only stores a value. It is ideal for trying things out. `count.index` is 0, 1 and 2, and the resources get addresses with a number: `terraform_data.by_count[0]` and so on."),
      heading("The trap in the middle"),
      text("Now the green hall closes, and the list becomes `[\"red\", \"blue\"]`. You expect that one thing is deleted. The plan says something else."),
      code("What the plan really shows (shortened)", `
  # terraform_data.by_count[1] will be updated in-place
      ~ input  = "green" -> "blue"

  # terraform_data.by_count[2] will be destroyed
  # (because index [2] is out of range for count)
      - input  = "blue" -> null`),
      text("Terraform knows the things only by their number. Number 1 was green and is now blue, so it is changed. Number 2 no longer exists, so it is deleted. With real servers or users, this means that the blue one is destroyed and the green one is rebuilt as blue. The longer the list, the worse it gets."),
      heading("For_each: by name"),
      code("By key", `
resource "terraform_data" "by_key" {
  for_each = toset(var.halls)
  input    = each.value
}`),
      text("Now the addresses contain the name: `terraform_data.by_key[\"green\"]`. When green leaves the list, exactly this one is deleted, and nothing else moves. In the same test, the plan had only this one line for the second resource."),
      text("`for_each` takes a set of strings or a map. A list must first become a set with `toset`. With a map, `each.key` is the name and `each.value` is everything that belongs to it."),
      note("The rule is short: `for_each` for things that have a name, `count` only for \"zero or one\" and for truly equal copies."),
      heading("For: make a new value from an old one"),
      code("Three questions to a map", `
> [for name, h in var.halls : upper(name) if h.seats > 50]
[
  "BLUE",
  "RED",
]
> {for name, h in var.halls : name => h.seats}
{
  "blue" = 80
  "green" = 45
  "red" = 120
}
> {for name, h in var.halls : h.floor => name...}
{
  "1" = [
    "green",
    "red",
  ]
  "2" = [
    "blue",
  ]
}`),
      text("Here `var.halls` is a map in which each hall has `seats` and `floor`. Square brackets give a list, and curly brackets give a map. `if` filters. The three dots collect several names under the same key. Look at the order: a map is always sorted by its keys, not by the order in your file."),
      heading("Two levels in one loop"),
      text("Often you have environments, and in each of them several queues. `for_each` can only do one level. So first build a flat map, with a key made of both names."),
      code("From nested to flat", `
locals {
  queues = merge([
    for env, e in var.environments : {
      for q in e.queues : "\${env}-\${q}" => { env = env, name = q }
    }
  ]...)
}

resource "aws_sqs_queue" "all" {
  for_each = local.queues
  name     = each.key
  tags     = { environment = each.value.env }
}`),
      text("For `stage` with `mail`, and `prod` with `mail` and `refund`, the plan shows the queues `stage-mail`, `prod-mail` and `prod-refund`. Try such expressions in the console before you use them."),
      heading("Repeated blocks inside a resource"),
      text("Some settings are blocks and not arguments. `dynamic` repeats them."),
      code("One block for each kind", `
resource "aws_launch_template" "app" {
  name_prefix = "tickets-"

  dynamic "tag_specifications" {
    for_each = toset(["instance", "volume"])

    content {
      resource_type = tag_specifications.value
      tags          = var.tags
    }
  }
}`),
      text("Inside `content`, the current value has the name of the block, here `tag_specifications.value`. Use `dynamic` with care. Two blocks written out are easier to read than one clever loop."),
      heading("Switch something on or off"),
      code("Zero or one", `
resource "aws_sns_topic" "alarm" {
  count = var.with_alarm ? 1 : 0
  name  = "tickets-alarm"
}

output "alarm_topic" {
  value = one(aws_sns_topic.alarm[*].arn)
}`),
      text("The result is a list with no or one element. `[*]` takes the same attribute from all elements, and `one` turns the list into a single value or into `null`, which means \"nothing\". An argument that gets `null` behaves as if it had not been written."),
      text("OpenTofu has a more direct form for this since version 1.11, called `enabled`. It stands in the `lifecycle` block."),
      heading("Loops and choices in text"),
      text("Templates know the same ideas, with a percent sign."),
      code("sign.tftpl", `
Seats in \${name}
%{ for hall, n in seats ~}
\${hall}: \${n}%{ if n >= 100 } (large)%{ endif }
%{ endfor ~}
Together: \${total}`),
      code("The result", `
Seats in stage
green: 45
red: 120 (large)
Together: 165`),
      text("The wave `~` eats the line break next to it. Without it, there would be empty lines. For JSON or YAML, do not build text by hand. `jsonencode` and `yamlencode` take a value and never forget a comma."),
      heading("Both need to know the number early"),
      text("`count` and the keys of `for_each` must be known during the plan. If the number depends on something that will only be created, Terraform stops with \"Invalid count argument\". Take the number from a variable or a local value. The same holds for sensitive values: they are not allowed as keys, because keys are visible in the plan."),
    ],
    check: {
      question: "Twenty users are created with `count` from a list. The third user leaves, and you remove the line. What does the plan show?",
      options: ["One user is deleted, the others stay untouched", "Nothing, because `count` compares names", "The users from the third place on are all changed, and the last one is deleted", "An error, because lists cannot become shorter"],
      answer: 2,
      why: "The address contains only the number. All later users move up by one place. With `for_each` and the names as keys, only one would be deleted.",
    },
  },
  {
    slug: "changes-without-an-outage",
    title: "New versions without an outage",
    summary: "Roll out a new server version while visitors keep buying, and know what remains when the rollout fails halfway.",
    level: "advanced",
    minutes: 14,
    body: [
      text("In an earlier lesson, a new text on the page meant: old server away, new server there, and a gap in between. This lesson closes the gap. It also looks at the uncomfortable question of what happens when the new version is broken."),
      heading("Turn the order around"),
      text("Normally Terraform deletes first and creates afterwards. One setting reverses this."),
      code("First the new one, then the old one goes", `
resource "terraform_data" "fleet" {
  input            = var.release
  triggers_replace = var.release

  lifecycle {
    create_before_destroy = true
  }
}`),
      text("In the plan the sign changes from `-/+` to `+/-`. For a short time both exist. This leads to two conditions: the name may not be fixed, because it would exist twice, so use `name_prefix`. And everything around it must stand two copies at once, for example the number of allowed servers."),
      text("The setting spreads. If A has it and A needs B, then B is also created before it is destroyed. Terraform does this by itself."),
      heading("Let the group do the exchange"),
      text("For servers in an Auto Scaling group, there is a better way than exchanging the whole group. The group itself can replace its servers step by step. AWS calls this instance refresh."),
      code("The group exchanges its servers in waves", `
resource "aws_autoscaling_group" "app" {
  # name, sizes, subnets and target group as before

  launch_template {
    id      = aws_launch_template.app.id
    version = aws_launch_template.app.latest_version
  }

  instance_refresh {
    strategy = "Rolling"

    preferences {
      min_healthy_percentage = 100
      max_healthy_percentage = 150
      auto_rollback          = true
    }
  }
}`),
      text("You change the start script, and the template gets a new version number. The group sees the new number and starts the refresh. With at least 100 and at most 150 percent, it first adds new servers and takes old ones away only when the new ones are healthy."),
      text("Two details matter. Write the version as a real number, as above, and not as `$Latest`. With `$Latest`, Terraform sees no change, and AWS does not offer the way back. And `auto_rollback` works only while the refresh is running. Once it is finished, the way back is a new rollout of the old version."),
      note("Terraform starts the refresh but does not wait until all servers are exchanged. \"Apply complete\" means that the order was accepted, not that visitors see the new version. Watch the group, or let the pipeline ask for its status."),
      heading("Old and new side by side"),
      text("During every exchange, both versions answer at the same time. The same visitor may first meet the new one and then the old one. So both must understand the same database and the same messages. A change that the old version cannot stand must be split into several releases: first add, then switch, and only later remove."),
      text("Containers change the tool but not the rule. In ECS or Kubernetes, the platform does the exchange, usually in seconds and not in minutes. Then Terraform should build the platform, and the pipeline of the application should bring out the versions."),
      heading("What if the new one is broken?"),
      text("Many people believe that Terraform rolls back when something fails. It does not. Here is a test: version 2 of the resource above fails on purpose while it is created."),
      code("After the failed run", `
# terraform_data.fleet: (tainted)
resource "terraform_data" "fleet" {
    id               = "0cc7e83a-16a5-92a5-27b7-5b7821b48d9d"
    input            = "v2"
}

# terraform_data.fleet: (deposed object 7c389533)
resource "terraform_data" "fleet" {
    id               = "d2bac921-1edf-f569-1010-7ab2af5f11bd"
    input            = "v1"
}`),
      text("Both are still there. The new one is tainted, which means marked as damaged. The old one is deposed: it has lost its place, but it still lives. For visitors this is good news, because the old version keeps working. But you now pay for both, and the state is waiting for a decision."),
      text("The next plan says what will happen."),
      code("The next plan", `
  # terraform_data.fleet is tainted, so must be replaced
  # terraform_data.fleet (deposed object 7c389533) will be destroyed
  # (left over from a partially-failed replacement of this instance)

Plan: 1 to add, 0 to change, 2 to destroy.`),
      text("So the cure is: repair the code and apply again. In the test, version 3 was created, and then both older ones were deleted. The dangerous thing would be to delete by hand in panic, because then you might hit the one that still works."),
      heading("Replacement that you do not want"),
      text("Not everything can be exchanged. A database with `+/-` is a new, empty database. For such resources, set `prevent_destroy = true`. Terraform then stops with \"Instance cannot be destroyed\" and names the resource."),
      text("Know the limit of this protection. The setting stands in the block. If somebody deletes the whole block from the code, the protection goes with it, and the plan shows a normal deletion. So also switch on the protection of the provider, for example `deletion_protection = true` for a database. It works in the cloud, whatever the code says."),
      heading("Changes from outside"),
      code("Leave this field alone", `
  lifecycle {
    ignore_changes = [desired_capacity]
  }`),
      text("With `ignore_changes`, Terraform sets a value at the beginning and then no longer looks at it. This is right when another system owns the value, such as automatic scaling. It is wrong as a remedy against an annoying plan. Then you hide drift instead of understanding it."),
    ],
    check: {
      question: "A replacement with `create_before_destroy` fails while the new object is being created. What is there afterwards?",
      options: ["Nothing, because Terraform cleans up both", "Only the new object, although it is damaged", "The old object still works, and the damaged new one is marked for replacement", "The state before the run, because Terraform rolls back"],
      answer: 2,
      why: "Terraform never rolls back. The old one is deposed but alive, the new one is tainted, and the next successful run removes both leftovers.",
    },
  },
  {
    slug: "rename-adopt-and-let-go",
    title: "Rename, adopt and let go",
    summary: "Restructure code without rebuilding, bring existing things under control and hand others over without deleting them.",
    level: "advanced",
    minutes: 12,
    body: [
      text("In a normal program you rename a function, and nothing happens outside. In Terraform, a new name in the code can delete a database. This lesson shows the three blocks that prevent it: `moved`, `import` and `removed`."),
      heading("Why a new name is dangerous"),
      text("The state connects the address in the code with the thing in the world. If you change `terraform_data.red` to another name, Terraform sees two facts: the old address is no longer in the code, and a new one is not in the state. So it plans one deletion and one creation."),
      text("There are two kinds of names, and both can hurt."),
      list(
        "The name in the code, after the type. It exists only for you. Changing it is harmless if you say so with `moved`.",
        "The `name` argument, which the provider sees. For many resources it cannot be changed. Then the plan shows a replacement, and `moved` does not help.",
      ),
      heading("Moved: it is the same thing"),
      text("Two resources should go into a module with `for_each`. Without help, the test plan said `2 to add, 0 to change, 2 to destroy`. With these blocks, nothing is rebuilt."),
      code("moved.tf", `
moved {
  from = terraform_data.red
  to   = module.hall["red"].terraform_data.this
}

moved {
  from = terraform_data.blue
  to   = module.hall["blue"].terraform_data.this
}`),
      code("The plan with the blocks", `
  # terraform_data.blue has moved to module.hall["blue"].terraform_data.this
  # terraform_data.red has moved to module.hall["red"].terraform_data.this

Plan: 0 to add, 0 to change, 0 to destroy.`),
      text("The same block helps when you go from `count` to `for_each`: `from = aws_sqs_queue.q[0]` and `to = aws_sqs_queue.q[\"mail\"]`."),
      text("There is also the command `terraform state mv`. It changes the state immediately, only once and only there. A block stands in the code. It is reviewed, appears in the plan, and works in each environment, also for people who use your module. Use the command only for rare repairs."),
      text("How long should a `moved` block stay? In your own live code, until all environments have applied it. In a module for others, much longer, at least until the next big version. Somebody may skip several versions."),
      heading("Import: this already exists"),
      text("Nearly every company has things that were clicked together. You do not have to delete them. Write a block, and the resource joins the state."),
      code("Bring an existing thing into the state", `
import {
  to = random_integer.lucky
  id = "17,1,49"
}`),
      text("What must stand in `id` is different for each type. The page of the resource in the provider documentation says it at the end. For a bucket it is the name, for a server the identifier."),
      text("You still need the `resource` block. Terraform can draft it for you."),
      code("Let Terraform write a first version", `
terraform plan -generate-config-out=found.tf`),
      code("found.tf, written by Terraform", `
# __generated__ by Terraform from "17,1,49"
resource "random_integer" "lucky" {
  keepers = null
  max     = 49
  min     = 1
  seed    = null
}`),
      text("Treat this as a draft. It contains every field, also the empty ones, and it contains fixed identifiers instead of references. Clean up until the plan shows `1 to import, 0 to add, 0 to change, 0 to destroy`. Only then apply. After that, the `import` block may go away."),
      text("Since Terraform 1.7 the block accepts `for_each`, so you can adopt many similar things at once. Since 1.16 it may also stand inside a module. And since 1.14, `terraform query` can search a cloud account for things that nobody manages yet, if the provider supports it."),
      heading("Removed: let it go, but let it live"),
      text("Sometimes a resource should leave Terraform without being deleted, for example because another team takes it over."),
      code("Forget, but do not delete", `
removed {
  from = random_pet.shop

  lifecycle {
    destroy = false
  }
}`),
      text("Delete the `resource` block at the same time. The plan then says \"will no longer be managed by Terraform, but will not be destroyed\". Without the `removed` block, taking away the resource block would simply delete the thing."),
      text("This also moves something between two states. In the new folder you import it, and in the old folder you let it go. Between the two steps, nobody may apply in either folder."),
      note("Before you restructure, make sure that the plan is empty. If you begin with open changes, you cannot tell later which line belongs to the restructuring and which is an old problem."),
      heading("A good plan can still fail"),
      text("A plan shows what Terraform intends. It does not know everything about the world. Typical reasons for a failure during apply are:"),
      list(
        "The name is already taken by something that Terraform does not know.",
        "A right is missing. Reading worked, so the plan was fine, but creating is not allowed.",
        "A limit of the account has been reached.",
        "The provider learns only now that two values do not fit together.",
      ),
      text("In all these cases, the part that was already done stays done and stands in the state. Repair the reason and apply again. Terraform continues with what is missing."),
      heading("A safe order for big changes"),
      steps(
        "Make sure that the plan is empty.",
        "Restructure only. No new features in the same step.",
        "Write `moved` blocks until the plan says zero to add and zero to destroy.",
        "Apply in the test environment, then in production.",
        "Only now make the change that you really wanted.",
      ),
    ],
    check: {
      question: "You move a resource into a module and forget the `moved` block. How do you notice it in time?",
      options: ["Terraform stops with an error", "Terraform recognises the same settings and moves it alone", "The state shows a warning after the apply", "The plan shows one resource to add and one to destroy, although you only wanted to move"],
      answer: 3,
      why: "Terraform does not guess. During a pure restructuring, every number other than zero is an alarm.",
    },
  },
  {
    slug: "secrets-out-of-code-and-state",
    title: "Secrets: not in the code, not in the state",
    summary: "Follow a password through code, plan and state, and use ephemeral values and write-only fields to keep it out.",
    level: "advanced",
    minutes: 14,
    body: [
      text("A password in the code is an old mistake, and most teams avoid it. Fewer people know that Terraform itself writes passwords into files. This lesson follows a secret on its whole way."),
      heading("Not in the code"),
      code("Never like this", `
resource "aws_db_instance" "tickets" {
  username = "tickets"
  password = "k7-Marble"        # now it is in Git, for ever
}`),
      text("Everybody with access to the repository has the password, also on every laptop and in every backup. You cannot see who used it. And if you delete the line, it is still in the history. A password that was once in Git must be changed, not only removed."),
      heading("Sensitive: hidden, but not gone"),
      code("Marked as sensitive", `
variable "door_code" {
  type      = string
  sensitive = true
}

resource "terraform_data" "door" {
  input = var.door_code
}

output "code" {
  value     = terraform_data.door.output
  sensitive = true
}`),
      text("The value comes from outside, for example from the environment variable `TF_VAR_door_code`. In the plan stands `(sensitive value)`. That looks safe. Now look into the state."),
      code("Where is the password?", `
$ grep -c k7-Marble terraform.tfstate
3`),
      text("Three times, in plain text. A saved plan file contains it too, and `terraform output -raw code` prints it. So `sensitive` protects only the screen and the log. It is useful, but it is not a safe."),
      heading("Ephemeral: used, then forgotten"),
      text("Since version 1.10, Terraform knows values that exist only during the run. They are called ephemeral, which means short-lived. They are written neither to the state nor to a plan file."),
      code("A value without a trace", `
variable "door_code" {
  type      = string
  sensitive = true
  ephemeral = true
}`),
      text("Terraform watches over this strictly. If you put such a value into a normal field, you get an error: \"Ephemeral values are not valid for input, because it is not a write-only attribute and must be persisted to state.\" So you cannot leak it by accident."),
      text("Where is it allowed? In `provider` blocks, in other ephemeral values, in the connection settings of provisioners, and in the fields of the next section."),
      heading("Write-only fields"),
      text("Some resources offer fields that are only sent and never stored. Their names end in `_wo`. You need Terraform 1.11 or later and a provider that knows the field."),
      code("The password is made, used and forgotten", `
ephemeral "random_password" "db" {
  length  = 24
  special = false
}

resource "aws_ssm_parameter" "db_password" {
  name             = "/tickets/db-password"
  type             = "SecureString"
  value_wo         = ephemeral.random_password.db.result
  value_wo_version = 1
}

resource "aws_db_instance" "tickets" {
  identifier_prefix   = "tickets-"
  engine              = "postgres"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  username            = "tickets"
  password_wo         = ephemeral.random_password.db.result
  password_wo_version = 1
  storage_encrypted   = true
}`),
      text("This code was only checked with `terraform validate`. The password is invented during the run, goes to the database and to the parameter store, and then disappears. The application later reads it from the store."),
      text("Terraform does not remember the value, so it cannot see whether it has changed. This is the reason for `password_wo_version`. If you want a new password, raise both numbers in the same change. Then Terraform sends a new value to both."),
      note("Some services go one step further. With `manage_master_user_password = true`, the AWS database creates and changes its password itself and keeps it in Secrets Manager. Then no secret passes through Terraform at all. Look for such an option first."),
      heading("Read a secret that already exists"),
      text("If the secret lies in a store, read it with an `ephemeral` block and not with a `data` block. A data source writes what it has read into the state."),
      code("Read without leaving a trace", `
ephemeral "aws_secretsmanager_secret_version" "mail" {
  secret_id = "tickets/mail"
}

locals {
  mail = jsondecode(ephemeral.aws_secretsmanager_secret_version.mail.secret_string)
}`),
      text("You use the values as `local.mail[\"user\"]`. The local value becomes ephemeral too, because it comes from an ephemeral one."),
      heading("Where should secrets live?"),
      list(
        "Environment variables: easy to begin with. But nobody sees which value was used, and each person must get it somehow.",
        "Encrypted files in Git, for example with SOPS and a key from the cloud. The secret has the same version as the code. A change needs a commit, and you see who used the key, but not which secret.",
        "A central store, for example AWS Secrets Manager or HashiCorp Vault. It has rights for each secret, a log of each access, and automatic change. It costs money and is one more system that must run.",
      ),
      text("Passwords of people belong into a password manager, and passwords of customers are not stored at all but only their hash. Both are other problems than the passwords of machines."),
      heading("The state stays valuable"),
      text("Even with ephemeral values, old resources and old versions still have secrets in the state. So the rules for the bucket remain: encrypted, versioned, private, few readers. If you change to write-only fields, the old password still stands in the older versions of the state. Change the password after the switch."),
      text("OpenTofu goes another way in addition. It can encrypt the whole state and the plan before they leave your computer, with a passphrase or a key from the cloud. Terraform has no such setting for its S3 backend, only the encryption of the bucket. But be careful: whoever loses the key also loses the state."),
    ],
    check: {
      question: "A variable has `sensitive = true` and is passed to a normal `password` field. Where can the password still be read?",
      options: ["Nowhere, because Terraform encrypts it", "Only in the log of the plan", "In the state and in a saved plan file", "Only in the memory of the provider"],
      answer: 2,
      why: "`sensitive` hides the value on the screen. State and plan file contain it as plain text. Only ephemeral values with write-only fields stay out.",
    },
  },
  {
    slug: "who-may-apply",
    title: "Who may apply? Sign-in for people and pipelines",
    summary: "Replace permanent keys with short-lived rights: browser sign-in for people, roles and OIDC for machines.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Terraform needs strong rights, because it creates networks, databases and permissions. Whoever steals these rights owns the account. So the important question is not only what Terraform may do, but how it proves who it is."),
      heading("The old way and its risk"),
      text("For years, instructions said: create a user, create a key, put it into the environment. Such a key consists of an identifier and a secret, and it is valid until someone deletes it. It lies on laptops, in chat messages and in the settings of build servers. If it is found, nobody notices for a long time."),
      text("The better idea is always the same: rights that end by themselves after a short time."),
      heading("For people"),
      code("Sign in through the browser", `
aws login
aws sts get-caller-identity`),
      text("`aws login` exists since version 2.32 of the AWS command line. It opens the browser, you sign in as usual, with your second factor, and the terminal gets credentials that are renewed every few minutes. After twelve hours at most, you sign in again. Companies with many accounts use IAM Identity Center and the command `aws sso login`."),
      text("Terraform reads the same settings. The provider must be new enough to understand the kind of sign-in. If it does not, a small line in the profile helps: `credential_process` lets other programs ask the AWS command line for credentials."),
      note("Never write a key into the `provider` block. If you see `access_key` in a `.tf` file, treat it like a password in Git: switch it off, then remove it."),
      heading("For machines inside the cloud"),
      text("A server in AWS can get a role. A role is a set of rights that is borrowed, not owned. The machine asks an internal address and receives temporary credentials, which are renewed by themselves. You have no key at all. The code consists of three parts: the role with the sentence who may borrow it, the permissions, and an instance profile that connects the role with the server."),
      text("Remember what follows from this: whoever can run a command on that server has its rights. So a build server with the rights of an administrator must be protected like the account itself."),
      heading("For pipelines outside the cloud"),
      text("A pipeline at GitHub or GitLab does not run in your account. Here OpenID Connect helps, in short OIDC. For each run, the platform signs a small identity card: this is repository X, and the job belongs to environment Y. AWS checks the signature and lends the job a role."),
      code("Trust only this repository and this environment", `
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

data "aws_iam_policy_document" "trust" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:lumen-cinema/live:environment:prod"]
    }
  }
}

resource "aws_iam_role" "deploy" {
  name                 = "terraform-prod"
  assume_role_policy   = data.aws_iam_policy_document.trust.json
  max_session_duration = 3600
}`),
      text("The second condition is the heart of it. `sub` says who asks. Without this condition, every repository in the world that uses the same platform could borrow your role. A star such as `repo:lumen-cinema/live:*` is also too wide, because then each branch gets the rights, and every person who may push a branch."),
      text("For repositories that were created at GitHub after 15 July 2026, `sub` contains additional fixed numbers for owner and repository. Look at the real value of your repository before you write the condition. If it does not fit, AWS refuses, which is annoying but safe."),
      text("Older code also contains a `thumbprint_list`. AWS now checks the certificate against its own list of trusted authorities, and in most cases the thumbprint is no longer used."),
      code("The job at GitHub (part of a workflow)", `
permissions:
  id-token: write      # allows the job to ask for its identity card
  contents: read

jobs:
  apply:
    environment: prod`),
      text("`id-token: write` sounds dangerous, but it only allows the job to request the card. It cannot write anything with it."),
      heading("Two roles are better than one"),
      text("A plan only reads. An apply writes. So give them different roles."),
      list(
        "The role for the plan may read. It is used in every pull request, also by code that nobody has checked yet.",
        "The role for the apply may write. It is trusted only by the protected environment, after an approval.",
      ),
      text("Think about the first one carefully. A plan runs the code of the pull request. Someone could add a data source that starts a program and sends secrets away. So the role for the plan must not be able to read everything. And the pipeline must not run by itself for changes from strangers."),
      heading("How much may the writing role do?"),
      text("\"Administrator\" is comfortable and dangerous. The exact list is hard to write, because you do not know in advance what will be needed. A middle way works well: one role for each area, for example network, shop and logins. The role for the shop may not touch permissions and networks. Rights to change permissions are the strongest of all, because whoever has them can give themselves everything else."),
    ],
    check: {
      question: "The trust rule checks only `aud` and not `sub`. What is the danger?",
      options: ["The pipeline can no longer sign in", "The credentials never expire", "Jobs from foreign repositories on the same platform could borrow the role", "AWS stores the token in the state"],
      answer: 2,
      why: "`aud` is the same for everybody who signs in to AWS from there. Only `sub` says which repository and which environment is asking.",
    },
  },
  {
    slug: "regions-accounts-and-providers",
    title: "Several regions, accounts and providers",
    summary: "Work with more than one place at once: the region argument, aliases, borrowed roles and modules that need two providers.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Until now, everything lay in one region of one account. Real companies have more: a copy of the data far away, one account for each environment, a second cloud for the domain names. This lesson shows how one run can reach all of them, and when it should not."),
      heading("What a provider is"),
      text("Terraform itself knows no cloud. It reads the code, compares and plans. For everything outside it starts a second program, the provider, and talks to it. The provider calls the API of the cloud."),
      code("The full form of a requirement", `
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}`),
      text("`source` is a short address in the registry: owner and name. `version` limits what `terraform init` may choose. `~> 6.0` means at least 6.0 and below 7.0. `~> 6.75.0` means at least 6.75.0 and below 6.76."),
      heading("A second region: one line is enough"),
      text("Since version 6 of the AWS provider, most resources have their own argument `region`."),
      code("Two regions, one provider", `
provider "aws" {
  region = "eu-central-1"
}

resource "aws_sqs_queue" "home" {
  name = "tickets"
}

resource "aws_sqs_queue" "far" {
  region = "us-east-1"
  name   = "tickets"
}`),
      text("Applied against a simulator, this gave one queue in `eu-central-1` and one in `us-east-1`. A typical use in real life is a certificate for the content network CloudFront, which must always lie in `us-east-1`."),
      text("In older code you see another form: a second `provider` block with an `alias` for each region, and `provider = aws.virginia` in the resource. It still works. If you change old code, the resource must stay where it is, so check that the plan is empty."),
      heading("A second account: alias and role"),
      text("For another account, one line is not enough, because other rights are needed. Here you still use an alias."),
      code("A second provider block that borrows a role", `
provider "aws" {
  alias  = "billing"
  region = "eu-central-1"

  assume_role {
    role_arn = "arn:aws:iam::222222222222:role/terraform-billing"
  }
}

data "aws_caller_identity" "billing" {
  provider = aws.billing
}`),
      text("The block without an alias is the standard one. The other is used only where you name it. You sign in once, to the first account, and borrow a role in the second one. Both sides must agree: the role over there must trust you, and your own rights must allow the borrowing."),
      heading("Why several accounts at all"),
      list(
        "Walls: a mistake or a break-in in the test account cannot reach production.",
        "Simple rights: \"may do everything in the test account\" is one clear sentence.",
        "Clear costs: each account has its own bill.",
        "Own limits: a load test in one account does not use up the quota of the other.",
      ),
      text("A common start is one account for management, one for logs and security, and one for each environment. AWS Organizations keeps them together. In exchange, there is more to set up, so do it before the first big project and not after."),
      heading("Modules with two providers"),
      text("A module that copies something from one account to another needs two sign-ins. It may not contain them itself, but it can say that it expects them."),
      code("modules/copy/main.tf", `
terraform {
  required_providers {
    aws = {
      source                = "hashicorp/aws"
      version               = ">= 6.0, < 7.0"
      configuration_aliases = [aws.main, aws.backup]
    }
  }
}

resource "aws_sqs_queue" "backup" {
  provider = aws.backup
  name     = "copy-backup"
}`),
      code("The caller connects the names", `
module "copy" {
  source = "./modules/copy"

  providers = {
    aws.main   = aws
    aws.backup = aws.billing
  }
}`),
      text("Inside a resource the word is `provider`, for one. In a module call it is `providers`, for a whole table."),
      heading("Why not everything in one run?"),
      text("It is tempting to control five regions from one folder. But think of the day for which you have built the second region: the first one is down. Terraform asks all regions at each plan. If one does not answer, the plan fails, and you cannot change the healthy one either."),
      text("So the second region belongs in its own folder with its own state. One run for two regions is right only when the things really belong together, such as a certificate and its content network, or a database and its copy."),
      note("The same is true for accounts. If one run may write in test and in production, the wall between them has a door. Use a second account in one run mostly for reading or for connecting two networks."),
      heading("Kubernetes: two steps, not one"),
      text("Terraform can create a cluster, and with another provider it can create things in the cluster. Then one would like to write the address of the new cluster directly into the settings of the Kubernetes provider. This often goes well the first time and fails later."),
      text("The reason: a provider needs its settings before the plan. But the address is known only after the cluster exists. If the cluster is replaced one day, the provider gets an empty address and asks the wrong place. You then see errors such as \"connection refused\" at `localhost`."),
      text("Make two states: one builds the cluster, the other reads its address and fills it. For the programs in the cluster, many teams do not use Terraform at all, but Helm or a GitOps tool such as Argo CD. Terraform then ends where the cluster is ready."),
    ],
    check: {
      question: "The main region is down. You want to add servers in the second region, but `terraform plan` stops with an error about the first region. What was the mistake in the design?",
      options: ["The second region needs its own module", "Both regions share one state and one run, so each plan needs both", "The provider version is too old", "`depends_on` is missing between the regions"],
      answer: 1,
      why: "At each plan, Terraform asks every region that the state contains. What must be able to live alone needs its own state.",
    },
  },
  {
    slug: "modules-for-production",
    title: "Modules that survive production",
    summary: "Estimate the real effort, go through a checklist, cut large modules into small ones and pin every version.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A server that answers is quickly made. A server that still answers after a power failure, a break-in attempt and three new colleagues is much more work. This lesson shows what lies between the two, and how a module must look for it."),
      heading("Why it takes so long"),
      text("Experience from many projects gives rough sizes. A managed service, such as a database that the cloud provider runs, takes one or two weeks until it is really ready. A group of your own servers without data takes two to four weeks. A system with its own data, such as a search cluster, takes months. A whole platform takes half a year or more."),
      text("Beginners smile at these numbers. The time does not go into the first version. It goes into questions that nobody asked at first, and into long chains: to change a port, you need a new image, for that a newer tool, and for that a new version of the build server. Plan for it."),
      heading("The checklist"),
      text("Go through it for each new part. You do not need every point. But write down which ones you leave out, and why."),
      list(
        "Install and configure: how does the software get onto the machine, and where do settings come from?",
        "Deploy: how does a new version arrive without an outage?",
        "Availability: what happens if a process, a machine or a whole zone fails?",
        "Size and speed: when does it grow, when does it shrink, and where is the limit?",
        "Network: which ports, which names, which private subnets?",
        "Security: encryption on the way and at rest, rights, secrets, updates.",
        "Watching: numbers, logs and an alarm that wakes a person.",
        "Backup: how often, how long, and who has ever tried a restore?",
        "Costs: what does it cost each month, and who sees it?",
        "Documents and tests: could a new colleague change it on Monday?",
      ),
      text("The points that are forgotten most often are restore, alarm and costs."),
      heading("Why large modules hurt"),
      text("A module that builds network, database, cluster and shop together looks practical. After one year it has these problems."),
      list(
        "Slow: a plan takes ten minutes, because everything is asked.",
        "Too powerful: whoever changes a line for the shop needs rights for the network.",
        "Risky: each small change can hit everything.",
        "Unreadable: nobody checks a plan with 300 lines carefully.",
        "Not testable: a test needs an hour, so there is none.",
      ),
      text("Analogy: one key that opens every door in the house is comfortable until you lose it."),
      heading("Small modules that fit together"),
      text("Make each module do one thing: a group of servers, a load balancer, a database. Then connect them with their outputs. Two rules make this possible."),
      steps(
        "Everything from outside comes in as a variable. The module does not look up the network itself. It gets the subnets.",
        "Everything that others may need goes out as an output: identifiers, addresses, the security group.",
      ),
      code("A module for the shop connects three small ones", `
module "door" {
  source  = "../load-balancer"
  name    = var.name
  subnets = var.public_subnets
}

module "servers" {
  source            = "../server-group"
  name              = var.name
  subnets           = var.private_subnets
  target_group_arns = [module.door.target_group_arn]
  open_to_group     = module.door.security_group_id
}`),
      text("The module `server-group` knows nothing about load balancers. It accepts a list of target groups, and the list may be empty. So a program that only reads from a queue can use it too."),
      text("A practical limit for depth: root folder, then one module, then at most one more below it. With four levels, nobody finds the place where a value comes from."),
      heading("Example first"),
      text("Put a folder `examples/` next to the modules, with small, complete uses. Write the example before the module. Then you notice early whether the inputs are pleasant. Later the same folder is documentation, test and playground at once."),
      code("The folder of a module repository", `
modules/
  server-group/
  load-balancer/
examples/
  server-group-alone/
  shop-complete/
tests/`),
      heading("Pin the versions"),
      text("The same code should give the same result next year. Four things can change under you."),
      list(
        "Terraform: `required_version = \"~> 1.17\"` in the root folder. A file `.terraform-version` tells tools such as tfenv or mise which one to fetch.",
        "Providers: a range in the code, and the exact number in `.terraform.lock.hcl`, which belongs in Git.",
        "Modules: an exact tag or version in the `source`, because the lock file does not know modules.",
        "Images: the identifier of an image that you have tested, not always the newest.",
      ),
      code("From old to new, on purpose", `
terraform init            # takes the version from the lock file
terraform init -upgrade   # takes the newest one that the range allows`),
      text("In a test, the file named version 3.8.0 of a provider. A wider range in the code changed nothing at first. Only `-upgrade` installed 3.9.1. This is how it should be: new versions come as a small commit of their own, with a plan that you have read."),
      text("The lock file also contains checksums. They show whether a downloaded provider is really the same. If your team uses Mac and Linux and you load providers from your own mirror, the file may know only one system. Then add the others with `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64`."),
      note("Do not put `required_version = \"= 1.17.3\"` into a shared module. Two modules with different exact numbers can never be used together. Modules set a lower limit, and root folders set the exact one."),
    ],
    check: {
      question: "You widen the range of a provider from `3.8.0` to `~> 3.8`. Version 3.9.1 is available. What does a normal `terraform init` install?",
      options: ["3.9.1, because it is the newest in the range", "Nothing, until the state is deleted", "The version that your colleague has", "3.8.0, because the lock file still names it"],
      answer: 3,
      why: "The lock file wins as long as its version fits the range. Only `terraform init -upgrade` chooses again.",
    },
  },
  {
    slug: "code-that-checks-itself",
    title: "Code that checks itself, and emergency exits",
    summary: "Refuse wrong values early with validation and conditions, watch with check blocks, and use provisioners only as a last way.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A wrong value should be found as early as possible: best while typing, next best in the plan, and never by a customer. Terraform has four places for rules of your own. This lesson also shows what to do when Terraform cannot do something at all."),
      heading("Validation: is the question answered sensibly?"),
      code("Rules at the variable", `
variable "name" {
  type = string

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,20}$", var.name))
    error_message = "Use 2 to 21 small letters, digits or dashes, and begin with a letter."
  }
}

variable "max_total" {
  type    = number
  default = 500

  validation {
    condition     = var.max_total >= sum(values(var.seats))
    error_message = "max_total is smaller than all halls together."
  }
}`),
      text("`can` turns an error into `false`. The second rule compares two variables. This is allowed since Terraform 1.9. In older code you find workarounds for it, because a rule could see only its own variable."),
      code("What the user sees", `
Error: Invalid value for variable

    │ var.name is "X9"

Use 2 to 21 small letters, digits or dashes, and begin with a letter.`),
      text("Write the message for a person who does not know your module. Say what is allowed, not only that something is wrong."),
      heading("Precondition and postcondition: does it fit together?"),
      code("Rules at the resource", `
resource "terraform_data" "hall" {
  input = { seats = var.seats }

  lifecycle {
    precondition {
      condition     = var.seats % 5 == 0
      error_message = "Rows have five seats, so the number must be a multiple of 5."
    }

    postcondition {
      condition     = self.output.seats < 200
      error_message = "The hall is too big for the fire rules."
    }
  }
}`),
      text("A precondition is tested before the resource is changed. It may use everything, also data sources and other resources. It is right for facts that a single variable cannot know, such as: does this machine type exist for this processor?"),
      text("A postcondition looks at the finished result, with the word `self`. It is a promise to all who use the resource afterwards."),
      text("Now an important detail. In the test, 400 seats led to the error of the postcondition. But the resource had already been changed, and the state said 400. A postcondition does not undo anything. It only stops what would come next. So put everything that you can know before into a precondition or a validation."),
      heading("Check: a warning that does not stop"),
      code("An observation", `
check "enough_seats" {
  assert {
    condition     = terraform_data.hall.output.seats >= 50
    error_message = "Fewer than 50 seats. The hall will not pay for itself."
  }
}`),
      text("With 45 seats, the run was successful and showed \"Warning: Check block assertion failed\". A check is good for things that should be true but must not block a repair: a certificate that ends soon, or a page that should answer. Somebody must read the warnings, or they are worthless."),
      list(
        "One value alone is wrong: `validation`.",
        "The combination cannot work: `precondition`.",
        "The result breaks a promise: `postcondition`.",
        "It would be good to know: `check`.",
      ),
      heading("Emergency exit 1: provisioners"),
      text("A provisioner starts a command when a resource is created. `local-exec` runs on the computer where Terraform runs, and `remote-exec` runs on the new server."),
      code("A command when something changes", `
resource "terraform_data" "notes" {
  triggers_replace = [filemd5("\${path.module}/seed.sql")]

  provisioner "local-exec" {
    command = "wc -l < seed.sql"
  }
}`),
      text("`terraform_data` is the built-in resource without a thing behind it. If the content of `seed.sql` changes, the resource is replaced, and the command runs again. Older code uses `null_resource` with `triggers` for the same purpose."),
      text("The disadvantages are serious. The plan does not show what the command does. It runs only at creation, so a later change is not noticed. It needs tools on the computer that may be missing in the pipeline. And `remote-exec` needs an open port and a key."),
      text("If the command fails, the resource is marked as damaged and is rebuilt in the next run. With `on_failure = continue`, the error is ignored. The only other value is `fail`, and this is the standard."),
      text("Before you use a provisioner, look for a better place: `user_data` for the first start of a server, a finished image for installed software, or the pipeline for steps after the apply. Since Terraform 1.14 there are also actions. With them, a provider offers single operations, such as starting a function, and a resource can trigger them."),
      heading("Emergency exit 2: ask a program"),
      code("A program that answers with JSON", `
data "external" "files" {
  program = ["\${path.module}/count.sh"]
  query   = { folder = path.module }
}

output "files" {
  value = tonumber(data.external.files.result.files)
}`),
      text("The program receives the questions as JSON on its input and prints a flat JSON object. All values must be strings, therefore `tonumber`. It runs at every plan, so it must be quick and must not change anything."),
      note("Whoever may change your code can run any command on the build server with these two exits. So look at them very carefully in a review."),
    ],
    check: {
      question: "A postcondition fails during `apply`. What is true afterwards?",
      options: ["The change was undone", "The state was not written", "The change has already happened, and only the following steps were stopped", "The resource was deleted"],
      answer: 2,
      why: "A postcondition tests the finished result. It protects what depends on it, but it does not turn anything back.",
    },
  },
  {
    slug: "tests-with-terraform-test",
    title: "Tests with terraform test",
    summary: "Write tests in the same language, check logic without a cloud by using stand-ins, and use real resources where it counts.",
    level: "advanced",
    minutes: 13,
    body: [
      text("For a long time, people said that infrastructure code cannot really be tested. You had to build it and look. This is no longer true. Since version 1.6 Terraform has its own test command, and since 1.7 it can replace a whole provider by a stand-in."),
      heading("The first test"),
      text("Test files end in `.tftest.hcl` and lie next to the module or in the folder `tests`. The example tests the module for the hall sign."),
      code("tests/sign.tftest.hcl", `
mock_provider "local" {}

variables {
  name   = "trial"
  folder = "/tmp"
  seats  = { red = 120, green = 45 }
}

run "adds_the_seats" {
  command = plan

  assert {
    condition     = output.total == 165
    error_message = "The total should be 165."
  }

  assert {
    condition     = strcontains(local_file.sign.content, "red: 120 (large)")
    error_message = "A hall with 100 seats or more should be marked as large."
  }
}`),
      list(
        "`variables` sets the inputs for all tests in the file.",
        "Each `run` block is one test. `command = plan` only plans.",
        "`assert` says what must be true. A test sees outputs and also the resources inside the module.",
        "`mock_provider` replaces the provider. Nothing real happens.",
      ),
      code("Run all tests", `
$ terraform test
tests/sign.tftest.hcl... in progress
  run "adds_the_seats"... pass
  run "refuses_an_empty_hall"... pass
tests/sign.tftest.hcl... tearing down
tests/sign.tftest.hcl... pass

Success! 2 passed, 0 failed.`),
      heading("Test the refusal too"),
      text("A rule that never refuses anything may be broken. `expect_failures` turns the meaning around: the test passes only if this rule fails."),
      code("A test that wants an error", `
run "refuses_an_empty_hall" {
  command = plan

  variables {
    seats = { red = 0 }
  }

  expect_failures = [var.seats]
}`),
      heading("Does the test find anything?"),
      text("Break the code on purpose once. In the template, `>= 100` was changed to `> 120`. The answer was clear:"),
      code("The test finds the mistake", `
  run "adds_the_seats"... fail

Error: Test assertion failed

    │ local_file.sign.content is "Seats in trial\\ngreen: 45\\nred: 120\\nTogether: 165\\n"

A hall with 100 seats or more should be marked as large.

Failure! 1 passed, 1 failed.`),
      text("The command ends with the exit code 1, so a pipeline stops. Do this with each new test. A test that has never been red proves little."),
      heading("AWS without AWS"),
      text("The same works for the group of servers with load balancer. The stand-in invents all values that AWS would give. Where a value must have a certain form, you help."),
      code("tests/unit.tftest.hcl", `
mock_provider "aws" {
  mock_data "aws_subnets" {
    defaults = {
      ids = ["subnet-a1", "subnet-b2"]
    }
  }

  mock_resource "aws_launch_template" {
    defaults = {
      id = "lt-0123456789abcdef0"
    }
  }

  mock_resource "aws_lb_target_group" {
    defaults = {
      arn = "arn:aws:elasticloadbalancing:eu-central-1:111111111111:targetgroup/t/1"
    }
  }
}

run "new_port_reaches_the_script" {
  command = apply

  variables {
    app_port = 9000
  }

  assert {
    condition     = strcontains(base64decode(aws_launch_template.app.user_data), "http.server 9000")
    error_message = "The start script ignores app_port."
  }
}`),
      text("With one more entry of the same kind for the load balancer, two such tests ran in about two seconds on our test machine, without credentials. The first attempt failed with `\"launch_template.0.id\" must begin with 'lt-'`, because the invented value looked wrong. Such messages tell you which default to add."),
      text("`command = apply` sounds dangerous but is harmless here, because the provider is a stand-in. It is needed when a value is known only after the apply."),
      heading("What a stand-in cannot know"),
      text("A stand-in says yes to nearly everything. It does not know whether a name is taken, whether your rights are enough, whether the script works on the server, or whether the page answers. It tests your logic: conditions, loops, names, templates. For the rest you need real resources."),
      code("A test with real things", `
run "setup" {
  module {
    source = "./tests/setup"
  }
}

run "writes_a_real_file" {
  variables {
    folder = run.setup.folder
  }

  assert {
    condition     = file(output.path) == "popcorn 4\\n"
    error_message = "The menu on disk is wrong."
  }
}`),
      text("Without `command`, a run is a real apply. The first block calls a small helper module that prepares something, here a folder with a random name. With `run.setup.folder`, the second one uses its result. At the end, Terraform removes everything in the opposite order."),
      note("With a real cloud, tests belong in an account of their own. If a run is interrupted, things stay behind and cost money. A nightly job should delete everything there that is older than a day or two."),
      heading("How many of which kind?"),
      text("Write many tests with `plan` or a stand-in. They cost nothing and run at each push. Write a few with real resources, for the paths that would hurt most. Good candidates for quick tests are every condition with a question mark, every loop with a filter, and every validation."),
      text("Do not test that Terraform works. A test that says \"the bucket has the name that I gave it\" only repeats the code."),
    ],
    check: {
      question: "A `run` block has no `command`, and the file has no `mock_provider`. What does the test do?",
      options: ["It only checks the syntax", "It makes a plan and throws it away", "It really creates the resources, tests them, and tries to delete them at the end", "It uses the state of production"],
      answer: 2,
      why: "The default is `apply`. The state of the test exists only for the test, but the resources are real and may cost money.",
    },
  },
  {
    slug: "bigger-tests-and-policies",
    title: "Bigger tests and rules for everyone",
    summary: "Check whole systems with real calls, keep such tests stable, and let a program enforce rules on each plan.",
    level: "advanced",
    minutes: 14,
    body: [
      text("The tests of the last lesson look at one module. Two questions remain. Do the parts work together in the real cloud? And do all teams keep to the rules of the company, even in code that you have never seen?"),
      heading("Layers of checks"),
      steps(
        "Without any plan, in seconds: `terraform fmt -check`, `terraform validate`, tflint for typical mistakes, and a security scanner such as Trivy or Checkov.",
        "On the plan, in minutes: rules that read what is about to happen.",
        "With stand-ins, in seconds: the logic of a module.",
        "With real resources, in many minutes: one module or a few together.",
        "The whole environment: slow, expensive, rare.",
      ),
      text("Begin at the top. The first layer costs an hour to set up and finds something in nearly every old project. A scan of the shop code from this course with Trivy reported, among other things, rules without a description. If you still meet the scanner tfsec: its development continues in Trivy."),
      heading("A real test in Go"),
      text("For real calls, many teams use Terratest, a library for the language Go. The test applies the code, asks the result and cleans up."),
      code("sign_test.go", `
func TestSignIsWritten(t *testing.T) {
	t.Parallel()

	options := terraform.WithDefaultRetryableErrors(t, &terraform.Options{
		TerraformDir: "../modules/hall-sign",
		Vars: map[string]interface{}{
			"name":   "trial",
			"folder": t.TempDir(),
			"seats":  map[string]int{"red": 120},
		},
	})

	defer terraform.Destroy(t, options)
	terraform.InitAndApply(t, options)

	text, err := os.ReadFile(terraform.Output(t, options, "path"))
	require.NoError(t, err)
	require.Contains(t, string(text), "red: 120 (large)")
}`),
      text("This test ran with Terratest 1.0.1 against the small module, which also has an output `path`. For a web shop, you would call its address instead of reading a file, and repeat the call until the servers are ready."),
      text("The line with `defer` stands before the apply on purpose. It says: whatever happens, clean up at the end. If it stood after the apply, a failed apply would leave everything behind."),
      code("Enough time", `
go test -v -timeout 45m ./...`),
      text("Go stops a test after ten minutes by default. It then does so in the middle of the work, without cleaning up. So always give a long time limit."),
      heading("Rules for tests with real resources"),
      list(
        "Own names: put a random part into each name, so that two runs at the same time do not collide.",
        "Own account: a test must never be able to reach production.",
        "Replaceable neighbours: if the module gets its database address as a variable, the test can pass a fake one. This is faster than a real database.",
        "Parts that can be skipped: while you write the test, you do not want to rebuild everything each time. Terratest has test stages for this, which you switch off with an environment variable that begins with `SKIP_`.",
        "Repeat known hiccups: a short network fault is no mistake in the code. Repeat only errors whose text you know. Otherwise you hide real ones.",
      ),
      heading("The arithmetic of unstable tests"),
      text("Suppose that each resource is created without a hiccup in 99.9 percent of cases. That sounds excellent. But all of them must succeed at once."),
      code("Chance that everything goes well", `
 20 resources: 0.999^20  = 98.0 %
 60 resources: 0.999^60  = 94.2 %
600 resources: 0.999^600 = 54.9 %`),
      text("With 600 resources, nearly every second run is red without a mistake in your code. After two weeks, nobody looks any more. This is the strongest reason for small modules and few big tests."),
      text("Do not build the whole environment new for each test. Keep one standing, apply each change there, and test it afterwards. This is also closer to production, because nobody builds production from zero each day."),
      heading("Rules on the plan"),
      text("A plan can be written as JSON, and a program can read it."),
      code("The plan as data", `
terraform plan -out=plan.tfplan
terraform show -json plan.tfplan > plan.json`),
      text("Open Policy Agent, in short OPA, is a free tool for such rules. Its language is called Rego. The rule here: every server and every firewall needs the tag `costCentre`."),
      code("tags.rego", `
package tickets

taggable := {"aws_instance", "aws_security_group"}

deny contains message if {
	some change in input.resource_changes
	change.type in taggable
	some action in change.change.actions
	action in {"create", "update"}
	not change.change.after.tags_all.costCentre
	message := sprintf("%s has no costCentre tag", [change.address])
}`),
      code("The answer for a plan without tags", `
"aws_instance.web has no costCentre tag"
"aws_security_group.web has no costCentre tag"`),
      text("Pay attention to the direction of the rule. It looks for violations and collects them. A tempting other form says: allow, if some resource has the tag. This form was tested too. As soon as one single resource had the tag, it said yes, although the other one had none. With such rules, always test a plan in which only one of several things is wrong."),
      text("Other tools have the same purpose. Terraform itself has brought its own policies since version 1.17, with files that end in `.policy.hcl` and the option `-policies`. HCP Terraform also knows Sentinel. Choose one, and keep the rules in Git."),
      note("Begin with warnings. If ten rules block everybody on the first day, people look for ways around them. Show the messages for some weeks, repair the old code, and only then let them stop a run."),
    ],
    check: {
      question: "A policy says: allow, if some resource in the plan has the tag `costCentre`. The plan has nine resources with the tag and one without. What does it say?",
      options: ["It refuses, because one tag is missing", "It allows, because at least one resource has the tag", "It warns about the tenth", "It stops with an error"],
      answer: 1,
      why: "\"Some\" is satisfied by a single one. Write the rule the other way round: refuse, if some resource has no tag.",
    },
  },
  {
    slug: "from-pull-request-to-production",
    title: "From pull request to production",
    summary: "Work on infrastructure in a team: two repositories, one main branch, a reviewed plan and the same version through all stages.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Application code and infrastructure code are both text in Git, so one might treat them the same. In most points this is right. This lesson is about the few points in which it is wrong."),
      heading("Two kinds of code"),
      list(
        "Modules: the recipes. They have tests and version numbers. Nothing runs directly from here.",
        "Live: the calls. This is what really exists, one folder for each environment and part.",
      ),
      text("Many teams keep them in two repositories. The module repository looks like a normal library. The live repository looks like a list of what is running."),
      text("For the live repository, there is one sentence that you should be able to say at any time: what stands on the main branch is exactly what is running. You can test it. Choose a folder at random and run a plan. If it is empty, the sentence is true. Let a job do this each night for all folders, and report every difference. So you find manual changes before they hurt."),
      heading("Why no long branches"),
      text("For programs, a branch is a private world. For infrastructure it is not, because there is only one stage environment."),
      text("Suppose Ana adds a queue on her branch and applies it to stage. Ben has another branch without the queue, changes a server and applies too. His code does not contain the queue, but the state does. So his plan deletes it. The lock does not help, because both worked one after the other."),
      text("So each shared environment is applied from one branch only, the main branch. If you want to try something alone, use a practice account or a workspace."),
      heading("The way of a change"),
      steps(
        "Change the module, try it with the example, and let the tests run.",
        "Pull request in the module repository: people look at code and tests.",
        "Merge and tag, for example `v1.5.0`.",
        "Pull request in the live repository: only the number for stage changes.",
        "The pipeline makes a plan and writes it into the pull request.",
        "Somebody reads the plan, not only the code, and approves.",
        "The pipeline applies exactly this plan.",
        "After a look at stage, the same number goes to production, with a plan and an approval of its own.",
      ),
      text("The number stays the same through all stages. What was tested is what is released."),
      heading("Read a plan like a reviewer"),
      text("The code shows what someone wanted. The plan shows what will happen. The two can be very different: one changed word in the code, and a database is replaced. Read it in this order."),
      list(
        "The last line first: how many are destroyed? If it is not zero, find each one.",
        "Search for `forces replacement`.",
        "Look at every change to rights and firewalls.",
        "Are there things in the plan that have nothing to do with the change? Then something was changed by hand.",
        "Is it too long to read? Then the change is too big, or the state is.",
      ),
      note("A plan becomes old. If something else was applied in between, Terraform refuses the saved plan. Make a new one and read it again. Do not simply apply without a saved plan."),
      heading("The pipeline as the only door"),
      text("At some point nobody should apply to production from a laptop any more. Then the pipeline needs strong rights, and it runs the code of many people. This is a dangerous mixture. A few rules make it safe."),
      list(
        "Rights only for the job that applies, only for a short time, and only after an approval.",
        "Only fixed commands. The pipeline may run plan and apply in the known folders, nothing free.",
        "Only code from the main branch may write.",
        "No plans by themselves for pull requests from strangers.",
        "The log and the saved plan are only for the team, because plans can contain secrets.",
      ),
      text("Very careful teams separate the two completely. The normal build server has hardly any rights. It can only ask a second, closed system: please apply folder X in version Y. This system checks the wish and has the strong role. Ready-made tools for the whole way are, for example, HCP Terraform and Atlantis, a free tool that answers in the pull request."),
      heading("Many folders, little repetition"),
      text("With five environments and eight parts you have forty folders. Each has the same backend block and nearly the same call. Two ways out are common."),
      list(
        "Generate the repeated lines, for example with Terragrunt. There, each folder has only a small file with the module, the version and the inputs. `terragrunt run --all plan` goes through all folders in the right order. Older instructions write `run-all`.",
        "Accept the repetition and check it. Some copied lines that everybody understands are often better than one more tool.",
      ),
      text("Begin with the second way. Change when the copies really cause mistakes."),
      heading("Write down the why"),
      text("Each module gets a README: what it does, a short example, and what it deliberately does not do. Lists of inputs and outputs can be generated by terraform-docs. In the code, comment on the reason and not on the obvious: \"port 8443, because the old scanner cannot do 443\" helps, but \"sets the port\" does not."),
    ],
    check: {
      question: "Ben applies his branch to stage and deletes the queue that Ana applied from her branch an hour ago. The lock was active the whole time. Why did it not help?",
      options: ["The lock works only in production", "Ben has switched it off", "The lock prevents two runs at the same time, but not two different versions of the code one after the other", "The queue was not in the state"],
      answer: 2,
      why: "The state contained the queue, and the code of Ben did not. Only one common branch for each environment helps.",
    },
  },
  {
    slug: "when-a-run-breaks",
    title: "When a run breaks in the middle",
    summary: "Stay calm with a stuck lock, a half-finished apply, a lost state or an unreachable backend, and repair in the right order.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Terraform does not roll back. If a run stops halfway, half of the work is done. This is less terrible than it sounds, because Terraform has written down what it did. This lesson shows the typical cases. Most of them were produced on purpose for this course, with a local simulator instead of AWS."),
      heading("First: do nothing quickly"),
      text("Most damage happens not through the error but through the first reaction. Before you type anything, answer three questions. Is another run still active? What did the last lines of the log say? Is the application still running for the customers? If it is running, you have time."),
      heading("An apply failed halfway"),
      text("The most frequent case. Ten things should be created, and the seventh fails because a name is taken. Six exist and stand in the state. The rest does not exist."),
      text("Repair the reason and apply again. Terraform does the missing part. A resource that failed during creation is marked as tainted and will be replaced. If you know that it is fine, `terraform untaint` removes the mark."),
      text("Faults that pass by themselves, such as a short network problem, need no repair at all. The second run is the cure."),
      heading("The lock does not go away"),
      text("If a run is killed hard, it cannot remove its lock. In the test, the process was stopped in the middle. The next plan answered:"),
      code("A lock without an owner", `
Error: Error acquiring the state lock

Lock Info:
  ID:        62d1d0ee-5725-d7ba-502d-dd2887ba6b6f
  Path:      lumen-tf-state-7431/stage/slow/terraform.tfstate
  Operation: OperationTypeApply
  Who:       root@vm`),
      text("Read `Who` and `Created`. Ask this person, or look whether the job in the pipeline has really ended. Only then:"),
      code("Remove the lock by its number", `
terraform force-unlock 62d1d0ee-5725-d7ba-502d-dd2887ba6b6f`),
      text("The number protects you from removing a lock that somebody else has taken in the meantime. Never make this command a fixed part of a pipeline. Then you would have no lock at all."),
      note("A pipeline that stops jobs hard after a time limit produces such locks. Give the apply enough time, and never let a new push cancel a running apply."),
      heading("The state could not be saved"),
      text("Rare, but unpleasant: the work is done, and at the end the backend does not answer. In the test, the storage was switched off during an apply."),
      code("The notes could not be delivered", `
Error: Failed to persist state to backend

To allow for recovery, the state has been written to the file
"errored.tfstate" in the current working directory.

To retry writing this state, use the following command:
    terraform state push errored.tfstate`),
      text("This file is now the only place that knows the newest things. In a pipeline, the working folder is deleted after the job. So the pipeline must save this file when it exists, in a protected place, because it contains secrets. When the storage answers again, use the command from the message, and then remove the lock if it is still there. Do not apply again before that. Terraform would work with old notes and build things a second time."),
      heading("The state is gone or wrong"),
      text("If versioning is on, get the previous version from the bucket. Put it into a new file, look into it, and then use `terraform state push`. Terraform refuses if the number in the file (`serial`) is older than the present one. This is a protection. Think twice before you override it with `-force`."),
      text("After that, run a plan. Things that were created after this old version are now unknown. Bring them back with `import` blocks."),
      text("Without any copy, only importing remains, one resource after the other. Whoever has done this once always switches versioning on."),
      heading("Reality has changed"),
      text("Somebody has deleted or changed something by hand. A normal plan shows how Terraform would turn it back. If you only want to see what has changed outside, ask like this:"),
      code("Only look at the difference between notes and world", `
terraform plan -refresh-only`),
      text("In the test, a file was deleted by hand, and the answer said \"local_file.sign has been deleted\". `terraform apply -refresh-only` accepts the change into the notes without touching anything outside."),
      heading("Dangerous tools"),
      list(
        "`-target=...` limits a run to one resource. It is useful in an emergency, because the rest stays untouched. But afterwards the code and the world are not completely compared, so make a full plan soon.",
        "`-replace=...` builds a certain resource new. Use it when a server is broken in a way that Terraform cannot see. The old command `terraform taint` is no longer recommended.",
        "`-lock=false` works without protection. Use it only for a plan that must not wait, and never for an apply.",
        "`terraform state rm` forgets a resource. The thing stays alive. Better is a `removed` block, because it can be reviewed.",
      ),
      heading("The way back to an old version"),
      text("There is no command \"undo\". The way back is a new way forward: set the old version number of the module, make a plan, read it and apply. For servers this works well. For data it does not. A deleted column does not come back by old code. So before every risky step at a database there is a snapshot, and somebody has tried once to restore one."),
    ],
    check: {
      question: "The log ends with \"Failed to persist state to backend\". What is the first right step?",
      options: ["Apply again at once", "Delete the lock file in the bucket", "Remove the folder and clone the repository again", "Save the file `errored.tfstate` and write it back with `terraform state push` when the backend answers"],
      answer: 3,
      why: "Only this file knows what the run has created. A new apply with old notes would build things twice.",
    },
  },
  {
    slug: "terraform-opentofu-and-introducing-it",
    title: "Terraform or OpenTofu, and how to introduce it",
    summary: "Understand the licence change and the differences between the two, and bring infrastructure as code into a team step by step.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Two questions come at the end, although many ask them at the beginning. Which of the two sister programs should it be? And how do you convince a team that has always clicked until now?"),
      heading("What happened in 2023"),
      text("Until August 2023, Terraform was open source under the licence MPL 2.0. Then the maker, HashiCorp, changed to the Business Source License for new versions. You may read the source code and use the program, also in your company and also for production. You may not build a paid product from it that competes with the products of the maker. Four years after its release, each version changes back to MPL 2.0. In 2025, HashiCorp became a part of IBM."),
      text("Some companies and developers did not want this restriction. They took the last free version and continued it under the name OpenTofu. It belongs to the Linux Foundation and keeps the licence MPL 2.0."),
      note("For most companies that only manage their own servers, both licences allow the normal use. If you sell a platform or a service that contains Terraform, ask a lawyer and not a course."),
      heading("What is the same"),
      text("The language, the state, the commands and most providers are the same. Everything important in this course works in both: modules, `for_each`, `moved`, `import`, tests, the S3 lock and ephemeral values. Instead of `terraform plan` you type `tofu plan`."),
      heading("Where they go apart"),
      text("Both now develop on their own, and the distance grows slowly. State of the end of 2026, with Terraform 1.17 and OpenTofu 1.13:"),
      list(
        "Encryption: OpenTofu can encrypt state and plan itself. Terraform relies on the storage.",
        "Variables in early places: OpenTofu has allowed them in the backend and in module sources since 1.8. Terraform allows them in module sources since 1.15 with `const = true`, but not in the backend.",
        "Several regions or accounts in a loop: OpenTofu allows `for_each` in a provider with an alias.",
        "Zero or one: OpenTofu has `enabled` in the `lifecycle` block.",
        "`prevent_destroy` from a variable: possible in OpenTofu since 1.12.",
        "Actions, `terraform query`, the built-in policies and the connection to HCP Terraform exist on the Terraform side.",
      ),
      code("Encrypt the state with OpenTofu", `
terraform {
  encryption {
    key_provider "aws_kms" "main" {
      kms_key_id = "alias/tofu-state"
      region     = "eu-central-1"
      key_spec   = "AES_256"
    }

    method "aes_gcm" "main" {
      keys = key_provider.aws_kms.main
    }

    state {
      method = method.aes_gcm.main
    }
  }
}`),
      text("This block follows the documentation of OpenTofu. It was not run for this course, because no OpenTofu program was available on the test machine."),
      heading("Which one?"),
      text("Choose Terraform if you use HCP Terraform, need support from the maker, or if your company already has a contract. Choose OpenTofu if a free licence is important to you, if you want to encrypt the state, or if you build a product around it. If neither is true, both are good. More important than the choice is that the whole team uses the same one in the same version."),
      text("The change is easiest when the code uses only common features. The steps are: save the state, make sure that the plan is empty, `tofu init`, and `tofu plan`. If this plan is also empty, begin with an unimportant folder. The longer you use special features of one side, the more expensive the change becomes."),
      text("A word about a third way: writing Terraform in Python or TypeScript with CDK for Terraform. The maker ended this project in December 2025. If you prefer a normal programming language, look at Pulumi, or at the AWS CDK for AWS alone."),
      heading("Convince with a problem, not with a tool"),
      text("\"Terraform is declarative and has modules\" convinces nobody who has to pay for it. Begin with something that hurts today: the test environment takes three weeks. Nobody knows what is open to the internet. The last outage came from a setting that somebody had changed by hand. Then say what will be better, and how you will measure it."),
      text("Also name the price honestly. People must learn something new, and for some months they will be slower. Their habits change: whoever has repaired things directly for ten years now has to open a pull request. And the time is missing somewhere else."),
      heading("Small steps that each have a value"),
      text("A big plan of the form \"in one year everything will be code\" often dies after eight months, with nothing finished. Choose steps that are useful even if you stop after them."),
      steps(
        "Everything new is made with code. The old stays as it is.",
        "The state lies in a shared, protected place, and every change is reviewed.",
        "The part that hurts most is imported or rebuilt.",
        "The pipeline shows plans, and later it applies them.",
        "Modules appear where something is needed for the third time.",
        "Rights to click in production are reduced to reading.",
      ),
      text("Pay attention to the order of the last point. If you forbid clicking before the new way is fast, people will find dark ways."),
      heading("The spiral that you must avoid"),
      text("It begins with an outage. There is no time, so somebody repairs by hand. The code is no longer right. The next plan shows strange things, and people become afraid of it. So the next change is done by hand too. After some months the code is a museum."),
      text("Two habits stop this. After each emergency repair, there is a fixed task on the next day: bring the code up to date. And a nightly plan shows every difference, so that it is small when it is found."),
      text("Give the team time to learn. Two people with a book in the evening are not enough. Better are a practice account with a cost limit, a first task without danger, and one experienced person who reads the first pull requests together with the others."),
    ],
    check: {
      question: "Your company manages only its own servers with Terraform 1.17. Is this allowed under the Business Source License?",
      options: ["No, only OpenTofu may be used in companies", "Only for test environments", "Only after four years", "Yes, internal use in production is allowed, but not a competing paid product"],
      answer: 3,
      why: "The restriction is aimed at products that compete with the paid products of the maker. Your own infrastructure is not one.",
    },
  },
];
