import { render } from "@testing-library/react";
import HUDPanels from "@/components/HUDPanels";
import { ThemeProvider } from "@/providers/ThemeProvider";

describe("HUDPanels", () => {
  it("renders the four panels with required structure", () => {
    const { container } = render(
      <ThemeProvider>
        <HUDPanels />
      </ThemeProvider>,
    );
    expect(container.querySelector(".panels")).toBeInTheDocument();
    expect(container.querySelector(".panel--status")).toBeInTheDocument();
    expect(container.querySelector(".panel--threat")).toBeInTheDocument();
    expect(container.querySelector(".panel--energy")).toBeInTheDocument();
    expect(container.querySelector(".panel--location")).toBeInTheDocument();
    expect(container.querySelector("#threat-status")).toBeInTheDocument();
    expect(container.querySelector("#threat-perimeter")).toBeInTheDocument();
    expect(container.querySelector("#threat-alerts")).toBeInTheDocument();
    expect(container.querySelector("#energy-value")).toBeInTheDocument();
    expect(container.querySelector("#energy-fill")).toBeInTheDocument();
  });
});
