type SidePanelDocumentState = {
  markdown: string;
  status: "loading" | "error" | "ready";
  tabId: number;
  updatedAt: string;
};

function queryRequiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Missing required element: ${selector}`);
  }

  return element;
}

const statusText = queryRequiredElement<HTMLElement>("#status");
const markdownOutput = queryRequiredElement<HTMLElement>("#markdown-output");

function renderDocument(documentState: SidePanelDocumentState | null): void {
  const markdown = documentState?.markdown || "";

  markdownOutput.textContent = markdown;

  if (documentState?.status === "loading") {
    statusText.textContent = "Loading Lark Doc content...";

    return;
  }

  if (documentState?.status === "error") {
    statusText.textContent = "Unable to read the current Lark Doc page.";

    return;
  }

  statusText.textContent = markdown
    ? `Loaded ${markdown.length.toLocaleString()} Markdown characters.`
    : "No document loaded.";
}

chrome.storage.local.get({ fastReaderSidePanelDocument: null }, ({ fastReaderSidePanelDocument }) => {
  renderDocument(fastReaderSidePanelDocument);
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local" || !changes.fastReaderSidePanelDocument) {
    return;
  }

  renderDocument(changes.fastReaderSidePanelDocument.newValue);
});
