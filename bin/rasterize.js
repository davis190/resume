"use strict";
// Render an HTML file to an A4 PDF with headless Chrome.
// Usage: node bin/rasterize.js <input.html> <output.pdf> [zoom]
const path = require("path");
const puppeteer = require("puppeteer");

async function main() {
  const [input, output, zoom = "1"] = process.argv.slice(2);
  if (!input || !output) {
    console.error("Usage: node bin/rasterize.js <input.html> <output.pdf> [zoom]");
    process.exit(1);
  }

  const browser = await puppeteer.launch({
    // CodeBuild runs as root in a container, where Chrome's sandbox is unavailable.
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 600 });
    await page.goto("file://" + path.resolve(input), { waitUntil: "networkidle0" });
    await page.evaluate((z) => {
      document.body.style.zoom = z;
    }, zoom);
    await page.pdf({
      path: output,
      format: "A4",
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
      printBackground: true,
    });
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
