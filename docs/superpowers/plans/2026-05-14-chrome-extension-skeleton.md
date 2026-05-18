# Chrome Extension Skeleton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a directly loadable Chrome Manifest V3 extension skeleton.

**Architecture:** Use a no-build static file layout with `manifest.json` at the repository root. Keep background, content, popup, and options responsibilities in separate files.

**Tech Stack:** Chrome Extension Manifest V3, plain JavaScript, HTML, CSS, `chrome.storage.sync`.

---

### Task 1: Scaffold Extension Files

**Files:**
- Create: `manifest.json`
- Create: `src/background.js`
- Create: `src/content.js`
- Create: `src/popup/popup.html`
- Create: `src/popup/popup.css`
- Create: `src/popup/popup.js`
- Create: `src/options/options.html`
- Create: `src/options/options.css`
- Create: `src/options/options.js`
- Create: `icons/README.md`
- Create: `README.md`

- [x] **Step 1: Create Manifest V3 configuration**

Define the extension name, action popup, background service worker, content script, options page, storage permission, and host permissions.

- [x] **Step 2: Create background and content scripts**

Initialize synced settings during install and let the content script query whether the extension is enabled.

- [x] **Step 3: Create popup UI**

Add a compact popup that reads and writes the enabled setting and links to the options page.

- [x] **Step 4: Create options UI**

Add a standalone options page for the enabled setting and display name.

- [x] **Step 5: Add documentation**

Document the file structure, Chrome loading steps, and icon convention.

- [x] **Step 6: Verify**

Run JSON parsing against `manifest.json` and list the generated files.
