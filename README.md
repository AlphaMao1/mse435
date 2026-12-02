# Stanford MS&E 435 — Economics of the AI Supercycle (Chinese Web Edition)

**English** | [简体中文](README.zh-CN.md)

**Live Static Site**: <https://alphamao1.github.io/mse435/>

An interactive Chinese study edition of Stanford MS&E 435 (*Economics of the AI Supercycle*, Spring 2026) covering 9 lectures, 85 primary sources, 62 footnote groups, and searchable study notes — built with a custom Markdown-to-Article-Model compiler, Astro static rendering, and Pagefind search (zero React/Vue/Svelte runtime).

## Architecture

```text
content/lectures/*.md + assets + sources/manifest.json
        -> @mse435/content-compiler -> build/content-model/*.json
        -> Astro Static Build       -> apps/web/dist
        -> Pagefind Index           -> Static GitHub Pages Site
```

## Local Development & Verification

```bash
pnpm install
pnpm compile
pnpm --filter @mse435/content-compiler test
pnpm --filter @mse435/web typecheck
pnpm build
pnpm test:e2e
```

## License

Build tooling, compiler, and web template are released under the [MIT License](LICENSE). Original Stanford MS&E 435 lecture rights remain with their respective authors and Stanford University.

---

*More open-source projects at [github.com/AlphaMao1](https://github.com/AlphaMao1).*
