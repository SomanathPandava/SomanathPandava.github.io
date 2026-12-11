# CI/CD setup

The `CI` workflow validates HTML, local and external links, and WCAG 2.0 AA accessibility on pushes and pull requests. LinkedIn is excluded from automated external checks because it returns HTTP 999 to CI clients. After a successful CI run on `dev`, `Promote dev to main` opens a pull request and enables auto-merge. `Deploy GitHub Pages` deploys each update to `main`.

Configure the repository:

1. Enable **Allow auto-merge** under **Settings → General → Pull Requests**.
2. Protect `main` with a ruleset that requires pull requests and the **Validate site integrity** status check. Do not allow direct-push bypasses.
3. Under **Settings → Actions → General**, allow GitHub Actions to create pull requests.
4. Under **Settings → Pages**, set the build and deployment source to **GitHub Actions**.
5. Merge these workflow files into `main` once manually. The promotion workflow must be present on the default branch before it can react to CI completion events.

After setup, only successful CI runs on `dev` can start promotion. Auto-merge waits for the required `main` ruleset conditions, and deployment runs only after a commit reaches `main`.
