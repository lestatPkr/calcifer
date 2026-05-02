import { render } from "@testing-library/react";
import ThemeToggle from "@/components/ThemeToggle";
import { ThemeProvider } from "@/providers/ThemeProvider";

describe("ThemeToggle", () => {
  it("renders with theme-toggle class and id", () => {
    const { container } = render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    const btn = container.querySelector("#theme-toggle");
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveClass("theme-toggle");
    expect(btn?.textContent).toContain("ARC BLUE");
  });
});
