// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createGame } from "../game/turn/createGame";
import type { GameState } from "../game/turn/gameTypes";
import { ResultScreen } from "./ResultScreen";

afterEach(cleanup);

describe("ResultScreen", () => {
  it("승자와 순위, 턴 수를 보여준다", () => {
    const base = createGame(["가", "나", "다"]);
    const state: GameState = {
      ...base,
      phase: "finished",
      winnerId: 2,
      turnNumber: 12,
      players: base.players.map((player) =>
        player.id === 2
          ? player
          : {
              ...player,
              isBankrupt: true,
              cash: 0,
              eliminatedOrder: player.id + 1,
            },
      ),
    };
    render(
      <ResultScreen
        state={state}
        settings={{
          playerNames: ["가", "나", "다"],
          playerColors: ["red", "blue", "green"],
        }}
        onReplay={() => {}}
        onHome={() => {}}
      />,
    );
    expect(screen.getByRole("heading", { name: "다님 승리!" })).toBeTruthy();
    expect(screen.getByText(/12턴 만에 끝났어요/)).toBeTruthy();
    const rows = within(
      screen.getByRole("list", { name: "순위" }),
    ).getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual([
      "1위다승리",
      "2위나2번째 탈락",
      "3위가1번째 탈락",
    ]);
  });
});
