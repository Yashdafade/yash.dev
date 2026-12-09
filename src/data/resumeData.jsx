import React from 'react';
import { CAREER_ENTRIES, SELECTED_PROJECTS } from './careerEntries';
import { GRID_SIGNAL, SUPABASE_BACKUP } from './featuredProjects';
import { Info, Braces, FileCode, FileText, Terminal } from 'lucide-react';

// Split out connect.sh content to handle the bash ${} syntax
// which conflicts with JS template literal interpolation
const CONNECT_SH_CONTENT = [
  '#!/usr/bin/env bash',
  'set -euo pipefail',
  '',
  '# ============================================',
  '#   YASH DAFADE',
  '#   Data Engineer & Backend Developer',
  '# ============================================',
  '',
  'show_banner() {',
  '  echo "  ╔══════════════════════════════════════╗"',
  '  echo "  ║    YASH DAFADE                       ║"',
  '  echo "  ║   Data Engineer · Backend Developer  ║"',
  '  echo "  ║    Oracle · SQL Server · Node.js     ║"',
  '  echo "  ╚══════════════════════════════════════╝"',
  '  echo ""',
  '}',
  '',
  'show_links() {',
  '  local GITHUB="https://github.com/Yashdafade"',
  '  local LINKEDIN="https://www.linkedin.com/in/yash-dafade-992ab2209/"',
  '  local EMAIL="yashdafade93@gmail.com"',
  '',
  '  echo "  📧  $EMAIL"',
  '  echo "  🐙  $GITHUB"',
  '  echo "  💼  $LINKEDIN"',
  '  echo ""',
  '}',
  '',
  'show_status() {',
  '  echo "  ───────────────────────────────────────"',
  '  echo "   ✅  Actively interviewing"',
  '  echo "   📍  Pune, India · Remote / Hybrid / Relocation"',
  '  echo "  ───────────────────────────────────────"',
  '  echo ""',
  '}',
  '',
  'show_interests() {',
  '  local -a INTERESTS=(',
  '    "Database Administration (Oracle, MS SQL Server)"',
  '    "Data Engineering & ETL Pipelines"',
  '    "Backend API Development & Microservices"',
  '    "AI Integration & LLMs"',
  '    "Containerized Deployments & DevOps"',
  '  )',
  '',
  '  echo "  Focus areas:"',
  '  for i in "${INTERESTS[@]}"; do',
  '    echo "    • $i"',
  '  done',
  '  echo ""',
  '}',
  '',
  'main() {',
  '  show_banner',
  '  show_links',
  '  show_status',
  '  show_interests',
  '  echo "  ───────────────────────────────────────"',
  '  echo "   Let\'s build something. → $EMAIL"',
  '  echo ""',
  '}',
  '',
  'main "$@"',
].join('\n');

