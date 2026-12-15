# Profile Website: Project and Engineering Guide

This document describes the current implementation and delivery process. The workflows and source files remain authoritative if this guide ever becomes outdated.

## 1. Project overview

This repository contains the public professional portfolio and resume website for Somanath Pandava (`https://somanathpandava.github.io/`). `index.html` is the primary multi-view portfolio page; `index_cp.html` and `index_cx.html` are alternate portfolio layouts, and `Single_page.html` contains the separate one-page printable resume. All six public files (the four HTML pages plus `assets/favicon.svg` and `assets/og-image.svg`) are published as static files by GitHub Pages.

The site is deliberately static. GitHub Pages serves the HTML and image assets directly; there is no application server or build-time framework.

## 2. Scope and requirements

### Included

- A responsive, multi-view portfolio with home, about, expertise, projects, recognition, and contact sections.
- A separate one-page resume at `Single_page.html`.
- Vanilla JavaScript navigation between portfolio views and a contact form that opens the visitor's email client.
- Search and social-preview metadata, favicon, and Open Graph image.
- Repository documentation in `README.md` and `docs/PROJECT_GUIDE.md`.
- Automated structural, link, dependency, accessibility, and browser checks.
- GitHub Actions promotion from `dev` to `main` and GitHub Pages deployment from `main`.

### Not included

- Server-side rendering, a backend, APIs, a database, authentication, user accounts, or a content-management system.
- A JavaScript application framework, backend, or server-side form processor.
- A built-in PDF-download control.
- Analytics or a visitor-tracking service.
- Cross-browser end-to-end coverage in CI. Playwright currently tests Chromium; Firefox and WebKit are not installed or tested by this pipeline.

## 3. Requirements

### For local development

- Git.
- Node.js 20 or newer and npm. CI currently uses Node.js 24.
- Chromium installed for Playwright. Install it with `npx playwright install chromium`.
- Python 3 is useful for running the same simple static HTTP server used by the accessibility audit.

The deployed site itself has no server-side runtime dependency. Node.js and Playwright are development/test tooling only.

### For GitHub delivery

- GitHub Actions enabled.
- GitHub Pages configured to use **GitHub Actions** as its source.
- **Enforce HTTPS** enabled in Pages settings. The current site uses GitHub's `github.io` domain and has no custom domain.
- Repository **Allow auto-merge** enabled.
- Actions permissions allow workflows to create pull requests.
- A `main` branch ruleset requires a pull request, the **Validate site integrity** status check, and CodeQL scanning results, with no bypass actors.
- Provider-pattern secret scanning, push protection, Dependabot alerts, and Dependabot security updates are enabled. Non-provider secret-pattern scanning remains disabled in the repository setting; enable it in GitHub settings if the repository's plan exposes it.
- GitHub may require a maintainer to approve some pull-request workflow runs under the repository's workflow-approval policy. This is an approval safeguard, not a failed test.

## 4. Architecture and repository layout

```text
.
├── index.html                 # Primary deployed multi-view portfolio entry point
├── index_cp.html              # Alternate portfolio layout
├── index_cx.html              # Alternate portfolio layout
├── Single_page.html           # Separate one-page printable resume linked from the portfolio
├── README.md                  # Repository overview, setup, and test guide
├── assets/
│   ├── favicon.svg            # Browser/tab icon
│   └── og-image.svg           # Social-sharing preview image
├── docs/
│   ├── PROJECT_GUIDE.md       # This architecture and operations guide
│   └── Personal Profile Website Next Steps.md
├── tests/
│   ├── a11y/pa11y.json        # WCAG 2.0 AA audit configuration
│   └── e2e/                   # Playwright config, static test server, browser tests
├── package.json               # Test scripts and development dependencies
├── package-lock.json          # Exact npm dependency resolution for repeatable CI
├── .github/dependabot.yml     # Weekly npm and Actions dependency updates
└── .github/workflows/
    ├── ci.yml                 # Required integrity checks
    ├── codeql.yml             # GitHub code scanning for Actions and JavaScript
    ├── promote-dev.yml        # Successful dev-push promotion automation
    ├── deploy.yml             # GitHub Pages publication
    └── README.md              # Repository workflow setup
```

