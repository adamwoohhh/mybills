# My Fast Reader

快速阅读助手，基于 Chrome Manifest V3 构建。项目包含 service worker、
content script、popup、options page 和同步设置。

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

This extension has no build step. Edit the files directly, then click the reload
button for the extension in `chrome://extensions`.
