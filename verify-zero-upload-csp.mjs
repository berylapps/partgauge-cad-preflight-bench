/**
 * Independent Zero-Upload & CSP Verifier for PartGauge (https://partgauge.berylapps.com)
 * Usage:
 *   npm install playwright
 *   node scripts/verify-zero-upload-csp.mjs
 */
import { chromium } from "playwright";

const TARGET_URL = process.env.PARTGAUGE_URL || "https://partgauge.berylapps.com/";
const TARGET_ORIGIN = new URL(TARGET_URL).origin;

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const nonGetRequests = [];
  const externalRequests = [];
  let cadUploadBytesSent = 0;
  let rootCsp = "";
  let workerCsp = "";

  page.on("request", (req) => {
    const u = req.url();
    if (u.startsWith("data:") || u.startsWith("blob:")) return;
    const origin = new URL(u).origin;
    if (origin !== TARGET_ORIGIN && !u.includes("cloudflareinsights.com")) {
      externalRequests.push({ method: req.method(), url: u });
    }
    if (req.method() !== "GET" && req.method() !== "HEAD") {
      const buf = req.postDataBuffer();
      const bytes = buf ? buf.length : 0;
      nonGetRequests.push({ method: req.method(), url: u, bytes });
      cadUploadBytesSent += bytes;
    }
  });

  page.on("response", (res) => {
    const u = res.url();
    if (u === TARGET_URL) {
      rootCsp = res.headers()["content-security-policy"] || "";
    }
    if (/\/assets\/cadWorker-.*\.js/i.test(u)) {
      workerCsp = res.headers()["content-security-policy"] || "";
    }
  });

  try {
    await page.goto(TARGET_URL, { waitUntil: "networkidle", timeout: 45000 });
    await page.click("#btn-load-sample-default");
    await page.waitForFunction(
      () => document.querySelectorAll("#quote-tbody tr[data-row-id]").length === 8,
      undefined,
      { timeout: 45000 }
    );
    const total = (await page.textContent("#kpi-total"))?.trim();

    const result = {
      target: TARGET_URL,
      partsParsedLocally: 8,
      sampleQuoteTotal: total,
      cadUploadBytesSent,
      nonGetRequests,
      externalRequests,
      rootCspPresent: rootCsp.includes("frame-ancestors 'none'"),
      workerCspLocked: workerCsp.includes("connect-src 'self'") && workerCsp.includes("default-src 'none'"),
      zeroUploadVerified: cadUploadBytesSent === 0 && nonGetRequests.length === 0 && externalRequests.length === 0,
    };

    console.log(JSON.stringify(result, null, 2));
    if (!result.zeroUploadVerified || !result.workerCspLocked) {
      process.exit(1);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
