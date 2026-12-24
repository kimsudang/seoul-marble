// 인원별 플레이어 정보 자리.
// [결정] 첫 사람부터 시계 방향으로 앉는다. 말이 판을 도는 방향과 같아 차례가 자연스럽게 돈다. (docs/결정사항.md 플레이 화면 자리)
//        2명: 아래·위 / 3명: 왼쪽·위·오른쪽 (사용자 결정) / 4명: 아래·왼쪽·위·오른쪽

export type Seat = "bottom" | "left" | "top" | "right";

const SEATS_BY_PLAYER_COUNT: Record<number, readonly Seat[]> = {
  2: ["bottom", "top"],
  3: ["left", "top", "right"],
  4: ["bottom", "left", "top", "right"],
};

/** 플레이어 id 순서대로 앉을 자리. 2~4명만 받는다. */
export function seatsForPlayerCount(playerCount: number): readonly Seat[] {
  const seats = SEATS_BY_PLAYER_COUNT[playerCount];
  if (seats === undefined) {
    throw new Error(
      `자리 배치는 2~4명만 있습니다. (받은 인원: ${playerCount})`,
    );
  }
  return seats;
}
