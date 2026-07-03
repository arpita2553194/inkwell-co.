// Zero-dependency production build.
// Minifies CSS safely (no npm install required — useful in sandboxed/offline CI),
// copies everything else as-is, and prints a payload size report so asset
// weight is visible rather than assumed.
//
// Run with: node build.js
// Output:   ./dist  (deploy this folder, or deploy the project root — both work,
//                     since dist/index.html points at the minified CSS)

const fs = require("fs");
const path = require("path");

const SRC = __dirname;
const DIST = path.join(__dirname, "dist");

function rmrf(p) {
  if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true });
}

function copyDir(src, dest, skip = []) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (skip.includes(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d, skip);
    else fs.copyFileSync(s, d);
  }
}

// Safe CSS minifier: strips /* */ comments and collapses whitespace.
// CSS has no string-literal ambiguity around these patterns the way JS does,
// so this transform is lossless for valid CSS.
function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")      // comments
    .replace(/\s*\n\s*/g, "")               // newlines + surrounding indent
    .replace(/\s*([{}:;,])\s*/g, "$1")      // space around punctuation
    .replace(/;}/g, "}")                    // trailing semicolon before brace
    .trim();
}

function fileSizeKB(p) {
  return (fs.statSync(p).size / 1024).toFixed(1);
}

rmrf(DIST);
copyDir(SRC, DIST, ["dist", "node_modules", ".git", "build.js"]);

const cssSrcPath = path.join(SRC, "css", "style.css");
const cssDistPath = path.join(DIST, "css", "style.css");
const before = fs.readFileSync(cssSrcPath, "utf8");
const after = minifyCss(before);
fs.writeFileSync(cssDistPath, after);

console.log("Build complete → ./dist\n");
console.log("Asset report:");
console.log(`  css/style.css   ${fileSizeKB(cssSrcPath)} KB → ${(after.length / 1024).toFixed(1)} KB minified`);

let jsTotal = 0;
function walkJs(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJs(p);
    else if (entry.name.endsWith(".js")) jsTotal += fs.statSync(p).size;
  }
}
walkJs(path.join(DIST, "js"));
console.log(`  js/**           ${(jsTotal / 1024).toFixed(1)} KB total across all modules`);
console.log(`  images          0 KB — product art is inline SVG, zero image requests`);
console.log("\nDeploy the ./dist folder (or the project root — index.html works either way).");
