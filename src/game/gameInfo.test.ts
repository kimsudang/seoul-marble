import { describe, expect, it } from "vitest";
import { GAME_TITLE } from "./gameInfo";

// 작업 01의 목적은 "테스트가 실제로 돌아가는지" 확인하는 것이다.
// 게임 규칙 테스트는 작업 02부터 추가한다.
describe("gameInfo", () => {
  it("게임 제목이 비어 있지 않다", () => {
    expect(GAME_TITLE.trim().length).toBeGreaterThan(0);
  });

  it("기존 상용 게임의 이름을 그대로 쓰지 않는다", () => {
    // AGENTS.md 9장 독창성 원칙을 코드로 확인한다.
    // [결정] 처음에는 "마블"·"부루"가 들어가면 실패하도록 했으나, 사용자가 정식 이름을 "서울마불"로 정해
    //        기존 상표 이름 자체("부루마불", "부루마블")를 쓰지 않는지만 확인하도록 바꿨다. (G09)
    expect(GAME_TITLE).not.toContain("부루마불");
    expect(GAME_TITLE).not.toContain("부루마블");
  });
});
