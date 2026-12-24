const params = new URLSearchParams(location.search);
const query = (params.get("q") || "").trim();
const queryEl = document.getElementById("query");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
queryEl.textContent = query;
document.getElementById("close").addEventListener("click", () => {
  parent.postMessage({ type: "wiki-popover-close" }, "*");
});

/*const link = document.getElementById("donate_link")
link.addEventListener("click", (event) => {
  //event.preventDefault();

  window.open(
    link.href,
    "Donate to Wikipedia",
    "width=600,height=700,resizable=yes,scrollbars=yes"
  );
});*/

const header = document.querySelector("header");
let dragPoint = null;
header.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  dragPoint = { x: event.clientX, y: event.clientY };
  header.setPointerCapture(event.pointerId);
});
header.addEventListener("pointermove", (event) => {
  if (!dragPoint) return;
  parent.postMessage({ type: "wiki-popover-drag", dx: event.clientX - dragPoint.x, dy: event.clientY - dragPoint.y }, "*");
  dragPoint = { x: event.clientX, y: event.clientY };
});
header.addEventListener("pointerup", () => { dragPoint = null; });
header.addEventListener("pointercancel", () => { dragPoint = null; });

const CACHE_TTL = 6 * 60 * 60 * 1000;
const CACHE_PREFIX = "wikiPeek:v2:";
const COOLDOWN_KEY = "wikiPeek:retryAfter";
const inflight = new Map();

function normalized(value) {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

function cacheRead(key) {
  try {
    const item = JSON.parse(localStorage.getItem(CACHE_PREFIX + key) || "null");
    if (item && Date.now() - item.savedAt < CACHE_TTL) return { hit: true, value: item.value };
  } catch (_) {}
  return { hit: false };
}

function cacheWrite(key, value) {
  try { localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ savedAt: Date.now(), value })); } catch (_) {}
}

function retryDelay(response) {
  const raw = response.headers.get("Retry-After");
  if (!raw) return 60_000;
  const seconds = Number(raw);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(raw);
  return Number.isNaN(date) ? 60_000 : Math.max(0, date - Date.now());
}

async function lookup(searchText) {
  const key = normalized(searchText);
  const cached = cacheRead(key);
  if (cached.hit) return cached.value;
  if (inflight.has(key)) return inflight.get(key);

  const task = (async () => {
    try {
      const retryUntil = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
      if (retryUntil > Date.now()) throw new Error("rate-limited");
    } catch (error) {
      if (error.message === "rate-limited") throw error;
    }

    const api = new URL("https://en.wikipedia.org/w/api.php");
    for (const [name, value] of Object.entries({
      action: "query", generator: "search", gsrsearch: searchText, gsrlimit: "1",
      prop: "extracts|pageprops", exintro: "1", explaintext: "1", format: "json", origin: "*"
    })) api.searchParams.set(name, value);

    const response = await fetch(api, {
      headers: { "Api-User-Agent": "WikiPeek/1.4 (Chrome extension; https://en.wikipedia.org/wiki/Wikipedia:Contact_us)" }
    });
    if (response.status === 429 || response.status === 503) {
      const until = Date.now() + retryDelay(response);
      try { localStorage.setItem(COOLDOWN_KEY, String(until)); } catch (_) {}
      throw new Error("rate-limited");
    }
    if (!response.ok) throw new Error("request-failed");
    const data = await response.json();
    const pages = Object.values(data?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    const page = pages[0];
    const result = page ? {
      title: page.title,
      extract: page.extract || "",
      disambiguation: Boolean(page.pageprops?.disambiguation)
    } : null;
    cacheWrite(key, result);
    return result;
  })();
  inflight.set(key, task);
  try { return await task; } finally { inflight.delete(key); }
}

async function search() {
  if (!query) {
    statusEl.textContent = "No highlighted text.";
    return;
  }
  try {
    const page = await lookup(query);
    if (!page) {
      statusEl.textContent = "No matching article found.";
      return;
    }
    statusEl.textContent = "Top Result";
    const article = document.createElement("article");
    article.className = "result";
    const link = document.createElement("a");
    link.textContent = page.title;
    link.href = "https://en.wikipedia.org/wiki/" + encodeURIComponent(page.title.replace(/ /g, "_"));
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const summary = document.createElement("div");
    summary.className = "snippet";
    summary.innerHTML = page.extract.match(/.*may refer to.*/) ? `${page.title} <i>(disambiguation)</i>` : page.extract || (page.disambiguation
      ? `${page.title} <i>(disambiguation)</i>`
      : "No introductory summary is available for this article.");
    article.append(link, summary);
    resultsEl.replaceChildren(article);
  } catch (error) {
    statusEl.className = "status error";
    statusEl.textContent = error.message === "rate-limited"
      ? "Wikipedia is temporarily limiting requests. Please try again later."
      : "Could not load Wikipedia. Check your connection and try again.";
  }
}

search();
