export const CONTEXT_MENU_ROOT_ID = "myFastReader";
export const LARK_DOC_FAST_READ_MENU_ID = "larkDocFastRead";
const FAST_READER_CONTEXTS: chrome.contextMenus.ContextType[] = ["page", "selection", "link", "editable", "frame"];

type ContextMenusApi = {
  create(properties: chrome.contextMenus.CreateProperties): unknown;
  removeAll(callback: () => void): unknown;
};

export function createFastReaderContextMenus(contextMenus: ContextMenusApi): Promise<void> {
  return new Promise((resolve) => {
    contextMenus.removeAll(() => {
      contextMenus.create({
        id: CONTEXT_MENU_ROOT_ID,
        title: "My Fast Reader",
        contexts: FAST_READER_CONTEXTS
      });

      contextMenus.create({
        id: LARK_DOC_FAST_READ_MENU_ID,
        parentId: CONTEXT_MENU_ROOT_ID,
        title: "Lark Doc Fast Read",
        contexts: FAST_READER_CONTEXTS
      });

      resolve();
    });
  });
}
