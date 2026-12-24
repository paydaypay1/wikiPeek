# WikiPeek

**A little context, right where you need it.**

WikiPeek is a lightweight Chrome extension that turns selected text into an instant Wikipedia lookup. Highlight a word or phrase on a webpage and a compact popover appears with the top matching article and its summary.

## Features

- **Highlight to search:** Select text on a webpage to look it up on Wikipedia.
- **One focused result:** Shows the top matching article instead of an overwhelming results list.
- **Quick context:** Loads the article summary when Wikipedia's summary API has one available.
- **Easy dismissal:** Close the popover with its close control, by clicking elsewhere, by scrolling, or by pressing `Escape`.
- **Lightweight:** No account, background service, or third-party library required.

## Install (unpacked)

1. Download and extract the extension ZIP.
2. Open `chrome://extensions` in Chrome or a Chromium-based browser.
3. Turn on **Developer mode**.
4. Select **Load unpacked**.
5. Choose the extracted `wiki-highlight-popover` folder.
6. Visit a webpage, highlight a word or phrase, and release the mouse button.

## How it works

WikiPeek sends the selected text to Wikipedia's public MediaWiki search API, requests one result, and then attempts to retrieve that page's summary from the Wikimedia REST API. The popover is hosted in an extension page embedded in the current webpage.

## Permissions and privacy

- The extension declares access to `https://en.wikipedia.org/*` for Wikipedia lookups.
- It does not collect, store, or transmit browsing history or personal profile information.
- Selected text is sent to Wikipedia to perform the search. Do not select sensitive information if you do not want it sent to Wikipedia.
- Search results and summaries are provided by Wikipedia and may be unavailable or delayed depending on network/API availability.

## Limitations

- The extension currently searches English Wikipedia.
- It ignores selections shorter than 2 characters or longer than 180 characters.
- Some pages (such as browser-internal pages and restricted sites) do not allow content scripts to run.
- The summary is best-effort; if no summary is available, the search-result excerpt is shown instead.

## Project files

- `manifest.json` — Chrome Extension Manifest V3 configuration.
- `content.js` — detects selected text and manages the popover.
- `panel.html`, `panel.css`, `panel.js` — popover interface and Wikipedia lookup logic.

## Version

1.1

## Disclaimer

WikiPeek is an independent community project and is not affiliated with or endorsed by the Wikimedia Foundation or Wikipedia.



#### ToDo
- Draggable popover to clear the focal point
