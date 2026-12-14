# Personal Profile Website: Next Steps

> Historical review from 11 December 2026 of the previous resume-page design. The portfolio has since been replaced; see [`PROJECT_GUIDE.md`](./PROJECT_GUIDE.md) and the current workflows for the authoritative architecture and checks. The notes below are retained as history, not as the current implementation plan.

A review of the README resume, the three theme pages (Professional, Dark, Minimal), the CI/CD workflows and the 7-step guide.

## Where you are in the 7 steps

- **Steps 1 to 4 (idea, architecture, UI/UX, development):** done. The content exists and the site is built in three themes.
- **Step 5 (testing):** partly done. CI validates HTML structure and local links.
- **Step 6 (deployment):** largely in place. CI on `dev` opens a promotion pull request to `main`, auto-merge waits for the required checks, and a deploy workflow publishes to GitHub Pages. What remains is confirming the repository settings listed in the workflows README.
- **Step 7 (continuous improvement):** not started.

**The next step is to consolidate and harden (step 5) before adding new features.**

## 1. Fix the content problems

- **Typos:** "with13 years", "4 Years 3 Month", "NetApps cloud".
- **Inconsistent numbers:** the summary says 70+ VB6 apps modernised, while the experience section says 20+ (current role) and 50+ (earlier role). Make the summary say "70+ (20+ to web, 50+ to Power Apps/PEGA/VB.NET)" so it reads as consistent.
- **Missing MCP detail:** the heading "Agentic AI & MCP Server Architecture" never mentions MCP in the bullet.
- **Unsupported skills:** Teradata, Spring Boot and Docker appear in skills but not in any role. Recruiters probe that kind of gap.
- **Misleading section title:** "Programming Skills & Core Competencies" is mostly not programming. "Core Competencies" is enough.
- **Placeholder phone:** `+91-xxxxxxxxxx` looks unfinished. Add the number or remove the field.
- **Sydney tenure:** about 4.25 years (Jan 2018 to May 2020 plus Sep 2022 to Jun 2024), not 4.5.

## 2. Remove the triple duplication

The same resume content and CSS live in four places: README, `index.html`, `index-dark.html` and `index-minimal.html`. Every edit must be made four times, and they will drift apart.

Merge the three pages into one `index.html` with a theme toggle:

- Use `data-theme` plus CSS variables.
- Default to the visitor's system light or dark setting and remember the choice.
- The three themes already differ only by variable overrides, so this is a small change.
- `index-dark.html` starts with a BOM character, which the merge removes.

## 3. Test properly

- Run Lighthouse for accessibility, performance and SEO.
- Check keyboard navigation and colour contrast, especially the teal accent on the hero.
- Check print and PDF output. The print CSS exists, so add a "Download PDF" button.
- Extend CI with an external link check and an accessibility check such as pa11y.
- Add `<meta name="description">`, Open Graph tags and a favicon so shared links look good.

## 4. Confirm deployment

The pipeline is `dev` → CI → automatic pull request → `main` → GitHub Pages. Verify the settings from `.github/workflows/README.md`:

- Allow auto-merge is enabled.
- `main` is protected by a ruleset requiring the **Validate site integrity** check.
- Actions may create pull requests.
- Pages source is set to GitHub Actions.
- The workflow files have been merged into `main` once manually.

## 5. Then step 7

Once the base is solid, add the polish that suits your style:

- A cinematic hero and subtle motion.
- An interactive skills or timeline view.
- A project or case-study section. The cheque OCR work and the 150+ database migration are strong stories.

## Suggested starting point

The single-file merge plus the content fixes, since everything else builds on them.

## Update: repo review (11 Dec 2026)

I compared the public repo (`main`, latest commit `b511357`, the merge of PR #2 from `dev`) with the files reviewed above.

### What changed

- **`index.html`:** now has a footer ("© 2026", "Back to top") and `id="top"` on the body. `index-dark.html` and `index-minimal.html` have no footer.
- **Workflows:** `ci.yml`, `promote-dev.yml`, `deploy.yml` and the workflows README match what was reviewed before.
- **Pipeline:** dev → CI success → auto-opened PR with auto-merge → `main` → GitHub Pages deploy. The merged PR #2 from `dev` suggests the promotion path works.

### New issues found

- **Phone number in git history:** commit `69c6604` replaced the real number with `+91-xxxxxxxxxx`, but the number is still readable in that commit in a public repo. Treat it as exposed, or rewrite the history.
- **Auto-deploy may not fire:** merges made by the `GITHUB_TOKEN` (what auto-merge uses here) usually don't trigger other workflows, so `deploy.yml` may not run after the merge. Check the Actions tab for a deploy run after the last merge. Fix: call the deploy from `promote-dev.yml` with `workflow_dispatch`, or use a PAT or GitHub App token.
- **`.gitignore` is a folder, not a file:** it holds `banana*.html`, `clippy.html` and notes, with no real ignore rules. These files are probably deployed with the site, and CI skips hidden folders so they are never validated. Rename it to something like `experiments/` or remove it, and add a real `.gitignore` file.
- **Footer details:** a stray trailing "·" after "Back to top", and the footer is missing on the Dark and Minimal themes.

### Still open from section 1

These are not fixed yet in any of the three pages or the README: the typos ("with13", "4 Years 3 Month", "NetApps"), the 70+ vs 20+/50+ numbers, the placeholder phone, the Teradata, Spring Boot and Docker gaps, the missing MCP mention, and the missing meta description, Open Graph tags and favicon.

### Not checked

The GitHub API was rate-limited and the live site was unreachable from my sandbox, so I could not check recent Actions runs or what is currently served.
