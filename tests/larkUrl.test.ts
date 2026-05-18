import { describe, expect, it } from "vitest";
import { isFeishuDocxUrl } from "../src/shared/larkUrl";

describe("isFeishuDocxUrl", () => {
  it("accepts Feishu and Lark docx URLs", () => {
    expect(isFeishuDocxUrl("https://feishu.cn/docx/example")).toBe(true);
    expect(isFeishuDocxUrl("https://docs.feishu.cn/docx/example")).toBe(true);
    expect(isFeishuDocxUrl("https://larkoffice.com/docx/example")).toBe(true);
    expect(isFeishuDocxUrl("https://docs.larkoffice.com/docx/example")).toBe(true);
  });

  it("rejects non-docx pages and lookalike domains", () => {
    expect(isFeishuDocxUrl("https://feishu.cn/wiki/example")).toBe(false);
    expect(isFeishuDocxUrl("https://evilfeishu.cn/docx/example")).toBe(false);
    expect(isFeishuDocxUrl("not a url")).toBe(false);
    expect(isFeishuDocxUrl(undefined)).toBe(false);
  });
});
