// 판의 칸 종류를 정의한다.
// [결정] 칸마다 kind(종류)를 두고, 종류에 따라 가지는 값을 다르게 정한다.
//        TypeScript가 "자치구에는 tier가 반드시 있다" 같은 규칙을 자동으로 검사해 준다. (docs/plan/02-판-데이터.md 4장)
// [결정] 칸의 위치(0~39)는 판 배열의 순서로만 정한다. 칸 안에 번호를 또 적으면 두 값이 어긋날 수 있어서다.

/** 서울 25개 자치구. 값은 영어 로마자 표기, 화면에는 name(한글)을 쓴다. */
export type DistrictId =
  | "gangnam"
  | "gangdong"
  | "gangbuk"
  | "gangseo"
  | "gwanak"
  | "gwangjin"
  | "guro"
  | "geumcheon"
  | "nowon"
  | "dobong"
  | "dongdaemun"
  | "dongjak"
  | "mapo"
  | "seodaemun"
  | "seocho"
  | "seongdong"
  | "seongbuk"
  | "songpa"
  | "yangcheon"
  | "yeongdeungpo"
  | "yongsan"
  | "eunpyeong"
  | "jongno"
  | "jung"
  | "jungnang";

export type VehicleId =
  "ttareungi" | "subway" | "hangangBus" | "autonomousTaxi";

export type LandmarkId =
  "gyeongbokgung" | "gwanghwamunSquare" | "seoulTower" | "lotteWorldTower";

/** 자치구 가격 단계. 1이 가장 싸고 8이 가장 비싸다. */
export type PriceTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

// ----- 효과가 있는 스페셜칸 -----
export type StartCell = { kind: "start"; name: string };

// ----- 1차에서는 아무 일 없는 칸 (효과는 2차 이후, docs/다음-차수-질문.md) -----
export type DesertIslandCell = { kind: "desertIsland"; name: string };
export type DevelopmentFundCell = { kind: "developmentFund"; name: string };
export type FreeTravelCell = { kind: "freeTravel"; name: string };
export type FundPaymentCell = { kind: "fundPayment"; name: string };
export type CardCell = { kind: "card"; name: string };

// ----- 살 수 있는 칸 (땅) -----
// [결정] 통행료는 칸에 적지 않고 price로 계산한다. (economy.ts의 calculateToll)
//        따로 적어 두면 땅값을 바꿀 때 통행료를 깜빡하기 쉬워서다.
export type DistrictCell = {
  kind: "district";
  id: DistrictId;
  name: string;
  tier: PriceTier;
  price: number;
};
export type VehicleCell = {
  kind: "vehicle";
  id: VehicleId;
  name: string;
  price: number;
};
export type LandmarkCell = {
  kind: "landmark";
  id: LandmarkId;
  name: string;
  price: number;
};

/** 사고팔 수 있는 칸. 1차에서는 세 종류 모두 "사고, 통행료를 받는" 같은 규칙을 따른다. */
export type PropertyCell = DistrictCell | VehicleCell | LandmarkCell;

export type Cell =
  | StartCell
  | DesertIslandCell
  | DevelopmentFundCell
  | FreeTravelCell
  | FundPaymentCell
  | CardCell
  | PropertyCell;

/** 이 칸을 살 수 있는지 알려준다. true이면 TypeScript가 cell을 PropertyCell로 다룬다. */
export function isProperty(cell: Cell): cell is PropertyCell {
  return (
    cell.kind === "district" ||
    cell.kind === "vehicle" ||
    cell.kind === "landmark"
  );
}