`node_modules/`, Playwright reports, test results, and the temporary `_site/` Pages artifact are generated locally or in CI and must not be committed.

### Request/render flow

1. A visitor requests the GitHub Pages site.
2. GitHub Pages serves `index.html` and the SVG assets as static files.
3. `index.html` uses vanilla JavaScript to switch between its six views (`home`, `about`, `expertise`, `projects`, `recognition`, `contact`) and filter project cards. Contact forms build `mailto:` URLs; there is no server-side processing.
4. `Single_page.html` remains available as a separate printable resume document, while `index_cp.html` and `index_cx.html` remain published as alternate layouts.
5. Search/social crawlers can read the `<title>` (`Som's Profile`), description, canonical URL, Open Graph metadata, favicon, and preview image declared by `index.html`.

The replacement portfolio currently loads Google Fonts, Tailwind CSS from its CDN, and Lucide from an unpinned `@latest` URL. It also uses inline JavaScript handlers and has no CSP meta policy. Review and pin third-party resources and establish a compatible CSP before claiming the previous script restrictions are still in force. GitHub Pages cannot set custom response headers.

## 5. Site specifications

- Keep `index.html` at the repository root as the primary portfolio entry point.
- Keep `Single_page.html` at the repository root while the resume link points to it.
- Keep public static images in `assets/` and keep their references in `index.html`, `index_cp.html`, `index_cx.html`, and `Single_page.html` accurate.
- Keep navigation controls keyboard-operable and provide accessible names for icon-only links and buttons.
- The main portfolio's view navigation requires JavaScript. Keep the resume page separately available at `Single_page.html`.
- Keep semantic headings, landmarks, accessible names, and useful link text when changing markup.
- Keep external page links on HTTPS. Do not add embedded frames, query-driven redirects, or unsafe HTML injection.
- `index_cp.html` does not enforce a CSP. If adding one, account for the inline handlers and external resources deliberately; prefer self-hosted, pinned assets and add SRI where supported.
- Keep browser tests in sync with navigation, responsive behavior, metadata, assets, and contact links.
- Keep `README.md` and `docs/PROJECT_GUIDE.md` aligned with the repository layout, test suite, and deployment allowlist.

## 6. Security and privacy controls

- The repository is public; every tracked file and Git history reachable on GitHub should be treated as public.
- GitHub provider-pattern secret scanning and push protection are enabled. Dependabot alerts and automated security updates are enabled. Non-provider secret-pattern scanning remains disabled in the repository setting; enable it in GitHub settings if the repository's plan exposes it.
- `.github/dependabot.yml` schedules weekly dependency update checks for npm and GitHub Actions. `npm audit` also runs in CI and fails on high-severity vulnerabilities.
- `.github/workflows/codeql.yml` runs CodeQL analysis for GitHub Actions and JavaScript/TypeScript on `dev`/`main` pushes, pull requests, and weekly. The `main` ruleset requires CodeQL results, blocks CodeQL errors and high-or-higher security alerts, and has no bypass actors.
- CI and deployment workflows use least-privilege permissions for their purposes: read-only contents for validation, security-events write for CodeQL, Pages write plus OIDC for deployment, and PR/content write for promotion.
- Pages HTTPS enforcement is enabled for the default `github.io` hostname. There is no custom domain currently; if one is added, verify DNS records and the issued TLS certificate, then keep **Enforce HTTPS** enabled.
- The page loads third-party fonts and scripts, and its contact form uses client-side JavaScript to launch a `mailto:` link. It has no server-side form endpoint, analytics, query-driven redirects, or HTML injection.
- Tailwind and Lucide are currently loaded from third-party CDNs without version pinning or SRI. Prefer self-hosting or pin exact versions and add SRI where supported; update the CSP and tests if you add one.
- Public content includes professional contact links and resume details. Do not publish private phone numbers, home addresses, credentials, confidential client data, or other information that should not be public.
- No analytics are used. If analytics are introduced, document the provider, collected data, retention, and user-facing privacy disclosure before enabling it.
- GitHub Pages serves static content over HTTPS but does not provide authentication, server-side input validation, or custom response headers.

