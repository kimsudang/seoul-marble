import { describe, expect, it } from "vitest";
import {
  draftToSettings,
  reorderSettings,
  resolveDuplicateColors,
} from "./gameSettings";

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

describe("resolveDuplicateColors", () => {
  it("2명일 때 1번이 초록을 고른 뒤 3명으로 늘리면, 3번은 남는 색으로 바뀐다", () => {
    const draft = {
      playerCount: 3,
      names: ["", "", "", ""],
      colors: ["green", "blue", "green", "yellow"] as const,
    };
    const resolved = resolveDuplicateColors({
      ...draft,
      colors: [...draft.colors],
    });
    expect(resolved.colors.slice(0, 3)).toEqual(["green", "blue", "red"]);
  });

  it("겹치지 않으면 그대로", () => {
    const colors: ("red" | "blue" | "green" | "yellow")[] = [
      "red",
      "blue",
      "green",
      "yellow",
    ];
    expect(
      resolveDuplicateColors({
        playerCount: 4,
        names: ["", "", "", ""],
        colors,
      }).colors,
    ).toEqual(colors);
  });
});
