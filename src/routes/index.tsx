import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { CAPABILITIES, EDUCATION } from "@/data/portfolio";
import { publishedProjectsOptions } from "@/lib/projects";
import { ProjectMedia } from "@/components/project-media";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publishedProjectsOptions),
  head: () => ({
    meta: [
      { title: "Misgnab Gebru — Full Stack & DevSecOps Engineer" },
      {
        name: "description",
        content:
          "Portfolio of Misgnab Gebru, Full Stack & DevSecOps Engineer graduated from Adigrat University with a 3.61 GPA.",
      },
      { property: "og:title", content: "Misgnab Gebru — Full Stack & DevSecOps Engineer" },
      {
        property: "og:description",
        content:
          "Explore full-stack systems, DevSecOps pipelines, and cloud security architecture by Misgnab Gebru.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: projects } = useSuspenseQuery(publishedProjectsOptions);
  const [filter, setFilter] = useState<"All" | "Full Stack" | "DevSecOps">("All");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const visibleProjects =
    filter === "All" ? projects : projects.filter((project) => project.category === filter);

  function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border/70 bg-grid-engineering bg-hero-glow">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-28">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-3.5 py-1 font-mono text-xs text-primary">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
              Open to Full-Time Roles & Advisory · Full Stack & DevSecOps
            </p>
            <h1 className="mt-6 text-5xl font-bold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              Misgnab Gebru
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Full Stack & DevSecOps Engineer building resilient web applications, automated CI/CD
              pipelines, and security-hardened cloud infrastructure.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                View Projects
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                Get in Touch
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-border bg-card/90 p-6 shadow-xl backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-border/70 pb-3 font-mono text-xs text-muted-foreground">
                <span className="flex items-center gap-2 text-foreground">
                  <Terminal className="h-4 w-4 text-primary" />
                  engineer.profile.json
                </span>
                <span className="text-primary">VERIFIED</span>
              </div>
              <dl className="mt-5 space-y-4 font-mono text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">role</dt>
                  <dd className="text-right text-foreground">Full Stack & DevSecOps</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">university</dt>
                  <dd className="text-right text-foreground">
                    {EDUCATION.institution} ({EDUCATION.graduationYear})
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">gpa</dt>
                  <dd className="text-right font-semibold text-primary">
                    {EDUCATION.gpa} / {EDUCATION.scale}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">focus</dt>
                  <dd className="text-right text-foreground">AppSec · Cloud · TypeScript</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section id="expertise" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Core Expertise</h2>
          <p className="mt-3 text-muted-foreground">
            Bridging product engineering and security operations so every release ships fast and stays hardened.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {CAPABILITIES.map((cap) => (
            <article key={cap.title} className="rounded-xl border border-border bg-card p-6">
              <h3 className="text-xl font-semibold text-foreground">{cap.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{cap.summary}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {cap.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-md border border-border bg-secondary px-2.5 py-1 font-mono text-xs text-secondary-foreground"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section id="projects" className="border-y border-border/70 bg-surface py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Featured Projects</h2>
              <p className="mt-3 text-muted-foreground">
                Selected full-stack systems and DevSecOps security architectures.
              </p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
              {(["All", "Full Stack", "DevSecOps"] as const).map((tab) => (
                <Button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  aria-pressed={filter === tab}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    filter === tab
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </Button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {visibleProjects.map((project) => (
              <article key={project.id} className="flex flex-col justify-between rounded-xl border border-border bg-card p-6">
                <div>
                  <ProjectMedia media={project.project_media} />
                  <span className="font-mono text-xs text-primary">{project.category}</span>
                  <h3 className="mt-2 text-xl font-semibold text-foreground">{project.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
                  {project.security_highlight && <p className="mt-4 flex items-start gap-2 rounded-lg border border-primary/25 bg-primary/10 p-3 text-xs text-foreground">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{project.security_highlight}</span>
                  </p>}
                </div>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <li key={tech} className="rounded bg-secondary px-2.5 py-1 font-mono text-xs text-muted-foreground">
                      {tech}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          {visibleProjects.length === 0 && <p className="mt-10 text-sm text-muted-foreground">No published projects in this category yet.</p>}
        </div>
      </section>

      <section id="education" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 text-primary">
              <GraduationCap className="h-6 w-6" />
              <span className="font-mono text-xs uppercase tracking-wider">Academic Foundation</span>
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{EDUCATION.institution}</h2>
            <p className="mt-2 text-lg text-muted-foreground">
              {EDUCATION.degree} · Class of {EDUCATION.graduationYear}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border/70 pb-5">
              <span className="text-sm font-medium text-muted-foreground">Cumulative Grade Point Average</span>
              <span className="font-display text-4xl font-bold text-primary">
                {EDUCATION.gpa}
                <span className="text-lg font-normal text-muted-foreground"> / {EDUCATION.scale}</span>
              </span>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {EDUCATION.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="contact" className="border-t border-border/70 bg-surface py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Let’s Work Together</h2>
            <p className="mt-3 text-muted-foreground">
              Available for full-time engineering roles and select DevSecOps advisory engagements.
              Send a message or connect directly.
            </p>
            <div className="mt-6 space-y-3 text-sm">
              <a
                href="mailto:gebrumisgna@gmail.com"
                className="flex items-center gap-3 text-muted-foreground transition-colors hover:text-primary"
              >
                <Mail className="h-4 w-4 text-primary" />
                gebrumisgna@gmail.com
              </a>
              <a
                href="https://github.com/Misgnab"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-muted-foreground transition-colors hover:text-primary"
              >
                <Github className="h-4 w-4 text-primary" />
                github.com/Misgnab
              </a>
              <a
                href="https://linkedin.com/in/misgnab-gebru"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-muted-foreground transition-colors hover:text-primary"
              >
                <Linkedin className="h-4 w-4 text-primary" />
                in/Misgnab Gebru
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleContactSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6 sm:p-8" noValidate>
              {submitted ? (
                <div className="rounded-lg border border-primary/35 bg-primary/10 p-4 text-sm text-foreground">
                  Thanks for reaching out — your message has been noted.
                </div>
              ) : null}
              {error ? (
                <p className="text-sm text-destructive" role="alert">{error}</p>
              ) : null}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium">Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-md border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium">Email</label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-md border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium">Message</label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the role or project..."
                  className="w-full rounded-md border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Send Message
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
