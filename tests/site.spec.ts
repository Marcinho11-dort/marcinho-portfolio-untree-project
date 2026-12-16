import { expect, test, type Page } from "@playwright/test";

/** Collects console errors and uncaught exceptions for a page. */
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

async function settle(page: Page, ms = 1300) {
  await page.waitForTimeout(ms);
}

test.describe("pages and languages", () => {
  test("English home renders every section without console errors", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Turning ambitious ideas into digital experiences.");
    for (const id of ["work", "about", "services", "stack", "process", "blueprint", "contact"]) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
    await settle(page, 2500);
    expect(errors).toEqual([]);
  });

  test("Russian home is served under /ru", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/ru");
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Превращаю смелые идеи в цифровые продукты.");
    await settle(page, 2000);
    expect(errors).toEqual([]);
  });

  test("language switch keeps the current page", async ({ page }) => {
    await page.goto("/work/project-blueprint");
    await page.locator("header [role=group] a[hreflang=ru]").click();
    await expect(page).toHaveURL(/\/ru\/work\/project-blueprint$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Project Blueprint");
  });

  test("language toggle is visible in the mobile header and switches language", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto("/");
    const toggle = page.locator("header").getByRole("group", { name: "Change language" });
    await expect(toggle).toBeVisible();
    await expect(toggle.locator("[aria-current=true]")).toHaveText(/EN/);
    await toggle.getByRole("link", { name: "Русский" }).click();
    await expect(page).toHaveURL(/\/ru$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.locator("header").getByRole("group", { name: "Сменить язык" }).locator("[aria-current=true]")).toHaveText(/RU/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await context.close();
  });

  test("/en redirects to the canonical root", async ({ request }) => {
    const response = await request.get("/en", { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toMatch(/\/$/);
  });

  test("unknown pages return 404", async ({ page }) => {
    const unknownCase = await page.goto("/work/does-not-exist");
    expect(unknownCase?.status()).toBe(404);
    const unknownRoot = await page.goto("/no-such-page/at-all");
    expect(unknownRoot?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("no horizontal overflow on small screens", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    for (const path of ["/", "/ru", "/work/project-blueprint", "/ru/work/project-blueprint", "/work/orbit-analytics"]) {
      await page.goto(path);
      await settle(page, 600);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `overflow on ${path}`).toBeLessThanOrEqual(0);
    }
    await context.close();
  });
});

test.describe("navigation", () => {
  test("header links scroll to their section", async ({ page }) => {
    await page.goto("/");
    await settle(page, 2000);
    await page.locator("header nav").getByRole("link", { name: "Services" }).click();
    await settle(page, 1800);
    const top = await page.locator("#services").evaluate((element) => element.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThan(140);
  });

  test("mobile menu opens, traps focus, closes with Escape and navigates", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto("/");
    await settle(page, 1800);
    const toggle = page.getByRole("button", { name: "Menu" });
    await toggle.click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(page.locator("#main")).toHaveAttribute("inert", "");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();

    await toggle.click();
    await dialog.getByRole("link", { name: "Process" }).click();
    await expect(dialog).toBeHidden();
    await settle(page, 1500);
    const top = await page.locator("#process").evaluate((element) => element.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThan(160);
    await context.close();
  });

  test("project cover opens the case study with a page transition", async ({ page }) => {
    await page.goto("/");
    await settle(page, 2000);
    await page.locator('#work a[title="Read the case study: Portfolio system"]').click();
    await expect(page).toHaveURL(/\/work\/portfolio-system$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Portfolio system");
  });
});

test.describe("interactive sections", () => {
  test("services accordion switches the open situation", async ({ page }) => {
    await page.goto("/");
    const designs = page.getByRole("button", { name: /You have designs/ });
    await designs.scrollIntoViewIfNeeded();
    await designs.click();
    await expect(designs).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("heading", { name: "Frontend development" })).toBeVisible();
    await expect(page.getByRole("button", { name: /You have an idea/ })).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("heading", { name: "MVP development" })).toBeHidden();
  });

  test("stack graph shows details for the selected technology", async ({ page }) => {
    await page.goto("/");
    const stack = page.locator("#stack");
    await stack.scrollIntoViewIfNeeded();
    await stack.getByRole("button", { name: "TypeScript", exact: true }).first().click();
    await expect(stack.getByText(/Types across the interface, API and data/).first()).toBeVisible();
    const backend = stack.getByRole("button", { name: "Backend", exact: true });
    await backend.click();
    await expect(backend).toHaveAttribute("aria-pressed", "true");
  });

  test("process ruler jumps to a stage", async ({ page }) => {
    await page.goto("/");
    await settle(page, 2000);
    await page.locator("#process").scrollIntoViewIfNeeded();
    await settle(page, 800);
    const stage = page.getByRole("button", { name: "04 Development" });
    await stage.click();
    await settle(page, 1800);
    await expect(stage).toHaveAttribute("aria-current", "step");
  });
});

test.describe("Project Blueprint", () => {
  test("validates each step, builds a brief and hands it to the contact form", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("project-blueprint:v1"));
    await page.reload();
    const blueprint = page.locator("#blueprint");
    await blueprint.scrollIntoViewIfNeeded();

    await blueprint.getByRole("button", { name: "Continue" }).click();
    await expect(blueprint.getByRole("alert")).toContainText("Choose a product type");

    await blueprint.locator("label", { hasText: "Online store" }).click();
    await blueprint.getByRole("button", { name: "Continue" }).click();

    await blueprint.getByRole("heading", { name: "Describe the idea" }).waitFor();
    await blueprint.locator("textarea").fill("Too short");
    await blueprint.getByRole("button", { name: "Continue" }).click();
    await expect(blueprint.getByRole("alert")).toContainText("at least 20 characters");
    await blueprint.locator("textarea").fill("A shop for handmade ceramics with pickup and delivery options.");
    await blueprint.getByLabel(/Project name/).fill("Kiln");
    await blueprint.getByRole("button", { name: "Continue" }).click();

    await expect(blueprint.getByText("Usually needed for Online store")).toBeVisible();
    await blueprint.locator("label", { hasText: "Product catalog" }).click();
    await blueprint.locator("label", { hasText: "Payments" }).click();
    await blueprint.getByRole("button", { name: "Continue" }).click();

    await blueprint.locator("label", { hasText: "Flexible" }).click();
    await blueprint.getByRole("button", { name: "Create the brief" }).click();

    const brief = blueprint.locator("article");
    await expect(brief).toContainText("Kiln");
    await expect(brief).toContainText(/BP-\d{6}-\d{4}/);
    await expect(brief).toContainText("Search and filters"); // suggested but not chosen → worth discussing
    await expect(brief).toContainText("No estimate included");

    await blueprint.getByRole("button", { name: "Send this brief" }).click();
    await settle(page, 1800);
    const contact = page.locator("#contact");
    await expect(contact.locator("select[name=projectType]")).toHaveValue("ecommerce");
    await expect(contact.locator("textarea[name=description]")).toHaveValue(/# Project brief: Kiln/);
    await expect(contact.getByText("Your brief is in the description.")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("restores a draft after a reload", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("project-blueprint:v1"));
    await page.reload();
    const blueprint = page.locator("#blueprint");
    await blueprint.scrollIntoViewIfNeeded();
    await blueprint.locator("label", { hasText: "Landing page" }).click();
    await blueprint.getByRole("button", { name: "Continue" }).click();
    await blueprint.locator("textarea").fill("A launch page for a new note-taking app for students.");
    await settle(page, 600);
    await page.reload();
    await blueprint.scrollIntoViewIfNeeded();
    await expect(blueprint.getByText("Your draft from last time has been restored.")).toBeVisible();
    await expect(blueprint.locator("textarea")).toHaveValue(/note-taking app/);
  });
});

test.describe("contact", () => {
  test("shows field errors and focuses the first invalid field", async ({ page }) => {
    await page.goto("/");
    const contact = page.locator("#contact");
    await contact.scrollIntoViewIfNeeded();
    await contact.getByRole("button", { name: "Send inquiry" }).click();
    await expect(contact.getByText("Check the highlighted fields.")).toBeVisible();
    await expect(contact.locator("input[name=name]")).toBeFocused();
    await expect(contact.locator("[aria-invalid=true]")).toHaveCount(5);
    await contact.locator("input[name=email]").fill("not-an-email");
    await contact.locator("input[name=email]").blur();
    await expect(contact.getByText("Enter an email address like name@example.com.")).toBeVisible();
  });

  async function fillValid(page: Page) {
    const contact = page.locator("#contact");
    await contact.scrollIntoViewIfNeeded();
    await contact.locator("input[name=name]").fill("Ada Lovelace");
    await contact.locator("input[name=email]").fill("ada@example.com");
    await contact.locator("select[name=projectType]").selectOption("webapp");
    await contact.locator("select[name=budget]").selectOption("unsure");
    await contact.locator("textarea[name=description]").fill("We need a dashboard for our analytics product.");
    return contact;
  }

  test("is honest when email delivery isn't configured", async ({ page }) => {
    await page.goto("/");
    const contact = await fillValid(page);
    await contact.getByRole("button", { name: "Send inquiry" }).click();
    const alert = contact.getByRole("alert");
    await expect(alert).toContainText(/isn't connected to email yet|server/);
    await expect(alert.getByRole("button", { name: "Copy message" })).toBeVisible();
  });

  test("shows the success state when the API accepts the message", async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }));
    await page.goto("/");
    const contact = await fillValid(page);
    await contact.getByRole("button", { name: "Send inquiry" }).click();
    await expect(contact.getByRole("heading", { name: "Message sent" })).toBeVisible();
    await expect(contact.getByText("Thanks, Ada Lovelace.")).toBeVisible();
  });

  test("API validates input and never pretends to send", async ({ request }) => {
    const invalid = await request.post("/api/contact", { data: { name: "A", email: "nope" } });
    expect(invalid.status()).toBe(400);
    const body = await invalid.json();
    expect(body.errors).toMatchObject({ name: "tooShort", email: "invalid", projectType: "required" });

    const valid = {
      name: "Ada Lovelace",
      email: "ada@example.com",
      projectType: "website",
      budget: "unsure",
      description: "A portfolio site for a small design studio.",
    };
    const notConfigured = await request.post("/api/contact", { data: valid });
    expect([503, 200]).toContain(notConfigured.status());
    if (notConfigured.status() === 503) expect((await notConfigured.json()).code).toBe("not_configured");

    const honeypot = await request.post("/api/contact", { data: { ...valid, company: "Spam Inc" } });
    expect(honeypot.status()).toBe(200);

    const wrongMethod = await request.get("/api/contact");
    expect(wrongMethod.status()).toBe(405);
  });
});

