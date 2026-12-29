const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("core game starts without parser-blocking 3D engine downloads", () => {
  const html = read("index.html");
  assert.match(html, /<script src="\.\/game\.js" defer><\/script>/);
  assert.match(html, /window\.loadHarvestWorld3D=function\(\)/);
  assert.doesNotMatch(html, /<script src="\.\/vendor\/babylon(?:js\.loaders\.min)?\.js"/);
  assert.doesNotMatch(html, /<script src="\.\/harvest-world-3d\.js"/);
  assert.doesNotMatch(html, /preloadHarvestWorld3D|requestIdleCallback\(warm/);
});

test("level-map 3D scene loads on demand while the game remains available", () => {
  const game = read("game.js");
  const mapStart = game.indexOf("function showLevelMap");
  const mapEnd = game.indexOf('boardEl.addEventListener("pointerdown"', mapStart);
  const mapCode = game.slice(mapStart, mapEnd);
  assert.ok(mapStart >= 0 && mapEnd > mapStart);
  assert.match(mapCode, /window\.loadHarvestWorld3D\(\)\.then/);
  assert.match(mapCode, /3D journey unavailable · your harvest is ready/);
  assert.match(game, /pointerMoveFrame=window\.requestAnimationFrame/);
  assert.match(game, /cancelAnimationFrame\(pointerMoveFrame\)/);
  assert.match(game, /Math\.max\(delay,90\)\+10/);
});

test("connection trail overlays tiles so the path cannot be hidden beneath crops", () => {
  const css = read("styles.css");
  const trail = css.match(/\.connection-trail\{[^}]*\}/);
  assert.ok(trail, "connection trail CSS exists");
  assert.match(trail[0], /z-index:4/);
  assert.match(css, /\.connection-line\{[^}]*stroke-width:6/);
  assert.match(css, /\.crop-tile\{z-index:2\}/);
});

test("browser and Android WebView receive identical performance and trail fixes", () => {
  for (const [web, android] of [
    ["index.html", "android/app/src/main/assets/index.html"],
    ["styles.css", "android/app/src/main/assets/styles.css"],
    ["sw.js", "android/app/src/main/assets/sw.js"]
  ]) assert.equal(read(web), read(android), web + " must match " + android);
  assert.equal(read("game.js"), read("android/app/src/main/assets/game.js"));
});

test("optional 3D assets are runtime cached, not required for service-worker installation", () => {
  const sw = read("sw.js");
  const appShell = sw.slice(sw.indexOf("const APP_SHELL"), sw.indexOf("self.addEventListener"));
  for (const optional of ["vendor/babylon.js", "vendor/babylonjs.loaders.min.js", "harvest-world-3d.js", "harvest-world-terrain.glb", "harvest-world-farmstead.glb", "harvest-world-settlement.glb"]) {
    assert.ok(!appShell.includes(optional), optional + " must not block shell installation");
  }
  assert.match(sw, /maize-crush-shell-v33/);
  assert.match(sw, /cache\.put\(request, response\.clone\(\)\)/);
});


test("3D rendering is resumed only while the Harvest Trail dialog is open", () => {
  const game = read("game.js");
  const world = read("harvest-world-3d.js");
  assert.match(game, /window\.HarvestWorld3D\.resume\(\)/);
  assert.match(game, /map\.addEventListener\("close",\(\)=>\{if\(window\.HarvestWorld3D\)window\.HarvestWorld3D\.pause\(\)\}\)/);
  assert.match(world, /function setRenderLoop\(shouldRun\)/);
  assert.match(world, /document\.hidden/);
});


test("optional 3D scripts download concurrently but execute in dependency order", () => {
  const html = read("index.html");
  const loaderStart = html.indexOf("window.loadHarvestWorld3D=function()");
  const loaderEnd = html.indexOf("};window.addEventListener(\"load\"", loaderStart);
  const loader = html.slice(loaderStart, loaderEnd);
  assert.match(loader, /script\.async=false/);
  assert.match(loader, /Promise\.all\(sources\.map\(load\)\)/);
  assert.doesNotMatch(loader, /sources\.reduce\(\(promise,src\)=>promise\.then\(\(\)=>load\(src\)\)/);
  assert.ok(loader.indexOf("./vendor/babylon.js") < loader.indexOf("./vendor/babylonjs.loaders.min.js"));
  assert.ok(loader.indexOf("./vendor/babylonjs.loaders.min.js") < loader.indexOf("./harvest-world-3d.js"));
  assert.equal(read("index.html"), read("android/app/src/main/assets/index.html"));
});


test("browser visual QA records cold Harvest Trail readiness and asset transfer metrics", () => {
  const qa = read("tests/browser-visual-qa.js");
  assert.match(qa, /window\.__maizeCrushQaDocumentStart = performance\.now\(\)/);
  assert.match(qa, /pageToTrailReadyMs: Math\.round\(performance\.now\(\) - window\.__maizeCrushQaDocumentStart\)/);
  assert.match(qa, /worldLoadMetrics: window\.HarvestWorld3D\?\.loadMetrics \|\| null/);
  assert.match(qa, /worldLoadMetrics\.terrainReadyMs <= 0/);
  assert.match(qa, /worldLoadMetrics\.assetsReadyMs < trailLoadMetrics\.worldLoadMetrics\.terrainReadyMs/);
  assert.match(qa, /totalTransferBytes: resources\.reduce/);
  assert.match(qa, /totalDecodedBytes: resources\.reduce/);
  assert.match(qa, /trailLoadMetrics, \.\.\.dimensions/);
});


test("startup loading screen waits for both core game initialization and page load",()=>{const html=read("index.html"),androidHtml=read("android/app/src/main/assets/index.html"),game=read("game.js"),androidGame=read("android/app/src/main/assets/game.js"),css=read("styles.css"),androidCss=read("android/app/src/main/assets/styles.css");assert.match(html,/id="startup-loading"/);assert.match(html,/id="startup-progress-fill"/);assert.match(html,/maizecrush:ready/);assert.match(html,/if\(pageLoaded\)finishStartup\(\)/);assert.match(game,/dispatchEvent\(new Event\("maizecrush:ready"\)\)/);assert.match(css,/\.startup-loading-done/);assert.equal(html,androidHtml,"browser and Android loading screens must match");assert.equal(game,androidGame,"browser and Android readiness signals must match");assert.equal(css,androidCss,"browser and Android loading styles must match")});
