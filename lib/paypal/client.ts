export async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_APP_SECRET;
  
  if (!clientId || !secret) {
    throw new Error("PayPal API credentials are not configured.");
  }

  // Default to production in NODE_ENV=production, but allow override via PAYPAL_MODE
  const isProd = process.env.PAYPAL_MODE === "live" || (process.env.NODE_ENV === "production" && process.env.PAYPAL_MODE !== "sandbox");
  const baseUrl = isProd ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

  const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Authorization": `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`,
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("PayPal Auth Error:", errorBody);
    throw new Error("Failed to authenticate with PayPal.");
  }

  const data = await response.json();
  return {
    accessToken: data.access_token,
    baseUrl,
  };
}
