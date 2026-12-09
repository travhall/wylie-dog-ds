import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import { FormField, FormLabel, FormMessage } from "../form";
import { FileUpload, FileUploadItem, FileUploadList } from "../file-upload";

expect.extend(toHaveNoViolations);

const file = (name: string, type = "text/plain", bytes = 10) =>
  new File(["x".repeat(bytes)], name, { type });

const input = (container: HTMLElement) =>
  container.querySelector('input[type="file"]') as HTMLInputElement;
const zone = () =>
  screen.getByText(/drop (files|a file) here/i).closest("label") as HTMLElement;

describe("FileUpload", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(
        <FileUpload multiple description="PDF or PNG, up to 5 MB" />
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("passes the audit with a list of files", async () => {
      const { container } = render(
        <>
          <FileUpload />
          <FileUploadList>
            <FileUploadItem name="a.pdf" size={1536} onRemove={() => {}} />
            <FileUploadItem name="b.pdf" progress={40} />
            <FileUploadItem name="c.pdf" error="Too big" />
          </FileUploadList>
        </>
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("names the file input from the zone's title", () => {
      render(<FileUpload multiple />);
      expect(
        screen.getByLabelText(/drop files here or choose files/i)
      ).toHaveAttribute("type", "file");
    });

    it("uses a single-file title unless it takes several", () => {
      render(<FileUpload />);
      expect(
        screen.getByText("Drop a file here or choose a file")
      ).toBeInTheDocument();
    });

    it("shows its own title and description", () => {
      render(
        <FileUpload title="Upload your CV" description="PDF, up to 2 MB" />
      );
      expect(screen.getByText("Upload your CV")).toBeInTheDocument();
      expect(screen.getByText("PDF, up to 2 MB")).toBeInTheDocument();
    });

    it("keeps the file input in the tab order for keyboard users", () => {
      const { container } = render(<FileUpload />);
      expect(input(container)).not.toHaveAttribute("tabindex", "-1");
      expect(input(container)).not.toHaveAttribute("hidden");
    });

    it("lets a FormField label point at the input", () => {
      render(
        <FormField required>
          <FormLabel>Résumé</FormLabel>
          <FileUpload />
        </FormField>
      );
      const element = screen.getByLabelText(/résumé/i);
      expect(element).toHaveAttribute("type", "file");
      expect(element).toHaveAttribute("aria-required", "true");
    });

    it("marks the input invalid and described from an errored FormField", () => {
      const { container } = render(
        <FormField error>
          <FormLabel>Résumé</FormLabel>
          <FileUpload />
          <FormMessage>Choose a file.</FormMessage>
        </FormField>
      );
      expect(input(container)).toHaveAttribute("aria-invalid", "true");
      expect(input(container)).toHaveAccessibleDescription("Choose a file.");
    });
  });

  describe("Adding files", () => {
    it("calls onFilesAdded with the picked files", async () => {
      const user = userEvent.setup();
      const onFilesAdded = vi.fn();
      const { container } = render(
        <FileUpload multiple onFilesAdded={onFilesAdded} />
      );
      const a = file("a.txt");
      const b = file("b.txt");
      await user.upload(input(container), [a, b]);
      expect(onFilesAdded).toHaveBeenCalledWith([a, b]);
    });

    it("calls onFilesAdded with the dropped files", () => {
      const onFilesAdded = vi.fn();
      render(<FileUpload multiple onFilesAdded={onFilesAdded} />);
      const dropped = file("a.txt");
      fireEvent.drop(zone(), { dataTransfer: { files: [dropped] } });
      expect(onFilesAdded).toHaveBeenCalledWith([dropped]);
    });

    it("ignores a drop while disabled", () => {
      const onFilesAdded = vi.fn();
      render(<FileUpload disabled onFilesAdded={onFilesAdded} />);
      fireEvent.drop(zone(), { dataTransfer: { files: [file("a.txt")] } });
      expect(onFilesAdded).not.toHaveBeenCalled();
    });

    it("stops the browser opening a dropped file", () => {
      render(<FileUpload />);
      const event = new Event("drop", { bubbles: true, cancelable: true });
      Object.assign(event, { dataTransfer: { files: [] } });
      zone().dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    });

    it("empties the input after a pick so the same file can be picked again", async () => {
      const user = userEvent.setup();
      const onFilesAdded = vi.fn();
      const { container } = render(<FileUpload onFilesAdded={onFilesAdded} />);
      await user.upload(input(container), file("a.txt"));
      await user.upload(input(container), file("a.txt"));
      expect(onFilesAdded).toHaveBeenCalledTimes(2);
      expect(input(container).value).toBe("");
    });

    it("still calls onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(<FileUpload onChange={onChange} />);
      await user.upload(input(container), file("a.txt"));
      expect(onChange).toHaveBeenCalled();
    });
  });

  describe("Rules", () => {
    const setup = () => userEvent.setup({ applyAccept: false });

    it("rejects a file that is not an accepted type", async () => {
      const user = setup();
      const onReject = vi.fn();
      const onFilesAdded = vi.fn();
      const { container } = render(
        <FileUpload
          multiple
          accept=".pdf,image/*"
          onReject={onReject}
          onFilesAdded={onFilesAdded}
        />
      );
      const pdf = file("cv.PDF", "application/pdf");
      const png = file("a.png", "image/png");
      const txt = file("a.txt", "text/plain");
      await user.upload(input(container), [pdf, png, txt]);
      expect(onFilesAdded).toHaveBeenCalledWith([pdf, png]);
      expect(onReject).toHaveBeenCalledWith(txt, "type");
    });

    it("matches an exact mime type", async () => {
      const user = setup();
      const onReject = vi.fn();
      const { container } = render(
        <FileUpload accept="image/png" onReject={onReject} />
      );
      await user.upload(input(container), file("a.jpg", "image/jpeg"));
      expect(onReject).toHaveBeenCalledWith(expect.anything(), "type");
    });

    it("rejects a file over maxSize", async () => {
      const user = setup();
      const onReject = vi.fn();
      const { container } = render(
        <FileUpload multiple maxSize={100} onReject={onReject} />
      );
      const big = file("big.txt", "text/plain", 101);
      await user.upload(input(container), [
        file("ok.txt", "text/plain", 100),
        big,
      ]);
      expect(onReject).toHaveBeenCalledWith(big, "size");
    });

    it("takes only the first file when it is not multiple", () => {
      const onReject = vi.fn();
      const onFilesAdded = vi.fn();
      render(<FileUpload onReject={onReject} onFilesAdded={onFilesAdded} />);
      const first = file("a.txt");
      const second = file("b.txt");
      fireEvent.drop(zone(), { dataTransfer: { files: [first, second] } });
      expect(onFilesAdded).toHaveBeenCalledWith([first]);
      expect(onReject).toHaveBeenCalledWith(second, "count");
    });

    it("stops at maxFiles", () => {
      const onReject = vi.fn();
      const onFilesAdded = vi.fn();
      render(
        <FileUpload
          multiple
          maxFiles={2}
          onReject={onReject}
          onFilesAdded={onFilesAdded}
        />
      );
      const files = [file("a.txt"), file("b.txt"), file("c.txt")];
      fireEvent.drop(zone(), { dataTransfer: { files } });
      expect(onFilesAdded).toHaveBeenCalledWith([files[0], files[1]]);
      expect(onReject).toHaveBeenCalledWith(files[2], "count");
    });

    it("does not call onFilesAdded when nothing passes", () => {
      const onFilesAdded = vi.fn();
      render(<FileUpload accept=".pdf" onFilesAdded={onFilesAdded} />);
      fireEvent.drop(zone(), { dataTransfer: { files: [file("a.txt")] } });
      expect(onFilesAdded).not.toHaveBeenCalled();
    });
  });

  describe("Drag state", () => {
    it("highlights while files are dragged over and clears on leave", () => {
      render(<FileUpload />);
      fireEvent.dragEnter(zone());
      expect(zone()).toHaveClass("bg-(--color-file-upload-background-drag)");
      fireEvent.dragLeave(zone());
      expect(zone()).not.toHaveClass(
        "bg-(--color-file-upload-background-drag)"
      );
    });

    it("stays highlighted while the pointer crosses the zone's children", () => {
      render(<FileUpload />);
      const child = screen.getByText(/drop a file here/i);
      fireEvent.dragEnter(zone());
      fireEvent.dragEnter(child);
      fireEvent.dragLeave(zone());
      expect(zone()).toHaveClass("bg-(--color-file-upload-background-drag)");
      fireEvent.dragLeave(child);
      expect(zone()).not.toHaveClass(
        "bg-(--color-file-upload-background-drag)"
      );
    });

    it("clears on drop", () => {
      render(<FileUpload />);
      fireEvent.dragEnter(zone());
      fireEvent.drop(zone(), { dataTransfer: { files: [] } });
      expect(zone()).not.toHaveClass(
        "bg-(--color-file-upload-background-drag)"
      );
    });

    it("does not highlight while disabled", () => {
      render(<FileUpload disabled />);
      fireEvent.dragEnter(zone());
      expect(zone()).not.toHaveClass(
        "bg-(--color-file-upload-background-drag)"
      );
    });
  });

  describe("States and structure", () => {
    it("disables the input", () => {
      const { container } = render(<FileUpload disabled />);
      expect(input(container)).toBeDisabled();
    });

    it("marks the zone and the input with error", () => {
      const { container } = render(<FileUpload error />);
      expect(input(container)).toHaveAttribute("aria-invalid", "true");
      expect(zone()).toHaveClass("border-(--color-file-upload-border-error)");
    });

    it("passes accept, multiple and name to the input", () => {
      const { container } = render(
        <FileUpload accept=".pdf" multiple name="cv" />
      );
      expect(input(container)).toHaveAttribute("accept", ".pdf");
      expect(input(container)).toHaveAttribute("multiple");
      expect(input(container)).toHaveAttribute("name", "cv");
    });

    it("forwards the ref to the file input", () => {
      const ref = React.createRef<HTMLInputElement>();
      render(<FileUpload ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLInputElement);
      expect(ref.current?.type).toBe("file");
    });

    it("puts className on the zone", () => {
      render(<FileUpload className="custom-class" />);
      expect(zone()).toHaveClass("custom-class");
    });
  });
});

