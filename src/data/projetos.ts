import type { L10n } from "../lib/i18n";

export interface ProjetoLink {
  /** "repo" renders as a link; "repo-private" renders as plain text; "demo" links to the local demo. */
  tipo: "repo" | "repo-private" | "demo";
  href?: string;
}

export interface Projeto {
  nome: string;
  /** Optional suffix shown after the name (already localized at render). */
  sufixo?: L10n;
  ano: string;
  descricao: L10n;
  stack: string[];
  links: ProjetoLink[];
}

export const projetos: Projeto[] = [
  {
    nome: "GerenciadorOS",
    sufixo: { pt: "— sistema sob medida para a Sertech", en: "— custom system for Sertech" },
    ano: "2025—26",
    descricao: {
      pt: "Sistema de ordens de serviço feito sob medida para a Sertech, empresa que o usa na operação diária. Quatro perfis de acesso (admin, técnico, RH e portal do cliente), fluxo de antes/depois com fotos e assinatura do cliente, ponto da equipe com banco de horas, geração de PDF e disparo de WhatsApp e e-mail. Atuei na arquitetura, na implementação e na migração do banco de MongoDB para PostgreSQL/Supabase (com migrations). Cliente pagante, em uso real.",
      en: "Service-order system built to measure for Sertech, the company that uses it in its daily operation. Four access roles (admin, technician, HR and a client portal), a before/after flow with photos and client signature, team time tracking with an hour bank, PDF generation and WhatsApp and email dispatch. I worked on architecture, implementation and the database migration from MongoDB to PostgreSQL/Supabase (with migrations). Paying client, in real use.",
    },
    stack: ["Next.js", "React", "Node / Express", "Supabase", "PostgreSQL", "JWT"],
    links: [
      { tipo: "repo-private" },
      { tipo: "demo", href: "/demo/gerenciador-os/" },
    ],
  },
  {
    nome: "OSmart",
    sufixo: { pt: "— GerenciadorOS 2.0 (SaaS)", en: "— GerenciadorOS 2.0 (SaaS)" },
    ano: "2026",
    descricao: {
      pt: "A evolução do GerenciadorOS como SaaS multiempresa para prestadores de serviço em geral — elétrica, ar-condicionado e outros ramos. Cada empresa vê só os próprios dados: orçamentos, ordens de serviço, agenda, equipe e recebimentos. Tem um cliente pagante mensal da área de ar-condicionado.",
      en: "The evolution of GerenciadorOS as a multi-tenant SaaS for service providers in general — electrical, air conditioning and other trades. Each company sees only its own data: quotes, service orders, scheduling, team and payments. It has a monthly paying client in the air-conditioning business.",
    },
    stack: ["Next.js", "React", "TypeScript", "Node.js", "Fastify", "Prisma", "Vitest"],
    links: [
      { tipo: "repo-private" },
      { tipo: "demo", href: "/demo/gerenciador-os/" },
    ],
  },
  {
    nome: "PAR.",
    sufixo: { pt: "— finanças em grupo", en: "— group finance" },
    ano: "2026",
    descricao: {
      pt: "App no ar, com usuários ativos, para finanças compartilhadas sem limite de pessoas por grupo: despesas divididas igualmente, saldo “quem deve quem”, cartões com fatura e parcelas, contas a pagar, empréstimos, orçamento por categoria, metas e relatórios. Login pelo Google, tema claro/escuro.",
      en: "Live app with active users for shared finances, no member limit per group: expenses split equally, a “who owes whom” balance, credit cards with statements and installments, bills to pay, loans, budget per category, goals and reports. Google sign-in, light/dark theme.",
    },
    stack: ["React", "Vite", "TypeScript", "Node / Express", "Firebase"],
    links: [
      { tipo: "repo", href: "https://github.com/guilhermemorais23/par-financas-grupo" },
      { tipo: "demo", href: "/demo/par/" },
    ],
  },
  {
    nome: "Prospecta PB",
    sufixo: { pt: "— prospecção de empresas sem site", en: "— prospecting businesses without a website" },
    ano: "2026",
    descricao: {
      pt: "MVP para encontrar empresas sem site em João Pessoa e na Paraíba, abordar pelo WhatsApp com questionário de briefing e gerar automaticamente uma prévia de landing page para fechar a venda de sites e sistemas.",
      en: "MVP to find businesses without a website in João Pessoa and Paraíba, reach out on WhatsApp with a briefing questionnaire and automatically generate a landing-page preview to close sales of websites and systems.",
    },
    stack: ["JavaScript", "Node.js", "WhatsApp", "Google Places API"],
    links: [
      { tipo: "repo", href: "https://github.com/guilhermemorais23/prospecta-pb" },
    ],
  },
];