test.describe("case studies", () => {
  test("featured case study has chapters, live code and real screenshots", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/work/project-blueprint");
    for (const id of ["overview", "problem", "research", "decisions", "architecture", "implementation", "screens", "results"]) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
    await expect(page.locator("#implementation pre")).toContainText("export function blueprintReducer");
    const images = page.locator("#screens img");
    await expect(images).toHaveCount(3);
    await page.locator("#screens").scrollIntoViewIfNeeded();
    await settle(page, 800);
    const loaded = await images.first().evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0);
    expect(loaded).toBe(true);
    await page.locator("#architecture button[aria-pressed]", { hasText: "Validation" }).click();
    await expect(page.locator("#architecture").getByText(/One function per step/).first()).toBeVisible();
    await settle(page, 600);
    expect(errors).toEqual([]);
  });

  test("sample entries are labelled and kept out of search", async ({ page }) => {
    await page.goto("/work/orbit-analytics");
    await expect(page.getByRole("note")).toContainText("This is a sample entry");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});

test.describe("SEO", () => {
  test("metadata, hreflang and structured data are present", async ({ page }) => {
    await page.goto("/ru");
    await expect(page).toHaveTitle(/Креативный full-stack разработчик/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/ru$/);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image/);
    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(JSON.parse(jsonLd ?? "{}")["@graph"][0]["@type"]).toBe("Person");
  });

  test("sitemap, robots and Open Graph image respond", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/work/project-blueprint");
    expect(sitemap).toContain("/ru");
    expect(sitemap).not.toContain("orbit-analytics");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap:");
    const og = await request.get("/en/opengraph-image");
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toContain("image/png");
  });
});

test.describe("accessibility and motion preferences", () => {
  test("skip link is the first stop for keyboard users", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  });

  test("reduced motion: no intro, no custom cursor, content shown immediately", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "skip");
    await expect(page.locator(".loader")).toBeHidden();
    const transform = await page.locator(".hero-line__inner").first().evaluate((element) => getComputedStyle(element).transform);
    expect(transform).toBe("none");
    expect(await page.evaluate(() => document.documentElement.classList.contains("has-cursor"))).toBe(false);
    await context.close();
  });
});