export const RESUME_DATA = {
  "README.md": {
    type: "markdown",
    icon: <Info size={16} className="text-blue-400" />,
    content: `# Yash Dafade — Data Engineer & Backend Developer

> I design data pipelines and build database-backed applications. My focus is getting data from source systems into reliable tables, reports, and APIs, backed by hands-on experience running production databases.

## Selected work
- **GridSignal:** Architecture case study for an hourly electricity data pipeline, from raw EIA-930 snapshots to validated analytics and an API.
- **Schoolix:** Backend APIs and database workflows for a school management platform.
- **MediBill:** Multi-tenant clinic billing with PostgreSQL row-level security and TypeScript Edge Functions.

## Production database experience
I work as a Production DBA at Tata Consultancy Services, managing Oracle on Linux and SQL Server on Windows. I handle database releases, backup and recovery, performance tuning, and reporting with Power BI.

## Contact
- **Location:** Pune, India
- **Email:** yashdafade93@gmail.com
- **GitHub:** github.com/Yashdafade
- **LinkedIn:** linkedin.com/in/yash-dafade-992ab2209`
  },

  "skills.json": {
    type: "json",
    icon: <Braces size={16} className="text-yellow-400" />,
    content: `{
  "data_engineering": ["ETL Pipelines", "Data Modeling", "SQL Scripting", "Power BI (DAX)", "Reporting Automation"],
  "databases": ["Oracle", "MS SQL Server", "PostgreSQL", "MySQL", "MongoDB", "Supabase"],
  "dba_ops": ["Oracle on Linux", "MS SQL Server on Windows", "Backup & Recovery", "Performance Tuning", "Query Optimization", "Schema Design"],
  "backend": ["Node.js", "Express.js", "Python (FastAPI)", "REST APIs", "Microservices"],
  "ai_llm": ["LLM API Integration", "RAG Pipelines", "Embedding-Based Retrieval", "Prompt Engineering", "QLoRA Fine-Tuning"],
  "auth_security": ["JWT", "RBAC", "Input Validation", "AES-256-GCM Field-Level Encryption"],
  "cloud_devops": ["Docker", "GitHub Actions", "CI/CD", "Linux", "Nginx", "AWS Fundamentals"],
  "languages": ["SQL", "PL/SQL", "T-SQL", "JavaScript (ES6+)", "TypeScript", "Python"],
  "practices": ["System Design", "SOLID Principles", "Clean Code", "Git", "Agile"]
}`
  },

  "projects.py": {
    type: "python",
    icon: <FileCode size={16} className="text-blue-500" />,
    content: `from dataclasses import dataclass
from typing import List, Optional

@dataclass
class SubModule:
    name: str
    description: str
    stack: List[str]

@dataclass
class Project:
    name: str
    status: str
    stack: List[str]
    description: str
    highlights: List[str]
    sub_modules: Optional[List[SubModule]] = None
    repo: Optional[str] = None

class ProjectPortfolio:
    """Data engineering, backend systems, and open-source learning projects."""

    @staticmethod
    def grid_signal() -> Project:
        return Project(
            name="${GRID_SIGNAL.name}",
            status="${GRID_SIGNAL.status}",
            stack=${JSON.stringify(GRID_SIGNAL.stack)},
            description="${GRID_SIGNAL.description}",
            highlights=[
${GRID_SIGNAL.stages.map(({ name, detail }) => `                ${JSON.stringify(name + ' — ' + detail)},`).join('\n')}
            ],
        )

    @staticmethod
    def schoolix() -> Project:
        """
        Schoolix — School Management Platform
        3-person team; built core modules for ~5 admin/clerical roles.
        Contains sub-modules: AI Attendance System and NL2SQL Chatbot.
        """
        return Project(
            name="Schoolix",
            status="Team Project",
            stack=["Node.js", "Express.js", "React.js", "PostgreSQL", "MongoDB",
                   "Python (FastAPI)", "JWT", "LLM APIs", "Docker"],
            description="Three-person team delivering enrollment, attendance, inventory, "
                        "billing, library — with role-based access for ~5 admin/clerical roles, "
                        "replacing manual processes with daily-use digital workflows.",
            highlights=[
                "Developed backend APIs and database workflows for billing, invoicing, library, "
                "and inventory modules; contributed to the React migration",
            ],
            sub_modules=[
                SubModule(
                    name="AI Attendance System",
                    description="Built AI-powered biometric attendance using face embeddings "
                                "(~96% accuracy, sub-second latency). Later redesigned to RFID-based "
                                "tracking for production reliability.",
                    stack=["Python", "FastAPI", "OpenCV"],
                ),
                SubModule(
                    name="NL2SQL Chatbot",
                    description="Natural-language query engine over the school database. Upgraded "
                                "from keyword-based intent routing to Gemini embedding + cosine "
                                "similarity — a RAG-adjacent retrieval pipeline with role-aware SQL.",
                    stack=["Node.js", "Gemini API", "PostgreSQL", "Embeddings"],
                ),
            ],
        )

    @staticmethod
    def medibill() -> Project:
        """
        MediBill — Clinic Billing System
        Personal project to learn TypeScript and Supabase.
        """
        return Project(
            name="MediBill",
            status="Personal Project",
            stack=["React", "TypeScript", "Vite", "Supabase (PostgreSQL)", "Edge Functions (Deno/TypeScript)"],
            description="Clinic billing system with row-level security, field-level encryption, "
                        "and Supabase Edge Functions as the API layer.",
            highlights=[
                "Designed PostgreSQL schema with row-level security (RLS) for multi-tenant clinic billing",
                "Implemented AES-256-GCM field-level encryption with per-owner AAD binding and key versioning",
                "Built the billing API with Supabase Edge Functions (Deno/TypeScript)",
            ],
        )

    @staticmethod
    def telcobot_qlora() -> Project:
        """
        TelcoBot-QLoRA — Fine-Tuned LLM for Telecom Support
        TCS × AMD AI Hackathon 2026 project.
        """
        return Project(
            name="TelcoBot-QLoRA",
            status="AI Hackathon",
            stack=["QLoRA", "Qwen2.5-1.5B-Instruct", "PyTorch", "AMD MI300X (ROCm)"],
            description="Fine-tuned Qwen2.5-1.5B-Instruct via QLoRA on 20k telecom conversations "
                        "during the TCS × AMD AI Hackathon 2026.",
            highlights=[
                "Trained on AMD MI300X in 1h41m (final loss 0.46); resolved ROCm-specific issues "
                "(bitsandbytes incompatibility, collator switch, stop-string handling, bf16 inference)",
                "ROUGE-1 +41%, ROUGE-2 +146% over the base model",
            ],
            repo="github.com/Yashdafade/TelcoBot-QLoRA",
        )

    @staticmethod
    def supabase_backup_manager() -> Project:
        return Project(
            name="${SUPABASE_BACKUP.name}",
            status="${SUPABASE_BACKUP.status}",
            stack=${JSON.stringify(SUPABASE_BACKUP.stack)},
            description="${SUPABASE_BACKUP.description}",
            highlights=[
${SUPABASE_BACKUP.highlights.map(highlight => `                ${JSON.stringify(highlight)},`).join('\n')}
            ],
            repo="${SUPABASE_BACKUP.repo}",
        )
`
  },

  "career_timeline.tsx": {
    type: "react",
    icon: <FileText size={16} className="text-cyan-400" />,
    content: `import React from 'react';

interface TimelineEntry {
  period?: string;
  title: string;
  role: string;
  location?: string;
  type: 'work' | 'project' | 'education';
  highlights: string[];
  technologies?: string[];
}

const CareerTimeline: React.FC = () => {
  const projects: TimelineEntry[] = ${JSON.stringify(SELECTED_PROJECTS, null, 2).replaceAll('\n', '\n  ')};
  const careerHistory: TimelineEntry[] = ${JSON.stringify(CAREER_ENTRIES, null, 2).replaceAll('\n', '\n  ')};

  return <CareerView projects={projects} careerHistory={careerHistory} />;
};

export default CareerTimeline;`
  },

  "connect.sh": {
    type: "bash",
    icon: <Terminal size={16} className="text-green-400" />,
    content: CONNECT_SH_CONTENT
  }
};

export const TERMINAL_LOGS_INITIAL = [
  { text: "System Boot Sequence Initiated...", type: "info" },
  { text: "Loading User Profile: Yash Dafade", type: "info" },
  { text: "Checking Environment Variables...", type: "info" }
];

export const TERMINAL_RANDOM_LOGS = [
  "Connecting to Oracle Database... [SUCCESS]",
  "MS SQL Server health check — all instances healthy.",
  "Docker container 'schoolix-api' started (PID: 4022).",
  "Fetching database columns schema...",
  "Python face embedding service ready (OpenCV).",
  "GET /api/v1/projects 200 OK — 45ms",
  "Deploying to server via GitHub Actions...",
  "Running database migration: 20250101_init_schema",
  "Security Audit: JWT verified.",
  "Optimizing SQL queries... done.",
  "Oracle RMAN backup completed successfully.",
  "GitHub Actions: Build passed ✓ Deploy triggered.",
  "SQL Server Agent job: index_rebuild — completed.",
  "POST /api/attendance/mark 201 Created — 120ms"
];
