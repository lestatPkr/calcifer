import { render } from "@testing-library/react";
import FailureOverlay from "@/components/FailureOverlay";
import { ThemeProvider } from "@/providers/ThemeProvider";

describe("FailureOverlay", () => {
  it("renders failure-overlay element", () => {
    const { container } = render(
      <ThemeProvider>
        <FailureOverlay />
      </ThemeProvider>,
    );
    expect(container.querySelector(".failure-overlay")).toBeInTheDocument();
  });
});
