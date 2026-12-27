import fs from "node:fs";
import { createRequire } from "node:module";
import { requestTracker, writeInflight } from "./control.mjs";

const [cdpPort, outFile, readyFile, inflightFile, webPackage] =
  process.argv.slice(2);
const { chromium } = createRequire(webPackage)("@playwright/test");

const record = (entry) =>
  fs.appendFileSync(
    outFile,
    `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`,
  );

const trackers = new Set();
const saveInflight = () =>
  writeInflight(
    inflightFile,
    [...trackers].flatMap((tracker) => tracker.entries()),
  );

const watch = (page) => {
  const tracker = requestTracker(saveInflight);
  trackers.add(tracker);
  page.on("close", () => {
    trackers.delete(tracker);
    saveInflight();
  });
  page.on("request", (request) =>
    tracker.request(request, request.url(), request.resourceType()),
  );
  page.on("response", (response) => {
    const request = response.request();
    tracker.response(request, {
      navigation:
        request.isNavigationRequest() && request.frame() === page.mainFrame(),
      contentType: response.headers()["content-type"] ?? "",
    });
  });
  page.on("requestfinished", (request) => tracker.done(request));
  page.on("requestfailed", (request) => tracker.done(request));
  page.on("console", (message) => {
    if (message.type() === "error")
      record({ type: "console", text: message.text(), page: page.url() });
  });
  page.on("pageerror", (error) =>
    record({ type: "pageerror", text: error.message, page: page.url() }),
  );
  page.on("response", (response) => {
    if (response.status() >= 500)
      record({ type: "http", status: response.status(), url: response.url() });
  });
  page.on("requestfailed", (request) => {
    const failure = request.failure().errorText;
    if (failure !== "net::ERR_ABORTED")
      record({ type: "requestfailed", failure, url: request.url() });
  });
};

const browser = await chromium.connectOverCDP(`http://127.0.0.1:${cdpPort}`);
browser.on("disconnected", () => process.exit(0));
for (const context of browser.contexts()) {
  context.pages().forEach(watch);
  context.on("page", watch);
}
saveInflight();
fs.writeFileSync(readyFile, `${process.pid}\n`);
