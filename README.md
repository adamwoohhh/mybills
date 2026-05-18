# My Chrome Extension

A minimal Chrome extension starter using Manifest V3. It includes a service
worker, content script, popup, options page, and synced settings.

## Project Structure

```text
.
├── manifest.json
├── icons/
│   └── README.md
└── src/
    ├── background.js
    ├── content.js
    ├── options/
    │   ├── options.css
    │   ├── options.html
    │   └── options.js
    └── popup/
        ├── popup.css
        ├── popup.html
        └── popup.js
```

## Load in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this project directory.

## Development

This starter has no build step. Edit the files directly, then click the reload
button for the extension in `chrome://extensions`.
