// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createDefaultDraft, type SetupDraft } from "../gameSettings";
import { SetupScreen } from "./SetupScreen";

afterEach(cleanup);

/** 입력값을 실제처럼 바꿔 가며 그리는 감싸개 */
function Harness({
  onStart = () => {},
}: {
  onStart?: (draft: SetupDraft) => void;
}) {
  const [draft, setDraft] = useState(createDefaultDraft());
  return (
    <SetupScreen
      draft={draft}
      onDraftChange={setDraft}
      hasSavedGame={false}
      onStart={() => onStart(draft)}
      onContinue={() => {}}
    />
  );
}

describe("SetupScreen", () => {
  it("인원 카드를 고르면 그 수만큼 이름 칸이 생긴다", () => {
    render(<Harness />);
    expect(screen.getAllByRole("textbox")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: /4명/ }));
    expect(screen.getAllByRole("textbox")).toHaveLength(4);
    expect(
      screen.getByRole("button", { name: /4명/ }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("이름은 8자까지, 비워 두면 기본 이름이 회색으로 보인다", () => {
    render(<Harness />);
    const input = screen.getByRole("textbox", { name: "1번 이름" });
    expect(input.getAttribute("maxLength")).toBe("8");
    expect(input.getAttribute("placeholder")).toBe("플레이어 1");
  });

  it("다른 사람이 고른 색은 고를 수 없다", () => {
    render(<Harness />);
    const firstColors = screen.getByRole("radiogroup", { name: "1번 말 색" });
    // 2번이 파랑을 쓰고 있으므로 1번의 파랑은 꺼져 있다
    expect(
      firstColors
        .querySelector('[aria-label="파랑"]')
        ?.hasAttribute("disabled"),
    ).toBe(true);
    fireEvent.click(
      firstColors.querySelector('[aria-label="보라"]') as HTMLButtonElement,
    );
    expect(
      firstColors
        .querySelector('[aria-label="보라"]')
        ?.getAttribute("aria-checked"),
    ).toBe("true");
    const secondColors = screen.getByRole("radiogroup", { name: "2번 말 색" });
    expect(
      secondColors
        .querySelector('[aria-label="보라"]')
        ?.hasAttribute("disabled"),
    ).toBe(true);
    expect(
      secondColors
        .querySelector('[aria-label="빨강"]')
        ?.hasAttribute("disabled"),
    ).toBe(false);
  });

  it("시작하기를 누르면 입력값을 넘긴다", () => {
    const onStart = vi.fn();
    render(<Harness onStart={onStart} />);
    fireEvent.change(screen.getByRole("textbox", { name: "1번 이름" }), {
      target: { value: "철수" },
    });
    fireEvent.click(screen.getByRole("button", { name: "시작하기" }));
    expect(onStart.mock.calls[0][0].names[0]).toBe("철수");
  });

  it("인원을 늘려도 같은 색이 생기지 않는다 (3명 같은 색 버그)", () => {
    render(<Harness />);
    const firstColors = screen.getByRole("radiogroup", { name: "1번 말 색" });
    fireEvent.click(
      firstColors.querySelector('[aria-label="초록"]') as HTMLButtonElement,
    );
    fireEvent.click(screen.getByRole("button", { name: /3명/ }));
    const checked = [1, 2, 3].map((number) =>
      screen
        .getByRole("radiogroup", { name: `${number}번 말 색` })
        .querySelector('[aria-checked="true"]')
        ?.getAttribute("aria-label"),
    );
    expect(new Set(checked).size).toBe(3);
  });
});
