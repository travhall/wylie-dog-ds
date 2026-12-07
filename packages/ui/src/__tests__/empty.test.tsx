import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect } from "vitest";
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from "../empty";

expect.extend(toHaveNoViolations);

const full = (
  <Empty data-testid="empty">
    <EmptyIcon data-testid="icon">
      <svg />
    </EmptyIcon>
    <EmptyTitle>No projects yet</EmptyTitle>
    <EmptyDescription>Create one to get started.</EmptyDescription>
    <EmptyActions>
      <button type="button">Create project</button>
    </EmptyActions>
  </Empty>
);

describe("Empty", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(full);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("titles the state with a heading", () => {
      render(full);
      expect(
        screen.getByRole("heading", { name: "No projects yet", level: 3 })
      ).toBeInTheDocument();
    });

    it("hides the decorative icon tile from assistive technology", () => {
      render(full);
      expect(screen.getByTestId("icon")).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("Functionality", () => {
    it("renders every part", () => {
      render(full);
      expect(
        screen.getByText("Create one to get started.")
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Create project" })
      ).toBeInTheDocument();
    });

    it("renders with only a title", () => {
      render(
        <Empty>
          <EmptyTitle>Nothing here</EmptyTitle>
        </Empty>
      );
      expect(screen.getByText("Nothing here")).toBeInTheDocument();
    });

    it("applies custom className to each part", () => {
      render(
        <Empty className="a" data-testid="root">
          <EmptyTitle className="b">T</EmptyTitle>
          <EmptyDescription className="c">D</EmptyDescription>
          <EmptyActions className="d" data-testid="actions" />
        </Empty>
      );
      expect(screen.getByTestId("root")).toHaveClass("a");
      expect(screen.getByText("T")).toHaveClass("b");
      expect(screen.getByText("D")).toHaveClass("c");
      expect(screen.getByTestId("actions")).toHaveClass("d");
    });

    it("forwards refs", () => {
      const root = { current: null };
      const title = { current: null };
      render(
        <Empty ref={root}>
          <EmptyTitle ref={title}>T</EmptyTitle>
        </Empty>
      );
      expect(root.current).toBeInstanceOf(HTMLDivElement);
      expect(title.current).toBeInstanceOf(HTMLHeadingElement);
    });
  });

  describe("Variants & Styling", () => {
    it("takes its spacing and type from tokens", () => {
      render(full);
      expect(screen.getByTestId("empty")).toHaveClass(
        "gap-(--space-empty-gap)",
        "py-(--space-empty-padding-y)"
      );
      expect(screen.getByRole("heading")).toHaveClass(
        "text-(--color-empty-title-text)"
      );
    });
  });
});
