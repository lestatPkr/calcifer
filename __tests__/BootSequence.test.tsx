import { render } from "@testing-library/react";
import BootSequence from "@/components/BootSequence";
import { ThemeProvider } from "@/providers/ThemeProvider";

describe("BootSequence", () => {
  it("renders boot overlay with required ids", () => {
    const { container } = render(
      <ThemeProvider>
        <BootSequence onComplete={() => {}} />
      </ThemeProvider>,
    );
    expect(container.querySelector("#boot-overlay")).toBeInTheDocument();
    expect(container.querySelector("#boot-text")).toBeInTheDocument();
    expect(container.querySelector("#boot-progress-fill")).toBeInTheDocument();
    expect(container.querySelector("#boot-percent")).toBeInTheDocument();
    expect(container.querySelector(".boot-progress")).toBeInTheDocument();
  });
});
