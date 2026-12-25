// 브라우저 저장(localStorage): 새로고침해도 이어하기. (docs/결정사항.md T04)
// [결정] 진행 중인 게임은 행동마다 저장하고, 시작 화면의 [이어하기]로 불러온다.
//        게임이 끝나거나 [그만하기]를 누르면 지운다. 시작 화면에 입력한 값은 따로 기억해 다음에 채워 둔다.
// [결정] 저장 내용에 version을 붙인다. 규칙 상태의 모양이 바뀌면 version을 올려, 옛 저장은 읽지 않고 버린다.
// [미정] 저장이 깨졌거나 저장소를 쓸 수 없을 때: 지금은 사용자에게 알리지 않고 콘솔에 경고만 남기며 이어하기를 감춘다.
//        사용자에게 보여줄지 결정 필요 (AGENTS.md 에러 처리, T03)

import { BOARD_SIZE } from "./game/board/board";
import type { GameState } from "./game/turn/gameTypes";
import {
  createDefaultDraft,
  MAX_PLAYER_COUNT,
  resolveDuplicateColors,
  type GameSettings,
  type SetupDraft,
} from "./gameSettings";
import { isPlayerColorId } from "./components/playerColors";

const SAVE_VERSION = 1;
const GAME_KEY = "seoul-marble:game";
const SETUP_KEY = "seoul-marble:setup";

export type SavedGame = {
  settings: GameSettings;
  state: GameState;
};

type StoredGame = SavedGame & { version: number };

// 1. 진행 중인 게임

export function saveGame(saved: SavedGame): void {
  const stored: StoredGame = { version: SAVE_VERSION, ...saved };
  writeItem(GAME_KEY, JSON.stringify(stored));
}

export function loadSavedGame(): SavedGame | null {
  const parsed = readJson(GAME_KEY);
  if (parsed === null) {
    return null;
  }
  if (!isStoredGame(parsed)) {
    console.warn(
      "저장된 게임을 읽을 수 없어 지웠습니다. (버전이 다르거나 내용이 깨짐)",
    );
    clearSavedGame();
    return null;
  }
  return { settings: parsed.settings, state: parsed.state };
}

export function clearSavedGame(): void {
  removeItem(GAME_KEY);
}

// 2. 시작 화면에 입력한 값

export function saveSetupDraft(draft: SetupDraft): void {
  writeItem(SETUP_KEY, JSON.stringify({ version: SAVE_VERSION, draft }));
}

export function loadSetupDraft(): SetupDraft {
  const parsed = readJson(SETUP_KEY);
  if (
    parsed === null ||
    !isRecord(parsed) ||
    parsed.version !== SAVE_VERSION ||
    !isSetupDraft(parsed.draft)
  ) {
    return createDefaultDraft();
  }
  return resolveDuplicateColors(parsed.draft);
}

// 3. 모양 검사
// [주의] 저장소의 값은 사용자가 고칠 수도 있고 옛 버전일 수도 있다. 화면이 깨지지 않을 만큼만 확인한다.

function isStoredGame(value: unknown): value is StoredGame {
  if (!isRecord(value) || value.version !== SAVE_VERSION) {
    return false;
  }
  const { settings, state } = value;
  if (!isRecord(settings) || !isRecord(state)) {
    return false;
  }
  const names = settings.playerNames;
  const colors = settings.playerColors;
  if (
    !Array.isArray(names) ||
    !Array.isArray(colors) ||
    !colors.every(isPlayerColorId)
  ) {
    return false;
  }
  return (
    Array.isArray(state.players) &&
    state.players.length === names.length &&
    state.players.length === colors.length &&
    Array.isArray(state.owners) &&
    state.owners.length === BOARD_SIZE &&
    typeof state.phase === "string" &&
    typeof state.currentPlayerIndex === "number"
  );
}

function isSetupDraft(value: unknown): value is SetupDraft {
  return (
    isRecord(value) &&
    typeof value.playerCount === "number" &&
    value.playerCount >= 2 &&
    value.playerCount <= MAX_PLAYER_COUNT &&
    Array.isArray(value.names) &&
    value.names.length === MAX_PLAYER_COUNT &&
    value.names.every((name) => typeof name === "string") &&
    Array.isArray(value.colors) &&
    value.colors.length === MAX_PLAYER_COUNT &&
    value.colors.every(isPlayerColorId)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// 4. 저장소 읽기·쓰기
// [주의] 사생활 보호 모드 등에서는 localStorage가 막혀 오류가 날 수 있다. 게임은 계속 되도록 경고만 남긴다.

function readJson(key: string): unknown {
  try {
    const text = localStorage.getItem(key);
    return text === null ? null : JSON.parse(text);
  } catch (error) {
    console.warn(`브라우저 저장소를 읽지 못했습니다. (${key})`, error);
    return null;
  }
}

function writeItem(key: string, text: string): void {
  try {
    localStorage.setItem(key, text);
  } catch (error) {
    console.warn(
      `브라우저 저장소에 쓰지 못했습니다. 새로고침하면 이어할 수 없습니다. (${key})`,
      error,
    );
  }
}

function removeItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn(`브라우저 저장소에서 지우지 못했습니다. (${key})`, error);
  }
}
