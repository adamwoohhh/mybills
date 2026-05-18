# My Fast Reader

快速阅读助手，基于 Chrome Manifest V3、TypeScript 和 Vite 构建。项目包含
service worker、content script、popup、options page、side panel 和同步设置。

## Project Structure

```text
.
├── package.json
├── public/
│   └── manifest.json
└── src/
    ├── background.ts
    ├── content.ts
    ├── shared/
    │   └── larkUrl.ts
    ├── options/
    │   ├── options.css
    │   ├── options.html
    │   └── options.ts
    ├── popup/
    │   ├── popup.css
    │   ├── popup.html
    │   └── popup.ts
    └── sidepanel/
        ├── sidepanel.css
        ├── sidepanel.html
        └── sidepanel.ts
```

## Load in Chrome

1. Run `npm install`.
2. Run `npm run build`.
3. Open `chrome://extensions`.
4. Enable **Developer mode**.
5. Click **Load unpacked**.
6. Select the generated `dist/` directory.

## Development

Run `npm run dev` to rebuild on file changes, then reload the extension in
`chrome://extensions`.

Useful checks:

```bash
npm test
npm run typecheck
npm run build
```

## Legacy Direct Load

This extension used to be loadable directly from the project root:

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this project directory.

After the TypeScript/Vite migration, load `dist/` instead.
