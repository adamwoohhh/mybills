import { isFeishuDocxUrl } from "./shared/larkUrl";

const CONTEXT_MENU_ROOT_ID = "myFastReader";
const LARK_DOC_FAST_READ_MENU_ID = "larkDocFastRead";

function createContextMenus() {
  console.log("Creating context menus...");
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: CONTEXT_MENU_ROOT_ID,
      title: "My Fast Reader",
      contexts: ["page"]
    });

    chrome.contextMenus.create({
      id: LARK_DOC_FAST_READ_MENU_ID,
      parentId: CONTEXT_MENU_ROOT_ID,
      title: "Lark Doc Fast Read",
      contexts: ["page"]
    });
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

chrome.runtime.onInstalled.addListener(({ reason }) => {
  createContextMenus();

  if (reason === chrome.runtime.OnInstalledReason.INSTALL) {
    chrome.storage.sync.set({
      extensionEnabled: true
    });
  }
});

chrome.runtime.onStartup.addListener(createContextMenus);

// 监听右键菜单点击事件
chrome.contextMenus.onClicked.addListener((info, tab) => {
  console.log("Context menu clicked:", info, tab);
  if (info.menuItemId !== LARK_DOC_FAST_READ_MENU_ID || !tab?.id || !isFeishuDocxUrl(tab.url)) {
    return;
  }

  const tabId = tab.id;

  // 打开侧边栏并传递文档数据
  if (chrome.sidePanel?.open) {
    ignoreRejectedPromise(chrome.sidePanel.open({ tabId }));
  }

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
