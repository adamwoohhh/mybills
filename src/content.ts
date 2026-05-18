chrome.runtime.sendMessage({ type: "GET_STATUS" }, (response) => {
  if (chrome.runtime.lastError || !response?.extensionEnabled) {
    return;
  }

  document.documentElement.dataset.fastReader = "enabled";
});

const LARK_DOC_BLOCK_SELECTOR = [
  "[data-block-id]",
  "[data-docx-block-id]",
  "article h1",
  "article h2",
  "article h3",
  "article h4",
  "article h5",
  "article h6",
  "article p",
  "article li",
  "article blockquote",
  "article pre",
  "article table",
  "main h1",
  "main h2",
  "main h3",
  "main h4",
  "main h5",
  "main h6",
  "main p",
  "main li",
  "main blockquote",
  "main pre",
  "main table"
].join(",");

const FEISHU_DOC_HOSTNAMES = ["feishu.cn", "larkoffice.com"] as const;

function isAllowedHost(hostname: string): boolean {
  return FEISHU_DOC_HOSTNAMES.some((allowedHostname) => {
    return hostname === allowedHostname || hostname.endsWith(`.${allowedHostname}`);
  });
}

function isLarkDocPage(): boolean {
  const { hostname, pathname } = window.location;

  return isAllowedHost(hostname) && pathname.startsWith("/docx");
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

async function scrollDocumentToLoadAllContent(onScrollSettled: () => void): Promise<void> {
  const originalX = window.scrollX;
  const originalY = window.scrollY;
  let previousHeight = 0;
  let stableRounds = 0;

  for (let round = 0; round < 40 && stableRounds < 3; round += 1) {
    const currentHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.offsetHeight
    );
    const scrollStep = Math.max(window.innerHeight * 0.85, 600);

    for (let top = window.scrollY; top < currentHeight; top += scrollStep) {
      window.scrollTo(0, top);
      await wait(120);
      onScrollSettled?.();
    }

    window.scrollTo(0, currentHeight);
    await wait(300);
    onScrollSettled?.();

    const nextHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);

    if (nextHeight === previousHeight) {
      stableRounds += 1;
    } else {
      stableRounds = 0;
      previousHeight = nextHeight;
    }
  }

  window.scrollTo(originalX, originalY);
}

function normalizeText(text: string): string {
  return text.replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").trim();
}

function escapeMarkdownTableCell(text: string): string {
  return normalizeText(text).replace(/\|/g, "\\|");
}

function escapeMarkdownLinkText(text: string): string {
  return normalizeText(text).replace(/\[/g, "\\[").replace(/\]/g, "\\]");
}

function getVisibleText(element: HTMLElement): string {
  const style = window.getComputedStyle(element);

  if (style.display === "none" || style.visibility === "hidden") {
    return "";
  }

  return normalizeText(element.innerText || element.textContent || "");
}

function getHeadingLevel(element: HTMLElement): number {
  const tagMatch = element.tagName.match(/^H([1-6])$/);

  if (tagMatch) {
    return Number(tagMatch[1]);
  }

  const descriptor = [
    element.getAttribute("data-block-type"),
    element.getAttribute("data-type"),
    element.getAttribute("aria-level"),
    element.className
  ].join(" ").toLowerCase();

  const headingMatch = descriptor.match(/heading[-_\s]?([1-6])|title[-_\s]?([1-6])|h([1-6])/);

  if (headingMatch) {
    return Number(headingMatch[1] || headingMatch[2] || headingMatch[3]);
  }

  return 0;
}

function markdownForInlineLinks(element: HTMLElement, fallbackText: string): string {
  let markdown = fallbackText;
  const links = Array.from(element.querySelectorAll<HTMLAnchorElement>("a[href]"));

  links.forEach((link) => {
    const linkText = normalizeText(link.innerText || link.textContent || "");

    if (!linkText) {
      return;
    }

    markdown = markdown.replace(linkText, `[${escapeMarkdownLinkText(linkText)}](${link.href})`);
  });

  return markdown;
}

function tableToMarkdown(table: HTMLElement): string {
  const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>("tr"))
    .map((row) => Array.from(row.querySelectorAll<HTMLElement>("th,td")).map((cell) => escapeMarkdownTableCell(cell.innerText || "")))
    .filter((cells) => cells.length > 0);

  if (rows.length === 0) {
    return "";
  }

  const columnCount = Math.max(...rows.map((row) => row.length));
  const paddedRows = rows.map((row) => [...row, ...Array(Math.max(columnCount - row.length, 0)).fill("")]);
  const header = paddedRows[0];
  const divider = Array(columnCount).fill("---");
  const bodyRows = paddedRows.slice(1);

  return [header, divider, ...bodyRows].map((row) => `| ${row.join(" | ")} |`).join("\n");
}

