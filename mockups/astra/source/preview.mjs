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
const names = process.argv.slice(2);
try {
  await Promise.all(
    (names.length ? names : ["1-relay", "2-folio"]).flatMap((name) =>
      [1440, 390].map(async (width) => {
        const mobile = width === 390;
        const root = resolve(import.meta.dirname, "..", name);
        const p = await b.newPage({
          recordVideo: mobile ? undefined : { dir: "/tmp/astra-video", size: { width: 1440, height: 900 } },
          viewport: { width, height: mobile ? 844 : 900 },
          offline: true,
          reducedMotion: mobile ? "reduce" : "no-preference",
        });
        p.setDefaultTimeout(3500);
        const report = (...args) => console.log(name, width, ...args);
        const entrances = () =>
          p.evaluate(() =>
            document
              .getAnimations()
              .map((a) => a.animationName)
              .filter((key) => ["trace", "etch", "seat", "drop-load"].includes(key)),
          );
        const checkSettled = async (step) => {
          await p.waitForTimeout(90);
          const active = await entrances();
          report(step, active.length, "entrance animations");
          assert.equal(active.length, 0, step);
        };
        p.on("pageerror", (e) => report(e.message));
        p.on("console", (m) => {
          if (["warning", "error"].includes(m.type())) report(m.text().slice(0, 250));
        });
        p.on("request", (r) => {
          if (!/^(file:|data:)/.test(r.url())) report("external request", r.url());
        });
        await p.goto(pathToFileURL(root + ".html").href);
        const initial = await entrances();
        if (mobile) assert.equal(initial.length, 0);
        else {
          for (const key of name === "1-relay" ? ["trace", "etch"] : ["seat", "drop-load"]) {
            const count = initial.filter((entry) => entry === key).length;
            report("load", key, count);
            assert.ok(count > 0, key);
          }
        }
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(1700);
        const tmp = "/tmp/astra-" + name + width;
        await p.screenshot({ path: mobile ? tmp + ".png" : root + ".png" });
        if (mobile) await p.screenshot({ path: tmp + "full.png", fullPage: true });
        if (!mobile) {
          await p.setViewportSize({ width: 1300, height: 820 });
          await checkSettled("resize");
          if (name === "1-relay") {
            await p.getByRole("button", { name: "Zoom in" }).click();
            await p.waitForTimeout(250);
            await p.getByRole("button", { name: "Fit", exact: true }).click();
            await checkSettled("refit");
          }
          await p.setViewportSize({ width, height: 900 });
          await checkSettled("restore");
        }
        report(
          await p.evaluate(() => [
            document.body.scrollWidth,
            document.querySelector("#kit")?.offsetTop,
            Array.from(document.fonts, (f) => f.family + " " + f.status),
            [...document.querySelectorAll("*")]
              .filter(
                (el) =>
                  el instanceof HTMLElement &&
                  el.clientWidth &&
                  el.scrollWidth > el.clientWidth + 3 &&
                  !el.closest(".sr-only,[data-part=content],.map,.relative.inline-flex.shrink-0"),
              )
              .map((e) => [e.tagName, e.className])
              .slice(0, 6),
          ]),
        );
        await p.getByRole("link", { name: "Kit sheet" }).click();
        await p.waitForTimeout(250);
        await p.screenshot({ path: tmp + "kit.png" });
        await p.getByRole("button", { name: "Add backup" }).click();
        await p.getByRole("dialog").waitFor();
        await p.screenshot({ path: tmp + "dialog.png" });
        await p.getByText("Confirm", { exact: true }).click();
        await p.getByRole("cell", { name: "Winter walks" }).waitFor();
        await p.locator(".brand").click();
        if (name === "1-relay") {
          await p.locator('[data-select="318"]>rect').first().click({ force: true });
          await p.getByRole("dialog").waitFor();
          await p.keyboard.press("Escape");
          await p.getByText("New order", { exact: true }).click();
          await p.getByPlaceholder("Describe a change").fill("Verify desktop flow");
          await p.getByText("Queue order").click();
          await p.getByText("Verify desktop flow").waitFor();
          await p.getByText("Publish release notes").click();
          await p.getByText("Approve notes").click();
          await p.getByText("25", { exact: true }).first().waitFor();
        } else {
          await p.getByText("Review release", { exact: true }).click();
          await p.getByText("Approve release", { exact: true }).click();
          await p.getByText("Release approved", { exact: true }).first().waitFor();
        }
        await checkSettled("re-render");
        report("interactions passed");
        const video = p.video();
        await p.close();
        if (video) {
          await video.saveAs(tmp + ".webm");
          await video.delete();
        }
      }),
    ),
  );
} finally {
  await b.close();
}
