(() => {
  if (window.__wikiHighlightPopoverInstalled) return;
  window.__wikiHighlightPopoverInstalled = true;

  let host = null;
  let lastSelection = "";

  function close() {
    if (host) host.remove();
    host = null;
  }

  function show(text, x, y) {
    close();
    const url = chrome.runtime.getURL("panel.html") + "?q=" + encodeURIComponent(text);
    host = document.createElement("div");
    host.id = "wiki-highlight-popover-host";
    host.style.cssText = `
      all: initial !important; position: fixed !important; z-index: 2147483647 !important;
      left: ${Math.max(8, Math.min(x, window.innerWidth - 408))}px !important;
      top: ${Math.max(8, Math.min(y + 12, window.innerHeight - 468))}px !important;
      width: 400px !important; height: 450px !important;
      filter: drop-shadow(0 8px 24px rgba(0,0,0,.28)) !important;
    `;
    const frame = document.createElement("iframe");
    frame.src = url;
    frame.title = "Wikipedia Search Results";
    frame.style.cssText = "all:initial;width:400px;height:450px;border:0;border-radius:12px;background:white;display:block;";
    host.appendChild(frame);
    (document.body || document.documentElement).appendChild(host);
  }

  document.addEventListener("mouseup", (event) => {
    if (host && host.contains(event.target)) return;
    const selection = window.getSelection();
    const text = selection ? selection.toString().trim() : "";
    if (text.length < 2 || text.length > 180) return;
    if (text === lastSelection) return;
    lastSelection = text;
    show(text, event.clientX, event.clientY);
  }, true);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  }, true);

  document.addEventListener("mousedown", (event) => {
    if (host && !host.contains(event.target)) {
      // Preserve selections; close only when clicking elsewhere after the popover appeared.
      close();
    }
  }, true);

  window.addEventListener("message", (event) => {
    if (event.data && event.data.type === "wiki-popover-close" &&
        host && event.source === host.querySelector("iframe")?.contentWindow) {
      close();
    }
  });

  window.addEventListener("scroll", close, true);
})();
