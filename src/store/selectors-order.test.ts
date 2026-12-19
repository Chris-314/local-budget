import { describe, expect, it } from "vitest";
import { selectDashboardCategories, selectDashboardKinds } from "./selectors";

describe("dashboard order selectors", () => {
  it("applies saved order and appends new settings", () => {
    const state = {
      transactions: {
        kinds: [{ value: "first" }, { value: "second" }, { value: "new" }],
        categories: [{ value: "a" }, { value: "b" }, { value: "new" }],
        dashboardOrder: { kinds: ["second", "first"], categories: ["b", "missing", "a"] },
      },
    } as never;
    expect(selectDashboardKinds(state).map(item => item.value)).toEqual(["second", "first", "new"]);
    expect(selectDashboardCategories(state).map(item => item.value)).toEqual(["b", "a", "new"]);
  });
});
