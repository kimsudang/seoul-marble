// @vitest-environment jsdom
// 화면 흐름 테스트: 시작 → 차례 정하기 → 플레이 → (새로고침) 이어하기 → 그만하기
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/** Math.random이 정해 둔 값을 차례로 돌려주게 한다 (주사위 눈 고정) */
function fixRandom(values: number[]) {
  let index = 0;
  vi.spyOn(Math, "random").mockImplementation(
    () => values[index++ % values.length],
  );
}

describe("App 화면 흐름", () => {
  it("시작하기 → 차례 정하기 → 게임 시작, 그리고 새로고침 후 이어하기", () => {
    // 1번: 1+1 = 2, 2번: 6+6 = 12 → 2번이 먼저
    fixRandom([0, 0, 0.99, 0.99]);
    render(<App />);
    fireEvent.change(screen.getByRole("textbox", { name: "1번 이름" }), {
      target: { value: "철수" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "2번 이름" }), {
      target: { value: "영희" },
    });
    fireEvent.click(screen.getByRole("button", { name: "시작하기" }));

    expect(screen.getByRole("heading", { name: "차례 정하기" })).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "철수님 주사위 굴리기" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "영희님 주사위 굴리기" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "게임 시작" }));
    expect(screen.getByText("영희님 차례예요.")).toBeTruthy();

    // 새로고침: 화면을 지우고 다시 그린다
    cleanup();
    render(<App />);
    expect(screen.getByRole("textbox", { name: "1번 이름" })).toHaveProperty(
      "value",
      "철수",
    );
    fireEvent.click(screen.getByRole("button", { name: "이어하기" }));
    expect(screen.getByText("영희님 차례예요.")).toBeTruthy();
  });

  it("그만하기를 확인하면 저장이 지워지고 시작 화면으로 간다", () => {
    fixRandom([0, 0, 0.99, 0.99]);
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "시작하기" }));
    fireEvent.click(
      screen.getByRole("button", { name: "플레이어 1님 주사위 굴리기" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "플레이어 2님 주사위 굴리기" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "게임 시작" }));

    fireEvent.click(screen.getByRole("button", { name: "그만하기" }));
    const dialog = screen.getByRole("alertdialog");
    fireEvent.click(dialog.querySelector("button") as HTMLButtonElement);
    expect(screen.getByRole("button", { name: "시작하기" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "이어하기" })).toBeNull();
    expect(localStorage.getItem("seoul-marble:game")).toBeNull();
  });
});
