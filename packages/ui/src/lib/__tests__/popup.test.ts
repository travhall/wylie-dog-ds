import { describe, it, expect } from "vitest";
import * as popup from "../popup";

describe("popup class strings", () => {
  it("each reads one variable Base UI sets on the Positioner", () => {
    for (const [name, value] of Object.entries(popup)) {
      expect(value, name).toMatch(/^[a-z-]+-\(--[a-z-]+\)$/);
    }
  });

  it("covers the variables the token checks allow", () => {
    expect(popup.popupOrigin).toBe("origin-(--transform-origin)");
    expect(popup.popupMaxHeight).toBe("max-h-(--available-height)");
    expect(popup.popupMaxWidth).toBe("max-w-(--available-width)");
    expect(popup.popupAnchorWidth).toBe("w-(--anchor-width)");
    expect(popup.popupMinAnchorWidth).toBe("min-w-(--anchor-width)");
  });
});
