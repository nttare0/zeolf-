/**
 * Headless smoke test for the production client bundle.
 *
 * Renders dist/public/assets/index-*.js inside jsdom with a stubbed fetch and
 * asserts that React actually mounted something. This catches the classic
 * "blank page" failures (unresolved bare imports, module-level crashes).
 *
 * Usage: npm run build && npm run smoke
 */
import { JSDOM } from "jsdom";
import fs from "fs";
import path from "path";
import os from "os";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist/public");
const assetsDir = path.join(distDir, "assets");

if (!fs.existsSync(path.join(distDir, "index.html"))) {
  console.error("dist/public/index.html not found. Run `npm run build` first.");
  process.exit(1);
}

// Node treats .js in this package as CommonJS, so copy the ESM chunks as .mjs.
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "zeolf-smoke-"));
const chunks = fs.readdirSync(assetsDir).filter((f) => f.endsWith(".js"));
for (const file of chunks) {
  const source = fs.readFileSync(path.join(assetsDir, file), "utf8");
  const patched = source
    .replace(/\.js"/g, '.mjs"')
    .replace(/\.js'/g, ".mjs'");
  fs.writeFileSync(path.join(workDir, file.replace(/\.js$/, ".mjs")), patched);
}

const dom = new JSDOM(fs.readFileSync(path.join(distDir, "index.html"), "utf8"), {
  url: "https://zeolf.example/",
  pretendToBeVisual: true,
});
const { window } = dom;

const domGlobals = [
  "window", "document", "HTMLElement", "Element", "Node", "NodeList", "HTMLCollection",
  "DocumentFragment", "Range", "Selection", "XMLSerializer", "Text", "Comment",
  "ShadowRoot", "Event", "CustomEvent", "MouseEvent", "KeyboardEvent", "FocusEvent",
  "PointerEvent", "HTMLDivElement", "HTMLInputElement", "HTMLTextAreaElement",
  "HTMLIFrameElement", "HTMLButtonElement", "HTMLImageElement", "SVGElement",
  "DOMParser", "CSS", "getComputedStyle", "history", "localStorage", "sessionStorage",
  "FormData", "File", "FileList", "MutationObserver", "ResizeObserver",
  "IntersectionObserver",
];
for (const key of domGlobals) {
  if (window[key] !== undefined) {
    try {
      globalThis[key] = window[key];
    } catch {
      /* read-only global, ignore */
    }
  }
}

Object.defineProperty(globalThis, "location", { value: window.location, configurable: true });
Object.defineProperty(globalThis, "navigator", { value: window.navigator, configurable: true });

globalThis.addEventListener = window.addEventListener.bind(window);
globalThis.removeEventListener = window.removeEventListener.bind(window);
globalThis.dispatchEvent = window.dispatchEvent.bind(window);
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
window.matchMedia = () => ({
  matches: false,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
});
window.scrollTo = () => {};
class ObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = window.ResizeObserver = ObserverStub;
globalThis.IntersectionObserver = window.IntersectionObserver = ObserverStub;

const apiResponses = {
  "/api/auth/check": { user: null },
  "/api/hero-images": [
    {
      id: "1",
      title: "Agricultural Innovation",
      description: "Transforming farming",
      imageUrl: "/assets/025a4e95-1858-4839-82fc-48d488e20b60_1750448166339.jpg",
    },
  ],
  "/api/resources": [],
};

const fetchStub = async (url) => {
  const pathname = String(url).replace("https://zeolf.example", "").split("?")[0];
  const body = pathname in apiResponses ? apiResponses[pathname] : [];
  return {
    ok: true,
    status: 200,
    json: async () => body,
    text: async () => JSON.stringify(body),
  };
};
globalThis.fetch = window.fetch = fetchStub;

const errors = [];
window.addEventListener("error", (event) => errors.push(event.message));
window.addEventListener("unhandledrejection", (event) => errors.push(String(event.reason)));
process.on("unhandledRejection", (reason) => errors.push(String(reason)));

const entry = chunks.find((f) => f.startsWith("index-"));
await import(path.join(workDir, entry.replace(/\.js$/, ".mjs")));
await new Promise((resolve) => setTimeout(resolve, 2000));

const rootEl = document.getElementById("root");
const text = (rootEl?.textContent || "").trim();

fs.rmSync(workDir, { recursive: true, force: true });

const failures = [];
if (!rootEl || rootEl.children.length === 0) failures.push("React rendered nothing into #root");
if (text.length < 200) failures.push(`Rendered text is too short (${text.length} chars)`);
if (errors.length) failures.push(`Runtime errors: ${errors.slice(0, 3).join(" | ")}`);

console.log(`root children: ${rootEl?.children.length ?? 0}`);
console.log(`rendered text: ${text.length} chars`);
console.log(`preview: ${text.slice(0, 120).replace(/\s+/g, " ")}`);

if (failures.length) {
  console.error("\nSMOKE TEST FAILED");
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}

console.log("\nSMOKE TEST PASSED");
process.exit(0);
