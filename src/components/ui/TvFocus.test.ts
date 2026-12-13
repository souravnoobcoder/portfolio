import { describe, expect, it } from "vitest";
import { nearestInDirection } from "./TvFocus";

const tile = (left: number, top: number) => ({ left, top, width: 100, height: 60 });

describe("nearestInDirection", () => {
  // 2x2 grid, plus one tile far down-right that must never win a sideways move.
  const a = tile(0, 0);
  const b = tile(120, 0);
  const c = tile(0, 80);
  const d = tile(120, 80);
  const far = tile(300, 900);
  const others = [b, c, d, far];

  it("moves along the row and the column", () => {
    expect(nearestInDirection(a, others, "right")).toBe(0);
    expect(nearestInDirection(a, others, "down")).toBe(1);
  });

  it("returns -1 at an edge instead of jumping diagonally", () => {
    expect(nearestInDirection(b, [a, c, d, far], "right")).toBe(-1);
    expect(nearestInDirection(a, others, "up")).toBe(-1);
  });
});
