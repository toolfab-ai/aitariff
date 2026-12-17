import { createDefaultFilterRegistry, type FilterDefinition, FilterRegistry } from "@aitariff/core";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FilterPanel } from "../src/components/filters/FilterPanel.js";

describe("FilterPanel", () => {
  it("renders default provider, vision and context controls from the registry", () => {
    const registry = createDefaultFilterRegistry({ providers: ["together", "groq"] });
    render(
      <FilterPanel
        registry={registry}
        values={{ provider: [], vision: false, context: 0 }}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "together" })).toBeDefined();
    expect(screen.getByRole("checkbox", { name: "Vision capable only" })).toBeDefined();
    expect(screen.getByRole("slider")).toBeDefined();
  });

  it("renders a newly registered filter with its control and reports changes", () => {
    const registry = createDefaultFilterRegistry({ providers: [] });
    const freeTier: FilterDefinition<boolean> = {
      id: "freeTier",
      label: "Free tier",
      category: "price",
      urlParam: "free",
      type: "boolean",
      predicate: (model) => model.inputPricePerMToken === 0,
    };
    registry.register(freeTier);
    const onChange = vi.fn();

    render(<FilterPanel registry={registry} values={{ freeTier: false }} onChange={onChange} />);

    fireEvent.click(screen.getByRole("checkbox", { name: "Free tier" }));
    expect(onChange).toHaveBeenCalledWith(freeTier, true);
  });

  it("renders a multi-value filter registered at runtime as toggle buttons", () => {
    const registry = new FilterRegistry();
    registry.register<string[]>({
      id: "gateway",
      label: "Gateways",
      category: "provider",
      urlParam: "gateways",
      type: "multi",
      options: [
        { label: "OpenRouter", value: "openrouter" },
        { label: "LiteLLM", value: "litellm" },
      ],
      predicate: (model, value) => value.includes(model.provider),
    });
    const onChange = vi.fn();

    render(
      <FilterPanel registry={registry} values={{ gateway: ["litellm"] }} onChange={onChange} />,
    );

    expect(screen.getByText("Gateways")).toBeDefined();
    expect(screen.getByRole("button", { name: "LiteLLM" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "OpenRouter" }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ id: "gateway" }), [
      "litellm",
      "openrouter",
    ]);
  });
});
