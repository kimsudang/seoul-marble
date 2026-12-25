// 게임 시작 설정: 시작 화면에서 고른 인원·이름·말 색.
// [결정] 말 색은 규칙 상태(GameState)에 넣지 않고 화면 설정으로 따로 들고 다닌다. 색은 규칙과 무관한 표시 정보다. (작업 06 3-6)

import {
  DEFAULT_PLAYER_COLORS,
  PLAYER_COLOR_CHOICES,
  type PlayerColorId,
} from "./components/playerColors";

/** 이름 최대 길이. 정보 자리와 안내 문구에 들어가는 길이. (작업 08 D-2) */
export const MAX_NAME_LENGTH = 8;
export const MAX_PLAYER_COUNT = 4;

/**
 * 시작 화면에서 입력 중인 값. 이름·색은 항상 4칸을 들고 있고, 앞에서부터 인원만큼 쓴다.
 * 인원을 4명 → 2명 → 4명으로 바꿔도 3·4번째 입력이 지워지지 않게 하기 위해서다.
 */
export type SetupDraft = {
  playerCount: number;
  names: string[];
  colors: PlayerColorId[];
};

/** 게임에 넘기는 설정. 차례 순서대로 정렬된 이름과 색 */
export type GameSettings = {
  playerNames: string[];
  playerColors: PlayerColorId[];
};

export function createDefaultDraft(): SetupDraft {
  return {
    playerCount: 2,
    names: ["", "", "", ""],
    colors: [...DEFAULT_PLAYER_COLORS],
  };
}

/**
 * 인원 안에서 같은 색을 쓰는 사람이 있으면, 뒷사람의 색을 남는 색 중 첫 번째로 바꾼다. (작업 08 D-4)
 * [주의] 인원을 늘리면 그동안 보이지 않던 칸의 색이 앞사람과 겹칠 수 있다.
 *        예: 2명일 때 1번이 초록을 고른 뒤 3명으로 늘리면 3번(기본 초록)과 겹친다. 그래서 인원을 바꿀 때 꼭 부른다.
 */
export function resolveDuplicateColors(draft: SetupDraft): SetupDraft {
  const colors = [...draft.colors];
  for (let index = 0; index < draft.playerCount; index++) {
    const usedBefore = colors.slice(0, index);
    if (usedBefore.includes(colors[index])) {
      const used = colors.slice(0, draft.playerCount);
      const free = PLAYER_COLOR_CHOICES.find((color) => !used.includes(color));
      // 6색 중 최대 4명이므로 남는 색은 항상 있다.
      if (free !== undefined) {
        colors[index] = free;
      }
    }
  }
  return { ...draft, colors };
}

/** 비워 둔 이름은 "플레이어 N"으로 (작업 08 D-2) */
export function defaultPlayerName(index: number): string {
  return `플레이어 ${index + 1}`;
}

/** 입력 중인 값 → 입력 순서대로의 설정 (아직 차례 순서를 정하기 전) */
export function draftToSettings(draft: SetupDraft): GameSettings {
  const indexes = Array.from(
    { length: draft.playerCount },
    (_, index) => index,
  );
  return {
    playerNames: indexes.map(
      (index) => draft.names[index].trim() || defaultPlayerName(index),
    ),
    playerColors: indexes.map((index) => draft.colors[index]),
  };
}

/** 주사위로 정한 차례 순서(입력 순서의 번호 목록)대로 설정을 다시 줄 세운다 */
export function reorderSettings(
  settings: GameSettings,
  order: readonly number[],
): GameSettings {
  return {
    playerNames: order.map((index) => settings.playerNames[index]),
    playerColors: order.map((index) => settings.playerColors[index]),
  };
}
