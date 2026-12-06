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

  test("content editors: displays involved token table (without extra action column) and updates offering via row click", async ({
    page,
    request,
  }) => {
    await page.goto("/admin/content/faq");
    await expect(page.locator('h2:has-text("常見問題頁")')).toBeVisible();

    // Verify involved token table is rendered for Question 1
    const tokenTable = page.locator("table").first();
    await expect(tokenTable).toBeVisible();

    // Verify table columns: only Token, Value (zh), Value (en) - NO "操作" / "Action" column
    await expect(tokenTable.locator('th:has-text("Token")')).toBeVisible();
    await expect(
      tokenTable.locator('th:has-text("數值 (中文)"), th:has-text("Value (zh)")'),
    ).toBeVisible();
    await expect(
      tokenTable.locator('th:has-text("數值 (英文)"), th:has-text("Value (en)")'),
    ).toBeVisible();
    await expect(
      tokenTable.locator('th:has-text("操作"), th:has-text("Action")'),
    ).toHaveCount(0);

    // Verify row for {price.regular}
    const regRow = tokenTable.locator('tr:has-text("{price.regular}")');
    await expect(regRow).toBeVisible();
    await expect(regRow).toContainText("HK$4,200");

    // Click the row to open the edit popover
    await regRow.click();

    // Verify popover opens
    const popover = page.locator('div[class*="fixed inset-0"]');
    await expect(popover).toBeVisible();
    await expect(popover.locator('span:has-text("{price.regular}")')).toBeVisible();

    // Update regular price to 4500 in popover
    const valInput = popover.locator('input[type="number"]');
    await expect(valInput).toHaveValue("4200");
    await valInput.fill("4500");

    // Save token value
    await popover
      .locator('button:has-text("更新變數數值"), button:has-text("Save token value")')
      .click();
    await expect(popover).not.toBeVisible();

    // Verify the row updated to HK$4,500
    await expect(regRow).toContainText("HK$4,500");

    // Verify public /faq reflects HK$4,500
    await page.goto("/faq");
    expect(await page.textContent("body")).toContain("HK$4,500");

    // Verify public /llms.txt also reflects HK$4,500
    const llmsRes = await request.get("/llms.txt");
    expect(await llmsRes.text()).toContain("Regular price: HK$4,500");
  });

  test("offering & terms: displays master token table with add token button, without detailed form", async ({
    page,
  }) => {
    await page.goto("/admin/offering");
    await expect(page.locator('h1:has-text("落單需知與條款")')).toBeVisible();

    // Verify master token table
    const masterTable = page.locator("table").first();
    await expect(masterTable).toBeVisible();

    // Verify columns: Token, Value (zh), Value (en), Pages - NO "操作" column
    await expect(masterTable.locator('th:has-text("Token")')).toBeVisible();
    await expect(
      masterTable.locator('th:has-text("數值 (中文)"), th:has-text("Value (zh)")'),
    ).toBeVisible();
    await expect(
      masterTable.locator('th:has-text("數值 (英文)"), th:has-text("Value (en)")'),
    ).toBeVisible();
    await expect(
      masterTable.locator('th:has-text("引用頁面"), th:has-text("Pages")'),
    ).toBeVisible();
    await expect(
      masterTable.locator('th:has-text("操作"), th:has-text("Action")'),
    ).toHaveCount(0);

    // Verify detailed form is NOT rendered
    await expect(page.locator('text="詳細欄位設定"')).toHaveCount(0);
    await expect(page.locator("#regularPrice")).toHaveCount(0);

    // Check row for {earlybird.quota} and edit
    const quotaRow = masterTable.locator('tr:has-text("{earlybird.quota}")');
    await expect(quotaRow).toBeVisible();
    await expect(quotaRow).toContainText("3");
    await expect(quotaRow).toContainText("落單需知");
    await expect(quotaRow).toContainText("常見問題");

    await quotaRow.click();
    const popover = page.locator('div[class*="fixed inset-0"]');
    await expect(popover).toBeVisible();

    const input = popover.locator('input[type="number"]');
    await input.fill("5");
    await popover
      .locator('button:has-text("更新變數數值"), button:has-text("Save token value")')
      .click();
    await expect(popover).not.toBeVisible();

    // Verify table updated
    await expect(quotaRow).toContainText("5");

    // Test "+ 新增變數" button
    const addBtn = page.locator('button:has-text("+ 新增變數"), button:has-text("+ Add token")');
    await expect(addBtn).toBeVisible();
    await addBtn.click();

    const addModal = page.locator('div[class*="fixed inset-0"]');
    await expect(addModal).toBeVisible();

    // Fill in new token
    await addModal.locator('input[placeholder="custom.my_term"]').fill("custom.deposit_policy");
    await addModal.locator('input[placeholder="例如：訂金備註"]').fill("訂金政策");
    await addModal.locator('input[placeholder="e.g. Deposit notes"]').fill("Deposit policy");
    await addModal.locator('textarea[placeholder="中文條款數值或敘述"]').fill("確認期為三日內");
    await addModal.locator('textarea[placeholder="English term value or description"]').fill("Confirm within 3 days");

    await addModal.locator('button:has-text("確認新增"), button:has-text("Add token")').click();
    await expect(addModal).not.toBeVisible();

    // Verify new token exists in master table
    const newRow = masterTable.locator('tr:has-text("{custom.deposit_policy}")');
    await expect(newRow).toBeVisible();
    await expect(newRow).toContainText("確認期為三日內");
    await expect(newRow).toContainText("Confirm within 3 days");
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
