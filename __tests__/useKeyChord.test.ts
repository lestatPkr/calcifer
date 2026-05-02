import { renderHook, act } from "@testing-library/react";
import { useKeyChord } from "@/hooks/useKeyChord";

function pressKey(key: string) {
  window.dispatchEvent(new KeyboardEvent("keydown", { key }));
}

describe("useKeyChord", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("fires when chord completes within window", () => {
    const cb = jest.fn();
    renderHook(() => useKeyChord(["f", "f", "f"], 800, cb));

    act(() => {
      pressKey("f");
      pressKey("f");
      pressKey("f");
    });
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("does not fire when chord exceeds window", () => {
    const cb = jest.fn();
    renderHook(() => useKeyChord(["f", "f", "f"], 800, cb));

    act(() => {
      pressKey("f");
      jest.advanceTimersByTime(500);
      pressKey("f");
      jest.advanceTimersByTime(500);
      pressKey("f");
    });
    expect(cb).not.toHaveBeenCalled();
  });
});
