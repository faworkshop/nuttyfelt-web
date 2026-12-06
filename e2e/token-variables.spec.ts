import { expect, test } from "@playwright/test";

test.describe("Offering & Terms Token Variable System", () => {
  test.beforeEach(async ({ request }) => {
    await request.post("/api/admin/offering", { data: { reset: true } });
    await request.post("/api/admin/content", { data: { reset: true } });
  });

  test.afterAll(async ({ request }) => {
    await request.post("/api/admin/offering", { data: { reset: true } });
    await request.post("/api/admin/content", { data: { reset: true } });
  });

  test("editor: renders token badges with tooltips and updates Offering & terms via popover", async ({
    page,
    request,
  }) => {
    await page.goto("/admin/content/faq");
    await expect(page.locator('h2:has-text("常見問題頁")')).toBeVisible();

    // Verify token badges are rendered
    const regBadge = page.locator('button:has-text("{price.regular}")').first();
    await expect(regBadge).toBeVisible();
    await expect(regBadge).toContainText("HK$4,200");

    // Click the token badge to open the edit popover
    await regBadge.click();

    // Verify popover opens
    const popover = page.locator('div[class*="fixed inset-0"]');
    await expect(popover).toBeVisible();
    await expect(popover.locator('span:has-text("{price.regular}")')).toBeVisible();

    // Update regular price to 4500 in popover
    const valInput = popover.locator('input[type="number"]');
    await expect(valInput).toHaveValue("4200");
    await valInput.fill("4500");

    // Save token value
    await popover.locator('button:has-text("更新變數數值"), button:has-text("Save token value")').click();
    await expect(popover).not.toBeVisible();

    // Verify the badge updated to HK$4,500
    await expect(regBadge).toContainText("HK$4,500");

    // Verify public /faq reflects HK$4,500
    await page.goto("/faq");
    expect(await page.textContent("body")).toContain("HK$4,500");

    // Verify public /llms.txt also reflects HK$4,500
    const llmsRes = await request.get("/llms.txt");
    expect(await llmsRes.text()).toContain("Regular price: HK$4,500");
  });

  test("public: interpolates custom question tokens without discarding custom wording", async ({
    page,
  }) => {
    await page.goto("/admin/content/faq");

    // Add a custom question containing tokens
    await page.click('button:has-text("新增常見問題")');

    const qInputs = page.locator('input[required]');
    const qCount = await qInputs.count();
    await qInputs.nth(qCount - 2).fill("訂製短毛光環大小與早鳥收費？");
    await qInputs.nth(qCount - 1).fill("What is the short-hair size and early-bird price?");

    const aInputs = page.locator('textarea[required]');
    const aCount = await aInputs.count();
    await aInputs.nth(aCount - 2).fill(
      "短毛尺寸固定為 {halo.size.short}，早鳥首位優惠價為 {price.earlybird}。",
    );
    await aInputs.nth(aCount - 1).fill(
      "Short-hair is sized at {halo.size.short}, with early-bird offer of {price.earlybird}.",
    );

    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator('text="內容已成功儲存，公開頁面已即時更新！"'),
    ).toBeVisible();

    // Verify public Chinese /faq has resolved values
    await page.goto("/faq");
    const bodyZh = await page.textContent("body");
    expect(bodyZh).toContain("短毛尺寸固定為 13 cm，早鳥首位優惠價為 HK$3,570。");

    // Verify public English /en/faq has resolved values
    await page.goto("/en/faq");
    const bodyEn = await page.textContent("body");
    expect(bodyEn).toContain(
      "Short-hair is sized at 13 cm, with early-bird offer of HK$3,570.",
    );
  });
});
