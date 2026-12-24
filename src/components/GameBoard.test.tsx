// @vitest-environment jsdom
// [결정] 화면 테스트만 가짜 브라우저(jsdom)에서 돌린다. 규칙 테스트는 기본 환경(node)이라 더 빠르다. (작업 06 D-6)
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BOARD_SIZE } from "../game/board/board";
import { createGame } from "../game/turn/createGame";
import type { GameState } from "../game/turn/gameTypes";
import { GameBoard } from "./GameBoard";
import { DEFAULT_PLAYER_COLORS } from "./playerColors";

afterEach(cleanup);

function renderBoard(state: GameState) {
  render(
    <GameBoard
      state={state}
      playerColors={DEFAULT_PLAYER_COLORS}
      center={<p>가운데</p>}
    />,
  );
}

function cellAt(cellIndex: number): HTMLElement {
  const cells = within(
    screen.getByRole("list", { name: "게임 판" }),
  ).getAllByRole("listitem");
  return cells[cellIndex];
}

describe("GameBoard", () => {
  it("40칸을 칸 번호 순서대로 그린다", () => {
    renderBoard(createGame(["가", "나"]));
    const cells = within(
      screen.getByRole("list", { name: "게임 판" }),
    ).getAllByRole("listitem");
    expect(cells).toHaveLength(BOARD_SIZE);
    expect(cells[0].getAttribute("aria-label")).toBe("0번 시작");
    expect(cells[3].getAttribute("aria-label")).toBe(
      "3번 강북구, 땅값 60만, 주인 없음",
    );
    expect(cells[38].getAttribute("aria-label")).toBe(
      "38번 강남구, 땅값 260만, 주인 없음",
    );
  });

  it("칸을 판의 테두리 자리에 놓는다 (시작은 오른쪽 아래, 무인도는 왼쪽 아래)", () => {
    renderBoard(createGame(["가", "나"]));
    expect(cellAt(0).style.gridRow).toBe("11");
    expect(cellAt(0).style.gridColumn).toBe("11");
    expect(cellAt(10).style.gridColumn).toBe("1");
  });

  it("말을 플레이어가 서 있는 칸에 그린다. 한 칸에 여러 명이면 모두 그린다", () => {
    let state = createGame(["가", "나", "다"]);
    state = {
      ...state,
      players: state.players.map((player) =>
        player.id === 2 ? { ...player, position: 5 } : player,
      ),
    };
    renderBoard(state);
    expect(within(cellAt(0)).getAllByRole("img")).toHaveLength(2);
    expect(
      within(cellAt(0)).getByRole("img", { name: "가의 말 (빨강)" }),
    ).toBeTruthy();
    expect(
      within(cellAt(5)).getByRole("img", { name: "다의 말 (초록)" }),
    ).toBeTruthy();
  });

  it("탈락한 사람의 말은 탈락으로 읽힌다", () => {
    let state = createGame(["가", "나"]);
    state = {
      ...state,
      players: state.players.map((player) =>
        player.id === 1 ? { ...player, isBankrupt: true } : player,
      ),
    };
    renderBoard(state);
    expect(
      screen.getByRole("img", { name: "나의 말 (파랑, 탈락)" }),
    ).toBeTruthy();
  });

  it("주인이 있는 칸에는 주인 이름이 나온다", () => {
    let state = createGame(["가", "나"]);
    state = {
      ...state,
      owners: state.owners.map((owner, index) => (index === 3 ? 1 : owner)),
    };
    renderBoard(state);
    expect(cellAt(3).getAttribute("aria-label")).toBe(
      "3번 강북구, 땅값 60만, 주인 나",
    );
  });

  it("가운데 영역에 받은 내용을 그린다", () => {
    renderBoard(createGame(["가", "나"]));
    expect(screen.getByText("가운데")).toBeTruthy();
  });
});
