import { expect, test } from "@playwright/test";
import { faqs } from "@/lib/faq-content";
import {
  OFFERING_FACTS,
  formatPrice,
  generateLlmsTxt,
} from "@/lib/offering";
import { commissionOfferJsonLd } from "@/lib/structured-data";

test.describe("Offering facts consistency", () => {
  test.beforeEach(async ({ request }) => {
    await request.post("/api/admin/offering", { data: { reset: true } });
  });

  test.afterAll(async ({ request }) => {
    await request.post("/api/admin/offering", { data: { reset: true } });
  });

  test("unit: offering facts match between offering, faqs, llms.txt, and structured data", () => {
    const regularFormatted = formatPrice(OFFERING_FACTS.regularPrice);
    const earlyBirdFormatted = formatPrice(OFFERING_FACTS.earlyBirdPrice);

    // Verify llms.txt generation includes canonical facts
    const llmsTxt = generateLlmsTxt();
    expect(llmsTxt).toContain(`Regular price: ${regularFormatted}`);
    expect(llmsTxt).toContain(`Early-bird: ${earlyBirdFormatted}`);
    expect(llmsTxt).toContain(
      `short-hair about ${OFFERING_FACTS.haloCm.shortHair} cm`,
    );
    expect(llmsTxt).toContain(
      `long-hair about ${OFFERING_FACTS.haloCm.longHair} cm`,
    );
    expect(llmsTxt).toContain(
      `${OFFERING_FACTS.depositPercent}% deposit due within ${OFFERING_FACTS.depositDueDays} days`,
    );
    expect(llmsTxt).toContain(
      `up to ${OFFERING_FACTS.minorRevisions} minor revisions`,
    );

    // Verify FAQ contains prices and sizes in both languages
    const zhPriceAnswer = faqs["zh-Hant"][0].a;
    const enPriceAnswer = faqs.en[0].a;
    expect(zhPriceAnswer).toContain(regularFormatted);
    expect(zhPriceAnswer).toContain(earlyBirdFormatted);
    expect(enPriceAnswer).toContain(regularFormatted);
    expect(enPriceAnswer).toContain(earlyBirdFormatted);

    const zhHaloAnswer = faqs["zh-Hant"][1].a;
    const enHaloAnswer = faqs.en[1].a;
    expect(zhHaloAnswer).toContain(`${OFFERING_FACTS.haloCm.shortHair} cm`);
    expect(zhHaloAnswer).toContain(`${OFFERING_FACTS.haloCm.longHair} cm`);
    expect(enHaloAnswer).toContain(`${OFFERING_FACTS.haloCm.shortHair} cm`);
    expect(enHaloAnswer).toContain(`${OFFERING_FACTS.haloCm.longHair} cm`);

    // Verify JSON-LD offer structured data
    for (const locale of ["zh-Hant", "en"] as const) {
      const offerLd = commissionOfferJsonLd(locale);
      expect(offerLd.offers[0].price).toBe(OFFERING_FACTS.regularPrice);
      expect(offerLd.offers[0].priceCurrency).toBe(OFFERING_FACTS.currency);
      expect(offerLd.offers[1].price).toBe(OFFERING_FACTS.earlyBirdPrice);
      expect(offerLd.offers[1].priceCurrency).toBe(OFFERING_FACTS.currency);
    }
  });

  test("route: /llms.txt serves generated facts dynamically", async ({
    request,
  }) => {
    const res = await request.get("/llms.txt");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/plain");

    const text = await res.text();
    expect(text).toContain(
      `Regular price: ${formatPrice(OFFERING_FACTS.regularPrice)}`,
    );
    expect(text).toContain(
      `Early-bird: ${formatPrice(OFFERING_FACTS.earlyBirdPrice)}`,
    );
    expect(text).toContain(
      `Halo size: short-hair about ${OFFERING_FACTS.haloCm.shortHair} cm; long-hair about ${OFFERING_FACTS.haloCm.longHair} cm`,
    );
    expect(text).toContain("## Offering");
    expect(text).toContain("## Not offered");
    expect(text).toContain("## Process summary");
  });

  test("pages: Process and FAQ render consistent prices and sizes across locales", async ({
    page,
  }) => {
    const regularFormatted = formatPrice(OFFERING_FACTS.regularPrice);
    const earlyBirdFormatted = formatPrice(OFFERING_FACTS.earlyBirdPrice);

    // Process page (zh-Hant and en)
    for (const path of ["/process", "/en/process"]) {
      await page.goto(path);
      const content = await page.textContent("body");
      expect(content).toContain(regularFormatted);
      expect(content).toContain(earlyBirdFormatted);
      expect(content).toContain(`${OFFERING_FACTS.haloCm.shortHair} cm`);
      expect(content).toContain(`${OFFERING_FACTS.haloCm.longHair} cm`);
    }

    // FAQ page (zh-Hant and en)
    for (const path of ["/faq", "/en/faq"]) {
      await page.goto(path);
      const content = await page.textContent("body");
      expect(content).toContain(regularFormatted);
      expect(content).toContain(earlyBirdFormatted);
      expect(content).toContain(`${OFFERING_FACTS.haloCm.shortHair} cm`);
      expect(content).toContain(`${OFFERING_FACTS.haloCm.longHair} cm`);
    }

    // Commission form (zh-Hant and en)
    for (const path of ["/commission", "/en/commission"]) {
      await page.goto(path);
      // Step 2 has the coat options
      await page.fill('input[name="email"]', "test@example.com");
      await page.fill('input[name="name"]', "Tester");
      await page.click('button:has-text("Next"), button:has-text("下一步")');

      const coatContainer = page.locator('[data-step-panel="2"]:not([hidden])');
      await expect(coatContainer).toBeVisible();
      const optionsText = await coatContainer.textContent();
      expect(optionsText).toContain(`${OFFERING_FACTS.haloCm.shortHair} cm`);
      expect(optionsText).toContain(`${OFFERING_FACTS.haloCm.longHair} cm`);
    }
  });

  test("admin: /admin/offering provides Traditional Chinese UI, master token values table, and syncs immediately", async ({
    page,
    request,
  }) => {
    // 1. Check Traditional Chinese admin UI (default locale)
    await page.goto("/admin/offering");
    await expect(
      page.locator('h1:has-text("落單需知與條款")'),
    ).toBeVisible();
    await expect(page.locator('aside a:has-text("English")')).toBeVisible();

    // Verify master token table
    const table = page.locator("table").first();
    await expect(table).toBeVisible();
    await expect(table.locator('th:has-text("Token")')).toBeVisible();
    await expect(table.locator('th:has-text("數值 (中文)")')).toBeVisible();
    await expect(table.locator('th:has-text("數值 (英文)")')).toBeVisible();
    await expect(table.locator('th:has-text("引用頁面")')).toBeVisible();

    // Edit regular price by clicking the row in the token table
    const regRow = table.locator('tr:has-text("{price.regular}")');
    await expect(regRow).toContainText("HK$4,200");
    await regRow.click();

    const popover = page.locator('div[class*="fixed inset-0"]');
    await expect(popover).toBeVisible();
    const valInput = popover.locator('input[type="number"]');
    await expect(valInput).toHaveValue("4200");
    await valInput.fill("4300");

    await popover.locator('button:has-text("更新變數數值")').click();
    await expect(popover).not.toBeVisible();
    await expect(regRow).toContainText("HK$4,300");

    // Verify /llms.txt updated immediately to HK$4,300
    const llmsRes = await request.get("/llms.txt");
    const llmsText = await llmsRes.text();
    expect(llmsText).toContain("Regular price: HK$4,300");

    // Verify /process updated immediately
    await page.goto("/process");
    expect(await page.textContent("body")).toContain("HK$4,300");

    // Verify /faq updated immediately
    await page.goto("/faq");
    expect(await page.textContent("body")).toContain("HK$4,300");

    // 2. Check English admin UI at /en/admin/offering
    await page.goto("/en/admin/offering");
    await expect(
      page.locator('h1:has-text("Offering & terms")'),
    ).toBeVisible();
    await expect(
      page.locator('button:has-text("+ Add token")'),
    ).toBeVisible();
    await expect(page.locator('aside a:has-text("繁體中文")')).toBeVisible();

    // Clean up: reset back to canonical defaults
    await request.post("/api/admin/offering", { data: { reset: true } });
  });
});
