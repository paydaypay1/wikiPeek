# WikiPeek

### [Donate to Wikipedia](https://donate.wikimedia.org/?wmf_source=donate&wmf_medium=sidebar&wmf_campaign=en.wikipedia.org&uselang=en "Please donate to The Wikimedia Foundation")

**A little context, right where you need it.**

WikiPeek is a lightweight Chrome extension that turns selected text into an instant Wikipedia lookup. Highlight a word or phrase on a webpage and a compact popover appears with the top matching article and its summary.

## Features

- **Highlight to search:** Select text on a webpage to look it up on Wikipedia.
- **One focused result:** Shows the top matching article instead of an overwhelming results list.
- **Quick context:** Loads the article summary when Wikipedia's summary API has one available.
- **Easy dismissal:** Close the popover with its close control, by clicking elsewhere, by scrolling, or by pressing `Escape`.
- **Draggable:** Move the popover by dragging its header.
- **Lightweight:** No account, background service, or third-party library required.

## Install (unpacked)

1. Download and extract the extension ZIP.
2. Open `chrome://extensions` in Chrome or a Chromium-based browser.
3. Turn on **Developer mode**.
4. Select **Load unpacked**.
5. Choose the `wikiPeek` project folder.
6. Visit a webpage, highlight a word or phrase, and release the mouse button.

## How it works

WikiPeek waits 375 ms after text selection and verifies the selection is still current. The extension page then makes one GET request to the English Wikipedia MediaWiki Action API using `generator=search`, `gsrlimit=1`, and `prop=extracts|pageprops` with `exintro=1` and `explaintext=1`. The generated page result contains the title, introductory extract, and disambiguation status, so no follow-up summary request is needed. The popover is hosted in an extension page embedded in the current webpage.

Responses (including empty results) are cached in local extension storage for six hours by a normalized query key. Concurrent lookups for the same query share one request. HTTP 429 and 503 responses honor `Retry-After` and suppress additional requests until that delay expires. WikiPeek identifies itself with the `Api-User-Agent` request header. It does not assume a fixed Wikimedia request limit.

## Permissions and privacy

- The extension declares host access to `https://en.wikipedia.org/*` for Wikipedia lookups; it needs no Chrome API permissions.
- It does not collect, store, or transmit browsing history or personal profile information.
- Selected text is sent to Wikipedia to perform the search. Do not select sensitive information if you do not want it sent to Wikipedia.
- Search results and summaries are provided by Wikipedia and may be unavailable or delayed depending on network/API availability.

## Limitations

- The extension currently searches English Wikipedia.
- It ignores selections shorter than 2 characters or longer than 180 characters.
- Some pages (such as browser-internal pages and restricted sites) do not allow content scripts to run.
- The introductory extract can be empty for some pages, in which case the popover says no summary is available.

## Project files

- `manifest.json` — Chrome Extension Manifest V3 configuration.
- `content.js` — detects selected text and manages the popover.
- `panel.html`, `panel.css`, `panel.js` — popover interface and Wikipedia lookup logic.

## Version

1.4.6 (manifest version)

## Disclaimer

WikiPeek is an independent community project and is not affiliated with or endorsed by the Wikimedia Foundation or Wikipedia.
