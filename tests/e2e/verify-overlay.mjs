import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { WebSocketServer } from "ws";

const DIST_DIR = path.resolve("dist");
const SHOT_DIR = path.resolve("tests/e2e/screenshots");
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      const filePath = path.join(DIST_DIR, reqPath === "/" ? "index.html" : reqPath);
      const target =
        fs.existsSync(filePath) && fs.statSync(filePath).isFile()
          ? filePath
          : path.join(DIST_DIR, "index.html");
      const ext = path.extname(target);
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function startMockBackendWs() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      res.writeHead(200, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      });
      res.end(JSON.stringify(makePayload(1, 0, 0, [])));
    });
    const wss = new WebSocketServer({ server, path: "/v1/overlay/matches/55/live" });
    const clients = new Set();
    wss.on("connection", (ws) => {
      clients.add(ws);
      ws.on("close", () => clients.delete(ws));
      ws.send(JSON.stringify({ type: "init", ...makePayload(1, 12, 3, []) }));
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({
        server,
        wss,
        port: addr.port,
        broadcast(match) {
          const msg = JSON.stringify({ type: "match", match });
          for (const ws of clients) {
            if (ws.readyState === 1) ws.send(msg);
          }
        },
      });
    });
  });
}

function makePayload(rev, runs, balls, triggers) {
  const inn = {
    team: 1,
    field: 2,
    target: 0,
    superOver: false,
    started: true,
    runs,
    balls,
    wickets: 0,
    extras: 0,
    freeHit: false,
    striker: 10,
    partner: 11,
    bowler: 20,
    bat: {
      10: { runs, balls, fours: triggers.some((t) => t.type === "FOUR") ? 1 : 0, sixes: 0 },
      11: { runs: 0, balls: 0, fours: 0, sixes: 0 },
    },
    bowl: { 20: { runs, balls, wickets: 0 } },
    recent: balls > 0 ? [{ total: runs > 12 ? 4 : 1, batRuns: runs > 12 ? 4 : 1, balls }] : [],
  };
  return {
    match: {
      id: 55,
      cup: 7,
      stage: "league",
      a: 1,
      b: 2,
      time: null,
      venue: "Wankhede",
      video: null,
      status: "live",
      revision: rev,
      state: { toss: { type: "toss", winner: 1, choice: "bat" }, innings: [inn] },
      overlay: {
        team: 1,
        teamName: "Lions",
        bowlingTeamName: "Tigers",
        runs,
        wickets: 0,
        overs: `${Math.floor(balls / 6)}.${balls % 6}`,
        runRate: balls ? (runs * 6) / balls : 0,
        requiredRate: null,
        event: inn.recent.at(-1) || null,
        triggers,
        freeHit: false,
        striker: 10,
        strikerName: "Aarav Sharma",
        partner: 11,
        partnerName: "Rohan Verma",
        bowler: 20,
        bowlerName: "Vikram Rao",
        target: 0,
        superOver: false,
      },
    },
    meta: {
      cup: {
        id: 7,
        name: "Live WS Cup",
        venue: "Wankhede",
        logo: null,
        overs: 6,
        size: 6,
        format: "top4",
        ballType: "tennis",
        pointsPerWin: 2,
      },
      teams: [
        { id: 1, name: "Lions", icon: "" },
        { id: 2, name: "Tigers", icon: "" },
      ],
      players: [
        { id: 10, team: 1, name: "Aarav Sharma", role: "captain" },
        { id: 11, team: 1, name: "Rohan Verma", role: "vice" },
        { id: 20, team: 2, name: "Vikram Rao", role: "captain" },
      ],
      standings: [],
    },
  };
}

const VIEWPORTS = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "1280x720", width: 1280, height: 720 },
  { name: "2560x1080", width: 2560, height: 1080 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "844x390", width: 844, height: 390 },
  { name: "390x844", width: 390, height: 844 },
  { name: "640x360", width: 640, height: 360 },
];

const SCENARIOS = [
  { key: "live", path: "/demo-overlay?stage=live&bg=demo&weather=0" },
  { key: "live-four", path: "/demo-overlay?stage=live&bg=demo&weather=0&banner=FOUR&popup=BOUNDARY_BREAKDOWN" },
  { key: "live-six", path: "/demo-overlay?stage=live&bg=demo&weather=0&banner=SIX" },
  { key: "live-wicket", path: "/demo-overlay?stage=live&bg=demo&weather=0&banner=WICKET&popup=FALL_OF_WICKETS" },
  { key: "live-over", path: "/demo-overlay?stage=live&bg=demo&weather=0&popup=OVER_COMPLETE" },
  { key: "live-longnames", path: "/demo-overlay?stage=live&bg=demo&weather=0&long=1&banner=FOUR" },
  { key: "prematch", path: "/demo-overlay?stage=prematch&bg=demo&weather=0" },
  { key: "break-card", path: "/demo-overlay?stage=break&bg=demo&weather=0&slide=0" },
  { key: "break-flow", path: "/demo-overlay?stage=break&bg=demo&weather=0&slide=2" },
  { key: "postmatch-awards", path: "/demo-overlay?stage=postmatch&bg=demo&weather=0&slide=0" },
  { key: "postmatch-spotlight", path: "/demo-overlay?stage=postmatch&bg=demo&weather=0&slide=3" },
];

