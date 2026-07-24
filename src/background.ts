import { createFastReaderContextMenus, LARK_DOC_FAST_READ_MENU_ID } from "./shared/contextMenus";
import { isFeishuDocxUrl } from "./shared/larkUrl";

const SIDE_PANEL_PATH = "src/sidepanel/sidepanel.html";

function createContextMenus() {
  createFastReaderContextMenus(chrome.contextMenus).catch((error: unknown) => {
    console.error("Failed to create context menus:", error);
  });
}

function storeSidePanelDocument(tabId: number, markdown: string, status = "ready") {
  return chrome.storage.local.set({
    fastReaderSidePanelDocument: {
      markdown,
      status,
      tabId,
      updatedAt: new Date().toISOString()
    }
  });
}

function ignoreRejectedPromise(result: Promise<unknown> | undefined) {
  if (result?.catch) {
    result.catch(() => {});
  }
}

function prepareSidePanelForTab(tabId: number, url: string | undefined): Promise<void> {
  return chrome.sidePanel.setOptions({
    tabId,
    path: SIDE_PANEL_PATH,
    enabled: isFeishuDocxUrl(url)
  });
}

function prepareSidePanelsForExistingTabs(): void {
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      if (!tab.id) {
        return;
      }

      ignoreRejectedPromise(prepareSidePanelForTab(tab.id, tab.url));
    });
  });
}

chrome.runtime.onInstalled.addListener(({ reason }) => {
  createContextMenus();

  if (reason === chrome.runtime.OnInstalledReason.INSTALL) {
    chrome.storage.sync.set({
      extensionEnabled: true
    });
  }
});

chrome.runtime.onStartup.addListener(createContextMenus);

createContextMenus();
prepareSidePanelsForExistingTabs();

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (!changeInfo.url && !tab.url) {
    return;
  }

  ignoreRejectedPromise(prepareSidePanelForTab(tabId, changeInfo.url ?? tab.url));
});

chrome.tabs.onActivated.addListener(({ tabId }) => {
  chrome.tabs.get(tabId, (tab) => {
    if (chrome.runtime.lastError) {
      return;
    }

    ignoreRejectedPromise(prepareSidePanelForTab(tabId, tab.url));
  });
});

// 监听右键菜单点击事件
chrome.contextMenus.onClicked.addListener((info, tab) => {
  console.log("Context menu clicked:", info, tab);
  if (info.menuItemId !== LARK_DOC_FAST_READ_MENU_ID || !tab?.id || !isFeishuDocxUrl(tab.url)) {
    return;
  }

  const tabId = tab.id;

  chrome.sidePanel.open({ tabId })
    .catch((error: Error) => {
      console.error("Failed to open side panel: ", error);
    });

  ignoreRejectedPromise(storeSidePanelDocument(tabId, "", "loading"));

  chrome.tabs.sendMessage(
    tabId,
    {
      type: "COLLECT_LARK_DOC_MARKDOWN"
    },
    async (response) => {
      if (chrome.runtime.lastError || !response?.ok) {
        await storeSidePanelDocument(tabId, "", "error");

        return;
      }

      await storeSidePanelDocument(tabId, response.markdown, "ready");
    }
  );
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
