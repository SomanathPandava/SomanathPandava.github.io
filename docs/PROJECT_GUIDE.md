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
- **Enforce HTTPS** enabled in Pages settings. The current site uses GitHub's `github.io` domain and has no custom domain.
- Repository **Allow auto-merge** enabled.
- Actions permissions allow workflows to create pull requests.
- A `main` branch ruleset requires a pull request, the **Validate site integrity** status check, and CodeQL scanning results, with no bypass actors.
- Provider-pattern secret scanning, push protection, Dependabot alerts, and Dependabot security updates are enabled. Non-provider secret-pattern scanning remains disabled in the repository setting; enable it in GitHub settings if the repository's plan exposes it.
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
3. The meta Content Security Policy (CSP) limits resource loading. CSS variables define the visual theme. The default System radio follows `prefers-color-scheme`; the other radio choices override it using CSS selectors.
4. Native anchors provide timeline navigation. There is no client-side application code or server-side request processing.
5. Search/social crawlers can read the description, canonical URL, Open Graph metadata, favicon, and preview image declared by the page.

The page's CSP meta policy denies scripts, forms, frames, objects, and network connections; permits same-origin assets and the inline stylesheet; and upgrades insecure requests. The inline stylesheet requires `style-src 'unsafe-inline'`; scripts remain prohibited by `script-src 'none'`. A meta CSP cannot set `frame-ancestors` or other response-header-only protections, so this policy is defense in depth and not a substitute for server headers.

## 5. Site specifications

- Keep `index.html` at the repository root; it is the GitHub Pages entry point.
- Keep public static images in `assets/` and keep their references in `index.html` accurate.
- The supported theme choices are System, Professional, Dark, and Minimal. System is selected by default and follows the operating-system/browser color-scheme preference.
- Theme controls are native radio inputs inside a labelled fieldset. Preserve keyboard operation and visible focus treatment.
- Keep the resume content available without JavaScript. Do not add a required script dependency for reading the profile or selecting a theme.
- Keep semantic headings, landmarks, accessible names, and useful link text when changing markup.
- Keep external page links on HTTPS. Do not add forms, embedded frames, third-party scripts, query-driven redirects, or unsafe HTML injection.
- The current `script-src 'none'` policy intentionally blocks all scripts. If a future requirement needs JavaScript, prefer self-hosted code; otherwise use a trusted provider, pin exact versions, add SRI where supported, update the CSP, and add browser tests.
- Keep the CSP narrow and update browser tests whenever permitted resources change. GitHub Pages cannot set custom response headers.
- The page has responsive layout rules, reduced-motion handling, and print styles.
- `README.md` is a separate resume-content mirror. When changing substantive resume facts, review whether the same change should be reflected there.

## 6. Security and privacy controls

- The repository is public; every tracked file and Git history reachable on GitHub should be treated as public.
- GitHub provider-pattern secret scanning and push protection are enabled. Dependabot alerts and automated security updates are enabled. Non-provider secret-pattern scanning remains disabled in the repository setting; enable it in GitHub settings if the repository's plan exposes it.
- `.github/dependabot.yml` schedules weekly dependency update checks for npm and GitHub Actions. `npm audit` also runs in CI and fails on high-severity vulnerabilities.
- `.github/workflows/codeql.yml` runs CodeQL analysis for GitHub Actions and JavaScript/TypeScript on `dev`/`main` pushes, pull requests, and weekly. The `main` ruleset requires CodeQL results, blocks CodeQL errors and high-or-higher security alerts, and has no bypass actors.
- CI and deployment workflows use least-privilege permissions for their purposes: read-only contents for validation, security-events write for CodeQL, Pages write plus OIDC for deployment, and PR/content write for promotion.
- Pages HTTPS enforcement is enabled for the default `github.io` hostname. There is no custom domain currently; if one is added, verify DNS records and the issued TLS certificate, then keep **Enforce HTTPS** enabled.
- The site has no third-party browser scripts, forms, analytics, query-driven redirects, user input, or HTML injection. The CI browser test guards against adding scripts, forms, frames, objects, embeds, or insecure external links.
- No SRI hashes are currently needed because the page loads no third-party scripts or stylesheets. If a third-party resource is proposed, prefer self-hosting; otherwise review the provider, pin an exact version, add SRI where supported, update CSP, and add tests.
- Public content includes professional contact links and resume details. Do not publish private phone numbers, home addresses, credentials, confidential client data, or other information that should not be public.
- No analytics are used. If analytics are introduced, document the provider, collected data, retention, and user-facing privacy disclosure before enabling it.
- GitHub Pages serves static content over HTTPS but does not provide authentication, server-side input validation, or custom response headers. The CSP meta policy cannot replace headers such as `frame-ancestors` or `X-Frame-Options`.

