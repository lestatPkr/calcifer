import "@testing-library/jest-dom";

class MockOscillator {
  type = "sine";
  frequency = {
    setValueAtTime: jest.fn(),
    linearRampToValueAtTime: jest.fn(),
    exponentialRampToValueAtTime: jest.fn(),
  };
  connect() {
    return this;
  }
  start() {}
  stop() {}
}

class MockGain {
  gain = {
    setValueAtTime: jest.fn(),
    linearRampToValueAtTime: jest.fn(),
  };
  connect() {
    return this;
  }
}

class MockAudioContext {
  state = "running";
  currentTime = 0;
  destination = {};
  createOscillator() {
    return new MockOscillator();
  }
  createGain() {
    return new MockGain();
  }
  resume() {
    return Promise.resolve();
  }
}

(globalThis as unknown as { AudioContext: typeof MockAudioContext }).AudioContext = MockAudioContext;
(window as unknown as { AudioContext: typeof MockAudioContext }).AudioContext = MockAudioContext;

const mockSpeechSynthesis = {
  getVoices: () => [],
  speak: jest.fn(),
  cancel: jest.fn(),
  onvoiceschanged: null as null | (() => void),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
};

Object.defineProperty(window, "speechSynthesis", {
  configurable: true,
  value: mockSpeechSynthesis,
});

class MockSpeechSynthesisUtterance {
  text: string;
  voice: unknown = null;
  rate = 1;
  pitch = 1;
  volume = 1;
  constructor(text: string) {
    this.text = text;
  }
}

(window as unknown as { SpeechSynthesisUtterance: typeof MockSpeechSynthesisUtterance }).SpeechSynthesisUtterance =
  MockSpeechSynthesisUtterance;
