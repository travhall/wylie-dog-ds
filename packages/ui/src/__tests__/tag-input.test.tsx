import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import { FormField, FormLabel } from "../form";
import { TagInput } from "../tag-input";

expect.extend(toHaveNoViolations);

const field = () => screen.getByRole("textbox");
const tagNames = () =>
  screen.queryAllByRole("listitem").map((item) => item.textContent);

describe("TagInput", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(
        <TagInput aria-label="Skills" defaultValue={["React", "CSS"]} />
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a labelled text field with the tags in a list", () => {
      render(<TagInput aria-label="Skills" defaultValue={["React", "CSS"]} />);
      expect(
        screen.getByRole("textbox", { name: "Skills" })
      ).toBeInTheDocument();
      expect(screen.getByRole("list")).toBeInTheDocument();
      expect(tagNames()).toEqual(["React", "CSS"]);
    });

    it("names each remove button for its tag", () => {
      render(<TagInput aria-label="Skills" defaultValue={["React"]} />);
      expect(
        screen.getByRole("button", { name: "Remove React" })
      ).toBeInTheDocument();
    });

    it("lets the screen reader words change for other languages", () => {
      render(
        <TagInput
          aria-label="Skills"
          defaultValue={["React"]}
          labels={{ remove: (tag) => `Quitar ${tag}` }}
        />
      );
      expect(
        screen.getByRole("button", { name: "Quitar React" })
      ).toBeInTheDocument();
    });

    it("announces added and removed tags in a status region", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" />);
      await user.type(field(), "Design{Enter}");
      expect(screen.getByRole("status")).toHaveTextContent("Added Design");
      await user.click(screen.getByRole("button", { name: "Remove Design" }));
      expect(screen.getByRole("status")).toHaveTextContent("Removed Design");
    });

    it("lets a FormField label point at the field", () => {
      render(
        <FormField required>
          <FormLabel>Skills</FormLabel>
          <TagInput />
        </FormField>
      );
      const input = screen.getByLabelText(/skills/i);
      expect(input.tagName).toBe("INPUT");
      expect(input).toHaveAttribute("aria-required", "true");
    });

    it("marks the field invalid with error", () => {
      render(<TagInput aria-label="Skills" error />);
      expect(field()).toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("Adding", () => {
    it("adds a tag on Enter and clears the field", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" />);
      await user.type(field(), "React{Enter}");
      expect(tagNames()).toEqual(["React"]);
      expect(field()).toHaveValue("");
    });

    it("adds a tag on a comma", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" />);
      await user.type(field(), "React,CSS,");
      expect(tagNames()).toEqual(["React", "CSS"]);
      expect(field()).toHaveValue("");
    });

    it("trims the text and ignores an empty one", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" />);
      await user.type(field(), "   {Enter}");
      await user.type(field(), "  React  {Enter}");
      expect(tagNames()).toEqual(["React"]);
    });

    it("splits a pasted list on commas, newlines and tabs", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" />);
      await user.click(field());
      await user.paste("React, CSS\nHTML\tSvelte");
      expect(tagNames()).toEqual(["React", "CSS", "HTML", "Svelte"]);
    });

    it("pastes plain text into the field as usual", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" />);
      await user.click(field());
      await user.paste("React");
      expect(field()).toHaveValue("React");
      expect(tagNames()).toEqual([]);
    });

    it("adds the text left in the field when it loses focus", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" />);
      await user.type(field(), "React");
      await user.tab();
      expect(tagNames()).toEqual(["React"]);
    });

    it("leaves the text alone on blur with addOnBlur off", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" addOnBlur={false} />);
      await user.type(field(), "React");
      await user.tab();
      expect(tagNames()).toEqual([]);
      expect(field()).toHaveValue("React");
    });

    it("does not add while an input method is composing", () => {
      render(<TagInput aria-label="Skills" />);
      fireEvent.change(field(), { target: { value: "日本" } });
      fireEvent.keyDown(field(), { key: "Enter", isComposing: true });
      expect(tagNames()).toEqual([]);
    });
  });

  describe("Rules", () => {
    it("rejects a duplicate, keeps the text and says why", async () => {
      const user = userEvent.setup();
      const onReject = vi.fn();
      render(
        <TagInput
          aria-label="Skills"
          defaultValue={["React"]}
          onReject={onReject}
        />
      );
      await user.type(field(), "React{Enter}");
      expect(tagNames()).toEqual(["React"]);
      expect(onReject).toHaveBeenCalledWith("React", "duplicate");
      expect(field()).toHaveValue("React");
    });

    it("takes a duplicate with allowDuplicates", async () => {
      const user = userEvent.setup();
      render(
        <TagInput
          aria-label="Skills"
          defaultValue={["React"]}
          allowDuplicates
        />
      );
      await user.type(field(), "React{Enter}");
      expect(tagNames()).toEqual(["React", "React"]);
    });

    it("rejects a tag that fails validate", async () => {
      const user = userEvent.setup();
      const onReject = vi.fn();
      render(
        <TagInput
          aria-label="Emails"
          validate={(tag) => tag.includes("@")}
          onReject={onReject}
        />
      );
      await user.type(field(), "nope{Enter}");
      expect(tagNames()).toEqual([]);
      expect(onReject).toHaveBeenCalledWith("nope", "invalid");
      await user.clear(field());
      await user.type(field(), "a@b.co{Enter}");
      expect(tagNames()).toEqual(["a@b.co"]);
    });

    it("stops at maxTags", async () => {
      const user = userEvent.setup();
      const onReject = vi.fn();
      render(<TagInput aria-label="Skills" maxTags={2} onReject={onReject} />);
      await user.type(field(), "a,b,c,");
      expect(tagNames()).toEqual(["a", "b"]);
      expect(onReject).toHaveBeenCalledWith("c", "max");
    });
  });

  describe("Removing", () => {
    it("removes the last tag on Backspace in an empty field", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" defaultValue={["React", "CSS"]} />);
      await user.click(field());
      await user.keyboard("{Backspace}");
      expect(tagNames()).toEqual(["React"]);
    });

    it("leaves the tags alone on Backspace while there is text", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" defaultValue={["React"]} />);
      await user.type(field(), "ab{Backspace}");
      expect(tagNames()).toEqual(["React"]);
      expect(field()).toHaveValue("a");
    });

    it("removes a tag with its button and returns focus to the field", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" defaultValue={["React", "CSS"]} />);
      await user.click(screen.getByRole("button", { name: "Remove React" }));
      expect(tagNames()).toEqual(["CSS"]);
      expect(field()).toHaveFocus();
    });
  });

  describe("Value", () => {
    it("calls onValueChange with the whole list", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <TagInput
          aria-label="Skills"
          defaultValue={["React"]}
          onValueChange={onValueChange}
        />
      );
      await user.type(field(), "CSS{Enter}");
      expect(onValueChange).toHaveBeenLastCalledWith(["React", "CSS"]);
      await user.click(screen.getByRole("button", { name: "Remove React" }));
      expect(onValueChange).toHaveBeenLastCalledWith(["CSS"]);
    });

    it("shows the tags it is given and keeps them when the parent ignores a change", async () => {
      const user = userEvent.setup();
      render(
        <TagInput
          aria-label="Skills"
          value={["React"]}
          onValueChange={vi.fn()}
        />
      );
      await user.type(field(), "CSS{Enter}");
      expect(tagNames()).toEqual(["React"]);
    });

    it("works as a controlled field with state", async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [tags, setTags] = React.useState<string[]>(["React"]);
        return (
          <TagInput aria-label="Skills" value={tags} onValueChange={setTags} />
        );
      };
      render(<Controlled />);
      await user.type(field(), "CSS{Enter}");
      expect(tagNames()).toEqual(["React", "CSS"]);
    });

    it("posts each tag under its name in a form", () => {
      const { container } = render(
        <form>
          <TagInput
            aria-label="Skills"
            name="skills"
            defaultValue={["React", "CSS"]}
          />
        </form>
      );
      const data = new FormData(container.querySelector("form")!);
      expect(data.getAll("skills")).toEqual(["React", "CSS"]);
    });

    it("does not name the visible text input", () => {
      render(<TagInput aria-label="Skills" name="skills" />);
      expect(field()).not.toHaveAttribute("name");
    });
  });

  describe("States", () => {
    it("disables the field and drops the remove buttons", () => {
      render(
        <TagInput aria-label="Skills" defaultValue={["React"]} disabled />
      );
      expect(field()).toBeDisabled();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("keeps a read-only field readable with no remove buttons", () => {
      render(
        <TagInput aria-label="Skills" defaultValue={["React"]} readOnly />
      );
      expect(field()).toHaveAttribute("readonly");
      expect(tagNames()).toEqual(["React"]);
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
  });

  describe("Structure", () => {
    it("forwards the ref to the text input", () => {
      const ref = React.createRef<HTMLInputElement>();
      render(<TagInput ref={ref} aria-label="Skills" />);
      expect(ref.current).toBeInstanceOf(HTMLInputElement);
      expect(ref.current?.type).toBe("text");
    });

    it("puts className on the group", () => {
      render(<TagInput className="custom-class" aria-label="Skills" />);
      expect(screen.getByRole("group")).toHaveClass("custom-class");
    });

    it("focuses the field when the group is clicked", async () => {
      const user = userEvent.setup();
      render(<TagInput aria-label="Skills" defaultValue={["React"]} />);
      await user.click(screen.getByRole("group"));
      expect(field()).toHaveFocus();
    });
  });
});
