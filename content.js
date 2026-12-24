(() => {
  if (window.__wikiHighlightPopoverInstalled) return;
  window.__wikiHighlightPopoverInstalled = true;

  let host = null;
  let selectionTimer = null;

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
      left: ${Math.max(8, Math.min(x, window.innerWidth - 368))}px !important;
      top: ${Math.max(8, Math.min(y + 12, window.innerHeight - 372))}px !important;
      width: 360px !important; height: 360px !important;
      filter: drop-shadow(0 8px 24px rgba(0,0,0,.28)) !important;
    `;
    const frame = document.createElement("iframe");
    frame.src = url;
    frame.title = "Wikipedia Search Results";
    frame.style.cssText = "all:initial;width:360px;height:360px;border:0;border-radius:12px;background:white;display:block;";
    host.appendChild(frame);
    (document.body || document.documentElement).appendChild(host);
  }

  document.addEventListener("mouseup", (event) => {
    if (host && host.contains(event.target)) return;
    clearTimeout(selectionTimer);
    const selection = window.getSelection();
    const text = selection ? selection.toString().trim() : "";
    if (text.length < 2 || text.length > 180) return;
    clearTimeout(selectionTimer);
    selectionTimer = setTimeout(() => {
      // Recheck the live selection so a drag that is still changing does not
      // trigger multiple lookups. Keep the browser selection intact.
      const current = window.getSelection()?.toString().trim() || "";
      if (current !== text) return;
      show(current, event.clientX, event.clientY);
    }, 375);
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
    const frame = host?.querySelector("iframe");
    if (!event.data || !host || event.source !== frame?.contentWindow) return;
    if (event.data.type === "wiki-popover-close") {
      close();
    } else if (event.data.type === "wiki-popover-drag" &&
        Number.isFinite(event.data.dx) && Number.isFinite(event.data.dy)) {
      const left = parseFloat(host.style.left) + event.data.dx;
      const top = parseFloat(host.style.top) + event.data.dy;
      host.style.setProperty("left", `${Math.max(8, Math.min(left, window.innerWidth - 368))}px`, "important");
      host.style.setProperty("top", `${Math.max(8, Math.min(top, window.innerHeight - 372))}px`, "important");
    }
  });

  window.addEventListener("scroll", close, true);
})();
