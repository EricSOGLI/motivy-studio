// Capture un site portfolio via Chrome Headless + CDP (WebSocket natif Node 24)
// Usage : node outils/capture-portfolio.mjs https://votre-site.example.com
// Sauvegarde 4 PNG haute résolution dans public-motion/portfolio/ et écrit src/motion/portfolioManifest.ts.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOTEUR = path.resolve(__dirname, "..");
const OUT_DIR = path.join(MOTEUR, "public-motion", "portfolio");
const MANIFEST_PATH = path.join(MOTEUR, "src", "motion", "portfolioManifest.ts");
mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });

const TARGET_URL = process.argv[2] || "https://example.com";
const CHROME_PATH = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => existsSync(p));

if (!CHROME_PATH) {
  console.error("Chrome/Edge introuvable.");
  process.exit(1);
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      srv.close(() => resolve(addr.port));
    });
    srv.on("error", reject);
  });
}

async function waitForDevTools(port) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {
      // Chrome still booting
    }
    await delay(250);
  }
  throw new Error("DevTools CDP introuvable sur le port " + port);
}

function connectCDP(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();
    const listeners = new Map();

    ws.addEventListener("open", () => {
      resolve({
        send(method, params = {}) {
          const id = nextId++;
          return new Promise((res, rej) => {
            pending.set(id, { res, rej, method });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        onceEvent(eventName, timeoutMs = 15000) {
          return new Promise((res) => {
            const timer = setTimeout(() => {
              listeners.delete(eventName);
              res(null);
            }, timeoutMs);
            listeners.set(eventName, (params) => {
              clearTimeout(timer);
              listeners.delete(eventName);
              res(params);
            });
          });
        },
        close() {
          ws.close();
        },
      });
    });

    ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(String(evt.data));
      if (msg.id && pending.has(msg.id)) {
        const { res, rej, method } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(`${method}: ${msg.error.message}`));
        else res(msg.result);
      } else if (msg.method && listeners.has(msg.method)) {
        listeners.get(msg.method)(msg.params);
      }
    });

    ws.addEventListener("error", (err) => reject(err));
  });
}

const port = await getFreePort();
const userDataDir = mkdtempSync(path.join(os.tmpdir(), "cdp-portfolio-"));
const chrome = spawn(
  CHROME_PATH,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    "--disable-background-timer-throttling",
    "--window-size=1440,900",
    "about:blank",
  ],
  { stdio: "ignore" },
);

