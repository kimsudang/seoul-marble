// @vitest-environment jsdom
// localStorage가 있는 가짜 브라우저에서 저장·불러오기를 확인한다.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createGame } from "./game/turn/createGame";
import { createDefaultDraft } from "./gameSettings";
import {
  clearSavedGame,
  loadSavedGame,
  loadSetupDraft,
  saveGame,
  saveSetupDraft,
} from "./savedGame";

const SETTINGS = {
  playerNames: ["철수", "영희"],
  playerColors: ["red" as const, "purple" as const],
};

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("진행 중인 게임 저장", () => {
  it("저장한 게임을 그대로 불러온다", () => {
    const state = createGame(["철수", "영희"]);
    saveGame({ settings: SETTINGS, state });
    expect(loadSavedGame()).toEqual({ settings: SETTINGS, state });
  });

  it("저장이 없으면 null", () => {
    expect(loadSavedGame()).toBeNull();
  });

  it("지우면 더는 불러오지 않는다", () => {
    saveGame({ settings: SETTINGS, state: createGame(["철수", "영희"]) });
    clearSavedGame();
    expect(loadSavedGame()).toBeNull();
  });

  it("깨진 저장이나 다른 버전은 버리고 경고를 남긴다", () => {
    localStorage.setItem("seoul-marble:game", "{깨진 내용");
    expect(loadSavedGame()).toBeNull();

    localStorage.setItem("seoul-marble:game", JSON.stringify({ version: 999 }));
    expect(loadSavedGame()).toBeNull();
    expect(localStorage.getItem("seoul-marble:game")).toBeNull();
    expect(console.warn).toHaveBeenCalled();
  });

  it("인원과 색 수가 맞지 않으면 버린다", () => {
    saveGame({
      settings: { ...SETTINGS, playerColors: ["red"] },
      state: createGame(["철수", "영희"]),
    });
    expect(loadSavedGame()).toBeNull();
  });
});

describe("시작 화면 입력 기억", () => {
  it("저장한 입력을 불러오고, 없거나 깨졌으면 기본값", () => {
    expect(loadSetupDraft()).toEqual(createDefaultDraft());
    const draft = {
      playerCount: 3,
      names: ["가", "나", "", ""],
      colors: createDefaultDraft().colors,
    };
    saveSetupDraft(draft);
    expect(loadSetupDraft()).toEqual(draft);

    localStorage.setItem(
      "seoul-marble:setup",
      JSON.stringify({ version: 1, draft: { playerCount: 9 } }),
    );
    expect(loadSetupDraft()).toEqual(createDefaultDraft());
  });
});
