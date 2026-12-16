import type { ModelPrice } from "@llm-comparator/core";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ModelTable } from "../src/components/arbitrage/ModelTable.js";

const makeModel = (id: string, canonicalName: string, inputPrice: number): ModelPrice => ({
  id,
  provider: "test-provider",
  canonicalName,
  inputPricePerMToken: inputPrice,
  outputPricePerMToken: inputPrice * 2,
  cacheReadPricePerMToken: inputPrice * 0.5,
  contextLength: 128000,
  modalities: ["text"],
  supportsFunctionCalling: true,
  mode: "chat",
});

describe("ModelTable", () => {
  it("preserves sorted order of canonical groups based on input models order", () => {
    // Model B has lower price, Model A has higher price
    const modelB = makeModel("b-host", "model-b", 1.0);
    const modelA = makeModel("a-host", "model-a", 10.0);

    // Case 1: sorted ascending (model-b first, then model-a)
    const { unmount } = render(<ModelTable models={[modelB, modelA]} />);
    const cardsAsc = screen.getAllByRole("article");
    expect(cardsAsc[0]?.getAttribute("data-canonical")).toBe("model-b");
    expect(cardsAsc[1]?.getAttribute("data-canonical")).toBe("model-a");
    unmount();

    // Case 2: sorted descending (model-a first, then model-b)
    render(<ModelTable models={[modelA, modelB]} />);
    const cardsDesc = screen.getAllByRole("article");
    expect(cardsDesc[0]?.getAttribute("data-canonical")).toBe("model-a");
    expect(cardsDesc[1]?.getAttribute("data-canonical")).toBe("model-b");
  });
});
