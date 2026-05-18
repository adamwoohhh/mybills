function queryRequiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Missing required element: ${selector}`);
  }

  return element;
}

const enabledInput = queryRequiredElement<HTMLInputElement>("#enabled");
const statusText = queryRequiredElement<HTMLElement>("#status");
const openOptionsButton = queryRequiredElement<HTMLButtonElement>("#open-options");

function renderStatus(enabled: boolean): void {
  enabledInput.checked = enabled;
  statusText.textContent = enabled ? "My Fast Reader is enabled." : "My Fast Reader is disabled.";
}

chrome.storage.sync.get({ extensionEnabled: true }, ({ extensionEnabled }) => {
  renderStatus(extensionEnabled);
});

enabledInput.addEventListener("change", () => {
  const extensionEnabled = enabledInput.checked;

  chrome.storage.sync.set({ extensionEnabled }, () => {
    renderStatus(extensionEnabled);
  });
});

openOptionsButton.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});
