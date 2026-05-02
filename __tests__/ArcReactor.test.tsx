import { render } from "@testing-library/react";
import ArcReactor from "@/components/ArcReactor";
import { ThemeProvider } from "@/providers/ThemeProvider";

describe("ArcReactor", () => {
  it("renders required structure", () => {
    const { container } = render(
      <ThemeProvider>
        <ArcReactor />
      </ThemeProvider>,
    );
    expect(container.querySelector(".reactor-container")).toBeInTheDocument();
    expect(container.querySelector("#outer-ring")).toBeInTheDocument();
    expect(container.querySelector(".inner-core")).toBeInTheDocument();
    expect(container.querySelector(".reactor-glow")).toBeInTheDocument();
  });
});
