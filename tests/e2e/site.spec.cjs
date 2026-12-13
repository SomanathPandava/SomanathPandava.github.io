const { test, expect } = require("@playwright/test");

test("system preference and manual theme selection work, including keyboard input", async ({ page }) => {
  const cspMessages = [];
  page.on("console", (message) => {
    if (/content security policy/i.test(message.text())) {
      cspMessages.push(message.text());
    }
  });

  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");

  const body = page.locator("body");
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
  expect(csp).toContain("default-src 'none'");
  expect(csp).toContain("script-src 'none'");
  const system = page.getByRole("radio", { name: "System" });
  const professional = page.getByRole("radio", { name: "Professional" });

  await expect(system).toBeChecked();
  await expect(body).toHaveCSS("background-color", "rgb(242, 246, 250)");

  await page.emulateMedia({ colorScheme: "dark" });
  await expect(body).toHaveCSS("background-color", "rgb(9, 19, 33)");

  await system.focus();
  await page.keyboard.press("ArrowRight");
  await expect(professional).toBeChecked();
  await expect(body).toHaveCSS("background-color", "rgb(242, 246, 250)");

  await page.getByText("Dark", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
  await expect(body).toHaveCSS("background-color", "rgb(9, 19, 33)");

  await page.getByText("Minimal", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "Minimal" })).toBeChecked();
  await expect(body).toHaveCSS("background-color", "rgb(255, 255, 255)");

  await page.getByText("System", { exact: true }).click();
  await expect(body).toHaveCSS("background-color", "rgb(9, 19, 33)");

  await page.emulateMedia({ colorScheme: "light" });
  await expect(body).toHaveCSS("background-color", "rgb(242, 246, 250)");
  expect(cspMessages).toEqual([]);
});

test("resume content and CSS theme switching work with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    colorScheme: "dark"
  });

  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/");

    await expect(page.getByRole("heading", { name: "SOMANATH PANDAVA" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "PROFILE SUMMARY" })).toBeVisible();
    await expect(page.locator(".role")).toContainText("Technology Lead – DevOps, SRE & Modernisation");
    await expect(page.locator("#role-current")).toContainText("98% of cheques");
    await expect(page.locator("#role-current")).toContainText("75% are auto-processed");
    await expect(page.locator(".summary")).toContainText("three-time CEO Excellence Award recipient");
    await expect(page.locator("script, form, iframe, object, embed")).toHaveCount(0);
    await expect(page.locator('a[href^="http:"]')).toHaveCount(0);
    await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(9, 19, 33)");

    await page.getByText("Minimal", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "Minimal" })).toBeChecked();
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  } finally {
    await context.close();
  }
});

test("mobile layout has no horizontal overflow and timeline links navigate to roles", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const widths = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth
  }));
  expect(widths.scroll).toBeLessThanOrEqual(widths.client);

  const timeline = page.getByRole("navigation", { name: "Navigate career history" });
  await expect(timeline).toBeVisible();
  await timeline.getByRole("link").first().click();
  await expect(page).toHaveURL(/#role-current$/);
  await expect(page.locator("#role-current")).toBeInViewport();
});

test("favicon and Open Graph preview assets resolve", async ({ page }) => {
  await page.goto("/");

  const faviconHref = await page.locator('link[rel="icon"]').getAttribute("href");
  const faviconResponse = await page.request.get(new URL(faviconHref, page.url()).toString());
  expect(faviconResponse.ok()).toBe(true);
  expect(faviconResponse.headers()["content-type"]).toContain("image/svg+xml");

  const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  const ogImagePath = new URL(ogImage).pathname;
  expect(ogImagePath).toBe("/assets/og-image.svg");
  const ogResponse = await page.request.get(new URL(ogImagePath, page.url()).toString());
  expect(ogResponse.ok()).toBe(true);
  expect(ogResponse.headers()["content-type"]).toContain("image/svg+xml");
});

test("social profile links use accessible brand icons and correct destinations", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => showPage("contact"));

  const links = [
    { name: "LinkedIn profile", href: "https://www.linkedin.com/in/somanath-pandava" },
    { name: "Microsoft Teams", href: "https://teams.microsoft.com/l/chat/0/0" },
    { name: "Microsoft Teams meeting", href: "https://teams.live.com/meet/9357556726406?p=H5US9TSoDPZmF40qx5" },
    { name: "X profile", href: "https://x.com/SomanathPandava" },
    { name: "Single-page resume", href: "Single_page.html" }
  ];

  await expect(page.locator(".social-btn")).toHaveCount(5);
  await expect(page.locator(".social-btn").nth(3)).toHaveAttribute("aria-label", "X profile");
  await expect(page.locator(".social-btn").nth(4)).toHaveAttribute("aria-label", "Single-page resume");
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

  const singlePage = await page.request.get(new URL("Single_page.html", page.url()).toString());
  expect(singlePage.ok()).toBe(true);
});
