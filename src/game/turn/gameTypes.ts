// 게임 진행에 쓰는 상태(State)와 행동(Action)의 모양을 정의한다.
// [결정] 게임 정보는 GameState 하나에 모으고, 바꾸는 방법은 gameReducer에 행동을 보내는 것 하나뿐이다.
//        화면(React)은 나중에 useReducer(gameReducer, ...)로 그대로 쓴다. (docs/plan/03-주사위와-이동.md 4-1)

/** 주사위 두 개의 눈. 각각 1~6. */
export type DicePair = readonly [number, number];

export type Player = {
  /** 내부 번호. 0부터. 같은 이름의 플레이어도 이 번호로 구분한다. (작업 03 D-4) */
  id: number;
  name: string;
  /** 판 위의 칸 번호 (0~39) */
  position: number;
  /** 가진 돈 (만 원) */
  cash: number;
};

/**
 * 차례 안의 단계.
 * - awaitingRoll: 주사위를 기다림
 * - moved: 말이 도착함. 더블이었으면 한 번 더 굴릴 수 있고, 아니면 차례 넘기기만 받는다.
 * [결정] 도착 후 바로 다음 사람으로 넘기지 않는다. 작업 04에서 "땅을 살까요?"를 물어볼 틈이 필요하다. (작업 03 D-3)
 */
export type TurnPhase = "awaitingRoll" | "moved";

/** 마지막으로 움직인 결과. 화면에서 "월급을 받았어요" 같은 안내를 띄울 때 쓴다. */
export type MoveResult = {
  from: number;
  to: number;
  /** 시작칸을 지나가거나 도착해 월급을 받았는지 */
  receivedSalary: boolean;
  /** 연속 3번째 더블로 무인도에 보내졌는지 */
  sentToDesertIsland: boolean;
};

/** 남의 땅에 도착해 통행료를 낸 결과. 화면에서 "통행료 52만을 냈어요" 안내를 띄울 때 쓴다. */
export type TollPayment = {
  cellIndex: number;
  payerId: number;
  ownerId: number;
  amount: number;
};

export type GameState = {
  players: readonly Player[];
  /** 지금 차례인 플레이어의 players 배열 위치 */
  currentPlayerIndex: number;
  /** 몇 번째 턴인지. 1부터. 전원이 한 번씩 차례를 마치면 1 늘어난다. (docs/결정사항.md G04a) */
  turnNumber: number;
  phase: TurnPhase;
  /** 이번 차례에 나온 더블 횟수 (연속). 차례가 바뀌면 0으로 돌아간다. */
  doublesThisTurn: number;
  /** 더블이 나와 한 번 더 굴릴 수 있는지 */
  canRollAgain: boolean;
  /** 이번 차례에 마지막으로 나온 주사위. 아직 안 굴렸으면 null */
  lastRoll: DicePair | null;
  /** 이번 차례에 마지막으로 움직인 결과. 아직 안 움직였으면 null */
  lastMove: MoveResult | null;
  /**
   * 칸 번호별 주인의 플레이어 id. 주인이 없거나 살 수 없는 칸이면 null. 길이는 판의 칸 수(40).
   * [결정] 플레이어 쪽이 아니라 칸 쪽에 주인을 적는다. 도착할 때마다 "이 칸 주인이 누구지?"를 바로 찾기 위해서다.
   *        플레이어가 가진 땅 목록은 여기서 계산한다(propertiesOwnedBy). 같은 정보를 두 곳에 적지 않는다. (작업 04 D-3)
   */
  owners: readonly (number | null)[];
  /** 마지막 이동에서 낸 통행료. 내지 않았으면 null */
  lastToll: TollPayment | null;
};

export type GameAction =
  /** 주사위를 굴렸다. 눈은 reducer 밖에서 rollDice()로 만든다. (작업 03 4-2) */
  | { type: "rollDice"; dice: DicePair }
  /** 차례를 다음 사람에게 넘긴다. 주인 없는 땅을 사지 않았다면 그냥 넘어간다. (docs/결정사항.md G08) */
  | { type: "endTurn" }
  /** 지금 서 있는 주인 없는 땅을 산다. 어느 칸인지는 현재 플레이어 위치로 정해진다. */
  | { type: "buyProperty" };