async function main() {
  const staticSrv = await startStaticServer();
  const wsSrv = await startMockBackendWs();
  const baseUrl = `http://127.0.0.1:${staticSrv.port}`;
  const mockApi = `http://127.0.0.1:${wsSrv.port}`;
  const mockWs = `ws://127.0.0.1:${wsSrv.port}`;

  const browser = await chromium.launch({
    executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-gpu-sandbox"],
  });

  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`PAGEERROR: ${e.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`CONSOLE_ERROR: ${msg.text()}`);
    });

    // 1. Check all 7 viewports on live overlay
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${baseUrl}/demo-overlay?stage=live&bg=demo&weather=0&banner=FOUR&popup=BOUNDARY_BREAKDOWN`, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForSelector('[data-testid="overlay-stage"]');
      await page.waitForTimeout(200);

      const metrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const stage = document.querySelector('[data-testid="overlay-stage"]').getBoundingClientRect();
        return {
          scrollW: doc.scrollWidth,
          clientW: doc.clientWidth,
          scrollH: doc.scrollHeight,
          clientH: doc.clientHeight,
          stageLeft: stage.left,
          stageTop: stage.top,
          stageRight: stage.right,
          stageBottom: stage.bottom,
          vw: window.innerWidth,
          vh: window.innerHeight,
        };
      });

      assert.ok(metrics.scrollW <= metrics.clientW + 1, `${vp.name} horizontal overflow: ${metrics.scrollW} > ${metrics.clientW}`);
      assert.ok(metrics.scrollH <= metrics.clientH + 1, `${vp.name} vertical overflow: ${metrics.scrollH} > ${metrics.clientH}`);
      assert.ok(metrics.stageLeft >= -1, `${vp.name} stage clipped left: ${metrics.stageLeft}`);
      assert.ok(metrics.stageTop >= -1, `${vp.name} stage clipped top: ${metrics.stageTop}`);
      assert.ok(metrics.stageRight <= metrics.vw + 1, `${vp.name} stage clipped right: ${metrics.stageRight} > ${metrics.vw}`);
      assert.ok(metrics.stageBottom <= metrics.vh + 1, `${vp.name} stage clipped bottom: ${metrics.stageBottom} > ${metrics.vh}`);

      if (["1920x1080", "1280x720", "390x844", "844x390", "2560x1080"].includes(vp.name)) {
        await page.screenshot({ path: path.join(SHOT_DIR, `vp-${vp.name}.png`) });
      }
      console.log(`PASS viewport ${vp.name}: stage=${Math.round(metrics.stageRight - metrics.stageLeft)}x${Math.round(metrics.stageBottom - metrics.stageTop)}`);
    }

    // 2. Capture & assert every broadcast phase / banner / long-name stress test at 1280x720
    await page.setViewportSize({ width: 1280, height: 720 });
    for (const sc of SCENARIOS) {
      await page.goto(`${baseUrl}${sc.path}`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector('[data-testid="overlay-stage"]');
      await page.waitForTimeout(220);

      // Verify zero internal text box bleeding past stage canvas
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        return { sw: doc.scrollWidth, cw: doc.clientWidth, sh: doc.scrollHeight, ch: doc.clientHeight };
      });
      assert.ok(overflow.sw <= overflow.cw + 1 && overflow.sh <= overflow.ch + 1, `overflow on ${sc.key}`);

      if (
        [
          "live-four",
          "live-wicket",
          "live-longnames",
          "prematch",
          "break-card",
          "break-flow",
          "postmatch-awards",
          "postmatch-spotlight",
        ].includes(sc.key)
      ) {
        await page.screenshot({ path: path.join(SHOT_DIR, `scene-${sc.key}.png`) });
      }
      console.log(`PASS scene ${sc.key}`);
    }

    // 3. Studio screenshot
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".studio-shell");
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(SHOT_DIR, "studio.png") });
    console.log("PASS studio page");

    // 4. End-to-end live WebSocket sync test (init -> live FOUR -> UNDO rollback)
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(
      `${baseUrl}/overlay/55?api=${encodeURIComponent(mockApi)}&ws=${encodeURIComponent(mockWs)}&bg=demo&weather=0`,
      { waitUntil: "domcontentloaded" },
    );
    await page.waitForSelector('[data-testid="score-readout"]');
    assert.equal(await page.textContent('[data-testid="score-readout"]'), "12/0");
    // No celebration banner on initial init frame
    assert.equal(await page.locator('[data-testid="event-banner"]').count(), 0);

    // Push FOUR
    wsSrv.broadcast(makePayload(2, 16, 4, [{ type: "FOUR", runs: 4 }]).match);
    await page.waitForFunction(
      () => document.querySelector('[data-testid="score-readout"]')?.textContent === "16/0",
    );
    await page.waitForSelector('[data-testid="event-banner"][data-banner-kind="FOUR"]');
    console.log("PASS live WS FOUR update + banner");

    // Push UNDO
    wsSrv.broadcast(makePayload(3, 12, 3, []).match);
    await page.waitForFunction(
      () => document.querySelector('[data-testid="score-readout"]')?.textContent === "12/0",
    );
    await page.waitForSelector('[data-testid="event-banner"][data-banner-kind="UNDO"]');
    console.log("PASS live WS UNDO rollback + toast");

    assert.equal(errors.length, 0, `Browser errors found:\n${errors.join("\n")}`);
    console.log("\nALL E2E CHECKS PASSED WITH ZERO ERRORS!");
  } finally {
    await browser.close();
    wsSrv.wss.close();
    wsSrv.server.close();
    staticSrv.server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
