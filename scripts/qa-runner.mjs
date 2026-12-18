import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://localhost:3000";
const SCREENSHOT_DIR = path.join(__dirname, "..", "qa-screenshots");

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const ROUTES_TO_CHECK = [
  "/",
  "/chapters",
  "/chapters/1",
  "/chapters/2",
  "/chapters/3",
  "/chapters/4",
  "/chapters/5",
  "/chapters/6",
  "/chapters/7",
  "/chapters/8",
  "/campus",
  "/campus?loc=campus-canteen&sem=3",
  "/memories",
  "/batchmates",
  "/voices",
  "/seniors",
  "/time-capsule",
  "/achievements",
  "/rewind",
  "/contribute",
  "/login",
  "/admin",
  "/about",
  "/guidelines",
  "/privacy",
  "/account",
];

async function runQA() {
  console.log("=== ONCE UPON OUR BATCH (BIST BHOPAL) — FULL QA RUN ===");
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const consoleErrors = [];
  const routeStatuses = {};

  try {
    const page = await browser.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(`[console] ${msg.text()}`);
      }
    });
    page.on("pageerror", (err) => {
      consoleErrors.push(`[pageerror] ${err.message}`);
    });

    // 1. Desktop 1440x900 route verification
    await page.setViewport({ width: 1440, height: 900 });
    for (const route of ROUTES_TO_CHECK) {
      const res = await page.goto(`${BASE_URL}${route}`, {
        waitUntil: "networkidle2",
      });
      const status = res?.status() ?? 0;
      routeStatuses[route] = status;
      console.log(`GET ${route} -> ${status}`);
    }

    // Capture key desktop screenshots
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle2" });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "qa-home-desktop.png") });

    await page.goto(`${BASE_URL}/campus`, { waitUntil: "networkidle2" });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "qa-campus-desktop.png") });

    await page.goto(`${BASE_URL}/rewind`, { waitUntil: "networkidle2" });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "qa-rewind-desktop.png") });

    // 2. Test /api/time-capsule lock enforcement
    const capsuleRes = await page.evaluate(async () => {
      const r = await fetch("/api/time-capsule");
      return r.json();
    });
    const capsuleLockedSafe =
      capsuleRes.isUnlocked === false &&
      Array.isArray(capsuleRes.letters) &&
      capsuleRes.letters.every((l) => !("body" in l));
    console.log(`Time Capsule locked check: ${capsuleLockedSafe}`);

    // 3. Mobile 390x844 check
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle2" });
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`Mobile horizontal overflow: ${overflow}`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "qa-home-mobile.png") });

    // 4. Reduced motion check
    await page.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
    await page.goto(`${BASE_URL}/chapters/1`, { waitUntil: "networkidle2" });

    const report = {
      timestamp: new Date().toISOString(),
      routeStatuses,
      capsuleLockedSafe,
      mobileOverflow: overflow,
      consoleErrors,
    };

    fs.writeFileSync(
      path.join(SCREENSHOT_DIR, "qa-report.json"),
      JSON.stringify(report, null, 2)
    );
    console.log("QA Report:", JSON.stringify(report, null, 2));

    const badRoutes = Object.entries(routeStatuses).filter(
      ([, s]) => s < 200 || s >= 400
    );
    if (badRoutes.length > 0 || consoleErrors.length > 0 || overflow) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}

runQA();
