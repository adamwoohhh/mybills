const enabledInput = document.querySelector("#enabled");
const displayNameInput = document.querySelector("#display-name");
const saveState = document.querySelector("#save-state");

function saveSettings() {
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
