import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Script } from "node:vm";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pages = [
  "index.html", "biography.html", "business.html", "contact.html",
  "gallery.html", "others.html", "partnership.html", "portfolio.html",
  "projects.html", "quotes.html", "technology.html", "theories.html",
  "zuckerberg.html", "ai.html", "tv.html", "website-design.html"
];
const errors = [];
const content = path => readFileSync(resolve(root, path), "utf8");
const check = (condition, message) => { if (!condition) errors.push(message); };

for (const page of pages) {
  const html = content(page);
  check(/<title>[^<]+<\/title>/i.test(html), page + ": missing title");
  // KITSAMBA AI is intentionally an independent application. Other pages
  // keep the original site's six priority navigation destinations.
  if (page === "ai.html") {
    check(/class="sidebar"/i.test(html), "ai.html: standalone AI navigation missing");
    check(/id="mobileMenu"/i.test(html), "ai.html: mobile navigation toggle missing");
    check(!html.includes("kitsamba-site-nav"), "ai.html: unexpected official website menu");
  } else {
    const menu = html.match(/<div class="menulinks">([\s\S]*?)<\/div>/i);
    check(Boolean(menu), page + ": missing global navigation menu");
    if (menu) {
      const destinations = [...menu[1].matchAll(/href="([^"]+)"/g)].map(match => match[1]);
      const priority = ["index.html", "https://ai.kitsambawritesafrica.com/", "tv.html", "contact.html", "partnership.html", "technology.html"];
      const originalDestinations = destinations.filter(destination => destination !== "website-design.html");
      check(priority.every((destination, index) => originalDestinations[index] === destination),
        page + ": main menu is not in the approved order");
      check(destinations.includes("tv.html"), page + ": KITSAMBA TV menu link missing");
    }
    check(html.includes("assets/site.js"), page + ": shared navigation JavaScript missing");
  }

  check(/name="description"/i.test(html), page + ": missing description");
  check(/name="viewport"/i.test(html), page + ": missing viewport");
  check(/rel="canonical"/i.test(html), page + ": missing canonical link");
  check(/rel="icon"/i.test(html), page + ": missing favicon");
  check(/property="og:title"/i.test(html), page + ": missing sharing title");
  check(/<h1\b/i.test(html), page + ": missing main heading");
  check(/class="skip-link"/i.test(html), page + ": missing skip link");
  check(page === "ai.html" || /<main\b/i.test(html), page + ": missing main landmark");

  const textOnly = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || [])[1] || html;
  const words = textOnly
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/).filter(Boolean);
  if (page === "gallery.html") {
    check(/<img\b/i.test(textOnly) || /class="gallery-empty"[^>]*>[\s\S]*?<h2>[^<]+<\/h2>/i.test(textOnly),
      "gallery.html: missing photographs or empty collection message");
  } else check(words.length >= 70, page + ": page content is unusually short");

  for (const match of html.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
    const url = match[1].replace(/&amp;/g, "&");
    if (/^(?:https?:|mailto:|tel:|data:|#|\/\/|javascript:)/i.test(url)) continue;
    const clean = url.split(/[?#]/)[0];
    if (!clean) continue;
    const local = clean.startsWith("/Kitsamba-/") ? clean.slice("/Kitsamba-/".length) : clean;
    check(!local.startsWith("/") && !local.includes("../"), page + ": unexpected local path " + url);
    if (local.startsWith("/") || local.includes("../")) continue;
    check(existsSync(resolve(root, local)), page + ": missing file " + url);
  }

  // Structured-data script tags contain JSON, not JavaScript.
  for (const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const [, attributes, body] = script;
    if (!body.trim()) continue;
    if (/\btype=["']application\/ld\+json["']/i.test(attributes)) {
      try { JSON.parse(body); }
      catch (error) { errors.push(page + ": invalid search structured data: " + error.message); }
    } else if (!/\bsrc=/i.test(attributes)) {
      try { new Script(body, { filename: page }); }
      catch (error) { errors.push(page + ": invalid inline script: " + error.message); }
    }
  }
}

// Check every SVG, stylesheet, and image referenced by the main stylesheet.
for (const stylesheet of ["assets/site.css", "assets/ktv-platform.css", "assets/lessons.css"]) {
  const styles = content(stylesheet);
  for (const match of styles.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
    const url = match[1].trim().split(/[?#]/)[0];
    if (!url || /^(?:https?:|data:|\/\/)/i.test(url)) continue;
    const asset = resolve(root, "assets", url);
    check(existsSync(asset), stylesheet + ": missing CSS image/font " + url);
  }
}

const css = content("assets/site.css");
const js = content("assets/site.js");
check(css.includes("--bg:#ffffff") && css.includes("--bg:#000000"), "Pure white/black themes missing");
check(css.includes("max-width:600px"), "Mobile stylesheet missing");
check(js.includes("gallery-lightbox"), "On-page gallery missing");
check(js.includes("kitsamba-lessons-position"), "Movable WhatsApp lessons control missing");
try { new Script(js, { filename: "assets/site.js" }); }
catch (error) { errors.push("Shared site JavaScript invalid: " + error.message); }

for (const file of ["404.html", "robots.txt", "sitemap.xml", "assets/favicon.svg",
  "netlify/functions/chat.mjs", "netlify/functions/images.mjs"]) {
  check(existsSync(resolve(root, file)), "Launch file missing: " + file);
}
const sitemap = content("sitemap.xml");
for (const page of pages) {
  if (page === "ai.html") continue; // AI now has its own domain and sitemap.
  const expected = page === "index.html" ? "<loc>https://kitsambawritesafrica.com/</loc>" : "/" + page + "</loc>";
  check(sitemap.includes(expected), "Page missing in sitemap: " + page);
}
check(!sitemap.includes("/ai.html</loc>"), "AI must not be indexed under the Official website");
check(content("ai-sitemap.xml").includes("<loc>https://ai.kitsambawritesafrica.com/</loc>"), "AI sitemap missing AI homepage");
const aiManifest=JSON.parse(content("assets/kitsamba-ai.webmanifest"));
const officialManifest=JSON.parse(content("manifest.webmanifest"));
check(aiManifest.name==="KITSAMBA AI" && aiManifest.start_url.startsWith("https://ai.kitsambawritesafrica.com/"), "Independent AI app name or origin missing");
check(officialManifest.name==="KITSAMBA Official Website" && officialManifest.start_url==="/", "Independent Official app identity changed");
check(aiManifest.icons.some(icon=>icon.sizes==="192x192")&&aiManifest.icons.some(icon=>icon.sizes==="512x512"), "AI installable PNG app icons missing");
check(existsSync(resolve(root,"ai-sw.js"))&&existsSync(resolve(root,"assets/ai-install.js")), "Independent AI app service worker or installation UI missing");

const ai = content("ai.html");
check(ai.includes("fetch('/api/chat'"), "AI chat endpoint wiring missing");
check(!ai.includes("id=\"imageGenerate\""), "Legacy image feature unexpectedly retained on standalone page");
check(ai.includes("AI activation pending"), "AI activation limitation not explained");
check((ai.includes("createUserWithEmailAndPassword") && ai.includes("signInWithEmailAndPassword")) || (ai.includes("signUp(") && ai.includes("signInWithPassword") && ai.includes("/api/auth-public-config")), "AI authentication forms missing");
check(ai.includes("kitsamba-ai-theme-v2") && ai.includes("--bg:#fff") && ai.includes("--bg:#000"), "Standalone pure white/black themes missing");
check(ai.includes("@media(max-width:750px)"), "Standalone AI mobile layout missing");
check(!ai.includes("XAI_API_KEY"), "Potential secret name referenced in public page");
check((ai.match(/<meta name="theme-color"/g) || []).length === 1, "AI page has duplicate theme-color metadata");

if (errors.length) {
  console.error("KITSAMBA launch checks failed (" + errors.length + "):");
  errors.forEach(problem => console.error("  • " + problem));
  process.exitCode = 1;
} else {
  console.log("KITSAMBA launch checks passed: " + pages.length + " content pages, local links/assets, JavaScript syntax, themes and project status.");
  console.log("Note: this verifies repository source. Browser/device tests and model activation are separate.");
}
