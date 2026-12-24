const params = new URLSearchParams(location.search);
const query = (params.get("q") || "").trim();
const queryEl = document.getElementById("query");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
queryEl.textContent = query;
document.getElementById("close").addEventListener("click", () => {
  parent.postMessage({ type: "wiki-popover-close" }, "*");
});

function stripHtml(value) {
  const node = document.createElement("div");
  node.innerHTML = value || "";
  return node.textContent || node.innerText || "";
}

async function search() {
  if (!query) {
    statusEl.textContent = "No highlighted text.";
    return;
  }

  try {
    const endpoint = "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
      encodeURIComponent(query) + "&format=json&utf8=1&origin=*&srlimit=1";
    const response = await fetch(endpoint);
    if (!response.ok) throw new Error(`Wikipedia returned ${response.status}`);
    const data = await response.json();
    const hit = data?.query?.search?.[0];

    if (!hit) {
      statusEl.textContent = "No matching article found.";
      return;
    }

    statusEl.textContent = "Top Result";
    const article = document.createElement("article");
    article.className = "result";

    const link = document.createElement("a");
    link.textContent = hit.title;
    link.href = "https://en.wikipedia.org/wiki/" + encodeURIComponent(hit.title.replace(/ /g, "_"));
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const snippet = document.createElement("div");
    snippet.className = "snippet";
    snippet.textContent = stripHtml(hit.snippet).replace(/&quot;/g, '"').replace(/&#039;/g, "'");
    article.append(link, snippet);
    resultsEl.appendChild(article);

    // Preload the article summary so the popover can show useful context immediately.
    const summaryUrl = "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(hit.title.replace(/ /g, "_"));
    fetch(summaryUrl).then(r => r.ok ? r.json() : null).then(summary => {
      if (!summary?.extract) return;
      snippet.textContent = summary.extract;
    }).catch(() => {});
  } catch (error) {
    statusEl.className = "status error";
    statusEl.textContent = "Could not load Wikipedia. Check your connection and try again. uwu";
  }
}

search();
