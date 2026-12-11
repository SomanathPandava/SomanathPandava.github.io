# Profile Website: Project and Engineering Guide

This document describes the current implementation and delivery process. The workflows and source files remain authoritative if this guide ever becomes outdated.

## 1. Project overview

This repository contains a public, single-page professional profile and resume for Somanath Pandava. The website is designed to present career history, skills, achievements, education, and a database-modernization case study in a responsive, accessible format.

The site is deliberately static. GitHub Pages serves the HTML and image assets directly; there is no application server or build-time framework.

## 2. Scope and requirements

### Included

- One responsive resume page with profile, skills, career history, timeline navigation, case study, education, awards, and certifications.
- Professional, dark, and minimal visual themes, plus a System option that follows the visitor's light/dark preference.
- CSS-only theme controls using native radio inputs. Content and theme selection work without JavaScript.
- Search and social-preview metadata, favicon, and Open Graph image.
- A resume-content mirror in the repository `README.md`.
- Automated structural, link, dependency, accessibility, and browser checks.
- GitHub Actions promotion from `dev` to `main` and GitHub Pages deployment from `main`.

### Not included

- Server-side rendering, a backend, APIs, a database, authentication, user accounts, or a content-management system.
- A JavaScript application framework or runtime JavaScript on the resume page.
- Theme preference persistence: choosing a theme applies for the current page view; a reload resets the selection to System.
- A built-in PDF-download control. Visitors can still use their browser's print/save-to-PDF feature; print-specific styles remain.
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
- Repository **Allow auto-merge** enabled.
- Actions permissions allow workflows to create pull requests.
- A `main` branch ruleset requires a pull request and the **Validate site integrity** status check, with no bypass actors.
- GitHub may require a maintainer to approve some pull-request workflow runs under the repository's workflow-approval policy. This is an approval safeguard, not a failed test.

## 4. Architecture and repository layout

```text
.
├── index.html                 # The deployed site entry point and primary resume
├── README.md                  # Resume mirror and repository landing page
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
└── .github/workflows/
    ├── ci.yml                 # Required integrity checks
    ├── promote-dev.yml        # Successful dev-push promotion automation
    ├── deploy.yml             # GitHub Pages publication
    └── README.md              # Repository workflow setup
```

`node_modules/`, Playwright reports, test results, and the temporary `_site/` Pages artifact are generated locally or in CI and must not be committed.

### Request/render flow

1. A visitor requests the GitHub Pages site.
2. GitHub Pages serves `index.html` and the SVG assets as static files.
3. CSS variables define the visual theme. The default System radio follows `prefers-color-scheme`; the other radio choices override it using CSS selectors.
4. Native anchors provide timeline navigation. There is no client-side application code or server-side request processing.
5. Search/social crawlers can read the description, canonical URL, Open Graph metadata, favicon, and preview image declared by the page.

## 5. Site specifications

- Keep `index.html` at the repository root; it is the GitHub Pages entry point.
- Keep public static images in `assets/` and keep their references in `index.html` accurate.
- The supported theme choices are System, Professional, Dark, and Minimal. System is selected by default and follows the operating-system/browser color-scheme preference.
- Theme controls are native radio inputs inside a labelled fieldset. Preserve keyboard operation and visible focus treatment.
- Keep the resume content available without JavaScript. Do not add a required script dependency for reading the profile or selecting a theme.
- Keep semantic headings, landmarks, accessible names, and useful link text when changing markup.
- The page has responsive layout rules, reduced-motion handling, and print styles.
- `README.md` is a separate resume-content mirror. When changing substantive resume facts, review whether the same change should be reflected there.

## 6. Development rules: do and don't

### Do

- Make changes on `dev`, review `git status`, then commit and push.
- Keep `package.json` and `package-lock.json` at the repository root. Update the lockfile when changing npm dependencies and use `npm ci` to reproduce CI installs.
- Add or update Playwright tests when changing visible behavior, navigation, theme behavior, responsive layout, or public assets.
- Run the relevant local checks before pushing; the CI integrity job is the required gate for promotion.
- Keep public deployment files explicit. When adding a new public asset, update the Pages allowlist in `deploy.yml` and the corresponding asset checks.
- Keep documentation, tests, and development tooling out of the public Pages artifact.
- Keep personal content accurate and review it before publishing.

### Don't

