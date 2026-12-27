// Opens the finished file offline, walks each flow on its own page, and saves the 1440x900 PNG.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
const local = resolve(
  homedir(),
  "Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell",
);
const b = await chromium.launch({ executablePath: existsSync(chromium.executablePath()) ? undefined : local });
const file = resolve(import.meta.dirname, "../3-relay-stacks");
const running = (p) =>
  p.evaluate(
    () => document.getAnimations().filter((a) => ["trace", "etch", "drop-load"].includes(a.animationName)).length,
  );
const flows = {
  async home(p, shot, wide) {
    if (wide) await p.screenshot({ path: file + ".png" });
    await shot("home");
    const size = await p.evaluate(() => [document.body.scrollWidth, innerWidth]);
    assert.equal(...size);
    if (!wide) return;
    await p.setViewportSize({ width: 1300, height: 820 });
    await p.waitForTimeout(150);
    assert.equal(await running(p), 0, "resize replays the entrance");
    await p.locator('.crate[data-select="414"] text').click();
    assert.equal(await p.locator(".proof h1").innerText(), "Show upload progress");
  },
  async proof(p, shot) {
    await p.getByRole("button", { name: "See the proof" }).click();
    await p.waitForTimeout(300);
    await shot("proof");
    await p.getByRole("button", { name: "Mark ready for review" }).click();
    await p.locator('.stack-list [data-pr="409"][data-phase="review"]').waitFor();
    await p.locator('[data-pr="411"]').click();
    await p.waitForTimeout(300);
    await shot("question");
    await p.getByRole("button", { name: "Delete after 30 days" }).click();
    await p.locator('.singles [data-pr="411"][data-phase="building"]').waitFor();
  },
  async feedback(p, shot) {
    await p.getByRole("button", { name: "Play review feedback" }).click();
    for (const id of [412, 413, 414, 415]) await p.locator(`[data-pr="${id}"][data-phase="updating"]`).waitFor();
    await shot("updating");
    assert.equal(await running(p), 0, "an update replays the entrance");
    await p.getByRole("button", { name: "Reset demo" }).waitFor({ timeout: 12000 });
    await p.waitForTimeout(300);
    await shot("ping");
    assert.match(await p.title(), /^\(4\)/);
    await p.locator('[data-pr="412"]').click();
    await p.waitForTimeout(300);
    await shot("feedback");
    await p.keyboard.press("Escape");
    assert.equal(await p.locator(".proof").count(), 0);
    await p.getByRole("button", { name: "Reset demo" }).click();
    await p.locator('[data-pr="414"][data-phase="verifying"]').waitFor();
  },
};
try {
  await Promise.all(
    [1440, 390].flatMap((width) =>
      Object.entries(flows).map(async ([name, flow]) => {
        const wide = width > 500;
        const p = await b.newPage({ viewport: { width, height: wide ? 900 : 844 }, offline: true });
        p.setDefaultTimeout(5000);
        const problems = [];
        p.on("pageerror", (e) => problems.push(e.message));
        p.on("console", (m) => ["warning", "error"].includes(m.type()) && problems.push(m.text()));
        await p.goto(pathToFileURL(file + ".html").href);
        await p.waitForTimeout(1900);
        await flow(p, (n) => p.screenshot({ path: `/tmp/stacks-${width}-${n}.png`, fullPage: false }), wide);
        assert.deepEqual(problems, []);
        console.log(width, name, "passed");
      }),
    ),
  );
} finally {
  await b.close();
}
