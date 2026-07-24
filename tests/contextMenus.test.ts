import { describe, expect, it } from "vitest";
import {
  CONTEXT_MENU_ROOT_ID,
  LARK_DOC_FAST_READ_MENU_ID,
  createFastReaderContextMenus
} from "../src/shared/contextMenus";

describe("createFastReaderContextMenus", () => {
  it("removes stale menus before creating the Fast Reader menu tree", async () => {
    const createdMenus: chrome.contextMenus.CreateProperties[] = [];
    const contextMenus = {
      removeAll(callback: () => void) {
        callback();
      },
      create(properties: chrome.contextMenus.CreateProperties) {
        createdMenus.push(properties);

        return properties.id ?? createdMenus.length;
      }
    };

    await createFastReaderContextMenus(contextMenus);

    expect(createdMenus).toEqual([
      {
        id: CONTEXT_MENU_ROOT_ID,
        title: "My Fast Reader",
        contexts: ["page", "selection", "link", "editable", "frame"]
      },
      {
        id: LARK_DOC_FAST_READ_MENU_ID,
        parentId: CONTEXT_MENU_ROOT_ID,
        title: "Lark Doc Fast Read",
        contexts: ["page", "selection", "link", "editable", "frame"]
      }
    ]);
  });
});
