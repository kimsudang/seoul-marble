import { describe, expect, it } from "vitest";
import { draftToSettings, reorderSettings } from "./gameSettings";

describe("gameSettings", () => {
  it("인원만큼만 쓰고, 비운 이름은 플레이어 N, 앞뒤 공백은 지운다", () => {
    const settings = draftToSettings({
      playerCount: 3,
      names: [" 철수 ", "", "영희", "민수"],
      colors: ["red", "blue", "green", "yellow"],
    });
    expect(settings).toEqual({
      playerNames: ["철수", "플레이어 2", "영희"],
      playerColors: ["red", "blue", "green"],
    });
  });

  it("정한 차례 순서대로 이름과 색을 함께 줄 세운다", () => {
    const settings = {
      playerNames: ["가", "나", "다"],
      playerColors: ["red", "blue", "green"] as const,
    };
    expect(
      reorderSettings(
        {
          playerNames: [...settings.playerNames],
          playerColors: [...settings.playerColors],
        },
        [2, 0, 1],
      ),
    ).toEqual({
      playerNames: ["다", "가", "나"],
      playerColors: ["green", "red", "blue"],
    });
  });
});
