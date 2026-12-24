// 말이 화면에서 "한 칸씩" 움직이게 하는 훅.
// [결정] 규칙 상태(GameState)의 위치는 주사위를 굴리는 순간 도착 칸으로 바로 바뀐다.
//        화면은 따로 "보이는 위치"를 들고, 정해진 간격마다 한 칸씩 따라가게 한다. (작업 07 D-11, D-12)
//        규칙은 애니메이션을 몰라도 되고, 애니메이션을 꺼도 규칙은 그대로다.
// [결정] 3번째 더블로 무인도에 보내질 때는 걸어가는 게 아니라 보내지는 것이므로 바로 옮긴다.

import { useEffect, useState } from "react";
import { BOARD_SIZE } from "../game/board/board";
import type { GameState, Player } from "../game/turn/gameTypes";

type AnimatedPositions = {
  /** 플레이어 id 순서대로 화면에 보일 칸 번호 */
  positions: readonly number[];
  /** 아직 따라가는 중인 말이 있는지. 이동 중에는 버튼을 끈다. */
  isMoving: boolean;
};

export function useAnimatedPositions(
  state: GameState,
  stepMs: number,
): AnimatedPositions {
  const players = state.players;
  const [positions, setPositions] = useState<readonly number[]>(() =>
    players.map((player) => player.position),
  );

  const isMoving = positions.some(
    (position, index) => position !== players[index].position,
  );
  const jumpingPlayerId =
    state.lastMove?.sentToDesertIsland === true
      ? state.currentPlayerIndex
      : null;

  useEffect(() => {
    if (!isMoving) {
      return;
    }
    const timer = setTimeout(() => {
      setPositions((current) => nextStep(current, players, jumpingPlayerId));
    }, stepMs);
    // 다음 칸으로 가기 전에 상태가 또 바뀌면 예약한 이동을 취소하고 새로 계산한다.
    return () => clearTimeout(timer);
  }, [players, positions, isMoving, jumpingPlayerId, stepMs]);

  return { positions, isMoving };
}

/** 모든 말을 목표 칸 쪽으로 한 칸씩 (무인도로 보내지는 말은 바로) 옮긴 위치 */
function nextStep(
  current: readonly number[],
  players: readonly Player[],
  jumpingPlayerId: number | null,
): number[] {
  return current.map((position, index) => {
    const target = players[index].position;
    if (position === target) {
      return position;
    }
    if (index === jumpingPlayerId) {
      return target;
    }
    return (position + 1) % BOARD_SIZE;
  });
}
