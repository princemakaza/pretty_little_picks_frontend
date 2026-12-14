import { test, expect } from "@playwright/test";

// Smoke test: shop → product → add to cart → checkout → order sent to WhatsApp
test("add to cart and check out on WhatsApp", async ({ page, context }) => {
  // Don't actually open WhatsApp in tests
  await context.route(/wa\.me|whatsapp\.com/, (route) =>
    route.fulfill({ status: 200, body: "WhatsApp (mocked)" }),
  );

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

  await expect(page).toHaveURL(/\/checkout\/?$/);
  await page.getByLabel("Full name").fill("Test Reseller");
  await page.getByLabel("Cellphone").fill("069 576 9233");
  await page.getByLabel("Email").fill("e2e@example.com");
  await page.getByLabel("Street address").fill("1 Test Street");
  await page.getByLabel("City / town").fill("Johannesburg");
  await page.getByLabel("Postal code").fill("2000");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /Order R.* on WhatsApp/ }).click();

  // The order is prepared with a reference and the full message
  const send = page.getByRole("link", { name: "Send order on WhatsApp" });
  await expect(send).toBeVisible();
  const href = (await send.getAttribute("href")) ?? "";
  const url = new URL(href);
  expect(url.hostname).toBe("wa.me");
  expect(url.pathname).toBe("/27695769233");
  const text = url.searchParams.get("text") ?? "";
  expect(text).toMatch(/PLP-[A-Z0-9]{6}/);
  expect(text).toContain("6 × Normal Tissue Pack (Pink)");
  expect(text).toContain("Total: R279.00"); // 6 × R30 + R99 delivery
  expect(text).toContain("1 Test Street, Johannesburg, Gauteng, 2000");

  // Sending moves this tab to the thank-you page and empties the cart
  const popup = context.waitForEvent("page");
  await send.click();
  await (await popup).close();
  await expect(page).toHaveURL(/\/checkout\/success/);
  await expect(page.getByText(/Your order PLP-/)).toBeVisible();
});
