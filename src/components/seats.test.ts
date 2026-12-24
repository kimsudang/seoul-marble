import { describe, expect, it } from "vitest";
import { seatsForPlayerCount } from "./seats";

describe("seatsForPlayerCount", () => {
  it("2명은 아래·위, 3명은 왼쪽·위·오른쪽, 4명은 아래·왼쪽·위·오른쪽", () => {
    expect(seatsForPlayerCount(2)).toEqual(["bottom", "top"]);
    expect(seatsForPlayerCount(3)).toEqual(["left", "top", "right"]);
    expect(seatsForPlayerCount(4)).toEqual(["bottom", "left", "top", "right"]);
  });

  it("2~4명이 아니면 오류", () => {
    expect(() => seatsForPlayerCount(1)).toThrow();
    expect(() => seatsForPlayerCount(5)).toThrow();
  });
});
