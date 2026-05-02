import { render } from "@testing-library/react";
import LiveData from "@/components/LiveData";
import { ThemeProvider } from "@/providers/ThemeProvider";

describe("LiveData", () => {
  it("renders clock and system message with required ids", () => {
    const { container } = render(
      <ThemeProvider>
        <LiveData />
      </ThemeProvider>,
    );
    expect(container.querySelector(".live-data")).toBeInTheDocument();
    expect(container.querySelector("#clock")).toBeInTheDocument();
    expect(container.querySelector("#system-message")).toBeInTheDocument();
  });
});
