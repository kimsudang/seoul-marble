// @vitest-environment jsdom
// 플레이 화면 테스트: 버튼을 누르면 게임이 진행되고, 할 수 없는 일의 버튼은 보이지 않거나 꺼져 있는지.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createGame } from "../game/turn/createGame";
import type { DicePair } from "../game/turn/gameTypes";
import { GameScreen } from "./GameScreen";
import { DEFAULT_PLAYER_COLORS } from "./playerColors";

afterEach(cleanup);

/** 정해 둔 눈을 차례로 내놓는 주사위 */
function fixedDice(rolls: DicePair[]): () => DicePair {
  let index = 0;
  return () => rolls[index++];
}

/** 테스트용 기본 속성: 이름 목록으로 새 게임 */
function screenProps(names: string[]) {
  return {
    settings: {
      playerNames: names,
      playerColors: DEFAULT_PLAYER_COLORS.slice(0, names.length),
    },
    initialState: createGame(names),
    onStateChange: () => {},
    onShowResult: () => {},
    onQuit: () => {},
  };
}

function renderGame(rolls: DicePair[], names = ["철수", "영희"]) {
  render(
    <GameScreen
      {...screenProps(names)}
      rollDice={fixedDice(rolls)}
      moveStepMs={0}
    />,
  );
}

describe("GameScreen", () => {
  it("인원만큼 플레이어 정보 자리를 그리고, 첫 사람이 차례다", () => {
    renderGame([], ["가", "나", "다", "라"]);
    expect(screen.getAllByRole("region")).toHaveLength(4);
    expect(
      screen
        .getByRole("region", { name: "가 정보" })
        .getAttribute("aria-current"),
    ).toBe("true");
    expect(screen.getByText("가님 차례예요.")).toBeTruthy();
  });

  it("주사위를 굴리면 말이 도착한 뒤 살지 묻고, 사면 현금과 땅 수가 바뀐다", async () => {
    renderGame([[1, 2]]);
    fireEvent.click(screen.getByRole("button", { name: "주사위 굴리기" }));
    expect(await screen.findByText("강북구를 60만에 살까요?")).toBeTruthy();
    expect(screen.getByRole("img", { name: "주사위 1" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "사기" }));
    expect(screen.getByText("강북구를 60만에 샀어요.")).toBeTruthy();
    const panel = screen.getByRole("region", { name: "철수 정보" });
    expect(panel.textContent).toContain("현금 1440만");
    expect(panel.textContent).toContain("땅 1칸");
  });

  it("안 사고 다음 사람을 누르면 차례가 넘어간다", async () => {
    renderGame([[1, 2]]);
    fireEvent.click(screen.getByRole("button", { name: "주사위 굴리기" }));
    // 말이 도착할 때까지 버튼이 꺼져 있으므로, 도착 안내가 나온 뒤에 누른다.
    await screen.findByText("강북구를 60만에 살까요?");
    fireEvent.click(screen.getByRole("button", { name: "안 사고 다음 사람" }));
    expect(screen.getByText("영희님 차례예요.")).toBeTruthy();
    expect(
      screen
        .getByRole("region", { name: "영희 정보" })
        .getAttribute("aria-current"),
    ).toBe("true");
  });

  it("말이 움직이는 동안에는 버튼이 꺼져 있다", () => {
    render(
      <GameScreen
        {...screenProps(["철수", "영희"])}
        rollDice={() => [1, 2]}
        moveStepMs={10_000}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "주사위 굴리기" }));
    expect(screen.getByText("이동 중…")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "사기" }).hasAttribute("disabled"),
    ).toBe(true);
  });

  it("더블이면 다음 사람 버튼 대신 한 번 더 굴리기가 나온다", async () => {
    renderGame([[1, 1]]);
    fireEvent.click(screen.getByRole("button", { name: "주사위 굴리기" }));
    expect(
      await screen.findByRole("button", { name: "한 번 더 굴리기" }),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: /다음 사람/ })).toBeNull();
  });

  it("그만하기를 누르면 확인 상자가 뜨고, 계속하기를 누르면 닫힌다", () => {
    renderGame([]);
    fireEvent.click(screen.getByRole("button", { name: "그만하기" }));
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "계속하기" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
});
