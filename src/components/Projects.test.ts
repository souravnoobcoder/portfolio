import { describe, expect, it } from "vitest";
import { move } from "./Projects";

const sizes = [5, 2];

describe("move", () => {
  it("wraps around the ends of a row", () => {
    expect(move({ row: 0, cols: [4, 0] }, "right", sizes)).toEqual({ row: 0, cols: [0, 0] });
    expect(move({ row: 1, cols: [3, 0] }, "left", sizes)).toEqual({ row: 1, cols: [3, 1] });
  });

  it("changes row without losing either row's column", () => {
    expect(move({ row: 0, cols: [3, 1] }, "down", sizes)).toEqual({ row: 1, cols: [3, 1] });
  });

  it("returns null past the first and last row so the page can scroll", () => {
    expect(move({ row: 0, cols: [0, 0] }, "up", sizes)).toBeNull();
    expect(move({ row: 1, cols: [0, 0] }, "down", sizes)).toBeNull();
  });
});
