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

test("layout fits mobile and desktop viewports without clipping", async ({ page }) => {
  await page.goto("/");

  for (const width of [320, 390, 768, 769, 900, 1024, 1150, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
      stats: document.querySelector(".stats-row").getBoundingClientRect(),
      cards: [...document.querySelectorAll(".stat-card")].map((card) => card.getBoundingClientRect())
    }));
    expect(dimensions.content, `overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
    for (const [index, card] of dimensions.cards.entries()) {
      expect(card.left, `stat card ${index + 1} left edge at ${width}px`).toBeGreaterThanOrEqual(dimensions.stats.left);
      expect(card.right, `stat card ${index + 1} right edge at ${width}px`).toBeLessThanOrEqual(dimensions.stats.right);
    }
  }
});

test("page metadata and public preview assets resolve", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Somanath Pandava.*Technology Lead/);
  const faviconHref = await page.locator('link[rel="icon"]').getAttribute("href");
  const faviconResponse = await page.request.get(new URL(faviconHref, page.url()).toString());
  expect(faviconResponse.ok()).toBe(true);

  const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  const ogImagePath = new URL(ogImage).pathname;
  expect(ogImagePath).toBe("/assets/og-image.svg");
  const ogResponse = await page.request.get(new URL(ogImagePath, page.url()).toString());
  expect(ogResponse.ok()).toBe(true);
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
