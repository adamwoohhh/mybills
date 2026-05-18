chrome.runtime.sendMessage({ type: "GET_STATUS" }, (response) => {
  if (chrome.runtime.lastError || !response?.extensionEnabled) {
    return;
  }

  document.documentElement.dataset.myChromeExtension = "enabled";
});
