chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === chrome.runtime.OnInstalledReason.INSTALL) {
    chrome.storage.sync.set({
      extensionEnabled: true
    });
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "GET_STATUS") {
    chrome.storage.sync.get({ extensionEnabled: true }, ({ extensionEnabled }) => {
      sendResponse({ extensionEnabled });
    });

    return true;
  }

  return false;
});
