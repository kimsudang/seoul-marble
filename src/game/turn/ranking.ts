// 결과 화면의 순위.
// [결정] 1위는 승자, 그다음은 늦게 탈락한 사람일수록 높은 순위. (작업 08 D-6)

import type { GameState, Player } from "./gameTypes";

export type RankedPlayer = { rank: number; player: Player };

export function rankPlayers(state: GameState): RankedPlayer[] {
  const survivors = state.players.filter((player) => !player.isBankrupt);
  // 늦게 탈락한 사람(탈락 순서 번호가 큰 사람)이 앞
  const eliminated = state.players
    .filter((player) => player.isBankrupt)
    .sort(
      (first, second) =>
        (second.eliminatedOrder ?? 0) - (first.eliminatedOrder ?? 0),
    );
  return [...survivors, ...eliminated].map((player, index) => ({
    rank: index + 1,
    player,
  }));
}
