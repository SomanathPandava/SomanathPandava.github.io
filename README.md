# Somanath Pandava — Personal Portfolio & Resume

Static personal portfolio and resume website published via GitHub Pages at [somanathpandava.github.io](https://somanathpandava.github.io/).

## Overview

- **Primary Portfolio (`index.html`)** — Multi-view pure light-mode portfolio (`Home`, `About`, `Expertise`, `Projects`, `Recognition`, `Contact`) built with semantic HTML5, Tailwind CSS, Lucide icons, and vanilla JavaScript.
- **One-Page Printable Resume (`Single_page.html`)** — Standalone, print-ready resume document.
- **Alternate Portfolio Layouts (`index_cp.html`, `index_cx.html`)** — Additional static layout iterations published alongside `index.html`.

## Repository Structure

```text
.
├── index.html                 # Primary deployed portfolio ("Som's Profile")
├── index_cp.html              # Alternate portfolio layout
├── index_cx.html              # Alternate portfolio layout
├── Single_page.html           # Standalone one-page printable resume
├── assets/
│   ├── favicon.svg            # Site icon
│   └── og-image.svg           # Open Graph social preview card
├── docs/
│   └── PROJECT_GUIDE.md       # Architecture, security, and CI/CD reference
├── tests/
│   ├── a11y/pa11y.json        # WCAG 2.0 AA accessibility audit config
│   └── e2e/                   # Playwright config, local server, and E2E specs
├── .github/workflows/         # CI validation, CodeQL, dev->main promotion, Pages deploy
├── package.json               # Dev dependencies and E2E test script
└── package-lock.json          # Locked dependency graph
```

## Local Development & Verification

No build step or server-side runtime is required—any static HTTP server can serve the repository root.

Install test dependencies and Playwright Chromium:

```bash
npm ci
npx playwright install chromium
```

Run the Playwright end-to-end test suite:

```bash
npm run test:e2e
```

Audit npm dependencies:

```bash
npm audit --audit-level=high
```

Run the WCAG 2.0 AA accessibility audit locally (serve the site in one terminal, run `pa11y` in another):

```bash
python -m http.server 8000 --bind 127.0.0.1
npx --yes pa11y@10.0.0 --config tests/a11y/pa11y.json http://127.0.0.1:8000/
```

## CI/CD & Deployment

- **CI (`.github/workflows/ci.yml`)**: Validates HTML structure, local links, HTTPS external links, Lychee link health, npm audit, Pa11y WCAG 2.0 AA compliance, and Playwright Chromium E2E tests on `dev` and `main`.
- **CodeQL (`.github/workflows/codeql.yml`)**: Scans GitHub Actions and JavaScript on pushes, pull requests, and a weekly schedule.
- **Promotion & Pages Deploy (`.github/workflows/promote-dev.yml`, `.github/workflows/deploy.yml`)**: Automatically promotes validated `dev` changes to `main` and deploys the 6 public site files (`index.html`, `index_cp.html`, `index_cx.html`, `Single_page.html`, `assets/favicon.svg`, `assets/og-image.svg`) to GitHub Pages.

For full architecture and workflow configuration details, see [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md) and [.github/workflows/README.md](.github/workflows/README.md).

## Links

- **Live Portfolio**: [https://somanathpandava.github.io/](https://somanathpandava.github.io/)
- **LinkedIn**: [https://www.linkedin.com/in/somanath-pandava](https://www.linkedin.com/in/somanath-pandava)
- **X**: [https://x.com/SomanathPandava](https://x.com/SomanathPandava)
