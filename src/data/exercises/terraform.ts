import type { ExerciseSet } from "../types";

export const terraform: ExerciseSet = {
  "why-describe-servers-in-code": [
    {
      task: "Sort these jobs into the five kinds: start three copies of a container and restart one that dies; create a database in the cloud; set the time zone on forty existing servers.",
      answer: "The copies are a job for orchestration, for example Kubernetes. The database is provisioning, for example Terraform. The time zone on existing servers is configuration, for example Ansible.",
    },
    {
      task: "The line `mkdir /srv/shop` is in a script that runs every night. Is it idempotent? How would you repair it?",
      answer: "No. The second run fails because the folder already exists. `mkdir -p /srv/shop` is idempotent: it creates the folder only if it is missing, and ends successfully in both cases.",
    },
    {
      task: "Name one thing in your own work that could not be rebuilt today from files. What would you have to write down?",
      answer: "There is no single right answer. Typical finds are a server that was set up by hand, permissions in a cloud account, a DNS entry, or a scheduled job. Write down type, name, settings, and who depends on it. This list is a good first task for the rest of the course.",
    },
  ],
  "first-run-on-your-laptop": [
    {
      task: "Add a third resource: a file `price.txt` with the text `Popcorn 4`. What does the plan show before you apply?",
      answer: "`Plan: 1 to add, 0 to change, 0 to destroy.` The two existing resources do not appear, because nothing changes for them.",
      code: `
resource "local_file" "price" {
  filename = "\${path.module}/price.txt"
  content  = "Popcorn 4\\n"
}`,
    },
    {
      task: "Remove the block of the price file from `main.tf` again and ask for a plan. What does Terraform want to do, and why?",
      answer: "It wants to destroy the file. The files describe the whole goal. What is in the notes of Terraform but no longer in the code should not exist any more.",
    },
    {
      task: "`random_pet` has a new name after `destroy` and `apply`, but not after a second `apply`. Why?",
      answer: "The name is created together with the resource and then kept in the state. A second `apply` finds it there. `destroy` removes the resource, so a new one gets a new name.",
    },
  ],
  "reading-and-writing-the-language": [
    {
      task: "Write a variable `tickets` for a list of objects. Each has a `title` and a `price`, and `price` should be 9 when it is missing.",
      answer: "The type of the list contains the type of the object. `optional` takes the type and the default value.",
      code: `
variable "tickets" {
  type = list(object({
    title = string
    price = optional(number, 9)
  }))
}`,
    },
    {
      task: "`terraform.tfvars` says `city = \"Linz\"`, and you start `terraform plan -var 'city=Wien'`. Which one wins?",
      answer: "`Wien`. The command line is stronger than the file. This is handy for one attempt, but for lasting values the file is better, because it is in Git.",
    },
    {
      task: "What is the difference between `data \"aws_vpc\"` and `resource \"aws_vpc\"` when you run `terraform destroy`?",
      answer: "The network from the `resource` block is deleted. The one from the `data` block stays, because Terraform has only read it and never owned it.",
    },
  ],
  "a-server-in-the-cloud": [
    {
      task: "Colleagues should reach the server with SSH, but only from the office with the address 203.0.113.10. Write the rule.",
      answer: "A single IPv4 address is written with `/32`. The port of SSH is 22. In real life, AWS Systems Manager Session Manager is often better, because it needs no open port at all.",
      code: `
resource "aws_vpc_security_group_ingress_rule" "ssh" {
  security_group_id = aws_security_group.web.id
  description       = "SSH from the office"
  cidr_ipv4         = "203.0.113.10/32"
  ip_protocol       = "tcp"
  from_port         = 22
  to_port           = 22
}`,
    },
    {
      task: "Why does the code use `name_prefix` for the group and not `name`?",
      answer: "With a prefix, AWS adds a unique end. If the group must be replaced later, the new one can be created while the old one still exists. Two groups with the same fixed name would collide in the same network.",
    },
    {
      task: "Which parts are created at the same time, and which must wait, if you add a database that uses the same security group?",
      answer: "The group comes first. After it, both rules, the server and the database can begin at the same time, because each needs only the group. If the server also uses the address of the database, it must wait for the database.",
    },
  ],
  "a-group-behind-one-door": [
    {
      task: "The shop needs a second application under the path `/admin`, with its own servers. Which parts do you add, and which do you share?",
      answer: "You share the load balancer and the listener. You add a target group, a launch template, an Auto Scaling group, and a listener rule that sends `/admin*` to the new target group.",
      code: `
resource "aws_lb_listener_rule" "admin" {
  listener_arn = aws_lb_listener.http.arn
  priority     = 10

  condition {
    path_pattern {
      values = ["/admin*"]
    }
  }

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.admin.arn
  }
}`,
    },
    {
      task: "Why should `/health` not simply answer `ok` in every case, and why should it also not test everything?",
      answer: "An answer that is always good hides a broken program. But if it also tests the database, a short problem there makes all servers unhealthy at the same moment, and the group replaces healthy machines. Test what this one server needs in itself.",
    },
    {
      task: "`min_size` is 2 and you have three zones. What can you say about the failure of one zone?",
      answer: "In the worst case one of the two servers is in that zone. The other one carries all the load until the group has started a new one elsewhere. If one server alone is too weak, the minimum must be higher, for example 3.",
    },
  ],
  "what-the-state-knows": [
    {
      task: "Somebody has changed a tag by hand in the web page of AWS. What does the next plan show? What are your two choices?",
      answer: "The plan shows a change back to the value in the code. Either you apply it, and the manual change is gone. Or the new value is better, then write it into the code, and the plan becomes empty.",
    },
    {
      task: "A colleague suggests a private Git repository for the state, because \"Git has versions too\". Answer in two sentences.",
      answer: "Git has no lock, so two people can apply at the same time with different notes, and one forgotten `git pull` is enough for a wrong plan. It also keeps every password from the state in its history for ever.",
    },
    {
      task: "Write the backend block for the folder `prod/network` with the same bucket.",
      answer: "Only the key changes. It follows the path of the folder.",
      code: `
terraform {
  backend "s3" {
    bucket       = "lumen-tf-state-7431"
    key          = "prod/network/terraform.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}`,
    },
  ],
  "keeping-environments-apart": [
    {
      task: "Your project has a network, a database, a queue that only the shop uses, and the shop. How do you cut?",
      answer: "Network, database and shop each get their own state, because speed and risk are different. The queue belongs to the shop: same owner, same speed, no use without it.",
    },
    {
      task: "The database folder has the output `address`, but `data.terraform_remote_state.database.outputs.address` fails with an unknown attribute. The code of the database is right. What could be missing?",
      answer: "Somebody added the output but has not yet applied the folder of the database. Outputs come from the state, not from the code. After `terraform apply` there, the value is available.",
    },
    {
      task: "Your colleague works in `live/prod/shop` and wants to try something quickly. Which safer way do you suggest?",
      answer: "Apply the same module with a different name in a practice account, or in a new workspace of a practice folder. Afterwards destroy it. Nothing is tried in a folder for production.",
    },
  ],
  "modules-one-recipe-many-uses": [
    {
      task: "Your module for a database has a variable `encrypted` with the default `false`. What do you change, and which version number comes next after 2.3.1?",
      answer: "Remove the variable and always switch encryption on. Callers who set the variable get an error, and for many databases the change means a replacement. So it is a breaking change: 3.0.0, with instructions in the notes.",
    },
    {
      task: "Call `hall-sign` a second time for `prod`, with a third hall. How do the addresses of the two files differ?",
      answer: "The name of the module block is part of the address: `module.sign.local_file.sign` and `module.sign_prod.local_file.sign`. So both can exist next to each other in one state.",
      code: `
module "sign_prod" {
  source = "../../modules/hall-sign"

  name   = "prod"
  folder = path.module
  seats = {
    red   = 120
    green = 45
    blue  = 80
  }
}`,
    },
    {
      task: "Stage uses `ref=main`, and production uses `ref=v1.4.2`. A colleague says that this is fine, because only production must be stable. What do you answer?",
      answer: "Stage then tests something that changes without a trace. When you release, you cannot say which state was tested. Stage should use the tag that production will get next.",
    },
  ],
  "loops-choices-and-templates": [
    {
      task: "Write an output that gives the address of each queue, with the key as name.",
      answer: "A `for` expression over the resource itself works, because a resource with `for_each` is a map.",
      code: `
output "queue_urls" {
  value = { for key, queue in aws_sqs_queue.all : key => queue.url }
}`,
    },
    {
      task: "A resource should exist only in production. You have `var.environment`. Which line do you write, and what is better in a module?",
      answer: "`count = var.environment == \"prod\" ? 1 : 0`. In a module, a variable such as `with_alarm` is better. Then the module knows no names of environments, and the caller decides.",
    },
    {
      task: "Why does `for_each = var.halls` fail when `halls` is a list of strings?",
      answer: "A list may contain the same value twice and has an order, so its values are no safe keys. `toset(var.halls)` removes repeats and makes the values the keys.",
    },
  ],
  "changes-without-an-outage": [
    {
      task: "A security group has the fixed name `shop-web`. You add `create_before_destroy` and change the description, which forces a replacement. What goes wrong?",
      answer: "The new group should be created while the old one still exists, but the name is taken in the same network. The run fails. Use `name_prefix`, then both can exist for a moment.",
    },
    {
      task: "The group has 4 servers, `min_healthy_percentage = 50` and `max_healthy_percentage = 100`. Two servers are just enough for the evening traffic. Is a refresh at eight in the evening a good idea?",
      answer: "Two of the four may be missing during the refresh, so it is just enough and nothing may go wrong. Better are 100 and 150 percent: the group first adds two, and the full strength is always there. It costs a little more for some minutes.",
    },
    {
      task: "You want to rename a column of the database. In which steps do you do this, if old and new servers run at the same time?",
      answer: "First release: add the new column and write to both. Then copy the old values. Second release: read only the new column. Third release: no longer write the old one, and then delete it. At each moment, two neighbouring versions can live with the same table.",
    },
  ],
  "rename-adopt-and-let-go": [
    {
      task: "`aws_sqs_queue.q` has `count = 2` for `mail` and `refund`. You switch to `for_each` with these names. Write the blocks.",
      answer: "One block for each element. The number on the left becomes the name on the right.",
      code: `
moved {
  from = aws_sqs_queue.q[0]
  to   = aws_sqs_queue.q["mail"]
}

moved {
  from = aws_sqs_queue.q[1]
  to   = aws_sqs_queue.q["refund"]
}`,
    },
    {
      task: "After an import, the plan shows `0 to add, 1 to change`. What do you do?",
      answer: "Look at the line with `~`. Your code says something else than the world. Usually the world is right, because it has been running like this for years. Correct the code until the plan is empty, and only then think about improvements.",
    },
    {
      task: "Another team takes over the bucket `reports`. A colleague wants to delete the block and apply quickly. What do you say?",
      answer: "Without a `removed` block with `destroy = false`, the plan shows the deletion of the bucket. First the block, then check the sentence \"will not be destroyed\" in the plan. The other team then imports the bucket.",
    },
  ],
  "secrets-out-of-code-and-state": [
    {
      task: "You want to change the password in the example. Which lines do you change, and why is a new `apply` alone not enough?",
      answer: "Raise `value_wo_version` and `password_wo_version` from 1 to 2. Without a new number, Terraform sees no difference in the state and sends nothing, although the invented password would be different in every run.",
    },
    {
      task: "Why is it dangerous to raise only one of the two numbers?",
      answer: "Then only one side gets the new password. The store holds another one than the database, and the application can no longer sign in. Put the number into one local value and use it in both places.",
    },
    {
      task: "A colleague has written `data \"aws_secretsmanager_secret_version\"` and says: the secret comes from the store, so it is safe. What is missing?",
      answer: "The source is safe, but the result of a data source is written to the state. With an `ephemeral` block, it is read again in each run and not stored.",
    },
  ],
  "who-may-apply": [
    {
      task: "Write the value for `sub` if only the main branch of `lumen-cinema/live` may borrow the role, without an environment. Use the classic form.",
      answer: "`repo:lumen-cinema/live:ref:refs/heads/main`. As soon as the job uses an environment, the last part changes to `environment:` and its name, and this rule would no longer fit.",
    },
    {
      task: "A colleague wants to keep the key of a user in the secrets of the pipeline, \"because it is encrypted there\". Name two disadvantages compared with OIDC.",
      answer: "The key is valid without an end, so a leak has long consequences. And someone must renew it by hand, which nobody does. With OIDC there is nothing to store and nothing to renew.",
    },
    {
      task: "Which rights does the role for the plan need at the state?",
      answer: "Reading the state, and writing and deleting the lock file, because a plan takes the lock too. It does not need to write the state itself. Remember that reading the state may show secrets, so this role is not harmless either.",
    },
  ],
  "regions-accounts-and-providers": [
    {
      task: "Translate into words: `version = \">= 6.0, < 7.0\"` and `version = \"~> 6.4\"`. Which one fits better in a module, and which in the root folder?",
      answer: "The first: any 6.x. The second: at least 6.4, below 7.0. A module should be generous, because several modules must agree on one version. The root folder may be stricter, and the lock file fixes the exact number anyway.",
    },
    {
      task: "Write a bucket in the region `eu-west-1`, while the provider is set to `eu-central-1`. You use provider 6.",
      answer: "The argument `region` in the resource is enough.",
      code: `
resource "aws_s3_bucket" "copy" {
  region = "eu-west-1"
  bucket = "lumen-copy-7431"
}`,
    },
    {
      task: "A module contains a complete `provider \"aws\"` block. You call it with `count = 2`. What happens?",
      answer: "`terraform init` stops with \"Module is incompatible with count, for_each, and depends_on\", because the module contains its own provider settings. Move the block into the root folder.",
    },
  ],
  "modules-for-production": [
    {
      task: "Choose three points of the checklist for the state bucket from an earlier lesson and answer them in one sentence each.",
      answer: "Security: access only for the deploying roles, public access blocked, encryption on. Backup: versioning keeps old versions, and going back should be tried once. Costs: a few cents, but a rule should delete very old versions after some months.",
    },
    {
      task: "A module `shop` looks up the subnets itself with `data \"aws_subnets\"` and the filter `tier = private`. When does this become a problem?",
      answer: "As soon as somebody wants to use other subnets, for example in a test without this tag. With a variable `subnets`, the caller decides. The root folder may do the lookup and pass the result.",
    },
    {
      task: "Your module for server groups needs a load balancer in nine of ten cases. Should it create one itself, with a switch?",
      answer: "Better not. Build two small modules and a third one that connects both for the nine cases. The tenth user takes only the server group. Switches double the number of cases that you must test.",
    },
  ],
  "code-that-checks-itself": [
    {
      task: "Write a validation: `environment` may only be `test`, `stage` or `prod`.",
      answer: "`contains` tests whether a value is in a list.",
      code: `
variable "environment" {
  type = string

  validation {
    condition     = contains(["test", "stage", "prod"], var.environment)
    error_message = "environment must be test, stage or prod."
  }
}`,
    },
    {
      task: "The rule is: in production there must be at least two servers. Where do you put it?",
      answer: "As a validation at the variable `servers`, because since 1.9 it may also read `var.environment`: `var.environment != \"prod\" || var.servers >= 2`. It fails before anything is asked in the cloud.",
    },
    {
      task: "A colleague installs nginx with `remote-exec` on each new server. Name two better ways.",
      answer: "A script in `user_data`, which the server runs itself at its first start, without SSH. Or an image that already contains nginx. The second way starts faster, and each server is exactly the same.",
    },
  ],
  "tests-with-terraform-test": [
    {
      task: "Write a test that shows: with `seats = { blue = 99 }` the sign does not contain the word `large`.",
      answer: "An exclamation mark turns the condition around.",
      code: `
run "small_hall_has_no_mark" {
  command = plan

  variables {
    seats = { blue = 99 }
  }

  assert {
    condition     = !strcontains(local_file.sign.content, "large")
    error_message = "99 seats are not large."
  }
}`,
    },
    {
      task: "Why is 99 a better test value than 10?",
      answer: "The border is at 100. Mistakes such as `>` instead of `>=` show only directly at the border. Good values are 99 and 100.",
    },
    {
      task: "Which of these can a stand-in find: a wrong name prefix, a missing right to create queues, a forgotten hall in a loop?",
      answer: "The wrong prefix and the forgotten hall, because both are your own logic. The missing right shows only with the real provider.",
    },
  ],
  "bigger-tests-and-policies": [
    {
      task: "Calculate the chance that a run with 100 resources is green if each one succeeds in 99.9 percent of cases.",
      answer: "0.999 to the power of 100 is about 0.905, so 90.5 percent. About one run in ten is red without any mistake in the code.",
    },
    {
      task: "A test creates a bucket with the fixed name `shop-test`. It is green alone and red in the pipeline. Give a likely reason and the cure.",
      answer: "Two runs overlap, or an interrupted run left the bucket behind. Bucket names are normally unique in the whole world. Give each run a random ending, and delete old leftovers at night.",
    },
    {
      task: "Why does `defer terraform.Destroy` stand before `InitAndApply`?",
      answer: "`defer` only announces the cleanup for the end of the function. If the apply fails halfway, the test ends at once. What was announced before still runs, but what stands afterwards is never reached.",
    },
  ],
  "from-pull-request-to-production": [
    {
      task: "A pull request changes one line, `name = \"tickets\"` to `name = \"ticket-shop\"` for a database. The plan says 1 to add, 1 to destroy. What do you write as the reviewer?",
      answer: "Stop. The new name forces a replacement, and the data would be lost. If the name is only cosmetic, leave it. If it is really needed, the way is a copy: snapshot, new database, switch over, and only then delete the old one, each step on its own.",
    },
    {
      task: "The nightly plan shows a difference in `prod/network`: somebody has opened a port by hand. What do you do?",
      answer: "First ask who did it and why, because it may keep something alive. Then either put the port into the code by pull request or apply the code and close it. And ask why the normal way was too slow for that person.",
    },
    {
      task: "Why does production not simply get the newest version of a module, although stage already uses it?",
      answer: "Because only the version that stood in stage is tested. If a newer one was tagged in the meantime, production would get something that nobody has seen. The number is raised by hand and on purpose.",
    },
  ],
  "when-a-run-breaks": [
    {
      task: "The lock is three hours old. `Who` shows the build server. What do you check before you unlock?",
      answer: "Whether the job is really finished or cancelled, and whether another one is waiting or running. If all are finished, take the ID from the message and unlock. Then make a plan, because the stopped run may have done half of its work.",
    },
    {
      task: "A server answers strangely, but the plan is empty. How do you get a new one with one command?",
      answer: "`terraform apply -replace='aws_instance.web'`. In a group with an Auto Scaling group, you do not need Terraform for this. Take the server out of the group, and the group starts a new one.",
    },
    {
      task: "Write down three things that your pipeline must do so that a broken run is easy to repair.",
      answer: "Keep the log. Save `errored.tfstate` in a protected place if it exists. And allow only one apply at a time for each folder, without cancelling a running one.",
    },
  ],
  "terraform-opentofu-and-introducing-it": [
    {
      task: "Write two sentences that propose infrastructure as code to a manager who has just experienced a long outage.",
      answer: "For example: \"On Monday we needed six hours, because nobody knew the settings of the broken server. If its description is in Git, we can rebuild it in minutes, and I would like to do this for the three most important servers in four weeks and then measure a rebuild.\"",
    },
    {
      task: "Your team wants to change from Terraform to OpenTofu. Which three things do you look for in the code first?",
      answer: "Features that exist only on one side, such as actions, `const = true` or the new policies. The connection to HCP Terraform. And `terraform_remote_state` between folders, because folders that read each other must be changed in a well-chosen order.",
    },
    {
      task: "Somebody suggests importing all 900 old resources first and only then beginning with new work. What do you think?",
      answer: "This takes months without any visible use. Better: make new things with code, and import old ones when they have to be changed anyway or when they are dangerous. What nobody ever touches can wait.",
    },
  ],
};
