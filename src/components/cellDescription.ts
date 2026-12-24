// 칸을 말로 설명하는 함수. 스크린 리더(aria-label)와 테스트에서 칸을 찾을 때 쓴다.
// [결정] 컴포넌트 파일(BoardCell.tsx)과 분리한다. 컴포넌트가 아닌 것을 함께 내보내면 개발 중 화면 즉시 갱신(Fast Refresh)이 동작하지 않는다.

import type { Cell } from "../game/board/cellTypes";
import { isProperty } from "../game/board/cellTypes";
import type { PlayerColorId } from "./playerColors";

/** 칸의 주인. 화면에 그릴 정보만 담는다. */
export type CellOwner = { name: string; colorId: PlayerColorId };

/** 예: "3번 강북구, 땅값 60만, 주인 플레이어 1" / "7번 카드" */
export function describeCell(
  cell: Cell,
  cellIndex: number,
  owner: CellOwner | null,
): string {
  const parts = [`${cellIndex}번 ${cell.name}`];
  if (isProperty(cell)) {
    parts.push(`땅값 ${cell.price}만`);
    parts.push(owner === null ? "주인 없음" : `주인 ${owner.name}`);
  }
  return parts.join(", ");
}
