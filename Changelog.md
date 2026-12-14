# Changelog

## 2026-12-14 — Project setup
- Options (AI): ESLint + Prettier vs Oxlint + Oxfmt.
- Choice: Oxlint + Oxfmt - required by task, much faster, Vite template ships Oxlint already instead of ESlint.
- Husky pre-commit runs lint + format check.
## 2026-12-14 — Project setup
- Vitest + RTL with jsdom; coverage thresholds set in config so failures are visible early.
EOF
