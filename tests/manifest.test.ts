import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("extension manifest", () => {
  it("does not register a global side panel default path", () => {
    const manifestPath = resolve(__dirname, "../public/manifest.json");
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      side_panel?: { default_path?: string };
    };

    expect(manifest.side_panel?.default_path).toBeUndefined();
  });
});
