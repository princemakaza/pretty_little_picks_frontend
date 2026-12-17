import { backend } from "./backend";

type PayfastCheckout = { url: string; fields: Record<string, string> };

/**
 * Sends the shopper to PayFast to pay for one of their own unpaid orders.
 * The backend signs the details; PayFast needs them posted as a form.
 */
export async function goToPayfast(orderNumber: string): Promise<void> {
  const { url, fields } = await backend<PayfastCheckout>(`/transactions/${orderNumber}/payfast`, {
    method: "POST",
  });
  const form = document.createElement("form");
  form.method = "POST";
  form.action = url;
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.append(input);
  }
  document.body.append(form);
  form.submit();
}
