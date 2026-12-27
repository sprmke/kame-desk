import fs from "node:fs";
import { createRequire } from "node:module";

const [cdpPort, outFile, readyFile, webPackage] = process.argv.slice(2);
const { chromium } = createRequire(webPackage)("@playwright/test");

const record = (entry) =>
  fs.appendFileSync(
    outFile,
    `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`,
  );

const watch = (page) => {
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
fs.writeFileSync(readyFile, `${process.pid}\n`);