## 7. Development rules: do and don't

### Do

- Make changes on `dev`, review `git status`, then commit and push.
- Keep `package.json` and `package-lock.json` at the repository root. Update the lockfile when changing npm dependencies and use `npm ci` to reproduce CI installs.
- Add or update Playwright tests when changing visible behavior, navigation, responsive layout, or public assets.
- Run the relevant local checks before pushing; the CI integrity job is the required gate for promotion.
- Keep public deployment files explicit. When adding a new public asset, update the Pages allowlist in `deploy.yml` and the corresponding asset checks.
- Keep documentation, tests, and development tooling out of the public Pages artifact.
- Keep personal content accurate and review it before publishing.

### Don't

- Do not commit `node_modules/`, build output, browser binaries, reports, or temporary files.
- Do not put secrets, private credentials, or sensitive personal data in HTML, documentation, commits, or workflow logs.
- Do not bypass the required `main` branch ruleset or force-push rewritten/shared history as a normal release method.
- Do not add a backend, framework, tracking script, or runtime dependency without a clear product requirement and an update to this architecture.
- Do not add third-party scripts without an explicit review of the provider, version pinning, SRI feasibility, and CSP impact.
- Do not collect sensitive visitor data, follow untrusted redirect targets, read query parameters, or inject HTML. Keep the contact form client-side and mailto-only unless a separately reviewed backend is introduced.
- Do not publish private contact details or confidential employer/client information. The page is intentionally public; review all resume content as public material.
- Do not claim that browser printing or copying can be reliably blocked. Client-side content is available to visitors.
- Do not assume local changes have run in GitHub Actions. CI runs after a push or pull-request event.

## 8. Local development and test commands

From the repository root:

```powershell
npm ci
npx playwright install chromium
npm run test:e2e
npm audit --audit-level=high
```

To run the accessibility audit locally, start a static server in one terminal:

```powershell
python -m http.server 8000
```

Then in another terminal:

```powershell
npx --yes pa11y@10.0.0 --config tests/a11y/pa11y.json http://127.0.0.1:8000/
```

The Playwright configuration starts and stops its own static test server at `http://127.0.0.1:4173/`.

## 9. Automated integrity and test plan

The **Validate site integrity** job in `ci.yml` runs for pushes to `dev` or `main` and for pull requests targeting either branch. The job must succeed before the `main` ruleset's required status check is satisfied.

| Check | What it verifies |
| --- | --- |
| HTML and local-link validation | Finds HTML pages outside hidden directories; checks the doctype, basic tag structure, duplicate IDs, local `href`/`src` targets, and local HTML fragment targets. |
| HTTPS link validation | Rejects external HTML `href`/`src` and Markdown link targets that are not HTTPS. |
| Lychee external-link check | Checks URLs in `README.md`, `index.html`, all three portfolio versions, `docs/`, and the workflow README. LinkedIn (HTTP 999) and X (HTTP 403) are excluded because those sites reject CI link-checker requests. |
| Locked npm install | `npm ci` installs the exact development dependencies described by `package-lock.json`. |
| npm audit | Fails the job for dependency vulnerabilities at high severity or above. |
| Pa11y | Audits the served page against WCAG 2.0 AA using the configuration in `tests/a11y/pa11y.json`. |
| Playwright / Chromium | Checks portfolio navigation, mobile overflow, page metadata and preview assets, and accessible contact links including the published one-page resume. |
| GitHub secret scanning | GitHub secret scanning checks supported secret patterns and push protection blocks recognized secrets before they are pushed. |
| Dependabot | GitHub alerts on vulnerable dependencies and applies security updates; weekly version update PRs are configured for npm and GitHub Actions. |
| CodeQL | Analyzes GitHub Actions and JavaScript/TypeScript on pushes and pull requests to `dev`/`main`, plus a weekly scheduled scan. |
| Deployment allowlist | The deployment workflow assembles and verifies the intended six-file public artifact: `index.html`, `index_cp.html`, `index_cx.html`, `Single_page.html`, `assets/favicon.svg`, and `assets/og-image.svg`. |

