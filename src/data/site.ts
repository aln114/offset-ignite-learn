/** Change the site's name, description and address here. */
export const site = {
  name: "Ignite",
  tagline: "Never written code? Build a real web service and put it online.",
  title: "Ignite: learn Java backend development from zero, free",
  description:
    "Short, free lessons from your first line of Java to a service you have tested and put online. Then Spring Boot, Kafka, AWS, Docker, Kubernetes and interview practice. No account needed.",
  /** Where "Report a mistake" goes: an email address, or the https address of a form. The link stays hidden while this is empty. */
  reportTo: process.env.NEXT_PUBLIC_REPORT_TO ?? "",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
};
