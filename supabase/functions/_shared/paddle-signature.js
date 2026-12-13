export async function verifyPaddleSignature(rawBody, signatureHeader, secret, nowSeconds = Math.floor(Date.now() / 1000), toleranceSeconds = 5) {
  if (typeof rawBody !== "string" || !signatureHeader || !secret) return false;
  const parts = signatureHeader.split(";").map((part) => part.trim().split("=", 2));
  const timestamp = parts.find(([key]) => key === "ts")?.[1];
  const signatures = parts.filter(([key]) => key === "h1").map(([, value]) => value).filter(Boolean);
  if (!timestamp || !/^\d+$/.test(timestamp) || signatures.length === 0) return false;
  const eventTime = Number(timestamp);
  if (!Number.isSafeInteger(eventTime) || Math.abs(nowSeconds - eventTime) > toleranceSeconds) return false;
  if (signatures.some((signature) => !/^[a-f0-9]{64}$/i.test(signature))) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(timestamp + ":" + rawBody)));
  const expected = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return signatures.some((signature) => {
    if (signature.length !== expected.length) return false;
    let difference = 0;
    for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ signature.toLowerCase().charCodeAt(i);
    return difference === 0;
  });
}