Playwright uses the pinned `@playwright/test` version in `package.json`, one Chromium project, a retry in CI, traces retained on failures, and a report uploaded when the E2E step fails.

### Coverage boundaries

- The custom HTML check is a structural and local-reference check, not a complete standards validator.
- Pa11y and Playwright run Chromium-based checks; they do not prove identical rendering in every browser or assistive technology.
- `index_cp.html` currently has no CSP meta policy. GitHub Pages cannot set custom response headers, so a future policy must be delivered in the document and designed around its JavaScript and CDN dependencies.
- GitHub Pages serves this project over enforced HTTPS, but static hosting does not provide authentication or custom HTTP security headers.
- Lychee verifies external links at CI time; third-party availability and anti-bot responses can cause transient failures.
- There is no compilation/build step, dedicated CSS linter, or separate unit-test suite; the site is static and behavior is covered by browser tests and the accessibility audit.
- The Playwright suite tests the source site through a local static server. The deployment workflow separately restricts the uploaded artifact; CI does not currently deploy a preview environment.

## 10. CI, promotion, and deployment

### CI (`ci.yml`)

1. Runs on pushes to `dev` and `main`, and pull requests targeting those branches.
2. Runs all integrity checks in one required job named **Validate site integrity**.
3. Fails as a whole if any required validation or E2E test fails. A failed or unapproved pull-request run does not count as a successful check.

### Code scanning (`codeql.yml`)

CodeQL is separate from the integrity job. It analyzes Actions and JavaScript/TypeScript on pushes and pull requests targeting `dev` or `main`, and on a weekly schedule. The `main` ruleset requires CodeQL results, blocks CodeQL errors and high-or-higher security alerts, and has no bypass actors.

### Promotion (`promote-dev.yml`)

1. Listens for completion of the **CI** workflow on `dev`.
2. Continues only when the workflow succeeded and was triggered by a push.
3. Compares `main` and `dev`; exits without opening a PR if there are no commits to promote.
4. Creates or reuses a pull request from `dev` to `main` and enables auto-merge.
5. Waits for the pull request to reach `MERGED`, then dispatches `deploy.yml` on `main` (because `GITHUB_TOKEN` merges do not emit downstream `push` workflow events).
6. The `main` ruleset requires the pull request and **Validate site integrity** to pass before merging.

This workflow depends on GitHub Actions being permitted to create pull requests and on the promotion workflow being present on the default branch. A maintainer may need to approve a PR-triggered run when GitHub's contributor-approval policy pauses it.

### Deployment (`deploy.yml`)

1. Runs when a commit reaches `main`; it can also be started manually with `workflow_dispatch`.
2. Creates `_site/` containing `index.html`, `index_cp.html`, `index_cx.html`, `Single_page.html`, and the two SVGs in `assets/`.
3. Verifies that the artifact contains exactly six files, uploads that directory to GitHub Pages, and deploys it.

For manual deployment, select the validated `main` branch. Repository documentation, test files, workflow files, and npm files are not included in the published Pages artifact.

## 11. Change checklist

Before a change is considered ready:

- [ ] Confirm the change fits the static-site scope or document and review any intentional architecture change.
- [ ] Keep `index.html`, alternate portfolio variants, `Single_page.html`, `README.md`, and documentation consistent where applicable.
- [ ] Update affected Playwright/accessibility checks and update the Pages allowlist for new public assets.
- [ ] Keep external-link checks and browser tests aligned with the current resources, interactions, and contact links.
- [ ] Run `npm ci`, `npm run test:e2e`, and `npm audit --audit-level=high` when relevant.
- [ ] Review `git status` and `git diff`; ensure generated files and sensitive data are not included.
- [ ] Push to `dev`, wait for **Validate site integrity**, then confirm the promotion PR and eventual Pages deployment.