- Do not commit `node_modules/`, build output, browser binaries, reports, or temporary files.
- Do not put secrets, private credentials, or sensitive personal data in HTML, documentation, commits, or workflow logs.
- Do not bypass the required `main` branch ruleset or force-push rewritten/shared history as a normal release method.
- Do not add a backend, framework, tracking script, or runtime dependency without a clear product requirement and an update to this architecture.
- Do not claim that browser printing or copying can be reliably blocked. Client-side content is available to visitors.
- Do not assume local changes have run in GitHub Actions. CI runs after a push or pull-request event.

## 7. Local development and test commands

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

## 8. Automated integrity and test plan

The **Validate site integrity** job in `ci.yml` runs for pushes to `dev` or `main` and for pull requests targeting either branch. The job must succeed before the `main` ruleset's required status check is satisfied.

| Check | What it verifies |
| --- | --- |
| HTML and local-link validation | Finds HTML pages outside hidden directories; checks the doctype, basic tag structure, duplicate IDs, local `href`/`src` targets, and local HTML fragment targets. |
| Lychee external-link check | Checks URLs in `README.md`, `index.html`, `docs/`, and the workflow README. LinkedIn is excluded because its site rejects automated checks with HTTP 999. |
| Locked npm install | `npm ci` installs the exact development dependencies described by `package-lock.json`. |
| npm audit | Fails the job for dependency vulnerabilities at high severity or above. |
| Pa11y | Audits the served page against WCAG 2.0 AA using the configuration in `tests/a11y/pa11y.json`. |
| Playwright / Chromium | Checks system light/dark behavior, manual theme changes and keyboard use, content/theme behavior with JavaScript disabled and no script tags, mobile overflow and timeline navigation, and the favicon/Open Graph asset URLs. |
| Deployment allowlist | The deployment workflow assembles and verifies the intended three-file public artifact: `index.html`, `assets/favicon.svg`, and `assets/og-image.svg`. |

Playwright uses the pinned `@playwright/test` version in `package.json`, one Chromium project, a retry in CI, traces retained on failures, and a report uploaded when the E2E step fails.

### Coverage boundaries

- The custom HTML check is a structural and local-reference check, not a complete standards validator.
- Pa11y and Playwright run Chromium-based checks; they do not prove identical rendering in every browser or assistive technology.
- Lychee verifies external links at CI time; third-party availability and anti-bot responses can cause transient failures.
- There is no compilation/build step, dedicated CSS linter, or separate unit-test suite; the site is static and behavior is covered by browser tests and the accessibility audit.
- The Playwright suite tests the source site through a local static server. The deployment workflow separately restricts the uploaded artifact; CI does not currently deploy a preview environment.

## 9. CI, promotion, and deployment

### CI (`ci.yml`)

1. Runs on pushes to `dev` and `main`, and pull requests targeting those branches.
2. Runs all integrity checks in one required job named **Validate site integrity**.
3. Fails as a whole if any required validation or E2E test fails. A failed or unapproved pull-request run does not count as a successful check.

### Promotion (`promote-dev.yml`)

1. Listens for completion of the **CI** workflow on `dev`.
2. Continues only when the workflow succeeded and was triggered by a push.
3. Compares `main` and `dev`; exits without opening a PR if there are no commits to promote.
4. Creates or reuses a pull request from `dev` to `main` and enables auto-merge.
5. The `main` ruleset requires the pull request and **Validate site integrity** to pass before merging.

This workflow depends on GitHub Actions being permitted to create pull requests and on the promotion workflow being present on the default branch. A maintainer may need to approve a PR-triggered run when GitHub's contributor-approval policy pauses it.

### Deployment (`deploy.yml`)

1. Runs when a commit reaches `main`; it can also be started manually with `workflow_dispatch`.
2. Creates `_site/` containing only the root `index.html` and the two SVGs in `assets/`.
3. Verifies that the artifact contains exactly three files, uploads that directory to GitHub Pages, and deploys it.

For manual deployment, select the validated `main` branch. Repository documentation, test files, workflow files, and npm files are not included in the published Pages artifact.

## 10. Change checklist

Before a change is considered ready:

- [ ] Confirm the change fits the static-site scope or document and review any intentional architecture change.
- [ ] Keep `index.html`, `README.md`, and documentation consistent where applicable.
- [ ] Update affected Playwright/accessibility checks and update the Pages allowlist for new public assets.
- [ ] Run `npm ci`, `npm run test:e2e`, and `npm audit --audit-level=high` when relevant.
- [ ] Review `git status` and `git diff`; ensure generated files and sensitive data are not included.
- [ ] Push to `dev`, wait for **Validate site integrity**, then confirm the promotion PR and eventual Pages deployment.
