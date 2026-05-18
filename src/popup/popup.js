const enabledInput = document.querySelector("#enabled");
const statusText = document.querySelector("#status");
const openOptionsButton = document.querySelector("#open-options");

function renderStatus(enabled) {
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
