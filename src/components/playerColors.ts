// 플레이어 말 색.
// [결정] 말 색은 게임 시작 때 인원과 함께 플레이어가 고른다. (2026-12-25 사용자 결정, 작업 08에서 구현)
//        작업 06에서는 고르는 화면이 없으므로 앞사람부터 DEFAULT_PLAYER_COLORS 순서로 정해 둔다.
// [미정] 고를 수 있는 색의 종류·개수, 같은 색 중복 허용 여부는 작업 08에서 정한다.
// [주의] 실제 색값은 src/styles/global.css의 --color-player-* 변수에 있다. 색을 추가하면 두 곳을 함께 고친다.

export type PlayerColorId = "red" | "blue" | "green" | "yellow";

export const DEFAULT_PLAYER_COLORS: readonly PlayerColorId[] = [
  "red",
  "blue",
  "green",
  "yellow",
];

/** 화면에 읽어 줄 색 이름 (스크린 리더, 안내 문구용) */
export const PLAYER_COLOR_NAMES: Record<PlayerColorId, string> = {
  red: "빨강",
  blue: "파랑",
  green: "초록",
  yellow: "노랑",
};