describe("FileUploadItem", () => {
  const renderItem = (props: React.ComponentProps<typeof FileUploadItem>) =>
    render(
      <FileUploadList>
        <FileUploadItem {...props} />
      </FileUploadList>
    );

  it("is a list item in a list", () => {
    renderItem({ name: "a.pdf" });
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("a.pdf");
  });

  it.each([
    [500, "500 B"],
    [1536, "1.5 KB"],
    [3 * 1024 * 1024, "3.0 MB"],
    [12 * 1024 * 1024, "12 MB"],
  ])("shows %i bytes as %s", (size, text) => {
    renderItem({ name: "a.pdf", size });
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("shows the error in place of the size", () => {
    renderItem({ name: "a.pdf", size: 1536, error: "Upload failed" });
    expect(screen.getByText("Upload failed")).toBeInTheDocument();
    expect(screen.queryByText("1.5 KB")).not.toBeInTheDocument();
  });

  it("shows a named progress bar while progress is set", () => {
    renderItem({ name: "a.pdf", progress: 40 });
    const bar = screen.getByRole("progressbar", { name: "Uploading a.pdf" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
  });

  it("hides the progress bar once the file has failed", () => {
    renderItem({ name: "a.pdf", progress: 40, error: "Upload failed" });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("has a remove button named for the file, only when it can remove", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const { unmount } = renderItem({ name: "a.pdf", onRemove });
    await user.click(screen.getByRole("button", { name: "Remove a.pdf" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    unmount();
    renderItem({ name: "a.pdf" });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("lets the remove label change for other languages", () => {
    renderItem({
      name: "a.pdf",
      onRemove: () => {},
      removeLabel: "Quitar a.pdf",
    });
    expect(
      screen.getByRole("button", { name: "Quitar a.pdf" })
    ).toBeInTheDocument();
  });

  it("forwards the ref and className to the list item", () => {
    const ref = React.createRef<HTMLLIElement>();
    render(
      <FileUploadList>
        <FileUploadItem ref={ref} name="a.pdf" className="custom-class" />
      </FileUploadList>
    );
    expect(ref.current).toBeInstanceOf(HTMLLIElement);
    expect(ref.current).toHaveClass("custom-class");
  });
});
