import { describe, expect, it } from "vitest";
import { moveItem } from "../move-item";

describe("moveItem", () => {
  it("moves an item to the requested position without mutating the source", () => {
    const source = ["first", "second", "third"];

    expect(moveItem(source, 0, 2)).toEqual(["second", "third", "first"]);
    expect(source).toEqual(["first", "second", "third"]);
  });

  it("returns a copy unchanged for invalid or unchanged positions", () => {
    const source = ["first", "second"];

    expect(moveItem(source, -1, 1)).toEqual(source);
    expect(moveItem(source, 0, 2)).toEqual(source);
    expect(moveItem(source, 1, 1)).toEqual(source);
    expect(moveItem(source, 0, 1)).not.toBe(source);
  });
});
