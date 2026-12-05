import { expect, test } from "@playwright/test";

test.describe("Admin Page Content Management (Phase 3)", () => {
  test("hub: /admin/content lists all 4 manageable pages", async ({ page }) => {
    await page.goto("/admin/content");
    await expect(page.locator('h1:has-text("頁面圖文內容")')).toBeVisible();

    await expect(page.locator('h2:has-text("關於頁")')).toBeVisible();
    await expect(page.locator('h2:has-text("製作過程頁")')).toBeVisible();
    await expect(page.locator('h2:has-text("常見問題頁")')).toBeVisible();
    await expect(page.locator('h2:has-text("光環展示頁")')).toBeVisible();
  });

  test("about: /admin/content/about saves content and updates /about", async ({
    page,
  }) => {
    await page.goto("/admin/content/about");
    await expect(page.locator('h2:has-text("關於頁")')).toBeVisible();

    const titleZh = page.locator("#titleZh");
    await expect(titleZh).toHaveValue("關於");

    // Test bilingual validation
    const ledeEn = page.locator("#ledeEn");
    await ledeEn.fill("");
    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator('text="Lede is required in both Chinese and English."'),
    ).toBeVisible();

    // Fill valid update
    await ledeEn.fill("Handcrafted with patience and dedication in Hong Kong.");
    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator(
        'text="內容已成功儲存，公開頁面已即時更新！"',
      ),
    ).toBeVisible();

    // Check public /en/about
    await page.goto("/en/about");
    expect(await page.textContent("body")).toContain(
      "Handcrafted with patience and dedication in Hong Kong.",
    );
  });

  test("process: /admin/content/process saves content and updates /process", async ({
    page,
  }) => {
    await page.goto("/admin/content/process");
    await expect(page.locator('h2:has-text("製作過程頁")')).toBeVisible();

    const ledeZh = page.locator("#ledeZh");
    await ledeZh.fill("下單前想知道的都在這裏：完整價格、檔期、修改與交收。");
    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator(
        'text="內容已成功儲存，公開頁面已即時更新！"',
      ),
    ).toBeVisible();

    // Check public /process
    await page.goto("/process");
    expect(await page.textContent("body")).toContain(
      "下單前想知道的都在這裏：完整價格、檔期、修改與交收。",
    );
  });

  test("faq: /admin/content/faq adds custom questions and updates /faq", async ({
    page,
  }) => {
    await page.goto("/admin/content/faq");
    await expect(page.locator('h2:has-text("常見問題頁")')).toBeVisible();

    // Click Add Question
    await page.click('button:has-text("新增常見問題")');

    // Fill custom Q&A
    const qZhInputs = page.locator('input[required]');
    const count = await qZhInputs.count();
    const lastQZh = qZhInputs.nth(count - 2);
    const lastQEn = qZhInputs.nth(count - 1);

    await lastQZh.fill("可以訂製兩隻貓在同一個光環嗎？");
    await lastQEn.fill("Can I commission two cats on the same halo?");

    const textareas = page.locator('textarea[required]');
    const tCount = await textareas.count();
    const lastAZh = textareas.nth(tCount - 2);
    const lastAEn = textareas.nth(tCount - 1);

    await lastAZh.fill("目前光環直徑為單隻貓設計，以保證肖像的擬真細節。");
    await lastAEn.fill(
      "Currently each halo is crafted for a single cat portrait to preserve intricate realism.",
    );

    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator(
        'text="內容已成功儲存，公開頁面已即時更新！"',
      ),
    ).toBeVisible();

    // Check public /faq
    await page.goto("/faq");
    expect(await page.textContent("body")).toContain(
      "可以訂製兩隻貓在同一個光環嗎？",
    );
    expect(await page.textContent("body")).toContain(
      "目前光環直徑為單隻貓設計，以保證肖像的擬真細節。",
    );

    // Check public /en/faq
    await page.goto("/en/faq");
    expect(await page.textContent("body")).toContain(
      "Can I commission two cats on the same halo?",
    );
  });

  test("halo: /admin/content/halo saves paragraphs and updates /halo", async ({
    page,
  }) => {
    await page.goto("/admin/content/halo");
    await expect(page.locator('h2:has-text("光環展示頁")')).toBeVisible();

    const body1En = page.locator("#body1En");
    await body1En.fill(
      "Every cat brings warmth and love that deserves a cherished space in your home.",
    );
    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator(
        'text="內容已成功儲存，公開頁面已即時更新！"',
      ),
    ).toBeVisible();

    // Check public /en/halo
    await page.goto("/en/halo");
    expect(await page.textContent("body")).toContain(
      "Every cat brings warmth and love that deserves a cherished space in your home.",
    );
  });
});
