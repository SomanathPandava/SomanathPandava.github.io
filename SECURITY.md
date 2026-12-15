# Security Policy

## Supported Scope

This repository hosts a continuously deployed static personal portfolio and resume website published via GitHub Pages at [https://somanathpandava.github.io/](https://somanathpandava.github.io/) rather than versioned software releases.

| Target | Supported | Notes |
| --- | --- | --- |
| `main` (live site) | :white_check_mark: | Active production branch deployed to GitHub Pages (`index.html`, `index_cp.html`, `index_cx.html`, `Single_page.html`, and `assets/`) |
| `dev` | :white_check_mark: | Integration branch validated by CI and CodeQL before promotion to `main` |
| Older commits / archived variants | :x: | Not actively maintained or deployed |

## Architecture & Security Controls

- **Static-only delivery**: Served over enforced HTTPS on GitHub Pages with no backend server, database, authentication, cookies, analytics, or server-side form handling. The contact form uses client-side `mailto:` links only.
- **Automated scanning & dependency hygiene**:
  - **CodeQL** (`.github/workflows/codeql.yml`) scans `actions` and `javascript-typescript` on pushes, pull requests, and a weekly schedule.
  - **CI integrity checks** (`.github/workflows/ci.yml`) enforce HTML structure, local link integrity, HTTPS-only external links, `npm audit --audit-level=high`, WCAG 2.0 AA accessibility (`pa11y`), and Playwright browser tests.
  - **Dependabot** (`.github/dependabot.yml`) checks `npm` and `github-actions` dependencies weekly.
  - **GitHub secret scanning & push protection** monitor for exposed credentials.
- **Known boundaries**:
  - Public repository content and Git history are public; private personal details (such as private phone numbers or credentials) must never be committed.
  - GitHub Pages does not allow custom HTTP security response headers.
  - `Single_page.html` runs with zero external scripts and a strict `<meta http-equiv="Content-Security-Policy">` policy, whereas `index.html` and `index_cp.html` load Google Fonts, Tailwind CSS, and Lucide icons from third-party CDNs without a CSP meta policy (see `docs/PROJECT_GUIDE.md`).

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities or sensitive exposures.

Report security issues privately via email to [somanath959@gmail.com](mailto:somanath959@gmail.com) or through GitHub Security Advisories at [https://github.com/SomanathPandava/SomanathPandava.github.io/security/advisories](https://github.com/SomanathPandava/SomanathPandava.github.io/security/advisories).

When reporting, please include:
- The affected file, URL, or workflow
- Clear steps to reproduce or proof of concept
- Potential impact and any suggested remediation

Confirmed issues will be triaged, patched on `dev`, validated through CI and CodeQL, and promoted to `main` for redeployment.
