const { test, expect } = require("@playwright/test");

test("top navigation switches between portfolio views", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#page-home")).toBeVisible();
  for (const section of ["about", "expertise", "projects", "recognition", "contact"]) {
    await page.locator(`#nav-${section}`).click();
    await expect(page.locator(`#page-${section}`)).toBeVisible();
    await expect(page.locator(`#nav-${section}`)).toHaveClass(/active/);
  }

  await page.locator("#nav-home").click();
  await expect(page.locator("#page-home")).toBeVisible();
});

test("mobile navigation is accessible and closes after a selection", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const toggle = page.locator("#mobile-nav-toggle");
  const menu = page.locator("#mobile-nav-menu");
  await toggle.focus();
  await expect(toggle).toHaveCSS("outline-width", "3px");
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(menu).toBeVisible();

  await menu.locator('[data-page-nav="about"]').click();
  await expect(page.locator("#page-about")).toBeVisible();
  await expect(page.locator(".skip-link")).toHaveAttribute("href", "#main-content");
  await expect(menu.locator('[data-page-nav="about"]')).toHaveAttribute("aria-current", "page");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeHidden();

  await toggle.click();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

test("all views fit narrow, mobile, tablet and desktop viewports without clipping", async ({ page }) => {
  await page.goto("/");

  const sections = ["home", "about", "expertise", "projects", "recognition", "contact"];
  for (const width of [280, 300, 320, 390, 540, 640, 768, 769, 900, 901, 1024, 1150, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const measurements = await page.evaluate((views) => views.map((name) => {
      document.querySelectorAll(".page").forEach((view) => {
        view.classList.toggle("active", view.id === `page-${name}`);
      });
      const activeView = document.getElementById(`page-${name}`);
      const viewport = document.documentElement.clientWidth;
      const content = document.documentElement.scrollWidth;
      const offenders = content > viewport
        ? [...activeView.querySelectorAll("*")].map((element) => {
            const rect = element.getBoundingClientRect();
            return { tag: element.tagName, className: element.className, text: element.textContent.trim().slice(0, 40), left: rect.left, right: rect.right, width: rect.width };
          }).filter((element) => element.right > viewport + 1).slice(-10)
        : [];
      return {
        section: name,
        viewport,
        content,
        offenders,
        frame: document.querySelector("#page-home .container-xl").getBoundingClientRect(),
        stats: document.querySelector(".stats-row")?.getBoundingClientRect(),
        cards: [...document.querySelectorAll(".stat-card")].map((card) => card.getBoundingClientRect())
      };
    }), sections);

    for (const dimensions of measurements) {
      const { section } = dimensions;
      expect(dimensions.content, `${section} overflows at ${width}px: ${JSON.stringify(dimensions.offenders)}`).toBeLessThanOrEqual(dimensions.viewport);
      if (section === "home") {
        expect(Math.abs(dimensions.frame.left - (dimensions.viewport - dimensions.frame.right)), `uneven content gutters at ${width}px`).toBeLessThanOrEqual(1);
        for (const [index, card] of dimensions.cards.entries()) {
          expect(card.left, `stat card ${index + 1} left edge at ${width}px`).toBeGreaterThanOrEqual(dimensions.stats.left);
          expect(card.right, `stat card ${index + 1} right edge at ${width}px`).toBeLessThanOrEqual(dimensions.stats.right);
        }
      }
    }
  }
});

test("reduced-motion preference is respected", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await expect(page.locator(".float-anim")).toHaveCSS("animation-duration", "1e-05s");
});

test("portfolio remains light when the system prefers dark mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");

  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator("meta[name='theme-color']")).toHaveAttribute("content", "#ffffff");
});

test("homepage presents resume-backed documentation and productivity expertise", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Technical Writing & Enablement" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "AI-Assisted Productivity" })).toBeVisible();
  await expect(page.locator("#page-home")).toContainText("Operational runbooks");
  await expect(page.locator("#page-home")).toContainText("knowledge-sharing");
});

test("project category filters narrow visible initiatives", async ({ page }) => {
  await page.goto("/");
  await page.locator("#nav-projects").click();

  await expect(page.locator("#projects-grid .project-card:not([hidden])")).toHaveCount(6);
  await page.getByRole("button", { name: "Modernisation & AI" }).click();
  await expect(page.locator("#projects-grid .project-card:not([hidden])")).toHaveCount(2);
  await page.getByRole("button", { name: "All Initiatives (6)" }).click();
  await expect(page.locator("#projects-grid .project-card:not([hidden])")).toHaveCount(6);
});

test("page metadata and public preview assets resolve", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Som's Profile");
  const ogTitle = await page.locator('meta[property="og:title"]').getAttribute("content");
  expect(ogTitle).toContain("Som's Profile");

  const faviconHref = await page.locator('link[rel="icon"]').getAttribute("href");
  const faviconResponse = await page.request.get(new URL(faviconHref, page.url()).toString());
  expect(faviconResponse.ok()).toBe(true);

  const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  const ogImagePath = new URL(ogImage).pathname;
  expect(ogImagePath).toBe("/assets/og-image.svg");
  const ogResponse = await page.request.get(new URL(ogImagePath, page.url()).toString());
  expect(ogResponse.ok()).toBe(true);

  for (const variant of ["index_cp.html", "index_cx.html", "Single_page.html"]) {
    const response = await page.request.get(new URL(variant, page.url()).toString());
    expect(response.ok(), `${variant} should resolve`).toBe(true);
  }
});

test("contact links have accessible icons and correct destinations", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => showPage("contact"));

  const links = [
    { name: "LinkedIn profile", href: "https://www.linkedin.com/in/somanath-pandava" },
    { name: "Microsoft Teams", href: "https://teams.microsoft.com/l/chat/0/0" },
    { name: "Microsoft Teams meeting", href: "https://teams.live.com/meet/9357556726406?p=H5US9TSoDPZmF40qx5" },
    { name: "X profile", href: "https://x.com/SomanathPandava" },
    { name: "Single-page resume", href: "Single_page.html" }
  ];

  const socialButtons = page.locator(".social-btn");
  await expect(socialButtons).toHaveCount(5);
  await expect(socialButtons.nth(3)).toHaveAttribute("aria-label", "X profile");
  await expect(socialButtons.nth(4)).toHaveAttribute("aria-label", "Single-page resume");
  await expect(page.locator('[aria-label="Microsoft Teams meeting"] svg')).toHaveAttribute("data-icon", "teams-meeting");
  await expect(page.locator('[aria-label="X profile"] svg')).toHaveAttribute("data-icon", "x");
  await expect(page.locator('[aria-label="Single-page resume"] svg')).toHaveAttribute("data-icon", "github");

  for (const link of links) {
    const locator = page.locator(`a[aria-label="${link.name}"]`);
    await expect(locator).toHaveAttribute("href", link.href);
    await expect(locator).toHaveAttribute("target", "_blank");
    const icon = locator.locator("svg, .social-mark");
    await expect(icon).toHaveCount(1);
    await expect(icon).toBeVisible();
  }

  const resumeResponse = await page.request.get(new URL("Single_page.html", page.url()).toString());
  expect(resumeResponse.ok()).toBe(true);
});