function elementToMarkdown(element: HTMLElement): string {
  if (element.matches("table")) {
    return tableToMarkdown(element);
  }

  if (element.matches("pre, code") || String(element.className).toLowerCase().includes("code")) {
    const code = (element.innerText || element.textContent || "").trim();

    return code ? `\`\`\`\n${code}\n\`\`\`` : "";
  }

  const images = Array.from(element.querySelectorAll<HTMLImageElement>(":scope > img, :scope picture img"));

  if (images.length > 0 && !getVisibleText(element)) {
    return images
      .map((image) => {
        const alt = normalizeText(image.alt || "image");
        const src = image.currentSrc || image.src;

        return src ? `![${alt}](${src})` : "";
      })
      .filter(Boolean)
      .join("\n\n");
  }

  const text = getVisibleText(element);

  if (!text) {
    return "";
  }

  const headingLevel = getHeadingLevel(element);

  if (headingLevel > 0) {
    return `${"#".repeat(headingLevel)} ${text}`;
  }

  if (element.matches("blockquote") || String(element.className).toLowerCase().includes("quote")) {
    return text
      .split("\n")
      .map((line) => `> ${normalizeText(line)}`)
      .join("\n");
  }

  if (element.matches("li")) {
    const parent = element.closest("ol,ul");
    const marker = parent?.tagName === "OL" ? "1." : "-";

    return `${marker} ${markdownForInlineLinks(element, text)}`;
  }

  return markdownForInlineLinks(element, text);
}

function isNestedBlock(element: HTMLElement, blockSet: Set<HTMLElement>): boolean {
  let parent = element.parentElement;

  while (parent) {
    if (blockSet.has(parent)) {
      return true;
    }

    parent = parent.parentElement;
  }

  return false;
}

function getDocumentRoot(): HTMLElement {
  return (
    document.querySelector<HTMLElement>("[data-docx-container]") ||
    document.querySelector<HTMLElement>("[data-testid*='doc']") ||
    document.querySelector<HTMLElement>("[class*='docx']") ||
    document.querySelector<HTMLElement>("[contenteditable='true']") ||
    document.querySelector<HTMLElement>("article") ||
    document.querySelector<HTMLElement>("main") ||
    document.body
  );
}

function markdownFromStructuredBlocks(root: HTMLElement): string {
  const candidateBlocks = Array.from(root.querySelectorAll<HTMLElement>(LARK_DOC_BLOCK_SELECTOR));
  const blockSet = new Set(candidateBlocks);
  const topLevelBlocks = candidateBlocks.filter((element) => !isNestedBlock(element, blockSet));
  const markdownBlocks = topLevelBlocks.map(elementToMarkdown).filter(Boolean);

  return markdownBlocks.join("\n\n");
}

function markdownFromVisibleText(root: HTMLElement): string {
  return getVisibleText(root)
    .split("\n")
    .map(normalizeText)
    .filter(Boolean)
    .join("\n\n");
}

function mergeMarkdownSnapshots(snapshots: string[]): string {
  const seenBlocks = new Set();
  const mergedBlocks: string[] = [];

  snapshots
    .filter(Boolean)
    .flatMap((snapshot) => snapshot.split(/\n{2,}/))
    .map((block) => block.trim())
    .filter(Boolean)
    .forEach((block) => {
      const key = block.replace(/\s+/g, " ");

      if (seenBlocks.has(key)) {
        return;
      }

      seenBlocks.add(key);
      mergedBlocks.push(block);
    });

  return mergedBlocks.join("\n\n");
}

type CollectLarkDocMarkdownResponse =
  | { ok: true; markdown: string }
  | { ok: false; reason: "NOT_LARK_DOC_PAGE" };

async function collectLarkDocMarkdown(): Promise<CollectLarkDocMarkdownResponse> {
  console.log("Collecting Lark Doc markdown...");
  if (!isLarkDocPage()) {
    return {
      ok: false,
      reason: "NOT_LARK_DOC_PAGE"
    };
  }

  const snapshots: string[] = [];
  const addSnapshot = () => {
    const root = getDocumentRoot();
    const snapshot = markdownFromStructuredBlocks(root) || markdownFromVisibleText(root);
    console.log("Captured markdown snapshot:", snapshot);
    if (snapshot) {
      snapshots.push(snapshot);
    }
  };

  addSnapshot();
  await scrollDocumentToLoadAllContent(addSnapshot);
  addSnapshot();

  const root = getDocumentRoot();
  const markdown = mergeMarkdownSnapshots([...snapshots, markdownFromStructuredBlocks(root) || markdownFromVisibleText(root)]);

  console.log("Final merged markdown:", markdown);
  return {
    ok: true,
    markdown
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "COLLECT_LARK_DOC_MARKDOWN") {
    return false;
  }

  collectLarkDocMarkdown().then(sendResponse);

  return true;
});
