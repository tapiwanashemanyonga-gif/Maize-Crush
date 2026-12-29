const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("the browser registers one authoritative offline service worker", () => {
  const html = read("index.html");
  const game = read("game.js");
  assert.match(html, /navigator\.serviceWorker\.register\("\.\/sw\.js"\)/);
  assert.doesNotMatch(game, /navigator\.serviceWorker\.register\("\.\/service-worker\.js"\)/);
  assert.equal(fs.existsSync(path.join(root, "service-worker.js")), false);
});

test("offline worker uses a new cache version and retires the legacy cache", () => {
  const worker = read("sw.js");
  assert.match(worker, /CACHE_NAME = "maize-crush-shell-v33"/);
  assert.match(worker, /key.startsWith\("maize-crush-shell-"\) && key !== CACHE_NAME/);
  assert.ok(!worker.includes('"./assets/harvest-world-settlement.glb"'), "large optional 3D models must not block offline shell installation");
  assert.match(worker, /key === "maize-crush-shell-v16"/);
  assert.match(worker, /key === "maize-crush-v2"/);
  assert.match(worker, /const cached = await caches\.match\(request\)/);
  assert.match(worker, /request\.mode === "navigate"/);
});

test("original Zimbabwe harvest crop artwork contains all six accessible sprite symbols", () => {
  const artwork = read("crop-art.svg");
  for (const crop of ["maize", "tomato", "groundnut", "banana", "orange", "sweetpotato"]) {
    assert.match(artwork, new RegExp('<symbol id="crop-' + crop + '"'));
  }
  const game = read("game.js");
  assert.ok(game.includes('document.getElementById("crop-"+crop.id)'));
  assert.ok(game.includes('use.setAttribute("href","#crop-"+crop.id)'));
  assert.ok(game.includes('use.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href","#crop-"+crop.id)'));
  assert.ok(game.includes("tile.textContent=crop.emoji"));
  assert.doesNotMatch(game, /node\.cloneNode\(true\)/, "crop path geometry must be reused through SVG use references");
  assert.match(game, /const use=document\.createElementNS\(svgNS,"use"\)/);
  const html = read("index.html");
  for (const crop of ["maize", "tomato", "groundnut", "banana", "orange", "sweetpotato"]) {
    assert.ok(html.includes('<symbol id="crop-' + crop + '"'), "inline browser sprite missing: " + crop);
  }
  assert.ok(read("sw.js").includes('"./crop-art.svg"'));
  assert.ok(read("sw.js").includes('"./assets/harvest-world.svg"'));
  assert.ok(read("index.html").includes('"./vendor/babylon.js"'), "Babylon must be loaded on demand from the level-map loader");
  assert.match(read("assets/harvest-world.svg"), /Zimbabwean countryside/);
});

test("browser and Android WebView gameplay and worker assets are byte-identical", () => {
  for (const [browser, android] of [
    ["game.js", "android/app/src/main/assets/game.js"],
    ["sw.js", "android/app/src/main/assets/sw.js"],
    ["styles.css", "android/app/src/main/assets/styles.css"],
    ["index.html", "android/app/src/main/assets/index.html"],
    ["manifest.webmanifest", "android/app/src/main/assets/manifest.webmanifest"],
    ["icon.svg", "android/app/src/main/assets/icon.svg"],
    ["crop-art.svg", "android/app/src/main/assets/crop-art.svg"],
    ["assets/harvest-world.svg", "android/app/src/main/assets/assets/harvest-world.svg"],
    ["privacy-policy.html", "android/app/src/main/assets/privacy-policy.html"]
  ]) {
    assert.equal(read(browser), read(android), browser + " must match " + android);
  }
});
