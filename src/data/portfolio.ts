export interface Capability {
  title: string;
  summary: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: "Full Stack" | "DevSecOps";
  summary: string;
  securityHighlight: string;
  stack: string[];
}

export const CAPABILITIES: Capability[] = [
  {
    title: "Full Stack Engineering",
    summary: "End-to-end web platforms built for speed, reliability, and clean API contracts.",
    skills: ["TypeScript", "React", "Node.js", "PostgreSQL", "REST & GraphQL", "Redis"],
  },
  {
    title: "DevSecOps & AppSec",
    summary: "Shifting security left with automated SAST/DAST gates, secret scanning, and least-privilege policies.",
    skills: ["OWASP ASVS", "Trivy", "SonarQube", "Vault", "SBOM", "Zero-Trust IAM"],
  },
  {
    title: "Cloud & CI/CD Automation",
    summary: "Reproducible infrastructure-as-code and zero-downtime deployment pipelines across cloud environments.",
    skills: ["Docker", "Kubernetes", "Terraform", "GitHub Actions", "Linux", "Prometheus"],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "sentinel-ci",
    title: "SentinelCI — Hardened Delivery Pipeline",
    category: "DevSecOps",
    summary: "Automated CI/CD template enforcing container vulnerability scanning, signed artifacts, and policy-as-code checks before release.",
    securityHighlight: "Blocked critical CVEs pre-merge and cut release verification time by 60%.",
    stack: ["GitHub Actions", "Trivy", "Cosign", "Docker", "OPA"],
  },
  {
    id: "cloudguard-portal",
    title: "CloudGuard — Multi-Tenant SaaS Platform",
    category: "Full Stack",
    summary: "Full-stack operations dashboard with role-based access control, audit trails, and real-time service health telemetry.",
    securityHighlight: "Row-level tenant isolation, short-lived JWT rotation, and full audit logging.",
    stack: ["React", "TypeScript", "Node.js", "PostgreSQL", "Redis"],
  },
  {
    id: "kube-mesh-iac",
    title: "Zero-Trust Kubernetes Infrastructure",
    category: "DevSecOps",
    summary: "Terraform-provisioned cluster blueprint with network policies, encrypted secrets management, and automated TLS.",
    securityHighlight: "Default-deny pod networking and automated certificate rotation.",
    stack: ["Terraform", "Kubernetes", "Vault", "Nginx Ingress", "Prometheus"],
  },
  {
    id: "finflow-api",
    title: "FinFlow — High-Integrity Transaction API",
    category: "Full Stack",
    summary: "Idempotent ledger and payment workflow service designed for strict consistency, observability, and rate-limited public endpoints.",
    securityHighlight: "Strict schema validation, HMAC webhook verification, and encrypted PII storage.",
    stack: ["TypeScript", "PostgreSQL", "Docker", "OpenTelemetry", "Node.js"],
  },
];

export const EDUCATION = {
  institution: "Adigrat University",
  degree: "Bachelor of Science in Computer Science & Engineering",
  graduationYear: "2024",
  gpa: "3.61",
  scale: "4.00",
  highlights: [
    "Graduated in 2024 with strong academic standing (CGPA 3.61 / 4.00)",
    "Focus in Distributed Systems, Network Security, and Software Architecture",
    "Capstone work centered on secure web systems and automated deployment workflows",
  ],
};