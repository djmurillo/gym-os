import { createHmac, timingSafeEqual } from "crypto";

const QR_TOKEN_VALIDITY_MS = 90_000; // 90 seconds (60s rotation + 30s grace)
const FUTURE_TOLERANCE_MS = 5_000; // 5 seconds tolerance for clock skew

function getSecret(): string {
  const secret = process.env.QR_SECRET_KEY;
  if (!secret) {
    throw new Error("QR_SECRET_KEY environment variable is not set");
  }
  return secret;
}

function computeHmac(locationId: string, timestamp: number): string {
  const hmac = createHmac("sha256", getSecret());
  hmac.update(`${locationId}.${timestamp}`);
  return hmac.digest("hex").slice(0, 16);
}

export function generateQrToken(locationId: string): {
  token: string;
  expiresAt: number;
} {
  const timestamp = Date.now();
  const sig = computeHmac(locationId, timestamp);
  const token = `${locationId}.${timestamp}.${sig}`;
  return { token, expiresAt: timestamp + QR_TOKEN_VALIDITY_MS };
}

export function verifyQrToken(token: string): {
  valid: boolean;
  locationId?: string;
  error?: string;
} {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return { valid: false, error: "Invalid token format" };
  }

  const [locationId, timestampStr, sig] = parts;
  const timestamp = Number(timestampStr);

  if (!locationId || isNaN(timestamp) || !sig) {
    return { valid: false, error: "Invalid token format" };
  }

  const now = Date.now();

  // Check if token is from the future (with tolerance for clock skew)
  if (timestamp > now + FUTURE_TOLERANCE_MS) {
    return { valid: false, error: "Token timestamp is in the future" };
  }

  // Check if token has expired
  if (now - timestamp > QR_TOKEN_VALIDITY_MS) {
    return { valid: false, error: "QR code has expired. Please scan the current code." };
  }

  // Verify HMAC signature
  const expectedSig = computeHmac(locationId, timestamp);
  const sigBuffer = Buffer.from(sig, "hex");
  const expectedBuffer = Buffer.from(expectedSig, "hex");

  if (sigBuffer.length !== expectedBuffer.length) {
    return { valid: false, error: "Invalid token signature" };
  }

  if (!timingSafeEqual(sigBuffer, expectedBuffer)) {
    return { valid: false, error: "Invalid token signature" };
  }

  return { valid: true, locationId };
}
