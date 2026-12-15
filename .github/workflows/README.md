# CI/CD setup

The `CI` workflow validates HTML and local links, enforces HTTPS for external HTML/Markdown links, checks external links, audits npm dependencies, runs a WCAG 2.0 AA accessibility audit on `index.html`, and runs Chromium Playwright end-to-end tests for portfolio navigation, mobile layout, metadata/assets, and accessible contact links. LinkedIn is excluded from automated external checks because it returns HTTP 999 to CI clients; X is excluded because it returns HTTP 403 to CI clients. The `CodeQL` workflow scans GitHub Actions and JavaScript/TypeScript on pushes, pull requests, and a weekly schedule. Playwright and dependency auditing are part of the required **Validate site integrity** job, so promotion cannot start unless they pass. After a successful CI run on `dev`, `Promote dev to main` opens a pull request, enables auto-merge, waits for the PR to merge into `main`, and dispatches `Deploy GitHub Pages` (since `GITHUB_TOKEN` merges do not trigger `on: push` workflows). `Deploy GitHub Pages` publishes `index.html` (the primary portfolio), `index_cp.html`, `index_cx.html`, `Single_page.html`, and the files in `assets/`, not repository documentation or test files.

Configure the repository:

1. Enable **Allow auto-merge** under **Settings → General → Pull Requests**.
2. Protect `main` with a ruleset that requires pull requests, the **Validate site integrity** status check, and CodeQL code-scanning results. Do not allow bypass actors.
3. Under **Settings → Actions → General**, allow GitHub Actions to create pull requests.
4. Under **Settings → Pages**, set the build and deployment source to **GitHub Actions**.
5. Confirm **Enforce HTTPS** is enabled under **Settings → Pages**. If a custom domain is added, verify its DNS records and wait for a valid TLS certificate before enabling HTTPS.
6. Under **Settings → Code security and analysis**, enable secret scanning, push protection, Dependabot alerts, and Dependabot security updates where available.
7. Merge these workflow files into `main` once manually. The promotion workflow must be present on the default branch before it can react to CI completion events.

After setup, only successful CI runs on `dev` can start promotion. Auto-merge waits for the required `main` ruleset conditions, and deployment runs only after a commit reaches `main`.

For the full project architecture, local development requirements, security controls, integrity checks, and operational flow, see [`docs/PROJECT_GUIDE.md`](../../docs/PROJECT_GUIDE.md).