## 7. Development rules: do and don't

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
- Do not add third-party scripts without an explicit review of the provider, version pinning, SRI feasibility, and CSP impact.
- Do not add forms, collect sensitive visitor data, follow untrusted redirect targets, read query parameters, or inject HTML. The current site has no such inputs or code paths.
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
| Lychee external-link check | Checks URLs in `README.md`, `index.html`, `docs/`, and the workflow README. LinkedIn is excluded because its site rejects automated checks with HTTP 999. |
| Locked npm install | `npm ci` installs the exact development dependencies described by `package-lock.json`. |
| npm audit | Fails the job for dependency vulnerabilities at high severity or above. |
| Pa11y | Audits the served page against WCAG 2.0 AA using the configuration in `tests/a11y/pa11y.json`. |
| Playwright / Chromium | Checks system light/dark behavior, manual theme changes and keyboard use, the CSP, content/theme behavior with JavaScript disabled, absence of scripts/forms/frames/objects/embeds and HTTP links, mobile overflow and timeline navigation, and the favicon/Open Graph asset URLs. |
| Gitleaks and GitHub secret scanning | Gitleaks scans full commit history in CI; GitHub secret scanning also scans supported secret patterns and push protection blocks recognized secrets before they are pushed. |
| Dependabot | GitHub alerts on vulnerable dependencies and applies security updates; weekly version update PRs are configured for npm and GitHub Actions. |
| CodeQL | Analyzes GitHub Actions and JavaScript/TypeScript on pushes and pull requests to `dev`/`main`, plus a weekly scheduled scan. |
| Deployment allowlist | The deployment workflow assembles and verifies the intended three-file public artifact: `index.html`, `assets/favicon.svg`, and `assets/og-image.svg`. |

Playwright uses the pinned `@playwright/test` version in `package.json`, one Chromium project, a retry in CI, traces retained on failures, and a report uploaded when the E2E step fails.

### Coverage boundaries

- The custom HTML check is a structural and local-reference check, not a complete standards validator.
- Pa11y and Playwright run Chromium-based checks; they do not prove identical rendering in every browser or assistive technology.
- The CSP is delivered as a meta tag because GitHub Pages does not allow custom response headers. It cannot provide frame-ancestor protection; do not treat it as a complete substitute for security headers.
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
5. The `main` ruleset requires the pull request and **Validate site integrity** to pass before merging.

This workflow depends on GitHub Actions being permitted to create pull requests and on the promotion workflow being present on the default branch. A maintainer may need to approve a PR-triggered run when GitHub's contributor-approval policy pauses it.

### Deployment (`deploy.yml`)

1. Runs when a commit reaches `main`; it can also be started manually with `workflow_dispatch`.
2. Creates `_site/` containing only the root `index.html` and the two SVGs in `assets/`.
3. Verifies that the artifact contains exactly three files, uploads that directory to GitHub Pages, and deploys it.

For manual deployment, select the validated `main` branch. Repository documentation, test files, workflow files, and npm files are not included in the published Pages artifact.

## 11. Change checklist

Before a change is considered ready:

- [ ] Confirm the change fits the static-site scope or document and review any intentional architecture change.
- [ ] Keep `index.html`, `README.md`, and documentation consistent where applicable.
- [ ] Update affected Playwright/accessibility checks and update the Pages allowlist for new public assets.
- [ ] Keep the CSP and HTTPS/link/form/script assertions aligned with any new browser resources or inputs.
- [ ] Run `npm ci`, `npm run test:e2e`, and `npm audit --audit-level=high` when relevant.
- [ ] Review `git status` and `git diff`; ensure generated files and sensitive data are not included.
- [ ] Push to `dev`, wait for **Validate site integrity**, then confirm the promotion PR and eventual Pages deployment.
