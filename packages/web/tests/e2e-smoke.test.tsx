import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../src/App.js";

describe("App component smoke test", () => {
  it("renders main app header and workload controls", () => {
    render(<App />);

    expect(screen.getByText(/AITariff/i)).toBeDefined();
    expect(screen.getByText(/Workload Bill Simulation/i)).toBeDefined();
    expect(screen.getByText(/Standard Rates \(\$\/1M\) Active/i)).toBeDefined();
    expect(screen.getByText(/Chatbot/i)).toBeDefined();
    expect(screen.getByText(/RAG \/ Agent/i)).toBeDefined();
  });
});
