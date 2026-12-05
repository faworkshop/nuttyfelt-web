import { expect, test } from "@playwright/test";

test.describe("Comprehensive Page Content Management", () => {
  test.afterAll(async ({ request }) => {
    await request.post("/api/admin/content", { data: { reset: true } });
  });

  test("hub: /admin/content lists all 6 manageable pages", async ({ page }) => {
    await page.goto("/admin/content");
    await expect(page.locator('h1:has-text("頁面圖文內容")')).toBeVisible();

    await expect(page.locator('h2:has-text("主頁文案")')).toBeVisible();
    await expect(page.locator('h2:has-text("作品頁介紹")')).toBeVisible();
    await expect(page.locator('h2:has-text("關於頁")')).toBeVisible();
    await expect(page.locator('h2:has-text("製作過程頁")')).toBeVisible();
    await expect(page.locator('h2:has-text("常見問題頁")')).toBeVisible();
    await expect(page.locator('h2:has-text("光環展示頁")')).toBeVisible();
  });

  test("home: /admin/content/home saves headline, steps, and updates /", async ({
    page,
  }) => {
    await page.goto("/admin/content/home");
    await expect(page.locator('h2:has-text("主頁文案")')).toBeVisible();

    const headlineZh = page.locator("#headlineZh");
    await expect(headlineZh).toHaveValue("栩栩如生的羊毛氈貓咪肖像");

    // Test bilingual validation
    const ledeEn = page.locator("#ledeEn");
    await ledeEn.fill("");
    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator('text="Hero lede is required in both Chinese and English."'),
    ).toBeVisible();

    // Fill valid update
    await ledeEn.fill("Bespoke realistic wool felt portraits handcrafted in Hong Kong.");
    await headlineZh.fill("極致擬真的羊毛氈貓咪肖像");
    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator('text="內容已成功儲存，公開頁面已即時更新！"'),
    ).toBeVisible();

    // Verify public / shows updated headline
    await page.goto("/");
    expect(await page.textContent("body")).toContain("極致擬真的羊毛氈貓咪肖像");

    // Verify public /en shows updated lede
    await page.goto("/en");
    expect(await page.textContent("body")).toContain(
      "Bespoke realistic wool felt portraits handcrafted in Hong Kong.",
    );
  });

  test("works: /admin/content/works saves gallery intro and updates /works", async ({
    page,
  }) => {
    await page.goto("/admin/content/works");
    await expect(page.locator('h2:has-text("作品頁介紹")')).toBeVisible();

    const ledeZh = page.locator("#ledeZh");
    await ledeZh.fill("每一件都是按主人提供的照片，由我親手一針一針戳出來的獨家肖像。");
    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator('text="內容已成功儲存，公開頁面已即時更新！"'),
    ).toBeVisible();

    // Verify public /works
    await page.goto("/works");
    expect(await page.textContent("body")).toContain(
      "每一件都是按主人提供的照片，由我親手一針一針戳出來的獨家肖像。",
    );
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
      page.locator('text="內容已成功儲存，公開頁面已即時更新！"'),
    ).toBeVisible();

    // Check public /en/about
    await page.goto("/en/about");
    expect(await page.textContent("body")).toContain(
      "Handcrafted with patience and dedication in Hong Kong.",
    );
  });

  test("process: /admin/content/process saves section headings, CTA, and updates /process", async ({
    page,
  }) => {
    await page.goto("/admin/content/process");
    await expect(page.locator('h2:has-text("製作過程頁")')).toBeVisible();

    const ledeZh = page.locator("#ledeZh");
    await ledeZh.fill("下單前想知道的都在這裏：完整價格、檔期、修改與交收。");
    const ctaTextZh = page.locator("#ctaTextZh");
    await ctaTextZh.fill("立即提交訂製申請");

    await page.click('button:has-text("儲存變更")');
    await expect(
      page.locator('text="內容已成功儲存，公開頁面已即時更新！"'),
    ).toBeVisible();

    // Check public /process
    await page.goto("/process");
    expect(await page.textContent("body")).toContain(
      "下單前想知道的都在這裏：完整價格、檔期、修改與交收。",
    );
    expect(await page.textContent("body")).toContain("立即提交訂製申請");
  });

  test("faq: /admin/content/faq saves header and questions, and updates /faq", async ({
    page,
  }) => {
    await page.goto("/admin/content/faq");
    await expect(page.locator('h2:has-text("常見問題頁")')).toBeVisible();

    const faqTitleZh = page.locator("#faqTitleZh");
    await faqTitleZh.fill("常見問題解答");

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
      page.locator('text="內容已成功儲存，公開頁面已即時更新！"'),
    ).toBeVisible();

    // Check public /faq
    await page.goto("/faq");
    expect(await page.textContent("body")).toContain("常見問題解答");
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
      page.locator('text="內容已成功儲存，公開頁面已即時更新！"'),
    ).toBeVisible();

    // Check public /en/halo
    await page.goto("/en/halo");
    expect(await page.textContent("body")).toContain(
      "Every cat brings warmth and love that deserves a cherished space in your home.",
    );
  });
});
