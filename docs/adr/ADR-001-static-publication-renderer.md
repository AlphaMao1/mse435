# ADR-001｜Static publication renderer

**Status:** Accepted / frozen for v1 production

## Context

The product is primarily a long-form Chinese research publication with nine stable lecture documents, source drill-down, static figures, search, and a small number of explainers. It does not require accounts, realtime collaboration, personalized server rendering, or app-wide client state.

## Decision

Use:

- framework-neutral Canonical Markdown;
- independent TypeScript Content Compiler;
- typed Article Model + Source Registry as compatibility boundary;
- Astro static renderer;
- vanilla TypeScript for lightweight progressive enhancement;
- Svelte 5 islands only for complex stateful explainers;
- Pagefind Extended after build.

## Consequences

Benefits:
- ordinary lecture pages can remain static HTML without framework runtime;
- content is not owned by Astro;
- renderer can be replaced later without rewriting Canonical Markdown;
- accessibility/no-JS fallback is the default rather than an afterthought.

Costs:
- compiler/schema layer must be implemented deliberately;
- source registry and figure contracts are custom project infrastructure;
- some interactive patterns need isolated island design instead of one app shell.

## Re-open triggers

Only reconsider framework choice if requirements materially add:
- accounts/personal annotations;
- realtime collaborative state;
- server-side personalized content;
- significant server workflows/dynamic data;
- substantial cross-page client state.

Framework fashion or a new release is not a trigger.