let client = null;
try {
  const wsUrl = await waitForDevTools(port);
  client = await connectCDP(wsUrl);

  await client.send("Page.enable");
  await client.send("Runtime.enable");
  await client.send("Network.enable");

  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  console.log(`Navigation vers ${TARGET_URL}...`);
  const loaded = client.onceEvent("Page.loadEventFired", 20000);
  await client.send("Page.navigate", { url: TARGET_URL });
  await loaded;
  await delay(3500);

  // Accepter la bannière cookies et déclencher toutes les animations scroll/whileInView
  const metaRes = await client.send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      const acceptBtn = Array.from(document.querySelectorAll("button"))
        .find(b => /accepter|tout accepter|accept/i.test((b.textContent || "").trim()));
      if (acceptBtn) {
        acceptBtn.click();
        await sleep(500);
      }
      const h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      for (let y = 0; y <= h; y += 360) {
        window.scrollTo({ top: y, behavior: "instant" });
        await sleep(220);
      }
      await sleep(500);
      window.scrollTo({ top: 0, behavior: "instant" });
      await sleep(700);
      const headings = Array.from(document.querySelectorAll("h1, h2, h3"))
        .map(el => ({
          text: (el.textContent || "").trim().replace(/\\s+/g, " "),
          top: Math.round(el.getBoundingClientRect().top + window.scrollY)
        }))
        .filter(x => x.text.length > 1 && x.text.length < 90);
      const proj = headings.find(x => /project|projet|réalisat|work|portfolio/i.test(x.text));
      const fullH = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      const bodyLen = (document.body.innerText || "").trim().length;
      return {
        title: document.title || "",
        fullHeight: fullH,
        projectY: proj ? Math.max(0, proj.top - 70) : Math.min(1100, Math.max(0, fullH - 900)),
        headings: headings.slice(0, 12).map(h => h.text),
        bodyLen
      };
    })()`,
  });

  const info = metaRes.result.value;
  console.log("Infos DOM détectées :", JSON.stringify(info, null, 2));

  if (!info || info.bodyLen < 20) {
    throw new Error("La page portfolio semble vide ou bloquée (bodyLen=" + info?.bodyLen + ")");
  }

  // 1. Desktop Hero (1440x900 @ 2x)
  const heroShot = await client.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(path.join(OUT_DIR, "portfolio-desktop-hero.png"), Buffer.from(heroShot.data, "base64"));
  console.log("Capture OK : portfolio-desktop-hero.png");

  // 2. Desktop Projects section (1440x900 @ 2x)
  await client.send("Runtime.evaluate", {
    awaitPromise: true,
    expression: `(async () => {
      window.scrollTo({ top: ${info.projectY}, behavior: "instant" });
      await new Promise(r => setTimeout(r, 750));
    })()`,
  });
  const projShot = await client.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(path.join(OUT_DIR, "portfolio-desktop-projects.png"), Buffer.from(projShot.data, "base64"));
  console.log("Capture OK : portfolio-desktop-projects.png");

  // 3. Desktop Full Page (1440 x <=3600 @ 1x for crisp fast Remotion scrolling)
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await client.send("Runtime.evaluate", {
    awaitPromise: true,
    expression: `(async () => {
      window.scrollTo({ top: 0, behavior: "instant" });
      await new Promise(r => setTimeout(r, 450));
    })()`,
  });
  const desktopClipH = Math.min(4600, Math.max(900, info.fullHeight));
  const fullShot = await client.send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: 1440, height: desktopClipH, scale: 1 },
  });
  writeFileSync(path.join(OUT_DIR, "portfolio-desktop-full.png"), Buffer.from(fullShot.data, "base64"));
  console.log(`Capture OK : portfolio-desktop-full.png (1440x${desktopClipH})`);

  // 4. Mobile Full Page (390 x <=2400 @ 2x)
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  const mobMeta = await client.send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      const h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      for (let y = 0; y <= h; y += 360) {
        window.scrollTo({ top: y, behavior: "instant" });
        await sleep(220);
      }
      await sleep(400);
      window.scrollTo({ top: 0, behavior: "instant" });
      await sleep(600);
      return { fullHeight: Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) };
    })()`,
  });
  const mobH = Math.min(2400, Math.max(844, mobMeta.result.value.fullHeight));
  const mobShot = await client.send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: 390, height: mobH, scale: 1 },
  });
  writeFileSync(path.join(OUT_DIR, "portfolio-mobile-full.png"), Buffer.from(mobShot.data, "base64"));
  console.log(`Capture OK : portfolio-mobile-full.png (390x${mobH} @2x)`);

  const manifest = `// Généré automatiquement par outils/capture-portfolio.mjs
export const PORTFOLIO_CAPTURED = true;

export const PORTFOLIO_INFO = {
  url: ${JSON.stringify(TARGET_URL)},
  title: ${JSON.stringify(info.title)},
  headings: ${JSON.stringify(info.headings)},
  desktopFullWidth: 1440,
  desktopFullHeight: ${desktopClipH},
  mobileFullWidth: 390,
  mobileFullHeight: ${mobH},
} as const;
`;
  writeFileSync(MANIFEST_PATH, manifest);
  console.log("Manifest écrit :", MANIFEST_PATH);
} finally {
  if (client) {
    try {
      client.close();
    } catch {
      // ignore
    }
  }
  try {
    chrome.kill("SIGKILL");
  } catch {
    // ignore
  }
  await delay(400);
  try {
    rmSync(userDataDir, { recursive: true, force: true });
  } catch {
    // ignore
  }
}
