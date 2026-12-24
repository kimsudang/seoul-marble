import { describe, expect, it } from "vitest";
import { createSampleGameState } from "./sampleGameState";

// 예시 상태가 의도한 장면(땅 주인 여러 명, 한 칸에 말 두 개)이 되는지 확인한다.
// 예시를 만드는 중 행동이 무시되면(예: 더블로 endTurn이 막힘) 장면이 달라지므로 여기서 잡는다.
describe("createSampleGameState", () => {
  it("네 명이 땅을 나눠 갖고, 1번과 2번 말이 13번 칸에 함께 있다", () => {
    const state = createSampleGameState();
    expect(state.owners[3]).toBe(0);
    expect(state.owners[5]).toBe(1);
    expect(state.owners[9]).toBe(2);
    expect(state.owners[12]).toBe(3);
    expect(state.owners[13]).toBe(1);
    expect(state.players[0].position).toBe(13);
    expect(state.players[1].position).toBe(13);
    expect(state.currentPlayerIndex).toBe(1);
  });
});
