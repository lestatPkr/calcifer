import { render, screen } from "@testing-library/react";
import EngageButton from "@/components/EngageButton";
import { ThemeProvider } from "@/providers/ThemeProvider";

describe("EngageButton", () => {
  it("renders with id and default text", () => {
    const { container } = render(
      <ThemeProvider>
        <EngageButton />
      </ThemeProvider>,
    );
    const btn = container.querySelector("#engage-btn");
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveClass("engage-btn");
    expect(screen.getByText("Engage AI")).toBeInTheDocument();
  });
});
