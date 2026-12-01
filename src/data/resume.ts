export const certification = 'Google Cloud Professional Cloud Security Engineer';

export const experience = [
  {
    company: 'Base Camp Digital',
    role: 'Middleware Engineer',
    period: 'Jun 2025 – Present',
    location: 'Singapore',
    description: 'Led a Red Hat SSO to Keycloak migration for 20+ enterprise clients across two realms and built internal AI engineering tools.',
    highlights: [
      { title: 'Identity migration and operations', detail: 'Led the migration from Red Hat SSO to Red Hat Build of Keycloak. Maintained identity services for more than 20 enterprise clients across two realms and owned production maintenance and incident resolution.' },
      { title: 'Internal AI tooling', detail: 'Built retrieval-augmented generation (RAG) workflows and custom Model Context Protocol (MCP) integrations so internal workflows could retrieve context and call tools.' },
      { title: 'Evaluation and training', detail: 'Developed LLM evaluation harnesses and trained engineers on agentic workflows.' },
    ],
  },
  {
    company: 'Percept Solutions',
    role: 'Software Engineer',
    period: 'May 2023 – May 2025',
    location: 'Singapore',
    description: 'Deployed an AWS payments platform and operated identity infrastructure serving 200K+ users.',
    highlights: [
      { title: 'AWS payments platform', detail: 'Deployed four REST microservices and two React portals. Integrated UOB payment rails including FAST, PayNow, GIRO, and MEPS for multimillion-dollar transactions.' },
      { title: 'Audit and access controls', detail: 'Integrated Microsoft Dynamics 365 Business Central for external audits, implemented transaction and user activity audit trails, and configured access policies for 10 roles.' },
      { title: 'Enterprise identity operations', detail: 'Operated Keycloak on AWS EC2 across development, UAT, staging, and production for 12+ clients and 200K+ users. Owned client onboarding, service accounts, and L2/L3 production support.' },
      { title: 'Federation and branded authentication', detail: 'Integrated Azure SSO, Singpass, and Corppass using SAML 2.0. Delivered branded authentication flows and Keycloak customizations that raised customer satisfaction by 40%.' },
      { title: 'Performance and secure releases', detail: 'Automated pre-release and performance checks with JMeter, coordinated security patches, and upgraded Red Hat SSO from 6.5 to 7.x with minimal service disruption.' },
    ],
  },
  {
    company: 'Zoho Corporation',
    role: 'Member Technical Staff',
    period: 'Jul 2020 – Apr 2023',
    location: 'Chennai, India',
    description: 'Led 35+ Endpoint Central development projects and handled escalated production support.',
    highlights: [
      { title: 'Endpoint Central engineering', detail: 'Led more than 35 development projects across three Endpoint Central modules. Built Java backend features and REST APIs and supported them in production.' },
      { title: 'L4 production support', detail: 'Resolved 350+ escalated tickets and led 120+ client consultations using log analysis, diagnostics, and remote troubleshooting.' },
    ],
  },
];

export const langCityHighlights = [
  { title: 'Production ownership', detail: 'Shipped LangCity on the App Store, Google Play, and web. Owned the backend and production support.' },
  { title: 'Multi-provider LLM gateway', detail: 'Built an authenticated Supabase Edge Functions gateway that streams responses from OpenAI, Gemini, or DeepSeek through one API. Provider changes require no client release. Integrated ElevenLabs for voice.' },
  { title: 'Usage credits and billing', detail: 'Implemented PostgreSQL-backed credits, server-side allowance checks, and idempotent RevenueCat webhooks. Upstream failures trigger credit refunds.' },
  { title: 'Release engineering', detail: 'Set up CI/CD with GitHub Actions and Fastlane, gated releases with 1,400+ automated tests, and investigated live build failures with Firebase Crashlytics.' },
];

export const skillGroups = [
  { name: 'Backend & microservices', color: 'violet', items: ['Java', 'Spring Boot', 'Hibernate', 'Jersey', 'Python', 'FastAPI', 'Flask', 'Pydantic', 'Node.js', 'TypeScript', 'REST APIs', 'Microservices'] },
  { name: 'AI engineering', color: 'mint', items: ['LLM orchestration', 'Retrieval-augmented generation (RAG)', 'Prompt engineering', 'Conversation context', 'MCP tool calling', 'LLM evaluation', 'Genkit', 'Embeddings', 'On-device LLM inference', 'llama.cpp', 'Speech recognition', 'Voice synthesis'] },
  { name: 'Cloud & delivery', color: 'gold', items: ['AWS EC2', 'Google Cloud', 'Azure', 'Docker', 'GitHub Actions', 'Azure DevOps', 'Fastlane', 'CI/CD'] },
  { name: 'Data & messaging', color: 'violet', items: ['PostgreSQL', 'SQL Server', 'MySQL', 'Supabase', 'Supabase Edge Functions', 'Kafka'] },
  { name: 'Model & voice APIs', color: 'mint', items: ['OpenAI', 'Gemini', 'DeepSeek', 'Anthropic', 'ElevenLabs'] },
  { name: 'API security & identity', color: 'gold', items: ['Keycloak', 'Red Hat SSO', 'SAML 2.0', 'OAuth 2.0', 'OpenID Connect', 'Role-based access control'] },
  { name: 'Quality & reliability', color: 'violet', items: ['JUnit 5', 'JMeter', 'Postman', 'Firebase Crashlytics', 'Production troubleshooting'] },
  { name: 'Frontend', color: 'mint', items: ['React', 'Next.js', 'Flutter'] },
  { name: 'Interests', color: 'pink', items: ['Game development', 'Pixel art & sprite animation', 'Language-learning games', 'Open-source tools'] },
];

export const collectibles = Array.from({ length: Math.max(...skillGroups.map(({ items }) => items.length)) }, (_, index) =>
  skillGroups.flatMap(({ name, color, items }) => items[index] ? [{ label: items[index], group: name, color }] : []),
).flat();
