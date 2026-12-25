// 판의 칸 하나. 칸 종류에 따라 모양이 다르다. (시안 A)
// - 자치구: 위쪽에 가격대 색 띠 + 이름 + 땅값
// - 랜드마크: 보라 띠 + 아이콘 + 이름 + 땅값
// - 탈것: 진한 바탕 + 아이콘 + 이름 + 땅값
// - 모서리(시작·무인도·발전기금·자유여행), 카드, 납부칸: 아이콘 + 이름
// 주인이 있으면 아래쪽에 주인 색 막대를 그린다.

import type { CSSProperties, ReactNode } from "react";
import type { Cell } from "../game/board/cellTypes";
import { isProperty } from "../game/board/cellTypes";
import { cellGridPosition, isCornerCell } from "./boardLayout";
import { CellIcon } from "./CellIcon";
import { describeCell, type CellOwner } from "./cellDescription";
import styles from "./BoardCell.module.css";
import playerColorStyles from "./playerColors.module.css";

type BoardCellProps = {
  cell: Cell;
  cellIndex: number;
  owner: CellOwner | null;
  /** 강조할 칸인지 (예: 땅 팔기 중 팔 수 있는 내 땅) */
  isHighlighted?: boolean;
  /** 이 칸에 서 있는 말들 */
  children?: ReactNode;
};

export function BoardCell({
  cell,
  cellIndex,
  owner,
  isHighlighted = false,
  children,
}: BoardCellProps) {
  // [결정] 칸 자리는 grid-row/grid-column으로 정한다. 칸 번호마다 다른 값이라 CSS 파일이 아니라 style로 넣는다.
  const { row, column } = cellGridPosition(cellIndex);
  const position: CSSProperties = { gridRow: row, gridColumn: column };

  const classNames = [
    styles.cell,
    kindClassName(cell),
    isCornerCell(cellIndex) ? styles.corner : "",
    isHighlighted ? styles.highlighted : "",
  ];

  return (
    <li
      className={classNames.join(" ")}
      style={position}
      aria-label={describeCell(cell, cellIndex, owner)}
    >
      {bandClassName(cell) !== null && (
        <div className={`${styles.band} ${bandClassName(cell)}`} />
      )}
      <div className={styles.content}>
        <CellIcon cell={cell} className={styles.icon} />
        <span className={styles.name}>{cell.name}</span>
        {isProperty(cell) && (
          <span className={styles.price}>{cell.price}만</span>
        )}
      </div>
      <div className={styles.tokens}>{children}</div>
      {owner !== null && (
        <div
          className={`${styles.ownerBar} ${playerColorStyles[owner.colorId]}`}
        />
      )}
    </li>
  );
}

function kindClassName(cell: Cell): string {
  if (cell.kind === "vehicle") {
    return styles.vehicle;
  }
  if (cell.kind === "card" || cell.kind === "fundPayment") {
    return styles.special;
  }
  return "";
}

/** 위쪽 색 띠. 자치구는 가격대 색, 랜드마크는 보라. 띠가 없는 칸은 null */
function bandClassName(cell: Cell): string | null {
  if (cell.kind === "district") {
    return styles[`tier-${cell.tier}`];
  }
  if (cell.kind === "landmark") {
    return styles.landmarkBand;
  }
  return null;
}
