import { describe, expect, it } from "vitest";
import { createGame } from "./createGame";
import { gameReducer } from "./gameReducer";
import type { GameState } from "./gameTypes";
import { rankPlayers } from "./ranking";

/** 0번이 다른 사람의 강남구(38)에 도착해 파산하게 만든다 */
function bankruptCurrentPlayerOn(state: GameState, ownerId: number): GameState {
  const current = state.players[state.currentPlayerIndex];
  const prepared: GameState = {
    ...state,
    owners: state.owners.map((owner, index) =>
      index === 38 ? ownerId : owner === current.id ? null : owner,
    ),
    players: state.players.map((player) =>
      player.id === current.id ? { ...player, position: 30, cash: 10 } : player,
    ),
  };
  return gameReducer(prepared, { type: "rollDice", dice: [3, 5] });
}

describe("탈락 순서와 순위", () => {
  it("파산하면 몇 번째로 탈락했는지 기록한다", () => {
    let state = createGame(["가", "나", "다"]);
    state = bankruptCurrentPlayerOn(state, 2); // 가 탈락, 나 차례
    expect(state.players[0].eliminatedOrder).toBe(1);
    state = bankruptCurrentPlayerOn(state, 2); // 나 탈락
    expect(state.players[1].eliminatedOrder).toBe(2);
    expect(state.players[2].eliminatedOrder).toBeNull();
  });

  it("1위는 승자, 그다음은 늦게 탈락한 사람", () => {
    let state = createGame(["가", "나", "다"]);
    state = bankruptCurrentPlayerOn(state, 2);
    state = bankruptCurrentPlayerOn(state, 2);
    expect(
      rankPlayers(state).map(({ rank, player }) => `${rank}:${player.name}`),
    ).toEqual(["1:다", "2:나", "3:가"]);
  });
});
