/** Change the site's name, description and address here. */
export const site = {
  name: "Ignite",
  tagline: "Learn the Java backend stack in order, and keep your place.",
  description:
    "Free lessons, interview questions and interactive labs for backend developers: Java, Spring Boot, Kafka, AWS, Docker, Kubernetes, CI/CD, security and more. No account needed.",
  /** Where "Report a mistake" goes: an email address, or the https address of a form. The link stays hidden while this is empty. */
  reportTo: process.env.NEXT_PUBLIC_REPORT_TO ?? "",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
};
