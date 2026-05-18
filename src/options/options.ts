function queryRequiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Missing required element: ${selector}`);
  }

  return element;
}

const enabledInput = queryRequiredElement<HTMLInputElement>("#enabled");
const displayNameInput = queryRequiredElement<HTMLInputElement>("#display-name");
const saveState = queryRequiredElement<HTMLElement>("#save-state");

function saveSettings(): void {
  chrome.storage.sync.set(
    {
      extensionEnabled: enabledInput.checked,
      displayName: displayNameInput.value.trim()
    },
    () => {
      saveState.textContent = "Settings saved.";
    }
  );
}

chrome.storage.sync.get(
  {
    extensionEnabled: true,
    displayName: "My Fast Reader"
  },
  ({ extensionEnabled, displayName }) => {
    enabledInput.checked = extensionEnabled;
    displayNameInput.value = displayName;
  }
);

enabledInput.addEventListener("change", saveSettings);
displayNameInput.addEventListener("input", saveSettings);
