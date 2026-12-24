// 칸 아이콘. 시안 A처럼 둥근 선으로 그린 단순한 SVG다.
// [결정] 그림 파일 대신 SVG를 코드에 직접 그린다. 크기를 키워도 선명하고, 색은 currentColor라 글자색(테마)을 따른다.
//        직접 그린 그림이라 외부 라이선스 문제가 없다. (docs/결정사항.md D02, 작업 06 D-1)
// [주의] 모든 아이콘은 24×24 기준 좌표로 그린다. 크기는 CSS(--size-cell-icon)에서 정한다.

import type { ReactNode } from "react";
import type { Cell, LandmarkId, VehicleId } from "../game/board/cellTypes";

type CellIconProps = {
  cell: Cell;
  className?: string;
};

export function CellIcon({ cell, className }: CellIconProps) {
  const paths = iconPaths(cell);
  if (paths === null) {
    return null;
  }
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths}
    </svg>
  );
}

/** 칸 종류(와 탈것·랜드마크 id)별 그림. 자치구는 띠 색으로 구분하므로 아이콘이 없다. */
function iconPaths(cell: Cell): ReactNode {
  switch (cell.kind) {
    case "start":
      // 진행 방향(왼쪽) 화살표
      return (
        <>
          <path d="M19 12H5" />
          <path d="M11 6l-6 6 6 6" />
        </>
      );
    case "desertIsland":
      // 야자수와 섬
      return (
        <>
          <path d="M12 21v-9" />
          <path d="M12 12c-1-3-4-4-7-3" />
          <path d="M12 12c1-3 4-4 7-3" />
          <path d="M12 12c-2-1-3-4-1-7" />
          <path d="M4 21c3-2 13-2 16 0" />
        </>
      );
    case "developmentFund":
      // 동전 더미
      return (
        <>
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6v4c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
          <path d="M5 10v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4" />
          <path d="M5 14v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4" />
        </>
      );
    case "freeTravel":
      // 여행 가방
      return (
        <>
          <rect x="4" y="7" width="16" height="13" rx="2" />
          <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          <path d="M9 11v5M15 11v5" />
        </>
      );
    case "fundPayment":
      // 동전을 넣는 모양
      return (
        <>
          <circle cx="12" cy="14" r="6" />
          <path d="M12 11v6M10 13h4" />
          <path d="M12 2v4M10 4l2 2 2-2" />
        </>
      );
    case "card":
      // 겹친 카드
      return (
        <>
          <rect x="4" y="6" width="12" height="15" rx="2" />
          <path d="M8 3h10a2 2 0 0 1 2 2v13" />
        </>
      );
    case "vehicle":
      return vehicleIcon(cell.id);
    case "landmark":
      return landmarkIcon(cell.id);
    case "district":
      return null;
  }
}

function vehicleIcon(id: VehicleId): ReactNode {
  switch (id) {
    case "ttareungi":
      // 자전거
      return (
        <>
          <circle cx="6" cy="16" r="4" />
          <circle cx="18" cy="16" r="4" />
          <path d="M6 16l4-8h5l3 8" />
          <path d="M10 8l2 8h-6" />
          <path d="M9 6h3" />
        </>
      );
    case "subway":
      // 지하철 (시안 A)
      return (
        <>
          <rect x="5" y="3" width="14" height="14" rx="3" />
          <path d="M5 10h14" />
          <path d="M9 14h.01M15 14h.01" />
          <path d="M8 21l2-4M16 21l-2-4" />
        </>
      );
    case "hangangBus":
      // 물 위의 배
      return (
        <>
          <path d="M3 15h18l-2 4H5z" />
          <path d="M6 15V9h12v6" />
          <path d="M9 12h.01M12 12h.01M15 12h.01" />
          <path d="M3 22c2-1 4-1 6 0s4 1 6 0 4-1 6 0" />
        </>
      );
    case "autonomousTaxi":
      // 자동차와 신호(자율주행)
      return (
        <>
          <path d="M5 17v-4l2-5h10l2 5v4" />
          <path d="M3 17h18v2H3z" />
          <circle cx="7.5" cy="14" r="1" />
          <circle cx="16.5" cy="14" r="1" />
          <path d="M10 4a3 3 0 0 1 4 0" />
        </>
      );
  }
}

function landmarkIcon(id: LandmarkId): ReactNode {
  switch (id) {
    case "gyeongbokgung":
      // 기와지붕 궁궐
      return (
        <>
          <path d="M2 9c4 0 6-3 10-5 4 2 6 5 10 5" />
          <path d="M5 9v11h14V9" />
          <path d="M10 20v-6h4v6" />
          <path d="M3 20h18" />
        </>
      );
    case "gwanghwamunSquare":
      // 광장의 동상과 받침
      return (
        <>
          <circle cx="12" cy="5" r="2" />
          <path d="M12 7v6M9 10h6" />
          <path d="M8 16h8v3H8z" />
          <path d="M3 21h18" />
        </>
      );
    case "seoulTower":
      // 산 위의 탑
      return (
        <>
          <path d="M12 2v4" />
          <path d="M9 8h6l-1 2h-4z" />
          <path d="M11 10l-1 8M13 10l1 8" />
          <path d="M2 21c3-4 6-4 10-3s7-1 10 3" />
        </>
      );
    case "lotteWorldTower":
      // 끝이 뾰족한 초고층 건물
      return (
        <>
          <path d="M12 2l-4 19h8z" />
          <path d="M10.5 9h3M9.8 13h4.4M9 17h6" />
          <path d="M4 21h16" />
        </>
      );
  }
}
