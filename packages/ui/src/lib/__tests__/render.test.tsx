import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  mergeProps,
  useRenderElement,
  type RenderComponentProps,
} from "../render";

type BoxState = { active: boolean };

// A component built the way phase 2 builds Badge, Card and Sidebar.
const Box = React.forwardRef<
  HTMLElement,
  RenderComponentProps<"div", BoxState> & { active?: boolean }
>(({ render: renderProp, active = false, ...props }, ref) =>
  useRenderElement<BoxState, HTMLElement>("div", {
    render: renderProp,
    ref,
    state: { active },
    props: mergeProps({ className: "box" }, props),
  })
);
Box.displayName = "Box";

describe("useRenderElement", () => {
  it("renders the default tag with the merged props", () => {
    render(
      <Box data-testid="box" className="extra">
        text
      </Box>
    );
    const box = screen.getByTestId("box");
    expect(box.tagName).toBe("DIV");
    expect(box).toHaveClass("box", "extra");
    expect(box).toHaveTextContent("text");
  });

  it("renders the element given to `render` and keeps its own props", () => {
    render(
      <Box render={<a href="/docs" className="link" />} data-testid="box">
        docs
      </Box>
    );
    const box = screen.getByTestId("box");
    expect(box.tagName).toBe("A");
    expect(box).toHaveAttribute("href", "/docs");
    expect(box).toHaveClass("box", "link");
  });

  it("runs the handler on the component and the one on the render element", async () => {
    const own = vi.fn();
    const onRenderElement = vi.fn();
    render(
      <Box
        render={<button type="button" onClick={onRenderElement} />}
        onClick={own}
      >
        press
      </Box>
    );
    await userEvent.click(screen.getByRole("button", { name: "press" }));
    expect(own).toHaveBeenCalledTimes(1);
    expect(onRenderElement).toHaveBeenCalledTimes(1);
  });

  it("calls a render function with the props and the state", () => {
    const renderFn = vi.fn(
      (props: React.HTMLAttributes<HTMLElement>, state: BoxState) => (
        <section {...props} data-active={String(state.active)} />
      )
    );
    render(
      <Box render={renderFn} active data-testid="box">
        body
      </Box>
    );
    expect(screen.getByTestId("box").tagName).toBe("SECTION");
    expect(screen.getByTestId("box")).toHaveAttribute("data-active", "true");
    expect(renderFn).toHaveBeenCalled();
    const [props, state] = renderFn.mock.calls[0];
    expect(props).toMatchObject({ className: "box" });
    expect(state).toEqual({ active: true });
  });

  it("forwards the ref to the rendered element", () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <Box ref={ref} render={<span />}>
        x
      </Box>
    );
    expect(ref.current?.tagName).toBe("SPAN");
  });
});

describe("mergeProps", () => {
  it("lets later objects win and joins className", () => {
    const merged = mergeProps<"div">(
      { className: "a", id: "first" },
      { className: "b", id: "second" }
    );
    expect(merged.id).toBe("second");
    expect(merged.className).toContain("a");
    expect(merged.className).toContain("b");
  });

  it("runs every handler, the later one first", () => {
    const calls: string[] = [];
    const merged = mergeProps<"button">(
      { onClick: () => calls.push("first") },
      { onClick: () => calls.push("second") }
    );
    const event = {
      preventBaseUIHandler: () => {},
    } as unknown as Parameters<NonNullable<typeof merged.onClick>>[0];
    merged.onClick?.(event);
    expect(calls).toEqual(["second", "first"]);
  });
});
