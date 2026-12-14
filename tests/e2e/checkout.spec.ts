import { test, expect } from "@playwright/test";

// Smoke test: shop → product → add to cart → checkout → order created → redirect to PayFast sandbox
test("add to cart and check out", async ({ page }) => {
  await page.goto("/shop");
  await page.getByRole("link", { name: "Normal Tissue Pack" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Normal Tissue Pack" })).toBeVisible();

  // Stepper starts at the MOQ and can't go lower
  const group = page.getByRole("group", { name: "Number of packs" });
  await expect(group).toContainText("6");
  await expect(group.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();

  await page.getByRole("button", { name: /Add 6 to cart/ }).click();
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await page.getByRole("link", { name: "Checkout" }).click();

  await expect(page).toHaveURL(/\/checkout$/);
  await page.getByLabel("Full name").fill("Test Reseller");
  await page.getByLabel("Cellphone").fill("069 576 9233");
  await page.getByLabel("Email").fill("e2e@example.com");
  await page.getByLabel("Street address").fill("1 Test Street");
  await page.getByLabel("City / town").fill("Johannesburg");
  await page.getByLabel("Postal code").fill("2000");
  await page.getByRole("checkbox").check();

  // Don't actually leave for PayFast in CI: capture the gateway form post instead
  const payfast = page.waitForRequest(
    (r) => r.url().includes("payfast.co.za/eng/process") && r.method() === "POST",
  );
  await page.route("**/payfast.co.za/**", (route) =>
    route.fulfill({ status: 200, body: "PayFast sandbox (mocked)" }),
  );
  await page.getByRole("button", { name: /Pay R.* with PayFast/ }).click();
  const req = await payfast;
  const form = new URLSearchParams(req.postData() ?? "");
  expect(form.get("amount")).toBe("279.00"); // 6 × R30 + R99 delivery
  expect(form.get("m_payment_id")).toMatch(/^PLP-[A-Z0-9]{6}$/);
  expect(form.get("signature")).toMatch(/^[a-f0-9]{32}$/);
});
